# Phòng thực hành mạng

Mở **[index.html](index.html)** bằng Chrome hoặc Edge. Nếu nhận bài trong tệp ZIP, hãy giải nén cả thư mục trước khi mở. Có 14 mục, học ngoại tuyến bằng trình duyệt. Các thí nghiệm kết nối thật dùng Python. Nếu đang xem bản cũ, nhấn Ctrl + R.

## Học theo lộ trình và tự xử lý sự cố

- [Lộ trình 16 tuần](hoc-nghe.html#lo) ghép 14 bài cơ bản và 12 bài chuyên sâu với 9 bài học nghề. Có 27 tình huống từng bước, các bàn thử và nguồn đọc.
- [Ca kiểm tra liên phòng](index.html#quiz/1) yêu cầu đối chiếu TCP, TLS, mã HTTP và nhật ký endpoint. Khi học C01, C04, C10 hoặc phần chuyên sâu, bạn có thể sao chép liên kết chứa bước hiện tại. Thử [bước 14 trên máy A](chuyen-sau.html#di/0/14), mở bài NAT rồi bấm quay lại.
- [Đồ án Quán Mây](do-an.html) gồm 12 ca. Chọn thiết bị để đọc log, ghi giả thuyết, áp một thay đổi và so sánh hai lượt. Mỗi ca yêu cầu ít nhất 8/10, đúng cả hai dữ kiện trước sửa (3a, 3b) và xác minh thành công sau sửa (5). Tải biên bản để giữ bằng chứng. Các tab cùng trình duyệt dùng chung tiến độ nếu có quyền lưu trữ trên cùng website. Điểm đạt trước khi đổi cách chấm vẫn được giữ và có chú thích.
- [Tải ZIP](phong-thuc-hanh-mang.zip) để học ngoại tuyến. Các bài Python chạy trên máy người học. Thí nghiệm đồ án dùng dữ liệu giả và thời gian mô phỏng. Xem [cách kiểm tra](PROGRESS.md).

## [Kết nối chuyên sâu](chuyen-sau.html)

12 bài mô phỏng dùng chung với 14 bài cơ bản. Mở trực tiếp bằng Chrome hoặc Edge, không cần cài thư viện. Chọn kịch bản, bấm **Tiếp**, **Tự chạy** hoặc **Xem kết quả**. Thanh tiến độ và danh sách ở cuối khung cho phép quay lại một bước bất kỳ.

- [Toàn hành trình](chuyen-sau.html#di) đi từ Wi-Fi tới tab Chrome. [NAT & PAT](chuyen-sau.html#nat) có ba máy trùng cổng, ICMP, hết hạn, chuyển tiếp cổng và CGNAT.
- [Bắt tay TCP](chuyen-sau.html#tcp) so sánh hai dãy số khi mất ACK hoặc đóng kết nối. [Mất gói TCP](chuyen-sau.html#byte) cho phép kéo hoặc bấm chọn một đoạn để bỏ, rồi quan sát ACK và bộ đệm.
- [Socket & PID](chuyen-sau.html#socket) và [Tab & HTTP/2](chuyen-sau.html#tab) theo phản hồi đến đúng ứng dụng và yêu cầu trên HTTP/1.1, HTTP/2 hoặc HTTP/3.
- [HTTP & mật mã](chuyen-sau.html#matma), [Chứng chỉ](chuyen-sau.html#ca), [Trao đổi khóa](chuyen-sau.html#khoa) và [TLS 1.3](chuyen-sau.html#tls) minh họa xác thực, tạo khóa và các điểm dừng khi lỗi.
- [Bản ghi TLS](chuyen-sau.html#record) tính kích thước từng lớp. [Khôi phục phiên](chuyen-sau.html#phien) so sánh chi phí thời gian theo RTT.

Các tên miền, địa chỉ, chuỗi chứng chỉ và trạng thái giao thức đều là dữ liệu minh họa. Ba thí nghiệm Web Crypto sử dụng các phép toán thật tại máy bạn với dữ liệu mẫu, độc lập với kết nối mạng. Thí nghiệm P-256 và HKDF dùng nhãn giản lược. Nếu trình duyệt không cung cấp Web Crypto khi mở tệp, hãy dùng HTTPS hoặc localhost. Không nhập dữ liệu riêng tư.

Để kiểm tra logic các kịch bản sau khi sửa bài, chạy `node tests/chuyen-sau.cjs` bằng Node.js 18 trở lên từ thư mục gốc.

**Đi thẳng đến [Xưởng mạng](xuong-mang.html) · [Từ điển quản trị](thuat-ngu.html) · [Đăng nhập](index.html#phien) · [Toàn hành trình](index.html#dong) · [Lab mạng](index.html#labnet) · [Lộ trình Network+](index.html#network) · [Luyện đề](index.html#thi)**

## Quản trị hệ thống · Công ty Mây

Mở **[Trung tâm vận hành](van-hanh.html)** từ trang chính, Xưởng mạng hoặc Gói tin & máy chủ. Dùng Chrome hoặc Edge sau khi giải nén toàn bộ tệp. Phần mô phỏng không yêu cầu tài khoản, máy chủ hay Internet.

**Bắt đầu từ [lộ trình 10 phần](van-hanh.html#study)** nếu bạn mới học. Mỗi ca có cấu hình riêng. Chọn thiết bị trên sơ đồ hoặc dùng thanh điều hướng để sửa thông số. Gửi thử, xem đường đi, kiểm tra kết quả trước đó và bấm **Kiểm chứng**. Mở **Tiêu chí chấm** nếu còn thiếu. Hoàn tác trở về trạng thái trước thao tác trong tab. Làm lại đặt riêng ca đang mở về đầu bài.

| Ca | Chỗ thực hành | Việc cần kiểm chứng |
|---|---|---|
| 01 | [Mạng & gói tin](van-hanh.html#net) | VLAN, gateway, DNS, ACL và HTTPS qua hai LAN |
| 02 | [Phần cứng](van-hanh.html#rack) | Thay ổ, tái tạo RAID và khôi phục nguồn dự phòng |
| 03–05 | [Linux](van-hanh.html#linux) | nginx sau reboot, firewalld, quyền, SELinux, LVM, XFS |
| 06 | [Windows Server](van-hanh.html#win) | Tài khoản, OU, nhóm, GPO, quyền Share và NTFS |
| 07–08 | [Ảo hóa và pod](van-hanh.html#vm) | HA khi mất host, sức chứa RAM, volume và readiness |
| 09 | [Dữ liệu & phiên](van-hanh.html#db) | Kết nối DB, khóa và phiên giữa hai máy web |
| 10 | [Sao lưu](van-hanh.html#dr) | Chuỗi bản sao, dữ liệu mất, RPO và RTO |
| 11 | [Tự động hóa](van-hanh.html#auto) | Đọc playbook, thử trước và chạy lại với changed=0 |
| 12 | [Cloud](van-hanh.html#cloud) | VPN, IAM, MFA, SG hoặc NSG, lập kế hoạch và áp dụng |
| 13 | [Vận hành](van-hanh.html#monitor) | Đo từng máy, tìm nguyên nhân, sửa và xuất báo cáo |

Các liên kết mở phòng tương ứng. Chọn số ca ở đầu trang hoặc bấm thẳng tên ca trong Lộ trình. Luyện theo luồng web bằng **Gửi HTTPS**, sau đó **Thử phiên A → B**. Phép thử thứ hai dùng web01 để đăng nhập rồi kiểm tra web02. Trong **Mạng & gói tin**, tải bản JSON, nạp bằng **Mở tệp** ở Xưởng mạng và chạy HTTPS tới may.test. Bản sao chỉ mang phần sơ đồ mạng cùng listener và một đích proxy tại thời điểm xuất. Dùng lại trang quản trị để kiểm tra ứng dụng, DB, phiên và dữ liệu.

**Thi thử tự soạn** nằm trên đầu [Lộ trình](van-hanh.html#study). Đồng hồ 30 phút tính cả thời gian rời trang. 10 tiêu chí, mỗi mục 10 điểm. Bấm Nộp bài, hoặc khi hết giờ mở lại trang để xem kết quả. Bài thi dùng trạng thái riêng và giữ kết quả lần nộp gần nhất. Chỉ chấm sự hiện diện của 3 dòng báo cáo đủ độ dài, người học tự đánh giá nội dung. Dùng một tab quản trị. Cấu hình, kết quả và báo cáo lưu trên trình duyệt nếu được phép. Di chuyển thư mục hoặc xóa dữ liệu trình duyệt có thể khiến tiến độ không còn truy cập được. Chỉ dùng dữ liệu giả.

**Thực hành thật tùy chọn**. Nhấp đúp `chay-phuc-hoi.cmd` hoặc chạy `python -X utf8 -B ops/phuc_hoi.py`. Bài chỉ dùng SQLite trong RAM và Python 3.10+ với thư viện chuẩn. Để so hai mốc tự động, thêm `--moc 0` và `--moc 20` trong hai lần chạy. Xem [Bài chạy thật](van-hanh.html#real) để thực hành trên hai máy Linux với Vagrant, VirtualBox và box Linux systemd đã có, hoặc đối chiếu lệnh trên Windows Server lab sẵn có. Không chạy chương trình quản trị thật từ trình duyệt.

**Giới hạn**. Mô hình minh họa 200 nhân viên, ban đầu tạo hai tài khoản đại diện. Có thể tạo đủ 200 trong bảng Windows. Terminal và PowerShell chỉ nhận tập lệnh học tập, gõ `help` để xem. Mô phỏng YAML giới hạn trong mẫu service, các nền tảng cloud và hypervisor dùng chung quy tắc giản lược. Độ trễ, workload, dung lượng và thời gian tái tạo ổ là giả định. Phần Học sâu hơn giải thích thêm các chủ đề chưa có bộ giả lập riêng. Bộ học hỗ trợ luyện kỹ năng, không cấp chứng chỉ, không sao chép đề thi và không bao quát hết mọi mục tiêu của các hãng.

## Gói tin và máy chủ · Lộ trình thực hành 7 tuần

Mở **[phong-lab.html](phong-lab.html)** ngay trong thư mục đã giải nén. Chọn một trong 7 bài. Dấu ✓ ghi kết quả tự kiểm tra vào trình duyệt khi trình duyệt cho phép. Mô phỏng chạy ngoại tuyến. Khi chuyển bài, cấu hình thử của trang hiện tại được đặt lại. Hãy lưu JSON hoặc PCAP cần giữ trước khi rời trang.

1. **[Dựng gói](phong-lab.html#goi)**. Chạy mẫu hai router. Mở **So trường trên từng dây** ở bước HTTP GET. Tìm TTL 64 → 63 → 62. Xem chỗ MAC đổi nhưng IP đích giữ nguyên. Thử TTL = 1, sai checksum, cổng đóng, thiếu Host và Window = 0. Bấm **Đặt lại** giữa hai thử nghiệm. Chuyển sang mẫu Modem để tìm PAT. Nếu dùng mạng tự nối, bấm **Lưu tệp** ở [Xưởng mạng](xuong-mang.html), chọn **Mở JSON từ Xưởng** và nạp bản sao. Sau khi sửa sơ đồ, xuất và nạp lại.
2. **[Đọc PCAP](phong-lab.html#doc)**. Từ bài Dựng gói, chọn **Đọc lượt này trong PCAP** để xem từ cổng máy nguồn. Có thể tải một khung hoặc cả lượt. Dùng [mẫu 17 khung](lab/may-lab.pcap) để theo dõi từ ARP, DNS, TCP đến GET gửi lại và đóng phiên. Lọc `tcp.port == 80`. So khung 8 và 9, tự tính ACK rồi xem khung 10. Mở [http.cap](http.cap) để thử với 43 khung của bản ghi công khai. Tệp của bạn chỉ được đọc cục bộ.
3. **[Thí nghiệm tầng](phong-lab.html#tang)**. Đổi bit và cách biểu diễn tín hiệu, xem FCS, thử phân mảnh, chỉnh cửa sổ TCP, tạo UDP/IPv6 và tải khung. So phạm vi Ethernet, ARP, DHCP và PROFINET DCP. Đổi bản ghi DNS rồi kéo thời gian qua TTL.
4. **[Socket thật](phong-lab.html#socket)**. Chạy `chay-socket.cmd` để xem TCP echo và DNS/UDP, sửa mã theo bài. Chạy `chay-proxy.cmd`, mở hai URL cục bộ do chương trình in, bật F12 → Network. So `/slow` qua proxy và trực tiếp, ghép mã X-Lab-ID với log. Hai bài dùng Python 3.10+ và thư viện chuẩn, chỉ nghe 127.0.0.1. Proxy tự dừng sau 15 phút hoặc nhấn Ctrl+C.
5. **[Dựng server](phong-lab.html#may)**. Thử dựng từ các ô trống, sửa cổng upstream 9090 thành 9000 ở ca J, rồi sửa timeout ca L. Thử cả Nginx và Apache. Tìm Cf-Ray mô phỏng trong log CDN và proxy, theo X-Request-ID sang app. Không gửi ID hay dữ liệu thật. Ngoài hai ca cơ sở có 15 bài A–O về 3xx, 4xx, 5xx. Bảng mã có thể lọc theo nhóm.
6. **[Vòng đời web](phong-lab.html#web)**. Chọn HTTP/3, gửi lần nữa sau Alt-Svc. Đổi chính sách cache, tắt kho phiên chung, quan sát HTML, tài nguyên và API nhận các mã khác nhau. Đối chiếu với [Đăng nhập](index.html#phien).
7. **[Vận hành](phong-lab.html#linux)**. Gõ lệnh mẫu, so `ss -lntp` với log Nginx và sửa lỗi 502. Thử chọn đường cho VPN, thay đổi forwarding, PAT, cost và local preference. Kết thúc bằng đồ án trong lộ trình và [luyện đề Network+](index.html#thi).

Từ thư mục bộ học, có thể chạy bằng terminal thay cho nhấp đúp. Lệnh thứ ba tự kiểm tra 5 nhóm gồm TCP, DNS, HTTP, proxy và PCAP. Sau thử nghiệm `/slow`, app có thể in `Peer closed` vì proxy đã hết thời gian chờ.

```powershell
python -X utf8 -B lab/socket_lab.py --step 1 --backlog 2 --text "Xin chào"
python -X utf8 -B lab/origin.py --seconds 900
python -X utf8 -B lab/kiem_tra.py
```

**Thử Nginx và Apache thật nếu có Docker Compose**. Xem phần 4 của bài Socket thật trước khi chạy. Trong thư mục `lab` có `compose.yaml`, `nginx.conf` và `apache.conf`. Lần đầu có thể cần tải image. Compose dùng các cổng 127.0.0.1:18080 và 127.0.0.1:18081. Dùng `docker compose down` trong thư mục này để dừng. Tệp .conf tải từ trình mô phỏng là mẫu cho listener loopback riêng, không thay thế tệp Compose.

**Phạm vi**. Trình dựng gói dùng IPv4 trên sơ đồ, với IPv6 ở thí nghiệm riêng. Chỉ xuất byte mô phỏng, không phát khung vào mạng. Thời gian và phản hồi HTTP của bản ghi tự dựng được giản lược, bỏ qua DHCP và đóng phiên. Trình đọc hỗ trợ PCAP Ethernet cổ điển microsecond đến 4 MiB, tối đa 350 khung đọc được, một thẻ VLAN, không ghép mảnh hoặc luồng. Để đọc pcapng, dùng Wireshark hoặc lưu lại ở định dạng pcap phù hợp. Trang vận hành Linux, CLI thiết bị, DCP, TLS, QUIC và cấu hình proxy trên trình duyệt là các mô hình giới hạn. Đây là tài liệu tự học, không thay thế thực hành quản trị hệ thống thật hay đề thi chính thức. Tài liệu đối chiếu nằm cuối [lộ trình](phong-lab.html#lo).

## Buổi đầu tiên

1. Trong **Hành trình**, bấm Tiếp đến bước 10. Thử đoán IP đích có đổi khi router chuyển tiếp gói không. Kiểm tra ở bước 11 và 12.
2. Trong **Thiết bị**, nhìn ảnh mặt sau router và tìm cổng WAN. So sánh gateway với hai loại proxy.
3. Trong **7 tầng OSI**, bấm từng tầng từ trên xuống. Tìm tầng nào có cổng TCP và tầng nào có địa chỉ IP.
4. Trong **Soi gói tin**, chọn khung 4. Bấm **Cổng đích** rồi **Ba chữ GET**. So sánh với khung 6. Đây là dữ liệu công khai trong [bản ghi HTTP của Wireshark](https://wiki.wireshark.org/Hyper_Text_Transfer_Protocol), không phải lưu lượng cá nhân của bạn.
5. Trong **Thực hành**, so sánh HTTP với HTTPS. Sau đó thử gửi một yêu cầu mới theo hướng dẫn bên dưới.

## Buổi thứ hai · Web và hệ phân tán

6. Trong **[Tải trang web](index.html#web)**, xem trình duyệt tải HTML, CSS, ảnh, JavaScript và JSON. Thử bỏ JavaScript để kiểm tra giá món có còn hiện ra không.
7. Trong **[HTTP và API](index.html#http)**, tạo đơn với POST, chọn 3 ly, bấm PATCH rồi GET. Thử xóa đơn bằng DELETE và đọc lại. Đối chiếu hai phần Request và Response ở mỗi lượt.
8. Trong **[Cụm server](index.html#cum)**, cho từng nút nghỉ và gửi GET. Kéo xuống phần sao chép để thử thêm một ly ở bản chính rồi đọc tại bản sao trước và sau đồng bộ.

## Buổi thứ ba · An đăng nhập tại A và xem hồ sơ tại B

9. Trong **[Đăng nhập](index.html#phien)**, bấm đăng nhập ở A rồi xem hồ sơ ở B. Lặp lại cho cả ba chế độ. Dùng nút tiến đồng hồ để xem hết hạn. Muốn quan sát giao dịch thật, chạy hướng dẫn bên dưới.
10. Trong **[Toàn hành trình](index.html#dong)**, kể lại 13 chặng từ lúc vào Wi-Fi đến đăng xuất. Đây là câu chuyện tổng hợp. Các bài đặt món và danh tính là hai thí nghiệm độc lập.
11. Trong **[Lab mạng](index.html#labnet)**, tính subnet, tự sửa VLAN, trunk, gateway và DNS của quầy thu ngân, giải 7 tình huống có 21 quyết định. Các thao tác ở đây chỉ thay đổi mô phỏng.

## [Xưởng mạng](xuong-mang.html) · Tự dựng và tìm lỗi

Mở trực tiếp bằng trình duyệt, không cần Python. Chọn **Hướng dẫn** để xem thao tác. Khi mở mẫu khác, bấm **↶** để quay về mạng trước. Bản đang làm được lưu trong trình duyệt nếu trình duyệt cho phép. Dùng **Lưu tệp** để giữ bản JSON riêng trước khi đổi mẫu hoặc đổi máy.

1. **Cùng LAN.** Chọn Bàn trống, kéo hai máy tính và một switch vào bàn. Bật Nối dây, nối PC1 và PC2 lần lượt tới F0/1 và F0/2 của SW1, rồi nhấn Esc. Từ PC1, Ping `192.168.1.12` bằng Từng bước. Đọc MAC đích của ARP hỏi, rồi so với MAC đích của Echo Request. Chọn SW1 và mở bảng MAC đã học.
2. **Tách VLAN.** Chuyển F0/2 sang access VLAN 2, rời ô rồi chạy lại. Hai PC vẫn cùng địa chỉ mạng /24 nhưng ARP bị giới hạn trong VLAN. Đưa cổng về VLAN 1. Thử tắt cổng và so sánh lý do dừng.
3. **Cấp IP và mở web.** Thêm Server1 và router R1. Nối Eth0 của Server1 và G0/0 của R1 đến hai cổng trống trên SW1. Trên R1 mở DHCP Server, bật cấp địa chỉ. Chọn nguồn PC1, Xin IP · DHCP. Tìm Discover, Offer, Request và ACK. Chọn Tra DNS rồi Mở web với `may.test`. Tắt HTTP trên Server1 và dự đoán phép thử nào còn chạy được.
4. **Vượt qua router.** Mở mẫu Hai LAN và thử Mở web. So sánh hai lần SYN vào và ra khỏi R1. IP đích giữ nguyên, MAC thay đổi, TTL giảm một đơn vị. Sau đó thử mẫu Router một dây. Bật Tên cổng, tìm hai khung mang VLAN 10 và 20 trên cùng một dây. Trong mẫu Hai router, xóa tuyến về trên R2 rồi Ping IP máy web `192.168.20.20`.
5. **Tự sửa lỗi.** Bốn mẫu Tìm lỗi thay đổi riêng VLAN, gateway, DNS hoặc dải DHCP. Dùng Kết quả, bấm Mở cấu hình ở chỗ dừng, sửa, rời ô và chạy lại. Bấm ↻ để khôi phục mẫu. Tua lại chỉ xem lịch sử, địa chỉ đã nhận qua DHCP vẫn được giữ. Thay đổi kết nối hoặc cấu hình sẽ xóa các địa chỉ cấp động để thử lại từ đầu.

## Tự gõ lệnh và quản trị thiết bị

Mở [Xưởng mạng](xuong-mang.html). Thanh **Thử nhanh** có năm bài mới. Mở dòng **Bài thực hành** trên sơ đồ để đọc mục tiêu và làm từng bước. [Từ điển quản trị](thuat-ngu.html) có 321 mục, 15 nhóm, hỗ trợ tìm không dấu. Mỗi nhóm có liên kết mở bài liên quan, hãy xuất JSON trước khi thay sơ đồ riêng.

### Bài 1 · Chọn đường với STP

Chọn STP, bấm Kết quả rồi bấm SW1 → CLI. Gõ từng dòng và nhấn Enter. Chỉ nhập lệnh, dấu nhắc đã có sẵn.

```text
enable
show spanning-tree vlan 1
configure terminal
interface f0/3
spanning-tree cost 100
end
show spanning-tree vlan 1
```

1. Dấu `>` là EXEC người dùng. `enable` chuyển sang `#` để vào chế độ đặc quyền. `show` đọc trạng thái. Tìm root SW2 và cổng F0/3 của SW1.
2. `configure terminal` vào cấu hình chung. `interface f0/3` giới hạn thay đổi tiếp theo vào cổng này. `spanning-tree cost 100` tăng chi phí cổng. `end` về chế độ đặc quyền.
3. **Chạy & so sánh** cho thấy đường qua SW3 có tổng chi phí 38 thấp hơn 100. F0/3 thành cổng dự phòng. Tắt thử F0/2 và tìm đường thay thế.
4. Gõ `?` ở mỗi chế độ để xem lệnh, tham số, ví dụ. Bấm lệnh mẫu để điền, Enter để áp dụng. Dùng ↑ ↓ để gọi lại, Tab khi chỉ có một lệnh phù hợp. Dùng `exit` lùi một cấp, `do show running-config` để đọc cấu hình khi chưa thoát.

### Bài 2 · Modem và dịch nguồn

Chọn Modem, bấm Kết quả. Trên R1 mở CLI, nhập từng dòng.

```text
enable
show ip interface brief
show ip dhcp binding
show ip nat translations
show ip arp
ping 203.0.113.20
configure terminal
no ip nat inside source list 1 interface g0/1 overload
end
```

Các lệnh show lần lượt cho biết địa chỉ cổng, máy được cấp IP, ánh xạ cổng và ARP quan sát được. Ping từ router dùng địa chỉ của cổng ra nên có thể thành công cả khi PC trong LAN thiếu PAT. Lệnh có `no` tắt dịch nguồn. Bấm Chạy & so sánh. Phía WAN trong mẫu không đặt gateway về LAN, nên phản hồi DNS không tới được PC. Hoàn tác hoặc vào cấu hình chung và gõ lại lệnh đã bỏ `no`. Mục Router · Cổng dùng chung địa chỉ, vai trò inside/outside và ACL với CLI.

Thử sửa SSID ở riêng PC1, định danh mẫu PPPoE trên R1 hoặc chuyển Bridge. Quan sát lỗi xuất hiện ở các bước khác nhau. Router trong bài kiêm modem và điểm truy cập. Không dùng tài khoản, mật khẩu hoặc thông tin nhà mạng thật. Các trường lưu rõ trong JSON.

### Bài 3 · Firewall

Chọn Firewall. Ping IP 203.0.113.20 và tra may.test rồi Mở web. Quan sát ACL 101 chặn TCP đích 80 ở cổng LAN trước NAT. Trên R1, vào Firewall · ACL. Thử chèn dòng sau **trước** dòng deny, giữ hai dòng cũ.

```text
101 permit tcp any host 203.0.113.20 eq 80
```

Luật đầu tiên khớp sẽ quyết định. Nếu gắn ACL vào cổng mà không có luật khớp, mô hình chặn ngầm. Để đối chiếu, dùng `show access-lists` và `show running-config`. Có thể gắn hoặc gỡ bằng `ip access-group 101 in` và `no ip access-group 101 in` tại `interface g0/0`. Thử lọc ở server bằng một dòng `deny tcp any any eq 80` rồi một dòng `permit ip any any`.

### Bài 4 · Chuyển cổng từ WAN

Chọn DNAT. Truy cập `203.0.113.2:8080` từ Khách WAN. Ở R1, đối chiếu đích trước và sau DNAT với nguồn khi phản hồi. Đặt cổng trong thành 81 để thấy máy Nội bộ từ chối TCP. Nếu xóa ánh xạ, có thể tạo lại bằng `ip nat inside source static tcp 192.168.1.20 80 interface g0/1 8080` trong cấu hình chung.

### Bài 5 · Từ DNS đến phản hồi của website

Chọn TLS & proxy. Đổi phép thử sang Mở web để quan sát chuyển hướng 301, hoặc chọn HTTPS để vào thẳng TLS. Web nhận kết nối TCP 443, rồi mở kết nối khác đến App cổng 8080. Thay đổi từng mục rồi quay về mẫu hoặc hoàn tác sau mỗi lần thử.

| Thiết bị và mục | Thử thay đổi | Quan sát |
|---|---|---|
| DNS → DNS | Đổi tên trong bản ghi A | Không tìm được may.test |
| Web → HTTPS & proxy | Đánh dấu hết hạn | Dừng trước GET |
| Web → HTTPS & proxy | Đổi backend thành 203.0.113.21:8087 | Web trả 502 |
| App → Website | Chọn Từ chối hoặc bật bảo trì | 403 hoặc 503 dù TCP hoạt động |
| App → Website | Đổi nội dung | Đường đi giữ nguyên, trang trả về khác |
| Web → Website | Đổi max-age | Header thay đổi, mô hình chưa lưu cache |

**So sánh** giữ mốc đầu từ khi thử hoặc chỉnh thiết bị. Bấm Lấy mốc mới để lấy cấu hình hiện tại. So sánh dùng cùng nguồn, đích và phép thử trên hai cấu hình. PC nguồn tự động xin địa chỉ lại trong mỗi lượt. Hai cột căn theo số bước, nên chèn thêm một sự kiện có thể làm các dòng sau lệch nhau. Bấm dòng bên phải để trở lại sơ đồ ở đúng bước đó. CLI ghi từng lệnh hợp lệ ngay, còn biểu mẫu có Áp dụng, Bỏ sửa và nút ↶ cạnh từng ô. Hoàn tác ở chân cửa sổ lùi một giao dịch trên bàn.

### Phạm vi và giả định

Xưởng mạng tự tính đường đi cho tối đa 64 thiết bị ảo. Hỗ trợ Ethernet, IPv4 /1–/30, VLAN access, trunk gắn thẻ, giao diện con, tuyến tĩnh, DHCP cùng miền quảng bá, DNS A, ARP, ICMP, TCP, HTTP và HTTPS mô phỏng. Mỗi lần thử làm mới ARP, MAC và ánh xạ. Quảng bá vẽ nhánh liên quan. CLI là bộ lệnh học tập, không chạy hệ điều hành Cisco, không hỗ trợ tệp .pkt hay gửi gói ra mạng thật. Sơ đồ JSON cũ được bổ sung giá trị mặc định khi mở.

- STP tính trạng thái hội tụ với liên kết switch cùng chế độ và VLAN. Mô hình dừng sớm khi phát hiện vòng trong miền có switch tắt STP. Không mô phỏng bộ đếm thời gian BPDU.
- PAT dùng một mạng nguồn, một WAN và cổng mô phỏng xác định. DNAT minh họa chuyển cổng TCP. ACL lọc từng gói IP trên router và đầu vào server, không mô phỏng firewall có trạng thái, lọc ARP hay DHCP.
- Wi-Fi và PPPoE chỉ kiểm tra điều kiện ghép nối. Bridge nối G0/0 với G0/1. Không mô phỏng truyền sóng hay phiên ISP thật.
- Bài TLS kiểm tra một tên và cờ thời hạn. Phần web mô hình hóa một tài nguyên, một tầng proxy, phản hồi và header minh họa. Để quan sát giao dịch thật trên loopback, dùng các bài Python bên dưới.

Tài liệu gốc về Cisco NAT, STP, ACL, DNS, NGINX, TLS và thông số modem được liên kết ở [cuối từ điển](thuat-ngu.html#sources).

## Thực hành phiên và JWT trên Windows

Chạy **chay-dang-nhap.cmd** hoặc `python -X utf8 -B may_chu.py --phien --mo` trong thư mục bài học. Nếu đang chạy Quán Mây, có thể mở liên kết đăng nhập ngay bên dưới bảng giao dịch để dùng cùng cụm. Nếu một nút đã được cho nghỉ, bật lại nút ở trang quán. Mỗi lần khởi động chương trình tạo phòng mới.

1. Dùng đúng URL 127.0.0.1 trong cửa sổ lệnh. Nhấn F12 → Network. Dùng nhân vật giả An. Bài này giả định An đã qua bước xác thực ban đầu và tập trung vào các yêu cầu sau đó. Không có ô nhập mật khẩu, không dùng tài khoản thật.
2. Chọn kho chung, đăng nhập A. Ở phản hồi login tìm `Set-Cookie`. Xem hồ sơ B, tìm `Cookie` trong yêu cầu me và `X-Node`, `X-Backend-Port` trong phản hồi. B nhận ra An. Thử khu quản trị và xem vì sao có 403.
3. Chọn phiên riêng, đăng nhập lại A. B trả 401 dù có mã phiên. Trở lại A để thấy 200.
4. Chọn JWT. Đăng nhập A rồi xem hồ sơ B. Tìm `Authorization`, kiểm tra các trường đã được xác minh. JWT nằm trong RAM của trang, mất khi tải lại. Thử bật thời hạn 10 giây trước khi đăng nhập, chờ 11 giây rồi đọc lại. Đăng xuất xóa token bên ứng dụng, không thu hồi toàn bộ token đã cấp.
5. Không sao chép hay gửi cookie và token cho người khác. Tắt bằng Ctrl + C. Chương trình tự dừng sau 20 phút không có yêu cầu đến web server.

Phòng thực hành dùng HTTP cục bộ, cookie HttpOnly và SameSite=Strict trên đường dẫn riêng, không đặt Secure. Website thật cần HTTPS và cấu hình bảo vệ phiên phù hợp. Ba API là ba HTTP server trên ba cổng trong cùng tiến trình. Mã thí nghiệm chọn nút theo đường dẫn để kết quả lặp lại được. Kho phiên dùng chung nằm trong RAM. PyJWT 2.15.1 đóng gói tại `vendor/` theo [giấy phép MIT](vendor/pyjwt-2.15.1.dist-info/licenses/LICENSE), không cần cài riêng cho bài này.

## Ôn thi CompTIA Network+ N10-009

12. **[Lộ trình N+](index.html#network)** có kế hoạch 7 tuần gợi ý, tóm lược 25 mục tiêu lớn theo 5 nhóm. Đánh dấu từng mục sau khi tự giải thích và thực hành. Đối chiếu thêm với [đề cương của CompTIA](https://lecbyo.files.cmp.optimizely.com/download/35a7403ab73211ef9dcda6f347fbf652).
13. **[Luyện đề N+](index.html#thi)** gồm 50 câu tự soạn. Có thể luyện nhanh 10 câu, luyện theo nhóm, theo từng mục hoặc làm 50 câu trong 50 phút. Khi nộp có lời giải, kết quả theo nhóm và liên kết về nội dung cần ôn. Tiến độ, câu sai và bài đã nộp gần nhất được lưu ở trình duyệt nếu cho phép. Không tải lại giữa lượt làm bài.
14. **[Tự kiểm tra](index.html#quiz)** có thêm 9 câu mạng và 8 câu về web và cụm máy chủ.

Đây là bộ học nền và luyện tập. Tỷ lệ đúng là điểm nội bộ. Đề thật có thể có tối đa 90 câu trong 90 phút và có dạng thực hành. Hãy luyện thêm trên thiết bị, trình mô phỏng phù hợp, câu hỏi chưa gặp và tài liệu tiếng Anh. Kiểm tra mã đề, các mục tiêu chi tiết và lịch thi chính thức khi đăng ký.

## Thử web qua HTTP thật

Nhấp đúp **chay-web.cmd**. Nếu chạy trong Terminal, dùng `python -X utf8 may_chu.py --mo` ở thư mục bài học. Python 3.10 trở lên đã có các thư viện cần dùng. Địa chỉ và cổng hiện trong cửa sổ lệnh. Dùng đúng địa chỉ có `127.0.0.1`. Không mở riêng `web/index.html` từ ổ đĩa vì trang quán cần máy chủ đang chạy.

1. Nhấn F12 → Network → All, rồi Ctrl + R. Chọn phản hồi của tài liệu và so với `/api/mon`. Kiểm tra giá cập nhật trong Elements.
2. Bấm POST rồi GET. Tìm `X-Node` và `X-Backend-Port` trong phần Response Headers của từng yêu cầu. Cổng mà trình duyệt kết nối vẫn là cổng web chung.
3. Bấm A, B, C để chỉnh những nút được nhận việc. Yêu cầu PUT tới `/_lab/noi-nhan` là thao tác điều khiển của bài thực hành. Khi cả ba nghỉ, thử GET để thấy 503, sau đó bật lại một nút.
4. Nhấn Ctrl + C ở cửa sổ lệnh để đóng bốn máy chủ. Chúng tự tắt sau 20 phút không có yêu cầu đến web server.

Đây là một web server và ba API server trong một tiến trình Python trên cùng máy. Các nút chia sẻ bộ nhớ, giữ tối đa 100 đơn thử gần nhất và không ghi đơn xuống đĩa. Độ trễ giữa hai nơi là mô phỏng riêng trong bài 08.

## Tự gửi một yêu cầu trên Windows

Nhấp đúp **chay-lab.cmd**, nhập một tên thử như `con-meo` rồi nhấn Enter. Tránh dùng thông tin riêng tư vì tên thử xuất hiện trong kết quả. Nếu trang đã mở, tải lại rồi chọn **Thực hành**. Chương trình chỉ giao tiếp qua địa chỉ nội bộ 127.0.0.1. Kết quả mới thay thế lần chạy trước trong `ket-qua.js`.

Nếu thích dùng Terminal, chạy trong thư mục này.

```powershell
python -X utf8 thuc_hanh.py con-meo
```

Chạy lại thí nghiệm cần Python 3.10 trở lên, OpenSSL hỗ trợ TLS 1.3 và thư viện cryptography. Máy đã dùng để làm bài có đủ các thành phần trên. Nếu máy khác thiếu thư viện, dùng `python -m pip install cryptography`.

Wireshark là tùy chọn. Để tự xem phần đầu TCP trong lần thử của mình, xem mục **Thực hành → Tùy chọn** trong bài học. Để xem trực tiếp mẫu công khai, mở [http.cap](http.cap) bằng Wireshark.

Các ảnh, tác giả, giấy phép và tài liệu tham khảo nằm trong mục **Nguồn và thuật ngữ** của bài học.
