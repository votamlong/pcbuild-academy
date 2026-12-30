import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock, Lightbulb, Sparkles } from 'lucide-react';
import { PC_LEVELS } from '../data/levels';
import { PC_LESSONS } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { CodeViewer } from '../components/CodeViewer';
import { QuizBlock } from '../components/QuizBlock';
import PcBuilder3DLab from '../components/labs/PcBuilder3DLab';
import PsuCompatLab from '../components/labs/PsuCompatLab';
import PcTroubleshootLab from '../components/labs/PcTroubleshootLab';
import type { PcLabType, PcLevelId } from '../types/pc';

export function CurriculumPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeLevel, setActiveLevel, completedLessons, quizScores, recordLabRun } = useProgress();

  const paramLevel = searchParams.get('level') as PcLevelId | null;
  const effectiveLevel: PcLevelId =
    paramLevel && PC_LEVELS.some((l) => l.id === paramLevel) ? paramLevel : activeLevel;

  const levelLessons = PC_LESSONS.filter((l) => l.levelId === effectiveLevel);
  const paramLessonId = searchParams.get('lesson');
  const activeLesson = levelLessons.find((l) => l.id === paramLessonId) || levelLessons[0];
  const levelInfo = PC_LEVELS.find((l) => l.id === effectiveLevel) || PC_LEVELS[0];

  useEffect(() => {
    if (paramLevel && PC_LEVELS.some((l) => l.id === paramLevel) && paramLevel !== activeLevel) {
      setActiveLevel(paramLevel);
    }
  }, [paramLevel, activeLevel, setActiveLevel]);

  const handleSelectLevel = (lvl: PcLevelId) => {
    setActiveLevel(lvl);
    const first = PC_LESSONS.find((l) => l.levelId === lvl);
    setSearchParams(first ? { level: lvl, lesson: first.id } : { level: lvl });
  };

  const renderLab = (lab: PcLabType) => {
    const done = () => void recordLabRun(lab);
    if (lab === 'pc-builder-3d') return <PcBuilder3DLab onLabComplete={done} />;
    if (lab === 'psu-compat') return <PsuCompatLab onLabComplete={done} />;
    return <PcTroubleshootLab onLabComplete={done} />;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Level Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {PC_LEVELS.map((lvl) => {
          const isCurrent = lvl.id === effectiveLevel;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => handleSelectLevel(lvl.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition flex items-center gap-2 ${
                isCurrent
                  ? 'border-sky-500 bg-sky-500 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: isCurrent ? '#fff' : lvl.color }} />
              {lvl.badge.split('•')[0].trim()} — {lvl.title}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: levelInfo.color }}>
                {levelInfo.badge}
              </span>
              <h2 className="font-bold text-slate-900 dark:text-white mt-2">{levelInfo.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{levelInfo.audience}</p>
            </div>
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              {levelLessons.map((item, idx) => {
                const isSelected = activeLesson?.id === item.id;
                const done = completedLessons.includes(item.id);
                const qScore = quizScores[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSearchParams({ level: effectiveLevel, lesson: item.id })}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-start justify-between gap-2.5 ${
                      isSelected
                        ? 'border-sky-500 bg-sky-500/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-sky-400'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono font-semibold text-sky-500">
                        Bài {idx + 1} • {item.durationMinutes} phút
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">{item.title}</div>
                      {qScore && <div className="text-[11px] text-emerald-500 font-medium">Quiz: {qScore.score}/{qScore.total}</div>}
                    </div>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {activeLesson && (
          <main className="lg:col-span-8 space-y-6">
            <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
              <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full font-bold text-white" style={{ backgroundColor: levelInfo.color }}>
                    {levelInfo.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <Clock className="w-3.5 h-3.5" /> {activeLesson.durationMinutes} phút
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-500 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" /> +{activeLesson.xpReward} XP
                  </span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {activeLesson.title}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">{activeLesson.summary}</p>
                <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 space-y-2">
                  <div className="text-xs font-bold uppercase text-sky-500 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Trọng tâm bài học
                  </div>
                  <ul className="space-y-1">
                    {activeLesson.keyTakeaways.map((kt, idx) => (
                      <li key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        • {kt}
                      </li>
                    ))}
                  </ul>
                </div>
              </header>

              <div className="space-y-6">
                {activeLesson.sections.map((sec, idx) => (
                  <section key={idx} className="space-y-2.5">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{sec.heading}</h2>
                    {sec.body && <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{sec.body}</p>}
                    {sec.bullets && (
                      <ul className="space-y-1.5">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                            <span className="text-emerald-500 font-bold">→</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {sec.analogy && (
                      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <strong>Ví dụ dễ hiểu: </strong>
                          {sec.analogy}
                        </div>
                      </div>
                    )}
                  </section>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold uppercase text-emerald-500">Tình huống thực tế</div>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{activeLesson.realWorldExample}</p>
              </div>
            </article>

            {activeLesson.codeSnippets && activeLesson.codeSnippets.length > 0 && (
              <CodeViewer snippets={activeLesson.codeSnippets} />
            )}

            {activeLesson.interactiveLab && renderLab(activeLesson.interactiveLab)}

            <QuizBlock lessonId={activeLesson.id} xpReward={activeLesson.xpReward} quizzes={activeLesson.quizzes} />
          </main>
        )}
      </div>
    </div>
  );
}
