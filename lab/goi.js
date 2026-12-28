'use strict';
(()=>{
const {main,$,E,M,K,views,bar,sel,inp,tip,code,options,btn,download,quiz}=Lab;
const icons={sw:'SW',pc:'PC',rt:'R',srv:'APP'};
let lastCapture=null,inspectLast=false;
function map(g,h,index){
 const xs=g.nodes.map(n=>n.x),ys=g.nodes.map(n=>n.y),r=Math.min(1.3,800/Math.max(1,Math.max(...xs)-Math.min(...xs)));
 const v=Math.min(1.2,201/Math.max(1,Math.max(...ys)-Math.min(...ys)));
 const pt=id=>{const n=M.byId(g,id);return [60+(n.x-Math.min(...xs))*r,50+(n.y-Math.min(...ys))*v]};
 const [x,y]=pt(h.from),[tx,ty]=pt(h.to),lines=g.links.map(w=>{
  const [a,b]=pt(w.a),[c,d]=pt(w.b);return `<path d="M${a} ${b}L${c} ${d}" stroke="${h.w===w.id?'#008064':'#a4bdbd'}" stroke-width="${h.w===w.id?5:3}"/>`
 }).join('');
 const nodes=g.nodes.map(n=>{
  const [a,b]=pt(n.id),active=n.id===h.to;
  const color=active?h.error?'#bd4b1e':'#007d68':'#315961';
  return `<g transform="translate(${a} ${b})"><rect x="-28" y="-18" width="56" height="36" rx="${n.type==='rt'?18:7}" fill="${color}" stroke="${active?'#99dcc1':'#e6f4f3'}" stroke-width="4"/><text class="letter" text-anchor="middle" y="5">${icons[n.type]}</text><text y="37" text-anchor="middle">${E(n.name.slice(0,13))}</text></g>`
 }).join('');
 const dot=h.w?`<g transform="translate(${(x+tx)/2} ${(y+ty)/2})">${matchMedia('(prefers-reduced-motion:reduce)').matches?'':`<animateTransform attributeName="transform" type="translate" from="${x} ${y}" to="${tx} ${ty}" dur=".83s" fill="freeze"/>`}<rect x="-14" y="-9" width="28" height="18" rx="2" fill="#ffda87" stroke="#725013" stroke-width="2"/><path d="M-13-8L0 1 13-8" stroke="#725013" fill="none" stroke-width="2"/></g>`:'';
 $('map').innerHTML=`<svg viewBox="0 0 ${120+(Math.max(...xs)-Math.min(...xs))*r} ${116+(Math.max(...ys)-Math.min(...ys))*v}" role="img" aria-label="Chặng ${index+1}">${lines+nodes+dot}</svg>`
}
function inspect(root,rec){
 const a=rec.a,fields=rec.fields;
 root.innerHTML=`<div class="spread"><h3>${E(rec.proto)} · ${a.length} byte</h3><small>Offset từ 0 · FCS tính thử 0x${rec.crc}</small></div>
 <div class="inspect"><div class="fieldList">${fields.map((v,i)=>(i&&v.layer===fields[i-1].layer?'':`<strong>${E(v.layer)}</strong>`)+`<button data-part="${i}">${E(v.title)}<span>${E(v.val.slice(0,58))}</span></button>`).join('')}</div>
 <div class="stack"><div class="dump">${Array.from({length:Math.ceil(a.length/16)},(_,row)=>`<div><i>${K.hex(16*row,4)}</i>${a.slice(row*16,row*16+16).map((b,i)=>`<button data-byte="${row*16+i}" title="Offset ${row*16+i} · ${b}">${K.hex(b)}</button>`).join('')}</div>`).join('')}</div><div class="what"></div></div></div>
 <details><summary>Payload · ASCII</summary>${code(rec.payload?.length?new TextDecoder().decode(Uint8Array.from(rec.payload)).replace(/[^\x20-\x7e\r\n]/g,'.'):'Không có dữ liệu ứng dụng trong khung này.')}</details>`;
 function focus(i,byte){
  const v=fields[i];if(!v)return;
  const scroll=(el,parent)=>{
   const r=el.getBoundingClientRect(),box=parent.getBoundingClientRect();
   if(r.top<box.top||r.bottom>box.bottom)parent.scrollTop+=r.top-box.top-35;
   if(r.left<box.left||r.right>box.right)parent.scrollLeft+=r.left-box.left-30
  };
  root.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.part===i));
  for(const b of root.querySelectorAll('[data-byte]')){
   const j=+b.dataset.byte;b.classList.toggle('hit',j>=v.at&&j<v.at+v.len);b.classList.toggle('sel',j===byte)
  }
  const focusByte=byte??v.at;
  scroll(root.querySelector('[data-part="'+i+'"]'),root.querySelector('.fieldList'));
  scroll(root.querySelector('[data-byte="'+focusByte+'"]'),root.querySelector('.dump'));
  root.querySelector('.what').innerHTML=tip(`<b>${E(v.title)} · ${v.at}–${v.at+v.len-1}</b> (${v.len} B)<br>${E(v.val.slice(0,140))}<br>${E(v.hint)}<br><code>${K.hex(a[focusByte])} hex = ${a[focusByte]} = ${a[focusByte].toString(2).padStart(8,'0')}</code>`)
 }
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const n=+b.dataset.byte;
  if(Number.isFinite(n))focus(fields.findIndex(v=>n>=v.at&&n<v.at+v.len),n);
  else focus(+b.dataset.part)
 };
 focus(0)
}
views.doc=()=>{
 let frames=K.sample(),list=[],active=7,sample=true;
 main.innerHTML=bar('Đọc gói như trong Wireshark','Chọn một khung, mở từng trường rồi bấm vào byte để tra ngược. Mỗi hàng hex chứa 16 byte.')+
 `<div class="stack"><div class="card stack"><div class="spread"><div class="row">${btn('reset','Mẫu 17 khung')}<a class="action" href="lab/may-lab.pcap" download>Tải PCAP mẫu</a>${btn('read','Mở .pcap / .cap')}<input type="file" hidden id="file" accept=".pcap,.cap"></div><span id="sourceNote" class="sub">Mẫu tổng hợp · nhìn từ cổng PC</span></div>
 <div id="fromBuilder" class="row compact" hidden>${btn('mine','Xem lượt vừa dựng')+btn('exportMine','Tải lượt vừa dựng .pcap')}</div>
 <div class="row"><input id="filter" spellcheck="false" style="flex:1" aria-label="Bộ lọc hiển thị" placeholder="tcp.port == 80">${btn('find','Lọc','primary')}<span id="match" class="sub"></span></div>
 <div class="row compact">${['arp','dns','tcp.flags.syn == 1','tcp.port == 80','http','ipv6','vlan',''].map(s=>`<button data-fil="${s}">${s||'Tất cả'}</button>`).join('')}</div>
 <div class="scroll"><table id="frames"></table></div>
 <div id="guideFrame"></div><div id="viewer" class="stack"></div>
 </div><div class="split">
 <section class="card stack"><h2>Tự đọc trên Wireshark</h2><ol><li>Tải tệp mẫu, mở bằng File → Open. Hoặc mở <a href="http.cap" download>http.cap</a> ở bài Soi gói tin để đọc lưu lượng công khai.</li>
 <li>Ở mẫu 17 khung, nhập <code>dns</code>. Mở khung 3 → Queries. So ID 0x2a17 với khung 4. Tìm địa chỉ trong Answers.</li>
 <li>Thử <code>tcp.stream eq 0</code>. Chọn khung 5 → TCP → Flags. So raw sequence number với số tương đối. Khung 6 dùng ACK tuyệt đối 1001.</li>
 <li>Thử <code>tcp.analysis.retransmission</code> trong Wireshark, kiểm tra khung 8 và 9 bằng tay. Thời gian, SEQ và nội dung trùng giúp suy luận, bản ghi một phía chưa đủ kết luận nguyên nhân mất.</li>
 <li>Chọn khung 11 → Follow → TCP Stream. Xác định dòng trống trước Hello, kiểm tra Content-Length. Trở lại khung 17 tìm thẻ VLAN.</li></ol>
 ${code('tcpdump -nnvvv -X -r may-lab.pcap\ntcpdump -nn -e -XX -r may-lab.pcap "tcp port 80"')}
 <p>-r đọc tệp, -nn giữ số, -vvv tăng chi tiết, -X in hex và ASCII, -XX gồm cả header liên kết. Bộ lọc khi đọc bằng tcpdump khác cú pháp bộ lọc hiển thị Wireshark.</p></section>
 <section class="card stack"><h2>Ba cửa sổ cần đọc</h2><p><b>Packet List</b> cho biết thời gian, nguồn, đích và sự kiện. <b>Packet Details</b> phân lớp và giải mã. <b>Packet Bytes</b> đối chiếu trực tiếp với hex. Thử bấm byte 22 của khung 5.</p>
 ${tip('FCS thường bị card mạng loại trước khi ghi tệp. Giá trị ở đây tính lại CRC-32 trên byte đã lưu, không phải bằng chứng FCS trên dây. Checksum offload có thể khiến gói gửi trông như sai checksum ở máy nguồn.')}
 <p>Trình đọc nhỏ hỗ trợ PCAP Ethernet microsecond tối đa 4 MB, 350 khung đọc được, một thẻ VLAN, IPv4 và IPv6 không header mở rộng. Không ghép mảnh hoặc tái dựng luồng. Chỉ dùng tệp bạn được phép đọc. Tệp nằm tại máy, không gửi lên mạng.</p>
 <p>Ví dụ lọc bổ sung <code>ip.addr == 192.168.1.11</code>, <code>frame.number == 8</code>, <code>tcp.len &gt; 0</code>. Những bộ lọc nâng cao dùng trong Wireshark thật.</p></section></div>
 <section class="card stack" id="quiz"></section></div>`;
 const help=[
 'ARP Request · PC chưa biết MAC máy chủ nên hỏi bằng quảng bá.','ARP Reply · địa chỉ MAC thật của đích trong LAN đã có.',
 'Hỏi A cho may.test qua UDP 53. Tìm QNAME ở phần DNS.','Bản ghi A có TTL 60 giây. Đây không phải TTL ở header IPv4.',
 'SYN tiêu thụ một vị trí SEQ, dù TCP payload bằng 0.','SYN, ACK · server xác nhận 1001 và chọn số ban đầu 7000.',
 'ACK thứ ba hoàn tất bắt tay.','57 byte GET bắt đầu ở SEQ 1001. Dự đoán ACK kế tiếp nếu nhận đủ.',
 '300 ms sau, cùng dữ liệu và SEQ. Bài giả định lần gửi trước bị mất. Không cộng 57 hai lần.',
 'ACK tích lũy 1058. Bên nhận đang chờ byte 1058.','HTTP 200 · Body Hello có 5 byte, phần TCP còn chở status line và header.',
 'ACK 7089 đã xác nhận cả thông điệp HTTP.','Máy chủ chủ động FIN.','ACK FIN của server.','Client cũng FIN.','ACK cuối, server là phía chủ động đóng trong ví dụ nên thường vào TIME_WAIT.',
 'Ethernet mang VLAN 10, IPv6 có header cơ sở 40 byte. UDP có checksum qua pseudo-header IPv6.'
 ];
 function choose(i){
  active=i;
  $('frames').querySelectorAll('[data-frame]').forEach(r=>r.classList.toggle('on',+r.dataset.frame===i));
  $('viewer').innerHTML='';$('guideFrame').innerHTML='';
  if(i===undefined)return;
  const parent=$('frames').parentElement,row=$('frames').querySelector('.on');
  const pos=row.getBoundingClientRect(),box=parent.getBoundingClientRect();
  if(pos.top<box.top+30||pos.bottom>box.bottom)parent.scrollTop+=pos.top-box.top-box.height/2;
  $('guideFrame').innerHTML=tip('<b>Khung '+(i+1)+'</b> · '+(sample?help[i]:E(frames[i].info)));
  inspect($('viewer'),frames[i])
 }
 function apply(){
  const s=$('filter').value.trim().toLowerCase();
  const tests={'':()=>true,arp:r=>r.proto==='ARP',dns:r=>r.proto==='DNS',tcp:r=>r.p===6,udp:r=>r.p===17,http:r=>r.proto==='HTTP',ipv6:r=>r.six,ip:r=>r.six===false,vlan:r=>r.a[12]===129,icmp:r=>r.p===1};
  let fn=Object.hasOwn(tests,s)?tests[s]:null,m;
  if((m=s.match(/^(tcp|udp)\.port\s*==\s*(\d+)$/)))fn=r=>r.p===(m[1]==='tcp'?6:17)&&[r.sp,r.dp].includes(+m[2]);
  if((m=s.match(/^tcp\.flags\.syn\s*==\s*([01])$/)))fn=r=>r.p===6&&((r.flag>>1)&1)===+m[1];
  if((m=s.match(/^ip\.addr\s*==\s*([\d.]+)$/)))fn=r=>r.six===false&&[r.sip,r.dip].includes(m[1]);
  if((m=s.match(/^frame\.number\s*==\s*(\d+)$/)))fn=(_,i)=>i+1===+m[1];
  if(/^tcp\.len\s*>\s*0$/.test(s))fn=r=>r.p===6&&r.payload.length;
  if(!fn){$('match').textContent='Chưa hỗ trợ biểu thức này. Chọn bộ lọc bên dưới.';return}
  list=frames.map((r,i)=>i).filter(i=>fn(frames[i],i));
  $('match').textContent=list.length+' / '+frames.length+' khung';
  $('frames').innerHTML='<thead><tr><th>STT</th><th>Giây</th><th>Nguồn</th><th>Đích</th><th>Loại</th><th>Byte</th><th>Thông tin</th></tr></thead><tbody>'+list.map(i=>{
   const r=frames[i];return `<tr data-frame="${i}"><td><button>${i+1}</button></td><td>${(r.time/1e6).toFixed(6)}</td><td>${E(r.sip)}</td><td>${E(r.dip)}</td><td>${r.proto}</td><td>${r.a.length}</td><td>${E(r.info)}</td></tr>`
  }).join('')+'</tbody>';
  choose(list.includes(active)?active:list[0])
 }
 $('fromBuilder').hidden=!lastCapture;
 function readLast(){
  sample=false;frames=lastCapture;active=0;$('filter').value='';
  $('sourceNote').textContent='Lượt vừa dựng · cổng máy nguồn · thời gian giả định';apply()
 }
 $('filter').onkeydown=e=>{if(e.key==='Enter')apply()};
 $('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   if(f.size>4194304)throw Error('Tệp vượt giới hạn 4 MB.');
   const out=K.decode(await f.arrayBuffer());frames=out.frames;sample=false;
   $('sourceNote').textContent=f.name+' · bỏ qua '+out.bad+' khung'+(out.more?' · đạt giới hạn':'');
   $('filter').value='';active=0;apply()
  }catch(err){$('sourceNote').textContent=err.message+' Vẫn giữ bản đang đọc.'}
 };
 main.onclick=e=>{
  const row=e.target.closest('[data-frame]');if(row){choose(+row.dataset.frame);return}
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.fil!==undefined){$('filter').value=b.dataset.fil;active=undefined;apply()}
  if(b.dataset.b==='mine')readLast();
  if(b.dataset.b==='exportMine'&&lastCapture)download(K.encode(lastCapture),'luot-gui.pcap');
  if(b.dataset.b==='find')apply();
  if(b.dataset.b==='read')$('file').click();
  if(b.dataset.b==='reset'){sample=true;frames=K.sample();$('sourceNote').textContent='Mẫu tổng hợp · 17 khung';$('filter').value='';active=7;apply()}
 };
 if(inspectLast&&lastCapture){inspectLast=false;readLast()}else apply();
 quiz('quiz',[
 ['Khung GET có SEQ 1001 và 57 byte. Nếu nhận đủ, ACK là bao nhiêu?',['1057','1058','1115'],1,'ACK là vị trí chờ tiếp theo. Dữ liệu gửi lại trùng SEQ không tính lần nữa.'],
 ['Khung 17 có thêm 4 byte ngay trước EtherType IPv6. Đó là gì?',['Cổng TCP','Checksum IPv6','Thẻ 802.1Q'],2,'Mã 0x8100 và trường TCI chiếm 4 byte.']
 ])
};

views.goi=()=>{
 const presets=['routes','campus','trunk','home','filter','publish','badVlan','lan'];
 let g=M.preset('routes'),custom=null,trace=[],at=0,timer=0,frame,packet=null;
 const stop=()=>{clearInterval(timer);timer=0;if($('play'))$('play').textContent='▶ Phát'};
 main.innerHTML=bar('Tự dựng một gói tin','Chọn máy nguồn, điền trường theo lớp rồi chạy qua sơ đồ. Thử giảm TTL từ 64 xuống 1 để xem gói dừng ở đâu.')+
 `<div class="grid"><form class="card stack" id="formG">
 <fieldset class="stack"><legend>01 / Đường đi</legend>
 ${sel('model','Mạng thử',presets.map(k=>[k,M.samples.find(x=>x[0]===k)[1]]),'routes')}
 <div class="row compact">${btn('open','Mở JSON từ Xưởng')}<a href="xuong-mang.html">Nối dây ↗</a><input type="file" id="json" accept=".json" hidden></div>
 ${sel('src','Máy nguồn',[])}
 <small id="sourceIP"></small></fieldset>
 <fieldset class="stack"><legend>02 / Ứng dụng và vận chuyển</legend>
 ${sel('app','Loại thử',[['http','HTTP/1.1 qua TCP'],['tcp','TCP · Thử SYN'],['dns','DNS qua UDP'],['udp','UDP · Dữ liệu tự chọn'],['icmp','ICMP Echo']],'http')}
 <div class="pair" id="ports">${inp('sp','Cổng nguồn','51514',5)+inp('dp','Cổng đích','80',5)}</div>
 <div class="pair" id="tcp">${inp('seq','SEQ đầu','1000',10)+inp('wnd','Window','32768',5)}</div>
 <label id="synLabel" class="check"><input id="syn" type="checkbox" checked>Khởi tạo với SYN</label>
 ${inp('host','Host / QNAME','may.test',130)+inp('uri','Đường dẫn','/',180)+inp('data','Nội dung UDP / ICMP','Xin chào',1200)}</fieldset>
 <fieldset class="stack"><legend>03 / IP và Ethernet</legend>
 ${inp('dst','IPv4 đích','192.168.20.20',15)}
 <div class="pair">${inp('ttl','TTL','64',3)+inp('mtu','MTU · DF bật','1500',4)}</div>
 ${sel('fault','Chặng đầu · kiểm tra',[['ok','Tự tra ARP và tính checksum'],['mac','MAC đích sai'],['ip','Checksum IP sai'],['l4','Checksum TCP / UDP / ICMP sai']])}
 <small>MAC nguồn lấy từ card mạng ảo. MAC đích lấy từ ARP chặng kế. Các cổng switch quyết định VLAN.</small></fieldset>
 <div class="row"><button class="primary" id="send">Dựng và gửi →</button>${btn('defaults','Đặt lại')}</div>
 <div id="formErr" role="status"></div></form>
 <div class="stack"><section class="card stack">
 <div class="spread"><h2>Theo dấu gói</h2><div class="row compact">${btn('one','TTL = 1')+btn('deny','Thử firewall')+btn('emptyHost','Thiếu Host')}</div></div>
 <div id="outcome"></div><div id="map"></div>
 <div class="pager"><button type="button" id="play">▶ Phát</button>${btn('prev','←')+btn('next','→')+btn('end','Kết quả')}<input type="range" id="slide" min="0" value="0" aria-label="Chọn chặng"><span class="mono" id="idx"></span></div>
 <div id="steps" class="trace"></div><div id="stepInfo" class="stack"></div>
 <details id="hopCompare"><summary>So trường trên từng dây của cùng một gói</summary>
 <p id="compareText"></p><div class="scroll"><table id="hopTable"></table></div>
 <small>Bấm số chặng để soi byte. Dấu • đánh dấu trường khác với dây ngay trước. Cột thẻ ghi 802.1Q trên dây. Cổng access vẫn có thể thuộc VLAN dù không gắn thẻ.</small></details>
 </section><section class="card stack"><div class="spread"><h2>Từ trường đến byte</h2>${btn('save','Tải khung .pcap')}</div>
 <div id="layers" class="blockline"></div><div id="actual" class="stack"></div>
 <div class="row">${btn('capture','Đọc lượt này trong PCAP','primary')+btn('saveAll','Tải lượt gửi .pcap')}</div>
 <small id="recordNote"></small></section>
 <details class="card"><summary>Vì sao một GET tạo nhiều gói? DCP là gì?</summary>
 <p>Ứng dụng tạo yêu cầu. TCP mở phiên trước khi chở dữ liệu, IP chọn đích, Ethernet bọc chặng kế tiếp. PC có thể cần DHCP và ARP trước đó. Bài nhập sẵn IP đích để quan sát riêng DNS và HTTP. HTTP có thể trải trên nhiều segment, ở đây GET ngắn đi trong một segment.</p>
 <p>UDP là vận chuyển datagram. DHCP cấp cấu hình mạng qua UDP, hãy chọn mẫu Modem để xem DORA. DCP của PROFINET là giao thức nhận diện và cấu hình thiết bị công nghiệp trên lớp liên kết. Xem <a href="#tang">Thí nghiệm tầng → Phạm vi của một khung</a> để thử DCP cùng VLAN và khác VLAN.</p>
 <p>Khung hex được dựng từ trường mô phỏng. Tệp cả lượt chỉ ghi ở cổng máy nguồn, không nhân bản một gói ở mỗi switch. Thời gian cách nhau 12 ms là giả định. Không ghi DHCP, log nội bộ, gói tự gửi cho chính máy hoặc sự kiện chặn. HTTP dùng phản hồi mẫu ngắn, dừng ở phản hồi đầu, chưa mô phỏng chia nhỏ phản hồi, ACK cuối và đóng phiên. Bài Đọc PCAP có phiên đầy đủ và IPv6.</p></details></div></div>
 <section id="quiz" class="card stack" style="margin-top:16px"></section>`;
 const val=id=>$(id).value.trim();
 function config(){
  const key=val('model');g=key==='own'?M.clone(custom):M.preset(key);
  const hosts=g.nodes.filter(M.isHost);
  $('src').innerHTML=options(hosts.map(n=>[n.id,n.name]),g.origin||hosts[0]?.id);
  $('send').disabled=!hosts.length;
  change()
 }
 function change(){
  const app=val('app'),tcp=['http','tcp'].includes(app);
  const n=M.byId(g,+val('src'));
  $('sourceIP').textContent=n?(n.auto?'DHCP tự động':n.ip+'/'+M.prefix(n.bits))+' · '+M.mac(n):'Cần thêm PC hoặc server trong Xưởng mạng.';
  $('tcp').hidden=$('synLabel').hidden=!tcp;
  $('ports').hidden=app==='icmp';
  $('data').parentNode.hidden=!['udp','icmp'].includes(app);
  $('host').parentNode.hidden=!['http','dns'].includes(app);
  $('uri').parentNode.hidden=app!=='http';
  const server=g.nodes.find(m=>m.type==='srv'&&(app==='dns'||app==='udp'?m.dnsOn:m.http)&&m!==n);
  const pub=g.sample==='publish'&&tcp;
  $('dst').value=pub?'203.0.113.2':server?.ip||g.nodes.find(m=>M.isHost(m)&&m!==n)?.ip||'';
  $('sp').value=tcp?'51514':'53000';$('dp').value=pub?'8080':tcp?server?.httpPort||'80':'53';
  if(app==='http'&&server&&!pub)$('uri').value=server.root;
 }
 function construct(){
  const app=val('app'),tcp=app==='tcp'||app==='http';
  if(tcp&&(!/^\d+$/.test(val('seq'))||+val('seq')>4294967295||!/^\d+$/.test(val('wnd'))||+val('wnd')>65535))throw Error('TCP cần SEQ 0–4294967295, Window 0–65535.');
  if(!/^\d+$/.test(val('mtu'))||+val('mtu')<68||+val('mtu')>9000)throw Error('MTU bài này từ 68 tới 9000 byte.');
  if(!/^\d+$/.test(val('ttl')))throw Error('TTL phải là số nguyên 1–255.');
  const host=val('host'),path=val('uri');
  const data=app==='dns'?K.dns(host):app==='http'?K.utf('GET '+path+' HTTP/1.1\r\n'+(host?'Host: '+host+'\r\n':'')+'Connection: close\r\n\r\n'):app==='tcp'?[]:K.utf(val('data'));
  return {app,host,path,data,sp:val('sp'),dp:val('dp'),seq:+val('seq'),wnd:+val('wnd'),syn:$('syn').checked,dst:val('dst'),ttl:+val('ttl'),fault:val('fault'),mtu:+val('mtu'),size:20+(tcp?20:8)+data.length}
 }
 function rec(h){
  if(!h.w||!h.sip)return null;
  const desc={sip:h.sip,dip:h.dip,sm:h.sm,dm:h.dm,ttl:h.ttl,tag:h.tag};
  if(h.kind.startsWith('ARP'))return K.parse(K.build({...desc,type:'ARP',answer:h.kind==='ARP đáp'}));
  if(!h.answer&&!['SYN','ACK lẻ','HTTP GET','UDP','DNS hỏi','Echo Request','Echo Reply','SYN, ACK','ACK','RST'].includes(h.kind))return null;
  const [type,sp,,dp]=h.proto.split(' '),a=frame,client=!h.answer&&!['SYN, ACK','RST','Echo Reply'].includes(h.kind);
  const init=['SYN','ACK lẻ'].includes(h.kind);
  const params={...desc,type,sp:+sp,dp:+dp,seq:client?init?a.seq:(a.seq+1)>>>0:7000,ack:client?init?0:7001:(a.seq+1)>>>0,window:client?a.wnd:32768,
   flags:({'SYN':2,'SYN, ACK':18,ACK:16,'ACK lẻ':16,'HTTP GET':24,RST:20})[h.kind],
   data:['HTTP GET','UDP','DNS hỏi','Echo Request','Echo Reply'].includes(h.kind)?a.data:[],corrupt:client?a.fault:''};
  params.id=41+['SYN','SYN, ACK','ACK','HTTP GET','DNS hỏi','DNS đáp','Echo Request','Echo Reply','RST'].indexOf(h.kind);
  if(h.kind==='RST'){
   params.seq=0;params.window=0;
   if(!a.syn){params.flags=4;params.ack=0}
  }
  if(h.kind==='Echo Reply')params.answer=true;
  if(h.kind==='DNS đáp'){
   params.data=K.dns(a.host,h.answer.ip);
   if(!h.answer.ip)params.data.splice(2,2,129,131)
  }
  if(h.answer?.status){
   const {status,page}=h.answer;
   const title=({200:'OK',301:'Moved Permanently',400:'Bad Request',403:'Forbidden',404:'Not Found',503:'Service Unavailable'})[status];
   const body=status===200?page:title;
   const extra=status===301?'Location: https://'+a.host+a.path+'\r\n':'';
   params.flags=24;params.seq=7001;params.ack=(a.seq+1+a.data.length)>>>0;
   params.data=K.utf('HTTP/1.1 '+status+' '+title+'\r\n'+extra+'Content-Type: text/plain; charset=utf-8\r\nContent-Length: '+K.utf(body).length+'\r\nConnection: close\r\n\r\n'+body)
  }
  return K.parse(K.build(params))
 }
 let capture=[];
 function captureAtSource(source){
  capture=trace.filter(h=>h.w&&(h.from===source||h.to===source)).map(rec).filter(Boolean);
  capture.forEach((r,i)=>r.time=i*12000);
  lastCapture=capture.length?capture:null;
  $('recordNote').textContent=capture.length?capture.length+' khung tại cổng máy nguồn, tính cả hai chiều. Không gồm DHCP, đóng phiên, sự kiện nội bộ. Thời gian giả định.':'Chưa có khung hỗ trợ rời máy nguồn.';
  for(const k of ['saveAll','capture'])main.querySelector('[data-b="'+k+'"]').disabled=!capture.length
 }
 function compare(h){
  const hops=trace.map((x,j)=>[x,j]).filter(([x])=>x.w&&x.kind===h.kind&&x.ttl&&rec(x));
  $('hopCompare').hidden=!hops.length;
  if(!hops.length)return;
  $('compareText').textContent=h.kind+' · Switch thông thường giữ MAC. Router tạo khung kế tiếp, giảm TTL và tính lại checksum IPv4. Nếu có NAT hãy so cả IP, cổng và checksum tầng vận chuyển.';
  let last=null;
  $('hopTable').innerHTML='<thead><tr>'+['Chặng','Liên kết','MAC nguồn → đích','Thẻ','TTL','IP nguồn → đích','Giao thức','Checksum IP / L4'].map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+
    hops.map(([x,j])=>{
     const r=rec(x),sums=r.fields.filter(f=>f.title.includes('checksum')||f.title==='Checksum').map(f=>f.val.split(' ')[0]);
     const cells=[x.sm+' → '+x.dm,x.tag||'–',x.ttl,x.sip+' → '+x.dip,x.proto,sums.join(' / ')];
     const body=cells.map((c,k)=>'<td>'+(last&&last[k]!==c?'<strong class="delta">• '+E(c)+'</strong>':E(c))+'</td>').join('');
     last=cells;
     return '<tr><td><button data-pos="'+j+'" aria-pressed="'+(j===at)+'">'+(j+1)+'</button></td><td>'+E(M.byId(g,x.from).name)+' → '+E(M.byId(g,x.to).name)+'</td>'+body+'</tr>'
    }).join('')+'</tbody>'
 }
 $('hopCompare').ontoggle=()=>{if($('hopCompare')?.open&&trace[at])compare(trace[at])};
 function draw(i,scroll=true){
  at=Math.max(0,Math.min(trace.length-1,i));const h=trace[at];if(!h)return;
  const node=M.byId(g,h.to),from=M.byId(g,h.from);
  $('slide').max=trace.length-1;$('slide').value=at;$('idx').textContent=(at+1)+' / '+trace.length;
  $('steps').querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('current',j===at);if(j===at&&scroll)$('steps').scrollLeft=b.offsetLeft-$('steps').firstChild.offsetLeft-28});
  map(g,h,at);
  const title=h.w?from.name+' '+M.portName(from,h.p)+' → '+node.name+' '+M.portName(node,h.q):node.name;
  $('stepInfo').innerHTML=`<div><span class="tag">${E(h.kind)}</span> <b>${E(title)}</b><p>${E(h.desc)} ${E(h.fix)}</p></div>`+(h.sip?code([h.sm?h.sm+' → '+h.dm:'',h.sip+' → '+h.dip,h.proto,h.ttl?'TTL '+h.ttl:'',h.tag?'802.1Q '+h.tag:''].filter(Boolean).join('  ·  ')):'');
  packet=rec(h);$('layers').innerHTML='';$('actual').innerHTML='';$('actual').onclick=null;
  $('hopCompare').hidden=!packet||!h.ttl;
  if($('hopCompare').open&&packet&&h.ttl)compare(h);
  if(!packet){
   $('actual').innerHTML=tip('Chọn một bước ARP, SYN, GET, Echo Request, DNS hỏi hoặc UDP để soi byte. Dòng đang chọn là sự kiện hoặc phản hồi tóm tắt.');return
  }
  const groups=new Map();
  packet.fields.forEach(f=>groups.set(f.layer,(groups.get(f.layer)||0)+f.len));
  $('layers').innerHTML=Array.from(groups,([k,n])=>`<span>${k} · ${n} B</span>`).join('');
  inspect($('actual'),packet)
 }
 function run(){
  stop();$('formErr').innerHTML='';
  try{
   if(!$('src').value)throw Error('Thêm máy nguồn và mở lại tệp.');
   frame=construct();
   trace=M.simulate(g,{source:+val('src'),mode:'packet',frame});
   captureAtSource(+val('src'));
   const end=trace.at(-1);
   const first=trace.findIndex(h=>h.w&&['HTTP GET','UDP','DNS hỏi','Echo Request'].includes(h.kind));
   const syn=trace.findIndex(h=>h.w&&['SYN','ACK lẻ'].includes(h.kind));
   $('outcome').innerHTML=tip(`<b>${end.error?'Dừng ở '+E(M.byId(g,end.to).name):E(end.kind)}</b> · ${E(end.desc)} ${E(end.fix)}`,end.error?'bad':'good');
   $('steps').innerHTML=trace.map((h,j)=>`<button data-pos="${j}"><small>${j+1}</small>${E(h.kind)}</button>`).join('');
   draw(end.error?trace.length-1:first>=0?first:syn>=0?syn:0)
  }catch(err){
   trace=[];packet=null;captureAtSource(0);$('formErr').innerHTML=tip(E(err.message),'bad');$('outcome').innerHTML=$('formErr').innerHTML;
   for(const key of ['map','layers','steps','stepInfo','actual','idx'])$(key).innerHTML='';
   $('hopCompare').hidden=true;
   $('slide').max=0
  }
 }
 $('formG').onsubmit=e=>{e.preventDefault();run()};
 $('formG').oninput=e=>{if(e.target.id!=='json'){$('formErr').innerHTML=tip('Đã sửa. Bấm Dựng và gửi để tính lại.');stop()}};
 $('model').onchange=()=>{config();run()};$('app').onchange=$('src').onchange=()=>{change();run()};
 $('json').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   if(f.size>1048576)throw Error('Tệp lớn hơn 1 MB.');
   custom=M.validate(JSON.parse(await f.text()));
   if(!$('model').querySelector('[value=own]'))$('model').add(new Option('Sơ đồ JSON của tôi','own'));
   $('model').value='own';config();run()
  }catch{$('formErr').innerHTML=tip('Không đọc được. Hãy xuất JSON bằng Lưu tệp trong Xưởng mạng.','bad')}
 };
 $('slide').oninput=e=>{stop();draw(+e.target.value)};
 $('play').onclick=()=>{
  if(timer){stop();return}if(!trace.length)return;
  draw(0);$('play').textContent='Ⅱ Dừng';
  timer=setInterval(()=>{draw(at+1);if(at===trace.length-1)stop()},1020)
 };
 main.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const action=b.dataset.b;
  if(b.dataset.pos!==undefined){stop();draw(+b.dataset.pos)}
  if(action==='open')$('json').click();
  if(action==='capture'&&capture.length){inspectLast=true;location.hash='doc'}
  if(action==='saveAll'&&capture.length)download(K.encode(capture),'luot-gui.pcap');
  if(action==='save'){
   if(packet)download(K.encode([packet]),'khung-'+(at+1)+'.pcap');
   else $('actual').innerHTML=tip('Chọn bước có byte để tải.','bad')
  }
  if(['prev','next','end'].includes(action)){stop();draw(action==='end'?trace.length-1:at+(action==='next'?1:-1))}
  if(['one','deny','emptyHost','defaults'].includes(action)){
   $('formG').reset();$('model').value=action==='deny'?'filter':'routes';$('app').value='http';config();
   if(action==='one')$('ttl').value='1';
   if(action==='emptyHost')$('host').value='';
   run()
  }
 };
 config();run();quiz('quiz',[
  ['Với TTL bằng 1 và đích qua hai router, ai dừng gói?',['Switch đầu','R1','R2'],1,'Switch không giảm TTL. R1 cần chuyển tiếp nhưng TTL đã về 0.'],
  ['HTTP trả 400 vì thiếu Host trong mẫu. Bước nào đã thành công?',['Bắt tay TCP','Phân giải DNS luôn luôn','Nhận trang đúng'],0,'Gửi được HTTP qua TCP đã cần phiên kết nối. Bài này nhập IP trực tiếp.']
 ]);return stop
};
})();
