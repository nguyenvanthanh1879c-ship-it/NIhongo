import React, { useState, useEffect } from 'react';
import { Search, PenTool, BookOpen, X, Volume2 } from 'lucide-react';
import { KanjiItem, JLPTLevel } from '../types';
import { JLPT_LEVELS } from '../data/constants';
import { KanjiCanvas } from '../components/common/KanjiCanvas';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export const KanjiPage: React.FC = () => {
  const [kanjis, setKanjis] = useState<KanjiItem[]>([]);
  const [selectedJlpt, setSelectedJlpt] = useState<JLPTLevel | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null);
  const [isPracticing, setIsPracticing] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const jlptParam = selectedJlpt === 'all' ? undefined : selectedJlpt;
        const res = await api.kanji.getList(jlptParam, searchQuery);
        if (!cancelled) setKanjis(res);
      } catch {
        if (!cancelled) {
          setKanjis([]);
          showToast('Không thể tải danh sách Kanji.', 'error');
        }
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedJlpt, searchQuery, showToast]);

  useEffect(() => {
    if (!selectedKanji) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedKanji(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedKanji]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
          Kanji
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Học âm Hán Việt, âm On/Kun, số nét, bộ thủ và tập viết từng nét chữ Hán chuẩn mực.
        </p>
      </div>

      {/* Tìm kiếm & Lọc Level */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-4 items-center justify-between">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm Kanji (ví dụ: 日, NHẬT, Mặt trời, 本...)"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-500 focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-500 mr-1">Cấp độ JLPT:</span>
          {(['all', ...JLPT_LEVELS] as const).map(lvl => (
            <button
              key={lvl}
              onClick={() => setSelectedJlpt(lvl)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedJlpt === lvl
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lvl === 'all' ? 'Tất cả' : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Danh sách Kanji */}
      {kanjis.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {kanjis.map(item => (
            <div
              key={item.id}
              onClick={() => {
                setSelectedKanji(item);
                setIsPracticing(false);
              }}
              className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-red-400 hover:shadow-md transition cursor-pointer flex flex-col items-center justify-between group relative"
            >
              <div className="flex justify-between w-full text-[11px] font-bold text-slate-400 mb-1">
                <span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded text-[10px]">
                  {item.jlpt_level}
                </span>
                <span>{item.stroke_count} Nét</span>
              </div>

              {/* Chữ Kanji lớn */}
              <span className="text-6xl font-black text-slate-900 font-serif my-3 group-hover:scale-110 group-hover:text-red-600 transition">
                {item.character_kanji}
              </span>

              {/* Âm Hán Việt */}
              <span className="text-sm font-extrabold uppercase text-red-600 tracking-wider">
                {item.han_viet}
              </span>

              {/* Nghĩa ngắn */}
              <p className="text-xs text-slate-500 text-center mt-1 truncate max-w-full">
                {item.meaning}
              </p>

              <button className="mt-3 w-full py-1.5 bg-slate-50 group-hover:bg-red-50 group-hover:text-red-600 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 text-slate-600">
                <PenTool className="w-3.5 h-3.5" />
                <span>Xem & Viết</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <h4 className="text-base font-bold text-slate-700">Không tìm thấy chữ Kanji phù hợp</h4>
          <p className="text-xs text-slate-400 mt-1">Vui lòng thử tìm với từ khóa hoặc cấp độ khác.</p>
        </div>
      )}

      {/* Modal Chi tiết Kanji & Tập viết nét */}
      {selectedKanji && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl relative">
            <button
              onClick={() => setSelectedKanji(null)}
              className="absolute right-5 top-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Kanji */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 rounded-2xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center text-5xl font-black font-serif shadow-xs">
                {selectedKanji.character_kanji}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-100 text-red-700">
                    {selectedKanji.jlpt_level}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Bộ thủ: {selectedKanji.radical} • {selectedKanji.stroke_count} nét
                  </span>
                </div>
                <h3 className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
                  <span>Âm Hán Việt: {selectedKanji.han_viet}</span>
                  <button
                    onClick={() => speakText(selectedKanji.character_kanji)}
                    title="Nghe phát âm"
                    className="p-1 rounded-lg text-red-600 hover:bg-red-50 transition"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </h3>
                <p className="text-sm font-medium text-slate-600">
                  Nghĩa: {selectedKanji.meaning}
                </p>
              </div>
            </div>

            {/* Thông tin Âm On / Kun */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6 text-sm">
              <div>
                <span className="text-xs font-bold text-slate-400 block mb-0.5">ÂM ON (Onyomi):</span>
                <span className="font-bold text-red-600 font-mono text-base">{selectedKanji.on_reading}</span>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 block mb-0.5">ÂM KUN (Kunyomi):</span>
                <span className="font-bold text-blue-600 font-mono text-base">{selectedKanji.kun_reading}</span>
              </div>
            </div>

            {/* Từ ghép thông dụng */}
            {selectedKanji.compounds && selectedKanji.compounds.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  TỪ GHÉP THÔNG DỤNG:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedKanji.compounds.map((c, i) => (
                    <div key={i} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900 text-sm font-serif block">{c.word}</span>
                        <span className="text-red-600 font-mono">[{c.reading}]</span>
                      </div>
                      <span className="text-slate-600 font-medium text-right">{c.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nút bật/tắt Canvas viết nét */}
            <div className="border-t border-slate-100 pt-4">
              {!isPracticing ? (
                <button
                  onClick={() => setIsPracticing(true)}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-2xl text-sm transition shadow-md shadow-red-200 flex items-center justify-center gap-2"
                >
                  <PenTool className="w-4 h-4" />
                  <span>Bật Canvas Luyện Viết Nét Chữ Này</span>
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Khung tập viết chuẩn ô ly (田):</span>
                    <button
                      onClick={() => setIsPracticing(false)}
                      className="text-xs text-slate-500 hover:text-red-600 font-bold"
                    >
                      Đóng Canvas
                    </button>
                  </div>
                  <KanjiCanvas
                    character={selectedKanji.character_kanji}
                    hanViet={selectedKanji.han_viet}
                    meaning={selectedKanji.meaning}
                    strokeCount={selectedKanji.stroke_count}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
