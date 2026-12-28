'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const base=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..')+'/').href;
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  p.setDefaultTimeout(5000);
  await p.goto(base+'hoc-nghe.html#lo');await p.check('input[value="16"]');await p.reload();
  assert.match(await p.innerText('#count'),/1 \/ 16/);
  const ids=await p.locator('nav a').evaluateAll(list=>list.map(a=>a.hash));
  assert.equal(ids.length,9);
  for(const width of [1360,390,320]){
   await p.setViewportSize({width,height:900});
   let count=0,steps=0;
   for(const hash of ids){
    await p.goto(base+'hoc-nghe.html'+hash);
    await p.waitForSelector('nav a[aria-current][href="'+hash+'"]');
    const [cases,n]=await p.evaluate(()=>{
     const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
     let n=0;
     const check=()=>{
      if(document.body.scrollWidth>innerWidth+1)throw Error('overflow '+innerWidth+' '+location.hash);
      if(/undefined|NaN/.test($('main').innerText))throw Error('data '+location.hash);
     };
     for(const mode of all('#modes button')){
      mode.click();check();
      for(const btn of all('#track button')){btn.click();n++;check()}
     }
     for(const input of all('#try select,#try input[type=range]')){
      input.value=input.max||input.options.length-1;input.dispatchEvent(new Event('input',{bubbles:true}));check();
     }
     let ok=0;
     for(const btn of all('#answers button')){btn.click();if($('#result .notice'))ok++}
     if(ok!==1)throw Error('quiz');
     return [all('#modes button').length,n];
    });
    count+=cases;steps+=n;
    if(hash==='#code'){
     const send=async re=>{await p.click('#try button.primary');assert.match(await p.innerText('#try pre[aria-live]'),re)};
     await send(/201/);await send(/200/);await p.fill('textarea','{"item":"tra","qty":3}');await send(/409/);await p.fill('textarea','{}');await send(/400/);
    }
    if(hash==='#do')assert.match(await p.innerText('#try'),/5000/);
   }
   console.log(width,count,'kịch bản',steps,'bước');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
