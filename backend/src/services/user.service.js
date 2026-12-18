import bcrypt from 'bcryptjs';
import { getDb } from '../config/db.js';
import { checkAndUnlockAchievements } from './achievement.service.js';

const VALID_ITEM_TYPES = ['vocab', 'kanji', 'grammar'];
const VALID_NOTEBOOK_STATUSES = ['new', 'hard', 'learning', 'memorized'];

/**
 * Công thức SRS tính số ngày tới lần ôn tập tiếp theo (next_review_at)
 */
export const computeNextReviewIntervalDays = (status = 'learning') => {
  switch (status) {
    case 'new':
      return 0;
    case 'hard':
      return 1;
    case 'learning':
      return 3;
    case 'memorized':
      return 7;
    default:
      return 1;
  }
};

export const addXpService = async (userId, amount, reason = 'Học tập') => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const xpAmount = Math.min(Math.max(Number(amount) || 0, 0), 200);
  if (xpAmount <= 0) {
    const err = new Error('Số lượng XP không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }

  await db.query('UPDATE users SET xp = xp + $1 WHERE id = $2', [xpAmount, userId]);
  const { rows } = await db.query('SELECT xp, streak FROM users WHERE id = $1', [userId]);

  return {
    currentXp: rows[0].xp,
    streak: rows[0].streak,
    message: `+${xpAmount} XP (${reason})`
  };
};

export const getNotebookService = async (userId, { itemType = 'vocab', dueOnly = false } = {}) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const normalizedType = (itemType || 'vocab').toLowerCase().trim();
  const allowedFilterTypes = [...VALID_ITEM_TYPES, 'all'];
  if (!allowedFilterTypes.includes(normalizedType)) {
    const err = new Error('Loại mục sổ tay (item_type) không hợp lệ. Chỉ chấp nhận: vocab, kanji, grammar, all.');
    err.statusCode = 400;
    throw err;
  }

  const dueClause = dueOnly ? 'AND (un.next_review_at IS NULL OR un.next_review_at <= CURRENT_TIMESTAMP)' : '';

  if (normalizedType === 'kanji') {
    const { rows } = await db.query(`
      SELECT un.*, k.character_kanji, k.on_reading, k.kun_reading, k.han_viet, k.meaning, k.stroke_count, k.radical, k.jlpt_level
      FROM user_notebook un
      JOIN kanji k ON un.item_id = k.id
      WHERE un.user_id = $1 AND un.item_type = 'kanji' ${dueClause}
      ORDER BY un.next_review_at ASC NULLS FIRST, un.updated_at DESC
    `, [userId]);
    return rows;
  }

  if (normalizedType === 'grammar') {
    const { rows } = await db.query(`
      SELECT un.*, g.title, g.structure, g.explanation, g.jlpt_level, g.order_num
      FROM user_notebook un
      JOIN grammar_lessons g ON un.item_id = g.id
      WHERE un.user_id = $1 AND un.item_type = 'grammar' ${dueClause}
      ORDER BY un.next_review_at ASC NULLS FIRST, un.updated_at DESC
    `, [userId]);
    return rows;
  }

  if (normalizedType === 'all') {
    const { rows } = await db.query(`
      SELECT
        un.*,
        v.word, v.reading, v.romaji, COALESCE(v.han_viet, k.han_viet) AS han_viet,
        COALESCE(v.meaning, k.meaning, g.explanation) AS meaning,
        COALESCE(v.jlpt_level, k.jlpt_level, g.jlpt_level) AS jlpt_level,
        v.topic,
        k.character_kanji, k.on_reading, k.kun_reading, k.stroke_count, k.radical,
        g.title AS grammar_title, g.structure AS grammar_structure
      FROM user_notebook un
      LEFT JOIN vocabulary v ON un.item_type = 'vocab' AND un.item_id = v.id
      LEFT JOIN kanji k ON un.item_type = 'kanji' AND un.item_id = k.id
      LEFT JOIN grammar_lessons g ON un.item_type = 'grammar' AND un.item_id = g.id
      WHERE un.user_id = $1 ${dueClause}
      ORDER BY un.next_review_at ASC NULLS FIRST, un.updated_at DESC
    `, [userId]);
    return rows;
  }

  const { rows: notebookItems } = await db.query(`
    SELECT un.*, un.item_id AS word_id, v.word, v.reading, v.romaji, v.han_viet, v.meaning, v.jlpt_level, v.topic
    FROM user_notebook un
    JOIN vocabulary v ON un.item_id = v.id
    WHERE un.user_id = $1 AND un.item_type = 'vocab' ${dueClause}
    ORDER BY un.next_review_at ASC NULLS FIRST, un.updated_at DESC
  `, [userId]);

  return notebookItems;
};

export const saveToNotebookService = async ({ userId, itemId, itemType = 'vocab', status = 'learning', notes = '' }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const normalizedType = (itemType || 'vocab').toLowerCase().trim();
  if (!VALID_ITEM_TYPES.includes(normalizedType)) {
    const err = new Error('Loại mục sổ tay (item_type) không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }

  const normalizedStatus = (status || 'learning').toLowerCase().trim();
  if (!VALID_NOTEBOOK_STATUSES.includes(normalizedStatus)) {
    const err = new Error('Trạng thái học (status) không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }

  const numericItemId = Number(itemId);
  if (!Number.isInteger(numericItemId) || numericItemId <= 0) {
    const err = new Error('item_id không hợp lệ.');
    err.statusCode = 400;
    throw err;
  }

  const intervalDays = computeNextReviewIntervalDays(normalizedStatus);

  const { rows } = await db.query(`
    INSERT INTO user_notebook (user_id, item_id, item_type, status, notes, review_count, next_review_at)
    VALUES ($1, $2, $3, $4, $5, 1, CURRENT_TIMESTAMP + ($6 * INTERVAL '1 day'))
    ON CONFLICT (user_id, item_type, item_id)
    DO UPDATE SET
      status = EXCLUDED.status,
      notes = EXCLUDED.notes,
      review_count = user_notebook.review_count + 1,
      next_review_at = CURRENT_TIMESTAMP + ($6 * INTERVAL '1 day'),
      updated_at = CURRENT_TIMESTAMP
    RETURNING id, next_review_at, review_count, status
  `, [userId, numericItemId, normalizedType, normalizedStatus, notes, intervalDays]);

  const unlockedAchievements = await checkAndUnlockAchievements(userId).catch(() => []);

  return {
    success: true,
    next_review_at: rows[0]?.next_review_at || null,
    interval_days: intervalDays,
    review_count: rows[0]?.review_count || 1,
    unlocked_achievements: unlockedAchievements
  };
};

export const removeFromNotebookService = async (userId, notebookId) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  await db.query('DELETE FROM user_notebook WHERE id = $1 AND user_id = $2', [notebookId, userId]);
  return { success: true };
};

export const getAchievementsService = async (userId) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: achievements } = await db.query(`
    SELECT a.*, (ua.unlocked_at IS NOT NULL) as is_unlocked, ua.unlocked_at
    FROM achievements a
    LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = $1
    ORDER BY a.id ASC
  `, [userId]);

  return achievements;
};

export const updateProfileService = async (userId, { username, jlpt_level, daily_goal_words, avatar }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const updates = [];
  const params = [];

  if (username && typeof username === 'string') {
    const trimmed = username.trim();
    if (trimmed.length < 3 || trimmed.length > 50) {
      const err = new Error('Tên người dùng phải có từ 3 đến 50 ký tự.');
      err.statusCode = 400;
      throw err;
    }
    const { rows: existing } = await db.query('SELECT id FROM users WHERE username = $1 AND id != $2 LIMIT 1', [trimmed, userId]);
    if (existing.length > 0) {
      const err = new Error('Tên người dùng này đã có người sử dụng.');
      err.statusCode = 400;
      throw err;
    }
    params.push(trimmed);
    updates.push(`username = $${params.length}`);
  }

  if (jlpt_level && ['N5', 'N4', 'N3', 'N2', 'N1'].includes(jlpt_level)) {
    params.push(jlpt_level);
    updates.push(`jlpt_level = $${params.length}`);
  }

  if (daily_goal_words !== undefined) {
    const goal = Math.max(1, Math.min(100, Number(daily_goal_words) || 10));
    params.push(goal);
    updates.push(`daily_goal_words = $${params.length}`);
  }

  if (typeof avatar === 'string' && ['default_avatar.png', '/images/avatar-fuji.svg', '/images/avatar-sakura.svg', '/images/avatar-wave.svg'].includes(avatar)) {
    params.push(avatar.trim());
    updates.push(`avatar = $${params.length}`);
  }

  if (updates.length > 0) {
    params.push(userId);
    await db.query(`UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${params.length}`, params);
  }

  const { rows: users } = await db.query(
    'SELECT id, username, email, role, jlpt_level, xp, streak, avatar, daily_goal_words, created_at FROM users WHERE id = $1',
    [userId]
  );
  if (!users.length) throw Object.assign(new Error('Tài khoản không còn tồn tại.'), { statusCode: 404 });
  return users[0];
};

export const changePasswordService = async (userId, { currentPassword, newPassword }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  if (!currentPassword || !newPassword) {
    const err = new Error('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.');
    err.statusCode = 400;
    throw err;
  }

  if (typeof newPassword !== 'string' || typeof currentPassword !== 'string' || newPassword.length < 6 || Buffer.byteLength(newPassword) > 72) {
    const err = new Error('Mật khẩu mới phải có tối thiểu 6 ký tự.');
    err.statusCode = 400;
    throw err;
  }

  const { rows: users } = await db.query('SELECT password_hash FROM users WHERE id = $1 LIMIT 1', [userId]);
  if (users.length === 0) {
    const err = new Error('Không tìm thấy người dùng.');
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await bcrypt.compare(currentPassword, users[0].password_hash);
  if (!isMatch) {
    const err = new Error('Mật khẩu hiện tại không chính xác.');
    err.statusCode = 400;
    throw err;
  }

  const salt = await bcrypt.genSalt(10);
  const newHash = await bcrypt.hash(newPassword, salt);
  await db.query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [newHash, userId]);

  return { success: true, message: 'Đổi mật khẩu thành công!' };
};

export const getUserStatsService = async (userId) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: notebookStats } = await db.query(`
    SELECT
      COUNT(*) as total_saved,
      COALESCE(SUM(CASE WHEN status = 'memorized' THEN 1 ELSE 0 END), 0) as memorized_count,
      COALESCE(SUM(CASE WHEN status = 'learning' THEN 1 ELSE 0 END), 0) as learning_count
    FROM user_notebook
    WHERE user_id = $1
  `, [userId]);

  const { rows: achievements } = await db.query(`
    SELECT COUNT(*) as unlocked_count FROM user_achievements WHERE user_id = $1
  `, [userId]);

  const { rows: users } = await db.query(`
    SELECT xp, streak, jlpt_level, daily_goal_words FROM users WHERE id = $1
  `, [userId]);

  return {
    notebook: {
      total: notebookStats[0]?.total_saved || 0,
      memorized: notebookStats[0]?.memorized_count || 0,
      learning: notebookStats[0]?.learning_count || 0
    },
    achievements: {
      unlocked: achievements[0]?.unlocked_count || 0
    },
    user: users[0] || null
  };
};
