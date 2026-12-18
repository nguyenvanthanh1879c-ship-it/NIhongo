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
    const { lesson_id, answers, activity_type, score, correct_count, total_questions } = req.body;
    const type = activity_type || 'grammar';

    let result;
    if (type === 'grammar' || lesson_id !== undefined) {
      if (!lesson_id) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp lesson_id.'
        });
      }

      result = await questService.submitExerciseAnswersService({
        userId: req.user.id,
        lessonId: Number(lesson_id),
        answers,
        activityType: type
      });
    } else {
      result = await questService.submitActivitySessionService({
        userId: req.user.id,
        activityType: type,
        score,
        correctCount: correct_count,
        totalQuestions: total_questions
      });
    }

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
