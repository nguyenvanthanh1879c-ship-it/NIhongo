import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  History, 
  BookOpen, 
  Bookmark,
  BookmarkCheck,
  X,
  LayoutGrid,
  List
} from 'lucide-react';
import { VocabularyWord, JLPTLevel } from '../types';
import { VOCAB_TOPICS, JLPT_LEVELS } from '../data/constants';
import { api } from '../services/api';
import { AudioButton } from '../components/common/AudioButton';
import { useToast } from '../context/ToastContext';

interface DictionaryPageProps {
  initialSearchQuery?: string;
}

const TOPICS_LIST = [
  { id: 'all', label: 'Tất cả chủ đề' },
  ...VOCAB_TOPICS.map(t => ({ id: t, label: t }))
];

const WORD_TYPES = [
  { id: 'all', label: 'Mọi từ loại' },
  { id: 'Danh từ', label: 'Danh từ' },
  { id: 'Động từ', label: 'Động từ' },
  { id: 'Tính từ', label: 'Tính từ' },
  { id: 'Câu chào', label: 'Câu chào hỏi' }
];

export const DictionaryPage: React.FC<DictionaryPageProps> = ({ initialSearchQuery = '' }) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [searchMode, setSearchMode] = useState<'all' | 'romaji' | 'vietnamese' | 'kanji'>('all');
  const [selectedJlpt, setSelectedJlpt] = useState<JLPTLevel | 'all'>('all');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedWordType, setSelectedWordType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nihongo_quest_recent_searches');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const { showToast } = useToast();
  const [savedWordIds, setSavedWordIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    let active = true;
    api.notebook.fetchNotebook('vocab').then(items => {
      if (!active) return;
      setSavedWordIds(new Set(items.map(i => i.word_id ?? i.item_id ?? 0).filter(Boolean)));
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const handleToggleNotebook = async (word: VocabularyWord) => {
    try {
      await api.notebook.saveWord(word, 'learning', '');
      setSavedWordIds(prev => new Set(prev).add(word.id));
      showToast(`Đã lưu "${word.word}" vào Sổ tay SRS!`, 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Không thể lưu vào sổ tay.', 'error');
    }
  };

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches(prev => {
      const updated = [clean, ...prev.filter(x => x !== clean)].slice(0, 6);
      try {
        localStorage.setItem('nihongo_quest_recent_searches', JSON.stringify(updated));
      } catch {
        // ignore storage error
      }
      return updated;
    });
  };

  // Fetch words with query & topic (có chống race condition)
  useEffect(() => {
    let cancelled = false;
    const fetchWords = async () => {
      setLoading(true);
      try {
        const jlptParam = selectedJlpt === 'all' ? undefined : selectedJlpt;
        const topicParam = selectedTopic === 'all' ? undefined : selectedTopic;
        const results = await api.dictionary.search(searchQuery, jlptParam, topicParam);
        if (cancelled) return;
        setWords(results);
        if (searchQuery.trim().length >= 2 && results.length > 0) {
          saveRecentSearch(searchQuery);
        }
      } catch {
        if (!cancelled) showToast('Lỗi khi tải từ điển.', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const timer = setTimeout(fetchWords, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedJlpt, selectedTopic, showToast]);

  // Lọc đa chiều phía client (Search Mode & Word Type)
  const filteredWords = useMemo(() => {
    let list = words;

    // Lọc theo chế độ tìm kiếm đặc thù
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      if (searchMode === 'romaji') {
        list = list.filter(w => w.romaji.toLowerCase().includes(q));
      } else if (searchMode === 'vietnamese') {
        list = list.filter(w => w.meaning.toLowerCase().includes(q));
      } else if (searchMode === 'kanji') {
        list = list.filter(w => 
          w.word.includes(q) || (w.han_viet && w.han_viet.toLowerCase().includes(q))
        );
      }
    }

    // Lọc theo từ loại
    if (selectedWordType !== 'all') {
      list = list.filter(w => w.word_type.toLowerCase().includes(selectedWordType.toLowerCase()));
    }

    return list;
  }, [words, searchQuery, searchMode, selectedWordType]);


  const handleSelectRecent = (term: string) => {
    setSearchQuery(term);
    saveRecentSearch(term);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Tiêu đề & Giới thiệu */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
          Từ điển Nhật – Việt
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Tìm theo chữ Nhật, romaji, âm Hán Việt hoặc nghĩa tiếng Việt.
        </p>
      </div>

      {/* Khung tìm kiếm & Bộ lọc đa dạng */}
      <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        {/* Ô Input Tìm Kiếm Chính */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Tra cứu từ vựng (ví dụ: 先生, taberu, mizu, con mèo, xin chào, ăn cơm)..."
            className="w-full pl-12 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Chế độ tìm kiếm chuyên biệt (Search Mode Pills) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1">
            <Filter size={13} /> Chế độ tìm:
          </span>
          {([
            { id: 'all', label: 'Tất cả các chiều' },
            { id: 'romaji', label: 'Theo Romaji (vd: taberu)' },
            { id: 'vietnamese', label: 'Theo Tiếng Việt (vd: ăn, con chó)' },
            { id: 'kanji', label: 'Theo Chữ Hán / Hán Việt' }
          ] as const).map(m => (
            <button
              key={m.id}
              onClick={() => setSearchMode(m.id)}
              className={`px-3 py-1 rounded-xl font-bold transition ${
                searchMode === m.id
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Lịch sử tìm kiếm & Gợi ý nhanh */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1">
            <History className="w-3.5 h-3.5" /> Gợi ý nhanh:
          </span>
          {recentSearches.map((term, i) => (
            <button
              key={i}
              onClick={() => handleSelectRecent(term)}
              className="px-2.5 py-1 bg-red-50/60 hover:bg-red-100 text-red-700 rounded-lg font-bold transition border border-red-200/50"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Bộ Lọc Theo Chủ Đề (Topic Filter Chips) */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-500 block">Lọc theo chủ đề từ vựng:</span>
          <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
            {TOPICS_LIST.map(topic => (
              <button
                key={topic.id}
                onClick={() => setSelectedTopic(topic.id)}
                className={`py-1.5 px-3 rounded-xl font-bold transition whitespace-nowrap ${
                  selectedTopic === topic.id
                    ? 'bg-red-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bộ Lọc JLPT & Từ Loại & Chế độ xem */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            {/* Cấp độ JLPT */}
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">Cấp độ:</span>
              {(['all', ...JLPT_LEVELS] as const).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setSelectedJlpt(lvl)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    selectedJlpt === lvl
                      ? 'bg-red-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {lvl === 'all' ? 'Tất cả' : lvl}
                </button>
              ))}
            </div>

            {/* Từ loại */}
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">Từ loại:</span>
              {WORD_TYPES.map(wt => (
                <button
                  key={wt.id}
                  onClick={() => setSelectedWordType(wt.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                    selectedWordType === wt.id
                      ? 'bg-slate-800 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {wt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Đổi Chế Độ Xem (Grid / List) & Số lượng kết quả */}
          <div className="flex items-center gap-3">
            <span className="text-slate-500 font-medium">
              Tìm thấy: <strong className="text-red-600 font-extrabold">{filteredWords.length}</strong> từ
            </span>

            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded-lg transition ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Dạng lưới thẻ"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1 rounded-lg transition ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Dạng danh sách gọn"
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách kết quả từ vựng */}
      {loading ? (
        <div className="text-center py-16 text-slate-400 font-bold text-sm">
          Đang tra cứu từ điển đa chiều...
        </div>
      ) : filteredWords.length > 0 ? (
        viewMode === 'grid' ? (
          /* Dạng Grid Lưới thẻ hiện đại */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredWords.map(item => {

              return (
                <div
                  key={item.id}
                  className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-red-300 transition shadow-xs flex flex-col justify-between group"
                >
                  <div>
                    {/* Header từ vựng */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2.5 flex-wrap">
                          <h3 className="text-3xl font-black text-slate-900 font-serif group-hover:text-red-600 transition">
                            {item.word}
                          </h3>
                          <span className="text-base font-bold text-red-600 font-mono">
                            【{item.reading}】
                          </span>
                          <span className="text-xs font-semibold text-slate-400 font-mono">
                            /{item.romaji}/
                          </span>
                        </div>

                        {/* Hán Việt & Tags */}
                        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap text-xs">
                          {item.han_viet && (
                            <span className="text-red-700 bg-red-50 border border-red-200/50 px-2 py-0.5 rounded-md font-bold">
                              Hán Việt: {item.han_viet}
                            </span>
                          )}
                          <span className="text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                            {item.word_type}
                          </span>
                          <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-bold">
                            {item.topic}
                          </span>
                          <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-extrabold">
                            {item.jlpt_level}
                          </span>
                        </div>
                      </div>

                      {/* Nút hành động */}
                      <div className="flex items-center gap-1 shrink-0">
                        <AudioButton text={item.word} size="sm" />
                        <button
                          type="button"
                          onClick={() => void handleToggleNotebook(item)}
                          title={savedWordIds.has(item.id) ? 'Đã lưu trong Sổ tay' : 'Lưu vào Sổ tay'}
                          className={`p-2 rounded-xl transition ${savedWordIds.has(item.id) ? 'bg-red-50 text-red-700' : 'text-slate-400 hover:bg-slate-100 hover:text-red-700'}`}
                        >
                          {savedWordIds.has(item.id) ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Nghĩa tiếng Việt */}
                    <p className="text-base text-slate-800 font-bold mt-3">
                      {item.meaning}
                    </p>

                    {/* Câu ví dụ mẫu */}
                    {item.examples && item.examples.length > 0 && (
                      <div className="mt-3 p-3 bg-slate-50/70 rounded-2xl border border-slate-100 space-y-1 text-xs">
                        <div className="font-extrabold text-slate-900 font-serif text-sm">
                          {item.examples[0].japanese}
                        </div>
                        {item.examples[0].furigana && (
                          <div className="text-red-600 font-mono text-[11px]">
                            {item.examples[0].furigana}
                          </div>
                        )}
                        <div className="text-slate-600 font-medium pt-0.5">
                          {item.examples[0].vietnamese}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Dạng List Danh sách gọn gàng */
          <div className="bg-white rounded-3xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
            {filteredWords.map(item => {

              return (
                <div
                  key={item.id}
                  className="p-4 hover:bg-slate-50/80 transition flex items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="text-xl font-bold text-slate-900 font-serif">
                        {item.word}
                      </span>
                      <span className="text-sm font-bold text-red-600 font-mono">
                        [{item.reading}]
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        /{item.romaji}/
                      </span>
                      {item.han_viet && (
                        <span className="text-[11px] font-bold text-red-700 bg-red-50 px-1.5 py-0.2 rounded">
                          {item.han_viet}
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded">
                        {item.jlpt_level}
                      </span>
                    </div>
                    <div className="text-sm text-slate-700 font-medium mt-1 truncate">
                      {item.meaning}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <AudioButton text={item.word} size="sm" />
                    <button
                      type="button"
                      onClick={() => void handleToggleNotebook(item)}
                      title={savedWordIds.has(item.id) ? 'Đã lưu trong Sổ tay' : 'Lưu vào Sổ tay'}
                      className={`p-2 rounded-xl transition ${savedWordIds.has(item.id) ? 'bg-red-50 text-red-700' : 'text-slate-400 hover:bg-slate-100 hover:text-red-700'}`}
                    >
                      {savedWordIds.has(item.id) ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400 space-y-2">
          <BookOpen className="w-12 h-12 mx-auto text-slate-300" />
          <h4 className="text-base font-bold text-slate-700">Không tìm thấy từ vựng phù hợp</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Hãy thử tìm bằng Romaji (ví dụ: taberu, inu, neko) hoặc chuyển bộ lọc sang "Tất cả chủ đề".
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedTopic('all');
              setSelectedJlpt('all');
              setSelectedWordType('all');
              setSearchMode('all');
            }}
            className="mt-3 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition"
          >
            Đặt lại tất cả bộ lọc
          </button>
        </div>
      )}
    </div>
  );
};
