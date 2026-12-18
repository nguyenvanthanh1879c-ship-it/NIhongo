import { VocabularyWord, KanjiItem, GrammarLesson, Achievement, DailyQuest } from '../types';

export const INITIAL_VOCABULARY: VocabularyWord[] = [
  {
    "id": 1,
    "word": "先生",
    "reading": "せんせい",
    "romaji": "sensei",
    "han_viet": "TIÊN SINH",
    "word_type": "Danh từ",
    "meaning": "Thầy giáo, cô giáo, bác sĩ, người đi trước",
    "jlpt_level": "N5",
    "topic": "Trường học",
    "examples": [
      {
        "japanese": "田中先生は日本語を教えています。",
        "furigana": "たなか せんせい は にほんご を おしえています。",
        "vietnamese": "Thầy Tanaka đang dạy tiếng Nhật."
      }
    ]
  },
  {
    "id": 2,
    "word": "学生",
    "reading": "がくせい",
    "romaji": "gakusei",
    "han_viet": "HỌC SINH",
    "word_type": "Danh từ",
    "meaning": "Học sinh, sinh viên",
    "jlpt_level": "N5",
    "topic": "Trường học",
    "examples": []
  },
  {
    "id": 3,
    "word": "日本語",
    "reading": "にほんご",
    "romaji": "nihongo",
    "han_viet": "NHẬT BẢN NGỮ",
    "word_type": "Danh từ",
    "meaning": "Tiếng Nhật",
    "jlpt_level": "N5",
    "topic": "Ngôn ngữ",
    "examples": [
      {
        "japanese": "毎日日本語を２時間勉強します。",
        "furigana": "まいにち にほんご を にじかん べんきょうします。",
        "vietnamese": "Mỗi ngày tôi học tiếng Nhật 2 tiếng."
      }
    ]
  },
  {
    "id": 4,
    "word": "友達",
    "reading": "ともだち",
    "romaji": "tomodachi",
    "han_viet": "HỮU ĐẠT",
    "word_type": "Danh từ",
    "meaning": "Bạn bè, bạn thân",
    "jlpt_level": "N5",
    "topic": "Gia đình & Xã hội",
    "examples": []
  },
  {
    "id": 5,
    "word": "食べる",
    "reading": "たべる",
    "romaji": "taberu",
    "han_viet": "THỰC",
    "word_type": "Động từ nhóm 2",
    "meaning": "Ăn, dùng bữa",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "朝ごはんにパンを食べました。",
        "furigana": "あさごはん に パン を たべました。",
        "vietnamese": "Tôi đã ăn bánh mì vào bữa sáng."
      }
    ]
  },
  {
    "id": 6,
    "word": "飲む",
    "reading": "のむ",
    "romaji": "nomu",
    "han_viet": "ẨM",
    "word_type": "Động từ nhóm 1",
    "meaning": "Uống (nước, thuốc)",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": []
  },
  {
    "id": 7,
    "word": "本",
    "reading": "ほん",
    "romaji": "hon",
    "han_viet": "BẢN",
    "word_type": "Danh từ",
    "meaning": "Sách, cuốn sách",
    "jlpt_level": "N5",
    "topic": "Trường học",
    "examples": []
  },
  {
    "id": 8,
    "word": "行く",
    "reading": "いく",
    "romaji": "iku",
    "han_viet": "HÀNH / ĐI",
    "word_type": "Động từ nhóm 1",
    "meaning": "Đi, tiến tới",
    "jlpt_level": "N5",
    "topic": "Du lịch & Di chuyển",
    "examples": [
      {
        "japanese": "明日、東京へ行きます。",
        "furigana": "あした、とうきょう へ いきます。",
        "vietnamese": "Ngày mai tôi sẽ đi Tokyo."
      }
    ]
  },
  {
    "id": 9,
    "word": "来る",
    "reading": "くる",
    "romaji": "kuru",
    "han_viet": "LAI",
    "word_type": "Động từ nhóm 3",
    "meaning": "Đến, tới đây",
    "jlpt_level": "N5",
    "topic": "Du lịch & Di chuyển",
    "examples": []
  },
  {
    "id": 10,
    "word": "家族",
    "reading": "かぞく",
    "romaji": "kazoku",
    "han_viet": "GIA TỘC",
    "word_type": "Danh từ",
    "meaning": "Gia đình, người thân trong nhà",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": []
  },
  {
    "id": 11,
    "word": "美味しい",
    "reading": "おいしい",
    "romaji": "oishii",
    "han_viet": "MỸ VỊ",
    "word_type": "Tính từ đuôi い",
    "meaning": "Ngon miệng, thơm ngon",
    "jlpt_level": "N5",
    "topic": "Ẩm thực",
    "examples": [
      {
        "japanese": "このラーメンはとても美味しいです。",
        "furigana": "この ラーメン は とても おいしい です。",
        "vietnamese": "Món mì ramen này rất ngon."
      }
    ]
  },
  {
    "id": 12,
    "word": "桜",
    "reading": "さくら",
    "romaji": "sakura",
    "han_viet": "ANH",
    "word_type": "Danh từ",
    "meaning": "Hoa anh đào - Quốc hoa của Nhật Bản",
    "jlpt_level": "N5",
    "topic": "Thiên nhiên",
    "examples": []
  },
  {
    "id": 13,
    "word": "勉強",
    "reading": "べんきょう",
    "romaji": "benkyou",
    "han_viet": "MIỄN CƯỠNG",
    "word_type": "Danh từ / Động từ",
    "meaning": "Học tập, nghiên cứu",
    "jlpt_level": "N5",
    "topic": "Trường học",
    "examples": []
  },
  {
    "id": 14,
    "word": "約束",
    "reading": "やくそく",
    "romaji": "yakusoku",
    "han_viet": "ƯỚC THÚC",
    "word_type": "Danh từ / Động từ",
    "meaning": "Lời hứa, cuộc hẹn",
    "jlpt_level": "N4",
    "topic": "Công việc & Giao tiếp",
    "examples": []
  },
  {
    "id": 15,
    "word": "準備",
    "reading": "じゅんび",
    "romaji": "junbi",
    "han_viet": "CHUẨN BỊ",
    "word_type": "Danh từ / Động từ",
    "meaning": "Sự chuẩn bị, sẵn sàng",
    "jlpt_level": "N4",
    "topic": "Công việc",
    "examples": []
  },
  {
    "id": 16,
    "word": "経験",
    "reading": "けいけん",
    "romaji": "keiken",
    "han_viet": "KINH NGHIỆM",
    "word_type": "Danh từ / Động từ",
    "meaning": "Kinh nghiệm, trải nghiệm thực tế",
    "jlpt_level": "N3",
    "topic": "Đời sống & Công việc",
    "examples": []
  },
  {
    "id": 17,
    "word": "こんにちは",
    "reading": "こんにちは",
    "romaji": "konnichiwa",
    "han_viet": null,
    "word_type": "Câu chào",
    "meaning": "Xin chào (dùng vào ban ngày)",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "皆さん、こんにちは！",
        "furigana": "みなさん、こんにちは！",
        "vietnamese": "Xin chào mọi người!"
      }
    ]
  },
  {
    "id": 18,
    "word": "おはよう",
    "reading": "おはよう",
    "romaji": "ohayou",
    "han_viet": "TẢO",
    "word_type": "Câu chào",
    "meaning": "Chào buổi sáng",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "おはようございます、先生。",
        "furigana": "おはようございます、せんせい。",
        "vietnamese": "Em chào buổi sáng thầy/cô ạ."
      }
    ]
  },
  {
    "id": 19,
    "word": "こんばんは",
    "reading": "こんばんは",
    "romaji": "konbanwa",
    "han_viet": "KIM VÃN",
    "word_type": "Câu chào",
    "meaning": "Chào buổi tối",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "こんばんは、お元気ですか。",
        "furigana": "こんばんは、おげんき です か。",
        "vietnamese": "Chào buổi tối, bạn khỏe không?"
      }
    ]
  },
  {
    "id": 20,
    "word": "ありがとう",
    "reading": "ありがとう",
    "romaji": "arigatou",
    "han_viet": "HỮU NAN",
    "word_type": "Câu cảm ơn",
    "meaning": "Cảm ơn, cảm ơn bạn rất nhiều",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "手伝ってくれてありがとう。",
        "furigana": "てつだって くれて ありがとう。",
        "vietnamese": "Cảm ơn bạn đã giúp đỡ mình."
      }
    ]
  },
  {
    "id": 21,
    "word": "すみません",
    "reading": "すみません",
    "romaji": "sumimasen",
    "han_viet": null,
    "word_type": "Câu xin lỗi / gọi người",
    "meaning": "Xin lỗi, làm phiền bạn",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "すみません、駅はどこですか。",
        "furigana": "すみません、えき は どこ です か。",
        "vietnamese": "Xin lỗi, nhà ga ở đâu vậy ạ?"
      }
    ]
  },
  {
    "id": 22,
    "word": "さようなら",
    "reading": "さようなら",
    "romaji": "sayounara",
    "han_viet": null,
    "word_type": "Câu tạm biệt",
    "meaning": "Tạm biệt (khi chia tay lâu)",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "先生、さようなら。また明日。",
        "furigana": "せんせい、さようなら。また あした。",
        "vietnamese": "Em chào thầy, hẹn gặp lại thầy ngày mai."
      }
    ]
  },
  {
    "id": 23,
    "word": "はい",
    "reading": "はい",
    "romaji": "hai",
    "han_viet": null,
    "word_type": "Thán từ",
    "meaning": "Vâng, dạ, đúng vậy",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "はい、分かりました。",
        "furigana": "はい、わかりました。",
        "vietnamese": "Vâng, tôi đã hiểu rồi ạ."
      }
    ]
  },
  {
    "id": 24,
    "word": "いいえ",
    "reading": "いいえ",
    "romaji": "iie",
    "han_viet": null,
    "word_type": "Thán từ",
    "meaning": "Không, không phải, không có chi",
    "jlpt_level": "N5",
    "topic": "Chào hỏi",
    "examples": [
      {
        "japanese": "いいえ、大丈夫です。",
        "furigana": "いいえ、だいじょうぶ です。",
        "vietnamese": "Không sao đâu ạ."
      }
    ]
  },
  {
    "id": 25,
    "word": "ご飯",
    "reading": "ごはん",
    "romaji": "gohan",
    "han_viet": "PHẠN",
    "word_type": "Danh từ",
    "meaning": "Cơm, bữa ăn gia đình",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "朝ご飯を食べます。",
        "furigana": "あさごはん を たべます。",
        "vietnamese": "Tôi ăn bữa sáng."
      }
    ]
  },
  {
    "id": 26,
    "word": "水",
    "reading": "みず",
    "romaji": "mizu",
    "han_viet": "THỦY",
    "word_type": "Danh từ",
    "meaning": "Nước, nước uống",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "冷たい水をください。",
        "furigana": "つめたい みず を ください。",
        "vietnamese": "Xin vui lòng cho tôi nước lạnh."
      }
    ]
  },
  {
    "id": 27,
    "word": "お茶",
    "reading": "おちゃ",
    "romaji": "ocha",
    "han_viet": "TRÀ",
    "word_type": "Danh từ",
    "meaning": "Trà xanh Nhật Bản, nước chè",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "熱いお茶を飲みます。",
        "furigana": "あつい おちゃ を のみます。",
        "vietnamese": "Tôi uống trà nóng."
      }
    ]
  },
  {
    "id": 28,
    "word": "パン",
    "reading": "パン",
    "romaji": "pan",
    "han_viet": null,
    "word_type": "Danh từ (Katakana)",
    "meaning": "Bánh mì",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "毎朝パンを食べます。",
        "furigana": "まいあさ パン を たべます。",
        "vietnamese": "Mỗi sáng tôi đều ăn bánh mì."
      }
    ]
  },
  {
    "id": 29,
    "word": "魚",
    "reading": "さかな",
    "romaji": "sakana",
    "han_viet": "NGƯ",
    "word_type": "Danh từ",
    "meaning": "Con cá, món cá",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "日本の魚はとても新鮮です。",
        "furigana": "にほん の さかな は とても しんせん です。",
        "vietnamese": "Cá ở Nhật Bản rất tươi ngon."
      }
    ]
  },
  {
    "id": 30,
    "word": "肉",
    "reading": "にく",
    "romaji": "niku",
    "han_viet": "NHỤC",
    "word_type": "Danh từ",
    "meaning": "Thịt (heo, bò, gà...)",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "牛肉と豚肉が好きです。",
        "furigana": "ぎゅうにく と ぶたにく が すき です。",
        "vietnamese": "Tôi thích thịt bò và thịt heo."
      }
    ]
  },
  {
    "id": 31,
    "word": "卵",
    "reading": "たまご",
    "romaji": "tamago",
    "han_viet": "NOÃN",
    "word_type": "Danh từ",
    "meaning": "Quả trứng",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "卵焼きを作ります。",
        "furigana": "たまごやき を つくります。",
        "vietnamese": "Tôi làm món trứng cuộn."
      }
    ]
  },
  {
    "id": 32,
    "word": "果物",
    "reading": "くだもの",
    "romaji": "kudamono",
    "han_viet": "QUẢ VẬT",
    "word_type": "Danh từ",
    "meaning": "Trái cây, hoa quả",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "甘い果物が好きです。",
        "furigana": "あまい くだもの が すき です。",
        "vietnamese": "Tôi thích các loại hoa quả ngọt."
      }
    ]
  },
  {
    "id": 33,
    "word": "りんご",
    "reading": "りんご",
    "romaji": "ringo",
    "han_viet": "LÂM CẦM",
    "word_type": "Danh từ",
    "meaning": "Quả táo",
    "jlpt_level": "N5",
    "topic": "Ăn uống",
    "examples": [
      {
        "japanese": "赤いりんごを食べます。",
        "furigana": "あかい りんご を たべます。",
        "vietnamese": "Tôi ăn quả táo màu đỏ."
      }
    ]
  },
  {
    "id": 34,
    "word": "人",
    "reading": "ひと",
    "romaji": "hito",
    "han_viet": "NHÂN",
    "word_type": "Danh từ",
    "meaning": "Con người, người",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "あの人は誰ですか。",
        "furigana": "あの ひと は だれ です か。",
        "vietnamese": "Người kia là ai thế ạ?"
      }
    ]
  },
  {
    "id": 35,
    "word": "父",
    "reading": "ちち",
    "romaji": "chichi",
    "han_viet": "PHỤ",
    "word_type": "Danh từ",
    "meaning": "Bố, cha (khi nói về bố mình)",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "父は会社員です。",
        "furigana": "ちち は かいしゃいん です。",
        "vietnamese": "Bố tôi là nhân viên công ty."
      }
    ]
  },
  {
    "id": 36,
    "word": "母",
    "reading": "はは",
    "romaji": "haha",
    "han_viet": "MẪU",
    "word_type": "Danh từ",
    "meaning": "Mẹ (khi nói về mẹ mình)",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "母の手料理が大好きです。",
        "furigana": "はは の てりょうり が だいすき です。",
        "vietnamese": "Tôi rất thích món ăn mẹ nấu."
      }
    ]
  },
  {
    "id": 37,
    "word": "兄",
    "reading": "あに",
    "romaji": "ani",
    "han_viet": "HUYNH",
    "word_type": "Danh từ",
    "meaning": "Anh trai của tôi",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "兄は東京に住んでいます。",
        "furigana": "あに は とうきょう に すんでいます。",
        "vietnamese": "Anh trai tôi đang sống ở Tokyo."
      }
    ]
  },
  {
    "id": 38,
    "word": "姉",
    "reading": "あね",
    "romaji": "ane",
    "han_viet": "TỶ",
    "word_type": "Danh từ",
    "meaning": "Chị gái của tôi",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "姉はピアノが上手です。",
        "furigana": "あね は ピアノ が じょうず です。",
        "vietnamese": "Chị gái tôi chơi piano rất giỏi."
      }
    ]
  },
  {
    "id": 39,
    "word": "弟",
    "reading": "おとうと",
    "romaji": "otouto",
    "han_viet": "ĐỆ",
    "word_type": "Danh từ",
    "meaning": "Em trai của tôi",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "弟とサッカーをします。",
        "furigana": "おとうと と サッカー を します。",
        "vietnamese": "Tôi đá bóng cùng em trai."
      }
    ]
  },
  {
    "id": 40,
    "word": "妹",
    "reading": "いもうと",
    "romaji": "imouto",
    "han_viet": "MUỘI",
    "word_type": "Danh từ",
    "meaning": "Em gái của tôi",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "妹は高校生です。",
        "furigana": "いもうと は こうこうせい です。",
        "vietnamese": "Em gái tôi là học sinh cấp 3."
      }
    ]
  },
  {
    "id": 41,
    "word": "子供",
    "reading": "こども",
    "romaji": "kodomo",
    "han_viet": "TỬ CUNG",
    "word_type": "Danh từ",
    "meaning": "Đứa trẻ, trẻ em, con cái",
    "jlpt_level": "N5",
    "topic": "Gia đình",
    "examples": [
      {
        "japanese": "子供たちが公園で遊んでいます。",
        "furigana": "こどもたち が こうえん で あそんでいます。",
        "vietnamese": "Lũ trẻ đang chơi đùa ở công viên."
      }
    ]
  },
  {
    "id": 42,
    "word": "犬",
    "reading": "いぬ",
    "romaji": "inu",
    "han_viet": "KHUYỂN",
    "word_type": "Danh từ",
    "meaning": "Con chó",
    "jlpt_level": "N5",
    "topic": "Động vật",
    "examples": [
      {
        "japanese": "白い犬を飼っています。",
        "furigana": "しろい いぬ を かっています。",
        "vietnamese": "Tôi đang nuôi một chú chó trắng."
      }
    ]
  },
  {
    "id": 43,
    "word": "猫",
    "reading": "ねこ",
    "romaji": "neko",
    "han_viet": "MIÊU",
    "word_type": "Danh từ",
    "meaning": "Con mèo",
    "jlpt_level": "N5",
    "topic": "Động vật",
    "examples": [
      {
        "japanese": "猫が窓の近くで寝ています。",
        "furigana": "ねこ が まど の ちかく で ねています。",
        "vietnamese": "Con mèo đang ngủ bên cạnh cửa sổ."
      }
    ]
  },
  {
    "id": 44,
    "word": "鳥",
    "reading": "とり",
    "romaji": "tori",
    "han_viet": "ĐIỂU",
    "word_type": "Danh từ",
    "meaning": "Con chim",
    "jlpt_level": "N5",
    "topic": "Động vật",
    "examples": [
      {
        "japanese": "空に鳥がたくさん飛んでいます。",
        "furigana": "そら に とり が たくさん とんでいます。",
        "vietnamese": "Trên bầu trời có rất nhiều chim đang bay."
      }
    ]
  },
  {
    "id": 45,
    "word": "花",
    "reading": "はな",
    "romaji": "hana",
    "han_viet": "HOA",
    "word_type": "Danh từ",
    "meaning": "Bông hoa, hoa",
    "jlpt_level": "N5",
    "topic": "Thiên nhiên",
    "examples": [
      {
        "japanese": "庭にきれいな花が咲きました。",
        "furigana": "にわ に きれいな はな が さきました。",
        "vietnamese": "Trong vườn những bông hoa đẹp đã nở."
      }
    ]
  },
  {
    "id": 46,
    "word": "山",
    "reading": "やま",
    "romaji": "yama",
    "han_viet": "SƠN",
    "word_type": "Danh từ",
    "meaning": "Ngọn núi, núi",
    "jlpt_level": "N5",
    "topic": "Thiên nhiên",
    "examples": [
      {
        "japanese": "富士山は日本で一番高い山です。",
        "furigana": "ふじさん は にほん で いちばん たかい やま です。",
        "vietnamese": "Núi Phú Sĩ là ngọn núi cao nhất Nhật Bản."
      }
    ]
  },
  {
    "id": 47,
    "word": "川",
    "reading": "かわ",
    "romaji": "kawa",
    "han_viet": "XUYÊN",
    "word_type": "Danh từ",
    "meaning": "Dòng sông, con sông",
    "jlpt_level": "N5",
    "topic": "Thiên nhiên",
    "examples": [
      {
        "japanese": "川の水がとてもきれいです。",
        "furigana": "かわ の みず が とても きれい です。",
        "vietnamese": "Nước sông rất trong và sạch."
      }
    ]
  },
  {
    "id": 48,
    "word": "雨",
    "reading": "あめ",
    "romaji": "ame",
    "han_viet": "VŨ",
    "word_type": "Danh từ",
    "meaning": "Cơn mưa, trời mưa",
    "jlpt_level": "N5",
    "topic": "Thời tiết",
    "examples": [
      {
        "japanese": "今日は雨が降っています。",
        "furigana": "きょう は あめ が ふっています。",
        "vietnamese": "Hôm nay trời đang mưa."
      }
    ]
  },
  {
    "id": 49,
    "word": "雪",
    "reading": "ゆき",
    "romaji": "yuki",
    "han_viet": "TUYẾT",
    "word_type": "Danh từ",
    "meaning": "Tuyết rơi, bông tuyết",
    "jlpt_level": "N5",
    "topic": "Thời tiết",
    "examples": [
      {
        "japanese": "冬になると雪が降ります。",
        "furigana": "ふゆ に なると ゆき が ふります。",
        "vietnamese": "Mùa đông đến thì tuyết rơi."
      }
    ]
  },
  {
    "id": 50,
    "word": "空",
    "reading": "そら",
    "romaji": "sora",
    "han_viet": "KHÔNG",
    "word_type": "Danh từ",
    "meaning": "Bầu trời",
    "jlpt_level": "N5",
    "topic": "Thiên nhiên",
    "examples": [
      {
        "japanese": "青い空が広がっています。",
        "furigana": "あおい そら が ひろがっています。",
        "vietnamese": "Bầu trời trong xanh trải rộng."
      }
    ]
  },
  {
    "id": 51,
    "word": "家",
    "reading": "いえ",
    "romaji": "ie",
    "han_viet": "GIA",
    "word_type": "Danh từ",
    "meaning": "Ngôi nhà, nhà của mình",
    "jlpt_level": "N5",
    "topic": "Đời sống",
    "examples": [
      {
        "japanese": "夕方６時に家へ帰ります。",
        "furigana": "ゆうがた ろくじ に いえ へ かえります。",
        "vietnamese": "Buổi chiều 6 giờ tôi về nhà."
      }
    ]
  },
  {
    "id": 52,
    "word": "部屋",
    "reading": "へや",
    "romaji": "heya",
    "han_viet": "BỘ ỐC",
    "word_type": "Danh từ",
    "meaning": "Căn phòng",
    "jlpt_level": "N5",
    "topic": "Đời sống",
    "examples": [
      {
        "japanese": "私の部屋は２階にあります。",
        "furigana": "わたし の へや は にかい に あります。",
        "vietnamese": "Phòng của tôi nằm ở tầng 2."
      }
    ]
  },
  {
    "id": 53,
    "word": "机",
    "reading": "つくえ",
    "romaji": "tsukue",
    "han_viet": "KỶ",
    "word_type": "Danh từ",
    "meaning": "Cái bàn làm việc, bàn học",
    "jlpt_level": "N5",
    "topic": "Đồ dùng",
    "examples": [
      {
        "japanese": "机の上に本があります。",
        "furigana": "つくえ の うえ に ほん が あります。",
        "vietnamese": "Trên bàn có cuốn sách."
      }
    ]
  },
  {
    "id": 54,
    "word": "椅子",
    "reading": "いす",
    "romaji": "isu",
    "han_viet": "Y TỬ",
    "word_type": "Danh từ",
    "meaning": "Cái ghế ngồi",
    "jlpt_level": "N5",
    "topic": "Đồ dùng",
    "examples": [
      {
        "japanese": "どうぞ椅子にお座りください。",
        "furigana": "どうぞ いす に おすわり ください。",
        "vietnamese": "Xin mời bạn ngồi xuống ghế."
      }
    ]
  },
  {
    "id": 55,
    "word": "車",
    "reading": "くるま",
    "romaji": "kuruma",
    "han_viet": "XA",
    "word_type": "Danh từ",
    "meaning": "Xe hơi, ô tô, xe cộ",
    "jlpt_level": "N5",
    "topic": "Đời sống",
    "examples": [
      {
        "japanese": "新しい車を買いました。",
        "furigana": "あたらしい くるま を かいました。",
        "vietnamese": "Tôi đã mua một chiếc xe hơi mới."
      }
    ]
  },
  {
    "id": 56,
    "word": "電車",
    "reading": "でんしゃ",
    "romaji": "densha",
    "han_viet": "ĐIỆN XA",
    "word_type": "Danh từ",
    "meaning": "Tàu điện ngầm / Tàu điện",
    "jlpt_level": "N5",
    "topic": "Đời sống",
    "examples": [
      {
        "japanese": "電車で会社へ通います。",
        "furigana": "でんしゃ で かいしゃ へ かよいます。",
        "vietnamese": "Tôi đi làm bằng tàu điện."
      }
    ]
  },
  {
    "id": 57,
    "word": "電話",
    "reading": "でんわ",
    "romaji": "denwa",
    "han_viet": "ĐIỆN THOẠI",
    "word_type": "Danh từ",
    "meaning": "Điện thoại, cuộc gọi",
    "jlpt_level": "N5",
    "topic": "Đời sống",
    "examples": [
      {
        "japanese": "友達から電話がありました。",
        "furigana": "ともだち から でんわ が ありました。",
        "vietnamese": "Có cuộc gọi từ bạn bè."
      }
    ]
  },
  {
    "id": 58,
    "word": "鞄",
    "reading": "かばん",
    "romaji": "kaban",
    "han_viet": null,
    "word_type": "Danh từ",
    "meaning": "Túi xách, cặp sách",
    "jlpt_level": "N5",
    "topic": "Đồ dùng",
    "examples": [
      {
        "japanese": "鞄の中に財布があります。",
        "furigana": "かばん の なか に さいふ が あります。",
        "vietnamese": "Trong túi xách có cái ví."
      }
    ]
  },
  {
    "id": 59,
    "word": "時計",
    "reading": "とけい",
    "romaji": "tokei",
    "han_viet": "THỜI KẾ",
    "word_type": "Danh từ",
    "meaning": "Đồng hồ đeo tay / để bàn",
    "jlpt_level": "N5",
    "topic": "Đồ dùng",
    "examples": [
      {
        "japanese": "この時計はとても正確です。",
        "furigana": "この とけい は とても せいかく です。",
        "vietnamese": "Chiếc đồng hồ này rất chính xác."
      }
    ]
  },
  {
    "id": 60,
    "word": "お金",
    "reading": "おかね",
    "romaji": "okane",
    "han_viet": "KIM",
    "word_type": "Danh từ",
    "meaning": "Tiền bạc",
    "jlpt_level": "N5",
    "topic": "Đời sống",
    "examples": [
      {
        "japanese": "お金を銀行に預けます。",
        "furigana": "おかね を ぎんこう に あずけます。",
        "vietnamese": "Tôi gửi tiền vào ngân hàng."
      }
    ]
  },
  {
    "id": 61,
    "word": "今日",
    "reading": "きょう",
    "romaji": "kyou",
    "han_viet": "KIM NHẬT",
    "word_type": "Danh từ",
    "meaning": "Hôm nay",
    "jlpt_level": "N5",
    "topic": "Thời gian",
    "examples": [
      {
        "japanese": "今日はとてもいい天気ですね。",
        "furigana": "きょう は とても いい てんき です ね。",
        "vietnamese": "Hôm nay thời tiết đẹp quá nhỉ."
      }
    ]
  },
  {
    "id": 62,
    "word": "明日",
    "reading": "あした",
    "romaji": "ashita",
    "han_viet": "MINH NHẬT",
    "word_type": "Danh từ",
    "meaning": "Ngày mai",
    "jlpt_level": "N5",
    "topic": "Thời gian",
    "examples": [
      {
        "japanese": "明日テストがあります。",
        "furigana": "あした テスト が あります。",
        "vietnamese": "Ngày mai tôi có bài kiểm tra."
      }
    ]
  },
  {
    "id": 63,
    "word": "昨日",
    "reading": "きのう",
    "romaji": "kinou",
    "han_viet": "TÁC NHẬT",
    "word_type": "Danh từ",
    "meaning": "Hôm qua",
    "jlpt_level": "N5",
    "topic": "Thời gian",
    "examples": [
      {
        "japanese": "昨日映画を見ました。",
        "furigana": "きのう えいが を みました。",
        "vietnamese": "Hôm qua tôi đã xem phim."
      }
    ]
  },
  {
    "id": 64,
    "word": "今",
    "reading": "いま",
    "romaji": "ima",
    "han_viet": "KIM",
    "word_type": "Danh từ / Phó từ",
    "meaning": "Bây giờ, hiện tại",
    "jlpt_level": "N5",
    "topic": "Thời gian",
    "examples": [
      {
        "japanese": "今何時ですか。",
        "furigana": "いま なんじ です か。",
        "vietnamese": "Bây giờ là mấy giờ rồi?"
      }
    ]
  },
  {
    "id": 65,
    "word": "朝",
    "reading": "あさ",
    "romaji": "asa",
    "han_viet": "TRIÊU",
    "word_type": "Danh từ",
    "meaning": "Buổi sáng",
    "jlpt_level": "N5",
    "topic": "Thời gian",
    "examples": [
      {
        "japanese": "毎朝ジョギングをします。",
        "furigana": "まいあさ ジョギング を します。",
        "vietnamese": "Mỗi sáng tôi đều chạy bộ."
      }
    ]
  },
  {
    "id": 66,
    "word": "昼",
    "reading": "ひる",
    "romaji": "hiru",
    "han_viet": "TRÚ",
    "word_type": "Danh từ",
    "meaning": "Buổi trưa, ban ngày",
    "jlpt_level": "N5",
    "topic": "Thời gian",
    "examples": [
      {
        "japanese": "お昼ご飯を一緒に食べましょう。",
        "furigana": "おひるごはん を いっしょに たべましょう。",
        "vietnamese": "Cùng nhau ăn cơm trưa nhé."
      }
    ]
  },
  {
    "id": 67,
    "word": "夜",
    "reading": "よる",
    "romaji": "yoru",
    "han_viet": "DẠ",
    "word_type": "Danh từ",
    "meaning": "Buổi tối, ban đêm",
    "jlpt_level": "N5",
    "topic": "Thời gian",
    "examples": [
      {
        "japanese": "夜１１時に寝ます。",
        "furigana": "よる じゅういちじ に ねます。",
        "vietnamese": "Buổi tối 11 giờ tôi đi ngủ."
      }
    ]
  },
  {
    "id": 68,
    "word": "見る",
    "reading": "みる",
    "romaji": "miru",
    "han_viet": "KIẾN",
    "word_type": "Động từ nhóm 2",
    "meaning": "Nhìn, xem, ngắm nhìn",
    "jlpt_level": "N5",
    "topic": "Hành động",
    "examples": [
      {
        "japanese": "テレビを見ます。",
        "furigana": "テレビ を みます。",
        "vietnamese": "Tôi xem tivi."
      }
    ]
  },
  {
    "id": 69,
    "word": "聞く",
    "reading": "きく",
    "romaji": "kiku",
    "han_viet": "VĂN",
    "word_type": "Động từ nhóm 1",
    "meaning": "Nghe (nhạc, đài), hỏi thăm",
    "jlpt_level": "N5",
    "topic": "Hành động",
    "examples": [
      {
        "japanese": "音楽を聞くのが好きです。",
        "furigana": "おんがく を きく の が すき です。",
        "vietnamese": "Tôi thích nghe âm nhạc."
      }
    ]
  },
  {
    "id": 70,
    "word": "読む",
    "reading": "よむ",
    "romaji": "yomu",
    "han_viet": "ĐỘC",
    "word_type": "Động từ nhóm 1",
    "meaning": "Đọc (sách, báo)",
    "jlpt_level": "N5",
    "topic": "Hành động",
    "examples": [
      {
        "japanese": "毎晩本を読みます。",
        "furigana": "まいばん ほん を よみます。",
        "vietnamese": "Mỗi tối tôi đều đọc sách."
      }
    ]
  },
  {
    "id": 71,
    "word": "書く",
    "reading": "かく",
    "romaji": "kaku",
    "han_viet": "THƯ",
    "word_type": "Động từ nhóm 1",
    "meaning": "Viết, vẽ",
    "jlpt_level": "N5",
    "topic": "Hành động",
    "examples": [
      {
        "japanese": "漢字をノートに書きます。",
        "furigana": "かんじ を ノート に かきます。",
        "vietnamese": "Tôi viết chữ Hán vào vở ghi."
      }
    ]
  },
  {
    "id": 72,
    "word": "買う",
    "reading": "かう",
    "romaji": "kau",
    "han_viet": "MÃI",
    "word_type": "Động từ nhóm 1",
    "meaning": "Mua sắm, mua hàng",
    "jlpt_level": "N5",
    "topic": "Hành động",
    "examples": [
      {
        "japanese": "スーパーで野菜を買いました。",
        "furigana": "スーパー で やさい を かいました。",
        "vietnamese": "Tôi đã mua rau ở siêu thị."
      }
    ]
  },
  {
    "id": 73,
    "word": "話す",
    "reading": "はなす",
    "romaji": "hanasu",
    "han_viet": "THOẠI",
    "word_type": "Động từ nhóm 1",
    "meaning": "Nói chuyện, trò chuyện",
    "jlpt_level": "N5",
    "topic": "Hành động",
    "examples": [
      {
        "japanese": "日本語で友達と話します。",
        "furigana": "にほんご で ともだち と はなします。",
        "vietnamese": "Tôi trò chuyện với bạn bằng tiếng Nhật."
      }
    ]
  },
  {
    "id": 74,
    "word": "勉強する",
    "reading": "べんきょうする",
    "romaji": "benkyou suru",
    "han_viet": "MIỄN CƯỠNG",
    "word_type": "Động từ nhóm 3",
    "meaning": "Học tập, nghiên cứu",
    "jlpt_level": "N5",
    "topic": "Học tập",
    "examples": [
      {
        "japanese": "毎日日本語を勉強します。",
        "furigana": "まいにち にほんご を べんきょう します。",
        "vietnamese": "Mỗi ngày tôi đều học tiếng Nhật."
      }
    ]
  },
  {
    "id": 75,
    "word": "大きい",
    "reading": "おおきい",
    "romaji": "ookii",
    "han_viet": "ĐẠI",
    "word_type": "Tính từ đuôi -i",
    "meaning": "To, lớn, vĩ đại",
    "jlpt_level": "N5",
    "topic": "Tính chất",
    "examples": [
      {
        "japanese": "大きい犬がいます。",
        "furigana": "おおきい いぬ が います。",
        "vietnamese": "Có một con chó to lớn."
      }
    ]
  },
  {
    "id": 76,
    "word": "小さい",
    "reading": "ちいさい",
    "romaji": "chiisai",
    "han_viet": "TIỂU",
    "word_type": "Tính từ đuôi -i",
    "meaning": "Nhỏ, bé",
    "jlpt_level": "N5",
    "topic": "Tính chất",
    "examples": [
      {
        "japanese": "小さい鳥が歌っています。",
        "furigana": "ちいさい とり が うたっています。",
        "vietnamese": "Một chú chim nhỏ đang hót."
      }
    ]
  },
  {
    "id": 77,
    "word": "良い",
    "reading": "いい",
    "romaji": "ii",
    "han_viet": "LƯƠNG",
    "word_type": "Tính từ đuôi -i",
    "meaning": "Tốt, đẹp, hay",
    "jlpt_level": "N5",
    "topic": "Tính chất",
    "examples": [
      {
        "japanese": "とてもいい天気ですね。",
        "furigana": "とても いい てんき です ね。",
        "vietnamese": "Thời tiết thật là tốt đẹp nhỉ."
      }
    ]
  },
  {
    "id": 78,
    "word": "高い",
    "reading": "たかい",
    "romaji": "takai",
    "han_viet": "CAO",
    "word_type": "Tính từ đuôi -i",
    "meaning": "Cao (độ cao), đắt tiền (giá cả)",
    "jlpt_level": "N5",
    "topic": "Tính chất",
    "examples": [
      {
        "japanese": "この靴は高すぎます。",
        "furigana": "この くつ は たかすぎます。",
        "vietnamese": "Đôi giày này đắt quá."
      }
    ]
  },
  {
    "id": 79,
    "word": "安い",
    "reading": "やすい",
    "romaji": "yasui",
    "han_viet": "AN",
    "word_type": "Tính từ đuôi -i",
    "meaning": "Rẻ (giá cả phải chăng)",
    "jlpt_level": "N5",
    "topic": "Tính chất",
    "examples": [
      {
        "japanese": "この店の商品は安いです。",
        "furigana": "この みせ の しょうひん は やすい です。",
        "vietnamese": "Hàng hóa ở tiệm này rất rẻ."
      }
    ]
  },
  {
    "id": 80,
    "word": "新しい",
    "reading": "あたらしい",
    "romaji": "atarashii",
    "han_viet": "TÂN",
    "word_type": "Tính từ đuôi -i",
    "meaning": "Mới, mới mẻ",
    "jlpt_level": "N5",
    "topic": "Tính chất",
    "examples": [
      {
        "japanese": "新しい本を買いました。",
        "furigana": "あたらしい ほん を かいました。",
        "vietnamese": "Tôi đã mua một cuốn sách mới."
      }
    ]
  },
  {
    "id": 81,
    "word": "楽しい",
    "reading": "たのしい",
    "romaji": "tanoshii",
    "han_viet": "LẠC",
    "word_type": "Tính từ đuôi -i",
    "meaning": "Vui vẻ, hào hứng",
    "jlpt_level": "N5",
    "topic": "Tính chất",
    "examples": [
      {
        "japanese": "日本語の授業はとても楽しいです。",
        "furigana": "にほんご の じゅぎょう は とても たのしい です。",
        "vietnamese": "Tiết học tiếng Nhật rất vui."
      }
    ]
  },
  {
    "id": 82,
    "word": "好き",
    "reading": "すき",
    "romaji": "suki",
    "han_viet": "HẢO",
    "word_type": "Tính từ đuôi -na",
    "meaning": "Thích, yêu thích",
    "jlpt_level": "N5",
    "topic": "Cảm xúc",
    "examples": [
      {
        "japanese": "日本のアニメが大好きです。",
        "furigana": "にほん の アニメ が だいすき です。",
        "vietnamese": "Tôi rất thích anime Nhật Bản."
      }
    ]
  },
  {
    "id": 83,
    "word": "白",
    "reading": "しろ",
    "romaji": "shiro",
    "han_viet": "BẠCH",
    "word_type": "Danh từ / Tính từ",
    "meaning": "Màu trắng",
    "jlpt_level": "N5",
    "topic": "Màu sắc",
    "examples": [
      {
        "japanese": "白いシャツを着ています。",
        "furigana": "しろい シャツ を きています。",
        "vietnamese": "Tôi đang mặc áo sơ mi trắng."
      }
    ]
  },
  {
    "id": 84,
    "word": "黒",
    "reading": "くろ",
    "romaji": "kuro",
    "han_viet": "HẮC",
    "word_type": "Danh từ / Tính từ",
    "meaning": "Màu đen",
    "jlpt_level": "N5",
    "topic": "Màu sắc",
    "examples": [
      {
        "japanese": "黒い猫を見かけました。",
        "furigana": "くろい ねこ を みかけました。",
        "vietnamese": "Tôi vừa thấy một chú mèo mun."
      }
    ]
  },
  {
    "id": 85,
    "word": "赤",
    "reading": "あか",
    "romaji": "aka",
    "han_viet": "XÍCH",
    "word_type": "Danh từ / Tính từ",
    "meaning": "Màu đỏ",
    "jlpt_level": "N5",
    "topic": "Màu sắc",
    "examples": [
      {
        "japanese": "赤い花が咲いています。",
        "furigana": "あかい はな が さいています。",
        "vietnamese": "Bông hoa màu đỏ đang nở."
      }
    ]
  },
  {
    "id": 86,
    "word": "青",
    "reading": "あお",
    "romaji": "ao",
    "han_viet": "THANH",
    "word_type": "Danh từ / Tính từ",
    "meaning": "Màu xanh da trời / xanh lam",
    "jlpt_level": "N5",
    "topic": "Màu sắc",
    "examples": [
      {
        "japanese": "青い海がとても美しいです。",
        "furigana": "あおい うみ が とても うつくしい です。",
        "vietnamese": "Biển xanh đẹp tuyệt vời."
      }
    ]
  }
];

export const INITIAL_KANJI: KanjiItem[] = [
  {
    id: 1,
    character_kanji: '日',
    on_reading: 'NICHI, JITSU',
    kun_reading: 'hi, bi, ka',
    han_viet: 'NHẬT',
    meaning: 'Mặt trời, ban ngày, ngày, nước Nhật',
    stroke_count: 4,
    radical: '日 (Nhật - Mặt trời)',
    jlpt_level: 'N5',
    compounds: [
      { word: '日本', reading: 'にほん', meaning: 'Nước Nhật Bản' },
      { word: '休日', reading: 'きゅうじつ', meaning: 'Ngày nghỉ' },
      { word: '日記', reading: 'にっき', meaning: 'Nhật ký' }
    ]
  },
  {
    id: 2,
    character_kanji: '本',
    on_reading: 'HON',
    kun_reading: 'moto',
    han_viet: 'BẢN',
    meaning: 'Gốc rễ, cội nguồn, cuốn sách',
    stroke_count: 5,
    radical: '木 (Mộc - Cây cối)',
    jlpt_level: 'N5',
    compounds: [
      { word: '本日', reading: 'ほんじつ', meaning: 'Hôm nay (trang trọng)' },
      { word: '本屋', reading: 'ほんや', meaning: 'Hiệu sách' },
      { word: '基本', reading: 'きほん', meaning: 'Cơ bản, nền tảng' }
    ]
  },
  {
    id: 3,
    character_kanji: '学',
    on_reading: 'GAKU',
    kun_reading: 'mana-bu',
    han_viet: 'HỌC',
    meaning: 'Học tập, tiếp thu tri thức, trường học',
    stroke_count: 8,
    radical: '子 (Tử - Đứa trẻ)',
    jlpt_level: 'N5',
    compounds: [
      { word: '学校', reading: 'がっこう', meaning: 'Trường học' },
      { word: '学生', reading: 'がくせい', meaning: 'Học sinh, sinh viên' },
      { word: '大学', reading: 'だいがく', meaning: 'Trường đại học' }
    ]
  },
  {
    id: 4,
    character_kanji: '生',
    on_reading: 'SEI, SHOU',
    kun_reading: 'i-kiru, u-mareru, nama',
    han_viet: 'SINH',
    meaning: 'Sinh sống, sinh ra, tươi sống, cuộc đời',
    stroke_count: 5,
    radical: '生 (Sinh)',
    jlpt_level: 'N5',
    compounds: [
      { word: '先生', reading: 'せんせい', meaning: 'Thầy giáo, cô giáo' },
      { word: '生活', reading: 'せいかつ', meaning: 'Sinh hoạt đời sống' },
      { word: '誕生日', reading: 'たんじょうび', meaning: 'Ngày sinh nhật' }
    ]
  },
  {
    id: 5,
    character_kanji: '先',
    on_reading: 'SEN',
    kun_reading: 'saki, ma-zu',
    han_viet: 'TIÊN',
    meaning: 'Trước, đi trước, tương lai, tiên phong',
    stroke_count: 6,
    radical: '儿 (Nhân đi)',
    jlpt_level: 'N5',
    compounds: [
      { word: '先輩', reading: 'せんぱい', meaning: 'Tiền bối, đàn anh' },
      { word: '先月', reading: 'せんげつ', meaning: 'Tháng trước' },
      { word: '先週', reading: 'せんしゅう', meaning: 'Tuần trước' }
    ]
  },
  {
    id: 6,
    character_kanji: '人',
    on_reading: 'JIN, NIN',
    kun_reading: 'hito',
    han_viet: 'NHÂN',
    meaning: 'Con người, nhân loại, người',
    stroke_count: 2,
    radical: '人 (Nhân - Con người)',
    jlpt_level: 'N5',
    compounds: [
      { word: '日本人', reading: 'にほんじん', meaning: 'Người Nhật Bản' },
      { word: '三人', reading: 'さんにん', meaning: 'Ba người' },
      { word: '大人', reading: 'おとな', meaning: 'Người lớn' }
    ]
  },
  {
    id: 7,
    character_kanji: '月',
    on_reading: 'GETSU, GATSU',
    kun_reading: 'tsuki',
    han_viet: 'NGUYỆT',
    meaning: 'Mặt trăng, tháng, thứ Hai',
    stroke_count: 4,
    radical: '月 (Nguyệt - Mặt trăng)',
    jlpt_level: 'N5',
    compounds: [
      { word: '月曜日', reading: 'げつようび', meaning: 'Thứ Hai' },
      { word: '今月', reading: 'こんげつ', meaning: 'Tháng này' },
      { word: '満月', reading: 'まんげつ', meaning: 'Trăng tròn' }
    ]
  },
  {
    id: 8,
    character_kanji: '火',
    on_reading: 'KA',
    kun_reading: 'hi, bi',
    han_viet: 'HỎA',
    meaning: 'Ngọn lửa, hỏa hoạn, thứ Ba',
    stroke_count: 4,
    radical: '火 (Hỏa - Ngọn lửa)',
    jlpt_level: 'N5',
    compounds: [
      { word: '火曜日', reading: 'かようび', meaning: 'Thứ Ba' },
      { word: '火事', reading: 'かじ', meaning: 'Hỏa hoạn, cháy nhà' },
      { word: '火山', reading: 'かざん', meaning: 'Núi lửa' }
    ]
  },
  {
    id: 9,
    character_kanji: '水',
    on_reading: 'SUI',
    kun_reading: 'mizu',
    han_viet: 'THỦY',
    meaning: 'Nước, chất lỏng, thứ Tư',
    stroke_count: 4,
    radical: '水 (Thủy - Nước)',
    jlpt_level: 'N5',
    compounds: [
      { word: '水曜日', reading: 'すいようび', meaning: 'Thứ Tư' },
      { word: '水泳', reading: 'すいえい', meaning: 'Bơi lội' },
      { word: '海水', reading: 'かいすい', meaning: 'Nước biển' }
    ]
  },
  {
    id: 10,
    character_kanji: '木',
    on_reading: 'MOKU, BOKU',
    kun_reading: 'ki, ko',
    han_viet: 'MỘC',
    meaning: 'Cây cối, gỗ, thứ Năm',
    stroke_count: 4,
    radical: '木 (Mộc)',
    jlpt_level: 'N5',
    compounds: [
      { word: '木曜日', reading: 'もくようび', meaning: 'Thứ Năm' },
      { word: '大木', reading: 'たいぼく', meaning: 'Cây cổ thụ to lớn' }
    ]
  },
  {
    id: 11,
    character_kanji: '金',
    on_reading: 'KIN, KON',
    kun_reading: 'kane, kana',
    han_viet: 'KIM',
    meaning: 'Vàng, tiền bạc, kim loại, thứ Sáu',
    stroke_count: 8,
    radical: '金 (Kim - Kim loại)',
    jlpt_level: 'N5',
    compounds: [
      { word: '金曜日', reading: 'きんようび', meaning: 'Thứ Sáu' },
      { word: 'お金', reading: 'おかね', meaning: 'Tiền bạc' },
      { word: '料金', reading: 'りょうきん', meaning: 'Học phí, cước phí' }
    ]
  },
  {
    id: 12,
    character_kanji: '土',
    on_reading: 'DO, TO',
    kun_reading: 'tsuchi',
    han_viet: 'THỔ',
    meaning: 'Đất đai, thổ nhưỡng, thứ Bảy',
    stroke_count: 3,
    radical: '土 (Thổ - Đất)',
    jlpt_level: 'N5',
    compounds: [
      { word: '土曜日', reading: 'どようび', meaning: 'Thứ Bảy' },
      { word: '土地', reading: 'とち', meaning: 'Đất đai' }
    ]
  },
  {
    id: 13,
    character_kanji: '山',
    on_reading: 'SAN',
    kun_reading: 'yama',
    han_viet: 'SƠN',
    meaning: 'Ngọn núi, đồi núi',
    stroke_count: 3,
    radical: '山 (Sơn - Núi)',
    jlpt_level: 'N5',
    compounds: [
      { word: '富士山', reading: 'ふじさん', meaning: 'Núi Phú Sĩ' },
      { word: '登山', reading: 'とざん', meaning: 'Leo núi' }
    ]
  },
  {
    id: 14,
    character_kanji: '川',
    on_reading: 'SEN',
    kun_reading: 'kawa',
    han_viet: 'XUYÊN',
    meaning: 'Dòng sông, con sông',
    stroke_count: 3,
    radical: '川 (Xuyên - Sông)',
    jlpt_level: 'N5',
    compounds: [
      { word: '小川', reading: 'おがわ', meaning: 'Suối nhỏ' },
      { word: '河川', reading: 'かせん', meaning: 'Sông ngòi' }
    ]
  },
  {
    id: 15,
    character_kanji: '田',
    on_reading: 'DEN',
    kun_reading: 'ta',
    han_viet: 'ĐIỀN',
    meaning: 'Ruộng đồng, thửa ruộng',
    stroke_count: 5,
    radical: '田 (Điền - Ruộng)',
    jlpt_level: 'N5',
    compounds: [
      { word: '水田', reading: 'すいでん', meaning: 'Ruộng nước' },
      { word: '田中', reading: 'たなか', meaning: 'Họ Tanaka' }
    ]
  },
  {
    id: 16,
    character_kanji: '大',
    on_reading: 'DAI, TAI',
    kun_reading: 'oo-kii',
    han_viet: 'ĐẠI',
    meaning: 'To lớn, vĩ đại, quan trọng',
    stroke_count: 3,
    radical: '大 (Đại - To lớn)',
    jlpt_level: 'N5',
    compounds: [
      { word: '大学', reading: 'だいがく', meaning: 'Trường đại học' },
      { word: '大人', reading: 'おとな', meaning: 'Người lớn' },
      { word: '大変', reading: 'たいへん', meaning: 'Vất vả, ghê gớm' }
    ]
  },
  {
    id: 17,
    character_kanji: '中',
    on_reading: 'CHUU',
    kun_reading: 'naka',
    han_viet: 'TRUNG',
    meaning: 'Ở giữa, bên trong, Trung Quốc',
    stroke_count: 4,
    radical: '丨 (Cổn)',
    jlpt_level: 'N5',
    compounds: [
      { word: '中国', reading: 'ちゅうごく', meaning: 'Trung Quốc' },
      { word: '一日中', reading: 'いちにちじゅう', meaning: 'Suốt cả ngày' }
    ]
  },
  {
    id: 18,
    character_kanji: '小',
    on_reading: 'SHOU',
    kun_reading: 'chii-sai, ko, o',
    han_viet: 'TIỂU',
    meaning: 'Nhỏ bé, bé tí',
    stroke_count: 3,
    radical: '小 (Tiểu - Nhỏ)',
    jlpt_level: 'N5',
    compounds: [
      { word: '小学校', reading: 'しょうがっこう', meaning: 'Trường tiểu học' },
      { word: '小川', reading: 'おがわ', meaning: 'Dòng suối nhỏ' }
    ]
  },
  {
    id: 19,
    character_kanji: '食',
    on_reading: 'SHOKU, JIKI',
    kun_reading: 'ta-beru, ku-u',
    han_viet: 'THỰC',
    meaning: 'Ăn uống, thức ăn, món ăn',
    stroke_count: 9,
    radical: '食 (Thực - Ăn)',
    jlpt_level: 'N5',
    compounds: [
      { word: '食事', reading: 'しょくじ', meaning: 'Bữa ăn' },
      { word: '食堂', reading: 'しょくどう', meaning: 'Nhà ăn, căng tin' },
      { word: '朝食', reading: 'ちょうしょく', meaning: 'Bữa ăn sáng' }
    ]
  },
  {
    id: 20,
    character_kanji: '飲',
    on_reading: 'IN',
    kun_reading: 'no-mu',
    han_viet: 'ẨM',
    meaning: 'Uống (nước, trà, thuốc)',
    stroke_count: 12,
    radical: '食 (Thực - Ăn)',
    jlpt_level: 'N5',
    compounds: [
      { word: '飲み物', reading: 'のみもの', meaning: 'Đồ uống' },
      { word: '飲食店', reading: 'いんしょくてん', meaning: 'Quán ăn uống' }
    ]
  }
];

export const INITIAL_GRAMMAR: GrammarLesson[] = [
  {
    id: 1,
    title: 'A は B です (Khẳng định A là B)',
    jlpt_level: 'N5',
    structure: 'Danh từ 1 + は + Danh từ 2 + です',
    explanation: 'Dùng để giới thiệu danh tính, nghề nghiệp, quốc tịch hoặc khẳng định tính chất của chủ ngữ.',
    notes: 'Trợ từ は phát âm là WA khi đóng vai trò trợ từ chủ ngữ.',
    order_num: 1,
    examples: [
      { japanese: '私はベトナム人です。', romaji: 'Watashi wa betonamujin desu.', vietnamese: 'Tôi là người Việt Nam.' },
      { japanese: 'ナムさんは学生です。', romaji: 'Nam-san wa gakusei desu.', vietnamese: 'Bạn Nam là học sinh.' }
    ],
    exercises: [
      {
        question: '私 ___ アンです。(Tôi là An)',
        option_a: 'は',
        option_b: 'が',
        option_c: 'を',
        option_d: 'に',
        correct_option: 'A',
        explanation: 'Trợ từ は đứng sau chủ ngữ 私 để làm chủ đề câu.'
      }
    ]
  },
  {
    id: 2,
    title: 'A は B ではありません (Phủ định A không phải là B)',
    jlpt_level: 'N5',
    structure: 'Danh từ 1 + は + Danh từ 2 + ではありません / じゃありません',
    explanation: 'Dùng để phủ định quan hệ giữa danh từ 1 và danh từ 2.',
    notes: 'ではありません mang sắc thái lịch sự, trang trọng hơn trong văn viết.',
    order_num: 2,
    examples: [
      { japanese: '私は医者じゃありません。', romaji: 'Watashi wa isha ja arimasen.', vietnamese: 'Tôi không phải là bác sĩ.' }
    ],
    exercises: [
      {
        question: '彼 ___ 先生じゃありません。',
        option_a: 'を',
        option_b: 'は',
        option_c: 'で',
        option_d: 'に',
        correct_option: 'B',
        explanation: 'Cấu trúc phủ định: Chủ ngữ + は + Danh từ + じゃありません.'
      }
    ]
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 1,
    code: 'FIRST_STEP',
    title: 'Bước Khởi Đầu',
    description: 'Bắt đầu hành trình học tiếng Nhật trên Nihongo Quest',
    icon: 'Footprints',
    xp_reward: 50,
    is_unlocked: true,
    unlocked_at: new Date().toISOString()
  },
  {
    id: 2,
    code: 'STREAK_3',
    title: 'Lửa Cháy Bất Diệt',
    description: 'Duy trì chuỗi học tập 3 ngày liên tiếp',
    icon: 'Flame',
    xp_reward: 100,
    is_unlocked: true,
    unlocked_at: new Date().toISOString()
  },
  {
    id: 3,
    code: 'KANJI_HERO',
    title: 'Chiến Binh Chữ Hán',
    description: 'Luyện viết và thuộc 5 chữ Kanji N5',
    icon: 'PenTool',
    xp_reward: 120,
    is_unlocked: false
  }
];


export const INITIAL_DAILY_QUESTS: DailyQuest[] = [
  {
    id: 'quest_1',
    title: 'Học 5 chữ cái Hiragana/Katakana',
    description: 'Chạm và nghe phát âm 5 chữ cái tiếng Nhật',
    target: 5,
    current: 1,
    xp_reward: 25,
    completed: false
  },
  {
    id: 'quest_2',
    title: 'Tra cứu 3 từ mới',
    description: 'Sử dụng từ điển tra cứu 3 từ vựng',
    target: 3,
    current: 1,
    xp_reward: 30,
    completed: false
  },
  {
    id: 'quest_3',
    title: 'Luyện viết 1 chữ Kanji',
    description: 'Tập viết chữ Hán trên Canvas ô ly',
    target: 1,
    current: 0,
    xp_reward: 20,
    completed: false
  }
];
