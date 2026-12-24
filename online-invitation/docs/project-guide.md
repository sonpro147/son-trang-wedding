# Khắc Sơn & Huyền Trang — thiệp cưới

## Xem trên máy

Trong thư mục `online-invitation`, chạy `node tools/admin-server.mjs`. Giữ cửa sổ chạy máy chủ trong lúc xem.

- [Mở thiệp từ phong bì](http://127.0.0.1:4173/)
- [Xem thẳng phần nghi lễ](http://127.0.0.1:4173/index.html?preview=local#details)
- [Mở quản trị](http://127.0.0.1:4173/admin.html)

Bấm **Lưu vào project** để ghi `site/data/default-content.json`. Tải lại tab thiệp để thấy nội dung mới. Trang quản trị chỉ lưu trên máy. Khi đã duyệt bản cuối, gom thay đổi vào một lần cập nhật GitHub Pages. [Link công khai](https://sonpro147.github.io/son-trang-wedding/) dùng Jekyll đọc cùng mẫu HTML.

## Ảnh và nhạc

- Ảnh trang đầu thay cho tranh áo dài sau khi mở phong bì. Nên dùng ảnh dọc 4:5, chẳng hạn 1200 × 1500 px, để khuôn mặt trong vùng giữa ảnh.
- Album tự ẩn trên trang công khai nếu chưa có ảnh. Bản local có thể hiện 4 ảnh minh họa. Tải ảnh thật và lưu để thay toàn bộ ảnh mẫu. Chỉnh thứ tự bằng các nút mũi tên trong quản trị.
- Mỗi nhóm đủ 6 ảnh gồm 1 ảnh dọc dài, 2 ảnh vuông, 1 ảnh ngang 3:2 và 2 ảnh dọc 4:5. Ảnh thu nhỏ có thể bị cắt ở mép. Chạm vào ảnh để xem trọn khung, vuốt hoặc dùng phím mũi tên để đổi ảnh.
- Nhạc mặc định là `assets/thang-gieng.mp3`. Khách chọn nghe hoặc tắt trước khi mở phong bì. Khi đang đọc, dùng nút nốt nhạc. Mở thẳng một mục qua đường dẫn có dấu # sẽ không tự phát nhạc.
- Tải tệp lên từ trang quản trị để lưu trong `site/assets/uploads/`. Xóa đường dẫn nhạc và lưu để ẩn các nút nhạc.

## Trước khi gửi khách

- Kiểm tra dòng ngày ở bìa và ngày cưới trong quản trị. Lịch tháng, tệp lịch và đếm ngược dùng ngày cưới. Bộ đếm kết thúc lúc 0 giờ theo giờ Việt Nam.
- Nhập giờ và ngày theo mẫu `06h00 · 17/01/2027`. Xếp các lễ cùng ngày, cùng ngày âm lịch cạnh nhau để dùng chung tiêu đề ngày. Tệp lịch lưu ngày cưới và liệt kê các buổi lễ của riêng ngày đó.
- Kiểm tra lại hai điểm đến trên Google Maps. Khi địa chỉ buổi lễ khớp địa chỉ trong mục bản đồ, nút chỉ đường ưu tiên liên kết đã nhập. Nếu thiếu liên kết, nút mở tìm kiếm theo từ khóa hoặc địa chỉ.
- Trên máy, [sổ lời chúc](http://127.0.0.1:4173/#wishes) nhận tên và lời chúc trực tiếp, có thể sửa và xóa trong [quản trị](admin-setup.md). Phần nhận lời chúc trên GitHub Pages đang tạm đóng.
- Thiệp chỉ hiển thị hộp quà nếu đã có mã QR. Ảnh, tệp nhạc, mã QR và lời chúc có trong các tệp đẩy lên kho công khai đều có thể được truy cập công khai.
