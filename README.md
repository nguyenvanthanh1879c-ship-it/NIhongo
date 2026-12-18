> **MySQL V4:** Hướng dẫn hiện hành: [HUONG_DAN_MYSQL_V4.md](HUONG_DAN_MYSQL_V4.md). Phần bên dưới là nội dung tham khảo từ phiên bản trước.

# Nihongo Quest – Japanese Minimal V3

Website học tiếng Nhật (React + TypeScript, Node.js/Express, MySQL).

## Chạy nhanh

1. Giải nén vào thư mục mới, dừng server bản cũ.
2. Cài Node.js 22.12+ và npm. Bật MySQL trong XAMPP; nếu database chưa có, import `backend/database/schema.sql`.
3. Chạy `Chay_Web_Tieng_Nhat.bat`.
4. Mở http://localhost:5183.

Xem [HUONG_DAN_CHAY.md](HUONG_DAN_CHAY.md) để biết cấu hình MySQL, thay đổi giao diện, các kiểm tra và giới hạn.

## Thay đổi chính

- Giao diện tối giản Nhật Bản, banner SVG cục bộ, menu nhóm chức năng.
- Bỏ trang Sổ tay; giữ schema cũ tránh mất dữ liệu.
- Hồ sơ học tập có mục tiêu, lịch sử, kết quả quiz và tiến độ Flashcard dựa trên thao tác thật. Lịch sử lưu riêng theo tài khoản trên trình duyệt; chưa đồng bộ MySQL.
- Giữ các chức năng học tập, tra cứu và quản trị sẵn có.

Bản đồ án phát triển cục bộ, chưa phải sản phẩm production. Bản build Vite/MySQL cần được kiểm thử lại trên máy sử dụng.

## Nhận biết đúng phiên bản V3

- Chạy BAT trong thư mục mới; chỉ mở trình duyệt khi xác nhận đúng bản V3. Địa chỉ: http://localhost:5183/#home. Góc dưới menu ghi Minimal V3. Cổng API riêng: 5013.
- Không xóa database. Nếu MySQL dùng cấu hình riêng, sao chép backend/.env cũ vào bản mới trước khi chạy (BAT đặt lại PORT/CORS cho bản mới).
- V3 giữ nguyên cổng 5183 như V2 để duy trì dữ liệu trên cùng trình duyệt. Dữ liệu từ bản dùng cổng 5173 không tự chuyển sang.

## Sửa lỗi V3

- Nút Đăng xuất ở thanh đầu trang và vùng hồ sơ; về trang chủ, xóa phiên cục bộ.
- Thông báo dùng React Portal, ID riêng, tối đa ba mục, đóng từng mục/đóng tất cả, tự ẩn sau 4 giây.
- Giao diện nền kem ấm, đỏ trầm, khung bo mềm, đổ bóng nhẹ.
- Ngừng cung cấp API thao tác với bảng user_notebook; giữ schema cũ để không mất dữ liệu.
- Kiểm tra bản xem trước V3: 26 file TS/TSX, import tương đối, cú pháp JS backend; 12 trang chức năng, quiz demo, đóng từng thông báo, đóng tất cả, tự ẩn, đăng xuất, màn hình 390px. Chưa kiểm thử npm/Vite/MySQL thực tế.
