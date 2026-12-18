import * as dictService from '../services/dict.service.js';

export const searchVocabulary = async (req, res, next) => {
  try {
    const result = await dictService.searchVocabularyService(req.query);
    return res.json({
      success: true,
      data: result.items,
      count: result.count,
      total: result.total,
      page: result.page,
      limit: result.limit
    });
  } catch (error) {
    next(error);
  }
};

export const getWordDetail = async (req, res, next) => {
  try {
    const word = await dictService.getWordDetailService(req.params.id);
    return res.json({
      success: true,
      data: word
    });
  } catch (error) {
    next(error);
  }
};

export const getTopics = async (req, res, next) => {
  try {
    const topics = await dictService.getTopicsService();
    return res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    next(error);
  }
};
