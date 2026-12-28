'use strict';
(()=>{
const O=Ops,{E,views,refs,trace,options,tag,tip,row,btn,box,code,card}=Views;
const $=id=>document.getElementById(id);
const menu={
 map:['Trung tâm','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
 study:['Lộ trình','M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3zM12 6v16'],
 net:['Mạng & gói tin','M9 3h6v5H9zM12 8v4M5 16v-4h14v4M2 16h6v5H2zM16 16h6v5h-6z'],
 rack:['Phần cứng','M3 4h18v7H3zM3 14h18v7H3zM7 7h1M7 17h1M13 7h5M13 17h5'],
 linux:['Linux','M3 4h18v16H3zM6 8l4 4-4 4M13 16h5'],
 win:['Windows Server','M3 5l18-2v18L3 19zM11 4v16M3 12h18'],
 vm:['Ảo hóa & pod','M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10'],
 db:['Dữ liệu & phiên','M4 6C4 1 20 1 20 6S4 11 4 6V18C4 23 20 23 20 18V6M4 12C4 17 20 17 20 12'],
 dr:['Sao lưu','M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v6l3 2'],
 auto:['Tự động hóa','M8 6L2 12l6 6M16 6l6 6-6 6M14 3l-4 18'],
 cloud:['Cloud & bảo mật','M6 18a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1-1 9z'],
 monitor:['Vận hành','M2 12h5l3-8 4 16 3-8h5'],
 real:['Bài chạy thật','M3 3h18v14H3zM12 17v4M7 21h10M10 7l5 3-5 3z']
};
const saveKey='may-ops-1';
let db={current:'free',cases:{},marks:{}},storage=true;
try{const loaded=JSON.parse(localStorage.getItem(saveKey));if(loaded?.cases&&Object.hasOwn(Study.incidents,loaded.current))db=loaded}catch{storage=false}
let s=db.exam?.work??db.cases[db.current]??Study.create(db.current),history=[],page='',notification='',sent=false;
function save(){
 if(db.exam)db.exam.work=s;
 else{db.cases[s.incident]=s;db.current=s.incident}
 try{localStorage.setItem(saveKey,JSON.stringify(db));storage=true}catch{storage=false}
}
const preview=()=>O.request(s,'web');
const note=(txt,bad=false)=>{notification=txt?tip('<span>'+E(txt)+'</span>'+btn('clear','×'),!bad):'';$('notice').innerHTML=notification};
function log(msg){s.logs.push('T+'+s.minutes+' · '+msg);s.logs=s.logs.slice(-50)}
function visit(id){
 note('');if(location.hash!=='#'+id)location.hash=id;else render()
}
function activate(key){
 save();s=db.cases[key]??Study.create(key);history=[];sent=false;
 const start=Study.incidents[key][1];save();visit(start)
}
function frame(text,name){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function summary(t){return (t.kind==='share'?t.status===200?'SMB · OK':'SMB · từ chối':t.status?'HTTP '+t.status:'Dừng trước HTTP')+' · '+t.why}
function sample(kind,i,observe=true){
 const t=O.request(s,kind,i);s.n++;
 if(kind==='web'&&i===undefined)s.attempt++;
 const w=['web','login'].includes(kind)?'web0'+(t.i+1):kind;
 if(observe&&t.steps.some(k=>k.id===w)&&!s.seen.includes(w))s.seen.push(w);
 t.label='lab-'+s.n+' · '+w;t.rev=s.revision;
 s.samples.push({status:t.status,ms:t.ms});s.samples=s.samples.slice(-24);
 s.before=s.last;s.last=t;log(t.label+' · '+summary(t));sent=true;return t
}
function verify(){
 if(db.exam){sample('web',0);sample('web',1);return 'Đã đo hai backend. Chỉ chấm điểm khi nộp bài.'}
 const k=s.incident;
 if(k==='cloud'||k==='ad')sample(k==='ad'?'share':'cloud');
 else {sample('web',0,false);sample('web',1,false);if(['shift','db'].includes(k))sample('login',1,false)}
 s.verified=true;
 const points=Study.score(s).points;
 if(k!=='free')db.marks[k]=Math.max(db.marks[k]||0,points);
 return k==='free'?'Đã kiểm tra cả hai máy web. Xem kết quả và nhật ký.':'Điểm hiện tại '+points+'/100. '+(points===100?'Đã hoàn thành ca này.':'Mở tiêu chí chấm để xem phần còn thiếu.')
}
function drawResults(){
 const r=sent&&s.last?.rev===s.revision?s.last:preview();
 const prev=r===s.last?s.before:s.last;
 const detail=t=>'<b>'+E(t.label||'Dự đoán nếu gửi HTTPS lúc này')+'</b><p>'+E(summary(t))+'</p>';
 $('results').innerHTML=card('Kiểm tra đường đi',`<div class="spread">${tag(r.label||'Dự đoán HTTPS · web0'+(r.i+1))}${Views.tests()}</div>${tip(E(summary(r))+(r.fix?' '+E(r.fix):''),r.status===200&&(!['web','login'].includes(r.kind)||s.rows>0))}${trace(r)}${prev?box('Đối chiếu với lần gửi trước',detail(prev)+detail(r)+'<p>Kiểm tra đúng máy đích và cùng loại phép thử khi so hai cấu hình.</p>'):''}`);
 return r
}
function finish(){
 if(!db.exam)return;
 db.lastExam=Study.grade(s);db.lastExam.report=s.report;db.lastExam.logs=s.logs.slice();db.lastExam.time=Date.now();
 delete db.exam;s=db.cases[db.current]??Study.create(db.current);sent=false;history=[];save();
 if(page==='study')route();else visit('study');
}
function timer(){
 if(!db.exam)return;
 const remaining=Math.ceil((db.exam.until-Date.now())/1000);
 if(remaining<=0){finish();return}
 if($('timer'))$('timer').textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')
}
function examCard(){
 if(db.exam)return '';
 const last=db.lastExam;
 return card('Thi thử thực hành · 30 phút','<p>10 yêu cầu trên một hệ thống có nhiều lỗi cùng lúc. Mỗi mục đạt được 10 điểm. Bài tự soạn có trạng thái riêng. Đồng hồ vẫn chạy nếu rời trang. Khi hết giờ, hệ thống chấm cấu hình đã lưu. Hãy dùng một tab để tránh ghi đè tiến độ. Mỗi lần nộp thay kết quả lần trước.</p>'+
 row(btn('begin','Bắt đầu thi thử',true)+(last?btn('receipt','Tải kết quả lần trước'):''))+
 (last?'<h3>Kết quả gần nhất · '+last.points+'/100</h3>'+last.results.map(([q,ok])=>'<div>'+tag(ok?'Đạt':'Thiếu',ok)+' '+E(q)+'</div>').join(''):''))
}
function drawMission(){
 if(db.exam){
  $('mission').innerHTML=`<div class="spread"><b>Thi thử · Còn <span id="timer"></span></b><div class="row">${btn('undo','Hoàn tác')+btn('verify','Đo 2 máy')+btn('submitExam','Nộp bài',true)}</div></div>${box('10 yêu cầu · mỗi mục 10 điểm','<ol>'+Study.tasks.map(([q])=>'<li>'+E(q)+'</li>').join('')+'</ol>')}`;
  $('progress').textContent='Đang thi thử · 30 phút';timer();return
 }
 const [, ,desc,hint]=Study.incidents[s.incident],{checks,points}=Study.score(s);
 const isExam=s.incident!=='free';
 $('mission').innerHTML=`<div class="spread"><select aria-label="Ca thực hành" id="case">${options(Object.entries(Study.incidents).map(([k,t])=>[k,t[0]]),s.incident)}</select><div class="row actions">${isExam?tag(points+'/100',points===100):''}<button data-act="undo" ${history.length?'':'disabled'}>↶ Hoàn tác</button>${btn('restart','Làm lại')+btn('verify','Kiểm chứng',true)}</div></div>
 <p>${E(desc)}</p>${isExam?box('Tiêu chí chấm · '+checks.filter(x=>x[1]).length+'/'+checks.length+' đạt',`<div class="pair">${checks.map(([q,ok])=>'<div>'+tag(ok?'✓':'·',ok)+' '+q+'</div>').join('')}</div>`)+box('Xem gợi ý',tip(E(hint))):''}`;
 $('progress').innerHTML=`Đã hoàn thành ${Object.values(db.marks).filter(x=>x===100).length} / 13 ca<progress max="13" value="${Object.values(db.marks).filter(x=>x===100).length}"></progress>${storage?'Lưu trên trình duyệt':'Chỉ lưu trong tab'}`
}
function render(){
 const oldY=scrollY,open=[...document.querySelectorAll('details')].map((x,i)=>x.open?i:-1);
 $('heading').innerHTML=`<div class="spread"><h1>${page==='map'?'Trung tâm vận hành':menu[page][0]}</h1>${tag('Mô phỏng ngoại tuyến · T+'+s.minutes+' phút')}</div><p class="sub">Quản trị hệ thống &nbsp; / &nbsp; may.test &nbsp; / &nbsp; Cấu hình dùng chung trong ca đang chọn</p>`;
 drawMission();const r=drawResults();
 $('area').innerHTML=(page==='study'?examCard():'')+(db.exam&&page==='study'?tip('Xem 10 yêu cầu ở đầu trang và chuyển phòng qua thanh điều hướng.'):views[page](s,r,db.marks))+(Lessons.notes[page]?card('Học sâu hơn',Lessons.notes[page]):'');
 $('notice').innerHTML=notification;
 $('foot').innerHTML=(storage?'':'Không thể lưu lâu dài, hãy giữ tab này. ')+
 'Chỉ dùng thông tin giả. Cấu hình từng ca được giữ độc lập. <a href="#study">Lộ trình và tài liệu</a> · <a href="#real">Thực hành ngoài mô phỏng</a>';
 if(['study','real'].includes(page))$('results').innerHTML='';
 document.querySelectorAll('details').forEach((d,i)=>{if(open.includes(i))d.open=true});
 const out=$('output');if(out)out.scrollTop=out.scrollHeight;scrollTo(0,oldY)
}
function route(){
 const id=location.hash.slice(1);page=Object.hasOwn(menu,id)?id:'map';
 $('menu').innerHTML=Object.entries(menu).map(([k,[title,path]])=>`<a href="#${k}" ${page===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>${title}</a>`).join('');
 const active=$('menu').querySelector('[aria-current]');$('menu').scrollLeft=active.offsetLeft-$('menu').firstChild.offsetLeft-15;
 $('area').innerHTML=$('results').innerHTML=$('mission').innerHTML='';note('');render();scrollTo(0,0)
}
function transact(fn,changed=true){
 const old=O.clone(s);
 try{
  const msg=fn();
  if(changed){s.verified=false;s.revision++;sent=false}
  history.push(old);if(history.length>28)history.shift();
  save();note(msg||'',!!msg&&(/^(HTTP [45]|SMB · từ chối|Dừng trước HTTP)/.test(msg)||msg.includes('bảng đơn hàng rỗng')));render()
 }catch(e){s=old;save();note(e.message,true);render()}
}
const assert=(condition,why)=>{if(!condition)throw Error(why)};
function runAction(a){
 let m;
 if(a==='people'){
  let k=1;
  while(s.staff.length<200){
   const name='nv'+String(k++).padStart(3,'0');
   if(!s.staff.some(u=>u.name===name))s.staff.push({name,ou:['Kế toán','Kỹ thuật','Kinh doanh'][k%3],group:['Finance','IT','Staff'][k%3],active:true})
  }
  return 'Đã tạo danh sách 200 nhân viên thử nghiệm. Chọn từng tài khoản để kiểm tra.'
 }
 if(a==='full'){s.h[s.selected].used=s.h[s.selected].fs;return 'Đã lấp đầy /var. Kiểm tra df -h.'}
 if(m=a.match(/^disk(\d)$/)){
  const j=+m[1],v=s.disks[j],z=O.raid(s);
  assert(v!==2,'Ổ đang tái tạo. Chờ rebuild trước khi tháo tiếp.');
  if(!v){
   s.disks[j]=1;
   if(s.spare&&!O.raid(s).lost){s.spare=false;s.disks[j]=2;return 'Hot spare tiếp nhận vị trí ổ lỗi. Tiến thời gian để tái tạo.'}
   return 'Đã rút ổ '+(j+1)+'. '+O.raid(s).status+'.'
  }
  if(z.lost){s.disks[j]=0;return 'Đã gắn lại ổ cũ còn nguyên dữ liệu để khôi phục đường đọc. Trong thực tế nếu ổ đã hỏng, cần bản sao.'}
  s.disks[j]=2;return 'Đã thay ổ. Tiến 10 phút để bộ điều khiển tái tạo.'
 }
 if(a==='rebuild'){
  const k=s.disks.indexOf(2);
  assert(k>=0,'Chọn thay ổ bị lỗi trước.');assert(O.raid(s).power&&!O.raid(s).lost,'Thiếu nguồn hoặc không đủ dữ liệu để tái tạo.');
  s.disks[k]=0;O.tick(s,10);return 'Tái tạo ổ '+(k+1)+' xong.'
 }
 if(m=a.match(/^move(\d)$/)){
  const n=+m[1],h=s.h[n],t=h.host==='A'?'B':'A';
  assert(s.hv.every(Boolean)&&s.shared&&h.on,'Chuyển nóng cần cả hai host, VM đang chạy và datastore chung của bài.');
  assert((1+s.h.filter(v=>v.host===t).length)*s.vmRam<=s.ram,'Đích không đủ RAM.');h.host=t;return 'VM chuyển nóng sang '+t+'.'
 }
 if(a==='ha'){
  assert(s.shared&&s.ha&&s.hv.filter(Boolean).length===1,'Cần một host còn sống, datastore chung và cụm HA có quorum.');
  assert(2*s.vmRam<=s.ram,'Host còn lại không đủ RAM cho hai VM.');
  s.h.forEach(h=>{if(!s.hv[h.host==='A'?0:1]){h.host=s.hv[0]?'A':'B';h.on=true;h.svc=h.boot;h.fire=h.persist;h.load=false}});
  O.tick(s,2);return 'HA khởi động VM bị gián đoạn trên host còn sống trong 2 phút mô phỏng.'
 }
 if(a==='upload'){s.uploads++;return 'Đã thêm tệp mẫu.'}
 if(a==='recreate'){s.recreated=true;if(!s.volume)s.uploads=0;return 'Đã thay container. Còn '+s.uploads+' tệp.'}
 if(a==='commit'){s.lock=false;return 'Đã hoàn tất giao dịch giữ khóa.'}
 if(a==='order'){
  assert(O.health(s).db&&s.down===null&&!s.lock&&s.clients<=s.pool,'Chưa thể ghi. Kiểm tra dịch vụ, pool, khóa hoặc khôi phục sự cố đang mở.');s.rows+=10;return 'Đã ghi 10 đơn. So với replica trước khi tiến thời gian.'
 }
 if(a==='tick'){O.tick(s,5);return 'Đã tiến 5 phút.'}
 if(a==='backup'){O.backup(s,$('backupType').value,$('offsite').checked);return 'Đã tạo bản sao #'+s.copies.length}
 if(a==='siteLoss'){s.copies.filter(v=>!v.off).forEach(v=>v.missing=true);return 'Mất các bản sao lưu tại chỗ. Hãy kiểm tra chuỗi phụ thuộc.'}
 if(a==='erase'){assert(s.rows>0,'Dữ liệu đã trống.');s.rows=0;s.down=s.minutes;s.restored=null;return 'Mô phỏng xóa hết đơn. Xác minh HTTP và chọn mốc khôi phục.'}
 if(m=a.match(/^restore(\d+)$/)){O.restore(s,+m[1]);return 'Đã phục hồi. Hãy kiểm tra số đơn, RPO và RTO.'}
 if(a==='sample'){s.editor=Views.playbook;return 'Đã trả về playbook mẫu.'}
 if(a==='plan'||a==='apply'){
  const t=s.editor??Views.playbook,p=Views.parsePlaybook(t),dry=a==='plan';let count=0,failed=0;
  const out=[];
  s.h.forEach((h,i)=>{
   const name='web0'+(i+1);if(!['web',name].includes(p.group))return;
   if(!O.host(s,i).online){failed++;out.push(name+' unreachable');return}
   const diff=h.svc!==p.svc||h.boot!==p.boot;if(diff)count++;
   out.push(name+' · '+(diff?'changed':'ok'));
   if(!dry){h.svc=p.svc;h.boot=p.boot}
  });
  if(dry){s.checked=t;s.checkMode=false;s.ansibleRuns=0;s.applied=false;s.idempotent=false}
  else{
   s.checkMode=s.checked===t;s.ansibleRuns=s.played===t?s.ansibleRuns+1:1;s.played=t;
   s.applied=!failed&&p.group==='web'&&p.svc&&p.boot;s.idempotent=!failed&&!count
  }
  s.job=(dry?'CHECK':'PLAY')+' · changed='+count+' · unreachable='+failed+'\n'+out.join('\n');return s.job.split('\n')[0]
 }
 if(a==='deploy'){
  assert(!s.pipe||s.release!=='bad','CI chặn bản dựng lỗi. Không máy nào bị thay đổi.');
  const i=s.h.findIndex(h=>h.version!==s.release);
  if(s.strategy==='blue')s.h.forEach(h=>h.version=s.release);else if(i>=0)s.h[i].version=s.release;
  s.changeLog.push(s.strategy+' → '+s.release);return 'Kiểm tra từng backend sau triển khai.'
 }
 if(a==='rollback'){s.h.forEach(h=>h.version='v1');s.changeLog.push('rollback → v1');return 'Đã quay về v1.'}
 if(a==='terraform'){s.plan={cloud:s.cloud,old:s.replicas,next:s.desired};return 'Kế hoạch dự kiến đã sẵn sàng.'}
 if(a==='provision'){
  assert(s.plan&&s.plan.cloud===s.cloud&&s.plan.next===s.desired&&s.plan.old===s.replicas,'Cần lập kế hoạch phù hợp với trạng thái hiện tại.');
  s.replicas=s.plan.next;s.plan=null;s.provisioned=true;return 'Pipeline đã áp dụng số máy mong muốn.'
 }
 throw Error('Thao tác không có trong bài.')
}

function focusNode(id){
 if(['web01','web02'].includes(id)){s.selected=id==='web01'?0:1;save()}
 visit(refs[id])
}
document.addEventListener('click',e=>{
 const node=e.target.closest('[data-node]');if(node){e.preventDefault();focusNode(node.dataset.node);return}
 const cmd=e.target.closest('[data-command]');if(cmd){$('cmd').value=cmd.dataset.command;$('cmd').focus();return}
 const b=e.target.closest('[data-act]');if(!b)return;
 const a=b.dataset.act;
 if(a==='begin'){
  save();s=Study.examStart();db.exam={until:Date.now()+1800000,work:s};history=[];sent=false;save();visit('map');return
 }
 if(a==='receipt'){const x=db.lastExam;frame(['Điểm '+x.points+'/100',...x.results.map(([q,ok])=>(ok?'Đạt · ':'Thiếu · ')+q),x.report,...x.logs].join('\n'),'thi-thu.txt');return}
 if(a==='submitExam'){
  if(confirm('Nộp bài, chấm trạng thái hiện tại và kết thúc thi thử?'))finish();return
 }
 if(a==='clear'){note('');return}
 if(a.startsWith('case-')){activate(a.slice(5));return}
 if(a==='undo'){
  if(history.length)s=history.pop();
  sent=false;save();note('Đã hoàn tác thao tác vừa rồi.');render();return
 }
 if(a==='restart'){transact(()=>{s=Study.create(s.incident);return 'Đã khôi phục trạng thái đầu ca. Có thể hoàn tác.'});return}
 if(a==='verify'){transact(verify,false);return}
 if(['web','cloud','share','login','web01','web02','probe'].includes(a)){
  transact(()=>{
   if(a==='probe'){sample('web',0);sample('web',1);return 'Đã đo hai máy. Xem nhật ký bên dưới.'}
   const t=a==='web01'||a==='web02'?sample('web',a==='web01'?0:1):sample(a,a==='login'?1:undefined);
   return summary(t)
  },false);
  if(page!=='monitor'&&page!=='map')$('results').scrollIntoView({block:'nearest'});
  if(page==='map'&&innerWidth<800)$('results').scrollIntoView({block:'start'});
  return
 }
 if(a==='topology'){frame(JSON.stringify(O.topology(s,sent&&s.last?.rev===s.revision?s.last.i:undefined),null,2),'cong-ty-may.json');return}
 if(a==='report'){frame([db.exam?'Thi thử':Study.incidents[s.incident][0],s.report,db.exam?'Chưa chấm':'Điểm '+Study.score(s).points,'Nhật ký',...s.logs].join('\n'),'bao-cao-ca.txt');return}
 transact(()=>{const msg=runAction(a);log(msg);return msg})
});
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.key;
 if(el.id==='case'){activate(el.value);return}
 if(!k)return;
 transact(()=>{
  if(['level','size'].includes(k))assert(!O.raid(s).n,'Hãy gắn lại các ổ và tái tạo xong trước khi so cấp RAID.');
  const path=k.split('.'),last=path.pop(),obj=path.reduce((x,k)=>x[k],s);
  const v=el.type==='checkbox'?el.checked:typeof obj[last]==='number'?Number(el.value):el.value;
  obj[last]=v;
  if(['desired','cloud'].includes(k))s.plan=null;
  if(k==='selected')return '';
  const label=el.closest('label')?.textContent.trim()||k;
  log((el.type==='checkbox'?label:el.closest('label')?.firstChild?.textContent||k)+' → '+(el.type==='checkbox'?v?'bật':'tắt':el.selectedOptions[0].textContent));
  return ''
 },k!=='selected')
});
let offset=0;
document.addEventListener('keydown',e=>{
 if(e.target.dataset.node&&e.key==='Enter'){focusNode(e.target.dataset.node);return}
 if(e.target.id==='cmd'&&['ArrowUp','ArrowDown'].includes(e.key)){
  const list=(page==='win'?s.psCmd:s.linCmd)||[];
  offset=Math.min(list.length,Math.max(0,offset+(e.key==='ArrowUp'?1:-1)));
  e.target.value=offset?list.at(-offset):'';e.preventDefault()
 }
});
document.addEventListener('input',e=>{
 const {id,value}=e.target;
 if(id==='searchCmd')$('catalog').querySelectorAll('button').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(value.toLowerCase()));
 if(id==='editor'){s.editor=value.slice(0,5000);save()}
 if(id==='report'){s.report=value;save();drawMission()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='adForm'){
  const name=$('newUser').value.trim().toLowerCase();
  transact(()=>{
   assert(/^[a-z][a-z0-9_-]{0,19}$/.test(name),'Tên bắt đầu bằng chữ a–z, tối đa 20 ký tự.');assert(s.dc,'DC đang tắt.');
   assert(!s.staff.some(u=>u.name===name),'Tên đã dùng.');
   assert(s.staff.length<200,'Đã đủ 200 nhân viên mô phỏng. Có thể dùng Hoàn tác để quay lại danh sách nhỏ.');
   s.staff.push({name,ou:'Kế toán',group:'Staff',active:true});s.person=name;log('DC01 · thêm '+name);
   return 'Đã tạo '+name+'. Chọn OU và nhóm phù hợp.'
  });return
 }
 if(e.target.id!=='command')return;
 const cmd=$('cmd').value.trim(),win=page==='win';if(!cmd)return;
 const out=win?'ps':'shell',historyKey=win?'psCmd':'linCmd';
 const before=O.clone(s),user=win?'DC01':'web0'+(s.selected+1);
 let reply='';
 try{
  reply=ConsoleLab.exec(s,cmd,win);
  const changed=[s.h,s.dns,s.staff].some((x,i)=>JSON.stringify(x)!==JSON.stringify([before.h,before.dns,before.staff][i]));
  if(changed||cmd==='reboot'){
   if(cmd==='reboot'&&s.selected===0)s.rebootOK=s.h[0].svc&&s.h[0].fire;
   history.push(before);if(history.length>28)history.shift();s.verified=false;s.revision++;sent=false;log(user+' · '+cmd)
  }
 }catch(err){s=before;reply='! '+err.message}
 s[out]=[...(s[out]||[]),user+' $ '+cmd+'\n'+reply].slice(-28);
 s[historyKey]=[...(s[historyKey]||[]),cmd].slice(-30);offset=0;
 const search=$('searchCmd').value,top=$('catalog').scrollTop;
 note('');save();render();$('searchCmd').value=search;$('searchCmd').dispatchEvent(new Event('input',{bubbles:true}));$('catalog').scrollTop=top;$('cmd').focus({preventScroll:true})
});
window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)timer()});
setInterval(timer,1000);
if(db.exam&&Date.now()>=db.exam.until)finish();
save();route()
})();
