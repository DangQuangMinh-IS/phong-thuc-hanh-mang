'use strict';
window.Nghe=(()=>{
 const road=[["01–02","Đọc đường đi của gói tin","Dùng hai PCAP sẵn có. Ghi điểm bắt, địa chỉ trước/sau PAT, SEQ thật và tương đối. Đọc tiếp cách DNS chuyển từ cache trống sang còn hạn và khi nào cần ARP.","Một sơ đồ có chiều đi và chiều về. Giải thích độc lập vì sao có ACK 480 và 1058.","phong-lab.html#doc","https://www.rfc-editor.org/rfc/rfc9293.html","TCP"],
  ["03–04","Thiết kế mạng doanh nghiệp nhỏ","Tách nhân viên, khách và server thành ba VLAN. Lập VLSM, trunk, STP, inter-VLAN, DHCP relay và ACL. Thêm tuyến dự phòng, OSPF trong lab rồi mới thử chính sách BGP.","Bảng nguồn–đích–dịch vụ nào được phép. Chứng minh khách không vào được mạng quản trị. Đo thời gian chuyển tuyến khi mất một đường.","xuong-mang.html#lab-tree","https://docs.frrouting.org/en/latest/ospfd.html","FRRouting · OSPF"],
  ["05","IPv6 và chất lượng đường truyền","Dựng dual stack riêng. Theo RA, SLAAC, NDP, AAAA và ICMPv6. Giảm MTU trong lab để so sánh tải nhỏ, tải lớn. Đọc thêm Wi-Fi theo RSSI, SNR và sử dụng kênh.","Giải thích ca IPv4 chạy, IPv6 lỗi và ca tải nhỏ chạy, tải lớn đứng. Có số đo và sơ đồ.","phong-lab.html#tang","https://www.rfc-editor.org/rfc/rfc4861.html","IPv6 ND"],
  ["06–07","Linux và Windows Server","Dùng VM có snapshot. Trên Linux tự chạy app qua systemd, kiểm tra journal, quyền, listener, firewall và dung lượng. Trên Windows lab học AD DS, DNS, OU, GPO, SMB, NTFS và PowerShell.","Sau khởi động lại, dịch vụ tự chạy và người dùng thường truy cập đúng thư mục. Có hướng dẫn khôi phục.","van-hanh.html#real","https://documentation.ubuntu.com/server/","Ubuntu Server"],
  ["08–09","Lập trình web từ trình duyệt đến API","Viết lại màn hình Quán Mây bằng HTML, CSS và JavaScript. Kiểm tra DOM, fetch, trạng thái chờ và lỗi. Viết API Python cho đơn hàng, có kiểm tra đầu vào, kiểm thử và tài liệu hợp đồng.","Từ giao diện tạo, xem, sửa và xóa đơn. Kiểm tra mã 201, 204, 400 và 404. Phân biệt lỗi giao diện với lỗi API.","index.html#http","https://developer.mozilla.org/en-US/docs/Learn_web_development","MDN Learn"],
  ["10","PostgreSQL và dữ liệu nhất quán","Chuyển đơn từ bộ nhớ sang bảng có khóa chính, khóa ngoại và ràng buộc duy nhất. Thử giao dịch, khóa, mức cô lập, chỉ mục, EXPLAIN và migration trong lab.","Hai lần gửi cùng khóa yêu cầu chỉ tạo một đơn. Hai giao dịch tranh món cuối cùng không bán vượt tồn.","van-hanh.html#db","https://www.postgresql.org/docs/current/tutorial.html","PostgreSQL"],
  ["11","Đăng nhập và bảo vệ web","So sánh origin với site, preflight CORS, cookie Secure, HttpOnly, SameSite, CSRF và CSP. Phân biệt xác thực với phân quyền từng tài nguyên. Sau đó thử OIDC trong môi trường học.","Hai tài khoản thử nghiệm. Người dùng đọc được đơn của mình, không đọc được đơn của người khác. Giải thích 401 và 403 từ log.","index.html#phien","https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS","MDN · CORS"],
  ["12–13","Quản trị website và phát hành","Đặt Nginx trước hai app. Học DNS authoritative, A/AAAA, TTL, gia hạn chứng chỉ, virtual host, Host, SNI, CDN, ETag, health check, timeout và WebSocket. Đóng gói Docker Compose rồi tự động kiểm thử, triển khai và quay lui.","Mô tả được hai kết nối qua proxy. Khi một app nghỉ, app còn lại phục vụ. Phát hành bản lỗi trong lab và quay lại phiên bản tốt.","phong-lab.html#may","https://nginx.org/en/docs/beginners_guide.html","Nginx"],
  ["14","Quan sát và hiệu năng","Truyền Request ID từ proxy qua API. Ghép log, metric và trace. Đo độ trễ p50/p95, tỷ lệ lỗi, mức sử dụng CPU, I/O và hàng đợi DB. Đặt mục tiêu dịch vụ thử nghiệm.","Từ một request chậm tìm đúng đoạn DNS, kết nối, proxy, ứng dụng hoặc truy vấn. Báo cáo có số liệu trước và sau.","van-hanh.html#monitor","https://opentelemetry.io/docs/concepts/signals/","OpenTelemetry"],
  ["15–16","Phục hồi và đồ án tốt nghiệp","Sao lưu dữ liệu thử, phục hồi trên môi trường khác. Đo RPO, RTO, so sánh với mục tiêu. Viết hướng dẫn xử lý sự cố và diễn tập độc lập. Khi lab này ổn mới nhân rộng bằng Ansible, hạ tầng khai báo hoặc Kubernetes.","Một người khác làm theo hướng dẫn có thể dựng lại hệ thống và xác nhận số đơn. Báo cáo nêu nguyên nhân, ảnh hưởng và cách phòng ngừa.","van-hanh.html#dr","https://sre.google/workbook/implementing-slos/","SRE Workbook"]];
 const labs=['nhan','vlan','mang/2/1','he','code','db','code/2/1','host','do','phat'];
 const practice=[
 ['index.html#labnet','phong-lab.html#tang'],['chuyen-sau.html#socket/2/1','phong-lab.html#socket'],
 ['xuong-mang.html#lab-tree','van-hanh.html#net'],['van-hanh.html#linux','van-hanh.html#win'],
 ['chuyen-sau.html#ca','phong-lab.html#may'],['index.html#http','index.html#phien'],
 ['van-hanh.html#db','van-hanh.html#dr'],['van-hanh.html#vm','van-hanh.html#auto'],
 ['van-hanh.html#monitor','index.html#quiz']
 ];
 const labels=['Mạng nâng cao','Bên trong server','Mạng công ty','Linux & Windows','Quản trị web','Lập trình web','PostgreSQL','Phát hành','Đo hiệu năng'];
 const labNames={labnet:'Chia mạng',tang:'Thí nghiệm tầng','socket/2/1':'Hai kết nối',socket:'Socket thật','lab-tree':'Cây bao trùm',net:'VLAN & ACL',linux:'Linux',win:'Windows Server',ca:'Chứng chỉ',may:'Dựng server',http:'HTTP & API',phien:'Đăng nhập',db:'Dữ liệu',dr:'Khôi phục',vm:'Máy ảo',auto:'Tự động hóa',monitor:'Vận hành',quiz:'Tự kiểm tra'};
 const incidents=['dns','pool','wifi','ha','tls','login','retry','ha','timeout'];
 const links=n=>`<div class="keys">${practice[n].map((l,i)=>`<a href="${l}">Thực hành ${i+1} · ${labNames[l.split('#')[1]]} ↗</a>`).join('')} <a href="do-an.html#${incidents[n]}">Tự xử lý sự cố →</a></div>`;
 function overview(host){
  host.innerHTML=`<div class="eyebrow">Từ mạng đến vận hành · 16 tuần</div><h1>Học theo đường đi của một đơn hàng</h1>
   <p class="intro">Theo An từ máy cá nhân tới Quán Mây. Mỗi chặng có một việc cần làm, một mô phỏng và một kết quả bạn có thể tự kiểm tra. Chỉ đánh dấu khi bạn giải thích lại được bằng số liệu.</p>
   <div class="stack"><section class="panel pad stack"><div class="flex between"><b id="count"></b><a href="index.html#quiz/1">Kiểm tra liên phòng →</a></div>
   <progress max="16" id="weeks" style="width:100%;accent-color:var(--sea)" aria-label="Số tuần đã hoàn thành"></progress>
   <div class="micro" id="saved">Dấu hoàn thành lưu trên trình duyệt này. Dùng dữ liệu thử và VM riêng cho bài cần máy thật.</div></section>
   <div class="notice"><a href="do-an.html">Đồ án Quán Mây · 12 ca xử lý sự cố →</a><p>Từ máy của An qua VLAN, DNS và CDN tới hai nhánh Nginx, API và kho dữ liệu. Chẩn đoán bằng log, sửa trong mô hình rồi nộp bằng chứng trước và sau.</p></div><details><summary>Đi từ 14 bài cơ bản sang 12 bài chuyên sâu</summary>
   ${NoiBai.basic.map(([id,name,s,task],i)=>{
    const n=NoiBai.deep.findIndex(d=>d[0]===s);
    return `<p><a href="index.html#${id}">C${i+1} · ${name}</a> → <a href="chuyen-sau.html#${s}">S${n+1} · ${NoiBai.deep[n][1]}</a><br>${task}</p>`
   }).join('')}
   <p>Học thêm <a href="chuyen-sau.html#ca">S08 · Chứng chỉ</a> và <a href="chuyen-sau.html#khoa">S09 · Trao đổi khóa</a> trước S10. Vẽ hai mũi tên riêng cho chữ ký của server và bí mật tạm của phiên.</p></details>
   <details><summary>Chọn hướng học sau phần chung</summary>
   <p><b>Kỹ sư mạng.</b> Diễn tập hội tụ OSPF, VPN và MTU, roaming Wi-Fi, rồi thử chính sách BGP trong lab cô lập. Ghi mất gói trong lúc chuyển đường.</p>
   <p><b>Quản trị máy chủ.</b> Dựng lại miền AD, đồng bộ giờ và DNS, áp chính sách, vá VM và phục hồi quyền tệp từ bản sao.</p>
   <p><b>Quản trị web.</b> Thực hành ACME, CDN, giới hạn tải và log Nginx. So 499 khi client ngắt với 502, 503 và 504 tại proxy. Đối chiếu cùng mã yêu cầu.</p>
   <p><b>Lập trình web.</b> Thêm TypeScript, accessibility, phân trang API, kiểm thử quyền từng tài khoản, hàng đợi và WebSocket. Thử giao diện khi API chậm hoặc mất kết nối.</p>
   <p><b>DevOps và SRE.</b> Tự động hóa kiểm tra sau phát hành, rollback và đo SLO. Dựng lại dịch vụ ở môi trường mới trước khi tăng quy mô.</p></details>
   ${road.map(([week,title,work,out,room,url,ref],i)=>{
    const [a,b=a]=week.split('–').map(Number);
    return `<section class="panel pad"><div class="eyebrow">Tuần ${week}</div><h2>${title}</h2>
    <p>${work}</p><p class="notice"><b>Đầu ra · </b>${out}</p>
    <div class="keys gap"><a href="#${labs[i]}">Mở mô phỏng →</a><a href="${room}">Vào phòng thực hành ↗</a><a href="${url}">${ref} ↗</a></div>
    <div class="keys gap">${Array.from({length:b-a+1},(_,j)=>`<label><input type="checkbox" data-week value="${a+j}"> Xong tuần ${a+j}</label>`).join('')}</div></section>`
   }).join('')}</div>`;
  host.querySelectorAll('input[data-week]').forEach(input=>{
   input.onchange=()=>{
    // Lưu cả thao tác bỏ dấu để nó có ưu tiên hơn danh sách cũ.
    TienDo.write('may.weeks.'+input.value,input.checked?'1':'0');
    refreshWeeks();
   };
  });
  refreshWeeks();
 }
 function refreshWeeks(){
  const meter=document.getElementById('weeks');
  if(!meter)return;
  const prior=new Set((TienDo.read('may.weeks')||'').split(','));
  let count=0;
  document.querySelectorAll('#main input[data-week]').forEach(input=>{
   const flag=TienDo.read('may.weeks.'+input.value);
   input.checked=flag===null?prior.has(input.value):flag==='1';
   if(input.checked)count++;
  });
  meter.value=count;
  document.getElementById('count').textContent=count+' / 16 tuần';
  if(!TienDo.available)document.getElementById('saved').textContent='Trình duyệt chặn lưu. Thay đổi chỉ giữ khi tab còn mở.';
 }
 TienDo.watch('may.weeks',refreshWeeks);
 return {overview,links,labels};
})();
