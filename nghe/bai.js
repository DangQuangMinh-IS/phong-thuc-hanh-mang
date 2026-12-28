'use strict';
(()=>{
 const {step,add,band}=ChuyenSau;
 const names=window.Nghe.labels;
 let n=0;
 const device=name=>[/^(PC|An|Chrome|Tab|Máy|Dev|Khách|UI)/.test(name)?0:/Wi-Fi|AP01/.test(name)?1:/^SW|^R\d|^GW|^ISP|^FW|^Core|^VPN/.test(name)?2:3,name];
 function lesson(id,title,lead,topics,notes,quiz,refs){
  const cases=Object.keys(topics);
  add({id,name:names[n++],title,lead,cases,notes,quiz,refs,label:'Quán Mây · Phòng thử nghiệm',
   build(m){
    const rows=topics[cases[m]];
    return rows.map(([a,b,sig,t,body,label,value,dir='>'],i)=>
     step(sig,t,body,[[label,value],['Tình huống',cases[m]]],dir,band(rows.map(row=>row[2]),i),[device(a),device(b)]));
   }});
 }
 lesson('mang','Gói nhỏ đi được, vì sao gói lớn đứng lại?',
 'So đường đi khi đổi tuyến, bật IPv6 và thu hẹp đường hầm. Mỗi tình huống bắt đầu từ một mạng đã cấu hình riêng.',{
 'Chọn tuyến':[
  ['R1','R2','OSPF','Dựng bản đồ trong cùng vùng','Các router trao đổi thông tin trạng thái liên kết. R1 cộng cost từng đoạn tới mạng 10.40.0.0/16. Giả sử hai tuyến nội vùng và cùng loại.','Qua R2','10 + 10 = 20'],
  ['R1','R3','SPF','Chọn tuyến cost thấp','Đường qua R3 chỉ tốn 15. R1 cài tuyến /16 qua R3. Cost thấp hơn có ích khi so các tuyến OSPF tương đương tới cùng tiền tố.','Qua R3','5 + 10 = 15'],
  ['R1','R2','/24','Ưu tiên tiền tố dài nhất','R1 còn có tuyến 10.40.8.0/24 qua R2. Đích 10.40.8.7 khớp cả hai. Khi chuyển gói, tra tiền tố dài nhất trong bảng đã cài, không so cost giữa /16 và /24.','Next hop','R2 · 10.40.8.0/24'],
  ['R1','ISP','BGP','Khi đích thuộc mạng ngoài','Router biên học đường tới một prefix khác từ hai nhà mạng. Chính sách nội bộ đặt LOCAL_PREF 150 cho ISP1 và 100 cho ISP2. Giả sử hợp lệ và các tiêu chí trước đó bằng nhau, chọn ISP1 dù AS_PATH dài hơn.','Đích khác','203.0.113.0/24 · ISP1']],
 'Sóng & WAN':[
  ['PC An','AP01','Wi-Fi','Tách mức tín hiệu và mức nhiễu','RSSI là mức thu ước tính. Khi cả hai số đều quy đổi về dBm, trừ mức nhiễu khỏi tín hiệu để ước tính SNR. Kênh bận còn gây chờ dù SNR tốt.','SNR','−62 − (−90) = 28 dB'],
  ['AP01','GW','Jitter','Khoảng đến không đều','Bốn gói thoại đến sau các khoảng 20, 21, 59 ms. Khoảng cuối lệch nhiều so với nhịp gửi 20 ms. Bộ đệm phát giúp làm đều nhưng thêm độ trễ.','Độ lệch cuối','39 ms'],
  ['GW','ISP','QoS','Đường lên bị đầy','Đặt phân loại lưu lượng trước hàng đợi ở điểm nghẽn. Ưu tiên thoại có hạn mức, chia phần còn lại cho tải bản sao. Đo lại mất gói và độ trễ lúc bận.','Ví dụ WAN','10 Mb/s · thoại tối đa 1 Mb/s'],
  ['VPN 1','VPN 2','Tunnel','Đóng thêm lớp ngoài','Gói bên trong dùng IP riêng. Đầu hầm gắn lớp bảo vệ và IP ngoài. Chi phí đóng gói thay đổi theo giao thức. Thử kịch bản MTU để thấy tác động.','Mô hình','1500 − 80 = 1420 B']],
 'IPv6 & ND':[
  ['R1','PC An','RA','Tìm router mặc định','Router Advertisement có Router Lifetime khác 0 công bố đường mặc định. Prefix Information với cờ A cho phép tự tạo địa chỉ SLAAC trên /64 này.','Nguồn RA','fe80::1 · liên kết cục bộ'],
  ['PC An','LAN','DAD','Thử địa chỉ trước khi dùng','Máy tạo phần định danh giao diện rồi gửi Neighbor Solicitation từ :: để phát hiện trùng địa chỉ. Không phát hiện xung đột trong thời gian thử, địa chỉ chuyển sang dùng được.','SLAAC','2001:db8:10::a/64'],
  ['PC An','DNS','A + AAAA','Chọn giữa hai họ địa chỉ','DNS có thể đến từ RDNSS trong RA hoặc DHCPv6. DHCPv6 còn có thể cấp địa chỉ. Trong bài này DNS trả cả A và AAAA, trình duyệt thử IPv6 trước.','AAAA','2001:db8:40::8'],
  ['PC An','R1','NS / NA','Tìm địa chỉ liên kết của chặng kế','Đích ngoài subnet. Nếu chưa có ánh xạ, máy dùng Neighbor Discovery qua ICMPv6 để tìm MAC của fe80::1. Nếu đường IPv6 lỗi, thử IPv4 riêng để khoanh vùng.','Đích IPv6','Vẫn là 2001:db8:40::8','=']],
 'MTU & MSS':[
  ['PC An','VPN','1.500 B','TCP dùng hết MTU liên kết đầu','Giả sử IPv6 40 B, TCP 20 B không option, đầu xa cho phép 1.440 B dữ liệu. Bắt tay và truy vấn nhỏ đã thành công.','Dữ liệu','1.440 B'],
  ['VPN','Đầu xa','Quá lớn','Đường hầm chỉ còn 1.420 byte','Router IPv6 không phân mảnh gói chuyển tiếp. Gói không vừa bị loại. Nếu thông báo bên dưới cũng mất, máy gửi có thể tiếp tục thử gói quá lớn.','Vượt','80 B','x'],
  ['VPN','PC An','ICMPv6','Báo Packet Too Big','Thông báo mang MTU của chặng hẹp. Máy gửi cập nhật ước lượng PMTU cho đích. MSS do peer quảng bá lúc bắt tay vẫn là giới hạn riêng.','MTU báo về','1.420 B'],
  ['PC An','Đầu xa','1.340 B','Gửi lại với tải nhỏ hơn','TCP chia lại dữ liệu còn thiếu để mỗi gói vừa tuyến. So sánh số SEQ đầu và độ dài trước, sau. Nếu có option phải trừ thêm phần chiếm chỗ.','Giới hạn tải','1420 − 40 − 20 = 1340 B']]
 },[['Cách chứng minh lỗi MTU','Trong mạng thử, ghi MTU hai đầu và từng đầu hầm, chọn cùng một đích và họ địa chỉ. Đối chiếu lượt tải nhỏ với tải lớn rồi tìm ICMP Packet Too Big hoặc các đoạn TCP lặp. Truyền chậm còn có thể do nghẽn mạng. IPv4 có thể phân mảnh nếu DF bằng 0.']],
 ['R1 có /16 và /24 cùng khớp. Chuyển tiếp theo tuyến nào?',['/16','/24','So độ trễ tức thời'],1,'Bảng chuyển tiếp tra tiền tố dài nhất trước.'],[2328,4271,4861,4862,8201,9293]);
 lesson('nhan','Từ card mạng đến một lần recv()',
 'Đứng ở Linux trên máy chủ. Tách công việc của thiết bị, nhân hệ điều hành và tiến trình Nginx. Các mũi tên bên trong máy mô tả luồng xử lý.',{
 'Gói đến':[
  ['NIC','RAM','DMA','Card nhận khung','Trình điều khiển chuẩn bị vùng đệm trong RAM và hàng đợi mô tả RX. NIC có thể ghi dữ liệu vào vùng này bằng DMA, giảm công sao chép của CPU.','Hàng nhận','RX queue 0'],
  ['NIC','Kernel','NAPI','Báo có việc','Trong đường đi Linux phổ biến, ngắt báo cho driver lập lịch thăm dò. NAPI xử lý theo lô với ngân sách, tránh một lần ngắt cho mỗi gói khi bận.','Ví dụ','32 gói / ngân sách 64'],
  ['Kernel','TCP','S5','Ghép vào đúng dòng byte','Sau khi xử lý liên kết và IP, TCP tra đầu cục bộ và đầu xa của kết nối. Đây là B sau PAT trong S05. Kiểm tra SEQ rồi đưa dữ liệu liên tục vào hàng nhận socket.','Đầu xa','198.51.100.7:62002'],
  ['TCP','Nginx','recv','Đọc qua lời gọi hệ thống','Worker đã có fd 12 cho S5. recv() chép tối đa số byte yêu cầu sang không gian người dùng. Ở HTTPS, thư viện TLS còn phải xử lý bản ghi trước HTTP.','Lần đọc','800 B trên tối đa 4096 B']],
 'Kết nối mới':[
  ['PC An','Kernel','SYN','Gặp socket lắng nghe','bind và listen đã đặt cổng 443. Kernel giữ trạng thái bắt tay chưa hoàn tất, trong ví dụ này không dùng SYN cookies.','Trạng thái','SYN-RECEIVED'],
  ['PC An','Kernel','ACK','Kết nối chờ ứng dụng nhận','Sau ACK hợp lệ, kết nối đã thiết lập có thể nằm trong hàng chờ accept. Trên Linux backlog giới hạn hàng này, còn bị chặn trên bởi cấu hình hệ thống.','Hàng chờ','2 → 3'],
  ['Nginx','Kernel','accept','Lấy một kết nối ra','Lời gọi accept trả về descriptor mới. fd lắng nghe vẫn dùng để nhận các kết nối khác. Cùng số fd trong tiến trình khác có thể chỉ đối tượng khác.','fd','7 nghe · 12 kết nối'],
  ['Nginx','Kernel','epoll','Chờ nhiều socket','Worker đăng ký theo dõi fd. epoll_wait báo sẵn sàng đọc. Với socket nonblocking, khi chưa còn dữ liệu recv có thể trả EAGAIN, worker phục vụ fd khác.','Hàng chờ','3 → 2 sau accept']],
 'Proxy & pool':[
  ['Chrome','Nginx','h2','Hai yêu cầu cùng tới','Một worker có thể phục vụ nhiều kết nối bằng vòng lặp sự kiện. Hai stream 1 và 3 trên fd 12 vẫn là hai yêu cầu.','Phía client','1 kết nối'],
  ['Nginx','API','HTTP/1.1','Mượn kết nối upstream','Giả sử hai yêu cầu chạy đồng thời, upstream dùng HTTP/1.1 không pipelining. Worker tái sử dụng một kết nối rảnh, mở thêm một kết nối.','Upstream','fd 20 và 21'],
  ['API','DB','Pool','Thiếu kết nối cơ sở dữ liệu','Pool chỉ có một kết nối rảnh nên truy vấn sau phải chờ. Đo thời gian đợi riêng với thời gian chạy SQL trước khi tăng kích thước pool.','Đang đợi','1 yêu cầu'],
  ['API','Nginx','Keep-alive','Trả tài nguyên','Giao dịch kết thúc giải phóng kết nối DB cho pool. Sau phản hồi, Nginx có thể giữ kết nối upstream rảnh nếu cấu hình cho phép.','Trả về','Phản hồi khớp stream']]
 },[['Process, thread và chuyển ngữ cảnh','Tiến trình có không gian địa chỉ riêng. Các luồng cùng tiến trình chia sẻ vùng nhớ và bảng fd, mỗi luồng có stack và trạng thái CPU riêng. Khi đổi luồng, bộ lập lịch lưu rồi khôi phục trạng thái. Một syscall có thể trở về cùng luồng mà không đổi tác vụ.'],
 ['Thử trên localhost','Chạy bài Socket thật, ghi cổng của listener và đầu xa của socket được accept. Đổi giới hạn mỗi lần đọc xuống 1 byte rồi so số recv với số lần send. TCP không giữ ranh giới thông điệp.']],
 ['epoll báo fd sẵn sàng đọc. Điều gì vẫn chưa chắc?',['Đã có sự kiện','Đã có trọn một HTTP request'],1,'Có thể chỉ có một phần dữ liệu hoặc tín hiệu đóng.'],
 [['Linux NAPI','https://docs.kernel.org/networking/napi.html'],['listen(2)','https://man7.org/linux/man-pages/man2/listen.2.html'],['epoll(7)','https://man7.org/linux/man-pages/man7/epoll.7.html']]);
 lesson('vlan','Từ bàn kế toán tới VLAN máy chủ',
 'Kế toán ở VLAN 10, nhân sự 20, IT 30, máy chủ 40 và khách 50. Mỗi VLAN dùng 10.0.x.0/24 với x là số VLAN. Gateway ảo là .1.',{
 'DHCP relay':[
  ['PC An','SW1','Access','Không có thẻ VLAN ở máy An','Cổng access xếp khung Discover vào VLAN 10. Switch học MAC nguồn trên cổng vào trong VLAN đó. Broadcast chỉ được phát trong miền này.','MAC An','VLAN 10 · cổng 3'],
  ['SW1','Core','802.1Q','Đánh dấu trên trunk','Đường trunk dùng chung nhiều VLAN. Trong ví dụ VLAN 10 được phép và có tag. Bỏ VLAN 10 khỏi danh sách cho phép sẽ làm Discover dừng tại đây.','VID','10'],
  ['Core','DHCP','Relay','Qua ranh giới lớp 3','Interface VLAN 10 trên Core nhận broadcast. Relay gửi tiếp tới server ở VLAN 40, đặt giaddr theo địa chỉ interface thật để server chọn dải cấp phát.','giaddr','10.0.10.2'],
  ['DHCP','PC An','DORA','Nhận cấu hình qua relay','Offer, Request và ACK hoàn tất qua relay. Máy An nhận 10.0.10.11/24, gateway ảo và địa chỉ DNS.','DNS','10.0.40.53']],
 'Liên VLAN':[
  ['PC An','DNS','UDP 53','Tìm địa chỉ nội bộ','ACL cho phép tới DNS nội bộ. Phản hồi là IP ở VLAN 40, ngoài /24 của An. DNS thành công chỉ chứng minh đường tới DNS.','erp.may.test','10.0.40.8'],
  ['PC An','Core','ARP','Chọn MAC gateway','Máy An hỏi MAC của gateway 10.0.10.1, rồi gửi SYN tới IP máy chủ trong khung có đích MAC là gateway.','Đích TCP','10.0.40.8:443'],
  ['Core','ERP','ACL','Áp chính sách và định tuyến','Chính sách cho Kế toán tới HTTPS. Core giảm TTL, tra next hop và đóng lại Ethernet ở VLAN 40. Không cần PAT giữa hai mạng này.','TTL','64 → 63'],
  ['Khách','Core','Deny','Thử cùng đích từ VLAN 50','Giả sử khách đã biết IP. Chính sách chặn truy cập mạng nội bộ từ khách, nhưng cho phép ra Internet qua firewall.','Log','deny VLAN 50 → ERP','!']],
 'Dự phòng':[
  ['SW1','Core','LACP','Gộp hai liên kết','Hai cổng có cùng cấu hình thương lượng một nhóm logic. Phân phối theo hàm băm luồng nên một kết nối đơn thường vẫn đi một đường vật lý.','Nhóm','2 × 1 Gb/s'],
  ['SW1','SW2','RSTP','Giữ mạng lớp 2 không vòng','Cây bao trùm chọn đường về root. Nhóm LACP được xem là một đường logic. Trên tam giác dư một đường, một cổng thay thế ở trạng thái discarding.','Đường phụ','Không chuyển dữ liệu'],
  ['SW1','SW2','Hội tụ','Cả nhóm uplink mất','Khi mất một thành viên, nhóm có thể vẫn hoạt động. Ở lượt này cả nhóm mất, RSTP chuyển đường thay thế hợp lệ sang forwarding sau khi hội tụ.','Còn đường','SW1 → SW2 → Core'],
  ['R2','PC An','VRRP','Khi gateway chính ngừng','Trong sự cố lớp 3 riêng, router dự phòng tiếp quản địa chỉ ảo sau khi hết thời gian chờ. PC vẫn dùng cùng gateway. HSRP cũng giải quyết dự phòng chặng đầu, với giao thức riêng.','Gateway','10.0.10.1']]
 },[['Đo khả năng dự phòng','Ghi số gói bị mất và thời gian phục hồi trong ba lần thử riêng. Ngắt một thành viên nhóm, ngắt cả nhóm, rồi dừng gateway chính. Tách kết quả lớp 2 khỏi chuyển vai trò lớp 3. Trạng thái NAT có thể mất nếu hai thiết bị không đồng bộ.']],
 ['DHCP ở VLAN khác. Thành phần nào chuyển yêu cầu tới nó?',['LACP','STP','DHCP relay'],2,'Router thông thường không chuyển tiếp broadcast giới hạn. Relay hiểu giao thức DHCP.'],[2131,9568]);

 lesson('he','Dịch vụ chạy rồi, vì sao người dùng vẫn không vào được?',
 'Kiểm tra từng ranh giới giữa tài khoản, tiến trình, hệ thống tệp, cổng và chính sách mạng. Các lệnh minh họa dùng trong máy ảo học tập.',{
 'Linux':[
  ['Dev','systemd','Unit','Tách khởi động máy và chạy ngay','systemctl is-enabled may.service kiểm tra cấu hình khởi động. systemctl is-active may.service kiểm tra hiện tại. Máy này đã bật tự chạy nhưng tiến trình vừa thoát.','Kết quả','enabled · failed'],
  ['systemd','Journal','EACCES','Xác định tài khoản chạy dịch vụ','Đọc journalctl -u may.service -b. User=may cần đi qua từng thư mục cha và đọc cấu hình. Kiểm tra bằng namei -l, cấp quyền đọc cho nhóm dịch vụ đúng tệp.','Log','Permission denied · /srv/may/app.ini'],
  ['API','Kernel','LISTEN','Khởi động lại trong VM rồi xem ss -lnt','Tiến trình đã active, cổng 9000 chỉ lắng nghe loopback. Nếu Nginx cùng máy, đây có thể là thiết kế đúng. Proxy máy khác sẽ không tới được địa chỉ này.','Local','127.0.0.1:9000'],
  ['PC An','Nginx','HTTPS','Thử từ đúng phía','Kiểm tra địa chỉ và đường về bằng ip addr và ip route. Ở mô hình này chỉ cần cho phép 443 tới proxy, giữ API ở loopback. So sánh kiểm tra nội bộ và từ VLAN 10.','Kết quả','/health → 200']],
 'LVM & log':[
  ['API','Journal','ENOSPC','Tách dung lượng với inode','Dùng df -h /var và df -i /var. Còn inode, hết dung lượng. Xác định nguồn log tăng trước khi mở rộng.','/var','16 / 16 GiB'],
  ['Dev','LVM','VG','Xem cách ghép dung lượng','PV là thiết bị vật lý, VG là nhóm dung lượng, LV là thiết bị khối logic. vgs cho biết còn 8 GiB chưa cấp, lvs chỉ ra LV chứa /var.','VG trống','8 GiB'],
  ['LVM','XFS','+4 GiB','Mở rộng hai lớp trong lab','Sau khi có bản sao và kiểm tra đúng điểm gắn, tăng LV 4 GiB rồi mở rộng hệ thống tệp phù hợp. Chỉ tăng LV thì df vẫn có thể báo 16 GiB.','Sau mở rộng','16 / 20 GiB'],
  ['API','Journal','80%','Kiểm tra sau sửa','Thử một lượt ghi, đối chiếu df và journal. Đặt chính sách xoay log, giới hạn lưu và theo dõi tốc độ tăng.','VG còn','4 GiB']],
 'Windows Server':[
  ['PC An','DNS','SRV','Máy thành viên tìm DC','AD DS lưu đối tượng miền. Máy trạm dùng DNS nội bộ tra SRV cho dịch vụ miền. Trong PowerShell thử Resolve-DnsName -Type SRV _ldap._tcp.dc._msdcs.may.test.','DC','dc01.may.test'],
  ['PC An','DC01','Kerberos','Xác thực và xin vé','Giả sử giờ đồng bộ. Người dùng có TGT rồi xin vé dịch vụ cifs/files.may.test. klist giúp xem vé. LDAP dùng để truy vấn thư mục như nhóm và thuộc tính.','Dịch vụ','cifs/files.may.test'],
  ['DC01','PC An','GPO','Đặt chính sách theo phạm vi','OU sắp xếp đối tượng để quản lý. GPO liên kết tới OU còn chịu phạm vi, kế thừa và lọc. Xem gpresult /r để biết chính sách thực nhận. Tư cách nhóm được xét riêng khi cấp quyền.','OU','Kế toán'],
  ['PC An','File server','SMB 445','Xét cả Share lẫn NTFS','Giả sử chỉ có quyền Allow đã tổng hợp. Share cho Change, NTFS chỉ Read. Giao của hai quyền qua mạng không đủ để ghi. So sánh Get-SmbShareAccess trên server với Get-Acl của thư mục.','Kết quả','Đọc được · ghi bị từ chối','!']]
 },[['Ca thực hành','Trong phòng quản trị, thử tắt listener và thử sai quyền đọc tệp ở hai lượt độc lập. So lỗi không kết nối với lỗi đã tới web server. Trên Windows, kiểm tra bằng tài khoản thường sau khi chính sách và phiên đăng nhập cập nhật.']],
 ['Dịch vụ active nhưng địa chỉ 127.0.0.1 chỉ nhận kết nối từ đâu?',['Chính máy đó trong cùng không gian mạng','Mọi máy cùng VLAN'],0,'Loopback dùng nội bộ. Proxy cùng máy có thể chuyển tiếp vào đây.'],
 [['Ubuntu Server','https://documentation.ubuntu.com/server/'],['AD DS','https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview']]);
 lesson('host','Tên miền, chứng chỉ và hai đầu kết nối',
 'Theo may.test trong cây DNS mô phỏng. Thử tách lỗi phân giải tên, lỗi TLS và lỗi ứng dụng khi chuyển website sang địa chỉ mới.',{
 'DNS':[
  ['Dev','Zone cha','NS','Ủy quyền quản lý vùng','Chủ tên miền cập nhật NS thông qua registrar. Vùng cha trỏ tới ns1.may.test. Vì tên máy DNS nằm ngay trong vùng được giao, cha kèm địa chỉ glue để tránh phụ thuộc vòng.','Glue','ns1.may.test → 192.0.2.53'],
  ['Resolver','DNS chủ','SOA','Đọc dữ liệu có thẩm quyền','SOA chứa serial giúp secondary nhận biết phiên bản vùng. A trỏ tới IPv4, AAAA tới IPv6. www có thể là bí danh CNAME của may.test.','A','may.test → 203.0.113.20'],
  ['Resolver','Chrome','TTL','Chuyển địa chỉ có độ trễ','Cache vừa nhận TTL 300 lúc 09 giờ. Dù đổi A sau 1 phút, bản cũ thường dùng thêm tối đa 240 giây trong mô hình. Hạ TTL đủ sớm trước khi chuyển và giữ endpoint cũ trong giai đoạn giao nhau.','Còn lại','300 − 60 = 240 s'],
  ['Chrome','CDN','AAAA','Kiểm tra cả hai họ IP','Máy IPv4 tới đúng site nhưng máy IPv6 vẫn tới cụm cũ. Kiểm tra riêng A và AAAA tại authoritative và resolver rồi đối chiếu endpoint thực nhận kết nối.','AAAA cũ','2001:db8::20']],
 'TLS & proxy':[
  ['Chrome','Nginx','308','Chuyển hướng sang HTTPS','Yêu cầu HTTP ở cổng 80 được chuyển tới URL HTTPS cố định của website. Trình duyệt tạo kết nối mới tới 443.','Location','https://may.test/menu'],
  ['Chrome','Nginx','SNI','Chọn chứng chỉ trước HTTP','Ở đây Nginx trực tiếp nhận TLS. ClientHello có SNI may.test. Server trình chứng chỉ cho tên đó. HTTP Host chưa được đọc ở bước này.','SAN','may.test'],
  ['Nginx','API A','Host','Chọn virtual host và location','Nginx dùng địa chỉ lắng nghe và tên yêu cầu để xử lý site, khớp /api/ rồi proxy_pass sang upstream. HTTP/2 phía ngoài mang :authority. Đường trong là kết nối TCP khác.','Trong mạng','api-a:9000'],
  ['API A','Nginx','504','Đọc đúng mốc thời gian','TCP tới upstream đã mở. Trong ví dụ, sau khi gửi yêu cầu Nginx không đọc được byte nào trong khoảng proxy_read_timeout. So connect time với header time và log ứng dụng trước khi thay ngưỡng.','Nhật ký','connect 4 ms · read timeout 3 s','!']],
 'Gia hạn & CDN':[
  ['Dev','CA','ACME','Xác nhận kiểm soát tên miền','ACME client tạo đơn cấp chứng chỉ. Với DNS-01, xuất bản TXT theo thử thách tại _acme-challenge rồi chờ CA xác nhận. Tên .test ở đây chỉ dùng trong mô hình CA lab.','Trạng thái','pending → valid'],
  ['CA','Nginx','Chain','Triển khai rồi kiểm tra từ ngoài','Cài chứng chỉ và intermediate đúng thứ tự, giữ khóa riêng trên hệ thống được phép. Kiểm tra cấu hình, reload và xác nhận tên, hạn, chuỗi và từng nút bằng kết nối mới.','Hạn còn','Ví dụ 60 ngày'],
  ['Chrome','CDN','ETag','Kiểm tra lại nội dung công khai','Bản menu cũ hết hạn. Trình duyệt gửi If-None-Match. CDN có bản hợp lệ khớp tag nên trả 304 không có nội dung. Trình duyệt dùng lại body đã lưu.','Menu','304 · v7'],
  ['Chrome','CDN','no-store','Tách thông tin cá nhân','API hồ sơ đặt Cache-Control no-store. CDN được cấu hình bỏ qua cache cho route riêng. Kiểm tra hai tài khoản sau khi phát hành. Nếu sai, dừng phát hành và khôi phục cấu hình tốt.','Hồ sơ','200 · riêng từng phiên']]
 },[['Email dùng chung DNS ra sao?','MX chỉ định nơi nhận thư, số ưu tiên nhỏ hơn được ưu tiên hơn. SPF trong TXT công bố nguồn gửi được phép cho miền envelope. DKIM dùng khóa công khai theo selector để kiểm tra chữ ký. DMARC kiểm tra miền From có khớp theo quy tắc alignment với ít nhất một kết quả SPF hoặc DKIM đạt và công bố chính sách xử lý.'],
 ['Vì sao không đặt CNAME thường ở đỉnh zone?','Một tên có CNAME thường không được cùng chứa bản ghi dữ liệu khác. Đỉnh zone đã phải có SOA và NS. Một số nhà cung cấp tổng hợp địa chỉ qua tính năng riêng.']],
 ['Bước nào tới trước trong một kết nối HTTPS mới thông thường?',['HTTP Host','SNI trong ClientHello'],1,'SNI giúp máy chủ chọn chứng chỉ trong bắt tay.'],[1034,1035,8555,9111,['Nginx','https://nginx.org/en/docs/http/server_names.html']]);
 lesson('code','Một lần nhấn nút đặt món',
 'Đi theo nút Đặt món từ sự kiện click tới dữ liệu trên server. Thay đầu vào ở bàn thử để xem hợp đồng API có được giữ không.',{
 'Trình duyệt':[
  ['Chrome','DOM','HTML','Dựng nút và trạng thái','HTML cung cấp button thật để dùng được cả bàn phím. CSS quyết định bố cục. Script defer gắn listener sau khi phân tích HTML.','DOM','button · Đặt món'],
  ['An','UI','click','Chống bấm lặp lúc đang gửi','Trong tác vụ click, đánh dấu đang chờ, tạm khóa nút. fetch trả Promise. await nhường quyền điều khiển, cho phép vòng lặp sự kiện tiếp tục.','Gửi','POST /api/don'],
  ['API','Chrome','201','Đọc kết quả bất đồng bộ','Khi có phản hồi, phần tiếp theo của await chạy qua hàng microtask. fetch vẫn có thể hoàn thành với mã 400 hay 500. Kiểm tra response.ok, rồi mới đọc JSON nếu có body.','JSON','{"id":12}'],
  ['Chrome','UI','Paint','Hiện đơn hoặc báo lỗi','Đổi textContent và khôi phục nút trong finally. Trình duyệt có thể tính lại style, bố cục và vẽ ở cơ hội render kế tiếp. Phản hồi 204 không có body để parse.','DOM','Đã tạo đơn 12']],
 'API Python':[
  ['UI','Middleware','POST','Tạo mã theo dõi','Middleware ghi thời điểm, request ID và kết quả. API FastAPI có thể dùng mô hình dữ liệu để kiểm tra schema. Giả sử API này quy ước trả 400 cho lỗi đầu vào, khác mặc định 422 khi FastAPI báo lỗi validation.','Hợp đồng','qty là số nguyên 1–9'],
  ['API','DB','ORM','Kiểm tra chủ sở hữu và ghi đơn','Lấy user từ phiên đã xác thực. Lớp ánh xạ đối tượng sang bảng tạo truy vấn tham số hóa. Trừ tồn và tạo đơn cùng một giao dịch.','Kết quả','201 · /api/don/12'],
  ['API','Worker','Queue','Trì hoãn gửi thông báo','Ghi sự kiện outbox cùng giao dịch đơn. Worker đọc công việc đã commit và xử lý theo mã duy nhất để tránh gửi trùng khi thử lại.','Sự kiện','don-12-created'],
  ['Worker','UI','WebSocket','Đẩy trạng thái về UI','Ứng dụng có thể thông báo qua kênh WebSocket đã xác thực. Khi mất kênh, GET đơn để lấy trạng thái mới. WebSocket không tự lưu lịch sử sự kiện.','Dữ liệu','Đơn 12 đang pha']],
 'Phiên & CORS':[
  ['UI','API','Origin','Cùng site vẫn có thể khác origin','https://www.may.test và https://api.may.test khác host nên khác origin, dù cùng site trong bài. Origin xét scheme, host và port.','Đích','api.may.test'],
  ['Chrome','API','OPTIONS','Hỏi trước khi gửi JSON','Với POST application/json khác origin, trình duyệt hỏi trước về method và header. Ví dụ dùng credentials include. Server cho đúng origin, cho credentials, POST và Content-Type.','Preflight','204 · chưa gửi cookie phiên'],
  ['Chrome','API','Cookie','Dùng cookie đủ điều kiện','Cookie thuộc API có Secure và HttpOnly. JavaScript không đọc được giá trị qua document.cookie. Trình duyệt còn xét domain, path, SameSite và chính sách riêng. Server kiểm tra chống CSRF cho thao tác thay đổi.','Xác thực','An · uid 7'],
  ['API','DB','403','Kiểm tra từng tài nguyên','An đã đăng nhập nhưng đơn thuộc Bình. API áp quyền theo đối tượng, trả 403 theo hợp đồng. Phản hồi vẫn cần header CORS đúng để script đọc mã.','Chủ đơn','uid 9','!']]
 },[['Bài lập trình và kiểm thử','Viết các hàm create, get, update, delete. Test đầu vào 0, số thập phân, số 9, đơn đã xóa và tài khoản khác. Kiểm tra cả mã HTTP và số dòng trong kho sau mỗi lần gọi.'],
 ['Đăng nhập liên kết và bảo vệ trình duyệt','OIDC bổ sung nhận diện người dùng trên OAuth. Học Authorization Code với PKCE bằng thư viện chuẩn. Phân biệt ID token dành cho client và access token cho API. CSP giới hạn nguồn nội dung được thực thi. CORS điều khiển việc đọc phản hồi khác origin, không thay thế xác thực hay kiểm tra CSRF.']],
 ['fetch nhận HTTP 404. Kiểm tra gì?',['Chỉ catch','response.ok và status'],1,'Phản hồi HTTP có thể hoàn tất Promise dù tài nguyên không tồn tại.'],
 [['MDN CORS','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS'],['Cookie','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies'],['FastAPI','https://fastapi.tiangolo.com/tutorial/'],9700]);

 lesson('db','Hai khách cùng đặt ly cuối',
 'Theo hai giao dịch PostgreSQL ở mức Read Committed. Quan sát số dòng bị thay đổi trước khi xác nhận đơn.',{
 'Tranh tồn':[
  ['API A','DB','BEGIN','A và B đều nhìn thấy tồn 1','Nếu cả hai chỉ SELECT rồi tự ghi giá trị 0 từ dữ liệu đã đọc, hai đơn có thể cùng được chấp nhận. Thử dùng cập nhật có điều kiện.','Tồn đã commit','1'],
  ['API A','DB','UPDATE','A lấy khóa hàng','UPDATE stock SET qty=qty-1 WHERE id=7 AND qty>0 RETURNING qty. A thấy một dòng, tạo đơn trong cùng giao dịch.','Chưa commit','A thấy 0'],
  ['API B','DB','WAIT','B cũng muốn cập nhật','B chạy cùng câu UPDATE khi A đang giữ khóa. B phải đợi kết quả của A. Nếu A rollback, B vẫn có thể lấy ly này.','Khóa','B chờ A'],
  ['API A','DB','COMMIT','A xác nhận, B kiểm tra lại','Ở Read Committed, B xét lại điều kiện trên phiên bản hàng vừa cập nhật. Tồn đã bằng 0, không có dòng nào trả về. B không tạo đơn.','API','A 201 · B 409']],
 'Gửi lại':[
  ['UI','API','K-12','Đặt khóa cho một ý định mua','Cùng người mua và cùng thao tác thử lại dùng cùng khóa. DB đặt UNIQUE(user_id, request_key). Khóa chính nhận diện đơn, khóa ngoại nối tới người mua.','Ý định','uid 7 · K-12'],
  ['API','DB','COMMIT','Lưu kết quả và đơn','Ghi khóa, nội dung chuẩn hóa và kết quả trong cùng giao dịch. Chỉ bên giữ được khóa duy nhất mới trừ tồn.','Đơn','12'],
  ['API','UI','Mất trả lời','Client hết thời gian chờ','Mất xác nhận không xác định được giao dịch đã commit hay chưa. UI thử lại với khóa cũ.','Đã ghi','1 đơn','x'],
  ['UI','API','Replay','Trả kết quả đã lưu','API kiểm tra cùng người dùng, cùng nội dung và khóa. Trả lại đơn 12. Nếu cùng khóa nhưng nội dung đổi, hợp đồng từ chối xung đột.','Sau thử lại','1 đơn']],
 'Chỉ mục':[
  ['API','DB','SELECT','Liệt kê đơn gần nhất','WHERE user_id=7 ORDER BY created_at DESC LIMIT 20. Khóa chính theo mã đơn chưa chắc phù hợp truy vấn theo người và thời gian.','Bảng mẫu','100.000 đơn'],
  ['DB','Planner','EXPLAIN','Đọc kế hoạch trước','Trong ví dụ planner chọn Seq Scan rồi Sort. EXPLAIN cho ước lượng. EXPLAIN ANALYZE thực thi thật, chỉ thử với SELECT trên tập dữ liệu học.','Ước tính','Lọc còn 240 đơn'],
  ['DB','B-tree','Index','So với chỉ mục ghép','Tạo thử chỉ mục (user_id, created_at DESC). Với dữ liệu phù hợp có thể tìm theo người rồi dừng sớm sau 20 dòng. Ghi dữ liệu tốn thêm công cập nhật chỉ mục.','Kế hoạch mẫu','Index Scan → Limit'],
  ['API','DB','Đo lại','Kiểm soát điều kiện so sánh','Chạy nhiều lần với cùng dữ liệu, tham số và trạng thái cache tương đương. Đọc số dòng thật, buffers và thời gian. Bảng nhỏ có thể quét tuần tự nhanh hơn.','So sánh','p95 trước và sau']]
 },[['ACID và khôi phục','Atomicity giữ các thay đổi cùng thành công hoặc cùng hủy. Consistency dựa trên ràng buộc và logic đúng. Isolation điều khiển tương tác đồng thời. Durability giúp dữ liệu đã xác nhận tồn tại sau sự cố theo cấu hình bền vững. WAL ghi thay đổi để phát lại. Replica có thể trễ và cũng nhận lệnh xóa. Phục hồi tới thời điểm cần bản nền và chuỗi WAL liên tục tới mốc cần khôi phục.'],
 ['Thay đổi schema','Thử migration thêm cột tương thích trước, phát hành ứng dụng đọc được cả hai dạng, chuyển dữ liệu cũ và xác minh rồi mới bỏ cột cũ. Kiểm tra kế hoạch quay lui trước thay đổi khó đảo ngược.']],
 ['B UPDATE có điều kiện trả 0 dòng. B nên làm gì?',['Tạo đơn','Bỏ tạo đơn và báo hết hàng'],1,'Không trừ được tồn nên không xác nhận bán.'],
 [['PostgreSQL · isolation','https://www.postgresql.org/docs/current/transaction-iso.html'],['PITR','https://www.postgresql.org/docs/current/continuous-archiving.html']]);
 lesson('phat','Từ Git tới bản phát hành có đường lui',
 'Triển khai hai bản v1 và v2. Hãy quan sát từng điều kiện trước khi đưa traffic thật của mô hình sang v2.',{
 'CI/CD':[
  ['Dev','Git','Commit','Gắn thay đổi với một mốc','Mã nguồn, migration và kiểm thử đi cùng lần thay đổi. CI chạy unit test và thử tích hợp với DB tạm. Nếu test hỏng thì dừng trước khi đóng gói.','Phiên bản','v2'],
  ['CI','Registry','Image','Build một lần','Docker image gồm các lớp chỉ đọc. Ghi digest bất biến và tái sử dụng cùng artifact qua môi trường thử và triển khai. Truyền cấu hình môi trường khi chạy.','Bản đang chạy','v1'],
  ['LB','API v2','Canary','Chuyển một phần nhỏ','Readiness đạt, cho 5% yêu cầu vào v2. Kiểm tra cả thao tác tạo và đọc đơn vì /health có thể vẫn xanh khi một route bị lỗi.','Tỷ lệ 5xx','v2 8% · v1 0,1%'],
  ['LB','API v1','Rollback','Dừng tăng tải và quay lui','Đưa traffic về v1 đã biết tốt. Đối chiếu đơn đã tạo trong giai đoạn chuyển và kiểm tra schema còn tương thích. Lưu log của v2 để điều tra.','Tải v1','100%']],
 'Compose':[
  ['PC An','Proxy','8080:80','Phân biệt host và container','Trong VM, host công bố 127.0.0.1:8080 tới cổng 80 của proxy. Client ở đây chạy ngay trên host. Container có không gian mạng riêng.','URL','http://127.0.0.1:8080'],
  ['Proxy','API','api:9000','Tra service name','Hai service cùng mạng Compose. Proxy gọi api:9000, không gọi localhost vì localhost của proxy chính là container proxy. Không cần công bố API ra host.','Service','api'],
  ['API','DB','db:5432','Chờ phụ thuộc sẵn sàng','API kết nối db:5432 trên mạng backend. Tiến trình vừa khởi động chưa chắc nhận SQL. Kiểm tra readiness và thử lại có giới hạn.','Database','PostgreSQL'],
  ['DB','Volume','Persist','Tạo lại container','Dữ liệu nằm trong volume được gắn lại cho DB mới. Mất host hoặc xóa nhầm dữ liệu vẫn cần bản sao lưu tách riêng và kiểm thử khôi phục.','Sau tạo lại','Đơn 12 vẫn còn']],
 'VM & cloud':[
  ['Dev','Cloud','Plan','Khai báo hạ tầng','Kiểm tra plan Terraform cho subnet, VM, security group và LB. Xem tài nguyên sẽ bị thay thế. Một VM có kernel khách riêng, các container Linux thường dùng chung kernel host.','Mục tiêu','2 vùng sẵn sàng'],
  ['Dev','VM','Ansible','Đưa máy về trạng thái mong muốn','Playbook cài gói, cấu hình dịch vụ và chỉ reload khi tệp đổi. Chạy lại trong lab để kiểm tra tính lặp an toàn.','Lần hai','changed=0'],
  ['Service','Pod','Ready','So sánh cách vận hành trên Kubernetes','Deployment duy trì số replica mong muốn. Service định tuyến tới endpoint sẵn sàng. Readiness đánh dấu khả năng nhận tải. Liveness thất bại đủ lần có thể dẫn tới khởi động lại container.','Ready','2 / 3'],
  ['LB','Pod','Scale','Đo giới hạn sau tăng replica','Mỗi pod có pool DB tối đa 10. Nếu tăng từ 3 lên 6 pod, ngân sách có thể vượt mức DB dành cho ứng dụng. Tính tổng cả lúc thay phiên bản.','Tối đa','60 kết nối']]
 },[['Thực hành theo thứ tự','Dựng một VM có snapshot, chạy proxy và app, sau đó tách bằng Compose. Đo thời gian dựng lại trước khi chuyển sang hạ tầng khai báo. Chỉ thử trên cloud khi đã giới hạn tài nguyên và đặt cảnh báo chi phí.']],
 ['Proxy trong Compose gọi API cùng mạng bằng gì?',['localhost:9000','api:9000'],1,'Tên dịch vụ được phân giải trong mạng dùng chung.'],
 [['Compose networking','https://docs.docker.com/compose/how-tos/networking/'],['Kubernetes probes','https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/']]);
 lesson('do','Ba giây mất ở đâu?',
 'Theo cùng mã yêu cầu từ trình duyệt qua proxy đến DB. Số đo giả lập tính theo mili giây. Phân biệt đoạn lồng nhau và đoạn nối tiếp.',{
 'Trace':[
  ['Chrome','CDN','120 ms','Tách thời gian ngoài ứng dụng','Sau DNS 20 ms, TCP 40 ms và TLS 60 ms, trình duyệt mới gửi yêu cầu. Giả sử kết nối mới, các chặng không chồng nhau.','Thời gian đã qua','120 ms'],
  ['CDN','Proxy','2.880 ms','Theo trace của MAY-48','Thời gian còn lại tới byte phản hồi đầu là 2.880 ms, đã gồm xử lý phía sau và truyền qua mạng. Proxy thấy upstream chiếm 2.800 ms.','TTFB','120 + 2880 = 3000 ms'],
  ['Proxy','API','2.800 ms','Tìm span con dài nhất','Trong 2.800 ms, API chờ pool 2.500 ms, SQL 200 ms và việc khác 100 ms. Không cộng thêm các span con vào thời gian cha lần nữa.','Điểm nghẽn','Chờ pool 2.500 ms'],
  ['API','DB','550 ms','Kiểm tra sau thay đổi','Giảm thời gian giữ kết nối, chạy lại cùng tải. Nếu chờ pool còn 50 ms và các phần khác giữ nguyên, TTFB mới là 3000 − 2500 + 50.','TTFB mới','550 ms']],
 'SLO':[
  ['UI','API','SLI','Chọn phép đo','Quy ước request hợp lệ thành công khi không lỗi và hoàn tất dưới 500 ms. Trong 10.000 lượt hợp lệ có 30 lượt lỗi hoặc chậm, mỗi lượt chỉ tính một lần.','SLI','9.970 / 10.000 = 99,7%'],
  ['API','Monitor','SLO','So mục tiêu','Mục tiêu thử nghiệm 99,5% trong cùng cửa sổ. Với mẫu cố định này, tối đa 50 lượt xấu. SLA là cam kết với khách hàng có điều khoản cụ thể, có thể khác mục tiêu nội bộ.','Còn lại','50 − 30 = 20 lượt'],
  ['Monitor','Dev','Alert','Phát hiện tốc độ tiêu hao','So tỷ lệ lỗi ở cửa sổ ngắn và dài với phần cho phép. Nếu cùng tăng nhanh, báo người trực kèm mức ảnh hưởng, truy vấn và hướng dẫn kiểm tra.','Tỷ lệ xấu','1,5% / 0,5% = 3 lần'],
  ['Dev','Monitor','Review','Xác minh phục hồi','Ghi mốc bắt đầu, thay đổi gần nhất, nhóm người bị ảnh hưởng, nguyên nhân và hành động phòng ngừa có người phụ trách. Theo dõi cửa sổ sau sửa để phát hiện tái diễn.','Bằng chứng','Log + trace + chỉ số']]
 },[['Chọn tín hiệu nào?','Metric cho biết tỷ lệ, phân bố và xu hướng. Log ghi sự kiện cụ thể, có thể tra bằng request ID. Trace nối các span bằng trace ID và quan hệ cha con. Không dùng request ID làm nhãn metric vì số giá trị tăng theo từng yêu cầu.']],
 ['Span cha 2.800 ms đã chứa SQL 200 ms. Tổng đoạn cha là bao nhiêu?',['2.800 ms','3.000 ms'],0,'Không cộng lặp phần thời gian lồng nhau.'],
 [['OpenTelemetry','https://opentelemetry.io/docs/concepts/signals/'],['SRE Workbook','https://sre.google/workbook/implementing-slos/']]);
})();
