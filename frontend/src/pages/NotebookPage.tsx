import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Search,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Sparkles,
  Edit3,
  Save,
  X,
  RotateCcw,
  ArrowRight
} from 'lucide-react';
import { NotebookItem } from '../types';
import { api } from '../services/api';
import { AudioButton } from '../components/common/AudioButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useGamification } from '../context/GamificationContext';
import { NavTab } from '../components/layout/Sidebar';

interface NotebookPageProps {
  onNavigate?: (tab: NavTab) => void;
}

const STATUS_META: Record<
  NotebookItem['status'],
  { label: string; badge: string; intervalText: string }
> = {
  new: { label: 'Mới lưu', badge: 'bg-slate-100 text-slate-700', intervalText: 'Ôn ngay' },
  hard: { label: 'Khó', badge: 'bg-red-50 text-red-700 border border-red-200/70', intervalText: '+1 ngày' },
  learning: { label: 'Đang học', badge: 'bg-amber-50 text-amber-700 border border-amber-200/70', intervalText: '+3 ngày' },
  memorized: { label: 'Đã thuộc', badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70', intervalText: '+7 ngày' }
};

export const NotebookPage: React.FC<NotebookPageProps> = ({ onNavigate }) => {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const { gainXp, applyServerXp, refreshAchievements } = useGamification();

  const [items, setItems] = useState<NotebookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<'all' | 'vocab' | 'kanji' | 'grammar'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'due' | NotebookItem['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Editing note state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  // Quick SRS Review Mode inside Notebook
  const [reviewMode, setReviewMode] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const loadNotebook = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.notebook.fetchNotebook('all', false);
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Không tải được sổ tay.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadNotebook();
  }, [loadNotebook, user?.id]);

  const isDue = (item: NotebookItem) =>
    !item.next_review_at || new Date(item.next_review_at).getTime() <= Date.now() || item.status === 'new';

  const stats = useMemo(() => {
    const total = items.length;
    const due = items.filter(isDue).length;
    const memorized = items.filter(i => i.status === 'memorized').length;
    const learning = items.filter(i => i.status === 'learning' || i.status === 'hard').length;
    return { total, due, memorized, learning };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const itemType = item.item_type || 'vocab';
      if (typeFilter !== 'all' && itemType !== typeFilter) return false;
      if (statusFilter === 'due' && !isDue(item)) return false;
      if (statusFilter !== 'all' && statusFilter !== 'due' && item.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = [
          item.word,
          item.reading,
          item.romaji,
          item.han_viet,
          item.meaning,
          item.character_kanji,
          item.grammar_title,
          item.notes
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, typeFilter, statusFilter, searchQuery]);

  const reviewDeck = useMemo(() => {
    const dueList = filteredItems.filter(isDue);
    return dueList.length > 0 ? dueList : filteredItems;
  }, [filteredItems]);

  const handleUpdateStatus = async (item: NotebookItem, newStatus: NotebookItem['status'], nextNotes?: string) => {
    const itemId = item.item_id ?? item.word_id;
    const itemType = item.item_type || 'vocab';
    setSavingId(item.id);
    try {
      await api.notebook.saveItem({
        itemId,
        itemType,
        status: newStatus,
        notes: nextNotes !== undefined ? nextNotes : (item.notes || ''),
        fallbackItem: item
      });
      await loadNotebook();
      showToast(`Đã cập nhật trạng thái "${STATUS_META[newStatus].label}" (${STATUS_META[newStatus].intervalText}).`, 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Không thể cập nhật mục sổ tay.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNote = async (item: NotebookItem) => {
    await handleUpdateStatus(item, item.status, noteDraft.trim());
    setEditingId(null);
  };

  const handleRemove = async (item: NotebookItem) => {
    try {
      await api.notebook.removeWord(item.id);
      setItems(prev => prev.filter(i => i.id !== item.id));
      showToast('Đã xóa mục khỏi sổ tay.', 'info');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Không thể xóa mục sổ tay.', 'error');
    }
  };

  const handleReviewAnswer = async (rating: 'hard' | 'learning' | 'memorized') => {
    const current = reviewDeck[reviewIdx];
    if (!current) return;
    await handleUpdateStatus(current, rating);
    if (reviewIdx + 1 < reviewDeck.length) {
      setReviewIdx(prev => prev + 1);
      setFlipped(false);
    } else {
      setReviewMode(false);
      setReviewIdx(0);
      setFlipped(false);
      if (localStorage.getItem('nihongo_quest_token')) {
        void api.quests
          .submitSession({
            activity_type: 'flashcard',
            correct_count: reviewDeck.length,
            total_questions: reviewDeck.length
          })
          .then(res => {
            applyServerXp(res.new_total_xp, res.xp_earned, 'Hoàn thành ôn tập Sổ tay SRS!', res.streak);
            void refreshAchievements();
          })
          .catch(() => gainXp(25, 'Hoàn thành ôn tập Sổ tay SRS!'));
      } else {
        gainXp(25, 'Hoàn thành ôn tập Sổ tay SRS!');
      }
    }
  };

  const getDisplayTitle = (item: NotebookItem) =>
    item.item_type === 'kanji'
      ? item.character_kanji || item.word
      : item.item_type === 'grammar'
      ? item.grammar_title || item.word
      : item.word;

  const getDisplaySub = (item: NotebookItem) =>
    item.item_type === 'kanji'
      ? [item.on_reading, item.kun_reading].filter(Boolean).join(' · ')
      : item.item_type === 'grammar'
      ? item.grammar_structure || ''
      : [item.reading, item.romaji].filter(Boolean).join(' · ');

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-red-700 uppercase tracking-wider mb-1">
            <BookmarkCheck className="w-4 h-4" /> Sổ tay học tập & Ôn tập SRS
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
            Sổ tay cá nhân
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Lưu trữ từ vựng, chữ Hán Kanji và ngữ pháp quan trọng kèm ghi chú riêng và lịch ôn tập ngắt quãng (SRS).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {reviewDeck.length > 0 && (
            <button
              onClick={() => {
                setReviewIdx(0);
                setFlipped(false);
                setReviewMode(prev => !prev);
              }}
              className="px-4 py-2.5 rounded-2xl bg-red-700 hover:bg-red-800 text-white text-sm font-bold flex items-center gap-2 transition shadow-xs"
            >
              {reviewMode ? <RotateCcw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              {reviewMode ? 'Quay lại danh sách' : `Ôn tập SRS (${reviewDeck.length})`}
            </button>
          )}
          {onNavigate && (
            <button
              onClick={() => onNavigate('dict')}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold flex items-center gap-1.5 transition"
            >
              Thêm từ từ Từ điển <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sync status notice for Guest */}
      {!user && (
        <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-900">
          <span>
            Bạn đang dùng Sổ tay ở chế độ khách (lưu tạm trên trình duyệt). Đăng nhập để đồng bộ Sổ tay trực tiếp lên <strong>Supabase</strong>.
          </span>
          <button
            onClick={() => openAuthModal('login')}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 transition"
          >
            Đăng nhập đồng bộ
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
          <div className="text-xs font-bold text-slate-500">Tổng mục đã lưu</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-red-200/70">
          <div className="text-xs font-bold text-red-700 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Cần ôn hôm nay
          </div>
          <div className="text-2xl font-extrabold text-red-700 mt-1">{stats.due}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200/70">
          <div className="text-xs font-bold text-amber-700 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" /> Đang học / Khó
          </div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{stats.learning}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200/70">
          <div className="text-xs font-bold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Đã thuộc
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.memorized}</div>
        </div>
      </div>

      {/* Inline SRS Review Mode */}
      {reviewMode && reviewDeck[reviewIdx] ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6 text-center">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Thẻ ôn tập {reviewIdx + 1} / {reviewDeck.length}</span>
            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700">
              {reviewDeck[reviewIdx].jlpt_level || 'N5'} · Lượt ôn: {reviewDeck[reviewIdx].review_count}
            </span>
          </div>

          <div
            onClick={() => setFlipped(f => !f)}
            className="cursor-pointer py-10 px-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-red-300 transition space-y-3"
          >
            <div className="text-4xl md:text-5xl font-black text-slate-900 font-serif">
              {getDisplayTitle(reviewDeck[reviewIdx])}
            </div>
            <div className="text-base font-bold text-red-600 font-mono">
              {getDisplaySub(reviewDeck[reviewIdx])}
            </div>
            {reviewDeck[reviewIdx].han_viet && (
              <div className="text-xs font-bold text-slate-500 uppercase">
                Hán Việt: {reviewDeck[reviewIdx].han_viet}
              </div>
            )}
            <div className="flex justify-center pt-1" onClick={e => e.stopPropagation()}>
              <AudioButton text={getDisplayTitle(reviewDeck[reviewIdx])} size="sm" />
            </div>

            {flipped ? (
              <div className="pt-4 mt-4 border-t border-slate-200 space-y-2">
                <div className="text-xl font-extrabold text-slate-900">
                  {reviewDeck[reviewIdx].meaning}
                </div>
                {reviewDeck[reviewIdx].notes && (
                  <div className="text-xs text-slate-600 bg-amber-50/80 inline-block px-3 py-1.5 rounded-xl">
                    Ghi chú: {reviewDeck[reviewIdx].notes}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 pt-3">Chạm vào thẻ để lật xem nghĩa và ghi chú</p>
            )}
          </div>

          {flipped ? (
            <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
              <button
                onClick={() => void handleReviewAnswer('hard')}
                className="py-3 rounded-2xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm transition"
              >
                Khó (+1 ngày)
              </button>
              <button
                onClick={() => void handleReviewAnswer('learning')}
                className="py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-sm transition"
              >
                Đang học (+3 ngày)
              </button>
              <button
                onClick={() => void handleReviewAnswer('memorized')}
                className="py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-sm transition"
              >
                Đã thuộc (+7 ngày)
              </button>
            </div>
          ) : (
            <button
              onClick={() => setFlipped(true)}
              className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition"
            >
              Lật xem đáp án
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Tìm trong sổ tay theo từ Nhật, cách đọc, nghĩa hoặc ghi chú..."
                className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Tất cả'],
                    ['vocab', 'Từ vựng'],
                    ['kanji', 'Kanji'],
                    ['grammar', 'Ngữ pháp']
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setTypeFilter(val)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      typeFilter === val
                        ? 'bg-red-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Mọi trạng thái'],
                    ['due', 'Cần ôn hôm nay'],
                    ['hard', 'Khó'],
                    ['learning', 'Đang học'],
                    ['memorized', 'Đã thuộc']
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setStatusFilter(val)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      statusFilter === val
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notebook List */}
          {loading ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-sm text-slate-500">
              Đang tải Sổ tay từ hệ thống...
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map(item => {
                const meta = STATUS_META[item.status] || STATUS_META.learning;
                const due = isDue(item);
                const isEditing = editingId === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <h3 className="text-2xl font-black text-slate-900 font-serif">
                              {getDisplayTitle(item)}
                            </h3>
                            <span className="text-xs font-bold text-red-600 font-mono">
                              {getDisplaySub(item)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap mt-1.5 text-[11px]">
                            <span className={`px-2 py-0.5 rounded-md font-bold ${meta.badge}`}>
                              {meta.label}
                            </span>
                            {item.jlpt_level && (
                              <span className="px-2 py-0.5 rounded-md font-bold bg-amber-50 text-amber-700">
                                {item.jlpt_level}
                              </span>
                            )}
                            {due && (
                              <span className="px-2 py-0.5 rounded-md font-bold bg-red-600 text-white">
                                Đến hạn ôn
                              </span>
                            )}
                            <span className="text-slate-400 font-medium">
                              Đã ôn {item.review_count} lần
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <AudioButton text={getDisplayTitle(item)} size="sm" />
                          <button
                            onClick={() => {
                              setEditingId(isEditing ? null : item.id);
                              setNoteDraft(item.notes || '');
                            }}
                            title="Sửa ghi chú"
                            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => void handleRemove(item)}
                            title="Xóa khỏi sổ tay"
                            className="p-2 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm font-bold text-slate-800 mt-2.5">{item.meaning}</p>

                      {isEditing ? (
                        <div className="mt-3 space-y-2">
                          <textarea
                            rows={2}
                            value={noteDraft}
                            onChange={e => setNoteDraft(e.target.value)}
                            placeholder="Nhập ghi chú mẹo nhớ của bạn..."
                            className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              disabled={savingId === item.id}
                              onClick={() => void handleSaveNote(item)}
                              className="px-3 py-1.5 rounded-xl bg-red-700 text-white text-xs font-bold flex items-center gap-1"
                            >
                              <Save className="w-3.5 h-3.5" /> Lưu ghi chú
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" /> Hủy
                            </button>
                          </div>
                        </div>
                      ) : item.notes ? (
                        <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50/60 border border-amber-100 text-xs text-slate-700">
                          <strong>Ghi chú:</strong> {item.notes}
                        </div>
                      ) : null}
                    </div>

                    {/* Quick SRS status switcher */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] text-slate-400">
                        {item.next_review_at
                          ? `Ôn tiếp: ${new Date(item.next_review_at).toLocaleDateString('vi-VN')}`
                          : 'Chưa đặt lịch ôn'}
                      </span>
                      <div className="flex items-center gap-1">
                        {(['hard', 'learning', 'memorized'] as const).map(st => (
                          <button
                            key={st}
                            disabled={savingId === item.id}
                            onClick={() => void handleUpdateStatus(item, st)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                              item.status === st
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {STATUS_META[st].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
              <Bookmark className="w-12 h-12 mx-auto text-slate-300" />
              <h4 className="text-base font-bold text-slate-800">
                {items.length === 0 ? 'Sổ tay của bạn chưa có mục nào' : 'Không tìm thấy mục phù hợp bộ lọc'}
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Hãy bấm nút <strong>Lưu vào sổ tay</strong> tại trang Từ điển hoặc đánh giá thẻ tại trang Flashcard để lưu từ vựng vào Sổ tay SRS.
              </p>
              {onNavigate && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => onNavigate('dict')}
                    className="px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Mở Từ điển
                  </button>
                  <button
                    onClick={() => onNavigate('flashcards')}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                  >
                    Ôn Flashcard
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
