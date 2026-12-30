'use strict';
// Chỉ dùng hồ sơ tạm của Playwright, kể cả khi chạy trên GitHub Pages.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {cases}=require('../do-an/mo-hinh.js');
const base=process.argv[2]||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..')+'/').href;
const weeks=base+'hoc-nghe.html#lo';
const project=id=>base+'do-an.html#'+id;
const count=(page,id,n)=>page.waitForFunction(([id,n])=>document.getElementById(id)?.innerText.startsWith(n+' / '),[id,n]);
const week=n=>'input[data-week][value="'+n+'"]';
async function submit(page,id,patch={}){
 const c=cases.find(x=>x.id===id);
 const answers={node:c.node,cause:c.causes[0],first:c.evidence[1],second:c.evidence[3],rollback:'safe',check:c.verify[1],...patch};
 await page.waitForSelector('nav [aria-current][href="#'+id+'"]');
 return page.evaluate(({answers,action})=>{
  const form=document.getElementById('report');
  const set=(name,value)=>{
   const x=form.elements.namedItem(name);
   x.value=value;
   x.dispatchEvent(new Event('input',{bubbles:true}));
   x.dispatchEvent(new Event('change',{bubbles:true}));
  };
  set('action',action);
  document.getElementById('apply').click();
  for(const [k,v] of Object.entries(answers))set(k,v);
  form.requestSubmit();
  return document.querySelector('#result b').innerText;
 },{answers,action:c.fix});
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',timeout:90000});
 try{
  const ctx=await browser.newContext(),errors=[];
  ctx.setDefaultTimeout(30000);
  ctx.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
  const a=await ctx.newPage(),b=await ctx.newPage();
  await a.goto(weeks);
  await a.evaluate(()=>localStorage.setItem('may.weeks','5,7'));
  await Promise.all([a.reload(),b.goto(weeks)]);
  await Promise.all([a.check(week(1)),b.check(week(2))]);
  await Promise.all([count(a,'count',4),count(b,'count',4)]);
  await Promise.all([a.uncheck(week(5)),b.uncheck(week(1))]);
  await Promise.all([count(a,'count',2),count(b,'count',2)]);
  await a.reload();
  assert.deepEqual(await a.locator('input[data-week]:checked').evaluateAll(els=>els.map(x=>x.value)),['2','7']);
  // Chuyển bài khi tab còn lại lưu tiếp. Không có listener cũ cập nhật sai trang.
  await a.goto(base+'hoc-nghe.html#vlan');await a.waitForSelector('#stage');
  await b.check(week(3));await a.goto(weeks);await count(a,'count',3);
  console.log('Hai tab · thêm và bỏ tuần đồng thời, giữ dữ liệu cũ và tải lại.');
  await Promise.all([a.goto(project('restore')),b.goto(project('dns'))]);
  await a.evaluate(()=>localStorage.setItem('may.incidents.1',JSON.stringify({wifi:9})));
  // Tab đặt dữ liệu mẫu không nhận sự kiện storage của chính nó.
  await a.reload();
  await Promise.all([count(a,'best',1),count(b,'best',1)]);
  assert.match(await submit(a,'restore',{first:'',second:''}),/^8 \/ 10 · Cần đối chiếu/);
  assert.match(await submit(b,'dns',{second:'?'}),/^9 \/ 10 · Cần đối chiếu/);
  assert.match(await submit(b,'dns',{check:''}),/^8 \/ 10 · Cần đối chiếu/);
  for(const page of [a,b])assert.match(await page.innerText('#best'),/^1 \/ 12/);
  const file=a.waitForEvent('download');await a.click('#export');
  const record=await readFile(await (await file).path(),'utf8');
  assert.match(record,/8\/10 · Chưa đạt/);assert.match(record,/3a và 3b/);
  const result=await Promise.all([submit(a,'restore'),submit(b,'dns',{node:''})]);
  assert.deepEqual(result,['10 / 10 · Đạt','8 / 10 · Đạt']);
  await Promise.all([count(a,'best',3),count(b,'best',3)]);
  // Cả hai tab chấm một ca mới cùng lúc. Điểm thấp không hạ điểm cao.
  await Promise.all([a.goto(project('pool')),b.goto(project('pool'))]);
  await Promise.all([submit(a,'pool'),submit(b,'pool',{node:''})]);
  await Promise.all([count(a,'best',4),count(b,'best',4)]);
  await Promise.all([a.reload(),b.reload()]);
  for(const page of [a,b]){
   assert.match(await page.innerText('#best'),/^4 \/ 12/);
   assert.match(await page.innerText('#savedNotice'),/10\/10/);
  }
  await a.goto(project('wifi'));await a.waitForSelector('[href="#wifi"][aria-current]');
  assert.match(await a.innerText('#savedNotice'),/9\/10.*giữ từ trước/);
  console.log('Hai tab · bài thiếu bằng chứng, xuất biên bản, giữ điểm cao nhất và điểm cũ.');
  const blocked=await ctx.newPage();
  await blocked.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw new Error('storage disabled')}});
  });
  await blocked.goto(weeks);await blocked.check(week(3));await count(blocked,'count',1);
  await blocked.goto(project('restore'));
  assert.equal(await submit(blocked,'restore'),'10 / 10 · Đạt');await count(blocked,'best',1);
  assert.match(await blocked.innerText('#savedNotice'),/chặn lưu/);
  assert.deepEqual(errors,[]);
  console.log('Vẫn làm bài được khi trình duyệt chặn lưu.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
