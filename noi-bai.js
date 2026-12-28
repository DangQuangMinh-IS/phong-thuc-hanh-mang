'use strict';
// Hàm dùng chung cho cả file:// và Pages. Số bước trong liên kết bắt đầu từ 1.
const NoiBai=(()=>{
 const career=['mang','vlan','nhan','nhan','he','code','code','host','code','do','vlan','mang','do','do'];
 const basic=[["di","Hành trình","di","Vẽ lại IP và MAC ở ba chặng, nêu điểm PAT đầu tiên."],
  ["do","Thiết bị","nat","Chỉ ra thiết bị nào thay MAC, dịch cổng hoặc kết thúc TLS."],
  ["osi","7 tầng OSI","record","Giải thích vì sao 1 yêu cầu có thể qua nhiều segment."],
  ["goi","Soi gói tin","tcp","Dùng khung 4–5 tính ACK 480 rồi so với ACK 1058 ở PCAP khác."],
  ["thu","Thực hành","matma","Chứng minh GET đọc được ở endpoint nhưng không ở TCP payload HTTPS."],
  ["web","Tải trang web","tab","Đếm số request, stream và kết nối khi mở hai tab."],
  ["http","HTTP và API","socket","Gắn một POST và lượt thử lại với một mã yêu cầu."],
  ["cum","Cụm server","tls","Chỉ ra điểm kết thúc TLS và kết nối riêng tới backend."],
  ["phien","Đăng nhập","phien","Dự đoán khi xóa cookie nhưng kết nối h2 vẫn còn."],
  ["dong","Toàn hành trình","di","Theo An từ Wi-Fi qua đăng nhập, ghi đơn tới đăng xuất."],
  ["labnet","Lab mạng","nat","Tìm vì sao DNS nội bộ trả lời nhưng không ra ngoài được."],
  ["network","Lộ trình N+","byte","Đối chiếu triệu chứng mất gói với công cụ và bằng chứng."],
  ["thi","Luyện đề N+","tcp","Đọc được trace mới trước khi chọn đáp án."],
  ["quiz","Tự kiểm tra","di","Nộp sơ đồ, trace, chẩn đoán và phép kiểm chứng sau sửa."]];
 const deep=[["di","Toàn hành trình","C01, C10","index.html#dong"],
  ["nat","NAT & PAT","C02, C11","xuong-mang.html"],
  ["tcp","Bắt tay TCP","C03, C04","phong-lab.html#doc"],
  ["byte","Mất gói TCP","C03, C04","phong-lab.html#tang"],
  ["socket","Socket & PID","C05, C07","phong-lab.html#socket"],
  ["tab","Tab & HTTP/2","C06, C07","phong-lab.html#web"],
  ["matma","HTTP & mật mã","C05","index.html#thu"],
  ["ca","Chứng chỉ","C02, C08","xuong-mang.html#lab-proxy"],
  ["khoa","Trao đổi khóa","C05","chuyen-sau.html#tls"],
  ["tls","TLS 1.3","C01, C08","phong-lab.html#web"],
  ["record","Bản ghi TLS","C03, C04","phong-lab.html#goi"],
  ["phien","Khôi phục phiên","C09","index.html#phien"]];
 const num=i=>String(i+1).padStart(2,'0');
 const download=`<div class="notice"><a href="${location.protocol==='file:'?'https://dangquangminh-is.github.io/phong-thuc-hanh-mang/':''}phong-thuc-hanh-mang.zip" download>${location.protocol==='file:'?'Tải lại khi có mạng':'Tải bộ thực hành'} (.zip) ↓</a>
   <p>GitHub Pages hiển thị mẫu và mô phỏng. Trên Windows, giải nén toàn bộ rồi mở <code>index.html</code> ở thư mục gốc để học ngoại tuyến.</p>
   Muốn thử dịch vụ thật, cài Python 3 và chạy tệp .cmd tương ứng. Với web, dùng URL localhost do chương trình in ra. Mở trực tiếp HTML trong thư mục web sẽ thiếu API. Kết quả mới chỉ nằm trên máy bạn.</div>`;
 const parts=()=>location.hash.slice(1).split('~');
 const previous=()=>parts().slice(1,5).filter(t=>/^[cs]\.[a-z]+(?:\/\d{1,3}){0,2}$/.test(t));
 function save(value){
   const hash='#'+[value,...previous()].join('~');
   if(location.hash!==hash)history.replaceState(null,'',hash);
 }
 function path(room){
   return [room+'.'+parts()[0],...previous()].slice(0,4).join('~');
 }
 function back(){
   const [ref,...rest]=previous();
   if(!ref)return '';
   const file=ref.startsWith('s.')?'chuyen-sau':'index';
   return `<p><a href="${file}.html#${[ref.slice(2),...rest].join('~')}">← Trở về tình huống vừa xem</a></p>`;
 }
 const exam='<a href="index.html#quiz/1">Thử sức với ca liên phòng →</a> <a href="do-an.html">Đồ án 12 ca →</a>';
 function bridge(i){
   const [id,,topic,task]=basic[i],n=deep.findIndex(d=>d[0]===topic);
   return `<section class="panel pad gap"><div class="eyebrow">Nối bài · C${num(i)} → S${num(n)}</div>
     <p>${task}</p><div class="keys"><a data-deep="${topic}" href="chuyen-sau.html#${topic}">${deep[n][1]} →</a>
     <a href="hoc-nghe.html#${career[i]}">Ứng dụng vào công việc ↗</a> ${id==='dong'?exam:''}</div></section>`;
 }
 function update(){
   document.querySelectorAll('main a[data-deep]').forEach(a=>a.href='chuyen-sau.html#'+a.dataset.deep+'~'+path('c'));
 }
 function returnLinks(i){
   const [,,c,lab]=deep[i];
   const links=c.split(', ').map(tag=>{const [id,title]=basic[+tag.slice(1)-1];return `<a href="index.html#${id}">${tag} · ${title}</a>`});
   return `<div class="keys">${links.join(' ')} <a href="${lab}">Đối chiếu trong bài thực hành ↗</a> <a href="hoc-nghe.html#${['vlan','mang','nhan','mang','nhan','code','host','host','host','host','mang','code'][i]}">Học tiếp theo nghề ↗</a> ${exam}</div>`;
 }
 return {basic,deep,download,save,back,path,bridge,update,returnLinks,exam};
})();
