'use strict';
const Lessons=(()=>{
const notes={};
function add(k,items){
 notes[k]=items.map(([q,p,exercise])=>`<details class="lessons"><summary>${q}</summary><p>${p}</p><div class="tip">${exercise}</div></details>`).join('')
}
add('rack',[
 ['CPU, socket, core, thread, NUMA và RAM ECC','Socket là vị trí lắp CPU. Một CPU có nhiều nhân, một nhân có thể có nhiều luồng phần cứng. Cache giữ dữ liệu dùng thường xuyên gần CPU. Với NUMA, truy cập vùng RAM của CPU khác có thể chậm hơn. ECC phát hiện và sửa được một số dạng lỗi bộ nhớ.','Hai socket, mỗi socket 8 nhân, mỗi nhân 2 luồng cho 32 CPU logic. Hiệu năng phụ thuộc tải. Thử thay RAM host xem số VM chạy được.'],
 ['DAS, NAS, SAN và giao tiếp đĩa','DAS gắn trực tiếp. NAS chia sẻ tệp qua SMB hoặc NFS. SAN cấp block qua mạng, ví dụ iSCSI hoặc Fibre Channel. HDD dùng đĩa quay, SSD dùng flash. SATA và SAS là giao tiếp lưu trữ, NVMe thường chạy qua PCIe.','VM cần truy cập cùng datastore sau khi host chết. Thử bỏ lưu trữ chung trong bài HA. Số IOPS đo thao tác mỗi giây, throughput đo lượng dữ liệu trên một đơn vị thời gian.'],
 ['Theo dõi từ lúc bật máy','POST kiểm tra phần cứng, firmware UEFI tìm mục boot, bootloader nạp kernel và initramfs. Kernel nhận thiết bị, tìm filesystem gốc, sau đó tiến trình init khởi chạy dịch vụ.','Nếu BMC có điện nhưng chưa qua POST, kiểm tra phần cứng. Nếu OS đã lên và riêng nginx lỗi, hãy đọc log dịch vụ.']
]);
add('linux',[
 ['Từ shell đến kernel','Shell phân tách lệnh và tham số. Tiến trình dùng system call để yêu cầu kernel đọc tệp hoặc tạo socket. /etc chứa cấu hình, /var dữ liệu thay đổi, /dev biểu diễn thiết bị, /proc và /sys cung cấp thông tin từ kernel.','Gõ cd /etc, ls, cat /etc/fstab. PV → VG → LV → XFS → /var. Với bảng đơn giản này VFree là 32 GiB trừ kích thước LV.'],
 ['Bash, gói và lịch chạy trên VM','Dấu | nối đầu ra của chương trình trước với đầu vào chương trình sau. > ghi đè và >> nối thêm. Trên Debian dùng apt, trên RHEL dùng dnf. cron chạy theo lịch, systemd timer kích hoạt unit.','Bài cho máy ảo thật, ngoài tập lệnh mô phỏng. Thử <code>systemctl list-timers | head</code> rồi <code>journalctl -b -n 20</code>. Dùng <code>cat /etc/os-release</code> trước khi chọn trình quản lý gói.'],
 ['RAM, swap và OOM','PID định danh tiến trình. Load average tính cả một số tác vụ chờ I/O. CPU cao không tự chứng minh rò bộ nhớ. Swap chứa các trang bộ nhớ đã chuyển ra lưu trữ. Khi thiếu bộ nhớ, kernel có thể chọn tiến trình để kết thúc.','So kết quả top với df. Máy mô phỏng chỉ có một batch 412. Trên VM quan sát free -h, uptime và ps trước khi kết luận.'],
 ['Quyền và khởi động','Chủ, nhóm và người khác có các bộ quyền riêng. ACL cho phép cấp quyền chi tiết hơn. Sau kiểm tra quyền tệp, SELinux còn áp chính sách theo nhãn. Mô hình tệp tĩnh dùng nhóm root và tiến trình nginx.','Ca 04 có hai nguyên nhân độc lập. Sửa từng cái rồi thử lại. Khi luyện boot trên VM, đối chiếu lsblk -f với fstab và systemctl --failed trước khi thay đổi cấu hình.']
]);
add('win',[
 ['Forest, tree, domain và OU','Forest là phạm vi quản trị chứa một hoặc nhiều miền, dùng chung schema. Tree là nhóm miền theo không gian tên DNS liên tục. Domain Controller lưu và phục vụ AD DS. OU gom đối tượng để phân quyền quản trị và liên kết GPO.','Tạo tài khoản mai. Thử giữ nhóm Finance nhưng đổi OU chịu GPO. So giữa bị chặn lúc đăng nhập và bị từ chối ghi tệp.'],
 ['Kerberos, LDAP, NTLM và chứng chỉ','Kerberos dùng vé dịch vụ, cần DNS và thời gian phù hợp. LDAP là giao thức truy vấn thư mục. NTLM là cơ chế xác thực cũ hơn. AD CS triển khai hạ tầng chứng chỉ, có thể cấp chứng chỉ cho IIS.','Đăng nhập, mở share và truy cập IIS là ba phép thử riêng. Trong ca này AD được giản lược thành quyết định cho phép, không thực hiện trao đổi vé thật.'],
 ['Hybrid, Hyper-V và Windows Server Backup','Hyper-V chạy VM, Failover Clustering điều phối khả dụng giữa các host. Windows Server Backup phục vụ sao lưu và phục hồi. Azure Arc hỗ trợ quản trị máy chủ ngoài Azure bằng nền tảng quản lý của Azure.','Dùng bài Ảo hóa để phân biệt mất host với mất dữ liệu. Không thể khôi phục một tệp đã bị xóa chỉ bằng cách chuyển VM sang host khác.']
]);
add('vm',[
 ['VM, template, clone và snapshot','Hypervisor loại 1 chạy trực tiếp trên phần cứng, loại 2 dựa trên OS chủ. KVM cung cấp ảo hóa trong kernel Linux, QEMU mô phỏng phần cứng. Proxmox VE quản lý VM và container. vCenter quản lý các host ESXi. Template là mẫu, clone tạo máy khác, snapshot ghi mốc trạng thái phụ thuộc kho lưu trữ.','Tắt host B lúc VM ở đó rồi thử chuyển nóng. Sau đó dùng HA. Thời gian gián đoạn và trạng thái tiến trình khác nhau.'],
 ['Image, registry và cách ly','Dockerfile mô tả cách tạo image. Registry lưu image theo tag hoặc digest. Container dùng chung kernel với host, namespaces cách ly góc nhìn, cgroups điều tiết tài nguyên. Compose khai báo nhiều dịch vụ và mạng.','Thử tắt volume rồi thay container và kiểm tra số tệp. Dùng Hoàn tác trước khi thử lại có volume. Xem bài máy chủ thật để chạy Compose.'],
 ['Kubernetes từ ngoài vào trong','Ingress controller xử lý lưu lượng web theo quy tắc Ingress. Service cung cấp địa chỉ ổn định đến endpoint. Pod là đơn vị chạy container. Deployment quản lý số bản và phiên bản.','Thử 4 replica nhưng không Ready. Muốn sửa 503 cần kiểm tra tình trạng sẵn sàng, chỉ tăng replica chưa đủ.']
]);
add('db',[
 ['Hệ quản trị dữ liệu và hàng đợi','PostgreSQL, MySQL và SQL Server là hệ quản trị quan hệ. Chỉ mục có thể giảm số dòng phải đọc nhưng có chi phí ghi. Redis và Memcached thường dùng làm cache. RabbitMQ có hàng đợi và cơ chế xác nhận, Kafka lưu sự kiện theo partition và offset.','Một đơn hàng có thể đã commit trong DB nhưng email vẫn chờ worker. Kiểm tra số đơn và độ trễ hàng đợi riêng. Bài thực thi SQLite nằm trong Bài chạy thật.'],
 ['Dịch vụ máy chủ thường gặp','Nginx, Apache hoặc IIS tiếp nhận HTTP. Có thể chuyển tiếp qua FastCGI đến PHP-FPM hay qua HTTP tới Node.js và Gunicorn. BIND phục vụ DNS, Samba triển khai SMB. SMTP chuyển thư, IMAP đọc và đồng bộ hộp thư.','Tắt DNS rồi thử tên miền. Khi DNS hoạt động lại hãy thử tắt riêng app và so hai điểm dừng.']
]);
add('monitor',[
 ['Đọc tín hiệu vận hành','Prometheus thu metrics, Grafana hiển thị dashboard. Zabbix giám sát máy và dịch vụ. Loki hoặc bộ Elasticsearch, Logstash, Kibana hỗ trợ tìm log. OpenTelemetry tạo và chuyển dữ liệu quan sát. SLI là đại lượng đo, SLO là mục tiêu, SLA là cam kết với khách hàng.','Gửi 2 lượt đến mỗi backend. Nếu một máy lỗi toàn bộ thì tỷ lệ thành công tổng hợp có thể che khuất vấn đề của riêng nó.'],
 ['Chống nhầm nguyên nhân','Tách điều quan sát khỏi giả thuyết. Ghi mã yêu cầu, thời điểm, thiết bị, thay đổi và cách xác minh. Một lần khởi động lại thành công chưa xác nhận lỗi gốc đã hết.','Đo riêng web01 và web02 trước khi can thiệp, chỉ đổi một thông số mỗi lần. Thử lại đăng nhập lẫn dữ liệu.']
]);
add('cloud',[
 ['Mạng và danh tính','AWS dùng VPC, subnet, route table, security group và IAM. Azure dùng VNet, NSG và RBAC. GCP có VPC và IAM riêng. Object storage như S3 hoặc Blob lưu đối tượng, block storage như EBS hoặc Managed Disks cấp thiết bị khối cho VM.','Kiểm tra đường qua VPN, sau đó mới đánh giá quyền truy cập. Ba máy cùng vùng vẫn có thể mất kết nối khi vùng đó gặp sự cố.'],
 ['Hardening và giám sát','Xác thực nhiều yếu tố, quyền tối thiểu, cập nhật bản vá, tách mạng quản trị, luân chuyển secrets và theo dõi audit log giúp giới hạn rủi ro. IDS cảnh báo, IPS có thể ngăn lưu lượng. SIEM tổng hợp sự kiện từ nhiều nguồn. Zero Trust yêu cầu kiểm tra quyền theo ngữ cảnh thay vì tin cậy chỉ vì ở LAN.','Đặt quyền quản trị toàn bộ rồi giảm xuống quyền đọc. Nếu cùng đạt mục tiêu thì giữ mức thấp hơn. Không điền tài khoản, token hay khóa thật.']
]);
const real=`<section class="card stack"><h2>1 · Khôi phục SQLite thật trên máy cá nhân</h2>
<p><a href="${location.protocol==='file:'?'https://dangquangminh-is.github.io/phong-thuc-hanh-mang/':''}phong-thuc-hanh-mang.zip" download>${location.protocol==='file:'?'Tải lại khi có mạng':'Tải bộ thực hành'} ZIP ↓</a> · <a href="do-an.html#restore">Thử ca mất dữ liệu trên sơ đồ ↗</a></p><p>Trong thư mục đã giải nén chạy <b>chay-phuc-hoi.cmd</b> hoặc lệnh dưới. Cần Python 3.10 trở lên. Toàn bộ dữ liệu là đơn giả trong RAM. Bài tạo hai bản sao SQLite đầy đủ, khác chuỗi incremental trong mô phỏng.</p>
<pre>python -X utf8 -B ops/phuc_hoi.py</pre><ol><li>Quan sát 100 đơn ở phút 0 và 120 đơn ở phút 20.</li><li>Dự đoán kết quả sau khi chương trình xóa bảng dữ liệu mẫu rồi chép trạng thái sang replica.</li><li>Thử bản A, sau đó chạy lại với bản B. Đọc số đơn và kết quả integrity_check. File hợp lệ chưa chắc có đủ đơn.</li></ol>
<p>Đọc <a href="ops/phuc_hoi.py">mã Python</a> rồi so với <a href="#dr">bài phục hồi</a>. Chạy thử HTTP, TCP và Docker ở <a href="phong-lab.html#socket">Socket thật</a>.</p></section>
<section class="card stack"><h2>2 · Hai máy Linux tùy chọn với Vagrant và VirtualBox</h2>
<p>Đây là bài ngoài trình duyệt. Chỉ thực hiện khi có Vagrant, VirtualBox và box Linux systemd đáng tin cậy đã cài, hỗ trợ SSH và tương thích CPU. Hai VM cần mỗi máy 2 GiB RAM và 2 vCPU. Các lệnh up tạo VM thật. Thư mục dự án không được chia sẻ với máy khách.</p>
<p>Trong PowerShell tại thư mục bộ học, kiểm tra tên box đã cài. Thay phần trong dấu nháy bằng đúng tên từ danh sách. Nếu danh sách trống, dừng ở bước xem cấu hình.</p>
<pre>cd ops/vm
vagrant box list
$env:MAY_BOX = 'TEN_BOX_DA_CO'
vagrant validate
vagrant up --provider=virtualbox
vagrant status
vagrant ssh web01</pre>
<p>Trong từng VM, chạy các lệnh đọc sau rồi gõ exit. Vào web02 bằng vagrant ssh web02 và so hostname, địa chỉ, filesystem, dịch vụ và cổng nghe. Hai VM dùng NAT mặc định độc lập nên có thể thấy cùng địa chỉ riêng.</p>
<pre>hostname
cat /etc/os-release
ip addr
ip route
lsblk -f
df -h
systemctl --failed
ss -lnt
exit</pre>
<p>Kết thúc bằng <code>vagrant halt</code> ở PowerShell trong ops/vm. Hai máy giữ đĩa cho lần sau. Cấu hình này không cài ứng dụng, không nhập cấu hình mô phỏng, không tạo domain hay cloud. Tình trạng VM thật không tự chuyển thành điểm.</p>
<a href="https://developer.hashicorp.com/vagrant/docs/multi-machine">Hướng dẫn Vagrant nhiều VM ↗</a></section>
<section class="card stack"><h2>3 · Bài tự kiểm tra trên Windows Server lab riêng</h2><p>Nếu có sẵn DC thử nghiệm được phép quản trị, dùng PowerShell trên đó để đọc vai trò. Các lệnh AD cần module ActiveDirectory. Không cần đưa kết quả vào trang.</p><pre>Get-WindowsFeature AD-Domain-Services, DNS, DHCP
Get-Service DNS
Get-ADDomain
Get-SmbShare</pre><p>Ghi lại vai trò nào đã cài, DNS có đang chạy không, tên miền nào trả lời và Share nào chỉ là share quản trị. So với <a href="#win">Windows Server mô phỏng</a>.</p></section>`;
const sources=`<p>Chọn một hướng thi trước. Các ca là bài nền tảng tự soạn, chưa bao phủ toàn bộ mục tiêu của từng kỳ thi. Dùng tài liệu chính thức để xác định phần còn thiếu. Mở liên kết ngoài cần Internet.</p>
<p>Linux · <a href="https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam">EX200</a> · <a href="https://www.redhat.com/en/services/certification/red-hat-certified-engineer-in-ansible">RHCE in Ansible</a> · <a href="https://www.lpi.org/our-certifications/lpic-1-overview/">LPIC-1</a> · <a href="https://www.lpi.org/our-certifications/exam-201-202-objectives/">LPIC-2</a> · <a href="https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/">LFCS</a> · <a href="https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/configuring_and_managing_logical_volumes/basic-logical-volume-management">LVM</a></p>
<p>Windows · <a href="https://learn.microsoft.com/credentials/certifications/exams/az-802/">AZ-802</a> · <a href="https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-overview">GPO</a> · <a href="https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/manage/use-live-migration-without-failover-clustering-to-move-a-virtual-machine">Hyper-V</a></p>
<p>Triển khai · <a href="https://docs.ansible.com/projects/ansible/latest/collections/ansible/builtin/service_module.html">Ansible service</a> · <a href="https://developer.hashicorp.com/terraform/cli/commands/apply">Terraform apply</a> · <a href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/">Deployment</a> · <a href="https://docs.docker.com/engine/storage/volumes/">Docker volumes</a></p>
<p>Hạ tầng · <a href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/disaster-recovery-dr-objectives.html">RPO và RTO</a> · <a href="https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html">AWS security group</a> · <a href="https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview">Azure NSG</a> · <a href="https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/">AZ-104</a></p>`;
return {notes,real,sources}
})();
