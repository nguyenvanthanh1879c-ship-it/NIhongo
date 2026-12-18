import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../config/db.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/jwt.js';
import { checkAndUnlockAchievements } from './achievement.service.js';

export const registerUser = async ({ username, email, password, jlpt_level = 'N5' }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: existing } = await db.query(
    'SELECT id, username, email FROM users WHERE username = $1 OR email = $2 LIMIT 1',
    [username, email]
  );

  if (existing.length > 0) {
    if (existing[0].username === username) {
      const err = new Error('Tên đăng nhập này đã được sử dụng.');
      err.statusCode = 400;
      throw err;
    }
    const err = new Error('Địa chỉ email này đã được đăng ký.');
    err.statusCode = 400;
    throw err;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const client = await db.connect();
  let userId;
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `INSERT INTO users (username, email, password_hash, role, jlpt_level, xp, streak, last_active_date)
       VALUES ($1, $2, $3, 'user', $4, 50, 1, CURRENT_DATE)
       RETURNING id`,
      [username, email, passwordHash, jlpt_level]
    );
    userId = result.rows[0].id;

    await client.query(
      `INSERT INTO user_achievements (user_id, achievement_id)
       SELECT $1, id FROM achievements WHERE code = 'FIRST_STEP'
       ON CONFLICT (user_id, achievement_id) DO NOTHING`,
      [userId]
    );
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }

  const token = jwt.sign(
    { id: userId, username, email, role: 'user' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    token,
    user: {
      id: userId,
      username,
      email,
      role: 'user',
      jlpt_level,
      daily_goal_words: 10,
      xp: 50,
      created_at: new Date().toISOString(),
      streak: 1
    }
  };
};

export const loginUser = async ({ username, email, emailOrUsername, password }) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const identifier = (emailOrUsername || username || email || '').trim();

  const { rows: users } = await db.query(
    'SELECT *, (CURRENT_DATE - last_active_date) AS days_since_active FROM users WHERE username = $1 OR email = $2 LIMIT 1',
    [identifier, identifier]
  );

  if (users.length === 0) {
    const err = new Error('Tài khoản hoặc mật khẩu không chính xác.');
    err.statusCode = 401;
    throw err;
  }

  const user = users[0];
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    const err = new Error('Tài khoản hoặc mật khẩu không chính xác.');
    err.statusCode = 401;
    throw err;
  }

  // Cập nhật streak đồng bộ theo CURRENT_DATE của PostgreSQL (Supabase)
  let currentStreak = user.streak || 1;
  const diffDays = user.days_since_active;
  if (diffDays === null || diffDays === undefined) {
    await db.query('UPDATE users SET last_active_date = CURRENT_DATE WHERE id = $1', [user.id]);
  } else if (diffDays === 1) {
    currentStreak += 1;
    await db.query('UPDATE users SET streak = $1, last_active_date = CURRENT_DATE WHERE id = $2', [currentStreak, user.id]);
  } else if (diffDays > 1) {
    currentStreak = 1;
    await db.query('UPDATE users SET streak = 1, last_active_date = CURRENT_DATE WHERE id = $1', [user.id]);
  }

  // Tự động kiểm tra mở khóa huy hiệu (ví dụ STREAK_3 khi streak >= 3)
  await checkAndUnlockAchievements(user.id).catch(() => {});

  const token = jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      jlpt_level: user.jlpt_level,
      xp: user.xp,
      streak: currentStreak,
      avatar: user.avatar,
      daily_goal_words: user.daily_goal_words,
      created_at: user.created_at
    }
  };
};

export const getMeProfile = async (userId) => {
  const db = getDb();
  if (!db) throw new Error('Cơ sở dữ liệu đang ngoại tuyến.');

  const { rows: users } = await db.query(
    'SELECT id, username, email, role, jlpt_level, xp, streak, last_active_date, avatar, daily_goal_words, created_at FROM users WHERE id = $1',
    [userId]
  );

  if (users.length === 0) {
    const err = new Error('Không tìm thấy người dùng.');
    err.statusCode = 404;
    throw err;
  }

  return users[0];
};
