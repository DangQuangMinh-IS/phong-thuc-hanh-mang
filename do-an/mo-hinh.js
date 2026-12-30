'use strict';
// Chỉ xử lý dữ liệu mô phỏng. Mỗi lần chạy bắt đầu từ cùng một bản mẫu độc lập.
const QuanMayLab=(()=>{
 const nodes={
  pc:['Máy An',0,'Thuê IP, gửi yêu cầu và hiển thị kết quả.'],
  ap:['Wi-Fi',1,'AP gắn lưu lượng của SSID nhân viên vào VLAN 10.'],
  sw:['SW1',2,'Chuyển khung theo VLAN, học MAC nguồn.'],
  gw:['GW / PAT',2,'Relay DHCP, định tuyến, dịch địa chỉ và cổng.'],
  dns:['DNS',3,'Phân giải tên may.test và lưu câu trả lời có TTL.'],
  fw:['Firewall',2,'Áp luật theo giao thức và đích.'],
  edge:['CDN',3,'Kết thúc TLS và phục vụ HTML công khai đã lưu.'],
  waf:['WAF',3,'Áp chính sách HTTP sau khi giải mã tại biên.'],
  lb:['LB',2,'Chọn nút qua kiểm tra sức khỏe.'],
  na:['Nginx A',3,'Proxy nội bộ trên A, chuyển /api tới API A.'],
  nb:['Nginx B',3,'Proxy nội bộ trên B, chuyển /api tới API B.'],
  a:['API A',3,'Đọc phiên, xác thực yêu cầu và thao tác đơn hàng.'],
  b:['API B',3,'Cùng ứng dụng trên nút thứ hai.'],
  cache:['Redis',3,'Kho phiên dùng chung. Phiên mẫu đã có trong kho khi dùng chế độ chung.'],
  db:['DB chính',3,'PostgreSQL nhận giao dịch và ghi thay đổi.'],
  rep:['Replica',3,'Nhận thay đổi từ DB chính, kể cả thao tác xóa.'],
  backup:['Bản sao',3,'Ảnh dữ liệu độc lập phục vụ khôi phục và đối chiếu.']
 };
 const actions={
  trunk:'Cho VLAN 10 qua trunk của SW1',dns:'Sửa bản ghi A rồi đợi cache hết hạn',
  acl:'Cho TCP 443 từ VLAN 10 tới CDN',cert:'Đổi chứng chỉ đúng tên tại CDN',
  cookie:'Dùng đúng phạm vi cookie cho /api',shared:'Dùng kho phiên chung cho cả cụm',
  port:'Sửa upstream Nginx B về cổng 9000',slow:'Tối ưu truy vấn kéo dài trên B',
  lock:'Kết thúc giao dịch giữ khóa trong lab',key:'Ràng buộc duy nhất và dùng lại khóa đặt đơn',
  ha:'Khởi động B rồi chờ health check đạt',old:'Khôi phục ảnh phút 0 vào DB tách biệt',
  fresh:'Khôi phục ảnh phút 20 vào DB tách biệt',rep:'Dùng bản sao trên replica hiện tại',
  undo:'Giữ nguyên cấu hình ban đầu'
 };
 // Mỗi hồ sơ chỉ có một lỗi gốc. Các lựa chọn còn lại là thao tác độc lập trên đúng lớp tương ứng.
 const cases=[
  ['wifi','Có Wi-Fi, mất mạng','An vừa kết nối SSID nhân viên nhưng không nhận được địa chỉ dùng được.','sw','trunk','dns acl',
   ['VLAN nhân viên không qua trunk','Sai A của may.test','Firewall chặn HTTPS'],
   ['VLAN được gắn tại AP','10','Số Offer PC nhận','0'],['Địa chỉ IPv4 nhận được','10.0.10.11'],'hoc-nghe.html#vlan'],
  ['dns','Lỗi truy cập tên','Đường tới IP mới vẫn tốt. Người dùng mở may.test lại không tới CDN sau khi chuyển IP.','dns','dns','trunk acl',
   ['Cache còn giữ địa chỉ cũ','Máy thiếu IP','Chặn toàn bộ TCP 443'],
   ['IP cũ từ DNS','203.0.113.19','TTL còn lại (giây)','240'],['IP sau khi làm mới','203.0.113.20'],'hoc-nghe.html#host'],
  ['tcp','Ping được, web treo','IP đã đúng, ping vẫn đáp nhưng mở HTTPS hết thời gian chờ.','fw','acl','cert dns',
   ['ACL từ chối TCP tới dịch vụ','Chứng chỉ sai tên','Resolver không trả lời'],
   ['Cổng đích bị từ chối','443','Số SYN+ACK máy An nhận','0'],['ACK cuối của An','7001'],'chuyen-sau.html#tcp/3/3'],
  ['tls','Trình duyệt cảnh báo','Bắt tay TCP đã xong. An thấy cảnh báo danh tính máy chủ trước khi gửi GET.','edge','cert','acl cookie',
   ['Tên trên chứng chỉ không khớp SNI','Firewall chặn SYN','Thiếu cookie API'],
   ['Tên trong SAN nhận được','cu.test','Số yêu cầu HTTP đã gửi','0'],['ALPN được chọn cho kết nối hợp lệ','h2'],'chuyen-sau.html#tls/2/1'],
  ['login','Chỉ thấy thực đơn','HTML hiển thị được, API hồ sơ yêu cầu đăng nhập. Phiên của An vẫn còn hạn.','pc','cookie','shared cert',
   ['Cookie bị giới hạn sai đường dẫn','Có cookie nhưng kho phiên riêng','TLS hỏng trước HTTP'],
   ['Path của cookie','/login','Mã của GET /api/me','401'],['Mã API sau sửa','200'],'index.html#phien'],
  ['session','Lúc được lúc mất','An đăng nhập ở A. Cùng cookie, đọc hồ sơ ở A thành công nhưng sang B lại thất bại.','b','shared','cookie port',
   ['B chỉ tra kho phiên cục bộ','Cookie không tới cả hai nút','B không nhận được kết nối'],
   ['Mã API tại A','200','Kết quả lookup tại B','MISS'],['Kết quả Redis trả về','HIT'],'phong-lab.html?ca=may#web'],
  ['badgw','Proxy trả 502','Trang menu có sẵn ở CDN, nhưng đơn hàng không tải được. Xác định kết nối nào hỏng.','nb','port','slow ha',
   ['Nginx trỏ sai cổng upstream','Đã kết nối nhưng SQL chậm','Không có proxy nào hoạt động'],
   ['Cổng proxy thử kết nối','9001','Cổng API LISTEN','9000'],['Mã phản hồi API sau sửa','200'],'phong-lab.html#may'],
  ['timeout','Đợi rồi gặp 504','Bắt tay tới upstream thành công. Yêu cầu đọc đơn bị ngắt trước khi có header.','db','slow','port lock',
   ['Thời gian truy vấn vượt hạn đọc','Sai cổng upstream','Pool cạn do khóa hàng'],
   ['Ngưỡng đọc của Nginx (ms)','3000','Thời gian SQL (ms)','4200'],['Thời gian SQL mới (ms)','80'],'hoc-nghe.html#do'],
  ['pool','CPU thấp, tải chậm','API dùng ít CPU nhưng thời gian trả đơn tăng dù lượng khách không đổi. Mục tiêu dưới 500 ms.','db','lock','slow port',
   ['Giao dịch giữ khóa làm nghẽn pool','Truy vấn quét chậm, không chờ khóa','Proxy nối nhầm cổng'],
   ['PID đang giữ khóa','81','Thời gian lấy kết nối (ms)','2000'],['Thời gian lấy kết nối mới (ms)','10'],'hoc-nghe.html#db'],
  ['retry','Bị tính hai đơn','An nhấn một lần. Phản hồi đầu bị mất, UI tự gửi lại với cùng khóa nghiệp vụ. Kiểm tra số đơn, kể cả khi HTTP thành công.','db','key','slow shared',
   ['Không bảo đảm tính duy nhất khi thử lại','Truy vấn đọc thực đơn chậm','Mất phiên tại B'],
   ['Khóa do UI gửi lại','K-12','Số đơn mới trước sửa','2'],['Số đơn mới sau hai lượt','1'],'hoc-nghe.html#db/1/1'],
  ['ha','Cụm trả 503','A đang bảo trì, trang HTML từ CDN vẫn hiển thị. API ngừng phục vụ. Khôi phục dịch vụ khi A còn nghỉ.','lb','ha','port cert',
   ['LB không có nút sẵn sàng','Nginx sai cổng API','Lỗi chứng chỉ ở CDN'],
   ['Số nút Ready','0','Mã phản hồi từ LB','503'],['Nút phục vụ sau sửa (A/B)','B'],'hoc-nghe.html#phat'],
  ['restore','Xóa nhầm dữ liệu','Phút 25 xảy ra thao tác xóa. Cần ít nhất 120 đơn, khoảng mất dữ liệu tối đa 5 phút và hoạt động lại trong 20 phút.','rep','fresh','rep old',
   ['Lệnh xóa được nhân bản','Replica đang có đủ đơn','DB chỉ hỏng kết nối'],
   ['Số đơn trên replica sau đồng bộ','0','Số đơn ở bản phút 20','120'],['Số đơn hợp lệ đã đọc lại','120'],'van-hanh.html#dr']
 ].map(([id,name,problem,node,fix,other,causes,evidence,verify,learn])=>({id,name,problem,node,fix,other:other.split(' '),causes,evidence,verify,learn}));
 function run(c,action='undo'){
  const events=[],before=action==='undo',fault=action===c.fix?'':c.id;
  const trace='MAY-'+(101+cases.indexOf(c))+(before?'-A':'-B');
  let elapsed=0;
  function log(node,tag,text,ms=0,bad=false,rid=''){
   elapsed+=ms;events.push({node,tag,text,ms,at:elapsed,bad,rid});
  }
  function end(status,good=false,detail=''){
   return {trace,status,good,detail,elapsed,events,action};
  }
  const failure=(msg,why)=>end(msg,false,why);
  log('pc','Bắt đầu','Máy An · may.test · yêu cầu từ mạng công ty. Các địa chỉ khác mạng nhà ở S01.');
  log('ap','802.11','SSID Nhân viên · VLAN 10 · RSSI −55 dBm',2);
  log('sw','DHCP Discover',fault==='wifi'?'Access nhận Discover. Trunk allowed 20,30,40,50.':'Trunk allowed 10,20,30,40,50 · chuyển tới relay.',1,fault==='wifi');
  if(fault==='wifi'){
   log('pc','DHCP timeout','Offer = 0 · máy tự gán 169.254.8.9, thiếu gateway.',3000,true);
   return failure('Chưa có IP','Kiểm tra ranh giới miền broadcast.');
  }
  log('gw','Relay / ACK','DHCP server qua relay cấp 10.0.10.11/24 · GW 10.0.10.1 · DNS 10.0.40.53',12);
  if(c.id==='dns')log('pc','Kiểm tra IP','Kết nối thử tới 203.0.113.20:443 thành công. Cache được điền ở giây 0, TTL 300 s. Chuyển site lúc giây 60.',5);
  if(c.id==='dns'&&!fault)log('dns','TTL','Chủ vùng đã đặt A mới. Ở giây 60, cache cũ còn 240 s. Tua thời gian đến giây 301 để tra lại.');
  log('dns','A may.test',fault==='dns'?'Tại giây 60, resolver trả 203.0.113.19 từ cache. Tính TTL còn lại từ log PC.':'A = 203.0.113.20 · TTL 300 s',8,fault==='dns');
  log('gw','PAT','10.0.10.11:51514 → 198.51.100.7:62001 · TCP SYN seq=1000',2);
  if(fault==='dns'){
   log('pc','Timeout','Đích cũ .19 đã nghỉ. Không có SYN+ACK.',3000,true);
   return failure('Sai đích','So sánh địa chỉ dùng tên với IP mới.');
  }
  if(c.id==='tcp')log('pc','Ping','ICMP Echo Reply nhận được từ 203.0.113.20.',10);
  log('fw','ACL',fault==='tcp'?'deny tcp dst 203.0.113.20 port 443':'allow TCP 443 → 203.0.113.20',1,fault==='tcp');
  if(fault==='tcp'){
   log('pc','Hết hạn','SYN+ACK nhận được = 0',3000,true);
   return failure('TCP timeout','Tra chính sách riêng cho từng giao thức.');
  }
  log('edge','SYN + ACK','SEQ 7000 · ACK 1001. GW dịch đích phản hồi từ 62001 về cổng 51514.',20);
  log('pc','ACK','SEQ 1001 · ACK 7001 · ClientHello SNI may.test · ALPN h2, http/1.1',10);
  log('edge','TLS 1.3','ServerHello → EncryptedExtensions chọn h2 → Certificate SAN = '+(fault==='tls'?'cu.test':'may.test'),15,fault==='tls');
  if(fault==='tls'){
   log('pc','Dừng TLS','Tên không khớp · yêu cầu HTTP đã gửi = 0',1,true);
   return failure('TLS lỗi','Kiểm tra tên tại nơi kết thúc TLS.');
  }
  log('pc','Finished','Xác thực chứng chỉ và Finished thành công. Gửi Client Finished.',5);
  log('edge','GET /menu','HTTP/2 stream 1 · cache HIT · HTML 200 · tải mẫu công khai',12);
  const user=['login','session'].includes(c.id),retry=c.id==='retry';
  const method=user?'GET /api/me':retry?'POST /api/don':'GET /api/don';
  const cookie=fault!=='login';
  log('pc',method,'Stream 3 · Cookie Path='+(cookie?'/':'/login')+' · '+(cookie?'sid=[đã che]':'không gửi cookie')+(retry?' · Idempotency-Key K-12':''),2);
  log('waf','Lọc HTTP',method+' · allow · chuyển tới LB qua kết nối riêng.',3);
  if(fault==='ha'){
   log('lb','Health check','A maintenance · B down · Ready = 0',5,true);
   log('lb','Không còn nút','HTTP 503 do LB trả, chưa tới proxy.',1,true);
   return failure('HTTP 503','Xem số endpoint đủ điều kiện.');
  }
  if(c.id==='session'){
   log('lb','Thử A','Ready 2/2 · cùng cookie của An → Nginx A',1);
   log('na','Proxy A','api-a:9000 · connected',3);
   log('a','Hồ sơ','GET /api/me · sid=[đã che] · '+(fault?'local':'Redis')+' HIT · HTTP 200',8);
   log('pc','Thử lại','Stream 5 · GET /api/me · cùng cookie, đổi sang B',3);
  }
  log('lb','Chọn B',(c.id==='ha'?'A maintenance · B Ready · 1/2':'Ready 2/2 · lượt này tới B')+' · đích Nginx B',2);
  if(fault==='badgw'){
   log('nb','Upstream','connect api-b:9001 · refused · Nginx trả 502',1,true);
   log('b','Đối chiếu ss','TCP LISTEN 0.0.0.0:9000 · không có lượt HTTP từ Nginx.',0);
   return failure('HTTP 502','So cổng listener với upstream thực tế.');
  }
  log('nb','Proxy B','api-b:9000 · connect 4 ms · read timeout 3000 ms',4);
  log('b','Xác thực',method+' · Cookie '+(cookie?'present':'absent'),3,!cookie);
  if(!cookie){
   log('b','HTTP 401','GET /api/me · chưa có định danh, chưa tra kho.',1,true);
   return failure('HTTP 401','Phân biệt HTML công khai và hồ sơ riêng.');
  }
  if(fault==='session'){
   log('b','Tra phiên','store=local lookup=MISS · HTTP 401',2,true);
   return failure('HTTP 401','So sánh cùng cookie tại hai nút.');
  }
  log('cache','Tra phiên','Redis · lookup=HIT · uid 7',2);
  if(user){
   log('pc','HTTP 200','Hiện hồ sơ của An trên B.',12);
   return end('HTTP 200',true,'Hồ sơ đọc được trên nút đích.');
  }
  if(fault==='timeout'){
   log('db','SELECT','Bắt đầu SQL · pool còn chỗ · không chờ khóa',0);
   log('nb','Read timeout','Không nhận được byte phản hồi trong 3000 ms. Nginx trả 504.',3000,true);
   log('db','Kết thúc muộn','SQL mất 4200 ms. Hoàn tất sau khi proxy đã hết hạn.',1200,true);
   return failure('HTTP 504','Thời gian vết theo dõi gồm cả xử lý muộn.');
  }
  if(fault==='pool'){
   log('db','Khóa hàng','PID 81 giữ khóa · 10 truy vấn khác chờ khóa, chiếm hết pool. PID 81 là phiên bảo trì riêng.',0,true);
   log('b','Chờ pool','CPU 14% · 10/10 bận · lấy kết nối sau 2000 ms, khi khóa được nhả.',2000,true);
  }else log('b','Pool','CPU 14% · lấy kết nối sau 10 ms',10);
  if(retry){
   log('db','COMMIT','K-12 → đơn 121 · ghi thành công.',20,false,'01');
   log('pc','Mất phản hồi','Lượt 01 hết hạn. Lượt 02 dùng lại K-12 trên stream 5.',500,false,'02');
   log('lb','Thử lại','WAF cho phép · LB → Nginx B → API B · cùng uid 7.',6,false,'02');
   log('db','Đối chiếu',fault?'K-12 → đơn 122 · số đơn mới = 2':'UNIQUE(uid,key) · K-12 đã có đơn 121 · số đơn mới = 1',10,!!fault,'02');
   log('pc',fault?'HTTP 201':'HTTP 200',fault?'Đã nhận đơn thứ hai.':'Nhận lại đơn 121.',5,!!fault,'02');
   return end(fault?'Trùng đơn':'Một đơn',!fault,'Hai request ID, một ý định mua.');
  }
  if(c.id==='restore'){
   log('backup','Lịch sử','Phút 0 · 100 đơn. Phút 20 · 120 đơn. Hai ảnh tách khỏi DB chính.');
   log('db','Phút 25','DELETE đã commit. DB chính còn 0 đơn.',1,true);
   log('rep','Sau đồng bộ','Replica phát lại DELETE · số đơn = 0',2,true);
   if(before)return failure('HTTP 200 · 0 đơn','Đọc được bảng rỗng chưa đạt yêu cầu phục hồi.');
   const minute=action==='fresh'?20:action==='old'?0:null;
   const rows=minute===20?120:minute===0?100:0,loss=minute===null?null:25-minute;
   log('backup','Kiểm tra bản tách biệt','Đọc lại '+rows+' đơn · toàn vẹn cấu trúc OK · '+(loss===null?'không có điểm sạch':'khoảng mất dữ liệu '+loss+' phút')+' · diễn tập mất 12 phút.',0,rows!==120);
   if(rows!==120)return failure('Chưa đạt RPO','Giữ DB thử tách biệt, chưa chuyển dịch vụ.');
   log('db','Chuyển dịch vụ','Chọn DB đã xác minh, tạo lại replica từ nguồn sạch. Dừng ghi trong lúc chuyển.',1);
   log('rep','Đối chiếu','DB chính và replica đều 120 đơn. Đọc thử đơn 120 thành công.',2);
   log('pc','HTTP 200','GET /api/don · số đơn hợp lệ 120',5);
   return end('120 đơn',true,'Mất tối đa 5 phút dữ liệu theo mốc ảnh. RTO mục tiêu 20 phút, diễn tập mất 12 phút.');
  }
  log('db','SELECT','SQL 80 ms · đọc 120 đơn',80);
  log('b','HTTP 200','Nginx B → LB → CDN · trả dữ liệu',6);
  log('pc','Nhận phản hồi','Trình duyệt hiển thị 120 đơn.',14);
  return end('HTTP 200',fault!=='pool',fault==='pool'?'Vượt mục tiêu 500 ms.':'Đạt yêu cầu của ca này.');
 }
 function score(c,answers,after){
   const eq=(a,b)=>String(a??'').trim().toLowerCase()===String(b).toLowerCase();
   return [answers.node===c.node?2:0,answers.cause===c.causes[0]?2:0,
    +eq(answers.first,c.evidence[1]) + +eq(answers.second,c.evidence[3]),
    Number(after?.action===c.fix)+Number(answers.rollback==='safe'),
    after?.good&&eq(answers.check,c.verify[1])?2:0];
 }
 function grade(c,answers,after){
  const points=score(c,answers,after);
  const total=points.reduce((sum,x)=>sum+x,0);
  const ok=total>=8&&points[2]===2&&points[4]===2;
  return {points,total,ok};
 }
 return {nodes,cases,actions,run,score,grade};
})();
if(typeof module!=='undefined')module.exports=QuanMayLab;
