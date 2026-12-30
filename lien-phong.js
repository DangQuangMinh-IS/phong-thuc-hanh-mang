'use strict';
// Hồ sơ riêng của một lần truy cập may.test. Không thay đổi cấu hình đang học ở phòng quản trị.
function lienPhong(){
 const fields=[
 ['IP và cổng của PC trước PAT','192.168.1.11:51514','Tại LAN, tìm đầu nguồn của kết nối TCP, ghi IP:cổng.'],
 ['IP và cổng sau PAT','203.0.113.2:40001','Đọc phía phải của ánh xạ PAT.'],
 ['ACK của PC ở lượt thứ ba','7001','Cộng 1 vào ISN của phía CDN, không dùng ISN của PC.'],
 ['ALPN do CDN chọn','h2','Đọc EncryptedExtensions trong phần TLS.'],
 ['Mã trạng thái HTML','200','Xem phản hồi tài liệu trước các tệp tĩnh.'],
 ['Mã trạng thái API','401','Mở lượt API, đừng lấy mã HTML.'],
 ['Nút xử lý API (A/B)','B','Xem cân bằng tải và đối chiếu nhật ký.'],
 ['Request ID tương ứng trong log','MAY-27','Tìm GET /api/me có đúng mã và nút.'],
 ['Bằng chứng loại trừ lỗi đường truyền','1','Một phản hồi HTTP từ API chứng tỏ kết nối tới dịch vụ đã hoạt động.',['DNS hết TTL','Có mã HTTP của API và log ứng dụng khớp','Sóng Wi-Fi mạnh']],
 ['Cách sửa phù hợp với log','2','Cookie đã tới B. Chỉ A có phiên nên cần đồng bộ nơi tra phiên.',['Tăng TTL DNS','Đổi chứng chỉ','Cho hai nút đọc kho phiên dùng chung']]
 ];
 const host=document.getElementById('casework');
 host.innerHTML=`<section class="panel pad stack"><div class="eyebrow">Kiểm tra liên phòng · Quán Mây</div>
 <a href="do-an.html#session">Thực hành tiếp với 12 ca Quán Mây →</a><h2>Vì sao An thấy thực đơn nhưng mất tên đăng nhập?</h2>
 <p>An đăng nhập ở A. Lần sau A nghỉ, B phục vụ. Hãy mở các phòng bên dưới trong thẻ mới, đối chiếu cùng một lượt tải và điền bằng chứng. Mẫu hoc.test chỉ để học cách đếm, số liệu đề lấy từ may.test.</p>
 <div class="keys"><a target="_blank" rel="noopener" href="chuyen-sau.html#tcp/3/3">1 · Ôn cách đếm ACK ↗</a>
 <a target="_blank" rel="noopener" href="phong-lab.html?ca=may#web">2 · Theo gói và TLS của An ↗</a>
 <a target="_blank" rel="noopener" href="van-hanh.html?ca=may#monitor">3 · Tra nhật ký ↗</a></div>
 <form class="stack"><div class="split">${fields.map(([label,,,opts],i)=>`<label>${label}
 ${opts?`<select name="f${i}"><option value="">Chọn nhận định</option>${opts.map((o,j)=>`<option value="${j}">${o}</option>`).join('')}</select>`:`<input name="f${i}" autocomplete="off" maxlength="60">`}
 <small></small></label>`).join('')}</div>
 <div class="keys"><button class="primary">Chấm bằng chứng</button><button type="reset">Làm lại</button></div>
 <div role="status"></div></form></section>`;
 const form=host.querySelector('form'),status=form.querySelector('[role=status]');
 function clearMark(){
  status.className='';
  status.textContent='';
  form.querySelectorAll('small').forEach(x=>x.textContent='');
 }
 form.onreset=clearMark;
 form.oninput=form.onchange=e=>{
  if(!e.target.matches('input,select')||!status.textContent)return;
  e.target.nextElementSibling.textContent='';
  status.className='tip';
  status.textContent='Câu trả lời đã thay đổi. Bấm “Chấm bằng chứng” để cập nhật điểm.';
 };
 form.onsubmit=e=>{
   e.preventDefault();
   let count=0;
   fields.forEach(([,correct,why],i)=>{
     const input=form.elements['f'+i],ok=input.value.trim().toLowerCase()===correct.toLowerCase();
     input.nextElementSibling.textContent=ok?'✓ Đúng':'↻ '+why;
     if(ok)count++;
   });
   status.className=count===fields.length?'notice':'tip';
   status.textContent=count+' / '+fields.length+' bằng chứng. '+(count===fields.length?'Thử chuyển sang kho chung trong phòng 2. Giữ A nghỉ và kiểm chứng API trả 200.':'Đối chiếu các dòng có dấu ↻ rồi chấm lại.');
 };
}
if(new URLSearchParams(location.search).get('ca')==='may'){
 document.getElementById('desk')?.insertAdjacentHTML('afterbegin',`<section class="card stack">
 <h2>Log liên phòng · Quán Mây</h2><p>Trích riêng tại proxy và API. Đối chiếu đường dẫn, nút và mã phản hồi. Bảng quản trị bên dưới là mạng nội bộ khác.</p>
 <pre>09:00 MAY-25 A POST /login 200
session_store=local write=OK
09:04 MAY-26 B GET /menu 200
09:04 MAY-27 B GET /api/me 401
cookie=present session_store=local lookup=MISS
09:05 MAY-28 B GET /menu 200</pre></section>`);
}
