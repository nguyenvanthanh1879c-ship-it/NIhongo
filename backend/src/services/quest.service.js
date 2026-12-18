import { getDb } from '../config/db.js';
import { checkAndUnlockAchievements } from './achievement.service.js';

/**
 * Lấy danh sách nhiệm vụ hàng ngày (Daily Quests)
 */
export const getDailyQuestsService = async (userId) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  // Đếm các hoạt động trong ngày của user
  const { rows: sessionCount } = await db.query(
    'SELECT COUNT(*) as count FROM study_sessions WHERE user_id = $1 AND created_at::date = CURRENT_DATE',
    [userId]
  );

  const { rows: notebookCount } = await db.query(
    'SELECT COUNT(*) as count FROM user_notebook WHERE user_id = $1 AND created_at::date = CURRENT_DATE',
    [userId]
  );

  const { rows: perfectCount } = await db.query(
    'SELECT COUNT(*) as count FROM study_sessions WHERE user_id = $1 AND score = 100 AND created_at::date = CURRENT_DATE',
    [userId]
  );

  const sessionsToday = Number(sessionCount[0]?.count || 0);
  const notebookToday = Number(notebookCount[0]?.count || 0);
  const perfectSessions = Number(perfectCount[0]?.count || 0);

  const quests = [
    {
      id: 'quest_study_daily',
      title: 'Học tập kiên trì',
      description: 'Hoàn thành ít nhất 1 bài tập trắc nghiệm hoặc phiên ôn tập trong ngày.',
      target: 1,
      current: Math.min(sessionsToday, 1),
      xp_reward: 30,
      completed: sessionsToday >= 1
    },
    {
      id: 'quest_notebook_save',
      title: 'Nhà sưu tầm từ vựng',
      description: 'Lưu ít nhất 2 từ vựng mới vào sổ tay hôm nay.',
      target: 2,
      current: Math.min(notebookToday, 2),
      xp_reward: 20,
      completed: notebookToday >= 2
    },
    {
      id: 'quest_accuracy_master',
      title: 'Chiến binh xuất sắc',
      description: 'Đạt điểm tuyệt đối trong một bài kiểm tra ngữ pháp hoặc từ vựng.',
      target: 1,
      current: Math.min(perfectSessions, 1),
      xp_reward: 50,
      completed: perfectSessions >= 1
    }
  ];

  return quests;
};

/**
 * Cơ chế Anti-Cheat: Chấm điểm bài tập ngữ pháp & tính XP hoàn toàn tại Server
 */
export const submitExerciseAnswersService = async ({ userId, lessonId, answers = {}, activityType = 'grammar' }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  // Lấy đáp án chuẩn xác từ database (Client không thể can thiệp)
  const { rows: exercises } = await db.query(
    'SELECT id, correct_option, explanation FROM grammar_exercises WHERE lesson_id = $1 ORDER BY id ASC',
    [lessonId]
  );

  if (exercises.length === 0) {
    const err = new Error('Không có bài tập nào thuộc bài học này.');
    err.statusCode = 404;
    throw err;
  }

  let correctCount = 0;
  const results = [];

  for (const ex of exercises) {
    const userSelected = (answers[ex.id] || answers[String(ex.id)] || '').toUpperCase().trim();
    const isCorrect = userSelected === ex.correct_option.toUpperCase().trim();

    if (isCorrect) {
      correctCount += 1;
    }

    results.push({
      exercise_id: ex.id,
      user_answer: userSelected,
      correct_answer: ex.correct_option,
      is_correct: isCorrect,
      explanation: ex.explanation
    });
  }

  // TÍNH TOÁN ĐIỂM VÀ XP TẠI SERVER (15 XP / câu đúng, tối thiểu 10 XP khích lệ nếu có làm bài)
  const scorePercent = Math.round((correctCount / exercises.length) * 100);
  const rawXp = correctCount * 15 + (scorePercent >= 80 ? 25 : 0);
  const xpEarned = Math.min(Math.max(rawXp, 10), 150);

  // 1. Ghi nhận phiên học tập vào study_sessions
  await db.query(
    'INSERT INTO study_sessions (user_id, activity_type, score, xp_earned) VALUES ($1, $2, $3, $4)',
    [userId, activityType, scorePercent, xpEarned]
  );

  // 2. Cập nhật XP an toàn cho người dùng
  await db.query(
    'UPDATE users SET xp = xp + $1 WHERE id = $2',
    [xpEarned, userId]
  );

  // 3. Kiểm tra và mở khóa huy hiệu tự động nếu đủ điều kiện
  const unlockedAchievements = await checkAndUnlockAchievements(userId).catch(() => []);

  const { rows: userRow } = await db.query('SELECT xp, streak FROM users WHERE id = $1', [userId]);

  return {
    total_questions: exercises.length,
    correct_count: correctCount,
    score_percent: scorePercent,
    xp_earned: xpEarned,
    new_total_xp: userRow[0]?.xp || 0,
    streak: userRow[0]?.streak || 1,
    unlocked_achievements: unlockedAchievements,
    details: results
  };
};

/**
 * Ghi nhận phiên học / mini-game (Flashcard, Quiz, Match Pairs, Listening, Kana, Sentence, Kanji, Survival 60s)
 */
export const submitActivitySessionService = async ({
  userId,
  activityType,
  score = 0,
  correctCount = 0,
  totalQuestions = 0
}) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const safeTotal = Math.max(0, Math.min(Math.floor(Number(totalQuestions) || 0), 200));
  const safeCorrect = Math.max(0, Math.min(Math.floor(Number(correctCount) || 0), safeTotal || 200));

  let storedScore;
  let rawXp;

  if (activityType === 'survival_60s') {
    // Survival lưu điểm trực tiếp (ví dụ: số câu đúng * 10, tối đa 500) để so sánh với huy hiệu SURVIVOR_60 (> 100 điểm)
    storedScore = Math.max(0, Math.min(Math.floor(Number(score) || safeCorrect * 10), 500));
    rawXp = storedScore;
  } else {
    storedScore = safeTotal > 0
      ? Math.round((safeCorrect / safeTotal) * 100)
      : Math.max(0, Math.min(Math.floor(Number(score) || 0), 100));
    rawXp = safeTotal > 0
      ? safeCorrect * 15 + (storedScore >= 80 ? 25 : 0)
      : Math.round(storedScore * 0.8) + 20;
  }

  const xpEarned = Math.min(Math.max(rawXp, 10), 150);

  await db.query(
    'INSERT INTO study_sessions (user_id, activity_type, score, xp_earned) VALUES ($1, $2, $3, $4)',
    [userId, activityType, storedScore, xpEarned]
  );

  await db.query(
    'UPDATE users SET xp = xp + $1 WHERE id = $2',
    [xpEarned, userId]
  );

  const unlockedAchievements = await checkAndUnlockAchievements(userId).catch(() => []);
  const { rows: userRow } = await db.query('SELECT xp, streak FROM users WHERE id = $1', [userId]);

  return {
    activity_type: activityType,
    total_questions: safeTotal,
    correct_count: safeCorrect,
    score_percent: storedScore,
    xp_earned: xpEarned,
    new_total_xp: userRow[0]?.xp || 0,
    streak: userRow[0]?.streak || 1,
    unlocked_achievements: unlockedAchievements
  };
};

/**
 * Lấy bảng xếp hạng điểm kinh nghiệm (Leaderboard)
 */
export const getLeaderboardService = async (limit = 10) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const safeLimit = Math.min(Math.max(Math.floor(Number(limit) || 10), 1), 100);
  const { rows: topUsers } = await db.query(
    'SELECT id, username, role, jlpt_level, xp, streak, avatar FROM users ORDER BY xp DESC LIMIT $1',
    [safeLimit]
  );

  return topUsers;
};
