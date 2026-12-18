# TỔNG HỢP & RÀ SOÁT LOGIC NGHIỆP VỤ — NIHONGO QUEST

> **Ngày rà soát:** 18/12/2026  
> **Kiến trúc hiện tại:** React + Vite + TypeScript (Cloudflare Pages) ↔ Node.js + Express (Render) ↔ PostgreSQL (Supabase)  
> **Production URLs:**
> - Frontend: https://nihongo-quest-e0c.pages.dev
> - Backend API: https://nihongo-quest-api.onrender.com
> - GitHub Repo: https://github.com/nguyenvanthanh1879c-ship-it/NIhongo

---

## 1. Kiến trúc tổng thể & Mô hình dữ liệu (12 bảng Supabase)

Hệ thống quản lý học tiếng Nhật theo mô hình **Full-Stack tách biệt Frontend / Backend** với 12 bảng trong schema `public` (tất cả đều đã bật **Row Level Security - RLS**):

| Nhóm nghiệp vụ | Bảng dữ liệu | Vai trò chính |
|---|---|---|
| **Tài khoản & Phân quyền** | `users` | Lưu thông tin tài khoản, `role` (`user`/`admin`), `jlpt_level` (`N5`–`N1`), `xp`, `streak`, `last_active_date`, `daily_goal_words`, `avatar` |
| **Từ điển & Ví dụ** | `vocabulary`, `example_sentences` | Kho từ vựng tiếng Nhật (Kanji, Hiragana, Romaji, Hán Việt, loại từ, nghĩa, cấp độ JLPT, chủ đề) và câu ví dụ (quan hệ 1-N, `ON DELETE CASCADE`) |
| **Hán tự Kanji** | `kanji`, `kanji_compounds` | Kho chữ Kanji (âm On/Kun, Hán Việt, nghĩa, số nét, bộ thủ, JLPT) và từ ghép liên quan (1-N, `ON DELETE CASCADE`) |
| **Ngữ pháp** | `grammar_lessons`, `grammar_examples`, `grammar_exercises` | Bài học ngữ pháp theo JLPT, câu ví dụ và câu hỏi trắc nghiệm 4 đáp án (`A`/`B`/`C`/`D`) kèm giải thích |
| **Sổ tay & SRS** | `user_notebook` | Sổ tay cá nhân (`UNIQUE(user_id, item_type, item_id)`), lưu trạng thái học (`new`, `hard`, `learning`, `memorized`), `review_count`, `next_review_at`, `notes` |
| **Gamification** | `achievements`, `user_achievements`, `study_sessions` | Danh sách huy hiệu, huy hiệu đã mở khóa của user (`UNIQUE(user_id, achievement_id)`), và lịch sử phiên học/chơi game |

---

## 2. Chi tiết Logic Nghiệp vụ theo từng Phân hệ

### 2.1. Xác thực, Phân quyền (RBAC) & Bảo mật
- **Đăng ký (`POST /api/auth/register`)**:
  - Validation (`auth.validation.js`): `username` 3–50 ký tự, `email` hợp lệ ≤ 100 ký tự (tự chuẩn hóa lowercase), `password` ≥ 6 ký tự và ≤ 72 byte (giới hạn bcrypt), `jlpt_level` thuộc `N5`–`N1`.
  - Kiểm tra trùng `username` hoặc `email` trước khi tạo.
  - Mã hóa mật khẩu bằng `bcryptjs` (`salt = 10`).
  - Thực thi trong **Transaction**: tạo user với mặc định `role = 'user'`, `xp = 50`, `streak = 1`, `last_active_date = CURRENT_DATE`, đồng thời mở khóa ngay huy hiệu `FIRST_STEP`.
  - Cấp JWT token (`JWT_EXPIRES_IN = 7d`).
- **Đăng nhập (`POST /api/auth/login`) & Tính Streak**:
  - Chấp nhận đăng nhập bằng `username` hoặc `email` (`emailOrUsername`).
  - Tính số ngày kể từ lần hoạt động gần nhất ngay trên PostgreSQL: `(CURRENT_DATE - last_active_date)`.
    - `diffDays === null`: cập nhật `last_active_date = CURRENT_DATE`.
    - `diffDays === 1`: tăng `streak += 1` và cập nhật `last_active_date = CURRENT_DATE`.
    - `diffDays > 1`: reset `streak = 1` và cập nhật `last_active_date = CURRENT_DATE`.
    - `diffDays === 0`: giữ nguyên `streak` trong ngày.
- **Xác thực & Phân quyền (`auth.middleware.js`, `role.middleware.js`)**:
  - Mỗi request có token đều được `jwt.verify` **và truy vấn lại bảng `users`** để đảm bảo tài khoản chưa bị xóa và `role` luôn cập nhật theo thời gian thực.
  - Toàn bộ route `/api/admin/*` yêu cầu cả `authenticateToken` và `requireAdmin` (`req.user.role === 'admin'`).
- **Chống spam / Rate Limiting (`rateLimit.middleware.js`)**:
  - `authRateLimiter`: tối đa **15 request / 15 phút** theo IP cho `/login` và `/register`.
  - `xpRateLimiter`: tối đa **30 request / phút** theo `user.id` cho `POST /api/user/xp`.
  - Trả HTTP `429` kèm header `Retry-After`.
- **Quản lý Hồ sơ & Mật khẩu (`PUT /api/user/profile`, `PUT /api/user/password`)**:
  - Đổi `username` kiểm tra trùng với user khác (`id != $2`).
  - `daily_goal_words` giới hạn an toàn trong khoảng `1..100`.
  - `avatar` chỉ chấp nhận danh sách whitelist (`default_avatar.png`, `/images/avatar-fuji.svg`, `/images/avatar-sakura.svg`, `/images/avatar-wave.svg`).
  - Đổi mật khẩu bắt buộc đối chiếu `currentPassword` qua `bcrypt.compare` trước khi cập nhật hash mới.

---

### 2.2. Học tập Nội dung (Từ điển, Kanji, Ngữ pháp, Bảng chữ cái, Dịch thuật)
- **Từ điển (`GET /api/dictionary/words`, `/words/:id`, `/topics`)**:
  - Tìm kiếm không phân biệt hoa thường (`ILIKE`) đồng thời trên 5 trường: `word` (Kanji/Kana), `reading`, `romaji`, `meaning`, `han_viet`.
  - Lọc theo `jlpt` (`N5`–`N1`) và `topic`.
  - Phân trang an toàn: `limit` giới hạn `1..100`, `page >= 1`.
  - Tự động gom câu ví dụ (`example_sentences`) theo `ANY($1::int[])` để tránh lỗi N+1 query.
- **Hán tự Kanji (`GET /api/kanji`, `/kanji/:id`) & Chấm nét luyện viết (`strokeGrader.ts`)**:
  - Tìm kiếm Kanji theo ký tự, âm On, âm Kun, Hán Việt, nghĩa; sắp xếp theo `stroke_count ASC, id ASC` và kèm danh sách `kanji_compounds`.
  - **Thuật toán chấm điểm luyện viết Kanji (Frontend)**:
    1. Kiểm tra đúng tổng số nét (`actual.length === expected.length`).
    2. Kiểm tra tỷ lệ độ dài từng nét: `0.55 <= la / lb <= 1.65`.
    3. Resample mỗi nét về đúng **32 điểm cách đều** (`resample(s, 32)`).
    4. Kiểm tra sai số điểm đầu và điểm cuối (chống viết ngược chiều nét): khoảng cách `<= 12`.
    5. Kiểm tra sai số hình dạng: sai số trung bình `<= 8` và sai số cực đại `<= 19`.
- **Ngữ pháp (`GET /api/grammar`, `/grammar/:id`)**:
  - Lọc theo cấp độ `jlpt` và từ khóa tìm kiếm trên `title`, `structure`, `explanation`.
  - Chi tiết bài học trả về đầy đủ `examples` và `exercises`.
- **Flashcards & Sổ tay cá nhân (`GET/POST/DELETE /api/user/notebook`)**:
  - Lưu từ vào sổ tay theo cơ chế **UPSERT** (`ON CONFLICT (user_id, item_type, item_id) DO UPDATE`): cập nhật `status`, `notes`, `updated_at` và tăng `review_count + 1`.
  - Xóa mục trong sổ tay luôn ràng buộc `WHERE id = $1 AND user_id = $2` (chống IDOR — user không thể xóa sổ tay của người khác).
- **Dịch thuật & Giao tiếp (`TranslatePage.tsx`)**:
  - Kho mẫu câu giao tiếp thực tế chia 5 tình huống (Chào hỏi, Ăn uống, Mua sắm, Đi lại, Khẩn cấp) kèm phát âm Web Speech API (`ja-JP`).

---

### 2.3. Gamification (XP, Level, Nhiệm vụ, Bảng xếp hạng, Huy hiệu)
- **Hệ thống XP & Cấp độ**:
  - Quy tắc lên cấp (Frontend `GamificationContext.tsx`): mỗi **100 XP = 1 cấp độ** (`level = Math.floor(xp / 100) + 1`).
  - API cộng XP trực tiếp (`POST /api/user/xp`): giới hạn cứng tối đa **200 XP / lần gọi** và chịu `xpRateLimiter` (30 lần/phút).
- **Chấm điểm Anti-Cheat phía Server (`POST /api/quests/submit`)**:
  - Validate `activity_type` thuộc 9 loại hợp lệ (`flashcard`, `quiz`, `match_pairs`, `audio_quiz`, `kana_input`, `sentence_order`, `kanji_challenge`, `survival_60s`, `grammar`).
  - Lấy đáp án chuẩn `correct_option` trực tiếp từ DB (`grammar_exercises`), tính:
    - `scorePercent = Math.round((correctCount / total) * 100)`
    - `xpEarned = clamp(correctCount * 15 + (scorePercent >= 80 ? 25 : 0), 10, 150)`
  - Ghi log vào `study_sessions`, cộng `users.xp`, và mở khóa huy hiệu `id = 1` nếu đạt `100%`.
- **Nhiệm vụ hàng ngày (`GET /api/quests/daily`)**:
  - Tính tiến độ theo ngày (`created_at::date = CURRENT_DATE`):
    1. `quest_study_daily`: hoàn thành ≥ 1 phiên học (`study_sessions`) — thưởng 30 XP.
    2. `quest_notebook_save`: lưu ≥ 2 từ vào `user_notebook` trong ngày — thưởng 20 XP.
    3. `quest_accuracy_master`: đạt `score = 100` trong 1 phiên học — thưởng 50 XP.
- **Bảng xếp hạng (`GET /api/quests/leaderboard`)**:
  - Công khai, sắp xếp `ORDER BY xp DESC`, clamp `limit` an toàn trong khoảng `1..100`.
- **Tách biệt dữ liệu Khách (Guest) & Tài khoản đã đăng nhập**:
  - `localStorage` được tách scope theo `db:<id>` / `demo:<id>` / `guest`.
  - Khi user đã đăng nhập (có JWT token), mọi thao tác ghi bắt buộc phải được backend xác nhận; không dùng `localStorage` thay thế database. Khách chưa đăng nhập vẫn có thể học thử bằng `mockData`.

---

### 2.4. Quản trị nội dung Admin CRUD (`/api/admin/*`)
- **Thống kê tổng quan (`GET /api/admin/stats`)**: đếm tổng số `users`, `vocabulary`, `kanji`, `grammar_lessons`, `study_sessions`.
- **CRUD Từ vựng (`POST/PUT/DELETE /api/admin/vocabulary`)**:
  - Thực thi trong **Transaction** + khóa hàng `SELECT id FROM vocabulary WHERE id = $1 FOR UPDATE` khi cập nhật.
  - Validate chặt độ dài mọi trường, cấp độ JLPT, và chỉ cho phép chỉnh sửa câu ví dụ đầu tiên (`examples.length <= 1`); nếu nội dung tiếng Nhật thay đổi thì tự động reset `furigana = NULL` để tránh lệch furigana cũ.
- **CRUD Kanji (`POST/PUT/DELETE /api/admin/kanji`)**:
  - Validate `stroke_count` là số nguyên trong `1..64`, `character_kanji` duy nhất (lỗi trùng trả HTTP `409` qua mã lỗi PostgreSQL `23505`).

---

## 3. Kết quả Rà soát — Các điểm đã tốt & Các lỗ hổng / điểm cần cải thiện

### Điểm làm tốt
1. **Bảo mật truy vấn & phân quyền chặt**: 100% câu SQL dùng parameterized query (`$1, $2`), chống SQL Injection; kiểm tra user tồn tại trực tiếp từ DB trong JWT middleware; xóa notebook ràng buộc `user_id`; bật RLS toàn bộ 12 bảng Supabase.
2. **Transaction & Concurrency tốt**: Đăng ký user và CRUD Admin đều bọc trong `BEGIN / COMMIT / ROLLBACK` và `FOR UPDATE`.
3. **Thuật toán chấm nét Kanji rõ ràng, khách quan**: Chấm đủ số nét, tỷ lệ độ dài, hướng viết và hình dạng qua 32 điểm resample.
4. **Kiến trúc CI/CD & Production hoàn chỉnh**: Tự động test + build + deploy Frontend (Cloudflare Pages) và Backend (Render Blueprint) kết nối Supabase IPv4 Session Pooler.

### Các điểm lệch logic / cần nâng cấp (Ưu tiên từ Cao → Thấp)

| Mức độ | Vấn đề phát hiện | Vị trí mã nguồn | Đề xuất khắc phục |
|---|---|---|---|
| **Cao** | **Frontend chưa gọi API chống gian lận `/api/quests/submit`**: `GrammarPage.tsx` đang tự chấm đáp án ở client (`userChoice === correctOption`) rồi gọi `POST /api/user/xp`; `GamesHubPage.tsx` cũng dùng dữ liệu cứng ở client và gọi `POST /api/user/xp`. Hệ quả: bảng `study_sessions` không ghi nhận phiên học khi user làm bài trên web. | [GrammarPage.tsx](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/frontend/src/pages/GrammarPage.tsx), [GamesHubPage.tsx](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/frontend/src/pages/GamesHubPage.tsx) | Nối `GrammarPage` sang gọi `POST /api/quests/submit` và ẩn trường `correct_option` trong `GET /api/grammar/:id`. |
| **Cao** | **Daily Quests giữa Backend và Frontend bị tách đôi**: Backend có `GET /api/quests/daily` tính từ DB, nhưng `GamificationContext.tsx` vẫn chỉ đọc/lưu Daily Quests trong `localStorage` (`nq_daily_quests`). | [GamificationContext.tsx](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/frontend/src/context/GamificationContext.tsx), [quest.service.js](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/backend/src/services/quest.service.js) | Đồng bộ `GamificationContext` gọi `GET /api/quests/daily` khi user đã đăng nhập để tiến độ nhất quán giữa các thiết bị. |
| **Trung bình** | **Chưa tính lịch ôn tập SRS (`next_review_at`)**: `saveToNotebookService` chỉ tăng `review_count + 1` mà chưa cập nhật `next_review_at` theo mức độ nhớ (`hard`: +1 ngày, `learning`: +3 ngày, `memorized`: +7 ngày hoặc SM-2). | [user.service.js](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/backend/src/services/user.service.js) | Bổ sung công thức tính `next_review_at` khi upsert `user_notebook` và thêm bộ lọc "Cần ôn hôm nay" trên Flashcards. |
| **Trung bình** | **Sổ tay chỉ lấy `item_type = 'vocab'`**: `getNotebookService` lọc cứng `AND un.item_type = 'vocab'`, nên nếu lưu Kanji hoặc Ngữ pháp sẽ không hiển thị ra danh sách sổ tay. | [user.service.js](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/backend/src/services/user.service.js#L25-L38) | Hỗ trợ query param `item_type` (`vocab` / `kanji` / `grammar`) và JOIN theo loại tương ứng. |
| **Trung bình** | **Mới tự động mở khóa 1/5 huy hiệu ở Backend**: 4 huy hiệu `STREAK_3`, `VOCAB_MASTER_10`, `KANJI_HERO`, `SURVIVOR_60` đã có trong DB nhưng chưa có logic tự động cấp phát ở backend. | [auth.service.js](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/backend/src/services/auth.service.js), [user.service.js](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/backend/src/services/user.service.js), [quest.service.js](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/backend/src/services/quest.service.js) | Tạo hàm dùng chung `checkAndUnlockAchievements(userId)` gọi sau khi cập nhật streak, lưu notebook và nộp bài/chơi game. |
| **Thấp** | **Rate limiter in-memory không dọn key hết hạn**: `Map` trong `rateLimit.middleware.js` chỉ ghi đè khi key cũ quay lại và sẽ reset khi Render sleep/restart. | [rateLimit.middleware.js](file:///c:/Users/LEGION/Downloads/Nihongo_Quest_MySQL_V5_Fix_Luyen_Viet/Nihongo_Quest_MySQL_V5/backend/src/middlewares/rateLimit.middleware.js) | Thêm bước dọn dẹp entry quá hạn định kỳ (hoặc chuyển sang Redis/Upstash nếu tăng tải). |

---

## 4. Danh mục API Endpoints tổng hợp

| Nhóm | Method & Path | Quyền truy cập | Chức năng |
|---|---|---|---|
| **Health** | `GET /api/health` | Public | Kiểm tra trạng thái server & kết nối Supabase |
| **Auth** | `POST /api/auth/register` | Public (Rate limit) | Đăng ký tài khoản + tặng 50 XP + huy hiệu `FIRST_STEP` |
| **Auth** | `POST /api/auth/login` | Public (Rate limit) | Đăng nhập + cập nhật streak theo ngày |
| **Auth** | `GET /api/auth/me` | Authenticated | Lấy thông tin tài khoản hiện tại |
| **Dictionary** | `GET /api/dictionary/words` | Public | Tìm kiếm, lọc JLPT/chủ đề, phân trang từ vựng + ví dụ |
| **Dictionary** | `GET /api/dictionary/words/:id` | Public | Chi tiết 1 từ vựng + câu ví dụ |
| **Dictionary** | `GET /api/dictionary/topics` | Public | Danh sách chủ đề kèm số lượng từ |
| **Kanji** | `GET /api/kanji`, `GET /api/kanji/:id` | Public | Danh sách & chi tiết Kanji kèm từ ghép |
| **Grammar** | `GET /api/grammar`, `GET /api/grammar/:id` | Public | Danh sách & chi tiết bài ngữ pháp kèm ví dụ, bài tập |
| **User** | `POST /api/user/xp` | Authenticated (Rate limit) | Cộng XP (tối đa 200 XP/lần) |
| **User** | `GET / POST / DELETE /api/user/notebook(/:id)` | Authenticated | Xem, lưu/cập nhật (UPSERT), xóa từ trong sổ tay |
| **User** | `GET /api/user/achievements` | Authenticated | Danh sách huy hiệu & trạng thái đã mở khóa |
| **User** | `PUT /api/user/profile`, `PUT /api/user/password` | Authenticated | Cập nhật hồ sơ cá nhân & đổi mật khẩu |
| **User** | `GET /api/user/stats` | Authenticated | Thống kê học tập cá nhân |
| **Quests** | `GET /api/quests/leaderboard` | Public | Bảng xếp hạng XP (top 1–100) |
| **Quests** | `GET /api/quests/daily`, `POST /api/quests/submit` | Authenticated | Nhiệm vụ hàng ngày & nộp bài chấm điểm phía server |
| **Admin** | `GET /api/admin/stats` | Admin (RBAC) | Thống kê tổng quan toàn hệ thống |
| **Admin** | `GET/POST/PUT/DELETE /api/admin/vocabulary(/:id)` | Admin (RBAC) | Quản lý CRUD từ vựng & ví dụ đầu tiên |
| **Admin** | `GET/POST/PUT/DELETE /api/admin/kanji(/:id)` | Admin (RBAC) | Quản lý CRUD chữ Kanji |
