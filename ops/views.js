'use strict';
const Views=(()=>{
const E=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const O=Ops,views={},card=(title,html)=>`<section class="card stack"><h2>${title}</h2>${html}</section>`;
const row=x=>'<div class="row">'+x+'</div>',grid=x=>'<div class="pair">'+x+'</div>',pair=(a,b)=>'<div class="split">'+a+b+'</div>';
const box=(q,a,open='')=>`<details ${open}><summary>${q}</summary>${a}</details>`;
const tag=(q,ok)=>`<span class="${ok===undefined?'neutral':ok?'ok':'no'}">${E(q)}</span>`;
const code=x=>'<pre>'+E(x)+'</pre>',btn=(id,label,primary=false)=>`<button type="button" data-act="${id}" class="${primary?'primary':''}">${E(label)}</button>`;
const tip=(html,ok)=>`<div class="tip ${ok==null?'':ok?'good':'bad'}">${html}</div>`;
const options=(items,value)=>items.map(t=>{const [v,l]=Array.isArray(t)?t:[t,t];return `<option value="${E(v)}" ${String(v)===String(value)?'selected':''}>${E(l)}</option>`}).join('');
const get=(s,k)=>k.split('.').reduce((o,p)=>o[p],s);
const select=(s,k,name,opts,info='')=>`<label>${name}<select data-key="${k}">${options(opts,get(s,k))}</select>${info?'<small>'+info+'</small>':''}</label>`;
const check=(s,k,name)=>`<label class="check"><input type="checkbox" data-key="${k}" ${get(s,k)?'checked':''}>${name}</label>`;
const tests=()=>row(btn('web','Gửi HTTPS',true)+btn('login','Thử phiên A → B')+btn('share','Ghi SMB')+btn('cloud','Thử cloud'));
const metrics=items=>'<div class="metrics">'+items.map(([q,x,ok])=>`<div class="stat"><small>${E(q)}</small><b class="${ok===false?'badText':''}">${E(x)}</b></div>`).join('')+'</div>';
const jump=(id,q)=>`<a href="#${id}">${q} →</a>`;
const refs={
 pc:'net',sw:'net',fw:'net',dc:'win',lb:'net',web01:'linux',web02:'linux',api:'vm',cache:'db',db:'db',vault:'dr',cloud:'cloud',rack:'rack'
};
function fabric(s,test){
 const z=O.health(s),h=z.h;
 const nodes=[
  ['pc',75,63,'PC-An','VLAN '+s.vlan,s.ip&&s.dhcp],['sw',250,63,'Access','F0/1',s.vlan===10],['fw',425,63,'FW01','ACL · 443',s.acl],
  ['dc',610,63,'DC01','AD DS · DNS',s.dc&&s.dns],['cloud',800,63,s.cloud,'VPN · IAM',z.cloud&&s.wan&&s.mfa],
  ['lb',250,187,'LB01','HTTPS · 443',s.tls&&!s.waf],['web01',425,150,'web01','CPU '+h[0].cpu+'%',h[0].code===200],
  ['web02',425,234,'web02','CPU '+h[1].cpu+'%',h[1].code===200],['api',610,187,'App · API',s.pods+' pods',z.api],
  ['cache',800,187,'Redis','TCP · 6379',s.cache],['rack',425,330,'Rack 01','RAID '+s.level,z.a.available&&!z.a.n],
  ['db',610,330,'DB01',s.rows+' đơn',z.db&&!s.lock&&s.clients<=s.pool&&s.rows>0],['vault',800,330,'Backup',s.copies.length+' bản',s.copies.some(v=>!v.missing)]
 ];
 const links=[[0,1],[1,2],[2,3],[2,5,'V108H250'],[2,4,'V13H800'],[5,6],[5,7],[6,8],[7,8],[8,9],[8,11],[10,11],[11,12]];
 const live=new Set(test.steps.map(t=>t.id));
 const paths=links.map(([i,j,bend])=>{
  const [a,x,y]=nodes[i],[b,u,v]=nodes[j],on=live.has(a)&&live.has(b);
  return `<path d="M${x} ${y}${bend||''}L${u} ${v}" fill="none" stroke="${on?'#028769':'#bfd0d0'}" stroke-width="${on?3:2}" class="${on?'runline':''}"/>`
 }).join('');
 return `<div id="fabric"><svg viewBox="0 0 882 385" aria-label="Sơ đồ logic công ty, chọn thiết bị để quản trị">${paths}${nodes.map(([id,x,y,name,sub,ok])=>`<g tabindex="0" role="link" aria-label="Quản trị ${name}" data-node="${id}" transform="translate(${x} ${y})"><rect x="-65" y="-29" width="130" height="58" fill="${!ok?'#fff2e5':live.has(id)?'#ddf7eb':'white'}" rx="10" stroke="${!ok?'#dc854c':live.has(id)?'#249b7e':'#b5cdcb'}" stroke-width="1.5"/><circle cx="-49" cy="-7" r="4" fill="${ok?'#15835f':'#cf541d'}"/><text x="4" y="-3" fill="#153e40" text-anchor="middle">${name}</text><text class="note" text-anchor="middle" y="16">${sub}</text></g>`).join('')}</svg></div>`
}
function trace(t){
 return `<div class="traceRows">${t.steps.map((x,i)=>`<a href="#${refs[x.id]}" data-node="${x.id}" class="${x.ok?'':'stop'}"><b>${i+1}</b><b>${E(x.title)}</b><span>${E(x.text)}</span></a>`).join('')}</div>`
}
const selector=s=>select(s,'route','Chọn backend',[['auto','Luân phiên · kiểm tra TCP'],['0','Ghim web01'],['1','Ghim web02']]);
const hostPicker=s=>select(s,'selected','Máy đang quản trị',[[0,'web01 · 192.168.20.21'],[1,'web02 · 192.168.20.22']]);
views.map=(s,r)=>{
 const z=O.health(s),busy=Math.max(...z.h.map(a=>a.cpu));
 return metrics([['Backend hoạt động',z.h.filter(x=>x.code===200).length+' / 2',z.h.every(x=>x.code===200)],['CPU cao nhất',busy+'%',busy<90],['Kho dữ liệu',z.a.status,z.a.available&&!z.a.n],['Đơn đã lưu',s.rows,s.rows>0]])+
 card('Sơ đồ dịch vụ · 200 nhân viên',`<div class="spread">${selector(s)}${tests()}</div>${fabric(s,r)}
 <div class="spread"><small>Chọn thiết bị để chỉnh. Đường xanh là luồng logic đang xem. Màu cam báo cần kiểm tra. Quản trị và backup là các nhánh riêng.</small>${jump('study','Lộ trình cho người mới')}</div>`)+
 pair(card('Cách lần theo sự cố','<ol><li>Chọn ca hoặc thử HTTPS trên cấu hình bình thường.</li><li>Bấm máy hoặc chặng để kiểm tra. Đổi một biến, thử lại rồi đối chiếu hai kết quả.</li><li>Mở Vận hành để ghi nguyên nhân, xử lý, bằng chứng. Chọn Kiểm chứng để chấm cấu hình.</li></ol>'),
 card('Từ sơ đồ tới khung Ethernet','<p>Phép thử chi tiết ở đây luôn dùng HTTPS, kể cả khi bạn vừa thử SMB hoặc cloud. Máy trạm và máy chủ ở hai LAN. LB kết thúc TLS rồi mở HTTP đến web01 hoặc web02. Mở bài Mạng để truy dấu ARP, MAC và IP từng chặng.</p>'+row(jump('net','Xem gói')+jump('rack','Xem rack')+jump('real','Bài chạy thật'))))
};
views.net=(s,r)=>{
 const g=O.topology(s,r.i),hops=Mach.simulate(g,{source:g.origin,mode:'https',target:'may.test'}),end=hops.at(-1);
 const list=hops.map((h,i)=>`<tr><td>${i+1}</td><td>${E(Mach.byId(g,h.from).name)} → ${E(Mach.byId(g,h.to).name)}</td><td>${E(h.kind)}</td><td>${E([h.sip,h.dip].filter(Boolean).join(' → '))}<br>${E(h.proto)} ${h.ttl?'TTL '+h.ttl:''}<br>${E([h.sm,h.dm].filter(Boolean).join(' → '))}</td><td>${E(h.desc)} ${E(h.fix)}</td></tr>`).join('');
 return pair(card('PC-An · LAN 192.168.10.0/24',grid(select(s,'vlan','F0/1 · Access VLAN',[10,20,30])+selector(s))+
  check(s,'dhcp','Cấp IP cho máy mới bằng DHCP')+check(s,'ip','PC nhận lease thành công')+check(s,'dns','DC01 trả lời DNS nội bộ')+
  tip('PC dùng 192.168.10.11, gateway .10.1. Web ở VLAN 20, vì thế PC phải tìm MAC của gateway. VLAN 30 dành cho quản trị riêng trong bài.')),
  card('FW01 và LB01',check(s,'acl','Cho phép LAN tới TCP 443')+check(s,'tls','Chứng chỉ may.test còn hạn')+check(s,'waf','Mô phỏng WAF chặn nhầm GET /')+
  tip('ACL lọc theo giao thức trước TLS. WAF có thể đọc đường dẫn sau khi giải mã. Kiểm tra TCP của LB chỉ xác nhận cổng nghe. Ứng dụng vẫn có thể lỗi.')+tests()))+
  card('Chạy bằng bộ mô phỏng Xưởng mạng',tip(E(end.kind+' · '+end.desc+' '+(end.fix||'')),!end.error)+
  `<div class="scroll"><table><thead><tr><th>#</th><th>Thiết bị</th><th>Giao thức</th><th>IP · MAC</th><th>Diễn giải</th></tr></thead><tbody>${list}</tbody></table></div>`+
  row(btn('topology','Tải sơ đồ .json',true)+'<a href="xuong-mang.html" target="_blank" rel="noopener">Mở Xưởng ↗</a><a href="phong-lab.html#goi" target="_blank" rel="noopener">Dựng gói ↗</a>')+
  '<p>Chọn Mở tệp trong Xưởng rồi thử HTTPS tới may.test. Bản xuất giữ mạng, DNS, chứng chỉ, proxy và máy web đã chọn tại thời điểm này. Xưởng dừng ở listener HTTP. WAF, lỗi CPU, pod, phiên, AD và truy vấn DB được đánh giá riêng bên dưới. Thay đổi trong bản sao không ghi ngược vào ca.</p>')
};
views.rack=s=>{
 const z=O.raid(s);
 const rule={'0':'Chia dải, mất một ổ là mất truy cập.','1':'Bốn bản sao gương của cùng dữ liệu, còn một ổ tốt vẫn đọc được.','5':'Một mức parity phân tán, chịu hỏng một ổ.','6':'Hai mức parity, chịu hỏng hai ổ.','10':'Stripe trên hai cặp gương 1–2 và 3–4. Mất cả một cặp sẽ mất truy cập.'}[s.level];
 return metrics([['Dung lượng hữu dụng',z.size+' TB'],['Ổ chưa đồng bộ',z.n+' / 4',!z.n],['Nguồn',z.power?'Có điện':'Đã tắt',z.power],['RAID '+s.level,z.status,z.available&&!z.n]])+
 pair(card('DB01 · Khay lưu trữ',`<div class="devices"><b>U12 &nbsp; / &nbsp; SAS · 4 × ${s.size} TB</b><div class="drive">${s.disks.map((v,i)=>`<button data-act="disk${i}"><i class="led ${['','broken','wait'][v]}"></i><strong>Ổ 0${i+1}</strong><span class="slots"></span>${['Rút ổ','Thay ổ','Rebuild'][v]}</button>`).join('')}</div><small style="color:#cae7dc">${z.status} · Nhấp ổ để rút hoặc thay nóng</small></div>`+
 grid(select(s,'level','Chế độ RAID',['0','1','5','6','10'])+select(s,'size','Dung lượng mỗi ổ · TB',[1,2,4,8]))+
 check(s,'spare','Có một ổ hot spare ngoài bốn khay')+row(btn('rebuild','Tiến 10 phút · Rebuild',true)+jump('dr','Bản sao'))+
 tip(rule+' Dung lượng bỏ qua overhead. Đổi cấp RAID hoặc cỡ ổ là so sánh lý thuyết. Phải đủ ổ đồng bộ trước khi đổi. Bài giữ ảnh đĩa cũ để gắn lại khi rút nhầm. RAID không phục hồi được thao tác xóa dữ liệu.')),
 card('Nguồn, mạng và quản trị ngoài băng',grid(select(s,'psu','Số PSU',[1,2])+select(s,'ram','RAM mỗi host VM · GiB',[8,16,32,64,128]))+
 grid(check(s,'power.0','PDU A → PSU 1')+check(s,'power.1','PDU B → PSU 2'))+grid(check(s,'links.0','NIC 1 · active')+check(s,'links.1','NIC 2 · backup'))+
 code('BMC · 192.168.30.40\n'+(z.power?'POST OK → UEFI → bootloader → OS':'Không có nguồn chờ')+'\nBond active-backup · '+(s.links[0]?'NIC 1':s.links[1]?'NIC 2':'down'))+
 '<p>BMC là bộ điều khiển phần cứng, ví dụ iLO, iDRAC. Với điện chờ và mạng quản trị riêng, bạn vẫn xem được phần cứng khi OS lỗi. PDU phân phối điện, UPS duy trì điện trong thời gian ngắn. Hai nguồn chỉ độc lập nếu đường cấp độc lập.</p>'+row(btn('web','Thử đọc dữ liệu')+jump('vm','Đặt VM'))))
};
function shell(s,win){
 const spec=win?ConsoleLab.ps:ConsoleLab.help;
 const name=win?'DC01':'web0'+(s.selected+1);
 const label=win?'PS C:\\>':name+':'+s.h[s.selected].pwd+' #';
 return card((win?'PowerShell':'Terminal Linux')+' · '+name,`<div id="terminal"><pre id="output">${E((win?s.ps:s.shell)?.join('\n')||'Phiên quản trị mô phỏng. Gõ help hoặc bấm một lệnh bên phải để đưa vào ô nhập.')}</pre><form id="command"><span>${E(label)}</span><input id="cmd" aria-label="Lệnh" maxlength="200" autocomplete="off" spellcheck="false" placeholder="help"><button>Chạy ↵</button></form></div><small>Dùng ↑ ↓ xem lịch sử. Mỗi máy giữ trạng thái riêng. Lệnh chỉ tác động mô hình.</small>`)+
 card('Lệnh mẫu và cách đọc',`<input id="searchCmd" placeholder="Lọc lệnh hoặc giải nghĩa" aria-label="Tìm lệnh"><div class="cat" id="catalog">${spec.map(([q,a])=>`<button data-command="${E(q)}">${E(q)}<small>${E(a)}</small></button>`).join('')}</div>`)
}
views.linux=s=>{
 const h=s.h[s.selected],w=O.host(s,s.selected),k='h.'+s.selected+'.';
 return metrics([['nginx',h.svc?'active':'inactive',h.svc],['XFS /var',h.used+' / '+h.fs+' GiB',h.used<h.fs],['CPU',w.cpu+'%',!h.load],['Chẩn đoán',w.code,w.code===200]])+
 pair(card('Phiên quản trị · quyền root mô phỏng',grid(hostPicker(s)+select(s,k+'port','Cổng nginx',[80,8080,9090]))+grid(check(s,k+'svc','nginx đang chạy')+check(s,k+'boot','Tự chạy khi boot')+check(s,k+'fire','Mở 8080 runtime')+check(s,k+'persist','Mở 8080 vĩnh viễn')+check(s,k+'label','Nhãn SELinux chuẩn')+check(s,k+'load','Batch chiếm CPU'))+tip(E(w.msg),w.code===200)),
 card('Thử một lỗi',grid(select(s,k+'perm','Mode index.html',['600','640','644','664','777'])+select(s,k+'owner','Chủ tệp',h.users))+
 row(btn('full','Làm đầy /var')+btn('web','Thử web',true)+jump('monitor','Nhật ký'))+
 '<p>Mở ss trước khi sửa. Cổng của nginx phải là 8080. Thử 600 với chủ root rồi so 644. Chỉ sửa quyền sẽ chưa đủ nếu nhãn sai. Cấu hình cổng trong bảng áp dụng ngay cho bài.</p>'))+
 '<div class="work">'+shell(s,false)+'</div>'
};
views.win=s=>{
 const z=O.identity(s),i=s.staff.indexOf(z.u),k='staff.'+i+'.',ou=['Kế toán','Kỹ thuật','Kinh doanh'],roles=[[0,'Không cấp'],[1,'Đọc'],[2,'Đọc và ghi']];
 return pair(card('DC01 · may.test',grid(check(s,'dc','DC01 bật')+check(s,'joined','PC-An thuộc miền')+check(s,'dns','Dịch vụ DNS')+check(s,'dhcp','DHCP đang cấp IP'))+
 select(s,'person','Đăng nhập với',s.staff.map(u=>u.name))+
 grid(select(s,k+'ou','Đơn vị OU',ou)+select(s,k+'group','Nhóm nghiệp vụ',['Finance','IT','Staff']))+check(s,k+'active','Tài khoản hoạt động')+
 `<form id="adForm" class="row"><input id="newUser" maxlength="20" aria-label="Tên người dùng" placeholder="Tên mới, ví dụ mai" required><button>Thêm người</button></form>`+
 row(tag(s.staff.length+' tài khoản')+(s.staff.length<200?btn('people','Tạo đủ 200 nhân viên'):''))+
 '<p>AD DS lưu danh tính trong miền. OU là nơi liên kết chính sách. Nhóm dùng để cấp quyền. Bắt đầu với hai tài khoản đại diện, mỗi người thuộc một nhóm nghiệp vụ.</p>'),
 card('GPO và thư mục Finance',grid(select(s,'applyTo','Liên kết GPO tại OU',ou)+select(s,'policy','Chính sách',[['none','Không chặn'],['deny','Cấm đăng nhập cục bộ']]))+
 check(s,'policyOn','Bật liên kết GPO')+grid(select(s,'share','Quyền Share của Finance',roles)+select(s,'ntfs','Quyền NTFS của Finance',roles))+
 tip(z.ok?'Đăng nhập được. Quyền qua mạng của '+E(z.u.name)+' là '+roles[z.role][1]+'.':z.why,z.ok&&z.role===2)+
 '<p>Khi đi qua SMB cần quyền ở cả Share và NTFS. Mô hình chỉ có cấp quyền theo một nhóm, bỏ qua kế thừa phức tạp. Đổi OU không tự đổi nhóm. GPO áp dụng ngay trong lần kiểm tra đăng nhập mới.</p>'+row(btn('share','Thử ghi \\\\dc01\\Finance',true)+btn('login','Thử đăng nhập web'))))+
 '<div class="work">'+shell(s,true)+'</div>'
};

views.vm=s=>{
 const hosts=['A','B'].map((x,k)=>{
  const v=s.h.map((v,i)=>v.host===x?'web0'+(i+1):'').filter(Boolean);
  return card('Host '+x+' · '+s.engine,check(s,'hv.'+k,'Có điện')+code('RAM '+v.length*s.vmRam+' / '+s.ram+' GiB\nVM '+(v.join(', ')||'Chưa có máy'))+
   tip(!s.hv[k]?'Host đã dừng. Dùng HA để khởi động VM trên host còn lại.':v.length*s.vmRam>s.ram?'Không đủ RAM. Tăng RAM host hoặc giảm RAM mỗi VM.':'Đủ RAM cho các VM hiện tại.',s.hv[k]&&v.length*s.vmRam<=s.ram))
 });
 return pair(...hosts)+card('Cụm ảo hóa',grid(select(s,'engine','Môi trường minh họa',['KVM','Proxmox VE','vSphere / ESXi','Hyper-V'])+select(s,'vlanVM','VLAN port group / bridge',[10,20,30])+
 select(s,'ram','RAM mỗi host · GiB',[8,16,32,64,128])+select(s,'vmRam','RAM mỗi VM · GiB',[4,8,12,16,24,32]))+
 grid(check(s,'shared','Hai host truy cập cùng datastore')+check(s,'ha','Cụm HA và quorum sẵn sàng'))+
 s.h.map((h,i)=>row(tag('web0'+(i+1)+' · '+h.host,O.host(s,i).online)+check(s,'h.'+i+'.on','Nguồn VM')+btn('move'+i,'Chuyển nóng sang '+(h.host==='A'?'B':'A')))).join('')+
 row(btn('ha','HA · Khởi động lại VM bị ảnh hưởng',true)+btn('web','Thử web'))+
 tip('Tên nền tảng đổi thuật ngữ trong bài. Mô hình dùng chung một cụm, giả định CPU tương thích và có bộ phân xử. Chuyển nóng cần hai host hoạt động. Khi host mất điện, HA phải khởi động lại VM từ lưu trữ còn truy cập được.'))+
 pair(card('Docker · dữ liệu',check(s,'volume','Gắn volume chứa tệp tải lên')+tag(s.uploads+' tệp',s.uploads>0)+row(btn('upload','Tải lên một tệp')+btn('recreate','Thay container'))+'<p>Image là mẫu chỉ đọc. Lớp ghi tạm mất khi thay container. Bài giả định dữ liệu được chuyển sang volume ngay khi bật gắn kết.</p>'),
 card('Kubernetes · API',select(s,'pods','Số replica mong muốn',[0,1,2,3,4])+check(s,'ready','Readiness probe thành công')+
 code('Deployment api   '+(s.ready?s.pods:0)+'/'+s.pods+' Ready\nService → '+(s.ready&&s.pods?'có endpoint':'không endpoint'))+row(jump('auto','Triển khai và rollback')+btn('web','Gửi thử'))))
};
views.db=s=>pair(card('PostgreSQL · DB01',check(s,'db','Dịch vụ đang chạy')+grid(select(s,'clients','Yêu cầu đồng thời',[5,10,12,20,25,30])+select(s,'pool','Pool tối đa',[5,10,15,20,25,30]))+check(s,'lock','Giao dịch giữ khóa quá lâu')+
 tip(s.lock?'Giao dịch mẫu chưa kết thúc. Yêu cầu khác chờ khóa.':s.clients>s.pool?'Pool đã đầy, bài giả định yêu cầu mới hết thời gian chờ.':'Giao dịch sẵn sàng.',!s.lock&&s.clients<=s.pool)+
 row(btn('commit','Kết thúc giao dịch')+btn('order','Thêm 10 đơn')+btn('web','Thử web',true))+
 '<p>Pool tái sử dụng kết nối. Tăng giới hạn quá cao có thể chuyển nghẽn về DB. Chờ khóa có thể chỉ là chờ một giao dịch. Deadlock đòi hỏi một vòng chờ.</p>'),
 card('Redis · phiên và bộ nhớ đệm',check(s,'cache','Redis hoạt động')+check(s,'session','Dùng kho phiên chung thay vì phiên cục bộ')+
 code('Đăng nhập tại web01\nGET /me → web02 · '+(O.request(s,'login',1).status||'không có phản hồi HTTP'))+
 row(btn('login','Gửi yêu cầu đến web02',true)+'<a href="index.html#phien">Mở bài JWT ↗</a>')+
 '<p>Phép thử A → B kiểm tra đăng nhập trên web01 rồi dùng cookie hợp lệ để đọc ở web02. Hai backend cần cùng nhận diện phiên. Nếu Redis tắt, ví dụ này chuyển về kho cục bộ.</p>'))+
 card('Sao chép bất đồng bộ',check(s,'replica','Đồng bộ sau mỗi lần tiến thời gian')+code('Primary · '+s.rows+' đơn\nReplica · '+s.mirror+' đơn')+
 row(btn('tick','Tiến 5 phút')+jump('dr','Sao lưu và khôi phục'))+
 tip('Thêm đơn rồi xem replica trước và sau khi tiến thời gian. Sao chép cũng có thể truyền thao tác xóa nhầm. Luôn giữ bản phục hồi tách biệt.'));
views.dr=s=>{
 const targets=s.restored,kind={full:'Full',inc:'Incremental',diff:'Differential'};
 return metrics([['Đồng hồ','T+'+s.minutes+' phút'],['Đơn hiện tại',s.rows,s.rows>0],['Mất dữ liệu',targets?targets.gap+' phút':'—',targets?targets.gap<=s.rpo:true],['Thời gian phục hồi',targets?targets.time+' phút':'—',targets?targets.time<=s.rto:true]])+
 pair(card('Chính sách khôi phục',grid(select(s,'rpo','RPO · mất tối đa (phút)',[5,10,15,30,60])+select(s,'rto','RTO · dừng tối đa (phút)',[10,15,20,30,60]))+
 '<p>RPO giới hạn khoảng dữ liệu có thể mất. RTO giới hạn thời gian từ sự cố đến khi dịch vụ trở lại. Mô hình tính 10 phút cho full, thêm 5 phút cho mỗi bản phụ thuộc.</p>'+
 row(btn('order','Thêm 10 đơn')+btn('tick','Tiến 5 phút'))+row(btn('erase','Giả lập xóa nhầm')+btn('siteLoss','Mất bản sao tại chỗ'))+
 tip('Thử tạo bản full ngoài cơ sở, thêm 10 đơn, tiến 5 phút, tạo bản incremental rồi xóa nhầm. Bấm Khôi phục trên bản phù hợp. Có thể hoàn tác.')),
 card('Bản sao độc lập',`<label>Loại sao lưu<select id="backupType">${options(Object.entries(kind),'full')}</select></label><label class="check"><input type="checkbox" id="offsite" checked>Đặt tại địa điểm khác</label>`+
 row(btn('backup','Sao lưu ngay',true)+btn('web','Đọc lại dữ liệu'))+
 '<p>Full giữ toàn bộ. Incremental dựa vào lần sao lưu gần nhất, differential dựa vào lần full gần nhất. Theo nguyên tắc 3-2-1, có ba bản dữ liệu trên hai loại phương tiện và ít nhất một bản ở địa điểm khác. Cần thử phục hồi định kỳ.</p>'))+
 card('Các mốc có thể quay lại',s.copies.map((b,i)=>{const list=O.chain(s,i),valid=list.every(j=>!s.copies[j].missing);return `<div class="spread lined"><div><b>#${i+1} · ${kind[b.type]} · phút ${b.at} · ${b.rows} đơn</b><br><small>${b.off?'Ngoài cơ sở':'Tại chỗ'} · chuỗi ${list.map(x=>x+1).join(' → ')}</small></div>${tag(valid?'Đủ chuỗi':'Thiếu bản',valid)}${btn('restore'+i,'Khôi phục #'+(i+1))}</div>`}).join('')+
 (targets?tip('Đã lấy lại '+targets.rows+' đơn. '+(targets.time<=s.rto&&targets.gap<=s.rpo?'Đạt cả hai mục tiêu.':'Vượt mục tiêu đã chọn.'),targets.time<=s.rto&&targets.gap<=s.rpo):''))
};
const playbook=`- name: Web
  hosts: web
  become: true
  tasks:
    - name: Nginx
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true`;
function parsePlaybook(text){
 const m=text.trim().replaceAll('\r','').match(/^(- name: Web\n  hosts: (web|web01|web02)\n  become: true\n  tasks:\n    - name: Nginx\n      ansible\.builtin\.service:\n        name: nginx\n        state: (started|stopped)\n        enabled: (true|false))$/);
 if(!m)throw Error('Chỉ nhận mẫu có sẵn. Kiểm tra thụt dòng, hosts, state và enabled. Bấm Mẫu ban đầu để khôi phục.');
 return {group:m[2],svc:m[3]==='started',boot:m[4]==='true'}
}
views.auto=s=>pair(card('Ansible · playbook',`<label>site.yml<textarea id="editor" maxlength="5000" spellcheck="false">${E(s.editor??playbook)}</textarea></label>`+
 row(btn('sample','Mẫu ban đầu')+btn('plan','Kiểm tra trước')+btn('apply','Áp dụng',true))+
 code(s.job||'Chưa chạy · chỉnh một giá trị rồi kiểm tra.')+
 '<p>Giữ nguyên cấu trúc YAML mẫu. Chỉ đổi hosts thành web, web01, web02. Dùng started hoặc stopped cho trạng thái hiện tại, true hoặc false cho enabled sau reboot.</p>'),
 card('Inventory · hai máy Linux',code('[web]\nweb01 ansible_host=192.168.20.21\nweb02 ansible_host=192.168.20.22')+
 s.h.map((h,i)=>row(tag('web0'+(i+1),O.host(s,i).online)+tag(h.svc?'active':'inactive',h.svc)+tag(h.boot?'enabled':'disabled',h.boot))).join('')+
 tip('Check mode chỉ dự đoán thay đổi trong mô hình. Khi hai máy đã đạt trạng thái yêu cầu, lần áp dụng tiếp theo phải báo changed=0. Máy tắt được đánh dấu unreachable.')+jump('linux','Đối chiếu systemctl')))+
 card('Triển khai ứng dụng · Git và CI/CD',grid(select(s,'release','Bản dựng',[['v2','v2 · ổn định'],['bad','v3 · lỗi ứng dụng']])+select(s,'strategy','Kiểu phát hành',[['rolling','Rolling · từng nút'],['blue','Blue-green · đổi cả cụm']]))+
 check(s,'pipe','CI kiểm thử trước khi cho phát hành')+
 code('web01 '+s.h[0].version+'   web02 '+s.h[1].version+'\n'+s.changeLog.slice(-5).join('\n'))+
 row(btn('deploy','Phát hành')+btn('rollback','Rollback về v1')+btn('web','Thử web'))+
 '<p>Mỗi lần bấm Rolling chỉ thay một nút. Blue-green giả định cụm dự phòng đã dựng xong rồi đổi đích. Dùng Git theo dõi phiên bản mã nguồn, CI chạy kiểm thử, CD triển khai sản phẩm đã kiểm tra. Ở đây lịch sử là các lần phát hành mô phỏng.</p>');
views.cloud=s=>pair(card('Mạng riêng và phiên quản trị',select(s,'cloud','Môi trường',['AWS','Azure'])+
 grid(check(s,'wan','WAN hoạt động')+check(s,'tunnel','VPN tới mạng riêng')+check(s,'sg',(s.cloud==='AWS'?'SG':'NSG')+' cho phép 443')+check(s,'zone','Vùng máy đang hoạt động'))+
 select(s,'iam','Quyền mô phỏng',[['none','Không quyền'],['read','Đọc trạng thái'],['admin','Quản trị toàn bộ']])+
 check(s,'mfa','Đã xác thực yếu tố thứ hai')+row(btn('cloud','Đọc trạng thái VM',true))+
 tip('Bài giả định một cổng quản trị nội bộ kiểm tra phiên và quyền đọc. IAM hoặc RBAC xét danh tính. SG hoặc NSG lọc kết nối. Bài gộp các khái niệm tương ứng giữa hai hãng, không kết nối tài khoản thật.')),
 card('IaC · plan và apply',code((s.cloud==='AWS'?'VPC / EC2':'VNet / Azure VM')+' · 10.8.1.0/24\nHiện có '+s.replicas+' máy')+
 select(s,'desired','Số máy mong muốn',[0,1,2,3,4,5])+
 row(btn('terraform','Lập kế hoạch')+btn('provision','Áp dụng kế hoạch',true))+
 code(s.plan?`${s.plan.cloud} · ${s.plan.old} → ${s.plan.next} máy\nTạo ${Math.max(0,s.plan.next-s.plan.old)} · Bỏ ${Math.max(0,s.plan.old-s.plan.next)}`:'Chưa có kế hoạch.')+
 '<p>Mô phỏng cách Terraform so cấu hình mong muốn với trạng thái đã biết. Pipeline sử dụng danh tính triển khai riêng. Thay nhà cung cấp hoặc số lượng phải lập kế hoạch lại. Số lượng 0 làm mất đích của bài cloud.</p>'))+
 card('Bảo vệ website tại doanh nghiệp',grid(check(s,'tls','Chứng chỉ may.test hợp lệ')+check(s,'waf','Luật WAF chặn nhầm GET /'))+row(btn('web','Thử HTTPS')+jump('monitor','Đọc nhật ký'))+
 '<p>Thử tắt tunnel và so HTTPS nội bộ với truy vấn cloud. Khi chứng chỉ lỗi, trình duyệt dừng trước HTTP. Khi WAF từ chối, TLS đã hoàn tất và HTTP có thể trả 403.</p>');
views.monitor=s=>{
 const n=s.samples.length,p=s.samples.slice(-24),bad=p.filter(x=>x.status!==200);
 const v=p.map(x=>x.ms).sort((a,b)=>a-b);
 return metrics([['Lượt trong cửa sổ',p.length],['Yêu cầu lỗi',bad.length,!bad.length],['P95',n?v[Math.ceil(p.length*.95)-1]+' ms':'—'],['Tỷ lệ thành công',n?Math.round(100*(1-bad.length/p.length))+'%':'—']])+
 card('Theo dõi · 24 phép thử gần nhất',tests()+
 (p.length?`<svg viewBox="0 0 720 116" role="img" aria-label="Độ trễ từng lượt, cột cam là lỗi">${p.map((v,i)=>{let h=Math.max(5,80*v.ms/Math.max(...p.map(y=>y.ms)));return `<rect x="${i*30}" y="${85-h}" width="23" height="${h}" fill="${v.status===200?'#13826c':'#d97a36'}" rx="3"><title>${v.ms} ms · ${v.status}</title></rect><text font-size="11" x="${i*30}" y="103">${v.status||'—'}</text>`}).join('')}</svg>`:'<p>Gửi thử để thu thập số liệu.</p>')+
 '<small>Thời gian mô phỏng. P95 dùng thứ hạng làm tròn lên. Màu cam biểu thị phép thử không thành công. Mã 200 có thể kèm dữ liệu rỗng. Kiểm tra số đơn riêng.</small>'+
 row(btn('probe','Đo cả hai backend',true)+btn('web01','Thử web01')+btn('web02','Thử web02')))+
 pair(card('Nhật ký · sự kiện mới nhất trước',code(s.logs.slice().reverse().join('\n')||'Chưa có sự kiện.')+tip('Đối chiếu mã lab, máy và thời điểm. Metrics cho biết xu hướng, logs ghi sự kiện, traces liên kết từng chặng của một yêu cầu.')),
 card('Báo cáo sự cố',`<label>Ba dòng gồm bằng chứng, nguyên nhân và cách xác minh<textarea maxlength="4000" id="report" placeholder="Quan sát…&#10;Nguyên nhân và cách xử lý…&#10;Kiểm chứng…">${E(s.report)}</textarea></label>`+
 row(btn('report','Tải báo cáo .txt')+btn('verify','Kiểm chứng',true))+
 '<small>Chấm tự động kiểm tra cấu hình và đủ ba dòng có nội dung. Người học cần tự đánh giá chất lượng lập luận.</small>'))
};
views.study=(s,r,marks)=>card('Từ người mới đến ca trực đầu tiên','<p>Đọc mục tiêu theo thứ tự. Chọn ca để tạo một bản thực hành riêng. Bạn có thể chuyển ca rồi quay lại mà vẫn giữ cấu hình. Bấm Kiểm chứng để lưu kết quả. Điểm đánh giá cấu hình mô phỏng, không quy đổi ra điểm thi.</p>'+
 Study.roadmap.map(([name,key,what,ids,goal],i)=>`<div class="lined stack"><div class="spread"><h3>${i+1}. ${name}</h3>${jump(key,'Vào phòng')}</div><p><b>${what}.</b> ${goal}</p><div class="row">${ids.split(', ').map(id=>{const k=Object.keys(Study.incidents).find(k=>Study.incidents[k][0].startsWith(id+' '));return btn('case-'+k,Study.incidents[k][0]+(marks[k]===100?' ✓':''))}).join('')}</div></div>`).join(''))+
 card('Mở rộng kiến thức và đối chiếu chứng chỉ',Lessons.sources)+card('Ôn tiếp',row('<a href="index.html#network">Lộ trình Network+ ↗</a><a href="index.html#thi">Đề luyện ↗</a>'+jump('real','Thực hành ngoài trình duyệt')));
views.real=()=>Lessons.real;
return {E,views,refs,playbook,parsePlaybook,trace,options,tests,tag,tip,row,btn,box,code,card}
})();
