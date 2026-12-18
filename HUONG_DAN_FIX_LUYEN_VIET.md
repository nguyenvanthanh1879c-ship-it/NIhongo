# V5 – Sửa chấm luyện viết
Dừng V4, giải nén V5, bật MySQL, chạy Chay_Web_Tieng_Nhat.bat. Mở http://localhost:5183, kiểm tra chữ MySQL V5 ở menu.
Không cần nhập lại SQL. Giữ cấu hình backend/.env của bản đang dùng nếu đã thay đổi.
Khung luyện viết dùng SVG và pointer events. Chấm số nét, độ dài, vị trí đầu/cuối, sai lệch hình dạng theo thứ tự, hướng. Không cộng XP khi sai hoặc thiếu mẫu. Mỗi lần mở khung chỉ thưởng một lần. Mẫu nội bộ cho 13 chữ cơ bản; chữ đơn khác tải SVG KanjiVG (Ulrich Apel và contributors, CC BY-SA 3.0, https://github.com/KanjiVG/kanjivg). Cần Internet cho các mẫu này. Chữ ghép nhiều ký tự chưa hỗ trợ chấm; không báo đúng giả. Đây là đối chiếu nét mẫu, không phải OCR nhận dạng mọi kiểu chữ viết tay. Ngưỡng cần hiệu chỉnh với người học thực tế.
Đã chạy 8 kiểm thử logic chấm nét tổng hợp và kiểm tra cú pháp TS; chưa chạy Vite/MySQL hoặc kiểm thử tải mẫu từ GitHub trong môi trường hiện tại.
