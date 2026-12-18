import { getDb } from '../config/db.js';

export const getAdminStatsService = async () => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: usersCount } = await db.query('SELECT COUNT(*) as count FROM users');
  const { rows: vocabCount } = await db.query('SELECT COUNT(*) as count FROM vocabulary');
  const { rows: kanjiCount } = await db.query('SELECT COUNT(*) as count FROM kanji');
  const { rows: grammarCount } = await db.query('SELECT COUNT(*) as count FROM grammar_lessons');
  const { rows: sessionsCount } = await db.query('SELECT COUNT(*) as count FROM study_sessions');

  return {
    total_users: usersCount[0].count,
    total_vocabulary: vocabCount[0].count,
    total_kanji: kanjiCount[0].count,
    total_grammar: grammarCount[0].count,
    total_study_sessions: sessionsCount[0].count
  };
};

const invalid = (message) => Object.assign(new Error(message), { statusCode: 400 });
const missing = () => Object.assign(new Error('Bản ghi không còn tồn tại.'), { statusCode: 404 });
const text = (v, max, label, required = false) => {
  if (v == null) v = '';
  if (typeof v !== 'string') throw invalid(label + ' không hợp lệ.');
  v = v.trim();
  if ((required && !v) || v.length > max) throw invalid(label + ' không hợp lệ.');
  return v;
};
const level = (v) => {
  if (!['N5', 'N4', 'N3', 'N2', 'N1'].includes(v)) throw invalid('Cấp độ JLPT không hợp lệ.');
  return v;
};
const key = (id) => {
  const n = Number(id);
  if (!Number.isSafeInteger(n) || n < 1) throw invalid('ID không hợp lệ.');
  return n;
};
const vocab = (d) => [
  text(d.word, 100, 'Từ vựng', true),
  text(d.reading, 100, 'Cách đọc'),
  text(d.romaji, 100, 'Romaji'),
  text(d.han_viet, 100, 'Hán Việt'),
  text(d.word_type || 'Danh từ', 50, 'Loại từ'),
  text(d.meaning, 10000, 'Nghĩa', true),
  level(d.jlpt_level),
  text(d.topic || 'Tổng hợp', 50, 'Chủ đề')
];
const kanji = (d) => {
  const n = Number(d.stroke_count);
  if (!Number.isInteger(n) || n < 1 || n > 64) throw invalid('Số nét không hợp lệ.');
  return [
    text(d.character_kanji, 10, 'Kanji', true),
    text(d.on_reading, 100, 'Âm On'),
    text(d.kun_reading, 100, 'Âm Kun'),
    text(d.han_viet, 50, 'Hán Việt', true),
    text(d.meaning, 255, 'Nghĩa', true),
    n,
    text(d.radical || '一', 20, 'Bộ thủ'),
    level(d.jlpt_level)
  ];
};
const firstExample = (d) => {
  if (d.examples === undefined) return undefined;
  if (!Array.isArray(d.examples) || d.examples.length > 1) throw invalid('Chỉ chỉnh sửa câu ví dụ đầu tiên.');
  if (!d.examples.length) return null;
  const e = d.examples[0];
  return [text(e.japanese, 10000, 'Ví dụ tiếng Nhật', true), text(e.vietnamese, 10000, 'Ví dụ tiếng Việt', true)];
};
const requireDb = () => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');
  return db;
};

async function transaction(fn) {
  const client = await requireDb().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

export const createVocabularyService = async (d) => {
  const values = vocab(d);
  const example = firstExample(d);
  return transaction(async (client) => {
    const r = await client.query(
      'INSERT INTO vocabulary (word, reading, romaji, han_viet, word_type, meaning, jlpt_level, topic) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
      values
    );
    const insertedId = r.rows[0].id;
    if (example) {
      await client.query(
        'INSERT INTO example_sentences (vocabulary_id, japanese, vietnamese) VALUES ($1, $2, $3)',
        [insertedId, ...example]
      );
    }
    return { id: insertedId };
  });
};

export const updateVocabularyService = async (id, d) => {
  id = key(id);
  const values = vocab(d);
  const example = firstExample(d);
  return transaction(async (client) => {
    const { rows: found } = await client.query('SELECT id FROM vocabulary WHERE id = $1 FOR UPDATE', [id]);
    if (!found.length) throw missing();

    await client.query(
      'UPDATE vocabulary SET word = $1, reading = $2, romaji = $3, han_viet = $4, word_type = $5, meaning = $6, jlpt_level = $7, topic = $8 WHERE id = $9',
      [...values, id]
    );

    if (example !== undefined) {
      const { rows } = await client.query(
        'SELECT id, japanese FROM example_sentences WHERE vocabulary_id = $1 ORDER BY id LIMIT 1',
        [id]
      );
      if (rows.length) {
        if (example) {
          await client.query(
            'UPDATE example_sentences SET furigana = CASE WHEN japanese = $1 THEN furigana ELSE NULL END, japanese = $2, vietnamese = $3 WHERE id = $4',
            [example[0], ...example, rows[0].id]
          );
        } else {
          await client.query('DELETE FROM example_sentences WHERE id = $1', [rows[0].id]);
        }
      } else if (example) {
        await client.query(
          'INSERT INTO example_sentences (vocabulary_id, japanese, vietnamese) VALUES ($1, $2, $3)',
          [id, ...example]
        );
      }
    }
    return { success: true };
  });
};

export const deleteVocabularyService = async (id) => {
  const r = await requireDb().query('DELETE FROM vocabulary WHERE id = $1', [key(id)]);
  if (!r.rowCount) throw missing();
  return { success: true };
};

export const createKanjiService = async (d) => {
  const r = await requireDb().query(
    'INSERT INTO kanji (character_kanji, on_reading, kun_reading, han_viet, meaning, stroke_count, radical, jlpt_level) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
    kanji(d)
  );
  return { id: r.rows[0].id };
};

export const updateKanjiService = async (id, d) => {
  id = key(id);
  const values = kanji(d);
  return transaction(async (client) => {
    const { rows } = await client.query('SELECT id FROM kanji WHERE id = $1 FOR UPDATE', [id]);
    if (!rows.length) throw missing();
    await client.query(
      'UPDATE kanji SET character_kanji = $1, on_reading = $2, kun_reading = $3, han_viet = $4, meaning = $5, stroke_count = $6, radical = $7, jlpt_level = $8 WHERE id = $9',
      [...values, id]
    );
    return { success: true };
  });
};

export const deleteKanjiService = async (id) => {
  const r = await requireDb().query('DELETE FROM kanji WHERE id = $1', [key(id)]);
  if (!r.rowCount) throw missing();
  return { success: true };
};
