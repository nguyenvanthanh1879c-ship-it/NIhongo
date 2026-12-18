import jwt from 'jsonwebtoken';
import { getDb } from '../config/db.js';
import { JWT_SECRET } from '../config/jwt.js';

/**
 * Middleware xác thực token JWT người dùng
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Vui lòng đăng nhập để tiếp tục.'
    });
  }

  jwt.verify(token, JWT_SECRET, async (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Phiên làm việc đã hết hạn hoặc token không hợp lệ.'
      });
    }
    try {
      const db = getDb();
      if (!db) {
        return res.status(503).json({ success: false, message: 'Cơ sở dữ liệu đang ngoại tuyến.' });
      }
      const { rows } = await db.query('SELECT id, username, email, role FROM users WHERE id = $1', [user.id]);
      if (!rows.length) {
        return res.status(401).json({ success: false, message: 'Tài khoản không còn tồn tại.' });
      }
      req.user = rows[0];
      next();
    } catch (e) {
      next(e);
    }
  });
};
