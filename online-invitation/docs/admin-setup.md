# Dùng trình quản lý thiệp trên máy

Trình quản lý không dùng tài khoản hay dịch vụ lưu trữ bên ngoài. Một server Node.js nhỏ chỉ nghe ở `127.0.0.1`; nội dung được ghi vào `site/data/default-content.json`, ảnh và nhạc nằm trong `site/assets/uploads/`.

## Mở trang quản trị

1. Cài Node.js 18 trở lên nếu máy chưa có.
2. Mở terminal tại thư mục `online-invitation`.
3. Chạy:

   ```powershell
   node tools/admin-server.mjs
   ```

4. Mở `http://127.0.0.1:4173/admin.html`.
5. Sửa nội dung, tải ảnh/nhạc, bấm **Lưu vào project**, rồi chọn **Xem bản local**.
6. Khi xong, dừng server bằng `Ctrl+C`.

## Quản lý lời chúc

- Trên [thiệp local](http://127.0.0.1:4173/#wishes), nhập tên và lời chúc. Tin vừa gửi xuất hiện đầu sổ cùng giờ Việt Nam. Các cửa sổ đang xem sổ tự cập nhật sau khoảng 5 giây.
- Trong [Sổ lời chúc](http://127.0.0.1:4173/admin.html#guestbook), chọn **Sửa** rồi **Lưu lời chúc** hoặc chọn **Xóa** và xác nhận. Có thể thêm lời chúc thủ công. Các thay đổi này lưu ngay và độc lập với nút **Lưu vào project**.
- Tệp `.local/wishes.json` nằm ngoài thư mục trang web và được Git bỏ qua. Sao lưu riêng tệp này để giữ lời chúc.
- Thiệp trên GitHub Pages tạm đóng nhận lời chúc khi `rsvp.apiUrl` trống. Để mở lại, cần một dịch vụ HTTPS nhận và đọc lời chúc. Máy chủ có thể mở thêm cổng dành cho khách qua biến môi trường `WEDDING_GUEST_PORT`. Chỉ chuyển tiếp đường dẫn `/api/wishes` trên cổng này qua HTTPS. Cổng quản trị 4173 chỉ dùng trên máy.

Không có nút đẩy lên GitHub trong trang quản trị. Lúc thiệp đã ổn, hãy gom các file đã sửa vào một commit rồi push theo quy trình GitHub Pages của project.

## Lưu ý

- Ảnh và nhạc được lưu trong chính project để GitHub Pages phục vụ cùng trang.
- Mỗi tệp tải lên cần nhỏ hơn 25 MB. Hỗ trợ JPG, PNG, WebP, MP3, OGG, WAV và M4A.
- Nếu trình duyệt báo không kết nối, kiểm tra terminal vẫn đang chạy `admin-server.mjs`.
- Trình quản lý chỉ bind vào loopback (`127.0.0.1`); API ghi file từ chối request đến từ website khác.
