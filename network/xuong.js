'use strict';
(()=>{
const M=Mach,$=id=>document.getElementById(id);
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const MAC=M.mac,port=M.portName;
const key='xuong-mang-v1';
let g,persist=true;
try{const prior=JSON.parse(localStorage.getItem(key));if(prior)g=M.validate(prior)}catch{persist=false}
if(!g)g=M.preset('campus');
let panel=null;
let selected=null,selectedWire=null,selectedPort=0,modeWire=false,first=null,joinEnds=null,tab='config';
let cam={x:0,y:0,z:1},hasLabels=false,drag=null;
let past=[],future=[],steps=[],pos=-1,timer=null,noticeTimer=0,activeSample='',currentRun=null;
const node=id=>M.byId(g,id),wire=id=>g.links.find(l=>l.id===id);
const current=()=>steps[pos];
const firstPc=()=>g.nodes.find(n=>n.type==='pc')||g.nodes.find(M.isHost);
const paths={
 pc:`<path d="M40 46H57L60 61H37Z" fill="#80aeb9"/><rect x="29" y="60" width="39" height="5" rx="2" fill="#d8e7ec"/>
 <rect x="10" y="6" width="76" height="46" rx="4" fill="#23495a"/><rect x="15" y="11" width="66" height="34" rx="1" fill="#b9e1ed"/>
 <path d="M16 43V12h63Z" fill="#d4f1fa" stroke="none"/><path d="m25 23 7 6-7 6m12 0h14" fill="none" stroke="#087673" stroke-width="3"/>
 <circle cx="76" cy="48.5" r="1.4" fill="#69e3b3" stroke="none"/>
 <path d="M22 65h50l6 7H17Z" fill="#f0f8fc"/><path d="M26 68h41" stroke-width="1"/>`,
 sw:`<path d="M4 32 20 15H78L92 32V54H4Z" fill="#82b1c4"/>
 <path d="M4 32 20 15H78L92 32Z" fill="#cae8f4"/><rect x="4" y="32" width="88" height="24" rx="4" fill="#255676"/>
 <path d="M29 22h14l-4-3m4 3-4 3m28 0H53l4-3m-4 3 4 3" stroke="#236183" fill="none"/>
 ${Array.from({length:8},(_,i)=>`<g transform="translate(${10+10*i} 38)"><path d="M0 0h7v7H0Z" fill="#e1f0f5" stroke-width="1"/><circle cx="3.5" cy="11" r="1.5" fill="#84f3c1" stroke="none"/></g>`).join('')}`,
 rt:`<path d="M10 26V48a38 16 0 0 0 76 0V26Z" fill="#268d83"/>
 <ellipse cx="48" cy="26" rx="38" ry="16" fill="#bfe9df"/><path d="M15 48q33 20 66 0" fill="none" stroke="#9fdfcb" stroke-width="1.5"/>
 <path d="M22 26h16l-6-4m6 4-6 4m42-4H58l6-4m-6 4 6 4m-16-7V14l-5 4m5-4 5 4m-5 11v9l-5-4m5 4 5-4" fill="none" stroke="#176762" stroke-width="2.6"/>`,
 srv:`<path d="M17 13 28 4h47l4 4v47l-9 11H17Z" fill="#95a8ce"/><path d="M17 13 28 4h47l4 4-9 6Z" fill="#d8e1f0"/>
 ${[13,31,49].map(y=>`<g transform="translate(17 ${y})"><rect width="54" height="18" rx="3" fill="#ebeff8"/>
 <rect x="6" y="5" width="26" height="8" rx="2" fill="#42597c"/><path d="M12 7v4m5-4v4m5-4v4m5-4v4" stroke-width="1" stroke="#acbfdd"/>
 <circle cx="44" cy="9" r="2.7" fill="#43cfa0" stroke-width="1.4"/></g>`).join('')}`
};
const icon=t=>`<svg aria-hidden="true" viewBox="0 0 96 76"><ellipse cx="48" cy="64" rx="39" ry="7" fill="#cfe2dd"/><g class="devArt" stroke="#173e4f" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[t]}</g></svg>`;
const active=w=>node(w.a).on&&node(w.b).on&&node(w.a).ports[w.p].up&&node(w.b).ports[w.q].up;
const namePort=(d,p)=>d.name+' · '+port(d,p);
function summary(n){
 if(M.isHost(n))return n.ip|| (n.auto?'Đợi DHCP':'Chưa đặt IP');
 if(n.type==='rt')return n.wan==='bridge'?'Bridge':n.nat?'Router · PAT':n.pool.on?'Router · DHCP':'Router';
 const vl=new Set(n.ports.map((p,i)=>M.atPort(g,n.id,i)&&p.mode==='access'&&p.vlan).filter(Boolean));
 return vl.size?'VLAN '+[...vl].sort().join(', '):'Switch L2'
}
function inform(msg,ms=3400){
 clearTimeout(noticeTimer);
 $('note').textContent=msg;
 if(ms)noticeTimer=setTimeout(wireMessage,ms)
}
function wireMessage(){
 clearTimeout(noticeTimer);
 $('note').textContent=modeWire?(first?'Đã chọn '+node(first).name+'. Bấm thiết bị thứ hai.':'Chọn hai thiết bị để nối. Esc để thoát.'):''
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(g));persist=true}catch{persist=false}
 $('saved').textContent=persist?'Đã lưu trong trình duyệt':'Chưa tự lưu · Dùng Lưu tệp'
}
function remember(before=M.clone(g)){

 past.push(before);if(past.length>50)past.shift();future=[];
}
function undo(redo){
 const take=redo?future:past,put=redo?past:future;
 if(!take.length)return;
 put.push(g);g=take.pop();resetWorkspace(false);
}
function resetWorkspace(usePreset){
 clearSim();modeWire=false;first=null;wireMessage();tab='config';
 selected=firstPc()?.id||g.nodes[0]?.id||null;selectedPort=0;selectedWire=null;
 const change=usePreset||activeSample!==g.sample;
 if(change)panel?.reset();
 activeSample=g.sample;
 if(change){
   const basic=['blank','lan','tree'].includes(g.sample);
   $('mode').value=g.sample==='proxy'?'https':basic?'ping':g.sample==='badGateway'?'ping':'web';
   $('target').value=g.sample==='publish'?'203.0.113.2:8080':basic?'192.168.1.12':g.sample==='badGateway'?'192.168.20.20':'may.test';
 }
 updateSources(change?(g.sample==='publish'?g.origin:firstPc()?.id):null);fitAll();save();refresh();
}
function loadModel(m){
 remember();g=m;resetWorkspace(true);
 inform('Đã mở '+g.title+'. Có thể hoàn tác để trở về mạng trước.')
}
function editReset(){
 for(const n of g.nodes)if(n.type==='pc'&&n.auto){n.ip='';n.gw='';n.dns=''}
 clearSim();updateSources();save();
}
function stateBar(){
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 $('cable').setAttribute('aria-pressed',modeWire);
 $('board').classList.toggle('wiring',modeWire);
 $('plabel').setAttribute('aria-pressed',hasLabels);
 $('count').textContent=g.nodes.length+' thiết bị  ·  '+g.links.length+' liên kết';
 $('empty').hidden=g.nodes.length>0;
 $('sample').value=g.sample;
 const custom=g.sample==='blank'&&g.nodes.length>0;
 $('taskName').textContent=custom?'Mạng tự dựng':g.title;
 $('goal').textContent=custom?'Chọn thiết bị để cấu hình. Bấm vào dây để kiểm tra hai cổng hoặc tháo dây.':M.samples.find(a=>a[0]===g.sample)?.[2]||'';
}
function updateSources(pick){
 const old=pick||+$('source').value;
 const list=g.nodes.filter(M.isHost);
 $('source').innerHTML=list.map(n=>`<option value="${n.id}">${esc(n.name)}</option>`).join('')||'<option value="">Chưa có máy</option>';
 if(list.some(n=>n.id===old))$('source').value=old;
 $('source').disabled=!list.length;
 const addr=new Map();
 for(const n of g.nodes){
   for(const e of M.interfaces(n))if(e.c.ip)addr.set(e.c.ip,n.name+' · '+port(n,e.p));
   if(n.type==='srv'&&n.dnsOn)for(const row of n.records.trim().split(/\r?\n/)){
     const [name,ip]=row.trim().split(/\s+/);if(name&&ip)addr.set(name,ip)
   }
 }
 $('addresses').innerHTML=Array.from(addr,([ip,label])=>`<option value="${esc(ip)}">${esc(label)}</option>`).join('');
 $('target').disabled=$('mode').value==='dhcp';
 buttons()
}
function worldPos(x,y){
 const r=$('board').getBoundingClientRect();
 return {x:(x-r.left-cam.x)/cam.z,y:(y-r.top-cam.y)/cam.z}
}
function transform(){
 $('world').style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.z})`;
 $('board').style.backgroundPosition=cam.x+'px '+cam.y+'px';
 $('board').style.backgroundSize=(18*Math.max(cam.z,.75))+'px '+(18*Math.max(cam.z,.75))+'px';
}
function fitAll(){
 const w=$('board').clientWidth,h=$('board').clientHeight;
 const xs=g.nodes.map(n=>n.x),ys=g.nodes.map(n=>n.y);
 if(!xs.length){xs.push(90,870);ys.push(90,370)}
 const left=Math.min(...xs)-90,top=Math.min(...ys)-71;
 const width=Math.max(...xs)+90-left,height=Math.max(...ys)+101-top;
 const z=Math.min(1.32,(w-6)/width,(h-52)/height);
 cam={x:(w-width*z)/2-left*z,y:16+(h-52-height*z)/2-top*z,z};transform()
}
function zoom(f,x=$('board').clientWidth/2,y=$('board').clientHeight/2){
 const z=clamp(cam.z*f,.1,2.6);
 cam={x:x-(x-cam.x)*z/cam.z,y:y-(y-cam.y)*z/cam.z,z};transform()
}
function paintDevices(){
 const ev=current();
 $('devices').innerHTML=g.nodes.map(n=>{
   const state=[n.id===selected&&tab==='config'?'pick':'',n.id===first?'start':'',n.id===ev?.to?(ev.error?'block':'visit'):'',n.on?'':'off'].join(' ');
   return `<button type="button" class="device ${state}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px" title="${esc(n.name)} · ${esc(summary(n))}" aria-label="${esc(n.name)} · ${M.types[n.type]}"><span class="plate">${icon(n.type)}</span><strong>${esc(n.name)}</strong><span class="caption">${n.on?esc(summary(n)):'Đã tắt'}</span></button>`
 }).join('');
}
function drawLines(){
 const ev=current();
 const stp=M.X.span(g,ev?.tag||ev?.sv||ev?.dv||1);
 $('lines').innerHTML=g.links.map(w=>{
   const a=node(w.a),b=node(w.b),pa=a.ports[w.p],pb=b.ports[w.q];
   const points=`M${a.x} ${a.y}L${b.x} ${b.y}`;
   const trunk=pa.mode==='trunk'||pb.mode==='trunk';
   const state=(stp.blocked.has(w.id)?'standby ':'')+(trunk?'trunk ':'')+(!active(w)?'down ':ev?.w===w.id?'active ':w.id===selectedWire?'focus ':'');
   const title=esc(namePort(a,w.p)+' ↔ '+namePort(b,w.q));
   const len=Math.hypot(b.y-a.y,b.x-a.x)||1,ux=(b.x-a.x)/len,uy=(b.y-a.y)/len;
   const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
   let labels='';
   if(hasLabels){
    const short=len<214;
    if(short)labels=`<text x="${x}" y="${y-12}">${port(a,w.p)} · ${port(b,w.q)}</text>`;
    else labels=[[a,1,port(a,w.p)],[b,-1,port(b,w.q)]].map(([n,d,label])=>`<text x="${n.x+d*ux*80-uy*21}" y="${n.y+d*uy*80+ux*21}">${label}</text>`).join('')
   }
   return `<g><path class="wire ${state}" d="${points}"/>${stp.blocked.has(w.id)?`<text class="blockedTag" x="${x}" y="${y-3}">STP · BLK</text>`:''}${labels}<path class="hit" data-wire="${w.id}" d="${points}"><title>${title}</title></path></g>`
 }).join('')
}
function flight(){
 const h=current();$('animate').replaceChildren();
 if(!h?.w)return;
 const a=node(h.from),b=node(h.to);
 if(!a||!b)return;
 const len=Math.hypot(b.x-a.x,b.y-a.y)||1,dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
 const pad=Math.min(49,len*.22),x=a.x+dx*pad,y=a.y+dy*pad,ex=b.x-dx*pad,ey=b.y-dy*pad;
 const time=duration()*.83;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const midX=(x+ex)/2,midY=(y+ey)/2;
 const light=/ARP|Discover|Offer|Request$|DHCP ACK/.test(h.kind)&&!h.kind.startsWith('Echo');
 $('animate').innerHTML=`<g transform="translate(${midX} ${midY}) rotate(${Math.atan2(dy,dx)*180/Math.PI})"><path d="M-7-8 3 0-7 8" fill="none" stroke="#00614e" stroke-width="4" stroke-linecap="round"/></g>
  <g transform="translate(${reduced?midX:ex} ${reduced?midY:ey})">
  ${reduced?'':`<animateTransform attributeName="transform" type="translate" from="${x} ${y}" to="${ex} ${ey}" dur="${time}ms" fill="freeze"/>`}
  <rect x="-15" y="-10" width="30" height="20" rx="4" stroke="#614422" stroke-width="1.8" fill="${light?'#ffce73':'#ffe997'}"/><path d="M-14-8 0 2 14-8" fill="none" stroke="#65401f" stroke-width="2"/>
  </g>`
 $('animate').querySelector('animateTransform')?.beginElement();
}
function board(){stateBar();paintDevices();drawLines();flight()}
function refresh(){board();inspector();updateStep()}
function stopWire(){modeWire=false;first=null;wireMessage();board()}
function switchWire(){
 pause();modeWire=!modeWire;first=null;selected=null;selectedWire=null;tab='config';wireMessage();refresh();
}
function addDevice(type,x,y){
 if(g.nodes.length>=64){inform('Tối đa 64 thiết bị trong mô hình này.');return}
 const center=worldPos($('board').getBoundingClientRect().left+$('board').clientWidth/2,$('board').getBoundingClientRect().top+$('board').clientHeight/2);
 const requested=x!==undefined;
 let best=null,score=Infinity;
 const cx=clamp(requested?x:center.x,75,3765),cy=clamp(requested?y:center.y,65,1750);
 const free=(px,py)=>g.nodes.every(n=>Math.abs(n.x-px)>124||Math.abs(n.y-py)>138);
 if(free(cx,cy))best=[cx,cy];
 else for(let px=85;px<=3765;px+=65)for(let py=76;py<=1750;py+=70){
   const distance=(px-cx)**2+(py-cy)**2;
   if(distance<score&&free(px,py)){score=distance;best=[px,py]}
 }
 if(!best){inform('Hết chỗ trên bàn.');return}
 remember();const d=M.add(g,type,...best.map(Math.round));
 selected=d.id;selectedPort=0;selectedWire=null;tab='config';stopWire();editReset();
 if(!requested||best[0]*cam.z+cam.x>$('board').clientWidth-60||best[1]*cam.z+cam.y>$('board').clientHeight-70||best[0]*cam.z+cam.x<60||best[1]*cam.z+cam.y<55)fitAll();
 refresh();
}
function showNode(id,p=0){
 pause();selected=id;selectedWire=null;selectedPort=p;tab='config';board();inspector();
}
function clickNode(id){
 if(!modeWire){showNode(id);return}
 if(!first){first=id;wireMessage();paintDevices();return}
 if(first===id){first=null;wireMessage();paintDevices();return}
 joinEnds=[first,id];
 $('ends').innerHTML=joinEnds.map((nid,i)=>{
   const d=node(nid);
   const options=d.ports.map((p,j)=>{
     const link=M.atPort(g,nid,j);
     const target=link?node(M.peer(link,nid)[0]).name:'';
     const status=link?' · đã nối '+target:!p.up?' · cổng tắt':d.type==='sw'?(p.mode==='access'?' · VLAN '+p.vlan:' · trunk'):d.type==='rt'?' · '+(p.nets[0].ip||'trống'):'';
     return `<option value="${j}" ${link?'disabled':''}>${esc(port(d,j)+status)}</option>`
   }).join('');
   return `<label>${esc(d.name)}<select id="end${i}">${options}</select></label>`;
 }).join('');
 const full=joinEnds.filter(nid=>node(nid).ports.every((_,p)=>M.atPort(g,nid,p)));
 $('confirmJoin').disabled=!!full.length;
 $('joinHint').textContent=full.length?full.map(i=>node(i).name).join(', ')+' hết cổng trống. Chọn dây cũ để tháo trước.':'Chọn cổng còn trống ở mỗi đầu. Có thể đổi IP hoặc VLAN sau khi nối.';
 $('join').showModal()
}
function finishJoin(e){
 e.preventDefault();const [a,b]=joinEnds.map(node),p=+$('end0').value,q=+$('end1').value;
 const before=M.clone(g);
 if(!M.connect(g,a,p,b,q)){inform('Không thể nối vào cổng đã bận.');return}
 remember(before);$('join').close();first=null;selectedWire=null;
 editReset();refresh();inform('Đã nối '+namePort(a,p)+' ↔ '+namePort(b,q)+'. Esc để chọn.',2500)
}
function removeThing(){
 if(!selected&&!selectedWire)return;
 remember();const text=selected?node(selected).name:'dây';
 if(selected){g.nodes=g.nodes.filter(n=>n.id!==selected);g.links=g.links.filter(w=>w.a!==selected&&w.b!==selected)}
 else g.links=g.links.filter(w=>w.id!==selectedWire);
 selected=null;selectedWire=null;tab='config';editReset();refresh();inform('Đã xóa '+text+'. Ctrl+Z để hoàn tác.')
}

const item=(obj,key)=>key.split('.').reduce((x,k)=>x[k],obj);
const field=(key,label,hint='',limit=64)=>`<label>${label}<input data-key="${key}" maxlength="${limit}" value="${esc(item(node(selected),key))}" placeholder="${hint}" spellcheck="false" autocomplete="off"></label>`;
const checkBox=(key,label)=>`<label class="check"><input data-key="${key}" type="checkbox" ${item(node(selected),key)?'checked':''}>${label}</label>`;
const choice=(key,label,list)=>`<label>${label}<select data-key="${key}">${list.map(([v,n])=>`<option value="${v}" ${String(item(node(selected),key))===String(v)?'selected':''}>${n}</option>`).join('')}</select></label>`;
const textArea=(key,label,placeholder)=>`<label>${label}<textarea spellcheck="false" data-key="${key}" rows="3" maxlength="3000" placeholder="${placeholder}">${esc(item(node(selected),key))}</textarea></label>`;
const pair=(a,b)=>`<div class="duo">${a}${b}</div>`;
const facts=rows=>`<div class="facts">${rows.map(([s,v])=>`<div><span>${esc(s)}</span><b>${esc(v||'—')}</b></div>`).join('')}</div>`;
const action=(act,text,className='')=>`<button type="button" class="${className}" data-act="${act}">${text}</button>`;
function ipFields(base=''){
 return pair(field(base+'ip','IP / IPv4','192.168.1.1'),field(base+'bits','Prefix','24'))
}
function poolForm(n){
 return `<details id="poolPane" ${n.pool.on?'open':''}><summary>DHCP Server · ${n.pool.on?'Bật':'Tắt'}</summary><div class="stack">
  ${checkBox('pool.on','Bật dịch vụ cấp địa chỉ')}
  ${pair(field('pool.first','IP đầu'),field('pool.bits','Prefix'))}
  ${field('pool.last','IP cuối')+field('pool.gw','Gateway cấp cho máy')+field('pool.dns','DNS cấp cho máy')}
  <div class="small">Dải cấp phải cùng mạng với một giao diện của thiết bị. Bài này dùng một nơi cấp IP cho mỗi LAN. Máy nhận cả gateway và DNS từ đây.</div>
 </div></details>`
}
function portForm(n){
 const i=selectedPort,base='ports.'+i+'.',p=n.ports[i],link=M.atPort(g,n.id,i);
 const [other,t]=link?M.peer(link,n.id):[];
 const options=n.ports.map((_,j)=>{
  const w=M.atPort(g,n.id,j);
  return `<button type="button" data-port="${j}" class="${w?active(w)?'connected':'disconnected':''}" aria-pressed="${i===j}" title="${w?'Nối '+esc(node(M.peer(w,n.id)[0]).name):'Trống'}">${port(n,j)}</button>`
 }).join('');
 return `<div class="ports">${options}</div><div class="small">${port(n,i)} · ${link?'Nối '+esc(namePort(node(other),t)):'Chưa cắm dây'}</div>${checkBox(base+'up','Bật cổng '+port(n,i))}${link?action('wire','Xem dây nối cổng này'):''}`
}
function switchForm(n){
 const p=n.ports[selectedPort],base='ports.'+selectedPort+'.';
 const learned=new Map();
 for(const ev of steps.slice(0,pos+1))if(ev.to===n.id&&ev.sm&&ev.dv)learned.set('V'+ev.dv+' · '+ev.sm,port(n,ev.q));
 return portForm(n)+choice(base+'mode','Chế độ cổng',[['access','Access · một VLAN'],['trunk','Trunk · gắn thẻ 802.1Q']])+
 (p.mode==='access'?field(base+'vlan','VLAN access','1 đến 4094'):field(base+'allow','VLAN được phép','10,20 hoặc 10-30 hoặc *',220))+
 `<div class="hint">${p.mode==='access'?'PC và server gửi khung không gắn thẻ. Switch xếp khung vào VLAN của cổng này.':'Chỉ nhận khung gắn thẻ. Nhập * cho tất cả, hoặc 10,20 hay 10-30. Kiểm tra cả đầu kia.'}</div><details><summary>MAC đã học · ${learned.size}</summary>${learned.size?facts([...learned]):'<p class="small">Chạy thử rồi chọn switch để xem ánh xạ MAC → cổng ở bước hiện tại.</p>'}</details>`;
}
function routerForm(n){
 const i=selectedPort,p=n.ports[i];
 return portForm(n)+p.nets.map((c,j)=>{
   const base='ports.'+i+'.nets.'+j+'.';
   return `<div class="divider"></div>${ipFields(base)}<div class="small">${M.usable(c.ip,c.bits)?'Nối trực tiếp · '+M.range(c.ip,c.bits).label:c.ip?'Kiểm tra IP và mask':'Chưa đặt IP'}</div>
    ${field(base+'tag','Thẻ VLAN · để trống nếu không gắn thẻ','Không gắn thẻ')}
    ${p.nets.length>1?action('sub-'+j,'Bỏ giao diện này','danger'):''}`
 }).join('')+`<div class="small">Nối cổng access thì để trống thẻ. Với trunk, đặt ID VLAN khác nhau cho từng giao diện con.</div>
  ${p.nets.length<16?action('sub','＋ Thêm giao diện con'):''}
  <details id="routePane" ${n.routes?'open':''}><summary>Bảng định tuyến</summary><div class="stack">
  ${facts(M.interfaces(n).filter(e=>e.c.ip&&M.usable(e.c.ip,e.c.bits)).map(e=>[port(n,e.p)+(e.tag?'.'+e.tag:''),M.range(e.c.ip,e.c.bits).label]))}
  ${textArea('routes','Tuyến tĩnh · mạng/prefix và IP kế tiếp','192.168.20.0/24 10.0.0.2')}
  <p class="small">Mỗi dòng một tuyến. Ví dụ tuyến mặc định <code>0.0.0.0/0 10.0.0.2</code>. Next hop phải nối trực tiếp.</p></div></details>`+poolForm(n);
}
function hostForm(n){
 const link=M.atPort(g,n.id,0);
 let out=`<div class="row apart">${checkBox('ports.0.up','Bật Eth0')}${link?action('wire','Xem dây'):''}</div><div class="mono">MAC · ${MAC(n)}</div>`;
 if(n.type==='pc')out+=choice('auto','Nhận cấu hình IPv4',[[false,'IP tĩnh'],[true,'Tự động · DHCP']]);
 if(n.auto)out+=facts([['IP',n.ip?n.ip+'/'+M.prefix(n.bits):'Chưa nhận'],['Gateway',n.gw],['DNS',n.dns]])+action('lease','Xin IP qua DHCP','run')+
 '<div class="small">Nếu chưa có IP, lần chạy Ping, DNS hoặc Web sẽ tự xin. Sửa cấu hình mạng sẽ xóa các lease mô phỏng.</div>';
 else out+=ipFields()+`<p class="small">${M.usable(n.ip,n.bits)?'Mạng · '+M.range(n.ip,n.bits).label:'Kiểm tra IPv4 và mặt nạ.'} Prefix nhận 24, /24 hoặc 255.255.255.0.</p>`+field('gw','Default gateway','Có thể bỏ trống trong LAN')+field('dns','Máy DNS','IP máy phân giải tên');
 out+=`<div class="row">${action('source','Làm nguồn')}${action('target','Làm đích Ping')}</div>`;
 if(n.type==='srv')out+=`<div class="divider"></div>${checkBox('http','Web · HTTP cổng '+esc(n.httpPort))}${checkBox('dnsOn','DNS · UDP cổng 53')}
  ${textArea('records','Bản ghi A · một tên và IP mỗi dòng','may.test 192.168.1.2')}
  <p class="small">Tên phải trỏ tới IP máy phục vụ web. Máy DNS và máy web có thể trùng nhau.</p>`+poolForm(n);
 return out
}
function configuration(){
 if(modeWire)return `<div class="stack"><h2>Nối dây Ethernet</h2><p>Chọn hai thiết bị trên bàn. Mỗi đầu cần một cổng trống. Chọn lại thiết bị đầu nếu muốn bỏ chọn.</p>
  <p class="hint">Cổng xanh đang kết nối. Cổng xám chưa có dây. Đường nét đứt xanh là trunk, nét đứt đỏ báo cổng hoặc thiết bị tắt.</p>
  ${action('end-wire','Xong · về chọn thiết bị','dark')}</div>`;
 const w=wire(selectedWire);
 if(w){
  const a=node(w.a),b=node(w.b);
  return `<div class="stack"><h2>Cáp Ethernet</h2><div class="chip">${active(w)?'Có tín hiệu':'Mất liên kết'}</div>
   ${action('firstEnd',esc(namePort(a,w.p)))}<p class="muted">↕ Chọn đầu dây để cấu hình cổng</p>${action('secondEnd',esc(namePort(b,w.q)))}
   <div class="hint">Có tín hiệu vật lý chưa bảo đảm VLAN và IP đã đúng.</div>${action('remove','Tháo dây','danger')}</div>`
 }
 const d=node(selected);
 if(!d)return `<div class="stack instruction"><h2>Dựng mạng của bạn</h2>
 <ol><li>Kéo thiết bị vào sơ đồ, hoặc bấm biểu tượng để thêm.</li><li>Bấm <b>Nối dây</b>, chọn hai thiết bị và hai cổng. Nhấn Esc khi nối xong.</li><li>Bấm thiết bị để đổi IP, VLAN hoặc dịch vụ. Bấm vào dây để tháo.</li><li>Chọn máy nguồn và phép thử, bấm <b>Từng bước</b> hoặc <b>Chạy</b>.</li></ol>
 <div class="hint">Thử tạo PC1, PC2 và một switch. Địa chỉ mặc định là 192.168.1.11 và .12, cùng mạng /24.</div>${action('help','Xem hướng dẫn chi tiết')}</div>`;
 return `<form class="stack" id="settings" autocomplete="off">
  <div class="title-icon">${icon(d.type)}<div><h2>${esc(d.name)}</h2><span class="muted">${M.types[d.type]} · ${d.ports.filter((_,p)=>M.atPort(g,d.id,p)).length}/${d.ports.length} cổng có dây</span></div></div>
  <div class="row">${action('admin','Quản trị','dark')}${['rt','sw'].includes(d.type)?action('cli','>_ CLI'):''}</div>
  ${field('name','Tên thiết bị','Tên',32)}
  ${checkBox('on','Bật nguồn')}
  <div class="divider"></div>
  ${d.type==='rt'?routerForm(d):d.type==='sw'?switchForm(d):hostForm(d)}
  <div class="row apart">${action('commit','Áp dụng','dark')}${action('remove','Xóa thiết bị','danger')}</div>
  <p class="small">Thay đổi được lưu khi rời ô. Ctrl+Z để hoàn tác.</p>
 </form>`;
}
function explainFrame(ev,from,to,prior){
 if(!ev.w)return '';
 if(from.type==='rt'&&prior&&(ev.sip!==prior.sip||ev.dip!==prior.dip))return 'So với đầu vào router, địa chỉ IP đã thay đổi do NAT. Xem lượt dịch ngay phía trước để đối chiếu cả cổng.';
 if(from.type==='rt'&&prior&&ev.ttl!==undefined&&prior.ttl===ev.ttl+1){
  return 'Qua '+from.name+', TTL giảm từ '+prior.ttl+' xuống '+ev.ttl+'. IP đích giữ nguyên. Router tạo khung mới với MAC của cổng ra và MAC của chặng kế tiếp.'
 }
 if(to.type==='sw'&&!ev.dv)return 'Khung đến cổng nhưng không qua được bước kiểm tra VLAN. Switch không học MAC từ khung này.';
 if(ev.tag)return 'Thẻ 802.1Q ghi VLAN '+ev.tag+' trong khung Ethernet. Nhờ đó nhiều VLAN dùng chung dây mà vẫn giữ miền quảng bá riêng.';
 if(from.type==='sw'&&ev.dm!=='ff:ff:ff:ff:ff:ff')return 'Switch chuyển khung trong VLAN. Đối chiếu với lượt vào switch để thấy cặp MAC được giữ nguyên.';
 if(ev.kind==='ARP hỏi')return 'ARP tìm địa chỉ MAC ứng với một IPv4 trong LAN. MAC đích toàn ff là quảng bá. Nếu IP đích ở xa, máy cần tìm MAC của gateway.';
 if(ev.kind==='ARP đáp')return 'Bên trả lời gửi MAC của mình cho bên hỏi. Lần gửi tiếp theo trong phép thử sẽ dùng lại kết quả ARP.';
 if(ev.kind==='Discover')return 'PC chưa có địa chỉ nên dùng IP nguồn 0.0.0.0. IP đích 255.255.255.255 là quảng bá trong mạng cục bộ.';
 if(ev.kind==='Offer'||ev.kind==='Request')return 'Địa chỉ vẫn đang được đề nghị. PC chỉ ghi nhận cấu hình khi nhận được DHCP ACK.';
 if(ev.kind==='DNS hỏi')return 'Địa chỉ đích ở bước này là của máy phân giải DNS. PC đang hỏi IP của trang web trước khi kết nối.';
 if(ev.kind==='SYN')return 'Đây là bước đầu của bắt tay TCP. Đọc cổng nguồn tạm và cổng dịch vụ đích ở dòng Giao thức. NAT có thể thay đổi chúng.';
 if(ev.kind==='HTTP GET')return 'TCP đã sẵn sàng. Trình duyệt mới gửi yêu cầu lấy tài nguyên ở đường dẫn / của máy chủ.';
 if(ev.kind==='Echo Request')return 'Ping dùng ICMP, không dùng cổng TCP hay UDP. Cần có cả đường về để nhận Echo Reply.';
 if(to.type==='sw')return 'Switch học MAC nguồn từ cổng nhận trong đúng VLAN. Bấm vào switch để xem bảng MAC tại bước này.';
 return ''
}
function packet(){
 const ev=current();
 if(!ev)return `<div class="stack"><h2>Chờ gói đầu tiên</h2><p>Chọn máy nguồn và đích bên dưới sơ đồ, sau đó bấm Chạy hoặc Từng bước.</p><p class="hint">Màu xanh là liên kết đang đi qua. Chọn một lượt trong nhật ký để xem lại IP, MAC và nhãn VLAN trên dây.</p></div>`;
 const from=node(ev.from),to=node(ev.to);
 const prior=steps.slice(0,pos).reverse().find(e=>e.w&&e.to===ev.from&&e.kind===ev.kind);
 const hint=explainFrame(ev,from,to,prior);
 const title=ev.error?'Dừng tại '+to.name:ev.w?from.name+' → '+to.name:to.name;
 const info=[];
 if(ev.w){
   info.push(['Cổng gửi',namePort(from,ev.p)],['Cổng nhận',namePort(to,ev.q)],['Trên dây',ev.tag?'802.1Q · VLAN '+ev.tag:'Không gắn thẻ']);
   if(ev.sv||ev.dv)info.push(['VLAN nội bộ',ev.sv&&ev.dv&&ev.sv!==ev.dv?ev.sv+' → '+ev.dv:String(ev.sv||ev.dv)]);
 }
 if(ev.sm)info.push(['MAC nguồn',ev.sm],['MAC đích',ev.dm]);
 if(ev.sip)info.push([ev.proto?.startsWith('ARP')?'IP bên hỏi/đáp':'IP nguồn',ev.sip],[ev.proto?.startsWith('ARP')?'IP cần biết':'IP đích',ev.dip]);
 if(ev.ttl!==undefined)info.push(['TTL',String(ev.ttl)]);
 if(ev.proto)info.push(['Giao thức',ev.proto]);
 return `<div class="stack">
  <div class="row apart"><span class="chip">${esc(ev.kind)}</span><small>Bước ${pos+1} / ${steps.length}</small></div>
  <h2>${esc(title)}</h2>
  ${ev.error?`<div class="errorbox"><b>${esc(ev.desc)}</b><p>${esc(ev.fix)}</p>${action('fix','Mở cấu hình '+esc(to.name))} ${action('deepfix','Quản trị')}</div>`:`<p class="${ev.success?'successbox':'instruction'}">${esc(ev.desc)}</p>`}
  ${facts(info)}
  ${hint?`<div class="hint">${esc(hint)}</div>`:''}
  ${ev.w?action('receiver','Cấu hình '+esc(to.name)):''}
  ${ev.success?`<div class="hint">Có ${steps.filter(e=>e.w).length} lượt qua dây trong phép thử. Chọn một lượt trong nhật ký hoặc kéo thanh tua để đọc các trường của khung.</div>`:''}
 </div>`
}
function inspector(keep=false){
 const root=$('inspector'),top=root.scrollTop;
 const expanded=[...root.querySelectorAll('details[id][open]')].map(d=>d.id);
 $('configTab').setAttribute('aria-pressed',tab==='config');$('packetTab').setAttribute('aria-pressed',tab==='packet');
 root.innerHTML=tab==='config'?configuration():packet();
 if(keep){expanded.forEach(id=>{if($(id))$(id).open=true});root.scrollTop=top}else root.scrollTop=0;
}
function setConfig(el){
 const d=node(selected);if(!d||!el.dataset.key)return;
 const path=el.dataset.key,parts=path.split('.'),k=parts.pop(),owner=parts.reduce((x,key)=>x[key],d);
 const value=el.type==='checkbox'?el.checked:typeof owner[k]==='boolean'?el.value==='true':el.value.trim();
 if(owner[k]===value)return;
 if(k==='name'&&!value){el.value=d.name;return}
 panel.capture(g);remember();owner[k]=value;
 if(k==='auto'&&!value){d.bits=d.bits||'24'}
 if(k!=='name')editReset();else{save();updateSources()}
 if(['auto','mode','on','up'].includes(k))inspector(true);
 else if(k==='name'){$('settings').querySelector('h2').textContent=d.name;if(steps.length)logRows()}
 board();updateStep()
}
$('inspector').addEventListener('change',e=>setConfig(e.target));
$('inspector').addEventListener('submit',e=>{e.preventDefault();document.activeElement.blur();inspector(true);inform('Đã lưu cấu hình.')});
$('inspector').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const act=el.dataset.act,d=node(selected);
 if(el.dataset.port!==undefined){selectedPort=Number(el.dataset.port);inspector(true);return}
 if(act==='admin'||act==='cli')panel.open(act,d.id,selectedPort);
 if(act==='help')$('guide').showModal();
 if(act==='end-wire'){stopWire();inspector()}
 if(act==='commit'){inspector(true);inform('Đã lưu cấu hình.')}
 if(act==='remove')removeThing();
 if(act==='source'){clearSim();$('source').value=d.id;inform('Đã chọn '+d.name+' làm nguồn.');refresh()}
 if(act==='target'){
  if(!d.ip){inform('Máy đích chưa có IP. Xin IP cho máy này trước.');return}
  clearSim();$('target').value=d.ip;$('mode').value='ping';updateSources();refresh()
 }
 if(act==='lease'){clearSim();$('source').value=d.id;$('mode').value='dhcp';updateSources();play()}
 if(act==='wire'){selectedWire=M.atPort(g,selected,selectedPort).id;selected=null;refresh()}
 if(act==='firstEnd'||act==='secondEnd'){
  const w=wire(selectedWire);showNode(...(act==='firstEnd'?[w.a,w.p]:[w.b,w.q]))
 }
 if(act==='sub'||act?.startsWith('sub-')){
   remember();const nets=d.ports[selectedPort].nets;
   if(act==='sub'){let v=10;while(nets.some(c=>+c.tag===v))v+=10;nets.push({ip:'',bits:'24',tag:String(v)})}
   else nets.splice(Number(act.slice(4)),1);
   editReset();board();inspector(true);updateStep()
 }
 if(act==='deepfix'){
  const h=current(),text=h.desc;
  const view=/firewall máy chủ/i.test(text)?'guard':/ACL/.test(text)?'acl':/PPPoE|bridge/i.test(text)?'wan':/Wi-Fi/.test(text)?'radio':/TLS|chứng chỉ|502/.test(text)?'https':/DHCP|Dải cấp/.test(text)?'pool':/DNS/.test(text)?'dns':/HTTP|TCP/.test(text)?'site':/STP/.test(text)?'stp':/tuyến|hop/.test(text)?'route':/Gói đi vẫn/.test(text)?'nat':'ports';
  panel.open(view,h.to,h.focus||0)
 }
 if(act==='fix'||act==='receiver'){
  const h=current();showNode(h.to,clamp(h.focus??h.q??0,0,node(h.to).ports.length-1));
  if(h.error&&/DHCP|Dải cấp/.test(h.desc)&&$('poolPane'))$('poolPane').open=true;
  if(h.error&&/tuyến|next hop/i.test(h.desc)&&$('routePane'))$('routePane').open=true;
  if(innerWidth<=970)$('configTab').scrollIntoView({block:'start'})
 }
});

function duration(){return 1000/Number($('speed').value)}
function buttons(){
 const missing=!$('source').value;
 $('run').disabled=missing;
 $('run').textContent=timer!==null?'Ⅱ Tạm dừng':pos>=0&&pos<steps.length-1?'▶ Tiếp tục':'▶ Chạy';
 $('step').disabled=missing;
 $('last').disabled=missing;
 $('back').disabled=pos<0;
 $('scrub').disabled=$('clean').disabled=!steps.length;
 $('scrub').max=steps.length;$('scrub').value=pos+1;
 $('progress').textContent=(pos+1)+' / '+steps.length
}
function pause(){
 clearTimeout(timer);timer=null;buttons()
}
function clearSim(){
 steps=[];pos=-1;currentRun=null;pause();
 $('log').className='empty';
 $('log').textContent='Khi chạy, mỗi dòng sẽ ghi một lần qua dây hoặc một quyết định của thiết bị.';
}
function logRows(){
 $('log').className='';
 $('log').innerHTML=steps.map((h,i)=>{
  const a=node(h.from),b=node(h.to);
  const next=h.w?'→ '+namePort(b,h.q):h.error?'Cần kiểm tra':h.success?'Hoàn thành':'Xử lý tại máy';
  const brief=h.w?(h.sip?h.sip+' → '+h.dip:h.proto||'')+(h.tag?' · VLAN '+h.tag:''):h.desc;
  return `<button type="button" data-step="${i}" class="${h.error?'fail':''}"><span>${i+1}</span><b>${esc(h.kind)}</b><span>${esc(h.w?namePort(a,h.p):a.name)}</span><span>${esc(next)}</span><span>${esc(brief)}</span></button>`
 }).join('');
}
function updateStep(){
 buttons();
 const h=current(),bar=$('narrate'),log=$('log');
 bar.className=h?.error?'error':h?.success?'success':'';
 if(!h)bar.textContent=!firstPc()?'Thêm máy tính để bắt đầu. Kéo nền để di chuyển sơ đồ.':'Bấm Từng bước để đi chậm, Chạy để xem tự động, hoặc Kết quả để tìm ngay chỗ bị chặn.';
 else{
  const title=h.w?node(h.from).name+' → '+node(h.to).name:node(h.to).name;
  bar.innerHTML=`<b>${esc(h.kind)}${h.desc.startsWith(title+' ·')?'':' · '+esc(title)}</b> ${esc(h.desc)} ${h.fix?esc(h.fix):''}`
 }
 log.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
 const row=log.children[pos];
 if(row){
  row.setAttribute('aria-pressed','true');
  const box=log.getBoundingClientRect(),r=row.getBoundingClientRect();
  if(r.top<box.top)log.scrollTop+=r.top-box.top;
  if(r.bottom>box.bottom)log.scrollTop+=r.bottom-box.bottom;
 }else log.scrollTop=0
}
function prepare(){
 if(!$('source').value)return false;
 modeWire=false;first=null;wireMessage();
 if(!steps.length){
   const opts={source:+$('source').value,mode:$('mode').value,target:$('target').value};
   panel.capture(g);steps=M.simulate(g,opts);
   currentRun={lease:steps.findIndex(e=>e.lease),applied:false};
   logRows()
 }
 return !!steps.length
}
function go(i){
 pos=clamp(i,-1,steps.length-1);tab='packet';selectedWire=null;
 if(currentRun&&currentRun.lease>=0&&!currentRun.applied&&pos>=currentRun.lease){
  const lease=steps[currentRun.lease].lease;
  const d=node(lease.id);
  if(!d.auto)remember();
  Object.assign(d,lease,{auto:true});currentRun.applied=true;updateSources();save()
 }
 refresh();
}
function tick(){
 if(pos+2<steps.length)timer=setTimeout(tick,duration());
 else timer=null;
 go(pos+1)
}
function play(){
 if(timer!==null){pause();return}
 if(pos>=0&&pos===steps.length-1)clearSim();
 if(prepare())tick()
}
function moveStep(i){
 pause();if(prepare())go(i)
}
$('run').onclick=play;
$('last').onclick=()=>moveStep(Infinity);
$('step').onclick=()=>{if(pos>=0&&pos===steps.length-1)clearSim();moveStep(pos+1)};
$('back').onclick=()=>moveStep(pos-1);
$('scrub').oninput=e=>moveStep(Number(e.target.value)-1);
$('speed').onchange=()=>{if(timer!==null){clearTimeout(timer);timer=setTimeout(tick,duration())}};
$('log').onclick=e=>{const r=e.target.closest('[data-step]');if(r)moveStep(+r.dataset.step)};
$('clean').onclick=()=>{clearSim();refresh()};
function newTest(){clearSim();board();updateStep();if(tab==='packet')inspector()}
$('target').oninput=newTest;
$('target').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();play()}};
$('source').onchange=newTest;
$('mode').onchange=()=>{
 const action=$('mode').value;
 $('target').disabled=action==='dhcp';
 if(action==='dns'&&(!$('target').value||M.ipNum($('target').value)!==null))$('target').value='may.test';
 newTest()
};
$('configTab').onclick=()=>{pause();tab='config';board();inspector()};
$('packetTab').onclick=()=>{tab='packet';stopWire();inspector()};
$('palette').innerHTML=Object.entries(M.types).map(([type,name])=>`<button type="button" data-type="${type}" title="Kéo hoặc bấm để thêm ${name}">${icon(type)}${name}</button>`).join('');
$('cable').onclick=switchWire;
$('sample').innerHTML=M.samples.map(([value,title])=>`<option value="${value}">${esc(title)}</option>`).join('');
$('sample').onchange=()=>loadModel(M.preset($('sample').value));
$('restart').onclick=()=>loadModel(M.preset(g.sample));
$('new').onclick=()=>loadModel(M.preset('blank'));
$('undo').onclick=()=>undo(false);
$('redo').onclick=()=>undo(true);
$('help').onclick=()=>{pause();$('guide').showModal()};
$('closeHelp').onclick=$('gotIt').onclick=()=>$('guide').close();
$('joinForm').onsubmit=finishJoin;
$('closeJoin').onclick=()=>$('join').close();
$('join').onclose=()=>{if(first){first=null;wireMessage();paintDevices()}joinEnds=null};
$('export').onclick=()=>{
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)],{type:'application/json'}));
 a.href=url;a.download='so-do-mang.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
};
$('import').onclick=()=>{pause();$('file').click()};
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 if(file.size>1024*1024){inform('Tệp lớn hơn 1 MB. Hãy chọn tệp JSON từ Xưởng mạng.');return}
 try{const next=M.validate(JSON.parse(await file.text()));loadModel(next)}
 catch{inform('Tệp không đúng định dạng Xưởng mạng. Hãy dùng tệp JSON đã xuất từ bàn này.',6000)}
};
$('fit').onclick=fitAll;
$('plus').onclick=()=>zoom(1.23);
$('minus').onclick=()=>zoom(1/1.23);
$('plabel').onclick=()=>{hasLabels=!hasLabels;stateBar();drawLines()};
const within=(x,y)=>{
 const r=$('board').getBoundingClientRect();
 return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom
};
function press(e){
 if(e.button!==0||drag||e.target.closest('.viewbar'))return;
 const tool=e.target.closest('[data-type]'),dev=e.target.closest('[data-id]'),link=e.target.closest('[data-wire]');
 if(e.currentTarget===$('palette')&&!tool)return;
 const id=dev?+dev.dataset.id:null;
 const kind=tool?'add':dev?'device':link?'link':'pan';
 const x=e.clientX,y=e.clientY;
 e.preventDefault();document.activeElement?.blur();pause();
 drag={kind,id,x,y,pid:e.pointerId,el:e.currentTarget,link:link?+link.dataset.wire:null,type:tool?.dataset.type,
  cam:{...cam},before:dev?M.clone(g):null,dx:dev?node(id).x:0,dy:dev?node(id).y:0,moved:false};
 e.currentTarget.setPointerCapture(e.pointerId);
}
function move(e){
 if(!drag||drag.pid!==e.pointerId)return;
 const d=drag,x=e.clientX,y=e.clientY,dx=x-d.x,dy=y-d.y;
 if(!d.moved&&Math.hypot(dx,dy)<5)return;
 d.moved=true;
 if(d.kind==='add'){
  if(!d.pic){
   d.pic=document.createElement('div');d.pic.className='dragpic';d.pic.innerHTML=icon(d.type);document.body.appendChild(d.pic)
  }
  d.pic.style.left=x+'px';d.pic.style.top=y+'px';
  $('board').classList.toggle('dropping',within(x,y))
 }else if(d.kind==='device'&&!modeWire){
  const n=node(d.id);
  n.x=clamp(Math.round(d.dx+dx/cam.z),75,3765);
  n.y=clamp(Math.round(d.dy+dy/cam.z),65,1750);
  const el=$('devices').querySelector('[data-id="'+d.id+'"]');
  el.style.left=n.x+'px';el.style.top=n.y+'px';
  drawLines();$('animate').replaceChildren()
 }else if(d.kind==='pan'){
  cam.x=d.cam.x+dx;cam.y=d.cam.y+dy;transform()
 }
}
function release(e){
 if(!drag||drag.pid!==e.pointerId)return;
 const d=drag;drag=null;
 d.pic?.remove();$('board').classList.remove('dropping');
 if(d.el.hasPointerCapture(e.pointerId))d.el.releasePointerCapture(e.pointerId);
 if(e.type!=='pointerup'){
  if(d.before){g=d.before;board()}
  return
 }
 if(d.kind==='add'){
   if(!d.moved)addDevice(d.type);
   else if(within(e.clientX,e.clientY)){
    const p=worldPos(e.clientX,e.clientY);addDevice(d.type,p.x,p.y)
   }
 }else if(d.kind==='device'){
   if(!d.moved)clickNode(d.id);
   else if(!modeWire){
    const n=node(d.id);
    if(g.nodes.some(a=>a.id!==n.id&&Math.abs(a.x-n.x)<106&&Math.abs(a.y-n.y)<125)){
     n.x=d.dx;n.y=d.dy;inform('Chỗ này đã có thiết bị. Hãy kéo sang vị trí trống.')
    }else if(n.x!==d.dx||n.y!==d.dy){remember(d.before);save()}
    board()
   }
 }else if(!d.moved){
   if(d.kind==='link'){
    modeWire=false;first=null;selectedWire=d.link;selected=null;tab='config'
   }else if(modeWire)first=null;
   else{selected=null;selectedWire=null;tab='config'}
   wireMessage();refresh()
 }
}
$('board').addEventListener('pointerdown',press);
$('palette').addEventListener('pointerdown',press);
document.addEventListener('pointermove',move);
document.addEventListener('pointerup',release);
document.addEventListener('pointercancel',release);
$('board').addEventListener('wheel',e=>{
 if(!e.ctrlKey||drag)return;
 e.preventDefault();
 const r=$('board').getBoundingClientRect();
 zoom(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)
},{passive:false});
$('palette').onclick=e=>{const b=e.target.closest('[data-type]');if(e.detail===0&&b)addDevice(b.dataset.type)};
$('devices').onclick=e=>{const b=e.target.closest('[data-id]');if(e.detail===0&&b)clickNode(+b.dataset.id)};
document.addEventListener('keydown',e=>{
 if(drag||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'){if(modeWire){stopWire();inspector()}else pause();return}
 if(e.target.closest('input,select,textarea'))return;
 const k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();undo(k==='y'||e.shiftKey)}
 if(e.key==='Delete'&&tab==='config'&&!modeWire)removeThing()
});
panel=BangLab({
 M,esc,$,get:()=>g,log:()=>steps.slice(0,pos+1),pick:()=>selected,port:()=>selectedPort,
 opts:()=>({source:+$('source').value,mode:$('mode').value,target:$('target').value}),pause,
 history:()=>past.length,undo:()=>undo(false),load:key=>loadModel(M.preset(key)),
 apply:d=>{
  const tmp=M.clone(g);tmp.nodes[tmp.nodes.findIndex(n=>n.id===d.id)]=d;
  M.validate(tmp);panel.capture(g);remember();g=tmp;selected=d.id;selectedWire=null;selectedPort=Math.min(selectedPort,d.ports.length-1);tab='config';
  modeWire=false;first=null;wireMessage();editReset();refresh()
 },
 replay:(options,i,trace)=>{
  clearSim();$('mode').value=options.mode;$('target').value=options.target;updateSources(options.source);
  modeWire=false;first=null;wireMessage();steps=trace;
  currentRun={lease:steps.findIndex(e=>e.lease),applied:false};logRows();go(i);$('board').scrollIntoView({block:'center'})
 }
});
resetWorkspace(true);
function openDeepLink(){
 const key=location.hash.slice(5);
 if(location.hash.startsWith('#lab-')&&M.X.samples.some(a=>a[0]===key)){
  loadModel(M.preset(key));
  try{history.replaceState(null,'',location.pathname+location.search)}catch{location.hash=''}
 }
}
openDeepLink();
window.addEventListener('hashchange',openDeepLink);
new ResizeObserver(()=>{if(!drag)fitAll()}).observe($('board'));
})();
