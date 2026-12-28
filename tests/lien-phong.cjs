'use strict';
const assert=require('node:assert/strict');
const O=require('../ops/engine.js'), S=require('../ops/study.js');
const pass=s=>S.grade(s).results[0][1];
assert.ok(pass(O.start()));
for(const [key,value] of Object.entries({dc:false,dns:false,acl:false,tls:false,vlan:20,waf:true})){
 const s=O.start();s[key]=value;assert.ok(!pass(s),key);
}
const s=O.start();s.h.forEach(h=>h.svc=false);
assert.notEqual(O.request(s,'web').status,200);
assert.ok(pass(s));
console.log('Chấm đúng tới TLS, độc lập với tình trạng backend.');
