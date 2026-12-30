'use strict';
(() => {
 const {add,tools,step:s,table,band}=ChuyenSau;
 const pc=[0,'Máy A','192.168.1.20'],router=[1,'Router','192.168.1.1'],web=[3,'Máy chủ','203.0.113.8'];
 const lan=[pc,router],wan=[router,web];
 const journey=[
  ['Wi-Fi','Máy A tham gia mạng','Máy kết nối với điểm truy cập (AP). Trên sóng dùng khung 802.11. AP có thể nối mạng vô tuyến với Ethernet trong cùng VLAN. Chỉ có sóng chưa đảm bảo đã có IP.','Liên kết','802.11 ↔ Ethernet','=',lan],
  ['DHCP','Nhận địa chỉ và đường ra','Máy mới vào mạng gửi Discover, nhận Offer, gửi Request rồi nhận ACK. Trong bài này router kiêm DHCP và DNS. Khi cấu hình còn hiệu lực, mở một tab mới thường bỏ qua bước này.','IPv4 / gateway','.20/24 · .1','=',lan],
  ['ARP','Tìm MAC của router','DNS của máy là 192.168.1.1. Chưa có mục ARP nên A hỏi cả VLAN. Switch học MAC nguồn và phát rộng câu hỏi. Router đáp riêng, A lưu IP → MAC.','Đích của câu hỏi','ff:ff:ff:ff:ff:ff','=',lan],
  ['DNS','Tra tên hoc.test','Máy gửi truy vấn A qua UDP cho router. DNS trả IP máy chủ. Tra bảng tuyến, A thấy đích ngoài mạng /24 nên dùng gateway .1. MAC vừa tìm được dùng lại ở chặng đầu.','UDP · kết quả','54001 → 53 · 203.0.113.8','=',lan],
  ['socket()','Chrome xin mở kết nối','Dịch vụ mạng của trình duyệt yêu cầu hệ điều hành tạo socket TCP. Khi kết nối, máy chọn địa chỉ nguồn và cấp cổng tạm 51514.','Đầu xa','203.0.113.8:443','·',lan,'socket'],
  ['SYN','Chọn đích IP và đích MAC','SYN đi tới cổng TCP 443. IP đích là máy chủ nhưng đích của khung Ethernet đầu tiên là MAC của router. Switch chuyển khung theo bảng MAC.','SEQ · TTL','1000 · 64','>',lan,'tcp'],
  ['PAT','Router lưu ánh xạ từ SYN đầu tiên','Router đổi địa chỉ và cổng nguồn rồi chuyển tiếp. Cùng ánh xạ đó phục vụ cả những lượt TLS và HTTP sau này.','Trong → ngoài','.20:51514 → 198.51.100.7:62001','>',wan,'nat'],
  ['SYN+ACK ↔ ACK','Xác nhận hai mốc TCP','Máy chủ trả SYN+ACK, router dịch ngược đích, máy A gửi ACK cuối. Từ đây hình mô tả hai đầu logic, lược bớt các router ở giữa.','Server xác nhận SYN của A','ACK 1001','=',null,'tcp'],
  ['ClientHello','Đề nghị bảo vệ kết nối','Trình duyệt đề nghị TLS 1.3, gửi Key Share và nêu tên hoc.test qua SNI. Trong ví dụ không dùng ECH.','ALPN','h2, http/1.1','>',null,'tls'],
  ['ServerHello','Tính bí mật chung','Máy chủ chọn tham số và gửi Key Share. Hai bên tự tính bí mật chung, dẫn xuất khóa bắt tay. Những thông điệp bắt tay tiếp theo đã được bảo vệ.','Nhóm','X25519','<',null,'khoa'],
  ['Certificate','Xác minh máy chủ','Máy chủ chọn h2 trong EncryptedExtensions, gửi chuỗi chứng chỉ, CertificateVerify và Finished. Chrome kiểm tra tên, chuỗi, hạn, chữ ký và Finished.','Tên trong SAN','hoc.test','<',null,'ca'],
  ['Finished','Xác nhận phía máy khách','Chrome gửi Finished của mình. Hai bên đã có khóa dữ liệu ứng dụng riêng cho hai chiều.','Giao thức đã chọn','HTTP/2','>',null,'tls'],
  ['GET /chao','Gửi yêu cầu của tab thứ hai','Giả sử tab đầu cũng vừa gửi yêu cầu trên kết nối mới này, dùng stream 1. Yêu cầu mới dùng stream 3. TLS bảo vệ các frame HTTP/2 trước khi TCP truyền các byte đó. Router vẫn thấy IP và cổng.','Trên đường','TLS Application Data','>',null,'record'],
  ['200 OK','Nhận phản hồi tại cổng ngoài','Máy chủ trả dữ liệu trên chính stream 3. Gói TCP tới IP công cộng và cổng 62001. Router tra trạng thái rồi đổi lại đích nội bộ.','Đích mới','192.168.1.20:51514','<',wan,'nat'],
  ['TCP','Giao dữ liệu cho socket','Router chuyển khung đến MAC máy A. TCP ghép byte đúng thứ tự, xác nhận dữ liệu và cho dịch vụ mạng đọc từ socket. ACK không chứng minh Chrome đã vẽ trang.','Đầu xa','203.0.113.8:443','<',lan,'socket'],
  ['Stream 3','Trả về đúng tab','TLS kiểm tra rồi giải mã bản ghi. Chrome ghép stream 3 với yêu cầu /chao của tab 2. Trong ví dụ này, tab 2 đã nhận đủ HTML và hiển thị kết quả.','Tab 2','Xin chào!','·',null,'tab']
 ];
 add({id:'di',name:'Toàn hành trình',title:'Từ Wi-Fi đến đúng tab Chrome',
  lead:'Theo máy A mở hoc.test trong tab thứ hai. Chọn một bước để xem địa chỉ nào thay đổi rồi mở bài liên quan để thử từng cơ chế.',
  build:()=>journey.map(([sig,t,b,k,v,d,ends,link],i)=>({
   ...s(sig,t,b,[[k,v],...(i===7?[['A xác nhận SYN của server','ACK 5001']]:[]),['Chặng',i<4?'Vào mạng':i<8?'Mở TCP':i<12?'Bảo vệ kênh':'Tải trang']],d,
    band(['Mạng LAN','TCP & NAT','TLS 1.3','HTTP/2'],Math.floor(i/4)),ends),link,
   at:({5:'3/1',6:'1/1',7:'3/3',11:'0/8',13:'1/4',14:'0/3',15:'0/7'})[i]})),
  notes:[['Mỗi bước có phải một gói tin?','Một bước có thể gộp cả lượt hỏi đáp. Một bản ghi TLS có thể trải qua nhiều segment TCP. Một segment cũng có thể mang nhiều bản ghi. Đây là kết nối mới, bỏ qua cache trình duyệt. <a href="index.html#di">Bài cơ bản</a> dùng HTTP/1.1, ở đây dùng HTTP/2 để theo dõi nhiều tab.']],
  quiz:['Ai biết phản hồi này thuộc tab 2?',['Switch','Router NAT','Chrome'],2,'Chrome giữ quan hệ giữa yêu cầu, kết nối, stream và thành phần đã yêu cầu dữ liệu.'],refs:[9293,8446,9113]});

 const hosts=['A','B','C'];
 const ip=i=>'192.168.1.'+(20+i), pub='198.51.100.7';
 function nat(m){
  const ping=m===2, port=i=>ping?7001+i:62001+i, local=ping?1234:51514;
  const proto=ping?'ICMP Echo':'TCP', remote=ping?'203.0.113.8':'203.0.113.8:443';
  const fmt=(addr,p)=>addr+(ping?' · ID ':':')+p;
  const cell=(addr,p)=>`<span class="addr">${addr}<wbr>${ping?' · ID ':':'}${p}</span>`;
  const map=(count,current,expired=false)=>table(['Máy',ping?'LAN · ID':'LAN · cổng',ping?'WAN · ID':'WAN · cổng','Trạng thái'],
   hosts.slice(0,count).map((name,i)=>[name,cell(ip(i),local),cell(pub,port(i)),expired&&current===i?'Đã xóa':'Đang dùng']),current);
  if(m===7){
   const sends=['203.0.113.8:53','203.0.113.9:53'];
   const rows=sends.map(dst=>[ip(0)+':54001',dst,pub+':41001']);
   return [...sends.map((dst,i)=>s('UDP · DNS','A hỏi máy DNS '+(i+1),'Router này tái sử dụng ánh xạ UDP của cùng đầu trong khi đổi đích. Quy tắc lọc phản hồi là quyết định riêng. Giả sử cả hai DNS đều được phép trả lời.',[['Đích',dst],['Cổng WAN',41001]],'>',table(['LAN','Đích','WAN'],rows.slice(0,i+1),i),[router,[3,'DNS '+(i+1),dst]])),
    s('Phản hồi','DNS thứ hai trả lời trước','Router dịch về A. Ứng dụng còn đối chiếu địa chỉ DNS và mã giao dịch để ghép câu trả lời.',[['Đích',ip(0)+':54001']],'<',table(['LAN','Đích','WAN'],rows,1),lan),
    s('Hết hạn','Phản hồi đầu tiên tới quá muộn','Sau một khoảng im lặng đủ dài, ánh xạ đã bị xóa. Không còn trạng thái hay quy tắc chuyển tiếp nên gói bị loại.',[['WAN','41001 đã giải phóng']],'!','',[router,[3,'DNS 1',sends[0]]])];
  }
  if(m===4)return [
   s('TCP 8080','Một kết nối đi từ ngoài vào','Một máy ngoài gửi SYN tới IP công cộng. Không có phiên cũ, dịch vụ cục bộ hay quy tắc chuyển tiếp, router trong ví dụ loại gói. ',[['Đích',pub+':8080'],['NAT','Không khớp']],'!', '',wan),
   s('DNAT','Đặt quy tắc chuyển tiếp','Trong mô hình, ta đặt ánh xạ cố định và cho phép đúng lưu lượng đó qua firewall. Quy tắc NAT dịch địa chỉ, chính sách firewall quyết định có cho đi qua hay không.',[['IP ngoài',pub+':8080'],['IP trong',ip(1)+':80']],'·',band(['Internet','DNAT','Máy B'],1),wan),
   s('TCP 80','Thử lại với quy tắc mới','Router đổi đích rồi tra tuyến, tìm MAC của B và gửi khung vào LAN. Lượt trả lời được dịch ngược để máy ngoài thấy nguồn công cộng ban đầu.',[['Đích mới',ip(1)+':80'],['Chiều về',pub+':8080']],'<',band(['Internet','DNAT','Máy B'],2),[[0,'Máy B',ip(1)],router])];
  if(m===5){
   const isp=[2,'Nhà mạng','100.64.1.1'];
   const chain=table(['Nơi dịch','Bên trong','Bên ngoài'],[['Router nhà',ip(0)+':51514','100.64.1.9:62001'],['CGNAT','100.64.1.9:62001',pub+':41002']]);
   return [
    s('PAT 1','WAN của router vẫn là địa chỉ dùng chung','Nhà mạng cấp địa chỉ thuộc 100.64.0.0/10. Router nhà dịch cổng, nhưng địa chỉ WAN này chưa phải địa chỉ công cộng. ',[['WAN','100.64.1.9:62001']],'>',band(['Máy A','Router nhà','CGNAT','Web'],1),lan),
    s('PAT 2','Nhà mạng dịch lần thứ hai','Carrier-grade NAT cho phép nhiều thuê bao dùng chung IP công cộng. Máy chủ chỉ thấy ánh xạ cuối của nhà mạng.',[['Máy chủ thấy',pub+':41002']],'>',chain,[router,isp]),
    s('41002 → 62001','Trả về đúng thuê bao','CGNAT khôi phục đích WAN của router nhà. Chỉ cấu hình chuyển tiếp cổng ở nhà chưa tạo được ánh xạ nhận kết nối mới ở lớp CGNAT.',[['Đích','100.64.1.9:62001']],'<',chain,[router,isp]),
    s('62001 → 51514','Trả về máy A','Router nhà tra bảng riêng rồi khôi phục đích LAN. Mỗi thiết bị NAT có trạng thái và thời hạn riêng.',[['Đích',ip(0)+':51514']],'<',chain,lan)];
  }
  const j=m===1?0:m===3||m===6?2:1, name='Máy '+hosts[j],pair=[[0,name,ip(j)],router];
  const steps=hosts.map((h,i)=>s(ping?'Echo Request':'SYN · 51514','Máy '+h+' tạo ánh xạ',
   ping?'Các máy cùng ping một IP với cùng Identifier. ICMP Echo không có cổng. Router đổi ID để phân biệt, giữ số thứ tự Echo trong ví dụ.':
   'Ba máy kết nối cùng máy chủ bằng cổng tạm 51514. Router chọn cổng ngoài '+port(i)+' để tránh trùng. PAT có thể giữ nguyên cổng trong nếu còn phù hợp.',
   [['Giao thức',proto],['Đích',remote],['Trước',fmt(ip(i),local)],['Sau',fmt(pub,port(i))]],'>',map(i+1,i),[[0,'Máy '+h,ip(i)],router]));
  if(m===3)steps.push(s('Hết hạn','Mục của C đã bị xóa','Giả sử kết nối C bị bỏ dở và hết thời gian lưu trạng thái. Không có thời hạn chung cho mọi router. TCP, UDP và ICMP có thể dùng các bộ đếm khác nhau.',[['Cổng giải phóng',port(j)]],'·',map(3,j,true),wan));
  steps.push(s(ping?'Echo Reply':'Phản hồi','Tra ánh xạ chiều về','Đọc giao thức, đích ngoài và trạng thái của luồng. Tùy cách triển khai, router cũng xét đầu xa. Trong ví dụ, cổng hoặc ID ngoài đủ để phân biệt ba máy.',[['Nguồn',remote],['Đích',fmt(pub,port(j))]],'<',map(3,j,m===3),wan));
  if(m===3)steps.push(s('Không khớp','Gói về muộn bị loại','Cổng 62003 chưa được cấp lại và không có quy tắc DNAT. Router không phát rộng gói để hỏi máy nào cần nhận. Máy C phải mở kết nối mới.',[['Tra bảng','Không có phiên']],'!',map(3,j,true),wan));
  else steps.push(s(ping?'ID '+local:'Cổng '+local,'Chuyển đúng về '+name,'Router khôi phục đích và cập nhật checksum liên quan. Sau khi tra tuyến và ARP, router tạo khung mới. Switch chuyển khung theo MAC đích.',[['Nguồn',remote],['Đích',fmt(ip(j),local)],['Đầu ra','LAN → '+name]],'<',map(3,j),pair));
  return steps;
 }
 add({id:'nat',name:'NAT & PAT',title:'Ba máy trùng cổng, ai nhận phản hồi?',
   lead:'Nhìn từng dòng xuất hiện trong bảng dịch địa chỉ. Đổi máy nhận hoặc thử để gói về sau khi ánh xạ đã hết hạn.',
   label:'WAN · 198.51.100.7',cases:['Trả về B','Trả về A','Ping trùng ID','C hết hạn','Chuyển tiếp cổng','CGNAT','Trả về C','UDP tới hai đích'],build:nat,
   notes:[['NAT, PAT, SNAT và DNAT khác gì nhau?', 'NAT tĩnh có ánh xạ cố định, NAT động cấp từ một dải địa chỉ. SNAT sửa nguồn, DNAT sửa đích. PAT còn sử dụng cổng để nhiều luồng chia sẻ một IP. UDP không bắt tay nhưng NAT vẫn có thể giữ ánh xạ tạm. Đóng TCP bằng FIN hoặc RST có thể làm thay đổi thời gian giữ trạng thái.'],
     ['Router có cần đọc HTTPS?', 'Với HTTPS thông thường, IP và cổng TCP nằm ngoài TLS. Router dịch địa chỉ và cổng, cập nhật checksum mà không cần biết URL, cookie hay tab. <a href="xuong-mang.html#lab-proxy">Thử mạng có proxy</a>.']],
   quiz:['TCP trả về 198.51.100.7:62002 khi cả ba dòng còn hiệu lực. Máy nào nhận?',['A','B','C'],1,'Dòng của B ánh xạ 62002 về 192.168.1.21:51514.'],refs:[3022,5508,6598,6888]});

 function tcp(m){
  const port=m===3?443:9000;
  const steps=[];
  function push(sig,title,body,seq,ack,dir,client,server,len=0){
   steps.push(s(sig,title,body,[['SEQ',seq],['ACK Number',ack],['LEN',len+' byte'],['Cờ ACK',ack==='—'?0:1]],dir,
    table(['Máy A · 51514','Máy chủ · '+port],[[client,server]],0)));
  }
  push('SYN','Máy A chọn ISN 1000','Cổng '+port+' đang LISTEN. Client gửi số thứ tự ban đầu của mình. SYN chiếm một vị trí dù không mang dữ liệu. Server chờ byte 1001.',1000,'—','>','SYN-SENT','SYN-RECEIVED');
  push('SYN + ACK','Máy chủ gộp hai việc','Xác nhận mốc của A bằng ACK 1001 rồi công bố ISN 5000 của mình trong cùng segment. Máy chủ vẫn cần biết A đã nhận mốc 5000.',5000,1001,'<','SYN-SENT → ESTABLISHED','SYN-RECEIVED');
  if(m===1){
   push('ACK','ACK cuối bị mất','Client đã xử lý SYN+ACK. Giả sử chưa gửi thêm dữ liệu nên server vẫn chờ. ACK thuần không chiếm vị trí trong luồng.',1001,5001,'x','ESTABLISHED','SYN-RECEIVED');
   push('SYN + ACK','Máy chủ truyền lại','Hết thời gian chờ, server nhắc lại đúng số thứ tự cũ. Client nhận ra SYN lặp và xác nhận lại. Một segment dữ liệu có ACK hợp lệ cũng có thể hoàn tất bắt tay.',5000,1001,'<','ESTABLISHED','SYN-RECEIVED');
  }
  push('ACK','Cả hai đã biết hai mốc','Client xác nhận 5000 + 1. Nếu dừng sau hai lượt, server chưa biết client nhận được SYN của mình chưa. Lượt cuối còn giúp tránh nhận nhầm SYN cũ. Không cần ACK cho một ACK thuần.',1001,5001,'>','ESTABLISHED','ESTABLISHED');
  if(m===3){
   push('ClientHello','TCP chuyển byte của TLS','Giả sử bản ghi đầu dài 250 byte gồm cả header. TCP đếm đủ 250 byte. Máy chủ chờ SEQ 1251. Mở tiếp bài TLS để xem nội dung bên trong.',1001,5001,'>','ESTABLISHED','ESTABLISHED',250);
   steps.at(-1).link='tls';
  }else if(m===2){
   push('FIN + ACK','A đóng chiều gửi','Giả sử kết nối không truyền thêm byte nào. FIN chiếm một vị trí. A vẫn có thể nhận dữ liệu.',1001,5001,'>','FIN-WAIT-1','CLOSE-WAIT');
   push('ACK','Server đã nhận FIN','Server xác nhận 1002. Nó có thể tiếp tục gửi cho A đến khi ứng dụng đóng chiều còn lại.',5001,1002,'<','FIN-WAIT-2','CLOSE-WAIT');
   push('FIN + ACK','Server cũng đóng','Trong ví dụ server gửi FIN riêng. Hai lượt ACK và FIN có thể gộp nếu sẵn sàng cùng lúc.',5001,1002,'<','TIME-WAIT','LAST-ACK');
   push('ACK','Server nhận xác nhận cuối','A chờ để có thể trả ACK nếu FIN của máy chủ lặp lại và để segment cũ hết tuổi thọ. Socket lắng nghe trên 9000 vẫn có thể phục vụ client khác.',1002,5002,'>','TIME-WAIT','CLOSED');
   steps.push(s('2 × MSL','Hết thời gian chờ','MSL là tuổi thọ tối đa của segment trong mô hình TCP. Thời gian thực tế phụ thuộc hệ thống. RST có thể hủy kết nối đột ngột thay vì đóng tuần tự.',[['Máy A','CLOSED'],['Máy chủ','CLOSED']],'·'));
  }else{
   push('HELLO','Gửi năm byte đầu','Ví dụ dùng văn bản thuần để dễ đếm, chưa dùng TLS. HELLO gồm 5 byte ASCII chiếm các vị trí từ 1001 đến 1005. SEQ của A mới tăng sau khi gửi dữ liệu.',1001,5001,'>','ESTABLISHED','ESTABLISHED',5);
   push('OK + ACK','Xác nhận và gửi ngược','Server vừa xác nhận HELLO vừa gửi OK, tức hai byte 5001 và 5002 theo chiều ngược. Mỗi chiều có một dãy số độc lập.',5001,1006,'<','ESTABLISHED','ESTABLISHED',2);
   push('ACK','Hai đầu đều đã nhận đủ','A chờ vị trí 5003 của server. Chính A sẽ gửi tiếp từ 1006. Cờ ACK bật cho biết trường ACK Number có hiệu lực.',1006,5003,'>','ESTABLISHED','ESTABLISHED');
  }
  return steps;
 }
 add({id:'tcp',name:'Bắt tay TCP',title:'Vì sao TCP cần ba lượt?',label:'TCP thuần · 51514 ↔ 9000',
  lead:'Theo dõi hai dãy số độc lập. Đổi sang mất ACK cuối hoặc đóng kết nối để so sánh trạng thái ở hai máy.',cases:['Thiết lập và gửi','Mất ACK cuối','FIN và TIME_WAIT','HTTPS · 443'],build:tcp,
  notes:[['Đọc TCP header và tính SEQ tiếp theo','Hai cổng dài 16 bit mỗi trường, SEQ và ACK dài 32 bit mỗi trường. Data Offset tính độ dài header theo đơn vị 4 byte. Header cơ bản dài 20 byte. Còn có cờ, Window, Checksum, Urgent Pointer và Options. SYN, FIN mỗi cờ cộng 1, dữ liệu cộng số byte, ACK thuần cộng 0. TCP truyền lại dùng lại số cũ. Wireshark thường hiển thị ISN tương đối bằng 0.'],
   ['Vì sao không cần bốn lượt?','Hai SYN và hai xác nhận được gộp thành ba lượt vì máy chủ có thể gửi SYN kèm ACK. Client có thể kèm dữ liệu ở lượt ba. TCP Fast Open còn có thể cho phép dữ liệu trong SYN ở một số trường hợp. TCP xác nhận byte, không xác nhận danh tính website. <a href="#tls">Tiếp tục với TLS</a>.'],
   ['SYN còn mang những tùy chọn nào?', 'MSS giới hạn lượng dữ liệu một segment mà bên nhận quảng bá. Với MTU 1500, IPv4 và TCP mỗi header 20 byte, còn 1460 byte. Window Scale mở rộng cửa sổ, SACK Permitted cho phép báo khoảng đã nhận, Timestamps hỗ trợ đo RTT. PSH gợi ý chuyển dữ liệu kịp thời, URG đánh dấu con trỏ khẩn có hiệu lực, ECE và CWR liên quan đến thông báo tắc nghẽn.']],
  quiz:['SYN có SEQ 700, không kèm dữ liệu. ACK mong đợi?',['700','701','720'],1,'SYN chiếm một vị trí. Độ dài header không tính vào SEQ.'],refs:[9293,7323]});
})();
