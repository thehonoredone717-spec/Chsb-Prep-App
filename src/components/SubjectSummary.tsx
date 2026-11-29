import {
  ArrowRight,
  Ban,
  BarChart3,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Code2,
  FlaskConical,
  Globe2,
  GraduationCap,
  Landmark,
  Languages,
} from 'lucide-react';
import { useMemo } from 'react';
import { AttemptRecord, SUBJECTS, pickText } from '../data/subjects';
import { QuizSectionKind, SubjectId, UILanguage } from '../types/quiz';
import { SUBJECT_THEMES } from '../utils/subjectTheme';

interface SubjectSummaryProps {
  lang: UILanguage;
  history: AttemptRecord[];
  prohibitedSubjects: ReadonlySet<SubjectId>;
  onStartSubjectQuiz?: (id: SubjectId, kind?: QuizSectionKind) => void;
  onOpenSubjectGuide?: (id: SubjectId) => void;
}

interface SubjectStatSummary {
  subjectId: SubjectId;
  completedCount: number;
  avgGrade: number | null;
  avgPct: number | null;
  bestPct: number | null;
}

const SUBJECT_ICONS: Record<SubjectId, typeof Calculator> = {
  math: Calculator,
  history: Landmark,
  science: FlaskConical,
  computing: Code2,
  english: Globe2,
  uzbek: Languages,
};

export function SubjectSummary({
  lang,
  history,
  prohibitedSubjects,
  onStartSubjectQuiz,
  onOpenSubjectGuide,
}: SubjectSummaryProps) {
  const uz = lang === 'uz';

  const statsBySubject = useMemo(() => {
    const map = new Map<SubjectId, SubjectStatSummary>();
    for (const sub of SUBJECTS) {
      map.set(sub.id, {
        subjectId: sub.id,
        completedCount: 0,
        avgGrade: null,
        avgPct: null,
        bestPct: null,
      });
    }

    const grouped = new Map<SubjectId, AttemptRecord[]>();
    for (const attempt of history) {
      const list = grouped.get(attempt.subjectId);
      if (list) {
        list.push(attempt);
      } else {
        grouped.set(attempt.subjectId, [attempt]);
      }
    }

    for (const sub of SUBJECTS) {
      const attempts = grouped.get(sub.id) ?? [];
      if (attempts.length === 0) continue;

      let gradeSum = 0;
      let pctSum = 0;
      let bestPct = 0;
      for (const item of attempts) {
        gradeSum += item.grade;
        pctSum += item.percentage;
        if (item.percentage > bestPct) bestPct = item.percentage;
      }

      map.set(sub.id, {
        subjectId: sub.id,
        completedCount: attempts.length,
        avgGrade: Number((gradeSum / attempts.length).toFixed(1)),
        avgPct: Math.round(pctSum / attempts.length),
        bestPct,
      });
    }

    return map;
  }, [history]);

  const activeSubjectsCount = SUBJECTS.filter(
    (s) => (statsBySubject.get(s.id)?.completedCount ?? 0) > 0
  ).length;

  return (
    <section
      aria-labelledby="subject-summary-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="subject-summary-heading"
              className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-100"
            >
              {uz ? 'Fanlar bo‘yicha xulosa (Subject Summary)' : 'Subject Summary'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {uz
                ? 'Tarix ma’lumotlari asosida har bir fan bo‘yicha topshirilgan testlar soni va o‘rtacha baho'
                : 'Completed quiz counts and current grade averages across all subjects from your history'}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:self-auto">
          <span className="font-mono-num font-bold text-teal-700 dark:text-teal-300">
            {activeSubjectsCount} / {SUBJECTS.length}
          </span>
          <span>{uz ? 'fanda natija mavjud' : 'subjects attempted'}</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SUBJECTS.map((subject) => {
          const Icon = SUBJECT_ICONS[subject.id];
          const theme = SUBJECT_THEMES[subject.id];
          const isProhibited = prohibitedSubjects.has(subject.id);
          const stat = statsBySubject.get(subject.id) ?? {
            subjectId: subject.id,
            completedCount: 0,
            avgGrade: null,
            avgPct: null,
            bestPct: null,
          };

          const gradeBadgeClass =
            stat.avgGrade === null
              ? 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
              : stat.avgGrade >= 4.5
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300'
                : stat.avgGrade >= 3.5
                  ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300';

          return (
            <article
              key={subject.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-slate-300 hover:bg-white dark:border-slate-700/80 dark:bg-slate-800/40 dark:hover:border-slate-600 dark:hover:bg-slate-800/70"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        isProhibited
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                          : `${theme.iconBg} ${theme.iconText}`
                      }`}
                    >
                      {isProhibited ? (
                        <Ban className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                        {pickText(subject.title, lang)}
                      </h3>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {isProhibited
                          ? uz
                            ? 'Test yopiq'
                            : 'Prohibited'
                          : stat.avgPct !== null
                            ? uz
                              ? `O‘rtacha ball: ${stat.avgPct}%`
                              : `Avg score: ${stat.avgPct}%`
                            : uz
                              ? 'Hali test topshirilmagan'
                              : 'No quizzes yet'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 font-mono-num text-[11px] font-bold ${gradeBadgeClass}`}
                  >
                    {stat.avgGrade !== null ? `${stat.avgGrade} / 5` : '—'}
                  </span>
                </div>

                {/* Primary Metrics: Completed Quizzes & Current Grade Average */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900/80">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <ClipboardCheck className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                      <span className="truncate">
                        {uz ? 'Topshirilgan' : 'Completed'}
                      </span>
                    </div>
                    <p className="font-mono-num mt-1 text-xl font-extrabold text-slate-900 dark:text-slate-100">
                      {stat.completedCount}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                      {uz
                        ? 'ta test'
                        : stat.completedCount === 1
                          ? 'quiz'
                          : 'quizzes'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900/80">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <GraduationCap className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <span className="truncate">
                        {uz ? 'O‘rtacha baho' : 'Grade avg'}
                      </span>
                    </div>
                    <p className="font-mono-num mt-1 text-xl font-extrabold text-slate-900 dark:text-slate-100">
                      {stat.avgGrade !== null ? stat.avgGrade.toFixed(1) : '—'}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                      {stat.bestPct !== null
                        ? uz
                          ? `Rekord: ${stat.bestPct}%`
                          : `Best: ${stat.bestPct}%`
                        : uz
                          ? '5 ballik shkala'
                          : 'Out of 5.0'}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isProhibited ? 'bg-rose-400' : theme.barFill
                      }`}
                      style={{ width: `${stat.avgPct ?? 0}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              {(onStartSubjectQuiz || onOpenSubjectGuide) && (
                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-700/70">
                  {onOpenSubjectGuide && (
                    <button
                      type="button"
                      onClick={() => onOpenSubjectGuide(subject.id)}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                    >
                      <BookOpen className={`h-3.5 w-3.5 ${theme.accentText}`} aria-hidden="true" />
                      <span>{uz ? "Qo'llanma" : 'Guide'}</span>
                    </button>
                  )}

                  {onStartSubjectQuiz && (
                    <button
                      type="button"
                      onClick={() => onStartSubjectQuiz(subject.id, isProhibited ? 'exam' : 'test')}
                      className={`ml-auto inline-flex min-h-[32px] items-center gap-1 rounded-lg px-3 text-xs font-bold text-white transition-colors ${
                        isProhibited
                          ? 'bg-rose-700 hover:bg-rose-800'
                          : 'bg-teal-700 hover:bg-teal-800'
                      }`}
                    >
                      <span>
                        {isProhibited
                          ? uz
                            ? 'Yopiq'
                            : 'Locked'
                          : uz
                            ? 'Test ishlash'
                            : 'Start Quiz'}
                      </span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
