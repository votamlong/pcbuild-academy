import { useEffect, useState } from 'react';
import { Award, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { PcQuizQuestion } from '../types/pc';
import { useProgress } from '../context/ProgressContext';

export function QuizBlock({
  lessonId,
  xpReward,
  quizzes,
}: {
  lessonId: string;
  xpReward: number;
  quizzes: PcQuizQuestion[];
}) {
  const { quizScores, completedLessons, recordLessonQuiz } = useProgress();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [lessonId]);

  const previousScore = quizScores[lessonId];
  const isCompleted = completedLessons.includes(lessonId);
  const answeredCount = quizzes.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = quizzes.filter((q) => answers[q.id] === q.correctIndex).length;

  const handleSubmit = async () => {
    setSubmitted(true);
    await recordLessonQuiz(lessonId, correctCount, quizzes.length, xpReward);
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-sky-500/15 text-sky-500">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Quiz kiểm tra nhanh</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hoàn thành {quizzes.length} câu để nhận +{xpReward} XP &amp; đồng bộ kết quả
            </p>
          </div>
        </div>
        {(isCompleted || previousScore) && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
            <Award className="w-3.5 h-3.5" />
            Đã xong {previousScore ? `(${previousScore.score}/${previousScore.total})` : ''}
          </span>
        )}
      </div>

      <div className="space-y-4">
        {quizzes.map((q, qIdx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;
          return (
            <div key={q.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <p className="font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100 mb-3">
                Câu {qIdx + 1}: {q.question}
              </p>
              <div className="grid gap-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const showRight = submitted && oIdx === q.correctIndex;
                  const showWrong = submitted && isPicked && oIdx !== q.correctIndex;

                  let cls =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-400';
                  if (showRight) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
                  else if (showWrong) cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                  else if (isPicked) cls = 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200 font-medium';

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm flex items-center justify-between gap-2 transition ${cls}`}
                    >
                      <span>
                        <span className="font-mono font-semibold mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                        {opt}
                      </span>
                      {showRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      {showWrong && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div
                  className={`mt-3 p-3 rounded-xl text-xs sm:text-sm border ${
                    isCorrect
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200'
                  }`}
                >
                  <strong className="mr-1">{isCorrect ? 'Chính xác!' : 'Giải thích:'}</strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        {!submitted ? (
          <>
            <span className="text-xs text-slate-500">Đã chọn {answeredCount}/{quizzes.length} câu</span>
            <button
              type="button"
              disabled={answeredCount < quizzes.length}
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-sky-500 hover:bg-sky-600 disabled:opacity-45 text-white"
            >
              Chấm điểm &amp; Lưu XP
            </button>
          </>
        ) : (
          <>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Kết quả: <span className="text-emerald-500">{correctCount}/{quizzes.length} câu đúng</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="w-4 h-4" /> Làm lại
            </button>
          </>
        )}
      </div>
    </section>
  );
}
