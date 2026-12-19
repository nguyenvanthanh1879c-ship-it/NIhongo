import bcrypt from 'bcryptjs';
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
  if (typeof v !== 'string') v = String(v);
  v = v.trim();
  if ((required && !v) || v.length > max) throw invalid(label + ' không hợp lệ.');
  return v;
};
const level = (v) => {
  const normalized = typeof v === 'string' ? v.trim().toUpperCase() : 'N5';
  if (!['N5', 'N4', 'N3', 'N2', 'N1'].includes(normalized)) throw invalid('Cấp độ JLPT không hợp lệ.');
  return normalized;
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
  level(d.jlpt_level || 'N5'),
  text(d.topic || 'Tổng hợp', 50, 'Chủ đề')
];
const kanji = (d) => {
  const n = Number(d.stroke_count);
  if (!Number.isInteger(n) || n < 1 || n > 64) throw invalid('Số nét không hợp lệ (1-64).');
  return [
    text(d.character_kanji, 10, 'Kanji', true),
    text(d.on_reading, 100, 'Âm On'),
    text(d.kun_reading, 100, 'Âm Kun'),
    text(d.han_viet, 50, 'Hán Việt', true),
    text(d.meaning, 255, 'Nghĩa', true),
    n,
    text(d.radical || '一', 20, 'Bộ thủ'),
    level(d.jlpt_level || 'N5')
  ];
};
const firstExample = (d) => {
  if (d.examples === undefined) return undefined;
  if (!Array.isArray(d.examples) || d.examples.length > 1) throw invalid('Chỉ chỉnh sửa câu ví dụ đầu tiên.');
  if (!d.examples.length) return null;
  const e = d.examples[0];
  return [text(e.japanese, 10000, 'Ví dụ tiếng Nhật', true), text(e.vietnamese, 10000, 'Ví dụ tiếng Việt', true)];
};
const importExample = (d) => {
  if (Array.isArray(d.examples) && d.examples.length > 0) {
    const e = d.examples[0];
    if (e && e.japanese && e.vietnamese) {
      return [
        text(e.japanese, 10000, 'Ví dụ tiếng Nhật', true),
        e.furigana ? text(e.furigana, 10000, 'Furigana') : null,
        text(e.vietnamese, 10000, 'Ví dụ tiếng Việt', true)
      ];
    }
  }
  const jp = d.example_jp ?? d.exampleJp ?? d.japanese;
  const vn = d.example_vn ?? d.exampleVn ?? d.vietnamese;
  const furi = d.example_furigana ?? d.furigana ?? null;
  if (jp && vn) {
    return [
      text(jp, 10000, 'Ví dụ tiếng Nhật', true),
      furi ? text(furi, 10000, 'Furigana') : null,
      text(vn, 10000, 'Ví dụ tiếng Việt', true)
    ];
  }
  return null;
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

export const bulkImportVocabularyService = async (items, { skipDuplicates = true } = {}) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw invalid('Danh sách từ vựng nhập vào trống.');
  }
  if (items.length > 500) {
    throw invalid('Mỗi lần chỉ được nhập tối đa 500 từ vựng.');
  }

  return transaction(async (client) => {
    const existingWords = new Set();
    if (skipDuplicates) {
      const { rows } = await client.query('SELECT LOWER(TRIM(word)) AS w FROM vocabulary');
      for (const r of rows) existingWords.add(r.w);
    }

    let inserted = 0;
    let skipped = 0;
    let failed = 0;
    const errors = [];

    for (let i = 0; i < items.length; i++) {
      const raw = items[i] || {};
      try {
        const values = vocab(raw);
        const normalizedWord = values[0].toLowerCase();
        if (skipDuplicates && existingWords.has(normalizedWord)) {
          skipped++;
          continue;
        }
        const ex = importExample(raw);
        const r = await client.query(
          'INSERT INTO vocabulary (word, reading, romaji, han_viet, word_type, meaning, jlpt_level, topic) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
          values
        );
        const insertedId = r.rows[0].id;
        if (ex) {
          await client.query(
            'INSERT INTO example_sentences (vocabulary_id, japanese, furigana, vietnamese) VALUES ($1, $2, $3, $4)',
            [insertedId, ex[0], ex[1], ex[2]]
          );
        }
        existingWords.add(normalizedWord);
        inserted++;
      } catch (e) {
        failed++;
        if (errors.length < 20) {
          errors.push({ row: i + 1, word: String(raw?.word || ''), message: e.message });
        }
      }
    }

    return { total: items.length, inserted, skipped, failed, errors };
  });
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

export const bulkImportKanjiService = async (items, { skipDuplicates = true } = {}) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw invalid('Danh sách Kanji nhập vào trống.');
  }
  if (items.length > 500) {
    throw invalid('Mỗi lần chỉ được nhập tối đa 500 chữ Kanji.');
  }

  return transaction(async (client) => {
    let inserted = 0;
    let skipped = 0;
    let failed = 0;
    const errors = [];

    for (let i = 0; i < items.length; i++) {
      const raw = items[i] || {};
      try {
        const values = kanji(raw);
        if (skipDuplicates) {
          const r = await client.query(
            `INSERT INTO kanji (character_kanji, on_reading, kun_reading, han_viet, meaning, stroke_count, radical, jlpt_level)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (character_kanji) DO NOTHING
             RETURNING id`,
            values
          );
          if (r.rowCount > 0) inserted++;
          else skipped++;
        } else {
          const r = await client.query(
            `INSERT INTO kanji (character_kanji, on_reading, kun_reading, han_viet, meaning, stroke_count, radical, jlpt_level)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (character_kanji) DO UPDATE SET
               on_reading = EXCLUDED.on_reading,
               kun_reading = EXCLUDED.kun_reading,
               han_viet = EXCLUDED.han_viet,
               meaning = EXCLUDED.meaning,
               stroke_count = EXCLUDED.stroke_count,
               radical = EXCLUDED.radical,
               jlpt_level = EXCLUDED.jlpt_level
             RETURNING id`,
            values
          );
          if (r.rowCount > 0) inserted++;
        }
      } catch (e) {
        failed++;
        if (errors.length < 20) {
          errors.push({ row: i + 1, character_kanji: String(raw?.character_kanji || ''), message: e.message });
        }
      }
    }

    return { total: items.length, inserted, skipped, failed, errors };
  });
};

// =========================================================================
// QUẢN TRỊ HỌC VIÊN (ADMIN USERS MANAGEMENT)
// =========================================================================

export const getAdminUsersService = async ({ q = '', role, jlpt } = {}) => {
  const db = requireDb();
  let whereSql = ' WHERE 1=1';
  const params = [];

  const cleanQuery = (q || '').trim();
  if (cleanQuery) {
    params.push(`%${cleanQuery}%`);
    whereSql += ` AND (u.username ILIKE $${params.length} OR u.email ILIKE $${params.length})`;
  }

  if (role && ['user', 'admin'].includes(role)) {
    params.push(role);
    whereSql += ` AND u.role = $${params.length}`;
  }

  if (jlpt && ['N5', 'N4', 'N3', 'N2', 'N1'].includes(jlpt.toUpperCase())) {
    params.push(jlpt.toUpperCase());
    whereSql += ` AND u.jlpt_level = $${params.length}`;
  }

  const sql = `
    SELECT
      u.id, u.username, u.email, u.role, u.jlpt_level,
      u.xp, u.streak, u.daily_goal_words, u.avatar,
      u.last_active_date, u.created_at,
      (SELECT COUNT(*) FROM user_notebook un WHERE un.user_id = u.id) AS notebook_count,
      (SELECT COUNT(*) FROM study_sessions ss WHERE ss.user_id = u.id) AS sessions_count,
      (SELECT COUNT(*) FROM user_achievements ua WHERE ua.user_id = u.id) AS achievements_count
    FROM users u
    ${whereSql}
    ORDER BY u.created_at DESC, u.id DESC
  `;
  const { rows } = await db.query(sql, params);
  return rows;
};

export const updateAdminUserService = async (targetId, d, currentAdminId) => {
  const id = key(targetId);
  const db = requireDb();

  const { rows: found } = await db.query('SELECT id, role FROM users WHERE id = $1', [id]);
  if (!found.length) throw missing();

  const updates = [];
  const params = [];

  if (d.role !== undefined) {
    if (!['user', 'admin'].includes(d.role)) throw invalid('Vai trò không hợp lệ (user hoặc admin).');
    if (id === Number(currentAdminId) && d.role !== 'admin') {
      throw invalid('Không thể tự hạ quyền Admin của chính tài khoản đang đăng nhập.');
    }
    params.push(d.role);
    updates.push(`role = $${params.length}`);
  }

  if (d.jlpt_level !== undefined) {
    params.push(level(d.jlpt_level));
    updates.push(`jlpt_level = $${params.length}`);
  }

  if (d.xp !== undefined) {
    const xpVal = Number(d.xp);
    if (!Number.isInteger(xpVal) || xpVal < 0 || xpVal > 1000000) throw invalid('XP không hợp lệ (0 - 1.000.000).');
    params.push(xpVal);
    updates.push(`xp = $${params.length}`);
  }

  if (d.streak !== undefined) {
    const streakVal = Number(d.streak);
    if (!Number.isInteger(streakVal) || streakVal < 0 || streakVal > 10000) throw invalid('Streak không hợp lệ.');
    params.push(streakVal);
    updates.push(`streak = $${params.length}`);
  }

  if (d.daily_goal_words !== undefined) {
    const goalVal = Number(d.daily_goal_words);
    if (!Number.isInteger(goalVal) || goalVal < 1 || goalVal > 100) throw invalid('Mục tiêu ngày không hợp lệ (1 - 100).');
    params.push(goalVal);
    updates.push(`daily_goal_words = $${params.length}`);
  }

  if (d.new_password && typeof d.new_password === 'string' && d.new_password.trim().length > 0) {
    const pw = d.new_password;
    if (pw.length < 6 || Buffer.byteLength(pw) > 72) {
      throw invalid('Mật khẩu mới phải có từ 6 ký tự đến tối đa 72 byte.');
    }
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(pw, salt);
    params.push(hash);
    updates.push(`password_hash = $${params.length}`);
  }

  if (updates.length === 0) {
    throw invalid('Không có thông tin nào cần cập nhật.');
  }

  params.push(id);
  await db.query(`UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${params.length}`, params);

  const { rows: updated } = await db.query(
    `SELECT id, username, email, role, jlpt_level, xp, streak, daily_goal_words, avatar, last_active_date, created_at FROM users WHERE id = $1`,
    [id]
  );
  return updated[0];
};

export const deleteAdminUserService = async (targetId, currentAdminId) => {
  const id = key(targetId);
  if (id === Number(currentAdminId)) {
    throw invalid('Không thể tự xóa tài khoản Admin đang đăng nhập.');
  }
  const r = await requireDb().query('DELETE FROM users WHERE id = $1', [id]);
  if (!r.rowCount) throw missing();
  return { success: true };
};
