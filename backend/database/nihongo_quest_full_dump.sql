CREATE DATABASE IF NOT EXISTS nihongo_quest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nihongo_quest;
-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: nihongo_quest
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `achievements`
--

DROP TABLE IF EXISTS `achievements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `achievements` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `title` varchar(100) NOT NULL,
  `description` varchar(255) NOT NULL,
  `icon` varchar(50) NOT NULL,
  `xp_reward` int(11) DEFAULT 50,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `achievements`
--

LOCK TABLES `achievements` WRITE;
/*!40000 ALTER TABLE `achievements` DISABLE KEYS */;
INSERT INTO `achievements` VALUES (1,'FIRST_STEP','Bước Khởi Đầu','Hoàn thành bài học đầu tiên trên Nihongo Quest','Footprints',50),(2,'STREAK_3','Lửa Cháy Bất Diệt','Duy trì chuỗi học tập 3 ngày liên tiếp','Flame',100),(3,'VOCAB_MASTER_10','Bậc Thầy Từ Vựng','Lưu 10 từ vào sổ tay thông minh','BookOpen',80),(4,'KANJI_HERO','Chiến Binh Chữ Hán','Luyện viết và thuộc 5 chữ Kanji N5','PenTool',120),(5,'SURVIVOR_60','Sống Sót Thần Tốc','Đạt trên 100 điểm trong game Sinh tồn 60 giây','Zap',150);
/*!40000 ALTER TABLE `achievements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `example_sentences`
--

DROP TABLE IF EXISTS `example_sentences`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `example_sentences` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `vocabulary_id` int(11) NOT NULL,
  `japanese` text NOT NULL,
  `furigana` text DEFAULT NULL,
  `vietnamese` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `vocabulary_id` (`vocabulary_id`),
  CONSTRAINT `example_sentences_ibfk_1` FOREIGN KEY (`vocabulary_id`) REFERENCES `vocabulary` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=76 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `example_sentences`
--

LOCK TABLES `example_sentences` WRITE;
/*!40000 ALTER TABLE `example_sentences` DISABLE KEYS */;
INSERT INTO `example_sentences` VALUES (1,1,'田中先生は日本語を教えています。','たなか せんせい は にほんご を おしえています。','Thầy Tanaka đang dạy tiếng Nhật.'),(2,3,'毎日日本語を２時間勉強します。','まいにち にほんご を にじかん べんきょうします。','Mỗi ngày tôi học tiếng Nhật 2 tiếng.'),(3,5,'朝ごはんにパンを食べました。','あさごはん に パン を たべました。','Tôi đã ăn bánh mì vào bữa sáng.'),(4,8,'明日、東京へ行きます。','あした、とうきょう へ いきます。','Ngày mai tôi sẽ đi Tokyo.'),(5,11,'このラーメンはとても美味しいです。','この ラーメン は とても おいしい です。','Món mì ramen này rất ngon.'),(6,17,'皆さん、こんにちは！','みなさん、こんにちは！','Xin chào mọi người!'),(7,18,'おはようございます、先生。','おはようございます、せんせい。','Em chào buổi sáng thầy/cô ạ.'),(8,19,'こんばんは、お元気ですか。','こんばんは、おげんき です か。','Chào buổi tối, bạn khỏe không?'),(9,20,'手伝ってくれてありがとう。','てつだって くれて ありがとう。','Cảm ơn bạn đã giúp đỡ mình.'),(10,21,'すみません、駅はどこですか。','すみません、えき は どこ です か。','Xin lỗi, nhà ga ở đâu vậy ạ?'),(11,22,'先生、さようなら。また明日。','せんせい、さようなら。また あした。','Em chào thầy, hẹn gặp lại thầy ngày mai.'),(12,23,'はい、分かりました。','はい、わかりました。','Vâng, tôi đã hiểu rồi ạ.'),(13,24,'いいえ、大丈夫です。','いいえ、だいじょうぶ です。','Không sao đâu ạ.'),(14,25,'朝ご飯を食べます。','あさごはん を たべます。','Tôi ăn bữa sáng.'),(15,26,'冷たい水をください。','つめたい みず を ください。','Xin vui lòng cho tôi nước lạnh.'),(16,27,'熱いお茶を飲みます。','あつい おちゃ を のみます。','Tôi uống trà nóng.'),(17,28,'毎朝パンを食べます。','まいあさ パン を たべます。','Mỗi sáng tôi đều ăn bánh mì.'),(18,29,'日本の魚はとても新鮮です。','にほん の さかな は とても しんせん です。','Cá ở Nhật Bản rất tươi ngon.'),(19,30,'牛肉と豚肉が好きです。','ぎゅうにく と ぶたにく が すき です。','Tôi thích thịt bò và thịt heo.'),(20,31,'卵焼きを作ります。','たまごやき を つくります。','Tôi làm món trứng cuộn.'),(21,32,'甘い果物が好きです。','あまい くだもの が すき です。','Tôi thích các loại hoa quả ngọt.'),(22,33,'赤いりんごを食べます。','あかい りんご を たべます。','Tôi ăn quả táo màu đỏ.'),(23,34,'あの人は誰ですか。','あの ひと は だれ です か。','Người kia là ai thế ạ?'),(24,35,'父は会社員です。','ちち は かいしゃいん です。','Bố tôi là nhân viên công ty.'),(25,36,'母の手料理が大好きです。','はは の てりょうり が だいすき です。','Tôi rất thích món ăn mẹ nấu.'),(26,37,'兄は東京に住んでいます。','あに は とうきょう に すんでいます。','Anh trai tôi đang sống ở Tokyo.'),(27,38,'姉はピアノが上手です。','あね は ピアノ が じょうず です。','Chị gái tôi chơi piano rất giỏi.'),(28,39,'弟とサッカーをします。','おとうと と サッカー を します。','Tôi đá bóng cùng em trai.'),(29,40,'妹は高校生です。','いもうと は こうこうせい です。','Em gái tôi là học sinh cấp 3.'),(30,41,'子供たちが公園で遊んでいます。','こどもたち が こうえん で あそんでいます。','Lũ trẻ đang chơi đùa ở công viên.'),(31,42,'白い犬を飼っています。','しろい いぬ を かっています。','Tôi đang nuôi một chú chó trắng.'),(32,43,'猫が窓の近くで寝ています。','ねこ が まど の ちかく で ねています。','Con mèo đang ngủ bên cạnh cửa sổ.'),(33,44,'空に鳥がたくさん飛んでいます。','そら に とり が たくさん とんでいます。','Trên bầu trời có rất nhiều chim đang bay.'),(34,45,'庭にきれいな花が咲きました。','にわ に きれいな はな が さきました。','Trong vườn những bông hoa đẹp đã nở.'),(35,46,'富士山は日本で一番高い山です。','ふじさん は にほん で いちばん たかい やま です。','Núi Phú Sĩ là ngọn núi cao nhất Nhật Bản.'),(36,47,'川の水がとてもきれいです。','かわ の みず が とても きれい です。','Nước sông rất trong và sạch.'),(37,48,'今日は雨が降っています。','きょう は あめ が ふっています。','Hôm nay trời đang mưa.'),(38,49,'冬になると雪が降ります。','ふゆ に なると ゆき が ふります。','Mùa đông đến thì tuyết rơi.'),(39,50,'青い空が広がっています。','あおい そら が ひろがっています。','Bầu trời trong xanh trải rộng.'),(40,51,'夕方６時に家へ帰ります。','ゆうがた ろくじ に いえ へ かえります。','Buổi chiều 6 giờ tôi về nhà.'),(41,52,'私の部屋は２階にあります。','わたし の へや は にかい に あります。','Phòng của tôi nằm ở tầng 2.'),(42,53,'机の上に本があります。','つくえ の うえ に ほん が あります。','Trên bàn có cuốn sách.'),(43,54,'どうぞ椅子にお座りください。','どうぞ いす に おすわり ください。','Xin mời bạn ngồi xuống ghế.'),(44,55,'新しい車を買いました。','あたらしい くるま を かいました。','Tôi đã mua một chiếc xe hơi mới.'),(45,56,'電車で会社へ通います。','でんしゃ で かいしゃ へ かよいます。','Tôi đi làm bằng tàu điện.'),(46,57,'友達から電話がありました。','ともだち から でんわ が ありました。','Có cuộc gọi từ bạn bè.'),(47,58,'鞄の中に財布があります。','かばん の なか に さいふ が あります。','Trong túi xách có cái ví.'),(48,59,'この時計はとても正確です。','この とけい は とても せいかく です。','Chiếc đồng hồ này rất chính xác.'),(49,60,'お金を銀行に預けます。','おかね を ぎんこう に あずけます。','Tôi gửi tiền vào ngân hàng.'),(50,61,'今日はとてもいい天気ですね。','きょう は とても いい てんき です ね。','Hôm nay thời tiết đẹp quá nhỉ.'),(51,62,'明日テストがあります。','あした テスト が あります。','Ngày mai tôi có bài kiểm tra.'),(52,63,'昨日映画を見ました。','きのう えいが を みました。','Hôm qua tôi đã xem phim.'),(53,64,'今何時ですか。','いま なんじ です か。','Bây giờ là mấy giờ rồi?'),(54,65,'毎朝ジョギングをします。','まいあさ ジョギング を します。','Mỗi sáng tôi đều chạy bộ.'),(55,66,'お昼ご飯を一緒に食べましょう。','おひるごはん を いっしょに たべましょう。','Cùng nhau ăn cơm trưa nhé.'),(56,67,'夜１１時に寝ます。','よる じゅういちじ に ねます。','Buổi tối 11 giờ tôi đi ngủ.'),(57,68,'テレビを見ます。','テレビ を みます。','Tôi xem tivi.'),(58,69,'音楽を聞くのが好きです。','おんがく を きく の が すき です。','Tôi thích nghe âm nhạc.'),(59,70,'毎晩本を読みます。','まいばん ほん を よみます。','Mỗi tối tôi đều đọc sách.'),(60,71,'漢字をノートに書きます。','かんじ を ノート に かきます。','Tôi viết chữ Hán vào vở ghi.'),(61,72,'スーパーで野菜を買いました。','スーパー で やさい を かいました。','Tôi đã mua rau ở siêu thị.'),(62,73,'日本語で友達と話します。','にほんご で ともだち と はなします。','Tôi trò chuyện với bạn bằng tiếng Nhật.'),(63,74,'毎日日本語を勉強します。','まいにち にほんご を べんきょう します。','Mỗi ngày tôi đều học tiếng Nhật.'),(64,75,'大きい犬がいます。','おおきい いぬ が います。','Có một con chó to lớn.'),(65,76,'小さい鳥が歌っています。','ちいさい とり が うたっています。','Một chú chim nhỏ đang hót.'),(66,77,'とてもいい天気ですね。','とても いい てんき です ね。','Thời tiết thật là tốt đẹp nhỉ.'),(67,78,'この靴は高すぎます。','この くつ は たかすぎます。','Đôi giày này đắt quá.'),(68,79,'この店の商品は安いです。','この みせ の しょうひん は やすい です。','Hàng hóa ở tiệm này rất rẻ.'),(69,80,'新しい本を買いました。','あたらしい ほん を かいました。','Tôi đã mua một cuốn sách mới.'),(70,81,'日本語の授業はとても楽しいです。','にほんご の じゅぎょう は とても たのしい です。','Tiết học tiếng Nhật rất vui.'),(71,82,'日本のアニメが大好きです。','にほん の アニメ が だいすき です。','Tôi rất thích anime Nhật Bản.'),(72,83,'白いシャツを着ています。','しろい シャツ を きています。','Tôi đang mặc áo sơ mi trắng.'),(73,84,'黒い猫を見かけました。','くろい ねこ を みかけました。','Tôi vừa thấy một chú mèo mun.'),(74,85,'赤い花が咲いています。','あかい はな が さいています。','Bông hoa màu đỏ đang nở.'),(75,86,'青い海がとても美しいです。','あおい うみ が とても うつくしい です。','Biển xanh đẹp tuyệt vời.');
/*!40000 ALTER TABLE `example_sentences` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `grammar_examples`
--

DROP TABLE IF EXISTS `grammar_examples`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `grammar_examples` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `lesson_id` int(11) NOT NULL,
  `japanese` text NOT NULL,
  `romaji` text DEFAULT NULL,
  `vietnamese` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `lesson_id` (`lesson_id`),
  CONSTRAINT `grammar_examples_ibfk_1` FOREIGN KEY (`lesson_id`) REFERENCES `grammar_lessons` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `grammar_examples`
--

LOCK TABLES `grammar_examples` WRITE;
/*!40000 ALTER TABLE `grammar_examples` DISABLE KEYS */;
INSERT INTO `grammar_examples` VALUES (1,1,'私はベトナム人です。','Watashi wa betonamujin desu.','Tôi là người Việt Nam.'),(2,1,'ナムさんは学生です。','Nam-san wa gakusei desu.','Bạn Nam là học sinh.'),(3,2,'私は医者じゃありません。','Watashi wa isha ja arimasen.','Tôi không phải là bác sĩ.'),(4,3,'あなたは学生ですか。','Anata wa gakusei desu ka.','Bạn có phải là học sinh không?'),(5,4,'パンを食べます。','Pan o tabemasu.','Tôi ăn bánh mì.');
/*!40000 ALTER TABLE `grammar_examples` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `grammar_exercises`
--

DROP TABLE IF EXISTS `grammar_exercises`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `grammar_exercises` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `lesson_id` int(11) NOT NULL,
  `question` text NOT NULL,
  `option_a` varchar(255) NOT NULL,
  `option_b` varchar(255) NOT NULL,
  `option_c` varchar(255) NOT NULL,
  `option_d` varchar(255) NOT NULL,
  `correct_option` char(1) NOT NULL,
  `explanation` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `lesson_id` (`lesson_id`),
  CONSTRAINT `grammar_exercises_ibfk_1` FOREIGN KEY (`lesson_id`) REFERENCES `grammar_lessons` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `grammar_exercises`
--

LOCK TABLES `grammar_exercises` WRITE;
/*!40000 ALTER TABLE `grammar_exercises` DISABLE KEYS */;
INSERT INTO `grammar_exercises` VALUES (1,1,'私___アンです。 (Tôi là An)','は','が','を','に','A','Trợ từ は đứng sau chủ ngữ 私 để làm chủ đề câu.'),(2,2,'彼___先生じゃありません。','を','は','で','へ','B','Cấu trúc phủ định: Chủ ngữ + は + Danh từ + じゃありません.'),(3,4,'毎朝、コーヒー___飲みます。','に','で','を','と','C','Trợ từ を biểu thị đối tượng trực tiếp của hành động 飲みます (uống).');
/*!40000 ALTER TABLE `grammar_exercises` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `grammar_lessons`
--

DROP TABLE IF EXISTS `grammar_lessons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `grammar_lessons` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `jlpt_level` enum('N5','N4','N3','N2','N1') DEFAULT 'N5',
  `structure` varchar(255) NOT NULL,
  `explanation` text NOT NULL,
  `notes` text DEFAULT NULL,
  `order_num` int(11) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `grammar_lessons`
--

LOCK TABLES `grammar_lessons` WRITE;
/*!40000 ALTER TABLE `grammar_lessons` DISABLE KEYS */;
INSERT INTO `grammar_lessons` VALUES (1,'〜は〜です (Khẳng định A là B)','N5','Danh từ 1 + は + Danh từ 2 + です','Dùng để giới thiệu danh tính, nghề nghiệp, quốc tịch hoặc khẳng định đặc điểm của chủ ngữ.','Trợ từ は phát âm là WA khi đóng vai trò trợ từ chủ ngữ.',1,'2026-10-14 04:04:00'),(2,'〜は〜じゃありません (Phủ định A không phải là B)','N5','Danh từ 1 + は + Danh từ 2 + じゃありません / ではありません','Dùng để phủ định quan hệ giữa danh từ 1 và danh từ 2.','ではありません mang sắc thái lịch sự, trang trọng hơn trong văn viết.',2,'2026-10-14 04:04:00'),(3,'〜か (Câu hỏi nghi vấn)','N5','Mệnh đề câu + か','Được đặt ở cuối câu để tạo thành câu hỏi. Trong văn nói tiếng Nhật lịch sự không cần dùng dấu chấm hỏi (?) mà dùng dấu chấm (。).','Trả lời dùng はい (Có) hoặc いいえ (Không).',3,'2026-10-14 04:04:00'),(4,'〜を〜ます (Tác động của hành động)','N5','Danh từ + を + Động từ (Thể ます)','Trợ từ を (phát âm là O) đứng sau tân ngữ để biểu thị đối tượng trực tiếp chịu tác động của hành động.','Ví dụ: cơm を ăn, nước を uống.',4,'2026-10-14 04:04:00');
/*!40000 ALTER TABLE `grammar_lessons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kanji`
--

DROP TABLE IF EXISTS `kanji`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kanji` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `character_kanji` varchar(10) NOT NULL,
  `on_reading` varchar(100) NOT NULL,
  `kun_reading` varchar(100) NOT NULL,
  `han_viet` varchar(50) NOT NULL,
  `meaning` varchar(255) NOT NULL,
  `stroke_count` int(11) NOT NULL,
  `radical` varchar(20) NOT NULL,
  `jlpt_level` enum('N5','N4','N3','N2','N1') DEFAULT 'N5',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `character_kanji` (`character_kanji`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kanji`
--

LOCK TABLES `kanji` WRITE;
/*!40000 ALTER TABLE `kanji` DISABLE KEYS */;
INSERT INTO `kanji` VALUES (1,'日','NICHI, JITSU','hi, bi, ka','NHẬT','Mặt trời, ban ngày, nước Nhật',4,'日','N5','2026-10-14 04:04:00'),(2,'本','HON','moto','BẢN','Gốc rễ, cội nguồn, cuốn sách',5,'木','N5','2026-10-14 04:04:00'),(3,'学','GAKU','mana-bu','HỌC','Học tập, trường học, khoa học',8,'子','N5','2026-10-14 04:04:00'),(4,'生','SEI, SHOU','i-kiru, u-mareru, nama','SINH','Sống, sinh sôi, tươi sống',5,'生','N5','2026-10-14 04:04:00'),(5,'先','SEN','saki, ma-zu','TIÊN','Trước, đi trước, dẫn đầu',6,'儿','N5','2026-10-14 04:04:00'),(6,'食','SHOKU, JIKI','ta-beru, ku-u','THỰC','Ăn, món ăn, thực phẩm',9,'食','N5','2026-10-14 04:04:00'),(7,'水','SUI','mizu','THỦY','Nước, chất lỏng',4,'水','N5','2026-10-14 04:04:00'),(8,'火','KA','hi, ho','HỎA','Lửa, ánh lửa',4,'火','N5','2026-10-14 04:04:00');
/*!40000 ALTER TABLE `kanji` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kanji_compounds`
--

DROP TABLE IF EXISTS `kanji_compounds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kanji_compounds` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `kanji_id` int(11) NOT NULL,
  `word` varchar(50) NOT NULL,
  `reading` varchar(50) NOT NULL,
  `meaning` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `kanji_id` (`kanji_id`),
  CONSTRAINT `kanji_compounds_ibfk_1` FOREIGN KEY (`kanji_id`) REFERENCES `kanji` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kanji_compounds`
--

LOCK TABLES `kanji_compounds` WRITE;
/*!40000 ALTER TABLE `kanji_compounds` DISABLE KEYS */;
INSERT INTO `kanji_compounds` VALUES (1,1,'日本','にほん','Nước Nhật'),(2,1,'休日','きゅうじつ','Ngày nghỉ'),(3,2,'本日','ほんじつ','Hôm nay (trang trọng)'),(4,3,'学校','がっこう','Trường học'),(5,4,'先生','せんせい','Thầy giáo'),(6,5,'先輩','せんぱい','Tiền bối'),(7,6,'食事','しょくじ','Bữa ăn'),(8,7,'水曜日','すいようび','Thứ Tư');
/*!40000 ALTER TABLE `kanji_compounds` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `study_sessions`
--

DROP TABLE IF EXISTS `study_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `study_sessions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `activity_type` enum('flashcard','quiz','match_pairs','audio_quiz','kana_input','sentence_order','kanji_challenge','survival_60s','grammar') NOT NULL,
  `score` int(11) DEFAULT 0,
  `xp_earned` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `study_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `study_sessions`
--

LOCK TABLES `study_sessions` WRITE;
/*!40000 ALTER TABLE `study_sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `study_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_achievements`
--

DROP TABLE IF EXISTS `user_achievements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_achievements` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `achievement_id` int(11) NOT NULL,
  `unlocked_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_ach` (`user_id`,`achievement_id`),
  KEY `achievement_id` (`achievement_id`),
  CONSTRAINT `user_achievements_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_achievements_ibfk_2` FOREIGN KEY (`achievement_id`) REFERENCES `achievements` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_achievements`
--

LOCK TABLES `user_achievements` WRITE;
/*!40000 ALTER TABLE `user_achievements` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_achievements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_notebook`
--

DROP TABLE IF EXISTS `user_notebook`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_notebook` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `item_type` enum('vocab','kanji','grammar') DEFAULT 'vocab',
  `item_id` int(11) NOT NULL,
  `status` enum('new','hard','learning','memorized') DEFAULT 'new',
  `review_count` int(11) DEFAULT 0,
  `next_review_at` datetime DEFAULT current_timestamp(),
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_item` (`user_id`,`item_type`,`item_id`),
  CONSTRAINT `user_notebook_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_notebook`
--

LOCK TABLES `user_notebook` WRITE;
/*!40000 ALTER TABLE `user_notebook` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_notebook` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `jlpt_level` enum('N5','N4','N3','N2','N1') DEFAULT 'N5',
  `xp` int(11) DEFAULT 0,
  `streak` int(11) DEFAULT 1,
  `last_active_date` date DEFAULT NULL,
  `avatar` varchar(255) DEFAULT 'default_avatar.png',
  `daily_goal_words` int(11) DEFAULT 10,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin_nihongo','admin@nihongoquest.vn','$2a$10$suJKaG5eejN0SeFRBABa3eMNubwVN9MbvsTNIIgnj92RHayNJ1egC','admin','N1',3500,2,'2026-11-17','default_avatar.png',10,'2026-10-14 04:04:00','2026-11-17 13:53:25'),(2,'hoctiengnhat','student@nihongoquest.vn','$2a$10$suJKaG5eejN0SeFRBABa3eMNubwVN9MbvsTNIIgnj92RHayNJ1egC','user','N5',420,3,'2026-11-17','default_avatar.png',10,'2026-10-14 04:04:00','2026-11-17 14:40:18');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vocabulary`
--

DROP TABLE IF EXISTS `vocabulary`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vocabulary` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `word` varchar(100) NOT NULL,
  `reading` varchar(100) NOT NULL,
  `romaji` varchar(100) NOT NULL,
  `han_viet` varchar(100) DEFAULT NULL,
  `word_type` varchar(50) DEFAULT 'Danh từ',
  `meaning` text NOT NULL,
  `jlpt_level` enum('N5','N4','N3','N2','N1') DEFAULT 'N5',
  `topic` varchar(50) DEFAULT 'Tổng hợp',
  `audio_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=87 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vocabulary`
--

LOCK TABLES `vocabulary` WRITE;
/*!40000 ALTER TABLE `vocabulary` DISABLE KEYS */;
INSERT INTO `vocabulary` VALUES (1,'先生','せんせい','sensei','TIÊN SINH','Danh từ','Thầy giáo, cô giáo, bác sĩ, người đi trước','N5','Trường học',NULL,'2026-10-14 04:04:00'),(2,'学生','がくせい','gakusei','HỌC SINH','Danh từ','Học sinh, sinh viên','N5','Trường học',NULL,'2026-10-14 04:04:00'),(3,'日本語','にほんご','nihongo','NHẬT BẢN NGỮ','Danh từ','Tiếng Nhật','N5','Ngôn ngữ',NULL,'2026-10-14 04:04:00'),(4,'友達','ともだち','tomodachi','HỮU ĐẠT','Danh từ','Bạn bè, bạn thân','N5','Gia đình & Xã hội',NULL,'2026-10-14 04:04:00'),(5,'食べる','たべる','taberu','THỰC','Động từ nhóm 2','Ăn, dùng bữa','N5','Ăn uống',NULL,'2026-10-14 04:04:00'),(6,'飲む','のむ','nomu','ẨM','Động từ nhóm 1','Uống (nước, thuốc)','N5','Ăn uống',NULL,'2026-10-14 04:04:00'),(7,'本','ほん','hon','BẢN','Danh từ','Sách, cuốn sách','N5','Trường học',NULL,'2026-10-14 04:04:00'),(8,'行く','いく','iku','HÀNH / ĐI','Động từ nhóm 1','Đi, tiến tới','N5','Du lịch & Di chuyển',NULL,'2026-10-14 04:04:00'),(9,'来る','くる','kuru','LAI','Động từ nhóm 3','Đến, tới đây','N5','Du lịch & Di chuyển',NULL,'2026-10-14 04:04:00'),(10,'家族','かぞく','kazoku','GIA TỘC','Danh từ','Gia đình, người thân trong nhà','N5','Gia đình',NULL,'2026-10-14 04:04:00'),(11,'美味しい','おいしい','oishii','MỸ VỊ','Tính từ đuôi い','Ngon miệng, thơm ngon','N5','Ẩm thực',NULL,'2026-10-14 04:04:00'),(12,'桜','さくら','sakura','ANH','Danh từ','Hoa anh đào - Quốc hoa của Nhật Bản','N5','Thiên nhiên',NULL,'2026-10-14 04:04:00'),(13,'勉強','べんきょう','benkyou','MIỄN CƯỠNG','Danh từ / Động từ','Học tập, nghiên cứu','N5','Trường học',NULL,'2026-10-14 04:04:00'),(14,'約束','やくそく','yakusoku','ƯỚC THÚC','Danh từ / Động từ','Lời hứa, cuộc hẹn','N4','Công việc & Giao tiếp',NULL,'2026-10-14 04:04:00'),(15,'準備','じゅんび','junbi','CHUẨN BỊ','Danh từ / Động từ','Sự chuẩn bị, sẵn sàng','N4','Công việc',NULL,'2026-10-14 04:04:00'),(16,'経験','けいけん','keiken','KINH NGHIỆM','Danh từ / Động từ','Kinh nghiệm, trải nghiệm thực tế','N3','Đời sống & Công việc',NULL,'2026-10-14 04:04:00'),(17,'こんにちは','こんにちは','konnichiwa',NULL,'Câu chào','Xin chào (dùng vào ban ngày)','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(18,'おはよう','おはよう','ohayou','TẢO','Câu chào','Chào buổi sáng','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(19,'こんばんは','こんばんは','konbanwa','KIM VÃN','Câu chào','Chào buổi tối','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(20,'ありがとう','ありがとう','arigatou','HỮU NAN','Câu cảm ơn','Cảm ơn, cảm ơn bạn rất nhiều','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(21,'すみません','すみません','sumimasen',NULL,'Câu xin lỗi / gọi người','Xin lỗi, làm phiền bạn','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(22,'さようなら','さようなら','sayounara',NULL,'Câu tạm biệt','Tạm biệt (khi chia tay lâu)','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(23,'はい','はい','hai',NULL,'Thán từ','Vâng, dạ, đúng vậy','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(24,'いいえ','いいえ','iie',NULL,'Thán từ','Không, không phải, không có chi','N5','Chào hỏi',NULL,'2026-11-17 14:26:15'),(25,'ご飯','ごはん','gohan','PHẠN','Danh từ','Cơm, bữa ăn gia đình','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(26,'水','みず','mizu','THỦY','Danh từ','Nước, nước uống','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(27,'お茶','おちゃ','ocha','TRÀ','Danh từ','Trà xanh Nhật Bản, nước chè','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(28,'パン','パン','pan',NULL,'Danh từ (Katakana)','Bánh mì','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(29,'魚','さかな','sakana','NGƯ','Danh từ','Con cá, món cá','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(30,'肉','にく','niku','NHỤC','Danh từ','Thịt (heo, bò, gà...)','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(31,'卵','たまご','tamago','NOÃN','Danh từ','Quả trứng','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(32,'果物','くだもの','kudamono','QUẢ VẬT','Danh từ','Trái cây, hoa quả','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(33,'りんご','りんご','ringo','LÂM CẦM','Danh từ','Quả táo','N5','Ăn uống',NULL,'2026-11-17 14:26:15'),(34,'人','ひと','hito','NHÂN','Danh từ','Con người, người','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(35,'父','ちち','chichi','PHỤ','Danh từ','Bố, cha (khi nói về bố mình)','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(36,'母','はは','haha','MẪU','Danh từ','Mẹ (khi nói về mẹ mình)','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(37,'兄','あに','ani','HUYNH','Danh từ','Anh trai của tôi','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(38,'姉','あね','ane','TỶ','Danh từ','Chị gái của tôi','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(39,'弟','おとうと','otouto','ĐỆ','Danh từ','Em trai của tôi','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(40,'妹','いもうと','imouto','MUỘI','Danh từ','Em gái của tôi','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(41,'子供','こども','kodomo','TỬ CUNG','Danh từ','Đứa trẻ, trẻ em, con cái','N5','Gia đình',NULL,'2026-11-17 14:26:15'),(42,'犬','いぬ','inu','KHUYỂN','Danh từ','Con chó','N5','Động vật',NULL,'2026-11-17 14:26:15'),(43,'猫','ねこ','neko','MIÊU','Danh từ','Con mèo','N5','Động vật',NULL,'2026-11-17 14:26:15'),(44,'鳥','とり','tori','ĐIỂU','Danh từ','Con chim','N5','Động vật',NULL,'2026-11-17 14:26:15'),(45,'花','はな','hana','HOA','Danh từ','Bông hoa, hoa','N5','Thiên nhiên',NULL,'2026-11-17 14:26:15'),(46,'山','やま','yama','SƠN','Danh từ','Ngọn núi, núi','N5','Thiên nhiên',NULL,'2026-11-17 14:26:15'),(47,'川','かわ','kawa','XUYÊN','Danh từ','Dòng sông, con sông','N5','Thiên nhiên',NULL,'2026-11-17 14:26:15'),(48,'雨','あめ','ame','VŨ','Danh từ','Cơn mưa, trời mưa','N5','Thời tiết',NULL,'2026-11-17 14:26:15'),(49,'雪','ゆき','yuki','TUYẾT','Danh từ','Tuyết rơi, bông tuyết','N5','Thời tiết',NULL,'2026-11-17 14:26:15'),(50,'空','そら','sora','KHÔNG','Danh từ','Bầu trời','N5','Thiên nhiên',NULL,'2026-11-17 14:26:15'),(51,'家','いえ','ie','GIA','Danh từ','Ngôi nhà, nhà của mình','N5','Đời sống',NULL,'2026-11-17 14:26:15'),(52,'部屋','へや','heya','BỘ ỐC','Danh từ','Căn phòng','N5','Đời sống',NULL,'2026-11-17 14:26:15'),(53,'机','つくえ','tsukue','KỶ','Danh từ','Cái bàn làm việc, bàn học','N5','Đồ dùng',NULL,'2026-11-17 14:26:15'),(54,'椅子','いす','isu','Y TỬ','Danh từ','Cái ghế ngồi','N5','Đồ dùng',NULL,'2026-11-17 14:26:15'),(55,'車','くるま','kuruma','XA','Danh từ','Xe hơi, ô tô, xe cộ','N5','Đời sống',NULL,'2026-11-17 14:26:15'),(56,'電車','でんしゃ','densha','ĐIỆN XA','Danh từ','Tàu điện ngầm / Tàu điện','N5','Đời sống',NULL,'2026-11-17 14:26:15'),(57,'電話','でんわ','denwa','ĐIỆN THOẠI','Danh từ','Điện thoại, cuộc gọi','N5','Đời sống',NULL,'2026-11-17 14:26:15'),(58,'鞄','かばん','kaban',NULL,'Danh từ','Túi xách, cặp sách','N5','Đồ dùng',NULL,'2026-11-17 14:26:15'),(59,'時計','とけい','tokei','THỜI KẾ','Danh từ','Đồng hồ đeo tay / để bàn','N5','Đồ dùng',NULL,'2026-11-17 14:26:15'),(60,'お金','おかね','okane','KIM','Danh từ','Tiền bạc','N5','Đời sống',NULL,'2026-11-17 14:26:15'),(61,'今日','きょう','kyou','KIM NHẬT','Danh từ','Hôm nay','N5','Thời gian',NULL,'2026-11-17 14:26:15'),(62,'明日','あした','ashita','MINH NHẬT','Danh từ','Ngày mai','N5','Thời gian',NULL,'2026-11-17 14:26:15'),(63,'昨日','きのう','kinou','TÁC NHẬT','Danh từ','Hôm qua','N5','Thời gian',NULL,'2026-11-17 14:26:15'),(64,'今','いま','ima','KIM','Danh từ / Phó từ','Bây giờ, hiện tại','N5','Thời gian',NULL,'2026-11-17 14:26:15'),(65,'朝','あさ','asa','TRIÊU','Danh từ','Buổi sáng','N5','Thời gian',NULL,'2026-11-17 14:26:15'),(66,'昼','ひる','hiru','TRÚ','Danh từ','Buổi trưa, ban ngày','N5','Thời gian',NULL,'2026-11-17 14:26:15'),(67,'夜','よる','yoru','DẠ','Danh từ','Buổi tối, ban đêm','N5','Thời gian',NULL,'2026-11-17 14:26:15'),(68,'見る','みる','miru','KIẾN','Động từ nhóm 2','Nhìn, xem, ngắm nhìn','N5','Hành động',NULL,'2026-11-17 14:26:15'),(69,'聞く','きく','kiku','VĂN','Động từ nhóm 1','Nghe (nhạc, đài), hỏi thăm','N5','Hành động',NULL,'2026-11-17 14:26:15'),(70,'読む','よむ','yomu','ĐỘC','Động từ nhóm 1','Đọc (sách, báo)','N5','Hành động',NULL,'2026-11-17 14:26:15'),(71,'書く','かく','kaku','THƯ','Động từ nhóm 1','Viết, vẽ','N5','Hành động',NULL,'2026-11-17 14:26:15'),(72,'買う','かう','kau','MÃI','Động từ nhóm 1','Mua sắm, mua hàng','N5','Hành động',NULL,'2026-11-17 14:26:15'),(73,'話す','はなす','hanasu','THOẠI','Động từ nhóm 1','Nói chuyện, trò chuyện','N5','Hành động',NULL,'2026-11-17 14:26:15'),(74,'勉強する','べんきょうする','benkyou suru','MIỄN CƯỠNG','Động từ nhóm 3','Học tập, nghiên cứu','N5','Học tập',NULL,'2026-11-17 14:26:15'),(75,'大きい','おおきい','ookii','ĐẠI','Tính từ đuôi -i','To, lớn, vĩ đại','N5','Tính chất',NULL,'2026-11-17 14:26:15'),(76,'小さい','ちいさい','chiisai','TIỂU','Tính từ đuôi -i','Nhỏ, bé','N5','Tính chất',NULL,'2026-11-17 14:26:15'),(77,'良い','いい','ii','LƯƠNG','Tính từ đuôi -i','Tốt, đẹp, hay','N5','Tính chất',NULL,'2026-11-17 14:26:15'),(78,'高い','たかい','takai','CAO','Tính từ đuôi -i','Cao (độ cao), đắt tiền (giá cả)','N5','Tính chất',NULL,'2026-11-17 14:26:15'),(79,'安い','やすい','yasui','AN','Tính từ đuôi -i','Rẻ (giá cả phải chăng)','N5','Tính chất',NULL,'2026-11-17 14:26:15'),(80,'新しい','あたらしい','atarashii','TÂN','Tính từ đuôi -i','Mới, mới mẻ','N5','Tính chất',NULL,'2026-11-17 14:26:15'),(81,'楽しい','たのしい','tanoshii','LẠC','Tính từ đuôi -i','Vui vẻ, hào hứng','N5','Tính chất',NULL,'2026-11-17 14:26:15'),(82,'好き','すき','suki','HẢO','Tính từ đuôi -na','Thích, yêu thích','N5','Cảm xúc',NULL,'2026-11-17 14:26:15'),(83,'白','しろ','shiro','BẠCH','Danh từ / Tính từ','Màu trắng','N5','Màu sắc',NULL,'2026-11-17 14:26:15'),(84,'黒','くろ','kuro','HẮC','Danh từ / Tính từ','Màu đen','N5','Màu sắc',NULL,'2026-11-17 14:26:15'),(85,'赤','あか','aka','XÍCH','Danh từ / Tính từ','Màu đỏ','N5','Màu sắc',NULL,'2026-11-17 14:26:15'),(86,'青','あお','ao','THANH','Danh từ / Tính từ','Màu xanh da trời / xanh lam','N5','Màu sắc',NULL,'2026-11-17 14:26:15');
/*!40000 ALTER TABLE `vocabulary` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 11:14:47
