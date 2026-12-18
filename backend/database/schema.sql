-- ====================================================================
-- NIHONGO QUEST (日本語学習) - DATABASE SCHEMA & SEED DATA
-- Thiết kế chuẩn UTF8MB4 cho tiếng Nhật & tiếng Việt
-- ====================================================================

CREATE DATABASE IF NOT EXISTS nihongo_quest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nihongo_quest;

-- 1. BẢNG NGƯỜI DÙNG (USERS)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    jlpt_level ENUM('N5', 'N4', 'N3', 'N2', 'N1') DEFAULT 'N5',
    xp INT DEFAULT 0,
    streak INT DEFAULT 1,
    last_active_date DATE NULL,
    avatar VARCHAR(255) DEFAULT 'default_avatar.png',
    daily_goal_words INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. BẢNG TỪ VỰNG (VOCABULARY)
CREATE TABLE IF NOT EXISTS vocabulary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    word VARCHAR(100) NOT NULL,
    reading VARCHAR(100) NOT NULL,
    romaji VARCHAR(100) NOT NULL,
    han_viet VARCHAR(100) NULL,
    word_type VARCHAR(50) DEFAULT 'Danh từ',
    meaning TEXT NOT NULL,
    jlpt_level ENUM('N5', 'N4', 'N3', 'N2', 'N1') DEFAULT 'N5',
    topic VARCHAR(50) DEFAULT 'Tổng hợp',
    audio_url VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. BẢNG CÂU VÍ DỤ TỪ VỰNG (EXAMPLE_SENTENCES)
CREATE TABLE IF NOT EXISTS example_sentences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vocabulary_id INT NOT NULL,
    japanese TEXT NOT NULL,
    furigana TEXT NULL,
    vietnamese TEXT NOT NULL,
    FOREIGN KEY (vocabulary_id) REFERENCES vocabulary(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. BẢNG KANJI (KANJI)
CREATE TABLE IF NOT EXISTS kanji (
    id INT AUTO_INCREMENT PRIMARY KEY,
    character_kanji VARCHAR(10) NOT NULL UNIQUE,
    on_reading VARCHAR(100) NOT NULL,
    kun_reading VARCHAR(100) NOT NULL,
    han_viet VARCHAR(50) NOT NULL,
    meaning VARCHAR(255) NOT NULL,
    stroke_count INT NOT NULL,
    radical VARCHAR(20) NOT NULL,
    jlpt_level ENUM('N5', 'N4', 'N3', 'N2', 'N1') DEFAULT 'N5',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. BẢNG TỪ GHÉP KANJI (KANJI_COMPOUNDS)
CREATE TABLE IF NOT EXISTS kanji_compounds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kanji_id INT NOT NULL,
    word VARCHAR(50) NOT NULL,
    reading VARCHAR(50) NOT NULL,
    meaning VARCHAR(255) NOT NULL,
    FOREIGN KEY (kanji_id) REFERENCES kanji(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. BẢNG NGỮ PHÁP (GRAMMAR_LESSONS)
CREATE TABLE IF NOT EXISTS grammar_lessons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    jlpt_level ENUM('N5', 'N4', 'N3', 'N2', 'N1') DEFAULT 'N5',
    structure VARCHAR(255) NOT NULL,
    explanation TEXT NOT NULL,
    notes TEXT NULL,
    order_num INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. BẢNG VÍ DỤ NGỮ PHÁP (GRAMMAR_EXAMPLES)
CREATE TABLE IF NOT EXISTS grammar_examples (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lesson_id INT NOT NULL,
    japanese TEXT NOT NULL,
    romaji TEXT NULL,
    vietnamese TEXT NOT NULL,
    FOREIGN KEY (lesson_id) REFERENCES grammar_lessons(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. BẢNG BÀI TẬP NGỮ PHÁP (GRAMMAR_EXERCISES)
CREATE TABLE IF NOT EXISTS grammar_exercises (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lesson_id INT NOT NULL,
    question TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_option CHAR(1) NOT NULL,
    explanation TEXT NULL,
    FOREIGN KEY (lesson_id) REFERENCES grammar_lessons(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. BẢNG SỔ TAY HỌC TẬP (USER_NOTEBOOK / SRS FLASHCARDS)
CREATE TABLE IF NOT EXISTS user_notebook (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    item_type ENUM('vocab', 'kanji', 'grammar') DEFAULT 'vocab',
    item_id INT NOT NULL,
    status ENUM('new', 'hard', 'learning', 'memorized') DEFAULT 'new',
    review_count INT DEFAULT 0,
    next_review_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_item (user_id, item_type, item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. BẢNG HUY HIỆU THÀNH TÍCH (ACHIEVEMENTS)
CREATE TABLE IF NOT EXISTS achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    icon VARCHAR(50) NOT NULL,
    xp_reward INT DEFAULT 50
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. BẢNG THÀNH TÍCH NGƯỜI DÙNG (USER_ACHIEVEMENTS)
CREATE TABLE IF NOT EXISTS user_achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    achievement_id INT NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_ach (user_id, achievement_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. BẢNG PHIÊN HỌC / LỊCH SỬ CHƠI GAME (STUDY_SESSIONS)
CREATE TABLE IF NOT EXISTS study_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    activity_type ENUM('flashcard', 'quiz', 'match_pairs', 'audio_quiz', 'kana_input', 'sentence_order', 'kanji_challenge', 'survival_60s', 'grammar') NOT NULL,
    score INT DEFAULT 0,
    xp_earned INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- SEED DATA THỰC TẾ (KHÔNG DÙNG LOREM IPSUM)
-- ====================================================================

-- Tài khoản Demo:
-- 1. admin / admin123 (Hash bcrypt)
-- 2. student / 123456
INSERT INTO users (id, username, email, password_hash, role, jlpt_level, xp, streak, last_active_date) VALUES
(1, 'admin_nihongo', 'admin@nihongoquest.vn', '$2a$10$wTfZ/sR32f91Rj.jJom4te3W9YfQ4UjFfB5V0m5Pj7r7gB981CsqG', 'admin', 'N1', 3500, 15, CURDATE()),
(2, 'hoctiengnhat', 'student@nihongoquest.vn', '$2a$10$eE0mEwK5.N8r4l6Uu8v9s.xM01nF3h7gV5Y0p2Qj9s8r6t5v4w3y2', 'user', 'N5', 420, 4, CURDATE())
ON DUPLICATE KEY UPDATE id=id;

-- Seed Từ Vựng N5 - N4 Thực Tế
INSERT INTO vocabulary (id, word, reading, romaji, han_viet, word_type, meaning, jlpt_level, topic) VALUES
(1, '先生', 'せんせい', 'sensei', 'TIÊN SINH', 'Danh từ', 'Thầy giáo, cô giáo, bác sĩ, người đi trước', 'N5', 'Trường học'),
(2, '学生', 'がくせい', 'gakusei', 'HỌC SINH', 'Danh từ', 'Học sinh, sinh viên', 'N5', 'Trường học'),
(3, '日本語', 'にほんご', 'nihongo', 'NHẬT BẢN NGỮ', 'Danh từ', 'Tiếng Nhật', 'N5', 'Ngôn ngữ'),
(4, '友達', 'ともだち', 'tomodachi', 'HỮU ĐẠT', 'Danh từ', 'Bạn bè, bạn thân', 'N5', 'Gia đình & Xã hội'),
(5, '食べる', 'たべる', 'taberu', 'THỰC', 'Động từ nhóm 2', 'Ăn, dùng bữa', 'N5', 'Ăn uống'),
(6, '飲む', 'のむ', 'nomu', 'ẨM', 'Động từ nhóm 1', 'Uống (nước, thuốc)', 'N5', 'Ăn uống'),
(7, '本', 'ほん', 'hon', 'BẢN', 'Danh từ', 'Sách, cuốn sách', 'N5', 'Trường học'),
(8, '行く', 'いく', 'iku', 'HÀNH / ĐI', 'Động từ nhóm 1', 'Đi, tiến tới', 'N5', 'Du lịch & Di chuyển'),
(9, '来る', 'くる', 'kuru', 'LAI', 'Động từ nhóm 3', 'Đến, tới đây', 'N5', 'Du lịch & Di chuyển'),
(10, '家族', 'かぞく', 'kazoku', 'GIA TỘC', 'Danh từ', 'Gia đình, người thân trong nhà', 'N5', 'Gia đình'),
(11, '美味しい', 'おいしい', 'oishii', 'MỸ VỊ', 'Tính từ đuôi い', 'Ngon miệng, thơm ngon', 'N5', 'Ẩm thực'),
(12, '桜', 'さくら', 'sakura', 'ANH', 'Danh từ', 'Hoa anh đào - Quốc hoa của Nhật Bản', 'N5', 'Thiên nhiên'),
(13, '勉強', 'べんきょう', 'benkyou', 'MIỄN CƯỠNG', 'Danh từ / Động từ', 'Học tập, nghiên cứu', 'N5', 'Trường học'),
(14, '約束', 'やくそく', 'yakusoku', 'ƯỚC THÚC', 'Danh từ / Động từ', 'Lời hứa, cuộc hẹn', 'N4', 'Công việc & Giao tiếp'),
(15, '準備', 'じゅんび', 'junbi', 'CHUẨN BỊ', 'Danh từ / Động từ', 'Sự chuẩn bị, sẵn sàng', 'N4', 'Công việc'),
(16, '経験', 'けいけん', 'keiken', 'KINH NGHIỆM', 'Danh từ / Động từ', 'Kinh nghiệm, trải nghiệm thực tế', 'N3', 'Đời sống & Công việc')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Ví Dụ
INSERT INTO example_sentences (id, vocabulary_id, japanese, furigana, vietnamese) VALUES
(1, 1, '田中先生は日本語を教えています。', 'たなか せんせい は にほんご を おしえています。', 'Thầy Tanaka đang dạy tiếng Nhật.'),
(2, 3, '毎日日本語を２時間勉強します。', 'まいにち にほんご を にじかん べんきょうします。', 'Mỗi ngày tôi học tiếng Nhật 2 tiếng.'),
(3, 5, '朝ごはんにパンを食べました。', 'あさごはん に パン を たべました。', 'Tôi đã ăn bánh mì vào bữa sáng.'),
(4, 8, '明日、東京へ行きます。', 'あした、とうきょう へ いきます。', 'Ngày mai tôi sẽ đi Tokyo.'),
(5, 11, 'このラーメンはとても美味しいです。', 'この ラーメン は とても おいしい です。', 'Món mì ramen này rất ngon.')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Kanji
INSERT INTO kanji (id, character_kanji, on_reading, kun_reading, han_viet, meaning, stroke_count, radical, jlpt_level) VALUES
(1, '日', 'NICHI, JITSU', 'hi, bi, ka', 'NHẬT', 'Mặt trời, ban ngày, nước Nhật', 4, '日', 'N5'),
(2, '本', 'HON', 'moto', 'BẢN', 'Gốc rễ, cội nguồn, cuốn sách', 5, '木', 'N5'),
(3, '学', 'GAKU', 'mana-bu', 'HỌC', 'Học tập, trường học, khoa học', 8, '子', 'N5'),
(4, '生', 'SEI, SHOU', 'i-kiru, u-mareru, nama', 'SINH', 'Sống, sinh sôi, tươi sống', 5, '生', 'N5'),
(5, '先', 'SEN', 'saki, ma-zu', 'TIÊN', 'Trước, đi trước, dẫn đầu', 6, '儿', 'N5'),
(6, '食', 'SHOKU, JIKI', 'ta-beru, ku-u', 'THỰC', 'Ăn, món ăn, thực phẩm', 9, '食', 'N5'),
(7, '水', 'SUI', 'mizu', 'THỦY', 'Nước, chất lỏng', 4, '水', 'N5'),
(8, '火', 'KA', 'hi, ho', 'HỎA', 'Lửa, ánh lửa', 4, '火', 'N5')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Kanji Compounds
INSERT INTO kanji_compounds (id, kanji_id, word, reading, meaning) VALUES
(1, 1, '日本', 'にほん', 'Nước Nhật'),
(2, 1, '休日', 'きゅうじつ', 'Ngày nghỉ'),
(3, 2, '本日', 'ほんじつ', 'Hôm nay (trang trọng)'),
(4, 3, '学校', 'がっこう', 'Trường học'),
(5, 4, '先生', 'せんせい', 'Thầy giáo'),
(6, 5, '先輩', 'せんぱい', 'Tiền bối'),
(7, 6, '食事', 'しょくじ', 'Bữa ăn'),
(8, 7, '水曜日', 'すいようび', 'Thứ Tư')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Ngữ Pháp N5
INSERT INTO grammar_lessons (id, title, jlpt_level, structure, explanation, notes, order_num) VALUES
(1, '〜は〜です (Khẳng định A là B)', 'N5', 'Danh từ 1 + は + Danh từ 2 + です', 'Dùng để giới thiệu danh tính, nghề nghiệp, quốc tịch hoặc khẳng định đặc điểm của chủ ngữ.', 'Trợ từ は phát âm là WA khi đóng vai trò trợ từ chủ ngữ.', 1),
(2, '〜は〜じゃありません (Phủ định A không phải là B)', 'N5', 'Danh từ 1 + は + Danh từ 2 + じゃありません / ではありません', 'Dùng để phủ định quan hệ giữa danh từ 1 và danh từ 2.', 'ではありません mang sắc thái lịch sự, trang trọng hơn trong văn viết.', 2),
(3, '〜か (Câu hỏi nghi vấn)', 'N5', 'Mệnh đề câu + か', 'Được đặt ở cuối câu để tạo thành câu hỏi. Trong văn nói tiếng Nhật lịch sự không cần dùng dấu chấm hỏi (?) mà dùng dấu chấm (。).', 'Trả lời dùng はい (Có) hoặc いいえ (Không).', 3),
(4, '〜を〜ます (Tác động của hành động)', 'N5', 'Danh từ + を + Động từ (Thể ます)', 'Trợ từ を (phát âm là O) đứng sau tân ngữ để biểu thị đối tượng trực tiếp chịu tác động của hành động.', 'Ví dụ: cơm を ăn, nước を uống.', 4)
ON DUPLICATE KEY UPDATE id=id;

-- Seed Ví Dụ Ngữ Pháp
INSERT INTO grammar_examples (id, lesson_id, japanese, romaji, vietnamese) VALUES
(1, 1, '私はベトナム人です。', 'Watashi wa betonamujin desu.', 'Tôi là người Việt Nam.'),
(2, 1, 'ナムさんは学生です。', 'Nam-san wa gakusei desu.', 'Bạn Nam là học sinh.'),
(3, 2, '私は医者じゃありません。', 'Watashi wa isha ja arimasen.', 'Tôi không phải là bác sĩ.'),
(4, 3, 'あなたは学生ですか。', 'Anata wa gakusei desu ka.', 'Bạn có phải là học sinh không?'),
(5, 4, 'パンを食べます。', 'Pan o tabemasu.', 'Tôi ăn bánh mì.')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Bài Tập Ngữ Pháp
INSERT INTO grammar_exercises (id, lesson_id, question, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(1, 1, '私___アンです。 (Tôi là An)', 'は', 'が', 'を', 'に', 'A', 'Trợ từ は đứng sau chủ ngữ 私 để làm chủ đề câu.'),
(2, 2, '彼___先生じゃありません。', 'を', 'は', 'で', 'へ', 'B', 'Cấu trúc phủ định: Chủ ngữ + は + Danh từ + じゃありません.'),
(3, 4, '毎朝、コーヒー___飲みます。', 'に', 'で', 'を', 'と', 'C', 'Trợ từ を biểu thị đối tượng trực tiếp của hành động 飲みます (uống).')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Huy Hiệu
INSERT INTO achievements (id, code, title, description, icon, xp_reward) VALUES
(1, 'FIRST_STEP', 'Bước Khởi Đầu', 'Hoàn thành bài học đầu tiên trên Nihongo Quest', 'Footprints', 50),
(2, 'STREAK_3', 'Lửa Cháy Bất Diệt', 'Duy trì chuỗi học tập 3 ngày liên tiếp', 'Flame', 100),
(3, 'VOCAB_MASTER_10', 'Bậc Thầy Từ Vựng', 'Lưu 10 từ vào sổ tay thông minh', 'BookOpen', 80),
(4, 'KANJI_HERO', 'Chiến Binh Chữ Hán', 'Luyện viết và thuộc 5 chữ Kanji N5', 'PenTool', 120),
(5, 'SURVIVOR_60', 'Sống Sót Thần Tốc', 'Đạt trên 100 điểm trong game Sinh tồn 60 giây', 'Zap', 150)
ON DUPLICATE KEY UPDATE id=id;
