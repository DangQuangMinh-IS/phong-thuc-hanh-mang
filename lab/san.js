'use strict';
const Lab=(()=>{
 const $=s=>document.getElementById(s),main=$('main'),views={},M=Mach,K=Khung;
 const E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
 const pages=[['lo','Lộ trình'],['goi','Dựng gói'],['doc','Đọc PCAP'],['tang','Thí nghiệm tầng'],['socket','Socket thật'],['may','Dựng server'],['web','Vòng đời web'],['linux','Vận hành']];
 const options=(items,selected)=>items.map(v=>{
  const [id,name]=Array.isArray(v)?v:[v,v];
  return `<option value="${E(id)}" ${String(id)===String(selected)?'selected':''}>${E(name)}</option>`
 }).join('');
 const sel=(id,label,items,selected)=>`<label>${E(label)}<select id="${id}">${options(items,selected)}</select></label>`;
 const inp=(id,label,value,length=80)=>`<label>${E(label)}<input id="${id}" spellcheck="false" autocomplete="off" maxlength="${length}" value="${E(value)}"></label>`;
 const tip=(s,kind='')=>`<div class="tip ${kind}">${s}</div>`;
 const code=s=>`<pre>${E(s)}</pre>`;
 const btn=(k,t,cls='')=>`<button type="button" data-b="${k}" class="${cls}">${E(t)}</button>`;
 const bar=(title,text)=>`<div class="heading"><h1>${title}</h1><p>${text}</p></div>`;
 const download=(content,name)=>{
  const url=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'})),a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 };
 const key='mang-tien-do-v2';
 let marks={},page='',clean=()=>{};
 try{marks=JSON.parse(localStorage.getItem(key))||{}}catch{}
 function navigation(){
  $('nav').innerHTML=pages.map(([id,name],i)=>`<a href="#${id}" ${id===page?'aria-current="page"':''}><small>${marks[id]?'✓':'0'+(i+1)}</small>${name}</a>`).join('')
  const nav=$('nav'),current=nav.querySelector('[aria-current]');
  if(current)nav.scrollLeft=current.offsetLeft-nav.firstElementChild.offsetLeft-(nav.clientWidth-current.offsetWidth)/2
 }
 function done(id=page){marks[id]=true;try{localStorage.setItem(key,JSON.stringify(marks))}catch{}navigation()}
 function quiz(id,list){
  const el=$(id);let count=0;
  el.innerHTML=`<h2>Tự kiểm tra</h2><p id="qResult" class="sub">Chọn câu trả lời để xem giải thích.</p>`+list.map(([q,opts],i)=>`<div class="question"><strong>${i+1}. ${E(q)}</strong><div class="row">${opts.map((a,j)=>`<button data-answer="${i}-${j}">${E(a)}</button>`).join('')}</div><div id="ans${i}"></div></div>`).join('');
  el.onclick=e=>{
   const b=e.target.closest('[data-answer]');if(!b||b.disabled)return;
   const [i,j]=b.dataset.answer.split('-').map(Number),ok=list[i][2]===j;
   $('ans'+i).innerHTML=tip((ok?'Đúng. ':'Thử lại. ')+E(list[i][3]),ok?'good':'bad');
   if(ok){count++;b.parentNode.querySelectorAll('button').forEach(el=>el.disabled=true);b.classList.add('chosen')}
   $('qResult').textContent=count+' / '+list.length+' câu đúng.'+(count===list.length?' Đã đánh dấu bài này.':'');
   if(count===list.length)done()
  }
 }
 function route(){
  clean();main.replaceChildren();main.onclick=null;main.onchange=null;main.oninput=null;
  page=location.hash.slice(1);if(!Object.hasOwn(views,page))page='lo';
  navigation();clean=views[page]()||(()=>{});scrollTo(0,0)
 }
 addEventListener('hashchange',route);
 addEventListener('DOMContentLoaded',route);
 return {$,main,M,K,E,views,options,sel,inp,btn,tip,code,bar,download,quiz,marks,done}
})();
