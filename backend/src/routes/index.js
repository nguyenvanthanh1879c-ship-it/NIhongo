import express from 'express';
import authRoutes from './auth.routes.js';
import dictRoutes from './dict.routes.js';
import kanjiRoutes from './kanji.routes.js';
import grammarRoutes from './grammar.routes.js';
import userRoutes from './user.routes.js';
import questRoutes from './quest.routes.js';
import adminRoutes from './admin.routes.js';
import { testConnection } from '../config/db.js';

const router = express.Router();

// Health Check
router.get('/health', async (req, res) => {
  const isDbConnected = await testConnection();
  return res.json({
    status: 'ok',
    app: 'Nihongo Quest Modular API',
    databaseConnected: isDbConnected,
    timestamp: new Date().toISOString()
  });
});

// Modular Routes
router.use('/auth', authRoutes);
router.use('/dictionary', dictRoutes);
router.use('/dict', dictRoutes); // Alias
router.use('/kanji', kanjiRoutes);
router.use('/grammar', grammarRoutes);
router.use('/user', userRoutes);
router.use('/users', userRoutes); // Alias
router.use('/quests', questRoutes);
router.use('/quest', questRoutes); // Alias
router.use('/admin', adminRoutes);

export default router;
