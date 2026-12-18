import * as grammarService from '../services/grammar.service.js';

export const getGrammarList = async (req, res, next) => {
  try {
    const lessons = await grammarService.getGrammarListService(req.query);
    return res.json({
      success: true,
      data: lessons,
      count: lessons.length
    });
  } catch (error) {
    next(error);
  }
};

export const getGrammarDetail = async (req, res, next) => {
  try {
    const lesson = await grammarService.getGrammarDetailService(req.params.id);
    return res.json({
      success: true,
      data: lesson
    });
  } catch (error) {
    next(error);
  }
};
