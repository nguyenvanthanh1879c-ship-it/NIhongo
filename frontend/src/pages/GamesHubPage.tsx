import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Gamepad2,
  Trophy,
  RotateCcw,
  Volume2,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Shuffle
} from 'lucide-react';
import { useGamification } from '../context/GamificationContext';
import { useToast } from '../context/ToastContext';
import { AudioButton } from '../components/common/AudioButton';
import { api } from '../services/api';

type GameMode =
  | 'menu'
  | 'quiz'
  | 'match'
  | 'listening'
  | 'kana_input'
  | 'sentence_order'
  | 'kanji_challenge'
  | 'survival_60s';

// =========================================================================
// NGÂN HÀNG DỮ LIỆU TỪ VỰNG DỄ & GẦN GŨI (N5-N4)
// =========================================================================
const QUIZ_BANK = [
  { word: 'おはよう', reading: 'おはよう', options: ['Chào buổi sáng', 'Chào buổi tối', 'Tạm biệt', 'Cảm ơn'], correct: 0 },
  { word: 'ありがとう', reading: 'ありがとう', options: ['Xin lỗi', 'Cảm ơn', 'Vâng / Đúng', 'Không có chi'], correct: 1 },
  { word: 'さようなら', reading: 'さようなら', options: ['Hẹn gặp lại', 'Tạm biệt', 'Chào buổi sáng', 'Chúc ngủ ngon'], correct: 1 },
  { word: '先生', reading: 'せんせい', options: ['Học sinh', 'Thầy giáo / Cô giáo', 'Bác sĩ', 'Bạn bè'], correct: 1 },
  { word: '友達', reading: 'ともだち', options: ['Gia đình', 'Người yêu', 'Bạn bè', 'Thầy giáo'], correct: 2 },
  { word: '食べる', reading: 'たべる', options: ['Uống', 'Chạy', 'Đọc', 'Ăn'], correct: 3 },
  { word: '飲む', reading: 'のむ', options: ['Ăn', 'Uống', 'Nói', 'Ngủ'], correct: 1 },
  { word: '本', reading: 'ほん', options: ['Cuốn sách', 'Cây bút', 'Cái bàn', 'Ngôi nhà'], correct: 0 },
  { word: '水', reading: 'みず', options: ['Lửa', 'Nước uống', 'Cây cối', 'Đất đá'], correct: 1 },
  { word: '美味しい', reading: 'おいしい', options: ['Cay nóng', 'Ngon miệng', 'Đắt tiền', 'Đẹp đẽ'], correct: 1 },
  { word: '猫', reading: 'ねこ', options: ['Con chó', 'Con mèo', 'Con chim', 'Con cá'], correct: 1 },
  { word: '犬', reading: 'いぬ', options: ['Con chó', 'Con bò', 'Con hổ', 'Con vịt'], correct: 0 },
  { word: 'お父さん', reading: 'おとうさん', options: ['Bố / Cha', 'Mẹ', 'Anh trai', 'Em gái'], correct: 0 },
  { word: 'お母さん', reading: 'おかあさん', options: ['Bà nội', 'Mẹ', 'Chị gái', 'Cô giáo'], correct: 1 },
  { word: '大きい', reading: 'おおきい', options: ['To, lớn', 'Nhỏ, bé', 'Dài', 'Nặng'], correct: 0 },
  { word: '小さい', reading: 'ちいさい', options: ['To lớn', 'Nhỏ bé', 'Nhanh', 'Chậm'], correct: 1 },
  { word: '行く', reading: 'いく', options: ['Đến', 'Đi', 'Về', 'Ở lại'], correct: 1 },
  { word: '見る', reading: 'みる', options: ['Nghe', 'Nói', 'Nhìn, xem', 'Nghĩ'], correct: 2 },
  { word: '今日', reading: 'きょう', options: ['Hôm qua', 'Hôm nay', 'Ngày mai', 'Mỗi ngày'], correct: 1 },
  { word: '明日', reading: 'あした', options: ['Ngày mai', 'Hôm qua', 'Hôm nay', 'Năm sau'], correct: 0 },
  { word: 'ご飯', reading: 'ごはん', options: ['Bánh mì', 'Cơm / Bữa ăn', 'Nước ngọt', 'Trái cây'], correct: 1 },
  { word: 'お茶', reading: 'おちゃ', options: ['Trà xanh', 'Cà phê', 'Sữa', 'Nước suối'], correct: 0 },
  { word: '車', reading: 'くるま', options: ['Xe đạp', 'Xe hơi / Ô tô', 'Tàu điện', 'Máy bay'], correct: 1 },
  { word: '学校', reading: 'がっこう', options: ['Bệnh viện', 'Trường học', 'Ngân hàng', 'Công viên'], correct: 1 },
  { word: '赤い', reading: 'あかい', options: ['Màu đỏ', 'Màu xanh', 'Màu vàng', 'Màu đen'], correct: 0 },
  { word: '青い', reading: 'あおい', options: ['Màu trắng', 'Màu xanh da trời', 'Màu nâu', 'Màu tím'], correct: 1 }
];

const MATCH_THEMES = [
  {
    name: 'Chào hỏi & Đời sống',
    pairs: [
      { id: 1, jp: 'おはよう', vi: 'Chào buổi sáng' },
      { id: 2, jp: 'ありがとう', vi: 'Cảm ơn' },
      { id: 3, jp: 'さようなら', vi: 'Tạm biệt' },
      { id: 4, jp: 'はい', vi: 'Vâng / Đúng' },
      { id: 5, jp: 'すみません', vi: 'Xin lỗi' },
      { id: 6, jp: '友達 (ともだち)', vi: 'Bạn bè' }
    ]
  },
  {
    name: 'Đồ ăn & Thức uống',
    pairs: [
      { id: 1, jp: '水 (みず)', vi: 'Nước uống' },
      { id: 2, jp: 'ご飯 (ごはん)', vi: 'Cơm' },
      { id: 3, jp: 'お茶 (おちゃ)', vi: 'Trà' },
      { id: 4, jp: '食べる (たべる)', vi: 'Ăn' },
      { id: 5, jp: '飲む (のむ)', vi: 'Uống' },
      { id: 6, jp: '美味しい (おいしい)', vi: 'Ngon miệng' }
    ]
  },
  {
    name: 'Gia đình & Động vật',
    pairs: [
      { id: 1, jp: 'お父さん (おとうさん)', vi: 'Bố' },
      { id: 2, jp: 'お母さん (おかあさん)', vi: 'Mẹ' },
      { id: 3, jp: '犬 (いぬ)', vi: 'Con chó' },
      { id: 4, jp: '猫 (ねこ)', vi: 'Con mèo' },
      { id: 5, jp: '先生 (せんせい)', vi: 'Thầy cô giáo' },
      { id: 6, jp: '学生 (がくせい)', vi: 'Học sinh' }
    ]
  }
];

const LISTEN_BANK = [
  { audioText: 'おはよう', options: ['Chào buổi sáng', 'Chào buổi tối', 'Tạm biệt', 'Xin lỗi'], correct: 0 },
  { audioText: 'ありがとう', options: ['Xin lỗi', 'Cảm ơn', 'Vâng', 'Không có chi'], correct: 1 },
  { audioText: 'せんせい', options: ['先生 (Thầy giáo)', '学生 (Học sinh)', '先輩 (Tiền bối)', '友達 (Bạn bè)'], correct: 0 },
  { audioText: 'おいしい', options: ['忙しい (Bận rộn)', '美味しい (Ngon miệng)', '新しい (Mới)', '楽しい (Vui vẻ)'], correct: 1 },
  { audioText: 'ともだち', options: ['家族 (Gia đình)', '先生 (Thầy cô)', '友達 (Bạn bè)', '約束 (Lời hứa)'], correct: 2 },
  { audioText: 'みず', options: ['水 (Nước uống)', '火 (Ngọn lửa)', '木 (Cây)', '土 (Đất)'], correct: 0 },
  { audioText: 'いぬ', options: ['犬 (Con chó)', '猫 (Con mèo)', '鳥 (Con chim)', '魚 (Con cá)'], correct: 0 },
  { audioText: 'ねこ', options: ['猫 (Con mèo)', '犬 (Con chó)', '魚 (Con cá)', '牛 (Con bò)'], correct: 0 },
  { audioText: 'たべる', options: ['飲む (Uống)', '食べる (Ăn)', '行く (Đi)', '見る (Nhìn)'], correct: 1 },
  { audioText: 'あした', options: ['今日 (Hôm nay)', '明日 (Ngày mai)', '昨日 (Hôm qua)', '毎日 (Mỗi ngày)'], correct: 1 }
];

const KANA_BANK = [
  { kanji: '学生', meaning: 'Học sinh', correctHira: 'がくせい', romaji: 'gakusei' },
  { kanji: '日本', meaning: 'Nước Nhật', correctHira: 'にほん', romaji: 'nihon' },
  { kanji: '本', meaning: 'Sách', correctHira: 'ほん', romaji: 'hon' },
  { kanji: '友達', meaning: 'Bạn bè', correctHira: 'ともだち', romaji: 'tomodachi' },
  { kanji: '水', meaning: 'Nước uống', correctHira: 'みず', romaji: 'mizu' },
  { kanji: '犬', meaning: 'Con chó', correctHira: 'いぬ', romaji: 'inu' },
  { kanji: '猫', meaning: 'Con mèo', correctHira: 'ねこ', romaji: 'neko' },
  { kanji: '先生', meaning: 'Thầy cô', correctHira: 'せんせい', romaji: 'sensei' },
  { kanji: '車', meaning: 'Xe hơi', correctHira: 'くるま', romaji: 'kuruma' },
  { kanji: '山', meaning: 'Ngọn núi', correctHira: 'やま', romaji: 'yama' }
];

const SENTENCE_BANK = [
  { vietnamese: 'Tôi là người Việt Nam.', parts: ['私', 'は', 'ベトナム人', 'です'], correct: '私はベトナム人です' },
  { vietnamese: 'Tôi ăn bánh mì.', parts: ['パン', 'を', '食べます'], correct: 'パンを食べます' },
  { vietnamese: 'Tôi uống nước.', parts: ['水', 'を', '飲みます'], correct: '水を飲みます' },
  { vietnamese: 'Ngày mai tôi đi học.', parts: ['明日', '学校', 'へ', '行きます'], correct: '明日学校へ行きます' },
  { vietnamese: 'Đây là cuốn sách.', parts: ['これ', 'は', '本', 'です'], correct: 'これは本です' },
  { vietnamese: 'Món ăn này rất ngon.', parts: ['この料理', 'は', 'とても', '美味しいです'], correct: 'この料理はとても美味しいです' }
];

const KANJI_BANK = [
  { char: '生', question: 'Chữ này có âm Hán Việt là gì?', options: ['TIÊN', 'SINH', 'HỌC', 'BẢN'], correct: 1 },
  { char: '食', question: 'Chữ này có nghĩa là gì?', options: ['Uống', 'Ăn, món ăn', 'Đi đứng', 'Lửa'], correct: 1 },
  { char: '水', question: 'Chữ này có âm On là gì?', options: ['SUI', 'KA', 'NICHI', 'GAKU'], correct: 0 },
  { char: '火', question: 'Chữ này biểu thị yếu tố nào trong ngũ hành?', options: ['Thủy (Nước)', 'Hỏa (Lửa)', 'Mộc (Cây)', 'Kim (Vàng)'], correct: 1 },
  { char: '日', question: 'Chữ Nhật 「日」 có bao nhiêu nét viết?', options: ['3 nét', '4 nét', '5 nét', '6 nét'], correct: 1 },
  { char: '本', question: 'Chữ này có âm Hán Việt là gì?', options: ['NHẬT', 'BẢN', 'SINH', 'TIÊN'], correct: 1 },
  { char: '山', question: 'Chữ Sơn 「山」 có nghĩa là gì?', options: ['Dòng sông', 'Ngọn núi', 'Mặt trời', 'Cây cối'], correct: 1 },
  { char: '川', question: 'Chữ Xuyên 「川」 có nghĩa là gì?', options: ['Dòng sông', 'Đám mây', 'Ngọn lửa', 'Hòn đá'], correct: 0 }
];

const SURVIVAL_BANK = [
  { q: '「おはよう」nghĩa là gì?', a: ['Chào buổi sáng', 'Chào buổi tối', 'Tạm biệt'], c: 0 },
  { q: '「ありがとう」nghĩa là gì?', a: ['Xin lỗi', 'Cảm ơn', 'Vâng'], c: 1 },
  { q: '「先生」nghĩa là gì?', a: ['Thầy cô', 'Học sinh', 'Bác sĩ'], c: 0 },
  { q: '「飲む」nghĩa là gì?', a: ['Ăn', 'Uống', 'Chạy'], c: 1 },
  { q: '「食べる」nghĩa là gì?', a: ['Ăn', 'Uống', 'Ngủ'], c: 0 },
  { q: '「本」âm Hán Việt là gì?', a: ['BẢN', 'NHẬT', 'TIÊN'], c: 0 },
  { q: '「水」nghĩa là gì?', a: ['Lửa', 'Nước uống', 'Cây cối'], c: 1 },
  { q: '「猫」là con gì?', a: ['Con chó', 'Con mèo', 'Con chim'], c: 1 },
  { q: '「犬」là con gì?', a: ['Con chó', 'Con cá', 'Con mèo'], c: 0 },
  { q: '「友達」nghĩa là gì?', a: ['Gia đình', 'Bạn bè', 'Thầy giáo'], c: 1 },
  { q: '「美味しい」nghĩa là gì?', a: ['Đắng', 'Ngon', 'Chua'], c: 1 },
  { q: '「今日」nghĩa là gì?', a: ['Hôm qua', 'Hôm nay', 'Ngày mai'], c: 1 },
  { q: '「明日」nghĩa là gì?', a: ['Ngày mai', 'Hôm nay', 'Hôm qua'], c: 0 },
  { q: '「ご飯」nghĩa là gì?', a: ['Bánh mì', 'Cơm / Bữa ăn', 'Nước ngọt'], c: 1 },
  { q: '「お茶」nghĩa là gì?', a: ['Trà xanh', 'Cà phê', 'Sữa chua'], c: 0 },
  { q: '「大きい」nghĩa là gì?', a: ['To, lớn', 'Nhỏ bé', 'Cao'], c: 0 },
  { q: '「小さい」nghĩa là gì?', a: ['To', 'Nhỏ bé', 'Nhanh'], c: 1 },
  { q: '「行く」nghĩa là gì?', a: ['Đi', 'Đến', 'Về'], c: 0 },
  { q: '「見る」nghĩa là gì?', a: ['Nghe', 'Nhìn, xem', 'Nói'], c: 1 },
  { q: '「学校」nghĩa là gì?', a: ['Bệnh viện', 'Trường học', 'Ngân hàng'], c: 1 },
  { q: '「車」nghĩa là gì?', a: ['Xe đạp', 'Xe hơi / Ô tô', 'Tàu hỏa'], c: 1 },
  { q: '「赤い」nghĩa là gì?', a: ['Màu đỏ', 'Màu xanh', 'Màu vàng'], c: 0 },
  { q: '「青い」nghĩa là gì?', a: ['Màu tím', 'Màu xanh da trời', 'Màu đen'], c: 1 },
  { q: '「白」âm Hán Việt là gì?', a: ['HẮC', 'BẠCH', 'HOÀNG'], c: 1 },
  { q: '「日」có mấy nét?', a: ['3 nét', '4 nét', '5 nét'], c: 1 }
];

function shuffle<T>(list: readonly T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const GamesHubPage: React.FC = () => {
  const [activeGame, setActiveGame] = useState<GameMode>('menu');
  const {
    gainXp,
    applyServerXp,
    refreshDailyQuests,
    refreshAchievements,
    triggerCelebration,
    incrementQuestProgress
  } = useGamification();
  const { showToast } = useToast();
  const gameTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const submitGameSession = useCallback(async (
    activityType: 'quiz' | 'match_pairs' | 'audio_quiz' | 'kana_input' | 'sentence_order' | 'kanji_challenge' | 'survival_60s',
    opts: { score?: number; correctCount?: number; totalQuestions?: number; fallbackXp: number; reason: string }
  ) => {
    if (localStorage.getItem('nihongo_quest_token')) {
      try {
        const res = await api.quests.submitSession({
          activity_type: activityType,
          score: opts.score,
          correct_count: opts.correctCount,
          total_questions: opts.totalQuestions
        });
        applyServerXp(res.new_total_xp, res.xp_earned, opts.reason, res.streak);
        if (res.unlocked_achievements && res.unlocked_achievements.length > 0) {
          res.unlocked_achievements.forEach(a => showToast(`Mở khóa huy hiệu mới: ${a.title}!`, 'success'));
        }
        void refreshDailyQuests();
        void refreshAchievements();
        return;
      } catch {
        // Fallback cục bộ khi mạng gián đoạn
      }
    }
    gainXp(opts.fallbackXp, opts.reason);
    incrementQuestProgress('quest_3', 1);
  }, [applyServerXp, refreshDailyQuests, refreshAchievements, gainXp, incrementQuestProgress, showToast]);

  const clearPendingTimer = useCallback(() => {
    if (gameTimerRef.current) {
      clearTimeout(gameTimerRef.current);
      gameTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearPendingTimer, [clearPendingTimer]);

  // =========================================================================
  // GAME 1: QUIZ TỪ VỰNG
  // =========================================================================
  const [quizQuestions, setQuizQuestions] = useState(QUIZ_BANK.slice(0, 8));
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);

  const startQuiz = useCallback(() => {
    const shuffled = shuffle(QUIZ_BANK).slice(0, 8);
    setQuizQuestions(shuffled);
    setQuizIndex(0);
    setQuizScore(0);
    setSelectedQuizOption(null);
    setQuizFinished(false);
  }, []);

  const advanceQuiz = useCallback(() => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex(prev => prev + 1);
      setSelectedQuizOption(null);
    } else {
      setQuizFinished(true);
      triggerCelebration();
      void submitGameSession('quiz', {
        correctCount: Math.round(quizScore / 25),
        totalQuestions: quizQuestions.length,
        fallbackXp: quizScore + 20,
        reason: 'Hoàn thành Quiz Từ Vựng N5!'
      });
    }
  }, [quizIndex, quizQuestions.length, quizScore, submitGameSession, triggerCelebration]);

  const handleAnswerQuiz = useCallback((optionIdx: number) => {
    if (selectedQuizOption !== null) return;
    setSelectedQuizOption(optionIdx);

    const isCorrect = optionIdx === quizQuestions[quizIndex].correct;
    if (isCorrect) {
      setQuizScore(prev => prev + 25);
    }
  }, [selectedQuizOption, quizIndex, quizQuestions]);

  // =========================================================================
  // GAME 2: GHÉP CẶP (Match Pairs)
  // =========================================================================
  interface MatchCard {
    id: string;
    text: string;
    pairId: number;
    type: 'jp' | 'vi';
    matched: boolean;
  }

  const [cards, setCards] = useState<MatchCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<MatchCard | null>(null);
  const [matchScore, setMatchScore] = useState(0);
  const [matchFinished, setMatchFinished] = useState(false);
  const [matchThemeIndex, setMatchThemeIndex] = useState(0);

  const initMatchGame = (themeIdx: number = 0) => {
    setMatchThemeIndex(themeIdx);
    const chosenTheme = MATCH_THEMES[themeIdx % MATCH_THEMES.length];
    const rawCards: MatchCard[] = [];
    chosenTheme.pairs.forEach(p => {
      rawCards.push({ id: `jp_${p.id}`, text: p.jp, pairId: p.id, type: 'jp', matched: false });
      rawCards.push({ id: `vi_${p.id}`, text: p.vi, pairId: p.id, type: 'vi', matched: false });
    });
    setCards(rawCards.sort(() => Math.random() - 0.5));
    setSelectedCard(null);
    setMatchScore(0);
    setMatchFinished(false);
  };

  const handleCardClick = (card: MatchCard) => {
    if (card.matched) return;
    if (!selectedCard) {
      setSelectedCard(card);
      return;
    }

    if (selectedCard.id === card.id) {
      setSelectedCard(null);
      return;
    }

    if (selectedCard.pairId === card.pairId && selectedCard.type !== card.type) {
      const nextCards = cards.map(c => (c.pairId === card.pairId ? { ...c, matched: true } : c));
      const allMatched = nextCards.every(c => c.matched);
      setCards(nextCards);
      setSelectedCard(null);
      setMatchScore(prev => prev + 25);

      if (allMatched) {
        clearPendingTimer();
        gameTimerRef.current = setTimeout(() => {
          setMatchFinished(true);
          triggerCelebration();
          void submitGameSession('match_pairs', {
            score: 100,
            correctCount: 6,
            totalQuestions: 6,
            fallbackXp: 100,
            reason: 'Chiến thắng trò chơi Ghép Cặp!'
          });
        }, 300);
      }
    } else {
      showToast('Cặp từ chưa đúng, hãy thử lại!', 'error');
      setSelectedCard(null);
    }
  };

  // =========================================================================
  // GAME 3: NGHE & CHỌN (Audio Quiz)
  // =========================================================================
  const [listenQuestions, setListenQuestions] = useState(LISTEN_BANK.slice(0, 6));
  const [listenIndex, setListenIndex] = useState(0);
  const [listenScore, setListenScore] = useState(0);
  const [listenFinished, setListenFinished] = useState(false);
  const [selectedListenOpt, setSelectedListenOpt] = useState<number | null>(null);

  const startListeningGame = useCallback(() => {
    const shuffled = [...LISTEN_BANK].sort(() => Math.random() - 0.5).slice(0, 6);
    setListenQuestions(shuffled);
    setListenIndex(0);
    setListenScore(0);
    setListenFinished(false);
    setSelectedListenOpt(null);
  }, []);

  const advanceListen = useCallback(() => {
    if (listenIndex < listenQuestions.length - 1) {
      setListenIndex(i => i + 1);
      setSelectedListenOpt(null);
    } else {
      setListenFinished(true);
      triggerCelebration();
      void submitGameSession('audio_quiz', {
        correctCount: Math.round(listenScore / 25),
        totalQuestions: listenQuestions.length,
        fallbackXp: listenScore + 20,
        reason: 'Hoàn thành thử thách Nghe & Chọn'
      });
    }
  }, [listenIndex, listenQuestions.length, listenScore, submitGameSession, triggerCelebration]);

  const handleAnswerListen = useCallback((idx: number) => {
    if (selectedListenOpt !== null) return;
    setSelectedListenOpt(idx);

    const isCorrect = idx === listenQuestions[listenIndex].correct;
    if (isCorrect) setListenScore(s => s + 25);
  }, [selectedListenOpt, listenIndex, listenQuestions]);

  // =========================================================================
  // GAME 4: ĐIỀN HIRAGANA / KATAKANA
  // =========================================================================
  const [kanaQuestions, setKanaQuestions] = useState(KANA_BANK.slice(0, 6));
  const [kanaIndex, setKanaIndex] = useState(0);
  const [kanaInput, setKanaInput] = useState('');
  const [kanaScore, setKanaScore] = useState(0);
  const [kanaFeedback, setKanaFeedback] = useState<string | null>(null);
  const [kanaFinished, setKanaFinished] = useState(false);

  const startKanaGame = useCallback(() => {
    const shuffled = [...KANA_BANK].sort(() => Math.random() - 0.5).slice(0, 6);
    setKanaQuestions(shuffled);
    setKanaIndex(0);
    setKanaScore(0);
    setKanaFeedback(null);
    setKanaInput('');
    setKanaFinished(false);
  }, []);

  const handleKanaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (kanaFeedback) return;

    const currentQ = kanaQuestions[kanaIndex];
    const userVal = kanaInput.trim().toLowerCase();
    const isCorrect = userVal === currentQ.correctHira || userVal === currentQ.romaji.split(' ')[0];

    if (isCorrect) {
      setKanaScore(s => s + 25);
      setKanaFeedback('✅ Chính xác! Tuyệt vời!');
    } else {
      setKanaFeedback(`❌ Chưa đúng! Cách đọc đúng là: 【${currentQ.correctHira}】`);
    }

    clearPendingTimer();
    gameTimerRef.current = setTimeout(() => {
      setKanaFeedback(null);
      setKanaInput('');
      if (kanaIndex < kanaQuestions.length - 1) {
        setKanaIndex(i => i + 1);
      } else {
        const finalKanaScore = isCorrect ? kanaScore + 25 : kanaScore;
        setKanaFinished(true);
        triggerCelebration();
        void submitGameSession('kana_input', {
          correctCount: Math.round(finalKanaScore / 25),
          totalQuestions: kanaQuestions.length,
          fallbackXp: finalKanaScore,
          reason: 'Hoàn thành game Điền Hiragana'
        });
      }
    }, 1400);
  };

  // =========================================================================
  // GAME 5: SẮP XẾP CÂU (Sentence Order)
  // =========================================================================
  const [sentenceQuestions, setSentenceQuestions] = useState(SENTENCE_BANK.slice(0, 4));
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>([]);
  const [sentenceScore, setSentenceScore] = useState(0);
  const [sentenceFinished, setSentenceFinished] = useState(false);
  const [isCheckingSentence, setIsCheckingSentence] = useState(false);

  const initSentenceGame = useCallback(() => {
    clearPendingTimer();
    const shuffled = shuffle(SENTENCE_BANK).slice(0, 4);
    setSentenceQuestions(shuffled);
    setSentenceIndex(0);
    setSentenceScore(0);
    setSentenceFinished(false);
    setIsCheckingSentence(false);
    setSelectedWords([]);
    setAvailableWords(shuffle(shuffled[0].parts));
  }, [clearPendingTimer]);

  const pickWord = (w: string) => {
    setSelectedWords(prev => [...prev, w]);
    setAvailableWords(prev => {
      const idx = prev.indexOf(w);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const removePickedWord = (w: string) => {
    setAvailableWords(prev => [...prev, w]);
    setSelectedWords(prev => {
      const idx = prev.indexOf(w);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const checkSentence = () => {
    if (isCheckingSentence) return;
    setIsCheckingSentence(true);
    const currentQ = sentenceQuestions[sentenceIndex];
    const userBuilt = selectedWords.join('');
    const isCorrect = userBuilt === currentQ.correct;
    const nextScore = isCorrect ? sentenceScore + 35 : sentenceScore;

    if (isCorrect) {
      showToast('Xuất sắc! Câu ghép hoàn toàn chính xác. 🎉', 'success');
      setSentenceScore(nextScore);
    } else {
      showToast(`Chưa chính xác! Câu đúng là: ${currentQ.correct}`, 'error');
    }

    clearPendingTimer();
    gameTimerRef.current = setTimeout(() => {
      setIsCheckingSentence(false);
      if (sentenceIndex < sentenceQuestions.length - 1) {
        const nextIdx = sentenceIndex + 1;
        setSentenceIndex(nextIdx);
        setSelectedWords([]);
        setAvailableWords(shuffle(sentenceQuestions[nextIdx].parts));
      } else {
        setSentenceFinished(true);
        triggerCelebration();
        void submitGameSession('sentence_order', {
          correctCount: Math.round(nextScore / 35),
          totalQuestions: sentenceQuestions.length,
          fallbackXp: nextScore,
          reason: 'Hoàn thành game Sắp Xếp Câu'
        });
      }
    }, 1400);
  };

  // =========================================================================
  // GAME 6: KANJI CHALLENGE
  // =========================================================================
  const [kanjiQuestions, setKanjiQuestions] = useState(KANJI_BANK.slice(0, 6));
  const [kanjiQIndex, setKanjiQIndex] = useState(0);
  const [kanjiQScore, setKanjiQScore] = useState(0);
  const [kanjiQFinished, setKanjiQFinished] = useState(false);
  const [selectedKanjiOpt, setSelectedKanjiOpt] = useState<number | null>(null);

  const startKanjiGame = useCallback(() => {
    const shuffled = [...KANJI_BANK].sort(() => Math.random() - 0.5).slice(0, 6);
    setKanjiQuestions(shuffled);
    setKanjiQIndex(0);
    setKanjiQScore(0);
    setKanjiQFinished(false);
    setSelectedKanjiOpt(null);
  }, []);

  const advanceKanji = useCallback(() => {
    if (kanjiQIndex < kanjiQuestions.length - 1) {
      setKanjiQIndex(i => i + 1);
      setSelectedKanjiOpt(null);
    } else {
      setKanjiQFinished(true);
      triggerCelebration();
      void submitGameSession('kanji_challenge', {
        correctCount: Math.round(kanjiQScore / 25),
        totalQuestions: kanjiQuestions.length,
        fallbackXp: kanjiQScore + 20,
        reason: 'Hoàn thành Kanji Challenge'
      });
    }
  }, [kanjiQIndex, kanjiQuestions.length, kanjiQScore, submitGameSession, triggerCelebration]);

  const handleKanjiAnswer = useCallback((idx: number) => {
    if (selectedKanjiOpt !== null) return;
    setSelectedKanjiOpt(idx);

    const isCorrect = idx === kanjiQuestions[kanjiQIndex].correct;
    if (isCorrect) setKanjiQScore(s => s + 25);
  }, [selectedKanjiOpt, kanjiQIndex, kanjiQuestions]);

  // =========================================================================
  // GAME 7: SINH TỒN 60 GIÂY
  // =========================================================================
  const [survivalTime, setSurvivalTime] = useState(60);
  const [survivalActive, setSurvivalActive] = useState(false);
  const [survivalScore, setSurvivalScore] = useState(0);
  const [survivalIndex, setSurvivalIndex] = useState(0);
  const [survivalDeck, setSurvivalDeck] = useState(SURVIVAL_BANK);
  const survivalScoreRef = useRef(0);

  const exitToMenu = useCallback(() => {
    clearPendingTimer();
    setSurvivalActive(false);
    setIsCheckingSentence(false);
    setActiveGame('menu');
  }, [clearPendingTimer]);

  // Đồng hồ đếm ngược độc lập với survivalScore để không bị đóng băng khi trả lời nhanh
  useEffect(() => {
    if (!survivalActive || activeGame !== 'survival_60s') return;
    const timer = setInterval(() => {
      setSurvivalTime(t => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [survivalActive, activeGame]);

  // Xử lý hết giờ 1 lần duy nhất
  useEffect(() => {
    if (survivalActive && survivalTime === 0 && activeGame === 'survival_60s') {
      const finalScore = survivalScoreRef.current;
      const doneTimer = setTimeout(() => {
        setSurvivalActive(false);
        triggerCelebration();
        void submitGameSession('survival_60s', {
          score: finalScore * 10,
          correctCount: finalScore,
          totalQuestions: Math.max(finalScore, 1),
          fallbackXp: finalScore * 10,
          reason: `Hoàn thành Sinh Tồn 60s (${finalScore} câu đúng)`
        });
      }, 0);
      return () => clearTimeout(doneTimer);
    }
  }, [survivalActive, survivalTime, activeGame, submitGameSession, triggerCelebration]);

  const startSurvival = () => {
    const shuffled = shuffle(SURVIVAL_BANK);
    setSurvivalDeck(shuffled);
    setSurvivalTime(60);
    survivalScoreRef.current = 0;
    setSurvivalScore(0);
    setSurvivalIndex(0);
    setSurvivalActive(true);
  };

  const handleSurvivalAnswer = useCallback((idx: number) => {
    if (!survivalActive) return;
    const currentQ = survivalDeck[survivalIndex % survivalDeck.length];
    if (idx === currentQ.c) {
      survivalScoreRef.current += 1;
      setSurvivalScore(s => s + 1);
    }
    setSurvivalIndex(i => i + 1);
  }, [survivalActive, survivalIndex, survivalDeck]);

  // Phím tắt điều hướng ngầm
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'Escape' && activeGame !== 'menu') {
        e.preventDefault();
        exitToMenu();
        return;
      }

      // Quiz
      if (activeGame === 'quiz') {
        if (quizFinished) {
          if (e.key === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            startQuiz();
          }
          return;
        }

        if (selectedQuizOption !== null) {
          if (e.key === 'Enter' || e.code === 'Space' || e.key === 'ArrowRight') {
            e.preventDefault();
            advanceQuiz();
            return;
          }
        }

        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 4) {
          e.preventDefault();
          handleAnswerQuiz(num - 1);
          return;
        }
      }

      // Listening
      if (activeGame === 'listening') {
        if (listenFinished) {
          if (e.key === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            startListeningGame();
          }
          return;
        }

        if (selectedListenOpt !== null) {
          if (e.key === 'Enter' || e.code === 'Space' || e.key === 'ArrowRight') {
            e.preventDefault();
            advanceListen();
            return;
          }
        }

        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 4) {
          e.preventDefault();
          handleAnswerListen(num - 1);
          return;
        }
      }

      // Kanji Challenge
      if (activeGame === 'kanji_challenge') {
        if (kanjiQFinished) {
          if (e.key === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            startKanjiGame();
          }
          return;
        }

        if (selectedKanjiOpt !== null) {
          if (e.key === 'Enter' || e.code === 'Space' || e.key === 'ArrowRight') {
            e.preventDefault();
            advanceKanji();
            return;
          }
        }

        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 4) {
          e.preventDefault();
          handleKanjiAnswer(num - 1);
          return;
        }
      }

      // Survival
      if (activeGame === 'survival_60s') {
        if (!survivalActive) {
          if (e.key === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            startSurvival();
          }
          return;
        }

        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 3) {
          e.preventDefault();
          handleSurvivalAnswer(num - 1);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeGame, quizIndex, quizScore, quizFinished, selectedQuizOption,
    listenIndex, listenScore, listenFinished, selectedListenOpt,
    kanjiQIndex, kanjiQScore, kanjiQFinished, selectedKanjiOpt,
    survivalActive, survivalIndex,
    handleAnswerQuiz, advanceQuiz, handleAnswerListen, advanceListen,
    handleKanjiAnswer, advanceKanji, handleSurvivalAnswer, startQuiz, startListeningGame, startKanjiGame, exitToMenu
  ]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
            Mini-game
          </h2>
        </div>

        {activeGame !== 'menu' && (
          <button
            onClick={exitToMenu}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-1.5"
          >
            <span>&larr; Quay lại danh sách game</span>
          </button>
        )}
      </div>

      {/* =====================================================================
          MENU CHỌN 7 TRÒ CHƠI
      ===================================================================== */}
      {activeGame === 'menu' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
          {/* Game 1 */}
          <div
            onClick={() => {
              startQuiz();
              setActiveGame('quiz');
            }}
            className="quest-card bg-white p-6 rounded-3xl border border-slate-200 hover:border-red-400 cursor-pointer shadow-xs group"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <Sparkles className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded uppercase">TRẮC NGHIỆM</span>
            <h3 className="text-lg font-black text-slate-900 mt-2">1. Quiz Từ Vựng</h3>
            <p className="text-xs text-slate-500 mt-1">Chọn nghĩa tiếng Việt chính xác của từ tiếng Nhật hiển thị ({QUIZ_BANK.length}+ câu hỏi).</p>
          </div>

          {/* Game 2 */}
          <div
            onClick={() => {
              initMatchGame(0);
              setActiveGame('match');
            }}
            className="quest-card bg-white p-6 rounded-3xl border border-slate-200 hover:border-blue-400 cursor-pointer shadow-xs group"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase">GHÉP CẶP TỪ</span>
            <h3 className="text-lg font-black text-slate-900 mt-2">2. Ghép Cặp (Match Pairs)</h3>
            <p className="text-xs text-slate-500 mt-1">Nối từ tiếng Nhật với nghĩa tiếng Việt tương ứng theo các chủ đề.</p>
          </div>

          {/* Game 3 */}
          <div
            onClick={() => {
              startListeningGame();
              setActiveGame('listening');
            }}
            className="quest-card bg-white p-6 rounded-3xl border border-slate-200 hover:border-purple-400 cursor-pointer shadow-xs group"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <Volume2 className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded uppercase">LUYỆN NGHE</span>
            <h3 className="text-lg font-black text-slate-900 mt-2">3. Nghe & Chọn</h3>
            <p className="text-xs text-slate-500 mt-1">Nghe phát âm chuẩn giọng Nhật và chọn từ vựng tương ứng.</p>
          </div>

          {/* Game 4 */}
          <div
            onClick={() => {
              startKanaGame();
              setActiveGame('kana_input');
            }}
            className="quest-card bg-white p-6 rounded-3xl border border-slate-200 hover:border-green-400 cursor-pointer shadow-xs group"
          >
            <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <Zap className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded uppercase">BẢNG CHỮ CÁI</span>
            <h3 className="text-lg font-black text-slate-900 mt-2">4. Điền Hiragana / Romaji</h3>
            <p className="text-xs text-slate-500 mt-1">Gõ cách đọc Hiragana của từ hiển thị bằng bàn phím.</p>
          </div>

          {/* Game 5 */}
          <div
            onClick={() => {
              initSentenceGame();
              setActiveGame('sentence_order');
            }}
            className="quest-card bg-white p-6 rounded-3xl border border-slate-200 hover:border-indigo-400 cursor-pointer shadow-xs group"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <RotateCcw className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">NGỮ PHÁP</span>
            <h3 className="text-lg font-black text-slate-900 mt-2">5. Sắp Xếp Trật Tự Câu</h3>
            <p className="text-xs text-slate-500 mt-1">Bấm chọn từng mảnh từ để ghép thành câu tiếng Nhật hoàn chỉnh.</p>
          </div>

          {/* Game 6 */}
          <div
            onClick={() => {
              startKanjiGame();
              setActiveGame('kanji_challenge');
            }}
            className="quest-card bg-white p-6 rounded-3xl border border-slate-200 hover:border-orange-400 cursor-pointer shadow-xs group"
          >
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition">
              <Trophy className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded uppercase">CHỮ HÁN</span>
            <h3 className="text-lg font-black text-slate-900 mt-2">6. Kanji Challenge</h3>
            <p className="text-xs text-slate-500 mt-1">Kiểm tra âm Hán Việt, âm On/Kun và cách đọc Kanji cơ bản.</p>
          </div>

          {/* Game 7 */}
          <div
            onClick={() => {
              startSurvival();
              setActiveGame('survival_60s');
            }}
            className="quest-card bg-gradient-to-br from-red-600 to-rose-700 p-6 rounded-3xl text-white cursor-pointer shadow-lg shadow-red-500/20 group sm:col-span-2 lg:col-span-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-black text-red-200 bg-white/20 px-2 py-0.5 rounded uppercase">CHẾ ĐỘ TỐC ĐỘ CAO</span>
                <h3 className="text-xl font-black mt-2">7. Thử Thách Sinh Tồn 60 Giây (Survival 60s)</h3>
                <p className="text-xs text-red-100 mt-1 max-w-xl">
                  Đồng hồ đếm ngược 60 giây! Trả lời liên tục trong ngân hàng {SURVIVAL_BANK.length}+ câu hỏi để tích lũy hàng trăm điểm XP.
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center font-black text-xl shrink-0">
                <Clock className="w-7 h-7 text-amber-300" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          GIAO DIỆN GAME 1: QUIZ TỪ VỰNG
      ===================================================================== */}
      {activeGame === 'quiz' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm max-w-xl mx-auto space-y-6 animate-fade-in">
          {!quizFinished ? (
            <>
              <div className="flex justify-between items-center text-xs text-slate-500 font-bold border-b border-slate-100 pb-3">
                <span>Câu hỏi {quizIndex + 1} / {quizQuestions.length}</span>
                <span className="text-red-600 font-extrabold">Điểm: {quizScore} XP</span>
              </div>

              <div className="text-center py-4">
                <span className="text-xs font-bold text-slate-400 block mb-1">TỪ TIẾNG NHẬT:</span>
                <span className="text-5xl font-black text-slate-900 font-serif block">
                  {quizQuestions[quizIndex].word}
                </span>
                <span className="text-base font-semibold text-red-600 font-mono mt-1 block">
                  【{quizQuestions[quizIndex].reading}】
                </span>
                <p className="text-xs text-slate-400 mt-2">Chọn nghĩa tiếng Việt đúng nhất bên dưới:</p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {quizQuestions[quizIndex].options.map((opt, idx) => {
                  let style = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                  if (selectedQuizOption !== null) {
                    if (idx === quizQuestions[quizIndex].correct) {
                      style = 'bg-green-600 border-green-600 text-white font-bold shadow-xs';
                    } else if (idx === selectedQuizOption) {
                      style = 'bg-red-500 border-red-500 text-white font-bold shadow-xs';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={selectedQuizOption !== null}
                      onClick={() => handleAnswerQuiz(idx)}
                      className={`p-4 rounded-2xl border text-sm font-semibold transition text-left flex items-center justify-between ${style}`}
                    >
                      <span>{opt}</span>
                      {selectedQuizOption !== null && idx === quizQuestions[quizIndex].correct && (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Nút điều hướng sang câu tiếp theo */}
              {selectedQuizOption !== null && (
                <div className="pt-2 animate-fade-in">
                  <button
                    onClick={advanceQuiz}
                    className="w-full py-3.5 px-4 bg-slate-900 hover:bg-black text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg"
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-6 space-y-4">
              <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Hoàn Thành Quiz Từ Vựng!</h3>
              <p className="text-sm text-slate-600">
                Bạn đã đạt được <strong className="text-red-600">{quizScore + 20} XP</strong> thưởng (gồm +20 XP hoàn thành)!
              </p>
              <button
                onClick={startQuiz}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl text-sm transition flex items-center justify-center gap-2 mx-auto shadow-md"
              >
                <RefreshCw size={16} />
                <span>Chơi vòng mới (từ vựng mới)</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          GIAO DIỆN GAME 2: GHÉP CẶP
      ===================================================================== */}
      {activeGame === 'match' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm max-w-2xl mx-auto space-y-6 animate-fade-in">
          <div className="flex justify-between items-center text-xs font-bold border-b border-slate-100 pb-3 flex-wrap gap-2">
            <div>
              <span className="text-slate-500">Chủ đề: </span>
              <span className="text-slate-800">{MATCH_THEMES[matchThemeIndex].name}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => initMatchGame((matchThemeIndex + 1) % MATCH_THEMES.length)}
                className="text-blue-600 hover:text-blue-700 text-xs font-bold flex items-center gap-1"
              >
                <Shuffle size={13} />
                <span>Đổi chủ đề</span>
              </button>
              <span className="text-blue-600 font-extrabold">Điểm: {matchScore} XP</span>
            </div>
          </div>

          {!matchFinished ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {cards.map(card => {
                const isSelected = selectedCard?.id === card.id;
                return (
                  <button
                    key={card.id}
                    disabled={card.matched}
                    onClick={() => handleCardClick(card)}
                    className={`h-24 p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center font-bold text-sm ${
                      card.matched
                        ? 'bg-slate-100 border-slate-100 text-slate-300 opacity-40 cursor-default'
                        : isSelected
                        ? 'bg-blue-600 border-blue-600 text-white scale-105 shadow-md shadow-blue-200'
                        : 'bg-white border-slate-200 hover:border-blue-400 text-slate-800 hover:bg-blue-50/40'
                    }`}
                  >
                    <span className={card.type === 'jp' ? 'font-serif text-base' : 'text-xs'}>
                      {card.text}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 space-y-4">
              <Trophy className="w-16 h-16 text-blue-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Xuất Sắc! Ghép Hết Cặp Từ!</h3>
              <p className="text-sm text-slate-600">
                Bạn nhận được <strong className="text-blue-600">+100 XP</strong> thưởng danh giá.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => initMatchGame(matchThemeIndex)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-2xl text-sm transition flex items-center gap-2"
                >
                  <RefreshCw size={16} />
                  <span>Chơi lại</span>
                </button>
                <button
                  onClick={() => initMatchGame((matchThemeIndex + 1) % MATCH_THEMES.length)}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-sm transition flex items-center gap-2 shadow-md"
                >
                  <Shuffle size={16} />
                  <span>Sang chủ đề tiếp theo</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          GIAO DIỆN GAME 3: NGHE & CHỌN
      ===================================================================== */}
      {activeGame === 'listening' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm max-w-xl mx-auto space-y-6 animate-fade-in">
          {!listenFinished ? (
            <>
              <div className="flex justify-between items-center text-xs font-bold border-b border-slate-100 pb-3">
                <span className="text-slate-500">Câu {listenIndex + 1} / {listenQuestions.length}</span>
                <span className="text-purple-600 font-extrabold">Điểm: {listenScore} XP</span>
              </div>

              <div className="text-center py-5 space-y-3">
                <span className="text-xs font-bold text-slate-400 block">BẤM VÀO LOA ĐỂ NGHE:</span>
                <div className="flex justify-center">
                  <AudioButton text={listenQuestions[listenIndex].audioText} size="lg" />
                </div>
                <p className="text-xs text-slate-500">Nghe kỹ phát âm và chọn chữ Kanji/nghĩa chính xác:</p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {listenQuestions[listenIndex].options.map((opt, idx) => {
                  let style = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                  if (selectedListenOpt !== null) {
                    if (idx === listenQuestions[listenIndex].correct) {
                      style = 'bg-green-600 border-green-600 text-white font-bold';
                    } else if (idx === selectedListenOpt) {
                      style = 'bg-red-500 border-red-500 text-white font-bold';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={selectedListenOpt !== null}
                      onClick={() => handleAnswerListen(idx)}
                      className={`p-4 rounded-2xl border text-sm font-semibold transition text-left flex items-center justify-between ${style}`}
                    >
                      <span>{opt}</span>
                      {selectedListenOpt !== null && idx === listenQuestions[listenIndex].correct && (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Nút điều hướng sang câu tiếp theo */}
              {selectedListenOpt !== null && (
                <div className="pt-2 animate-fade-in">
                  <button
                    onClick={advanceListen}
                    className="w-full py-3.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg"
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-6 space-y-4">
              <Trophy className="w-16 h-16 text-purple-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Tai Bạn Thật Nhạy Bén!</h3>
              <p className="text-sm text-slate-600">Điểm đạt được: <strong>{listenScore + 20} XP</strong> (gồm +20 XP hoàn thành)</p>
              <button
                onClick={startListeningGame}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl text-sm transition mx-auto flex items-center gap-2 shadow-md"
              >
                <RefreshCw size={16} />
                <span>Luyện nghe vòng mới</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          GIAO DIỆN GAME 4: ĐIỀN HIRAGANA
      ===================================================================== */}
      {activeGame === 'kana_input' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm max-w-xl mx-auto space-y-6 animate-fade-in">
          {!kanaFinished ? (
            <form onSubmit={handleKanaSubmit} className="space-y-6">
              <div className="flex justify-between items-center text-xs font-bold border-b border-slate-100 pb-3">
                <span className="text-slate-500">Từ {kanaIndex + 1} / {kanaQuestions.length}</span>
                <span className="text-green-600 font-extrabold">Điểm: {kanaScore} XP</span>
              </div>

              <div className="text-center py-4 space-y-2">
                <span className="text-5xl font-black text-slate-900 font-serif block">
                  {kanaQuestions[kanaIndex].kanji}
                </span>
                <span className="text-sm font-semibold text-slate-500 block">
                  Nghĩa: {kanaQuestions[kanaIndex].meaning}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nhập cách đọc (Hiragana hoặc Romaji):
                </label>
                <input
                  type="text"
                  value={kanaInput}
                  onChange={e => setKanaInput(e.target.value)}
                  placeholder="Ví dụ: gakusei hoặc がくせい"
                  className="w-full p-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-center text-lg font-bold text-slate-900 focus:outline-none focus:border-green-500 font-mono"
                  autoFocus
                />
              </div>

              {kanaFeedback && (
                <div className="p-3 bg-slate-100 rounded-xl text-sm font-bold text-center">
                  {kanaFeedback}
                </div>
              )}

              <button
                type="submit"
                disabled={!kanaInput.trim()}
                className="w-full py-3.5 bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white font-bold rounded-2xl text-sm transition flex items-center justify-center gap-2 shadow-md"
              >
                <span>Gửi câu trả lời</span>
              </button>
            </form>
          ) : (
            <div className="text-center py-6 space-y-4">
              <Trophy className="w-16 h-16 text-green-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Hoàn Thành Thử Thách Gõ Kana!</h3>
              <p className="text-sm text-slate-600">Điểm của bạn: <strong>{kanaScore} XP</strong></p>
              <button
                onClick={startKanaGame}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-2xl text-sm transition mx-auto flex items-center gap-2 shadow-md"
              >
                <RefreshCw size={16} />
                <span>Chơi vòng mới</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          GIAO DIỆN GAME 5: SẮP XẾP CÂU
      ===================================================================== */}
      {activeGame === 'sentence_order' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm max-w-xl mx-auto space-y-6 animate-fade-in">
          {!sentenceFinished ? (
            <>
              <div className="flex justify-between items-center text-xs font-bold border-b border-slate-100 pb-3">
                <span className="text-slate-500">Câu {sentenceIndex + 1} / {sentenceQuestions.length}</span>
                <span className="text-indigo-600 font-extrabold">Điểm: {sentenceScore} XP</span>
              </div>

              <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider block mb-1">
                  DỊCH NGHĨA CÂU:
                </span>
                <span className="text-base font-extrabold text-slate-900">
                  {sentenceQuestions[sentenceIndex].vietnamese}
                </span>
              </div>

              {/* Vùng các từ đã chọn ghép vào câu */}
              <div>
                <span className="text-xs font-bold text-slate-400 block mb-2">CÂU BẠN ĐÃ GHÉP (Bấm để gỡ ra):</span>
                <div className="min-h-[56px] p-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-wrap gap-2 items-center">
                  {selectedWords.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">Bấm các mảnh từ bên dưới để ghép vào đây...</span>
                  ) : (
                    selectedWords.map((w, i) => (
                      <button
                        key={i}
                        onClick={() => removePickedWord(w)}
                        className="px-3.5 py-1.5 bg-indigo-600 text-white font-bold rounded-xl text-sm shadow-xs hover:bg-indigo-700 transition"
                      >
                        {w}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Vùng các từ có sẵn để chọn */}
              <div>
                <span className="text-xs font-bold text-slate-400 block mb-2">CÁC MẢNH TỪ CÓ SẴN:</span>
                <div className="flex flex-wrap gap-2">
                  {availableWords.map((w, i) => (
                    <button
                      key={i}
                      onClick={() => pickWord(w)}
                      className="px-3.5 py-2 bg-white border border-slate-200 text-slate-800 font-bold rounded-xl text-sm hover:bg-slate-50 transition shadow-xs"
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={checkSentence}
                disabled={availableWords.length > 0 || isCheckingSentence}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold rounded-2xl text-sm transition shadow-md flex items-center justify-center gap-2"
              >
                <span>{isCheckingSentence ? 'Đang kiểm tra...' : 'Kiểm tra câu'}</span>
              </button>
            </>
          ) : (
            <div className="text-center py-6 space-y-4">
              <Trophy className="w-16 h-16 text-indigo-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Hoàn Thành Ghép Câu!</h3>
              <p className="text-sm text-slate-600">Điểm của bạn: <strong>{sentenceScore} XP</strong></p>
              <button
                onClick={initSentenceGame}
                className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl text-sm transition mx-auto flex items-center gap-2 shadow-md"
              >
                <RefreshCw size={16} />
                <span>Chơi lại</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          GIAO DIỆN GAME 6: KANJI CHALLENGE
      ===================================================================== */}
      {activeGame === 'kanji_challenge' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm max-w-xl mx-auto space-y-6 animate-fade-in">
          {!kanjiQFinished ? (
            <>
              <div className="flex justify-between items-center text-xs font-bold border-b border-slate-100 pb-3">
                <span className="text-slate-500">Câu {kanjiQIndex + 1} / {kanjiQuestions.length}</span>
                <span className="text-orange-600 font-extrabold">Điểm: {kanjiQScore} XP</span>
              </div>

              <div className="text-center py-6 space-y-2">
                <span className="text-6xl font-black text-slate-900 font-serif block">
                  {kanjiQuestions[kanjiQIndex].char}
                </span>
                <p className="text-sm font-bold text-slate-700">
                  {kanjiQuestions[kanjiQIndex].question}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {kanjiQuestions[kanjiQIndex].options.map((opt, idx) => {
                  let style = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                  if (selectedKanjiOpt !== null) {
                    if (idx === kanjiQuestions[kanjiQIndex].correct) {
                      style = 'bg-green-600 border-green-600 text-white font-bold';
                    } else if (idx === selectedKanjiOpt) {
                      style = 'bg-red-500 border-red-500 text-white font-bold';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={selectedKanjiOpt !== null}
                      onClick={() => handleKanjiAnswer(idx)}
                      className={`p-4 rounded-2xl border text-sm font-bold transition text-center ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Nút điều hướng sang câu tiếp theo */}
              {selectedKanjiOpt !== null && (
                <div className="pt-2 animate-fade-in">
                  <button
                    onClick={advanceKanji}
                    className="w-full py-3.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg"
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-6 space-y-4">
              <Trophy className="w-16 h-16 text-orange-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Cao Thủ Chữ Hán!</h3>
              <p className="text-sm text-slate-600">Điểm của bạn: <strong>{kanjiQScore + 20} XP</strong> (gồm +20 XP hoàn thành)</p>
              <button
                onClick={startKanjiGame}
                className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl text-sm transition mx-auto flex items-center gap-2 shadow-md"
              >
                <RefreshCw size={16} />
                <span>Chơi vòng mới</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          GIAO DIỆN GAME 7: SINH TỒN 60 GIÂY
      ===================================================================== */}
      {activeGame === 'survival_60s' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm max-w-xl mx-auto space-y-6 animate-fade-in">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-1.5 rounded-full font-black text-sm">
              <Clock className="w-4 h-4" />
              <span>{survivalTime} giây còn lại</span>
            </div>
            <span className="font-extrabold text-sm text-slate-800">
              Đúng: <strong className="text-green-600">{survivalScore}</strong> câu
            </span>
          </div>

          {survivalActive ? (
            <div className="space-y-6">
              <div className="text-center py-6">
                <span className="text-3xl font-black text-slate-900 block font-serif">
                  {survivalDeck[survivalIndex % survivalDeck.length].q}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {survivalDeck[survivalIndex % survivalDeck.length].a.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSurvivalAnswer(idx)}
                    className="p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 hover:bg-red-50 hover:border-red-400 font-bold text-sm text-slate-800 transition text-left"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 space-y-4">
              <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-black text-slate-900">Hết Giờ! Kết Quả Sinh Tồn</h3>
              <p className="text-base text-slate-700">
                Bạn đã trả lời đúng <strong className="text-red-600 font-black">{survivalScore} câu hỏi</strong> trong 60 giây và nhận được{' '}
                <strong className="text-green-600">+{survivalScore * 10} XP</strong>!
              </p>
              <button
                onClick={startSurvival}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl text-sm transition shadow-md mx-auto flex items-center gap-2"
              >
                <RefreshCw size={16} />
                <span>Bắt đầu lại thử thách 60s</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
