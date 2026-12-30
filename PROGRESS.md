# Tiến độ phòng thực hành

## Giai đoạn 1 · Đã kiểm tra

1. Liên kết từ A mở đúng ánh xạ 62001 của A, kể cả chiều về.
2. Lượt accept và recv của B hiển thị đúng đầu xa sau PAT.
3. TLS 1.3 chọn ALPN trong EncryptedExtensions.
4. Danh sách tài nguyên và biểu đồ cùng dựa trên trạng thái HTML, kể cả 503 và cache.
5. Điểm HTTPS dựa trên đường đi thực tới LB, gồm DC01 và DNS.
6. C01 báo trước khi chuyển ví dụ HTTP/1.1 sang h2.
7. TCP thuần dùng 9000, HTTPS dùng 443 rồi tới ClientHello.
8. ACK của hai chiều có nhãn độc lập.
9. Phân loại loopback, broadcast giới hạn và multicast riêng.
10. Cửa sổ có ba thanh trượt và biểu đồ riêng.
11. Mỗi bài cơ bản và chuyên sâu có bài đối chiếu. C01, C04, C10 và mô phỏng chuyên sâu giữ bước trên URL. Liên kết mở rộng lưu tối đa bốn điểm trở về.
12. Các bài cần Python có liên kết ZIP và giải thích localhost.
13. Ca Quán Mây ở C14 chấm 10 dữ kiện và nhận định.

Chạy `node tests/chuyen-sau.cjs`, `node tests/lien-phong.cjs`, `python -B lab/kiem_tra.py`. Kiểm tra giao diện bằng Chrome với playwright-core và `node tests/trinh-duyet.cjs`.

## Giai đoạn 2 · Đã kiểm tra

Chín mảng học nghề, 27 tình huống với 108 bước, chín bàn thử và lộ trình 16 tuần. Có liên kết sang lab, nguồn đọc và kiểm tra tiến độ ở máy người học. Chạy `node tests/hoc-nghe.cjs` với Chrome và playwright-core.

## Giai đoạn 3 · Đã kiểm tra

Đồ án Quán Mây có 17 nút, 12 ca, 36 phương án. Thử ca sai, hoàn tác, sửa, so log, nộp bằng chứng và tải biên bản. Bộ chấm yêu cầu ít nhất 8/10, đúng cả 3a và 3b trước sửa, cùng kết quả sau sửa ở mục 5. Kiểm tra dữ liệu với `node tests/do-an.cjs --model` hoặc cả trình duyệt với `node tests/do-an.cjs`. Các bộ kiểm thử trình duyệt nhận URL thư mục có dấu / cuối làm đối số tùy chọn.

## Kiểm tra lại tiến độ và các liên kết

- `node tests/tien-do.cjs` mở hai tab trong cùng phiên Chrome tạm. Kiểm tra lưu đồng thời, bỏ dấu tuần, điểm cao nhất, điểm cũ, biên bản thiếu dữ kiện và chế độ không thể ghi vào bộ nhớ trình duyệt.
- `node tests/trinh-duyet.cjs` kiểm tra điểm sau khi sửa câu trả lời, vai trò máy A ở S05, mốc kết thúc của tab 2 và chiều phản hồi từ S10 sang S11.
- S11 có thêm tình huống riêng cho phản hồi lỗi. 12 bài chuyên sâu hiện gồm 50 tình huống với 317 bước.

Mô phỏng dùng dữ liệu giả và một lỗi gốc mỗi ca. Trạng thái đánh dấu và điểm đạt được lưu cục bộ khi trình duyệt cho phép. Chấm điểm phục vụ tự học. Mốc thời gian DNS, xử lý log và diễn tập khôi phục độc lập nhau.
