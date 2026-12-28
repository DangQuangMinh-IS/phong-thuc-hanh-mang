/* Bộ mô phỏng ngoại tuyến. Một liên kết ứng với một cặp cổng Ethernet. */
const Mach = (()=>{
'use strict';
const types={pc:'Máy tính',sw:'Switch',rt:'Router',srv:'Máy chủ'};
const counts={pc:1,sw:8,rt:4,srv:1};
const clone=o=>JSON.parse(JSON.stringify(o));
const integer=s=>/^(0|[1-9]\d*)$/.test(String(s));
function ipNum(s){
 const a=String(s).split('.');
 return a.length===4&&a.every(e=>integer(e)&&+e<256)?a.reduce((n,e)=>n*256+ +e,0):null;
}
const ipStr=n=>[24,16,8,0].map(k=>(n>>>k)&255).join('.');
const prefix=s=>{
 const t=String(s).replace(/^\//,'');
 if(integer(t))return +t<=32?+t:null;
 const m=ipNum(t);if(m===null)return null;
 const size=2**32-m;const n=Math.log2(size);
 return Number.isInteger(n)?32-n:null;
};
const vid=s=>integer(s)&&+s>=1&&+s<=4094;
const validAddr=s=>ipNum(s)!==null&&+String(s).split('.')[0]>0&&+String(s).split('.')[0]<224&&+String(s).split('.')[0]!==127;
const validBits=b=>prefix(b)!==null&&prefix(b)>0&&prefix(b)<=30;
function range(ip,bits){
 const block=2**(32-prefix(bits)),base=Math.floor(ipNum(ip)/block)*block;
 return {base,end:base+block-1,label:ipStr(base)+'/'+prefix(bits)};
}
function same(a,b,n){
 return ipNum(a)!==null&&ipNum(b)!==null&&validBits(n)&&range(a,n).base===range(b,n).base;
}
function usable(ip,bits){
 if(!validAddr(ip)||!validBits(bits))return false;
 const r=range(ip,bits);return ipNum(ip)>r.base&&ipNum(ip)<r.end;
}
const net=(ip='',bits='24',tag='')=>({ip,bits:String(bits),tag:String(tag)});
const pool=(sub='192.168.1',dns='192.168.1.2',on=false)=>({on,first:sub+'.100',last:sub+'.180',bits:'24',gw:sub+'.1',dns});
const portName=(n,i)=>n.type==='sw'?'F0/'+(i+1):n.type==='rt'?'G0/'+i:'Eth0';
const mac=(n,p=0)=>'02:4d:41:'+[(n.id>>8)&255,n.id&255,p+1].map(x=>x.toString(16).padStart(2,'0')).join(':');
const isHost=d=>d.type==='pc'||d.type==='srv';
const byId=(g,id)=>g.nodes.find(n=>n.id===id);
const atPort=(g,id,p)=>g.links.find(l=>(l.a===id&&l.p===p)||(l.b===id&&l.q===p));
const peer=(w,id)=>w.a===id?[w.b,w.q]:[w.a,w.p];
const tagNum=val=>val===''?0:vid(val)?Number(val):-1;
const endpoint=(n,p,c)=>({n,p,c,tag:tagNum(c.tag??''),id:n.id+'-'+p+'-'+(c.tag||'0')});
function interfaces(n){
 if(isHost(n))return [endpoint(n,0,n)];
 if(n.type!=='rt')return [];
 return n.ports.flatMap((p,i)=>p.nets.map(c=>endpoint(n,i,c)));
}
function nextId(list){
 const max=Math.max(0,...list.map(x=>x.id));
 if(max<65535)return max+1;
 let id=1;while(list.some(x=>x.id===id))id++;
 return id
}
function add(g,type,x,y){
 const id=nextId(g.nodes);
 const used=new Set(g.nodes.map(n=>n.name));let i=1;
 const base={pc:'PC',sw:'SW',rt:'R',srv:'Server'}[type];
 while(used.has(base+i))i++;
 const n={id,type,name:base+i,x,y,on:true,ports:Array.from({length:counts[type]},(_,p)=>{
   if(type==='sw')return {up:true,mode:'access',vlan:'1',allow:'*'};
   if(type==='rt')return {up:true,nets:[net(p<2?'192.168.'+(p+1)+'.1':'')]};
   return {up:true};
 })};
 if(isHost(n)){
   n.auto=false;
   let suffix=type==='pc'?11:2;
   const usedIPs=new Set(g.nodes.flatMap(interfaces).map(e=>e.c.ip));
   while(suffix<254&&usedIPs.has('192.168.1.'+suffix))suffix++;
   n.ip='192.168.1.'+suffix;
   n.bits='24';n.gw='192.168.1.1';n.dns='192.168.1.2'
 }
 if(type==='rt'){n.routes='';n.pool=pool()}
 if(type==='srv'){
  n.dnsOn=true;n.http=true;n.records='may.test '+n.ip;
  n.pool=pool('192.168.1',n.ip)
 }
 g.nodes.push(X.init(n));return n;
}
function connect(g,a,p,b,q){
 if(!a||!b||a===b||!a.ports[p]||!b.ports[q]||atPort(g,a.id,p)||atPort(g,b.id,q))return false;
 const w={id:nextId(g.links),a:a.id,b:b.id,p,q};
 g.links.push(w);return w;
}
const X=(typeof module!=='undefined'&&module.exports?require('./mo-rong.js'):MoRong)({add,connect,byId,atPort,peer,ipNum,ipStr,range,prefix,mac,portName,permits,vid,usable,interfaces,same});
const samples=[
 ['campus','Hai LAN · Quán Mây','PC1 tự xin IP từ R1. Chạy Web tới may.test rồi quan sát ARP, DNS, TCP và HTTP đi qua hai mạng.'],
 ['lan','Cơ bản · Hai PC','Hai PC cùng mạng. Ping từ PC1 tới 192.168.1.12 rồi thử chuyển một cổng sang VLAN 2.'],
 ['trunk','VLAN · Router một dây','Hai VLAN 10 và 20 dùng chung các đường trunk. Router phân biệt chúng bằng hai giao diện con trên G0/0.'],
 ['routes','Hai router · Tuyến tĩnh','R1 và R2 nối qua mạng /30. Mở từng router, xem các tuyến đi và về. Thử xóa tuyến trên R2 rồi ping.'],
 ['badVlan','Tìm lỗi · VLAN','PC1 chưa tới được dịch vụ cấp địa chỉ. Hãy kiểm tra đường đi của VLAN 10 trên hai switch.'],
 ['badGateway','Tìm lỗi · Gateway','Máy có IP nhưng ping liên mạng thất bại. Hãy tìm địa chỉ gateway đúng cho PC1.'],
 ['badDNS','Tìm lỗi · DNS','Thử truy cập bằng IP rồi bằng tên may.test. Kiểm tra bản ghi trên máy DNS.'],
 ['badPool','Tìm lỗi · DHCP','PC1 không nhận được địa chỉ. Kiểm tra dịch vụ và phạm vi cấp phát trên R1.'],
 ...X.samples,
 ['blank','Bàn trống','Kéo hai máy tính và một switch vào bàn. Bấm Nối dây và nối mỗi máy vào một cổng khác nhau của switch.']
];
function preset(key){
 const g={version:1,title:samples.find(x=>x[0]===key)?.[1]||'Mạng mới',nodes:[],links:[],sample:key};
 if(key==='blank')return g;
 if(X.samples.some(a=>a[0]===key))return X.preset(g);
 const host=(n,ip,gw,dns)=>Object.assign(n,{ip,gw,dns});
 const access=(sw,p,v)=>sw.ports[p].vlan=String(v);
 const trunk=(sw,p)=>Object.assign(sw.ports[p],{mode:'trunk',allow:'10,20'});
 const subnet=(r,p,ip,b='24')=>r.ports[p].nets=[net(ip,b)];
 if(key==='lan'){
  const a=add(g,'pc',164,227),s=add(g,'sw',480,227),b=add(g,'pc',796,227);
  connect(g,a,0,s,0);connect(g,s,1,b,0);
  return g
 }
 const dns='192.168.20.10',web='192.168.20.20';
 const a=host(add(g,'pc',88,119),'192.168.10.11','192.168.10.1',dns);
 const b=host(add(g,'pc',88,341),'192.168.10.12','192.168.10.1',dns);
 const s=add(g,'sw',266,230),t=add(g,'sw',694,230);
 const r=add(g,'rt',480,230);
 const ns=host(add(g,'srv',870,119),dns,'192.168.20.1',dns);
 const site=host(add(g,'srv',870,341),web,'192.168.20.1',dns);
 ns.name='DNS';ns.http=false;ns.records='may.test '+web;
 site.name='Web';site.dnsOn=false;site.records='';
 r.pool=pool('192.168.10',dns,true);
 ns.pool=pool('192.168.20',dns);site.pool=pool('192.168.20',dns);
 connect(g,a,0,s,0);connect(g,b,0,s,1);
 connect(g,t,0,ns,0);connect(g,t,1,site,0);
 access(s,0,10);access(s,1,10);access(t,0,20);access(t,1,20);
 if(['trunk','badVlan'].includes(key)){
  s.x=323;s.y=277;t.x=653;t.y=277;r.x=488;r.y=84;
  connect(g,s,7,t,7);connect(g,t,6,r,0);
  trunk(s,7);trunk(t,7);trunk(t,6);
  r.ports[0].nets=[net('192.168.10.1','24',10),net('192.168.20.1','24',20)];
  subnet(r,1,'');
  if(key==='badVlan')t.ports[7].allow='20';
 }else{
  connect(g,s,7,r,0);access(s,7,10);access(t,7,20);
  subnet(r,0,'192.168.10.1');subnet(r,1,'192.168.20.1');
  if(key==='routes'){
   r.x=402;
   const r2=add(g,'rt',558,230);
   subnet(r,1,'10.0.0.1','30');subnet(r2,0,'10.0.0.2','30');subnet(r2,1,'192.168.20.1');
   connect(g,r,1,r2,0);connect(g,r2,1,t,7);
   r.routes='192.168.20.0/24 10.0.0.2';r2.routes='192.168.10.0/24 10.0.0.1';
  }else connect(g,r,1,t,7)
 }
 if(key==='badGateway')a.gw='192.168.10.99';
 if(key==='badDNS')ns.records='quan.test '+web;
 if(key==='badPool')r.pool.first='192.168.10.210';
 if(!['badGateway','routes','badDNS'].includes(key))Object.assign(a,{auto:true,ip:'',gw:'',dns:''});
 return g;
}
// Lưu cấu hình dưới dạng dữ liệu thuần. Tệp nhập phải hợp lệ trước khi thay bàn.
function validate(g){
 const fail=()=>{throw Error('Tệp không đúng định dạng Xưởng mạng, có cổng trùng hoặc dữ liệu không hợp lệ.')};
 const str=(s,len=70)=>typeof s==='string'&&s.length<=len;
 const id=i=>Number.isInteger(i)&&i>0&&i<=65535;
 const bool=v=>typeof v==='boolean';
 if(!g||g.version!==1||!str(g.title)||!Array.isArray(g.nodes)||g.nodes.length>64||!Array.isArray(g.links)||g.links.length>256)fail();
 const ids=new Set(),links=new Set(),ports=new Set();
 for(const n of g.nodes){
  if(!n||!str(n.type)||!Object.hasOwn(types,n.type)||!id(n.id)||ids.has(n.id)||!str(n.name,32)||!bool(n.on)||!Number.isFinite(n.x)||!Number.isFinite(n.y)||n.x<0||n.x>3840||n.y<0||n.y>1840||!Array.isArray(n.ports)||n.ports.length!==counts[n.type])fail();
  ids.add(n.id);X.validate(X.init(n));
  if(isHost(n)&&(!bool(n.auto)||!['ip','bits','gw','dns'].every(k=>str(n[k]))))fail();
  if(n.type==='srv'&&(!bool(n.http)||!bool(n.dnsOn)||!str(n.records,3000)))fail();
  if(n.type==='rt'&&!str(n.routes,3000))fail();
  if(['rt','srv'].includes(n.type)&&(!n.pool||!bool(n.pool.on)||!['first','last','bits','gw','dns'].every(k=>str(n.pool[k]))))fail();
  for(const p of n.ports){
   if(!p||!bool(p.up))fail();
   if(n.type==='sw'&&(!['access','trunk'].includes(p.mode)||!str(p.vlan)||!str(p.allow,220)))fail();
   if(n.type==='rt'&&(!Array.isArray(p.nets)||p.nets.length<1||p.nets.length>16||p.nets.some(x=>!x||!str(x.ip)||!str(x.bits)||!str(x.tag))))fail()
  }
 }
 for(const w of g.links){
   if(!w||!id(w.id)||links.has(w.id)||w.a===w.b)fail();links.add(w.id);
   for(const [i,p] of [[w.a,w.p],[w.b,w.q]]){
    const key=i+'-'+p;
    if(!ids.has(i)||!Number.isInteger(p)||!byId(g,i).ports[p]||ports.has(key))fail();ports.add(key)
   }
 }
 if(!samples.some(a=>a[0]===g.sample))g.sample='blank';
 return g;
}
function permits(port,v){
 return port.allow==='*'||port.allow.split(/[\s,]+/).some(t=>{
   const pair=t.split('-');return pair.length===1?vid(t)&&+t===v:pair.length===2&&pair.every(vid)&&+pair[0]<=v&&v<=+pair[1]
 });
}
const label=(n,p)=>n.name+' · '+portName(n,p);
const issue=(n,p,why,fix,path=[])=>({node:n.id,p,why,fix,path});
function startIssue(g,e){
 const {n,p,tag}=e;
 if(!n.on)return issue(n,p,n.name+' đang tắt.','Bật nguồn thiết bị.');
 if(!n.ports[p].up)return issue(n,p,label(n,p)+' đang bị khóa.','Bật lại cổng Ethernet.');
 if(tag<0||n.type==='rt'&&n.ports[p].nets.filter(c=>tagNum(c.tag)===tag).length>1)return issue(n,p,'Mã VLAN không hợp lệ hoặc trùng trên '+label(n,p)+'.','Nhập VLAN 1–4094 khác nhau, chỉ để tối đa một dòng không gắn thẻ.');
 if(!atPort(g,n.id,p))return issue(n,p,label(n,p)+' chưa nối dây.','Chọn Nối dây và ghép với một cổng còn trống.');
 return null;
}
// Duyệt miền quảng bá theo từng cặp (switch, VLAN). Lượt chẩn đoán thứ hai
// chỉ tìm ranh giới bị chặn trên đường vật lý, không dùng để giao gói.
const trees=new WeakMap();
function treeFor(g,v){
 if(!trees.has(g))trees.set(g,new Map());
 const all=trees.get(g);
 if(!all.has(v))all.set(v,X.span(g,v));
 return all.get(v)
}
function walk(g,src,diagnose=false){
 const result=[],drops=[],seen=new Set();
 const q=[{n:src.n,p:src.p,tag:src.tag,v:0,path:[],bad:null}];
 for(let i=0;i<q.length;i++){
  const a=q[i],w=atPort(g,a.n.id,a.p);
  if(!w)continue;
  const [b,k]=peer(w,a.n.id),n=byId(g,b),input=n.ports[k];
  if(n===src.n&&k===src.p)continue;
  let bad=a.bad;
  const path=a.path.concat({from:a.n.id,p:a.p,to:b,q:k,w:w.id,tag:a.tag,sv:a.v,dv:0});
  if(!bad&&(!n.on||!input.up))bad=issue(n,k,!n.on?n.name+' đang tắt.':label(n,k)+' đang tắt.',!n.on?'Bật nguồn thiết bị.':'Bật cổng '+portName(n,k)+'.',a.path);
  if(n.type==='rt'&&n.wan==='bridge'&&k<2){
   const other=1-k;
   if(!seen.has('bridge'+b)){
    seen.add('bridge'+b);
    if(n.ports[other].up&&atPort(g,b,other))q.push({n,p:other,tag:a.tag,v:a.v,path,bad});
    else drops.push(issue(n,other,'Modem ở chế độ bridge nhưng thiếu đầu nối.','Nối G0/0 với LAN và G0/1 với WAN.',path))
   }
   continue
  }
  if(n.type!=='sw'){
   for(const e of interfaces(n).filter(t=>t.p===k)){
    let err=bad;
    if(!err&&e.tag!==a.tag)err=issue(n,k,'Khung '+(a.tag?'có thẻ VLAN '+a.tag:'không gắn thẻ')+' đến '+label(n,k)+' nhưng giao diện này '+(e.tag?'cần thẻ '+e.tag:'chỉ nhận khung không gắn thẻ')+'.',isHost(n)?'Dùng cổng access cho máy trạm hoặc máy chủ.':'Đối chiếu VLAN giao diện con với cổng access hoặc trunk phía switch.',path);
    if(!err||diagnose)result.push({e,path,bad:err});
    if(err)drops.push(err);
   }
   continue;
  }
  const access=input.mode==='access';
  const v=access?Number(input.vlan):a.tag;
  path.at(-1).dv=v;
  if(!bad){
   let reason='',fix='';
   if(access&&!vid(input.vlan)){reason='VLAN access không hợp lệ';fix='Chọn VLAN từ 1 đến 4094.'}
   else if(access&&a.tag){reason='Cổng access nhận thẻ VLAN '+a.tag;fix='Đặt trunk ở hai đầu liên kết mang thẻ hoặc dùng hai đầu access không gắn thẻ.'}
   else if(!access&&!a.tag){reason='Trunk nhận khung không gắn thẻ';fix='Cổng nối PC thường là access. Trunk trong bài chỉ nhận khung gắn thẻ.'}
   else if(!access&&!permits(input,v)){reason='Trunk không cho VLAN '+v+' đi vào';fix='Nếu đúng thiết kế, thêm VLAN '+v+' vào danh sách cho phép ở cả hai đầu.'}
   if(reason){
    path.at(-1).dv=0;
    bad=issue(n,k,label(n,k)+' · '+reason+'.',fix,path)
   }
  }
  if(bad&&!diagnose){drops.push(bad);continue}
  const topology=treeFor(g,v);
  if(topology.disabled.has(b)&&!bad){
   bad=issue(n,k,'VLAN '+v+' có vòng nối switch nhưng STP đã tắt trong miền này.','Bật STP trên cả miền hoặc tháo một đường dư. Mô hình dừng sớm để tránh lặp quảng bá.',path);
   if(!diagnose){drops.push(bad);continue}
  }
  const key=n.id+'-'+(diagnose?'physical':v);
  if(seen.has(key))continue;
  seen.add(key);
  n.ports.forEach((out,j)=>{
    const edge=atPort(g,b,j);
    if(j===k||!edge||topology.blocked.has(edge.id))return;
    let err=bad;
    const trunk=out.mode==='trunk';
    if(!err&&!out.up)err=issue(n,j,label(n,j)+' đang tắt.','Bật lại cổng.',path);
    if(!err&&trunk&&!permits(out,v))err=issue(n,j,label(n,j)+' · Trunk không chuyển VLAN '+v+' ra cổng này.','Cho phép VLAN '+v+' ở hai đầu trunk nếu đúng thiết kế.',path);
    if(!err&&!trunk&&Number(out.vlan)!==v)err=issue(n,j,label(n,k)+' nhận VLAN '+v+' nhưng '+portName(n,j)+' đang là access VLAN '+out.vlan+'.','Nếu cần cùng LAN, đặt hai cổng cùng VLAN '+v+'. Với hai VLAN riêng, cần định tuyến lớp 3.',path);
    if(err&&!diagnose){drops.push(err);return}
    q.push({n,p:j,tag:trunk?v:0,v,path,bad:err})
  })
 }
 return {result,drops}
}
const reversed=path=>[...path].reverse().map(h=>({from:h.to,p:h.q,to:h.from,q:h.p,w:h.w,tag:h.tag,sv:h.dv,dv:h.sv}));
const rows=s=>s.split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>l.split(/\s+/));
const hostName=s=>s.toLowerCase().trim().replace(/\.$/,'');

function simulate(model,opt){
 const g=clone(model),srcNode=byId(g,opt.source),all=g.nodes.flatMap(interfaces);
 const events=[],arp=new Set();
 const broad='ff:ff:ff:ff:ff:ff',sessionMaps=new Map();
 const local=(n,kind,desc,extra={})=>events.push({from:n.id,to:n.id,kind,desc,...extra});
 const halt=err=>{
  const node=byId(g,err.node)||srcNode;
  local(node,'Dừng',err.why,{error:true,fix:err.fix,focus:err.p,...err.packet});
  throw err;
 };
 const stop=(e,why,fix)=>halt(issue(e.n,e.p,why,fix));
 const send=(path,kind,desc,meta={})=>{
   for(const h of path){
    const n=byId(g,h.to);
    const msg=n.type==='rt'&&n.wan==='bridge'?'Bridge chuyển khung lớp 2, không đổi TTL. ':n.type==='sw'?'Switch nhận ở '+portName(n,h.q)+(h.dv?', xếp vào VLAN '+h.dv+'. ':' nhưng không chấp nhận khung. '):n.type==='rt'?'Router nhận tại '+portName(n,h.q)+'. ':'';
    events.push({...h,kind,desc:msg+desc,...meta})
   }
 };
 function nearby(s,relaxed=false){
  const key=s.id+(relaxed?'r':'n');
  if(!sessionMaps.has(key))sessionMaps.set(key,walk(g,s,relaxed));
  return sessionMaps.get(key)
 }
 function check(s){
  const err=startIssue(g,s);
  if(err)halt(err);
  const {ip,bits}=s.c;
  if(!validBits(bits))stop(s,'Mặt nạ mạng trên '+label(s.n,s.p)+' không hợp lệ.','Nhập /1 đến /30 hoặc mặt nạ liên tục, ví dụ 255.255.255.0.');
  if(!usable(ip,bits))stop(s,'Địa chỉ '+(ip||'(trống)')+' không dùng được trên '+label(s.n,s.p)+'.','Dùng IP host hợp lệ, tránh địa chỉ mạng và broadcast. PC cũng có thể xin DHCP.');
  const other=nearby(s).result.find(x=>x.e.c.ip===ip);
  if(other)stop(s,'Trùng IP '+ip+' giữa '+label(s.n,s.p)+' và '+label(other.e.n,other.e.p)+'.','Đặt hai địa chỉ host khác nhau trong cùng subnet.')
 }
 function traceCut(s,goal,kind,meta){
   const path=nearby(s,true).result.find(x=>goal(x.e)&&x.bad);
   const cut=path?.bad;
   if(cut){
    send(cut.path,kind,'Theo nhánh dẫn đến điểm bị chặn.',meta);
    halt(cut);
   }
 }
 function probe(s,kind,desc,meta){
  const tree=nearby(s);
  const path=tree.result[0]?.path||tree.drops[0]?.path;
  if(path?.length){
   const hops=byId(g,path.at(-1).to).type==='sw'||path.length===1?path:path.slice(0,-1);
   send(hops,kind,desc,meta)
  }
  else{
   const w=atPort(g,s.n.id,s.p);
   if(w){
    const [b,k]=peer(w,s.n.id);
    const node=byId(g,b);
    if(node.on&&node.ports[k].up&&node.type==='sw')send([{from:s.n.id,p:s.p,to:b,q:k,w:w.id,tag:s.tag,dv:s.tag||Number(node.ports[k].vlan)}],kind,desc,meta)
   }
  }
 }
 function dhcp(s){
  const err=startIssue(g,s);if(err)halt(err);
  const isDh=e=>e.n.pool?.on&&e.n!==s.n;
  const discover={sip:'0.0.0.0',dip:'255.255.255.255',sm:mac(s.n),dm:broad,proto:'UDP 68 → 67',ttl:64};
  local(s.n,'DHCP','PC bắt đầu lượt xin địa chỉ mới. Discover chỉ đi được trong miền quảng bá hiện tại.');
  const offers=nearby(s).result.filter(x=>isDh(x.e));
  if(!offers.length){
   traceCut(s,isDh,'Discover',discover);
   const tree=nearby(s);
   const bridge=tree.result.flatMap(x=>x.path).find(h=>byId(g,h.to).wan==='bridge');
   if(bridge){
    const via=tree.result.find(x=>x.path.some(h=>h.to===bridge.to));
    send(via.path,'Discover','Bridge chuyển tiếp quảng bá sang phía kia.',discover);
    stop(interfaces(byId(g,bridge.to))[0],'Modem đang ở chế độ bridge. Không còn DHCP từ router trên cặp cổng này.','Khôi phục chế độ định tuyến hoặc đặt một máy cấp DHCP khác trong miền quảng bá.')
   }
   const server=tree.result.find(x=>x.e.n.pool);
   if(server){
    send(server.path,'Discover','Tìm máy cấp địa chỉ qua quảng bá.',discover);
    stop(server.e,'Không có dịch vụ DHCP đang bật trong LAN này.','Bật DHCP trên router hoặc máy chủ cùng miền quảng bá. Kiểm tra dải cấp và VLAN. Mô hình không dùng DHCP relay.');
   }
   const blocked=nearby(s,true).result.find(x=>x.e.n.pool&&x.bad);
   if(blocked){send(blocked.bad.path,'Discover','Tìm dịch vụ DHCP.',discover);halt(blocked.bad)}
   probe(s,'Discover','Phát yêu cầu cấp địa chỉ.',discover);
   stop(s,'Không tìm được DHCP server trên miền quảng bá của '+s.n.name+'.','Nối cổng vào switch có DHCP server hoặc router cấp địa chỉ, kiểm tra VLAN. Gói quảng bá không tự đi qua router.')
  }
  const fits=({e})=>same(e.n.pool.first,e.c.ip,e.c.bits);
  const hit=offers.find(fits)||offers[0],{e,path}=hit,c=e.c,p=e.n.pool;
  send(path,'Discover','PC phát DHCP Discover để hỏi ai có thể cấp IP.',discover);
  if(offers.filter(fits).length>1)stop(e,'Có nhiều máy có thể cấp IP trên cùng LAN.','Chỉ bật một nguồn DHCP cho bài này để kết quả xác định. Mạng thực có thể dùng nhiều máy phối hợp.');
  check(e);
  const lo=ipNum(p.first),hi=ipNum(p.last);
  if(!usable(p.first,p.bits)||!usable(p.last,p.bits)||lo>hi||!same(p.first,p.last,p.bits))stop(e,'Dải DHCP '+p.first+' → '+p.last+' không hợp lệ.','IP đầu phải nhỏ hơn hoặc bằng IP cuối. Cả hai phải là địa chỉ host cùng subnet theo mặt nạ của dải.');
  if(!fits(hit)||prefix(p.bits)!==prefix(c.bits))stop(e,'Dải cấp không khớp mạng của '+label(e.n,e.p)+' ('+range(c.ip,c.bits).label+').','Đổi dải và mặt nạ cho khớp với giao diện cấp trên LAN này.');
  const used=new Set([c.ip,p.gw,p.dns,...nearby(s).result.map(x=>x.e.c.ip)]);
  let addr=lo;while(addr<=hi&&used.has(ipStr(addr)))addr++;
  if(addr>hi)stop(e,'Dải DHCP đã hết IP khả dụng.','Mở rộng dải trong cùng subnet và tránh địa chỉ đã dành cho máy chủ, gateway hoặc máy khác.');
  const ip=ipStr(addr);
  const back={sip:c.ip,dip:'255.255.255.255',sm:mac(e.n,e.p),dm:broad,proto:'UDP 67 → 68',ttl:64};
  send(reversed(path),'Offer',e.n.name+' đề nghị '+ip+'/'+prefix(p.bits)+'.',back);
  send(path,'Request','PC yêu cầu dùng '+ip+' do '+e.n.name+' đề nghị.',discover);
  send(reversed(path),'DHCP ACK','Máy cấp xác nhận '+ip+', gateway '+(p.gw||'trống')+', DNS '+(p.dns||'trống')+'.',back);
  Object.assign(s.c,{ip,bits:p.bits,gw:p.gw,dns:p.dns,auto:true});
  events.at(-1).lease={id:s.n.id,ip,bits:p.bits,gw:p.gw,dns:p.dns};
  check(s);
 }
 function arpTo(s,ip){
  const info={sip:s.c.ip,dip:ip,sm:mac(s.n,s.p),dm:broad,proto:'ARP · Ethernet'};
  const hit=e=>e.c.ip===ip;
  const peers=nearby(s).result.filter(x=>hit(x.e));
  if(!peers.length){
   traceCut(s,hit,'ARP hỏi',info);
   const cand=all.find(hit);
   if(cand?.n.wan==='bridge'&&cand.p<2){
    probe(s,'ARP hỏi','Tìm gateway trong miền bridge.',info);
    stop(cand,'Bridge đang nối trong suốt G0/0 và G0/1. Modem không trả lời ARP cho '+ip+'.','Chuyển WAN về chế độ định tuyến hoặc bố trí router khác làm gateway trong LAN.')
   }
   if(cand){
    const off=startIssue(g,cand);
    if(off)halt(off);
   }
   const tree=nearby(s);
   if(!tree.result.length&&tree.drops.length){const drop=tree.drops[0];send(drop.path,'ARP hỏi','Tìm MAC của '+ip+'.',info);halt(drop)}
   probe(s,'ARP hỏi','Ai giữ IP '+ip+' trên liên kết này?',info);
   const router=tree.result.find(x=>x.e.n.type==='rt'&&same(x.e.c.ip,s.c.ip,s.c.bits));
   const isGateway=s.c.gw===ip;
   stop(s,'ARP không nhận được câu trả lời cho '+(isGateway?'gateway ':'')+ip+' trong LAN của '+s.n.name+'.',
     cand?'Thiết bị có IP này không cùng miền lớp 2. Kiểm tra dây, VLAN và subnet mask. Nếu đích ở mạng khác, chọn gateway và mặt nạ đúng.':
     (isGateway&&router?'Router cùng LAN có IP '+router.e.c.ip+'. Kiểm tra lại gateway tại PC hoặc tùy chọn cấp qua DHCP.':'Không có giao diện với IP này. Kiểm tra IP đích, bản ghi DNS, mask và chặng kế tiếp.'))
  }
  if(peers.length>1)stop(s,'Nhiều thiết bị cùng trả lời cho '+ip+'.','Sửa trùng IP tại '+peers.map(x=>x.e.n.name).join(', ')+'.');
  const {e,path}=peers[0];
  check(e);
  if(!arp.has(s.id+'|'+e.id)){
    send(path,'ARP hỏi','Ai giữ '+ip+'? Hiển thị nhánh quảng bá dẫn tới nơi trả lời.',info);
    send(reversed(path),'ARP đáp',ip+' dùng MAC '+mac(e.n,e.p)+'.',{sip:ip,dip:s.c.ip,sm:mac(e.n,e.p),dm:mac(s.n,s.p),proto:'ARP · Ethernet'});
    arp.add(s.id+'|'+e.id);arp.add(e.id+'|'+s.id)
  }
  return {e,path}
 }
 function nextRoute(n,dst){
  const ifaces=interfaces(n).filter(e=>e.c.ip&&usable(e.c.ip,e.c.bits));
  const options=ifaces.filter(e=>same(e.c.ip,dst,e.c.bits)).map(e=>({s:e,len:prefix(e.c.bits),ip:dst,direct:true}));
  for(const row of rows(n.routes)){
    const [block,ip]=row,[network,len]=block.split('/');
    if(row.length!==2||block.split('/').length!==2||ipNum(network)===null||!integer(len)||+len>32||!validAddr(ip))stop(interfaces(n)[0],'Tuyến tĩnh sai cú pháp ở '+n.name+' · '+row.join(' '),'Mỗi dòng gồm mạng/prefix và IP kế tiếp. Ví dụ 192.168.20.0/24 10.0.0.2');
    if(range(network,len).base!==ipNum(network))stop(interfaces(n)[0],'Đích tuyến '+block+' không phải địa chỉ mạng.','Dùng '+range(network,len).label+' thay cho '+block+'.');
    if(range(dst,len).base!==ipNum(network))continue;
    const s=ifaces.filter(e=>same(e.c.ip,ip,e.c.bits)).sort((a,b)=>prefix(b.c.bits)-prefix(a.c.bits))[0];
    options.push({s,len:+len,ip,direct:false})
  }
  const pick=options.sort((a,b)=>b.len-a.len)[0];
  if(!pick)stop(interfaces(n)[0],n.name+' không có tuyến đến '+dst+'.','Kiểm tra IP và mask của từng cổng, cấu hình tuyến tĩnh hoặc tuyến mặc định tới router kế tiếp. Đừng quên đường về.');
  if(!pick.s||pick.s.c.ip===pick.ip)stop(interfaces(n)[0],'Next hop '+pick.ip+' không phải láng giềng trực tiếp hợp lệ của '+n.name+'.','Dùng IP của router bên kia trên một mạng nối trực tiếp.');
  return pick;
 }

 function deliver(start,goal,kind,proto,detail,sourceIP=start.c.ip,reverse=null,answer=null){
   const customFrame=opt.mode==='packet'&&!reverse?opt.frame:null;
   let s=start,ttl=customFrame?.ttl??64;
   const past=new Set(),maps=[];
   const parts=proto.split(' ');
   const f={type:parts[0].toLowerCase(),sip:reverse?.dip||sourceIP,dip:reverse?.sip||goal,sp:reverse?.dp||parts[1],dp:reverse?.sp||parts[3]};
   const meta=()=>({sip:f.sip,dip:f.dip,ttl,proto:f.type==='icmp'?proto:parts[0]+' '+f.sp+' → '+f.dp});
   const arrived=e=>({...e,flow:{...f,maps}});
   function policy(ep,dir){
    const n=ep.n,p=n.ports[ep.p];
    const host=n.type==='srv';
    const id=host?(n.guard.trim()?'100':''):p[dir==='in'?'aclIn':'aclOut'];
    if(!id)return;
    const rules=host?X.rows(n.guard).map(l=>'100 '+l).join('\n'):n.rules;
    const result=X.filter(rules,id,f);
    const why=(host?'Firewall máy chủ':label(n,ep.p)+' '+dir)+' · '+result.message;
    if(!result.allow)halt({...issue(n,ep.p,why+'. Chặn '+meta().proto+' từ '+f.sip+' đến '+f.dip+'.','Duyệt luật từ trên xuống, dừng ở luật khớp đầu tiên. Kiểm tra chiều, IP và cổng đích. Thêm quyền cần thiết trước luật chặn, kể cả cho chiều về.'),packet:meta()});
    local(n,'Cho phép',why,{...meta(),focus:ep.p})
   }
   function translate(ep,key,ip,p,rule){
    const ipKey=key+'ip',portKey=key+'p',old=f[ipKey],oldPort=f[portKey];
    const pair=(a,b)=>a+(f.type==='icmp'?'':':'+b);
    f[ipKey]=ip;if(f.type!=='icmp')f[portKey]=String(p);
    const change=pair(old,oldPort)+' → '+pair(ip,f[portKey]);
    maps.push({rt:ep.n.id,key,old,oldPort});
    local(ep.n,rule,(key==='s'?'Nguồn ':'Đích ')+change+'. '+(reverse?'Đối chiếu ánh xạ của lượt đi.':'Ghi ánh xạ để dịch ngược gói trả lời.'),{...meta(),change,focus:ep.p})
   }
   if(s.n.type==='rt'&&interfaces(s.n).some(t=>t.c.ip===f.dip)||s.n.type!=='rt'&&s.c.ip===f.dip){
    local(s.n,kind,detail+' Đích nằm trên chính thiết bị, không qua dây.',meta());return arrived(s)
   }
   for(;;){
    let ip=f.dip;
    if(s.n.type==='rt'){
     const ingress=s,route=nextRoute(s.n,f.dip);
     s=route.s;ip=route.ip;
     if(past.has(s.n.id))stop(s,'Phát hiện vòng định tuyến tại '+s.n.name+' khi tới '+f.dip+'.','Xem lại next hop giữa các router. Mô phỏng dừng sớm, ngoài thực tế TTL sẽ giảm dần.');
     past.add(s.n.id);
     const r=s.n,inside=r.ports[ingress.p],out=r.ports[s.p];
     if(maps.some(m=>m.rt===r.id&&m.key==='d')&&out.side!=='inside')stop(s,'Đích DNAT đi ra cổng chưa đặt inside.','Đặt vai trò inside tại cổng LAN tới máy chủ hoặc kiểm tra lại IP được chuyển tới.');
     const back=reverse?.maps.find(m=>m.rt===r.id&&m.key==='d');
     if(back)translate(s,'s',back.old,back.oldPort,'NAT về');
     if(!reverse&&s.p===+r.outside&&ingress.p!==s.p){
      if(r.wan==='pppoe'){
       if(r.account!=='hoc@isp.test')stop(s,'PPPoE không thiết lập được phiên với ISP mô phỏng.','Dùng định danh mẫu hoc@isp.test. Không nhập thông tin nhà mạng thật.');
       if(!events.some(e=>e.kind==='PPPoE'&&e.to===r.id))local(r,'PPPoE','Phiên logic với ISP đã sẵn sàng. Mô hình giữ IP WAN trên giao diện hiện tại.',{focus:s.p})
      }
      if(r.nat&&inside.side==='inside'&&out.side==='outside'&&r.sourceNet&&X.matches(r.sourceNet,f.sip)){
       translate(s,'s',s.c.ip,40000+start.n.id%10000+(f.type==='udp'?10000:0),'PAT')
      }else if(r.nat||inside.side==='inside'){
       local(r,'Giữ IP',!r.nat?'PAT đang tắt. Phía ngoài cần tuyến về '+f.sip+'.':'Gói không khớp ACL nguồn hoặc vai trò inside/outside. Kiểm tra '+r.sourceNet+' và cổng ra.',{...meta(),focus:s.p})
      }
     }
     policy(s,'out');
    }else if(!same(s.c.ip,f.dip,s.c.bits)){
      ip=s.c.gw;
      if(!usable(ip,s.c.bits)||!same(ip,s.c.ip,s.c.bits)||ip===s.c.ip){
       const missed=events.slice().reverse().find(h=>h.kind==='Giữ IP');
       if(reverse&&missed)stop(interfaces(byId(g,missed.to)).find(x=>x.p===missed.focus),'Gói đi vẫn mang IP '+f.dip+'. '+s.n.name+' không có gateway cho đường về.','Kiểm tra PAT, mạng nguồn và vai trò inside/outside trên router. Nếu định tuyến thuần, phía ngoài phải có tuyến về LAN.');
       stop(s,'Gateway '+(ip||'(trống)')+' không dùng được trong '+range(s.c.ip,s.c.bits).label+'.','Đích '+f.dip+' ở ngoài LAN. Đặt gateway bằng IP giao diện router cùng subnet, khác IP của máy. Nếu dùng DHCP, sửa tùy chọn gateway trong dải cấp.')
      }
    }
    check(s);
    if(!usable(ip,s.c.bits))stop(s,'Không thể chuyển đơn hướng tới '+ip+' theo /'+prefix(s.c.bits)+'.','Kiểm tra địa chỉ mạng, broadcast và mặt nạ của chặng này.');
    const {e,path}=arpTo(s,ip);
    const note=(s.n.type==='rt'?'Tạo khung mới tới '+ip+'. ':ip!==f.dip?'IP đích là '+f.dip+', MAC đích thuộc gateway '+ip+'. ':'')+detail;
    const hdr={...meta(),sm:mac(s.n,s.p),dm:mac(e.n,e.p)};
    if(answer)hdr.answer=answer;
    if(customFrame&&s.n===srcNode&&customFrame.fault==='mac'){
     send(path.slice(0,1),kind,'Khung có MAC đích không thuộc chặng kế tiếp.',{...hdr,dm:'02:00:00:00:00:ee'});
     const receiver=byId(g,path[0].to);
     halt(issue(receiver,path[0].q,'L2 · MAC đích không khớp '+mac(e.n,e.p)+'.','Switch có thể phát tràn unicast chưa học, nhưng đích sẽ không nhận. Bài dừng ở điểm đầu phát hiện sai. Dùng MAC do ARP trả về.'))
    }
    send(path,kind,note,hdr);
    if(customFrame?.fault==='ip')stop(e,'L3 · Header checksum IPv4 sai.','Thiết bị lớp 3 kiểm tra header và bỏ gói. Chọn tính checksum tự động.');
    if(e.n.type==='rt'){
     const r=e.n;
     policy(e,'in');
     if(e.p===+r.outside&&r.wan==='pppoe'&&r.account!=='hoc@isp.test')stop(e,'Chưa có phiên PPPoE ở WAN.','Đặt định danh mô phỏng hoc@isp.test.');
     const back=reverse?.maps.find(m=>m.rt===r.id&&m.key==='s');
     if(back)translate(e,'d',back.old,back.oldPort,'NAT về');
     else if(!reverse&&e.c.ip===f.dip&&e.p===+r.outside&&r.ports[e.p].side==='outside'&&f.type==='tcp'){
      const fw=X.rows(r.forward).map(l=>l.split(/\s+/)).find(l=>l[0]===f.dp);
      if(fw)translate(e,'d',fw[1],fw[2],'DNAT')
     }
     if(interfaces(e.n).some(x=>x.c.ip===f.dip))return arrived(e)
    }else{
     if(e.n.type==='srv')policy(e,'in');
     if(e.c.ip===f.dip){
      if(customFrame?.fault==='l4')stop(e,'Checksum '+parts[0]+' sai ở đích.','Khôi phục checksum tự động rồi gửi lại. TCP và UDP tính cả pseudo-header IP.');
      return arrived(e)
     }
     stop(e,e.n.name+' nhận gói cho '+f.dip+' nhưng không phải router.','Địa chỉ gateway hoặc next hop đang trỏ nhầm thiết bị. Chọn địa chỉ cổng router.')
    }
    if(--ttl<=0)stop(e,'TTL đã về 0.','Gói dừng tại router này. Có thể nhận ICMP Time Exceeded. Kiểm tra độ dài hoặc vòng lặp của tuyến.');
    s=e;
   }
 }
 const reply=(dest,kind,proto,msg)=>deliver(dest,dest.flow.sip,kind,proto,msg,dest.flow.dip,dest.flow);

 function website(s,dst,name,port,path,secure){
  function open(origin,ip,dp,tls,internal=false){
   const proto='TCP '+(internal?'52000':'51514')+' → '+dp;
   const syn=deliver(origin,ip,'SYN',proto,internal?'Proxy mở kết nối TCP riêng tới backend.':'Xin mở kết nối tới cổng '+dp+'.');
   const n=syn.n,actual=syn.flow.dp;
   if(n.type!=='srv'||!(tls?n.tls&&actual==='443':n.http&&actual===n.httpPort)){
    reply(syn,'RST','TCP','Đích từ chối kết nối.');
    if(internal)return null;
    stop(syn,'Đã tới '+syn.flow.dip+' nhưng cổng TCP '+actual+' không phục vụ '+(tls?'HTTPS':'HTTP')+'.',n.type==='rt'?'Kiểm tra chuyển cổng TCP trên IP WAN và vai trò outside.':'Kiểm tra dịch vụ, cổng lắng nghe, bản ghi DNS hoặc ánh xạ DNAT.')
   }
   reply(syn,'SYN, ACK','TCP','Máy chủ chấp nhận kết nối.');
   deliver(origin,ip,'ACK',proto,'Hoàn tất bắt tay TCP.');
   if(tls){
    deliver(origin,ip,'ClientHello',proto,'Bắt đầu TLS với '+name+'.');
    reply(syn,'TLS server','TCP','Bắt tay rút gọn. Máy khách kiểm tra danh tính '+n.cert+'.');
    if(n.expiry||hostName(n.cert)!==name)stop(syn,n.expiry?'Chứng chỉ TLS đã hết hạn.':'Tên '+name+' không khớp chứng chỉ '+n.cert+'.','Đặt tên chứng chỉ trùng tên truy cập và kiểm tra thời hạn. TCP đã nối nhưng chưa gửi HTTP.');
    deliver(origin,ip,'Finished',proto,'Hoàn tất TLS mô phỏng. Các thông điệp HTTP sau đó chỉ được giải thích ở hai đầu.')
   }
   deliver(origin,ip,tls?'TLS Data':'HTTP GET',proto,tls?'Bản ghi ứng dụng đã mã hóa (mô phỏng).':'GET '+path+' HTTP/1.1 · Host: '+name);
   if(tls)local(n,'HTTP GET','Máy chủ đọc GET '+path+' · Host: '+name+' sau giải mã mô phỏng.');
   return syn
  }
  const web=open(s,dst,port,secure),n=web.n;
  function result(t){
   if(t.maintenance)return [503,'Máy chủ đang bảo trì.','Tắt bảo trì khi dịch vụ sẵn sàng.'];
   if(t.access==='deny')return [403,'Web từ chối truy cập.','Kiểm tra quyền phục vụ trang. TCP và HTTP đã hoạt động.'];
   if(t.host!=='*'&&hostName(t.host)!==name)return [404,'Host '+name+' không có website khớp.','Đối chiếu tên miền, DNS và Host của website.'];
   if(t.root!==path)return [404,'Không tìm thấy '+path+'.','Kiểm tra đường dẫn đang phục vụ '+t.root+'.'];
   return [200,t.page,'']
  }
  let [code,body,fix]=result(n),owner=web;
  if(code===200&&!secure&&n.redirect){
   reply(web,'HTTP 301','TCP','Location: https://'+name+path);
   local(s.n,'301','Trình duyệt mở kết nối khác tới HTTPS cổng 443.');
   return website(s,dst,name,'443',path,true)
  }
  if(code===200&&n.upstream){
   const [backend,p]=n.upstream.split(':');
   if(backend===n.ip)stop(web,'Proxy trỏ về chính máy đang phục vụ.','Chọn IP của một máy chủ ứng dụng khác.');
   local(n,'Proxy','Tách kết nối người dùng và kết nối HTTP tới '+n.upstream+'. Host được giữ nguyên.');
   let app;
   try{app=open(web,backend,p,false,true)}
   catch(err){
    if(!err.why)throw err;
    const reason=events.pop();
    local(n,'Backend lỗi',reason.desc+' '+reason.fix);
    app=null
   }
   if(!app){code=502;body='Proxy không kết nối được tới '+n.upstream+'.';fix='Kiểm tra IP, cổng, dịch vụ HTTP và luật lọc trên backend.'}
   else{
    owner=app;[code,body,fix]=result(app.n);
    reply(app,'HTTP '+code,'TCP',code+' · '+body)
   }
  }
  const content=code+' · '+body+' · Cache-Control: max-age='+n.cache;
  reply(web,secure?'TLS Data':'HTTP '+code,'TCP',secure?'Phản hồi được mã hóa trong mô hình.':content);
  if(code!==200){
   local(s.n,'HTTP '+code,content);
   stop(owner,'HTTP '+code+' · '+body,fix)
  }
  local(s.n,'200 OK','Đã nhận HTML từ '+n.name+' tại '+dst+'. '+(secure?'HTTPS':'HTTP')+' · '+body+' · max-age='+n.cache+' giây.',{success:true})
 }

 function custom(s){
  const a=opt.frame;
  const respond=(end,kind,proto,msg,answer)=>deliver(end,end.flow.sip,kind,proto,msg,end.flow.dip,end.flow,answer);
  const app=a.app,target=a.dst;
  if(!validAddr(target))stop(s,'L3 · Chưa có IPv4 đích hợp lệ.','Điền IP unicast của máy đích. Tên miền cần qua bước DNS trước.');
  if(!Number.isInteger(a.ttl)||a.ttl<1||a.ttl>255)stop(s,'L3 · TTL ngoài 1–255.','Thử 64 để gói có thể qua nhiều router.');
  if(app!=='icmp'&&(!X.port(String(a.sp))||!X.port(String(a.dp))))stop(s,'L4 · Cổng phải từ 1 đến 65535 trong bài.','Đặt cổng nguồn tạm và cổng dịch vụ đích. ICMP không dùng hai cổng này.');
  if(a.size>a.mtu)stop(s,'L3 · Gói '+a.size+' B vượt MTU '+a.mtu+' B với DF bật.','Giảm dữ liệu hoặc đổi MTU trong bài. Xem bài Phân mảnh để tính từng mảnh khi DF tắt.');
  const done=(kind,desc)=>local(s.n,kind,desc,{success:true});
  if(app==='icmp'){
   const end=deliver(s,target,'Echo Request','ICMP · Type 8','Thử đường IP hai chiều.');
   reply(end,'Echo Reply','ICMP · Type 0','Trả lời Echo.');
   done('Echo Reply','Đích đã trả lời ICMP. Điều này chưa chứng minh có dịch vụ web.');return
  }
  if(app==='dns'||app==='udp'){
   const end=deliver(s,target,app==='dns'?'DNS hỏi':'UDP','UDP '+a.sp+' → '+a.dp,app==='dns'?'Hỏi A cho '+a.host+'.':'Một datagram, không có bắt tay.');
   if(end.n.type!=='srv'||!end.n.dnsOn||end.flow.dp!=='53'){
    stop(end,'L4 · Đã đến '+end.n.name+' nhưng không có dịch vụ UDP '+end.flow.dp+' trong mô hình.','Chọn DNS đang bật UDP 53. UDP không bảo đảm phản hồi. Cổng echo 9500 chỉ có trong bài thực hành riêng.');return
   }
   if(app!=='dns')stop(end,'L7 · Đến UDP 53 nhưng nội dung tự do không phải truy vấn DNS của bài.','Chọn DNS để thêm transaction ID, QNAME, QTYPE và QCLASS.');
   const row=rows(end.n.records).find(item=>hostName(item[0])===hostName(a.host));
   if(row&&!validAddr(row[1]))stop(end,'L7 · Bản ghi có IP sai.','Sửa IPv4 trên máy DNS.');
   respond(end,'DNS đáp','UDP',row?a.host+' → '+row[1]:'NXDOMAIN',{ip:row?.[1]||''});
   if(!row)stop(end,'L7 · NXDOMAIN cho '+a.host+'.','Thêm bản ghi A hoặc sửa tên hỏi.');
   done('DNS thành công',a.host+' → '+row[1]+'. Dùng IP này làm đích khi chuyển sang HTTP.');return
  }
  const proto='TCP '+a.sp+' → '+a.dp;
  const end=deliver(s,target,a.syn?'SYN':'ACK lẻ',proto,'TCP khởi tạo. SEQ '+a.seq+'.');
  if(!a.syn){
   reply(end,'RST','TCP','Không có kết nối tương ứng.');
   stop(end,'L4 · Nhận ACK khi chưa có phiên.','Đặt SYN làm gói đầu tiên. ACK đơn lẻ không mở phiên TCP.')
  }
  const server=end.n,dp=end.flow.dp;
  if(server.type!=='srv'||!(server.http&&server.httpPort===dp||server.tls&&dp==='443')){
   reply(end,'RST','TCP','Cổng không lắng nghe.');
   stop(end,'L4 · TCP '+dp+' không có tiến trình lắng nghe.','Kiểm tra Listen, cổng HTTP và luật DNAT ở Quản trị.')
  }
  reply(end,'SYN, ACK','TCP','ACK '+((a.seq+1)>>>0)+'. Máy chủ chọn SEQ 7000.');
  if(app==='tcp'){done('SYN được trả lời','Đã thấy SYN, ACK. Phép thử SYN dừng trước ACK thứ ba, chưa gửi dữ liệu.');return}
  deliver(s,target,'ACK',proto,'ACK 7001. Hai bên đã đồng ý về số thứ tự.');
  deliver(s,target,'HTTP GET',proto,'GET '+a.path+' HTTP/1.1 · Host '+(a.host||'(thiếu)'));
  if(dp==='443')stop(end,'L7 · Đã gửi HTTP rõ vào cổng TLS.','Dùng HTTPS trong Xưởng mạng để bắt tay TLS trước GET.');
  if(a.wnd===0)stop(s,'L4 · Window = 0. GET đã đến server. Máy khách chưa sẵn sàng nhận dữ liệu trả về.','Đặt Window thành 32768 và thử lại. Trong TCP thật, ứng dụng đọc bớt dữ liệu rồi máy khách có thể gửi cập nhật cửa sổ.');
  const status=!a.host||!a.path.startsWith('/')?400:server.maintenance?503:server.access==='deny'?403:server.root!==a.path||server.host!=='*'&&server.host.toLowerCase()!==a.host.toLowerCase()?404:server.redirect?301:200;
  if(server.upstream&&status===200){
   local(server,'Proxy','Đã tới reverse proxy '+server.upstream+'. Chế độ tự dựng gói dừng tại listener đầu tiên.');
   done('Đã giao GET','Dùng bài Web hoặc Xưởng mạng để đi tiếp tới backend. Chưa khẳng định mã cuối.');return
  }
  respond(end,'HTTP '+status,'TCP','Máy chủ trả HTTP '+status+'.',{status,page:status===200?server.page:''});
  if(status>=400)stop(end,'L7 · HTTP '+status+'. Đã có phản hồi qua TCP.',({400:'Điền Host cho HTTP/1.1 và đường dẫn bắt đầu bằng /.',403:'Kiểm tra quyền truy cập.',404:'Đối chiếu Host và đường dẫn của website.',503:'Kiểm tra chế độ bảo trì.'})[status]);
  done('HTTP '+status,status===301?'Chuyển hướng sang HTTPS. Đây chưa phải lỗi.':'GET hợp lệ. Nội dung trả về là '+server.page)
 }

 function run(){
   let s=interfaces(srcNode)[0];
   const mode=opt.mode;
   if(srcNode.type==='rt'){
    if(mode!=='ping'||!validAddr(opt.target))stop(s,'Router cần IPv4 đích để ping.','Dùng ping và một IPv4 unicast trên sơ đồ.');
    s=nextRoute(srcNode,opt.target).s
   }
   if(s.n.wifi){
    const radios=nearby(s).result.filter(h=>h.e.n.type==='rt'&&h.e.p===0);
    const bridged=nearby(s).result.flatMap(h=>h.path).map(h=>byId(g,h.to)).find(n=>n.wan==='bridge');
    const ap=(radios.find(h=>h.e.n.ssid===s.n.ssid)||radios[0])?.e||(bridged?interfaces(bridged)[0]:null);
    if(!ap)stop(s,'Không tìm được điểm truy cập ở phía LAN.','Nối đường mô phỏng qua switch tới G0/0 hoặc chuyển PC về Ethernet.');
    if(!ap.n.radio||ap.n.ssid!==s.n.ssid||ap.n.wifiKey!==s.n.wifiKey)stop(ap,'PC không liên kết được Wi-Fi. Chưa có khung IP.','Bật radio và đối chiếu SSID, mã lớp học ở PC và modem. Chỉ dùng dữ liệu giả.');
    local(s.n,'Wi-Fi','Đã liên kết SSID '+s.n.ssid+'. Các dây trong LAN minh họa phần chuyển tiếp sau khi kết nối.')
   }
   if(mode==='dhcp'||s.c.auto&&!s.c.ip){
    if(s.n.type!=='pc')stop(s,'Vai trò máy chủ dùng IP tĩnh trong bài này.','Chọn PC để xin DHCP.');
    dhcp(s);
    if(mode==='dhcp'){local(s.n,'Đã cấp IP',s.c.ip+'/'+prefix(s.c.bits)+' · Gateway '+(s.c.gw||'trống')+' · DNS '+(s.c.dns||'trống')+'.',{success:true});return}
   }
   check(s);
   if(mode==='packet'){custom(s);return}
   const raw=String(opt.target||'').trim();
   const url=mode==='web'||mode==='https'?raw.match(/^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/i):null;
   const secure=url?.[1]?url[1].toLowerCase()==='https':mode==='https';
   const port=url?.[3]||(secure?'443':'80');
   if(!X.port(port))stop(s,'Cổng đích không hợp lệ.','Nhập 1 đến 65535.');
   let dst=hostName(url?.[2]||raw),name=dst;
   if(!dst)stop(s,'Chưa có đích.','Nhập địa chỉ IPv4 hoặc tên, ví dụ may.test.');
   if(mode==='dns'||ipNum(dst)===null){
    if(!/^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(dst)||/^[0-9.]+$/.test(dst))stop(s,'Tên hoặc IP đích không hợp lệ.','Nhập một tên DNS, ví dụ may.test, hoặc IPv4 khi ping và mở web. Bỏ http:// và đường dẫn.');
    const server=s.c.dns;
    if(!validAddr(server))stop(s,'Chưa có địa chỉ DNS hợp lệ cho '+s.n.name+'.','Đặt DNS bằng IP máy chủ đang bật dịch vụ DNS. Nếu dùng DHCP, sửa tùy chọn DNS tại nơi cấp.');
    const ns=deliver(s,server,'DNS hỏi','UDP 53000 → 53','Tra bản ghi A cho '+dst+'.');
    if(!ns.n.dnsOn||ns.n.type!=='srv')stop(ns,ns.n.name+' không phục vụ DNS tại '+server+'.','Bật DNS trên máy chủ đích hoặc sửa IP DNS đã cấp cho PC.');
    const row=rows(ns.n.records).find(a=>hostName(a[0])===dst);
    if(row&&!validAddr(row[1]))stop(ns,'IP trong bản ghi '+dst+' không hợp lệ.','Mỗi dòng cần tên và một địa chỉ IPv4 hợp lệ.');
    reply(ns,'DNS đáp','UDP 53 → 53000',row?dst+' → '+row[1]:'NXDOMAIN · Không tìm thấy '+dst+'.',server);
    if(!row)stop(ns,'DNS có trả lời nhưng không tìm thấy '+dst+'.','Thêm bản ghi '+dst+' và IP máy đích trong bảng DNS tại '+ns.n.name+', hoặc sửa tên cần tra.');
    dst=row[1];
    if(mode==='dns'){local(s.n,'DNS thành công',name+' → '+dst+'. Đây là kết quả tra tên, chưa kiểm tra dịch vụ web.',{success:true});return}
   }
   if(!validAddr(dst))stop(s,'Đích IPv4 không hợp lệ.','Dùng địa chỉ unicast khác loopback.');
   if(mode==='web'||mode==='https'){
    website(s,dst,name,port,url?.[4]||'/',secure);
   }else{
    const dstIf=deliver(s,dst,'Echo Request','ICMP · Type 8','Gửi yêu cầu Ping.');
    reply(dstIf,'Echo Reply','ICMP · Type 0','Gửi gói trả lời Ping.',dst);
    local(s.n,'Ping thành công','Đã nhận Echo Reply từ '+dst+'. Có đường đi và về cho ICMP, chưa kiểm tra cổng ứng dụng.',{success:true})
   }
 }
 if(!srcNode||(!isHost(srcNode)&&srcNode.type!=='rt'))throw Error('Chọn máy tính hoặc máy chủ làm nguồn.');
 try{run()}catch(e){if(!e.why)throw e}
 return events
}
return {X,types,counts,clone,portName,mac,byId,atPort,peer,interfaces,isHost,add,connect,samples,preset,validate,simulate,ipNum,prefix,usable,range,vid}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Mach;
