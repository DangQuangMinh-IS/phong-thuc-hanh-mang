'use strict';
const ChuyenSau = (() => {
  const $ = id => document.getElementById(id);
  const lessons = [], tools = {};
  const course=window.Nghe;
  const series=course?'Từ mạng đến vận hành':'Kết nối chuyên sâu';
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const num = n => String(n).padStart(2,'0');
  const step = (signal,title,body,fields,dir='>',extra='',ends) =>
    ({signal,title,body,fields,dir,extra,ends});
  const add = lesson => lessons.push(lesson);
  const table = (heads,rows,active=-1) => `<div class="matrix"><table>
    <thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r,i)=>`<tr class="${i===active?'match':''}">${r.map(t=>`<td>${t}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  const band = (values,active) => `<div class="wrapbar">${values.map((v,i)=>`<span class="${i===active?'on':''}">${v}</span>`).join('')}</div>`;
  const point = (icon,label,sub='') => `<div class="point">
    <svg viewBox="-60 -53 120 104" width="102" height="88" aria-hidden="true">${networkDevice(icon)}</svg>
    <strong>${label}</strong><small>${sub}</small></div>`;
  const peers = [[0,'Máy A','192.168.1.20'],[3,'Máy chủ','203.0.113.8']];
  function diagram(s) {
    const [a,b] = s.ends || lesson.ends || peers;
    const way = {'>':'out','<':'in','=':'both','x':'lost','!':'fail','·':'local'}[s.dir];
    return `<div class="route ${way}">${point(...a)}
      <div class="bridge"><strong>${s.signal}</strong><div class="wire"><i></i></div>
      <small>${({out:a[1]+' → '+b[1],in:b[1]+' → '+a[1],both:'Hai đầu',lost:'Mất trên đường',fail:'Dừng tại đây',local:'Xử lý tại chỗ'})[way]}</small></div>
      ${point(...b)}</div>`;
  }
  let lesson,index,steps,timer,mode;
  function stop(){
    clearInterval(timer); timer=null;
    if($('auto')) $('auto').textContent='▷ Tự chạy';
  }
  function show(i) {
    index=i;
    NoiBai.save([lesson.id,mode,i+1].join('/'));
    const s=steps[i];
    if(i===steps.length-1)stop();
    $('meter').textContent=`Bước ${num(i+1)} / ${num(steps.length)}`;
    $('prev').disabled=i===0;
    $('next').textContent=i===steps.length-1?'↻ Xem lại':'Tiếp →';
    $('jump').value=i;
    $('track').querySelectorAll('button').forEach((b,j)=>{
      b.className=j===i?'now':j<i?'past':'';
      b.setAttribute('aria-pressed',j===i);
    });
    $('stage').innerHTML=diagram(s)+s.extra;
    $('story').innerHTML=`<div><div class="eyebrow">${s.dir==='!'?'Cần kiểm tra':lesson.name}</div><h2>${s.title}</h2><p>${s.body}</p>
      ${s.link?`<p><a href="#${s.link}${s.at?'/'+s.at:''}~${NoiBai.path('s')}">Xem bài ${lessons.find(l=>l.id===s.link).name} →</a></p>`:''}${lesson.id==='di'&&i===7?'<a href="index.html#goi/5">So sánh số tương đối ở C04 →</a>':''}</div>
      <div class="readout">${s.fields.map(([k,v])=>`<div><b>${k}</b><span>${v}</span></div>`).join('')}</div>`;
    $('trace')?.querySelectorAll('button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
  }
  function seek(i){stop();show(i)}
  function play(){
    if(timer){stop();return}
    if(index===steps.length-1)show(0);
    $('auto').textContent='Ⅱ Tạm dừng';
    timer=setInterval(()=>show(index+1),Number($('speed').value));
  }
  function trace(){
    if(!$('trace'))return;
    const [a,b]=course?[[0,'Chặng'],[0,'Kết quả']]:lesson.ends||peers;
    $('trace').innerHTML=`<div class="flex between"><b>${a[1]}</b><b>${b[1]}</b></div>`+
      steps.map((s,i)=>{
        const nums=lesson.id==='tcp'?s.fields.slice(0,3).map(([k,v])=>k.split(' ')[0]+' '+v).join(' · '):s.title;
        const direction={'>':'→','<':'←','x':'×','!':'×','=':'↔','·':'•'}[s.dir];
        return `<button data-trace="${i}"><span>${num(i+1)}</span><b>${direction} ${s.signal}</b><small>${nums}</small></button>`;
      }).join('');
    $('trace').onclick=e=>{
      const row=e.target.closest('[data-trace]');
      if(!row)return;
      seek(+row.dataset.trace);
      $('stage').scrollIntoView({block:'start'});
    };
  }
  function simulate(m,i=0) {
    stop();
    mode=m;steps=lesson.build(m);
    $('url').textContent=lesson.id==='tcp'&&m===3?'HTTPS · 51514 ↔ 443':lesson.id==='matma'?['http://hoc.test/chao','https://hoc.test/chao','Công cụ mật mã'][m]:lesson.label||'https://hoc.test/chao';
    trace();
    $('modes').querySelectorAll('button').forEach((el,j)=>el.setAttribute('aria-pressed',j===m));
    $('track').innerHTML=steps.map((s,j)=>`<button data-at="${j}" aria-label="Bước ${j+1}. ${esc(s.title)}" title="${esc(s.title)}"></button>`).join('');
    $('jump').innerHTML=steps.map((s,j)=>`<option value="${j}">${num(j+1)} · ${esc(s.title)}</option>`).join('');
    show(Math.min(i,steps.length-1));
  }
  function open() {
    stop();
    const [key,m,p]=location.hash.slice(1).split('~')[0].split('/');
    const overview=course&&(!key||key==='lo');
    const n=Math.max(0,lessons.findIndex(l=>l.id===key));
    lesson=lessons[n];
    const {id,name,title,lead,cases=[],notes,quiz,refs}=lesson;
    document.title=(overview?'Lộ trình 16 tuần':name)+' • '+series;
    document.querySelector('nav').innerHTML=lessons.map((l,j)=>`<a href="#${l.id}" ${j===n&&!overview?'aria-current="page"':''}><span>${num(j+1)}</span>${l.name}</a>`).join('');
    if(overview){course.overview($('main'));window.scrollTo(0,0);return}
    const [question,answers,correct,why]=quiz;
    const prev=lessons[n-1],next=lessons[n+1];
    $('main').innerHTML=`<div class="eyebrow">${series} · ${num(n+1)} / ${lessons.length}</div>
      ${NoiBai.back()}<h1>${title}</h1><p class="intro">${lead}</p>${course?'<p><a href="#lo">← Lộ trình 16 tuần</a></p><div style="height:12px"></div>':''}
      <div class="stack">
        <section class="panel" aria-label="Mô phỏng từng bước">
          <div id="modes" class="keys">${cases.map((c,j)=>`<button data-case="${j}">${c}</button>`).join('')}</div>
          <div class="scene">
            <div class="sceneTop"><span class="url" id="url"></span><span class="micro" id="meter"></span></div>
            <div id="stage"></div>
          </div>
          <div class="controls flex">
            <button id="prev">← Lùi</button><button id="auto">▷ Tự chạy</button>
            <div class="track" id="track"></div><button id="next" class="primary">Tiếp →</button>
          </div>
          <div class="pad story" id="story" aria-live="polite"></div>
          <div class="bar flex"><select id="jump" aria-label="Đến bước"></select>
            <select id="speed" aria-label="Thời gian mỗi bước"><option value="8000">8 giây</option><option value="4000" selected>4 giây</option><option value="1500">1,5 giây</option></select>
            <button id="last">Xem kết quả</button><button id="reset">Về đầu</button></div>
        </section>
        ${course||['tcp','tls','khoa','byte','tab'].includes(id)?'<details><summary>Xem cả trình tự và chọn lượt cần soi</summary><div id="trace"></div></details>':''}
        <div id="try"></div>
        ${course?course.links(n):NoiBai.returnLinks(n)}
        ${notes.map(([q,a])=>`<details><summary>${q}</summary><div class="gap">${a}</div></details>`).join('')}
        <section class="panel pad"><div class="eyebrow">Tự kiểm tra</div><h2>${question}</h2>
          <div class="keys gap" id="answers">${answers.map((a,j)=>`<button data-answer="${j}">${a}</button>`).join('')}</div>
          <div id="result" role="status"></div></section>
        <div class="micro">Mô phỏng học tập · Tên miền và số liệu ví dụ · Đối chiếu ${refs.map(r=>Array.isArray(r)?`<a href="${r[1]}">${r[0]}</a>`:`<a href="https://www.rfc-editor.org/rfc/rfc${r}.html">RFC ${r}</a>`).join(' · ')}</div>
      </div>
      <div class="foot">${prev?`<a href="#${prev.id}">← ${prev.name}</a>`:'<a href="index.html">← Bài cơ bản</a>'}
      ${next?`<a href="#${next.id}">${next.name} →</a>`:NoiBai.exam}</div>`;
    $('prev').onclick=()=>seek(index-1);
    $('next').onclick=()=>seek((index+1)%steps.length);
    $('auto').onclick=play;
    $('jump').onchange=e=>seek(+e.target.value);
    $('speed').onchange=()=>{if(timer){stop();play()}};
    $('last').onclick=()=>seek(steps.length-1);
    $('reset').onclick=()=>seek(0);
    $('track').onclick=e=>{if(e.target.dataset.at!=null)seek(+e.target.dataset.at)};
    $('modes').onclick=e=>{if(e.target.dataset.case!=null)simulate(+e.target.dataset.case)};
    $('answers').onclick=e=>{
      if(e.target.dataset.answer==null)return;
      const ok=+e.target.dataset.answer===correct;
      $('answers').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));
      $('result').innerHTML=`<div class="gap ${ok?'notice':'tip'}">${ok?'Đúng rồi. ':'Xem lại nhé. '}${why}</div>`;
    };
    simulate(/^\d+$/.test(m)&&+m<cases.length?+m:0,/^\d+$/.test(p)&&+p>0?+p-1:0);
    tools[id]?.($('try'),{simulate});
    window.scrollTo(0,0);
  }
  window.addEventListener('DOMContentLoaded',open);
  window.addEventListener('hashchange',open);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {add,tools,table,band,step};
})();
