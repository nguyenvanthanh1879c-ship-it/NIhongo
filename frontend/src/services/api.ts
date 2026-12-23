import { VocabularyWord, KanjiItem, GrammarLesson, NotebookItem, Achievement, User, JLPTLevel, DailyQuest, QuestSubmitResult, AdminStudent, BulkImportResult } from '../types';
import { INITIAL_VOCABULARY, INITIAL_KANJI, INITIAL_GRAMMAR, INITIAL_ACHIEVEMENTS } from '../data/mockData';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

// Biến lưu trữ trạng thái kết nối Backend kèm TTL 10 giây
let isBackendLive: boolean | null = null;
let lastHealthCheckAt = 0;
const HEALTH_TTL_MS = 10_000;

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const checkBackendHealth = async (force = false): Promise<boolean> => {
  const now = Date.now();
  if (!force && isBackendLive !== null && now - lastHealthCheckAt < HEALTH_TTL_MS) {
    return isBackendLive;
  }
  try {
    const res = await fetch(`${API_BASE}/health`, { method: 'GET', signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const data = await res.json();
      isBackendLive = data.databaseConnected === true;
      lastHealthCheckAt = now;
      return isBackendLive;
    }
  } catch {
    // Offline
  }
  isBackendLive = false;
  lastHealthCheckAt = now;
  return false;
};

// === CƠ CHẾ LƯU TRỮ LOCALSTORAGE DÀNH CHO DEMO MODE ===
const LS_KEYS = {
  USER: 'nihongo_quest_user',
  TOKEN: 'nihongo_quest_token',
  NOTEBOOK: 'nihongo_quest_notebook',
  VOCAB: 'nihongo_quest_vocab',
  KANJI: 'nihongo_quest_kanji',
  GRAMMAR: 'nihongo_quest_grammar',
  ACHIEVEMENTS: 'nihongo_quest_achievements'
};

const getLs = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setLs = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('LocalStorage error:', e);
  }
};

// Khởi tạo dữ liệu LocalStorage an toàn nếu trống
try {
  if (!localStorage.getItem(LS_KEYS.GRAMMAR)) setLs(LS_KEYS.GRAMMAR, INITIAL_GRAMMAR);
  if (!localStorage.getItem(LS_KEYS.ACHIEVEMENTS)) setLs(LS_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
} catch {
  // Bỏ qua nếu môi trường chặn storage
}
// Mọi thao tác ghi phải được máy chủ xác nhận; không dùng LocalStorage thay cho Supabase.
async function request<T>(path: string, method = 'GET', payload?: unknown, authenticated = false): Promise<T> {
  const token = localStorage.getItem(LS_KEYS.TOKEN);
  if (authenticated && !token) throw new ApiError('Vui lòng đăng nhập bằng tài khoản hệ thống.', 401);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method, headers: { ...(payload !== undefined ? {'Content-Type':'application/json'} : {}), ...(authenticated ? {Authorization:`Bearer ${token}`} : {}) },
      ...(payload !== undefined ? {body:JSON.stringify(payload)} : {}), signal:AbortSignal.timeout(15000)
    });
  } catch { throw new ApiError('Không kết nối được máy chủ. Kiểm tra Node.js và kết nối Supabase.', 0); }
  const json = await res.json().catch(()=>null);
  if (!res.ok || !json?.success) throw new ApiError(json?.message || 'Máy chủ không thể xử lý yêu cầu.', res.status || 400);
  return json as T;
}
function fail(error: unknown) { return {success:false, message:error instanceof Error ? error.message : 'Không thể xử lý yêu cầu.'}; }
type AuthResult = {success:boolean;token?:string;user?:User;message?:string};
async function authRequest(path:string,payload:unknown):Promise<AuthResult>{
  try { const data=await request<AuthResult>(path,'POST',payload); if(!data.token||!data.user)throw new Error('Phản hồi đăng nhập không hợp lệ.'); localStorage.setItem(LS_KEYS.TOKEN,data.token);setLs(LS_KEYS.USER,data.user);return data; } catch(e){return fail(e);}
}
async function allPages<T>(path:string,params = new URLSearchParams(),authenticated=false):Promise<T[]> {
  const rows:T[]=[]; const size=100; const maxPages=50;
  for(let page=1;page<=maxPages;page++){
    params.set('page',String(page));params.set('limit',String(size));
    const result=await request<{data:T[]}>(`${path}?${params}`,'GET',undefined,authenticated);
    if(!Array.isArray(result.data))throw new Error('Dữ liệu máy chủ không hợp lệ.');
    rows.push(...result.data);if(result.data.length<size)return rows;
  }
  return rows;
}
// === API SERVICE CHÍNH ===
export const api = {
  // 1. AUTHENTICATION
  auth: {
    login(emailOrUsername: string,password:string) {return authRequest('/auth/login',{emailOrUsername,password});},
    register(username:string,email:string,password:string,jlpt_level:JLPTLevel){return authRequest('/auth/register',{username,email,password,jlpt_level});},
    async refreshUser():Promise<User|null>{
      if(!localStorage.getItem(LS_KEYS.TOKEN)) {this.logout();return null;}
      const result=await request<{user:User}>('/auth/me','GET',undefined,true);
      setLs(LS_KEYS.USER,result.user);return result.user;
    },
    getCurrentUser(): User | null {
      try {
        if (!localStorage.getItem(LS_KEYS.TOKEN)) return null;
        const item = localStorage.getItem(LS_KEYS.USER);
        return item ? JSON.parse(item) : null;
      } catch {
        return null;
      }
    },

    logout() {
      localStorage.removeItem(LS_KEYS.TOKEN);
      localStorage.removeItem(LS_KEYS.USER);
    }
  },

  // 1.5 USER PROFILE & SECURITY
  user: {
    async updateProfile(payload: { username?: string; jlpt_level?: JLPTLevel; daily_goal_words?: number; avatar?: string }): Promise<{ success: boolean; user?: User; message?: string }> {
      try {const data=await request<{success:boolean;user:User;message:string}>('/user/profile','PUT',payload,true);setLs(LS_KEYS.USER,data.user);return data;}catch(e){return fail(e);}
    },
    async changePassword(currentPassword:string,newPassword:string):Promise<{success:boolean;message:string}>{
      try{return await request('/user/password','PUT',{currentPassword,newPassword},true);}catch(e){return fail(e);}
    },
    async getStats(): Promise<{ notebook: { total: number; memorized: number; learning: number }; achievements: { unlocked: number } }> {
      const isOnline = await checkBackendHealth();
      const token = localStorage.getItem(LS_KEYS.TOKEN);
      if (isOnline && token) {
        try {
          const res = await fetch(`${API_BASE}/user/stats`, {
            headers: { 'Authorization': `Bearer ${token}` },
            signal: AbortSignal.timeout(15000)
          });
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.data) return data.data;
          }
        } catch {
          // fallback below
        }
      }

      const notebook = getLs<NotebookItem[]>(LS_KEYS.NOTEBOOK, []);
      const achievements = getLs<Achievement[]>(LS_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
      return {
        notebook: {
          total: notebook.length,
          memorized: notebook.filter(n => n.status === 'memorized').length,
          learning: notebook.filter(n => n.status === 'learning').length
        },
        achievements: {
          unlocked: achievements.filter(a => a.is_unlocked).length
        }
      };
    }
  },

  // 2. DICTIONARY
  dictionary: {
    async search(query: string = '', jlpt?: JLPTLevel, topic?: string): Promise<VocabularyWord[]> {
      const isOnline = await checkBackendHealth();
      if (isOnline) {
        try {
          const params = new URLSearchParams();
          if (query) params.append('q', query);
          if (jlpt) params.append('jlpt', jlpt);
          if (topic) params.append('topic', topic);
          return await allPages<VocabularyWord>('/dictionary/words',params);
        } catch {}
      }

      if(localStorage.getItem(LS_KEYS.TOKEN)) throw new Error('Không tải được từ vựng MySQL.');
      // Dữ liệu học thử chỉ dành cho khách, không ghi vào MySQL.
      const words = INITIAL_VOCABULARY;
      return words.filter(w => {
        const matchesQ = !query || 
          w.word.toLowerCase().includes(query.toLowerCase()) ||
          w.reading.toLowerCase().includes(query.toLowerCase()) ||
          w.romaji.toLowerCase().includes(query.toLowerCase()) ||
          w.meaning.toLowerCase().includes(query.toLowerCase()) ||
          (w.han_viet && w.han_viet.toLowerCase().includes(query.toLowerCase()));
        const matchesJlpt = !jlpt || w.jlpt_level === jlpt;
        const matchesTopic = !topic || topic === 'all' || w.topic === topic;
        return matchesQ && matchesJlpt && matchesTopic;
      });
    },

    async getWordById(id:number):Promise<VocabularyWord|null>{
      if(await checkBackendHealth()) return (await request<{data:VocabularyWord}>(`/dictionary/words/${id}`)).data;
      if(localStorage.getItem(LS_KEYS.TOKEN))throw new Error('Không tải được dữ liệu MySQL.');
      return INITIAL_VOCABULARY.find(w=>w.id===id)||null;
    }
  },

  // 3. KANJI
  kanji: {
    async getList(jlpt?: JLPTLevel, query: string = ''): Promise<KanjiItem[]> {
      const isOnline = await checkBackendHealth();
      if (isOnline) {
        try {
          const params = new URLSearchParams();
          if (jlpt) params.append('jlpt', jlpt);
          if (query) params.append('q', query);
          return await allPages<KanjiItem>('/kanji',params);
        } catch {}
      }

      if(localStorage.getItem(LS_KEYS.TOKEN)) throw new Error('Không tải được Kanji MySQL.');
      const kanjis = INITIAL_KANJI;
      return kanjis.filter(k => {
        const matchesJlpt = !jlpt || k.jlpt_level === jlpt;
        const matchesQ = !query || 
          k.character_kanji.includes(query) ||
          k.han_viet.toLowerCase().includes(query.toLowerCase()) ||
          k.meaning.toLowerCase().includes(query.toLowerCase());
        return matchesJlpt && matchesQ;
      });
    }
  },

  // 4. GRAMMAR
  grammar: {
    async getList(jlpt: JLPTLevel = 'N5'): Promise<GrammarLesson[]> {
      const isOnline = await checkBackendHealth();
      if (isOnline) {
        try {
          const res = await fetch(`${API_BASE}/grammar?jlpt=${jlpt}`, { signal: AbortSignal.timeout(15000) });
          const json = await res.json();
          if (res.ok && json.success && Array.isArray(json.data)) {
            const details = await Promise.all(json.data.map(async (item: GrammarLesson) => {
              const detail = await fetch(`${API_BASE}/grammar/${item.id}`, { signal: AbortSignal.timeout(15000) });
              const body = await detail.json();
              if (!detail.ok || !body.success) throw new Error('Không tải được bài học');
              return body.data as GrammarLesson;
            }));
            return details;
          }
        } catch {
          // fallback below
        }
      }

      const lessons = getLs<GrammarLesson[]>(LS_KEYS.GRAMMAR, INITIAL_GRAMMAR);
      return lessons.filter(l => l.jlpt_level === jlpt);
    }
  },

  // 5. NOTEBOOK / FLASHCARD SRS
  notebook: {
    getNotebookItems(): NotebookItem[] {
      return getLs<NotebookItem[]>(LS_KEYS.NOTEBOOK, []);
    },

    async fetchNotebook(itemType: 'vocab' | 'kanji' | 'grammar' | 'all' = 'vocab', dueOnly = false): Promise<NotebookItem[]> {
      if (localStorage.getItem(LS_KEYS.TOKEN)) {
        const params = new URLSearchParams();
        if (itemType) params.set('item_type', itemType);
        if (dueOnly) params.set('due', 'true');
        const res = await request<{ data: NotebookItem[] }>(`/user/notebook?${params.toString()}`, 'GET', undefined, true);
        return res.data;
      }
      const items = this.getNotebookItems();
      if (!dueOnly) return items;
      const now = Date.now();
      return items.filter(i => !i.next_review_at || new Date(i.next_review_at).getTime() <= now);
    },

    async saveWord(word: VocabularyWord, status: 'new' | 'hard' | 'learning' | 'memorized' = 'learning', notes: string = ''): Promise<void> {
      if (localStorage.getItem(LS_KEYS.TOKEN)) {
        await request('/user/notebook', 'POST', { item_id: word.id, item_type: 'vocab', status, notes }, true);
        return;
      }
      const intervalDays = status === 'new' ? 0 : status === 'hard' ? 1 : status === 'learning' ? 3 : 7;
      const nextReviewAt = new Date(Date.now() + intervalDays * 86400000).toISOString();
      const items = getLs<NotebookItem[]>(LS_KEYS.NOTEBOOK, []);
      const existingIdx = items.findIndex(i => i.word_id === word.id);
      if (existingIdx >= 0) {
        items[existingIdx].status = status;
        items[existingIdx].notes = notes || items[existingIdx].notes;
        items[existingIdx].review_count += 1;
        items[existingIdx].next_review_at = nextReviewAt;
      } else {
        items.unshift({
          id: Date.now(),
          word_id: word.id,
          item_id: word.id,
          item_type: 'vocab',
          word: word.word,
          reading: word.reading,
          romaji: word.romaji,
          han_viet: word.han_viet,
          meaning: word.meaning,
          jlpt_level: word.jlpt_level,
          status,
          review_count: 1,
          next_review_at: nextReviewAt,
          notes,
          added_at: new Date().toISOString()
        });
      }
      setLs(LS_KEYS.NOTEBOOK, items);
    },

    async saveItem(payload: {
      itemId: number;
      itemType: 'vocab' | 'kanji' | 'grammar';
      status?: 'new' | 'hard' | 'learning' | 'memorized';
      notes?: string;
      fallbackItem?: Partial<NotebookItem>;
    }): Promise<void> {
      const status = payload.status || 'learning';
      const notes = payload.notes ?? '';
      if (localStorage.getItem(LS_KEYS.TOKEN)) {
        await request('/user/notebook', 'POST', {
          item_id: payload.itemId,
          item_type: payload.itemType,
          status,
          notes
        }, true);
        return;
      }
      const intervalDays = status === 'new' ? 0 : status === 'hard' ? 1 : status === 'learning' ? 3 : 7;
      const nextReviewAt = new Date(Date.now() + intervalDays * 86400000).toISOString();
      const items = getLs<NotebookItem[]>(LS_KEYS.NOTEBOOK, []);
      const existingIdx = items.findIndex(i => (i.item_id ?? i.word_id) === payload.itemId && (i.item_type || 'vocab') === payload.itemType);
      if (existingIdx >= 0) {
        items[existingIdx].status = status;
        items[existingIdx].notes = notes;
        items[existingIdx].review_count += 1;
        items[existingIdx].next_review_at = nextReviewAt;
      } else {
        items.unshift({
          id: Date.now(),
          word_id: payload.itemId,
          item_id: payload.itemId,
          item_type: payload.itemType,
          word: payload.fallbackItem?.word || payload.fallbackItem?.character_kanji || payload.fallbackItem?.grammar_title || '',
          reading: payload.fallbackItem?.reading || '',
          romaji: payload.fallbackItem?.romaji || '',
          han_viet: payload.fallbackItem?.han_viet || null,
          meaning: payload.fallbackItem?.meaning || '',
          jlpt_level: payload.fallbackItem?.jlpt_level || 'N5',
          character_kanji: payload.fallbackItem?.character_kanji,
          on_reading: payload.fallbackItem?.on_reading,
          kun_reading: payload.fallbackItem?.kun_reading,
          grammar_title: payload.fallbackItem?.grammar_title,
          grammar_structure: payload.fallbackItem?.grammar_structure,
          status,
          review_count: 1,
          next_review_at: nextReviewAt,
          notes,
          added_at: new Date().toISOString()
        });
      }
      setLs(LS_KEYS.NOTEBOOK, items);
    },

    async removeWord(id: number): Promise<void> {
      if (localStorage.getItem(LS_KEYS.TOKEN)) {
        await request(`/user/notebook/${id}`, 'DELETE', undefined, true);
        return;
      }
      const items = getLs<NotebookItem[]>(LS_KEYS.NOTEBOOK, []);
      const updated = items.filter(i => i.id !== id);
      setLs(LS_KEYS.NOTEBOOK, updated);
    }
  },

  // 5.5. QUESTS & ANTI-CHEAT SUBMISSION
  quests: {
    async getDailyQuests(): Promise<DailyQuest[]> {
      const res = await request<{ data: DailyQuest[] }>('/quests/daily', 'GET', undefined, true);
      return res.data;
    },

    async submitGrammar(lessonId: number, answers: Record<number | string, string>): Promise<QuestSubmitResult> {
      const res = await request<{ data: QuestSubmitResult }>(
        '/quests/submit',
        'POST',
        { lesson_id: lessonId, answers, activity_type: 'grammar' },
        true
      );
      const user = getLs<User | null>(LS_KEYS.USER, null);
      if (user && typeof res.data?.new_total_xp === 'number') {
        setLs(LS_KEYS.USER, { ...user, xp: res.data.new_total_xp, streak: res.data.streak ?? user.streak });
      }
      return res.data;
    },

    async submitSession(payload: {
      activity_type: 'flashcard' | 'quiz' | 'match_pairs' | 'audio_quiz' | 'kana_input' | 'sentence_order' | 'kanji_challenge' | 'survival_60s';
      score?: number;
      correct_count?: number;
      total_questions?: number;
    }): Promise<QuestSubmitResult> {
      const res = await request<{ data: QuestSubmitResult }>('/quests/submit', 'POST', payload, true);
      const user = getLs<User | null>(LS_KEYS.USER, null);
      if (user && typeof res.data?.new_total_xp === 'number') {
        setLs(LS_KEYS.USER, { ...user, xp: res.data.new_total_xp, streak: res.data.streak ?? user.streak });
      }
      return res.data;
    }
  },

  // 6. GAMIFICATION (XP & ACHIEVEMENTS)
  gamification: {
    async addXp(amount: number, reason: string = 'Học tập'): Promise<{ currentXp: number; level: number; synced: boolean }> {
      if (localStorage.getItem(LS_KEYS.TOKEN)) {
        try {
          const data = await request<{ currentXp: number; streak: number }>('/user/xp', 'POST', { amount, reason }, true);
          const user = getLs<User | null>(LS_KEYS.USER, null);
          if (user) setLs(LS_KEYS.USER, { ...user, xp: data.currentXp, streak: data.streak ?? user.streak });
          return { currentXp: data.currentXp, level: Math.floor(data.currentXp / 100) + 1, synced: true };
        } catch {
          // Không ghi đè mất XP cục bộ khi mạng tạm gián đoạn
        }
      }
      const user = getLs<User | null>(LS_KEYS.USER, null);
      const currentXp = (user?.xp ?? getLs<number>('nihongo_quest_guest_xp', 0)) + amount;
      if (user) setLs(LS_KEYS.USER, { ...user, xp: currentXp });
      else setLs('nihongo_quest_guest_xp', currentXp);
      return { currentXp, level: Math.floor(currentXp / 100) + 1, synced: false };
    },

    getAchievements(): Achievement[] {
      return getLs<Achievement[]>(LS_KEYS.ACHIEVEMENTS, INITIAL_ACHIEVEMENTS);
    },

    async fetchAchievements(): Promise<Achievement[]> {
      if (localStorage.getItem(LS_KEYS.TOKEN)) {
        try {
          const data = await request<{ data: Achievement[] }>('/user/achievements', 'GET', undefined, true);
          return data.data;
        } catch {
          // fallback below
        }
      }
      return this.getAchievements();
    }
  },

  // 7. ADMIN CRUD — truy vấn trực tiếp và không có fallback.
  admin: {
    vocabulary: () => allPages<VocabularyWord>('/admin/vocabulary', new URLSearchParams(), true),
    kanji: () => allPages<KanjiItem>('/admin/kanji', new URLSearchParams(), true),
    stats: async () => (await request<{ data: { total_users: number; total_study_sessions: number } }>('/admin/stats', 'GET', undefined, true)).data,
    saveVocabulary: (data: Omit<VocabularyWord, 'id'>, id: number | null) => request(id === null ? '/admin/vocabulary' : `/admin/vocabulary/${id}`, id === null ? 'POST' : 'PUT', data, true),
    deleteVocabulary: (id: number) => request(`/admin/vocabulary/${id}`, 'DELETE', undefined, true),
    importVocabulary: async (items: Record<string, unknown>[], skipDuplicates = true) =>
      (await request<{ data: BulkImportResult; message: string }>('/admin/vocabulary/import', 'POST', { items, skipDuplicates }, true)),
    saveKanji: (data: Omit<KanjiItem, 'id'>, id: number | null) => request(id === null ? '/admin/kanji' : `/admin/kanji/${id}`, id === null ? 'POST' : 'PUT', data, true),
    deleteKanji: (id: number) => request(`/admin/kanji/${id}`, 'DELETE', undefined, true),
    importKanji: async (items: Record<string, unknown>[], skipDuplicates = true) =>
      (await request<{ data: BulkImportResult; message: string }>('/admin/kanji/import', 'POST', { items, skipDuplicates }, true)),
    users: async () => (await request<{ data: AdminStudent[] }>('/admin/users', 'GET', undefined, true)).data,
    updateUser: async (id: number, payload: { role?: 'user' | 'admin'; jlpt_level?: JLPTLevel; xp?: number; streak?: number; daily_goal_words?: number; new_password?: string }) =>
      (await request<{ data: AdminStudent; message: string }>(`/admin/users/${id}`, 'PUT', payload, true)),
    deleteUser: (id: number) => request(`/admin/users/${id}`, 'DELETE', undefined, true)
  }
};
