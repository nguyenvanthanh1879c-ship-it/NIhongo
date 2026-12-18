> **MySQL V4:** Hướng dẫn hiện hành: [HUONG_DAN_MYSQL_V4.md](HUONG_DAN_MYSQL_V4.md). Phần bên dưới là nội dung tham khảo từ phiên bản trước.

# Nihongo Quest – Japanese Minimal V3

## 1. Chạy trên Windows

1. Giải nén ZIP vào một thư mục riêng. Không chép đè lên dự án cũ khi chưa sao lưu.
2. Cài Node.js 22.12 trở lên (khuyến nghị bản LTS tương thích), có npm. Cần internet cho lần cài thư viện đầu tiên.
3. Bấm đúp `Chay_Web_Tieng_Nhat.bat`.
4. Mở http://localhost:5183 nếu trình duyệt chưa tự mở. API: http://localhost:5013/api/health.
5. Giữ hai cửa sổ terminal đang chạy. Dừng bằng Ctrl+C hoặc đóng cửa sổ.

## 2. Kết nối MySQL/XAMPP

- Bật MySQL trong XAMPP. Với cơ sở dữ liệu mới, import `backend/database/schema.sql` bằng phpMyAdmin/MySQL Workbench.
- Nếu đã có database `nihongo_quest`, có thể dùng lại database hiện tại. Không cần import đè.
- File `backend/database/nihongo_quest_full_dump.sql` là bản sao lưu gốc đã chuyển từ UTF-16 sang UTF-8 và thêm lệnh chọn database. Nó chứa lệnh DROP TABLE và dữ liệu tài khoản cũ. **Chỉ import khi muốn khôi phục bản sao lưu, sau khi sao lưu database hiện tại. Không đưa lên hosting công khai.**
- File `.env` cũ không được đưa vào ZIP. BAT tự tạo `backend/.env` từ `.env.example` với JWT secret ngẫu nhiên. Mặc định dùng root, mật khẩu trống (XAMPP). Sửa DB_HOST, DB_USER, DB_PASSWORD, DB_PORT trong `.env` nếu cấu hình của bạn khác.
- Khi dùng máy chủ API ở địa chỉ khác, tạo `frontend/.env` từ `.env.example` và đổi VITE_API_URL. Không đưa mật khẩu vào frontend.
- Khi MySQL chưa kết nối được, các bài học có thể dùng dữ liệu demo; đăng ký/đổi mật khẩu thật cần MySQL.

## 3. Chạy thủ công trong VS Code

Mở thư mục `Nihongo_Quest_Minimal_V3`, sau đó mở hai terminal riêng:

Terminal 1 (sau khi tạo backend/.env theo hướng dẫn):

```sh
cd backend
npm ci
npm start
```

Terminal 2:

```sh
cd frontend
npm ci
npm run dev -- --strictPort
```

Build frontend: `cd frontend`, `npm ci`, `npm run build`. Thư mục dist được tạo sau khi build. ZIP không chứa dist cũ hoặc node_modules.

## 4. Giao diện mới – Japanese Minimal V3

- Trang chủ nền màu giấy, minh họa Phú Sĩ và hoa anh đào bằng SVG có sẵn trong `frontend/public/images`; không phụ thuộc URL ảnh bên ngoài.
- Menu được chia theo nhóm học, luyện tập, công cụ và tài khoản. Không còn trang Sổ tay hoặc nút lưu vào Sổ tay. Bảng SQL cũ được giữ nguyên để không mất dữ liệu.
- Trang cá nhân có ảnh đại diện lựa chọn, thông tin tài khoản, mục tiêu ôn từ mỗi ngày, tiến độ, kết quả trắc nghiệm và lịch sử học. Đổi mật khẩu sử dụng API thật.
- Lịch sử và thống kê được tính từ sự kiện thực tế, lưu riêng theo tài khoản/khách trong LocalStorage. Điểm XP cũ được dùng làm điểm khởi đầu; XP tăng thêm được lưu trên trình duyệt. Không đồng bộ giữa các thiết bị.
- Các trang chữ cái, Kanji, ngữ pháp, từ điển, dịch thuật, Flashcard, trắc nghiệm, Mini-game và Admin vẫn có mặt. Flashcard không tự chuyển sang dữ liệu cấp độ khác khi bộ lọc không có kết quả.
- Phân quyền và schema MySQL gốc được bảo toàn. Quản trị cục bộ và dữ liệu demo vẫn là tính năng thử nghiệm của dự án gốc, không dùng cho triển khai công khai.

## 5. Kiểm tra và giới hạn

Kiểm tra V3 bằng trình biên dịch TypeScript ở chế độ kiểm tra cú pháp và bản xem trước React/Tailwind ngoại tuyến trên Chromium (biểu tượng thay thế, dữ liệu demo). Đã mở các trang, đăng nhập demo, hoàn thành bài trắc nghiệm, kiểm tra hồ sơ, nút đóng thông báo và đăng xuất trên máy tính/điện thoại. Chưa xác nhận npm ci, build Vite hoặc MySQL thực tế; cần kiểm thử trên máy sử dụng.

Nếu lỗi `Failed to resolve import ../services/api`, kiểm tra `frontend/src/services/api.ts` có tồn tại (file có sẵn trong ZIP này). Tắt các terminal dự án cũ, giải nén ZIP vào thư mục mới, chạy BAT của thư mục mới. Nếu cổng 5183/5013 bị chiếm, dừng server cũ trước. Không xóa database để sửa lỗi frontend.

Các file trong docs đã cập nhật theo bản V3, gồm đề cương, báo cáo và sơ đồ Use Case có thể chỉnh sửa bằng diagrams.net. Không dùng tài khoản demo hoặc dump dữ liệu trên website public.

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
