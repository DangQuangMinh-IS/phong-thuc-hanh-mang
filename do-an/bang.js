'use strict';
(()=>{
 const {nodes,cases,actions,run,grade}=QuanMayLab;
 const $=id=>document.getElementById(id),num=x=>String(x).padStart(2,'0');
 const pos={pc:[1,1],ap:[3,1],sw:[5,1],gw:[7,1],dns:[9,1],
  fw:[7,3],edge:[5,3],waf:[3,3],lb:[1,3],
  na:[1,5],a:[3,5],cache:[5,5],b:[7,5],nb:[9,5],
  db:[5,7],backup:[3,7],rep:[7,7]};
 const edges=['pc ap','ap sw','sw gw','gw dns','gw fw','fw edge','edge waf','waf lb','lb na','lb nb 1,4 9,4','na a','nb b','a cache','b cache','a db 3,6 5,6','b db 7,6 5,6','db rep','db backup'];
 // Mỗi ca có tối đa ba mốc đạt. Hai tab chấm đồng thời không thể
 // ghi đè điểm cao hơn, kể cả khi cùng làm một ca.
 const scoreKey=(id,total)=>'may.incidents.2.'+id+'.'+total;
 function previousScores(){
  try{return JSON.parse(TienDo.read('may.incidents.1'))||{}}
  catch{return {}}
 }
 function highScore(id,prior){
  return [10,9,8].find(value=>prior[id]===value||TienDo.read(scoreKey(id,value))==='1');
 }
 let c,n,before,after,current,i,timer;
 function nav(){
  const prior=previousScores();
  const scores=cases.map(x=>highScore(x.id,prior));
  const count=scores.filter(Boolean).length;
  $('best').textContent=count+' / 12 ca đạt'+(count===12?' · Đã hoàn thành đồ án':'');
  document.querySelector('nav').innerHTML=cases.map((x,j)=>`<a href="#${x.id}" ${n===j?'aria-current="page"':''}><span>${num(j+1)}</span>${x.name}${scores[j]?' ✓':''}</a>`).join('');
  const status=$('savedNotice');
  if(!status)return;
  const best=scores[n];
  const here=best?'Điểm đạt cao nhất của ca này · '+best+'/10. ':'';
  const legacy=best&&prior[c.id]===best&&!TienDo.read(scoreKey(c.id,best));
  status.textContent=here+(legacy?'Điểm này được giữ từ trước khi đổi cách chấm. ':'')+
   (TienDo.available?'Tiến độ lưu trên trình duyệt này.':'Trình duyệt chặn lưu. Thay đổi chỉ giữ khi tab còn mở.');
 }
 TienDo.watch('may.incidents.',nav);
 function map(){
  const lines=edges.map(edge=>{
   const [a,b,...via]=edge.split(' ');
   return `<path data-line="${a} ${b}" d="M${[pos[a],...via,pos[b]].map(v=>String(v).split(',').map(x=>100*x).join(',')).join(' L')}"/>`;
  }).join('');
  return `<svg aria-hidden="true" viewBox="0 0 1000 800" preserveAspectRatio="none">${lines}</svg>`+
   Object.entries(pos).map(([k,[x,y]])=>`<button data-node="${k}" style="left:${10*x}%;top:${12.5*y}%" title="${nodes[k][2]}">
    <svg viewBox="-60 -52 120 104" aria-hidden="true">${networkDevice(nodes[k][1])}</svg>${nodes[k][0]}</button>`).join('');
 }
 function stop(){clearInterval(timer);timer=null;if($('auto'))$('auto').textContent='▷ Tự chạy'}
 function show(index){
  const {events,trace,elapsed,status,detail}=current;
  i=Math.min(events.length-1,Math.max(0,index));
  const event=events[i],seen=events.slice(0,i+1),last=i===events.length-1;
  if(last)stop();
  $('prev').disabled=i===0;
  $('next').textContent=last?'↻ Xem lại':'Tiếp →';
  $('meter').textContent='Bước '+num(i+1)+' / '+events.length;
  $('meta').textContent=trace+(event.rid?' / '+event.rid:'')+' · +'+event.at+' ms';
  $('jump').value=i;
  $('map').querySelectorAll('button').forEach(btn=>{
   const k=btn.dataset.node;
   btn.setAttribute('aria-pressed',k===event.node);
   const latest=seen.findLast(x=>x.node===k);
   btn.className=latest?(latest.bad?'fault':'past'):'';
  });
  $('map').querySelectorAll('[data-line]').forEach(line=>{
    const ends=line.dataset.line.split(' ');
    line.classList.toggle('live',ends.includes(event.node)&&ends.every(node=>seen.some(x=>x.node===node)));
  });
  $('story').innerHTML=`<div><div class="eyebrow">${nodes[event.node][0]} · ${current===before?'Trước sửa':'Sau thử'}</div>
   <h2>${event.tag}</h2><p>${event.text}</p></div>
   <div class="readout"><div><b>Lượt này</b><span>+${event.ms} ms</span></div>
   <div><b>Đã qua</b><span>${event.at} / ${elapsed} ms</span></div>
   <div><b>Kết quả</b><span>${last?status:'Đang theo dõi'}</span></div></div>`;
  $('inspect').textContent=nodes[event.node][0]+' · '+nodes[event.node][2];
  $('events').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  $('caseState').textContent=last?detail:'Chọn thiết bị để soi log. Nét cam chỉ mốc bất thường, có thể là hệ quả của lỗi khác.';
 }
 function select(result,last=false){
   stop();current=result;
   $('pre').setAttribute('aria-pressed',current===before);
   $('post').disabled=!after;$('post').setAttribute('aria-pressed',current===after);
   $('jump').innerHTML=result.events.map((e,j)=>`<option value="${j}">${num(j+1)} · ${nodes[e.node][0]} · ${e.tag}</option>`).join('');
   $('events').innerHTML=result.events.map((e,j)=>`<button class="${e.bad?'issue':''}" data-at="${j}">
    <small>${e.at} ms</small><b>${nodes[e.node][0]}</b><span>${e.rid?'#'+e.rid+' · ':''}${e.tag} · ${e.text}</span></button>`).join('');
   show(last?result.events.length-1:0);
 }
 function inspect(k){
   stop();
   const logs=current.events.map((e,j)=>({...e,j})).filter(e=>e.node===k);
   if(logs.length)show(logs.at(-1).j);
   if(!logs.length)$('map').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.node===k));
   $('inspect').innerHTML=`<b>${nodes[k][0]}</b> · ${nodes[k][2]}${logs.map(e=>`<p>+${e.at} ms · ${e.text}</p>`).join('')||'<p>Không có sự kiện của nút này trong vết đang xem.</p>'}`;
 }
 const options=items=>'<option value="">Chọn…</option>'+items.map(([k,t])=>`<option value="${k}">${t}</option>`).join('');
 function rotate(rows,offset){const i=offset%rows.length;return rows.slice(i).concat(rows.slice(0,i))}
 function render(){
   stop();
   n=Math.max(0,cases.findIndex(x=>x.id===location.hash.slice(1)));
   c=cases[n];before=run(c);after=null;
   document.title=c.name+' • Đồ án Quán Mây';
   const picks=rotate([c.fix,...c.other],n+1),causes=rotate(c.causes,n+2);
   const rollback=rotate([['safe',c.id==='restore'?'Giữ bản cũ, kiểm tra DB tách biệt trước khi chuyển':'Lưu cấu hình hiện tại, thử có giới hạn, hoàn tác nếu xấu hơn'],['skip','Thay nhiều thành phần rồi chỉ kiểm tra trang chủ'],['force','Ghi đè trạng thái trước khi xác minh']],n);
   $('main').innerHTML=`<div class="eyebrow">Đồ án Quán Mây · Ca ${num(n+1)} / 12</div>
   <h1>${c.name}</h1><p class="intro">${c.problem}</p>
   <div class="stack">
   <section class="panel">
   <div class="keys" id="modes"><button id="pre">Trước sửa</button><button id="post">Sau thử</button>
   <button id="last">Xem kết quả</button><a href="#nhat-ky" id="read">Đọc log ↓</a></div>
   <div class="scene">
    <div class="sceneTop"><span class="url" id="meta"></span><span id="meter" class="micro"></span></div>
    <div id="map"></div><div id="inspect"></div>
   </div>
   <div class="controls flex"><button id="prev">← Lùi</button><button id="auto">▷ Tự chạy</button><select id="jump" aria-label="Tới sự kiện"></select><button class="primary" id="next">Tiếp →</button></div>
   <div class="pad story" id="story" aria-live="polite"></div>
   <div class="bar" id="caseState"></div>
   </section>
   <details id="nhat-ky"><summary>Nhật ký và thứ tự sự kiện · chọn để xem trên sơ đồ</summary><div id="events"></div></details>
   <details><summary>Cách đọc sơ đồ và phạm vi bài</summary>
   <p>An ở VLAN 10 của công ty. GW chuyển truy vấn tới DNS nội bộ. Với HTTPS, GW dịch nguồn, firewall xét TCP, CDN kết thúc TLS. Menu được lưu ở biên. API đi tiếp qua WAF, LB và một trong hai cặp Nginx, API. Redis giữ phiên chung. DB chính đồng bộ sang replica, còn ảnh sao lưu tách riêng.</p>
   <p>Đường nối chỉ quan hệ logic. Các bước gồm cả log đối chiếu bên ngoài yêu cầu, có thể gộp lượt đi và về. Mã MAY gắn cả ca để đối chiếu, không nằm trong gói DHCP. Hậu tố A/B phân biệt lượt trước và sau thử. Hai lần gửi đơn có thêm số 01, 02.</p>
   <p>Đây là mô phỏng, không gọi máy thật. Các mốc ms là thời gian minh họa cộng dồn của vết, kể cả các phép đo phụ. Thời gian đồng hồ DNS và mốc phục hồi tính riêng. Mỗi lần thử dựng lại cùng dữ liệu ban đầu và áp đúng một thay đổi.</p></details>
   <form class="panel pad stack lab-form" id="report">
    <div><div class="eyebrow">Biên bản xử lý · 10 điểm</div><h2>Khoanh vùng trước khi sửa</h2>
    <p>Cần ít nhất 8/10 điểm, đúng cả hai dữ kiện trước sửa ở mục 3a, 3b và kiểm chứng thành công ở mục 5. Nhập số không kèm đơn vị. Hoàn tất cả 12 ca, gồm phục hồi dữ liệu, để đạt đồ án.</p></div>
    <div class="split"><label>1 · Nút ghi nhận vấn đề trong log<select name="node">${options(Object.entries(nodes).map(([k,[label]])=>[k,label]))}</select></label>
    <label>2 · Nhận định phù hợp<select name="cause">${options(causes.map(x=>[x,x]))}</select></label></div>
    <div class="split"><label>3a · ${c.evidence[0]}<input name="first" maxlength="40"></label><label>3b · ${c.evidence[2]}<input name="second" maxlength="40"></label></div>
    <div class="split"><label>4a · Can thiệp<select name="action">${options(picks.map(k=>[k,actions[k]]))}</select></label>
    <label>4b · Phương án quay lui<select name="rollback">${options(rollback)}</select></label></div>
    <div class="keys"><button type="button" class="primary" id="apply">Áp dụng và thử lại</button><button type="button" id="undo">Hoàn tác</button></div>
    <div id="compare" role="status" class="notice">Chưa thử thay đổi nào.</div>
    <label>5 · ${c.verify[0]}<input name="check" maxlength="40"></label>
    <div class="keys"><button class="primary">Chấm ca này</button><button type="button" id="reset">Làm lại ca</button>
    <a href="${c.learn}" target="_blank" rel="noopener">Ôn bài liên quan ↗</a></div>
    <div id="result" role="status"></div>
   </form>
   ${c.id==='restore'?`<details><summary>Đối chiếu phục hồi với SQLite trong RAM</summary>${NoiBai.download}<p>Chạy chay-phuc-hoi.cmd lần lượt với A và B. So sánh PRAGMA integrity_check, số đơn và khoảng mất dữ liệu. Đo riêng thời gian khôi phục trên máy bạn. Đây là mô hình sao chép toàn phần, không phát lại WAL PostgreSQL.</p></details>`:''}
   <div id="savedNotice"></div>
   <div class="foot"><a href="hoc-nghe.html#lo">← Lộ trình 16 tuần</a>${cases[n+1]?`<a href="#${cases[n+1].id}">Ca tiếp theo →</a>`:'<a href="index.html#quiz">Kiểm tra liên phòng →</a>'}</div></div>`;
   nav();
   $('map').innerHTML=map();
   select(before);
   $('map').onclick=e=>{const b=e.target.closest('[data-node]');if(b)inspect(b.dataset.node)};
   $('read').onclick=e=>{e.preventDefault();stop();$('nhat-ky').open=true;$('nhat-ky').scrollIntoView()};
   $('events').onclick=e=>{const b=e.target.closest('[data-at]');if(b){stop();show(+b.dataset.at);$('map').scrollIntoView()}};
   $('pre').onclick=()=>select(before,true);
   $('post').onclick=()=>select(after,true);
   $('jump').onchange=e=>{stop();show(+e.target.value)};
   $('next').onclick=()=>{stop();show((i+1)%current.events.length)};
   $('prev').onclick=()=>{stop();show(i-1)};
   $('last').onclick=()=>{stop();show(current.events.length-1)};
   $('auto').onclick=()=>{
    if(timer)return stop();
    if(i===current.events.length-1)show(0);
    $('auto').textContent='Ⅱ Tạm dừng';timer=setInterval(()=>show(i+1),3000);
   };
   const form=$('report'),f=form.elements;
   function clear(){
    after=null;select(before,true);f.check.value='';
    $('compare').textContent='Đã trở về cấu hình ban đầu. Chọn thao tác và thử lại.';
    $('result').textContent='';
   }
   $('reset').onclick=render;
   $('undo').onclick=()=>{f.namedItem('action').value='';clear()};
   f.namedItem('action').onchange=()=>{if(after)clear()};
   form.oninput=()=>{$('result').textContent='';form.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'))};
   $('apply').onclick=()=>{
    const action=f.namedItem('action').value;
    if(!action){$('compare').textContent='Chọn một can thiệp ở mục 4a.';return}
    after=run(c,action);select(after,true);f.check.value='';$('result').textContent='';
    $('compare').innerHTML=`<b>${before.status} → ${after.status}</b><p>${actions[action]} · ${after.detail}</p>
    <p>Thời lượng vết trước / sau · ${before.elapsed} / ${after.elapsed} ms</p>
    <button type="button" id="view">Xem vết sau thử ↑</button>`;
    $('view').onclick=()=>{select(after,true);$('nhat-ky').open=true;$('map').scrollIntoView()};
   };
   form.onsubmit=e=>{
    e.preventDefault();
    const answers=Object.fromEntries(new FormData(form));
    const {points,total,ok}=grade(c,answers,after);
    if(ok){
     TienDo.write(scoreKey(c.id,total),'1');
     nav();
    }
    const tips=[];
    if(points[2]!==2)tips.push('Đối chiếu lại cả 3a và 3b với nhật ký trước sửa. Cả hai dữ kiện phải đúng.');
    if(!after)tips.push('Áp dụng một thay đổi ở mục 4 rồi thử lại.');
    else if(!after.good)tips.push('Hệ thống chưa đạt mục tiêu. So sánh nhật ký hai lượt và thử cách sửa khác.');
    else if(points[4]!==2)tips.push('Kiểm tra mục 5 theo kết quả sau thử.');
    if(!ok&&!tips.length)tips.push('Cần ít nhất 8 điểm. Xem lại các mục chưa trọn điểm.');
    const feedback=ok?'Đã đối chiếu đủ bằng chứng trước và sau sửa.':tips.join(' ');
    const labels=['Vị trí trên sơ đồ','Nguyên nhân','Hai dữ kiện trước sửa','Sửa và quay lui','Kiểm chứng sau sửa'];
    $('result').innerHTML=`<div class="${ok?'notice':'tip'}"><b>${total} / 10 · ${ok?'Đạt':'Cần đối chiếu lại'}</b>
    <div class="readout">${points.map((x,j)=>`<div><b>${labels[j]}</b><span>${x} / 2</span></div>`).join('')}</div>
    <p>${feedback}</p>
    <button type="button" id="export">Lưu biên bản .txt</button></div>`;
    $('export').onclick=()=>{
     const record=[c.name,c.problem,'Nút · '+(nodes[answers.node]?.[0]||'Chưa chọn'),'Nhận định · '+answers.cause,c.evidence[0]+' · '+answers.first,c.evidence[2]+' · '+answers.second,'Thao tác · '+(actions[answers.action]||'Chưa thử'),'Quay lui · '+f.rollback.selectedOptions[0].textContent,c.verify[0]+' · '+answers.check,...points.map((x,j)=>labels[j]+' · '+x+'/2'),total+'/10 · '+(ok?'Đạt':'Chưa đạt'),feedback];
     for(const r of [before,after].filter(Boolean))record.push('',r.trace+' · '+r.status,...r.events.map(x=>x.at+' ms · '+nodes[x.node][0]+' · '+x.tag+' · '+x.text));
     const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([record.join('\n')],{type:'text/plain;charset=utf-8'}));link.download='quan-may-'+c.id+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    };
   };
   window.scrollTo(0,0);
 }
 window.addEventListener('hashchange',render);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 render();
})();
