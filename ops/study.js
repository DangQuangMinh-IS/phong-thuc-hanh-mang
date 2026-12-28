'use strict';
const Study=(()=>{
const O=typeof module!=='undefined'?require('./engine.js'):Ops;
const all=s=>[0,1].every(i=>O.request(s,'web',i).status===200&&s.rows>0);
const both=s=>s.h.every(h=>h.svc&&h.boot&&h.fire&&h.persist);
const tested=s=>s.verified;
const incidents={
 free:['Tự do khám phá','map','Bắt đầu từ một yêu cầu HTTPS. Thay một thông số, gửi lại, rồi thử hoàn tác.','Chọn một ca từ danh sách để nhận đề và được chấm điểm.',s=>{},[]],
 net:['01 · PC không vào được web','net','Chỉ PC-An mất đường tới /, trong khi máy quản trị vẫn truy cập được. Dùng nhật ký và lần theo gói để tìm hai chỗ sai.','Đối chiếu VLAN cổng access với VLAN 10, kiểm tra luật HTTPS sau khi DNS chạy.',s=>{s.vlan=20;s.acl=false},[['Sửa VLAN của PC',s=>s.vlan===10],['Cho phép HTTPS',s=>s.acl],['Kiểm tra đủ hai máy web',all]]],
 hardware:['02 · Rack mất dự phòng','rack','DB vẫn trả dữ liệu nhưng cảnh báo một ổ lỗi và một nhánh điện gián đoạn. Khôi phục khả năng dự phòng, giữ nguyên RAID 5.','Thay ổ 2, chờ tái tạo xong bằng nút tiến thời gian. Kiểm tra cả hai nguồn.',s=>{s.disks[1]=1;s.power[1]=false},[['Đủ hai nguồn độc lập',s=>s.psu===2&&s.power.every(Boolean)],['RAID 5 khỏe, đủ 6 TB',s=>s.level==='5'&&!O.raid(s).n&&O.raid(s).size===6],['Ứng dụng và DB sẵn sàng',all]]],
 service:['03 · Sau reboot mất web','linux','Web01 không phục vụ sau khi khởi động lại. Đặt dịch vụ và firewall sao cho lần khởi động sau vẫn hoạt động.','So ss với systemctl status. Thử enable --now, thêm luật permanent, reload rồi reboot.',s=>{s.h[0].svc=s.h[0].boot=s.h[0].fire=s.h[0].persist=false;s.route='0'},[['Dịch vụ đang chạy và tự khởi động',s=>s.h[0].svc&&s.h[0].boot],['Cổng mở cả tạm và lâu dài',s=>s.h[0].fire&&s.h[0].persist],['Đã khởi động lại web01 sau khi cấu hình',s=>s.rebootOK&&both(s)],['Web 200 cả hai nút',all]]],
 access:['04 · HTTP 403','linux','Tệp index.html có tồn tại nhưng nginx không đọc được. Giữ SELinux Enforcing và quyền tối thiểu cho tệp tĩnh.','Dùng ls -lZ rồi chmod 644, restorecon -v. Không cần cấp quyền ghi cho nginx.',s=>{Object.assign(s.h[0],{perm:'600',label:false});s.route='0'},[['Chủ root và mode 644',s=>s.h[0].perm==='644'&&s.h[0].owner==='root'],['Nhãn SELinux đúng',s=>s.h[0].label],['HTTP hoạt động',all]]],
 disk:['05 · /var hết chỗ','linux','Web01 cần ghi tệp tạm. Cấp thêm đúng 4 GiB từ vg cho /var, giữ nguyên dữ liệu và các volume khác.','So df -h, lvs và vgs. Dùng lvextend rồi xfs_growfs. Nếu cấp dư hãy hoàn tác.',s=>{s.h[0].used=16;s.route='0'},[['LV đúng 20 GiB',s=>s.h[0].vol===20],['XFS nhận đủ và giữ dữ liệu',s=>s.h[0].fs===20&&s.h[0].used===16],['HTTP hoạt động',all]]],
 ad:['06 · Kế toán mất quyền','win','An cần đăng nhập từ PC đã gia nhập miền và ghi vào thư mục Finance. Bình thuộc Kỹ thuật không được có quyền Finance.','Kiểm tra OU và GPO. Đưa An vào Finance rồi đối chiếu Share với NTFS.',s=>{s.policy='deny';s.staff[0].group='Staff';s.share=1},[['An đăng nhập và thuộc Finance',s=>s.person==='an'&&O.identity(s).ok&&O.identity(s).u.group==='Finance'],['Ghi qua SMB thành công',s=>O.identity(s).role===2],['Bình vẫn bị giới hạn',s=>s.staff[1].group!=='Finance']]],
 ha:['07 · Sự cố hypervisor','vm','Host B tắt đột ngột. Không bật B. Phục hồi web02 trên A qua HA, giữ cả hai VM chạy.','Bật lưu trữ chung và HA. Đảm bảo đủ RAM trên A rồi yêu cầu cụm khởi động lại VM.',s=>{s.hv[1]=false;s.ha=false;s.shared=false;s.ram=16;s.vmRam=12},[['Đủ điều kiện HA',s=>s.ha&&s.shared],['B vẫn tắt, hai máy ở A',s=>!s.hv[1]&&s.h.every(n=>n.host==='A')],['Hai VM phục vụ',all]]],
 kube:['08 · Rollout làm mất API','vm','Không còn pod Ready sau khi cập nhật. Trở lại bản ổn định và bảo toàn ba tệp đã tải lên khi thay container.','Gắn volume trước khi thay container. Khôi phục phiên bản và đặt ít nhất hai bản sao.',s=>{s.ready=false;s.pods=0;s.volume=false;s.h[1].version='bad'},[['Hai pod sẵn sàng',s=>s.ready&&s.pods>=2],['Thay container có volume và giữ dữ liệu',s=>s.volume&&s.uploads===3&&s.recreated],['Phiên bản ổn định',all]]],
 db:['09 · API treo, đăng nhập chập chờn','db','Xử lý pool quá tải và giao dịch đang chặn. Đảm bảo phiên của An từ web01 dùng được ở web02.','Đặt sức chứa pool ít nhất bằng số client, xử lý khóa, bật Redis và lưu phiên chung.',s=>{s.clients=25;s.pool=10;s.lock=true;s.cache=false;s.session=false},[['Không chờ khóa hay pool',s=>!s.lock&&s.clients<=s.pool],['Đăng nhập ở cả hai máy',s=>[0,1].every(i=>O.request(s,'login',i).status===200)],['Đọc đủ đơn',all]]],
 dr:['10 · Khôi phục sau khi xóa nhầm','dr','Bảng mất dữ liệu ở phút 25. Cần ít nhất 120 đơn, mất tối đa 5 phút, hoạt động lại trong 20 phút. Không được sửa mục tiêu để qua bài.','Bản full có 100 đơn. Kiểm tra bản incremental ở phút 20 và chuỗi phụ thuộc.',s=>{s.minutes=20;s.rows=120;O.backup(s,'inc',true);s.minutes=s.down=25;s.mirror=s.rows=0;s.rpo=5;s.rto=20},[['Phục hồi đúng dữ liệu',s=>s.restored?.rows===120&&s.rows>=120],['Mất tối đa 5 phút',s=>s.restored?.gap<=5],['Dừng tối đa 20 phút',s=>s.restored?.time<=20],['Web đọc được dữ liệu',all]]],
 auto:['11 · Cấu hình đội máy','auto','Dùng playbook để bật nginx bền vững ở cả hai máy. Lần chạy thứ hai không thay đổi gì.','So inventory web với từng máy, chọn started, enabled true. Kiểm thử trước rồi áp dụng hai lần.',s=>{s.h.forEach(h=>h.svc=h.boot=false)},[['Kiểm tra trước khi áp dụng',s=>s.checkMode],['Áp dụng cho cả hai máy',s=>s.applied&&both(s)],['Chạy lại changed=0',s=>s.ansibleRuns>=2&&s.idempotent],['Hai web hoạt động',all]]],
 cloud:['12 · Quản trị cloud riêng','cloud','Đọc trạng thái VM qua mạng riêng, dùng quyền tối thiểu và MFA. Triển khai 3 máy bằng kế hoạch đã duyệt.','Kiểm tra tunnel, HTTPS và IAM. Chọn ba máy, lập kế hoạch rồi áp dụng.',s=>{s.tunnel=false;s.sg=false;s.iam='admin';s.mfa=false},[['Quyền đọc và MFA',s=>s.iam==='read'&&s.mfa],['Ba máy qua plan',s=>s.replicas===3&&s.provisioned],['Đọc trạng thái thành công',s=>O.request(s,'cloud').status===200]]],
 shift:['13 · Ca trực tổng hợp','monitor','200 nhân viên. Web01 báo 502, web02 CPU 98%, có người mất phiên. Hãy điều tra, phục hồi cả hai nút và ghi báo cáo.','Đối chiếu listener web01 với LB. SSH sang web02 rồi kiểm tra top. Kiểm tra cả kho phiên tại Dữ liệu.',s=>{s.h[0].port=9090;s.h[1].load=true;s.session=false},[['Quan sát đủ hai nút',s=>s.seen.includes('web01')&&s.seen.includes('web02')],['Đúng cổng và hết quá tải',s=>s.h[0].port===8080&&!s.h[1].load],['Web và phiên hoạt động',s=>all(s)&&[0,1].every(i=>O.request(s,'login',i).status===200)],['Đã nhập ba phần báo cáo',s=>s.report.split('\n').filter(x=>x.trim().length>=10).length>=3]]]
};
function create(id){
 const s=O.start();s.incident=id;incidents[id][4](s);return s
}
function score(s){
 const checks=incidents[s.incident][5].map(([q,test])=>[q,!!test(s)]);
 if(checks.length)checks.push(['Chạy kiểm chứng sau lần sửa cuối',tested(s)]);
 return {checks,points:checks.length?Math.round(checks.filter(x=>x[1]).length*100/checks.length):0}
}
const roadmap=[
 ['Phần cứng · Server+','rack','Cấp nguồn, kênh quản trị BMC và lưu trữ','02','Biết bộ phận nào còn hoạt động khi OS tắt. Thử rút hai đĩa ở hai cặp RAID 10 khác nhau.'],
 ['Networking · Network+','net','VLAN, routing, DNS, ACL, HTTPS','01','Đọc bằng chứng từng dây trong Xưởng mạng rồi so với kết quả ở máy chủ.'],
 ['Linux · LPIC-1','linux','Tệp, quyền, dịch vụ và tiến trình','03','Gõ help. Thử pwd, cd, ls, id, cat và kiểm tra listener sau khi khởi động lại.'],
 ['Linux · RHCSA / LFCS','linux','SELinux, XFS, LVM, cấu hình bền vững','04, 05','Phân biệt mode và nhãn, LV và filesystem. Tự chạy lại không mở gợi ý.'],
 ['Windows Server · AZ-802','win','AD DS, GPO, SMB và PowerShell','06','Tạo người dùng cho hai OU, kiểm tra domain join và thử ghi cùng thư mục bằng hai danh tính.'],
 ['Dịch vụ · LPIC-2','db','PostgreSQL, Redis và kho phiên','09','Quan sát riêng lỗi kết nối, khóa và phiên. Xem thêm Nginx, Apache ở Phòng lab.'],
 ['Ảo hóa và container','vm','Host, HA, Docker, Kubernetes','07, 08','So sánh chuyển nóng với khởi động lại. Thử thay container khi có và khi thiếu volume.'],
 ['Vận hành và phục hồi','dr','Backup, RPO, RTO và theo dõi','10, 13','Chứng minh phục hồi bằng dữ liệu thật sự đọc lại được. Ghi báo cáo dựa trên nhật ký.'],
 ['Ansible · RHCE','auto','Inventory, playbook và CI/CD','11','Đọc thay đổi dự kiến, áp dụng lặp lại rồi xác nhận lần hai không thay đổi.'],
 ['Cloud · AWS CloudOps / AZ-104','cloud','Mạng riêng, danh tính, phân quyền và hạ tầng khai báo','12','Thử tách lỗi IAM khỏi lỗi mạng. Hoàn thành ca trực tổng hợp trước khi thực hành trên VM.']
];
function examStart(){
 const s=create('shift');
 s.vlan=20;s.h[0].label=false;s.h[0].used=16;s.h[1].boot=false;
 s.policy='deny';s.share=1;s.ntfs=1;s.power[0]=false;s.disks[1]=1;
 s.iam='admin';s.sg=false;s.pool=10;
 return s
}
const tasks=[
 ['Đặt PC-An đúng VLAN, bảo đảm HTTPS hợp lệ.',s=>s.vlan===10&&s.ip&&s.dhcp&&s.acl&&s.tls&&!s.waf&&s.dns],
 ['Khôi phục cả hai nguồn và mảng RAID 5 đủ 6 TB.',s=>s.psu===2&&s.power.every(Boolean)&&s.level==='5'&&O.raid(s).size===6&&!O.raid(s).n&&O.raid(s).available],
 ['Khôi phục listener web01 và quyền đọc tệp tĩnh theo mẫu mặc định.',s=>s.h[0].port===8080&&s.h[0].label&&s.h[0].perm==='644'&&s.h[0].owner==='root'],
 ['Tăng /var trên web01 thêm đúng 4 GiB và giữ dữ liệu.',s=>s.h[0].vol===20&&s.h[0].fs===20&&s.h[0].used===16],
 ['Khắc phục tải CPU web02. Bật nginx tự chạy sau khởi động trên cả hai máy.',s=>!s.h[1].load&&both(s)],
 ['Cho An ở Kế toán ghi Finance. Bình không được có quyền này.',s=>s.person==='an'&&O.identity(s).u.ou==='Kế toán'&&O.identity(s).role===2&&s.staff[1].group!=='Finance'],
 ['Phục vụ ít nhất 12 kết nối DB, đọc được 100 đơn qua hai backend.',s=>s.clients>=12&&s.rows===100&&all(s)],
 ['Đăng nhập ở web01 và đọc được phiên ở web02.',s=>O.request(s,'login',1).status===200],
 ['Đọc trạng thái máy cloud với quyền tối thiểu và MFA.',s=>O.request(s,'cloud').status===200&&s.iam==='read'&&s.mfa],
 ['Đo hai backend và ghi 3 dòng báo cáo, mỗi dòng ít nhất 10 ký tự.',s=>s.seen.includes('web01')&&s.seen.includes('web02')&&s.report.split('\n').filter(x=>x.trim().length>=10).length>=3]
];
function grade(s){
 const results=tasks.map(([name,check])=>[name,!!check(s)]);
 return {points:results.filter(x=>x[1]).length*10,results}
}
return {incidents,create,score,roadmap,examStart,tasks,grade}
})();
if(typeof module!=='undefined')module.exports=Study;
