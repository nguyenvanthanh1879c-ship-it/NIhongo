import { getDb } from '../src/config/db.js';

const easyVocabulary = [
  // 1. Chào hỏi & Giao tiếp (Greetings)
  {
    word: 'こんにちは',
    reading: 'こんにちは',
    romaji: 'konnichiwa',
    han_viet: null,
    word_type: 'Câu chào',
    meaning: 'Xin chào (dùng vào ban ngày)',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: '皆さん、こんにちは！', furigana: 'みなさん、こんにちは！', vi: 'Xin chào mọi người!' }
  },
  {
    word: 'おはよう',
    reading: 'おはよう',
    romaji: 'ohayou',
    han_viet: 'TẢO',
    word_type: 'Câu chào',
    meaning: 'Chào buổi sáng',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: 'おはようございます、先生。', furigana: 'おはようございます、せんせい。', vi: 'Em chào buổi sáng thầy/cô ạ.' }
  },
  {
    word: 'こんばんは',
    reading: 'こんばんは',
    romaji: 'konbanwa',
    han_viet: 'KIM VÃN',
    word_type: 'Câu chào',
    meaning: 'Chào buổi tối',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: 'こんばんは、お元気ですか。', furigana: 'こんばんは、おげんき です か。', vi: 'Chào buổi tối, bạn khỏe không?' }
  },
  {
    word: 'ありがとう',
    reading: 'ありがとう',
    romaji: 'arigatou',
    han_viet: 'HỮU NAN',
    word_type: 'Câu cảm ơn',
    meaning: 'Cảm ơn, cảm ơn bạn rất nhiều',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: '手伝ってくれてありがとう。', furigana: 'てつだって くれて ありがとう。', vi: 'Cảm ơn bạn đã giúp đỡ mình.' }
  },
  {
    word: 'すみません',
    reading: 'すみません',
    romaji: 'sumimasen',
    han_viet: null,
    word_type: 'Câu xin lỗi / gọi người',
    meaning: 'Xin lỗi, làm phiền bạn',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: 'すみません、駅はどこですか。', furigana: 'すみません、えき は どこ です か。', vi: 'Xin lỗi, nhà ga ở đâu vậy ạ?' }
  },
  {
    word: 'さようなら',
    reading: 'さようなら',
    romaji: 'sayounara',
    han_viet: null,
    word_type: 'Câu tạm biệt',
    meaning: 'Tạm biệt (khi chia tay lâu)',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: '先生、さようなら。また明日。', furigana: 'せんせい、さようなら。また あした。', vi: 'Em chào thầy, hẹn gặp lại thầy ngày mai.' }
  },
  {
    word: 'はい',
    reading: 'はい',
    romaji: 'hai',
    han_viet: null,
    word_type: 'Thán từ',
    meaning: 'Vâng, dạ, đúng vậy',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: 'はい、分かりました。', furigana: 'はい、わかりました。', vi: 'Vâng, tôi đã hiểu rồi ạ.' }
  },
  {
    word: 'いいえ',
    reading: 'いいえ',
    romaji: 'iie',
    han_viet: null,
    word_type: 'Thán từ',
    meaning: 'Không, không phải, không có chi',
    jlpt_level: 'N5',
    topic: 'Chào hỏi',
    example: { jp: 'いいえ、大丈夫です。', furigana: 'いいえ、だいじょうぶ です。', vi: 'Không sao đâu ạ.' }
  },

  // 2. Ăn uống & Thực phẩm (Food & Drink)
  {
    word: 'ご飯',
    reading: 'ごはん',
    romaji: 'gohan',
    han_viet: 'PHẠN',
    word_type: 'Danh từ',
    meaning: 'Cơm, bữa ăn gia đình',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '朝ご飯を食べます。', furigana: 'あさごはん を たべます。', vi: 'Tôi ăn bữa sáng.' }
  },
  {
    word: '水',
    reading: 'みず',
    romaji: 'mizu',
    han_viet: 'THỦY',
    word_type: 'Danh từ',
    meaning: 'Nước, nước uống',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '冷たい水をください。', furigana: 'つめたい みず を ください。', vi: 'Xin vui lòng cho tôi nước lạnh.' }
  },
  {
    word: 'お茶',
    reading: 'おちゃ',
    romaji: 'ocha',
    han_viet: 'TRÀ',
    word_type: 'Danh từ',
    meaning: 'Trà xanh Nhật Bản, nước chè',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '熱いお茶を飲みます。', furigana: 'あつい おちゃ を のみます。', vi: 'Tôi uống trà nóng.' }
  },
  {
    word: 'パン',
    reading: 'パン',
    romaji: 'pan',
    han_viet: null,
    word_type: 'Danh từ (Katakana)',
    meaning: 'Bánh mì',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '毎朝パンを食べます。', furigana: 'まいあさ パン を たべます。', vi: 'Mỗi sáng tôi đều ăn bánh mì.' }
  },
  {
    word: '魚',
    reading: 'さかな',
    romaji: 'sakana',
    han_viet: 'NGƯ',
    word_type: 'Danh từ',
    meaning: 'Con cá, món cá',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '日本の魚はとても新鮮です。', furigana: 'にほん の さかな は とても しんせん です。', vi: 'Cá ở Nhật Bản rất tươi ngon.' }
  },
  {
    word: '肉',
    reading: 'にく',
    romaji: 'niku',
    han_viet: 'NHỤC',
    word_type: 'Danh từ',
    meaning: 'Thịt (heo, bò, gà...)',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '牛肉と豚肉が好きです。', furigana: 'ぎゅうにく と ぶたにく が すき です。', vi: 'Tôi thích thịt bò và thịt heo.' }
  },
  {
    word: '卵',
    reading: 'たまご',
    romaji: 'tamago',
    han_viet: 'NOÃN',
    word_type: 'Danh từ',
    meaning: 'Quả trứng',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '卵焼きを作ります。', furigana: 'たまごやき を つくります。', vi: 'Tôi làm món trứng cuộn.' }
  },
  {
    word: '果物',
    reading: 'くだもの',
    romaji: 'kudamono',
    han_viet: 'QUẢ VẬT',
    word_type: 'Danh từ',
    meaning: 'Trái cây, hoa quả',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '甘い果物が好きです。', furigana: 'あまい くだもの が すき です。', vi: 'Tôi thích các loại hoa quả ngọt.' }
  },
  {
    word: 'りんご',
    reading: 'りんご',
    romaji: 'ringo',
    han_viet: 'LÂM CẦM',
    word_type: 'Danh từ',
    meaning: 'Quả táo',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: '赤いりんごを食べます。', furigana: 'あかい りんご を たべます。', vi: 'Tôi ăn quả táo màu đỏ.' }
  },
  {
    word: '美味しい',
    reading: 'おいしい',
    romaji: 'oishii',
    han_viet: 'MỸ VỊ',
    word_type: 'Tính từ đuôi -i',
    meaning: 'Ngon, ngon miệng',
    jlpt_level: 'N5',
    topic: 'Ăn uống',
    example: { jp: 'このラーメンはとても美味しいです。', furigana: 'この ラーメン は とても おいしい です。', vi: 'Món mì ramen này rất ngon.' }
  },

  // 3. Gia đình & Mối quan hệ (Family & People)
  {
    word: '人',
    reading: 'ひと',
    romaji: 'hito',
    han_viet: 'NHÂN',
    word_type: 'Danh từ',
    meaning: 'Con người, người',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: 'あの人は誰ですか。', furigana: 'あの ひと は だれ です か。', vi: 'Người kia là ai thế ạ?' }
  },
  {
    word: '父',
    reading: 'ちち',
    romaji: 'chichi',
    han_viet: 'PHỤ',
    word_type: 'Danh từ',
    meaning: 'Bố, cha (khi nói về bố mình)',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: '父は会社員です。', furigana: 'ちち は かいしゃいん です。', vi: 'Bố tôi là nhân viên công ty.' }
  },
  {
    word: '母',
    reading: 'はは',
    romaji: 'haha',
    han_viet: 'MẪU',
    word_type: 'Danh từ',
    meaning: 'Mẹ (khi nói về mẹ mình)',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: '母の手料理が大好きです。', furigana: 'はは の てりょうり が だいすき です。', vi: 'Tôi rất thích món ăn mẹ nấu.' }
  },
  {
    word: '兄',
    reading: 'あに',
    romaji: 'ani',
    han_viet: 'HUYNH',
    word_type: 'Danh từ',
    meaning: 'Anh trai của tôi',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: '兄は東京に住んでいます。', furigana: 'あに は とうきょう に すんでいます。', vi: 'Anh trai tôi đang sống ở Tokyo.' }
  },
  {
    word: '姉',
    reading: 'あね',
    romaji: 'ane',
    han_viet: 'TỶ',
    word_type: 'Danh từ',
    meaning: 'Chị gái của tôi',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: '姉はピアノが上手です。', furigana: 'あね は ピアノ が じょうず です。', vi: 'Chị gái tôi chơi piano rất giỏi.' }
  },
  {
    word: '弟',
    reading: 'おとうと',
    romaji: 'otouto',
    han_viet: 'ĐỆ',
    word_type: 'Danh từ',
    meaning: 'Em trai của tôi',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: '弟とサッカーをします。', furigana: 'おとうと と サッカー を します。', vi: 'Tôi đá bóng cùng em trai.' }
  },
  {
    word: '妹',
    reading: 'いもうと',
    romaji: 'imouto',
    han_viet: 'MUỘI',
    word_type: 'Danh từ',
    meaning: 'Em gái của tôi',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: '妹は高校生です。', furigana: 'いもうと は こうこうせい です。', vi: 'Em gái tôi là học sinh cấp 3.' }
  },
  {
    word: '子供',
    reading: 'こども',
    romaji: 'kodomo',
    han_viet: 'TỬ CUNG',
    word_type: 'Danh từ',
    meaning: 'Đứa trẻ, trẻ em, con cái',
    jlpt_level: 'N5',
    topic: 'Gia đình',
    example: { jp: '子供たちが公園で遊んでいます。', furigana: 'こどもたち が こうえん で あそんでいます。', vi: 'Lũ trẻ đang chơi đùa ở công viên.' }
  },

  // 4. Động vật & Thiên nhiên (Animals & Nature)
  {
    word: '犬',
    reading: 'いぬ',
    romaji: 'inu',
    han_viet: 'KHUYỂN',
    word_type: 'Danh từ',
    meaning: 'Con chó',
    jlpt_level: 'N5',
    topic: 'Động vật',
    example: { jp: '白い犬を飼っています。', furigana: 'しろい いぬ を かっています。', vi: 'Tôi đang nuôi một chú chó trắng.' }
  },
  {
    word: '猫',
    reading: 'ねこ',
    romaji: 'neko',
    han_viet: 'MIÊU',
    word_type: 'Danh từ',
    meaning: 'Con mèo',
    jlpt_level: 'N5',
    topic: 'Động vật',
    example: { jp: '猫が窓の近くで寝ています。', furigana: 'ねこ が まど の ちかく で ねています。', vi: 'Con mèo đang ngủ bên cạnh cửa sổ.' }
  },
  {
    word: '鳥',
    reading: 'とり',
    romaji: 'tori',
    han_viet: 'ĐIỂU',
    word_type: 'Danh từ',
    meaning: 'Con chim',
    jlpt_level: 'N5',
    topic: 'Động vật',
    example: { jp: '空に鳥がたくさん飛んでいます。', furigana: 'そら に とり が たくさん とんでいます。', vi: 'Trên bầu trời có rất nhiều chim đang bay.' }
  },
  {
    word: '花',
    reading: 'はな',
    romaji: 'hana',
    han_viet: 'HOA',
    word_type: 'Danh từ',
    meaning: 'Bông hoa, hoa',
    jlpt_level: 'N5',
    topic: 'Thiên nhiên',
    example: { jp: '庭にきれいな花が咲きました。', furigana: 'にわ に きれいな はな が さきました。', vi: 'Trong vườn những bông hoa đẹp đã nở.' }
  },
  {
    word: '山',
    reading: 'やま',
    romaji: 'yama',
    han_viet: 'SƠN',
    word_type: 'Danh từ',
    meaning: 'Ngọn núi, núi',
    jlpt_level: 'N5',
    topic: 'Thiên nhiên',
    example: { jp: '富士山は日本で一番高い山です。', furigana: 'ふじさん は にほん で いちばん たかい やま です。', vi: 'Núi Phú Sĩ là ngọn núi cao nhất Nhật Bản.' }
  },
  {
    word: '川',
    reading: 'かわ',
    romaji: 'kawa',
    han_viet: 'XUYÊN',
    word_type: 'Danh từ',
    meaning: 'Dòng sông, con sông',
    jlpt_level: 'N5',
    topic: 'Thiên nhiên',
    example: { jp: '川の水がとてもきれいです。', furigana: 'かわ の みず が とても きれい です。', vi: 'Nước sông rất trong và sạch.' }
  },
  {
    word: '雨',
    reading: 'あめ',
    romaji: 'ame',
    han_viet: 'VŨ',
    word_type: 'Danh từ',
    meaning: 'Cơn mưa, trời mưa',
    jlpt_level: 'N5',
    topic: 'Thời tiết',
    example: { jp: '今日は雨が降っています。', furigana: 'きょう は あめ が ふっています。', vi: 'Hôm nay trời đang mưa.' }
  },
  {
    word: '雪',
    reading: 'ゆき',
    romaji: 'yuki',
    han_viet: 'TUYẾT',
    word_type: 'Danh từ',
    meaning: 'Tuyết rơi, bông tuyết',
    jlpt_level: 'N5',
    topic: 'Thời tiết',
    example: { jp: '冬になると雪が降ります。', furigana: 'ふゆ に なると ゆき が ふります。', vi: 'Mùa đông đến thì tuyết rơi.' }
  },
  {
    word: '空',
    reading: 'そら',
    romaji: 'sora',
    han_viet: 'KHÔNG',
    word_type: 'Danh từ',
    meaning: 'Bầu trời',
    jlpt_level: 'N5',
    topic: 'Thiên nhiên',
    example: { jp: '青い空が広がっています。', furigana: 'あおい そら が ひろがっています。', vi: 'Bầu trời trong xanh trải rộng.' }
  },

  // 5. Đồ dùng & Đời sống hàng ngày (Daily Objects & Life)
  {
    word: '家',
    reading: 'いえ',
    romaji: 'ie',
    han_viet: 'GIA',
    word_type: 'Danh từ',
    meaning: 'Ngôi nhà, nhà của mình',
    jlpt_level: 'N5',
    topic: 'Đời sống',
    example: { jp: '夕方６時に家へ帰ります。', furigana: 'ゆうがた ろくじ に いえ へ かえります。', vi: 'Buổi chiều 6 giờ tôi về nhà.' }
  },
  {
    word: '部屋',
    reading: 'へや',
    romaji: 'heya',
    han_viet: 'BỘ ỐC',
    word_type: 'Danh từ',
    meaning: 'Căn phòng',
    jlpt_level: 'N5',
    topic: 'Đời sống',
    example: { jp: '私の部屋は２階にあります。', furigana: 'わたし の へや は にかい に あります。', vi: 'Phòng của tôi nằm ở tầng 2.' }
  },
  {
    word: '机',
    reading: 'つくえ',
    romaji: 'tsukue',
    han_viet: 'KỶ',
    word_type: 'Danh từ',
    meaning: 'Cái bàn làm việc, bàn học',
    jlpt_level: 'N5',
    topic: 'Đồ dùng',
    example: { jp: '机の上に本があります。', furigana: 'つくえ の うえ に ほん が あります。', vi: 'Trên bàn có cuốn sách.' }
  },
  {
    word: '椅子',
    reading: 'いす',
    romaji: 'isu',
    han_viet: 'Y TỬ',
    word_type: 'Danh từ',
    meaning: 'Cái ghế ngồi',
    jlpt_level: 'N5',
    topic: 'Đồ dùng',
    example: { jp: 'どうぞ椅子にお座りください。', furigana: 'どうぞ いす に おすわり ください。', vi: 'Xin mời bạn ngồi xuống ghế.' }
  },
  {
    word: '車',
    reading: 'くるま',
    romaji: 'kuruma',
    han_viet: 'XA',
    word_type: 'Danh từ',
    meaning: 'Xe hơi, ô tô, xe cộ',
    jlpt_level: 'N5',
    topic: 'Đời sống',
    example: { jp: '新しい車を買いました。', furigana: 'あたらしい くるま を かいました。', vi: 'Tôi đã mua một chiếc xe hơi mới.' }
  },
  {
    word: '電車',
    reading: 'でんしゃ',
    romaji: 'densha',
    han_viet: 'ĐIỆN XA',
    word_type: 'Danh từ',
    meaning: 'Tàu điện ngầm / Tàu điện',
    jlpt_level: 'N5',
    topic: 'Đời sống',
    example: { jp: '電車で会社へ通います。', furigana: 'でんしゃ で かいしゃ へ かよいます。', vi: 'Tôi đi làm bằng tàu điện.' }
  },
  {
    word: '電話',
    reading: 'でんわ',
    romaji: 'denwa',
    han_viet: 'ĐIỆN THOẠI',
    word_type: 'Danh từ',
    meaning: 'Điện thoại, cuộc gọi',
    jlpt_level: 'N5',
    topic: 'Đời sống',
    example: { jp: '友達から電話がありました。', furigana: 'ともだち から でんわ が ありました。', vi: 'Có cuộc gọi từ bạn bè.' }
  },
  {
    word: '鞄',
    reading: 'かばん',
    romaji: 'kaban',
    han_viet: null,
    word_type: 'Danh từ',
    meaning: 'Túi xách, cặp sách',
    jlpt_level: 'N5',
    topic: 'Đồ dùng',
    example: { jp: '鞄の中に財布があります。', furigana: 'かばん の なか に さいふ が あります。', vi: 'Trong túi xách có cái ví.' }
  },
  {
    word: '時計',
    reading: 'とけい',
    romaji: 'tokei',
    han_viet: 'THỜI KẾ',
    word_type: 'Danh từ',
    meaning: 'Đồng hồ đeo tay / để bàn',
    jlpt_level: 'N5',
    topic: 'Đồ dùng',
    example: { jp: 'この時計はとても正確です。', furigana: 'この とけい は とても せいかく です。', vi: 'Chiếc đồng hồ này rất chính xác.' }
  },
  {
    word: 'お金',
    reading: 'おかね',
    romaji: 'okane',
    han_viet: 'KIM',
    word_type: 'Danh từ',
    meaning: 'Tiền bạc',
    jlpt_level: 'N5',
    topic: 'Đời sống',
    example: { jp: 'お金を銀行に預けます。', furigana: 'おかね を ぎんこう に あずけます。', vi: 'Tôi gửi tiền vào ngân hàng.' }
  },

  // 6. Thời gian & Ngày tháng (Time & Days)
  {
    word: '今日',
    reading: 'きょう',
    romaji: 'kyou',
    han_viet: 'KIM NHẬT',
    word_type: 'Danh từ',
    meaning: 'Hôm nay',
    jlpt_level: 'N5',
    topic: 'Thời gian',
    example: { jp: '今日はとてもいい天気ですね。', furigana: 'きょう は とても いい てんき です ね。', vi: 'Hôm nay thời tiết đẹp quá nhỉ.' }
  },
  {
    word: '明日',
    reading: 'あした',
    romaji: 'ashita',
    han_viet: 'MINH NHẬT',
    word_type: 'Danh từ',
    meaning: 'Ngày mai',
    jlpt_level: 'N5',
    topic: 'Thời gian',
    example: { jp: '明日テストがあります。', furigana: 'あした テスト が あります。', vi: 'Ngày mai tôi có bài kiểm tra.' }
  },
  {
    word: '昨日',
    reading: 'きのう',
    romaji: 'kinou',
    han_viet: 'TÁC NHẬT',
    word_type: 'Danh từ',
    meaning: 'Hôm qua',
    jlpt_level: 'N5',
    topic: 'Thời gian',
    example: { jp: '昨日映画を見ました。', furigana: 'きのう えいが を みました。', vi: 'Hôm qua tôi đã xem phim.' }
  },
  {
    word: '今',
    reading: 'いま',
    romaji: 'ima',
    han_viet: 'KIM',
    word_type: 'Danh từ / Phó từ',
    meaning: 'Bây giờ, hiện tại',
    jlpt_level: 'N5',
    topic: 'Thời gian',
    example: { jp: '今何時ですか。', furigana: 'いま なんじ です か。', vi: 'Bây giờ là mấy giờ rồi?' }
  },
  {
    word: '朝',
    reading: 'あさ',
    romaji: 'asa',
    han_viet: 'TRIÊU',
    word_type: 'Danh từ',
    meaning: 'Buổi sáng',
    jlpt_level: 'N5',
    topic: 'Thời gian',
    example: { jp: '毎朝ジョギングをします。', furigana: 'まいあさ ジョギング を します。', vi: 'Mỗi sáng tôi đều chạy bộ.' }
  },
  {
    word: '昼',
    reading: 'ひる',
    romaji: 'hiru',
    han_viet: 'TRÚ',
    word_type: 'Danh từ',
    meaning: 'Buổi trưa, ban ngày',
    jlpt_level: 'N5',
    topic: 'Thời gian',
    example: { jp: 'お昼ご飯を一緒に食べましょう。', furigana: 'おひるごはん を いっしょに たべましょう。', vi: 'Cùng nhau ăn cơm trưa nhé.' }
  },
  {
    word: '夜',
    reading: 'よる',
    romaji: 'yoru',
    han_viet: 'DẠ',
    word_type: 'Danh từ',
    meaning: 'Buổi tối, ban đêm',
    jlpt_level: 'N5',
    topic: 'Thời gian',
    example: { jp: '夜１１時に寝ます。', furigana: 'よる じゅういちじ に ねます。', vi: 'Buổi tối 11 giờ tôi đi ngủ.' }
  },

  // 7. Động từ thường gặp (Action Verbs)
  {
    word: '見る',
    reading: 'みる',
    romaji: 'miru',
    han_viet: 'KIẾN',
    word_type: 'Động từ nhóm 2',
    meaning: 'Nhìn, xem, ngắm nhìn',
    jlpt_level: 'N5',
    topic: 'Hành động',
    example: { jp: 'テレビを見ます。', furigana: 'テレビ を みます。', vi: 'Tôi xem tivi.' }
  },
  {
    word: '聞く',
    reading: 'きく',
    romaji: 'kiku',
    han_viet: 'VĂN',
    word_type: 'Động từ nhóm 1',
    meaning: 'Nghe (nhạc, đài), hỏi thăm',
    jlpt_level: 'N5',
    topic: 'Hành động',
    example: { jp: '音楽を聞くのが好きです。', furigana: 'おんがく を きく の が すき です。', vi: 'Tôi thích nghe âm nhạc.' }
  },
  {
    word: '読む',
    reading: 'よむ',
    romaji: 'yomu',
    han_viet: 'ĐỘC',
    word_type: 'Động từ nhóm 1',
    meaning: 'Đọc (sách, báo)',
    jlpt_level: 'N5',
    topic: 'Hành động',
    example: { jp: '毎晩本を読みます。', furigana: 'まいばん ほん を よみます。', vi: 'Mỗi tối tôi đều đọc sách.' }
  },
  {
    word: '書く',
    reading: 'かく',
    romaji: 'kaku',
    han_viet: 'THƯ',
    word_type: 'Động từ nhóm 1',
    meaning: 'Viết, vẽ',
    jlpt_level: 'N5',
    topic: 'Hành động',
    example: { jp: '漢字をノートに書きます。', furigana: 'かんじ を ノート に かきます。', vi: 'Tôi viết chữ Hán vào vở ghi.' }
  },
  {
    word: '買う',
    reading: 'かう',
    romaji: 'kau',
    han_viet: 'MÃI',
    word_type: 'Động từ nhóm 1',
    meaning: 'Mua sắm, mua hàng',
    jlpt_level: 'N5',
    topic: 'Hành động',
    example: { jp: 'スーパーで野菜を買いました。', furigana: 'スーパー で やさい を かいました。', vi: 'Tôi đã mua rau ở siêu thị.' }
  },
  {
    word: '話す',
    reading: 'はなす',
    romaji: 'hanasu',
    han_viet: 'THOẠI',
    word_type: 'Động từ nhóm 1',
    meaning: 'Nói chuyện, trò chuyện',
    jlpt_level: 'N5',
    topic: 'Hành động',
    example: { jp: '日本語で友達と話します。', furigana: 'にほんご で ともだち と はなします。', vi: 'Tôi trò chuyện với bạn bằng tiếng Nhật.' }
  },
  {
    word: '勉強する',
    reading: 'べんきょうする',
    romaji: 'benkyou suru',
    han_viet: 'MIỄN CƯỠNG',
    word_type: 'Động từ nhóm 3',
    meaning: 'Học tập, nghiên cứu',
    jlpt_level: 'N5',
    topic: 'Học tập',
    example: { jp: '毎日日本語を勉強します。', furigana: 'まいにち にほんご を べんきょう します。', vi: 'Mỗi ngày tôi đều học tiếng Nhật.' }
  },

  // 8. Tính từ cơ bản (Adjectives)
  {
    word: '大きい',
    reading: 'おおきい',
    romaji: 'ookii',
    han_viet: 'ĐẠI',
    word_type: 'Tính từ đuôi -i',
    meaning: 'To, lớn, vĩ đại',
    jlpt_level: 'N5',
    topic: 'Tính chất',
    example: { jp: '大きい犬がいます。', furigana: 'おおきい いぬ が います。', vi: 'Có một con chó to lớn.' }
  },
  {
    word: '小さい',
    reading: 'ちいさい',
    romaji: 'chiisai',
    han_viet: 'TIỂU',
    word_type: 'Tính từ đuôi -i',
    meaning: 'Nhỏ, bé',
    jlpt_level: 'N5',
    topic: 'Tính chất',
    example: { jp: '小さい鳥が歌っています。', furigana: 'ちいさい とり が うたっています。', vi: 'Một chú chim nhỏ đang hót.' }
  },
  {
    word: '良い',
    reading: 'いい',
    romaji: 'ii',
    han_viet: 'LƯƠNG',
    word_type: 'Tính từ đuôi -i',
    meaning: 'Tốt, đẹp, hay',
    jlpt_level: 'N5',
    topic: 'Tính chất',
    example: { jp: 'とてもいい天気ですね。', furigana: 'とても いい てんき です ね。', vi: 'Thời tiết thật là tốt đẹp nhỉ.' }
  },
  {
    word: '高い',
    reading: 'たかい',
    romaji: 'takai',
    han_viet: 'CAO',
    word_type: 'Tính từ đuôi -i',
    meaning: 'Cao (độ cao), đắt tiền (giá cả)',
    jlpt_level: 'N5',
    topic: 'Tính chất',
    example: { jp: 'この靴は高すぎます。', furigana: 'この くつ は たかすぎます。', vi: 'Đôi giày này đắt quá.' }
  },
  {
    word: '安い',
    reading: 'やすい',
    romaji: 'yasui',
    han_viet: 'AN',
    word_type: 'Tính từ đuôi -i',
    meaning: 'Rẻ (giá cả phải chăng)',
    jlpt_level: 'N5',
    topic: 'Tính chất',
    example: { jp: 'この店の商品は安いです。', furigana: 'この みせ の しょうひん は やすい です。', vi: 'Hàng hóa ở tiệm này rất rẻ.' }
  },
  {
    word: '新しい',
    reading: 'あたらしい',
    romaji: 'atarashii',
    han_viet: 'TÂN',
    word_type: 'Tính từ đuôi -i',
    meaning: 'Mới, mới mẻ',
    jlpt_level: 'N5',
    topic: 'Tính chất',
    example: { jp: '新しい本を買いました。', furigana: 'あたらしい ほん を かいました。', vi: 'Tôi đã mua một cuốn sách mới.' }
  },
  {
    word: '楽しい',
    reading: 'たのしい',
    romaji: 'tanoshii',
    han_viet: 'LẠC',
    word_type: 'Tính từ đuôi -i',
    meaning: 'Vui vẻ, hào hứng',
    jlpt_level: 'N5',
    topic: 'Tính chất',
    example: { jp: '日本語の授業はとても楽しいです。', furigana: 'にほんご の じゅぎょう は とても たのしい です。', vi: 'Tiết học tiếng Nhật rất vui.' }
  },
  {
    word: '好き',
    reading: 'すき',
    romaji: 'suki',
    han_viet: 'HẢO',
    word_type: 'Tính từ đuôi -na',
    meaning: 'Thích, yêu thích',
    jlpt_level: 'N5',
    topic: 'Cảm xúc',
    example: { jp: '日本のアニメが大好きです。', furigana: 'にほん の アニメ が だいすき です。', vi: 'Tôi rất thích anime Nhật Bản.' }
  },

  // 9. Màu sắc & Số đếm (Colors & Numbers)
  {
    word: '白',
    reading: 'しろ',
    romaji: 'shiro',
    han_viet: 'BẠCH',
    word_type: 'Danh từ / Tính từ',
    meaning: 'Màu trắng',
    jlpt_level: 'N5',
    topic: 'Màu sắc',
    example: { jp: '白いシャツを着ています。', furigana: 'しろい シャツ を きています。', vi: 'Tôi đang mặc áo sơ mi trắng.' }
  },
  {
    word: '黒',
    reading: 'くろ',
    romaji: 'kuro',
    han_viet: 'HẮC',
    word_type: 'Danh từ / Tính từ',
    meaning: 'Màu đen',
    jlpt_level: 'N5',
    topic: 'Màu sắc',
    example: { jp: '黒い猫を見かけました。', furigana: 'くろい ねこ を みかけました。', vi: 'Tôi vừa thấy một chú mèo mun.' }
  },
  {
    word: '赤',
    reading: 'あか',
    romaji: 'aka',
    han_viet: 'XÍCH',
    word_type: 'Danh từ / Tính từ',
    meaning: 'Màu đỏ',
    jlpt_level: 'N5',
    topic: 'Màu sắc',
    example: { jp: '赤い花が咲いています。', furigana: 'あかい はな が さいています。', vi: 'Bông hoa màu đỏ đang nở.' }
  },
  {
    word: '青',
    reading: 'あお',
    romaji: 'ao',
    han_viet: 'THANH',
    word_type: 'Danh từ / Tính từ',
    meaning: 'Màu xanh da trời / xanh lam',
    jlpt_level: 'N5',
    topic: 'Màu sắc',
    example: { jp: '青い海がとても美しいです。', furigana: 'あおい うみ が とても うつくしい です。', vi: 'Biển xanh đẹp tuyệt vời.' }
  }
];

async function seed() {
  const db = getDb();
  if (!db) throw new Error('Không thể khởi tạo kết nối Supabase (PostgreSQL).');

  console.log('🌱 Đang nạp dữ liệu từ vựng sơ cấp dễ học vào Supabase (PostgreSQL)...');

  let addedCount = 0;
  for (const item of easyVocabulary) {
    // Check if word already exists
    const { rows: existing } = await db.query(
      'SELECT id FROM vocabulary WHERE word = $1 LIMIT 1',
      [item.word]
    );

    let vocabId;
    if (existing.length === 0) {
      const res = await db.query(
        `INSERT INTO vocabulary (word, reading, romaji, han_viet, word_type, meaning, jlpt_level, topic)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [item.word, item.reading, item.romaji, item.han_viet, item.word_type, item.meaning, item.jlpt_level, item.topic]
      );
      vocabId = res.rows[0].id;
      addedCount++;
    } else {
      vocabId = existing[0].id;
    }

    // Insert example sentence if not present
    if (item.example) {
      const { rows: exExisting } = await db.query(
        'SELECT id FROM example_sentences WHERE vocabulary_id = $1 LIMIT 1',
        [vocabId]
      );
      if (exExisting.length === 0) {
        await db.query(
          `INSERT INTO example_sentences (vocabulary_id, japanese, furigana, vietnamese)
           VALUES ($1, $2, $3, $4)`,
          [vocabId, item.example.jp, item.example.furigana, item.example.vi]
        );
      }
    }
  }

  const { rows: total } = await db.query('SELECT COUNT(*) as count FROM vocabulary');
  console.log(`✅ Hoàn thành! Đã thêm mới ${addedCount} từ vựng. Tổng số từ vựng trong Supabase hiện tại: ${total[0].count}`);
  await db.end();
}

seed().catch(err => {
  console.error('Lỗi seed dữ liệu:', err);
  process.exit(1);
});
