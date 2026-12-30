'use strict';
const {cases,run,score,grade,nodes}=require('../do-an/mo-hinh.js');
const assert=require('node:assert/strict');
assert.equal(cases.length,12);
for(const c of cases){
 const before=run(c),after=run(c,c.fix);
 assert.ok(!before.good&&after.good,c.id);
 assert.ok(before.events.some(e=>e.node===c.node));
 for(const x of c.other)assert.ok(!run(c,x).good,x);
 for(const r of [before,after]){
  assert.equal(r.elapsed,r.events.reduce((sum,e)=>sum+e.ms,0));
  assert.ok(r.events.every(e=>nodes[e.node]));
 }
 const answers={node:c.node,cause:c.causes[0],first:c.evidence[1],second:c.evidence[3],rollback:'safe',check:c.verify[1]};
 assert.deepEqual(score(c,answers,after),[2,2,2,2,2]);
 assert.deepEqual(grade(c,answers,after),{points:[2,2,2,2,2],total:10,ok:true});
 assert.ok(grade(c,{...answers,node:''},after).ok,'8 điểm đủ bằng chứng');
 assert.ok(!grade(c,{...answers,node:'',rollback:'skip'},after).ok,'7 điểm');
 for(const missing of [{first:' '},{second:' '},{first:'?'},{second:'?'},{first:'',second:''},{check:''}]){
  const result=grade(c,{...answers,...missing},after);
  assert.ok(result.total>=8&&!result.ok,'Thiếu bằng chứng · '+c.id);
 }
 assert.ok(!grade(c,answers,before).ok);
 assert.ok(!grade(c,answers,null).ok);
 assert.equal(score(c,answers,before)[4],0);
 assert.equal(score(c,{...answers,check:''},after)[4],0);
}
console.log('12 ca · 36 lựa chọn xử lý · 5 tiêu chí đạt kiểm tra.');
if(process.argv.includes('--model'))process.exit(0);
const {chromium}=require('playwright-core');
const base=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..')+'/').href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  p.setDefaultTimeout(7000);
  await p.goto(base+'do-an.html');
  for(const width of [1360,390,320]){
   await p.setViewportSize({width,height:920});
   for(const c of cases){
    await p.goto(base+'do-an.html#'+c.id);
    await p.waitForSelector('nav a[aria-current][href="#'+c.id+'"]');
    await p.evaluate(c=>{
     const $=id=>document.getElementById(id),els=$('report').elements;
     const test=(condition,label)=>{if(!condition)throw Error(c.id+' '+label)};
     const check=()=>test(document.body.scrollWidth<=innerWidth+1,'overflow '+innerWidth+' -> '+document.body.scrollWidth);
     test($('map').querySelectorAll('button').length===17,'map');
     for(const btn of $('map').querySelectorAll('button')){
      btn.click();test($('inspect').textContent.includes(btn.textContent.trim()),'node');check();
     }
     $('last').click();test($('story').innerText.length>20,'story');
     $('report').requestSubmit();test($('result').innerText.includes('0 / 10'),'empty');
     const set=(k,v)=>{const x=els.namedItem(k);x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))};
     set('action',c.other[0]);$('apply').click();$('undo').click();test($('post').disabled,'undo');
     set('action',c.fix);set('rollback','safe');$('apply').click();
     $('pre').click();$('post').click();test($('post').getAttribute('aria-pressed')==='true','switch');
     set('node',c.node);set('cause',c.causes[0]);set('first',c.evidence[1]);set('second',c.evidence[3]);
     set('check','wrong');$('report').requestSubmit();test($('result').innerText.includes('Cần đối chiếu'),'evidence');
     set('check',c.verify[1]);$('report').requestSubmit();
     test($('result').innerText.includes('10 / 10 · Đạt'),'score '+$('result').innerText);
     $('nhat-ky').open=true;
     for(const opt of $('jump').options){
      $('jump').value=opt.value;$('jump').dispatchEvent(new Event('change'));check();
     }
    },c);
   }
   console.log(width,'px, 12 ca đã thử và chấm.');
  }
  const download=p.waitForEvent('download');await p.click('#export');assert.equal((await download).suggestedFilename(),'quan-may-restore.txt');
  await p.reload();assert.match(await p.innerText('#best'),/12 \/ 12/);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
