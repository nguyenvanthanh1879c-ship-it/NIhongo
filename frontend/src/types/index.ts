export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type UserRole = 'user' | 'admin';

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  jlpt_level: JLPTLevel;
  xp: number;
  streak: number;
  daily_goal_words: number;
  avatar?: string;
  created_at?: string;
}

export interface ExampleSentence {
  id?: number;
  japanese: string;
  furigana?: string;
  vietnamese: string;
}

export interface VocabularyWord {
  id: number;
  word: string;
  reading: string;
  romaji: string;
  han_viet?: string | null;
  word_type: string;
  meaning: string;
  jlpt_level: JLPTLevel;
  topic: string;
  audio_url?: string | null;
  examples?: ExampleSentence[];
}

export interface KanjiCompound {
  word: string;
  reading: string;
  meaning: string;
}

export interface KanjiItem {
  id: number;
  character_kanji: string;
  on_reading: string;
  kun_reading: string;
  han_viet: string;
  meaning: string;
  stroke_count: number;
  radical: string;
  jlpt_level: JLPTLevel;
  compounds?: KanjiCompound[];
}

export interface GrammarExercise {
  id?: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option?: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
}

export interface GrammarLesson {
  id: number;
  title: string;
  jlpt_level: JLPTLevel;
  structure: string;
  explanation: string;
  notes?: string;
  order_num: number;
  examples: {
    japanese: string;
    romaji?: string;
    vietnamese: string;
  }[];
  exercises: GrammarExercise[];
}

export interface NotebookItem {
  id: number;
  word_id: number;
  item_id?: number;
  item_type?: 'vocab' | 'kanji' | 'grammar';
  word: string;
  reading: string;
  romaji: string;
  han_viet?: string | null;
  meaning: string;
  jlpt_level: JLPTLevel;
  character_kanji?: string;
  on_reading?: string;
  kun_reading?: string;
  grammar_title?: string;
  grammar_structure?: string;
  status: 'new' | 'hard' | 'learning' | 'memorized';
  review_count: number;
  next_review_at?: string | null;
  notes?: string;
  added_at: string;
}

export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  is_unlocked: boolean;
  unlocked_at?: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  xp_reward: number;
  completed: boolean;
}

export interface QuestExerciseDetail {
  exercise_id: number;
  user_answer: string;
  correct_answer: string;
  is_correct: boolean;
  explanation?: string;
}

export interface QuestSubmitResult {
  activity_type?: string;
  total_questions: number;
  correct_count: number;
  score_percent: number;
  xp_earned: number;
  new_total_xp: number;
  streak: number;
  unlocked_achievements?: { id: number; code: string; title: string; xp_reward: number }[];
  details?: QuestExerciseDetail[];
}

export interface AdminStudent {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  jlpt_level: JLPTLevel;
  xp: number;
  streak: number;
  daily_goal_words: number;
  avatar?: string;
  last_active_date?: string | null;
  created_at?: string;
  notebook_count: number;
  sessions_count: number;
  achievements_count: number;
}

export interface BulkImportResult {
  total: number;
  inserted: number;
  skipped: number;
  failed: number;
  errors: { row: number; word?: string; character_kanji?: string; message: string }[];
}
