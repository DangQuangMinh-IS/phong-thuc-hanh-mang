'use strict';
function BangLab(ctx){
 const {M,esc:E,$,get}=ctx,X=M.X,C=LenhLab(M);
 const box=$('consoleBox'),diff=$('diffBox'),sessions=new Map();
 let base=null,id,tab,idx,session,draft,message='',error=false;
 const node=()=>M.byId(get(),id);

 const lessons={
  home:['Địa chỉ nguồn đổi ở đâu?',
   'Bấm Kết quả và tìm PAT trong nhật ký. Chọn R1 rồi mở CLI. Tại dấu >, gõ các lệnh bên dưới để xem IP LAN, WAN và ánh xạ của lượt chạy.',
   'enable\nshow ip interface brief\nshow ip nat translations',
   'Ở dấu #, gõ từng dòng sau để tắt PAT. Bấm Chạy & so sánh rồi xem vì sao DNS nhận được gói nhưng không trả về được.',
   'configure terminal\nno ip nat inside source list 1 interface g0/1 overload\nend',
   'Bật PAT ở NAT & PAT hoặc gõ lại lệnh trong cấu hình chung và bỏ từ no. Thử đổi SSID của riêng PC1. Nếu Wi-Fi chưa liên kết, bạn có thấy DHCP Discover không?'],
  tree:['Vì sao còn dây mà gói phải đi vòng?',
   'Bấm Kết quả. Chọn SW1 rồi CLI. Tìm SW2 làm root. Ban đầu SW1 đi thẳng qua F0/3 với chi phí 19.',
   'enable\nshow spanning-tree vlan 1',
   'Tăng chi phí cổng trực tiếp rồi bấm Chạy & so sánh. Hai chặng qua SW3 có tổng chi phí 38, thấp hơn 100.',
   'configure terminal\ninterface f0/3\nspanning-tree cost 100\nend\nshow spanning-tree vlan 1',
   'Về sơ đồ và tắt F0/2 của SW1. Ping đi thẳng lại nhờ đường dự phòng. Thử khôi phục mẫu rồi tắt STP khi vẫn đủ ba dây để xem cảnh báo vòng.'],
  filter:['DNS tốt, vì sao HTTP thất bại?',
   'Thử Tra DNS, sau đó Mở web. Chọn R1 rồi CLI. ACL 101 xét từ trên xuống. Lệnh thứ nhất chặn TCP 80 trước khi đến dòng cho phép.',
   'enable\nshow access-lists\nshow running-config',
   'Để cô lập nguyên nhân trong mạng giả, gỡ ACL tại cổng LAN rồi so sánh. Bộ luật vẫn còn nhưng không còn áp dụng trên cổng này.',
   'configure terminal\ninterface g0/0\nno ip access-group 101 in\nend',
   'Hoàn tác, vào Firewall · ACL và thêm 101 permit tcp any host 203.0.113.20 eq 80 ở đầu. Chỉ đích được nêu vượt qua luật chặn TCP 80.'],
  proxy:['Một trang web, hai kết nối',
   'Chọn phép thử Mở web với may.test. Xem 301 chuyển sang HTTPS, sau đó ClientHello. Máy Web kết thúc TLS rồi mở kết nối mới tới App.',
   'PC1 → Web · TCP 443\nWeb → App · TCP 8080',
   'Chọn Web → Quản trị → HTTPS & proxy. Sửa Backend thành 203.0.113.21:8087. Bấm Chạy & so sánh. Đọc RST và lỗi 502 ở proxy.',
   '203.0.113.21:8080 → 203.0.113.21:8087',
   'Khôi phục. Chọn App → Website rồi bật Bảo trì. So sánh mã 503, đường đi vẫn đến App. Thử thay nội dung trang ở App và xem phản hồi 200 khi tắt bảo trì.'],
  publish:['Khách ngoài tới máy nội bộ bằng cách nào?',
   'Nguồn là Khách WAN. Bấm Kết quả và tìm DNAT. Trên R1 mở CLI xem ánh xạ đích và dịch nguồn trên đường về.',
   'enable\nshow ip nat translations',
   'Trong Quản trị → NAT & PAT, thay riêng cổng trong bằng 81. Dòng đầu là cấu hình đúng, dòng thứ hai là lỗi. Chỉ nhập một dòng rồi so sánh.',
   '8080 192.168.1.20 80\n8080 192.168.1.20 81',
   'Khôi phục và đổi địa chỉ truy cập thành 203.0.113.2 không kèm :8080. Máy khách dùng TCP 80, không có luật chuyển cổng phù hợp.']
 };
 function coach(){
  const lesson=lessons[get().sample],root=$('labCoach');root.hidden=!lesson;root.open=false;
  if(!lesson)return;
  root.querySelector('summary').textContent='Bài thực hành · '+lesson[0];
  $('coachText').innerHTML=['1. Quan sát','2. Thay đổi','3. Kiểm chứng'].map((title,i)=>`<div><b>${title}</b><p>${E(lesson[i*2+1])}</p>${lesson[i*2+2]?`<pre><code>${E(lesson[i*2+2])}</code></pre>`:''}</div>`).join('')
 }

 const reset=()=>{base=null;sessions.clear();coach()};
 const capture=g=>{if(!base&&g.nodes.some(M.isHost))base=M.clone(g)};
 const dirty=()=>!!node()&&JSON.stringify(node())!==JSON.stringify(draft);
 const option=(v,title,val)=>`<option value="${E(v)}" ${String(v)===String(val)?'selected':''}>${E(title)}</option>`;
 function tabs(n){
  const parts={
   rt:[['wan','Modem · WAN'],['radio','Điểm Wi-Fi'],['ports','Router · Cổng'],['route','Định tuyến'],['pool','DHCP'],['nat','NAT & PAT'],['acl','Firewall · ACL'],['cli','>_ CLI']],
   srv:[['host','Máy chủ · IP'],['dns','DNS'],['pool','DHCP'],['guard','Firewall máy chủ'],['site','Website'],['https','HTTPS & proxy']],
   pc:[['host','Máy tính · IP'],['radio','Kết nối Wi-Fi']],
   sw:[['ports','Cổng & VLAN'],['stp','Spanning Tree'],['cli','>_ CLI']]
  };
  return parts[n.type]
 }
 const getField=(d,k)=>k.split('.').reduce((o,p)=>o[p],d);
 function setField(d,k,value){
  const parts=k.split('.'),key=parts.pop();
  const o=parts.reduce((v,p)=>v[p],d);o[key]=value
 }
 function field(k,title,hint,kind='',max=64){
  const v=getField(draft,k);
  const att=`data-field="${k}" id="param-${k}" aria-describedby="hint-${k}"`;
  const html=Array.isArray(kind)?`<select ${att}>${kind.map(x=>option(x[0],x[1],v)).join('')}</select>`:
   typeof v==='boolean'?`<input ${att} type="checkbox" ${v?'checked':''}>`:
   kind==='area'?`<textarea ${att} rows="4" maxlength="${max===64?3000:max}" spellcheck="false">${E(v)}</textarea>`:
   `<input ${att} maxlength="${max}" autocomplete="off" spellcheck="false" value="${E(v)}">`;
  return `<div class="parameter"><div><label for="param-${k}">${E(title)}</label><small id="hint-${k}">${E(hint)}</small></div><div class="edit">${html}<button type="button" data-revert="${k}" title="Trả mục này về giá trị đã áp dụng" aria-label="Đặt lại ${E(title)}">↶</button></div></div>`
 }
 const f=field;
 const note=s=>`<p class="learn">${E(s)}</p>`;
 const pre=s=>`<pre class="statusText">${E(s)}</pre>`;
 function address(b,example){
  return f(b+'ip','Địa chỉ IPv4','IP duy nhất trong LAN, ví dụ '+example+'. Không dùng địa chỉ mạng hay broadcast.')+f(b+'bits','Prefix / Subnet mask','24 hoặc 255.255.255.0 có 24 bit mạng. Sai mask có thể khiến máy hỏi ARP thay vì gửi qua router.')
 }
 function common(){
  return f('name','Tên thiết bị','Nhãn trên sơ đồ và CLI. Đổi tên không đổi địa chỉ IP.','',32)+f('on','Nguồn điện','Tắt để giả lập mất thiết bị. Mọi cổng trên máy sẽ mất liên kết.')
 }
 function radio(n){
  return (n.type==='pc'?f('wifi','Dùng Wi-Fi','Tắt để dùng Ethernet. Đường nối trên sơ đồ vẫn đại diện cho LAN phía sau điểm truy cập.'):f('radio','Bật radio','Tắt sẽ ngắt PC dùng Wi-Fi ở G0/0. Máy cắm dây không cần liên kết vô tuyến.'))+
  f('ssid','SSID · Tên mạng','Ví dụ May-Lab. Tên trên PC và điểm truy cập phải giống cả chữ hoa, chữ thường.')+
  f('wifiKey','Mã lớp học giả lập','Dùng lop-mang hoặc chuỗi giả ở hai đầu. Mã được lưu rõ trong tệp JSON. Tuyệt đối không nhập mật khẩu thật.')+note('Bài Modem kiểm tra điều kiện kết nối trước khi xin DHCP. Mô phỏng không đo sóng và không thực hiện xác thực Wi-Fi thật.')
 }
 const aclHint='Mỗi dòng một luật theo thứ tự từ trên xuống. Khớp đầu tiên quyết định. Nếu có danh sách, mặc định chặn phần còn lại. Trong bài này lọc IP, không lọc ARP hay cấp phát DHCP.';
 function ports(n){
  const p=n.ports[idx],b='ports.'+idx+'.',wire=M.atPort(get(),id,idx);
  let out=`<div class="portpick">${n.ports.map((_,i)=>`<button type="button" data-pidx="${i}" aria-pressed="${i===idx}">${M.portName(n,i)}</button>`).join('')}</div>`;
  out+=f(b+'up','Bật cổng '+M.portName(n,idx),wire?'Đang nối tới '+M.byId(get(),M.peer(wire,id)[0]).name+'. Tắt cổng sẽ ngắt liên kết.':'Chưa có dây. Trở về sơ đồ để nối hai cổng.');
  if(n.type==='sw')return out+
   f(b+'mode','Switchport mode','Access xếp khung không thẻ vào một VLAN. Trunk chuyển các khung có thẻ giữa thiết bị mạng.',[['access','Access'],['trunk','Trunk 802.1Q']])+
   f(b+'vlan','Access VLAN','ID 1–4094. Chỉ áp dụng ở access. Hai PC khác VLAN cần router để liên lạc.')+
   f(b+'allow','Allowed VLANs','Chỉ áp dụng ở trunk. Nhập * hoặc 10,20 hay 10-30. Nếu đầu kia thiếu VLAN, khung sẽ bị từ chối.','',220)+
   f(b+'cost','STP path cost','Ví dụ 19. Chi phí nhỏ ưu tiên đường về root. Thử 100 trên F0/3 của SW1 trong bài STP.');
  for(let i=0;i<p.nets.length;i++){
   const prefix=b+'nets.'+i+'.';
   out+=address(prefix,'192.168.1.1')+f(prefix+'tag','Thẻ VLAN · '+(i+1),'Trống nếu nối cổng access. Đặt ID khớp VLAN trên trunk. Thêm giao diện con trong Cấu hình hoặc CLI.')
  }
  return out+f(b+'side','Phía NAT','Inside ở LAN, outside ở WAN. PAT chỉ dịch từ trong ra khi cả hai vai trò khớp.',[['none','Không dùng'],['inside','Inside · LAN'],['outside','Outside · WAN']])+
   f(b+'aclIn','ACL vào · in','Số 100–199. Xét trước NAT khi gói vào router. Trống là không gắn bộ lọc.')+
   f(b+'aclOut','ACL ra · out','Xét sau định tuyến và dịch nguồn lúc ra. Ví dụ 101. Bộ lọc không tự nhớ kết nối.')
 }
 function content(n){
  switch(tab){
   case 'host':return common()+f('ports.0.up','Bật Eth0','Mất liên kết khi tắt, kể cả máy đã có IP.')+
    (n.type==='pc'?f('auto','Nhận IP qua DHCP','Bật để xin IP khi chạy thử. Các giá trị tĩnh bên dưới sẽ được thay bằng dữ liệu từ máy cấp.'):'')+
    address('',n.type==='pc'?'192.168.1.11':'192.168.1.2')+
    f('gw','Default gateway','Giao diện router cùng LAN, ví dụ 192.168.1.1. Trống nếu chỉ gửi cho máy cùng mạng.')+
    f('dns','DNS resolver','Địa chỉ máy phân giải tên, ví dụ 192.168.1.2. Sai DNS có thể làm truy cập bằng tên lỗi dù ping IP vẫn tốt.');
   case 'radio':return radio(n);
   case 'wan':return note('Router kiêm modem trong bài. G0/0 thường nối LAN, G0/1 thường nối WAN. Địa chỉ WAN được dùng chung với trang Cổng. Chế độ bridge có thể khiến PC mất gateway và DHCP.')+
    common()+f('wan','Kiểu kết nối','Static dùng IPv4 tĩnh. PPPoE kiểm tra định danh mẫu và dùng IP WAN đã cấp. Bridge nối G0/0 với G0/1 ở lớp 2, bỏ định tuyến và NAT trên cặp này.',[['static','Static IP'],['pppoe','PPPoE'],['bridge','Bridge']])+
    f('account','Định danh PPPoE mẫu','ISP giả chỉ nhận hoc@isp.test trong chế độ PPPoE. Không điền tài khoản thật.')+
    f('outside','Cổng WAN','Dùng cho PPPoE và PAT. Sau khi chọn cổng, kiểm tra IP và vai trò outside ở trang Cổng.',n.ports.map((p,i)=>[i,M.portName(n,i)]))+
    address('ports.'+n.outside+'.nets.0.','203.0.113.2')+note('IPv4 phía trên thuộc G0/'+n.outside+'. Kiểm tra IP trước khi áp dụng. Chỉ vai trò outside trên giao diện mới cho phép dịch WAN.');
   case 'ports':return ports(n);
   case 'route':return pre(C.show(get(),node(),'ip route',[]))+f('routes','Static routes','C là mạng trực tiếp, S là tuyến tĩnh. Mỗi dòng gồm mạng/prefix và IP kế tiếp, ví dụ 0.0.0.0/0 10.0.0.2. Tuyến cụ thể nhất thắng. Nhớ đường về.','area');
   case 'pool':return f('pool.on','DHCP Server','Bật ở một nơi cùng miền quảng bá với PC. Máy chủ phải có IP hợp lệ.')+
    f('pool.first','Start IP','Địa chỉ đầu tiên có thể cấp, ví dụ 192.168.1.100. Không lớn hơn IP cuối.')+
    f('pool.last','End IP','Địa chỉ cuối có thể cấp. Tránh địa chỉ mạng và broadcast. Dải quá hẹp sẽ hết chỗ.')+
    f('pool.bits','Prefix cấp cho máy','Ví dụ 24. Phải khớp mạng của giao diện cấp địa chỉ.')+
    f('pool.gw','Router · Option 3','Gateway cùng mạng với PC. Sai gateway vẫn có thể nhận IP nhưng không tới LAN khác.')+
    f('pool.dns','DNS · Option 6','IP của máy DNS. Trong mẫu Modem là 203.0.113.10.');
   case 'nat':return f('nat','Bật PAT · overload','Nhiều máy dùng chung IP WAN. Thử tắt rồi so sánh đường về trên mẫu Modem.')+
    f('sourceNet','Mạng nguồn','Chỉ địa chỉ khớp mạng này được dịch. Ví dụ 192.168.1.0/24. Chọn địa chỉ mạng, không nhập IP host.')+
    f('natList','Số ACL chọn nguồn','Danh sách chuẩn 1–99 dùng cho PAT. Đây là điều kiện dịch, không cấp quyền qua firewall.')+
    f('outside','Cổng ra WAN','IP nguồn mới là IP giao diện ra. Mục Router · Cổng cần inside ở LAN và outside ở WAN.',n.ports.map((p,i)=>[i,M.portName(n,i)]))+
    f('forward','Port forwarding · DNAT','Mỗi dòng ghi cổng TCP ngoài, IP trong và cổng trong. Ví dụ 8080 192.168.1.20 80. Ánh xạ tĩnh hoạt động riêng với PAT.','area')+
    pre(C.show(get(),node(),'ip nat translations',ctx.log()));
   case 'acl':return note(aclHint)+f('rules','ACL mở rộng','Ví dụ 101 deny tcp any any eq 80 rồi dòng 101 permit ip any any. Dùng any, host kèm IP hoặc mạng và wildcard. Cho phép ip, tcp, udp, icmp.','area')+
    n.ports.map((p,i)=>f('ports.'+i+'.aclIn',M.portName(n,i)+' · in','Số ACL xét gói vào trước NAT, ví dụ 101. Để trống để gỡ.')+f('ports.'+i+'.aclOut',M.portName(n,i)+' · out','Số ACL xét khi gói ra. Cổng đích của phản hồi có thể là cổng tạm.')).join('');
   case 'guard':return note(aclHint)+f('guard','Luật vào máy chủ','Bỏ trống để không lọc. Thử deny tcp any any eq 80 rồi dòng permit ip any any. Gói sẽ bị chặn trước khi chuyển cho HTTP.','area');
   case 'dns':return f('dnsOn','DNS · UDP 53','Bật để trả lời tên. Nếu tắt, khách có thể tới đúng IP nhưng không tra được tên.')+
    f('records','Bản ghi A','Mỗi dòng một tên và IPv4. Ví dụ may.test 203.0.113.20. IP sai sẽ đưa kết nối TCP tới máy khác.','area');
   case 'site':return f('http','Lắng nghe HTTP','Bật để phục vụ HTTP không mã hóa. Tắt sẽ trả RST nếu cổng không phục vụ.')+
    f('httpPort','Listen port','Mặc định 80. Nếu đổi thành 8080, nhập may.test:8080. HTTPS được cấu hình riêng.')+
    f('host','Tên miền · Host','Ví dụ may.test hoặc * để nhận mọi tên. Host không khớp sẽ trả 404 theo quy ước của bài.')+
    f('root','Đường dẫn phục vụ','Mô hình phục vụ đúng một đường dẫn, ví dụ / hoặc /menu. Sai đường dẫn trả 404.')+
    f('access','Quyền xem trang','Từ chối trả HTTP 403. Khác với firewall, kết nối TCP vẫn thành công.',[['public','Công khai'],['deny','Từ chối']])+
    f('maintenance','Bảo trì','Bật để trả HTTP 503 ở tầng ứng dụng. Máy vẫn có thể trả lời Ping.')+
    f('page','Nội dung trả về','Ví dụ Xin chào. Chỉ thay nội dung ở phản hồi 200 khi không dùng proxy. Nội dung được hiển thị như văn bản.','area',320)+
    f('cache','Cache-Control · max-age','Số giây phản hồi được coi là mới. Chỉ minh họa header, mỗi phép thử đều gửi lại yêu cầu.');
   case 'https':return f('tls','HTTPS · TCP 443','Bật trình nghe HTTPS độc lập HTTP. Sau TCP sẽ có bắt tay TLS rút gọn.')+
    f('cert','Tên trên chứng chỉ','Dùng may.test nếu truy cập may.test. Bài này so khớp chính xác một tên, không kiểm tra chuỗi CA thật.')+
    f('expiry','Giả lập hết hạn','Bật để xem trình duyệt dừng sau bước kiểm tra chứng chỉ, trước HTTP GET.')+
    f('redirect','HTTP → HTTPS','Trả 301 rồi mở kết nối TCP mới tới 443. Cần bật cả HTTP và HTTPS.')+
    f('upstream','Reverse proxy · Backend','Để trống để tự trả nội dung. Ví dụ 203.0.113.21:8080. Proxy tạo kết nối HTTP riêng, chuyển Host gốc. Không tới được backend sẽ trả 502.');
   case 'stp':return f('tree','Bật Spanning Tree','Bầu root riêng từng VLAN, chặn đường thừa để chống vòng. Nếu có vòng khi tắt, mô hình dừng để giải thích.')+
    f('priorities','Bridge priority','Mỗi dòng ghi VLAN và độ ưu tiên, ví dụ 1 4096. Mặc định 32768. Giá trị thấp hơn thắng, hòa thì xét MAC.','area')+
    note('Chi phí cổng đặt ở Cổng & VLAN. FWD chuyển tiếp, BLK chặn dữ liệu. Đường cam trên sơ đồ thể hiện nhánh chặn ở VLAN đang xem, mặc định VLAN 1.')+
    [...new Set([1,...n.ports.filter(p=>p.mode==='access'&&M.vid(p.vlan)).map(p=>+p.vlan),...X.rows(node().priorities).map(l=>+l.split(' ')[0])])].slice(0,8).map(v=>pre(X.stpText(get(),node(),v))).join('');
  }
  return ''
 }

 function cli(){
  const n=node(),s=session;
  return `<section class="terminal"><pre id="consoleLines"></pre><form id="promptForm" autocomplete="off"><span id="iosPrompt">${E(C.prompt(n,s))}</span><input id="iosInput" aria-label="Gõ lệnh" spellcheck="false" maxlength="480" placeholder="Gõ ? rồi Enter"><button>Enter ↵</button></form></section>
  <div class="cliLead"><b>Lệnh tại ${E(C.prompt(n,s))}</b><small>Bấm để điền · ↑ ↓ lịch sử · Tab gợi ý · Enter thực hiện</small></div>
  <div id="commandList">${C.help(n,s).map(([cmd,why])=>`<button type="button" data-command="${E(cmd)}"><code>${E(cmd)}</code><span>${E(why)}</span></button>`).join('')}</div>`
 }
 function status(msg,err=false){
  message=msg;error=err;
  if($('adminStatus')){$('adminStatus').textContent=msg;$('adminStatus').classList.toggle('bad',err)}
 }
 function header(){
  const opts=ctx.opts(),src=M.byId(get(),opts.source);
  return `<div class="boxhead"><div><span class="labelTop">XƯỞNG MẠNG / GIẢ LẬP</span><h2>Quản trị thiết bị</h2></div>
   <select id="adminNode" aria-label="Chọn thiết bị">${get().nodes.map(n=>option(n.id,n.name+' · '+M.types[n.type],id)).join('')}</select>
   <button class="sq" data-panel="close" aria-label="Đóng">×</button></div>
   <div class="trialLine">${src?'Phép thử trên bàn · '+E(src.name)+' → '+E(opts.mode.toUpperCase())+' '+E(opts.mode==='dhcp'?'':opts.target):'Thêm PC để chạy thử.'}<a href="thuat-ngu.html" target="_blank" rel="noopener">Tra thuật ngữ ↗</a></div>`
 }
 function render(keep=false){
  const n=node();if(!n){box.close();return}
  const old=$('settingScroll')?.scrollTop||0;
  const list=tabs(n);
  box.innerHTML=header()+`<div class="controlGrid"><nav>${list.map(([k,t])=>`<button data-tabname="${k}" aria-pressed="${tab===k}">${t}</button>`).join('')}
   <small>${tab==='cli'?'Lệnh hợp lệ thay đổi mô hình ngay. Chỉ hỗ trợ các lệnh có trong trợ giúp.':'Bấm Áp dụng để lưu. Nút ↶ cạnh ô trả giá trị đã lưu, Hoàn tác lùi một lần sửa.'}</small></nav>
   <div id="settingScroll"><h3>${E(n.name)} / ${E(list.find(a=>a[0]===tab)[1])}</h3>${tab==='cli'?cli():`<form id="fieldsBox">${content(draft)}</form>`}</div></div>
   <div class="adminFoot"><div id="adminStatus" role="status" class="${error?'bad':''}">${E(message)}</div>
   <button data-panel="undo" ${ctx.history()?'':'disabled'}>↶ Hoàn tác</button>
   ${tab==='cli'?'<button data-panel="clear">Xóa màn hình</button>':'<button data-panel="cancel">Bỏ sửa</button><button class="dark" data-panel="apply">Áp dụng</button>'}
   <button data-panel="compare" class="run" ${ctx.opts().source?'':'disabled'}>Chạy &amp; so sánh →</button></div>`;
  if(keep)$('settingScroll').scrollTop=old;
  if(tab==='cli'){
   const lines=$('consoleLines');lines.textContent=session.output;lines.scrollTop=lines.scrollHeight;
   $('iosInput').focus({preventScroll:true})
  }
 }
 function choose(n,view,p=0){
  id=n.id;draft=M.clone(n);idx=Math.min(p,n.ports.length-1);
  const list=tabs(n);
  tab=list.some(a=>a[0]===view)?view:list[0][0];
  if(!sessions.has(id))sessions.set(id,{mode:'user',output:'CLI ngoại tuyến · Bắt đầu bằng enable, rồi configure terminal.\nGõ ? để xem lệnh. Dùng exit để lùi và end để về #.\n',history:[],cursor:0});
  session=sessions.get(id);status('');render()
 }
 function open(view,nid,p=0){
  ctx.pause();
  let n=M.byId(get(),nid);
  if(view==='cli'&&!['rt','sw'].includes(n?.type))n=get().nodes.find(x=>x.type==='rt')||get().nodes.find(x=>x.type==='sw');
  if(!n){
   id=null;draft=null;
   box.innerHTML=`<div class="boxhead"><h2>${view==='cli'?'Cần switch hoặc router':'Chưa có thiết bị'}</h2><button class="sq" data-panel="close">×</button></div><p class="emptyInfo">Kéo thiết bị vào bàn hoặc mở bài mẫu để thực hành.</p><div class="adminFoot"><button data-load="home">Mở mẫu Modem</button><button data-load="tree">Mở mẫu STP</button></div>`;
   box.showModal();return
  }
  choose(n,view,p);
  if(!box.open)box.showModal();
  if(tab==='cli')$('iosInput').focus()
 }
 function execute(cmd){
  cmd=cmd.trim();if(!cmd)return;
  const n=node(),s=session,t=M.clone(n),next={...s};
  let str;
  try{
   const msg=C.run(get(),t,next,cmd,ctx.log());
   if(JSON.stringify(t)!==JSON.stringify(n)){
    ctx.apply(t);draft=M.clone(node());status('Đã ghi vào sơ đồ.')
   }else status('');
   str=msg
  }catch(e){str='% '+e.message;status('Lệnh chưa được áp dụng.',true)}
  const oldPrompt=C.prompt(n,s);
  if(!error)Object.assign(s,next);
  s.output=(s.output+'\n'+oldPrompt+' '+cmd+'\n'+str+'\n').slice(-22000);
  s.history.push(cmd);if(s.history.length>100)s.history.shift();s.cursor=s.history.length;
  render();$('iosInput').focus()
 }
 function commit(){
  if(!dirty()){status('Cấu hình đang khớp với sơ đồ.');return true}
  try{
   if(!draft.name.trim())throw Error('Đặt tên thiết bị trước khi áp dụng.');
   ctx.apply(M.clone(draft));draft=M.clone(node());status('Đã áp dụng. Chạy lại để kiểm tra.');render(true);return true
  }catch(e){status(e.message,true);return false}
 }
 function allowChange(){
  if(!dirty())return true;
  status('Còn thay đổi chưa lưu. Bấm Áp dụng hoặc Bỏ sửa trước khi chuyển.',true);return false
 }
 box.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.field){
   setField(draft,el.dataset.field,el.type==='checkbox'?el.checked:el.value.trim());
   status(dirty()?'Đang sửa · chưa áp dụng':'')
  }
 });
 box.addEventListener('change',e=>{
  if(e.target.dataset.field==='outside'&&tab==='wan'){render(true);return}
  if(e.target.id==='adminNode'){ 
   if(!allowChange()){e.target.value=id;return}
   const other=M.byId(get(),+e.target.value);
   choose(other,tab==='cli'?'cli':'admin')
  }
 });
 box.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='promptForm')execute($('iosInput').value);else commit()});
 box.addEventListener('keydown',e=>{
  if(e.target.id!=='iosInput')return;
  const el=e.target,s=session;
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault();s.cursor=Math.max(0,Math.min(s.history.length,s.cursor+(e.key==='ArrowUp'?-1:1)));
   el.value=s.history[s.cursor]||''
  }
  if(e.key==='Tab'&&!e.shiftKey&&el.value.trim()){
   const found=C.help(node(),s).filter(([k])=>k.startsWith(el.value.toLowerCase()));
   if(found.length===1){e.preventDefault();el.value=found[0][0]}
   else if(found.length>1)status('Có nhiều lệnh. Gõ thêm ký tự hoặc dùng ?.')
  }
 });
 box.addEventListener('cancel',e=>{if(node()&&!allowChange())e.preventDefault()});
 box.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const {panel,tabname,command,revert,pidx,load}=b.dataset;
  if(load){box.close();ctx.load(load);return}
  if(panel==='close'){if(!node()||allowChange())box.close();return}
  if(command){$('iosInput').value=command;$('iosInput').focus();return}
  if(revert){setField(draft,revert,getField(node(),revert));status('Đã khôi phục giá trị đã lưu của mục này.');render(true);return}
  if(tabname){if(!allowChange())return;tab=tabname;status('');render();return}
  if(pidx!==undefined){if(!allowChange())return;idx=+pidx;render();return}
  if(panel==='apply')commit();
  if(panel==='cancel'){draft=M.clone(node());status('Đã bỏ phần sửa chưa áp dụng.');render(true)}
  if(panel==='undo'){
   if(!allowChange())return;
   const key=get().sample;ctx.undo();
   if(!node()||get().sample!==key){box.close();return}
   draft=M.clone(node());status('Đã hoàn tác lần sửa trên bàn.');render(true)
  }
  if(panel==='clear'){session.output='';render()}
  if(panel==='compare'&&(!dirty()||commit()))compare()
 });

 function comparisonTrace(g,o){
  const clone=M.clone(g);
  for(const n of clone.nodes)if(n.id===o.source&&n.type==='pc'&&n.auto){n.ip='';n.gw='';n.dns=''}
  return M.simulate(clone,o)
 }
 function compare(){
  ctx.pause();
  const opts=ctx.opts(),now=get();
  if(!opts.source){
   diff.innerHTML='<div class="boxhead"><h2>Cần máy nguồn</h2><button data-finish>×</button></div><p class="emptyInfo">Thêm PC, nối dây và chọn phép thử rồi mở lại So sánh.</p>';
   diff.showModal();return
  }
  if(!base||!M.isHost(M.byId(base,opts.source)||{}))base=M.clone(now);
  const prev=comparisonTrace(base,opts),next=comparisonTrace(now,opts);
  const summary=(g,h)=>{
   const a=M.byId(g,h.from),b=M.byId(g,h.to);
   return [h.kind,h.w?a.name+' '+M.portName(a,h.p)+' → '+b.name+' '+M.portName(b,h.q):b.name,
    h.sip?h.sip+' → '+h.dip:'',h.proto,h.ttl!==undefined?'TTL '+h.ttl:'',h.tag?'thẻ '+h.tag:h.dv?'VLAN '+h.dv:'',h.sm?h.sm+' → '+h.dm:'',h.desc,h.fix].filter(Boolean)
  };
  const before=prev.map(h=>summary(base,h)),after=next.map(h=>summary(now,h));
  const num=Math.max(prev.length,next.length);
  const changed=Array.from({length:num},(_,i)=>JSON.stringify(before[i])!==JSON.stringify(after[i]));
  const start=changed.indexOf(true);
  const trail=(g,arr)=>arr.filter(h=>h.w&&['SYN','Echo Request','DNS hỏi','Discover'].includes(h.kind)).map(h=>h.from+'-'+h.to);
  const same=JSON.stringify(trail(base,prev))===JSON.stringify(trail(now,next));
  const end=(label,arr)=>{
   const h=arr.at(-1);
   return `<div class="finish ${h.error?'no':''}"><small>${label} · ${arr.filter(x=>x.w).length} lượt qua dây</small><b>${E(h.kind)}</b><span>${E(h.desc)} ${E(h.fix||'')}</span></div>`
  };
  const line=(arr,i,current)=>{
   const v=arr[i];if(!v)return '<div class="missing">—</div>';
   const html=`<b>${E(v[0])} · ${E(v[1])}</b><span>${E(v.slice(2).join(' · '))}</span>`;
   return current?`<button data-jump="${i}">${html}</button>`:`<div>${html}</div>`
  };
  diff.innerHTML=`<div class="boxhead"><div><span class="labelTop">${E(M.byId(now,opts.source).name)} / ${E(opts.mode.toUpperCase())} ${opts.mode==='dhcp'?'':E(opts.target)}</span><h2>Trước và sau</h2></div><button data-mark>Lấy mốc mới</button><button data-finish aria-label="Đóng" class="sq">×</button></div>
   <div class="results">${end('Mốc trước khi sửa',prev)}${end('Cấu hình hiện tại',next)}</div>
   <div class="compareLead">${start<0?'Cùng kết quả và các bước. Thử đổi thông số áp dụng cho lưu lượng này.':(same?'Cùng đường yêu cầu chính. Đối chiếu các trường và phản hồi.':'Chuỗi chặng yêu cầu đã thay đổi.')+' Khác từ bước '+(start+1)+'.'} <label class="check"><input id="diffOnly" type="checkbox">Chỉ hiện bước khác</label></div>
   <div class="compareBody">${changed.map((ch,i)=>`<div class="pairRow ${ch?'changed':''}"><small>${i+1}</small>${line(before,i,false)}${line(after,i,true)}</div>`).join('')}</div>
   <div class="adminFoot"><small>Đối chiếu theo số bước. PC tự động xin IP lại ở cả hai lần. Chọn dòng bên phải để xem trên sơ đồ.</small><button class="run" data-jump="${start<0?next.length-1:Math.min(start,next.length-1)}">Xem trên sơ đồ →</button></div>`;
  if(!diff.open)diff.showModal();
  diff.querySelector('.compareBody').scrollTop=0;
  if(start>1){
   const r=diff.querySelector('.changed'),b=diff.querySelector('.compareBody');
   b.scrollTop=r.getBoundingClientRect().top-b.getBoundingClientRect().top-50
  }
  diff.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-mark')){base=M.clone(get());compare();return}
   if(b.dataset.jump!==undefined){diff.close();box.close();ctx.replay(opts,+b.dataset.jump,next)}
  };
 }
 diff.addEventListener('click',e=>{if(e.target.closest('[data-finish]'))diff.close()});
 diff.addEventListener('change',e=>{if(e.target.id==='diffOnly')diff.querySelector('.compareBody').classList.toggle('only',e.target.checked)});
 $('launchAdmin').onclick=()=>open('admin',ctx.pick(),ctx.port());
 $('launchCli').onclick=()=>open('cli',ctx.pick(),ctx.port());
 $('launchDiff').onclick=compare;
 document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>ctx.load(b.dataset.preset));
 return {capture,reset,open}
}
