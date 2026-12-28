'use strict';
(()=>{
const {main,$,E,views,bar,sel,inp,tip,code,btn,options,download,quiz}=Lab;
const codes=[
 [200,'OK','Yêu cầu đã được phục vụ. Kiểm tra tiếp dữ liệu thực tế.'],
 [201,'Created','Đã tạo tài nguyên. Xem Location nếu có.'],
 [204,'No Content','Thành công, không có body. Đừng ép giải mã JSON rỗng.'],
 [301,'Moved Permanently','Đích mới lâu dài. Xem Location và vòng chuyển hướng.'],
 [302,'Found','Chuyển tạm. Kiểm tra đích đăng nhập hoặc điều hướng.'],
 [304,'Not Modified','Tài nguyên chưa đổi. Dùng bản đã lưu sau khi kiểm tra điều kiện. Không phải chuyển sang URL khác.'],
 [307,'Temporary Redirect','Chuyển tạm và giữ phương thức cùng body.'],
 [308,'Permanent Redirect','Chuyển lâu dài và giữ phương thức cùng body.'],
 [400,'Bad Request','Cú pháp không hợp lệ. Kiểm tra Host HTTP/1.1, header và định dạng dữ liệu.'],
 [401,'Unauthorized','Thiếu thông tin xác thực hợp lệ. Xem WWW-Authenticate.'],
 [403,'Forbidden','Máy chủ hiểu nhưng từ chối. Kiểm tra quyền và chính sách lọc.'],
 [404,'Not Found','Không tìm thấy tài nguyên. Kiểm tra host, đường dẫn và cách proxy chuyển URI.'],
 [405,'Method Not Allowed','Tài nguyên không cho phép phương thức này. Xem Allow.'],
 [408,'Request Timeout','Máy chủ chờ quá lâu để nhận đủ yêu cầu của client.'],
 [409,'Conflict','Yêu cầu xung đột với trạng thái hiện tại. Kiểm tra phiên bản.'],
 [413,'Content Too Large','Body vượt ngưỡng tại proxy hoặc app. Đối chiếu giới hạn hai phía.'],
 [415,'Unsupported Media Type','Kiểu nội dung không được hỗ trợ. Đối chiếu Content-Type.'],
 [422,'Unprocessable Content','Cú pháp hợp lệ nhưng dữ liệu không thỏa điều kiện.'],
 [429,'Too Many Requests','Vượt hạn mức. Nếu có, đọc Retry-After.'],
 [500,'Internal Server Error','Lỗi xử lý trong ứng dụng. Đối chiếu log theo mã yêu cầu.'],
 [501,'Not Implemented','Máy chủ không hỗ trợ chức năng cần thiết.'],
 [502,'Bad Gateway','Gateway không nhận phản hồi hợp lệ. Có thể do sai cổng, sai giao thức hoặc upstream từ chối.'],
 [503,'Service Unavailable','Tạm thời không sẵn sàng. Kiểm tra chế độ bảo trì và tình trạng các node.'],
 [504,'Gateway Timeout','Gateway đợi upstream quá lâu. Xác định chặng chậm trước khi đổi timeout.'],
 [520,'Cloudflare · Unknown Error','Origin trả phản hồi bất thường mà edge không xử lý được. Xem log gốc và header.'],
 [521,'Cloudflare · Web Server Is Down','Origin từ chối kết nối từ Cloudflare. Kiểm tra listener và chính sách mạng.'],
 [522,'Cloudflare · Connection Timed Out','Hết thời gian ở giai đoạn kết nối tới origin. Xem định tuyến và nhật ký kết nối.'],
 [523,'Cloudflare · Origin Is Unreachable','Edge không tới được origin. Đối chiếu IP origin và tuyến.'],
 [524,'Cloudflare · A Timeout Occurred','Kết nối đã thiết lập nhưng đọc hoặc ghi với origin không xong đúng hạn.'],
 [525,'Cloudflare · SSL Handshake Failed','Lỗi bắt tay TLS giữa edge và origin. Kiểm tra SNI và hỗ trợ TLS.'],
 [526,'Cloudflare · Invalid SSL Certificate','Không xác thực được chứng chỉ origin trong chế độ kiểm tra nghiêm ngặt.']
];
const info=n=>codes.find(c=>c[0]===n);
const base={engine:'nginx',listen:'8080',host:'may.test',up:'9000',seconds:'3',appPort:'9000',delay:'80',state:'ready',policy:'open',redirect:'none',edge:'ok',method:'GET',path:'/menu',site:'may.test',login:'yes',body:'0',limit:'256',cond:'no',quota:'no'};
const exercises=[
 ['ok','Mạng bình thường',{}],['build','Tự dựng từ đầu',{listen:'',host:'',up:'',seconds:'',appPort:'',state:'off'}],
 ['redirect','A · Địa chỉ mới',{redirect:'301'}],['cache','B · Body trống',{cond:'yes'}],
 ['guest','C · Mất phiên',{login:'no',policy:'login'}],['deny','D · Quyền truy cập',{policy:'deny'}],
 ['path','E · Sai đường dẫn',{path:'/menus'}],['method','F · Sai phương thức',{method:'POST'}],
 ['large','G · Tệp lớn',{body:'512',method:'POST'}],['quota','H · Quá nhiều yêu cầu',{quota:'yes'}],
 ['crash','I · Lỗi ứng dụng',{state:'crash'}],['port','J · Proxy sai cổng',{up:'9090'}],
 ['maint','K · Bảo trì',{state:'maintenance'}],['slow','L · Phản hồi quá lâu',{delay:'5000'}],
 ['edge','M · Edge không kết nối',{edge:'drop'}],['read','N · Edge chờ dữ liệu',{edge:'slow'}],
 ['cert','O · Lỗi chứng chỉ',{edge:'cert'}]
];
const config=c=>c.engine==='nginx'?`server {
    listen 127.0.0.1:${c.listen};
    server_name ${c.host};
    location / {
        proxy_pass http://127.0.0.1:${c.up};
        proxy_set_header Host $host;
        proxy_read_timeout ${c.seconds}s;
    }
}`:`Listen 127.0.0.1:${c.listen}
<VirtualHost 127.0.0.1:${c.listen}>
    ServerName ${c.host}
    ProxyPreserveHost On
    ProxyTimeout ${c.seconds}
    ProxyPass "/" "http://127.0.0.1:${c.up}/"
    ProxyPassReverse "/" "http://127.0.0.1:${c.up}/"
</VirtualHost>`;
function readConfig(txt,engine){
 const nginx=engine==='nginx',values={engine};
 const tests=nginx?[
  ['listen',/^\s*listen\s+127\.0\.0\.1:(\d+);/mi,'listen 127.0.0.1:8080;'],
  ['host',/^\s*server_name\s+([\w.-]+);/mi,'server_name may.test;'],
  ['up',/^\s*proxy_pass\s+http:\/\/127\.0\.0\.1:(\d+);/mi,'proxy_pass http://127.0.0.1:9000;'],
  ['seconds',/^\s*proxy_read_timeout\s+(\d+)s;/mi,'proxy_read_timeout 3s;']
 ]:[
  ['listen',/^Listen\s+127\.0\.0\.1:(\d+)/mi,'Listen 127.0.0.1:8080'],
  ['host',/^\s*ServerName\s+([\w.-]+)/mi,'ServerName may.test'],
  ['up',/^\s*ProxyPass\s+"\/"\s+"http:\/\/127\.0\.0\.1:(\d+)\/"/mi,'ProxyPass "/" "http://127.0.0.1:9000/"'],
  ['seconds',/^\s*ProxyTimeout\s+(\d+)/mi,'ProxyTimeout 3']
 ];
 for(const [key,re,example] of tests){const m=txt.match(re);if(!m)throw Error('Thiếu hoặc sai dòng mẫu '+example);values[key]=m[1]}
 const norm=x=>x.trim().replace(/\s+/g,' ');
 if(norm(txt)!==norm(config(values)))throw Error(nginx?'Bộ đọc chỉ nhận mẫu server có sẵn. Kiểm tra dấu ; và cặp ngoặc.':'Chỉ nhận mẫu VirtualHost có sẵn. Listen và VirtualHost phải trùng, ProxyPass và ProxyPassReverse cần cùng URL.');
 return values
}
function validate(c){
 for(const k of ['listen','up','appPort'])if(!/^[1-9]\d{0,4}$/.test(c[k])||+c[k]>65535)throw Error('Chọn cổng 1–65535 cho cả ba ô. Bài dùng 8080 ở proxy, 9000 ở ứng dụng.');
 if(c.listen===c.appPort)throw Error('Hai dịch vụ cùng địa chỉ 127.0.0.1 không thể chiếm chung cổng trong bài này.');
 if(!/^[\w.-]+$/.test(c.host))throw Error('Điền tên miền server, ví dụ may.test.');
 if(!/^[1-9]\d{0,3}$/.test(c.seconds))throw Error('Timeout cần số giây dương.');
 for(const k of ['delay','body','limit'])if(!/^\d{1,7}$/.test(c[k]))throw Error('Độ trễ, kích thước và hạn mức phải là số nguyên không âm.')
}
function simulate(c){
 if(c.edge==='drop')return [522,'edge','connect timeout','Kiểm tra đường mạng tới origin. Đặt đường tới proxy về Thông suốt.'];
 if(c.listen!=='8080')return [521,'edge','connection refused :8080','Edge gọi cổng 8080. Đồng bộ Listen phía proxy với địa chỉ origin.'];
 if(c.edge==='cert')return [526,'edge','origin certificate invalid','Cần đúng tên, hạn và chuỗi chứng chỉ origin. Mô phỏng sửa bằng Thông suốt.'];
 if(c.edge==='slow')return [524,'edge-wait','connected, read timeout','Kết nối thành công nhưng chưa có dữ liệu đúng hạn. Kiểm tra tài nguyên và log chờ trên origin.'];
 if(!c.site||!c.path.startsWith('/'))return [400,'proxy','invalid request','Dùng Host may.test và đường dẫn bắt đầu bằng /.'];
 if(c.site.toLowerCase()!==c.host.toLowerCase())return [404,'proxy','virtual host mismatch','Mẫu này từ chối Host khác. Đồng bộ server_name hoặc ServerName với Host.'];
 if(c.quota==='yes')return [429,'proxy','rate limit exceeded','Chờ theo Retry-After. Trong mô hình chọn Còn lượt.'];
 if(+c.body>+c.limit)return [413,'proxy','body too large','Giảm body về 0 và dùng GET cho /menu.'];
 if(c.redirect!=='none')return [+c.redirect,'proxy','redirect /menu','Theo dõi Location. Tắt chuyển hướng thử nếu Location quay lại chính URL.'];
 if(c.up!==c.appPort||c.state==='off')return [502,'connect','upstream connection refused','Đối chiếu cổng proxy gọi và cổng ứng dụng nghe. Bật tiến trình rồi thử lại.'];
 if(+c.delay>Number(c.seconds)*1000)return [504,'app','upstream timed out','Độ trễ tới byte đầu vượt timeout. Kiểm tra truy vấn chậm, thử 80 ms rồi chạy lại.'];
 if(c.state==='maintenance')return [503,'app','maintenance','Đưa trạng thái ứng dụng về Đang chạy khi đã sẵn sàng.'];
 if(c.state==='crash')return [500,'app','MenuError: missing dataset','Khôi phục dữ liệu và chuyển ứng dụng về Đang chạy.'];
 if(c.policy==='login'&&c.login==='no')return [401,'app','session missing','Chọn phiên hợp lệ. Phân biệt với từ chối quyền.'];
 if(c.policy==='deny')return [403,'app','access forbidden','Đổi quyền trong mô hình về Công khai. Đăng nhập lại không tự cấp quyền.'];
 if(c.path!=='/menu')return [404,'app','no route','Dùng /menu, kiểm tra chữ hoa và dấu / cuối.'];
 if(c.method!=='GET')return [405,'app','unsupported method','Dịch vụ chỉ đọc này nhận GET. Xem Allow.'];
 if(c.cond==='yes')return [304,'app','etag unchanged','Trình duyệt dùng bản đã có. Bỏ điều kiện để lấy lại nội dung.'];
 return [200,'app','menu served','Đọc mã, log và header phản hồi. Thử sửa từng tham số để dự đoán biến đổi.']
}
views.may=()=>{
 let c={...base},serial=0,current=null,trail=[],last=null;
 const text=(k,title,max=48)=>inp(k,title,c[k],max);
 const pick=(k,title,list)=>sel(k,title,list,c[k]);
 main.innerHTML=bar('Dựng server và tìm nguyên nhân','Phòng mô phỏng Nginx hoặc Apache đứng trước ứng dụng. Bạn điều khiển listener, proxy, dịch vụ và từng yêu cầu. Bài có cấu hình thực chạy cục bộ ở mục Socket thật.')+
 `<div class="stack"><div class="card spread">${sel('case','Chọn ca thực hành',exercises.map(a=>a.slice(0,2)),'port')}
 <div class="row">${btn('blank','Dựng từ đầu')+btn('again','Khôi phục ca')+btn('test','Áp dụng & gửi','primary')}</div></div>
 <div class="work"><div class="stack"><section class="card stack" id="settings"></section><div class="card stack"><h2>Soạn cấu hình</h2>
 <p class="sub">Sửa bốn giá trị trong mẫu. Bộ đọc kiểm tra đúng cấu trúc giới hạn rồi đồng bộ vào biểu mẫu. Chỉ là đoạn cấu hình tham khảo, không thay tệp hệ thống.</p>
 <textarea id="conf" aria-label="Cấu hình proxy" rows="11" spellcheck="false"></textarea>
 <div class="row">${btn('loadConf','Đọc cấu hình & gửi','primary')+btn('regen','Lấy lại từ biểu mẫu')+btn('save','Tải đoạn .conf')}</div><div id="configError" role="status"></div></div></div>
 <div class="stack"><section class="card stack"><div class="spread"><h2>Phản hồi gần nhất</h2>${btn('test','Gửi lại','primary')}</div><div class="stack" id="result" role="status"></div></section>
 <section class="card stack"><h2>Tra Ray ID và ghép log</h2>
 <p>Mã trong bài là dữ liệu giả. Hãy sao phần trước dấu gạch ngang, lọc log rồi đối chiếu thêm giờ, host, URI và phương thức. So sánh nơi sinh lỗi với nơi trả phản hồi cuối.</p>
 <div class="row"><input id="raySearch" style="flex:1" placeholder="Ray ID hoặc mã yêu cầu" aria-label="Tìm Ray ID">${btn('ray','Dùng mã hiện tại')+btn('all','Tất cả')}</div><div id="rayLogs" class="stack"></div>
 <details><summary>Đọc Cf-Ray ngoài thực tế</summary>
 <p>Trong DevTools → Network, chọn đúng request → Response Headers → cf-ray. Lưu cả thời điểm và múi giờ. Hậu tố ba chữ như SIN nhận diện trung tâm dữ liệu, không cho biết mã lỗi hay IP người dùng. Khi đi qua Argo hoặc Tiered Caching, mã datacenter ở origin có thể khác phía client. Ray ID không được bảo đảm duy nhất.</p>
 <p>Nếu hệ thống có ghi header, tìm ở log edge, proxy rồi ứng dụng. Không thấy mã chưa chứng minh yêu cầu chưa đến vì log có thể thiếu, lấy mẫu hoặc dùng múi giờ khác. Mã 52x ở đây là ví dụ của Cloudflare. Không đăng công khai cookie hoặc token.</p>
 <p>Trong log_format của Nginx có thể ghi <code>$http_cf_ray</code>. Apache LogFormat hỗ trợ <code>%{CF-Ray}i</code>. Chỉ coi đây là dữ liệu đối chiếu.</p>
 <a href="https://developers.cloudflare.com/fundamentals/reference/http-headers/#cf-ray">Tài liệu Cf-Ray ↗</a></details>
 </section></div></div>
 <section class="card stack"><div class="spread"><h2>Nhận diện mã trạng thái</h2><input id="findCode" type="search" placeholder="Tìm 3xx, 502, timeout…" aria-label="Tìm mã"></div>
 <p>1xx báo tiến độ, 2xx thành công, 3xx yêu cầu xử lý tiếp hoặc dùng cache. 4xx nói về điều kiện phía yêu cầu, 5xx là lỗi phục vụ. Mã trạng thái tự nó chưa chỉ ra thiết bị nào có lỗi.</p><div id="codes" class="scroll"></div></section>
 <section class="card stack" id="quiz"></section></div>`;
 function settings(){
  $('settings').innerHTML=`<h2>1 · Ứng dụng gốc</h2><div class="pair">${text('appPort','Cổng app · 9000')+text('delay','Đợi byte đầu · ms')}</div>
   ${pick('state','Tiến trình',[['ready','Đang chạy'],['off','Dừng'],['crash','Lỗi xử lý'],['maintenance','Bảo trì']])}
   <div class="pair">${pick('policy','Quyền /menu',[['open','Công khai'],['login','Cần đăng nhập'],['deny','Từ chối']])+text('limit','Body tối đa · KiB')}</div>
   <h2>2 · Proxy ngược</h2><div class="pair">${pick('engine','Phần mềm',[['nginx','Nginx'],['apache','Apache HTTP Server']])+text('host','Tên site · may.test')}</div>
   <div class="pair">${text('listen','Cổng proxy · 8080')+text('up','Chuyển đến cổng app')}</div>
   <div class="pair">${text('seconds','Timeout · giây (thử 3)')+pick('redirect','Chuyển hướng',[['none','Tắt'],'301','302','307','308'])}</div>
   <p class="sub">Trong bài này, edge chờ proxy ở cổng 8080. Proxy chuyển tiếp Host. Hạn mức, chuyển hướng và quyền được mô phỏng riêng với đoạn .conf.</p>
   <h2>3 · Yêu cầu</h2><div class="pair">${text('site','Host')+text('path','URI')}</div>
   <div class="pair">${pick('method','Method',['GET','POST','PUT'])+text('body','Body · KiB')}</div>
   <div class="pair">${pick('login','Phiên',[['yes','Hợp lệ'],['no','Thiếu']])+pick('cond','If-None-Match',[['no','Không gửi'],['yes','Trùng ETag']])}</div>
   <div class="pair">${pick('quota','Hạn mức',[['no','Còn lượt'],['yes','Vượt mức']])+pick('edge','Edge → origin',[['ok','Thông suốt'],['drop','Kẹt kết nối'],['slow','Kẹt đọc'],['cert','Chứng chỉ sai']])}</div>
   ${btn('test','Áp dụng & gửi','primary')}<div id="settingMsg"></div>`;
  $('conf').value=config(c);$('configError').innerHTML=''
 }
 function read(){return Object.fromEntries(Object.keys(c).map(k=>[k,$(k).value.trim()]))}
 function log(){
  const s=$('raySearch').value.trim().toLowerCase().split('-')[0];
  const match=r=>r.toLowerCase().includes(s);
  const request=r=>r.match(/\breq\d+\b/)?.[0];
  const ids=new Set(trail.filter(match).map(request).filter(Boolean));
  const found=trail.filter(r=>match(r)||ids.has(request(r)));
  $('rayLogs').innerHTML=found.length?(s?tip('Ghép thêm dòng cùng X-Request-ID do proxy chuyển cho app. App có thể không ghi Cf-Ray.'):'')+code(found.join('\n\n')):tip('Không có dòng khớp. Kiểm tra mã và phạm vi lưu log.','bad')
 }
 function send(){
  const trial=read();
  try{validate(trial)}catch(e){
   $('result').innerHTML=tip(E(e.message)+' Chưa có request nào được gửi.','bad');$('settingMsg').innerHTML=tip(E(e.message),'bad');return
  }
  $('settingMsg').innerHTML='';c=trial;$('conf').value=config(c);$('configError').innerHTML='';
  const [status,where,reason,fix]=simulate(c);
  const ray='8bf4a1d2'+(++serial).toString(16).padStart(8,'0'),rid='req'+serial;
  const time=new Date().toISOString(),app=where==='app',proxy=where!=='edge',attempt=app||where==='connect';
  const proxyName=c.engine==='nginx'?'Nginx':'Apache';
  const from=where.startsWith('edge')?'CDN':app&&status!==504?'App':proxyName;
  const lines=[time+' CDN '+ray+'-SIN '+rid+' '+c.method+' '+c.site+c.path+' status='+status];
  if(proxy)lines.push(time+' '+proxyName+' '+ray+'-HKG '+rid+' :'+c.listen+' '+(attempt?'upstream=127.0.0.1:'+c.up:'upstream=-')+' '+(where==='edge-wait'?'pending':'status='+status)+' '+(app&&status!==504?'response forwarded':reason));
  if(app)lines.push(time+' App '+rid+' :'+c.appPort+' '+(status===504?'still running':'status='+status)+' t='+c.delay+'ms '+reason);
  trail=[...lines,...trail].slice(0,30);current=ray;$('raySearch').value='';log();
  const headers={301:'Location: https://may.test/menu',302:'Location: /menu',304:'ETag: "menu-v1"',307:'Location: /menu',308:'Location: https://may.test/menu',401:'WWW-Authenticate: Bearer',405:'Allow: GET',429:'Retry-After: 30',200:'Content-Type: application/json\r\nETag: "menu-v1"'};
  $('result').innerHTML=tip(`<h2>${status} · ${E(info(status)[1])}</h2><p>${E(info(status)[2])}</p>`,status>=400?'bad':status<300?'good':'')+
   `<div class="blockline"><span>Client</span><span>CDN</span><span>${proxy?proxyName:'Chưa tới proxy'}</span><span>${app?'App :'+E(c.appPort):'App chưa nhận'}</span></div>
   <p><b>Nơi sinh phản hồi trong bài · ${from}</b><br>${E(reason)}. ${last?'Lượt trước '+last+' → lượt này '+status+'.':''}</p>`+
   code(c.method+' '+c.path+' HTTP/1.1\nHost: '+c.site+'\n\nHTTP/1.1 '+status+' '+info(status)[1]+'\nCf-Ray: '+ray+'-SIN\nX-Request-ID: '+rid+(headers[status]?'\n'+headers[status]:'')+(status===200?'\n\n{"menu":["trà","cà phê"]}':''))+
   `<details><summary>Gợi ý xử lý và thử lại</summary><p>${E(fix)}</p></details>`;
  last=status
 }
 function setup(){
  c={...base,...exercises.find(x=>x[0]===$('case').value)[2]};settings();last=null;
  if($('case').value==='build'){$('result').innerHTML=tip('Bật app tại 9000. Đặt proxy nghe 8080, tên may.test, trỏ tới 9000, timeout 3 giây. Gửi GET /menu rồi kiểm tra cả ba dòng log.');return}
  send()
 }
 function table(){
  const q=$('findCode').value.toLowerCase().trim().replace(/^([1-5])xx$/,'$1');
  $('codes').innerHTML='<table><thead><tr><th>Mã</th><th>Ý nghĩa</th><th>Đọc gì tiếp?</th></tr></thead><tbody>'+codes.filter(t=>/^\d+$/.test(q)?String(t[0]).startsWith(q):t.join(' ').toLowerCase().includes(q)).map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')+'</tbody></table>'
 }
 main.onclick=e=>{
  const a=e.target.closest('button')?.dataset.b;
  if(a==='test')send();if(a==='again')setup();
  if(a==='blank'){$('case').value='build';setup()}
  if(a==='regen'){$('conf').value=config(read());$('configError').innerHTML=''}
  if(a==='loadConf'||a==='save'){
   try{
    const edited=readConfig($('conf').value,$('engine').value),newC={...read(),...edited};validate(newC);
    if(a==='save'){download(config(newC),newC.engine+'-lab.conf');return}
    c=newC;settings();send()
   }catch(err){$('configError').innerHTML=tip(E(err.message),'bad')}
  }
  if(a==='ray'||a==='all'){$('raySearch').value=a==='ray'?current||'':'';log()}
 };
 $('settings').onchange=e=>{if(e.target.id==='engine')$('conf').value=config(read())};
 $('case').onchange=setup;$('raySearch').oninput=log;$('findCode').oninput=table;
 setup();table();quiz('quiz',[
  ['App lắng nghe 9000 nhưng proxy gọi 9090 và bị từ chối. Mã dự kiến?',['403','502','504'],1,'Kết nối upstream bị từ chối ngay. 504 phù hợp với trường hợp chờ quá lâu.'],
  ['Một client gửi If-None-Match khớp tài nguyên. 304 yêu cầu làm gì?',['Dùng bản đã lưu','Đăng nhập lại','Chuyển sang URL mới'],0,'304 là kết quả kiểm tra điều kiện, không mang body mới.'],
  ['Mã Cf-Ray có đuôi SIN. Có suy ra nguyên nhân lỗi từ ba chữ đó không?',['Có','Không'],1,'Đây là mã trung tâm dữ liệu. Cần ghép log theo mã, thời điểm, host, URI và phương thức.']
 ])
};

views.web=()=>{
 let i=0,cache=false,turn=0,stages=[],alt=false;
 main.innerHTML=bar('Một vòng đời yêu cầu web','Theo một lần mở https://may.test/menu từ lúc tra tên tới khi trình duyệt dựng giao diện. Thử thay đổi phiên bản HTTP, đường qua cache và tình trạng đăng nhập.')+
 `<div class="stack"><section class="card stack"><div class="row">
 ${sel('httpVer','Trình duyệt ưu tiên',[['1','HTTP/1.1'],['2','HTTP/2'],['3','HTTP/3 qua Alt-Svc']],'3')}
 ${sel('cacheWay','Chính sách cache',[['no','no-store'],['hit','public, max-age=60'],['etag','no-cache + ETag']],'no')}
 ${sel('authWeb','Cookie phiên',[['yes','sid được gửi'],['no','Không có']])}
 ${sel('balance','Kho phiên',[['share','Chung A và B'],['local','Chỉ A']])}
 ${sel('nodeDown','Cụm backend',[['up','Cả A và B sẵn sàng'],['down','A nghỉ'],['both','Cả hai nghỉ']])}
 ${btn('again','Tải lại','primary')+btn('clear','Xóa cache & chạy lại')}
 </div><p class="sub">Mỗi lần tải lại là một kết nối mới. Hồ sơ đăng nhập được tải riêng qua /api/me và không lưu trong cache dùng chung. Sửa tùy chọn sẽ đặt lại lịch sử mô phỏng.</p>
 <p><a href="chuyen-sau.html#tls">Mở từng thông điệp TLS 1.3</a> · <a href="chuyen-sau.html#tab">Theo ba tab trên một kết nối</a></p><div id="webSummary"></div><div id="journey" class="pathrow"></div>
 <div class="pager">${btn('prev','← Lùi')+btn('next','Tiếp →','primary')+btn('last','Tới kết quả')}<input type="range" id="seek" aria-label="Chặng request" min="0"><span id="stepno"></span></div></section>
 <div class="split"><div class="stack"><section class="card stack" id="webRead"></section>
 <section class="card stack"><h2>Ba tài nguyên tải ra sao?</h2>
 <div id="waterfall"></div>
 <p class="sub">Độ dài thanh biểu diễn thời gian minh họa, không phải phép đo hiệu năng. HTTP/1.1 ở đây dùng một kết nối không pipelining. Trình duyệt thật có thể mở nhiều kết nối.</p></section></div>
 <section class="card stack"><h2>Nhật ký từ đầu tới cuối</h2><div id="webList" class="stack"></div></section></div>
 <section class="card stack" id="quiz"></section></div>`;
 function show(index){
  i=Math.max(0,Math.min(index,stages.length-1));
  $('seek').value=i;$('stepno').textContent=(i+1)+' / '+stages.length;
  const [point,title,why,raw]=stages[i];
  $('webRead').innerHTML=`<span class="tag">${point}</span><h2>${title}</h2><p>${why}</p>${code(raw)}`;
  $('webList').querySelectorAll('button').forEach((b,j)=>b.classList.toggle('chosen',j===i));
  $('journey').querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',b.dataset.station===point))
 }
 function run(){
  turn++;
  const version=$('httpVer').value,way=$('cacheWay').value,session=$('authWeb').value==='yes',shared=$('balance').value==='share',down=$('nodeDown').value;
  const h=version==='3'&&!alt?'2':version,quic=h==='3',hit=cache&&way==='hit',validate=cache&&way==='etag',node=down==='down'?'B':turn%2?'A':'B';
  const ok=down!=='both',allowed=session&&(node==='A'||shared),api=!ok?503:allowed?200:401;
  const proto='HTTP/'+(h==='1'?'1.1':h);
  stages=[];
  const add=(...args)=>stages.push(args);
  add('Trình duyệt','Phân tích URL','Scheme https, tên may.test và đường dẫn /menu. Sau khi đăng nhập ở A, cookie được gửi cho yêu cầu phù hợp theo host, path và thuộc tính.','https://may.test/menu\nĐích mặc định 443');
  if(hit)add('Trình duyệt','Tài liệu còn tươi','Giả định tải lại bình thường sau 5 giây. HTML còn hạn trong cache trình duyệt nên không cần GET /menu. API cá nhân vẫn cần gọi.','Cache-Control: public, max-age=60\nAge giả lập 5 giây');
  add('DNS','Tìm IP của CDN',turn===1?'Máy hỏi recursive resolver. Khi chưa có cache, resolver theo ủy quyền từ gốc, TLD đến authoritative server của zone giả trong phòng học.':'Còn bản ghi DNS trong mô hình, không cần lặp toàn bộ các lượt hỏi.','may.test.  60  IN  A  203.0.113.20\nTTL này tính theo giây');
  add('LAN','Chọn chặng kế','PC so subnet, tra ARP lấy MAC gateway. Switch chuyển trong VLAN. Ở router, header Ethernet được thay, TTL giảm, PAT đổi nguồn.','IP 192.168.1.11 → 203.0.113.20\nMAC đích = MAC gateway\nPAT 192.168.1.11:51514 → 203.0.113.2:40001');
  if(quic){
   add('CDN','QUIC và TLS 1.3','Trình duyệt đã học h3 qua Alt-Svc. QUIC chạy trên UDP và tích hợp bắt tay TLS, không có SYN của TCP. Mô hình giả định UDP tới được.','UDP → 443\nQUIC Initial · ClientHello, ALPN h3\nHandshake → 1-RTT');
  }else{
   add('CDN','Mở TCP','SYN và SYN, ACK xác nhận số thứ tự ban đầu. Cửa sổ nhận giới hạn lượng dữ liệu có thể gửi chưa được xác nhận.','TCP 51514 → 443  SYN seq=1000\n443 → 51514  SYN ACK seq=7000 ack=1001\n51514 → 443  ACK ack=7001');
   add('CDN','TLS 1.3 và ALPN','ClientHello đề nghị các giao thức. Sau ServerHello, phần tiếp theo của bắt tay được bảo vệ. Trình duyệt kiểm tra tên, chuỗi chứng chỉ và hạn. Phiên này kết thúc TLS ở CDN.','ClientHello · SNI may.test · ALPN đề nghị '+(h==='1'?'http/1.1':'h2, http/1.1')+'\nServerHello → EncryptedExtensions · ALPN đã chọn '+(h==='1'?'http/1.1':'h2')+'\nCertificate → CertificateVerify → Finished\nClient Finished');
  }
  if(!hit){
   add('CDN','Nhận yêu cầu tài liệu','Dữ liệu HTTP chỉ được đọc sau giải mã ở hai đầu kênh. Bên dưới là biểu diễn logic, HTTP/2 và HTTP/3 không gửi dòng văn bản như HTTP/1.1.',(h==='1'?'GET /menu HTTP/1.1\nHost: may.test':':method GET\n:scheme https\n:authority may.test\n:path /menu')+(validate?'\nIf-None-Match: "menu-v1"':''));
   if(!validate&&ok){
    add('Proxy','Tách kết nối','CDN chuyển yêu cầu tới origin qua kênh riêng. Reverse proxy chọn dịch vụ dựa trên host và URI. Tại đây proxy nối app bằng HTTP trong mạng thử.','CDN → reverse proxy (TLS riêng)\nproxy → App '+node+' (HTTP :9000)');
    add('Ứng dụng','Tạo HTML công khai','Ứng dụng đọc dữ liệu và dựng HTML. Bản công khai không chứa dữ liệu phiên riêng của người dùng.','<link rel="stylesheet" href="/app.css">\n<img src="/ly.svg">\n<script src="/app.js" defer></script>');
   }
   const status=validate?304:ok?200:503;
   add('CDN','Phản hồi '+status,validate?'Giả định CDN xác nhận ETag còn đúng. Trình duyệt dùng lại body cũ.':ok?'Trình duyệt nhận HTML và có thể học địa chỉ dịch vụ HTTP/3 cho lần tới.':'Không có backend sẵn sàng, proxy trả 503.',proto+' '+status+'\nCache-Control: '+(way==='hit'?'public, max-age=60':way==='etag'?'no-cache':'no-store')+(way==='etag'?'\nETag: "menu-v1"':'')+(version==='3'?'\nAlt-Svc: h3=":443"; ma=3600':''));
   if(version==='3')alt=true;
  }
  const loaded=hit||validate||ok;
  // Cùng một danh sách cho cả dòng sự kiện và biểu đồ trên kết nối mới.
  const assets=loaded?['app.css','ly.svg','app.js'].map((name,j)=>{
   const n=j+(hit?0:1);
   return {name,id:h==='1'?j+1:'ID '+(quic?4*n:2*n+1)};
  }):[];
  if(loaded){
   add('Trình duyệt','Tải CSS, JS và ảnh','Parser dựng DOM từ HTML và tìm tài nguyên. CSS xây CSSOM, script defer chờ HTML phân tích xong. JavaScript gọi API lấy thông tin riêng.',assets.map(a=>'GET /'+a.name+' · '+a.id).join('\n'));
   add('Proxy','Cân bằng tải tới '+(ok?node:'cụm lỗi'),'Bài giả định một node phục vụ API cho mỗi lượt. Load balancer bỏ qua node nghỉ. Phiên được tạo ở A, dữ liệu có thể ở kho dùng chung.','GET /api/me\n'+(session?'Cookie: sid=lab-demo':'Không có Cookie')+'\nCache-Control: no-store');
   add('Ứng dụng','API trả '+api,!ok?'Không có node để phục vụ.':!session?'Thiếu cookie phiên.':allowed?'Node đọc được phiên, trả dữ liệu của An.':'Node B không đọc được phiên cục bộ của A.',proto+' '+api+'\n'+(api===200?'{"user":"An"}':api===401?'{"error":"login required"}':'{"error":"unavailable"}'));
   add('Trình duyệt','Hiển thị và tương tác','Trình duyệt tính style, bố cục, vẽ rồi tổng hợp lớp. Một tài liệu 200 vẫn có thể hiển thị trạng thái đăng xuất nếu API trả 401.',api===200?'Quán Mây · Xin chào An':api===401?'Quán Mây · Đăng nhập':'Quán Mây · Tạm thời không tải được hồ sơ')
  }
  cache=loaded&&way!=='no';
  $('webSummary').innerHTML=tip(`<b>Lượt ${turn} · ${proto}</b> · ${hit?'HTML từ cache':validate?'HTML 304':loaded?'HTML 200':'HTML 503'}${loaded?' · API '+api:''}. ${version==='3'&&h==='2'?'Bấm Tải lại để thử h3 sau khi đã nhận Alt-Svc.':''}`,loaded&&api===200?'good':'bad');
  $('webList').innerHTML=stages.map((a,j)=>`<button data-step="${j}" class="spread"><span>${j+1}. ${a[1]}</span><small>${a[0]}</small></button>`).join('');
  $('journey').innerHTML=[...new Set(stages.map(a=>a[0]))].map(t=>`<button data-station="${t}">${t}</button>`).join('<span>→</span>');
  $('waterfall').innerHTML=!assets.length?tip('Không phát sinh yêu cầu tài nguyên. Trang lỗi 503 này không có CSS, ảnh hay JS riêng.'):
   tip('Chỉ vẽ ba tài nguyên tĩnh do CDN phục vụ, giả định chưa lưu chúng. '+(hit?'HTML lấy từ cache.':'Tài liệu đã dùng lượt đầu trên kết nối này.'))+assets.map(({name:n,id},j)=>`<div class="pair" style="grid-template-columns:80px 1fr;margin-bottom:6px"><b>${n}</b><span style="background:#edf3f2;border-radius:5px"><span style="display:block;background:#127969;color:white;text-align:center;border-radius:5px;width:${[31,44,25][j]}%;margin-left:${h==='1'?[0,31,75][j]:0}%">${id}</span></span></div>`).join('')+tip(h==='1'?'Một yêu cầu sau khi yêu cầu trước trả xong trong ví dụ tuần tự.':quic?'QUIC có các stream độc lập. Mất dữ liệu một stream không bắt buộc chặn việc giao dữ liệu đúng thứ tự ở stream khác.':'HTTP/2 ghép nhiều stream trên cùng TCP. Thiếu một đoạn TCP có thể làm các stream khác cùng phải chờ.');
  $('seek').max=stages.length-1;show(0)
 }
 const reset=()=>{turn=0;alt=false;cache=false;run()};
 $('seek').oninput=e=>show(+e.target.value);
 main.onchange=e=>{if(e.target.tagName==='SELECT')reset()};
 main.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {b:a,step,station}=b.dataset;
  if(step!==undefined)show(+step);if(station)show(stages.findIndex(t=>t[0]===station));
  if(a==='again')run();if(a==='clear')reset();if(a==='last')show(stages.length-1);if(a==='next')show(i+1);if(a==='prev')show(i-1)
 };
 if(new URLSearchParams(location.search).get('ca')==='may'){
  $('httpVer').value='2';$('nodeDown').value='down';$('balance').value='local';
  main.insertAdjacentHTML('afterbegin',tip('Ca liên phòng · Phiên của An tạo tại A. Đọc lần tải đầu rồi thử chuyển kho phiên sang dùng chung.'));
 }
 run();quiz('quiz',[
  ['Khi dùng HTTP/3, lớp vận chuyển nền của QUIC trong bài là gì?',['TCP','UDP','ARP'],1,'QUIC đảm nhiệm nhiều tính năng vận chuyển trên UDP.'],
  ['HTML 200 nhưng API 401. Kiểm tra gì trước?',['Thay dây','Cookie và kho phiên','Đổi MTU'],1,'API đã trả lời, nên kiểm tra thông tin xác thực và cách các backend chia sẻ trạng thái.']
 ])
};
})();
