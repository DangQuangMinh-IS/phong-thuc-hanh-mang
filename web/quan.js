// Cùng một giao diện cho mô phỏng ngoại tuyến và thí nghiệm HTTP trên 127.0.0.1.
const QuanMay = (() => {
  const dish = {mon:'ca-phe-sua',soLy:1,da:'vua'};
  const actions = [
    ['GET','Xem giá','Nhận một đối tượng JSON gồm tên món và giá. Không cần tải lại HTML.'],
    ['POST','Tạo đơn','Tạo một đơn mới. Đọc mã 201 và tìm đường dẫn mới ở Location. Gửi lại POST có thể tạo thêm một đơn.'],
    ['GET','Đọc đơn','Đọc đơn gần nhất bạn đã chọn. Quan sát id trong phản hồi và tên nút phục vụ.'],
    ['PATCH','Đổi số ly','Chỉ gửi trường soLy. Các trường còn lại được giữ nguyên theo quy ước của API này.'],
    ['PUT','Thay cả đơn','Thay toàn bộ dữ liệu có thể sửa của đơn bằng một ly ít đá. Gửi lại cùng yêu cầu vẫn để lại cùng trạng thái.'],
    ['HEAD','Chỉ xem header','Đọc thông tin như GET mà không tải phần thân phản hồi. Content-Length có thể cho biết kích thước nội dung mà GET sẽ trả.'],
    ['OPTIONS','Xem phương thức','Đọc trường Allow để biết API này hỗ trợ những phương thức nào tại đường dẫn của một đơn.'],
    ['DELETE','Xóa đơn','Xóa đúng đơn đang xem. Thành công trả 204, không có phần thân. Thử GET lại cùng đường dẫn.'],
    ['POST','Thử gửi 0 ly','Gửi dữ liệu sai quy tắc của quán để xem phản hồi 400.']
  ];
  const statusText = {200:'OK',201:'Created',204:'No Content',400:'Bad Request',404:'Not Found',405:'Method Not Allowed',500:'Internal Server Error',502:'Bad Gateway',503:'Service Unavailable'};
  const escape = text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const entry = (m, path, body)=>({m,path,body});
  function makeRequest(i, id, count) {
    const path='/api/don/'+id;
    if(i===0)return entry('GET','/api/mon');
    if(i===1)return entry('POST','/api/don',{...dish,soLy:count});
    if(i===3)return entry('PATCH',path,{soLy:count});
    if(i===4)return entry('PUT',path,{...dish,da:'it'});
    if(i===8)return entry('POST','/api/don',{...dish,soLy:0});
    return entry(actions[i][0],path);
  }

  function localAPI(state, i, req) {
    let node;
    for(let j=0;j<3;j++){
      const ix=state.cursor;
      state.cursor=(state.cursor+1)%3;
      if(state.active[ix]){node='ABC'[ix];break}
    }
    let status=200, obj, headers={};
    if(!node){
      status=503;obj={loi:'Không còn nút API đang nhận việc'};
    }else if(i===0)obj={ten:'Cà phê sữa',gia:35000};
    else if(i===1){
      status=201;
      obj={id:++state.last,...req.body};
      headers.Location='/api/don/'+obj.id;
      state.orders.set(obj.id,obj);
    }else if(i===8){
      status=400;obj={loi:'Cần mon, soLy từ 1 đến 9 và da'};
    }else if(i===6){
      status=204;headers.Allow='GET, HEAD, PUT, PATCH, DELETE, OPTIONS';
    }else if(!state.orders.has(state.id)){
      status=404;obj={loi:'Không tìm thấy đơn'};
    }else if(i===7){
      status=204;state.orders.delete(state.id);
    }else{
      obj=state.orders.get(state.id);
      if(i===3||i===4){
        obj=i===3?{...obj,...req.body}:{id:state.id,...req.body};
        state.orders.set(state.id,obj);
      }
    }
    if(node)headers['X-Node']=node;
    if(obj){
      headers['Content-Type']='application/json; charset=utf-8';
      headers['Content-Length']=new TextEncoder().encode(JSON.stringify(obj)).length;
    }
    return {status,headers,body:req.m==='HEAD'?undefined:obj};
  }

  async function realAPI({m,path,body}){
    const response=await fetch(path,{method:m,headers:body?{'Content-Type':'application/json'}:{},body:JSON.stringify(body)});
    const headers={};
    for(const key of ['Content-Type','Content-Length','Location','Allow','X-Node','X-Backend-Port']){
      if(response.headers.has(key)) headers[key]=response.headers.get(key);
    }
    const raw=await response.text();
    return {status:response.status,headers,body:raw?JSON.parse(raw):undefined};
  }

  function diagram(){
    return `<div class="may-chart">
      <div class="may-end"><b>Trình duyệt</b><span>gửi yêu cầu</span></div>
      <div class="may-arrow">→</div>
      <div class="may-end"><b>Chia tải</b><span>lần lượt</span></div>
      <div class="may-fork"><div class="may-nodes">${['A','B','C'].map((n,i)=>`
        <button data-node="${i}" aria-pressed="true" aria-label="Cho API ${n} nhận việc" type="button">
        <span class="may-led"></span><b>API ${n}</b><span class="may-traffic">0 lượt</span></button>`).join('')}</div></div>
      <div class="may-end may-store"><b>Kho chung</b><span>đơn hàng</span></div>
    </div>
    <div class="may-node-caption">Bấm A, B hoặc C để cho nút đó nghỉ hoặc nhận việc trở lại. Số lượt tính từ khi mở bài này.</div>`;
  }

  function mount(el, mode){
    const live=mode==='live', cluster=mode!=='http';
    const state={active:[true,true,true],cursor:0,hits:[0,0,0],last:0,id:1,orders:new Map(),history:[]};
    const root=el;
    root.classList.add('may-console');
    root.innerHTML=`
      <div class="may-head"><h2>${live?'Gửi yêu cầu đến quán':cluster?'Một địa chỉ, ba nơi xử lý':'Thử đặt một ly cà phê'}</h2>
      <span class="may-mode">${live?'HTTP thật · 4 cổng':'Mô phỏng ngoại tuyến'}</span></div>
      ${cluster?diagram():''}
      <div class="may-help">${cluster?'Bấm <b>POST Tạo đơn</b>, rồi <b>GET Đọc đơn</b> hai lần. Theo dõi nút nhận việc.':'Chọn <b>POST Tạo đơn</b>, đổi số ly rồi bấm <b>PATCH</b>. Dùng <b>GET Đọc đơn</b> để kiểm tra. Cuối cùng, xóa đơn và đọc lại.'}</div>
      <div class="may-actions">${actions.map(([m,name],i)=>`<button data-index="${i}" type="button"><strong>${m}</strong>${name}</button>`).join('')}</div>
      <div class="may-config"><label>Số ly cho POST / PATCH
      <select aria-label="Số ly">${Array.from({length:9},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label>
      <span data-current>Đường dẫn thử · /api/don/1</span></div>
      <div data-info aria-live="polite"></div>
      <div class="may-messages"><section><h3>Request · gửi đi</h3><pre data-request></pre></section>
      <section><h3>Response · nhận về</h3><pre data-response></pre></section></div>
      <div class="may-note">Chỉ hiện các header liên quan. Chữ X-Node là thông tin riêng của bài này. Dòng trống ngăn phần đầu và phần thân.</div>
      <div class="may-trace"><h3>Các lượt gần nhất</h3><ol data-log></ol></div>`;
    const q=sel=>root.querySelector(sel);
    const hold=b=>root.querySelectorAll('button,select').forEach(e=>e.disabled=b);
    const nodes=Array.from(root.querySelectorAll('[data-node]'));
    function paint(chosen=''){
      nodes.forEach((btn,i)=>{
        btn.setAttribute('aria-pressed',String(state.active[i]));
        btn.classList.toggle('may-chosen',chosen==='ABC'[i]);
        btn.querySelector('.may-traffic').textContent=(state.active[i]?'':'Nghỉ · ')+state.hits[i]+' lượt';
      });
    }
    function log(line){
      state.history.unshift(line);
      state.history=state.history.slice(0,5);
      q('[data-log]').innerHTML=state.history.map(s=>'<li>'+escape(s)+'</li>').join('');
    }
    function offline(){
      q('[data-info]').textContent='Không nối được phòng thực hành. Kiểm tra cửa sổ chạy chay-web.cmd rồi mở lại địa chỉ vừa in ra.';
    }
    async function toggle(i){
      const next=state.active.slice();
      next[i]=!next[i];
      hold(true);
      try{
        if(live){
          const r=await realAPI(entry('PUT','/_lab/noi-nhan',next));
          if(r.status!==200)throw Error();
        }
        state.active=next;
        paint();
        const label='Nút '+'ABC'[i]+(next[i]?' nhận việc trở lại.':' tạm nghỉ.');
        const message=label+(next.some(Boolean)?' Thử gửi GET tiếp theo.':' Không còn nút nào. Thử GET để xem mã lỗi.');
        q('[data-info]').textContent=message+' Bên dưới vẫn là cặp HTTP gần nhất.';
        log(label);
      }catch{offline()}finally{hold(false)}
    }
    async function send(i){
      hold(true);
      try{
        const req=makeRequest(i,state.id,Number(q('select').value));
        const r=live?await realAPI(req):localAPI(state,i,req);
        const name=r.headers['X-Node'];
        if(name&&'ABC'.includes(name))state.hits['ABC'.indexOf(name)]++;
        paint(name);
        if(r.status===201)state.id=r.body.id;
        if(live&&i===0){
          document.getElementById('gia').textContent=r.status===200?r.body.gia.toLocaleString('vi-VN')+' đ':'Chưa lấy được giá';
        }
        q('[data-current]').textContent='Đơn đang xem · /api/don/'+state.id;
        root.querySelectorAll('[data-index]').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.index)===i)));
        const body=req.body?JSON.stringify(req.body):'';
        const h=[req.m+' '+req.path+' HTTP/1.1','Host: '+(live?location.host:'may.test')];
        if(body)h.push('Content-Type: application/json','Content-Length: '+new TextEncoder().encode(body).length);
        q('[data-request]').textContent=h.join('\n')+'\n\n'+body;
        const code=r.status+' '+(statusText[r.status]||'');
        const head=Object.entries(r.headers).map(([key,val])=>key+': '+val);
        q('[data-response]').textContent=['HTTP/1.1 '+code,...head].join('\n')+'\n\n'+(r.body?JSON.stringify(r.body):'');
        let why=actions[i][2];
        if(r.status===404)why='Đơn này chưa được tạo hoặc đã xóa. Bấm POST Tạo đơn rồi đọc lại.';
        if(r.status===503)why='Bộ chia tải chưa có nút để chuyển yêu cầu. Bật lại một nút rồi gửi lại.';
        if(r.status===502)why='Bộ chia tải đã chọn nút nhưng không nhận được phản hồi hợp lệ.';
        if(req.m==='HEAD')why+=' HEAD luôn bỏ phần thân, kể cả khi báo lỗi.';
        q('[data-info]').innerHTML=`<b>${name?'Nút '+escape(name):'Web server'} · ${code}</b> ${why}`;
        log(req.m+' '+req.path+' → '+(name?'API '+name:'Web')+' → '+code);
      }catch{offline()}finally{hold(false)}
    }
    root.querySelectorAll('[data-index]').forEach(b=>b.addEventListener('click',()=>send(Number(b.dataset.index))));
    nodes.forEach((b,i)=>b.addEventListener('click',()=>toggle(i)));
    async function start(){
      if(live){
        // Đọc cấu hình hiện tại từ thuộc tính HTML do web server điền khi tải lại.
        const pattern=document.body.dataset.nodes;
        if(pattern)state.active=Array.from(pattern,x=>x==='1');
      }
      await send(0);
    }
    start();
  }
  return {mount};
})();
if(document.body.hasAttribute('data-quan'))QuanMay.mount(document.getElementById('quanLive'),'live');
