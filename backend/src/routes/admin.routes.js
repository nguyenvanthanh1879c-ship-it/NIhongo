import express from 'express';
import { searchVocabulary } from '../controllers/dict.controller.js';
import { getKanjiList } from '../controllers/kanji.controller.js';
import {
  getAdminStats,
  createVocabulary,
  bulkImportVocabulary,
  updateVocabulary,
  deleteVocabulary,
  createKanji,
  bulkImportKanji,
  updateKanji,
  deleteKanji,
  getAdminUsers,
  updateAdminUser,
  deleteAdminUser
} from '../controllers/admin.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

const router = express.Router();

// Tất cả route admin yêu cầu xác thực JWT + quyền Admin (RBAC)
router.use(authenticateToken, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/vocabulary', searchVocabulary);
router.get('/kanji', getKanjiList);

router.post('/vocabulary/import', bulkImportVocabulary);
router.post('/vocabulary', createVocabulary);
router.put('/vocabulary/:id', updateVocabulary);
router.delete('/vocabulary/:id', deleteVocabulary);

router.post('/kanji/import', bulkImportKanji);
router.post('/kanji', createKanji);
router.put('/kanji/:id', updateKanji);
router.delete('/kanji/:id', deleteKanji);

// Quản trị học viên
router.get('/users', getAdminUsers);
router.put('/users/:id', updateAdminUser);
router.delete('/users/:id', deleteAdminUser);

export default router;
