import express from 'express';
import { getDailyQuests, submitQuiz, getLeaderboard } from '../controllers/quest.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateQuestSubmit } from '../validations/quest.validation.js';

const router = express.Router();

// Bảng xếp hạng công khai
router.get('/leaderboard', getLeaderboard);

// Các thao tác yêu cầu đăng nhập
router.get('/daily', authenticateToken, getDailyQuests);
router.post('/submit', authenticateToken, validateQuestSubmit, submitQuiz);

export default router;
