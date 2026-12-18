import { getDb } from '../config/db.js';

export const getKanjiListService = async ({ q = '', jlpt, limit = 50, page = 1 }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  let whereSql = ' WHERE 1=1';
  const filterParams = [];

  const cleanQuery = (q || '').trim();
  if (cleanQuery) {
    const p = filterParams.length + 1;
    whereSql += ` AND (character_kanji ILIKE $${p} OR on_reading ILIKE $${p} OR kun_reading ILIKE $${p} OR han_viet ILIKE $${p} OR meaning ILIKE $${p})`;
    filterParams.push(`%${cleanQuery}%`);
  }

  if (jlpt) {
    const p = filterParams.length + 1;
    whereSql += ` AND jlpt_level = $${p}`;
    filterParams.push(jlpt);
  }

  const size = Math.max(1, Math.min(100, Math.floor(Number(limit) || 50)));
  const pageNumber = Math.max(1, Math.floor(Number(page) || 1));
  const offset = (pageNumber - 1) * size;

  const { rows: countRows } = await db.query(`SELECT COUNT(*) as total FROM kanji${whereSql}`, filterParams);
  const countRow = countRows[0];

  const limitIdx = filterParams.length + 1;
  const offsetIdx = filterParams.length + 2;
  const sql = `SELECT * FROM kanji${whereSql} ORDER BY stroke_count ASC, id ASC LIMIT $${limitIdx} OFFSET $${offsetIdx}`;
  const { rows } = await db.query(sql, [...filterParams, size, offset]);

  if (rows.length) {
    const ids = rows.map((r) => r.id);
    const { rows: related } = await db.query(
      'SELECT * FROM kanji_compounds WHERE kanji_id = ANY($1::int[]) ORDER BY id',
      [ids]
    );
    const grouped = new Map();
    for (const x of related) {
      const list = grouped.get(x.kanji_id) || [];
      list.push(x);
      grouped.set(x.kanji_id, list);
    }
    for (const row of rows) {
      row.compounds = grouped.get(row.id) || [];
    }
  }

  return {
    items: rows,
    count: rows.length,
    total: countRow?.total || rows.length
  };
};

export const getKanjiDetailService = async (id) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: kanjiRows } = await db.query('SELECT * FROM kanji WHERE id = $1', [id]);
  if (kanjiRows.length === 0) {
    const err = new Error('Không tìm thấy chữ Hán tự yêu cầu.');
    err.statusCode = 404;
    throw err;
  }

  const kanji = kanjiRows[0];
  const { rows: compounds } = await db.query('SELECT * FROM kanji_compounds WHERE kanji_id = $1', [id]);
  kanji.compounds = compounds;

  return kanji;
};
