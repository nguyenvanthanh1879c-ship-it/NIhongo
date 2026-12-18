# Nihongo Quest — MySQL V4

## Chạy website (Windows / XAMPP)

1. Đóng các cửa sổ Node/Vite của V3. Giải nén V4 vào thư mục mới.
2. Bật MySQL trong XAMPP (Apache cần bật nếu dùng phpMyAdmin). Giữ nguyên database `nihongo_quest` đang có.
3. Nếu chưa có database, nhập **backend/database/schema.sql** bằng phpMyAdmin **một lần trên database mới**. Không nhập lại file `nihongo_quest_full_dump.sql` vào database đang dùng vì dump có lệnh DROP TABLE.
4. Chạy `Chay_Web_Tieng_Nhat.bat`. Mặc định MySQL localhost:3306, root, không mật khẩu. Nếu cấu hình khác, sửa `backend/.env` sau khi file được tạo. Không chia sẻ file .env.
5. Mở http://localhost:5183/#home. Kiểm tra chữ MySQL V4 ở cuối menu. API health: http://localhost:5183/api/health phải có `databaseConnected: true`.
6. Đăng xuất phiên V3 và đăng nhập lại nếu cần. V4 không cho đăng nhập demo cục bộ; hãy đăng ký tài khoản thật bằng biểu mẫu website.

## Kiểm tra bằng phpMyAdmin

Mở http://localhost/phpmyadmin/ → nihongo_quest → users → Browse. Đăng ký tài khoản mới trên website, tải lại bảng: sẽ thấy dòng mới. Đổi tên, trình độ, ảnh đại diện, mục tiêu trong Trang cá nhân; tải lại bảng users. Mật khẩu lưu dạng bcrypt, không hiện nguyên văn. Đổi mật khẩu qua tab Bảo mật. Email hiện chỉ đọc trong hồ sơ.

## Tài khoản quản trị

Đăng ký một tài khoản riêng dành cho quản trị trên website. Trong VS Code mở thư mục dự án V4, mở Terminal:

```bat
cd backend
npm run grant-admin -- ten_tai_khoan_admin_cua_ban
```

Lệnh này chỉ chạy trong terminal của người quản lý server, không có nút tự nâng quyền trên trình duyệt. Đăng xuất rồi đăng nhập lại. Menu Quản trị xuất hiện. Thêm/sửa/xóa từ vựng, Kanji trên website; kiểm tra bảng vocabulary, example_sentences, kanji, kanji_compounds trong phpMyAdmin. Xóa từ/Kanji sẽ xóa cả các ví dụ/từ ghép phụ thuộc theo FK. Form từ vựng chỉnh sửa câu ví dụ đầu tiên; các câu ví dụ khác được giữ lại.

## Kiểm thử tự động trên máy có MySQL (không bắt buộc)

Bật cả hai server và MySQL. Trong terminal thư mục backend chạy `npm run test:mysql`. Script tạo tài khoản và học liệu thử nghiệm ngẫu nhiên, gọi API, đối chiếu từng thay đổi trực tiếp MySQL, thử chặn quyền học viên, rồi dọn các bản ghi thử nghiệm do script tạo. Không chạy trên hệ thống đang phục vụ người dùng thật. Đây là phép thử bổ sung, chưa chạy được trong môi trường tạo ZIP.

## Phạm vi V4

- Đăng ký, đăng nhập, cập nhật hồ sơ, đổi mật khẩu thật và CRUD từ vựng/Kanji đi qua REST API tới MySQL. Không báo lưu thành công nếu máy chủ từ chối.
- Từ điển, Kanji, từ vựng hôm nay, Flashcard và trắc nghiệm tải dữ liệu từ MySQL khi kết nối. Khách ngoại tuyến có thể đọc học liệu mẫu; không có quyền ghi.
- LocalStorage vẫn lưu JWT/cache phiên và XP, lịch sử, kết quả luyện tập. Mini-game còn dùng bộ câu hỏi riêng; chưa đồng bộ toàn bộ tiến độ học giữa các thiết bị.
- Không đổi schema, không xóa bảng cũ, không tự nhập dump hay chuyển dữ liệu cục bộ V3 sang MySQL.
- Báo cáo/đề cương trong docs là bản V3 lưu tham khảo; nội dung mô tả CRUD cần cập nhật theo V4 nếu dùng để nộp.

## Kiểm tra tại môi trường đóng gói

Kho npm không truy cập được (DNS EAI_AGAIN), không có MySQL server. Kiểm tra cú pháp TypeScript/JavaScript và luồng API bằng mô phỏng; chưa xác nhận npm build hoặc kết nối MySQL thật.
