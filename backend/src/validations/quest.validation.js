/**
 * Kiểm tra dữ liệu nộp bài tập / làm Quest
 */
export const validateQuestSubmit = (req, res, next) => {
  const { activity_type, answers, lesson_id } = req.body;

  const validActivities = [
    'flashcard', 'quiz', 'match_pairs', 'audio_quiz', 
    'kana_input', 'sentence_order', 'kanji_challenge', 
    'survival_60s', 'grammar'
  ];

  if (!activity_type || !validActivities.includes(activity_type)) {
    return res.status(400).json({
      success: false,
      message: 'Loại bài tập (activity_type) không hợp lệ.'
    });
  }

  if (activity_type === 'grammar' || lesson_id !== undefined) {
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Dữ liệu câu trả lời (answers) không hợp lệ.'
      });
    }
  }

  next();
};
