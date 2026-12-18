import type { JLPTLevel } from '../types';

export const JLPT_LEVELS: readonly JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;

export const VOCAB_TOPICS: readonly string[] = [
  'Chào hỏi',
  'Ăn uống',
  'Ẩm thực',
  'Gia đình',
  'Gia đình & Xã hội',
  'Trường học',
  'Học tập',
  'Ngôn ngữ',
  'Động vật',
  'Thiên nhiên',
  'Thời tiết',
  'Thời gian',
  'Đồ dùng',
  'Đời sống',
  'Màu sắc',
  'Hành động',
  'Tính chất',
  'Cảm xúc',
  'Du lịch & Di chuyển',
  'Công việc',
  'Công việc & Giao tiếp',
  'Đời sống & Công việc',
  'Tổng hợp'
] as const;

export const WORD_TYPES: readonly string[] = [
  'Danh từ',
  'Động từ nhóm 1',
  'Động từ nhóm 2',
  'Động từ nhóm 3',
  'Danh từ / Động từ',
  'Tính từ đuôi い',
  'Tính từ đuôi な',
  'Phó từ',
  'Trợ từ',
  'Cụm từ / Giao tiếp'
] as const;
