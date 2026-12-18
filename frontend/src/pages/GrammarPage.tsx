import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { GrammarLesson, JLPTLevel } from '../types';
import { api } from '../services/api';
import { useGamification } from '../context/GamificationContext';
import { useStudy } from '../context/StudyContext';
import { useToast } from '../context/ToastContext';

export const GrammarPage: React.FC = () => {
  const [lessons, setLessons] = useState<GrammarLesson[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel>('N5');
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [submittedExercises, setSubmittedExercises] = useState<Record<number, boolean>>({});

  const { gainXp, triggerCelebration } = useGamification();
  const { showToast } = useToast();
  const {record}=useStudy();

  const [loading,setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true); setLessons([]); setSelectedAnswers({}); setSubmittedExercises({});
    api.grammar.getList(selectedLevel).then(items => {
      if (!active) return;
      setLessons(items); setActiveLessonId(items[0]?.id ?? 0);
    }).catch(() => { if(active) setLessons([]); }).finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  }, [selectedLevel]);
  const activeLesson = lessons.find(l => l.id === activeLessonId) || lessons[0];

  const handleSelectOption = (exerciseIdx: number, option: string) => {
    if (submittedExercises[exerciseIdx]) return;
    setSelectedAnswers(prev => ({ ...prev, [exerciseIdx]: option }));
  };

  const handleCheckAnswer = (exerciseIdx: number, correctOption: string) => {
    if(submittedExercises[exerciseIdx])return;
    const userChoice = selectedAnswers[exerciseIdx];
    if (!userChoice) {
      showToast('Vui lòng chọn một đáp án trước khi kiểm tra!', 'info');
      return;
    }

    setSubmittedExercises(prev => ({ ...prev, [exerciseIdx]: true }));
    record({kind:'grammar',title:`Ngữ pháp: ${activeLesson?.title||selectedLevel}`,correct:userChoice===correctOption?1:0,total:1});

    if (userChoice === correctOption) {
      triggerCelebration();
      gainXp(20, 'Trả lời đúng bài tập ngữ pháp');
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
            <div className="border-t border-slate-100 pt-6">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" /> BÀI TẬP CỦNG CỐ KIẾN THỨC:
              </h4>

              {activeLesson.exercises.map((quiz, qIdx) => {
                const userChoice = selectedAnswers[qIdx];
                const isChecked = submittedExercises[qIdx];
                const isCorrect = userChoice === quiz.correct_option;

                return (
                  <div key={qIdx} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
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
                          if (optKey === quiz.correct_option) {
                            btnStyle = 'bg-green-600 border-green-600 text-white font-bold';
                          } else if (isSelected && !isCorrect) {
                            btnStyle = 'bg-red-500 border-red-500 text-white font-bold';
                          }
                        }

                        return (
                          <button
                            key={optKey}
                            disabled={isChecked}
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

                    {!isChecked ? (
                      <button
                        onClick={() => handleCheckAnswer(qIdx, quiz.correct_option)}
                        disabled={!userChoice}
                        className="px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition shadow-xs"
                      >
                        Kiểm tra kết quả
                      </button>
                    ) : (
                      <div className={`p-3 rounded-xl text-xs font-medium ${isCorrect ? 'bg-green-50 text-green-900 border border-green-200' : 'bg-red-50 text-red-900 border border-red-200'}`}>
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          {isCorrect ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
                          <span>{isCorrect ? 'Chúc mừng! Đáp án chính xác (+20 XP)' : `Chưa đúng! Đáp án đúng là [${quiz.correct_option}]`}</span>
                        </div>
                        <p>{quiz.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>}
    </div>
  );
};
