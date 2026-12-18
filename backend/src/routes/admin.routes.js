import express from 'express';
import {searchVocabulary} from '../controllers/dict.controller.js';
import {getKanjiList} from '../controllers/kanji.controller.js';
import { 
  getAdminStats, 
  createVocabulary, 
  updateVocabulary, 
  deleteVocabulary, 
  createKanji, updateKanji, 
  deleteKanji 
} from '../controllers/admin.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = express.Router();

// Tất cả route admin yêu cầu xác thực JWT + quyền Admin (RBAC)
router.use(authenticateToken, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/vocabulary',searchVocabulary);
router.get('/kanji',getKanjiList);

router.post('/vocabulary', createVocabulary);
router.put('/vocabulary/:id', updateVocabulary);
router.delete('/vocabulary/:id', deleteVocabulary);

router.post('/kanji', createKanji);
router.put('/kanji/:id',updateKanji);
router.delete('/kanji/:id', deleteKanji);

export default router;
