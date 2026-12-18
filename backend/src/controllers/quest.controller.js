import * as questService from '../services/quest.service.js';

export const getDailyQuests = async (req, res, next) => {
  try {
    const quests = await questService.getDailyQuestsService(req.user.id);
    return res.json({
      success: true,
      data: quests
    });
  } catch (error) {
    next(error);
  }
};

export const submitQuiz = async (req, res, next) => {
  try {
    const { lesson_id, answers, activity_type } = req.body;

    if (!lesson_id) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp lesson_id.'
      });
    }

    const result = await questService.submitExerciseAnswersService({
      userId: req.user.id,
      lessonId: Number(lesson_id),
      answers,
      activityType: activity_type || 'grammar'
    });

    return res.json({
      success: true,
      message: `Hoàn thành bài tập! Bạn nhận được +${result.xp_earned} XP.`,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const getLeaderboard = async (req, res, next) => {
  try {
    const limit = req.query.limit || 10;
    const leaderboard = await questService.getLeaderboardService(limit);
    return res.json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    next(error);
  }
};
