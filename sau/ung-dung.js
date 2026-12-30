'use strict';
(() => {
 const {add,tools,step:s,table,band}=ChuyenSau;
 const cards=rows=>`<div class="tiles">${rows.map(([h,t,cl=''])=>`<div class="tile ${cl}"><b>${h}</b><small>${t}</small></div>`).join('')}</div>`;
 const offset=i=>1001+i*1000;
 function buffers(mode){
  const steps=[], blocks=[0,1,2,3],lost=mode-1;
  const received=new Set();
  let next=0,sent=0,acked=0,read=0;
  function append(sig,t,b,d,seq,ack){
   const tiles=blocks.map(i=>[''+offset(i)+'–'+(offset(i)+999),
    i<read?'Đã đọc':i<next?'Đủ thứ tự':received.has(i)?'Chờ ghép':i>=sent?'Chưa gửi':'Thiếu',
    i<next?'live':i<sent?'wait':'']);
   const used=(received.size-read)*1000;
   steps.push(s(sig,t,b,[['SEQ',seq],['ACK tích lũy',ack],['Chưa xác nhận',(sent-acked)*1000+' B'],['Đệm nhận',used+' / 4.000 B']],d,
    cards(tiles)+`<div class="micro">Bộ đệm tại B · Chờ SEQ ${offset(next)} · Ứng dụng đã đọc ${read*1000} B</div>`));
  }
  append('4 × 1.000 B','Bên gửi được phép gửi bao nhiêu?','A có 4.000 byte trong đệm gửi. Giả sử rwnd và cwnd ban đầu đều cho phép ít nhất 4.000 byte, A có thể gửi bốn đoạn mà chưa cần chờ ACK từng đoạn. Các ô cho thấy dữ liệu ở B.','·','—',1001);
  function send(i,retry=false){
   sent=Math.max(sent,i+1);
   const seq=offset(i);
   if(!retry&&i===lost){
    append('Mất đoạn '+(i+1),'Đoạn không đến B','A vẫn phải giữ dữ liệu chưa được xác nhận trong đệm gửi. Lúc này B không nhận được gì mới nên chưa phát ACK cho lần gửi này.','x',seq,'—');
    return;
   }
   received.add(i);
   while(received.has(next))next++;
   const hole=next<sent;
   append('SEQ '+seq,retry?'Ghép lại khoảng thiếu':'B nhận đoạn '+(i+1),
    hole?'Dữ liệu đến sau khoảng trống được lưu để chờ. TCP chưa giao phần đó cho ứng dụng dù đã nhận trên dây.':
    'Các byte liên tục đến '+(offset(next)-1)+' đã sẵn sàng cho ứng dụng. Số tiếp theo B cần là '+offset(next)+'.','>',seq,'—');
   acked=next;
   append('ACK '+offset(next),hole?'ACK vẫn chờ '+offset(next):'Cửa sổ xác nhận tiến lên',
    hole?'ACK tích lũy đứng tại byte đầu tiên còn thiếu. Nếu đã thỏa thuận SACK, B còn có thể báo khoảng ['+offset(lost+1)+', '+offset(sent)+') đã nhận.':
    'ACK này xác nhận mọi byte trước '+offset(next)+'. A có thể giải phóng phần đã xác nhận. Ở đây B phản hồi từng đoạn để dễ quan sát, TCP thực tế có thể trì hoãn hoặc gộp ACK.','<',5001,offset(next));
  }
  blocks.forEach(i=>send(i));
  if(lost>=0){
   append('Gửi lại','Xác định đoạn cần truyền lại','Giả sử bộ đếm truyền lại đã hết hạn. A gửi lại từ vị trí đầu chưa xác nhận. Trong các tình huống đủ tín hiệu, TCP có thể phát hiện mất sớm nhờ ACK trùng hoặc SACK.','·',offset(lost),offset(next));
   send(lost,true);
  }
  read=2;
  append('Đọc 2.000 B','Ứng dụng giải phóng đệm','B đã nhận đủ 4.000 byte trước khi ứng dụng đọc. Sau khi đọc 2.000 byte đầu, B có thể quảng bá cửa sổ mới để A gửi thêm. ACK vẫn là 5001.','·','—',5001);
  read=4;
  append('Đọc hết','Bộ đệm trống trở lại','Ứng dụng có thể đọc thành nhiều lượt tùy ý. TCP giao một luồng byte, ranh giới mỗi lần đọc không cần trùng ranh giới các segment.','·','—',5001);
  return steps;
 }
 add({id:'byte',name:'Mất gói TCP',title:'Vì sao ACK đứng yên rồi nhảy vọt?',label:'Thí nghiệm 1 · 4 × 1.000 byte',ends:[[0,'Máy A','Bên gửi'],[3,'Máy B','Bên nhận']],
  lead:'Chọn đoạn bị mất. Theo dõi từng ô ở máy nhận và so sánh dữ liệu đã đến với dữ liệu mà ứng dụng được phép đọc.',
  cases:['Giao đủ','Mất đoạn 1','Mất đoạn 2','Mất đoạn 3','Mất đoạn 4'],build:buffers,
  notes:[['Điều gì giới hạn cửa sổ trượt?', 'rwnd do bên nhận quảng bá để tránh tràn bộ đệm. cwnd do bên gửi duy trì theo tình trạng mạng. Với mô hình đơn giản, lượng có thể gửi thêm xấp xỉ max(0, min(rwnd, cwnd) − lượng đang chờ ACK). Khi ACK tiến lên, mép trái của cửa sổ cũng tiến. Điều khiển tắc nghẽn có thể giảm cwnd khi mất gói.'],
   ['Thử với Wireshark','Trong bản ghi TCP của bạn, lọc <code>tcp.analysis.retransmission</code> và <code>tcp.analysis.duplicate_ack</code>. Kiểm tra SEQ, ACK và TCP Len trong cùng tcp.stream. Đây là nhận định của bộ phân tích dựa trên các gói đã bắt. <a href="phong-lab.html#doc">Mở bài đọc PCAP</a>.']],
  quiz:['Đã nhận đoạn 1, 3 và 4 nhưng thiếu đoạn 2. B mong đợi số nào?',['2001','4001','5001'],0,'Byte đầu tiên của đoạn 2 là 2001. Nhận lại đoạn 2 thì ACK nhảy lên 5001.'],refs:[9293,2018,5681]});
 tools.byte=(el,{simulate})=>{
  el.className='panel pad';
  el.innerHTML=`<h2>Thử bỏ một đoạn</h2><p>Kéo một đoạn xuống vùng nét đứt hoặc bấm vào đoạn đó. Mô phỏng sẽ dừng ngay lúc mất. Bấm Tiếp để xem B xử lý.</p>
    <div class="keys gap">${[1,2,3,4].map(i=>`<button draggable="true" data-piece="${i}">Đoạn ${i} · ${offset(i-1)}</button>`).join('')}</div>
    <div id="drop" class="gap">Thả đoạn bị mất vào đây</div>
    <h3 class="gap">Thí nghiệm 2 · Còn gửi được bao nhiêu?</h3>
    <div class="split gap"><label>rwnd tại máy nhận<input type="range" min="0" max="8000" step="1000" value="4000"></label>
    <label>cwnd tại máy gửi<input type="range" min="1000" max="8000" step="1000" value="6000"></label></div>
    <label>Đã gửi, đang chờ ACK<input type="range" min="0" max="8000" step="1000" value="2000"></label>
    <div id="windowDemo"  class="gap"></div>`;
  const drop=el.querySelector('#drop'),ranges=el.querySelectorAll('input');
  let dragging;
  const choose=n=>{simulate(n,2*n-1);document.getElementById('stage').scrollIntoView({block:'start'})};
  el.querySelectorAll('[data-piece]').forEach(b=>{
   b.onclick=()=>choose(+b.dataset.piece);
   b.ondragstart=e=>{dragging=+b.dataset.piece;e.dataTransfer.setData('text/plain',b.textContent)};
   b.ondragend=()=>{dragging=null;drop.className='gap'};
  });
  drop.ondragover=e=>{e.preventDefault();if(dragging)drop.classList.add('over')};
  drop.ondragleave=()=>drop.className='gap';
  drop.ondrop=e=>{e.preventDefault();if(dragging)choose(dragging)};
  function update(){
   const [a,b,pending]=Array.from(ranges,r=>+r.value);
   const left=Math.max(0,Math.min(a,b)-pending);
   el.querySelector('#windowDemo').innerHTML=cards([['rwnd',a+' B'],['cwnd',b+' B'],['Có thể gửi thêm',left+' B','live']])+`<p>Đang chờ ${pending} B. Lấy cửa sổ nhỏ hơn trừ số byte đang chờ, chặn dưới ở 0. Còn gửi được ${left/1000} đoạn 1.000 B nếu có đủ dữ liệu.</p>
    ${cards(Array.from({length:8},(_,i)=>['Đoạn '+(i+1),i*1000<pending?'Chờ ACK':i*1000<pending+left?'Gửi thêm':'Chờ cửa sổ',i*1000<pending?'wait':i*1000<pending+left?'live':'']))}
    <p>Thanh trượt chỉ tác động tới bảng này. Với đoạn 500 B trong <a href="phong-lab.html#tang">lab tầng</a>, cùng ngân sách cho phép ${left/500} đoạn đầy.</p>`;
  }
  el.oninput=update;update();
 };
 const sockets=n=>table(['Socket','Đầu cục bộ','Đầu xa','PID'],[
  ['S1','192.168.1.20:51514','203.0.113.8:443','1200'],['S2','192.168.1.20:51515','203.0.113.8:443','1200'],['S3','192.168.1.20:51516','203.0.113.9:443','2300']],n);
 const endpoints=[[0,'Ứng dụng','PID 1200'],[0,'Hệ điều hành','TCP/IP']];
 const serverSockets=[['L','443','*','LISTEN'],['S4','443','198.51.100.7:62001','ESTABLISHED'],['S5','443','198.51.100.7:62002','ESTABLISHED']];
 function socket(m){
  if(m===2)return ['listen()','accept() · A','accept() · B','recv() · B'].map((sig,i)=>s(sig,
   ['Chờ kết nối mới','Nhận kết nối đầu tiên','Cùng cổng 443, thêm một socket','Tìm đúng kết nối của B'][i],
   ['Máy chủ tạo socket, bind địa chỉ cục bộ và listen trên TCP 443. Socket L chờ yêu cầu mở kết nối.',
   'Khi TCP đã thiết lập kết nối, accept trả cho ứng dụng socket S4. L vẫn lắng nghe.',
   'Cùng IP công cộng nhưng cổng đầu xa 62002 khác 62001. Server nhận thêm S5. Hai socket cùng cổng cục bộ không xung đột.',
   'Dữ liệu từ 198.51.100.7:62002 thuộc S5. Segment đã vào đệm. recv() đọc cục bộ, sau đó server trả lời qua socket đã kết nối, không đọc HTTP từ L.'][i],
   [['Cổng cục bộ',443],['Số kết nối',Math.min(i,2)]],i===0||i===3?'·':'>',
   table(['Socket','Cổng','Đầu xa','Trạng thái'],serverSockets.slice(0,i+1),Math.min(i,2)),
   [[0,i>=2?'Máy B':i?'Máy A':'Client',i?serverSockets[Math.min(i,2)][2]:'Sau PAT'],[3,'Máy chủ','203.0.113.8:443']]));
  const n=m?2:0,pid=m?2300:1200,app=m?'Ứng dụng chat':'Chrome',addr=m?'203.0.113.9':'203.0.113.8';
  const active=sockets(n);
  const peers=[[0,'Máy A','192.168.1.20'],[3,'Máy chủ',addr]];
  return [
   s('socket()','Tiến trình xin một socket','PID nhận diện tiến trình. Hệ điều hành trả về một tham chiếu để dùng socket. Một tiến trình có thể giữ nhiều socket, thậm chí chia sẻ tham chiếu với tiến trình khác.',[['Ứng dụng',app],['PID',pid]],'>','',[[0,app,'PID '+pid],endpoints[1]]),
   s('connect()','Chọn cổng tạm','Bảng này nhìn từ máy A, trước khi router đổi địa chỉ và cổng nguồn. Sau bắt tay, TCP phân biệt kết nối bằng giao thức, IP và cổng của cả hai đầu. Bảng này có ba kết nối TCP.',[['Local Port',51514+n],['Remote IP',addr]],'>',active,peers),
   s('TCP · '+(51514+n),'Tra bộ 5 thông tin','EtherType 0x0800 dẫn tới IPv4, Protocol 6 dẫn tới TCP. Sau khi router dịch ngược đích, máy A đối chiếu nguồn của gói với đầu xa và đích với đầu cục bộ của socket. Trên dây không có PID.',[['Nguồn',addr+':443'],['Đích','192.168.1.20:'+(51514+n)],['Socket','S'+(n+1)]],'<',active,peers),
   s('recv()','Ứng dụng đọc luồng byte','TCP kiểm tra, sắp xếp và đưa các byte liên tục vào đệm nhận. Ứng dụng có tham chiếu đọc dữ liệu. Với Chrome, dịch vụ mạng còn giải mã TLS và xác định yêu cầu.',[['Tiến trình',app],['PID',pid]],'<',band(['TCP','Đệm nhận',app],2),[[0,app,'PID '+pid],endpoints[1]])];
 }
 add({id:'socket',name:'Socket & PID',title:'Hệ điều hành tìm ứng dụng nào?',lead:'Chọn một gói trả về hoặc đứng ở phía máy chủ. Đọc hàng tô xanh trong bảng socket TCP giả lập.',label:'TCP · Bảng socket',
  build:socket,cases:['Về Chrome','Về ứng dụng chat','Server có hai client'],
  notes:[['Port, socket và tiến trình','Port là số 16 bit trong TCP hoặc UDP. Socket là đối tượng giao tiếp có bộ đệm và trạng thái. PID định danh tiến trình ở máy cục bộ. send ghi vào đệm gửi, recv đọc luồng byte, close đóng tham chiếu. UDP có thể nhận từng datagram từ nhiều nguồn qua một socket.'],
   ['Nếu một đoạn TCP bị mất thì sao?', 'TCP giữ các byte tới sớm trong đệm và chờ ghép đủ phần thiếu. <a href="#byte">Thử mất gói ở S04</a>. Trong thí nghiệm riêng đó, A chuyển sang vai trò gửi và B là bên nhận.'],
   ['Xem trên máy Windows','Chạy <code>netstat -ano</code> để xem hai đầu và PID. Thay 1200 bằng PID quan sát được trong <code>tasklist /FI "PID eq 1200"</code>. Một PID của dịch vụ mạng Chrome có thể phục vụ nhiều tab. <a href="phong-lab.html#socket">Thử socket trên loopback</a>.']],
  quiz:['Hai kết nối TCP cùng cổng 443 ở server khác nhau ở đâu?',['Luôn khác PID','Có thể khác cổng đầu xa','Luôn khác MAC server'],1,'Địa chỉ và cổng của cả hai đầu cùng giao thức phân biệt các kết nối trong ví dụ.'],refs:[9293,768]});
 function tabs(m){
  const h1=m===1,h3=m===2,same=m===3, version=h1?'HTTP/1.1':h3?'HTTP/3':'HTTP/2';
  const ids=h1?[51514,51515,51516]:h3?[0,4,8]:[1,3,5], paths=same?['/chao','/chao','/chao']:['/','/chao','/anh'];
  const key=h1?'Cổng':'Stream',steps=[],states=['Đợi','Đợi','Đợi'];
  const row=i=>table(['Tab','Yêu cầu',key,'Phản hồi'],paths.map((p,j)=>['Tab '+(j+1),p,states[j]==='Đợi'?'—':ids[j],states[j]]),i);
  for(let i=0;i<3;i++){
   states[i]='Đã gửi';
   steps.push(s('GET '+paths[i],'Tab '+(i+1)+' yêu cầu tài nguyên',
    same?'Dù cùng URL, giả sử bỏ qua cache và gửi ba yêu cầu độc lập. Chrome lưu mã yêu cầu, kết nối và stream để ghép với đúng nơi cần kết quả.':
    h1?'Trong kịch bản tải song song này Chrome dùng ba kết nối TCP. HTTP/1.1 cũng có thể tái sử dụng kết nối cho các lượt kế tiếp.':
    h3?'HTTP/3 dùng stream QUIC hai chiều do client mở. QUIC chạy trên UDP, tích hợp bắt tay TLS 1.3 và dùng Connection ID để quản lý kết nối.':
    'Chrome dùng chung một kết nối TCP đã thương lượng h2. Mỗi yêu cầu mở một stream lẻ riêng. Một tab có thể tạo nhiều yêu cầu.',
    [['Giao thức',version],[key,ids[i]],['Mã nội bộ','R'+(i+1)]],'>',row(i)));
  }
  const order=h1?[1,0,2]:[1,0,2,1,2,0];
  order.forEach((i,k)=>{
   states[i]=!h1&&k<3?'Nhận một phần':'Hoàn tất';
   steps.push(s(key+' '+ids[i], (states[i]==='Hoàn tất'?'Đã nhận đủ phản hồi cho tab ':'Nhận một phần phản hồi cho tab ')+(i+1),
    h1?'Kết nối TCP có cổng tương ứng đã mang yêu cầu này. Các phản hồi trong cùng một kết nối HTTP/1.1 phải theo thứ tự yêu cầu.':
    (h3?'QUIC giao dữ liệu theo từng stream. Mất byte trên một stream không buộc stream khác chờ ghép cùng một luồng TCP.':
    'Sau khi TCP giao đủ byte và TLS giải mã, HTTP/2 đọc Stream ID. Các frame của nhiều stream có thể xen kẽ. Một khoảng trống TCP vẫn có thể làm tất cả phải chờ.')+
    ' Chrome ghép với R'+(i+1)+' rồi chuyển cho thành phần đã yêu cầu.',
    [['Kết nối',h1?'TCP '+ids[i]:h3?'QUIC Q1':'TCP 51514'],[key,ids[i]],['Đích','R'+(i+1)+' → Tab '+(i+1)]],'<',row(i)));
  });
  return steps;
 }
 add({id:'tab',name:'Tab & HTTP/2',title:'Ba tab, một website, phản hồi nào về trước?',
  lead:'Chọn giao thức rồi theo dõi ba yêu cầu. Thử mở cùng một đường dẫn ba lần và quan sát tab 2 nhận dữ liệu trước.',label:'Chrome · hoc.test',
  ends:[[0,'Chrome','Máy A'],[3,'Máy chủ','hoc.test']],cases:['HTTP/2','HTTP/1.1','HTTP/3','Cùng URL · h2'],build:tabs,
  notes:[['Từ Network Service đến Renderer','Browser Process quản lý điều hướng. Dịch vụ mạng quản lý kết nối và chuyển kết quả cho bên yêu cầu. Renderer dựng trang, xử lý HTML, CSS và JavaScript. Quan hệ giữa tab, tiến trình và socket không cố định một-một. Stream ID chỉ có nghĩa trong một kết nối.'],
   ['Giải phẫu frame HTTP/2','Header dài 9 byte gồm Length (24 bit), Type (8), Flags (8), bit dự phòng và Stream ID (31). HEADERS mang thông tin đầu, DATA mang dữ liệu. Stream 0 dành cho thông tin cấp kết nối. Một frame có thể trải qua nhiều segment TCP.'],
   ['Thử trên Chrome','Trong DevTools → Network, bật cột Protocol, Connection ID và Remote Address rồi tải lại. Nhiều dòng h2 chung Connection ID cho thấy có dùng lại kết nối. Connection ID của DevTools không phải Stream ID.']],
  quiz:['Cả ba tab dùng một socket TCP và cùng URL. Chrome phân biệt ba yêu cầu HTTP/2 bằng gì?',['IP máy chủ','PID của router','Kết nối và Stream ID'],2,'Dịch vụ mạng ghép stream với yêu cầu đã lưu và nơi cần nhận kết quả.'],refs:[9112,9113,9114,9000]});
})();
