import express from 'express';
import {
  addXp,
  getNotebook,
  saveToNotebook,
  removeFromNotebook,
  getAchievements,
  updateProfile,
  changePassword,
  getUserStats
} from '../controllers/user.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { xpRateLimiter } from '../middlewares/rateLimit.middleware.js';

const router = express.Router();

router.use(authenticateToken); // Toàn bộ route người dùng yêu cầu đăng nhập

router.post('/xp', xpRateLimiter, addXp);
router.get('/notebook', getNotebook);
router.post('/notebook', saveToNotebook);
router.delete('/notebook/:id', removeFromNotebook);
router.get('/achievements', getAchievements);

// Quản lý hồ sơ cá nhân & bảo mật
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.get('/stats', getUserStats);

export default router;
