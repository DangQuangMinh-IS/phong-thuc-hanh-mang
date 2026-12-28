const NetPlus=(()=>{
 const areas=[
  ['Nền tảng mạng','Networking Concepts',23,'di','Theo từng gói'],
  ['Triển khai','Network Implementation',20,'labnet','Tính subnet và xem tuyến'],
  ['Vận hành','Network Operations',19,'labnet','Tình huống phục hồi'],
  ['Bảo mật','Network Security',14,'phien','Kiểm tra phiên'],
  ['Xử lý sự cố','Network Troubleshooting',24,'labnet','Chẩn đoán theo bằng chứng']
 ];
 const material='https://lecbyo.files.cmp.optimizely.com/download/35a7403ab73211ef9dcda6f347fbf652';
 const bank=mucTieu.flatMap(([id,title,,,items])=>items.map(([q,...rest],j)=>({key:id+'-'+j,id,title,q,options:rest.slice(0,4),explain:rest[4]})));
 const byKey=k=>bank.find(r=>r.key===k);
 const domain=id=>Number(id[0])-1;
 const find=id=>mucTieu.find(t=>t[0]===id);
 const key='mang-n10-009-study-v1';
 let persist=true;
 const memory={done:{},practice:{},last:null};
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old&&old.done&&old.practice){
   for(const [id] of mucTieu)if(old.done[id]===true)memory.done[id]=true;
   for(const {key:k} of bank)if(typeof old.practice[k]==='boolean')memory.practice[k]=old.practice[k];
   if(Array.isArray(old.last)&&old.last.length<=bank.length&&old.last.every(r=>byKey(r.key)&&Number.isInteger(r.choice)&&r.choice>=-1&&r.choice<4))memory.last=old.last;
  }
 }catch{persist=false}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(memory))}catch{persist=false}
  if($('localNote'))$('localNote').textContent=storageNote()
 }
 function storageNote(){return persist?'Tiến độ và bài gần nhất lưu trong trình duyệt này. Chuyển máy hoặc xóa dữ liệu có thể mất kết quả.':'Trình duyệt đang hạn chế lưu dữ liệu. Kết quả chỉ còn trong lần mở hiện tại.'}
 const numberDone=rows=>rows.filter(r=>memory.done[r[0]]).length;
 const groupRows=d=>mucTieu.filter(([id])=>domain(id)===d);
 const weeks=[
 ['1 · Máy và dây','Học bài 01–04 và mục 1.1–1.6. Vẽ đường đi, chỉ ra cổng, IP, MAC, đọc được khung số 4.'],
 ['2 · IPv4 và IPv6','Làm 1.7–1.8 và 3.4. Chia /24 theo ba nhu cầu, đọc bảng tuyến, giải thích khi nào cần gateway và so sánh ARP với Neighbor Discovery.'],
 ['3 · Hạ tầng','Làm 2.1–2.4. Vẽ hai switch nối trunk, ba VLAN, cổng access, Wi-Fi và đường dự phòng. Dùng bài 11 kiểm tra các quyết định.'],
 ['4 · Vận hành','Làm 3.1–3.5. Lập sơ đồ, bảng địa chỉ, nhật ký thay đổi, kế hoạch quay lui, tính thời gian và mức mất dữ liệu khi phục hồi.'],
 ['5 · Ứng dụng và danh tính','Làm bài 05–09 và 4.1–4.3. Chỉ ra chỗ kết thúc TLS, phân biệt xác thực, phân quyền, lọc mạng và kiểm soát phiên.'],
 ['6 · Xử lý sự cố','Làm 5.1–5.5 và cả 7 tình huống ở bài 11. Với mỗi ca, nêu bằng chứng, hai giả thuyết, phép thử, cách khắc phục và kiểm tra lại.'],
 ['7 · Tổng hợp','Kể bài 10 không nhìn lời giải. Luyện 50 câu, quay lại mục sai. Thử trên thiết bị hoặc phòng lab được phép, nhất là cáp, VLAN, Wi-Fi, định tuyến, giám sát và khôi phục.']
 ];
 const ports=[
 ['FTP','TCP 20/21','21 điều khiển, 20 thường dùng phía server cho dữ liệu active'],
 ['SSH / SFTP','TCP 22','Quản trị hoặc truyền tệp qua SSH'],
 ['Telnet','TCP 23','Cũ, không bảo vệ nội dung như SSH'],
 ['SMTP','TCP 25 / 587','Chuyển thư giữa máy chủ / ứng dụng gửi thư'],
 ['DNS','UDP, TCP 53','Phân giải tên, TCP cũng dùng khi cần'],
 ['DHCPv4','UDP 67 / 68','Server / client'],
 ['TFTP','UDP 69','Yêu cầu ban đầu để truyền tệp đơn giản'],
 ['HTTP / HTTPS','TCP 80 / 443','HTTP/3 thường dùng QUIC qua UDP 443'],
 ['NTP','UDP 123','Đồng bộ giờ'],
 ['SNMP','UDP 161 / 162','Truy vấn / thông báo'],
 ['LDAP / LDAPS','TCP 389 / 636','Dịch vụ thư mục / LDAP qua TLS'],
 ['SMB','TCP 445','Chia sẻ tệp'],
 ['Syslog','UDP 514','Chuyển log truyền thống, có biến thể bảo mật'],
 ['RDP','TCP, UDP 3389','Màn hình từ xa'],
 ['SIP','5060 / 5061','Báo hiệu thoại, 5061 thường dùng TLS']
 ];
 const focus=[
  ['Từ bit đến subnet IPv6','Một chữ số hệ 16 biểu diễn 4 bit. IPv6 có 8 nhóm, mỗi nhóm tối đa 4 chữ số hệ 16. Có thể bỏ số 0 đứng đầu và dùng :: một lần cho chuỗi nhóm 0 liên tiếp. Ví dụ 2001:db8:20:1::7/64 và 2001:db8:20:1::8/64 cùng có 64 bit đầu giống nhau.','::1 là loopback. fe80::/10 là link-local. Gói IPv6 dùng Hop Limit thay TTL. Neighbor Discovery dùng ICMPv6 để tìm địa chỉ liên kết và router. Địa chỉ MAC được dùng bên dưới IP trên Ethernet dù chạy IPv4 hay IPv6.','So với 2001:db8:20:1::7/64, đích 2001:db8:20:2::7/64 khác ở nhóm thứ tư. Hai địa chỉ thuộc hai tiền tố /64 khác nhau.'],
  ['Phân biệt VLAN, subnet và định tuyến','VLAN giới hạn miền chuyển khung. Subnet mô tả nhóm địa chỉ IP. Thông thường một VLAN dữ liệu ứng với một subnet. Máy ở VLAN 20 cần router hoặc switch lớp 3 để nói chuyện với VLAN 30. Đường trunk chỉ chuyển các VLAN được cho phép.','Trên một switch, bảng MAC giúp chọn cổng phát. Trên router, bảng tuyến giúp chọn chặng tiếp theo. Bảng ARP giúp tìm MAC của chặng đó trên Ethernet IPv4. Giao thức khám phá láng giềng như LLDP giúp quản trị viên kiểm tra thiết bị nối trực tiếp.','Trong bài 11, thử để trunk chỉ mang VLAN 20. Thu ngân có thể vào mạng nhưng khách bị ảnh hưởng. Một thay đổi cần xác minh cả các dịch vụ liên quan.'],
  ['Đọc dịch vụ từ góc vận hành','Một địa chỉ DHCP đặt trước gắn thiết bị với IP mong muốn, còn vùng loại trừ giữ DHCP không cấp một số địa chỉ động. Nếu hết dải, máy mới có thể lỗi dù máy đã có hợp đồng cấp phát vẫn chạy.','Một resolver biết địa chỉ bản ghi A trong thời lượng TTL của DNS. TTL này tính theo thời gian lưu, khác TTL IPv4 dùng giới hạn chặng. Sau thay đổi DNS, hai máy dùng cache khác nhau có thể tạm nhận kết quả khác nhau.','Theo dõi tỷ lệ dùng địa chỉ, số lỗi truy vấn, thời điểm thay đổi và tình trạng dịch vụ. Khi nhiều hệ thống cùng ghi log, kiểm tra múi giờ và NTP trước khi so sánh thời điểm.'],
  ['Phân biệt biện pháp bảo vệ','Bảo mật nội dung, toàn vẹn và sẵn sàng lần lượt là confidentiality, integrity và availability. TLS bảo vệ dữ liệu đang truyền. Mã hóa đĩa giúp bảo vệ dữ liệu lưu trữ. Dự phòng giúp duy trì dịch vụ khi lỗi.','RADIUS thường dùng với 802.1X, TACACS+ thường dùng quản trị thiết bị. LDAP tra cứu thư mục. SAML và OpenID Connect hỗ trợ đăng nhập liên kết. Không nên coi việc có IP nội bộ là bằng chứng về danh tính.','Một SSID giả có thể trông giống mạng hợp lệ. Xác minh đúng danh tính hạ tầng, kiểm tra chính sách kết nối, báo đội phụ trách khi có cảnh báo bất thường. Tránh nhập thông tin thật vào môi trường học.'],
  ['Đọc kết quả theo từng tầng','Không có link thì xem nguồn và dây trước. Có link nhưng địa chỉ sai thì xem VLAN và cấp phát. Có IP mà chỉ đi được cùng mạng thì xem mask, gateway, tuyến và chính sách. Nếu IP đến được nhưng tên lỗi, kiểm tra DNS.','Có TCP chưa chứng minh TLS sẽ thành công. Khi TLS lỗi, kiểm tra đồng hồ, tên chứng chỉ và chuỗi tin cậy. Nếu có mã HTTP thì kiểm tra bên nào trả mã đó. Mã 503 có thể đến từ bộ chia tải trước khi ứng dụng thấy yêu cầu.','Đừng kết luận từ duy nhất một lần ping thất bại. Một số thiết bị không trả lời ICMP nhưng vẫn phục vụ ứng dụng. Kết hợp thử đúng dịch vụ, phạm vi ảnh hưởng và số liệu theo cùng thời gian.']
 ];
 let chosen='1.1';
 function plan(){
  return heading('Lộ trình CompTIA Network+','N10-009 · 25 mục tiêu trong 5 nhóm. Học theo từng kỹ năng, giải thích lại bằng lời và đối chiếu với đề cương trước khi đăng ký thi.')+`<div class="stack">
  <div class="notice">Bài ôn tự soạn theo <a href="${material}">đề cương N10-009 V9 của CompTIA</a>. Bài thi gồm trắc nghiệm và bài thực hành theo tình huống, tối đa 90 câu trong 90 phút. Phần trăm dưới đây là trọng số nhóm trên đề cương. Đây là bộ luyện nền và tự đánh giá, chưa thay thế thực hành trên hạ tầng thật.</div>
  <details><summary>Kế hoạch 7 tuần gợi ý · Điều chỉnh theo tiến độ</summary>${weeks.map(([w,p])=>`<h3>${w}</h3><p>${p}</p>`).join('')}<p>Với mỗi buổi, dành thời gian dự đoán trước khi bấm, làm lại không nhìn gợi ý rồi ghi một điều chưa giải thích được. Có thể lặp tuần nếu chưa làm độc lập.</p></details>
  <section class="panel pad stack">
   <div class="flex between"><h2 id="roadCount"></h2><a class="action" href="#thi">Luyện đề →</a></div>
   <div class="net-domains" id="netDomains"></div>
   <div id="netChapters" class="keys"></div><div id="netLesson" class="stack"></div>
   <small id="localNote">${storageNote()}</small>
  </section>
  <details><summary>Tra nhanh cổng và dịch vụ thường gặp</summary><p>Cổng mặc định là manh mối, không thể tự chứng minh ứng dụng đang chạy. Ví dụ máy chủ của bài học dùng cổng tạm thay cho 80.</p><div class="net-port">${ports.map(([name,port,role])=>`<div><b>${name}</b><code>${port}</code><span>${role}</span></div>`).join('')}</div><a href="https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml">Danh bạ dịch vụ IANA</a></details>
  <details><summary>Tự kiểm tra trước khi thi</summary>
  <ul><li>Với mỗi mục trong PDF, diễn giải được các thuật ngữ tiếng Anh, chọn được công cụ, nêu được lý do loại phương án sai. Đọc cả các gạch đầu dòng chi tiết của đề cương.</li>
  <li>Tự chia VLSM, đọc tuyến IPv4 và IPv6, giải thích luồng qua VLAN và tự thực hành cấu hình switch, AP, DHCP và ACL trên thiết bị hoặc trình giả lập phù hợp.</li>
  <li>Lập sơ đồ vật lý và logic, đo hiệu năng, đọc log, xác minh sao lưu và diễn tập phục hồi trong môi trường được phép.</li>
  <li>Luyện thêm các tình huống chưa từng gặp, gồm cả bài thao tác và tài liệu tiếng Anh. Kiểm tra lại mã đề tại thời điểm đăng ký. CompTIA khuyến nghị khoảng 9–12 tháng kinh nghiệm thực hành mạng.</li></ul>
  <p>Ứng dụng này tóm lược 25 mục tiêu lớn, không mô phỏng đầy đủ thiết bị, Wi-Fi thực địa hay mọi dạng câu hỏi chính thức. Không có ngưỡng điểm nội bộ nào bảo đảm đỗ.</p></details>
  </div>`
 }
 function redraw(){
  const d=domain(chosen);
  $('roadCount').textContent=numberDone(mucTieu)+' / 25 mục đã tự xác nhận';
  $('netDomains').innerHTML=areas.map(([vi,en,weight],i)=>{
   const rows=groupRows(i),n=numberDone(rows);
   return `<button onclick="NetPlus.select('${rows[0][0]}')" aria-pressed="${d===i}"><b>${i+1}. ${vi} · ${weight}%</b><small>${en}</small><progress value="${n}" max="${rows.length}" aria-label="${vi}"></progress><small>Đã học ${n}/${rows.length}</small></button>`
  }).join('');
  $('netChapters').innerHTML=groupRows(d).map(([id])=>`<button aria-pressed="${id===chosen}" onclick="NetPlus.select('${id}')">${id}${memory.done[id]?' ✓':''}</button>`).join('')
 }
 function select(id=chosen){
  chosen=id;redraw();
  const row=find(id),[,,body,exercise]=row;
  const next=mucTieu[mucTieu.indexOf(row)+1];
  const [,,,href,cta]=areas[domain(id)];
  const checked=bank.filter(r=>r.id===id&&memory.practice[r.key]===true).length;
  $('netLesson').innerHTML=`<h2>${id} · ${row[1]}</h2><p>${body}</p>
   <div class="notice"><b>Tự giải thích.</b> ${exercise}</div>
   <div class="flex between"><span>${link(href,cta)}</span><span class="micro">Câu đã làm đúng ở lần trả lời gần nhất · ${checked}/2</span></div>
   <label class="net-check"><input id="netDone" type="checkbox" ${memory.done[id]?'checked':''}> Tôi đã tự giải thích và thực hiện được bài tập này</label>
   <div class="flex between"><button onclick="NetPlus.drill('${id}')">Luyện 2 câu mục này</button>${next?`<button class="primary" onclick="NetPlus.select('${next[0]}')">Tiếp · ${next[0]} →</button>`:'<a href="#thi">Luyện tổng hợp →</a>'}</div>`;
  const [topic,...notes]=focus[domain(id)];
  $('netLesson').insertAdjacentHTML('beforeend',`<details><summary>Đọc sâu nhóm ${domain(id)+1} · ${topic}</summary>${notes.map(t=>`<p>${t}</p>`).join('')}</details>`);
  $('netDone').onchange=e=>{memory.done[id]=e.target.checked;save();redraw()}
 }

 let attempt=null,handle=null;
 const shuffle=a=>{const v=[...a];for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v};
 function exam(){
  return heading('Luyện Network+ theo tình huống','50 câu tự soạn, hai câu cho mỗi mục lớn. Đáp án và lý do sẽ hiện khi nộp. Thử thêm bảy bài thao tác ở mục 11 để luyện đọc bằng chứng.')+`<section class="panel pad stack" id="examBoard"></section>`
 }
 const missed=()=>bank.filter(r=>memory.practice[r.key]===false);
 function resume(){
  if(attempt){question();return}
  const m=missed().length;
  $('examBoard').innerHTML=`<h2>Chọn buổi luyện</h2>
   <div class="flex"><button class="primary" onclick="NetPlus.begin('short')">10 câu · 2 mỗi nhóm</button><button onclick="NetPlus.begin('full')">50 câu · 50 phút</button>
   <button onclick="NetPlus.begin('wrong')" ${m?'':'disabled'}>Ôn ${m} câu chưa đúng</button></div>
   <h3>Luyện riêng một nhóm</h3>
   <div class="keys">${areas.map(([name],i)=>`<button onclick="NetPlus.begin(${i})">${name} · ${groupRows(i).length*2} câu</button>`).join('')}</div>
   <p class="muted">Chỉ chế độ 50 câu có giới hạn thời gian. Có thể đổi câu trả lời trước khi nộp. Đồng hồ vẫn chạy khi chuyển bài, tải lại trang sẽ bỏ lượt chưa nộp. Khi hết giờ, bài được chấm ở lần hiển thị kế tiếp. Điểm thô không tương đương thang điểm của CompTIA.</p>
   ${memory.last?.length?'<div><button onclick="NetPlus.last()">Xem kết quả gần nhất</button></div>':''}
   <div class="notice">Muốn kiểm tra một mục cụ thể? Mở ${link('network','lộ trình 25 mục')}, chọn mục và bấm “Luyện 2 câu mục này”.</div>`
 }
 function begin(type){
  let list=type==='short'?areas.flatMap((_,i)=>shuffle(bank.filter(r=>domain(r.id)===i)).slice(0,2)):
   type==='full'?bank:type==='wrong'?missed():typeof type==='number'?bank.filter(r=>domain(r.id)===type):bank.filter(r=>r.id===type);
  if(!list.length)return;
  attempt={index:0,rows:shuffle(list).map(r=>({key:r.key,choice:-1,order:shuffle([0,1,2,3])})),end:type==='full'?Date.now()+3000000:0};
  if(current==='thi')question();else location.hash='thi'
 }
 function drill(id){if(attempt){location.hash='thi';return}begin(id)}
 function stop(){clearInterval(handle);handle=null}
 function tick(){
  if(!attempt?.end||!$('clockN')){stop();return}
  const t=Math.ceil((attempt.end-Date.now())/1000);
  if(t<=0){finish();return}
  $('clockN').textContent=number(Math.floor(t/60))+':'+number(t%60)
 }
 function question(){
  stop();
  if(!attempt){resume();return}
  const {index:i,rows}=attempt,r=rows[i],item=byKey(r.key),filled=rows.filter(a=>a.choice>=0).length;
  $('examBoard').innerHTML=`<div class="flex between"><span class="tag">Câu ${i+1} / ${rows.length} · Mục ${item.id}</span><span class="micro">Đã chọn ${filled} / ${rows.length}</span><b id="clockN">Không giới hạn</b></div>
   <h2>${item.q}</h2>
   <div class="answers">${r.order.map((a,k)=>`<button type="button" aria-pressed="${r.choice===a}" onclick="NetPlus.pick(${a})">${String.fromCharCode(65+k)}. ${item.options[a]}</button>`).join('')}</div>
   <div class="flex between"><button onclick="NetPlus.move(-1)" ${i===0?'disabled':''}>← Trước</button><button onclick="NetPlus.move(1)" ${i===rows.length-1?'disabled':''}>Sau →</button><button class="primary" onclick="NetPlus.submit()">Nộp bài</button></div>
   <div class="net-numbers">${rows.map((a,k)=>`<button onclick="NetPlus.go(${k})" aria-label="Câu ${k+1}${a.choice<0?' chưa trả lời':' đã trả lời'}" class="${a.choice<0?'':'filled'}" aria-pressed="${i===k}">${k+1}</button>`).join('')}</div>
   <div id="askFinish" aria-live="polite"></div>`;
  if(attempt.end){handle=setInterval(tick,500);tick()}
 }
 function pick(a){if(attempt.end&&Date.now()>=attempt.end){finish();return}attempt.rows[attempt.index].choice=a;question()}
 function go(i){attempt.index=i;question()}
 function move(d){go(attempt.index+d)}
 function submit(){
  const blanks=attempt.rows.filter(r=>r.choice<0).length;
  if(!blanks){finish();return}
  $('askFinish').innerHTML=`<div class="tip">Còn ${blanks} câu trống. Khi nộp, câu trống tính là chưa đúng.<div class="flex gap"><button onclick="NetPlus.blank()">Về câu trống</button><button onclick="NetPlus.finish()">Vẫn nộp</button></div></div>`;
  $('askFinish').scrollIntoView({block:'nearest'})
 }
 const reviewLab={
  '1.1':'chuyen-sau.html#record','1.2':'index.html#do','1.3':'hoc-nghe.html#phat/2/1','1.4':'chuyen-sau.html#socket',
  '1.5':'index.html#do','1.6':'xuong-mang.html','1.7':'index.html#labnet','1.8':'hoc-nghe.html#mang/2/1',
  '2.1':'hoc-nghe.html#mang','2.2':'hoc-nghe.html#vlan','2.3':'hoc-nghe.html#mang/1/1','2.4':'van-hanh.html#rack',
  '3.1':'van-hanh.html#auto','3.2':'hoc-nghe.html#do','3.3':'do-an.html#restore','3.4':'do-an.html#dns','3.5':'van-hanh.html#rack',
  '4.1':'hoc-nghe.html#he/2/1','4.2':'van-hanh.html#monitor','4.3':'hoc-nghe.html#vlan/1/1',
  '5.1':'do-an.html','5.2':'xuong-mang.html','5.3':'do-an.html#wifi','5.4':'chuyen-sau.html#byte','5.5':'phong-lab.html#doc'
 };
 function finish(){
  stop();
  memory.last=attempt.rows.map(({key,choice})=>({key,choice}));
  for(const a of memory.last)memory.practice[a.key]=a.choice===0;
  attempt=null;save();last()
 }
 function last(){
  const rows=memory.last;
  const right=rows.filter(r=>r.choice===0).length;
  const scores=areas.map(([name,,weight],d)=>{
   const a=rows.filter(r=>domain(byKey(r.key).id)===d);
   const n=a.filter(r=>r.choice===0).length;
   return a.length?`<div class="net-score"><b>${name} · ${weight}% đề cương</b><progress value="${n}" max="${a.length}"></progress><span>${n}/${a.length}</span></div>`:'';
  }).join('');
  const ids=Array.from(new Set(rows.filter(a=>a.choice!==0).map(r=>byKey(r.key).id)));
  $('examBoard').innerHTML=`<h2>Đúng ${right} / ${rows.length} · ${Math.round(100*right/rows.length)}%</h2><div>${scores}</div>
  <p class="muted">Tỷ lệ trả lời đúng của bộ tự luyện, không dự báo đỗ hay trượt.</p>
  <div class="keys"><button class="primary" onclick="NetPlus.resume()">Chọn buổi khác</button>${missed().length?'<button onclick="NetPlus.begin(\'wrong\')">Ôn các câu chưa đúng</button>':''}</div>
  ${ids.length?'Mở lại các mục cần ôn':'Hãy giải thích đáp án mà không nhìn gợi ý.'}<div class="keys">${ids.map(id=>`<button onclick="NetPlus.review('${id}')">${id} · ${find(id)[1]}</button>`).join('')}</div>
  ${rows.map((a,i)=>{
   const q=byKey(a.key);
   return `<details ${a.choice===0?'':'open'}><summary>${i+1} · ${a.choice===0?'Đúng':a.choice<0?'Bỏ trống':'Cần ôn'} · ${q.q}</summary><p>Bạn chọn <b>${q.options[a.choice]||'Chưa trả lời'}</b>.</p><p>Đáp án đúng là <b>${q.options[0]}</b>. ${q.explain}</p>${a.choice!==0?`<a target="_blank" rel="noopener" href="${reviewLab[q.id]}">Thử lại trong mô phỏng ↗</a>`:''}</details>`
  }).join('')}`;
  $('examBoard').scrollIntoView({block:'start'})
 }
 return {plan,select,exam,resume,begin,drill,stop,pick,go,move,submit,finish,last,blank(){go(attempt.rows.findIndex(r=>r.choice<0))},review(id){chosen=id;location.hash='network'}};
})();
