import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { VocabularyWord, KanjiItem, JLPTLevel } from '../types';
import { VOCAB_TOPICS, WORD_TYPES } from '../data/constants';
import { 
  ShieldCheck, Plus, Trash2, Edit3, Search, 
  BookOpen, Sparkles, Database, Check, X, RefreshCw
} from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'vocab' | 'kanji'>('vocab');
  const [vocabList, setVocabList] = useState<VocabularyWord[]>([]);
  const [kanjiList, setKanjiList] = useState<KanjiItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [stats,setStats]=useState<{total_users:number;total_study_sessions:number}|null>(null);
  const [error,setError]=useState('');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Vocab form
  const [vocabForm, setVocabForm] = useState({
    word: '',
    reading: '',
    romaji: '',
    han_viet: '',
    meaning: '',
    jlpt_level: 'N5' as JLPTLevel,
    word_type: 'Danh từ',
    topic: 'Tổng hợp',
    exampleJp: '',
    exampleVn: '',
  });

  // Kanji form
  const [kanjiForm, setKanjiForm] = useState({
    character_kanji: '',
    on_reading: '',
    kun_reading: '',
    han_viet: '',
    meaning: '',
    jlpt_level: 'N5' as JLPTLevel,
    stroke_count: '4',
    radical: '一',
  });

  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsModalOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isModalOpen]);

  const loadData = async () => {
    setLoading(true);setReady(false);setError('');
    try {
      const [v,k,t]=await Promise.all([api.admin.vocabulary(),api.admin.kanji(),api.admin.stats()]);
      setVocabList(v);setKanjiList(k);setStats(t);setReady(true);
    } catch(e) {setError(e instanceof Error?e.message:'Không tải được dữ liệu Supabase.');setVocabList([]);setKanjiList([]);setStats(null);}
    finally {setLoading(false);}
  };
  useEffect(()=>{if(user?.role==='admin')void loadData();},[user?.id,user?.role]);

  // Check admin
  if (user?.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-3xl border border-slate-200 text-center space-y-4 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-2xl">
          🔒
        </div>
        <h2 className="text-xl font-bold text-slate-800">Quyền truy cập bị hạn chế</h2>
        <p className="text-sm text-slate-500">
          Trang quản trị chỉ dành riêng cho Quản trị viên (Admin) để thực hiện CRUD thêm, sửa, xóa từ vựng và Kanji.
        </p>
        <div className="pt-4">
          <button
            onClick={()=>openAuthModal('login')}
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md inline-flex items-center gap-2"
          >
            <ShieldCheck size={18} /> Đăng nhập tài khoản quản trị
          </button>
        </div>
      </div>
    );
  }

  const write = async(action:()=>Promise<unknown>,message:string,close=false)=>{
    if(busy||!ready)return;setBusy(true);
    try{await action();showToast(message,'success');if(close)setIsModalOpen(false);await loadData();}
    catch(e){showToast(e instanceof Error?e.message:'Không lưu được dữ liệu Supabase.','error');}
    finally{setBusy(false);}
  };
  const handleSaveVocab=async(e:React.FormEvent)=>{
    e.preventDefault();
    const {exampleJp,exampleVn,...data}=vocabForm;
    if(Boolean(exampleJp.trim())!==Boolean(exampleVn.trim())){showToast('Nhập đủ hai phần của câu ví dụ.','error');return;}
    await write(()=>api.admin.saveVocabulary({...data,examples:exampleJp.trim()?[{japanese:exampleJp.trim(),vietnamese:exampleVn.trim()}]:[]},editingId),'Đã lưu từ vựng vào Supabase.',true);
  };
  const handleSaveKanji=async(e:React.FormEvent)=>{
    e.preventDefault();
    const strokes = parseInt(kanjiForm.stroke_count, 10);
    if (!Number.isInteger(strokes) || strokes < 1 || strokes > 64) {
      showToast('Số nét phải là số nguyên từ 1 đến 64.', 'error');
      return;
    }
    await write(()=>api.admin.saveKanji({...kanjiForm, stroke_count: strokes},editingId),'Đã lưu Kanji vào Supabase.',true);
  };
  const handleDeleteVocab=(id:number)=>{if(window.confirm('Xóa từ vựng này khỏi Supabase?'))void write(()=>api.admin.deleteVocabulary(id),'Đã xóa từ vựng trong Supabase.');};
  const handleDeleteKanji=(id:number)=>{if(window.confirm('Xóa Kanji này khỏi Supabase?'))void write(()=>api.admin.deleteKanji(id),'Đã xóa Kanji trong Supabase.');};

  const resetVocabForm = () => {
    setEditingId(null);
    setVocabForm({
      word: '',
      reading: '',
      romaji: '',
      han_viet: '',
      meaning: '',
      jlpt_level: 'N5',
      word_type: 'Danh từ',
      topic: 'Tổng hợp',
      exampleJp: '',
      exampleVn: '',
    });
  };

  const resetKanjiForm = () => {
    setEditingId(null);
    setKanjiForm({
      character_kanji: '',
      on_reading: '',
      kun_reading: '',
      han_viet: '',
      meaning: '',
      jlpt_level: 'N5',
      stroke_count: '4',
      radical: '一',
    });
  };

  const startEditVocab = (item: VocabularyWord) => {
    setEditingId(item.id);
    setVocabForm({
      word: item.word,
      reading: item.reading,
      romaji: item.romaji,
      han_viet: item.han_viet || '',
      meaning: item.meaning,
      jlpt_level: item.jlpt_level,
      word_type: item.word_type || 'Danh từ',
      topic: item.topic || 'Tổng hợp',
      exampleJp: item.examples?.[0]?.japanese || '',
      exampleVn: item.examples?.[0]?.vietnamese || '',
    });
    setIsModalOpen(true);
  };

  const startEditKanji = (item: KanjiItem) => {
    setEditingId(item.id);
    setKanjiForm({
      character_kanji: item.character_kanji,
      on_reading: item.on_reading,
      kun_reading: item.kun_reading,
      han_viet: item.han_viet,
      meaning: item.meaning,
      jlpt_level: item.jlpt_level,
      stroke_count: String(item.stroke_count),
      radical: item.radical || '一',
    });
    setIsModalOpen(true);
  };

  const qLower = searchQuery.toLowerCase();
  const filteredVocab = vocabList.filter(v =>
    (v.word || '').toLowerCase().includes(qLower) ||
    (v.reading || '').toLowerCase().includes(qLower) ||
    (v.meaning || '').toLowerCase().includes(qLower) ||
    (v.han_viet || '').toLowerCase().includes(qLower)
  );

  const filteredKanji = kanjiList.filter(k =>
    (k.character_kanji || '').toLowerCase().includes(qLower) ||
    (k.meaning || '').toLowerCase().includes(qLower) ||
    (k.han_viet || '').toLowerCase().includes(qLower) ||
    (k.on_reading || '').toLowerCase().includes(qLower)
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck size={16} /> Bảng điều khiển Quản trị viên · Supabase
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Hệ Thống Quản Trị Nội Dung (CRUD)</h1>
          <p className="text-purple-100 text-xs sm:text-sm mt-1">
            Thêm, sửa, xóa và kiểm soát dữ liệu Từ vựng, Kanji cho toàn bộ nền tảng Nihongo Quest.
          </p>
        </div>

        <button
          disabled={!ready||busy}
          onClick={() => {
            if (activeTab === 'vocab') resetVocabForm();
            else resetKanjiForm();
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 bg-white text-purple-700 hover:bg-purple-50 font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 shrink-0"
        >
          <Plus size={18} /> {activeTab === 'vocab' ? 'Thêm từ mới' : 'Thêm Kanji mới'}
        </button>
      </div>

      {error&&<div role="alert" className="nq-panel text-red-700">{error} <button className="nq-secondary" onClick={loadData}>Thử lại</button></div>}
      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
            <BookOpen size={18} />
          </div>
          <div>
            <div className="text-xl font-black text-slate-800">{vocabList.length}</div>
            <div className="text-xs text-slate-400">Từ vựng hệ thống</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            漢
          </div>
          <div>
            <div className="text-xl font-black text-slate-800">{kanjiList.length}</div>
            <div className="text-xs text-slate-400">Chữ Hán tự Kanji</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Database size={18} />
          </div>
          <div>
            <div className="text-xl font-black text-slate-800">{stats?.total_users??"—"}</div>
            <div className="text-xs text-slate-400">Tài khoản Supabase</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="text-xl font-black text-slate-800">{ready?"Đã kết nối":loading?"Đang tải":"Chưa kết nối"}</div>
            <div className="text-xs text-slate-400">Trạng thái Supabase</div>
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Table Controls */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => { setActiveTab('vocab'); setSearchQuery(''); }}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'vocab'
                  ? 'bg-white text-purple-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quản lý Từ vựng ({vocabList.length})
            </button>
            <button
              onClick={() => { setActiveTab('kanji'); setSearchQuery(''); }}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'kanji'
                  ? 'bg-white text-purple-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quản lý Kanji ({kanjiList.length})
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder={activeTab === 'vocab' ? 'Tìm từ, nghĩa, cách đọc...' : 'Tìm Kanji, nghĩa Hán...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
              />
            </div>
            <button
              onClick={loadData}
              title="Tải lại dữ liệu"
              className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          {activeTab === 'vocab' ? (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Từ vựng (Kanji)</th>
                  <th className="py-3 px-4">Cách đọc (Kana)</th>
                  <th className="py-3 px-4">Romaji</th>
                  <th className="py-3 px-4">Hán Việt</th>
                  <th className="py-3 px-4">Nghĩa tiếng Việt</th>
                  <th className="py-3 px-4">Cấp độ</th>
                  <th className="py-3 px-4">Loại từ</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVocab.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-bold font-japanese text-sm text-slate-800">
                      {item.word}
                    </td>
                    <td className="py-3 px-4 font-japanese text-slate-600">
                      {item.reading}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {item.romaji}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-semibold">
                      {item.han_viet || '—'}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">
                      {item.meaning}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
                        {item.jlpt_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {item.word_type || '—'}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => startEditVocab(item)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteVocab(item.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Kanji</th>
                  <th className="py-3 px-4">Nghĩa Hán Việt</th>
                  <th className="py-3 px-4">Nghĩa thuần Việt</th>
                  <th className="py-3 px-4">Âm On (Onyomi)</th>
                  <th className="py-3 px-4">Âm Kun (Kunyomi)</th>
                  <th className="py-3 px-4">Số nét</th>
                  <th className="py-3 px-4">Cấp độ</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredKanji.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-bold font-japanese text-xl text-slate-800">
                      {item.character_kanji}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700">
                      {item.han_viet}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {item.meaning}
                    </td>
                    <td className="py-3 px-4 font-japanese text-purple-700">
                      {item.on_reading}
                    </td>
                    <td className="py-3 px-4 font-japanese text-blue-700">
                      {item.kun_reading}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {item.stroke_count} nét
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-200">
                        {item.jlpt_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => startEditKanji(item)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteKanji(item.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100">
            <div className="bg-purple-700 p-5 text-white flex justify-between items-center">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Sparkles size={18} />
                {editingId ? 'Chỉnh sửa' : 'Thêm mới'} {activeTab === 'vocab' ? 'Từ vựng' : 'Kanji'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {activeTab === 'vocab' ? (
              <form onSubmit={handleSaveVocab} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Từ vựng (Kanji/Kana) *
                    </label>
                    <input
                      type="text"
                      required
                      value={vocabForm.word}
                      onChange={(e) => setVocabForm({ ...vocabForm, word: e.target.value })}
                      placeholder="VD: 食べる"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500 font-japanese text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cách đọc Hiragana *
                    </label>
                    <input
                      type="text"
                      required
                      value={vocabForm.reading}
                      onChange={(e) => setVocabForm({ ...vocabForm, reading: e.target.value })}
                      placeholder="VD: たべる"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500 font-japanese text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Romaji
                    </label>
                    <input
                      type="text"
                      value={vocabForm.romaji}
                      onChange={(e) => setVocabForm({ ...vocabForm, romaji: e.target.value })}
                      placeholder="VD: taberu"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hán Việt
                    </label>
                    <input
                      type="text"
                      value={vocabForm.han_viet}
                      onChange={(e) => setVocabForm({ ...vocabForm, han_viet: e.target.value })}
                      placeholder="VD: THỰC"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cấp độ JLPT
                    </label>
                    <select
                      value={vocabForm.jlpt_level}
                      onChange={(e) => setVocabForm({ ...vocabForm, jlpt_level: e.target.value as JLPTLevel })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500 bg-white"
                    >
                      <option value="N5">N5</option>
                      <option value="N4">N4</option>
                      <option value="N3">N3</option>
                      <option value="N2">N2</option>
                      <option value="N1">N1</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nghĩa tiếng Việt *
                  </label>
                  <input
                    type="text"
                    required
                    value={vocabForm.meaning}
                    onChange={(e) => setVocabForm({ ...vocabForm, meaning: e.target.value })}
                    placeholder="VD: Ăn, dùng bữa"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Từ loại
                    </label>
                    <select
                      value={vocabForm.word_type}
                      onChange={(e) => setVocabForm({ ...vocabForm, word_type: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                    >
                      {WORD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Chủ đề
                    </label>
                    <select
                      value={VOCAB_TOPICS.includes(vocabForm.topic) ? vocabForm.topic : 'Tổng hợp'}
                      onChange={(e) => setVocabForm({ ...vocabForm, topic: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                    >
                      {VOCAB_TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Câu ví dụ minh họa
                  </label>
                  <input
                    type="text"
                    value={vocabForm.exampleJp}
                    onChange={(e) => setVocabForm({ ...vocabForm, exampleJp: e.target.value })}
                    placeholder="Tiếng Nhật: ご飯を食べます。"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500 font-japanese"
                  />
                  <input
                    type="text"
                    value={vocabForm.exampleVn}
                    onChange={(e) => setVocabForm({ ...vocabForm, exampleVn: e.target.value })}
                    placeholder="Tiếng Việt: Tôi ăn cơm."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit" disabled={busy||!ready}
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <Check size={14} /> Lưu dữ liệu
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSaveKanji} className="p-6 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Chữ Hán *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={1}
                      value={kanjiForm.character_kanji}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, character_kanji: e.target.value })}
                      placeholder="VD: 水"
                      className="w-full px-3 py-2 text-sm font-bold border border-slate-200 rounded-lg text-center font-japanese"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nghĩa Hán Việt *
                    </label>
                    <input
                      type="text"
                      required
                      value={kanjiForm.han_viet}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, han_viet: e.target.value })}
                      placeholder="VD: THỦY"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nghĩa thuần Việt *
                  </label>
                  <input
                    type="text"
                    required
                    value={kanjiForm.meaning}
                    onChange={(e) => setKanjiForm({ ...kanjiForm, meaning: e.target.value })}
                    placeholder="VD: Nước, chất lỏng"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Âm On (Katakana)
                    </label>
                    <input
                      type="text"
                      value={kanjiForm.on_reading}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, on_reading: e.target.value })}
                      placeholder="VD: スイ (SUI)"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-japanese"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Âm Kun (Hiragana)
                    </label>
                    <input
                      type="text"
                      value={kanjiForm.kun_reading}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, kun_reading: e.target.value })}
                      placeholder="VD: みず (mizu)"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-japanese"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Số nét viết
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={64}
                      required
                      value={kanjiForm.stroke_count}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, stroke_count: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Bộ thủ
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={kanjiForm.radical}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, radical: e.target.value })}
                      placeholder="VD: 水"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-japanese"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Trình độ JLPT
                    </label>
                    <select
                      value={kanjiForm.jlpt_level}
                      onChange={(e) => setKanjiForm({ ...kanjiForm, jlpt_level: e.target.value as JLPTLevel })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="N5">N5</option>
                      <option value="N4">N4</option>
                      <option value="N3">N3</option>
                      <option value="N2">N2</option>
                      <option value="N1">N1</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit" disabled={busy||!ready}
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <Check size={14} /> Lưu Kanji
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
