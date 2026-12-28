'use strict';
const Phien = (()=>{
 const modes=[
  ['shared','Kho phiên chung','A lưu hồ sơ phiên vào kho mà A, B và C đều đọc được. Trình duyệt chỉ giữ mã tra cứu.'],
  ['local','Phiên riêng từng nút','A ghi phiên vào bộ nhớ riêng. B nhận cùng mã từ trình duyệt nhưng tra trong bộ nhớ của B. So sánh lượt tới B với lượt trở lại A.'],
  ['jwt','JWT có chữ ký','A cấp JWT cho ứng dụng. Mỗi nút kiểm tra chữ ký và các điều kiện của token bằng cấu hình tin cậy chung.']
 ];
 const actions=[['A','login','1 · Đăng nhập ở A'],['B','me','2 · Xem tôi ở B'],['A','me','Xem tôi ở A'],['C','me','Xem tôi ở C'],['B','admin','Khu quản trị ở B'],['A','logout','Đăng xuất ở A']];
 const symbols=[
  '<rect x="9" y="7" width="66" height="43" rx="4" fill="#dceee8"/><rect x="14" y="12" width="56" height="33" rx="1"/><path d="M9 50 2 57H82L75 50Z" fill="#a0ccc0"/><circle cx="42" cy="23" r="6" fill="#ffcb84"/><path d="M30 40Q32 26 42 31Q52 26 54 40Z" fill="#2c8074"/>',
  '<rect x="12" y="10" width="60" height="44" rx="7" fill="#cee8fa"/><path d="M19 32H40L47 19H64M40 32H64M40 32L47 45H64" fill="none" stroke-width="3"/><circle cx="19" cy="32" r="4"/><circle cx="64" cy="19" r="3"/><circle cx="64" cy="32" r="3"/><circle cx="64" cy="45" r="3"/>',
  [6,24,42].map(y=>`<g transform="translate(10 ${y})"><rect width="64" height="16" rx="4" fill="#cde6e1"/><circle cx="54" cy="8" r="3" fill="#f7ba64"/><path d="M7 8h28M40 8h3"/></g>`).join(''),
  '<path d="M14 15V49A28 10 0 0 0 70 49V15" fill="#ffda9c"/><ellipse cx="42" cy="15" rx="28" ry="10" fill="#ffedcf"/><path d="M14 26a28 10 0 0 0 56 0M14 37a28 10 0 0 0 56 0" fill="none"/>',
  '<path d="M42 4Q61 13 68 13V31Q65 50 42 60Q19 50 16 31V13Q23 13 42 4Z" fill="#cde6e1"/><path d="m28 31 9 9 18-20" fill="none" stroke="#087160" stroke-width="5"/>'
 ];
 function stop(icon,title,line){
  return `<div class="id-stop"><svg aria-hidden="true" viewBox="0 0 84 64" stroke="#254845" stroke-linejoin="round" stroke-width="2" fill="white">${symbols[icon]}</svg><b>${title}</b><small>${line}</small></div>`;
 }
 function authLesson(){
  return '<h1>Đăng nhập ở A, vì sao B nhận ra bạn?</h1><p class="intro">Khi trình duyệt hỏi “Tôi là ai?”, nó gửi kèm thông tin chứng minh phiên đăng nhập. Thử đổi cách lưu phiên rồi gửi lại đúng yêu cầu đó cho B.</p><div id="authLab"></div>';
 }
 const learn=`
 <section class="panel pad stack"><h2>Điều gì xảy ra khi bạn bấm Đăng nhập?</h2>
 <div><p><b>1. Xác thực.</b> Một trang thật thường gửi thông tin đăng nhập qua HTTPS. Dịch vụ xác minh mật khẩu với bản băm được lưu hoặc dùng passkey, có thể yêu cầu thêm yếu tố thứ hai (MFA). Bài này giả định bước kiểm tra đó đã thành công cho An.</p>
 <p><b>2. Tạo phiên.</b> Máy chủ có thể lưu một bản ghi gồm người dùng, quyền và hạn dùng, rồi phát một mã ngẫu nhiên gọi là session ID. Một lựa chọn khác là phát token có chữ ký chứa các thông tin cần kiểm tra.</p>
 <p><b>3. Nhận diện ở lần sau.</b> HTTP không tự gắn danh tính với các lượt gửi. Mỗi yêu cầu cần mang bằng chứng phù hợp. Bộ chia tải chuyển tiếp bằng chứng tới B. IP có thể thay đổi hoặc được nhiều người dùng chung. Một kết nối TCP mới cũng không nhất thiết làm mất phiên.</p>
 <p><b>4. Phân quyền.</b> B kiểm tra thao tác cụ thể. Có phiên hợp lệ cho phép An xem hồ sơ mình, nhưng không tự cho An quyền quản trị. Trong ví dụ này, 401 là chưa có bằng chứng hợp lệ, 403 là đã nhận diện và thiếu quyền. Hệ thống có thể ghi nhật ký ai đã làm gì. Ba chức năng xác thực, phân quyền và ghi nhận được gọi là AAA.</p></div>
 </section>
 <section class="panel pad stack"><h2>Cookie, session, token và JWT</h2>
 <div class="id-flow"><div><b>Cookie · Cách lưu và gửi</b>Máy chủ gửi Set-Cookie. Trình duyệt lưu cặp tên và giá trị, rồi tự gửi Cookie khi các điều kiện khớp.</div><div><b>Session · Trạng thái</b>Mối liên hệ giữa các lượt truy cập của một người dùng trong một khoảng thời gian. Hồ sơ phiên có thể nằm trong RAM hoặc một kho dùng chung.</div><div><b>Token · Bằng chứng</b>Chuỗi đại diện cho danh tính hoặc quyền truy cập. Có thể là mã ngẫu nhiên để tra cứu, cũng có thể có cấu trúc như JWT.</div></div>
 <p>Mã phiên cũng là một loại token. Một cookie có thể chứa mã phiên, JWT hoặc chỉ là sở thích ngôn ngữ. JWT cũng có thể đi trong header Authorization. <b>Nội dung</b>, <b>nơi lưu</b> và <b>cách gửi</b> là ba lựa chọn riêng.</p>
 <details open><summary>Nhìn vào ba phần của JWT được ký</summary><div class="id-flow"><div><b>Header</b><code>alg · HS256</code><p>Thông tin định dạng. Máy nhận phải giới hạn thuật toán theo cấu hình tin cậy.</p></div><div><b>Payload</b><code>sub · demo-an</code><p>Các trường mô tả chủ thể, bên cấp (iss), bên nhận (aud), thời điểm cấp (iat) và hết hạn (exp).</p></div><div><b>Chữ ký / MAC</b><p>Cho phép máy nhận kiểm tra tính toàn vẹn và nguồn phát hành trong miền tin cậy.</p></div></div>
 <p>Ba phần được ghép bằng dấu chấm trong JWT ký dạng gọn. Có thể đọc phần dữ liệu đã mã hóa biểu diễn Base64url. Kiểm tra chữ ký là bước khác với đọc nội dung. Không đặt mật khẩu hoặc dữ liệu bí mật ở đó. Có cả JWT được mã hóa bảo mật, bài này dùng JWT ký.</p>
 <p>Trong phòng thực hành, ba nút dùng cùng bí mật HS256 tạo khi khởi động, nên nút kiểm tra cũng có khả năng ký. Với chữ ký bất đối xứng, dịch vụ phát hành có thể giữ khóa riêng và cấp khóa công khai cho các API chỉ cần xác minh. Dù theo cách nào, B còn phải kiểm tra bên cấp, đối tượng nhận, hạn và quyền.</p></details>
 <details><summary>Vì sao cookie tự gửi? Xóa cookie có phải đăng xuất?</summary>
 <p>Domain và Path giới hạn phạm vi gửi, cùng các điều kiện như Secure và SameSite. Nếu bỏ Domain, cookie chỉ dành cho đúng host. Số cổng không cô lập cookie. Cookie HttpOnly không cho mã JavaScript trong trang đọc trực tiếp, nhưng trình duyệt vẫn có thể gửi nó trong yêu cầu. Secure giới hạn gửi qua kết nối bảo mật với ngoại lệ môi trường cục bộ. SameSite giới hạn gửi trong ngữ cảnh khác site.</p>
 <p>Max-Age đặt tuổi thọ phía trình duyệt. Một cookie không đặt tuổi thọ thường được gọi là session cookie. Nó khác phiên trên server. Đăng xuất an toàn với phiên lưu ở server cần hủy phiên tại server và yêu cầu trình duyệt xóa cookie. Ứng dụng thật còn cần phòng CSRF và XSS, xoay mã khi đăng nhập và giới hạn thời gian phiên.</p></details>
 <details><summary>Phiên bám nút, token làm mới, OAuth và đăng nhập một lần</summary>
 <p><b>Sticky session.</b> Bộ chia tải cố đưa cùng khách về A. Thử chế độ phiên riêng rồi chọn A thay vì B. Nếu A ngừng hoạt động, B vẫn thiếu bản ghi. Kho chung giải quyết vấn đề này nhưng phải được bảo vệ và có phương án dự phòng.</p>
 <p><b>Access token</b> cấp quyền gọi API trong một thời gian. <b>Refresh token</b> được gửi tới dịch vụ cấp token để xin access token mới, không nên chuyển tới mọi API. Với Bearer, ai có token hợp lệ có thể dùng quyền của nó. Đăng xuất xóa JWT khỏi bộ nhớ ứng dụng trong bài này. Bản JWT đã cấp có thể vẫn hợp lệ đến khi hết hạn nếu không có thu hồi. Muốn vô hiệu hóa sớm cần cơ chế như kiểm tra trạng thái hoặc danh sách thu hồi.</p>
 <p><b>OAuth 2.0</b> là khung ủy quyền, <b>OpenID Connect</b> bổ sung danh tính và ID token. ID token dành cho ứng dụng đăng nhập, access token dành cho API. <b>SSO</b> cho phép dùng phiên ở nhà cung cấp danh tính để đăng nhập nhiều ứng dụng. Mỗi ứng dụng vẫn có thể tạo phiên riêng.</p></details>
 </section>
 <details><summary>Đối chiếu với Network+ và tài liệu kỹ thuật</summary>
 <p>Trọng tâm Network+ là AAA, MFA, SSO, quyền tối thiểu, bảo vệ kênh và các chức năng mạng. Chi tiết JWT là phần mở rộng về web.</p>
 <p><a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies">Cookie trong trình duyệt</a> · <a href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">Quản lý phiên theo OWASP</a> · <a href="https://www.rfc-editor.org/rfc/rfc7519.html">JWT</a> · <a href="https://www.rfc-editor.org/rfc/rfc8725.html">Kiểm tra JWT</a> · <a href="https://www.rfc-editor.org/rfc/rfc6750.html">Bearer token</a> · <a href="https://www.rfc-editor.org/rfc/rfc9700.html">OAuth</a></p></details>`;
 function mount(root,live=false){
  const prefix=live?document.body.dataset.auth:'/_phien/demo/';
  const get=s=>root.querySelector(s);
  let selected=0,busy=false,token='',offset=0;
  const sims=modes.map(()=>({until:0,received:false}));
  const log=[];
  root.classList.add('idlab');
  root.innerHTML=`<section class="panel pad stack">
   <div class="flex between"><h2>An · Tài khoản học viên</h2><span class="tag">${live?'Thực hành trên máy':'Mô phỏng ngoại tuyến'}</span></div>
   <div class="id-options">${modes.map((a,i)=>`<button data-mode="${i}">${a[1]}</button>`).join('')}</div>
   <p data-model></p>
   <div class="id-hops"></div>
   <div class="id-actions">${actions.map((a,i)=>`<button data-op="${i}">${a[2]}</button>`).join('')}</div>
   <div class="flex between">${live?'<label><input type="checkbox" id="shortTTL"> Phiên mới chỉ có hạn 10 giây</label>':'<button data-jump>Cho đồng hồ tiến 6 phút</button>'}<small>Hạn mặc định 5 phút · Ba chế độ độc lập</small></div>
   <div class="id-message notice" aria-live="polite"></div>
   <div class="record"><div><h3>Request · trình duyệt gửi</h3><pre data-in></pre></div><div><h3>Response · máy chủ trả</h3><pre data-out></pre></div></div>
   <div data-claims hidden><h3></h3><pre></pre><small>iss là bên cấp, aud là API được nhận, sub là mã người dùng. iat và exp tính bằng giây theo thời gian Unix. Dữ liệu hiển thị là các trường mẫu đã được chấp nhận ở lượt này.</small></div>
   <small>Thông điệp rút gọn. Mã bí mật và phần định danh đường dẫn đã ẩn. Nút A, B hoặc C trong đường dẫn giúp bạn chủ động chọn nơi nhận thay cho vòng chia tải.</small>
   <details open><summary>Lịch sử 6 lượt gần nhất</summary><ul class="log-rows"></ul></details>
   </section>
   ${live?'':NoiBai.download}<div class="notice">${live?'Mở F12 → Network, rồi bấm Đăng nhập ở A và Xem tôi ở B.':'Để quan sát HTTP thật, nhấp đúp <code>chay-dang-nhap.cmd</code> trong thư mục bài học. Mở F12 → Network trước khi đăng nhập.'} Tìm <b>Set-Cookie</b> ở phản hồi login và <b>Cookie</b> ở yêu cầu me. Trong chế độ JWT, tìm <b>Authorization</b>. Xem <b>X-Node</b> và <b>X-Backend-Port</b>. Đừng chia sẻ giá trị cookie hay token.</div>
   <p class="muted">Phòng thực hành dùng HTTP trên 127.0.0.1, cookie HttpOnly, SameSite=Strict, đường dẫn riêng và không đặt Secure. Chỉ dùng nhân vật hư cấu. Khi triển khai thật, dùng HTTPS và cookie Secure. A, B và C ở các cổng khác nhau của cùng một máy. Không có mật khẩu thật hay thao tác với tài khoản của bạn.</p>${learn}`;
  function figure(node='',seen=false){
    const jwt=selected===2;
    const title=jwt?'Kiểm tra JWT':selected?'Kho tại '+(node||'từng nút'):'Kho chung';
    const line=jwt?'Chữ ký + điều kiện':selected?'A, B, C độc lập':'A, B, C cùng đọc';
    get('.id-hops').innerHTML=[
      stop(0,'Trình duyệt',seen?(jwt?'Gửi Bearer':'Gửi cookie'):'Máy của An'),
      stop(1,'Chia tải',node?'Đến '+node:'Một địa chỉ web'),
      stop(2,'Server '+(node||'A / B / C'),node?'Đang xử lý':'Đợi yêu cầu'),
      stop(jwt?4:3,title,line)].join('<div class="id-wire">'+(node?'<i></i>':'')+'</div>');
  }
  function feedback(title,reason,warn=false){
   const msg=get('.id-message');msg.className='id-message '+(warn?'tip':'notice');
   const b=document.createElement('strong');b.textContent=title;msg.replaceChildren(b,document.createTextNode(reason))
  }
  function track(text){
   log.unshift(text);log.splice(6);
   get('.log-rows').replaceChildren(...log.map(row=>{const li=document.createElement('li');li.textContent=row;return li}))
  }
  function next(i){
   root.querySelectorAll('[data-op]').forEach((e,k)=>e.dataset.next=String(k===i))
  }
  function choose(i){
   selected=i;
   root.querySelectorAll('[data-mode]').forEach((e,k)=>e.setAttribute('aria-pressed',k===i));
   get('[data-model]').textContent=modes[i][2];
   get('[data-in]').textContent='Chưa gửi yêu cầu';
   get('[data-out]').textContent='Đang chờ';
   get('[data-claims]').hidden=true;
   feedback('Bắt đầu ở A rồi chuyển sang B.','Dự đoán B sẽ trả 200 hay 401. Đổi chế độ để so sánh.');figure();next(0);
  }
  function simulated(op,node){
   const s=sims[selected],now=Date.now()+offset,jwt=selected===2;
   const seen=s.received&&(jwt||s.until>now);
   let status=200;
   if(op==='login'){s.received=true;s.until=now+300000}
   else if(op==='logout'){s.received=false;s.until=0}
   else if(!seen||s.until<=now||(selected===1&&node!=='A'))status=401;
   else if(op==='admin')status=403;
   const exp=Math.floor(s.until/1000);
   const verified=jwt&&op==='me'&&status===200?{iss:'quan-may-lab',aud:'quan-may-api',sub:'demo-an',iat:exp-300,exp,role:'student'}:null;
   return {status,seen,expired:jwt&&seen&&s.until<=now,ttl:300,verified};
  }
  async function send(i){
   if(busy)return;
   get('[data-claims]').hidden=true;
   busy=true;root.querySelectorAll('button').forEach(b=>b.disabled=true);
   const [node,op]=actions[i],mode=modes[selected][0],jwt=mode==='jwt',login=op==='login',logout=op==='logout';
   const method=login||logout?'POST':'GET';
   try{
    let result;
    if(live){
     const headers={};
     if(jwt&&token&&!login)headers.Authorization='Bearer '+token;
     if(method==='POST')headers['Content-Type']='application/json';
     const body=login?{demo:'an',short:get('#shortTTL').checked}:{};
     const r=await fetch(prefix+mode+'/'+node+'/'+op,{method,headers,body:method==='POST'?JSON.stringify(body):undefined,credentials:'same-origin',cache:'no-store'});
     const obj=await r.json();
     if(jwt&&login&&r.ok)token=obj.access_token;
     if(jwt&&logout&&r.ok)token='';
     result={status:r.status,seen:['Cookie','Authorization'].includes(r.headers.get('X-Lab-Credential')),port:r.headers.get('X-Backend-Port'),ttl:obj.ttl,expired:obj.ketQua==='JWT hết hạn',verified:obj.verified};
    }else result=simulated(op,node);
    const {status,seen,expired,ttl,port}=result;
    if(result.verified){
     const v=result.verified;
     get('[data-claims]').hidden=false;
     get('[data-claims] h3').textContent=(live?'':'Mô phỏng · ')+node+' đã xác minh JWT · thời hạn '+(v.exp-v.iat)+' giây';
     get('[data-claims] pre').textContent=JSON.stringify(v,null,2);
    }
    let why,body,more='';
    if(status===503){
     why='Nút đang nghỉ. Quay về Quán Mây, bật nút lên rồi thử lại.';body='Dịch vụ đang nghỉ';
    }else if(status===401){
     why=expired?'Token vẫn được gửi nhưng đã quá hạn. Đăng nhập lại để có token mới.':!seen?'Không có thông tin đăng nhập hợp lệ gửi kèm. Có thể chưa đăng nhập, đã đăng xuất hoặc cookie đã hết hạn.':selected===1?'Bằng chứng đã đến '+node+', nhưng phiên của An nằm riêng ở A. Thử Xem tôi ở A, rồi đổi sang kho chung.':'Không có phiên hoặc token hợp lệ. Hãy đăng nhập lại.';
     body='Cần xác thực';
    }else if(status===403){
     why='B biết người dùng là An. An chỉ có quyền học viên nên B từ chối chức năng quản trị.';body='Thiếu quyền quản trị';
    }else if(status!==200){
     why='Không hoàn thành yêu cầu. Mở lại trang từ cửa sổ đang chạy phòng thực hành.';body='Lỗi dịch vụ';
    }else if(login){
     why=jwt?'A phát JWT đã ký. Ứng dụng giữ JWT trong bộ nhớ và thêm vào lượt tiếp theo.':'A tạo phiên '+(selected?'trong RAM riêng của A':'trong kho dùng chung')+' và gửi mã phiên cho trình duyệt. Bây giờ chọn Xem tôi ở B.';
     if(!jwt)more='\nSet-Cookie: may_sid=•••; HttpOnly;\nSameSite=Strict; Max-Age='+ttl+'; Path=…/'+mode+'/';
     body=jwt?'{"access_token":"•••.•••.•••","ttl":'+ttl+'}':'{"ten":"An","ttl":'+ttl+'}';
    }else if(logout){
     why=jwt?'Ứng dụng đã bỏ token trong bộ nhớ. Token đã cấp không tự bị thu hồi tại mọi máy chủ.':'A hủy mục phiên và yêu cầu trình duyệt xóa cookie. Thử đọc hồ sơ lần nữa.';
     if(!jwt)more='\nSet-Cookie: may_sid=; Max-Age=0; Path=…/'+mode+'/';
     body='Đã đăng xuất';
    }else{
     why=jwt?node+' xác minh chữ ký, bên cấp, bên nhận, hạn và chủ thể trước khi trả hồ sơ. Không cần tra phiên ở A.':node+' tra mã phiên trong '+(selected?'RAM riêng của A':'kho chung')+' và tìm thấy hồ sơ An.';
     body='{"ten":"An","role":"student"}';
    }
    figure(node,seen);
    get('[data-in]').textContent=method+' /…/'+mode+'/'+node+'/'+op+' HTTP/1.1'+(seen?(jwt?'\nAuthorization: Bearer •••.•••.•••':'\nCookie: may_sid=•••'):'\n(không kèm mã đăng nhập)')+(login?'\n\n{"demo":"an"}':'');
    get('[data-out]').textContent='HTTP/1.1 '+status+(status!==503?'\nX-Node: '+node:'')+(port?'\nX-Backend-Port: '+port:'')+more+'\n\n'+body;
    feedback(node+' · '+status+' · '+(status===401?'Chưa xác thực':status===403?'Không đủ quyền':status!==200?'Không phục vụ':logout?'Đã đăng xuất':'Người dùng An'),why,status!==200);
    track(modes[selected][1]+' · '+method+' /'+op+' → '+node+' → '+status);
    next(login&&status===200?1:status===401&&seen&&selected===1?2:logout||status===401?0:-1);
   }catch{
    feedback('Không liên lạc được máy chủ.','Kiểm tra cửa sổ chạy lab, mở lại đúng địa chỉ được in ra.',true);
   }finally{
    busy=false;root.querySelectorAll('button').forEach(b=>b.disabled=false);
   }
  }
  root.querySelectorAll('[data-mode]').forEach((e,i)=>e.onclick=()=>choose(i));
  root.querySelectorAll('[data-op]').forEach((e,i)=>e.onclick=()=>send(i));
  if(!live)get('[data-jump]').onclick=()=>{offset+=360000;feedback('Đã tiến 6 phút trong mô phỏng.','Hãy xem tôi ở B một lần nữa. Cookie quá hạn không còn được gửi. JWT cũ trong bộ nhớ vẫn có thể được gửi nhưng sẽ bị từ chối.');next(1)};
  choose(0);
 }
 return {mount,authLesson};
})();
if(document.body.hasAttribute('data-auth'))Phien.mount(document.getElementById('authLab'),true);
