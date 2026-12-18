import express from 'express';
import { searchVocabulary, getWordDetail, getTopics } from '../controllers/dict.controller.js';
import { validateDictSearch } from '../validations/dict.validation.js';

const router = express.Router();

router.get('/words', validateDictSearch, searchVocabulary);
router.get('/words/:id', getWordDetail);
router.get('/topics', getTopics);

export default router;
