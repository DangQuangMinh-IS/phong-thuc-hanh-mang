'use strict';
const $=id=>document.getElementById(id);
const lessons=[['di','Hành trình'],['do','Thiết bị'],['osi','7 tầng OSI'],['goi','Soi gói tin'],['thu','Thực hành'],['web','Tải trang web'],['http','HTTP và API'],['cum','Cụm server'],['phien','Đăng nhập'],['dong','Toàn hành trình'],['labnet','Lab mạng'],['network','Lộ trình N+'],['thi','Luyện đề N+'],['quiz','Tự kiểm tra'],['nguon','Nguồn và thuật ngữ']];
const totalLessons=lessons.length-1;
const number=n=>String(n).padStart(2,'0');
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const link=(key,title)=>`<a href="#${key}">${title}</a>`;
const grid=arr=>`<div class="readout">${arr.map(([a,b])=>`<div><b>${a}</b><span>${safe(b)}</span></div>`).join('')}</div>`;
const heading=(a,b)=>`<h1>${a}</h1><p class="intro">${b}</p>`;
const keys=(items,now,fn)=>`<div class="keys">${items.map((s,i)=>`<button aria-pressed="${i===now}" onclick="${fn}(${i})">${s}</button>`).join('')}</div>`;
const markPressed=(id,i)=>$(id).querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
let slide=0,timer=0,current='',observer;
const nodes=['Máy của bạn','Router nhà','Router ISP','Máy chủ web'];
const addresses=['192.168.1.20','192.168.1.1','Nhà mạng','203.0.113.8'];
const lan='192.168.1.20', wan='198.51.100.7', dest='203.0.113.8';
const forward=[['IP nguồn',lan],['IP đích',dest],['Cổng TCP','51514 → 443'],['TTL','64']];
const back=[['IP nguồn',dest],['IP đích',wan+' → '+lan],['Cổng TCP','443 → 62001 → 51514']];
const steps=[
 ['Bắt đầu','Bạn gõ địa chỉ trang web',0,0,'Địa chỉ web','Trình duyệt là <b>máy khách</b> (client). Nó muốn lấy trang <code>/chao</code> từ <b>máy chủ</b> (server). Để biết gửi tới đâu, nó cần tìm <b>IP</b>, tức địa chỉ mạng của máy chủ. Máy bạn đã có IP và thông tin mạng, thường do dịch vụ DHCP cấp.',[['Giao thức','HTTPS'],['Tên miền','hoc.test'],['Đường dẫn','/chao'],['Cổng mặc định','443']]],
 ['Mạng gần','Tìm địa chỉ của router trong nhà',0,1,'ARP','Máy biết router có địa chỉ IP 192.168.1.1. Để gửi trên dây Ethernet, nó cần <b>MAC</b> của cổng LAN trên router. Khi chưa lưu MAC, máy phát câu hỏi ARP cho cả mạng gần. Router trả lời bằng MAC của mình.',[['Hỏi cả LAN','Ai có 192.168.1.1?'],['MAC đích','ff:ff:ff:ff:ff:ff'],['Trả lời','02:00:00:00:01:01']]],
 ['Tra tên','Hỏi DNS xem hoc.test ở đâu',0,1,'DNS hỏi','<b>DNS</b> giống danh bạ. Trong ví dụ này router cũng là máy phục vụ DNS cho mạng nhà. Máy hỏi địa chỉ IPv4 (bản ghi A) của hoc.test. Câu hỏi đi bằng UDP, không cần bắt tay TCP.',[['Tên cần tìm','hoc.test'],['Loại','A · IPv4'],['IP đích','192.168.1.1'],['Cổng UDP','54001 → 53']]],
 ['Tra tên','Nhận địa chỉ IP máy chủ',1,0,'DNS đáp','Router đã có sẵn kết quả trong bộ nhớ đệm. Máy thấy 203.0.113.8 nằm ngoài mạng nhà 192.168.1.0/24. Vì vậy nó sẽ giao khung cho <b>default gateway</b>, tức router mặc định dẫn sang mạng khác.',[['Kết quả','hoc.test → 203.0.113.8'],['Cổng UDP','53 → 54001'],['Gateway','192.168.1.1']]],
 ['Bắt tay TCP · 1/3','Máy khách xin mở kết nối',0,3,'SYN','<b>TCP</b> truyền một dòng byte theo thứ tự. Hai đầu cần thống nhất mốc đánh số. Máy bạn chọn cổng tạm 51514, gửi cờ SYN tới cổng dịch vụ 443. TCP dùng số thứ tự để phát hiện đoạn thiếu và gửi lại khi cần.',forward],
 ['Bắt tay TCP · 2/3','Máy chủ xác nhận và gửi SYN',3,0,'SYN + ACK','Máy chủ xác nhận đã nhận SYN, đồng thời công bố mốc đánh số của mình. Router gia đình trong ví dụ dùng NAT nên máy chủ chỉ thấy IP và cổng đã được router thay thế. Bước 11 sẽ phóng to thao tác này.',back],
 ['Bắt tay TCP · 3/3','Máy khách gửi ACK',0,3,'ACK','Máy khách xác nhận SYN của máy chủ. TCP đã sẵn sàng. <b>ACK</b> báo số thứ tự tiếp theo mà bên nhận đang chờ. Lúc này trình duyệt vẫn chưa gửi yêu cầu lấy trang.',forward],
 ['Bắt tay TLS','Hai đầu thỏa thuận cách bảo vệ dữ liệu',0,3,'ClientHello','Vì URL bắt đầu bằng <b>https</b>, trình duyệt bắt đầu TLS. Nó gửi ClientHello với các phiên bản và cách bảo vệ dữ liệu mà nó hỗ trợ, cùng thông tin để tạo khóa dùng cho kết nối này.',[['Bên gửi','Trình duyệt'],['Nằm trong','Dòng byte TCP'],['Thông điệp','ClientHello']]],
 ['Bắt tay TLS','Trình duyệt kiểm tra máy chủ',3,0,'TLS 1.3','Máy chủ gửi ServerHello rồi các thông điệp xác thực, gồm chứng chỉ. Trình duyệt kiểm tra tên miền, thời hạn, chuỗi tin cậy và bằng chứng sở hữu khóa. Hai bên tạo khóa phiên và hoàn tất bắt tay. Hình gộp nhiều thông điệp, gồm cả lượt xác nhận cuối của máy khách.',[['Đã chọn','TLS 1.3'],['Tên cần khớp','hoc.test'],['Ứng dụng','HTTP/1.1']]],
 ['Phóng to · Chặng 1/3','Gửi yêu cầu đến router nhà',0,1,'GET qua TLS','<b>HTTP</b> quy định cách xin và trả tài nguyên. Trình duyệt tạo <code>GET /chao HTTP/1.1</code>. TLS mã hóa dữ liệu. TCP thêm cổng, IP thêm địa chỉ. Khung Ethernet gửi đến <b>MAC router</b>, còn <b>IP đích là máy chủ</b>. Ta theo một gói đủ nhỏ để mang yêu cầu này.',forward.concat([['MAC đích','02:00:00:00:01:01']])],
 ['Phóng to · Chặng 2/3','Router nhà đổi IP và cổng nguồn',1,2,'NAT','Router mở khung cũ, xem IP đích và chọn đường ra. Ví dụ này dùng NAT kèm đổi cổng (PAT). Router nhớ cặp 192.168.1.20:51514 tương ứng với 198.51.100.7:62001. Nó giảm <b>TTL</b> để gói không chạy vòng mãi, rồi tạo khung mới cho chặng tiếp theo.',[['IP nguồn',wan],['IP đích',dest],['Cổng TCP','62001 → 443'],['TTL','63'],['MAC đích','Cổng router ISP']]],
 ['Phóng to · Chặng 3/3','Router nhà mạng chuyển tiếp',2,3,'IP','Router của nhà cung cấp Internet (ISP) cũng xem IP đích, giảm TTL, rồi chuyển gói. Ở đây máy chủ nằm ngay trên mạng nối với router ISP. Ngoài đời thường có nhiều router hơn. Phần yêu cầu đã mã hóa vẫn được giữ nguyên.',[['IP nguồn',wan],['IP đích',dest],['Cổng TCP','62001 → 443'],['TTL','62'],['MAC đích','Card mạng máy chủ']]],
 ['Tại máy chủ','Ứng dụng đọc được GET',3,3,'GET /chao','Máy nhận xử lý khung Ethernet và IP. TCP sắp các byte theo thứ tự và giao cho TLS. TLS kiểm tra, giải mã rồi chuyển yêu cầu cho ứng dụng web. Ứng dụng tìm nội dung của <code>/chao</code>.',[['Dòng đầu','GET /chao HTTP/1.1'],['Trường Host','hoc.test'],['Ứng dụng thấy','Nội dung rõ']]],
 ['Chiều về','Máy chủ trả về 200 OK',3,0,'200 qua TLS','Ứng dụng trả trạng thái thành công và nội dung HTML. TLS bảo vệ phản hồi. TCP có thể chia nó thành nhiều đoạn. Router nhà tra bảng NAT để chuyển đúng về máy của bạn. Đường về thực tế có thể khác đường đi.',back],
 ['Hiển thị','Trình duyệt vẽ trang',0,0,'Xin chào!','Sau khi TCP giao đủ byte cần thiết và TLS kiểm tra dữ liệu, trình duyệt đọc HTML và hiện chữ <b>Xin chào!</b>. Để tải thêm ảnh hoặc kiểu chữ, nó có thể gửi các yêu cầu khác trên cùng kết nối. Một lần mở web có thể tạo ra rất nhiều gói.',[['HTTP','200 OK'],['Kiểu dữ liệu','text/html'],['Màn hình','Xin chào!']]]
];
function object(i){
 const pad='<ellipse cx="0" cy="34" rx="56" ry="9" fill="#cce4db"/>';
 const leds=Array.from({length:4},(_,n)=>`<circle cx="${-29+8*n}" cy="24" r="1.9" fill="#7ff4bb" stroke="none"/>`).join('');
 const outline=s=>pad+'<g stroke="#143d44" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>';
 if(i===0)return outline(`<path d="M-43 19v-55q0-4 4-4h78q4 0 4 4v55" fill="#244950"/>
 <rect x="-38" y="-35" width="76" height="50" rx="2" fill="#e2f7f8"/>
 <rect x="-30" y="-28" width="60" height="36" rx="3" fill="#fff" stroke-width="1"/>
 <path d="M-29-20H29" stroke-width="1"/><circle cx="-25" cy="-24" r="1" fill="#fca765" stroke="none"/><circle cx="-21" cy="-24" r="1" fill="#2fb79d" stroke="none"/>
 ${slide===14?'<path d="m-12-6 8 7 15-15" stroke="#168270" fill="none" stroke-width="4"/>':'<path d="M-20-12H4M-20-6H18M-20 0H10" stroke="#269383" stroke-width="3"/>'}
 <path d="M-43 19h86l12 11H-55Z" fill="#d1e6ea"/><path d="M-55 30H55l-3 4H-52Z" fill="#82b0b7"/>
 <path d="M-31 23H31M-9 27H9" stroke-width="1.5"/>`);
 if(i===1)return outline(`<path d="M-37 4l-7-50M37 4l7-50" stroke-width="6"/><path d="M-37 4l-7-50M37 4l7-50" stroke="#699995" stroke-width="2"/>
 <path d="M-38-2H38L49 14H-49Z" fill="#f7fffb"/><rect x="-49" y="14" width="98" height="18" rx="5" fill="#195458"/>
 ${leds}<rect x="17" y="20" width="20" height="7" rx="1" fill="#8dc0b5"/>
 <path d="M-21-29Q0-47 21-29M-14-22Q0-34 14-22M-7-15Q0-21 7-15" stroke="#068679" stroke-width="4" fill="none"/><circle cy="-8" r="2" fill="#068679" stroke="none"/>`);
 if(i===2)return outline(`<path d="M-40-8V13C-40 38 40 38 40 13V-8" fill="#5096a3"/>
 <ellipse cy="-8" rx="40" ry="20" fill="#c7eef2"/><path d="M-25-8H-9l-5-4m5 4-5 4M25-8H9l5-4m-5 4 5 4M0-11v-12l-5 4m5-4 5 4M0-4V7l-5-4m5 4 5-4" fill="none" stroke-width="2.6"/>
 <path d="M-22 17l7 2m5 1 7 1m5 0 7-1m5-1 7-2" stroke="#dbf7fa" stroke-width="3"/>`);
 return outline(`<path d="M-37-36l14-10h57l6 8v64l-12 9h-65Z" fill="#94b8c4"/>
 <path d="M28-36l9-6" fill="none"/>
 ${[0,1,2].map(n=>`<g transform="translate(0 ${n*24})"><rect x="-37" y="-37" width="66" height="23" rx="4" fill="#f7fcfd"/><rect x="-31" y="-31" width="36" height="11" rx="1" fill="#27545d"/><path d="M-24-28v5m6-5v5m6-5v5m6-5v5" stroke="#8eb5bc"/><circle cx="17" cy="-25" r="3.4" fill="#59d29e" stroke-width="1"/></g>`).join('')}`);
}
function draw(){
 const host=$('scene');if(!host)return;
 const w=host.clientWidth;if(!w)return;
 const narrow=w<590,h=narrow?330:201;
 const [,title,from,to,label]=steps[slide],dir=to>from?1:-1;
 const pos=narrow?[[w*.23,64],[w*.77,64],[w*.77,228],[w*.23,228]]:nodes.map((n,i)=>[w*(.113+i*.258),88]);
 const scale=Math.min(1.07,narrow?w/370:w/765);
 const min=Math.min(from,to),max=Math.max(from,to);
 let lines='',devices='';
 pos.forEach(([x,y],i)=>{
  const lit=i>=min&&i<=max;
  if(i<3){
    let [x2,y2]=pos[i+1],dx=Math.sign(x2-x),dy=Math.sign(y2-y);
    const active=lit&&i<max,color=active?(dir===1?'#047869':'#355eae'):'#a2bab5';
    let ax=x+dx*(54*scale+6),bx=x2-dx*(54*scale+6),ay=y+dy*(35*scale+48),by=y2-dy*(50*scale+4);
    if(dy){ax=bx=x-.25*w;ay=y+40;by=y2-40}
    if(dir<0){[ax,bx]=[bx,ax];[ay,by]=[by,ay]}
    lines+=`<path d="M${ax} ${ay}L${bx} ${by}" stroke="${color}" stroke-width="${active?2.8:1.7}" ${active?'marker-end="url(#tip)"':'stroke-dasharray="5 5"'}/>`;
  }
  devices+=`<g transform="translate(${x} ${y})"><g transform="scale(${scale})">${object(i)}</g>
   <text text-anchor="middle" y="${scale*40+18}" font-size="${narrow?13:15}" font-weight="700">${nodes[i]}</text>
   <text text-anchor="middle" y="${scale*40+36}" font-size="${narrow?11:13}" class="ip">${addresses[i]}</text></g>`;
 });
 const motion=from!==to && !matchMedia('(prefers-reduced-motion: reduce)').matches;
 const points=pos.slice(min,max+1); if(dir===-1)points.reverse();
 // Chặng dọc trên màn hình hẹp đi vòng qua chú thích của router.
 const pathPoints=[];
 points.forEach((pt,i)=>{
   const prior=points[i-1];
   if(prior&&prior[0]===pt[0]){
     const offset=pt[0]-.25*w;
     const bends=[[offset,prior[1]+40],[offset,pt[1]-40]];
     if(dir<0){bends[0][1]=prior[1]-40;bends[1][1]=pt[1]+40}
     pathPoints.push(...bends);
   }
   pathPoints.push(pt)
 });
 const d='M'+pathPoints.map(p=>p.join(' ')).join('L');
 const shift=from!==to && points[0][0]===points[1][0] ? .25*w : 0;
 const xy=from===to?[pos[from][0],pos[from][1]-scale*37]:[(points[0][0]+points[1][0])/2-shift,(points[0][1]+points[1][1])/2];
 const packet=`<g ${motion?'':'transform="translate('+xy.join(' ')+')"'}><rect x="-15" y="-10" width="30" height="20" rx="4" fill="#ffca72" stroke="#663e17" stroke-width="1.6"/><path d="M-13-8 0 2 13-8" stroke="#794815" stroke-width="1.7" fill="none"/>${motion?`<animateMotion path="${d}" dur="${1.8+(max-min-1)*.73}s" repeatCount="indefinite"/>`:''}</g>`;
 host.innerHTML=`<svg class="journey" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}. ${nodes[from]} đến ${nodes[to]}"><defs><marker id="tip" markerWidth="6" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 1 5 4 0 7" fill="none" stroke="${dir===1?'#047869':'#355eae'}" stroke-width="1.2"/></marker></defs>${lines}${devices}${packet}</svg>`;
 $('route').textContent=label+'  ·  '+nodes[from]+(from===to?'':' → '+nodes[to]);
}
function pause(){clearInterval(timer);timer=0;if($('auto'))$('auto').textContent='▷ Tự chạy'}
function play(){
 if(timer){pause();return}
 if(slide===steps.length-1)show(0);
 $('auto').textContent='Ⅱ Tạm dừng';
 timer=setInterval(()=>{show(slide+1);if(slide===steps.length-1)pause()},9500)
}
function show(i,manual=false){
 if(manual)pause();
 slide=Math.min(Math.max(i,0),steps.length-1);
 const [part,title,,,label,body,rows]=steps[slide];
 $('prev').disabled=slide===0;
 $('next').textContent=slide===steps.length-1?'↻ Xem lại':'Tiếp →';
 $('num').textContent=`Bước ${number(slide+1)} / ${steps.length}`;
 $('story').innerHTML=`<div><div class="eyebrow">${part}</div><h2>${title}</h2><p>${body}</p></div>${grid(rows)}`;
 $('track').querySelectorAll('button').forEach((b,n)=>{b.className=n===slide?'now':n<slide?'past':'';b.setAttribute('aria-pressed',n===slide)});
 draw()
}
function journey(){
 return heading('Gói tin đi đâu khi bạn mở web?','Hãy thử mở một trang có đúng hai chữ “Xin chào!”. Bấm Tiếp để theo dõi từng lượt gửi. Từ bước 10, ta đi cùng một gói qua ba chặng.')+`
 <div class="stack"><section class="panel">
 <div class="scene"><div class="sceneTop"><span class="url">https://hoc.test/chao</span><span class="micro" id="num"></span></div>
 <div id="scene"></div><div class="micro" id="route"></div></div>
 <div class="controls flex"><button id="prev" onclick="show(slide-1,true)">← Lùi</button><button id="auto" onclick="play()">▷ Tự chạy</button>
 <div class="track" id="track">${steps.map((s,i)=>`<button aria-label="Bước ${i+1}. ${s[1]}" title="${s[1]}" onclick="show(${i},true)"></button>`).join('')}</div>
 <button class="primary" id="next" onclick="show((slide+1)%steps.length,true)">Tiếp →</button></div>
 <div id="story" class="pad story" aria-live="polite"></div></section>
 <div class="notice"><b>Gói tin là gì?</b> Hãy hình dung một phong bì có thông tin giao nhận và phần dữ liệu bên trong. Ở đây ta gọi đơn vị có địa chỉ IP là gói. Trên đường truyền, nó nằm trong một khung. Trên dây hoặc sóng Wi-Fi, khung được truyền bằng tín hiệu.</div>
 <details><summary>Mới bắt đầu · Mạng, giao thức và dữ liệu là gì?</summary>
 <p>Hai máy nối với nhau để trao đổi dữ liệu đã có thể tạo thành một <b>mạng</b>. Khi điện thoại và máy tính cùng kết nối Wi-Fi trong nhà, chúng thường ở trong một mạng cục bộ. Internet nối rất nhiều mạng như vậy qua các router.</p>
 <p><b>Dữ liệu</b> có thể là chữ, ảnh hay âm thanh. Máy tính biểu diễn chúng bằng các bit 0 và 1. Tám bit ghép thành một byte. Chẳng hạn chữ G trong GET được viết bằng tám bit <code>01000111</code>, viết gọn theo hệ 16 là <code>47</code>.</p>
 <p><b>Giao thức</b> là quy tắc mà hai bên cùng hiểu. Chẳng hạn trong HTTP, trình duyệt dùng GET để xin một tài nguyên và máy chủ có thể trả 200 OK để báo thành công. Để mang lời hỏi và câu trả lời qua mạng cần thêm các quy tắc về địa chỉ, vận chuyển và bảo vệ dữ liệu. Các bước trên sẽ lần lượt cho thấy chúng.</p>
 <p><b>Thử trước khi học tiếp.</b> Nhìn quanh và chọn một điện thoại, một router và một trang web. Khi bạn mở trang đó, thiết bị nào khởi tạo yêu cầu, thiết bị nào chuyển gói, chương trình nào trả lời?</p></details>
 <details><summary>Vì sao hình này khác mạng nhà mình?</summary>
 <p>Đây là mô phỏng, dùng tên và IP minh họa. Máy nối Ethernet trực tiếp với router gia đình, đã có IPv4, chưa lưu MAC gateway hoặc IP trang. Router có kết quả DNS và dùng NAT. Đường Internet rút gọn còn một router ISP. Trên hình, phong bì chạy lặp để bạn kịp theo dõi. Mỗi bước nêu một sự kiện, đôi khi gộp nhiều gói hoặc lược bớt ACK.</p>
 <p>Mạng thật có thể dùng Wi-Fi, IPv6, DNS mã hóa, kết nối có sẵn hoặc HTTP/3 chạy trên QUIC qua UDP. Ví dụ này dùng kết nối mới, HTTP/1.1 qua TLS 1.3 và TCP. ${link('goi','Xem bản ghi gói tin thật')}.</p></details>
 <details><summary>Địa chỉ IP, MAC và cổng khác nhau thế nào?</summary>
 <p><b>IP</b> giúp chuyển gói giữa các mạng. <b>MAC</b> giúp giao khung trên một liên kết cục bộ. <b>Cổng TCP hoặc UDP</b> là số giúp giao dữ liệu đến đúng đầu liên lạc của phần mềm. Nó khác ổ cắm cáp trên vỏ router.</p>
 <p>Ví dụ thư gửi đi xa có địa chỉ người nhận cuối cùng trên thư, còn bác giao hàng trước mắt cần biết trạm trung chuyển tiếp theo. Thử đến bước 10 và so sánh IP đích với MAC đích.</p>
 <button class="gap" onclick="show(9,true);$('scene').scrollIntoView({block:'center'})">Đến bước 10</button></details>
 </div>`;
}

const pictures=[
 ['Router Wi-Fi','router','TP-Link Archer A6 · Paowee','TP-Link_Archer_A6_Router_(v4)_-_Back_Side.jpg','by-sa/4.0','Một hộp làm nhiều việc','Ảnh cho thấy một cổng <b>WAN màu xanh</b> hướng về nhà mạng, bốn cổng <b>LAN màu vàng</b> nối các thiết bị trong nhà và bốn ăng-ten. Màu sắc tùy mẫu, hãy đọc chữ trên vỏ.','Router chuyển gói IP giữa các mạng. Phần switch tích hợp nối các cổng LAN. Điểm truy cập (AP) nối thiết bị Wi-Fi với mạng cục bộ. Modem hoặc ONT kết nối với đường thuê bao, ví dụ cáp quang. Nhiều nhà dùng một hộp tích hợp các chức năng này.','Tìm chữ WAN, Internet hoặc PON trên thiết bị nhà bạn. Chỉ cần quan sát, cứ để nguyên các dây đang cắm.'],
 ['Dây mạng','cable','Đầu cáp mạng · www.heimnetzwerke.net','Patch_cable_with_RJ45_connector.jpg','by/4.0','Từ bit đến tín hiệu điện','Nhìn phần nhựa trong ở đầu cáp Ethernet. Tám tiếp điểm kim loại nối tới bốn đôi dây đồng xoắn bên trong. Loại đầu này thường được gọi là RJ45.','Một <b>bit</b> nhận giá trị 0 hoặc 1. Tám bit là một byte. Card mạng (NIC) chuyển các bit thành tín hiệu vật lý rồi đầu bên kia khôi phục lại. Dây đồng dùng tín hiệu điện, cáp quang dùng ánh sáng, Wi-Fi dùng sóng vô tuyến.','Phóng to ảnh và đếm tiếp điểm. Nếu dùng Wi-Fi, tìm biểu tượng sóng ở máy tính. Máy vẫn có card mạng.'],
 ['Switch','switch','Netgear GS108 · Zuzu','Netgear_ProSafe_8_Port_Gigabit_Switch_GS108_front.jpeg','by-sa/3.0','Chọn cổng trong cùng mạng','Switch này có tám ổ cắm Ethernet. Switch tầng 2 học địa chỉ MAC nguồn trên từng cổng, rồi dựa vào MAC đích để chuyển khung tới cổng thích hợp.','Nếu chưa biết cổng của MAC đích, switch có thể phát khung qua các cổng khác cùng mạng LAN ảo. Một switch tầng 2 thông thường không giảm TTL của gói IP.','Máy bạn gửi đến máy in cùng mạng qua switch. Trong tình huống này, MAC đích là của máy in. So với MAC đích khi gửi ra Internet ở bước 10.'],
 ['Máy chủ','server','Tủ máy chủ Wikimedia · Mutante','Wikimedia_racks_ULSFO_2013_06_06_11.jpg','by-sa/3.0','Ai trả lời trình duyệt?','Trong tủ rack, nhiều máy tính mỏng xếp chồng lên nhau. Chúng có CPU, RAM, ổ lưu trữ và card mạng giống máy cá nhân. Một máy có thể chạy nhiều dịch vụ.','Client và server là <b>vai trò của phần mềm</b>. Client khởi tạo yêu cầu, server lắng nghe và trả lời. Máy tính của bạn có thể đóng cả hai vai cùng lúc.','Thử mục Thực hành. Hai chương trình trên cùng máy liên lạc bằng địa chỉ 127.0.0.1. Dữ liệu không đi ra cáp hay router.']
];
const proxies=[
 ['Gateway mặc định',['Máy bạn','Router','Máy chủ'],'Router chuyển tiếp gói','Khi không có tuyến cụ thể hơn tới một mạng ở xa, máy dùng <b>default gateway</b>. Đây thường là IP của router trên mạng nhà. Máy khách vẫn kết nối TCP tới máy chủ web. Router có thể làm NAT nhưng thường không kết thúc kết nối TCP.','Ví dụ bạn gửi tới 203.0.113.8 nhưng khung Ethernet được chuyển cho router 192.168.1.1.'],
 ['Forward proxy',['Máy bạn','Proxy công ty','Trang web'],'Đại diện cho máy khách','Trình duyệt được cấu hình gửi yêu cầu đến proxy. Với HTTPS qua HTTP proxy thông thường, trình duyệt có thể dùng <b>CONNECT</b> để yêu cầu proxy mở đường hầm tới trang đích. Có hai kết nối TCP. TLS bên trong đường hầm có thể đi từ trình duyệt tới trang đích.','Proxy biết địa chỉ đích cần nối. Nếu chỉ chuyển tiếp đường hầm, nó không đọc được nội dung HTTP bên trong TLS. Website thường thấy IP kết nối từ proxy.'],
 ['Reverse proxy',['Máy bạn','Proxy của web','Ứng dụng'],'Đại diện cho máy chủ','Tên miền trỏ tới reverse proxy. Nó nhận yêu cầu thay cho ứng dụng phía sau. Trong ví dụ này nó kết thúc TLS, đọc HTTP rồi chọn một máy xử lý. Chặng từ proxy tới ứng dụng là kết nối riêng, cũng có thể dùng TLS.','Một website có thể dùng reverse proxy để chia tải giữa nhiều máy, lưu bản trả lời hoặc định tuyến theo đường dẫn. Một API gateway thường đảm nhiệm thêm việc kiểm tra quyền và giới hạn tần suất.']
];
function gear(){
 return heading('Nhìn tận mắt các thiết bị','Bắt đầu từ mặt sau router. Chọn từng vật để xem ảnh thật, rồi thử tìm nó trong mạng nhà mình.')+`<div class="stack">
 <div class="panel pad stack"><div id="picKeys">${keys(pictures.map(p=>p[0]),0,'pic')}</div><div class="split gallery" id="pic" aria-live="polite"></div></div>
 <div class="panel pad stack"><h2>Gateway và proxy khác nhau ở đâu?</h2>
 <p>Hãy xem ai thực sự nhận kết nối TCP của máy bạn. Sơ đồ tập trung vào vai trò ở giữa. Các router trên đường tới proxy được lược bớt.</p>
 <div id="proxyKeys">${keys(proxies.map(p=>p[0]),0,'proxy')}</div>
 <div class="stack" id="proxy" aria-live="polite"></div>
 <small>Trong tài liệu HTTP, từ “gateway” cũng có thể chỉ reverse proxy. Cụm “default gateway” trong cấu hình IP có nghĩa riêng là cổng ra mặc định.</small></div>
 </div>`;
}
function pic(i){
 markPressed('picKeys',i);
 const [name,src,credit,file,lic,title,what,how,tryIt]=pictures[i];
 $('pic').innerHTML=`<figure><a class="zoom" href="${src}.jpg" aria-label="Mở ảnh lớn của ${name}" target="_blank" rel="noopener"><img alt="${name} · ${credit}" src="${src}.jpg"></a><figcaption>Chạm vào ảnh để phóng to<br><a href="https://commons.wikimedia.org/wiki/File:${file}">${credit}</a> · <a href="https://creativecommons.org/licenses/${lic}/">CC ${lic.replace('/',' ').toUpperCase()}</a></figcaption></figure>
 <div><h2>${title}</h2><p>${what}</p><p>${how}</p><p class="notice"><b>Thử ngay.</b> ${tryIt}</p></div>`;
}
function proxy(i){
 markPressed('proxyKeys',i);
 const [,chain,title,body,example]=proxies[i];
 $('proxy').innerHTML=`<div class="chain">${chain.map((s,j)=>`<span class="${j===1?'major':''}">${s}</span>`).join('<b>→</b>')}</div>
 <div><h3>${title}</h3><p>${body}</p></div><div class="notice">${example}</div>`;
}
const layers=[
 ['Ứng dụng','Application','HTTP, DNS','Bạn đang yêu cầu điều gì?','HTTP mô tả cách trình duyệt hỏi và máy chủ trả lời. DNS hỏi một tên tương ứng với địa chỉ nào. Tầng ứng dụng là nơi các chương trình dùng những quy tắc này.','GET /download.html HTTP/1.1','Trong khung số 4, dữ liệu HTTP dài 479 byte. Mở mục Soi gói tin để đọc yêu cầu thật.'],
 ['Trình bày','Presentation','Dạng dữ liệu','Hai bên hiểu các byte thế nào?','Tầng này mô tả cách biểu diễn, chuyển đổi, nén hoặc mã hóa dữ liệu. Ví dụ UTF-8 quy định những byte nào biểu diễn chữ “à”. TLS có chức năng bảo vệ dữ liệu thường được minh họa tại đây.','à → c3 a0 trong UTF-8','Khung mẫu dùng HTTP rõ. Khi gửi HTTPS qua TCP, TLS bảo vệ HTTP trước khi TCP vận chuyển. TLS còn làm nhiều việc khác, nên không có phép gán duy nhất cho tầng này.'],
 ['Phiên','Session','Hội thoại','Cuộc trao đổi được duy trì thế nào?','Mô hình OSI tách nhiệm vụ thiết lập, quản lý và kết thúc cuộc hội thoại giữa các ứng dụng. Trên Internet, nhiều nhiệm vụ này được thư viện và ứng dụng đảm nhiệm.','Ví dụ liên hệ • khôi phục phiên TLS','Không có phần đầu OSI tầng 5 riêng trong khung này. Phiên đăng nhập trên web và kết nối TCP có vòng đời khác nhau.'],
 ['Giao vận','Transport','TCP, UDP','Đến đúng dịch vụ nào?','TCP dùng cổng, số thứ tự và xác nhận để giao dòng byte theo thứ tự hoặc báo lỗi. UDP gửi từng thông điệp riêng, không tự bảo đảm giao đủ hay đúng thứ tự. Ứng dụng có thể tự bổ sung cơ chế này.','TCP 3372 → 80 · 20 byte phần đầu','Một đoạn TCP (segment) mang 479 byte HTTP. Tính cả phần đầu là 499 byte. Máy chủ dùng cổng 80 trong bản ghi HTTP này.'],
 ['Mạng','Network','IP','Chuyển qua mạng nào tiếp theo?','IP ghi địa chỉ nguồn và đích. Router tra bảng định tuyến để chọn chặng tiếp theo. Mỗi lần router chuyển tiếp gói IPv4, TTL giảm đi. IP không hứa gói luôn tới đích.','145.254.160.237 → 65.208.228.223','IPv4 thêm 20 byte vào đoạn TCP 499 byte. Trường Total Length ghi 519 byte. Đây là độ dài gói IP, chưa tính khung Ethernet.'],
 ['Liên kết dữ liệu','Data Link','Ethernet','Giao cho ai trên mạng gần?','Ethernet đóng gói IP vào một khung (frame) có địa chỉ MAC nguồn và đích. Switch tầng 2 dựa vào MAC để chuyển khung. Router tạo khung khác cho liên kết tiếp theo.','EtherType 08 00 → IPv4','Trong bản ghi, 14 byte Ethernet đi trước gói IP 519 byte, tổng 533 byte. Không có phần kiểm tra FCS ở cuối bản ghi này.'],
 ['Vật lý','Physical','Tín hiệu','Các bit đi bằng gì?','Card mạng truyền tín hiệu điện trên dây đồng, ánh sáng trên sợi quang hoặc sóng vô tuyến qua không khí. Ở phía kia, phần cứng thu tín hiệu và khôi phục các bit.','1 byte = 8 bit · 0x47 = 01000111','533 byte trong tệp tương ứng 4.264 bit dữ liệu được ghi. Tín hiệu thực trên dây còn có phần bổ sung. Muốn xem dạng sóng cần thiết bị đo vật lý.']
];
function osi(){
 return heading('Bảy tầng, bảy câu hỏi','OSI là mô hình giúp phân công việc khi truyền dữ liệu. Bên gửi đi từ 7 xuống 1, bên nhận đi từ 1 lên 7. Hãy chọn một tầng để xem nó làm gì với khung HTTP số 4.')+`
 <div class="stack"><div class="panel pad layerGrid"><div class="layers" id="layers">${layers.map(([name,,example],i)=>`<button onclick="layer(${i})" style="--band:${['#5485ad','#5485ad','#5485ad','#df9024','#30917f','#927bb4','#927bb4'][i]}"><span>${7-i}</span>${name}<em>${example}</em></button>`).join('')}</div>
 <div id="layerText" aria-live="polite"></div></div>
 <div class="notice"><b>Đóng gói</b> nghĩa là mỗi tầng thêm thông tin mình cần quanh dữ liệu nhận từ tầng trên. Trong mẫu này, 479 byte HTTP + 20 byte TCP + 20 byte IP + 14 byte Ethernet = 533 byte được ghi. ${link('goi','Soi từng trường của khung số 4 →')}</div>
 <details><summary>OSI và TCP/IP có phải cùng một mô hình?</summary>
 <p>Mô hình Internet bốn tầng thường gộp OSI 5–7 vào ứng dụng, tầng 4 thành giao vận, tầng 3 thành Internet và tầng 1–2 thành liên kết. Đây là cách đối chiếu gần đúng. Tệp bắt gói thường không có đủ bảy phần đầu riêng biệt.</p>
 <p>Ví dụ web trong mô phỏng xếp HTTP → TLS → TCP → IP → Ethernet. HTTP/3 dùng QUIC trên UDP, tích hợp bắt tay TLS 1.3 trong QUIC. IP và liên kết vẫn có nhiệm vụ chuyển dữ liệu đi.</p></details>
 <details><summary>Nếu một đoạn TCP bị mất thì sao?</summary><p>Giả sử bên nhận đang chờ byte số 1. Ba đoạn kế tiếp mỗi đoạn 100 byte. Chọn từng lượt để theo dõi số ACK tích lũy, giả sử bên nhận giữ lại đoạn đến sớm.</p><div id="lossKeys" class="gap">${keys(['1 · Nhận 1–100','2 · Mất 101–200','3 · Nhận 201–300','4 · Gửi lại 101–200'],0,'loss')}</div><div id="loss" class="notice gap" aria-live="polite"></div></details></div>`;
}
function layer(i){
 markPressed('layers',i);
 const [name,en,,title,body,line,note]=layers[i];
 const idx=[3,3,3,2,1,0,-1][i];
 $('layerText').innerHTML=`<div class="eyebrow">Tầng ${7-i} · ${en}</div><h2 class="gap">${title}</h2><p>${body}</p>
 <div class="wrapbar">${['Ethernet','IPv4','TCP','Dữ liệu'].map((s,j)=>`<span class="${j===idx||idx<0?'on':''}">${s}</span>`).join('')}</div>
 <div class="mono notice">${line}</div><p>${note}</p>`;
}
function loss(i){
 markPressed('lossKeys',i);
 $('loss').textContent=['ACK 101. Đã nhận đến byte 100, chờ 101.','Chưa có gì mới đến, bên nhận vẫn chờ 101. Bên gửi có thể phát hiện mất qua thời gian chờ hoặc thông tin ACK.','ACK 101. Dù đã có 201–300, bên nhận vẫn thiếu 101–200 nên chưa thể giao phần sau cho ứng dụng.','ACK 301. Đã lấp chỗ trống, cả 300 byte liên tục có thể được giao theo thứ tự.'][i];
}


// Đọc bản sao chính xác của http.cap. Tệp này dùng pcap little-endian, Ethernet và IPv4.
function sample(){
 const data=Uint8Array.from(atob(window.pcap),c=>c.charCodeAt(0));
 const dv=new DataView(data.buffer),u32=i=>dv.getUint32(i,true);
 if(u32(0)!==0xa1b2c3d4||u32(20)!==1)throw Error('Sai dạng tệp mẫu');
 let frames=[],base=0;
 for(let k=24;k<data.length;){
  const ts=u32(k)*1e6+u32(k+4),n=u32(k+8);
  if(!base)base=ts;
  frames.push({bytes:data.slice(k+16,k+16+n),ms:(ts-base)/1000});
  k+=16+n;
 }
 return frames;
}
const frames=sample();
const frameset=[
 [1,'SYN','Máy khách xin mở kết nối tới cổng 80. SYN chiếm một số thứ tự dù chưa có dữ liệu HTTP.'],
 [2,'SYN, ACK','Máy chủ đổi vai nguồn và đích. Nó xác nhận SYN của máy khách và gửi SYN của mình.'],
 [3,'ACK','Lượt cuối của bắt tay TCP. Chưa có dữ liệu ứng dụng. Hai bên đã có thể gửi dữ liệu.'],
 [4,'GET','Máy khách xin trang /download.html bằng HTTP không mã hóa. Chọn “Cổng đích” rồi “Ba chữ GET” và đối chiếu các byte màu xanh.'],
 [5,'ACK','Máy chủ đã nhận 479 byte yêu cầu. ACK tương đối bằng 480 vì byte dữ liệu đầu tiên bắt đầu ở số 1. ACK này chưa nói trang có tồn tại hay không.'],
 [6,'200 OK','Đầu phản hồi nằm trong đoạn TCP có 1.380 byte dữ liệu. Trạng thái HTTP 200 nằm ngay đầu phần đó. Khung 8 sẽ mang phần tiếp theo.'],
 [7,'ACK','Máy khách xác nhận 1.380 byte đầu của phản hồi. Số tiếp theo cần nhận là 1381.'],
 [8,'Dữ liệu tiếp','Vẫn cùng kết nối TCP. Dữ liệu tiếp nối ở số thứ tự 1381. Một phản hồi HTTP có thể trải trên nhiều gói.'],
 [13,'Hỏi DNS','Đây là truy vấn cho một tên miền phụ khác trong lúc tải trang. Nó không phải truy vấn ban đầu cho www.ethereal.com. Giao thức là UDP.'],
 [17,'Đáp DNS','So sánh hai byte mã truy vấn với khung 13. DNS trả về các bí danh và hai IPv4. Cổng UDP nguồn và đích đã đổi chỗ.'],
 [40,'FIN, ACK','Máy chủ báo gửi xong. FIN chiếm một số thứ tự. Các khung ở giữa được lược khỏi danh sách học.'],
 [41,'ACK','Máy khách xác nhận FIN của máy chủ.'],
 [42,'FIN, ACK','Máy khách cũng kết thúc chiều gửi của nó.'],
 [43,'ACK cuối','Máy chủ xác nhận FIN, kết thúc chuỗi đóng kết nối trong bản ghi.']
];
const asHex=b=>b.toString(16).padStart(2,'0');
const hexBytes=data=>Array.from(data,asHex).join(' ');
const asText=b=>b>=32&&b<=126?String.fromCharCode(b):'·';
let selected=4,field=0,full=false,fields=[];
function inspect(){
 return heading('Tìm chữ GET trong gói tin thật','Đây là bản ghi HTTP công khai của Wireshark từ năm 2004. Các địa chỉ và cổng ở đây khác ví dụ mô phỏng. Bạn có thể xem ngay mà không cần cài Wireshark.')+`<div class="stack">
 <div class="panel pad stack">
 <div class="framehead"><label for="choose"><b>Chọn khung đã ghi</b></label><select id="choose" onchange="packet(Number(this.value))">${frameset.map(([n,tag])=>`<option value="${n}">#${n} · ${tag} · ${frames[n-1].bytes.length} byte</option>`).join('')}</select></div>
 <div id="quick" class="keyline">${frameset.slice(0,8).map(([n,tag])=>`<button onclick="packet(${n})"><span>#${n}</span>${tag}</button>`).join('')}</div>
 <div aria-live="polite" id="packetInfo"></div>
 <div class="frameinfo"><div class="fields" id="fields"></div>
 <div id="packetBytes"><div id="hexInfo" class="micro"></div><div class="hex gap" id="hex"></div>
 <div class="flex between gap"><small>8 byte mỗi hàng · vị trí bên trái ở hệ 16</small><button id="all" onclick="full=!full;paintBytes()">Xem hết</button></div>
 <div class="notice gap" id="meaning" aria-live="polite"></div></div></div>
 </div>
 <details><summary>Đọc bảng byte như thế nào?</summary>
 <p>Mỗi cặp ký tự ở giữa là một byte, viết theo hệ 16 gồm 0 đến 9 rồi a đến f. Cột trái là vị trí của byte đầu hàng, bắt đầu từ 0. Cột phải hiện ký tự ASCII nếu đọc được, dấu · thay cho ký tự khác.</p>
 <p>Trong khung 4, bỏ 14 byte Ethernet, 20 byte IPv4 và 20 byte TCP. Ở vị trí 54 (hệ 16 là 36), ba byte <code>47 45 54</code> chính là GET. Cổng đích <code>00 50</code> trong hệ 16 là 80 trong hệ 10. Độ dài phần đầu có thể khác ở khung khác.</p></details>
 <details><summary>Mở đúng bản ghi trong Wireshark</summary><p>Chọn File → Open và mở <a href="http.cap" download>http.cap</a> trong thư mục bài học. Nhập bộ lọc hiển thị <code>frame.number == 4</code>, mở Transmission Control Protocol rồi chọn Destination Port. Hai byte tương ứng sáng lên bên dưới. Thử tiếp <code>tcp.stream eq 0</code> hoặc <code>dns</code>.</p>
 <p>Danh sách ở đây chọn 14 khung trong 43 khung. Dữ liệu cũ chỉ dùng để đọc. Bạn không cần truy cập tên miền trong bản ghi. <a href="https://wiki.wireshark.org/Hyper_Text_Transfer_Protocol">Nguồn mẫu HTTP của Wireshark</a>.</p></details>
 </div>`;
}
function packet(n){
 selected=n;full=false;
 const {bytes:b,ms}=frames[n-1], dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const u16=i=>dv.getUint16(i),u32=i=>dv.getUint32(i);
 const ip=i=>b.slice(i,i+4).join('.'),mac=i=>hexBytes(b.slice(i,i+6)).replaceAll(' ',':');
 const tcp=b[23]===6,t=14+4*(b[14]&15),start=t+(tcp?4*(b[t+12]>>4):8);
 const client=ip(26)==='145.254.160.237';
 const [,,explain]=frameset.find(s=>s[0]===n);
 $('choose').value=n;
 markPressed('quick',n-1);
 const direction=client?(tcp?'Máy khách → Máy chủ web':'Máy khách → Máy DNS'):(tcp?'Máy chủ web → Máy khách':'Máy DNS → Máy khách');
 $('packetInfo').innerHTML=`<div class="flex between"><h2>#${n} · ${direction}</h2><span class="tag">+${ms.toFixed(2)} ms · ${b.length} byte</span></div><p>${explain}</p>`;
 fields=[
 ['MAC đích',mac(0),0,6,'Địa chỉ nhận khung trên liên kết được ghi. Từ khung này không thể suy ra MAC của mọi router trên cả đường đi.'],
 ['MAC nguồn',mac(6),6,12,'Địa chỉ của bên gửi khung trên liên kết này.'],
 ['EtherType','IPv4',12,14,'Giá trị 08 00 báo rằng dữ liệu tiếp theo là một gói IPv4.'],
 ['Độ dài IP',u16(16)+' byte',16,18,'Tổng kích thước gói IP gồm phần đầu IP và phần mang theo. Cộng 14 byte Ethernet sẽ ra độ dài khung đã ghi.'],
 ['IP nguồn',ip(26),26,30,'Bốn byte, đổi mỗi byte sang hệ 10 và ngăn cách bằng dấu chấm. Đây là IP bên gửi tại điểm ghi.'],
 ['IP đích',ip(30),30,34,'Đây là IP đích ở điểm ghi gói. Phần mềm định tuyến dùng IP đích để chọn đường.'],
 ['TTL',b[22],22,23,'Giới hạn số chặng còn lại của IPv4. Ta chỉ thấy giá trị ở điểm ghi này.'],
 ['Giao thức',tcp?'6 · TCP':'17 · UDP',23,24,'Trường này cho biết cách đọc phần ngay sau tiêu đề IP.'],
 ['Cổng nguồn',u16(t),t,t+2,'Số cổng bên gửi, dài hai byte. Hãy so sánh với cổng đích của chiều trả lời.'],
 ['Cổng đích',u16(t+2),t+2,t+4,'Hai byte này có giá trị '+u16(t+2)+' ở hệ thập phân. '+(n===4?'Đó là cổng dịch vụ HTTP trong mẫu này.':'Đây là cổng của bên nhận.')]
 ];
 if(tcp){
  const first=i=>new DataView(frames[i].bytes.buffer).getUint32(38);
  const seq=(u32(t+4)-first(client?0:1))>>>0;
  const ack=(u32(t+8)-first(client?1:0))>>>0;
  const flags=b[t+13];
  fields.push(['Số thứ tự',seq+' · tương đối',t+4,t+8,'Giá trị gốc là '+u32(t+4)+'. Ở đây ta quy mốc SYN của mỗi bên về 0 để dễ đọc.'],
  ['Cờ TCP',Object.entries({1:'FIN',2:'SYN',4:'RST',8:'PSH',16:'ACK'}).filter(([k])=>flags&Number(k)).map(([,s])=>s).join(', '),t+13,t+14,'SYN mở kết nối. ACK xác nhận. FIN kết thúc chiều gửi. PSH báo bên nhận chuyển dữ liệu sớm cho ứng dụng.']);
  if(flags&16)fields.push(['Xác nhận ACK',ack+' · tương đối',t+8,t+12,'Số tiếp theo đang chờ ở phía đối diện. Giá trị thật là '+u32(t+8)+'.']);
  if(n===4)fields.push(['Ba chữ GET','47 45 54',start,start+3,'Ba byte đầu dữ liệu HTTP là chữ G, E và T. Với HTTPS, hãy xem mục Thực hành để biết dữ liệu gửi xuống TCP thay đổi ra sao.']);
  if(b.length>start){
   const text=String.fromCharCode(...b.slice(start));
   const end=text.indexOf('\r\n');
   fields.push(['Dữ liệu TCP',(b.length-start)+' byte',start,b.length,n===4||n===6?'Dòng đầu tiên là '+text.slice(0,end):'Đây là một phần của câu trả lời HTTP đang tiếp diễn.']);
  }
 }else{
  fields.push(['Mã hỏi đáp','0x'+u16(start).toString(16).padStart(4,'0'),start,start+2,'Mã này trùng nhau trong khung 13 và 17.'],
  ['Tên được hỏi','pagead2.googlesyndication.com',start+12,start+43,'Mỗi nhãn của tên miền có một byte độ dài ở trước. Byte 00 kết thúc tên trong câu hỏi này.']);
  if(n===17)fields.push(['IP trả lời cuối',ip(b.length-4),b.length-4,b.length,'Một trong hai bản ghi địa chỉ IPv4 của câu trả lời này.']);
 }
 $('fields').innerHTML=fields.map(([s,v],i)=>`<button onclick="chooseField(${i})">${s}<b>${safe(v)}</b></button>`).join('');
 chooseField(n===4?fields.findIndex(a=>a[0]==='Ba chữ GET'):tcp?(b.length===start?11:fields.length-1):10)
}
function chooseField(i){field=i;markPressed('fields',i);paintBytes()}
function paintBytes(){
 const [label,,lo,hi,hint]=fields[field],b=frames[selected-1].bytes;
 const end=full?b.length:Math.min(b.length,Math.max(96,lo+8));
 let html='';
 for(let p=0;p<end;p+=8){
  let raw='',ascii='';
  for(let k=p;k<p+8;k++){
   const lit=k>=lo&&k<hi;
   const wrap=s=>lit?'<mark>'+s+'</mark>':s;
   raw+='<span>'+wrap(k<b.length?asHex(b[k]):'')+'</span>';
   if(k<b.length)ascii+=wrap(safe(asText(b[k])));
  }
  html+=`<div class="hexline"><span class="offset">${p.toString(16).padStart(4,'0')}</span>${raw}<span class="ascii">${ascii}</span></div>`;
 }
 $('hex').innerHTML=html;
 $('all').hidden=b.length<=96||lo>=b.length-8;
 $('all').style.display=$('all').hidden?'none':'';
 $('all').textContent=full?'Thu gọn':'Xem hết '+b.length+' byte';
 $('hexInfo').textContent=label+' · Vị trí '+lo+(hi-lo>1?'–'+(hi-1):'')+' · '+(hi-lo)+' byte';
 $('meaning').textContent=hint+(end<b.length?' Đang hiện '+Math.min(b.length,Math.ceil(end/8)*8)+' byte đầu.':'');
}


function lab(){
 return heading('Thử trên chính máy của bạn','Ba bài nhỏ trên Windows. Bài 1 giúp nhận ra mạng nhà mình. Bài 2 gửi yêu cầu thật trong máy. Bài 3 đối chiếu với trình duyệt và Wireshark.')+`<div class="stack">
 <div class="panel pad"><h2>1. Tìm đường ra của máy</h2>
 <p>Nhấn <b>Windows + R</b>, gõ <code>cmd</code> rồi nhấn Enter. Chạy từng dòng dưới đây. Chỉ xem kết quả trên máy, không cần chia sẻ địa chỉ của bạn.</p>
 <pre>ipconfig /all
arp -a</pre>
 <p>Trong phần Wi-Fi hoặc Ethernet đang kết nối, tìm <b>IPv4 Address</b> của máy và <b>Default Gateway</b>. Nếu có nhiều giao diện, chọn giao diện đang dùng có gateway IPv4.</p>
 <p>Trong kết quả thứ hai, tìm IP gateway ở cột đầu đúng giao diện. Cột kế là MAC tương ứng. Nếu chưa có mục đó, có thể bảng ARP chưa lưu hoặc bạn đang dùng VPN hay IPv6. Thử lại sau khi mở một trang quen thuộc bằng mạng nhà.</p>
 <p class="notice"><b>Tự kiểm tra.</b> IP bên cạnh dòng DNS Servers có trùng Default Gateway không? Nếu trùng, một thiết bị có thể đang đảm nhiệm cả hai vai trò. Nếu khác, điều đó cũng bình thường.</p></div>
 <section class="panel pad stack"><h2>2. Máy chủ có đọc được chữ GET không?</h2>
 <p>Đây là kết quả lần chạy gần nhất trên <code>127.0.0.1</code> (loopback). Hai kết nối TCP riêng dùng cổng trống do Windows cấp. Chỉ thay đổi cách bảo vệ HTTP và số cổng. Không có gói nào của thí nghiệm này phải đi qua router.</p>
 <div class="flex between"><div id="tryKeys">${keys(['HTTP','HTTPS'],0,'compare')}</div><small id="stamp"></small></div>
 <div id="run" aria-live="polite"></div>
 <div class="notice"><b>Tự gửi lần nữa.</b> Trong thư mục bài học, nhấp đúp <code>chay-lab.cmd</code>. Nhập tên không dấu như <code>con-meo</code>, rồi nhấn Enter. Mở lại Thực hành hoặc tải lại trang bằng Ctrl + R. Thử tìm <code>GET /con-meo</code> ở cả hai chế độ.</div>
 <details><summary>Chương trình đã đo những gì?</summary>
 <p>Chương trình Python tạo máy khách và máy chủ tạm trên cùng máy. Nó ghi đúng các byte của yêu cầu mà máy khách chuyển cho TCP và những gì ứng dụng máy chủ nhận. Không ghi phần đầu IP, TCP hay bắt tay TLS ở đây. Để xem khung trọn vẹn, vào ${link('goi','Soi gói tin')}.</p>
 <p>HTTPS dùng TLS 1.3 với chứng chỉ localhost tạm chỉ được chương trình tin cậy. Không thay đổi kho chứng chỉ hệ thống. Khóa tạm không đi vào kết quả. Chương trình đóng dịch vụ sau hai lượt, chỉ ghi đè kết quả của chính bài thử trong <code>ket-qua.js</code>.</p>
 <p>Có thể mở Terminal trong thư mục bài học rồi chạy <code>python -X utf8 thuc_hanh.py con-meo</code>. Cần Python 3.10+ với OpenSSL hỗ trợ TLS 1.3 và gói cryptography. Nếu chuyển sang máy đã có Python nhưng thiếu gói, cài bằng <code>python -m pip install cryptography</code>.</p>
 </details>
 </section>
 <div class="panel pad stack"><h2>3. Từ trình duyệt xuống từng byte</h2>
 <div><h3>Trong Chrome hoặc Edge</h3><p>Mở <a href="https://example.com/" target="_blank" rel="noopener">example.com</a>, nhấn F12 → Network (Mạng) rồi Ctrl + R. Chọn dòng tài liệu đầu tiên, mở Headers. Tìm Request Method, Status Code và Remote Address. Trong Response, tìm dòng tiêu đề trang.</p>
 <p>Trình duyệt là đầu cuối TLS nên có thể hiện HTTP rõ. Mỗi dòng Network thường là một yêu cầu, có thể đi qua nhiều gói. Nếu thấy h3 ở cột Protocol, đó là HTTP/3 qua QUIC.</p></div>
 <details><summary>Tùy chọn · Bắt riêng hai kết nối của bài 2 với Wireshark</summary>
 <ol><li>Nếu đã có <a href="https://www.wireshark.org/download.html">Wireshark</a> và Npcap, mở Terminal trong thư mục bài học. Chạy <code>python -X utf8 thuc_hanh.py con-meo --doi</code>. Cửa sổ sẽ chờ và in bộ lọc cho đúng hai cổng.</li>
 <li>Trong Wireshark chọn giao diện <b>Adapter for loopback traffic capture</b> hoặc tên loopback tương đương. Dán dòng <code>tcp port … or tcp port …</code> do chương trình in ra vào ô <b>capture filter</b> trước khi bắt đầu ghi. Chỉ thu hai cổng của bài này.</li>
 <li>Bắt đầu ghi, trở lại Terminal, nhấn Enter. Khi thấy hai kết quả, dừng ghi. Dùng bộ lọc <b>hiển thị</b> <code>tcp.flags.syn == 1</code> để tìm SYN và SYN, ACK. Xóa lọc để xem ACK tiếp theo.</li>
 <li>Chọn gói có dữ liệu → Follow → TCP Stream. Một kết nối có chữ GET, kết nối kia có dữ liệu TLS. Cổng là cổng tạm nên Wireshark có thể chỉ ghi TCP. Nếu cần, dùng Analyze → Decode As và gán cổng đích cho HTTP hoặc TLS theo kết quả bài 2.</li></ol>
 <p>Loopback không đi qua card Ethernet vật lý. Vì thế phần đầu liên kết có thể khác khung Ethernet ở bài trước. Không cần Wireshark để xem kết quả mẫu hoặc chạy bài 2.</p></details>
 </div></div>`;
}
function compare(i){
 markPressed('tryKeys',i);
 if(!window.lanThu){$('run').textContent='Chưa có dữ liệu. Chạy chay-lab.cmd rồi tải lại trang.';return}
 const r=window.lanThu[i?'https':'http'],a=r.wire.match(/../g);
 $('stamp').textContent='Lần chạy '+new Date(window.lanThu.date).toLocaleString('vi-VN');
 const ascii=a.map(s=>asText(parseInt(s,16))).join('');
 $('run').innerHTML=`<div class="flex between"><span class="tag">${i?'HTTPS · '+safe(r.tls):'HTTP · Không TLS'}</span><span class="mono">127.0.0.1:${r.src} → 127.0.0.1:${r.dst}</span></div>
 <div class="record gap"><div><h3>Dữ liệu gửi xuống TCP</h3><pre>${a.join(' ')}</pre><small>${a.length} byte · Thử đọc dưới dạng ASCII</small><pre>${safe(ascii)}</pre></div>
 <div><h3>Ứng dụng máy chủ đọc được</h3><pre>${safe(r.request.trim())}</pre><small>Phản hồi máy khách đọc được</small><pre>${safe(r.response)}</pre></div></div>
 <p>${i?'Các byte 17 03 03 mở đầu bản ghi TLS mang yêu cầu. Nội dung HTTP bên trong đã được mã hóa. Máy chủ xác thực dữ liệu và giải mã nên vẫn đọc được GET. IP và cổng vẫn cần thiết để chuyển gói.':'Ba byte 47 45 54 chính là GET. Thử chọn HTTPS và xem ba byte đầu thay đổi thế nào. Dấu · trong dòng ASCII thay cho các byte không in được.'}</p>`;
}
const basics=[
 ['Muốn biết hoc.test có địa chỉ IP nào, máy dùng gì?',['DNS','TCP','Switch'],0,'DNS trả lời truy vấn tên miền. TCP làm việc vận chuyển dữ liệu, còn switch chuyển khung trong LAN.'],
 ['Gói đi tới trang ở mạng xa qua router nhà. MAC đích trong khung Ethernet đầu tiên là của ai?',['Máy chủ web','Cổng LAN của router','Máy khách'],1,'Máy giao cho chặng kế tiếp là router. IP đích vẫn là IP máy chủ web.'],
 ['Cổng TCP 443 tương ứng với thứ gì?',['Ổ cắm LAN thứ 443','Một địa chỉ MAC','Một số giúp xác định dịch vụ ở đầu nhận'],2,'Cổng giao vận là số trong phần đầu TCP hoặc UDP. Cổng trên vỏ hộp là đầu nối vật lý.'],
 ['Ngay sau SYN của máy khách, máy chủ chấp nhận mở kết nối TCP thường trả gì?',['GET','SYN, ACK','200 OK'],1,'Bắt tay cơ bản gồm SYN → SYN, ACK → ACK. GET và 200 thuộc HTTP.'],
 ['TCP đang chờ byte 101 nhưng nhận 201–300 trước. ACK tích lũy báo số nào?',['101','201','301'],0,'ACK tích lũy vẫn chỉ vào byte thiếu đầu tiên. Sau khi nhận thêm 101–200, bên nhận đã giữ 201–300 có thể báo 301.'],
 ['Trong khung số 4 có 533 byte, gồm 14 byte Ethernet. Gói IP dài bao nhiêu?',['533 byte','479 byte','519 byte'],2,'533 trừ 14 bằng 519. Trừ tiếp 20 byte IP và 20 byte TCP mới còn 479 byte HTTP.'],
 ['Vì sao trình duyệt hiện GET còn bản ghi HTTPS trên đường truyền không hiện rõ GET?',['GET bị xóa','Trình duyệt là đầu cuối TLS','Do dùng Wi-Fi'],1,'Trình duyệt tạo yêu cầu trước khi mã hóa. TLS bảo vệ nội dung khi truyền. Đầu nhận hợp lệ có thể giải mã.'],
 ['Máy chủ đại diện nhận yêu cầu cho một website và chia chúng tới ba máy ứng dụng. Đây là gì?',['Reverse proxy','Forward proxy','Default gateway'],0,'Reverse proxy đại diện cho máy chủ. Forward proxy đại diện cho máy khách. Gateway IP chuyển tiếp giữa các mạng.'],
 ['Trong bài thử với 127.0.0.1, router nhà nhìn thấy gì?',['Hai kết nối thử','Chỉ thấy HTTPS','Không thấy hai kết nối loopback'],2,'Hệ điều hành chuyển dữ liệu ngay trong máy. Cả client và server đều cục bộ.']
];
const webQuestions=[
 ['Trong Network, phản hồi của GET / là HTML. Trình duyệt lấy quan.css ở đâu?',['Tách từ gói TCP đầu tiên','Đọc href trong thẻ link rồi tìm hoặc tải tệp CSS','Chuyển HTML thành CSS'],1,'Nếu CSS nằm ngoài và chưa có trong cache, trình duyệt gửi yêu cầu cho URL trong href.'],
 ['HTML gốc ghi “Đang lấy giá” nhưng Elements có 35.000 đ. Điều gì đã xảy ra trong bài quán Mây?',['JavaScript nhận JSON rồi đổi DOM','Router sửa HTML','CSS đã tự tính giá'],0,'Máy chủ trả giá qua API. Mã JavaScript gán nội dung mới cho phần tử hiển thị giá.'],
 ['Muốn đổi riêng số ly của đơn đã tạo, API quán dùng gì?',['GET','DELETE','PATCH'],2,'PATCH thay một phần. Trong bài, PUT thay toàn bộ các trường có thể sửa.'],
 ['Xóa thành công nhận 204. Vì sao không có JSON?',['Trình duyệt chặn JSON','204 có nghĩa không có nội dung phản hồi','Mọi DELETE đều không thể có body phản hồi'],1,'204 vẫn có dòng trạng thái và header. Một API khác có thể trả 200 kèm nội dung sau DELETE.'],
 ['Bạn thấy 404 trong Network. Điều gì chắc chắn đã xảy ra?',['Có phản hồi HTTP báo không tìm thấy','DNS chắc chắn bị lỗi','Không có phản hồi HTTP'],0,'404 là một mã phản hồi HTTP. Lỗi phân giải DNS thông thường xảy ra trước khi gửi được yêu cầu tới máy chủ.'],
 ['A tạo đơn, B đọc lại được đơn. Điều gì giải thích việc này trong phòng thực hành?',['B đã nhận bản sao của mọi POST','A và B dùng cùng bộ nhớ lưu đơn','B đọc dữ liệu từ CSS'],1,'Ba nút dùng chung dữ liệu trong một tiến trình. Chia tải tự nó không sao chép dữ liệu.'],
 ['Cả ba nút ứng dụng đều nghỉ. Ai trả 503 trong thí nghiệm?',['DNS','Trình duyệt','Web server làm nhiệm vụ chia tải'],2,'Web server vẫn hoạt động nhưng không còn nút API nào để tiếp nhận yêu cầu.'],
 ['A ghi dữ liệu vào máy chính, B đọc từ bản sao ở xa và chưa thấy. Một nguyên nhân hợp lý là gì?',['Độ trễ sao chép','CSS bị thiếu','HTTP không cho phép nhiều server'],0,'Dữ liệu mới có thể chưa đến bản sao. Thêm nút API không khắc phục độ trễ này.']
];
let qi=0,answers=[],questions=basics;
function quizTopic(i){
 questions=i?webQuestions:basics;qi=0;answers=[];markPressed('quizTopic',i);test();
}
function quiz(){
 return heading('Bạn đã hiểu đường đi của dữ liệu chưa?','Chọn một chủ đề và trả lời trước khi xem giải thích. Khi đổi chủ đề, phần đã chọn sẽ bắt đầu lại.')+`<div class="stack"><div id="quizTopic">${keys(['Mạng · 9 câu','Web và cụm server · 8 câu'],questions===basics?0:1,'quizTopic')}</div><section class="panel pad stack" id="test" aria-live="polite"></section></div>`;
}
function test(){
 const count=answers.filter((x,i)=>x===questions[i][2]).length;
 if(qi===questions.length){
  $('test').innerHTML=`<h2>Đúng ${count} / ${qi} câu</h2><p>${count===qi?'Thử tự kể lại hành trình từ lúc gõ URL đến khi thấy trang, không nhìn sơ đồ.':'Ôn lại các câu này trước khi thử lại.'}</p>${questions.map(([q,opts,c,h],i)=>answers[i]===c?'':`<div class="notice"><b>${q}</b><p>${h}</p></div>`).join('')}<div><button class="primary" onclick="qi=0;answers=[];test()">Làm lại</button></div>`;return
 }
 const [q,opts,c,h]=questions[qi],a=answers[qi],done=a!==undefined;
 $('test').innerHTML=`<div class="micro">Câu ${qi+1} / ${questions.length} · Đã đúng ${count}</div><h2>${q}</h2><div class="answers">${opts.map((s,i)=>`<button ${done?'disabled':''} class="${done?(i===c?'right':a===i?'wrong':''):''}" onclick="answers[qi]=${i};test()">${String.fromCharCode(65+i)}. ${s} ${done?(i===c?'✓':a===i?'✗':''):''}</button>`).join('')}</div>${done?`<div class="${a===c?'notice':'tip'}"><b>${a===c?'Chính xác.':'Đáp án đúng là '+String.fromCharCode(65+c)+'.'}</b> ${h}</div><div><button class="primary" onclick="qi++;test()">${qi+1===questions.length?'Xem kết quả':'Câu tiếp →'}</button></div>`:''}`;
}
function sources(){
 return heading('Tra nhanh khi gặp từ mới','Các bài có thể mở ngoại tuyến. Liên kết tham khảo và bài tập mở trang bên ngoài cần Internet.')+`<div class="stack">
 <section class="panel pad"><h2>Thuật ngữ</h2><dl>
 <dt>Giao thức (protocol)</dt><dd>Những quy ước giúp các bên hiểu định dạng, ý nghĩa và thứ tự trao đổi dữ liệu.</dd>
 <dt>LAN, WAN, ISP</dt><dd>LAN là mạng cục bộ. WAN là mạng diện rộng. Cổng WAN của router nhà thường nối về phía ISP, tức nhà cung cấp dịch vụ Internet.</dd>
 <dt>DHCP và /24</dt><dd>DHCP có thể cấp IP, thông tin mạng, gateway và DNS. Với IPv4, /24 có nghĩa 24 bit đầu là phần mạng. Trong ví dụ 192.168.1.0/24, hai máy .20 và .1 cùng mạng.</dd>
 <dt>IP, MAC, ARP</dt><dd>IP giúp định tuyến giữa mạng. MAC nhận diện giao diện trên liên kết cục bộ. ARP giúp tìm MAC cho một IPv4 ở cùng liên kết.</dd>
 <dt>NAT và PAT</dt><dd>NAT đổi địa chỉ IP. PAT còn dùng số cổng để nhiều kết nối chia sẻ địa chỉ ngoài. Gateway có thể chuyển tiếp mà không dùng NAT.</dd>
 <dt>Header và payload</dt><dd>Header là phần đầu chứa thông tin điều khiển. Payload là phần dữ liệu mang theo. Cả đoạn TCP là payload của IP. Bên trong đoạn TCP có phần đầu TCP và có thể có dữ liệu.</dd>
 <dt>TCP, UDP và QUIC</dt><dd>TCP cung cấp dòng byte có thứ tự và truyền lại khi cần. UDP cung cấp từng thông điệp độc lập. QUIC xây dựng các luồng tin cậy trên UDP và tích hợp TLS. HTTP/3 dùng QUIC.</dd>
 <dt>HTTP, TLS và HTTPS</dt><dd>HTTP định nghĩa yêu cầu và phản hồi. TLS hỗ trợ xác thực bên kia, bảo mật nội dung và phát hiện sửa đổi. HTTPS là HTTP qua kết nối được bảo vệ. Một kết nối HTTPS vẫn có thể đưa tới trang không đáng tin về nội dung.</dd>
 </dl></section>
 <section class="panel pad"><h2>Đối chiếu và đọc thêm</h2><ul>
 <li><a href="https://lecbyo.files.cmp.optimizely.com/download/35a7403ab73211ef9dcda6f347fbf652">Mục tiêu CompTIA Network+ N10-009 V9</a> · <a href="https://www.rfc-editor.org/rfc/rfc4632.html">CIDR</a> · <a href="https://www.rfc-editor.org/rfc/rfc2131.html">DHCP</a> · <a href="https://www.rfc-editor.org/rfc/rfc4861.html">Neighbor Discovery trong IPv6</a>.</li>
 <li><a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie">Set-Cookie</a> · <a href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">OWASP về quản lý phiên</a> · <a href="https://www.rfc-editor.org/rfc/rfc8725.html">Kiểm tra JWT</a> · <a href="https://pyjwt.readthedocs.io/en/stable/usage.html">Thư viện PyJWT</a>.</li>
 <li>Trình duyệt · <a href="https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work">Từ HTML tới giao diện</a> · <a href="https://web.dev/articles/rendering-on-the-web">SSR và CSR</a> · <a href="https://developer.chrome.com/docs/devtools/network">Network trong Chrome DevTools</a>.</li>
 <li>HTTP · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages">Request và response</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods">Phương thức</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status">Mã phản hồi</a>.</li>
 <li>Hạ tầng · <a href="https://nginx.org/en/docs/http/load_balancing.html">Chia tải với NGINX</a> · <a href="https://aws.amazon.com/what-is/distributed-computing/">Điện toán phân tán</a>.</li>
 <li><a href="https://wiki.wireshark.org/Hyper_Text_Transfer_Protocol">Mẫu http.cap của Wireshark</a> · <a href="https://www.wireshark.org/docs/wsug_html_chunked/ChUseMainWindowSection.html">Ba vùng đọc bản ghi</a>. Tệp gốc nằm cạnh bài học, mau.js chứa bản sao byte để xem ngoại tuyến.</li>
 <li><a href="https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/">Mô hình OSI</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview">Tổng quan HTTP trên MDN</a>.</li>
 <li><a href="https://www.rfc-editor.org/rfc/rfc826.html">ARP</a> · <a href="https://www.rfc-editor.org/rfc/rfc1035.html">DNS</a> · <a href="https://www.rfc-editor.org/rfc/rfc1812.html">Router IPv4</a> · <a href="https://www.rfc-editor.org/rfc/rfc3022.html">NAT</a>.</li>
 <li><a href="https://www.rfc-editor.org/rfc/rfc9293.html">TCP</a> · <a href="https://www.rfc-editor.org/rfc/rfc8446.html">TLS 1.3</a> · <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-3.7">HTTP và proxy</a> · <a href="https://www.rfc-editor.org/rfc/rfc9114.html">HTTP/3</a>.</li>
 <li>Windows · <a href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig">ipconfig</a> · <a href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/arp">arp</a> · <a href="https://npcap.com/guide/npcap-users-guide.html">Npcap</a>.</li></ul>
 <h3 class="gap">Ảnh thiết bị trên Wikimedia Commons</h3><ul>${pictures.map(([,src,credit,file,lic])=>`<li><a href="https://commons.wikimedia.org/wiki/File:${file}">${credit}</a> · <a href="https://creativecommons.org/licenses/${lic}/">CC ${lic.replace('/',' ').toUpperCase()}</a></li>`).join('')}</ul>
 <small>Ảnh giữ nguyên nội dung, được hiển thị vừa khung. Ảnh cáp và router dùng bản thu nhỏ do Wikimedia cung cấp.</small></section></div>`;
}
function render(){
 pause();observer?.disconnect();NetPlus.stop();
 let key=location.hash.substring(1);
 let idx=lessons.findIndex(([id])=>id===key);if(idx<0)idx=0;
 current=lessons[idx][0];
 document.querySelectorAll('aside a').forEach(a=>{if(a.hash==='#'+current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const view={di:journey,do:gear,osi,goi:inspect,thu:lab,web:website,http:httpLesson,cum:servers,phien:Phien.authLesson,dong:ToanTrinh.page,labnet:BanMang.page,network:NetPlus.plan,thi:NetPlus.exam,quiz,nguon:sources}[current];
 $('main').innerHTML=`<div class="eyebrow">${idx===totalLessons?'Phụ lục':'Bài '+number(idx+1)+' / '+number(totalLessons)+' · '+lessons[idx][1]}</div>${view()}<div class="foot">${idx?link(lessons[idx-1][0],'← '+lessons[idx-1][1]):link('goi','Xem ngay gói số 4')}${idx<totalLessons-1?`<a class="action" href="#${lessons[idx+1][0]}">Bài ${number(idx+2)} · ${lessons[idx+1][1]} →</a>`:link('di','Về hành trình →')}</div>`;
 if(idx===0){show(slide);observer=new ResizeObserver(draw);observer.observe($('scene'))}
 if(idx===1){pic(0);proxy(0)}
 if(idx===2){layer(0);loss(0)}
 if(idx===3)packet(4);
 if(idx===4)compare(0);
 if(current==='web'){buildWeb(0);breakWeb(0)}
 if(current==='http'){QuanMay.mount($('offlineHttp'),'http');group(1)}
 if(current==='cum'){QuanMay.mount($('offlineCluster'),'cluster');role(2);replicate('reset')}
 if(current==='phien')Phien.mount($('authLab'));
 if(current==='dong')ToanTrinh.step();
 if(current==='labnet')BanMang.start();
 if(current==='network')NetPlus.select();
 if(current==='thi')NetPlus.resume();
 if(current==='quiz')test();
 window.scrollTo(0,0)
}
document.querySelector('nav').innerHTML=lessons.slice(0,totalLessons).map(([id,name],i)=>`<a href="#${id}"><span>${number(i+1)}</span>${name}</a>`).join('');
addEventListener('hashchange',render);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
render();
