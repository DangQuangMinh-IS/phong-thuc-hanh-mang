const BanMang=(()=>{
 const labs=[
 ['VLAN và cấp phát','2.2 · 3.4 · 5.3','Một máy mới không mở được trang nội bộ. Giữ nguyên thiết kế, chọn các bước khôi phục cho cổng máy khách.',
'Máy kế bên     192.168.20.70/26, VLAN 20\nMáy bị lỗi     169.254.6.7/16, không gateway\nCổng máy       Link up, access VLAN 30\nUplink         Trunk cho VLAN 10 và 20\nBảng thiết kế  Máy khách VLAN 20, DHCP qua relay',
 [['Dấu hiệu quan trọng nhất?',['DNS trả 404','Sai VLAN ở cổng máy','JWT hết hạn'],1,'Máy vào VLAN 30 trong khi thiết kế và trunk dành VLAN 20 cho máy khách.'],
 ['Thay đổi nào đúng thiết kế?',['Chuyển access về VLAN 20','Đặt trunk cho máy khách','Tăng TTL DNS'],0,'Sửa cổng trong mô hình để máy quay lại đúng miền cấp phát.'],
 ['Kiểm tra sau thay đổi?',['Chỉ nhìn đèn link','Chỉ đọc nguồn HTML','Nhận lại DHCP, kiểm tra IP, gateway, DNS và trang'],2,'Cần xác minh dịch vụ đầu cuối sau khi nhận đúng cấu hình.']]],
 ['Đường đi của gói','1.7 · 2.1 · 5.3','Máy 192.168.20.70/26 muốn đến 10.5.9.33. Các tuyến dưới đây đã được cài trên router.',
'Gateway LAN    192.168.20.65\n10.0.0.0/8     qua R1\n10.5.0.0/16    qua R2\n10.5.9.0/24    qua R3\n0.0.0.0/0      qua ISP',
 [['Máy hỏi ARP cho ai?',['10.5.9.33','192.168.20.65','ISP ở xa'],1,'Gói đi xa cần MAC của chặng kế tiếp trong LAN.'],
 ['Router chọn tuyến nào?',['R1','R2','R3','ISP'],2,'Tuyến /24 là tuyến khớp cụ thể nhất.'],
 ['Nếu tuyến qua R3 bị rút, còn đường nào khớp tốt nhất?',['R2','ISP','Không còn tuyến'],0,'Trong bảng còn /16, /8 và /0 khớp, nên chọn /16.']]],
 ['Khôi phục dịch vụ','3.2 · 3.3','So sánh yêu cầu kinh doanh với lần thử phục hồi. Tất cả mốc thời gian thuộc cùng ngày.',
'Yêu cầu        RPO 10 phút, RTO 60 phút\nBản khôi phục  09:45\nSự cố          10:00\nHoạt động lại  10:40',
 [['Có thể mất bao nhiêu phút dữ liệu?',['10','15','40'],1,'Từ 09:45 đến 10:00 là 15 phút.'],
 ['Dịch vụ gián đoạn bao lâu?',['15 phút','55 phút','40 phút'],2,'Tính từ lúc sự cố đến lúc dịch vụ hoạt động lại.'],
 ['Mục tiêu nào chưa đạt?',['RPO','RTO','Không mục tiêu nào'],0,'Độ cũ 15 phút vượt giới hạn 10. Thời gian 40 phút vẫn trong mục tiêu 60.']]],
 ['Wi-Fi và cuộc gọi','2.3 · 5.4 · 5.5','Nhân viên gần AP gọi bị ngắt quãng. Sau đây là số liệu của bài tập, đo cùng khoảng thời gian.',
'Đường có dây   RTT 18–21 ms, mất 0%\nWi-Fi          RTT 20–220 ms, mất 4%\nAP 1, 2, 3     2,4 GHz · 20 MHz · cùng kênh 6\nThiết bị       Tín hiệu mạnh, thời gian phát bận 94%',
 [['Tập trung kiểm tra trước ở đâu?',['Vùng vô tuyến gần người gọi','Máy chủ web ở xa','Ổ cứng máy gọi'],0,'Đường có dây ổn, trong khi thời gian phát bận cao. Chưa nên kết luận chỉ từ cường độ tín hiệu.'],
 ['Công cụ phù hợp để kiểm tra kênh?',['Bộ thử cáp đồng','Máy phân tích Wi-Fi','DNS resolver'],1,'Khảo sát kênh, mức sử dụng và vùng phủ để kiểm chứng.'],
 ['Ở nơi cho phép, thử bố trí ba AP 20 MHz thế nào?',['1, 2, 3','6, 6, 6','1, 6, 11 rồi đo lại'],2,'Quy hoạch kênh giảm tranh chấp và chồng lấn. Cần đo lại cả chất lượng cuộc gọi.']]],
 ['Phân quyền trong cụm','4.1 · 4.3','So sánh nhật ký của hai máy chủ. Cùng một người vừa đăng nhập thành công tại A.',
'A · POST /login     200  tạo phiên riêng ở A\nB · GET /me         401  có mã, không có phiên ở B\nA · GET /me         200  học viên An\nA · GET /admin      403  vai trò student',
 [['Vì sao B trả 401?',['MAC nguồn đổi','Không đọc được phiên của A','Thiếu quyền quản trị'],1,'Mã đã đến nơi nhưng B không có hồ sơ để đối chiếu.'],
 ['Muốn hoạt động khi đổi nút mà vẫn dùng ID phiên, chọn gì?',['Mở quyền quản trị','Chỉ đổi địa chỉ DNS','Kho phiên dùng chung có dự phòng'],2,'Các nút tra được cùng một hồ sơ. Kho cũng cần đảm bảo tính sẵn sàng.'],
 ['Xử lý phản hồi 403 ở A thế nào?',['Giữ từ chối nếu An không được phép','Bỏ kiểm tra quyền','Tạo cookie mới có tên admin'],0,'Đây là phân quyền hợp lệ, không phải lỗi đường truyền.']]],
 ['DNS hay đường truyền?','3.4 · 5.1 · 5.5','Chọn giả thuyết dựa vào đầu ra đã có. Không cần thao tác với mạng thật.',
'Máy báo lỗi    IP 192.168.20.70/26, DNS 192.168.20.100\nMáy tốt        IP 192.168.20.71/26, DNS 192.168.20.66\nỨng dụng       Kết nối TCP tới IP dịch vụ thành công\nTra may.test   DNS .100 timeout, DNS .66 trả 203.0.113.8\nHồ sơ          DNS đúng của VLAN là .66',
 [['Bằng chứng chỉ đến đâu?',['DNS máy trạm bị cấu hình sai','Mọi router đều mất điện','Ứng dụng đã từ chối quyền admin'],0,'IP đi được, truy vấn qua DNS đúng thành công, cấu hình DNS không theo hồ sơ.'],
 ['Cách kiểm tra tên phù hợp?',['Đo PoE','Tra bằng nslookup và đối chiếu máy tốt','Đổi cookie'],1,'Kiểm tra trực tiếp việc phân giải và máy đang trả lời.'],
 ['Sau khi khôi phục cấu hình được duyệt, nên làm gì?',['Đổi VLAN ngẫu nhiên','Chỉ xóa cache CSS','Kiểm tra phân giải, mở trang bằng tên, ghi lại kết quả'],2,'Xác minh từ góc nhìn người dùng và lưu dấu vết thay đổi.']]],
 ['Dung lượng mạng và PoE','1.7 · 2.4 · 5.2','Chọn kích thước subnet nhỏ nhất đủ dùng và phương án nguồn phù hợp. Đây là LAN IPv4 thông thường.',
'Thiết bị cần IP  36 máy trạm + 6 AP + 4 camera + 1 gateway\nTải PoE          Mỗi AP 15 W, mỗi camera 10 W\nSwitch           Còn 120 W cấp cho PoE',
 [['Tiền tố nhỏ nhất về số địa chỉ vẫn đủ nhu cầu?',['/27','/26','/25'],1,'47 địa chỉ dùng được cần /26 với 62 IP host. /27 chỉ có 30.'],
 ['Tổng nhu cầu nguồn tối đa?',['130 W','120 W','100 W'],0,'6 × 15 + 4 × 10 = 130 W.'],
 ['Phương án phù hợp?',['Chia lại subnet để tăng PoE','Giảm TTL','Bổ sung nguồn PoE phù hợp và tính dự phòng'],2,'Thiếu ít nhất 10 W, cần đủ ngân sách điện lẫn đúng chuẩn thiết bị.']]]
 ];
 const samples=[['192.168.20.70',26,'192.168.20.66'],['192.168.20.70',26,'192.168.20.130'],['10.18.47.9',20,'10.18.32.1']];
 const ipNum=val=>{const p=val.trim().split('.');if(p.length!==4||!p.every(n=>/^(0|[1-9][0-9]{0,2})$/.test(n)&&+n<=255))return null;return p.reduce((s,n)=>s*256+Number(n),0)};
 const dotted=n=>[24,16,8,0].map(k=>(n>>>k)&255).join('.');
 function calc(){
   const a=ipNum($('addr').value),b=ipNum($('destIp').value),n=Number($('cidr').value);
   if(a===null||b===null||!Number.isInteger(n)||n<8||n>30){$('ipResult').innerHTML='<div class="tip" role="alert">Hãy nhập IPv4 gồm 4 số từ 0 đến 255 và tiền tố từ 8 đến 30.</div>';return}
   const block=2**(32-n),base=Math.floor(a/block)*block,end=base+block-1,local=b>=base&&b<=end;
   const mask=dotted(2**32-block),bits=a.toString(2).padStart(32,'0');
   const special=x=>x<2**24?'Dải 0/8 dành cho địa chỉ đặc biệt.':x>>>24===127?'Loopback 127/8 xử lý nội bộ, không gửi khung ra gateway.':x===4294967295?'Broadcast giới hạn trong liên kết, router không chuyển tiếp.':x>>>28===14?'Multicast 224/4 dùng địa chỉ nhóm, không ARP như host unicast.':x>>>28===15?'Dải dành riêng ngoài bài unicast.':'';
   let result=special(a)?'Chọn IP nguồn unicast. '+special(a):a===base||a===end?'Địa chỉ nguồn là địa chỉ mạng hoặc broadcast. Hãy chọn địa chỉ host.':special(b)?special(b):b===a?'Đích là chính máy nên hệ điều hành xử lý cục bộ.':local?(b===base||b===end?'Đích là địa chỉ mạng hoặc broadcast, không phải host unicast của subnet này.':'Cùng subnet. Nếu chưa có ánh xạ, hỏi ARP để tìm MAC của đích.'):'Khác subnet. Máy tra bảng tuyến, thường giao khung cho MAC gateway mặc định nếu không có tuyến cụ thể hơn.';
   $('ipResult').innerHTML=`<p class="micro">Mô hình IPv4 /8 đến /30 trên Ethernet, một tuyến trực tiếp và một tuyến mặc định. Chưa xét /31 điểm–điểm, /32 hay định tuyến theo chính sách.</p><div class="bitline" aria-label="Phần mạng và phần host trong địa chỉ nguồn"><span>${bits.slice(0,n)}</span><span>${bits.slice(n)}</span></div>
    <div class="micro">${n} bit mạng · ${32-n} bit host · 2<sup>${32-n}</sup> = ${block.toLocaleString('vi-VN')} địa chỉ mỗi khối</div>
    <div class="split">${grid([['Mặt nạ',mask],['Mạng',dotted(base)+'/'+n],['Broadcast',dotted(end)]])}${grid([['Host đầu',dotted(base+1)],['Host cuối',dotted(end-1)],['Số host',(block-2).toLocaleString('vi-VN')]])}</div>
    <div class="notice">${result}</div>`;
 }
 function sample(i){
  const [a,n,b]=samples[i];$('addr').value=a;$('cidr').value=n;$('destIp').value=b;calc();
 }
 function page(){
  return heading('Từ địa chỉ IP đến tìm nguyên nhân','Chia mạng bằng tay, kiểm chứng bằng công cụ rồi giải bảy tình huống. Dữ liệu ở đây là giả lập, không thay đổi cấu hình máy thật.')+`<div class="stack">
  <section class="panel pad"><div class="flex between"><h2>Tự dựng mạng</h2><a class="action primary" href="xuong-mang.html">Mở Xưởng mạng ↗</a></div>
  <p>Kéo hai PC và một switch vào bàn, nối dây rồi chạy Ping từng bước. Đổi VLAN của một cổng và dự đoán gói ARP dừng ở đâu. Sau đó thử các mẫu DHCP, DNS và định tuyến giữa hai LAN.</p>
  <p>Tự đặt TTL, cổng và cờ TCP ở <a href="phong-lab.html#goi">Dựng gói</a>. Đọc bản ghi trong <a href="phong-lab.html#doc">Đọc PCAP</a> hoặc thử sửa lỗi 502 tại <a href="phong-lab.html#may">Dựng server</a>.</p>
  <p>Trong Xưởng mạng, chọn CLI để gõ lệnh hoặc Quản trị để cấu hình. Dùng So sánh để xem NAT đổi địa chỉ, STP chọn đường và firewall xét luật. <a href="thuat-ngu.html">Tra từ điển quản trị →</a></p></section>
  <section class="panel pad stack"><h2>Gửi thẳng hay qua router?</h2>
  <p>IPv4 có bốn nhóm, mỗi nhóm 8 bit. /26 nghĩa là lấy 26 bit đầu làm phần mạng. Còn 6 bit tạo ra 64 địa chỉ. Các khối /26 trong một /24 bắt đầu ở 0, 64, 128 và 192. Địa chỉ .70 nằm trong khối .64–.127.</p>
  <div class="keys"><button onclick="BanMang.sample(0)">Cùng LAN</button><button onclick="BanMang.sample(1)">Khác LAN</button><button onclick="BanMang.sample(2)">Thử /20</button></div>
  <form id="ipForm" class="net-form"><label>IPv4 của máy<input id="addr" inputmode="decimal" maxlength="15"></label><label>Tiền tố<input id="cidr" type="number" min="8" max="30" required></label><label>IPv4 đích<input id="destIp" inputmode="decimal" maxlength="15"></label><button class="primary">Tính</button></form>
  <div class="stack" id="ipResult" aria-live="polite"></div>
  <small>Mô hình LAN Ethernet với địa chỉ unicast thông thường /8 đến /30, có gateway và không có tuyến đặc biệt. Đường điểm–điểm /31 và tuyến host /32 có quy ước khác. IPv6 không có địa chỉ broadcast.</small>
  <details><summary>Chia nhiều mạng kích thước khác nhau (VLSM)</summary><p>Chia 192.168.1.0/24 cho ba LAN cần 100, 50, 20 địa chỉ dùng được. Xếp từ lớn tới nhỏ. Mạng đầu dùng .0/25 từ .0 đến .127. Mạng kế dùng .128/26 từ .128 đến .191. Mạng cuối dùng .192/27 từ .192 đến .223. Còn .224/27 để dự phòng. Nhập .193 với /27 để kiểm tra.</p></details></section>
  <section class="panel pad stack"><h2>Tự nối mạng cho quầy thu ngân</h2>
  <p>Mô phỏng này dùng VLAN 20 cho thu ngân và VLAN 30 cho khách. Một cổng access gán máy vào VLAN. Đường trunk phải chở VLAN đó sang switch có dịch vụ DHCP và gateway. Thử sửa từng chỗ rồi bấm kiểm tra.</p>
  <div class="notice"><b>Thiết kế cần đạt.</b> Thu ngân thuộc VLAN 20, nhận 192.168.20.70/26 qua DHCP. Gateway là .65 và DNS .66 ở ngay trong VLAN. Trang may.test có IP 203.0.113.8 ở ngoài LAN. Máy khách VLAN 30 không cần thay đổi.</div>
  <form id="cfgNet" class="stack">
  <div class="cfg-fields">
   <label>Cổng access<select id="cfgAccess"><option value="30">VLAN 30</option><option value="20">VLAN 20</option></select></label>
   <label>VLAN được phép qua trunk<select id="cfgTrunk"><option value="30">Chỉ 30</option><option value="20">Chỉ 20</option><option value="both">20 và 30</option></select></label>
   <label>Gateway cấp cho thu ngân<select id="cfgGw"><option>192.168.20.126</option><option>192.168.20.65</option><option>192.168.20.64</option></select></label>
   <label>DNS cấp cho thu ngân<select id="cfgDns"><option>192.168.20.99</option><option>192.168.20.66</option></select></label>
  </div><div class="flex"><button class="primary">Kiểm tra đường đi</button><button type="reset">Về cấu hình ban đầu</button></div>
  </form><div id="cfgTrace" class="stack" aria-live="polite"></div>
  <small>Mỗi lần kiểm tra giả sử máy vừa kết nối, chưa lưu cache, không có IP tĩnh hay tuyến dự phòng. Mô hình giả định chỉ các địa chỉ dịch vụ trong thiết kế phản hồi.</small></section>
  <section class="panel pad stack"><h2>Bảy tình huống thực hành</h2>
  <label for="whichLab">Chọn tình huống</label><select id="whichLab">${labs.map(([name],i)=>`<option value="${i}">${i+1}. ${name}</option>`).join('')}</select>
  <div id="labCase"></div></section>
  <details><summary>Thực hành đọc cấu hình mạng trên Windows</summary><p>Mở Terminal trên máy cá nhân. Đọc lần lượt bốn kết quả sau. Không cần gửi địa chỉ hay thông tin mạng của bạn.</p>
  <pre>ipconfig /all
route print -4
arp -a
ping 127.0.0.1</pre>
  <p>Đối chiếu IP và subnet mask với bàn chia mạng. Tìm dòng đích 0.0.0.0, mask 0.0.0.0 và cột gateway trong bảng tuyến. So với bảng ARP của giao diện tương ứng. Ping loopback thành công chỉ kiểm tra ngăn xếp cục bộ. Máy có VPN hoặc nhiều card có thể có nhiều tuyến mặc định.</p></details></div>`;
 }
 function scenario(i){
  const [name,tags,prompt,exhibit,questions]=labs[i];
  $('whichLab').value=i;
  $('labCase').innerHTML=`<div class="eyebrow">Mục ${tags}</div><h3 class="gap">${name}</h3><p>${prompt}</p><pre>${exhibit}</pre><form id="choices" class="stack">
    ${questions.map(([q,options],j)=>`<label>${j+1}. ${q}<select required><option value="">Chọn câu trả lời</option>${options.map((answer,k)=>`<option value="${k}">${answer}</option>`).join('')}</select></label>`).join('')}
    <div class="flex"><button class="primary">Kiểm tra</button><button type="button" onclick="BanMang.scenario(${i})">Làm lại</button><button type="button" onclick="BanMang.scenario(${(i+1)%labs.length})">Tình huống tiếp →</button></div>
    </form><div class="gap" id="labScore" aria-live="polite"></div>`;
  $('choices').onsubmit=e=>{
    e.preventDefault();let score=0;
    const explain=Array.from($('choices').querySelectorAll('select')).map((sel,k)=>{
     const [,options,correct,note]=questions[k],ok=Number(sel.value)===correct;
     score+=Number(ok);return `<p class="${ok?'notice':'tip'}"><b>${k+1} · ${ok?'Đúng':'Cần xem lại'}.</b> ${options[correct]}. ${note}</p>`;
    }).join('');
    $('labScore').innerHTML=`<h3>Đúng ${score}/3</h3>${explain}`;
  };
  $('choices').onchange=()=>$('labScore').replaceChildren();
 }
 function testPath(){
  const access=$('cfgAccess').value,trunk=$('cfgTrunk').value;
  const gw=$('cfgGw').value,dns=$('cfgDns').value;
  const checks=[
   ['Access',access==='20','Máy vào VLAN 20.','Máy đang ở vùng khách. Gán đúng cổng vào mạng của quầy trước khi xét IP.'],
   ['Trunk',trunk!=='30','Khung của VLAN 20 được đi qua.','Uplink không cho VLAN 20 đi qua. Không chuyển tiếp được lượt hỏi cấp IP đến switch thứ hai.'],
   ['DHCP',true,'Nhận 192.168.20.70/26, gateway '+gw+', DNS '+dns+'.',''],
   ['DNS',dns==='192.168.20.66','DNS cùng LAN trả 203.0.113.8.','Máy nhận IP nhưng truy vấn tới '+dns+' không được trả lời. Kiểm tra tùy chọn DNS của DHCP.'],
   ['Gateway',gw==='192.168.20.65','Tìm được MAC của gateway .65 qua ARP.','DNS nội bộ vẫn trả lời được. Để đi ra ngoài cần đúng địa chỉ router. '+(gw.endsWith('.64')?'.64 là địa chỉ mạng.':'.126 không có router trong bài này.')],
   ['HTTPS',true,'TCP và TLS thành công. GET / nhận 200 OK.','']
  ];
  const failed=checks.findIndex(c=>!c[1]);
  const trace=checks.map(([name],i)=>`<span class="${failed===i?'cut':failed<0||i<failed?'passed':''}">${failed===i?'✗':failed<0||i<failed?'✓':'…'} ${name}</span>`).join('');
  const count=failed===-1?checks.length:failed+1;
  const info=checks.slice(0,count).map(([name,ok,good,bad])=>`<li><b>${name}.</b> ${ok?good:bad}</li>`).join('');
  const ok=failed===-1&&trunk==='both';
  const message=ok?'Đạt cả hai yêu cầu. Thu ngân mở được trang và VLAN khách vẫn đi qua trunk.':failed<0?'Thu ngân đã vào web, nhưng VLAN khách vừa bị loại khỏi trunk. Sửa để cả hai mạng hoạt động.':'Dừng ở '+checks[failed][0]+'. Các bước sau chưa được thử.';
  $('cfgTrace').innerHTML=`<div class="cfg-hops">${trace}</div><ol>${info}</ol><div class="${ok?'notice':'tip'}">${message}</div>`
 }
 function start(){
   const form=$('cfgNet');
   form.onsubmit=e=>{e.preventDefault();testPath()};
   form.onchange=()=>$('cfgTrace').textContent='Đã đổi cấu hình. Hãy dự đoán chặng tiếp theo rồi bấm kiểm tra.';
   form.onreset=()=>setTimeout(()=>{if($('cfgNet')===form)testPath()},0);
   testPath();
   sample(0);$('ipForm').onsubmit=e=>{e.preventDefault();calc()};
   $('ipForm').oninput=calc;
   $('whichLab').onchange=e=>scenario(Number(e.target.value));scenario(0)
 }
 return {page,start,sample,scenario};
})();
