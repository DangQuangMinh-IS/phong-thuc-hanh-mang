'use strict';
// Cần playwright-core và Chrome. Truyền URL thư mục để thử lại trên Pages.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const base=process.argv[2]||pathToFileURL(require('node:path').resolve(__dirname,'..')+'/').href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage(),errors=[];
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  const go=async path=>{await p.goto(base+path);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))};
  const click=x=>p.locator(x).first().click();
  const match=async(x,r)=>assert.match(await p.innerText(x),r);
  await go('chuyen-sau.html#di/0/14');await click('#story a');
  await match('#story',/62001/);await click('#last');await match('#story',/192.168.1.20:51514/);
  await click('a:has-text("Trở về tình huống")');await match('#meter',/14/);
  await go('chuyen-sau.html#di/0/15');
  await click('#story a');await p.waitForSelector('nav [href="#socket"][aria-current]');
  await match('#stage .match',/192.168.1.20:51514/);await match('#stage .bridge',/Máy chủ → Máy A/);
  await click('a:has-text("Trở về tình huống")');await match('#meter',/15/);
  await click('#next');await click('#story a');
  await p.waitForSelector('nav [href="#tab"][aria-current]');
  await match('#stage .match',/Tab 2\s+\/chao\s+3\s+Hoàn tất/);
  await go('chuyen-sau.html#tls/7/10');
  await click('#story a');await p.waitForSelector('nav [href="#record"][aria-current]');
  await match('#story',/Chrome loại bản ghi phản hồi/);
  await click('#reset');await match('#story',/Máy chủ tạo phản hồi/);
  await click('a:has-text("Trở về tình huống")');await match('#meter',/10 \/ 10/);
  await match('#modes [aria-pressed=true]',/Sửa bản ghi/);
  await go('chuyen-sau.html#socket/2/3');await match('.point',/Máy B/);await click('#next');await match('.point',/62002/);
  await go('index.html#di/9');await match('#story',/:method GET/);await click('#story a');await p.waitForSelector('#stage');
  await click('a:has-text("Trở về tình huống")');await match('#num',/09/);
  await go('index.html#labnet');
  for(const [ip,r] of [['127.7.1.1',/Loopback/],['224.0.0.5',/Multicast/],['255.255.255.255',/Broadcast giới hạn/]]){
   await p.fill('#destIp',ip);await match('#ipResult',r);
  }
  await go('phong-lab.html?ca=may#web');await match('#webSummary',/API 401/);
  await click('[data-step="4"]');await match('#webRead',/EncryptedExtensions · ALPN đã chọn h2/);
  await match('#waterfall',/ID 3/);await p.selectOption('#balance','share');await match('#webSummary',/API 200/);
  await p.selectOption('#nodeDown','both');await match('#waterfall',/Không phát sinh/);
  assert.doesNotMatch(await p.innerText('#waterfall'),/app.css/);
  await go('van-hanh.html?ca=may#monitor');await match('#desk',/MAY-27/);
  await go('index.html#quiz');await click('#casework button');await match('#casework [role=status]',/0 \/ 10/);
  for(const [i,value] of ['192.168.1.11:51514','203.0.113.2:40001','7001','h2','200','401','B','MAY-27','1','2'].entries()){
   const sel='#casework [name=f'+i+']';
   if(i<8)await p.fill(sel,value);else await p.selectOption(sel,value);
  }
  await click('#casework button');await match('#casework [role=status]',/10 \/ 10/);
  await p.fill('#casework [name=f2]','555');
  assert.equal(await p.innerText('#casework [name=f2] + small'),'');
  await match('#casework [role=status]',/đã thay đổi/);
  await click('#casework button');await match('#casework [role=status]',/9 \/ 10/);
  await p.selectOption('#casework [name=f8]','0');
  assert.equal(await p.innerText('#casework [name=f8] + small'),'');
  await match('#casework [role=status]',/đã thay đổi/);
  await click('#casework button');await match('#casework [role=status]',/8 \/ 10/);
  await click('#casework [type=reset]');assert.equal(await p.innerText('#casework [role=status]'),'');
  for(const id of ['di','do','osi','goi','thu','web','http','cum','phien','dong','labnet','network','thi','quiz']){
   await go('index.html#'+id);await p.waitForSelector('a[data-deep]');
   if(['thu','web','phien'].includes(id))assert.ok(await p.locator('main a[download][href$=".zip"]').count());
  }
  assert.deepEqual(errors,[]);console.log('14 bài và các ca liên phòng đạt kiểm tra.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
