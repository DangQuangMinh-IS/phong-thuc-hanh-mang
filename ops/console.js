'use strict';
const ConsoleLab=(()=>{
const O=typeof module!=='undefined'?require('./engine.js'):Ops;
const file='/var/www/html/index.html';
const help=[
 ['pwd','In thư mục hiện tại. Đường dẫn tuyệt đối bắt đầu bằng /.'],
 ['cd /var/www/html','Chuyển đến thư mục web. Dùng cd .. để lên một cấp.'],
 ['ls -lZ /var/www/html/index.html','Xem quyền, chủ và nhãn SELinux. Ký tự r là đọc, w là ghi, x là thực thi.'],
 ['cat /etc/nginx/nginx.conf','Đọc cấu hình listen. LB đang gọi TCP 8080.'],
 ['cat /etc/fstab','Đối chiếu thiết bị với điểm gắn lúc khởi động.'],
 ['id an','Xem tài khoản trong máy Linux này. Đây là tài khoản cục bộ.'],
 ['useradd mai','Tạo tài khoản mai trên máy đang chọn.'],
 ['echo xin-chao > /home/an/notes.txt','Ghi nội dung vào tệp bài tập. Dùng cat để kiểm tra.'],
 ['cat /home/an/notes.txt','Đọc tệp trong hệ thống tệp mô phỏng.'],
 ['ip addr','Kiểm tra giao diện, trạng thái mạng và địa chỉ.'],
 ['ip route','Xem mạng trực tiếp và default gateway.'],
 ['ss -lntp','Tìm socket TCP đang nghe và tiến trình giữ cổng.'],
 ['systemctl status nginx','Đọc active và enabled. Một dịch vụ đang chạy vẫn có thể không tự chạy sau reboot.'],
 ['journalctl -u nginx -n 20','Đọc các sự kiện gần nhất và chẩn đoán của máy đã chọn.'],
 ['systemctl enable --now nginx','Bật tự khởi động đồng thời chạy ngay dịch vụ.'],
 ['systemctl stop nginx','Dừng nginx. Chạy lại phép thử trước khi sửa.'],
 ['systemctl restart nginx','Khởi động lại, không tự sửa cổng hay quyền.'],
 ['systemctl disable nginx','Bỏ tự khởi động, vẫn giữ dịch vụ đang chạy.'],
 ['reboot','Khởi động lại VM mô phỏng. Kiểm tra dịch vụ và luật firewall bền vững.'],
 ['getenforce','Xem chế độ SELinux. Bài này luôn kiểm tra nhãn.'],
 ['chmod 644 /var/www/html/index.html','4 đọc, 2 ghi, 1 thực thi. 644 cho chủ đọc ghi, nhóm và người khác chỉ đọc.'],
 ['chown nginx /var/www/html/index.html','Đổi chủ tệp. Với tệp tĩnh thử giữ root sở hữu và cho nginx quyền đọc.'],
 ['restorecon -v /var/www/html/index.html','Trả nhãn mặc định httpd_sys_content_t theo đường dẫn.'],
 ['firewall-cmd --list-ports','Xem cổng TCP được phép ở vùng mặc định của mô hình.'],
 ['firewall-cmd --permanent --add-port=8080/tcp','Ghi luật bền vững. Cần reload để có hiệu lực ở runtime.'],
 ['firewall-cmd --reload','Đọc lại luật bền vững, thay luật tạm của bài.'],
 ['df -h /var','Xem dung lượng filesystem đã mount, có thể nhỏ hơn LV.'],
 ['lsblk','Xem quan hệ đĩa, phân vùng, LVM và điểm mount.'],
 ['pvs','PV là đĩa hay phân vùng đã giao cho LVM.'],
 ['vgs','VG gộp dung lượng PV. Cột VFree là phần chưa cấp cho LV.'],
 ['lvs','LV là đĩa logic lấy dung lượng từ VG.'],
 ['lvextend -L +4G /dev/vg/var','Cộng 4 GiB cho LV. Chạy xfs_growfs /var để mở rộng filesystem hoặc thêm -r khi mở rộng LV.'],
 ['xfs_growfs /var','Mở rộng XFS đang mount cho khớp LV. Xác minh bằng df.'],
 ['top','Xem tiến trình nào dùng CPU. Chú ý PID 412 của batch mẫu.'],
 ['kill -TERM 412','Yêu cầu tác vụ batch 412 thoát có trật tự trong VM mô phỏng.'],
 ['curl http://127.0.0.1:8080/','Thử ngay trên máy chủ. Không đi qua firewall mạng, LB hay DNS.'],
 ['ssh web02','Đổi phiên mô phỏng sang web02. Dùng ssh web01 để quay lại.']
];
const ps=[
 ['Get-ADUser -Filter *','Liệt kê các tài khoản minh họa được tạo trong miền.'],
 ['Get-ADGroupMember Finance','Kiểm tra thành viên nhóm dùng để cấp quyền thư mục.'],
 ['Get-SmbShareAccess -Name Finance','Đọc quyền Share. Khi truy cập mạng còn phải kiểm tra NTFS.'],
 ['Get-Service DNS','Xem dịch vụ phân giải tên trên DC01.'],
 ['Start-Service DNS','Khởi động DNS. DC01 phải có nguồn.'],
 ['Stop-Service DNS','Thử dừng DNS rồi kiểm tra truy cập tên miền.'],
 ['Enable-ADAccount -Identity an','Bật lại tài khoản mẫu. Có thể thay an bằng tên khác đã tạo.'],
 ['Disable-ADAccount -Identity an','Vô hiệu hóa tài khoản mẫu. Kiểm tra lại đăng nhập mới.'],
 ['Add-ADGroupMember -Identity Finance -Members an','Thêm tài khoản vào nhóm Finance. Bài chỉ lưu một nhóm nghiệp vụ cho mỗi người.'],
 ['Get-ADDomain','Xem tên miền và máy giữ vai trò DC.']
];
const flag=n=>[4,2,1].map((bit,i)=>n&bit?'rwx'[i]:'-').join('');
function exec(s,raw,win=false){
 const cmd=raw.trim().replace(/\s+/g,' '),h=s.h[s.selected],w=O.host(s,s.selected);
 const spec=win?ps:help;
 if(cmd==='help'||cmd==='?')return spec.map(t=>t[0]).join('\n');
 const error=t=>{throw Error(t)};
 const bad=()=>error('Chưa hỗ trợ cú pháp này. Gõ help và bấm mẫu trong bảng lệnh để xem cách dùng.');
 let m;
 if(win){
  if(!s.dc)error('DC01 đang tắt. Bật lại từ bảng Windows.');
  if(/^Get-ADDomain$/i.test(cmd))return 'DNSRoot: may.test\nPDCEmulator: dc01.may.test';
  if(/^Get-ADUser -Filter \*$/i.test(cmd))return s.staff.map(u=>[u.name,u.ou,u.active?'Enabled':'Disabled'].join('   ')).join('\n');
  if(/^Get-ADGroupMember Finance$/i.test(cmd))return s.staff.filter(u=>u.group==='Finance').map(u=>u.name).join('\n')||'(trống)';
  if(/^Get-SmbShareAccess -Name Finance$/i.test(cmd))return 'Finance · '+['None','Read','Change'][s.share];
  if(m=cmd.match(/^(Get|Start|Stop)-Service DNS$/i)){if(m[1].toLowerCase()!=='get')s.dns=m[1].toLowerCase()==='start';return 'DNS · '+(s.dns?'Running':'Stopped')}
  if(m=cmd.match(/^(Enable-ADAccount -Identity|Disable-ADAccount -Identity|Add-ADGroupMember -Identity Finance -Members) ([a-z0-9_-]+)$/i)){
   const u=s.staff.find(u=>u.name===m[2].toLowerCase());if(!u)error('Không có tài khoản trong miền.');
   if(/^Add/i.test(cmd))u.group='Finance';else u.active=/^Enable/i.test(cmd);
   return u.name+' · '+u.group+' · '+(u.active?'Enabled':'Disabled')
  }
  bad()
 }
 if(m=cmd.match(/^ssh web0([12])$/)){
  if(!O.host(s,+m[1]-1).online)error('Không tới được VM đích. Kiểm tra host và vSwitch.');
  s.selected=+m[1]-1;return 'Đã đổi sang web0'+m[1]
 }
 if(!s.hv[h.host==='A'?0:1]||!h.on||w.ram>s.ram)error('VM không hoạt động. Mở Ảo hóa để kiểm tra.');
 const addr='192.168.20.'+(21+s.selected);
 const dir=['/','/home','/home/an','/var','/var/www','/var/www/html','/etc','/etc/nginx','/var/log','/dev','/proc','/sys'];
 const path=target=>{
  const parts=[];for(const x of ((target.startsWith('/')?'':h.pwd+'/')+target).split('/')){
   if(x==='..')parts.pop();else if(x&&x!=='.')parts.push(x)
  }return '/'+parts.join('/')
 };
 const files={...h.files,'/etc/nginx/nginx.conf':'server { listen '+h.port+'; root /var/www/html; }','/etc/fstab':'/dev/vg/var /var xfs defaults 0 0','/etc/passwd':h.users.map((x,i)=>x+':x:'+(i?999+i:0)+':'+(i?999+i:0)+'::/home/'+x+':/bin/bash').join('\n')};
 const known=f=>{if(path(f)!==file)error('Bài quyền và nhãn chỉ sửa '+file)};
 const status=()=>`nginx.service · ${h.svc?'active (running)':'inactive (dead)'} · ${h.boot?'enabled':'disabled'}`;
 if(cmd==='pwd')return h.pwd;
 if(m=cmd.match(/^cd(?: (.+))?$/)){const d=path(m[1]||'/home/an');if(!dir.includes(d))error('Không có thư mục '+d);h.pwd=d;return d}
 if(m=cmd.match(/^cat (.+)$/))return files[path(m[1])]??error('Không có tệp tại '+path(m[1]));
 if(m=cmd.match(/^echo (.*) > (\S+)$/)){if(path(m[2])!=='/home/an/notes.txt')error('Chỉ cho ghi vào /home/an/notes.txt.');h.files['/home/an/notes.txt']=m[1];return 'Đã ghi notes.txt'}
 if(m=cmd.match(/^ls(?: -[laZ]+)?(?: ([^ ]+))?$/)){
  const f=path(m[1]||'.');if(f===file||f==='/var/www/html')return '-'+h.perm.split('').map(flag).join('')+' '+h.owner+' root '+(h.label?'httpd_sys_content_t':'user_home_t')+' index.html';
  if(!dir.includes(f))error('Không thấy thư mục '+f);
  return [...dir,...Object.keys(files)].filter(x=>x!=='/'&&x.substring(0,x.lastIndexOf('/'))===(f==='/'?'':f)).map(x=>x.split('/').pop()).join('  ')||'(thư mục minh họa)'
 }
 if(m=cmd.match(/^(useradd|id) ([a-z][a-z0-9_-]{0,20})$/)){
  const u=m[2];if(m[1]==='useradd'){if(h.users.includes(u))error('Tài khoản đã tồn tại.');h.users.push(u)}
  const k=h.users.indexOf(u);if(k<0)error('Chưa có người dùng này.');
  return 'uid='+(k?999+k:0)+'('+u+')'
 }
 if(cmd==='ip addr'||cmd==='ip a')return 'eth0 UP · '+addr+'/24 · VLAN '+s.vlanVM;
 if(cmd==='ip route')return 'default via 192.168.20.1 dev eth0\n192.168.20.0/24 dev eth0 src '+addr;
 if(cmd==='ss -lntp')return 'LISTEN 0.0.0.0:22 sshd'+(h.svc?'\nLISTEN 0.0.0.0:'+h.port+' nginx':'');
 if(m=cmd.match(/^systemctl (status|restart|start|stop|enable|disable)( --now)? nginx(?:\.service)?$/)){
  if(m[2]&&!['enable','disable'].includes(m[1]))error('Dùng --now với enable hoặc disable.');
  if(['enable','disable'].includes(m[1])){h.boot=m[1]==='enable';if(m[2])h.svc=h.boot}
  else if(m[1]!=='status')h.svc=m[1]!=='stop';
  return status()
 }
 if(cmd==='reboot'){h.svc=h.boot;h.fire=h.persist;h.load=false;return 'Khởi động lại mô phỏng · '+status()}
 if(/^journalctl -u nginx( -n 20)?$/.test(cmd))return s.logs.filter(l=>l.includes('web0'+(s.selected+1))).slice(-18).join('\n')+'\n'+status()+'\n'+w.msg;
 if(cmd==='getenforce')return 'Enforcing';
 if(m=cmd.match(/^chmod ([0-7]{3}) (\S+)$/)){known(m[2]);h.perm=m[1];return 'Mode '+h.perm+(h.perm==='777'?' · Mọi người có thể ghi. Hãy dùng 644 cho tệp tĩnh.':'')}
 if(m=cmd.match(/^chown (\S+) (\S+)$/)){known(m[2]);if(!h.users.includes(m[1]))error('Thiếu tài khoản.');h.owner=m[1];return 'Owner '+h.owner}
 if(m=cmd.match(/^restorecon(?: -v)? (\S+)$/)){known(m[1]);h.label=true;return 'Relabeled index.html → httpd_sys_content_t'}
 if(cmd==='firewall-cmd --list-ports')return h.fire?'8080/tcp':'(trống)';
 if(cmd==='firewall-cmd --reload'){h.fire=h.persist;return 'success · 8080/tcp '+(h.fire?'mở':'đóng')}
 if(m=cmd.match(/^firewall-cmd( --permanent)? --(add|remove)-port=8080\/tcp$/)){
  h[m[1]?'persist':'fire']=m[2]==='add';return m[1]?'success · cần reload để áp dụng':'success · tạm thời'
 }
 if(/^df -h( \/var)?$/.test(cmd))return 'Filesystem    Size  Used  Avail  Use%  Mounted\n/dev/vg/var   '+h.fs+'G   '+h.used+'G    '+(h.fs-h.used)+'G    '+Math.round(100*h.used/h.fs)+'%   /var';
 if(cmd==='lsblk')return 'vdb  32G disk\n└─vdb1  32G part\n  └─vg-var  '+h.vol+'G lvm /var';
 if(cmd==='pvs')return '/dev/vdb1  vg  32G';
 if(cmd==='vgs')return 'VG    VSize  VFree\nvg    32G    '+(32-h.vol)+'G';
 if(cmd==='lvs')return 'LV   VG   LSize\nvar  vg   '+h.vol+'G';
 if(m=cmd.match(/^lvextend( -r)? -L \+(\d{1,2})G \/dev\/vg\/var$/)){
  const size=Number(m[2]);if(!size||h.vol+size>32)error('Chọn số GiB dương trong phần VFree. Xem vgs.');
  h.vol+=size;if(m[1])h.fs=h.vol;return 'LV '+h.vol+'G · XFS '+h.fs+'G'+(m[1]?'':' · cần xfs_growfs /var')
 }
 if(cmd==='xfs_growfs /var'){h.fs=h.vol;return 'XFS · '+h.fs+'G'}
 if(cmd==='top')return 'CPU '+w.cpu+'%\nPID  COMMAND'+(h.load?'\n412  batch  95%':'')+(h.svc?'\n801  nginx':'');
 if(cmd==='kill -TERM 412'){if(!h.load)error('PID 412 không còn chạy.');h.load=false;return 'batch đã thoát, hãy xem top'}
 if(cmd==='curl http://127.0.0.1:8080/'){
  const copy=O.clone(s);copy.h[s.selected].fire=true;copy.vlanVM=20;const a=O.host(copy,s.selected);
  return a.code===502?'Connection refused':a.code===504?'Timeout':'HTTP '+a.code+' · '+a.msg
 }
 bad()
}
return {help,ps,exec}
})();
if(typeof module!=='undefined')module.exports=ConsoleLab;
