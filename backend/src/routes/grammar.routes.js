import express from 'express';
import { getGrammarList, getGrammarDetail } from '../controllers/grammar.controller.js';

const router = express.Router();

router.get('/', getGrammarList);
router.get('/:id', getGrammarDetail);

export default router;
