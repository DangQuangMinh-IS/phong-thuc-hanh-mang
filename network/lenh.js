/* Bộ lệnh học tập. Đọc và ghi đối tượng mạng, không gọi shell. */
'use strict';
const LenhLab=M=>{
 const X=M.X;
 const desc={
 user:[
 ['enable','Vào EXEC đặc quyền (#) để đọc cấu hình và vào chế độ sửa.'],
 ['show interfaces status','Kiểm tra cổng có bật và có liên kết với đầu kia không.','sw'],
 ['ping 192.168.1.11','Thử ICMP từ chính router tới IP trong sơ đồ. Mỗi lệnh gửi một Echo mô phỏng.','rt'],
 ['show ip arp','Xem thông tin ARP đã đi qua router trong lượt thử trên bàn.','rt'],
 ['show ip interface brief','Xem IPv4, trạng thái bật và tín hiệu từng cổng.','rt'],
 ['show vlan brief','Đọc nhóm cổng access theo VLAN. Trunk xem ở lệnh kế tiếp.','sw'],
 ['show interfaces trunk','Xem các trunk và danh sách VLAN được phép.','sw'],
 ['show spanning-tree vlan 1','Tìm switch gốc và cổng Alternate bị chặn của VLAN 1.','sw'],
 ['show mac address-table','Xem MAC đã học từ các khung đã chạy qua switch.','sw'],
 ['show ip route','Xem các mạng nối trực tiếp và tuyến tĩnh cấu hình.','rt'],
 ['show ip nat translations','Xem những lần dịch địa chỉ của lượt mô phỏng hiện tại.','rt'],
 ['show ip dhcp binding','Liệt kê các PC đã nhận IP trong dải đang cấu hình.','rt'],
 ['show access-lists','Xem ACL nguồn của NAT và thứ tự các luật lọc.','rt']
 ],
 priv:[
 ['configure terminal','Vào chế độ cấu hình chung (config)#.'],
 ['show running-config','Xem cấu hình đang có hiệu lực, rút gọn theo bộ lệnh của bài.'],
 ['disable','Trở về dấu nhắc >.'],
 ],
 cfg:[
 ['hostname Lab1','Đổi tên thiết bị và dấu nhắc. Không đổi IP.'],
 ['interface f0/1','Chọn cổng FastEthernet F0/1. Switch có F0/1 đến F0/8.','sw'],
 ['interface g0/0','Chọn cổng GigabitEthernet G0/0. Router có G0/0 đến G0/3.','rt'],
 ['interface g0/2.10','Chọn hoặc tạo giao diện con số 10. Đặt encapsulation và IP cho VLAN tương ứng.','rt'],
 ['vlan 10','Khai báo VLAN 10. Bài học cũng tự tạo VLAN khi gán access.','sw'],
 ['spanning-tree vlan 1 priority 4096','BID nhỏ hơn được ưu tiên làm root. Dùng bội số 4096, từ 0 đến 61440.','sw'],
 ['spanning-tree mode pvst','Bật tính cây theo từng VLAN trên switch.','sw'],
 ['ip route 192.168.20.0 255.255.255.0 10.0.0.2','Mạng đích, mặt nạ và IP router kế tiếp. Cần tuyến cả hai chiều. Thêm no phía trước để xóa.','rt'],
 ['ip dhcp pool LAN','Bật và vào dải DHCP duy nhất của router. Chỉnh giới hạn dải ở Quản trị.','rt'],
 ['no ip dhcp pool LAN','Dừng cấp IP. Máy trạm cũ sẽ xin lại trong mô hình.','rt'],
 ['access-list 1 permit 192.168.1.0 0.0.0.255','Chọn mạng nguồn /24 bằng wildcard cho PAT. Số 1–99. Một mạng trong bài.','rt'],
 ['ip nat inside source list 1 interface g0/1 overload','Dùng chung IP cổng WAN cho các nguồn ACL 1. Cần vai trò inside và outside.','rt'],
 ['ip nat inside source static tcp 192.168.1.20 80 interface g0/1 8080','Chuyển TCP 8080 từ WAN đến máy trong cổng 80. Thêm no để bỏ ánh xạ.','rt'],
 ['access-list 101 deny tcp any any eq 80','Chặn TCP cổng đích 80. Nguồn và đích có thể là any, host IP hay IP mạng và wildcard.','rt'],
 ['access-list 101 permit ip any any','Cho phép lưu lượng IP còn lại. ACL xét từ trên xuống, thiếu luật khớp sẽ chặn.','rt'],
 ['no access-list 101','Xóa bộ luật 101. Trong bài, gỡ liên kết ACL trên cổng trước để tránh danh sách trống.','rt']
 ],
 int:[
 ['shutdown','Tắt cổng. Mất liên kết vật lý và mọi VLAN trên đó.'],
 ['no shutdown','Bật cổng. Kiểm tra cả dây và cổng đầu bên kia.'],
 ['switchport mode access','Đưa cổng về một VLAN, thường dùng nối PC.','sw'],
 ['switchport access vlan 10','Gán cổng access vào VLAN 10. Đổi cả hai cổng nếu cần cùng LAN.','sw'],
 ['switchport mode trunk','Mang nhiều VLAN có thẻ 802.1Q giữa các switch hoặc tới router.','sw'],
 ['switchport trunk allowed vlan 10,20','Cho thẻ 10 và 20 qua. Dùng all để cho phép tất cả.','sw'],
 ['spanning-tree cost 100','Tăng chi phí đi qua cổng về root. Chi phí nhỏ được ưu tiên.','sw'],
 ['ip address 192.168.1.1 255.255.255.0','Đặt IP host và mặt nạ của giao diện. Tránh địa chỉ mạng và broadcast.','rt'],
 ['no ip address','Bỏ địa chỉ IPv4 trên giao diện hiện tại.','rt'],
 ['encapsulation dot1q 10','Chỉ trên giao diện con. Khớp thẻ VLAN với trunk switch.','rt'],
 ['ip nat inside','Đánh dấu phía LAN, địa chỉ cần dịch.','rt'],
 ['ip nat outside','Đánh dấu phía WAN. Cần khớp cổng chọn cho PAT.','rt'],
 ['ip access-group 101 in','Gắn ACL 101 cho gói đi vào trước dịch địa chỉ. Dùng out để xét lúc ra. Thêm no để gỡ.','rt']
 ],
 pool:[
 ['network 192.168.1.0 255.255.255.0','Đặt mạng của dải. Mô hình đặt lại giới hạn từ host đầu đến cuối. Điều chỉnh ở Quản trị.'],
 ['default-router 192.168.1.1','Gateway thông báo cho PC qua DHCP.'],
 ['dns-server 192.168.1.2','IP DNS thông báo cho PC.']
 ],
 common:[
 ['exit','Lùi một chế độ. Từ cổng trở về cấu hình chung.'],
 ['end','Về thẳng EXEC đặc quyền (#).'],
 ['do show running-config','Xem cấu hình mà vẫn giữ chế độ hiện tại.']
 ]
 };
 const contexts={user:'>',priv:'#',cfg:'(config)#',int:'(config-if)#',pool:'(dhcp-config)#',vlan:'(config-vlan)#'};
 const prompt=(n,s)=>n.name+(s.mode==='int'&&s.sub?'(config-subif)#':contexts[s.mode]);
 const help=(n,s)=>[...desc[s.mode]||[],...s.mode==='priv'?desc.user.slice(1):[],...['user','priv'].includes(s.mode)?[]:desc.common].filter(t=>!t[2]||t[2]===n.type);
 const bad=x=>{throw Error(x)};
 const mask=b=>(4294967296-2**(32-Number(b))>>>0).toString(16).padStart(8,'0').match(/../g).map(v=>parseInt(v,16)).join('.');
 function port(n,name){
  const code=name.toLowerCase().replace('fastethernet','f').replace('gigabitethernet','g').replace(/^fa/,'f').replace(/^gi/,'g');
  const p=n.ports.findIndex((_,i)=>M.portName(n,i).toLowerCase()===code);
  if(p<0)bad('Không có cổng '+name+'. Chọn '+(n.type==='sw'?'F0/1 đến F0/8.':'G0/0 đến G0/3.'));
  return p
 }
 function running(n){
  const out=['hostname '+n.name],sw=n.type==='sw';
  if(sw){
   if(n.tree)out.push('spanning-tree mode pvst');
   for(const l of X.rows(n.priorities)){const [v,x]=l.split(/\s+/);out.push('spanning-tree vlan '+v+' priority '+x)}
  }
  n.ports.forEach((p,i)=>{
   const name=M.portName(n,i);
   out.push('interface '+name,' '+(p.up?'no ':'')+'shutdown');
   if(sw)out.push(' switchport mode '+p.mode,p.mode==='access'?' switchport access vlan '+p.vlan:' switchport trunk allowed vlan '+(p.allow==='*'?'all':p.allow),' spanning-tree cost '+p.cost);
   else{
    if(p.side!=='none')out.push(' ip nat '+p.side);
    if(p.aclIn)out.push(' ip access-group '+p.aclIn+' in');
    if(p.aclOut)out.push(' ip access-group '+p.aclOut+' out');
    for(const c of p.nets.slice().sort((a,b)=>+a.tag- +b.tag)){
     if(c.tag)out.push('interface '+name+'.'+c.tag,' encapsulation dot1Q '+c.tag);
     if(c.ip)out.push(' ip address '+c.ip+' '+mask(M.prefix(c.bits)))
    }
   }
  });
  if(!sw){
   for(const line of X.rows(n.routes)){const [ip,b,h]=line.split(/[\/\s]+/);out.push('ip route '+ip+' '+mask(b)+' '+h)}
   if(n.sourceNet)out.push('access-list '+n.natList+' permit '+n.sourceNet.split('/')[0]+' '+X.wildcard(n.sourceNet.split('/')[1]));
   for(const l of X.rows(n.rules))out.push('access-list '+l);
   if(n.nat)out.push('ip nat inside source list '+n.natList+' interface G0/'+n.outside+' overload');
   for(const l of X.rows(n.forward)){const [a,b,c]=l.split(/\s+/);out.push('ip nat inside source static tcp '+b+' '+c+' interface G0/'+n.outside+' '+a)}
   if(n.pool.on)out.push('ip dhcp pool LAN',' network '+M.range(n.pool.first,n.pool.bits).label.split('/')[0]+' '+mask(M.prefix(n.pool.bits)),' default-router '+n.pool.gw,' dns-server '+n.pool.dns)
  }
  return out.join('\n')
 }
 function show(g,n,t,events){
  const sw=n.type==='sw';
  const rows=n.ports.map((p,i)=>{
   const w=M.atPort(g,n.id,i),[id,q]=w?M.peer(w,n.id):[],peer=M.byId(g,id);
   const state=!n.on||!p.up?'admin down':peer?.on&&peer.ports[q].up?'up/up':'down';
   return M.portName(n,i).padEnd(7)+state.padEnd(12)+(sw?(p.mode==='access'?'VLAN '+p.vlan:'trunk '+p.allow):p.nets.map(c=>(c.ip?c.ip+'/'+M.prefix(c.bits):'unassigned')+(c.tag?' dot1q '+c.tag:'')).join(', '))+(peer?'  ↔ '+peer.name:'')
  });
  if(t==='running-config'||t==='run')return running(n);
  if(t==='interfaces'||t==='interfaces status'||t==='ip interface brief'||t==='ip int brief')return rows.join('\n');
  if(sw){
   if(t==='interfaces trunk')return rows.filter((_,i)=>n.ports[i].mode==='trunk').join('\n')||'Chưa có trunk.';
   if(t==='vlan brief')return [...new Set(n.vlans.split(',').concat(n.ports.filter(p=>p.mode==='access').map(p=>p.vlan)))].map(v=>'VLAN '+v+'   '+n.ports.map((p,i)=>p.mode==='access'&&p.vlan===v?M.portName(n,i):'').filter(Boolean).join(', ')).join('\n');
   if(/^spanning-tree( vlan \d+)?$/.test(t)){const v=t.split(' ')[2]||1;if(!M.vid(v))bad('VLAN từ 1 đến 4094.');return X.stpText(g,n,v)}
   if(t==='mac address-table'){
    const learned=new Map();for(const h of events)if(h.to===n.id&&h.dv&&h.sm)learned.set(h.dv+' '+h.sm,M.portName(n,h.q));
    return [...learned].map(x=>x.join('   ')).join('\n')||'Chưa học MAC. Hãy chạy một phép thử trước.'
   }
  }else{
   if(t==='ip arp'||t==='arp')return [...new Set(events.filter(e=>e.to===n.id&&e.proto?.startsWith('ARP')&&e.sm).map(e=>e.sip+'  '+e.sm+'  '+M.portName(n,e.q)))].join('\n')||'Chưa nhận ARP trong lượt đang xem.';
   if(t==='ip route')return M.interfaces(n).filter(e=>M.usable(e.c.ip,e.c.bits)).map(e=>'C '+M.range(e.c.ip,e.c.bits).label+' '+M.portName(n,e.p)).concat(X.rows(n.routes).map(r=>'S '+r)).join('\n')||'Không có tuyến cấu hình.';
   if(t==='ip nat translations')return [...new Set(events.filter(h=>h.to===n.id&&h.change).map(h=>h.kind+' '+h.proto.split(' ')[0]+' '+h.change))].join('\n')||'Chưa có ánh xạ. Chạy thử qua WAN rồi xem lại.';
   if(t==='access-lists')return (n.sourceNet?'ACL '+n.natList+' nguồn PAT '+n.sourceNet+'\n':'')+(n.rules||'Chưa cấu hình luật lọc.');
   if(t==='ip dhcp binding')return g.nodes.filter(a=>a.auto&&a.ip&&n.pool.on&&M.ipNum(a.ip)>=M.ipNum(n.pool.first)&&M.ipNum(a.ip)<=M.ipNum(n.pool.last)).map(a=>a.ip+'  '+M.mac(a)+'  '+a.name).join('\n')||'Chưa có PC nhận địa chỉ trong dải.'
  }
  bad('Không có lệnh show này trên thiết bị mô phỏng. Gõ show ? từ > hoặc #.')
 }

 function run(g,n,s,cmd,events=[]){
  const orig=cmd.trim().replace(/\s+/g,' '),text=orig.toLowerCase();
  const sw=n.type==='sw',m=s.mode;
  if(text.endsWith('?')||text==='help'){
   const first=text==='help'?'':text.slice(0,-1).trim();
   return help(n,s).filter(([c])=>c.startsWith(first)).map(([c,d])=>c+'\n  '+d).join('\n')||'Gõ ? để xem lệnh hợp lệ ở dấu nhắc này.'
  }
  if(!sw&&/^(do )?ping /.test(text)){
   if(!['user','priv'].includes(m)&&!text.startsWith('do '))bad('Ở chế độ này hãy gõ do ping kèm IPv4.');
   const dest=text.split(' ').at(-1);
   if(!/^(do )?ping [0-9.]+$/.test(text)||M.ipNum(dest)===null)bad('Mẫu lệnh là ping 192.168.1.11. Router chỉ ping IPv4 mô phỏng.');
   const events=M.simulate(g,{source:n.id,mode:'ping',target:dest}),last=events.at(-1);
   const route=events.filter(e=>e.w&&e.kind.startsWith('Echo')).map(e=>M.byId(g,e.to).name);
   return (route.length?[n.name,...route].join(' → ')+'\n':'')+(last.success?'1/1 · ':'0/1 · ')+last.desc+' '+(last.fix||'')
  }
  if(text==='exit'){s.mode=['pool','int','vlan'].includes(m)?'cfg':m==='cfg'?'priv':'user';return 'Đã lùi một cấp.'}
  if(m!=='user'&&text==='end'){s.mode='priv';return 'Đã về EXEC đặc quyền.'}
  if(/^en(able)?$/.test(text)&&m==='user'){s.mode='priv';return 'Đã vào EXEC đặc quyền. Tiếp theo gõ configure terminal.'}
  if(m==='priv'&&text==='disable'){s.mode='user';return 'Đã về EXEC người dùng.'}
  if(/^(do )?(show|sh) /.test(text)){
   if(m!=='priv'&&m!=='user'&&!text.startsWith('do '))bad('Trong cấu hình hãy dùng do show … hoặc gõ end trước.');
   const what=text.replace(/^(do )?(show|sh) /,'');
   if(m==='user'&&what.startsWith('run'))bad('Gõ enable trước khi xem running-config.');
   return show(g,n,what,events)
  }
  if(m==='user')bad('Bạn đang ở dấu >. Gõ enable rồi configure terminal để cấu hình.');
  if(/^(conf|configure) (t|terminal)$/.test(text)&&m==='priv'){s.mode='cfg';return 'Cấu hình chung. Gõ ? để xem ví dụ cho '+n.name+'.'}
  if(m==='priv')bad('Để sửa cấu hình, dùng configure terminal. Dùng show ? để xem lệnh đọc.');
  const no=text.startsWith('no '),t=text.replace(/^no /,'');
  let a;
  if(m==='cfg'){
   if(!no&&(a=t.match(/^(?:int|interface) ([a-z]+0\/\d+)(?:\.(\d+))?$/))){
    const i=port(n,a[1]),sub=a[2]||'';
    if(sub&&(sw||!M.vid(sub)))bad('Giao diện con của router trong bài dùng số trùng ID VLAN 1–4094.');
    if(!sw){
     const p=n.ports[i];
     if(!p.nets.some(c=>c.tag===sub)){
      if(p.nets.length>=16)bad('Đã có 16 giao diện trên cổng này.');
      p.nets.push({ip:'',bits:'24',tag:sub})
     }
    }
    Object.assign(s,{mode:'int',index:i,sub});
    return 'Đang chọn '+M.portName(n,i)+(sub?'.'+sub+'. Bài học mặc định gắn thẻ '+sub+'.':'.')
   }
   if(!no&&/^hostname [a-z][\w-]{0,30}$/.test(t)){n.name=orig.split(' ')[1];return 'Đã đổi tên thiết bị.'}
   if(sw){
    if(!no&&(a=t.match(/^vlan (\d+)$/))&&M.vid(a[1])){
     n.vlans=[...new Set([...n.vlans.split(','),a[1]])].join(',');s.mode='vlan';return 'Đã khai báo VLAN '+a[1]+'. Dùng exit rồi vào cổng để gán VLAN.'
    }
    if(!no&&(a=t.match(/^spanning-tree vlan (\d+) priority (\d+)$/))){
     n.priorities=X.rows(n.priorities).filter(r=>r.split(/\s+/)[0]!==a[1]).concat(a[1]+' '+a[2]).join('\n');n.tree=true;return 'Đã tính lại root theo priority và MAC.'
    }
    if(t==='spanning-tree mode pvst'&&!no){n.tree=true;return 'Bật STP theo VLAN.'}
   }else{
    if((a=t.match(/^ip route (\S+) (\S+) (\S+)$/))){
     const r=X.fromMask(a[1],a[2])+' '+a[3];if(M.ipNum(a[3])===null)bad('Next hop cần là IPv4.');
     n.routes=X.rows(n.routes).filter(x=>x!==r).concat(no?[]:[r]).join('\n');
     return no?'Đã bỏ tuyến.':'Đã đặt tuyến '+r+'. Kiểm tra cả đường về.'
    }
    if(t==='ip dhcp pool lan'){n.pool.on=!no;if(!no)s.mode='pool';return no?'Đã dừng DHCP.':'Chọn dải LAN. Dùng network để đặt subnet.'}
    if((a=t.match(/^access-list (\d+)(?: (.+))?$/))){
     const id=a[1];
     if(no){
      if(a[2])bad('Để bỏ toàn bộ ACL, gõ no access-list và số ACL. Để bỏ một dòng, sửa trong trang Quản trị.');
      if(+id<100&&id===n.natList){n.sourceNet='';n.nat=false}
      else n.rules=X.rows(n.rules).filter(l=>l.split(' ')[0]!==id).join('\n');
      return 'Đã bỏ ACL '+id+'. Kiểm tra tham chiếu trên các cổng.'
     }
     if(+id<100){
      const b=a[2]?.match(/^permit (\S+) (\S+)$/);
      if(!b)bad('Dùng access-list 1 permit IP-mạng wildcard cho nguồn NAT.');
      n.sourceNet=X.fromMask(b[1],b[2],true);n.natList=id;return 'Mạng nguồn PAT là '+n.sourceNet
     }
     const line=t.slice(12);X.parseRule(line);
     n.rules=[...new Set([...X.rows(n.rules),line])].join('\n');return 'Đã thêm luật vào ACL '+id+'. Gắn vào cổng bằng ip access-group.'
    }
    if((a=t.match(/^ip nat inside source list (\d+) interface (\S+) overload$/))){
     if(!no&&(a[1]!==n.natList||!n.sourceNet))bad('Khai báo access-list '+a[1]+' permit cho mạng nguồn trước.');
     n.outside=String(port(n,a[2]));n.nat=!no;return no?'Đã tắt PAT.':'Đã bật PAT. Cần đúng vai trò ở cả hai cổng.'
    }
    if((a=t.match(/^ip nat inside source static tcp (\S+) (\d+) interface (\S+) (\d+)$/))){
     const idx=port(n,a[3]),entry=a[4]+' '+a[1]+' '+a[2];
     if(idx!==+n.outside)bad('Hãy dùng cổng WAN G0/'+n.outside+' hoặc thay cổng WAN trong Quản trị.');
     n.forward=X.rows(n.forward).filter(l=>l!==entry).concat(no?[]:[entry]).join('\n');return 'Đã cập nhật chuyển cổng TCP.'
    }
   }
  }
  if(m==='int'){
   const p=n.ports[s.index];
   if(!p)bad('Cổng đã thay đổi. Dùng end rồi chọn lại cổng.');
   if(t==='shutdown'){if(s.sub)bad('Trong bài hãy bật/tắt tại cổng vật lý.');p.up=no;return (no?'Đã bật ':'Đã tắt ')+M.portName(n,s.index)}
   if(sw){
    if(!no&&(a=t.match(/^switchport mode (access|trunk)$/))){p.mode=a[1];return 'Cổng đang ở chế độ '+p.mode}
    if(!no&&(a=t.match(/^switchport access vlan (\d+)$/))){
     if(!M.vid(a[1]))bad('ID VLAN từ 1 đến 4094.');
     p.vlan=a[1];return 'VLAN access '+p.vlan+(p.mode==='access'?'.':'. Chưa có hiệu lực vì cổng đang là trunk.')
    }
    if(!no&&(a=t.match(/^switchport trunk allowed vlan (.+)$/))){
     if(a[1]!=='all'&&!a[1].split(',').every(s=>{const pair=s.split('-');return pair.length<=2&&pair.every(M.vid)&&(+pair[0]<=+pair.at(-1))}))bad('Dùng 10,20 hoặc 10-30 hoặc all.');
     p.allow=a[1]==='all'?'*':a[1];return 'Danh sách VLAN '+p.allow+(p.mode!=='trunk'?'. Chưa có hiệu lực vì cổng đang là access.':'.')
    }
    if(!no&&(a=t.match(/^spanning-tree cost (\d+)$/))){p.cost=a[1];return 'Đã đổi chi phí STP. Xem do show spanning-tree vlan 1.'}
   }else{
    const c=p.nets.find(x=>x.tag===s.sub);
    if(!c)bad('Giao diện đã đổi. Dùng end rồi chọn lại.');
    if(no&&t==='ip address'){c.ip='';return 'Đã bỏ IP.'}
    if(!no&&(a=t.match(/^ip address (\S+) (\S+)$/))){
     if(!M.usable(a[1],a[2]))bad('IPv4 hoặc mặt nạ không hợp lệ. Tránh địa chỉ mạng và broadcast. Ví dụ 192.168.1.1 255.255.255.0');
     c.ip=a[1];c.bits=String(M.prefix(a[2]));return 'Mạng nối trực tiếp '+M.range(c.ip,c.bits).label
    }
    if(!no&&(a=t.match(/^encapsulation dot1q (\d+)$/))){
     if(!s.sub||s.sub!==a[1])bad('Bài này cần interface g0/2.'+a[1]+' với hậu tố trùng VLAN, không đặt thẻ trên cổng chính.');
     c.tag=a[1];return 'Đang dùng thẻ 802.1Q '+c.tag
    }
    if(s.sub)bad('Bài này cấu hình NAT và ACL trên cổng chính. Dùng exit và chọn interface không có hậu tố.');
    if((a=t.match(/^ip nat (inside|outside)$/))){p.side=no?'none':a[1];return 'Vai trò NAT của cổng là '+p.side+'.'}
    if((a=t.match(/^ip access-group (1\d\d) (in|out)$/))){
     const key=a[2]==='in'?'aclIn':'aclOut';if(no&&p[key]!==a[1])bad('ACL này chưa gắn theo chiều đã chọn.');
     p[key]=no?'':a[1];return no?'Đã gỡ ACL.':'Đã gắn ACL '+a[1]+' chiều '+a[2]+'.'
    }
   }
  }
  if(m==='pool'&&!no){
   if((a=t.match(/^network (\S+) (\S+)$/))){
    const cidr=X.fromMask(a[1],a[2]),b=cidr.split('/')[1],range=M.range(a[1],b);
    if(+b<1||+b>30)bad('Dùng subnet /1 đến /30.');
    const ip=n=>[24,16,8,0].map(j=>(n>>>j)&255).join('.');
    Object.assign(n.pool,{first:ip(range.base+1),last:ip(range.end-1),bits:b});return 'Dải '+n.pool.first+' đến '+n.pool.last+'. Tinh chỉnh trong Quản trị.'
   }
   if((a=t.match(/^(default-router|dns-server) (\S+)$/))&&M.ipNum(a[2])!==null){
    n.pool[a[1]==='default-router'?'gw':'dns']=a[2];return 'Đã đổi thông số DHCP. Xin lại IP để kiểm tra.'
   }
  }
  bad('Sai cú pháp, sai chế độ '+prompt(n,s)+' hoặc ngoài bộ lệnh mô phỏng. Gõ ? để xem ví dụ ở cấp này. Dùng exit để lùi.')
 }
 return {run,prompt,help,show}
};
if(typeof module!=='undefined'&&module.exports)module.exports=LenhLab;
