/* Các quy tắc trong phòng thực hành, không truy cập mạng hay máy chủ thật. */
'use strict';
const Ops=(()=>{
const M=typeof module!=='undefined'?require('../network/mach.js'):Mach;
const clone=o=>JSON.parse(JSON.stringify(o));
const node=host=>({host,on:true,svc:true,boot:true,port:8080,fire:true,persist:true,perm:'644',owner:'root',label:true,used:9,vol:16,fs:16,load:false,version:'v1',users:['root','nginx','an'],files:{'/var/www/html/index.html':'Quán Mây','/home/an/notes.txt':'Máy chủ thử nghiệm'},pwd:'/home/an'});
function start(){
 return {
  h:[node('A'),node('B')],selected:0,route:'auto',vlan:10,acl:true,dns:true,ip:true,wan:true,
  power:[true,true],ram:64,psu:2,level:'5',disks:[0,0,0,0],size:2,spare:false,links:[true,true],
  hv:[true,true],vlanVM:20,shared:true,ha:true,vmRam:8,engine:'KVM',pods:2,ready:true,volume:true,uploads:3,
  dc:true,joined:true,dhcp:true,policy:'none',policyOn:true,applyTo:'Kế toán',share:2,ntfs:1,person:'an',
  staff:[{name:'an',ou:'Kế toán',group:'Finance',active:true},{name:'binh',ou:'Kỹ thuật',group:'IT',active:true}],
  cache:true,session:true,pool:20,clients:12,lock:false,db:true,replica:true,rows:100,mirror:100,
  minutes:0,copies:[{at:0,rows:100,type:'full',off:true}],rpo:15,rto:30,down:null,restored:null,
  cloud:'AWS',tunnel:true,sg:true,iam:'read',mfa:true,tls:true,waf:false,replicas:2,zone:true,
  plan:null,desired:2,release:'v2',strategy:'rolling',revision:1,applied:false,checkMode:false,ansibleRuns:0,rollout:false,pipe:true,changeLog:[],
  samples:[],seen:[],report:'',logs:[],n:0,attempt:0,incident:'free',verified:false
 }
}
function raid(s){
 const failed=s.disks.map((x,i)=>x?i:-1).filter(n=>n>=0);
 const n=failed.length,l=s.level,limit={'0':0,'1':3,'5':1,'6':2,'10':1}[l];
 const lost=l==='10'?(s.disks[0]&&s.disks[1]||s.disks[2]&&s.disks[3]):n>limit;
 const power=s.power.slice(0,s.psu).some(Boolean);
 return {size:s.size*({'0':4,'1':1,'5':3,'6':2,'10':2}[l]),power,available:power&&s.links.some(Boolean)&&!lost,
  lost:!!lost,n,remaining:limit-n,status:lost?'Mất truy cập':!power?'Mất nguồn':!s.links.some(Boolean)?'Mất kết nối':s.disks.includes(2)?'Đang tái tạo':n?'Suy giảm':'Bình thường'}
}
function identity(s){
 const u=s.staff.find(p=>p.name===s.person),blocked=s.policyOn&&s.policy==='deny'&&u.ou===s.applyTo;
 const why=!s.dc?'DC01 không hoạt động':!s.dns?'Không tìm được DC qua DNS':!s.ip||!s.dhcp?'Máy mới chưa nhận IP từ DHCP':!s.joined?'PC chưa gia nhập miền':!u.active?'Tài khoản bị khóa':blocked?'GPO từ chối đăng nhập tại OU '+u.ou:'';
 const role=u.group==='Finance'?Math.min(s.ntfs,s.share):0;
 return {why,u,ok:!why,role:why?0:role}
}
function host(s,i){
 const h=s.h[i],k=h.host==='A'?0:1;
 const ram=s.h.filter(x=>x.host===h.host).length*s.vmRam;
 const online=s.hv[k]&&h.on&&ram<=s.ram&&s.vlanVM===20;
 const cpu=h.load?98:h.used>=h.fs?85:18+i*5;
 const why=!s.hv[k]?'Host '+h.host+' mất nguồn':!h.on?'VM đang tắt':ram>s.ram?'Thiếu RAM trên host '+h.host:s.vlanVM!==20?'Sai VLAN của vSwitch':!h.fire?'firewalld chặn 8080/tcp':!h.svc?'nginx inactive':h.port!==8080?'nginx nghe cổng '+h.port+' trong khi LB gọi 8080':'';
 const read=Number(h.perm[h.owner==='nginx'?0:2])&4;
 const code=why?502:h.used>=h.fs?507:h.load?504:!read||!h.label?403:h.version==='bad'?500:200;
 const msg=why||({507:'Phân vùng /var đầy, không thể ghi tệp tạm',504:'Tác vụ batch làm CPU quá tải, máy phản hồi sau timeout',403:!read?'nginx thiếu quyền đọc tệp':'SELinux chặn nhãn không phù hợp',500:'Bản phát hành lỗi',200:'Sẵn sàng'})[code];
 return {online,ram,cpu,code,msg,listen:online&&h.svc,healthy:!why}
}
function health(s){
 const a=raid(s),ident=identity(s),h=s.h.map((_,i)=>host(s,i));
 const db=a.available&&s.db;
 const api=s.pods>0&&s.ready,cloud=s.tunnel&&s.sg&&s.replicas>0&&s.zone;
 return {a,ident,h,db,api,cloud}
}
function selected(s){
 if(s.route!=='auto')return +s.route;
 const k=s.attempt%2;return host(s,k).healthy?k:1-k
}
// Bản sao cùng định dạng với Xưởng mạng. LB gửi HTTP đến đúng nút được chọn.
function topology(s,i=selected(s)){
 const g=M.preset('campus'),[pc,admin,lan,sw,r,dc,lb]=g.nodes;
 g.title='Công ty Mây · web0'+(i+1);g.origin=pc.id;
 Object.assign(pc,{auto:false,ip:s.ip&&s.dhcp?'192.168.10.11':'',dns:'192.168.20.10',gw:'192.168.10.1',name:'PC-An'});
 admin.name='Quản trị';lan.name='Access';sw.name='Core';r.name='FW01';
 lan.ports[0].vlan=String(s.vlan);dc.name='DC01';dc.on=s.dc;dc.dnsOn=s.dns;
 if(!s.acl){r.rules='101 deny tcp any any eq 443\n101 permit ip any any';r.ports[0].aclIn='101'}
 Object.assign(lb,{name:'LB01',host:'may.test',cert:'may.test',expiry:!s.tls,tls:true,upstream:'192.168.20.'+(21+i)+':8080'});
 const extra=(name,suffix,p,x,y,props)=>{
  const n=Object.assign(M.add(g,'srv',x,y),{name,ip:'192.168.20.'+suffix,gw:'192.168.20.1',dns:dc.ip,dnsOn:false,http:false,records:''},props);
  sw.ports[p].vlan='20';M.connect(g,sw,p,n,0);return n
 };
 s.h.forEach((h,k)=>{
  const stat=host(s,k);
  const n=extra('web0'+(k+1),21+k,k+2,667+215*k,513,{on:h.on&&s.hv[h.host==='A'?0:1]&&stat.ram<=s.ram,http:h.svc,httpPort:String(h.port),guard:h.fire?'':'deny tcp any any eq 8080\npermit ip any any',access:stat.code===403?'deny':'public'});
  sw.ports[k+2].vlan=String(s.vlanVM);n.page='Trang web từ '+n.name
 });
 extra('App',30,4,1080,510,{on:s.ready&&s.pods>0});
 extra('Redis',31,5,1090,335,{on:s.cache});
 extra('DB01',40,6,1080,120,{on:s.db&&raid(s).available});
 return M.validate(g)
}
function request(s,kind='web',i=selected(s)){
 const {a,ident,h,api,db,cloud}=health(s),steps=[];
 const step=(id,title,text,ok=true)=>steps.push({id,title,text,ok});
 const result=(status,why,fix)=>({status,why,fix,steps,i,kind,ms:status===504?3100:status===200?(s.cache?45:165):18+steps.length*6});
 const fail=(id,title,why,fix,status=0)=>{step(id,title,why,false);return result(status,why,fix)};
 if(kind==='cloud'){
  if(!s.mfa)return fail('cloud','IAM','Phiên quản trị thiếu yếu tố thứ hai','Hoàn tất MFA trong bài.',403);
  if(s.iam==='none')return fail('cloud','IAM','Không có quyền đọc','Cấp quyền đọc tối thiểu.',403);
  step('pc','Quản trị','Đã xác thực danh tính');
  if(!s.wan||!s.tunnel)return fail('fw','VPN','Đường tới mạng cloud riêng bị ngắt','Kiểm tra WAN và tunnel.');
  step('fw','VPN','192.168.10.11 → 10.8.1.10 qua tunnel');
  if(!cloud)return fail('cloud','Cloud',!s.sg?'Luật mạng chặn 443':'Không còn VM sẵn sàng','Kiểm tra SG/NSG, vùng và số máy.');
  step('cloud',s.cloud,'HTTPS 443 · truy vấn tài nguyên bằng quyền đọc');return result(200,'Đọc được trạng thái máy cloud.','')
 }
 if(kind==='login'&&i===1){
  const first=request(s,'login',0);
  if(first.status!==200)return {...first,why:'Không đăng nhập được tại web01. '+first.why};
  step('web01','Đăng nhập','web01 xác thực '+ident.u.name+' và cấp cookie phiên. Bây giờ thử GET /me bằng web02.')
 }
 if(!s.ip||!s.dhcp)return fail('pc','PC-An','Không có địa chỉ IPv4 hợp lệ','Bật DHCP, cho máy nhận lại IP.');
 step('pc','PC-An','192.168.10.11/24 · gateway 192.168.10.1');
 if(s.vlan!==10)return fail('sw','Access F0/1','PC ở VLAN '+s.vlan+' không đến được gateway VLAN 10','Đặt access VLAN 10.');
 step('sw','Access → FW01 → Core','VLAN 10 → định tuyến sang 20 · TTL 64 → 63');
 if(!s.dc||!s.dns)return fail('dc','DNS','Không có trả lời UDP 53 từ DC01','Bật DC01 và dịch vụ DNS nội bộ.');
 step('dc','DC01','192.168.20.10:53 · '+(kind==='share'?'tìm dịch vụ miền':'may.test → 192.168.20.20'));
 if(kind==='share'){
  if(!ident.ok)return fail('dc','AD DS',ident.why,'Xem máy thành viên, tài khoản và GPO.');
  step('dc','Đăng nhập miền',ident.u.name+' · '+ident.u.ou+' · '+ident.u.group);
  if(ident.role<2)return fail('dc','SMB 445',ident.role?'Chỉ có quyền đọc':'Không có quyền truy cập','Kiểm tra nhóm Finance và cả hai lớp quyền Share, NTFS.');
  step('dc','SMB 445','Ghi được vào thư mục Finance');return result(200,'Ghi thử thành công (mô phỏng).','')
 }
 if(!s.acl)return fail('fw','ACL 101','deny tcp any any eq 443','Cho phép HTTPS từ LAN.');
 step('fw','FW01','Cho phép TCP 51514 → 443');
 if(!s.tls)return fail('lb','TLS','Chứng chỉ may.test hết hạn','Gia hạn chứng chỉ tại LB.');
 if(s.waf)return fail('lb','WAF','Chính sách chặn nhầm đường dẫn /','Sửa điều kiện chặn đường dẫn.',403);
 step('lb','LB01','Kết thúc TLS · GET / → 192.168.20.'+(21+i)+':8080');
 if(s.route==='auto'&&!h.some(n=>n.healthy))return fail('lb','LB01','Không còn backend qua kiểm tra cổng','Kiểm tra cả hai listener.',503);
 const node='web0'+(i+1),w=h[i];
 if(w.code!==200)return fail(node,node,w.msg,({502:'Kiểm tra host, VLAN, firewalld, port và systemctl.',403:'Dùng ls -lZ để kiểm tra quyền và nhãn.',504:'Dùng top để tìm tác vụ batch.',507:'Kiểm tra df, vgs, lvs rồi mở rộng cả LV và filesystem.',500:'Kiểm tra phát hành hoặc rollback.'})[w.code],w.code);
 step(node,node,'nginx '+s.h[i].version+' · chuyển tiếp đến API');
 if(!api)return fail('api','API','Không có pod Ready','Kiểm tra số replica và readiness.',503);
 step('api','API',s.pods+' pod Ready · đọc đơn hàng');
 if(kind==='login'){
  if(!ident.ok)return fail('dc','Đăng nhập',ident.why,'Kiểm tra tài khoản trên DC01.',401);
  if(i===1&&(!s.cache||!s.session))return fail('cache','Phiên','Phiên đăng nhập ở web01 chưa đến web02','Dùng Redis và kho phiên chung.',401);
  step('cache','Phiên',s.cache&&s.session?'Redis 6379 · tìm thấy phiên':'Phiên cục bộ trên web01')
 }
 if(!db)return fail('db','PostgreSQL',!a.available?'Kho lưu trữ '+a.status.toLowerCase():'DB01 tắt','Kiểm tra khay ổ, nguồn, NIC và dịch vụ DB.',503);
 if(s.clients>s.pool)return fail('db','Pool','Hết kết nối khả dụng','Giảm tải hoặc điều chỉnh pool theo dung lượng DB.',503);
 if(s.lock)return fail('db','Transaction','Chờ khóa quá thời gian','Kiểm tra giao dịch giữ khóa và hoàn tất nó.',504);
 step('db','DB01','TCP 5432 · '+s.rows+' đơn hàng');
 if(!s.rows)return result(200,'HTTP thành công nhưng bảng đơn hàng rỗng.','Kiểm tra dữ liệu, bản sao và mốc phục hồi.');
 return result(200,'Đã trả dữ liệu qua '+node+'.','')
}
function tick(s,n){
 s.minutes+=n;
 if(s.replica&&s.db&&raid(s).available)s.mirror=s.rows
}
function backup(s,type,off){
 if(!health(s).db)throw Error('Cần DB01 hoạt động để tạo bản sao.');
 const prev=s.copies.at(-1),full=s.copies.findLastIndex(x=>x.type==='full');
 if(type!=='full'&&full<0)throw Error('Cần bản full trước.');
 const base=type==='inc'?s.copies.length-1:type==='diff'?full:-1;
 if(type!=='full'&&s.rows===(type==='inc'?prev:s.copies[full]).rows)throw Error('Chưa có thay đổi so với mốc.');
 s.copies.push({at:s.minutes,rows:s.rows,type,base,off})
}
function chain(s,j){
 let list=[];while(j>=0){list.unshift(j);j=s.copies[j].base??-1}return list
}
function restore(s,j){
 const set=chain(s,j),copy=s.copies[j];
 if(!copy||set.some(k=>s.copies[k].missing))throw Error('Thiếu bản sao trong chuỗi. Chọn mốc còn đầy đủ.');
 if(!raid(s).available)throw Error('Cần khôi phục phần cứng đích trước.');
 const cost=10+5*(set.length-1),when=s.down??s.minutes;
 if(copy.at>when||!copy.rows)throw Error('Chọn mốc có dữ liệu lành trước sự cố.');
 s.rows=copy.rows;s.db=true;tick(s,cost);
 s.restored={gap:when-copy.at,time:s.minutes-when,rows:copy.rows};s.down=null
}
return {clone,start,raid,identity,host,health,selected,topology,request,tick,backup,restore,chain}
})();
if(typeof module!=='undefined')module.exports=Ops;
