import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Trophy,
  ArrowRight,
  RefreshCw,
  Shuffle
} from 'lucide-react';
import { VocabularyWord, JLPTLevel, NotebookItem } from '../types';
import { JLPT_LEVELS, VOCAB_TOPICS } from '../data/constants';
import { api } from '../services/api';
import { AudioButton } from '../components/common/AudioButton';
import { useGamification } from '../context/GamificationContext';
import { useToast } from '../context/ToastContext';
import { useStudy } from '../context/StudyContext';

const FLASHCARD_TOPICS = [
  { id: 'all', label: 'Tất cả chủ đề' },
  ...VOCAB_TOPICS.map(t => ({ id: t, label: t }))
];

export const FlashcardsPage: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel | 'all'>('all');
  const [onlyDueToday, setOnlyDueToday] = useState<boolean>(false);
  const [notebookItems, setNotebookItems] = useState<NotebookItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [results, setResults] = useState<{ memorized: number; hard: number; learning: number }>({
    memorized: 0,
    hard: 0,
    learning: 0
  });

  const [vocabulary,setVocabulary]=useState<VocabularyWord[]>([]);
  const [dataError,setDataError]=useState('');
  const [dataLoading,setDataLoading]=useState(true);
  useEffect(()=>{let active=true;api.dictionary.search().then(v=>{if(active)setVocabulary(v);}).catch(e=>{if(active)setDataError(e.message);}).finally(()=>{if(active)setDataLoading(false);});api.notebook.fetchNotebook('vocab').then(items=>{if(active)setNotebookItems(items);}).catch(()=>{});return()=>{active=false;};},[]);

  const dueWordIds = useMemo(() => {
    const now = Date.now();
    const ids = new Set<number>();
    notebookItems.forEach(item => {
      const wid = item.word_id ?? item.item_id;
      if (!wid) return;
      const isDue = !item.next_review_at || new Date(item.next_review_at).getTime() <= now || item.status === 'new';
      if (isDue) ids.add(wid);
    });
    return ids;
  }, [notebookItems]);

  // Filtered vocabulary list
  const filteredWords = useMemo(() => {
    let list = [...vocabulary];

    if (onlyDueToday) {
      list = list.filter(w => dueWordIds.has(w.id));
    }

    if (selectedLevel !== 'all') {
      list = list.filter(w => w.jlpt_level === selectedLevel);
    }

    if (selectedTopic !== 'all') {
      list = list.filter(w => {
        const top = (w.topic || '').trim().toLowerCase();
        return Boolean(top) && top === selectedTopic.toLowerCase();
      });
    }

    return list;
  }, [selectedTopic, selectedLevel, onlyDueToday, dueWordIds, vocabulary]);

  const [activeDeck, setActiveDeck] = useState<VocabularyWord[]>(filteredWords);

  useEffect(() => {
    setActiveDeck(filteredWords);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionCompleted(false);
    setResults({ memorized: 0, hard: 0, learning: 0 });
  }, [filteredWords]);

  const { gainXp, applyServerXp, refreshDailyQuests, refreshAchievements, triggerCelebration } = useGamification();
  const {record}=useStudy();
  const { showToast } = useToast();

  const currentWord = activeDeck[currentIndex] || activeDeck[0];

  const playAudio = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const handleNextCard = useCallback((rating?: 'memorized' | 'hard' | 'learning') => {
    let nextResults = results;
    if (rating && currentWord) {
      nextResults = {
        ...results,
        [rating]: results[rating] + 1
      };
      setResults(nextResults);
      record({kind:'word',title:`Flashcard: ${currentWord.word} · ${rating==='memorized'?'Đã nhớ':rating==='hard'?'Khó':'Đang học'}`,wordId:currentWord.id,rating});
      void api.notebook.saveWord(currentWord, rating).then(() => {
        return api.notebook.fetchNotebook('vocab').then(items => setNotebookItems(items));
      }).catch(() => {});
    }

    if (currentIndex + 1 < activeDeck.length) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    } else {
      setSessionCompleted(true);
      triggerCelebration();
      if (localStorage.getItem('nihongo_quest_token')) {
        void api.quests.submitSession({
          activity_type: 'flashcard',
          correct_count: nextResults.memorized,
          total_questions: activeDeck.length
        }).then(res => {
          applyServerXp(res.new_total_xp, res.xp_earned, 'Hoàn thành phiên học Flashcard!', res.streak);
          void refreshDailyQuests();
          void refreshAchievements();
        }).catch(() => {
          gainXp(40, 'Hoàn thành phiên học Flashcard!');
        });
      } else {
        gainXp(40, 'Hoàn thành phiên học Flashcard!');
      }
    }
  }, [currentIndex, activeDeck.length, currentWord, results, gainXp, applyServerXp, refreshDailyQuests, refreshAchievements, triggerCelebration, record]);

  const handlePrevCard = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  const shuffleDeck = () => {
    const shuffled = [...activeDeck].sort(() => Math.random() - 0.5);
    setActiveDeck(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionCompleted(false);
    showToast('Đã trộn ngẫu nhiên bộ thẻ từ vựng! 🔀', 'info');
  };

  const restartSession = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionCompleted(false);
    setResults({ memorized: 0, hard: 0, learning: 0 });
  };

  // Keyboard navigation support in background
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeDeck.length) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (sessionCompleted) {
        if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          restartSession();
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped(prev => !prev);
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        handleNextCard();
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevCard();
        return;
      }

      if (isFlipped) {
        if (e.key === '1') {
          e.preventDefault();
          handleNextCard('hard');
          return;
        }
        if (e.key === '2') {
          e.preventDefault();
          handleNextCard('learning');
          return;
        }
        if (e.key === '3') {
          e.preventDefault();
          handleNextCard('memorized');
          return;
        }
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if(currentWord)playAudio(currentWord.word);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, activeDeck, isFlipped, sessionCompleted, currentWord, handleNextCard, handlePrevCard, playAudio]);

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-16">
      {dataError&&<p role="alert" className="nq-panel text-red-700">{dataError}</p>}{dataLoading&&<p role="status">Đang tải từ vựng...</p>}
      {/* Header & Bộ lọc chủ đề */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="text-center">
          
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
            Flashcard từ vựng
          </h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Ôn từ vựng, nghe phát âm và tự đánh giá mức độ ghi nhớ.
          </p>
        </div>

        {/* Lọc Cấp độ JLPT */}
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 mr-1">Cấp độ:</span>
            {(['all', ...JLPT_LEVELS] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                  selectedLevel === lvl
                    ? 'bg-red-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvl === 'all' ? 'Tất cả' : lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyDueToday(prev => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl transition border ${
                onlyDueToday
                  ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
              }`}
              title="Lọc các từ đến lịch ôn tập SRS hôm nay"
            >
              <span>Cần ôn hôm nay ({dueWordIds.size})</span>
            </button>

            <button
              onClick={shuffleDeck}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
              title="Trộn ngẫu nhiên thứ tự thẻ"
            >
              <Shuffle size={14} className="text-slate-500" />
              <span>Trộn thẻ</span>
            </button>
          </div>
        </div>

        {/* Chủ đề cuộn ngang */}
        <div className="mt-3.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin text-xs">
            {FLASHCARD_TOPICS.map(topic => (
              <button
                key={topic.id}
                onClick={() => setSelectedTopic(topic.id)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap shrink-0 transition flex items-center gap-1 ${
                  selectedTopic === topic.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                }`}
              >
                <span>{topic.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {!sessionCompleted && activeDeck.length > 0 ? (
        <div className="space-y-4">
          {/* Thanh tiến trình & Nút điều hướng đầu thẻ */}
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-2">
            <button
              onClick={handlePrevCard}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft size={16} />
              <span>Thẻ trước</span>
            </button>

            <span className="text-slate-500 font-medium">
              Thẻ {currentIndex + 1} / {activeDeck.length} ({Math.round(((currentIndex + 1) / activeDeck.length) * 100)}%)
            </span>

            <button
              onClick={() => handleNextCard()}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl hover:bg-slate-100 text-red-600 font-bold transition"
            >
              <span>Thẻ sau</span>
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-red-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / activeDeck.length) * 100}%` }}
            />
          </div>

          {/* Thẻ 3D Flashcard */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[340px] bg-white rounded-3xl border-2 border-slate-200 hover:border-red-400 p-8 flex flex-col justify-between items-center text-center cursor-pointer shadow-md transition-all select-none relative group"
          >
            <div className="w-full flex justify-between items-center text-xs font-bold text-slate-400">
              <div className="flex items-center gap-2">
                <span className="bg-red-50 text-red-600 px-2.5 py-0.5 rounded-full font-bold">
                  {currentWord.jlpt_level || 'N5'}
                </span>
                {currentWord.topic && (
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[11px] font-medium hidden sm:inline-block">
                    {currentWord.topic}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400">
                {isFlipped ? 'Mặt sau: Nghĩa tiếng Việt' : 'Mặt trước: Chữ Nhật'}
              </span>
              <div onClick={(e) => e.stopPropagation()}>
                <AudioButton text={currentWord.word} size="sm" />
              </div>
            </div>

            {/* Nội dung theo mặt */}
            {!isFlipped ? (
              <div className="my-auto py-6">
                <span className="text-5xl md:text-6xl font-black text-slate-900 font-serif block tracking-wide">
                  {currentWord.word}
                </span>
                <span className="text-xl font-bold text-red-600 font-mono mt-3 block">
                  [{currentWord.reading}]
                </span>
                {currentWord.han_viet && (
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest block mt-2">
                    Hán Việt: {currentWord.han_viet}
                  </span>
                )}
                {currentWord.romaji && (
                  <span className="text-xs font-medium text-slate-400 font-mono block mt-1">
                    /{currentWord.romaji}/
                  </span>
                )}
              </div>
            ) : (
              <div className="my-auto py-4 space-y-3 animate-fade-in w-full">
                <span className="text-2xl md:text-3xl font-extrabold text-slate-900 block leading-tight">
                  {currentWord.meaning}
                </span>
                <span className="text-xs font-bold text-slate-400 block font-mono">
                  {currentWord.word_type} • /{currentWord.romaji}/
                </span>
                {currentWord.examples && currentWord.examples.length > 0 && (
                  <div className="mt-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-left max-w-md mx-auto">
                    <div className="font-bold text-slate-800 font-serif text-sm">{currentWord.examples[0].japanese}</div>
                    <div className="text-slate-500 mt-1">{currentWord.examples[0].vietnamese}</div>
                  </div>
                )}
              </div>
            )}

            <div className="text-[11px] font-semibold text-slate-400">
              {isFlipped ? 'Chọn mức độ ghi nhớ bên dưới để chuyển thẻ' : 'Chạm vào thẻ để lật xem nghĩa'}
            </div>
          </div>

          {/* Điều Khiển Chuyển Thẻ & Đánh Giá Mức Độ */}
          {isFlipped ? (
            <div className="space-y-3 pt-1">
              {/* 3 Nút đánh giá mức độ ghi nhớ */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => handleNextCard('hard')}
                  className="py-3 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-2xl text-xs flex flex-col items-center justify-center gap-1 transition border border-rose-200 shadow-xs"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>Từ Khó</span>
                  <span className="text-[10px] text-rose-500 font-normal">Cần ôn lại</span>
                </button>

                <button
                  onClick={() => handleNextCard('learning')}
                  className="py-3 px-2 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded-2xl text-xs flex flex-col items-center justify-center gap-1 transition border border-amber-200 shadow-xs"
                >
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  <span>Đang Nhớ</span>
                  <span className="text-[10px] text-amber-500 font-normal">Lặp lại</span>
                </button>

                <button
                  onClick={() => handleNextCard('memorized')}
                  className="py-3 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-2xl text-xs flex flex-col items-center justify-center gap-1 transition border border-emerald-200 shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Đã Thuộc</span>
                  <span className="text-[10px] text-emerald-500 font-normal">Thuộc lòng</span>
                </button>
              </div>

              {/* Nút điều hướng chuyển sang thẻ tiếp theo */}
              <button
                onClick={() => handleNextCard()}
                className="w-full py-3.5 px-4 bg-slate-900 hover:bg-black text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg"
              >
                <span>Chuyển sang thẻ tiếp theo</span>
                <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => setIsFlipped(true)}
                className="py-3.5 bg-slate-900 hover:bg-black text-white font-bold rounded-2xl text-sm transition shadow-md flex items-center justify-center gap-2"
              >
                <span>Lật Xem Nghĩa</span>
              </button>
              <button
                onClick={() => handleNextCard()}
                className="py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-2xl text-sm transition flex items-center justify-center gap-2 border border-slate-200"
              >
                <span>Thẻ tiếp theo</span>
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      ) : activeDeck.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs text-center py-12">
          <p className="text-slate-500 text-sm">
            {onlyDueToday
              ? 'Không có từ nào đến hạn ôn tập hôm nay.'
              : 'Không tìm thấy từ vựng nào trong chủ đề này.'}
          </p>
          <button
            onClick={() => { setSelectedTopic('all'); setSelectedLevel('all'); setOnlyDueToday(false); }}
            className="mt-4 px-4 py-2 bg-red-600 text-white text-xs font-bold rounded-xl"
          >
            Xem tất cả từ vựng
          </button>
        </div>
      ) : (
        /* Kết quả hoàn thành */
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-md text-center space-y-6 animate-fade-in">
          <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
          <h3 className="text-2xl font-black text-slate-900">Hoàn Thành Phiên Học!</h3>
          <p className="text-slate-600 text-sm">
            Bạn đã hoàn thành toàn bộ <strong>{activeDeck.length}</strong> thẻ từ vựng với thành tích tuyệt vời.
          </p>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
              <span className="text-xs font-bold text-emerald-600 block">Đã thuộc</span>
              <span className="text-2xl font-black text-emerald-700">{results.memorized}</span>
            </div>
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100">
              <span className="text-xs font-bold text-amber-600 block">Đang nhớ</span>
              <span className="text-2xl font-black text-amber-700">{results.learning}</span>
            </div>
            <div className="p-3 bg-rose-50 rounded-2xl border border-rose-100">
              <span className="text-xs font-bold text-rose-600 block">Từ khó</span>
              <span className="text-2xl font-black text-rose-700">{results.hard}</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={restartSession}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl text-sm transition shadow-md shadow-red-200 flex items-center justify-center gap-2"
            >
              <RefreshCw size={16} />
              <span>Học Lại Phiên Này</span>
            </button>
            <button
              onClick={shuffleDeck}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold rounded-2xl text-sm transition flex items-center justify-center gap-2"
            >
              <Shuffle size={16} />
              <span>Trộn Lại & Học</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
