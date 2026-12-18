import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { GrammarLesson, JLPTLevel } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useGamification } from '../context/GamificationContext';
import { useStudy } from '../context/StudyContext';
import { useToast } from '../context/ToastContext';

interface ExerciseFeedback {
  is_correct: boolean;
  correct_answer: string;
  explanation?: string;
}

export const GrammarPage: React.FC = () => {
  const [lessons, setLessons] = useState<GrammarLesson[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel>('N5');
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [submittedExercises, setSubmittedExercises] = useState<Record<number, boolean>>({});
  const [exerciseResults, setExerciseResults] = useState<Record<number, ExerciseFeedback>>({});
  const [submitting, setSubmitting] = useState(false);

  const { openAuthModal } = useAuth();
  const { gainXp, applyServerXp, refreshDailyQuests, refreshAchievements, triggerCelebration } = useGamification();
  const { showToast } = useToast();
  const { record } = useStudy();

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLessons([]);
    setSelectedAnswers({});
    setSubmittedExercises({});
    setExerciseResults({});
    api.grammar.getList(selectedLevel).then(items => {
      if (!active) return;
      setLessons(items);
      setActiveLessonId(items[0]?.id ?? 0);
    }).catch(() => { if (active) setLessons([]); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [selectedLevel]);
  const activeLesson = lessons.find(l => l.id === activeLessonId) || lessons[0];

  const handleSelectOption = (exerciseIdx: number, option: string) => {
    if (submittedExercises[exerciseIdx]) return;
    setSelectedAnswers(prev => ({ ...prev, [exerciseIdx]: option }));
  };

  const handleSubmitLessonExercises = async () => {
    if (!activeLesson?.exercises?.length || submitting) return;
    const exercises = activeLesson.exercises;

    const allAnswered = exercises.every((_, idx) => Boolean(selectedAnswers[idx]));
    if (!allAnswered) {
      showToast('Vui lòng chọn đáp án cho tất cả câu hỏi trước khi nộp bài!', 'info');
      return;
    }

    const hasToken = Boolean(localStorage.getItem('nihongo_quest_token'));
    const hasServerIds = exercises.every(ex => typeof ex.id === 'number');

    // Chấm điểm Anti-Cheat phía Server qua POST /api/quests/submit khi đã đăng nhập
    if (hasToken && hasServerIds) {
      setSubmitting(true);
      try {
        const payloadAnswers: Record<number, string> = {};
        exercises.forEach((ex, idx) => {
          if (typeof ex.id === 'number') {
            payloadAnswers[ex.id] = selectedAnswers[idx];
          }
        });

        const result = await api.quests.submitGrammar(activeLesson.id, payloadAnswers);
        const nextSubmitted: Record<number, boolean> = {};
        const nextResults: Record<number, ExerciseFeedback> = {};

        exercises.forEach((ex, idx) => {
          nextSubmitted[idx] = true;
          const detail = result.details?.find(d => d.exercise_id === ex.id);
          if (detail) {
            nextResults[idx] = {
              is_correct: detail.is_correct,
              correct_answer: detail.correct_answer,
              explanation: detail.explanation
            };
          }
        });

        setSubmittedExercises(nextSubmitted);
        setExerciseResults(nextResults);
        record({
          kind: 'grammar',
          title: `Ngữ pháp: ${activeLesson.title || selectedLevel}`,
          correct: result.correct_count,
          total: result.total_questions
        });

        if (result.score_percent >= 80) {
          triggerCelebration();
        }
        applyServerXp(
          result.new_total_xp,
          result.xp_earned,
          `Hoàn thành bài tập ngữ pháp (${result.correct_count}/${result.total_questions} câu đúng)`,
          result.streak
        );
        if (result.unlocked_achievements && result.unlocked_achievements.length > 0) {
          result.unlocked_achievements.forEach(a => {
            showToast(`Mở khóa huy hiệu mới: ${a.title}!`, 'success');
          });
        }
        void refreshDailyQuests();
        void refreshAchievements();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể nộp bài kiểm tra lúc này.', 'error');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Khách chưa đăng nhập nhưng server đã ẩn correct_option -> yêu cầu đăng nhập để chấm điểm
    const canGradeLocally = exercises.every(ex => Boolean(ex.correct_option));
    if (!canGradeLocally) {
      showToast('Vui lòng đăng nhập để nộp bài và chấm điểm ngữ pháp!', 'info');
      openAuthModal('login');
      return;
    }

    // Chế độ khách / offline với dữ liệu mẫu
    let correctCount = 0;
    const nextSubmitted: Record<number, boolean> = {};
    const nextResults: Record<number, ExerciseFeedback> = {};
    exercises.forEach((ex, idx) => {
      const userChoice = selectedAnswers[idx];
      const correctOption = ex.correct_option || '';
      const isCorrect = userChoice === correctOption;
      if (isCorrect) correctCount += 1;
      nextSubmitted[idx] = true;
      nextResults[idx] = {
        is_correct: isCorrect,
        correct_answer: correctOption,
        explanation: ex.explanation
      };
    });

    setSubmittedExercises(nextSubmitted);
    setExerciseResults(nextResults);
    record({
      kind: 'grammar',
      title: `Ngữ pháp: ${activeLesson.title || selectedLevel}`,
      correct: correctCount,
      total: exercises.length
    });

    if (correctCount > 0) {
      triggerCelebration();
      gainXp(correctCount * 20, `Hoàn thành bài tập ngữ pháp (${correctCount}/${exercises.length} câu đúng)`);
    } else {
      showToast('Chưa chính xác, hãy đọc kỹ phần giải thích nhé!', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Tiêu đề */}
      <div>
        
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
          Ngữ pháp JLPT
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Chọn cấp độ có bài học, xem ví dụ thực tế và làm bài kiểm tra tức thì.
        </p>
      </div>

      {/* Tabs cấp độ JLPT */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {(['N5', 'N4', 'N3', 'N2', 'N1'] as const).map(lvl => (
          <button
            key={lvl}
            onClick={() => setSelectedLevel(lvl)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              selectedLevel === lvl
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Bố cục 2 cột: Danh sách bài & Nội dung bài học */}
      {loading ? <p role="status" className="nq-panel">Đang tải bài học...</p> : !activeLesson ? <p className="nq-panel">Chưa có bài học cho cấp độ {selectedLevel}. Hãy chọn cấp độ khác.</p> : <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Cột trái: Danh sách bài học */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            DANH SÁCH BÀI HỌC ({selectedLevel})
          </span>
          {lessons.map(lesson => (
            <button
              key={lesson.id}
              onClick={() => {
                setActiveLessonId(lesson.id);
                setSelectedAnswers({});
                setSubmittedExercises({});
                setExerciseResults({});
              }}
              className={`w-full p-4 rounded-2xl border text-left transition-all ${
                activeLessonId === lesson.id
                  ? 'bg-purple-50 border-purple-300 text-purple-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="text-xs font-bold text-purple-600 block mb-1">
                Bài {lesson.order_num} • {lesson.jlpt_level}
              </span>
              <h4 className="font-bold text-sm leading-snug">{lesson.title}</h4>
              <p className="text-xs text-slate-500 mt-1 font-mono line-clamp-1">
                {lesson.structure}
              </p>
            </button>
          ))}
        </div>

        {/* Cột phải: Nội dung bài học chi tiết */}
        <div className="md:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
          {/* Header bài */}
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-700">
              {activeLesson.jlpt_level} • Bài {activeLesson.order_num}
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-2">{activeLesson.title}</h3>
          </div>

          {/* Cấu trúc câu */}
          <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-100">
            <span className="text-xs font-bold text-purple-700 uppercase tracking-wider block mb-1">
              CẤU TRÚC NGỮ PHÁP:
            </span>
            <span className="text-base font-extrabold text-slate-900 font-mono">
              {activeLesson.structure}
            </span>
          </div>

          {/* Giải thích chi tiết */}
          <div>
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">
              Ý NGHĨA & CÁCH DÙNG:
            </h4>
            <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
              {activeLesson.explanation}
            </p>
            {activeLesson.notes && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                💡 <strong>Lưu ý:</strong> {activeLesson.notes}
              </div>
            )}
          </div>

          {/* Các câu ví dụ */}
          <div>
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
              CÂU VÍ DỤ THỰC TẾ:
            </h4>
            <div className="space-y-3">
              {activeLesson.examples.map((ex, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-1">
                  <p className="text-slate-900 font-bold text-base">{ex.japanese}</p>
                  {ex.romaji && <p className="text-xs text-slate-400 font-mono">{ex.romaji}</p>}
                  <p className="text-slate-600 text-sm font-medium">👉 {ex.vietnamese}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bài tập củng cố tương tác */}
          {activeLesson.exercises && activeLesson.exercises.length > 0 && (
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" /> BÀI TẬP CỦNG CỐ KIẾN THỨC:
              </h4>

              {activeLesson.exercises.map((quiz, qIdx) => {
                const userChoice = selectedAnswers[qIdx];
                const isChecked = submittedExercises[qIdx];
                const feedback = exerciseResults[qIdx];
                const correctAnswer = feedback?.correct_answer || quiz.correct_option || '';
                const isCorrect = feedback ? feedback.is_correct : userChoice === correctAnswer;
                const explanationText = feedback?.explanation ?? quiz.explanation ?? '';

                return (
                  <div key={quiz.id ?? qIdx} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    <p className="font-bold text-slate-900 text-sm">
                      Câu {qIdx + 1}: {quiz.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(['A', 'B', 'C', 'D'] as const).map(optKey => {
                        const optText = quiz[`option_${optKey.toLowerCase()}` as keyof typeof quiz] as string;
                        const isSelected = userChoice === optKey;

                        let btnStyle = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100';
                        if (isSelected) {
                          btnStyle = 'bg-purple-600 border-purple-600 text-white font-bold';
                        }
                        if (isChecked) {
                          if (optKey === correctAnswer) {
                            btnStyle = 'bg-green-600 border-green-600 text-white font-bold';
                          } else if (isSelected && !isCorrect) {
                            btnStyle = 'bg-red-500 border-red-500 text-white font-bold';
                          }
                        }

                        return (
                          <button
                            key={optKey}
                            disabled={isChecked || submitting}
                            onClick={() => handleSelectOption(qIdx, optKey)}
                            className={`p-3 rounded-xl border text-left text-xs font-semibold transition flex items-center gap-2 ${btnStyle}`}
                          >
                            <span className="w-5 h-5 rounded-md bg-black/10 flex items-center justify-center font-bold text-[10px]">
                              {optKey}
                            </span>
                            <span>{optText}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isChecked && (
                      <div className={`p-3 rounded-xl text-xs font-medium ${isCorrect ? 'bg-green-50 text-green-900 border border-green-200' : 'bg-red-50 text-red-900 border border-red-200'}`}>
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          {isCorrect ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
                          <span>{isCorrect ? 'Chúc mừng! Đáp án chính xác' : `Chưa đúng! Đáp án đúng là [${correctAnswer}]`}</span>
                        </div>
                        {explanationText && <p>{explanationText}</p>}
                      </div>
                    )}
                  </div>
                );
              })}

              {!activeLesson.exercises.every((_, idx) => submittedExercises[idx]) && (
                <button
                  onClick={handleSubmitLessonExercises}
                  disabled={submitting || !activeLesson.exercises.every((_, idx) => Boolean(selectedAnswers[idx]))}
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition shadow-xs"
                >
                  {submitting ? 'Đang chấm điểm...' : 'Nộp bài & Kiểm tra kết quả'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>}
    </div>
  );
};
