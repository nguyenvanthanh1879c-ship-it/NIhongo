import { getDb } from '../config/db.js';

/**
 * Xác định danh sách mã huy hiệu đủ điều kiện mở khóa dựa trên thống kê hiện tại
 */
export const evaluateEligibleAchievements = ({
  streak = 0,
  totalSessions = 0,
  notebookTotal = 0,
  kanjiNotebookCount = 0,
  kanjiMasterSessions = 0,
  survivorHighScoreSessions = 0
}) => {
  const eligible = [];

  if (totalSessions >= 1) {
    eligible.push('FIRST_STEP');
  }
  if (streak >= 3) {
    eligible.push('STREAK_3');
  }
  if (notebookTotal >= 10) {
    eligible.push('VOCAB_MASTER_10');
  }
  if (kanjiNotebookCount >= 5 || kanjiMasterSessions >= 1) {
    eligible.push('KANJI_HERO');
  }
  if (survivorHighScoreSessions >= 1) {
    eligible.push('SURVIVOR_60');
  }

  return eligible;
};

/**
 * Kiểm tra và tự động mở khóa tất cả huy hiệu đủ điều kiện cho người dùng
 */
export const checkAndUnlockAchievements = async (userId) => {
  const db = getDb();
  if (!db || !userId) return [];

  const [userRes, notebookRes, sessionRes] = await Promise.all([
    db.query('SELECT streak FROM users WHERE id = $1 LIMIT 1', [userId]),
    db.query(
      `SELECT
        COUNT(*)::int AS total_count,
        COALESCE(SUM(CASE WHEN item_type = 'kanji' THEN 1 ELSE 0 END), 0)::int AS kanji_count
       FROM user_notebook
       WHERE user_id = $1`,
      [userId]
    ),
    db.query(
      `SELECT
        COUNT(*)::int AS total_sessions,
        COALESCE(SUM(CASE WHEN activity_type = 'kanji_challenge' AND score >= 80 THEN 1 ELSE 0 END), 0)::int AS kanji_master_sessions,
        COALESCE(SUM(CASE WHEN activity_type = 'survival_60s' AND score > 100 THEN 1 ELSE 0 END), 0)::int AS survivor_high_sessions
       FROM study_sessions
       WHERE user_id = $1`,
      [userId]
    )
  ]);

  const eligibleCodes = evaluateEligibleAchievements({
    streak: Number(userRes.rows[0]?.streak || 0),
    totalSessions: Number(sessionRes.rows[0]?.total_sessions || 0),
    notebookTotal: Number(notebookRes.rows[0]?.total_count || 0),
    kanjiNotebookCount: Number(notebookRes.rows[0]?.kanji_count || 0),
    kanjiMasterSessions: Number(sessionRes.rows[0]?.kanji_master_sessions || 0),
    survivorHighScoreSessions: Number(sessionRes.rows[0]?.survivor_high_sessions || 0)
  });

  if (eligibleCodes.length === 0) return [];

  const { rows: unlocked } = await db.query(
    `INSERT INTO user_achievements (user_id, achievement_id)
     SELECT $1, a.id
     FROM achievements a
     WHERE a.code = ANY($2::text[])
     ON CONFLICT (user_id, achievement_id) DO NOTHING
     RETURNING achievement_id`,
    [userId, eligibleCodes]
  );

  if (unlocked.length === 0) return [];

  const unlockedIds = unlocked.map((r) => r.achievement_id);
  const { rows: details } = await db.query(
    'SELECT id, code, title, xp_reward FROM achievements WHERE id = ANY($1::int[])',
    [unlockedIds]
  );

  return details;
};
