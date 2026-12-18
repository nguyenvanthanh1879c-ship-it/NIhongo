import { getDb } from '../config/db.js';

export const getGrammarListService = async ({ jlpt, q = '' }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  let sql = 'SELECT id, title, jlpt_level, structure, order_num FROM grammar_lessons WHERE 1=1';
  const params = [];

  if (jlpt) {
    const p = params.length + 1;
    sql += ` AND jlpt_level = $${p}`;
    params.push(jlpt);
  }

  const cleanQuery = (q || '').trim();
  if (cleanQuery) {
    const p = params.length + 1;
    sql += ` AND (title ILIKE $${p} OR structure ILIKE $${p} OR explanation ILIKE $${p})`;
    params.push(`%${cleanQuery}%`);
  }

  sql += ' ORDER BY order_num ASC, id ASC';
  const { rows } = await db.query(sql, params);
  return rows;
};

export const getGrammarDetailService = async (id) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: lessonRows } = await db.query('SELECT * FROM grammar_lessons WHERE id = $1', [id]);
  if (lessonRows.length === 0) {
    const err = new Error('Không tìm thấy bài học ngữ pháp.');
    err.statusCode = 404;
    throw err;
  }

  const lesson = lessonRows[0];
  const { rows: examples } = await db.query('SELECT * FROM grammar_examples WHERE lesson_id = $1', [id]);
  // Ẩn correct_option để chống gian lận; đáp án chỉ trả về sau khi nộp bài qua POST /api/quests/submit
  const { rows: exercises } = await db.query(
    'SELECT id, question, option_a, option_b, option_c, option_d FROM grammar_exercises WHERE lesson_id = $1 ORDER BY id ASC',
    [id]
  );

  lesson.examples = examples;
  lesson.exercises = exercises;

  return lesson;
};
