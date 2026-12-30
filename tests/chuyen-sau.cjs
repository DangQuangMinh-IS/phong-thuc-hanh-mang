'use strict';
// Chạy bộ tạo kịch bản độc lập với giao diện. Không cần cài gói npm.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const lessons = new Map();
const target = {addEventListener() {}};
const context = vm.createContext({window:target,document:target,register:l=>lessons.set(l.id,l)});
for (const file of ['san','mang','ung-dung','tls']) {
  const src = fs.readFileSync(path.join(__dirname,'../sau',file+'.js'),'utf8');
  vm.runInContext(src,context,{filename:file+'.js'});
  if (file==='san') vm.runInContext('ChuyenSau.add=register',context);
}
let scenarios=0,steps=0;
assert.equal(lessons.size,12);
for(const lesson of lessons.values()){
  assert.ok(lesson.quiz[1][lesson.quiz[2]],lesson.id);
  for(let m=0;m<(lesson.cases?.length||1);m++){
    const run=lesson.build(m);
    scenarios++;
    assert.ok(run.length>=2);
    for(const step of run){
      steps++;
      assert.ok(step.signal&&step.title&&step.body&&step.fields.length);
      assert.ok(['>','<','=','!','·','x'].includes(step.dir));
      assert.ok(!step.link||lessons.has(step.link));
      assert.doesNotMatch(JSON.stringify(step),/undefined|NaN/);
      // Bài DNAT thử lại sau khi đặt quy tắc chuyển tiếp.
      if(step.dir==='!' && !(lesson.id==='nat' && m===4))assert.equal(run.at(-1),step);
    }
  }
}
const play=(id,m=0)=>lessons.get(id).build(m);
for(const [m,ip] of [[0,21],[1,20],[6,22]]){
  assert.equal(play('nat',m).at(-1).fields[1][1],'192.168.1.'+ip+':51514');
}
assert.match(play('nat',2).at(-1).signal,/1234/);
assert.equal(play('nat',3).at(-1).dir,'!');
assert.deepEqual(Array.from(play('nat',4),s=>s.dir),['!','·','<']);
assert.deepEqual(Array.from(play('tcp').slice(0,3),s=>s.fields[1][1]),['—',1001,5001]);
assert.equal(play('tcp',1)[2].dir,'x');
assert.equal(play('tcp',2).at(-1).fields[0][1],'CLOSED');
for(let m=1;m<=4;m++){
  const run=play('byte',m);
  const lost=run.findIndex(s=>s.dir==='x');
  assert.equal(lost,2*m-1);
  assert.equal(run[lost].fields[0][1],1000*m+1);
  assert.equal(run.filter(s=>s.signal==='ACK 5001').length,1);
  assert.equal(run.at(-1).fields[3][1],'0 / 4.000 B');
}
assert.match(play('tab')[3].fields.at(-1)[1],/Tab 2/);
assert.equal(play('tab',2)[1].fields[1][1],4);
assert.equal(play('tls').at(-1).fields[1][1],'200 OK');
for(let i=1;i<=7;i++){
  const run=play('tls',i);
  assert.equal(run.at(-1).dir,'!');
  assert.equal(run.some(s=>s.signal==='Application Data'),i===7);
}
for(let i=1;i<=4;i++)assert.equal(play('ca',i).at(-1).dir,'!');
assert.equal(play('record',1).at(-1).dir,'!');
function follow(step){
 const [mode,pos]=step.at.split('/').map(Number);
 return play(step.link,mode)[pos-1];
}
const socket=follow(play('di')[14]);
assert.equal(socket.dir,'<');
assert.equal(socket.fields[1][1],'192.168.1.20:51514');
for(const step of [play('di')[15],play('tls').at(-1)]){
 const tab=follow(step);
 assert.equal(tab.signal,'Stream 3');
 assert.match(tab.title,/đủ phản hồi cho tab 2/);
}
const failure=play('tls',7).at(-1);
assert.match(follow(failure).title,/Chrome loại/);
const reply=play('record',3);
assert.match(reply[0].title,/phản hồi/);
assert.equal(reply[2].fields[0][1],'443 → 62001');
assert.equal(reply[4].fields[0][1],'443 → 51514');
assert.equal(reply.at(-1).dir,'!');
assert.equal(reply.at(-1).fields[1][1],'S-app');
console.log(lessons.size+' bài, '+scenarios+' kịch bản, '+steps+' lượt bước đạt kiểm tra.');
