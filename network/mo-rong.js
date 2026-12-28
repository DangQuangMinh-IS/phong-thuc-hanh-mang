/* Các quy tắc chỉ tác động lên mô hình trong bộ nhớ. */
const MoRong=({add,connect,byId,atPort,peer,ipNum,ipStr,range,prefix,mac,portName,permits,vid,usable,interfaces,same})=>{
const samples=[
 ['home','Modem · NAT và Wi-Fi','PC1 → may.test. Quan sát PAT trên R1. Thử tắt NAT rồi so sánh đường về.'],
 ['tree','STP · Vòng ba switch','Ping 192.168.1.12. Xem cổng bị chặn, tăng chi phí F0/3 trên SW1 rồi đổi root hoặc tắt đường chính.'],
 ['proxy','Web · TLS và proxy','Mở HTTPS tới may.test. Theo dõi hai kết nối riêng. Thử sửa tên chứng chỉ hoặc tắt dịch vụ trên App.'],
 ['filter','Firewall · Luật đầu tiên','Tra DNS thành công nhưng Web bị chặn. Xem ACL 101 ở G0/0 của R1, đảo thứ tự hai luật rồi chạy lại.'],
 ['publish','NAT · Công bố web','Máy ngoài truy cập 203.0.113.2:8080. R1 chuyển tới 192.168.1.20:80. Đổi cổng đích và xem phản hồi.']
];
const defaults={
 pc:{wifi:false,ssid:'May-Lab',wifiKey:'lop-mang'},
 sw:{tree:true,priorities:'',vlans:'1'},
 rt:{nat:false,sourceNet:'192.168.1.0/24',natList:'1',outside:'1',forward:'',rules:'',wan:'static',account:'hoc@isp.test',radio:true,ssid:'May-Lab',wifiKey:'lop-mang'},
 srv:{guard:'',httpPort:'80',tls:false,cert:'may.test',expiry:false,host:'*',redirect:false,upstream:'',page:'Xin chào từ Quán Mây',maintenance:false,root:'/',access:'public',cache:'0'}
};
function init(n){
 function apply(o,defs){
  for(const [k,v] of Object.entries(defs)){
   if(o[k]===undefined)o[k]=v;
   else if(typeof o[k]!==typeof v||typeof v==='string'&&o[k].length>4000)throw Error('Thiết lập nâng cao không hợp lệ.')
  }
 }
 apply(n,defaults[n.type]);
 for(const p of n.ports)apply(p,n.type==='sw'?{cost:'19'}:n.type==='rt'?{side:'none',aclIn:'',aclOut:''}:{});
 return n
}
function preset(g){
 const key=g.sample;
 const put=(t,x,y,settings)=>Object.assign(add(g,t,x,y),settings);
 const plug=(a,p,b,q)=>connect(g,a,p,b,q);
 const pc=put('pc',88,214,{});
 const sw=put('sw',282,214,{});
 plug(pc,0,sw,0);
 if(key==='tree'){
  const s2=put('sw',669,214,{}),s3=put('sw',474,414,{}),b=put('pc',863,214,{});
  plug(s2,0,b,0);plug(sw,1,s3,0);plug(s3,1,s2,1);plug(sw,2,s2,2);
  s2.priorities='1 4096';return g
 }
 const r=put('rt',480,214,{}),edge=put('sw',672,214,{});
 plug(sw,7,r,0);plug(r,1,edge,7);
 const server=(name,suffix,x,y,p)=>{const d=put('srv',x,y,{name,ip:'203.0.113.'+suffix,dns:'203.0.113.10',gw:'',records:'',dnsOn:false});plug(edge,p,d,0);return d};
 const ns=server('DNS',10,888,71,0),web=server('Web',20,888,255,1);
 ns.dnsOn=true;ns.http=false;ns.records='may.test '+web.ip;
 r.ports[1].nets[0].ip='203.0.113.2';
 r.ports[0].side='inside';r.ports[1].side='outside';r.nat=true;
 pc.dns=ns.ip;r.pool.dns=ns.ip;
 if(key==='home'){
  r.wan='pppoe';pc.wifi=true;r.pool.on=true;
  Object.assign(pc,{auto:true,ip:'',gw:'',dns:''})
 }
 if(key==='filter'){r.rules='101 deny tcp any any eq 80\n101 permit ip any any';r.ports[0].aclIn='101'}
 if(key==='proxy'){
  const app=server('App',21,688,419,2);app.httpPort='8080';app.page='Đơn đã tới App';
  Object.assign(web,{tls:true,host:'may.test',upstream:app.ip+':8080',redirect:true})
 }
 if(key==='publish'){
  const inside=put('srv',270,408,{name:'Nội bộ',ip:'192.168.1.20',dnsOn:false,records:'',page:'Website từ LAN'});
  plug(sw,1,inside,0);r.forward='8080 192.168.1.20 80';
  const outside=put('pc',682,413,{name:'Khách WAN',ip:'203.0.113.30',dns:ns.ip,gw:''});plug(edge,2,outside,0);
  g.origin=outside.id
 }
 return g
}
const rows=s=>s.trim().split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
const port=v=>/^[1-9]\d{0,4}$/.test(v)&&+v<=65535;
const cidr=v=>{
 const [ip,b,...extra]=v.split('/');
 return !extra.length&&ipNum(ip)!==null&&b!==undefined&&/^\d{1,2}$/.test(b)&&+b<=32&&range(ip,b).base===ipNum(ip)
};
function matches(spec,ip){if(spec==='any')return true;if(!spec.includes('/'))return spec===ip;const [a,b]=spec.split('/');return cidr(spec)&&ipNum(ip)!==null&&range(ip,b).base===ipNum(a)}
const wildcard=b=>ipStr(2**(32-Number(b))-1);
function fromMask(ip,mask,inverse=false){
 const bits=inverse&&ipNum(mask)!==null?prefix(ipStr(4294967295-ipNum(mask))):prefix(mask);
 if(bits===null||ipNum(ip)===null)throw Error('IPv4 hoặc mặt nạ không hợp lệ. Wildcard /24 là 0.0.0.255.');
 const block=range(ip,bits).label;
 if(block.split('/')[0]!==ip)throw Error('Hãy nhập địa chỉ mạng '+block+' thay cho IP host.');
 return block
}
function parseRule(line){
 const tokens=line.toLowerCase().split(/\s+/);
 const [id,action,proto]=tokens.splice(0,3);
 const invalid=()=>{throw Error('Luật chưa đúng. Mẫu “101 deny tcp any host 203.0.113.20 eq 80”. Dùng số 100–199, permit hoặc deny rồi ip, tcp, udp hoặc icmp.')};
 if(!/^1\d\d$/.test(id)||!['permit','deny'].includes(action)||!['tcp','udp','ip','icmp'].includes(proto))invalid();
 const address=()=>{
  const a=tokens.shift();
  if(a==='any')return a;
  if(a==='host'){const host=tokens.shift();if(ipNum(host)!==null)return host;invalid()}
  if(cidr(a||''))return a;
  if(ipNum(a)!==null&&ipNum(tokens[0])!==null)return fromMask(a,tokens.shift(),true);
  invalid()
 };
 const src=address(),dst=address();
 if(tokens.length&&(!(proto==='tcp'||proto==='udp')||tokens.length!==2||tokens[0]!=='eq'||!port(tokens[1])))invalid();
 return {id,action,proto,src,dst,eq:tokens[1]}
}
function filter(text,id,pkt){
 if(!id)return null;
 const table=rows(text).map(parseRule).filter(t=>t.id===id);
 const index=table.findIndex(r=>(r.proto==='ip'||r.proto===pkt.type)&&matches(r.src,pkt.sip)&&matches(r.dst,pkt.dip)&&(!r.eq||+r.eq===+pkt.dp));
 const rule=table[index];
 const message=rule?'ACL '+id+' · luật '+(index+1)+' · '+[rule.action,rule.proto,rule.src,rule.dst,rule.eq?'eq '+rule.eq:''].join(' ').trim():'ACL '+id+' · deny ngầm vì không có luật khớp';
 return {message,allow:rule?.action==='permit'}
}
function validate(n){
 if(n.type==='rt'){
  if(!['pppoe','static','bridge'].includes(n.wan))throw Error('Chọn chế độ WAN trong danh sách.');
  if(!/^[0-3]$/.test(n.outside)||!/^([1-9]|[1-9]\d)$/.test(n.natList))throw Error('PAT cần cổng ra G0/0–3 và ACL nguồn từ 1 đến 99.');
  if(n.sourceNet&&!cidr(n.sourceNet))throw Error('Mạng nguồn PAT cần địa chỉ mạng/prefix, ví dụ 192.168.1.0/24.');
  const used=new Set();
  for(const l of rows(n.forward)){
   const [a,b,c,...rest]=l.split(/\s+/);
   if(rest.length||!port(a)||!port(c)||ipNum(b)===null||used.has(a))throw Error('Mỗi dòng chuyển cổng cần một cổng ngoài riêng, IP trong LAN và cổng trong. Ví dụ 8080 192.168.1.20 80.');
   used.add(a)
  }
  rows(n.rules).forEach(parseRule);
  for(const p of n.ports)if(!['inside','outside','none'].includes(p.side)||[p.aclIn,p.aclOut].some(s=>s&&!/^1\d\d$/.test(s)))throw Error('Chọn vai trò NAT hợp lệ. ACL mở rộng dùng số 100–199 hoặc để trống.')
 }
 if(n.type==='sw'){
  if(n.ports.some(p=>!(/^\d+$/.test(p.cost)&&+p.cost>=1&&+p.cost<=200000000)))throw Error('Chi phí STP cần là số nguyên từ 1 đến 200000000.');
  for(const l of rows(n.priorities)){
   const [v,x,...rest]=l.split(/\s+/);if(rest.length||!vid(v)||!/^\d+$/.test(x)||+x>61440||x%4096)throw Error('Mỗi dòng ghi VLAN và priority là bội của 4096 từ 0 đến 61440. Ví dụ 1 4096.')
  }
 }
 if(n.type==='srv'){
  if(!port(n.httpPort)||n.httpPort==='443')throw Error('Cổng HTTP cần từ 1 tới 65535. Bài này dành 443 cho HTTPS.');
  if(n.upstream){const [ip,p,...extra]=n.upstream.split(':');if(extra.length||ipNum(ip)===null||!port(p))throw Error('Backend cần IPv4:cổng, ví dụ 203.0.113.21:8080. Bỏ trống nếu máy tự trả trang.')}
  if(!n.root.startsWith('/')||!/^\d{1,8}$/.test(n.cache))throw Error('Đường dẫn bắt đầu bằng /. Thời gian cache là số giây không âm.');
  if(!['public','deny'].includes(n.access))throw Error('Quyền truy cập không hợp lệ.');
  for(const line of rows(n.guard))parseRule('100 '+line)
 }
 return n
}

// Trạng thái hội tụ theo VLAN. So chi phí cổng nhận, BID rồi ID cổng.
const priority=(n,v)=>Number(rows(n.priorities).map(l=>l.split(/\s+/)).find(a=>+a[0]===+v)?.[1]??32768);
const compare=(a,b)=>{for(let j=0;j<a.length;j++)if(a[j]!==b[j])return a[j]-b[j];return 0};
function span(g,v){
 const verts=new Map(),edges=[],blocked=new Set(),disabled=new Set();
 const member=p=>p.up&&(p.mode==='trunk'?permits(p,v):Number(p.vlan)===+v);
 for(const n of g.nodes)if(n.on&&n.type==='sw')verts.set(n.id,{n,bid:[priority(n,v),n.id],adj:[],dist:Infinity,parent:null,root:n.id});
 for(const w of g.links){
  const a=verts.get(w.a),b=verts.get(w.b);if(!a||!b)continue;
  const pa=a.n.ports[w.p],pb=b.n.ports[w.q];
  if(!member(pa)||!member(pb)||pa.mode!==pb.mode)continue;
  const x={b,w,p:w.p,q:w.q,cost:+pa.cost},y={b:a,w,p:w.q,q:w.p,cost:+pb.cost};
  a.adj.push(x);b.adj.push(y);edges.push({w,a,b})
 }
 const seen=new Set();
 for(const start of verts.values()){
  if(seen.has(start))continue;
  const list=[start];seen.add(start);
  for(const t of list)for(const {b} of t.adj)if(!seen.has(b)){list.push(b);seen.add(b)}
  const root=list.slice().sort((a,b)=>compare(a.bid,b.bid))[0];root.dist=0;
  if(list.some(t=>!t.n.tree)){
   if(list.reduce((s,t)=>s+t.adj.length,0)>=list.length*2)for(const t of list)disabled.add(t.n.id);
   for(const t of list)t.root=null;
   continue
  }
  for(const t of list)t.root=root.n.id;
  for(let i=0;i<list.length;i++)for(const t of list){
   for(const e of t.adj){
    const score=[e.b.dist+e.cost,...e.b.bid,e.q,e.p];
    if(Number.isFinite(score[0])&&t!==root&&(!t.score||compare(score,t.score)<0)){
      t.dist=score[0];t.parent=e;t.score=score
    }
   }
  }
 }
 const roles=new Map();
 for(const {w,a,b} of edges){
  if(!a.root)continue;
  const lower=compare([a.dist,...a.bid,w.p],[b.dist,...b.bid,w.q])<0?a:b;
  for(const [t,p] of [[a,w.p],[b,w.q]]){
   const role=t===lower?'Designated':t.parent?.w===w?'Root':'Alternate';
   roles.set(t.n.id+'-'+p,role);
   if(role==='Alternate')blocked.add(w.id)
  }
 }
 return {verts,roles,blocked,disabled}
}
function stpText(g,n,v){
 const z=span(g,Number(v)),t=z.verts.get(n.id);
 if(!t)return 'Switch đang tắt.';
 if(!t.root)return z.disabled.has(n.id)?'STP tắt trong miền có vòng. Mô phỏng dừng để tránh vòng quảng bá.':'STP chưa chạy đồng bộ trong miền này.';
 const root=byId(g,t.root);
 return ['VLAN '+v+'   Root '+root.name+'   BID '+priority(root,v)+' / '+mac(root),'Local '+n.name+'   Priority '+priority(n,v)+'   Cost tới root '+t.dist,'Cổng   Vai trò        Trạng thái   Cost',...n.ports.flatMap((p,i)=>{
  const w=atPort(g,n.id,i);
  if(!w||!p.up||!(p.mode==='trunk'?permits(p,+v):+p.vlan===+v))return [];
  const [b,k]=peer(w,n.id),dest=byId(g,b);
  if(!dest.on||!dest.ports[k].up)return [];
  const role=z.roles.get(n.id+'-'+i)||'Designated';
  return [portName(n,i).padEnd(7)+role.padEnd(15)+(role==='Alternate'?'BLK':'FWD').padEnd(13)+p.cost+' → '+dest.name]
 })].join('\n')
}
return {init,preset,samples,span,stpText,priority,cidr,matches,fromMask,wildcard,filter,parseRule,port,rows,validate}
};
if(typeof module!=='undefined'&&module.exports)module.exports=MoRong;
