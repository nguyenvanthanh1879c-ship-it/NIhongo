import { getDb } from '../config/db.js';

/**
 * Tìm kiếm từ vựng linh hoạt:
 * Hỗ trợ Kanji (食べる), Hiragana (たべる), Romaji (taberu), Hán Việt (THỰC), Nghĩa tiếng Việt (ăn)
 */
export const searchVocabularyService = async ({ q = '', jlpt, topic, limit = 50, page = 1 }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  let whereSql = ' WHERE 1=1';
  const filterParams = [];

  const cleanQuery = (q || '').trim();
  if (cleanQuery) {
    const searchPattern = `%${cleanQuery}%`;
    const p1 = filterParams.length + 1;
    whereSql += ` AND (
      v.word ILIKE $${p1}
      OR v.reading ILIKE $${p1}
      OR v.romaji ILIKE $${p1}
      OR v.meaning ILIKE $${p1}
      OR v.han_viet ILIKE $${p1}
    )`;
    filterParams.push(searchPattern);
  }

  if (jlpt) {
    const p = filterParams.length + 1;
    whereSql += ` AND v.jlpt_level = $${p}`;
    filterParams.push(jlpt);
  }

  if (topic) {
    const p = filterParams.length + 1;
    whereSql += ` AND v.topic = $${p}`;
    filterParams.push(topic);
  }

  const size = Math.max(1, Math.min(100, Math.floor(Number(limit) || 50)));
  const pageNumber = Math.max(1, Math.floor(Number(page) || 1));
  const offset = (pageNumber - 1) * size;

  const { rows: countRows } = await db.query(`SELECT COUNT(*) as total FROM vocabulary v${whereSql}`, filterParams);
  const countRow = countRows[0];

  const limitIdx = filterParams.length + 1;
  const offsetIdx = filterParams.length + 2;
  const sql = `
    SELECT v.*,
           (SELECT COUNT(*) FROM example_sentences es WHERE es.vocabulary_id = v.id) as example_count
    FROM vocabulary v${whereSql}
    ORDER BY v.id ASC LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;
  const { rows } = await db.query(sql, [...filterParams, size, offset]);

  if (rows.length) {
    const ids = rows.map((r) => r.id);
    const { rows: related } = await db.query(
      'SELECT * FROM example_sentences WHERE vocabulary_id = ANY($1::int[]) ORDER BY id',
      [ids]
    );
    const grouped = new Map();
    for (const x of related) {
      const list = grouped.get(x.vocabulary_id) || [];
      list.push(x);
      grouped.set(x.vocabulary_id, list);
    }
    for (const row of rows) {
      row.examples = grouped.get(row.id) || [];
    }
  }

  return {
    items: rows,
    count: rows.length,
    total: countRow?.total || rows.length,
    page: pageNumber,
    limit: size
  };
};

export const getWordDetailService = async (id) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: vocabRows } = await db.query('SELECT * FROM vocabulary WHERE id = $1', [id]);
  if (vocabRows.length === 0) {
    const err = new Error('Không tìm thấy từ vựng theo ID yêu cầu.');
    err.statusCode = 404;
    throw err;
  }

  const word = vocabRows[0];
  const { rows: examples } = await db.query('SELECT * FROM example_sentences WHERE vocabulary_id = $1', [id]);
  word.examples = examples;

  return word;
};

export const getTopicsService = async () => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: topics } = await db.query(
    'SELECT DISTINCT topic, COUNT(*) as word_count FROM vocabulary GROUP BY topic ORDER BY word_count DESC'
  );
  return topics;
};
