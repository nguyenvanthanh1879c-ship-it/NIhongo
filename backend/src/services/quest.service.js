import { getDb } from '../config/db.js';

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

  const perfectSessions = perfectCount[0]?.count || 0;

  const quests = [
    {
      id: 'quest_study_daily',
      title: 'Học tập kiên trì',
      description: 'Hoàn thành ít nhất 1 bài tập trắc nghiệm hoặc phiên ôn tập trong ngày.',
      target: 1,
      current: sessionCount[0]?.count || 0,
      xp_reward: 30,
      completed: (sessionCount[0]?.count || 0) >= 1
    },
    {
      id: 'quest_notebook_save',
      title: 'Nhà sưu tầm từ vựng',
      description: 'Lưu ít nhất 2 từ vựng mới vào sổ tay hôm nay.',
      target: 2,
      current: notebookCount[0]?.count || 0,
      xp_reward: 20,
      completed: (notebookCount[0]?.count || 0) >= 2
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
 * Cơ chế Anti-Cheat: Chấm điểm bài tập & tính XP hoàn toàn tại Server
 */
export const submitExerciseAnswersService = async ({ userId, lessonId, answers = {}, activityType = 'grammar' }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  // Lấy đáp án chuẩn xác từ database (Client không thể can thiệp)
  const { rows: exercises } = await db.query(
    'SELECT id, correct_option, explanation FROM grammar_exercises WHERE lesson_id = $1',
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

  // 2. Cập nhật XP và Streak an toàn cho người dùng
  await db.query(
    'UPDATE users SET xp = xp + $1 WHERE id = $2',
    [xpEarned, userId]
  );

  // 3. Kiểm tra và mở khóa huy hiệu tự động nếu đủ điều kiện
  if (scorePercent === 100) {
    await db.query(
      'INSERT INTO user_achievements (user_id, achievement_id) VALUES ($1, 1) ON CONFLICT (user_id, achievement_id) DO NOTHING',
      [userId]
    );
  }

  const { rows: userRow } = await db.query('SELECT xp, streak FROM users WHERE id = $1', [userId]);

  return {
    total_questions: exercises.length,
    correct_count: correctCount,
    score_percent: scorePercent,
    xp_earned: xpEarned,
    new_total_xp: userRow[0]?.xp || 0,
    streak: userRow[0]?.streak || 1,
    details: results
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
