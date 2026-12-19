import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { VocabularyWord, KanjiItem, JLPTLevel, AdminStudent, BulkImportResult } from '../types';
import { VOCAB_TOPICS, WORD_TYPES } from '../data/constants';
import { parseImportFile, downloadTemplate } from '../utils/adminFileImport';
import { 
  ShieldCheck, Plus, Trash2, Edit3, Search, 
  BookOpen, Sparkles, Database, Check, X, RefreshCw,
  Upload, Download, Users, FileSpreadsheet, Flame, Award, KeyRound
} from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'vocab' | 'kanji' | 'students'>('vocab');
  const [vocabList, setVocabList] = useState<VocabularyWord[]>([]);
  const [kanjiList, setKanjiList] = useState<KanjiItem[]>([]);
  const [studentList, setStudentList] = useState<AdminStudent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [studentRoleFilter, setStudentRoleFilter] = useState<'all' | 'user' | 'admin'>('all');
  const [studentJlptFilter, setStudentJlptFilter] = useState<'all' | JLPTLevel>('all');
  const [loading, setLoading] = useState(false);
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [stats,setStats]=useState<{total_users:number;total_study_sessions:number}|null>(null);
  const [error,setError]=useState('');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Bulk Import Modal State
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importKind, setImportKind] = useState<'vocab' | 'kanji'>('vocab');
  const [importFileName, setImportFileName] = useState('');
  const [importRows, setImportRows] = useState<Record<string, unknown>[]>([]);
  const [importSkipDuplicates, setImportSkipDuplicates] = useState(true);
  const [importError, setImportError] = useState('');
  const [importResult, setImportResult] = useState<BulkImportResult | null>(null);
  const [importing, setImporting] = useState(false);

  // Edit Student Modal State
  const [editingStudent, setEditingStudent] = useState<AdminStudent | null>(null);
  const [studentForm, setStudentForm] = useState({
    role: 'user' as 'user' | 'admin',
    jlpt_level: 'N5' as JLPTLevel,
    xp: '0',
    streak: '1',
    daily_goal_words: '10',
    new_password: ''
  });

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
    if (!isModalOpen && !isImportOpen && !editingStudent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setIsImportOpen(false);
        setEditingStudent(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isModalOpen, isImportOpen, editingStudent]);

  const loadData = async () => {
    setLoading(true);setReady(false);setError('');
    try {
      const [v,k,t,u]=await Promise.all([api.admin.vocabulary(),api.admin.kanji(),api.admin.stats(),api.admin.users()]);
      setVocabList(v);setKanjiList(k);setStats(t);setStudentList(u);setReady(true);
    } catch(e) {setError(e instanceof Error?e.message:'Không tải được dữ liệu Supabase.');setVocabList([]);setKanjiList([]);setStudentList([]);setStats(null);}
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

  // --- Bulk File Import Handlers ---
  const openImportModal = (kind: 'vocab' | 'kanji') => {
    setImportKind(kind);
    setImportFileName('');
    setImportRows([]);
    setImportError('');
    setImportResult(null);
    setImportSkipDuplicates(true);
    setIsImportOpen(true);
  };

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError('');
    setImportResult(null);
    setImportFileName(file.name);
    try {
      const parsed = await parseImportFile(file, importKind);
      setImportRows(parsed);
    } catch (err) {
      setImportRows([]);
      setImportError(err instanceof Error ? err.message : 'Không thể đọc file tải lên.');
    }
  };

  const handleConfirmImport = async () => {
    if (!importRows.length || importing) return;
    setImporting(true);
    setImportError('');
    try {
      const res =
        importKind === 'vocab'
          ? await api.admin.importVocabulary(importRows, importSkipDuplicates)
          : await api.admin.importKanji(importRows, importSkipDuplicates);
      setImportResult(res.data);
      showToast(res.message, 'success');
      await loadData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Nhập file thất bại.';
      setImportError(msg);
      showToast(msg, 'error');
    } finally {
      setImporting(false);
    }
  };

  // --- Student Management Handlers ---
  const startEditStudent = (st: AdminStudent) => {
    setEditingStudent(st);
    setStudentForm({
      role: st.role,
      jlpt_level: st.jlpt_level,
      xp: String(st.xp ?? 0),
      streak: String(st.streak ?? 0),
      daily_goal_words: String(st.daily_goal_words ?? 10),
      new_password: ''
    });
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    const xpVal = parseInt(studentForm.xp, 10);
    const streakVal = parseInt(studentForm.streak, 10);
    const goalVal = parseInt(studentForm.daily_goal_words, 10);
    if (!Number.isInteger(xpVal) || xpVal < 0) {
      showToast('XP phải là số nguyên >= 0.', 'error');
      return;
    }
    if (!Number.isInteger(streakVal) || streakVal < 0) {
      showToast('Streak phải là số nguyên >= 0.', 'error');
      return;
    }
    if (!Number.isInteger(goalVal) || goalVal < 1 || goalVal > 100) {
      showToast('Mục tiêu ngày phải từ 1 đến 100 từ.', 'error');
      return;
    }
    if (studentForm.new_password.trim() && studentForm.new_password.length < 6) {
      showToast('Mật khẩu mới phải có tối thiểu 6 ký tự.', 'error');
      return;
    }
    await write(
      () =>
        api.admin.updateUser(editingStudent.id, {
          role: studentForm.role,
          jlpt_level: studentForm.jlpt_level,
          xp: xpVal,
          streak: streakVal,
          daily_goal_words: goalVal,
          ...(studentForm.new_password.trim() ? { new_password: studentForm.new_password } : {})
        }),
      `Đã cập nhật tài khoản ${editingStudent.username}.`
    );
    setEditingStudent(null);
  };

  const handleDeleteStudent = (st: AdminStudent) => {
    if (st.id === user?.id) {
      showToast('Không thể tự xóa tài khoản Admin đang đăng nhập.', 'error');
      return;
    }
    if (window.confirm(`Xóa vĩnh viễn tài khoản học viên "${st.username}" (${st.email})? Toàn bộ sổ tay và lịch sử học của tài khoản này cũng sẽ bị xóa.`)) {
      void write(() => api.admin.deleteUser(st.id), `Đã xóa học viên ${st.username}.`);
    }
  };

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

  const filteredStudents = studentList.filter(s => {
    const q = searchQuery.trim().toLowerCase();
    const matchText = !q || s.username.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
    const matchRole = studentRoleFilter === 'all' || s.role === studentRoleFilter;
    const matchJlpt = studentJlptFilter === 'all' || s.jlpt_level === studentJlptFilter;
    return matchText && matchRole && matchJlpt;
  });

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

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeTab !== 'students' && (
            <>
              <button
                disabled={!ready || busy}
                onClick={() => openImportModal(activeTab)}
                className="px-4 py-2.5 bg-purple-600/80 hover:bg-purple-500 text-white border border-white/25 font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
              >
                <Upload size={16} /> Nhập từ file (.csv / .json)
              </button>
              <button
                disabled={!ready||busy}
                onClick={() => {
                  if (activeTab === 'vocab') resetVocabForm();
                  else resetKanjiForm();
                  setIsModalOpen(true);
                }}
                className="px-4 py-2.5 bg-white text-purple-700 hover:bg-purple-50 font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
              >
                <Plus size={18} /> {activeTab === 'vocab' ? 'Thêm từ mới' : 'Thêm Kanji mới'}
              </button>
            </>
          )}
        </div>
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
          <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto flex-wrap">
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
            <button
              onClick={() => { setActiveTab('students'); setSearchQuery(''); }}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'students'
                  ? 'bg-white text-purple-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users size={14} /> Quản trị Học viên ({studentList.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {activeTab === 'students' && (
              <>
                <select
                  value={studentRoleFilter}
                  onChange={(e) => setStudentRoleFilter(e.target.value as 'all' | 'user' | 'admin')}
                  className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                  <option value="all">Mọi vai trò</option>
                  <option value="user">Học viên</option>
                  <option value="admin">Admin</option>
                </select>
                <select
                  value={studentJlptFilter}
                  onChange={(e) => setStudentJlptFilter(e.target.value as 'all' | JLPTLevel)}
                  className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                  <option value="all">Mọi JLPT</option>
                  <option value="N5">N5</option>
                  <option value="N4">N4</option>
                  <option value="N3">N3</option>
                  <option value="N2">N2</option>
                  <option value="N1">N1</option>
                </select>
              </>
            )}
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder={
                  activeTab === 'vocab'
                    ? 'Tìm từ, nghĩa, cách đọc...'
                    : activeTab === 'kanji'
                      ? 'Tìm Kanji, nghĩa Hán...'
                      : 'Tìm tên đăng nhập hoặc email...'
                }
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
          ) : activeTab === 'kanji' ? (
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
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Học viên</th>
                  <th className="py-3 px-4">Vai trò</th>
                  <th className="py-3 px-4">JLPT</th>
                  <th className="py-3 px-4">XP & Cấp độ</th>
                  <th className="py-3 px-4">Streak</th>
                  <th className="py-3 px-4">Tiến độ học</th>
                  <th className="py-3 px-4">Ngày tham gia</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Không tìm thấy học viên phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800 flex items-center gap-1.5">
                          {st.username}
                          {st.id === user?.id && (
                            <span className="px-1.5 py-0.5 text-[10px] rounded bg-purple-100 text-purple-700 font-semibold">Bạn</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">{st.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            st.role === 'admin'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {st.role === 'admin' ? 'Admin' : 'Học viên'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-200">
                          {st.jlpt_level}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-amber-600">{st.xp} XP</div>
                        <div className="text-[11px] text-slate-400">Lv.{Math.floor((st.xp || 0) / 100) + 1} · {st.daily_goal_words} từ/ngày</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 font-semibold text-orange-600">
                          <Flame size={13} /> {st.streak} ngày
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span title="Từ đã lưu trong sổ tay">📒 {st.notebook_count}</span>
                          <span title="Phiên làm bài">📝 {st.sessions_count}</span>
                          <span title="Huy hiệu đạt được" className="inline-flex items-center gap-0.5">
                            <Award size={12} className="text-amber-500" /> {st.achievements_count}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {st.created_at ? new Date(st.created_at).toLocaleDateString('vi-VN') : '—'}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => startEditStudent(st)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Chỉnh sửa học viên / phân quyền / đổi mật khẩu"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          disabled={st.id === user?.id}
                          onClick={() => handleDeleteStudent(st)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          title={st.id === user?.id ? 'Không thể tự xóa chính mình' : 'Xóa tài khoản học viên'}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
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
      {/* Modal Bulk File Import (CSV / JSON) */}
      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="bg-indigo-700 p-5 text-white flex justify-between items-center shrink-0">
              <h3 className="font-bold text-base flex items-center gap-2">
                <FileSpreadsheet size={18} />
                Nhập hàng loạt {importKind === 'vocab' ? 'Từ vựng' : 'Kanji'} từ file (.csv / .json)
              </h3>
              <button onClick={() => setIsImportOpen(false)} className="text-white/80 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              {/* Chọn loại & tải file mẫu */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-600">
                  <div className="font-bold text-slate-800 mb-0.5">Tải file mẫu chuẩn (UTF-8):</div>
                  <div>Hỗ trợ tải lên tối đa <strong>500 dòng</strong> mỗi lần (.csv hoặc .json).</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadTemplate(importKind, 'csv')}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                  >
                    <Download size={14} /> Mẫu CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTemplate(importKind, 'json')}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                  >
                    <Download size={14} /> Mẫu JSON
                  </button>
                </div>
              </div>

              {/* Vùng chọn file */}
              <label className="block border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-indigo-50/40 rounded-2xl p-6 text-center cursor-pointer transition-colors">
                <input
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  onChange={handleImportFileChange}
                  className="hidden"
                />
                <Upload size={28} className="mx-auto text-indigo-600 mb-2" />
                <div className="text-sm font-bold text-slate-800">
                  {importFileName ? `Đã chọn: ${importFileName}` : 'Bấm để chọn file CSV hoặc JSON từ máy tính'}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {importKind === 'vocab'
                    ? 'Các cột: word, reading, romaji, han_viet, word_type, meaning, jlpt_level, topic, example_jp, example_vn'
                    : 'Các cột: character_kanji, on_reading, kun_reading, han_viet, meaning, stroke_count, radical, jlpt_level'}
                </div>
              </label>

              {/* Tùy chọn trùng lặp */}
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={importSkipDuplicates}
                  onChange={(e) => setImportSkipDuplicates(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                <span>Bỏ qua các mục đã tồn tại trong Supabase (tránh thêm trùng lặp)</span>
              </label>

              {importError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {importError}
                </div>
              )}

              {importResult && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
                  <div className="font-bold">
                    Kết quả nhập: Tổng {importResult.total} · Thêm mới {importResult.inserted} · Bỏ qua trùng {importResult.skipped} · Lỗi {importResult.failed}
                  </div>
                  {importResult.errors.length > 0 && (
                    <ul className="list-disc pl-5 text-red-700 space-y-0.5 pt-1">
                      {importResult.errors.slice(0, 5).map((er, idx) => (
                        <li key={idx}>
                          Dòng {er.row} ({er.word || er.character_kanji || '—'}): {er.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Bảng xem trước */}
              {importRows.length > 0 && (
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 border-b border-slate-200">
                    Xem trước dữ liệu ({importRows.length} dòng — hiển thị tối đa 8 dòng đầu)
                  </div>
                  <div className="overflow-x-auto max-h-52">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
                        {importKind === 'vocab' ? (
                          <tr>
                            <th className="py-2 px-3">#</th>
                            <th className="py-2 px-3">Từ vựng</th>
                            <th className="py-2 px-3">Cách đọc</th>
                            <th className="py-2 px-3">Nghĩa</th>
                            <th className="py-2 px-3">JLPT</th>
                            <th className="py-2 px-3">Chủ đề</th>
                          </tr>
                        ) : (
                          <tr>
                            <th className="py-2 px-3">#</th>
                            <th className="py-2 px-3">Kanji</th>
                            <th className="py-2 px-3">Hán Việt</th>
                            <th className="py-2 px-3">Nghĩa</th>
                            <th className="py-2 px-3">Số nét</th>
                            <th className="py-2 px-3">JLPT</th>
                          </tr>
                        )}
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {importRows.slice(0, 8).map((row, idx) =>
                          importKind === 'vocab' ? (
                            <tr key={idx}>
                              <td className="py-1.5 px-3 text-slate-400">{idx + 1}</td>
                              <td className="py-1.5 px-3 font-bold font-japanese">{String(row.word || '')}</td>
                              <td className="py-1.5 px-3 font-japanese">{String(row.reading || '')}</td>
                              <td className="py-1.5 px-3">{String(row.meaning || '')}</td>
                              <td className="py-1.5 px-3">{String(row.jlpt_level || 'N5')}</td>
                              <td className="py-1.5 px-3">{String(row.topic || '')}</td>
                            </tr>
                          ) : (
                            <tr key={idx}>
                              <td className="py-1.5 px-3 text-slate-400">{idx + 1}</td>
                              <td className="py-1.5 px-3 font-bold font-japanese text-sm">{String(row.character_kanji || '')}</td>
                              <td className="py-1.5 px-3 font-semibold">{String(row.han_viet || '')}</td>
                              <td className="py-1.5 px-3">{String(row.meaning || '')}</td>
                              <td className="py-1.5 px-3">{String(row.stroke_count || '')}</td>
                              <td className="py-1.5 px-3">{String(row.jlpt_level || 'N5')}</td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={!importRows.length || importing || !ready}
                  onClick={handleConfirmImport}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Upload size={14} /> {importing ? 'Đang tải lên Supabase...' : `Nhập ${importRows.length} mục lên Supabase`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Student */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100">
            <div className="bg-purple-700 p-5 text-white flex justify-between items-center">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Users size={18} /> Quản trị học viên: {editingStudent.username}
              </h3>
              <button onClick={() => setEditingStudent(null)} className="text-white/80 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="p-6 space-y-4">
              <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div><strong>Email:</strong> {editingStudent.email}</div>
                <div><strong>Hoạt động:</strong> {editingStudent.notebook_count} từ sổ tay · {editingStudent.sessions_count} phiên học · {editingStudent.achievements_count} huy hiệu</div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Vai trò (Role)</label>
                  <select
                    value={studentForm.role}
                    disabled={editingStudent.id === user?.id}
                    onChange={(e) => setStudentForm({ ...studentForm, role: e.target.value as 'user' | 'admin' })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white disabled:bg-slate-100"
                  >
                    <option value="user">Học viên (user)</option>
                    <option value="admin">Quản trị viên (admin)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Trình độ JLPT</label>
                  <select
                    value={studentForm.jlpt_level}
                    onChange={(e) => setStudentForm({ ...studentForm, jlpt_level: e.target.value as JLPTLevel })}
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Điểm XP</label>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    value={studentForm.xp}
                    onChange={(e) => setStudentForm({ ...studentForm, xp: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Streak (ngày)</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={studentForm.streak}
                    onChange={(e) => setStudentForm({ ...studentForm, streak: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mục tiêu/ngày</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={studentForm.daily_goal_words}
                    onChange={(e) => setStudentForm({ ...studentForm, daily_goal_words: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <KeyRound size={13} /> Đặt lại mật khẩu mới (để trống nếu không đổi)
                </label>
                <input
                  type="password"
                  minLength={6}
                  placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)..."
                  value={studentForm.new_password}
                  onChange={(e) => setStudentForm({ ...studentForm, new_password: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={busy || !ready}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Check size={14} /> Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
