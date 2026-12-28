'use strict';
(()=>{
 const {tools,table}=ChuyenSau;
 const range=(name,min,max,value,step=1)=>[name,`<input type="range" min="${min}" max="${max}" value="${value}" step="${step}">`];
 const select=(name,...items)=>[name,`<select>${items.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select>`];
 const bar=(name,n,max)=>`<div>${name} · ${n}<progress style="display:block;width:100%" value="${n}" max="${max}"></progress></div>`;
 const note=(body,good=true)=>`<div class="${good?'notice':'tip'}">${body}</div>`;
 function bench(id,title,tip,controls,compute){
  tools[id]=el=>{
   el.innerHTML=`<section class="panel pad stack"><h2>${title}</h2><p>${tip}</p>
    <div class="split">${controls.map(([label,input])=>`<label><span>${label} <output></output></span>${input}</label>`).join('')}</div>
    <div class="stack" aria-live="polite"></div></section>`;
   function draw(){
    const args=Array.from(el.querySelectorAll('input,select'),x=>{
     if(x.type==='range')x.parentElement.querySelector('output').value=x.value;
     return Number(x.value);
    });
    el.querySelector('[aria-live]').innerHTML=compute(...args);
   }
   el.oninput=draw;draw();
  };
 }
 bench('mang','Thử kích thước gói qua hầm','Đường ngoài 1.500 B, không có IPv6 extension hay TCP option. Giữ gói quá lớn và so hai trạng thái ICMPv6.',[
  range('Chi phí hầm (B)',0,220,80,10),range('Tải TCP (B)',1000,1440,1440,10),select('ICMPv6 Packet Too Big','Được trả về','Bị mất')
 ],(cost,payload,blocked)=>{
  const mtu=1500-cost,limit=mtu-60;
  return bar('MTU trong hầm',mtu,1500)+bar('Gói IPv6',payload+60,1500)+note('Tải tối đa '+limit+' B. '+(payload<=limit?'Gói vừa đường.':blocked?'Gói bị loại, thiếu phản hồi để hạ PMTU. Có thể bị treo nếu không có cơ chế dò khác.':'Máy gửi học PMTU, thử lại thành '+limit+' B và '+(payload-limit)+' B dữ liệu.'),payload<=limit);
 });
 bench('nhan','Hàng đợi accept','Mô hình rút gọn. Xét các kết nối vừa hoàn tất bắt tay trước rồi mới cho worker nhận. Chưa mô phỏng hàng SYN hay truyền lại.',[
  range('Sức chứa',1,16,8),range('Kết nối tới',0,24,12),range('Số lần accept tối đa',0,16,3)
 ],(cap,arrive,read)=>{
   const fit=Math.min(cap,arrive),accepted=Math.min(fit,read);
   return bar('Đã accept',accepted,cap)+bar('Còn chờ',fit-accepted,cap)+note('Không đủ chỗ cho '+(arrive-fit)+' kết nối ở lượt này. Đã trả về '+accepted+' fd mới.',arrive===fit);
 });
 const vlans=['10 · Kế toán','20 · Nhân sự','30 · IT','40 · Máy chủ','50 · Khách'];
 bench('vlan','Kiểm tra ma trận ACL','Giả sử đã có IP và đường về. Bảng chỉ xét kết nối mới tới ba dịch vụ ở VLAN 40. Khách sử dụng DNS riêng. Cùng VLAN đi trực tiếp, vẫn có thể có firewall máy chủ.',[
  select('Máy nguồn',...vlans),select('Đích','DNS .53 · UDP 53','ERP .8 · TCP 443','Quản trị .8 · TCP 22'),select('Uplink nguồn','Trunk có VLAN','Trunk thiếu VLAN')
 ],(src,dst,broken)=>{
   const rules=[[1,1,0],[1,0,0],[1,1,1],[1,1,1],[0,0,0]],ok=src===3||(!broken&&rules[src][dst]);
   const rows=rules.map((row,i)=>[vlans[i],...row.map(v=>i===3?'Nội bộ':v?'Cho':'Chặn')]);
   return table(['Nguồn','DNS','ERP','SSH'],rows,src)+note(src===3?'Cùng switch và VLAN 40, bỏ qua ACL định tuyến.':broken?'Dừng tại trunk trước khi xét ACL.':(ok?'Cho phép':'Từ chối')+' từ 10.0.'+(src+1)+'0.11 đến '+['DNS','ERP','SSH'][dst]+'.',ok);
 });
 bench('he','Tính quyền khi mở thư mục qua mạng','Ví dụ đơn giản đã gộp quyền nhóm, không xét Deny, chủ sở hữu hay ngoại lệ đặc quyền.',[
  select('Share','Read','Change','Full'),select('NTFS','Read','Modify','Full'),select('Yêu cầu','Tạo tệp','Đọc tệp')
 ],(share,ntfs,read)=>{
   const level=Math.min(share,ntfs);
   return note(['Chỉ đọc','Đọc và sửa','Toàn quyền'][level]+' · '+(read||level?'Thao tác thành công.':'Không ghi được. Kiểm tra lớp chỉ cấp Read.'),read||level);
 });
 bench('host','Chuyển IP không gián đoạn','Cache bắt đầu ở giây 0, đổi A tại giây 60. Mô hình một resolver, không prefetch hay serve-stale. Endpoint mới luôn tốt.',[
  range('TTL ban đầu (s)',60,600,300,60),range('Thời điểm kiểm tra (s)',60,660,120,30),select('Endpoint cũ','Đã tắt','Còn phục vụ')
 ],(ttl,now,old)=>bar('TTL cũ còn lại (s)',Math.max(0,ttl-now),ttl)+note((now<ttl?'IP cũ .20':'IP mới .30')+' · '+(now>=ttl||old?'Kết nối được.':'Mất dịch vụ cho đến khi cache làm mới. Bật lại endpoint cũ trong thời gian chuyển.'),now>=ttl||old));
 tools.code=el=>{
   el.innerHTML=`<section class="panel pad stack lab-form"><h2>Viết JSON cho POST /api/don</h2>
    <p>Hợp đồng nhận đúng hai khóa. Mã món <code>item</code> là chuỗi “tra” hoặc “cafe”, <code>qty</code> là số nguyên 1 đến 9. Thử thêm dấu ngoặc kép quanh số lượng hoặc gửi hai lần.</p>
    <label>Body JSON<textarea rows="3">{"item":"tra","qty":2}</textarea></label>
    <label>Khóa yêu cầu<input value="K-12" maxlength="24"></label>
    <div class="keys"><button class="primary">Gửi thử</button><button>Đặt lại kho</button></div>
    <pre aria-live="polite"></pre>
    <details><summary>So với JavaScript ở trình duyệt</summary><pre>const r = await fetch('/api/don', {
  method: 'POST',
  headers: {'Content-Type':'application/json',
            'Idempotency-Key': key},
  body: JSON.stringify({item:'tra', qty:2})
})
if (!r.ok) throw new Error(String(r.status))
const order = await r.json()</pre><p>Đây là hợp đồng mô phỏng riêng. Bàn thử chỉ phân tích JSON trong bộ nhớ của thẻ này và không gửi dữ liệu ra mạng.</p></details></section>`;
   const orders=new Map(),[send,reset]=el.querySelectorAll('button');
   function show(text){el.querySelector('[aria-live]').textContent=text+'\nSố đơn trong kho · '+orders.size}
   send.onclick=()=>{
    const key=el.querySelector('input').value.trim();
    let x;
    try{x=JSON.parse(el.querySelector('textarea').value)}catch{return show('400 · Sai cú pháp JSON')}
    if(!key||!x||Object.keys(x).length!==2||!['tra','cafe'].includes(x.item)||!Number.isInteger(x.qty)||x.qty<1||x.qty>9)return show('400 · Kiểm tra khóa, item và kiểu dữ liệu của qty');
    const body=JSON.stringify([x.item,x.qty]),old=orders.get(key);
    if(old)return show(old.body===body?'200 · Dùng lại đơn '+old.id:'409 · Khóa đã gắn với nội dung khác');
    const id=12+orders.size;
    orders.set(key,{body,id});show('201 · Location /api/don/'+id);
   };
   reset.onclick=()=>{orders.clear();show('Kho trống')};reset.click();
 };
 bench('db','Cho B chạy đúng lúc A chưa hoàn tất','Mô phỏng hai giao dịch với tồn ban đầu bằng 1. So cách đọc rồi ghi đè với cách kiểm tra ngay trong câu UPDATE.',[
  select('Câu ghi','UPDATE có điều kiện','Ghi giá trị cũ trừ 1'),select('Kết quả A','COMMIT','ROLLBACK')
 ],(unsafe,cancel)=>{
   const sold=cancel?1:unsafe?2:1;
   return table(['Lượt','A','B','Tồn đã commit'],[['1','Đọc 1','Đọc 1',1],['2','Giữ khóa','Chờ A',1],['3',cancel?'Hủy':'Ghi đơn',cancel||unsafe?'Ghi đơn':'0 dòng',0]],2)+note('Xác nhận '+sold+' đơn. '+(sold>1?'Bán vượt tồn dù giá trị cuối vẫn là 0.':cancel?'A trả lại ly, B lấy được.':'Chỉ A có đơn.'),sold===1);
 });
 bench('phat','Tính ngân sách DB lúc phát hành','Tính mức tối đa khi tất cả pool mở đủ kết nối. Giả sử DB dành 50 kết nối riêng cho dịch vụ này.',[
  range('Pod ổn định',1,10,4),range('Pod tăng tạm',0,5,2),range('Pool mỗi pod',1,20,10)
 ],(pods,extra,pool)=>{
   const n=(pods+extra)*pool;
   return bar('Số kết nối khi ổn định',pods*pool,Math.max(50,n))+bar('Khi chuyển phiên bản',n,Math.max(50,n))+note(n>50?'Vượt ngân sách '+(n-50)+' kết nối. Giảm số pod tăng tạm hoặc giới hạn pool.':'Còn dự phòng '+(50-n)+' kết nối.',n<=50);
 });
 bench('do','Khi số trung bình che mất đuôi chậm','100 lượt đã xếp tăng dần. Nhóm nhanh mất 100 ms. Tính phân vị theo hạng gần trên, p95 lấy mẫu thứ 95.',[
  range('Số lượt chậm',0,60,4),range('Mỗi lượt chậm (ms)',500,5000,2000,100)
 ],(slow,ms)=>{
   const p=n=>n<=100-slow?100:ms;
   return [50,95,99].map(n=>bar('p'+n+' (ms)',p(n),ms)).join('')+note('Trung bình '+((100-slow)*100+slow*ms)/100+' ms. Có '+(100-slow)+'% lượt dưới 500 ms. Thử tăng số lượt chậm từ 5 lên 6.',slow<=5);
 });
})();
