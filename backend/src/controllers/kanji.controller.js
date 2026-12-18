import * as kanjiService from '../services/kanji.service.js';

export const getKanjiList = async (req, res, next) => {
  try {
    const result = await kanjiService.getKanjiListService(req.query);
    return res.json({
      success: true,
      data: result.items,
      count: result.count,
      total: result.total
    });
  } catch (error) {
    next(error);
  }
};

export const getKanjiDetail = async (req, res, next) => {
  try {
    const kanji = await kanjiService.getKanjiDetailService(req.params.id);
    return res.json({
      success: true,
      data: kanji
    });
  } catch (error) {
    next(error);
  }
};
