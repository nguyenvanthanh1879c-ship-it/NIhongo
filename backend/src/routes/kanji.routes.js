import express from 'express';
import { getKanjiList, getKanjiDetail } from '../controllers/kanji.controller.js';

const router = express.Router();

router.get('/', getKanjiList);
router.get('/:id', getKanjiDetail);

export default router;
