'use strict';
(()=>{
const data=`#Modem và đường Internet|home|Modem
Modem|Thiết bị chuyển đổi tín hiệu phù hợp với đường truyền nhà cung cấp.|Hộp ở nhà thường kiêm router, switch và Wi-Fi.
ISP · Internet Service Provider|Nhà cung cấp kết nối Internet.|Đường vào ISP mất có thể làm toàn nhà mất Internet trong khi LAN vẫn chạy.
CPE|Thiết bị đặt ở phía thuê bao.|Router hoặc ONT tại nhà là ví dụ.
ONT / ONU|Điểm cuối quang phía thuê bao chuyển tín hiệu mạng quang thụ động sang giao diện của khách.|Kiểm tra trạng thái kết nối quang trước khi sửa DNS.
OLT|Thiết bị tập trung các nhánh mạng quang tại nhà cung cấp.|Nhiều ONT có thể chia sẻ một cổng qua bộ chia quang.
PON / GPON / XGS-PON|Mạng quang dùng bộ chia thụ động và các chuẩn truyền trên đó.|Đèn PON thường cho biết tình trạng đăng ký với OLT, ý nghĩa chi tiết tùy mẫu.
LOS · Loss of Signal|Mất tín hiệu thu trên đường quang.|Nếu báo LOS, sửa mật khẩu Wi-Fi thường không khôi phục đường quang.
Optical RX / TX · dBm|Công suất quang thu hoặc phát, tính theo mốc 1 mW.|So sánh với ngưỡng của chính thiết bị. RX −20 dBm yếu hơn −15 dBm.
DSL / SNR margin|Internet qua dây đồng và khoảng dự trữ so với mức nhiễu cần để đồng bộ.|Biên thấp có thể đi kèm rớt đồng bộ dù Wi-Fi mạnh.
WAN · Wide Area Network|Phía nối ra mạng ngoài, thường là cổng Internet của router.|Trong bài Modem, G0/1 có IP 203.0.113.2.
LAN · Local Area Network|Miền mạng cục bộ của gia đình hay đơn vị.|Hai PC cùng VLAN và subnet thường truyền trực tiếp qua switch.
PPPoE|Chở phiên PPP trên Ethernet, thường dùng để xác thực thuê bao.|Đổi định danh mẫu để thấy WAN không thiết lập được phiên.
IPoE / Dynamic IP|Dịch vụ IP trên Ethernet, hay nhận cấu hình WAN bằng DHCP.|Kiểm tra cả địa chỉ, gateway và thời gian thuê trên WAN.
Static IP|IP được đặt cố định theo kế hoạch mạng.|Sai subnet của WAN có thể khiến next hop không tới được.
Bridge mode|Chuyển tiếp khung ở lớp 2 giữa hai phía.|Thiết bị sau bridge thường phải đảm nhiệm định tuyến hoặc phiên ISP.
Router mode|Chuyển tiếp theo IP giữa các mạng.|Qua router, TTL IPv4 giảm và khung lớp 2 thay đổi.
Access Point mode|Dùng thiết bị làm cầu nối Wi-Fi vào mạng sẵn có.|Thông thường router chính vẫn cấp DHCP.
Service VLAN / IPTV|Nhà mạng có thể tách Internet, truyền hình và thoại bằng VLAN.|ID dịch vụ phụ thuộc ISP. Không suy ra từ IP LAN.
MTU · Maximum Transmission Unit|Kích thước gói lớp mạng lớn nhất mà liên kết chở trực tiếp được.|Ethernet thường dùng 1500 byte, PPPoE tiêu chuẩn thường dùng 1492.
MSS · Maximum Segment Size|Lượng dữ liệu TCP tối đa mà bên kia thông báo có thể nhận trong một segment.|Với MTU 1500 và IPv4/TCP không tùy chọn, thường là 1460 byte.
MAC clone|Cấu hình giao diện dùng một địa chỉ MAC khác.|Chỉ dùng trong kế hoạch thay thiết bị được phép, tránh trùng MAC.
TR-069 / ACS|Giao thức và hệ thống quản lý từ xa thiết bị thuê bao của nhà cung cấp.|Một số trường trên ONT do nhà cung cấp quản lý.
DDNS|Cập nhật bản ghi tên khi IP thay đổi.|Tên theo được IP động nhưng không tự tạo đường vào qua CGNAT.
Dual WAN / Failover|Hai đường ra và cơ chế dự phòng khi đường chính lỗi.|Đổi WAN có thể đổi IP công cộng của kết nối mới.
Firmware|Phần mềm điều khiển thiết bị.|Phiên bản khác có thể đổi tên menu, tính năng và cách lưu cấu hình.
Reboot / Factory reset|Khởi động lại khác với xóa cấu hình về mặc định.|Đặt lại có thể mất thông số ISP. Xưởng mạng chỉ khôi phục mạng mẫu.
#Wi-Fi và vô tuyến|home|Modem
AP · Access Point|Điểm truy cập nối thiết bị vô tuyến vào mạng.|Một AP có thể phát nhiều SSID cho các VLAN khác nhau.
SSID|Tên mạng mà người dùng chọn khi kết nối.|Trong bài Modem, đổi SSID ở một đầu sẽ dừng trước DHCP.
BSSID|Định danh của một mạng vô tuyến cụ thể, thường giống địa chỉ MAC.|Hai AP có thể cùng SSID nhưng khác BSSID.
Radio|Khối phát và thu sóng Wi-Fi.|Tắt radio vẫn có thể giữ Ethernet hoạt động.
2.4 GHz / 5 GHz / 6 GHz|Các băng tần vô tuyến có đặc tính và số kênh khác nhau.|Khả năng sử dụng phụ thuộc thiết bị và quy định khu vực.
Channel|Kênh tần số mà AP sử dụng.|Nhiều AP cùng kênh phải chia thời gian truyền.
Channel width|Độ rộng phổ, thường 20, 40, 80 hoặc 160 MHz.|Kênh rộng có thể nhanh hơn nhưng cần phổ trống rộng hơn.
RSSI|Chỉ báo mức tín hiệu thu.|Khi hiển thị dBm, −50 mạnh hơn −75. Chưa đo được tốc độ Internet.
SNR|Chênh lệch tín hiệu và nhiễu, tính bằng dB.|Cùng RSSI, nhiễu cao hơn làm giảm SNR.
TX Power|Công suất phát.|Tăng công suất AP không làm điện thoại phát mạnh hơn.
WPA2 / WPA3|Các thế hệ bảo vệ truy cập và dữ liệu trên Wi-Fi.|Hai đầu phải hỗ trợ kiểu xác thực được chọn.
PSK / SAE|Khóa chia sẻ trước và cơ chế xác thực dựa trên mật khẩu của WPA3-Personal.|Mã lớp học trong bài chỉ kiểm tra hai chuỗi giống nhau.
WPS|Cơ chế đơn giản hóa ghép thiết bị, ví dụ bằng nút bấm.|Không quyết định địa chỉ IP sau khi ghép.
Guest Network|Mạng khách có chính sách truy cập riêng.|Máy khách có Internet nhưng có thể không được tới máy in nội bộ.
Client isolation|Chặn các máy khách trao đổi trực tiếp theo chính sách AP.|Hai điện thoại cùng SSID có thể không ping được nhau.
Band steering|AP gợi ý máy khách dùng băng tần thích hợp.|Khách vẫn có vai trò quyết định băng tần.
Roaming|Máy chuyển điểm truy cập khi di chuyển.|Nếu vẫn cùng VLAN, địa chỉ IP có thể giữ nguyên.
Mesh / Backhaul|Nhiều nút phối hợp phủ sóng và đường nối các nút về mạng chính.|Backhaul yếu làm tốc độ thấp dù thiết bị ở sát nút phụ.
MIMO / MU-MIMO|Sử dụng nhiều anten và luồng không gian cho một hoặc nhiều máy.|Lợi ích phụ thuộc khả năng hai đầu.
OFDMA|Chia kênh thành các khối tài nguyên phục vụ nhiều máy.|Hữu ích khi nhiều máy gửi lượng dữ liệu nhỏ.
DFS|Cơ chế phát hiện radar trên một số kênh và chuyển kênh khi cần.|Việc đổi kênh có thể tạo gián đoạn ngắn.
WMM|Ưu tiên các nhóm lưu lượng Wi-Fi.|Thoại và tải tệp có thể được xếp hàng khác nhau.
#Địa chỉ và vận chuyển|tree|STP
Frame / Packet / Segment|Khung Ethernet bọc gói IP, gói IP có thể chứa segment TCP.|So khung trước và sau router để phân biệt MAC và IP.
MAC address|Địa chỉ liên kết, thường dài 48 bit trên Ethernet.|MAC đích qua router là MAC chặng kế tiếp.
ARP|Tìm địa chỉ MAC ứng với IPv4 trong miền lớp 2.|Khi đích ở xa, PC thường hỏi MAC của gateway.
IPv4 / IPv6|Hai phiên bản địa chỉ IP dài 32 và 128 bit.|192.168.1.11 và 2001:db8::11 là hai ví dụ.
Prefix / CIDR / Subnet mask|Chỉ phần bit mạng của địa chỉ.|/24 tương đương 255.255.255.0 trong IPv4.
Network address|Địa chỉ định danh mạng con.|192.168.1.0 là mạng của 192.168.1.11/24.
Broadcast|Phát cho toàn miền quảng bá.|192.168.1.255 là broadcast của 192.168.1.0/24.
Unicast / Multicast|Gửi một đích hoặc một nhóm nhận.|Một phiên TCP thông thường dùng unicast.
Private IP|IPv4 dành cho mạng riêng.|Các dải là 10/8, 172.16/12 và 192.168/16.
Public IP|Địa chỉ dùng cho định tuyến công cộng theo phân bổ.|203.0.113.0/24 chỉ dành cho tài liệu, dùng để minh họa WAN trong bài.
Loopback / localhost|Địa chỉ quay về chính máy.|127.0.0.1 và ::1 không đưa lưu lượng ra dây.
Link-local / APIPA|Địa chỉ chỉ dùng trên đường liên kết hiện tại.|Máy tự chọn 169.254.x.x có thể chưa nhận được cấu hình DHCP.
DHCP|Tự cấp IP, mask và các tùy chọn cho máy trạm.|Quan sát Discover, Offer, Request, ACK khi xin IP.
Scope / Pool|Phạm vi cấp địa chỉ.|Dải .100–.120 gồm 21 địa chỉ trước khi loại trừ.
Lease time|Thời gian được dùng địa chỉ cấp động.|Máy thường cố gia hạn trước lúc hết thời gian thuê.
Reservation|Gán địa chỉ dự kiến cho một máy qua định danh DHCP.|Máy in nhận cùng IP qua nhiều lần cấp.
Exclusion|Địa chỉ loại khỏi dải cấp tự động.|Dành riêng IP tĩnh của server để tránh xung đột.
DHCP relay / IP helper|Chuyển tiếp yêu cầu DHCP giữa các mạng.|Cần khi máy cấp nằm ở VLAN khác và router không cấp tại chỗ.
Option 3 / Option 6|Tùy chọn DHCPv4 cấp router và DNS.|Có IP mà không mở web được thì kiểm tra cả hai.
SLAAC / RA|Máy IPv6 tự tạo địa chỉ từ thông tin router quảng bá.|Router Advertisement còn giúp chọn router mặc định.
NDP|IPv6 dùng thông điệp ICMPv6 để tìm láng giềng và router.|Neighbor Solicitation và Advertisement giúp tìm địa chỉ lớp 2.
TCP|Vận chuyển luồng byte tin cậy, có thứ tự.|SYN, SYN-ACK, ACK thiết lập phiên trước HTTP trong bài.
UDP|Gửi datagram không thiết lập kết nối kiểu TCP.|DNS trong bài hỏi UDP cổng 53.
ICMP / Ping|Giao thức điều khiển và thử phản hồi Echo.|Có Echo Reply chưa bảo đảm HTTP hoạt động.
Port / Socket|Cổng nhận diện điểm cuối TCP hoặc UDP. Socket là đối tượng hệ điều hành cho giao tiếp.|TCP 53 và UDP 53 là hai điểm dịch vụ khác nhau.
Ephemeral port|Cổng nguồn tạm mà hệ điều hành chọn cho máy khách.|Trong bài, 51514 kết nối đến 80.
TTL / Hop Limit|Giới hạn số bước chuyển tiếp của gói.|Router giảm TTL. Switch lớp 2 không giảm TTL.
Traceroute / tracert|Ước lượng các chặng bằng cách thay đổi TTL hoặc Hop Limit.|Dấu sao có thể do thiếu phản hồi ICMP.
Latency / RTT|Độ trễ và thời gian khứ hồi.|Ping 30 ms thường báo thời gian cả đi lẫn về.
Jitter / Packet loss|Độ biến thiên độ trễ và tỷ lệ gói mất.|Cuộc gọi có thể bị giật dù tốc độ tải cao.
Bandwidth / Throughput|Năng lực đường truyền và tốc độ đạt được.|Liên kết 1 Gbit/s không đảm bảo ứng dụng nhận đủ 1 Gbit/s.
#Switch và VLAN|tree|STP
Ethernet|Họ công nghệ truyền khung trên liên kết mạng cục bộ.|Dây nối hai cổng trong Xưởng mạng biểu diễn Ethernet.
Interface / Eth / Fa / Gi|Giao diện mạng, Ethernet, Fast Ethernet và Gigabit Ethernet.|F0/1 trên switch khác G0/1 trên router.
Link / Admin status|Trạng thái tín hiệu và trạng thái cho phép hoạt động.|Cổng đã bật vẫn có thể down nếu đầu kia tắt.
Auto-negotiation|Hai đầu thỏa thuận thông số liên kết.|Kiểm tra tốc độ và duplex khi hiệu năng bất thường.
Duplex|Khả năng gửi và nhận đồng thời.|Full duplex cho phép hai chiều cùng lúc.
CRC / FCS|Mã kiểm tra lỗi của khung.|Bộ đếm CRC tăng có thể gợi ý lỗi vật lý.
PoE|Cấp điện qua cáp Ethernet.|AP có thể dùng chính dây mạng để nhận điện.
MAC table / CAM|Bảng ánh xạ VLAN và MAC sang cổng switch.|Switch học MAC nguồn của khung được nhận hợp lệ.
Flooding|Nhân khung ra các cổng phù hợp trong VLAN khi cần.|Broadcast và unicast chưa biết đích có thể được phát rộng.
VLAN|Tách một hạ tầng switch thành nhiều miền quảng bá.|VLAN 10 và 20 cần lớp 3 để trao đổi IP.
Access port / PVID|Cổng nối một VLAN và mã dùng phân loại khung vào không thẻ.|PC gửi không thẻ, switch có thể xếp vào VLAN 10.
Trunk / 802.1Q|Liên kết mang nhiều VLAN bằng nhãn trong khung.|Bài router một dây dùng VLAN 10 và 20 trên một cổng.
Tagged / Untagged|Khung có hoặc không có thẻ VLAN.|Qua cổng access, PC thông thường nhận khung không thẻ.
Native VLAN|VLAN thường dùng cho khung không thẻ trên trunk 802.1Q.|Hai đầu phải thống nhất. Xưởng mạng dùng trunk chỉ gắn thẻ.
Allowed VLAN list|Danh sách VLAN được phép đi qua trunk.|Hai đầu đều phải cho phép VLAN cần chuyển.
SVI|Giao diện lớp 3 đại diện một VLAN trên switch.|Có thể dùng làm IP quản trị hoặc gateway trên switch lớp 3.
STP · Spanning Tree Protocol|Loại vòng chuyển tiếp lớp 2 bằng cách giữ một cây đường đi.|Dây dự phòng vẫn cắm nhưng một đầu có thể bị chặn.
BPDU|Thông điệp điều khiển để switch trao đổi thông tin về cây.|Các switch dựa vào thông tin này để bầu root.
Root bridge / BID|Switch làm gốc có Bridge ID thấp nhất trong miền STP.|Trong một VLAN, xét priority rồi MAC khi bằng nhau.
Bridge priority|Thành phần ưu tiên của BID.|Trong bài dùng bước 4096. Giá trị 4096 ưu tiên hơn 32768.
Root port|Cổng cung cấp đường tốt nhất về gốc trên switch khác root.|Trên SW1 thử đổi cost F0/3 rồi quan sát cổng này.
Designated port|Cổng được chọn chuyển tiếp cho một đoạn mạng.|Một đường dự phòng có thể có đầu designated và đầu bị chặn.
Alternate / BLK / FWD|Vai trò dự phòng và trạng thái chặn hoặc chuyển tiếp dữ liệu.|BLK vẫn có thể xử lý thông tin điều khiển STP.
Path cost|Chi phí tích lũy của đường về root.|Đường hai chặng cost 38 có thể tốt hơn một chặng cost 100.
RSTP / PVST+ / MSTP|Cây hội tụ nhanh, cây riêng từng VLAN và nhiều VLAN dùng chung một cây.|Xưởng mạng tính kết quả sau hội tụ theo VLAN.
PortFast / Edge port|Cho cổng nối thiết bị đầu cuối chuyển tiếp nhanh.|Tránh coi liên kết giữa hai switch như cổng máy trạm.
BPDU Guard|Bảo vệ cổng biên khi nhận BPDU không mong đợi.|Cổng có thể vào trạng thái err-disabled.
LAG / LACP / EtherChannel|Gộp nhiều liên kết vật lý thành một liên kết logic.|Một luồng đơn có thể chỉ đi trên một thành viên.
LLDP / CDP|Giao thức thông báo thông tin láng giềng trên liên kết.|Giúp đối chiếu tên và cổng của thiết bị nối trực tiếp.
Port mirroring / SPAN|Sao chép lưu lượng từ cổng được chọn tới cổng quan sát.|Dùng trong phòng lab được phép để phân tích khung.
#Định tuyến và firewall|filter|Firewall
Default gateway|Router nhận gói khi máy không có đường cụ thể tới đích xa.|Địa chỉ này phải tới được ngay trên LAN.
Routing table|Danh sách tiền tố đích, next hop hoặc giao diện ra.|show ip route trong mô hình hiển thị C và S.
Connected / Static route|Mạng gắn trực tiếp và tuyến quản trị viên khai báo.|Router hai đầu phải biết đường tới mạng của nhau.
Default route|Tuyến dùng khi không có tiền tố cụ thể hơn.|IPv4 dùng 0.0.0.0/0, IPv6 dùng ::/0.
Next hop|Địa chỉ chặng chuyển tiếp tiếp theo.|Trong bài hai router, R1 dùng 10.0.0.2 để đến LAN của R2.
Longest prefix match|Chọn tuyến khớp nhiều bit đầu nhất.|Khi cả /24 và /16 khớp, /24 thắng.
Metric / Administrative distance|Thước đo đường đi của giao thức và độ ưu tiên nguồn học tuyến.|Khi học cùng tiền tố từ nhiều nguồn, router có thể xét AD.
OSPF|Giao thức định tuyến trạng thái liên kết trong một hệ tự trị.|Router tính đường đi theo tổng chi phí.
BGP / ASN|Giao thức trao đổi tuyến theo chính sách và số nhận diện hệ tự trị.|Đường giữa các ISP có thể thay đổi theo chính sách.
Subinterface / Router-on-a-stick|Chia cổng vật lý thành giao diện logic để định tuyến VLAN.|G0/0.10 có thể mang thẻ 10 và làm gateway cho VLAN 10.
NAT|Dịch địa chỉ IP khi đi qua ranh giới mạng.|Đối chiếu IP nguồn và đích ở hai phía R1.
SNAT|Dịch địa chỉ nguồn.|Địa chỉ LAN thành địa chỉ WAN khi đi ra.
PAT / Overload / NAPT|Phân biệt nhiều luồng dùng chung IP bằng địa chỉ và cổng.|Trong mẫu Modem, TCP 51514 được đổi thành cổng WAN khác.
DNAT / Port forwarding|Đổi địa chỉ hoặc cổng đích theo ánh xạ.|Mẫu DNAT đổi 203.0.113.2:8080 thành 192.168.1.20:80.
Inside local / Inside global|Địa chỉ của máy trong nhìn từ phía LAN và cách máy đó xuất hiện bên ngoài.|Xem show ip nat translations sau một lượt web.
Hairpin NAT / NAT loopback|Máy trong LAN truy cập dịch vụ nội bộ qua địa chỉ công bố bên ngoài.|Nếu không hỗ trợ, tên nội bộ có thể cần bản ghi DNS riêng.
Double NAT / CGNAT|Hai lớp dịch nối tiếp hoặc NAT dùng chung tại nhà mạng.|IP WAN thuộc 100.64.0.0/10 là dấu hiệu có thể có mạng chia sẻ.
DMZ / Exposed host|DMZ có thể là vùng mạng tách biệt. Menu gia đình đôi khi dùng tên này cho máy nhận nhiều kết nối vào.|Kiểm tra kỹ ý nghĩa tùy thiết bị trước khi thay chính sách.
UPnP IGD|Giao thức cho ứng dụng yêu cầu gateway tạo ánh xạ cổng.|Bảng ánh xạ có thể xuất hiện mục do ứng dụng tạo.
Firewall|Thiết bị hoặc phần mềm quyết định luồng nào được phép.|Từ chối kết nối ở lớp mạng khác phản hồi HTTP 403.
ACL / ACE|Danh sách kiểm soát và từng dòng quy tắc trong danh sách.|Đặt luật cụ thể trước luật tổng quát nếu cần ưu tiên nó.
Wildcard mask|Bit 0 phải khớp, bit 1 được bỏ qua trong quy tắc so địa chỉ.|0.0.0.255 dùng cho /24. Bài này hỗ trợ wildcard liên tục.
Ingress / Egress|Hướng đi vào hoặc đi ra tại chính giao diện đang xét.|Gói từ PC vào G0/0 rồi ra G0/1 có thể gặp hai ACL.
Permit / Deny / Implicit deny|Cho qua, chặn và chặn mặc định khi hết danh sách không có luật khớp.|Trong bài, ACL đã gắn mà không khớp sẽ chặn.
Stateful / Stateless / SPI|Lọc có theo dõi trạng thái phiên hoặc xét từng gói độc lập.|ACL của bài xét từng chiều độc lập, cần tính cả phản hồi.
Drop / Reject|Bỏ im lặng hoặc trả dấu hiệu từ chối.|Chờ hết hạn khác nhận TCP RST ngay.
QoS / DSCP|Quản lý chất lượng dịch vụ và trường phân loại IP.|Ưu tiên thoại khi nghẽn không tạo thêm băng thông.
Shaping / Policing|Làm đều lưu lượng bằng hàng đợi hoặc xử lý phần vượt ngưỡng.|Shaping có thể tăng thời gian chờ trong hàng đợi.
VPN / Tunnel|Đường truyền logic bọc lưu lượng qua một mạng khác.|Máy có thể thêm tuyến tới mạng công ty sau khi kết nối.
Split tunnel|Chỉ các đích được chọn mới qua VPN.|Hai ứng dụng có thể dùng hai đường ra khác nhau.
IDS / IPS|Phát hiện sự kiện bất thường và cơ chế có khả năng can thiệp.|Một cảnh báo IDS chưa chứng minh gói bị chặn.
#DNS và tên miền|proxy|TLS & proxy
Domain / FQDN|Tên miền và tên đầy đủ trong cây DNS.|www.example.test. có dấu chấm cuối biểu diễn gốc.
Registrar / Registry|Nơi nhận đăng ký và đơn vị vận hành cơ sở dữ liệu của đuôi tên miền.|Chuyển nơi đăng ký khác với đổi máy chủ web.
DNS zone|Phần không gian tên được quản lý trong một vùng.|Một zone có thể chứa tên miền gốc và nhiều tên con.
Authoritative nameserver|Máy có thẩm quyền trả dữ liệu của zone.|Đổi bản ghi ở sai nhà cung cấp có thể không ảnh hưởng kết quả.
Resolver / Recursive DNS|Thành phần tìm câu trả lời DNS thay cho ứng dụng.|Máy trạm có thể nhận IP resolver qua DHCP.
NS / Delegation|Bản ghi chỉ máy chủ tên và việc giao quyền cho zone con.|Đối chiếu NS đang được ủy quyền khi đổi nơi quản lý DNS.
SOA|Thông tin quản trị của zone, gồm số phiên bản và các bộ đếm thời gian.|Serial giúp máy chủ phụ nhận biết cập nhật.
A / AAAA|Ánh xạ tên sang IPv4 hoặc IPv6.|may.test trỏ IPv4 của Web bằng bản ghi A trong bài.
CNAME|Tên bí danh tham chiếu tên chuẩn khác.|www có thể tham chiếu tên của dịch vụ lưu trữ.
MX|Chỉ máy nhận thư cho miền cùng mức ưu tiên.|Số preference thấp hơn được thử trước.
TXT|Lưu chuỗi văn bản, hay dùng cho xác minh và chính sách thư.|TXT không thay cho bản ghi A của website.
PTR / Reverse DNS|Ánh xạ ngược địa chỉ IP sang tên.|Tên ngược có thể khác tên website.
SRV|Chỉ dịch vụ, máy đích, cổng và tham số chọn máy.|Ứng dụng hỗ trợ SRV có thể tự tìm cổng dịch vụ.
CAA|Quy định tổ chức chứng thực nào có thể cấp chứng chỉ cho tên.|Kiểm tra CAA khi cấp chứng chỉ gặp lỗi chính sách.
DNS TTL / Cache|Thời gian bản ghi được giữ trong bộ nhớ đệm.|TTL 300 tương ứng tối đa 5 phút cho bản ghi mới theo giá trị này.
NXDOMAIN / NODATA|Tên không tồn tại hoặc tên tồn tại nhưng không có kiểu dữ liệu hỏi.|Máy có bản ghi A nhưng thiếu AAAA có thể trả NODATA cho AAAA.
SERVFAIL|Máy DNS không hoàn tất truy vấn.|Có thể liên quan máy có thẩm quyền hoặc quá trình xác minh dữ liệu.
DNSSEC|Xác thực nguồn và tính toàn vẹn của dữ liệu DNS bằng chữ ký.|Thông tin truy vấn không tự được mã hóa nhờ DNSSEC.
DoH / DoT|Gửi truy vấn DNS qua HTTPS hoặc TLS.|Trình duyệt có thể dùng resolver khác cấu hình hệ điều hành.
SPF / DKIM / DMARC|Chính sách nguồn thư, chữ ký thư và kiểm tra liên kết danh tính miền.|Đây là thiết lập thư điện tử trong DNS, không đổi cổng web.
#Máy chủ và vận hành|proxy|TLS & proxy
Host / Hostname|Máy tham gia mạng và tên được đặt cho máy.|Đổi hostname của server không tự cập nhật bản ghi DNS.
Bare metal / VM / VPS|Máy vật lý, máy ảo và dịch vụ máy chủ riêng ảo.|Nhiều VM có thể dùng chung một máy vật lý.
Hypervisor|Lớp quản lý máy ảo và phân bổ tài nguyên.|vCPU của nhiều máy có thể chia sẻ một CPU vật lý.
Container / Image|Môi trường chạy cô lập và mẫu dữ liệu để tạo môi trường đó.|Cổng trong container có thể được công bố sang cổng khác ở host.
Volume / Bind mount|Dữ liệu lưu ngoài lớp ghi tạm của container hoặc thư mục host gắn vào máy chạy.|Dữ liệu database cần được giữ qua vòng đời ứng dụng.
CPU / vCPU|Tài nguyên xử lý vật lý hoặc được cấp cho máy ảo.|CPU bận lâu có thể làm phản hồi chậm dù mạng tốt.
RAM / Swap|Bộ nhớ làm việc và vùng hỗ trợ trên thiết bị lưu trữ.|Dùng swap nhiều có thể làm tăng độ trễ xử lý.
Load average|Mức tải trung bình của hệ thống trong các khoảng thời gian.|Trên Linux còn tính một số tác vụ chờ I/O, không tương đương phần trăm CPU.
Disk usage / Inode|Dung lượng dữ liệu và số cấu trúc quản lý tệp còn trống.|Nhiều tệp nhỏ có thể làm hết inode trước khi hết byte.
IOPS / I/O wait|Số thao tác vào ra mỗi giây và chỉ số chờ vào ra.|Ổ quá tải có thể kéo dài thời gian truy vấn cơ sở dữ liệu.
RAID|Kết hợp ổ theo các mức hiệu năng và dự phòng dữ liệu.|RAID 1 nhân bản dữ liệu, xóa nhầm vẫn có thể ảnh hưởng cả hai bản.
Snapshot|Ảnh trạng thái tại một thời điểm.|Kiểm tra khả năng khôi phục và phụ thuộc vào kho lưu trữ gốc.
Backup / Restore|Sao lưu và phục hồi dữ liệu.|Một bài thử phục hồi giúp xác nhận bản sao dùng được.
RPO / RTO|Mục tiêu lượng dữ liệu có thể mất theo thời gian và thời gian khôi phục.|RPO 15 phút, RTO 2 giờ là hai yêu cầu khác nhau.
NIC / vNIC|Giao diện mạng vật lý hoặc ảo.|IP của VM có thể khác IP của máy chủ vật lý.
Bind address / Listen|Địa chỉ cục bộ và cổng mà dịch vụ chờ kết nối.|Dịch vụ chỉ nghe 127.0.0.1 không nhận kết nối từ PC khác.
0.0.0.0|Địa chỉ chưa xác định hoặc ký hiệu lắng nghe mọi IPv4 cục bộ tùy ngữ cảnh.|Khi DHCP Discover, PC chưa có IP dùng nguồn này.
Process / PID|Tiến trình và mã nhận dạng nó đang chạy.|Khởi động lại dịch vụ có thể làm đổi PID.
Service / Daemon|Chương trình phục vụ nền.|Máy vẫn ping được khi dịch vụ web đã dừng.
systemd / Unit|Bộ quản lý hệ thống Linux và đơn vị tài nguyên nó quản lý.|Trạng thái active hiện tại khác enabled lúc khởi động.
Start / Stop / Restart / Reload|Chạy, dừng, khởi động lại và nạp cấu hình nếu dịch vụ hỗ trợ.|Restart có thể làm gián đoạn kết nối hiện có.
Environment variable|Thông số mà môi trường cấp cho tiến trình.|Đổi cổng qua biến môi trường thường cần khởi động lại ứng dụng.
User / Group / UID / GID|Tài khoản, nhóm và mã nhận diện trong hệ điều hành.|Tiến trình web có thể chạy bằng tài khoản riêng.
Owner / Permissions / rwx|Chủ sở hữu và quyền đọc, ghi, thực thi hoặc đi qua thư mục.|Thiếu quyền đọc tệp có thể làm web trả 403.
RBAC / Role|Phân quyền theo vai trò thay vì cấp riêng từng người.|Người xem log có thể không được sửa cấu hình.
SSH / SFTP|Giao thức quản trị từ xa và truyền tệp qua SSH.|Thường dùng TCP 22. SFTP khác FTP dùng TLS.
RDP|Giao thức truy cập môi trường đồ họa từ xa.|Thường gắn với dịch vụ desktop Windows.
SMB / NFS|Các giao thức chia sẻ tệp qua mạng.|Quyền trên thư mục chia sẻ và quyền hệ thống tệp có thể cùng chi phối.
NAS / SAN|Lưu trữ truy cập theo tệp hoặc mạng lưu trữ theo khối.|NAS thường xuất thư mục, SAN có thể cung cấp thiết bị khối.
Cron / Task Scheduler|Cơ chế chạy tác vụ theo lịch.|Đối chiếu múi giờ khi bản sao lưu chạy lệch giờ.
Log / Syslog / Journal|Bản ghi sự kiện, giao thức chuyển log và kho nhật ký hệ thống.|So thời điểm kết nối lỗi với log máy chủ.
NTP / Time zone|Đồng bộ đồng hồ và múi giờ hiển thị.|Đồng hồ sai có thể làm việc xét thời hạn chứng chỉ sai.
SNMP / OID|Giao thức giám sát và mã nhận diện đối tượng quản lý.|Bộ đếm lỗi cổng là một chỉ số có thể giám sát.
Metrics / Alert|Chuỗi số đo và cảnh báo theo điều kiện.|Theo dõi tỷ lệ lỗi và độ trễ thay vì chỉ kiểm tra máy đang bật.
Uptime / Availability|Thời gian chạy liên tục và mức sẵn sàng của dịch vụ.|Máy bật 30 ngày chưa chứng minh website sẵn sàng cả 30 ngày.
Cluster / Node|Cụm tài nguyên phối hợp và từng thành viên.|Ứng dụng có thể có ba node A, B, C phục vụ cùng tên.
Health check|Phép thử xác nhận thành viên còn phục vụ được.|Kiểm tra HTTP có thể phát hiện lỗi mà ping bỏ qua.
Replication / Replica|Sao chép dữ liệu và bản sao phục vụ dự phòng hoặc đọc.|Replica bất đồng bộ có thể chưa thấy lần ghi mới nhất.
Database / Connection pool|Kho dữ liệu và tập kết nối dùng lại của ứng dụng.|Hết kết nối khả dụng có thể khiến API chờ lâu.
#Website và HTTP|proxy|TLS & proxy
URL / Scheme|Địa chỉ tài nguyên và phần chỉ giao thức.|Trong https://may.test/menu thì scheme là https và đường dẫn là /menu.
Origin / Same-origin|Bộ ba giao thức, hostname và cổng của tài nguyên web.|Cùng tên nhưng khác cổng là hai origin.
Path / Query / Fragment|Đường dẫn, tham số sau ? và phần sau dấu #.|Fragment được trình duyệt xử lý, không gửi trong yêu cầu HTTP thông thường.
Request / Response|Yêu cầu từ máy khách và phản hồi từ máy chủ.|GET trang có thể tạo thêm nhiều yêu cầu CSS, JS, ảnh.
Method / HTTP verb|Thao tác máy khách đề nghị.|GET đọc, POST gửi dữ liệu, PUT thay thế, PATCH sửa phần, DELETE xóa theo API.
Header / Body|Thông tin điều khiển và phần dữ liệu của thông điệp.|Content-Type mô tả kiểu dữ liệu phần thân.
Host / Virtual host|Tên trong yêu cầu và cấu hình chọn website theo tên.|Nhiều tên có thể cùng trỏ một IP nhưng nhận trang khác.
Document root / Index|Thư mục gốc phục vụ tệp và tài nguyên mặc định.|/ có thể trả index.html. Xưởng mạng chỉ khớp một đường dẫn giả.
Location / Rewrite|Quy tắc chọn cách xử lý đường dẫn và biến đổi URI.|Viết lại nội bộ có thể giữ nguyên URL trên trình duyệt.
Redirect / Location header|Chỉ dẫn trình duyệt gửi yêu cầu tới URL khác.|301 từ HTTP sang HTTPS mở kết nối mới trong bài.
HTTP 200 / 201 / 204|Thành công, đã tạo và thành công không có nội dung.|API tạo đơn có thể trả 201 thay vì trả cả trang HTML.
HTTP 301 / 302 / 307 / 308|Chuyển hướng lâu dài hoặc tạm thời.|307 và 308 giữ nguyên phương thức khi theo chuyển hướng.
HTTP 304 / ETag|Xác nhận bản lưu còn dùng được và mã nhận diện phiên bản.|Khách gửi If-None-Match để đối chiếu ETag.
HTTP 400 / 422|Yêu cầu sai hoặc nội dung đúng cú pháp nhưng không xử lý được.|Sai cú pháp JSON và thiếu trường bắt buộc là các lỗi khác nhau.
HTTP 401 / 403|Thiếu xác thực hợp lệ hoặc máy chủ từ chối thực hiện.|Tài khoản đã đăng nhập vẫn có thể nhận 403.
HTTP 404 / 405|Không tìm thấy tài nguyên hoặc không cho phương thức tại tài nguyên.|GET có thể hợp lệ nhưng POST bị từ chối.
HTTP 413 / 429|Nội dung gửi quá lớn hoặc quá nhiều yêu cầu.|Kiểm tra giới hạn tải lên và chính sách tốc độ.
HTTP 500|Máy chủ gặp lỗi khi xử lý yêu cầu.|Các bước DNS, TCP, TLS vẫn có thể đã thành công.
HTTP 502 / 503 / 504|Gateway nhận phản hồi không hợp lệ, dịch vụ chưa sẵn sàng hoặc gateway chờ quá hạn.|Trong bài, sai cổng backend cho 502. Bật bảo trì cho 503.
MIME / Content-Type|Loại dữ liệu phản hồi.|text/html, text/css và application/json được xử lý khác nhau.
HTML / CSS / JavaScript|Cấu trúc, quy tắc trình bày và mã chạy trong trình duyệt.|HTML có thể trỏ tới tệp CSS và JS bằng URL riêng.
API / Endpoint|Giao diện giao tiếp của phần mềm và điểm truy cập cụ thể.|GET /api/menu có thể trả JSON cho trang đã mở.
JSON|Định dạng văn bản trao đổi dữ liệu có cấu trúc.|Xưởng mạng lưu danh sách thiết bị và dây vào JSON.
Cookie / Set-Cookie|Trình duyệt ghi cookie từ phản hồi rồi gửi lại khi yêu cầu phù hợp.|Cookie phiên có thể mang mã tra cứu dữ liệu phía máy chủ.
Session / Session ID|Trạng thái phiên và mã tham chiếu.|Server B cần đọc được kho chung nếu phiên được lưu phía A.
Bearer token / JWT|Thông tin được chấp nhận khi xuất trình và một định dạng token chứa các claim.|Token ký thông thường không che nội dung. Bài Đăng nhập minh họa kiểm tra hạn.
Secure / HttpOnly / SameSite|Thuộc tính điều khiển gửi cookie và quyền truy cập bằng mã trang.|HttpOnly hạn chế đọc bằng JavaScript. Secure yêu cầu kênh an toàn theo quy tắc trình duyệt.
CORS / Preflight|Chính sách cho phép mã trang đọc phản hồi khác origin và bước hỏi trước khi cần.|Trình duyệt có thể gửi OPTIONS trước yêu cầu chính.
CSP|Chính sách nguồn nội dung trình duyệt được phép tải hoặc chạy.|Trang có HTML nhưng script có thể bị chính sách chặn.
Cache-Control / max-age|Chính sách lưu đệm và số giây nội dung được coi là mới.|Bài Website cho đổi header, mỗi lần thử vẫn gửi yêu cầu.
Compression / gzip / Brotli|Nén nội dung trước khi truyền cho bên hỗ trợ.|Ít byte hơn trên dây có thể đổi lại chi phí xử lý.
Keep-alive / Timeout|Giữ kết nối để tái sử dụng và giới hạn thời gian chờ.|Một kết nối TCP có thể phục vụ nhiều lượt HTTP.
HTTP/2 / HTTP/3 / QUIC|Các phiên bản HTTP hỗ trợ nhiều luồng. HTTP/3 chạy trên QUIC qua UDP.|Bài mô phỏng dùng mô hình HTTP qua TCP đơn giản hơn.
#TLS và hệ phân tán|proxy|TLS & proxy
TLS / HTTPS|Kênh bảo vệ dữ liệu và HTTP dùng kênh đó.|Quan sát TCP xong rồi đến ClientHello trước khi ứng dụng gửi GET.
SSL|Tên lịch sử của công nghệ tiền nhiệm TLS.|Menu ghi SSL certificate thường quản lý chứng chỉ dùng cho TLS hiện đại.
Certificate / SAN|Chứng chỉ liên kết danh tính với khóa công khai và danh sách tên được chứng thực.|Truy cập may.test cần danh tính phù hợp với may.test.
CA / Chain of trust|Tổ chức cấp chứng chỉ và đường liên kết tới điểm tin cậy.|Đúng tên vẫn có thể lỗi nếu thiếu chứng chỉ trung gian.
Expiry / Not Before|Mốc hết hạn và mốc bắt đầu hiệu lực chứng chỉ.|Kiểm tra giờ máy khách khi thấy lỗi thời gian.
SNI|Thông tin tên đích trong quá trình thiết lập TLS.|Máy chủ có thể chọn chứng chỉ trước khi đọc HTTP Host.
ALPN|Thương lượng giao thức ứng dụng trong bắt tay TLS.|Ví dụ hai đầu chọn h2 khi cùng hỗ trợ.
HSTS|Chính sách để trình duyệt dùng HTTPS cho tên miền.|Trình duyệt đã biết chính sách có thể chuyển sang HTTPS trước khi gửi HTTP.
mTLS|TLS khi cả hai phía cùng xuất trình chứng chỉ để xác thực.|Hay dùng giữa các dịch vụ cần xác minh lẫn nhau.
Forward proxy|Trung gian thay mặt máy khách kết nối ra ngoài.|Máy khách có thể kết nối tới proxy thay vì trực tiếp tới website.
Reverse proxy|Điểm nhận yêu cầu phía máy chủ rồi mở kết nối tới dịch vụ phía sau.|Trong bài Web, Web mở TCP riêng tới App cổng 8080.
Backend / Upstream|Dịch vụ phía sau nhận yêu cầu từ proxy.|Sai IP hoặc cổng backend có thể làm proxy trả lỗi.
TLS termination|Điểm kết thúc kênh TLS, thường tại proxy.|Đoạn tới backend có thể dùng HTTP hoặc một phiên TLS khác.
X-Forwarded-For / Forwarded|Header chuyển thông tin về đường qua proxy.|Chỉ diễn giải theo chuỗi proxy được hệ thống tin cậy.
Load balancer|Phân phối kết nối hoặc yêu cầu giữa các máy chủ.|Cân bằng lớp 4 dựa trên thông tin vận chuyển, lớp 7 có thể xét URI.
Round robin / Least connections|Chọn máy luân phiên hoặc ưu tiên máy có ít kết nối.|Cùng người dùng có thể được đưa đến hai máy khác nhau.
Sticky session / Affinity|Ưu tiên gắn máy khách với cùng một backend.|Nếu node đó dừng, dữ liệu phiên riêng có thể không còn truy cập được.
CDN / Edge|Mạng phân phối và điểm phục vụ gần người dùng.|Khi cache hit, yêu cầu có thể không tới máy chủ gốc.
WAF|Bộ lọc chuyên xét lưu lượng ứng dụng web.|WAF có thể trả 403 sau khi TCP và TLS đã thành công.
Rate limit|Hạn mức số yêu cầu trong cửa sổ thời gian.|API có thể trả 429 kèm thời gian đợi.
WebSocket|Kết nối hai chiều dài hạn giữa trình duyệt và dịch vụ.|Proxy có thể cần cách xử lý và thời gian chờ riêng.
Webhook|Dịch vụ chủ động gửi yêu cầu khi có sự kiện.|Máy nhận đóng vai trò server cho yêu cầu đó.
Message queue / Worker|Hàng đợi và tiến trình xử lý công việc nền.|API có thể xác nhận đã nhận trước khi công việc hoàn tất.
Failover / High availability|Chuyển sang tài nguyên dự phòng và thiết kế duy trì dịch vụ.|Mất một node không nhất thiết làm cả website ngừng hoạt động.
#Phần cứng máy chủ|ops-rack|Phần cứng
BMC / iLO / iDRAC|Bộ điều khiển quản trị phần cứng độc lập với hệ điều hành.|Kiểm tra nhiệt độ, điện và trạng thái POST trên mạng quản trị riêng.
PSU|Bộ nguồn của máy chủ.|Cấu hình hai nguồn cần đủ công suất khi mất một nhánh.
PDU / UPS|PDU phân phối điện, UPS duy trì nguồn dự phòng trong thời gian hữu hạn.|Hai PSU cắm chung PDU vẫn có một điểm lỗi chung.
ECC|Bộ nhớ có mã phát hiện và sửa một số lỗi bit.|Xem nhật ký lỗi bộ nhớ đã sửa và chưa sửa.
NUMA|Kiến trúc trong đó thời gian truy cập RAM phụ thuộc vị trí tương đối với bộ xử lý.|VM lớn có thể cần truy cập nhiều vùng nhớ.
Hot spare|Ổ dự phòng sẵn sàng thay vị trí ổ hỏng.|Thử rút ổ khi có spare rồi theo dõi tái tạo.
Rebuild|Tạo lại dữ liệu cho ổ thay thế từ phần còn tốt của mảng.|Tránh gây thêm lỗi ổ khi mảng đang suy giảm.
RAID 10|Chia dải trên nhiều cặp gương.|Mất hai ổ khác cặp có thể vẫn chạy. Mất cả một cặp làm mất mảng.
IOPS|Số thao tác nhập xuất mỗi giây.|Cần ghi cả kích thước khối và độ trễ khi so.
SAN / NAS / DAS|SAN thường cấp block qua mạng, NAS chia sẻ tệp, DAS gắn trực tiếp.|Nhiều host có thể cùng truy cập một datastore qua SAN nếu có cơ chế phối hợp thích hợp.
#Quản trị Linux|ops-linux|Linux
Kernel|Lõi quản lý bộ nhớ, CPU, thiết bị và tương tác với tiến trình.|Socket được tạo thông qua dịch vụ của kernel.
Shell / Bash|Chương trình diễn giải lệnh và điều phối tiến trình.|pwd cho biết thư mục đang làm việc.
PID|Số nhận dạng tiến trình tại thời điểm kiểm tra.|Dùng top để nhận diện batch trong máy học.
systemd unit|Đơn vị tài nguyên systemd quản lý.|nginx.service mô tả dịch vụ web.
systemctl|Giao diện điều khiển systemd.|enable và start giải quyết hai việc khác nhau.
journald / journalctl|Dịch vụ thu sự kiện và công cụ đọc journal.|Lọc theo unit nginx để tìm log gần nhất.
LVM|Lớp quản lý dung lượng đĩa logic.|Mở rộng LV rồi mở rộng filesystem.
PV / VG / LV|Thiết bị vật lý, nhóm dung lượng và volume logic trong LVM.|vgs cho biết VFree để cấp thêm.
XFS|Hệ thống tệp có thể mở rộng khi đang gắn.|Chạy xfs_growfs /var sau khi LV đã lớn hơn.
fstab|Bảng khai báo thiết bị và điểm mount.|Sai UUID có thể gây sự cố khi boot.
SELinux|Cơ chế kiểm soát truy cập bắt buộc dựa vào chính sách và nhãn.|HTTP 403 có thể do nhãn dù chmod đúng.
restorecon|Áp nhãn mặc định theo quy tắc đường dẫn.|Kiểm tra nhãn bằng ls -Z trước và sau.
firewalld|Dịch vụ quản lý chính sách tường lửa trên Linux.|Cấu hình permanent cần được nạp lại để tác động runtime.
chmod / chown|Thay mode và thay chủ sở hữu tệp.|644 cho chủ đọc ghi, nhóm và người khác chỉ đọc.
#Miền Windows|ops-win|Windows
AD DS|Dịch vụ thư mục lưu thông tin người dùng, máy và nhóm trong miền.|Máy trạm gia nhập miền để quản trị tập trung.
Domain Controller|Máy chạy dịch vụ miền và tham gia xác thực.|DC01 trong lab còn giữ dịch vụ DNS.
Forest|Tập hợp miền AD dùng chung schema và cấu hình rừng.|Một công ty có thể bắt đầu với một forest, một domain.
OU|Đơn vị tổ chức để quản trị các đối tượng trong miền.|Liên kết GPO riêng cho OU Kế toán.
Group Policy / GPO|Chính sách và đối tượng chứa thiết lập áp lên người dùng hoặc máy.|Kiểm tra phạm vi áp dụng khi một phòng ban mất quyền.
Kerberos|Cơ chế xác thực dùng vé dịch vụ.|Lệch giờ lớn có thể gây lỗi xác thực miền.
NTFS|Hệ thống tệp hỗ trợ danh sách kiểm soát truy cập.|Được ghi trên share vẫn cần quyền ghi trên tệp.
SMB share|Thư mục công bố để truy cập qua SMB.|So quyền của Finance tại hai lớp Share và NTFS.
PowerShell|Shell và ngôn ngữ tự động hóa làm việc với đối tượng.|Get-Service DNS hiển thị trạng thái dịch vụ.
Azure Arc|Nền tảng đưa tài nguyên ngoài Azure vào quy trình quản trị của Azure.|Máy tại văn phòng có thể được đăng ký để quản trị tập trung.
#Ảo hóa và triển khai|ops-vm|Ảo hóa
Hypervisor|Lớp cấp tài nguyên ảo cho máy khách.|Một host có thể vận hành nhiều VM.
KVM / QEMU|KVM cung cấp hạ tầng ảo hóa trên Linux, QEMU mô phỏng máy và thiết bị.|Proxmox VE có thể quản lý VM QEMU/KVM.
Hyper-V|Nền tảng ảo hóa của Microsoft.|Có thể chuyển VM giữa host tương thích.
ESXi / vCenter|Hypervisor và nền tảng quản lý tập trung của VMware.|Một cụm thường gồm nhiều host ESXi.
Live migration|Di chuyển một VM đang chạy sang host khác.|Bài yêu cầu hai host đang hoạt động và cùng truy cập đĩa.
Datastore|Kho lưu trữ tệp hoặc đĩa máy ảo.|HA cần host đích còn đọc được đĩa.
Snapshot|Mốc trạng thái tại một thời điểm.|Snapshot cùng kho có thể mất khi cả kho gặp sự cố.
Docker image|Mẫu gồm các lớp dùng tạo container.|Hai container có thể xuất phát từ cùng một image.
Volume|Vùng dữ liệu có vòng đời tách khỏi container.|Thay container vẫn giữ tệp đã ghi lên volume.
Pod|Đơn vị chạy một hay nhiều container trong Kubernetes.|Một Pod Running chưa hẳn đã Ready.
Readiness probe|Phép kiểm tra khả năng nhận lưu lượng của container.|Khi tất cả pod đều chưa sẵn sàng, Service thông thường không có endpoint sẵn sàng.
Deployment|Đối tượng quản lý phiên bản và số bản sao pod.|Rollout từng bước giúp quan sát phiên bản mới.
#Sao lưu và vận hành|ops-dr|Khôi phục
RPO|Mục tiêu về khoảng dữ liệu có thể mất khi khôi phục.|Mốc 20 và sự cố phút 25 cách nhau 5 phút.
RTO|Mục tiêu về thời gian để dịch vụ hoạt động trở lại.|Bao gồm cả phát hiện và thao tác phục hồi trong quy trình thực tế.
Incremental backup|Lưu thay đổi kể từ mốc sao lưu trước.|Thiếu bản giữa có thể làm đứt chuỗi.
Differential backup|Lưu phần thay đổi từ lần full gần nhất.|Cần bản full gốc và bản differential đã chọn.
Replication|Đồng bộ dữ liệu giữa nhiều bản.|Xóa nhầm có thể được nhân sang máy dự phòng.
Connection pool|Tập kết nối được tái sử dụng cho nhiều yêu cầu.|Chờ kết nối quá lâu có thể khiến yêu cầu hết hạn.
Deadlock|Các giao dịch chờ lẫn nhau theo vòng.|Khác với chờ một giao dịch đang thực hiện.
P95|Phân vị 95 của tập số đo.|Trong phòng học, sắp tăng dần rồi lấy vị trí làm tròn lên của 0,95 nhân số mẫu.
SLI / SLO / SLA|Chỉ số đo, mục tiêu nội bộ và cam kết dịch vụ.|Đo tỷ lệ thành công rồi so với mục tiêu trong cùng cửa sổ.
Trace / Span|Dấu vết toàn yêu cầu và một phần công việc trong đó.|Đo riêng thời gian từ API đến DB.
#Tự động hóa và cloud|ops-auto|Tự động hóa
Inventory|Danh sách máy và nhóm máy cho Ansible.|Nhóm web gồm web01 và web02.
Playbook|Kịch bản khai báo tác vụ Ansible bằng YAML.|Đặt dịch vụ nginx chạy và tự khởi động.
Idempotence|Lặp thao tác vẫn giữ trạng thái đích sau khi đã đạt yêu cầu.|Áp dụng lần hai phải kiểm tra changed=0 trong bài.
CI/CD|Tích hợp, kiểm thử và chuyển giao hoặc triển khai liên tục.|CI có thể dừng bản dựng trước khi vào hệ thống.
Rollback|Quay về bản phát hành trước.|Kiểm tra tương thích dữ liệu trước khi quay phiên bản.
IaC / Terraform|Quản trị hạ tầng bằng cấu hình có thể lưu phiên bản.|Xem plan trước khi apply.
IAM / RBAC|Quản trị danh tính, quyền truy cập và cấp quyền theo vai trò.|Người xem trạng thái không cần toàn quyền quản trị.
VPC / VNet|Mạng ảo riêng trong môi trường cloud.|Chia subnet rồi định tuyến vào hệ thống nội bộ qua VPN.
Security Group / NSG|Nhóm luật lọc lưu lượng trong AWS hoặc Azure với ngữ nghĩa riêng từng hãng.|Cần kiểm tra luật mạng và quyền đọc tài nguyên độc lập.`;
const $=id=>document.getElementById(id);
const clean=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const groups=[];
let selected=-1;
for(const line of data.split('\n')){
 const [a,b,c]=line.split('|');
 if(a.startsWith('#'))groups.push({key:a.slice(1),id:b,lab:c,terms:[]});
 else groups.at(-1).terms.push({a,b,c,words:clean(line)})
}
const count=groups.reduce((s,g)=>s+g.terms.length,0);
function render(){
 const query=clean($('query').value).split(' ').filter(Boolean);
 let total=0;
 $('entries').innerHTML=groups.map((g,i)=>{
  if(selected>=0&&selected!==i)return '';
  const phrase=query.join(' ');
  const hits=g.terms.filter(t=>t.words.includes(phrase)||clean(g.key).includes(phrase));
  total+=hits.length;
  if(!hits.length)return '';
  return `<section class="box"><div class="group"><h2>${g.key}</h2><a href="${g.id.startsWith('ops-')?'van-hanh.html#'+g.id.slice(4):'xuong-mang.html#lab-'+g.id}">Mở bài ${g.lab} →</a></div>${hits.map(t=>`<article class="entry"><strong>${t.a}</strong><p>${t.b}</p><p><small>Ví dụ và dấu hiệu</small>${t.c}</p></article>`).join('')}</section>`
 }).join('')||'<div id="emptyGloss" class="box">Chưa thấy thuật ngữ trong nhóm này. Hãy xóa lọc hoặc dùng tên viết tắt.</div>';
 $('total').textContent=total+' / '+count+' mục';
 for(const b of $('groups').children)b.setAttribute('aria-pressed',+b.dataset.group===selected)
}
$('groups').innerHTML=[{key:'Tất cả'},...groups].map((g,i)=>`<button data-group="${i-1}">${g.key}<small>${g.terms?.length||count}</small></button>`).join('');
$('groups').onclick=e=>{const btn=e.target.closest('button');if(btn){selected=+btn.dataset.group;render()}};
$('query').oninput=()=>{render();window.scrollTo(0,0)};
$('resetQ').onclick=()=>{selected=-1;$('query').value='';render();scrollTo(0,0);$('query').focus()};
$('topBtn').onclick=()=>scrollTo(0,0);
render()
})();
