'use strict';
(()=>{
const {$,main,K,E,views,bar,sel,inp,tip,code,btn,quiz,marks}=Lab;
const lessonCards=[
 ['goi','Tuần 1','Đóng gói và chuyển tiếp','Tự dựng GET. Chỉ ra MAC của chặng kế và IP cuối. Dừng tại R1 bằng TTL 1.'],
 ['doc','Tuần 2','Từ hex tới giao thức','Đọc 17 khung. Tính ACK của GET, tìm lần gửi lại, giải thích vì sao một HTTP request có nhiều frame.'],
 ['tang','Tuần 2–3','Bit, khung, gói và segment','So dạng tín hiệu, lật bit, tính mảnh IP rồi dự đoán cửa sổ khi mất dữ liệu.'],
 ['socket','Tuần 3–5','Tự dựng client và server','Chạy TCP echo, UDP, đọc DNS, HTTP. Sửa kích thước bộ đệm và đo số lần đọc.'],
 ['may','Tuần 5–6','Ca trực vận hành','Dựng app từ các ô trống, sửa proxy, đối chiếu mã và Ray ID, giải quyết ít nhất 5 ca không xem lời giải.'],
 ['web','Tuần 6–7','Vòng đời trang web','Giải thích vì sao HTML 200 nhưng API 401, tại sao HTTP/3 có thể xuất hiện sau lượt đầu.'],
 ['linux','Luyện liên tục','Hạ tầng và xử lý sự cố','Đọc bảng tuyến, cổng, log, ACL và chính sách VPN. Nêu lớp kiểm tra tiếp theo kèm bằng chứng.']
];
views.lo=()=>{
 main.innerHTML=bar('Từ một byte đến một trang web','Lộ trình gợi ý 7 tuần. Bám theo TCP/IP khi làm bài và dùng OSI để xác định chức năng mỗi tầng.')+
 `<div class="stack"><section class="card stack"><div class="spread"><h2>Bạn muốn bắt đầu từ đâu?</h2><span class="tag">${lessonCards.filter(([k])=>marks[k]).length} / 7 bài tự kiểm tra</span></div>
 <div class="blockline"><span>Ứng dụng · OSI 5–7</span><span>Vận chuyển · OSI 4</span><span>Internet · OSI 3</span><span>Liên kết · OSI 1–2</span></div>
 <p>PC đóng gói dữ liệu thành segment TCP hoặc datagram UDP, thêm IP rồi tạo khung Ethernet để truyền dưới dạng tín hiệu. Switch lớp 2 nhìn MAC và VLAN. Router bỏ khung cũ, đọc IP, chọn tuyến rồi đóng khung cho chặng tiếp. Máy đích giao dữ liệu qua socket đến ứng dụng.</p>
 ${tip('Đó là đường chuyển tiếp IP cơ bản. Router có NAT hay firewall còn có thể đọc cổng. Proxy chấm dứt một kết nối và tạo kết nối mới. QUIC đảm nhiệm nhiều chức năng vận chuyển ở trên UDP.')}
 <div class="row"><a class="action primary" href="#goi">Dựng gói đầu tiên →</a><a class="action" href="index.html#osi">Xem lại OSI</a><a class="action" href="xuong-mang.html">Dựng sơ đồ riêng</a><a class="action" href="van-hanh.html#study">13 ca quản trị hệ thống →</a></div></section>
 <div class="triple">${lessonCards.map(([key,w,t,s],j)=>`<section class="card stack"><div class="spread"><span class="tag">${w}</span><small>${marks[key]?'✓ Đã tự kiểm tra':'0'+(j+1)}</small></div><h2>${t}</h2><p>${s}</p><a href="#${key}">Vào bài →</a></section>`).join('')}
 <section class="card stack"><h2>Đồ án cuối khóa</h2><p>Ở Xưởng mạng, tạo PC → switch → modem kiêm router → switch → DNS và Web. Chọn mẫu Modem để tham khảo. Nâng cấp hai LAN bằng trunk, chèn lỗi gateway, ACL và DNS lần lượt.</p><p>Lưu tệp JSON, mở lại ở Dựng gói. Tải một khung ra PCAP. Ghi bằng chứng về chỗ dừng và cách xác minh sau khi sửa.</p><a href="index.html#thi">Làm đề luyện Network+ →</a></section></div>
 <section class="card stack"><h2>Học thế nào để tự giải thích được?</h2><p>Trước khi bấm chạy, dự đoán máy tiếp theo, lớp kiểm tra, trường sẽ đổi và trường được giữ. Khi bắt gặp lỗi, ghi ba dòng gồm điều quan sát, giả thuyết, một thay đổi để kiểm chứng. Chỉ đổi một thông số mỗi lượt.</p>
 <p>Hoàn thành phần tự kiểm tra ở cuối từng bài để lưu dấu ✓ trên trình duyệt nếu cho phép. Đây là dấu mốc tự học. Việc ôn thi còn cần phần quản lý mạng, vận hành, an toàn và xử lý sự cố trong <a href="index.html#network">lộ trình Network+</a>.</p></section>
 <section class="card stack"><h2>Tài liệu đối chiếu</h2><p>Nội dung học chạy tại máy. Chỉ các liên kết tham khảo dưới đây cần kết nối ngoài.</p>
 <p>Giao thức · <a href="https://www.rfc-editor.org/rfc/rfc791.html">IPv4</a> · <a href="https://www.rfc-editor.org/rfc/rfc8200.html">IPv6</a> · <a href="https://www.rfc-editor.org/rfc/rfc9293.html">TCP</a> · <a href="https://www.rfc-editor.org/rfc/rfc5681.html">Điều khiển nghẽn</a> · <a href="https://www.rfc-editor.org/rfc/rfc8446.html">TLS 1.3</a> · <a href="https://www.rfc-editor.org/rfc/rfc9000.html">QUIC</a> · <a href="https://www.rfc-editor.org/rfc/rfc9114.html">HTTP/3</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Alt-Svc">Alt-Svc</a></p>
 <p>Thực hành · <a href="https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html">Wireshark Display Filters</a> · <a href="https://www.wireshark.org/docs/wsug_html_chunked/ChAdvChecksums.html">Checksum</a> · <a href="https://man7.org/linux/man-pages/man8/tcpdump.8.html">tcpdump</a> · <a href="https://docs.python.org/3/howto/sockets.html">Python Socket HOWTO</a> · <a href="https://forum.profinet.com/viewtopic.php?sid=c6a901136616780c0ac82feb0494c81b&amp;t=1245">DCP của PROFINET</a></p>
 <p>Tra cứu thêm · <a href="https://wiki.wireshark.org/profinet/dcp">PROFINET DCP trong Wireshark</a> · <a href="https://www.rfc-editor.org/rfc/rfc1034.html">Phân giải DNS</a> · <a href="https://www.rfc-editor.org/rfc/rfc1035.html">Cấu trúc DNS</a> · <a href="https://www.rfc-editor.org/rfc/rfc2131.html">DHCP</a></p>
 <p>Máy chủ · <a href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html">Nginx proxy</a> · <a href="https://httpd.apache.org/docs/2.4/howto/reverse_proxy.html">Apache Reverse Proxy</a> · <a href="https://docs.docker.com/compose/how-tos/networking/">Docker Compose</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status">Mã HTTP</a> · <a href="https://developers.cloudflare.com/fundamentals/reference/cloudflare-ray-id/">Ray ID</a> · <a href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-522/">522</a> · <a href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/">524</a></p>
 <p>Hạ tầng · <a href="https://www.rfc-editor.org/rfc/rfc2328.html">OSPF</a> · <a href="https://www.rfc-editor.org/rfc/rfc4271.html">BGP</a> · <a href="https://www.wireguard.com/">WireGuard</a> · <a href="https://man7.org/linux/man-pages/man8/ip-route.8.html">ip route</a> · <a href="https://man7.org/linux/man-pages/man8/ss.8.html">ss</a> · <a href="https://www.freedesktop.org/software/systemd/man/latest/journalctl.html">journalctl</a></p></section></div>`
};
views.tang=()=>{
 main.innerHTML=bar('Thí nghiệm theo tầng','Thay một giá trị để xem tác động đến dạng sóng, khả năng phát hiện lỗi, kích thước gói và lượng dữ liệu đang bay.')+
 `<div class="stack"><section class="card stack"><h2>1 · Chuyển 8 bit thành tín hiệu</h2>
 <div class="row">${inp('bits','Chuỗi 8 bit','10110010',8)+sel('wire','Môi trường',[['cu','Dây đồng · điện'],['glass','Cáp quang · ánh sáng'],['rf','Vô tuyến · RF']])+sel('line','Cách biểu diễn',['NRZ','Manchester'])+sel('duplex','Chế độ',['Full-duplex','Half-duplex'])}<label class="check"><input type="checkbox" checked id="both">Hai bên cùng phát</label></div>
 <div id="wave" class="stack"></div>
 <p>Hình minh họa bit lý tưởng. NRZ giữ một mức suốt bit, Manchester chuyển mức giữa bit. Đường điện thật có thể dùng nhiều mức và cặp dây. Quang có thể điều biến cường độ. RF cần sóng mang và điều chế. Không suy ra tín hiệu 1000BASE-T hoặc Wi-Fi thật chỉ từ hình này.</p></section>
 <div class="split"><section class="card stack"><h2>2 · Framing và FCS</h2>
 <div class="blockline"><span>Preamble + SFD 8 B</span><span>Ethernet 14 B</span><span>Data + Pad</span><span>FCS 4 B</span></div>
 <p>Khung mẫu là SYN số 5 của bài PCAP. Đổi một bit tại bên nhận nhưng giữ nguyên FCS gửi. CRC-32 xét từ MAC đích đến hết dữ liệu và phần đệm. Thẻ VLAN thêm 4 byte vào header nếu có.</p>
 <label>Chọn bit cần đảo<input type="range" min="0" max="479" id="flip" value="0"></label>
 <label class="check"><input type="checkbox" id="flipped" checked>Đảo một bit</label><div class="stack" id="crc"></div>
 <p>Bên nhận kiểm tra rồi bỏ FCS ở lớp liên kết. Lỗi khung thường không lên được Wireshark trên máy trạm. CRC giúp phát hiện hỏng dữ liệu, không bảo đảm danh tính.</p>
 <a href="xuong-mang.html#lab-tree">Luyện CAM, VLAN và STP →</a></section>
 <section class="card stack"><h2>3 · MTU và phân mảnh</h2>
 <div class="row">${sel('family','Phiên bản',['IPv4','IPv6'])+inp('size','Payload IP · byte','3000',5)+inp('linkMTU','MTU phía ra','1500',4)}</div>
 <label class="check"><input id="df" type="checkbox">DF · Cấm router phân mảnh IPv4</label>
 <div id="frags" class="stack"></div>
 <p>Payload ở đây đã chứa header tầng vận chuyển. Các mảnh có chung Identification. Offset là số khối 8 byte, chỉ mảnh cuối được phép có độ dài lẻ khối. Máy đích ráp lại. Nếu thiếu mảnh, datagram không giao được.</p>
 <p>Ở TCP, máy gửi thường chia segment theo MSS và MTU. Với IPv4 không tùy chọn, 1500 − 20 − 20 = 1460 byte dữ liệu TCP.</p></section></div>
 <div class="split"><section class="card stack"><h2>4 · TCP, ACK và nghẽn</h2>
 <p>Mỗi segment chở 500 byte. SEQ tuyệt đối đầu tiên là 1001. Giới hạn đang bay là giá trị nhỏ hơn giữa rwnd của bên nhận và cwnd tại bên gửi.</p>
 ${sel('rwnd','Cửa sổ nhận · byte',['0','500','1500','4000','16000'],'4000')}
 <div class="row compact">${btn('ack','Nhận đủ một vòng','primary')+btn('loss','Mất một segment')+btn('repeat','Gửi lại')+btn('reset','Đặt lại')}</div><div id="tcpModel" class="stack"></div>
 <p>Minh họa giản lược slow start, congestion avoidance và timeout kiểu Reno. Mỗi vòng gom nhiều ACK. Khi timeout, đặt ngưỡng gần nửa lượng đang bay, tối thiểu hai MSS. Hệ thống thật còn phụ thuộc thuật toán, RTT, SACK và cách lấy mẫu.</p></section>
 <section class="card stack"><h2>5 · Dựng IPv6 và UDP</h2>
 ${inp('vsrc','Nguồn','2001:db8:10::11')+inp('vdst','Đích','2001:db8:20::2')}
 <div class="pair">${inp('hop','Hop Limit','64',3)+inp('routers','Số router','2',3)}</div>
 <div id="ipv6" class="stack"></div><div class="row">${btn('v6','Tải khung đầu · PCAP')}</div>
 <p>Đây là đường IPv6 minh họa riêng với MAC chặng đầu cho sẵn. Thực tế dùng Neighbor Discovery qua ICMPv6 để tìm láng giềng. Next Header có thể chỉ tới header mở rộng. Router không tính lại checksum IPv6 vì header cơ sở không có trường này.</p></section></div>
 <div class="split"><section class="card stack"><h2>6 · Phạm vi của một khung</h2>
 <p>Trạm A ở F0/1, VLAN 10. Trạm B ở F0/2 trên cùng switch. Dự đoán B có thấy khung của A khi đổi VLAN hay chèn một router vào giữa.</p>
 ${sel('l2kind','Thử nghiệm',[['dcp','PROFINET DCP · Nhận diện'],['dhcp','DHCP · Discover'],['arp','ARP · Request'],['uni','Ethernet · Unicast']])}
 ${sel('l2path','Đường tới B',[['flat','Cùng VLAN 10'],['vlan','F0/2 ở VLAN 20'],['rt','F0/2 nối router, B phía sau']])}
 <label class="check"><input id="learn" type="checkbox" checked>Switch đã học MAC của B tại F0/2 nếu B cùng LAN</label>
 <div class="stack" id="scope"></div>
 <p>Giả định cổng đều forwarding, không lọc multicast, không có relay. DCP chỉ minh họa phạm vi lớp 2 trên sơ đồ này, không cấu hình thiết bị công nghiệp. Trong Xưởng mạng hãy thử DHCP và đổi VLAN thật trong mô hình.</p>
 <a href="xuong-mang.html#lab-home">Xem DHCP cấp IP trong Xưởng →</a></section>
 <section class="card stack"><h2>7 · DNS trả lời điều gì?</h2>
 <p>Chọn loại bản ghi ở máy chủ có thẩm quyền, rồi thay đổi dữ liệu gốc. So kết quả với bộ phân giải đệ quy đang giữ một bản sao 60 giây.</p>
 ${sel('rr','Bản ghi',['A','AAAA','CNAME','MX','NS','TXT','PTR','SRV'])}
 <label class="check"><input type="checkbox" id="rrEdit" checked>Đã thay giá trị tại máy chủ có thẩm quyền</label>
 <label>Thời gian từ khi lưu cache · giây<input type="range" min="0" max="90" value="15" id="rrTime"></label>
 <div id="dnsView" class="stack"></div>
 <p>Trong ví dụ, cache được điền ở giây 0, thay đổi ngay sau đó, truy vấn tiếp theo tại đúng thời điểm bạn chọn. Bỏ qua cache trình duyệt và cơ chế phục vụ bản ghi cũ khi có lỗi.</p>
 <a href="#doc">Đối chiếu với khung DNS 3 và 4 →</a></section></div>
 <section class="card stack" id="quiz"></section></div>`;
 const number=id=>/^(\d+)$/.test($(id).value)?+$(id).value:NaN;
 function scope(){
  const kind=$('l2kind').value,path=$('l2path').value,same=path==='flat';
  const known=$('learn').checked&&same;
  $('learn').disabled=kind!=='uni'||!same;
  const [stack,desc]={
   dcp:['Ethernet multicast → DCP Identify','Tìm trạm PROFINET trong mạng liên kết cục bộ, không cần cổng TCP hay UDP.'],
   dhcp:['Ethernet broadcast → IPv4 → UDP 68 → 67 → DHCP','Máy chưa có IP hỏi tìm máy cấp cấu hình. Nếu mạng khác có DHCP server thì cần relay hoặc giải pháp tương đương.'],
   arp:['Ethernet broadcast → ARP','Tìm MAC tương ứng IP láng giềng. Khi đích ở xa, thông thường máy hỏi MAC gateway.'],
   uni:['Ethernet unicast → MAC B','Khung đã có MAC đích B. Nếu đi khác subnet thì máy phải tạo khung mới hướng đến MAC gateway ngay từ đầu.']
  }[kind];
  const action=kind==='uni'&&known?'MAC B có sẵn → chỉ gửi F0/2.':'Phát ra các cổng khác trong VLAN 10 được phép chuyển tiếp.';
  $('scope').innerHTML=code(stack+'\nCAM · VLAN 10   MAC A → F0/1'+(known?'\nCAM · VLAN 10   MAC B → F0/2':''))+
   '<p>'+desc+' Switch học MAC nguồn A từ khung đến. '+action+'</p>'+
   tip(same?'B nhận khung. Việc B có trả lời phụ thuộc dịch vụ.':path==='vlan'?'Dừng ở switch. F0/2 không thuộc VLAN 10. Đưa về cùng VLAN để thử lại.':'Khung gốc không qua router. Chỉ nối cùng miền lớp 2 để thử lại trong bài.',same?'good':'bad')
 }
 function dnsView(){
  const typ=$('rr').value,t=+$('rrTime').value;
  const [name,old,updated,note]={
   A:['may.test','192.0.2.10','192.0.2.11','Địa chỉ IPv4 của máy đích.'],
   AAAA:['may.test','2001:db8::10','2001:db8::11','Địa chỉ IPv6 của máy đích.'],
   CNAME:['www.may.test','may.test.','cdn.may.test.','Bí danh trỏ tới tên khác. Cần tra tiếp địa chỉ của tên đó.'],
   MX:['may.test','10 mail.may.test.','20 mail2.may.test.','Máy nhận thư. Trong cùng tập MX, ưu tiên số nhỏ hơn.'],
   NS:['may.test','ns1.may.test.','ns2.may.test.','Tên máy DNS có thẩm quyền. Bài chỉ hiển thị một bản ghi.'],
   TXT:['may.test','"lab=one"','"lab=two"','Dữ liệu dạng văn bản. Ý nghĩa phụ thuộc ứng dụng đọc.'],
   PTR:['10.2.0.192.in-addr.arpa','may.test.','app.may.test.','Tra ngược 192.0.2.10 thành tên trong zone ngược.'],
   SRV:['_chat._tcp.may.test','0 5 8000 app.may.test.','0 5 8100 app.may.test.','Ưu tiên, trọng số, cổng và tên máy của dịch vụ.']
  }[typ];
  const origin=$('rrEdit').checked?updated:old,hit=t<60;
  $('dnsView').innerHTML=code(name+'. IN '+typ+'\nAuthoritative   '+origin+'\nGiây '+t+' · Resolver   '+(hit?old:origin)+'\nTTL còn '+(hit?60-t:60)+' s')+
   tip(hit?'Cache còn hạn, chưa hỏi lại máy chủ gốc của zone.':'Đã hết TTL. Resolver hỏi lại và lưu giá trị với TTL mới.','good')+'<p>'+note+'</p>'
 }
 scope();dnsView();
 function wave(){
  const bits=$('bits').value;
  if(!/^[01]{8}$/.test(bits)){$('wave').innerHTML=tip('Điền đúng 8 chữ số 0 hoặc 1.','bad');return}
  const wireless=$('wire').value==='rf',full=$('duplex').value==='Full-duplex',simul=$('both').checked;
  let path='',labels='',grid='';
  [...bits].forEach((bit,i)=>{
   const x=18+i*91,up=bit==='1',start=up?34:95;
   labels+=`<text x="${x+43}" y="19" text-anchor="middle" fill="#15443b">${bit}</text>`;
   grid+=`<path d="M${x} 22V106" stroke="#bdcece" stroke-dasharray="3 4"/>`;
   path+=i?'V'+start:'M'+x+' '+start;
   path+=$('line').value==='NRZ'?'h91':'h45.5V'+(up?95:34)+'h45.5'
  });
  $('wave').innerHTML=`<svg style="width:100%;max-height:154px;background:#f5faf9;border-radius:10px" viewBox="0 0 764 116">${grid+labels}<path d="${path}" stroke="#07766a" stroke-width="3" fill="none"/></svg>`+
  tip((wireless?'Hình là mức logic trước điều chế RF. Wi-Fi thường chia thời gian phát và thu trên kênh, dùng CSMA/CA để giảm va chạm. Chọn duplex chỉ có hiệu lực trong ví dụ Ethernet.':$('wire').value==='glass'?'Optical · cường độ sáng minh họa. ':'Copper · mức điện minh họa. ')+
  (wireless?'':!simul?'Chỉ một bên truyền.':full?'Ethernet full-duplex cho phép hai chiều đồng thời. Không cần CSMA/CD.':'Ethernet half-duplex dùng chung môi trường có thể va chạm. CSMA/CD phát hiện, dừng và chờ ngẫu nhiên trước khi thử lại.'))
 }
 function crc(){
  const bytes=K.sample()[4].a,copy=bytes.slice(),bit=+$('flip').value;
  if($('flipped').checked)copy[Math.floor(bit/8)]^=1<<(bit%8);
  const equal=K.crc(copy)===K.crc(bytes);
  $('crc').innerHTML=code('Byte '+Math.floor(bit/8)+' · bit '+(bit%8)+' từ thấp lên\nFCS gửi   '+K.hex(K.crc(bytes),8)+'\nTính lại  '+K.hex(K.crc(copy),8))+tip(equal?'FCS khớp. Khung vượt kiểm tra này.':'FCS không khớp. Khung bị loại trước khi xử lý IP.',equal?'good':'bad')
 }
 function fragments(){
  const six=$('family').value==='IPv6',head=six?40:20,size=number('size'),mtu=number('linkMTU');
  $('df').disabled=six;
  let html='';
  if(!(mtu>=(six?1280:68)&&size>=1&&size+head<=65535))html=tip('Nhập MTU từ '+(six?1280:68)+' và payload dương. Bài giới hạn tổng chiều dài 65535 byte.','bad');
  else if(head+size<=mtu)html=tip('Vừa một gói '+(head+size)+' B, không cần phân mảnh.','good');
  else if(six||$('df').checked)html=tip(six?'Router IPv6 không phân mảnh. Báo ICMPv6 Packet Too Big để nguồn thích nghi.':'DF bật. Router bỏ gói và thông báo ICMP Fragmentation Needed nếu có thể.','bad');
  else{
   const step=Math.floor((mtu-20)/8)*8;let offset=0,rows=[];
   while(offset<size){
    const take=size-offset<=mtu-20?size-offset:step;
    rows.push(`<tr><td>${rows.length+1}</td><td>${take}</td><td>${take+20}</td><td>${offset/8}</td><td>${offset+take<size?1:0}</td></tr>`);
    offset+=take
   }
   html=tip('Tối đa '+step+' byte dữ liệu ở mỗi mảnh chưa phải cuối. Tổng '+rows.length+' mảnh.')+'<div class="scroll"><table><tr><th>Mảnh</th><th>Data</th><th>Tổng</th><th>Offset</th><th>MF</th></tr>'+rows.join('')+'</table></div>'
  }
  $('frags').innerHTML=html
 }
 let next=1001,cwnd=1000,th=4000,loss=false,desc='',vpacket=null;
 function tcp(action){
  if(action==='reset'){next=1001;cwnd=1000;th=4000;loss=false;desc='Bắt đầu một luồng mới.'}
  const room=Math.min(+$('rwnd').value,cwnd);
  if(!room)desc='Cửa sổ nhận bằng 0. Tạm dừng gửi dữ liệu mới, TCP thật có cơ chế thăm dò cửa sổ.';
  else if(action==='loss'&&!loss){loss=true;th=Math.max(1000,Math.floor(room/1000)*500);cwnd=500;desc='Giả sử mất segment đầu và hết RTO. ACK vẫn chờ '+next+'. Chọn Gửi lại.'}
  else if(action==='repeat'&&loss){loss=false;desc='Gửi lại 500 byte với cùng SEQ '+next+'. Giả định bên nhận chưa giữ các đoạn sau.';next+=500;cwnd+=500}
  else if(action==='ack'&&!loss){
   desc='Đã xác nhận '+room+' byte. '+(room<cwnd?'Bị giới hạn bởi bên nhận.':'Cập nhật cửa sổ nghẽn.');
   next+=room;if(cwnd<=room)cwnd=Math.min(65536,cwnd<th?cwnd*2:cwnd+500)
  }else if(loss)desc='Còn thiếu byte '+next+'. Phải gửi lại trước.';
  else if(action==='repeat')desc='Chưa có segment bị mất để gửi lại.';
  const max=Math.min(+$('rwnd').value,cwnd);
  $('tcpModel').innerHTML=code('ACK kế tiếp   '+next+'\ncwnd          '+cwnd+' B\nssthresh      '+th+' B\nCó thể gửi    '+max+' B')+
   '<div class="blockline">'+Array.from({length:Math.min(6,max/500)},(_,j)=>'<span>'+(loss&&!j?'Mất ':'SEQ ')+(next+j*500)+'</span>').join('')+'</div>'+tip((max>3000?'Hiển thị 6 segment đầu. ':'')+desc,loss?'bad':'')
 }
 function ipv6(){
  try{
   const ttl=number('hop'),r=number('routers');
   if(!(ttl>0&&ttl<=255&&r>=0&&r<=255))throw Error('Hop Limit 1–255, số router 0–255.');
   const sip=$('vsrc').value,dip=$('vdst').value;K.v6(sip);K.v6(dip);
   vpacket=K.build({type:'UDP',sip,dip,sm:'02:00:00:00:01:01',dm:'02:00:00:00:01:02',sp:52000,dp:9500,data:'lab',ttl});
   $('ipv6').innerHTML=tip(ttl<=r?'Dừng ở router '+ttl+'. Hop Limit về 0.':'Còn '+(ttl-r)+' tại đích. Chưa kiểm tra cổng UDP.',ttl<=r?'bad':'good')+code('EtherType 86 dd · Next Header 17\n'+vpacket.slice(14,54).map(n=>K.hex(n)).join(' '))
  }catch(e){vpacket=null;$('ipv6').innerHTML=tip(E(e.message),'bad')}
 }
 main.oninput=e=>{
  const id=e.target.id;
  if(['bits','wire','line','duplex','both'].includes(id))wave();
  if(['flip','flipped'].includes(id))crc();
  if(['family','size','linkMTU','df'].includes(id))fragments();
  if(['vsrc','vdst','hop','routers'].includes(id))ipv6();
  if(id==='rwnd')tcp()
  if(['l2kind','l2path','learn'].includes(id))scope();
  if(['rr','rrEdit','rrTime'].includes(id))dnsView();
 };
 main.onclick=e=>{
  const k=e.target.closest('button')?.dataset.b;
  if(['ack','loss','repeat','reset'].includes(k))tcp(k);
  if(k==='v6'&&vpacket)download(K.encode([vpacket]),'ipv6-lab.pcap')
 };
 wave();crc();fragments();tcp('reset');ipv6();
 quiz('quiz',[
  ['Với MTU 1500 và IPv4 không option, offset mảnh thứ hai là bao nhiêu khi mảnh đầu đầy?',['1500','1480','185'],2,'1480 / 8 = 185. Offset dùng đơn vị 8 byte.'],
  ['Ai phân mảnh IPv6 nếu phải dùng Fragment header?',['Nguồn','Router trung gian','Switch'],0,'Router gửi Packet Too Big để nguồn điều chỉnh.']
 ])
};

views.socket=()=>{
 main.innerHTML=bar('Viết và chạy server đầu tiên','Bài Python dùng thư viện chuẩn, không cần cài thêm gói. Chạy trong thư mục đã giải nén. Không nhập dữ liệu riêng tư.')+
 `<div class="stack"><div class="split">
 <section class="card stack"><h2>1 · TCP echo và DNS qua UDP</h2>
 ${NoiBai.download}<p>Nhấp đúp <b>chay-socket.cmd</b> trong thư mục bộ học, hoặc dùng lệnh dưới đây. Mở <a href="lab/socket_lab.py">socket_lab.py</a> bằng trình soạn thảo để đối chiếu từng hàm.</p>
 ${code('python -X utf8 -B lab/socket_lab.py --step 3 --text "Xin chào"\npython -X utf8 -B lab/socket_lab.py --step 1 --backlog 2')}
 <div class="blockline"><span>socket</span><span>bind</span><span>listen</span><span>accept</span></div>
 <ol><li><code>socket(AF_INET, SOCK_STREAM)</code> tạo socket TCP/IPv4 kiểu Berkeley. <code>bind((127.0.0.1, 0))</code> nhờ hệ điều hành chọn cổng trống trên loopback.</li>
 <li><code>listen(backlog)</code> đánh dấu chờ kết nối. Backlog liên quan hàng đợi kết nối chưa được accept, không phải số người dùng đồng thời tối đa. Hệ điều hành có thể giới hạn thêm.</li>
 <li>Client gọi <code>connect</code>. Server gọi <code>accept</code> lấy socket riêng của phiên. Socket listen vẫn dùng được cho phiên khác.</li>
 <li>Đọc 2 byte độ dài, lặp <code>recv</code> đến đủ, <code>send</code> đến hết rồi đóng. Nhận chuỗi byte rỗng là EOF chứ không phải tạm hết dữ liệu.</li></ol>
 ${tip('Thử thêm chữ có dấu. Vì độ dài đếm byte UTF-8, số ký tự hiển thị có thể nhỏ hơn độ dài gửi. Đổi step chỉ giới hạn kích thước gọi hàm trong bài, không ép TCP tạo từng gói đúng kích thước ấy.')}
 </section>
 <section class="card stack"><h2>2 · Thử ghép thông điệp</h2>
 ${inp('text','Nội dung UTF-8','Xin chào',80)}
 <div class="pair">${sel('step','Tối đa byte mỗi lần đọc',['1','2','3','8','32'],'3')+sel('order','Thứ tự byte bên đọc',[['be','Big-endian'],['le','Little-endian']])}</div>
 <label class="check"><input id="cut" type="checkbox">Giả lập đóng sớm một byte</label>
 <div id="stream" class="stack"></div>
 <p>Trong Python, <code>struct.pack('!H', n)</code> ghi 2 byte theo network byte order. Đọc cùng thứ tự. TCP chỉ đưa ra luồng nên ứng dụng phải tự đặt ranh giới bằng chiều dài, dấu kết thúc hoặc cú pháp.</p>
 <details><summary>Ba bài sửa mã</summary>
 <ol><li>Tạo bản sao socket_lab.py. Trong <code>read_exact</code> thử thay vòng lặp bằng một lần đọc. Dùng --step 1. Giải thích vì sao không đủ header trước khi đọc body. Khôi phục vòng lặp.</li>
 <li>Trong <code>parse_question</code> in con trỏ pos qua từng nhãn. Đối chiếu byte 03, 6d 61 79, 04, 74 65 73 74, 00 với khung DNS số 3. Parser chỉ đọc một câu hỏi A IN không nén.</li>
 <li>Trong mẫu HTTP, đổi GET thành POST rồi thêm hỗ trợ phương thức đó có kiểm tra Content-Length, giới hạn 4096 byte. Giữ nguyên kiểm tra Host. Parser đi kèm chỉ xử lý mẫu GET, không dùng làm server công cộng.</li></ol></details>
 <p>Trong bài, client gọi shutdown chiều gửi trước. Bên chủ động đóng thường vào TIME_WAIT để xử lý lại FIN muộn và hạn chế nhầm lẫn giữa hai phiên. Thử quan sát <code>Get-NetTCPConnection -State TimeWait</code> trên Windows hoặc <code>ss -tan state time-wait</code> trên Linux rồi đối chiếu cổng được in.</p></section></div>
 <section class="card stack"><h2>3 · Hai HTTP server thật, một request</h2>
 <div class="split"><div class="stack">${NoiBai.download}<p>Chạy <b>chay-proxy.cmd</b> hoặc lệnh dưới. Terminal in URL App và URL proxy. Mở cả hai trong Chrome. Cổng chọn tự động, phiên mặc định dừng sau 15 phút hoặc nhấn Ctrl+C.</p>
 ${code('python -X utf8 -B lab/origin.py')}
 <p>Mở F12 → Network. Thử <code>/menu</code>, <code>/old</code>, <code>/private</code>, <code>/missing</code>, <code>/error</code> và <code>/slow</code>. Xem Status, Location, X-Lab-ID và body. Ghép X-Lab-ID với hai dòng Proxy và App trong terminal. Đây là mã bài học, khác Cf-Ray.</p></div>
 <div class="stack">${tip('App cần 2 giây cho /slow. Gọi thẳng sẽ được 200. Qua proxy Python có timeout 1 giây, client thấy 504 dù app vẫn hoàn tất về sau.')}
 <p>Trong <a href="lab/origin.py">origin.py</a>, tìm <code>class App</code> và bảng <code>routes</code>. Tạo bản sao, thêm <code>'/hello': (200, {'name': 'An'}, {})</code> vào bảng. Thêm /hello vào các đường dẫn được Proxy cho phép. Dừng rồi chạy bản sao, so hai URL với /hello.</p>
 <p>Để bắt loopback, dùng giao diện loopback trên máy có Wireshark và quyền phù hợp. Chỉ ghi bài lab của bạn. Lọc theo <code>tcp.port == 12345</code> và thay 12345 bằng cổng vừa in. Khi khó nhận dạng HTTP trên cổng tạm, chọn Decode As → HTTP.</p></div></div>
 </section>
 <section class="card stack"><h2>4 · Nginx và Apache thật với Docker Compose (tùy chọn)</h2>
 <p>Phần này cần Docker Compose và ảnh Linux. Lần đầu có thể cần Internet để tải image. Hai proxy dùng cùng app <code>origin:9000</code> trong mạng riêng của Compose. Trên máy chủ chỉ công bố cổng loopback 18080 và 18081. Máy cần có hai cổng này đang trống.</p>
 <div class="split"><div class="stack">${code('cd lab\ndocker compose config\ndocker compose up -d\ndocker compose exec nginx nginx -t\ndocker compose exec apache httpd -t -c "Include conf/extra/may.conf"\ndocker compose logs --tail 40')}
 <p>Truy cập <code>http://127.0.0.1:18080/</code> qua Nginx và <code>http://127.0.0.1:18081/</code> qua Apache. Với /slow, so mã trả về, log upstream và thời gian chờ của từng proxy.</p></div>
 <div class="stack"><ol><li>Trong <a href="lab/nginx.conf">nginx.conf</a>, đổi <code>proxy_read_timeout 1s</code> thành 4s. Kiểm tra lại cấu hình rồi khởi động lại riêng Nginx.</li>
 <li>Trong <a href="lab/apache.conf">apache.conf</a>, đổi <code>ProxyTimeout 1</code> thành 4. Đọc cả ProxyPass chuyển request và ProxyPassReverse sửa header như Location từ upstream khi khớp. Kiểm tra cấu hình và khởi động lại Apache.</li>
 <li>Kiểm tra /slow, đặt lại giá trị ban đầu rồi dừng riêng phòng lab. Không dùng đoạn .conf trong bài mô phỏng để thay cho hai tệp Compose.</li></ol>
 ${code('docker compose restart nginx\ndocker compose restart apache\ndocker compose down')}</div></div>
 </section>
 <section class="card stack"><h2>5 · Tự kiểm tra sau khi sửa mã</h2>
 <p>Chạy từ thư mục bộ học. Bài kiểm tra tự khởi động rồi đóng cổng loopback. Đọc tên ca đầu tiên báo FAIL hoặc ERROR và xem giá trị thực tế lệch dự đoán ở đâu.</p>
 ${code('python -X utf8 -B lab/kiem_tra.py')}
 <p>Kiểm tra TCP đọc từng byte, DNS qua UDP, parser GET, các mã HTTP thật và checksum trong PCAP bằng một cách tính độc lập. Khi thấy <code>Peer closed</code> sau ca 504, kiểm tra X-Lab-ID của app và proxy. Nếu cả 5 nhóm đạt, dòng kết thúc báo OK.</p></section>
 <section class="card stack" id="quiz"></section></div>`;
 function stream(){
  const payload=K.utf($('text').value),n=payload.length,limit=+$('step').value,size=$('order').value==='be'?n:(n&255)*256+(n>>8);
  if($('cut').checked)payload.pop();
  const groups=[];for(let i=0;i<payload.length;i+=limit)groups.push(payload.slice(i,i+limit).map(x=>K.hex(x)).join(' '));
  $('stream').innerHTML=code('Header   '+K.hex(n>>8)+' '+K.hex(n&255)+'\nĐọc ra   '+size+' byte\n'+groups.map((s,i)=>'recv '+(i+1)+'   '+s).join('\n'))+
   tip(size===payload.length?'Đọc đủ '+n+' byte bằng '+groups.length+' lượt trong ví dụ.':size>4096?'Vượt giới hạn mẫu. Kiểm tra byte order trước khi cấp bộ nhớ.':'Dữ liệu lệch '+Math.abs(size-payload.length)+' byte. Kiểm tra EOF và byte order.',size===payload.length?'good':'bad')
 }
 main.oninput=stream;stream();quiz('quiz',[
  ['Đang chờ 20 byte nhưng recv trả về 7. Làm gì?',['Bỏ dữ liệu','Lưu 7 byte, đọc tiếp','Đóng ngay'],1,'TCP không giữ ranh giới send. Dừng khi đủ hoặc xử lý EOF và timeout.'],
  ['Hai byte 00 50 ở network byte order có giá trị bao nhiêu?',['80','20480','50'],0,'0x50 là 80. Đọc little-endian sẽ nhầm thành 0x5000.']
 ])
};

views.linux=()=>{
 const lines=[
 ['ip addr','2: eth0: <UP,LOWER_UP> mtu 1500\n    inet 192.168.1.20/24 brd 192.168.1.255\n    inet6 2001:db8:1::20/64\n3: wg0: <UP> mtu 1420\n    inet 10.7.0.2/24','Cờ UP cho biết trạng thái quản trị, LOWER_UP cho biết liên kết bên dưới. IP /24 của máy là 192.168.1.20.'],
 ['ip route','default via 192.168.1.1 dev eth0\n10.0.0.0/8 via 192.168.1.254 dev eth0\n10.20.0.0/16 dev wg0\n192.168.1.0/24 dev eth0 scope link','Tuyến /16 cụ thể hơn /8. Cùng bảng, khớp tiền tố dài nhất trước khi xét các tiêu chí lựa chọn cùng tiền tố.'],
 ['ip route get 10.20.5.9','10.20.5.9 dev wg0 src 10.7.0.2','Hỏi quyết định route với một IP. Gói trong tunnel và gói UDP bên ngoài có đích khác nhau.'],
 ['ss -lntp','State   Recv-Q Send-Q Local Address:Port   Process\nLISTEN  0      128    127.0.0.1:9000       app\nLISTEN  0      511    0.0.0.0:8080         nginx','-l đang nghe, -n số, -t TCP, -p tiến trình nếu có quyền. Server app chỉ nghe loopback. Proxy cùng host có thể kết nối.'],
 ['ss -tan state time-wait','0 0 127.0.0.1:51620 127.0.0.1:9000','Một kết nối vừa đóng có thể còn xuất hiện. Kiểm tra đúng cặp IP và cổng, tránh nhầm với LISTEN.'],
 ['dig may.test A',';; status: NOERROR\n;; ANSWER SECTION:\nmay.test. 60 IN A 192.168.1.20\n;; SERVER: 192.168.1.2#53','Mẫu giả lập zone nội bộ may.test. Giá trị trả về trỏ đúng eth0. Tên .test không dùng để đòi máy DNS công cộng trả lời.'],
 ['systemctl status may-app','● may-app.service · Menu API\n   Active: active (running)\n   Main PID: 412','Dịch vụ chạy chưa bảo đảm proxy trỏ đúng nơi. enabled chỉ điều khiển việc kích hoạt theo cấu hình khởi động.'],
 ['journalctl -u may-app -n 20','11:00:02 may-app[412]: listening 127.0.0.1:9000\n11:04:31 may-app[412]: GET /health 200','-u chọn unit, -n giới hạn số dòng. Không thấy GET /menu tại thời điểm 11:05. Đọc log proxy tiếp.'],
 ['journalctl -u nginx -n 20','11:05:12 nginx[521]: req7 upstream connect refused 127.0.0.1:9090\n11:05:12 nginx[521]: req7 GET /menu 502','Trong máy mẫu, journal có log lỗi proxy. Máy thật có thể ghi vào error.log. So cổng upstream với ss.'],
 ['nft list ruleset','table inet lab {\n chain input {\n  type filter hook input priority 0; policy drop;\n  iifname "lo" accept\n  ct state established,related accept\n  tcp dport 8080 accept\n }\n}','Mẫu rút gọn để đọc, không áp dụng vào máy. Input xét gói tới host. Forward xét gói qua router. Output xét gói phát từ host.'],
 ['wg show','interface: wg0\npeer: (mẫu lớp học)\n  endpoint: 203.0.113.15:51820\n  allowed ips: 10.20.0.0/16\n  latest handshake: 25 seconds ago','AllowedIPs lựa chọn peer theo IP đích khi gửi và kiểm tra IP nguồn khi nhận. Handshake gần đây không chứng minh app trong tunnel hoạt động.']
 ];
 main.innerHTML=bar('Ca trực Linux · Tìm lỗi 502','Terminal bên dưới dùng dữ liệu cố định của máy ảo học tập và chỉ nhận những dòng có trong danh sách. Không thực thi lệnh trên máy thật.')+
 `<div class="stack"><section class="card stack"><h2>1 · Lần theo một lỗi bằng chứng cứ</h2>
 <p>Muốn thay đổi dịch vụ rồi đo lại? Vào <a href="van-hanh.html#linux">Terminal Linux của Công ty Mây</a>. Chọn ca 03 để thử systemctl và firewall sau reboot hoặc ca 13 để xử lý lỗi đa máy chủ.</p>
 <p>11:05:12 UTC · Người dùng mở http://may.test:8080/menu và nhận 502. Tên miền, dịch vụ, cổng hay firewall có vấn đề? Gõ lệnh hoặc chọn một gợi ý bên dưới.</p>
 <form class="row" id="tty"><span class="mono">lab$</span><input id="command" style="flex:1" spellcheck="false" value="ip addr" aria-label="Lệnh mô phỏng"><button class="primary">Chạy mẫu</button></form>
 <div class="row compact">${lines.map(([label],i)=>btn('term'+i,label)).join('')}</div>
 <div id="terminal" class="stack"></div>
 <div class="row">${inp('repair','Đặt lại cổng upstream trong mô hình','9090',5)+btn('repair','Thử GET /menu','primary')}</div>
 <div id="checkPort"></div></section>
 <div class="split"><section class="card stack"><h2>2 · Router, VPN và địa chỉ nguồn</h2>
 ${sel('dest','Đích trong bảng tuyến mẫu',['10.20.5.9','10.31.2.1','192.168.1.88','203.0.113.10'])}
 ${sel('prefix','Tuyến riêng qua wg0',['10.20.0.0/16','10.20.6.0/24','Không có'])}
 <label class="check"><input type="checkbox" id="allowed" checked>Peer chấp nhận 10.20.0.0/16</label>
 <label class="check"><input type="checkbox" id="forward" checked>Router phía sau cho phép forward</label>
 <label class="check"><input type="checkbox" id="snat" checked>Router Internet dịch nguồn riêng bằng PAT</label>
 <div id="via" class="stack"></div>
 <p>Ví dụ cố định một bảng định tuyến và một peer WireGuard. Gói IP nội bộ được bọc trong datagram UDP tới endpoint. Mất đường về, sai AllowedIPs hoặc bị chặn forward đều có thể làm ứng dụng lỗi dù giao diện vẫn UP.</p>
 <a href="xuong-mang.html#lab-home">Kiểm chứng PAT bằng gói trong Xưởng →</a></section>
 <section class="card stack"><h2>3 · OSPF, BGP và SDN</h2>
 <p>OSPF tính đường chi phí thấp trong miền định tuyến. R1 đi thẳng R3 hoặc đi vòng R2 với cost 10 + 20. BGP trao đổi reachability theo chính sách giữa các hệ tự trị.</p>
 ${inp('direct','OSPF · Cost đi thẳng','50',5)+sel('pref','BGP · Local preference tuyến B',['80','100','150'],'80')}
 <div id="routeChoice" class="stack"></div>
 <p>Ví dụ BGP cho cùng prefix, giả định các điều kiện khác trước AS_PATH ngang nhau. Local preference cao hơn được ưu tiên. Mô hình không trao đổi bản tin giao thức thật.</p>
 <p><b>SDN</b> tách chức năng quyết định chính sách khỏi việc chuyển tiếp. Control plane tính bảng và phân phối quy tắc, data plane áp dụng cho từng gói. Đổi bộ điều khiển không nhất thiết xóa ngay luật đã cài.</p>
 </section></div>
 <div class="split"><section class="card stack"><h2>4 · Lắng nghe sự kiện ở hệ điều hành</h2>
 <p>Socket listener báo sẵn sàng khi có kết nối chờ. Sau accept, đưa socket kết nối vào vòng lặp. epoll trên Linux và kqueue trên các hệ BSD, macOS giúp theo dõi nhiều nguồn sự kiện. Python selectors.DefaultSelector chọn cơ chế phù hợp nền tảng.</p>
 ${code('socket → bind → listen → chờ sự kiện\n  listener sẵn sàng → accept\n  socket đọc được → recv → ghép thông điệp\n  có dữ liệu chờ gửi → send phần còn lại\n  EOF → bỏ đăng ký → close')}
 <p>Sẵn sàng đọc chưa chắc đủ một request. Với socket non-blocking, phải xử lý việc chưa thể đọc thêm. Mô hình edge-triggered cần đọc tới khi báo EAGAIN để tránh bỏ sót dữ liệu chờ.</p></section>
 <section class="card stack"><h2>5 · Đọc kết quả và bảo vệ dịch vụ</h2>
 <p>Ví dụ kết quả Nmap dựng sẵn cho máy lab. Đối chiếu với bảng socket và log phía máy chủ.</p>
 ${code('PORT      STATE      SERVICE\n8080/tcp  open       http-proxy\n9090/tcp  closed     unknown\n9000/tcp  filtered   unknown')}
 <p><b>Open</b> có dấu hiệu cổng nhận kết nối. <b>Closed</b> trả lời cho thấy cổng không mở. <b>Filtered</b> chưa xác định được mở hay đóng do lọc hoặc thiếu phản hồi. Tên dịch vụ theo cổng chưa đủ xác định phần mềm.</p>
 <p>Hardening bắt đầu bằng danh sách dịch vụ cần thiết, giới hạn listener nội bộ, quyền tối thiểu, cập nhật, giám sát và thử phục hồi bản sao lưu. IDS đưa ra cảnh báo, IPS có thể chặn trên đường đi. So thời điểm cảnh báo với log trước khi kết luận.</p>
 <a href="xuong-mang.html#lab-filter">Thực hành lọc ở router và server →</a></section></div>
 <section class="card stack" id="quiz"></section></div>`;
 function cli(){
  const row=lines.find(r=>r[0]===$('command').value.trim().replace(/\s+/g,' '));
  $('terminal').innerHTML=row?code('$ '+row[0]+'\n'+row[1])+tip(row[2]):tip('Chỉ hỗ trợ lệnh mẫu hiển thị phía trên.','bad')
 }
 $('tty').onsubmit=e=>{e.preventDefault();cli()};
 function via(){
  const dst=$('dest').value,p=$('prefix').value,lan=dst.startsWith('192.'),special=dst==='10.20.5.9'&&p==='10.20.0.0/16',other=dst.startsWith('10.'),pat=$('snat').checked;
  const route=special?'10.20.0.0/16 → wg0':lan?'192.168.1.0/24 → eth0':other?'10.0.0.0/8 → 192.168.1.254':'0.0.0.0/0 → 192.168.1.1';
  const cut=lan?'':special&&!$('allowed').checked?'Không có peer khớp đích.':!$('forward').checked?'Router không chuyển gói sang mạng kế tiếp.':!pat&&(!other||special)?'Đường ra Internet thiếu PAT trong sơ đồ giả định, bên ngoài không có tuyến trả về IP riêng.':'';
  $('via').innerHTML=code('Đích '+dst+'\n'+route+(special?'\nIP trong 10.7.0.2 → '+dst+'\nBọc UDP tới 203.0.113.15:51820':'')+(!lan&&(special||!other)&&pat?'\nRouter đổi IP nguồn ngoài thành 203.0.113.2':''))+tip(cut||'Đã chọn được đường qua các điều kiện trên. Chưa kiểm tra dịch vụ đích.',cut?'bad':'good')
 }
 function routeChoice(){
  const d=+$('direct').value,p=+$('pref').value;
  $('routeChoice').innerHTML=tip((Number.isInteger(d)&&d>0?'OSPF · '+(d<30?'R1 → R3':d>30?'R1 → R2 → R3':'Hai đường bằng cost, có thể dùng ECMP'):'Nhập cost nguyên dương.')+'<br>BGP · A có local pref 100, AS_PATH dài 3. B có local pref '+p+', AS_PATH dài 2. '+(p<100?'Chọn A do local pref.':p===100?'Chọn B do AS_PATH ngắn hơn.':'Chọn B do local pref.'))
 }
 main.oninput=()=>{via();routeChoice()};
 main.onclick=e=>{
  const k=e.target.closest('button')?.dataset.b;if(!k)return;
  if(k.startsWith('term')){$('command').value=lines[+k.slice(4)][0];cli()}
  if(k==='repair')$('checkPort').innerHTML=$('repair').value==='9000'?tip('200 OK · req8 xuất hiện ở cả proxy và may-app trên loopback.','good'):tip('502 · Đối chiếu ss -lntp với journal của nginx.','bad')
 };
 cli();via();routeChoice();
 quiz('quiz',[
  ['Cùng bảng có /8, /16 và /0 đều khớp đích. Chọn gì?',['/0','/16','/8'],1,'Tiền tố dài nhất mô tả phạm vi đích cụ thể nhất.'],
  ['Đã thấy SYN, ACK giữa client và proxy, proxy báo upstream refused. Việc cần làm?',['Thay cáp quang','Xem listener ứng dụng và upstream','Xóa dữ liệu người dùng'],1,'Kiểm tra đúng chặng đang lỗi, nhất là cổng ứng dụng so với cấu hình proxy.']
 ])
};
})();
