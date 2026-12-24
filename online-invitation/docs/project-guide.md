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
- Thiệp phát lặp tệp `assets/young-and-beautiful.mp3`. Khách chọn nghe hoặc tắt trước khi mở phong bì. Khi mở thiệp hoặc bật lại nhạc, thiệp chờ 1,5 giây rồi tăng dần âm lượng trong 3 giây. Khi bấm tắt, nhạc nhỏ dần trong 0,5 giây rồi tạm dừng. Mở thẳng một mục qua đường dẫn có dấu # sẽ không tự phát nhạc.
- Tải tệp lên từ trang quản trị để lưu trong `site/assets/uploads/`. Xóa đường dẫn nhạc và lưu để ẩn các nút nhạc.

## Trước khi gửi khách

- Kiểm tra dòng ngày ở bìa và ngày cưới trong quản trị. Lịch tháng và đếm ngược dùng ngày cưới. Bộ đếm kết thúc lúc 0 giờ theo giờ Việt Nam.
- Nhập giờ và ngày theo mẫu `06h00 · 17/01/2027`. Xếp các lễ cùng ngày, cùng ngày âm lịch cạnh nhau để dùng chung tiêu đề ngày. Lịch đánh dấu ngày cưới bằng tim đỏ.
- Kiểm tra cả hai nút ở mục **Chỉ đường**. Bản đồ nhúng dùng tọa độ. Nút chỉ đường ưu tiên liên kết bản đồ đã nhập. Nếu thiếu liên kết, nút mở tìm kiếm theo từ khóa hoặc địa chỉ.
- [Đối chiếu hai mã QR](admin-setup.md) trước khi gửi khách. Ảnh, nhạc và mã QR đẩy lên kho công khai đều có thể được truy cập công khai.
- Sau khi mở thiệp hoặc thao tác trên trang, thiệp tự cuộn sau 4 giây nghỉ. Thanh điều hướng cho phép bật và tắt chế độ này. Thiệp tạm dừng khi xem ảnh lớn, bản đồ mở rộng hoặc hộp quà. Chế độ giảm chuyển động trên thiết bị sẽ tắt tự cuộn mặc định.
