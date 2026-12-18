import React, { useState, useRef, useEffect } from 'react';
import { Volume2, PenTool, HelpCircle, Trophy } from 'lucide-react';
import { KanjiCanvas } from '../components/common/KanjiCanvas';
import { useStudy } from '../context/StudyContext';
import { useGamification } from '../context/GamificationContext';

// Cấu trúc dữ liệu chữ cái
interface KanaItem {
  hira: string;
  kata: string;
  romaji: string;
  example: string;
  exampleReading: string;
  exampleMeaning: string;
}

// 1. ÂM CƠ BẢN (SEION - 46 CHỮ CÁI) XẾP THEO 10 HÀNG CHUẨN
const SEION_ROWS: { rowName: string; items: (KanaItem | null)[] }[] = [
  {
    rowName: 'Hàng A (あ/ア)',
    items: [
      { hira: 'あ', kata: 'ア', romaji: 'a', example: 'あさ', exampleReading: 'asa', exampleMeaning: 'Buổi sáng' },
      { hira: 'い', kata: 'イ', romaji: 'i', example: 'いぬ', exampleReading: 'inu', exampleMeaning: 'Con chó' },
      { hira: 'う', kata: 'ウ', romaji: 'u', example: 'うみ', exampleReading: 'umi', exampleMeaning: 'Biển cả' },
      { hira: 'え', kata: 'エ', romaji: 'e', example: 'えき', exampleReading: 'eki', exampleMeaning: 'Nhà ga' },
      { hira: 'お', kata: 'オ', romaji: 'o', example: 'お茶', exampleReading: 'ocha', exampleMeaning: 'Trà xanh' },
    ]
  },
  {
    rowName: 'Hàng Ka (か/カ)',
    items: [
      { hira: 'か', kata: 'カ', romaji: 'ka', example: 'かさ', exampleReading: 'kasa', exampleMeaning: 'Cái ô / dù' },
      { hira: 'き', kata: 'キ', romaji: 'ki', example: 'き', exampleReading: 'ki', exampleMeaning: 'Cây cối' },
      { hira: 'く', kata: 'ク', romaji: 'ku', example: 'くるま', exampleReading: 'kuruma', exampleMeaning: 'Xe hơi' },
      { hira: 'け', kata: 'ケ', romaji: 'ke', example: 'けさ', exampleReading: 'kesa', exampleMeaning: 'Sáng nay' },
      { hira: 'こ', kata: 'コ', romaji: 'ko', example: 'こども', exampleReading: 'kodomo', exampleMeaning: 'Trẻ em' },
    ]
  },
  {
    rowName: 'Hàng Sa (さ/サ)',
    items: [
      { hira: 'さ', kata: 'サ', romaji: 'sa', example: 'さくら', exampleReading: 'sakura', exampleMeaning: 'Hoa anh đào' },
      { hira: 'し', kata: 'シ', romaji: 'shi', example: 'しろ', exampleReading: 'shiro', exampleMeaning: 'Màu trắng' },
      { hira: 'す', kata: 'ス', romaji: 'su', example: 'すし', exampleReading: 'sushi', exampleMeaning: 'Món Sushi' },
      { hira: 'せ', kata: 'セ', romaji: 'se', example: 'せんせい', exampleReading: 'sensei', exampleMeaning: 'Thầy cô giáo' },
      { hira: 'そ', kata: 'ソ', romaji: 'so', example: 'そら', exampleReading: 'sora', exampleMeaning: 'Bầu trời' },
    ]
  },
  {
    rowName: 'Hàng Ta (た/タ)',
    items: [
      { hira: 'た', kata: 'タ', romaji: 'ta', example: 'たべる', exampleReading: 'taberu', exampleMeaning: 'Ăn cơm' },
      { hira: 'ち', kata: 'チ', romaji: 'chi', example: 'ちず', exampleReading: 'chizu', exampleMeaning: 'Bản đồ' },
      { hira: 'つ', kata: 'ツ', romaji: 'tsu', example: 'つき', exampleReading: 'tsuki', exampleMeaning: 'Mặt trăng' },
      { hira: 'て', kata: 'テ', romaji: 'te', example: 'て', exampleReading: 'te', exampleMeaning: 'Bàn tay' },
      { hira: 'と', kata: 'ト', romaji: 'to', example: 'ともだち', exampleReading: 'tomodachi', exampleMeaning: 'Bạn bè' },
    ]
  },
  {
    rowName: 'Hàng Na (な/ナ)',
    items: [
      { hira: 'な', kata: 'ナ', romaji: 'na', example: 'なつ', exampleReading: 'natsu', exampleMeaning: 'Mùa hè' },
      { hira: 'に', kata: 'ニ', romaji: 'ni', example: 'にほん', exampleReading: 'nihon', exampleMeaning: 'Nhật Bản' },
      { hira: 'ぬ', kata: 'ヌ', romaji: 'nu', example: 'ぬいぐるみ', exampleReading: 'nuigurumi', exampleMeaning: 'Gấu bông' },
      { hira: 'ね', kata: 'ネ', romaji: 'ne', example: 'ねこ', exampleReading: 'neko', exampleMeaning: 'Con mèo' },
      { hira: 'の', kata: 'ノ', romaji: 'no', example: 'のみもの', exampleReading: 'nomimono', exampleMeaning: 'Đồ uống' },
    ]
  },
  {
    rowName: 'Hàng Ha (は/ハ)',
    items: [
      { hira: 'は', kata: 'ハ', romaji: 'ha', example: 'はな', exampleReading: 'hana', exampleMeaning: 'Bông hoa' },
      { hira: 'ひ', kata: 'ヒ', romaji: 'hi', example: 'ひと', exampleReading: 'hito', exampleMeaning: 'Con người' },
      { hira: 'ふ', kata: 'フ', romaji: 'fu', example: 'ふゆ', exampleReading: 'fuyu', exampleMeaning: 'Mùa đông' },
      { hira: 'へ', kata: 'ヘ', romaji: 'he', example: 'へや', exampleReading: 'heya', exampleMeaning: 'Căn phòng' },
      { hira: 'ほ', kata: 'ホ', romaji: 'ho', example: 'ほん', exampleReading: 'hon', exampleMeaning: 'Quyển sách' },
    ]
  },
  {
    rowName: 'Hàng Ma (ま/マ)',
    items: [
      { hira: 'ま', kata: 'マ', romaji: 'ma', example: 'まち', exampleReading: 'machi', exampleMeaning: 'Thành phố' },
      { hira: 'み', kata: 'ミ', romaji: 'mi', example: 'みず', exampleReading: 'mizu', exampleMeaning: 'Nước uống' },
      { hira: 'む', kata: 'ム', romaji: 'mu', example: 'むし', exampleReading: 'mushi', exampleMeaning: 'Côn trùng' },
      { hira: 'め', kata: 'メ', romaji: 'me', example: 'め', exampleReading: 'me', exampleMeaning: 'Đôi mắt' },
      { hira: 'も', kata: 'モ', romaji: 'mo', example: 'もり', exampleReading: 'mori', exampleMeaning: 'Khu rừng' },
    ]
  },
  {
    rowName: 'Hàng Ya (や/ヤ)',
    items: [
      { hira: 'や', kata: 'ヤ', romaji: 'ya', example: 'やま', exampleReading: 'yama', exampleMeaning: 'Ngọn núi' },
      null,
      { hira: 'ゆ', kata: 'ユ', romaji: 'yu', example: 'ゆき', exampleReading: 'yuki', exampleMeaning: 'Tuyết rơi' },
      null,
      { hira: 'よ', kata: 'ヨ', romaji: 'yo', example: 'よる', exampleReading: 'yoru', exampleMeaning: 'Ban đêm' },
    ]
  },
  {
    rowName: 'Hàng Ra (ら/ラ)',
    items: [
      { hira: 'ら', kata: 'ラ', romaji: 'ra', example: 'らいおん', exampleReading: 'raion', exampleMeaning: 'Sư tử' },
      { hira: 'り', kata: 'リ', romaji: 'ri', example: 'りんご', exampleReading: 'ringo', exampleMeaning: 'Quả táo' },
      { hira: 'る', kata: 'ル', romaji: 'ru', example: 'るす', exampleReading: 'rusu', exampleMeaning: 'Vắng nhà' },
      { hira: 'れ', kata: 'レ', romaji: 're', example: 'れきし', exampleReading: 'rekishi', exampleMeaning: 'Lịch sử' },
      { hira: 'ろ', kata: 'ロ', romaji: 'ro', example: 'ろうそく', exampleReading: 'rousoku', exampleMeaning: 'Cây nến' },
    ]
  },
  {
    rowName: 'Hàng Wa & N (わ/ワ, ん/ン)',
    items: [
      { hira: 'わ', kata: 'ワ', romaji: 'wa', example: 'わたし', exampleReading: 'watashi', exampleMeaning: 'Tôi' },
      null,
      null,
      null,
      { hira: 'を', kata: 'ヲ', romaji: 'wo', example: 'ほんをよむ', exampleReading: 'hon o yomu', exampleMeaning: 'Đọc sách' },
    ]
  },
  {
    rowName: 'Âm mũi N (ん/ン)',
    items: [
      { hira: 'ん', kata: 'ン', romaji: 'n', example: 'にほん', exampleReading: 'nihon', exampleMeaning: 'Nhật Bản' },
      null,
      null,
      null,
      null,
    ]
  }
];

// 2. ÂM ĐỤC & BÁN ĐỤC (DAKUON & HANDAKUON)
const DAKUON_ROWS: { rowName: string; items: (KanaItem | null)[] }[] = [
  {
    rowName: 'Hàng Ga (が/ガ)',
    items: [
      { hira: 'が', kata: 'ガ', romaji: 'ga', example: 'がっこう', exampleReading: 'gakkou', exampleMeaning: 'Trường học' },
      { hira: 'ぎ', kata: 'ギ', romaji: 'gi', example: 'ぎんこう', exampleReading: 'ginkou', exampleMeaning: 'Ngân hàng' },
      { hira: 'ぐ', kata: 'グ', romaji: 'gu', example: 'ぐあい', exampleReading: 'guai', exampleMeaning: 'Tình trạng' },
      { hira: 'げ', kata: 'ゲ', romaji: 'ge', example: 'げんき', exampleReading: 'genki', exampleMeaning: 'Khỏe mạnh' },
      { hira: 'ご', kata: 'ゴ', romaji: 'go', example: 'ごはん', exampleReading: 'gohan', exampleMeaning: 'Cơm / Bữa ăn' },
    ]
  },
  {
    rowName: 'Hàng Za (ざ/ザ)',
    items: [
      { hira: 'ざ', kata: 'ザ', romaji: 'za', example: 'ざっし', exampleReading: 'zasshi', exampleMeaning: 'Tạp chí' },
      { hira: 'じ', kata: 'ジ', romaji: 'ji', example: 'じかん', exampleReading: 'jikan', exampleMeaning: 'Thời gian' },
      { hira: 'ず', kata: 'ズ', romaji: 'zu', example: 'ちず', exampleReading: 'chizu', exampleMeaning: 'Bản đồ' },
      { hira: 'ぜ', kata: 'ゼ', romaji: 'ze', example: 'ぜんぶ', exampleReading: 'zenbu', exampleMeaning: 'Toàn bộ' },
      { hira: 'ぞ', kata: 'ゾ', romaji: 'zo', example: 'ぞう', exampleReading: 'zou', exampleMeaning: 'Con voi' },
    ]
  },
  {
    rowName: 'Hàng Da (だ/ダ)',
    items: [
      { hira: 'だ', kata: 'ダ', romaji: 'da', example: 'だいがく', exampleReading: 'daigaku', exampleMeaning: 'Đại học' },
      { hira: 'ぢ', kata: 'ヂ', romaji: 'ji', example: 'はなぢ', exampleReading: 'hanaji', exampleMeaning: 'Chảy máu cam' },
      { hira: 'づ', kata: 'ヅ', romaji: 'zu', example: 'つづく', exampleReading: 'tsuzuku', exampleMeaning: 'Tiếp tục' },
      { hira: 'で', kata: 'デ', romaji: 'de', example: 'でんわ', exampleReading: 'denwa', exampleMeaning: 'Điện thoại' },
      { hira: 'ど', kata: 'ド', romaji: 'do', example: 'どこ', exampleReading: 'doko', exampleMeaning: 'Ở đâu' },
    ]
  },
  {
    rowName: 'Hàng Ba (ば/バ)',
    items: [
      { hira: 'ば', kata: 'バ', romaji: 'ba', example: 'ばんごう', exampleReading: 'bangou', exampleMeaning: 'Số thứ tự' },
      { hira: 'び', kata: 'ビ', romaji: 'bi', example: 'びょういん', exampleReading: 'byouin', exampleMeaning: 'Bệnh viện' },
      { hira: 'ぶ', kata: 'ブ', romaji: 'bu', example: 'ぶんか', exampleReading: 'bunka', exampleMeaning: 'Văn hóa' },
      { hira: 'べ', kata: 'ベ', romaji: 'be', example: 'べんきょう', exampleReading: 'benkyou', exampleMeaning: 'Học tập' },
      { hira: 'ぼ', kata: 'ボ', romaji: 'bo', example: 'ぼうし', exampleReading: 'boushi', exampleMeaning: 'Mũ nón' },
    ]
  },
  {
    rowName: 'Hàng Pa (ぱ/パ - Bán đục)',
    items: [
      { hira: 'ぱ', kata: 'パ', romaji: 'pa', example: 'パン', exampleReading: 'pan', exampleMeaning: 'Bánh mì' },
      { hira: 'ぴ', kata: 'ピ', romaji: 'pi', example: 'ピアノ', exampleReading: 'piano', exampleMeaning: 'Đàn Piano' },
      { hira: 'ぷ', kata: 'プ', romaji: 'pu', example: 'プール', exampleReading: 'puuru', exampleMeaning: 'Hồ bơi' },
      { hira: 'ぺ', kata: 'ペ', romaji: 'pe', example: 'ペン', exampleReading: 'pen', exampleMeaning: 'Cây bút' },
      { hira: 'ぽ', kata: 'ポ', romaji: 'po', example: 'ポスト', exampleReading: 'posuto', exampleMeaning: 'Hộp thư' },
    ]
  }
];

// 3. ÂM GHÉP (YOON)
const YOON_LIST: KanaItem[] = [
  { hira: 'きゃ', kata: 'キャ', romaji: 'kya', example: 'きゃく', exampleReading: 'kyaku', exampleMeaning: 'Khách hàng' },
  { hira: 'きゅ', kata: 'キュ', romaji: 'kyu', example: 'きゅう', exampleReading: 'kyuu', exampleMeaning: 'Số chín' },
  { hira: 'きょ', kata: 'キョ', romaji: 'kyo', example: 'きょう', exampleReading: 'kyou', exampleMeaning: 'Hôm nay' },
  { hira: 'しゃ', kata: 'シャ', romaji: 'sha', example: 'しゃしん', exampleReading: 'shashin', exampleMeaning: 'Bức ảnh' },
  { hira: 'しゅ', kata: 'シュ', romaji: 'shu', example: 'しゅくだい', exampleReading: 'shukudai', exampleMeaning: 'Bài tập về nhà' },
  { hira: 'しょ', kata: 'ショ', romaji: 'sho', example: 'しょくどう', exampleReading: 'shokudou', exampleMeaning: 'Nhà ăn' },
  { hira: 'ちゃ', kata: 'チャ', romaji: 'cha', example: 'お茶', exampleReading: 'ocha', exampleMeaning: 'Trà' },
  { hira: 'ちゅ', kata: 'チュ', romaji: 'chu', example: 'ちゅうごく', exampleReading: 'chuugoku', exampleMeaning: 'Trung Quốc' },
  { hira: 'ちょ', kata: 'チョ', romaji: 'cho', example: 'ちょっと', exampleReading: 'chotto', exampleMeaning: 'Một chút' },
  { hira: 'にゃ', kata: 'ニャ', romaji: 'nya', example: 'にゃんこ', exampleReading: 'nyanko', exampleMeaning: 'Mèo con' },
  { hira: 'にゅ', kata: 'ニュ', romaji: 'nyu', example: 'ぎゅうにゅう', exampleReading: 'gyuunyuu', exampleMeaning: 'Sữa bò' },
  { hira: 'にょ', kata: 'ニョ', romaji: 'nyo', example: 'にょうぼう', exampleReading: 'nyoubou', exampleMeaning: 'Vợ' },
  { hira: 'ひゃ', kata: 'ヒャ', romaji: 'hya', example: 'ひゃく', exampleReading: 'hyaku', exampleMeaning: 'Một trăm' },
  { hira: 'ひゅ', kata: 'ヒュ', romaji: 'hyu', example: 'ヒューストン', exampleReading: 'hyuusuton', exampleMeaning: 'Houston' },
  { hira: 'ひょ', kata: 'ヒョ', romaji: 'hyo', example: 'ひょう', exampleReading: 'hyou', exampleMeaning: 'Bảng biểu' },
  { hira: 'みゃ', kata: 'ミャ', romaji: 'mya', example: 'みゃく', exampleReading: 'myaku', exampleMeaning: 'Mạch máu' },
  { hira: 'みゅ', kata: 'ミュ', romaji: 'myu', example: 'ミュージアム', exampleReading: 'myuujiamu', exampleMeaning: 'Bảo tàng' },
  { hira: 'みょ', kata: 'ミョ', romaji: 'myo', example: 'みょうじ', exampleReading: 'myouji', exampleMeaning: 'Họ tên' },
  { hira: 'りゃ', kata: 'リャ', romaji: 'rya', example: 'りゃく', exampleReading: 'ryaku', exampleMeaning: 'Viết tắt' },
  { hira: 'りゅ', kata: 'リュ', romaji: 'ryu', example: 'りゅうがく', exampleReading: 'ryuugaku', exampleMeaning: 'Du học' },
  { hira: 'りょ', kata: 'リョ', romaji: 'ryo', example: 'りょこう', exampleReading: 'ryokou', exampleMeaning: 'Du lịch' },
  { hira: 'ぎゃ', kata: 'ギャ', romaji: 'gya', example: 'ギャグ', exampleReading: 'gyagu', exampleMeaning: 'Trò đùa' },
  { hira: 'ぎゅ', kata: 'ギュ', romaji: 'gyu', example: 'ぎゅうにく', exampleReading: 'gyuuniku', exampleMeaning: 'Thịt bò' },
  { hira: 'ぎょ', kata: 'ギョ', romaji: 'gyo', example: 'ぎょぎょう', exampleReading: 'gyogyou', exampleMeaning: 'Ngư nghiệp' },
  { hira: 'じゃ', kata: 'ジャ', romaji: 'ja', example: 'じゃあ', exampleReading: 'jaa', exampleMeaning: 'Thế thì' },
  { hira: 'じゅ', kata: 'ジュ', romaji: 'ju', example: 'じゅぎょう', exampleReading: 'jugyou', exampleMeaning: 'Tiết học' },
  { hira: 'じょ', kata: 'ジョ', romaji: 'jo', example: 'じょせい', exampleReading: 'josei', exampleMeaning: 'Nữ giới' },
  { hira: 'びゃ', kata: 'ビャ', romaji: 'bya', example: 'びゃくだん', exampleReading: 'byakudan', exampleMeaning: 'Bạch đàn' },
  { hira: 'びゅ', kata: 'ビュ', romaji: 'byu', example: 'びゅうびゅう', exampleReading: 'byuubyuu', exampleMeaning: 'Gió rít' },
  { hira: 'びょ', kata: 'ビョ', romaji: 'byo', example: 'びょういん', exampleReading: 'byouin', exampleMeaning: 'Bệnh viện' },
  { hira: 'ぴゃ', kata: 'ピャ', romaji: 'pya', example: 'ぴゃっと', exampleReading: 'pyatto', exampleMeaning: 'Vút qua' },
  { hira: 'ぴゅ', kata: 'ピュ', romaji: 'pyu', example: 'ピューマ', exampleReading: 'pyuuma', exampleMeaning: 'Báo sư tử' },
  { hira: 'ぴょ', kata: 'ピョ', romaji: 'pyo', example: 'ぴょんぴょん', exampleReading: 'pyonpyon', exampleMeaning: 'Nhảy nhót' },
];

export const AlphabetPage: React.FC = () => {
  const [scriptType, setScriptType] = useState<'hira' | 'kata'>('hira');
  const [tabGroup, setTabGroup] = useState<'seion' | 'dakuon' | 'yoon' | 'quiz'>('seion');
  const [selectedKana, setSelectedKana] = useState<KanaItem | null>(SEION_ROWS[0].items[0]);
  const [isPracticing, setIsPracticing] = useState(false);
  const [practicePartIdx, setPracticePartIdx] = useState(0);
  const quizTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (quizTimerRef.current) clearTimeout(quizTimerRef.current);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Quiz State
  const [quizScore, setQuizScore] = useState(0);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [quizCurrentItem, setQuizCurrentItem] = useState<KanaItem | null>(null);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [quizSelectedAnswer, setQuizSelectedAnswer] = useState<string | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);

  const { gainXp } = useGamification();
  const {record}=useStudy();

  // Phát âm chuẩn Web Speech API (ja-JP)
  const speakKana = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find(v => v.lang.includes('ja') || v.lang.includes('JP'));
      if (jaVoice) utterance.voice = jaVoice;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSelectKana = (item: KanaItem) => {
    setSelectedKana(item);
    setPracticePartIdx(0);
    speakKana(scriptType === 'hira' ? item.hira : item.kata);
  };

  // Khởi tạo Quiz
  const allKanaFlat: KanaItem[] = [
    ...SEION_ROWS.flatMap(r => r.items.filter((i): i is KanaItem => i !== null)),
    ...DAKUON_ROWS.flatMap(r => r.items.filter((i): i is KanaItem => i !== null))
  ];

  const startQuiz = () => {
    if (quizTimerRef.current) clearTimeout(quizTimerRef.current);
    setQuizScore(0);
    setQuizQuestionIndex(0);
    setQuizFinished(false);
    loadNextQuizQuestion();
  };

  const loadNextQuizQuestion = () => {
    setQuizSelectedAnswer(null);
    const target = allKanaFlat[Math.floor(Math.random() * allKanaFlat.length)];
    setQuizCurrentItem(target);

    // 3 phương án sai ngẫu nhiên
    const wrongOptions: string[] = [];
    while (wrongOptions.length < 3) {
      const rand = allKanaFlat[Math.floor(Math.random() * allKanaFlat.length)].romaji;
      if (rand !== target.romaji && !wrongOptions.includes(rand)) {
        wrongOptions.push(rand);
      }
    }
    const options = [target.romaji, ...wrongOptions];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    setQuizOptions(options);
  };

  const handleAnswerQuiz = (ans: string) => {
    if (quizSelectedAnswer !== null || !quizCurrentItem) return;
    setQuizSelectedAnswer(ans);

    const isCorrect = ans === quizCurrentItem.romaji;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      speakKana(scriptType === 'hira' ? quizCurrentItem.hira : quizCurrentItem.kata);
    }

    if (quizTimerRef.current) clearTimeout(quizTimerRef.current);
    quizTimerRef.current = setTimeout(() => {
      if (quizQuestionIndex + 1 >= 10) {
        setQuizFinished(true);
        record({kind:'quiz',title:'Trắc nghiệm bảng chữ cái',correct:quizScore+(isCorrect?1:0),total:10});
        gainXp(30, 'Hoàn thành bài tập trắc nghiệm bảng chữ cái!');
      } else {
        setQuizQuestionIndex(prev => prev + 1);
        loadNextQuizQuestion();
      }
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Tiêu đề & Chọn hệ thống chữ cái */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
            Bảng chữ cái tiếng Nhật
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Chạm vào bất kỳ chữ cái nào để <strong>nghe phát âm</strong> hoặc xem hướng dẫn và <strong>tập viết trên Canvas</strong>.
          </p>
        </div>

        {/* Nút chuyển đổi Hiragana / Katakana */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200 self-start md:self-auto">
          <button
            onClick={() => setScriptType('hira')}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-extrabold transition-all ${
              scriptType === 'hira'
                ? 'bg-red-600 text-white shadow-md shadow-red-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>平仮名</span>
            <span>Hiragana (Chữ mềm)</span>
          </button>
          <button
            onClick={() => setScriptType('kata')}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-extrabold transition-all ${
              scriptType === 'kata'
                ? 'bg-red-600 text-white shadow-md shadow-red-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>片仮名</span>
            <span>Katakana (Chữ cứng)</span>
          </button>
        </div>
      </div>

      {/* Tabs phân nhóm âm & Mini Quiz */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setTabGroup('seion')}
          className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${
            tabGroup === 'seion'
              ? 'bg-red-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Âm cơ bản (46 chữ Seion)
        </button>
        <button
          onClick={() => setTabGroup('dakuon')}
          className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${
            tabGroup === 'dakuon'
              ? 'bg-red-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Âm đục & Bán đục (Dakuon)
        </button>
        <button
          onClick={() => setTabGroup('yoon')}
          className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${
            tabGroup === 'yoon'
              ? 'bg-red-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Âm ghép (Yoon)
        </button>
        <button
          onClick={() => {
            setTabGroup('quiz');
            startQuiz();
          }}
          className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold flex items-center gap-1.5 transition-all ${
            tabGroup === 'quiz'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-600" />
          <span>Luyện phản xạ (Quiz)</span>
        </button>
      </div>

      {/* NỘI DUNG CHÍNH: BẢNG CHỮ CÁI + PANEL CHI TIẾT */}
      {tabGroup !== 'quiz' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* CỘT TRÁI (2/3): BẢNG LƯỚI CHỮ CÁI */}
          <div className="lg:col-span-2 space-y-4">
            {/* Header cột a-i-u-e-o */}
            {tabGroup !== 'yoon' && (
              <div className="grid grid-cols-5 gap-2 px-3 py-2 bg-slate-100 rounded-2xl text-center text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                <span>Cột A</span>
                <span>Cột I</span>
                <span>Cột U</span>
                <span>Cột E</span>
                <span>Cột O</span>
              </div>
            )}

            {/* Render các hàng Seion */}
            {tabGroup === 'seion' && (
              <div className="space-y-3">
                {SEION_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
                    <div className="text-[11px] font-bold text-slate-400 mb-2">{row.rowName}</div>
                    <div className="grid grid-cols-5 gap-2">
                      {row.items.map((item, cIdx) => {
                        if (!item) {
                          return (
                            <div
                              key={cIdx}
                              className="h-20 rounded-xl bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-slate-300 text-xs"
                            >
                              -
                            </div>
                          );
                        }
                        const char = scriptType === 'hira' ? item.hira : item.kata;
                        const isSelected = selectedKana?.hira === item.hira;
                        return (
                          <button
                            key={cIdx}
                            onClick={() => handleSelectKana(item)}
                            className={`h-20 rounded-xl p-2 flex flex-col items-center justify-center transition-all group relative ${
                              isSelected
                                ? 'bg-red-600 text-white shadow-md shadow-red-200 scale-105 z-10'
                                : 'bg-slate-50 hover:bg-red-50 hover:text-red-600 border border-slate-200/60'
                            }`}
                          >
                            <span className="text-2xl font-black font-serif leading-none">
                              {char}
                            </span>
                            <span className={`text-xs font-bold mt-1 ${isSelected ? 'text-red-100' : 'text-slate-400 group-hover:text-red-500'}`}>
                              {item.romaji}
                            </span>
                            <Volume2 className={`w-3.5 h-3.5 absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition ${isSelected ? 'opacity-100 text-white' : 'text-red-500'}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Render Dakuon */}
            {tabGroup === 'dakuon' && (
              <div className="space-y-3">
                {DAKUON_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
                    <div className="text-[11px] font-bold text-slate-400 mb-2">{row.rowName}</div>
                    <div className="grid grid-cols-5 gap-2">
                      {row.items.map((item, cIdx) => {
                        if (!item) return <div key={cIdx} className="h-20 rounded-xl bg-slate-50" />;
                        const char = scriptType === 'hira' ? item.hira : item.kata;
                        const isSelected = selectedKana?.hira === item.hira;
                        return (
                          <button
                            key={cIdx}
                            onClick={() => handleSelectKana(item)}
                            className={`h-20 rounded-xl p-2 flex flex-col items-center justify-center transition-all group relative ${
                              isSelected
                                ? 'bg-red-600 text-white shadow-md shadow-red-200 scale-105 z-10'
                                : 'bg-slate-50 hover:bg-red-50 hover:text-red-600 border border-slate-200/60'
                            }`}
                          >
                            <span className="text-2xl font-black font-serif leading-none">
                              {char}
                            </span>
                            <span className={`text-xs font-bold mt-1 ${isSelected ? 'text-red-100' : 'text-slate-400 group-hover:text-red-500'}`}>
                              {item.romaji}
                            </span>
                            <Volume2 className={`w-3.5 h-3.5 absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition ${isSelected ? 'opacity-100 text-white' : 'text-red-500'}`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Render Yoon (Âm ghép) */}
            {tabGroup === 'yoon' && (
              <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-2xs">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {YOON_LIST.map((item, idx) => {
                    const char = scriptType === 'hira' ? item.hira : item.kata;
                    const isSelected = selectedKana?.hira === item.hira;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectKana(item)}
                        className={`h-20 rounded-2xl p-2 flex flex-col items-center justify-center transition-all group relative ${
                          isSelected
                            ? 'bg-red-600 text-white shadow-md shadow-red-200 scale-105 z-10'
                            : 'bg-slate-50 hover:bg-red-50 hover:text-red-600 border border-slate-200/60'
                        }`}
                      >
                        <span className="text-xl font-black font-serif leading-none">
                          {char}
                        </span>
                        <span className={`text-xs font-bold mt-1 ${isSelected ? 'text-red-100' : 'text-slate-400 group-hover:text-red-500'}`}>
                          {item.romaji}
                        </span>
                        <Volume2 className={`w-3.5 h-3.5 absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition ${isSelected ? 'opacity-100 text-white' : 'text-red-500'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* CỘT PHẢI (1/3): THẺ CHI TIẾT & TẬP VIẾT NÉT CANVAS */}
          <div className="space-y-4 sticky top-20">
            {selectedKana ? (
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-1 rounded-lg">
                    CHI TIẾT KÝ TỰ
                  </span>
                  <button
                    onClick={() => speakKana(scriptType === 'hira' ? selectedKana.hira : selectedKana.kata)}
                    className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Phát âm</span>
                  </button>
                </div>

                {/* So sánh Hiragana và Katakana */}
                <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center mb-4">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                    <span className="text-[11px] font-bold text-slate-400 block mb-1">Hiragana</span>
                    <span className="text-4xl font-black text-slate-900 font-serif">{selectedKana.hira}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                    <span className="text-[11px] font-bold text-slate-400 block mb-1">Katakana</span>
                    <span className="text-4xl font-black text-slate-900 font-serif">{selectedKana.kata}</span>
                  </div>
                </div>

                {/* Phiên âm Romaji */}
                <div className="text-center mb-4">
                  <span className="text-xs text-slate-400 font-semibold">Phiên âm Latinh (Romaji):</span>
                  <div className="text-2xl font-black text-red-600 tracking-wider mt-0.5">
                    /{selectedKana.romaji}/
                  </div>
                </div>

                {/* Ví dụ thực tế */}
                <div className="p-3 bg-red-50/50 rounded-2xl border border-red-100/70 mb-5">
                  <span className="text-[11px] font-extrabold text-red-700 uppercase tracking-wide block mb-1">
                    TỪ VỰNG MINH HỌA:
                  </span>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-slate-900 text-base">{selectedKana.example}</div>
                      <div className="text-xs text-red-600 font-mono">[{selectedKana.exampleReading}]</div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-700">{selectedKana.exampleMeaning}</span>
                    </div>
                  </div>
                </div>

                {/* Toggle Tập viết nét trên Canvas */}
                <div className="border-t border-slate-100 pt-4">
                  {!isPracticing ? (
                    <button
                      onClick={() => setIsPracticing(true)}
                      className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl text-sm transition shadow-md shadow-red-200 flex items-center justify-center gap-2"
                    >
                      <PenTool className="w-4 h-4" />
                      <span>Tập Viết Chữ Này Trên Canvas</span>
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Khung tập viết (田):</span>
                        <button
                          onClick={() => setIsPracticing(false)}
                          className="text-xs text-slate-500 hover:text-red-600 font-bold"
                        >
                          Đóng Canvas
                        </button>
                      </div>
                      {(() => {
                        const raw = scriptType === 'hira' ? selectedKana.hira : selectedKana.kata;
                        const chars = Array.from(raw.normalize('NFC'));
                        const activeChar = chars[practicePartIdx] || chars[0];
                        return (
                          <>
                            {chars.length > 1 && (
                              <div className="flex items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-xl p-2 text-xs">
                                <span className="text-amber-800 font-semibold">Âm ghép gồm {chars.length} chữ — chọn từng chữ để luyện:</span>
                                <div className="flex gap-1.5">
                                  {chars.map((ch, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => setPracticePartIdx(idx)}
                                      className={`px-2.5 py-1 rounded-lg font-bold font-serif ${practicePartIdx === idx ? 'bg-red-600 text-white' : 'bg-white text-slate-700 border border-slate-200'}`}
                                    >
                                      {ch}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                            <KanjiCanvas
                              character={activeChar}
                              hanViet={`Chữ ${selectedKana.romaji.toUpperCase()}${chars.length > 1 ? ` (${activeChar})` : ''}`}
                              meaning={scriptType === 'hira' ? 'Hiragana' : 'Katakana'}
                              strokeCount={1}
                            />
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-3xl border border-slate-200 text-center text-slate-400 py-12">
                <HelpCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-semibold">Chạm vào một chữ cái để xem chi tiết và tập viết.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* CHẾ ĐỘ QUIZ LUYỆN PHẢN XẠ CHỮ CÁI */
        <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-lg text-center space-y-6">
          {!quizFinished ? (
            <>
              <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                <span>CÂU HỎI {quizQuestionIndex + 1}/10</span>
                <span>ĐIỂM: {quizScore}/10</span>
              </div>

              <div className="py-6">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                  CHỮ CÁI NÀY ĐỌC LÀ GÌ?
                </span>
                <div className="text-7xl font-black text-slate-900 font-serif my-4">
                  {quizCurrentItem && (scriptType === 'hira' ? quizCurrentItem.hira : quizCurrentItem.kata)}
                </div>
                <button
                  onClick={() => quizCurrentItem && speakKana(scriptType === 'hira' ? quizCurrentItem.hira : quizCurrentItem.kata)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold hover:bg-red-100 transition"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Nghe âm thanh</span>
                </button>
              </div>

              {/* 4 Lựa chọn */}
              <div className="grid grid-cols-2 gap-3">
                {quizOptions.map((opt, i) => {
                  const isChosen = quizSelectedAnswer === opt;
                  const isCorrect = quizCurrentItem && opt === quizCurrentItem.romaji;
                  let btnColor = 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200';

                  if (quizSelectedAnswer !== null) {
                    if (isCorrect) {
                      btnColor = 'bg-emerald-500 text-white border-emerald-500 font-black shadow-md';
                    } else if (isChosen) {
                      btnColor = 'bg-rose-500 text-white border-rose-500 font-black';
                    }
                  }

                  return (
                    <button
                      key={i}
                      disabled={quizSelectedAnswer !== null}
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`py-4 rounded-2xl border text-xl font-black transition-all ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-5 py-4">
              <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Hoàn Thành Bài Luyện Phản Xạ!</h3>
              <p className="text-slate-600 text-sm">
                Bạn đã trả lời đúng <strong>{quizScore}/10</strong> câu hỏi bảng chữ cái.
              </p>
              <div className="text-xs font-extrabold text-emerald-600 bg-emerald-50 py-2 px-4 rounded-full inline-block">
                +30 XP Thưởng Hoàn Thành
              </div>
              <div className="pt-2">
                <button
                  onClick={startQuiz}
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl text-sm transition shadow-md shadow-red-200"
                >
                  Luyện Lại Lần Nữa
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
