import {
  ArrowRight,
  Award,
  Ban,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  Lock,
  Trophy,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AttemptRecord, SUBJECTS, SUBJECT_MAP, UI_COPY, pickText } from '../data/subjects';
import { UserProfile } from '../firebase';
import { DifficultyLevel, GradeLevel, QuizSectionKind, SubjectId, UILanguage } from '../types/quiz';
import { GRADE_LEVELS, getGradeLabel, isGrade7 } from '../utils/quizEngine';
import { SUBJECT_THEMES } from '../utils/subjectTheme';
import { UserCosmetics } from '../utils/xpAndStore';
import { SubjectLeaderboardModal } from './SubjectLeaderboardModal';

interface OverviewSectionProps {
  lang: UILanguage;
  activeSubjectId: SubjectId;
  history: AttemptRecord[];
  currentUserUid?: string;
  usersList?: UserProfile[];
  cosmeticsMap?: Record<string, UserCosmetics>;
  prohibitedSubjects?: ReadonlySet<SubjectId>;
  lockedGrade?: GradeLevel | null;
  onStartSubjectQuiz: (
    id: SubjectId,
    kind?: QuizSectionKind,
    difficulty?: DifficultyLevel,
    grade?: GradeLevel
  ) => void;
  onOpenSubjectGuide: (id: SubjectId) => void;
  onViewProfile?: (uid: string) => void;
}

const SUBJECT_ICONS: Record<SubjectId, typeof Calculator> = {
  math: Calculator,
  history: Landmark,
  science: FlaskConical,
  computing: Code2,
  english: Globe2,
  uzbek: Languages,
};

const MILESTONE_SLOTS = [1, 2, 3, 4, 5] as const;

export function OverviewSection({
  lang,
  activeSubjectId,
  history,
  currentUserUid = '',
  usersList = [],
  cosmeticsMap = {},
  prohibitedSubjects,
  lockedGrade = null,
  onStartSubjectQuiz,
  onOpenSubjectGuide,
  onViewProfile,
}: OverviewSectionProps) {
  const uz = lang === 'uz';
  const copy = UI_COPY[lang];
  const [leaderboardSubjectId, setLeaderboardSubjectId] = useState<SubjectId | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(lockedGrade ?? '7-01');
  const effectiveGrade = lockedGrade ?? selectedGrade;

  useEffect(() => {
    if (lockedGrade) {
      setSelectedGrade(lockedGrade);
    }
  }, [lockedGrade]);
  const activeSubject = SUBJECT_MAP[activeSubjectId];

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            {copy.questionsPerTest} · {copy.variantsCount} · {copy.totalBank}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {copy.heroTitle}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
            {copy.heroSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {lockedGrade ? (
            <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3.5 text-xs font-bold text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{getGradeLabel(lockedGrade, lang)}</span>
            </span>
          ) : (
            <div
              role="group"
              aria-label={uz ? 'Sinfni tanlash' : 'Select Grade'}
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            >
              {GRADE_LEVELS.map((g) => {
                const active = effectiveGrade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGrade(g)}
                    className={`min-h-[36px] rounded-md px-3 text-xs font-bold transition-colors ${
                      active ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {getGradeLabel(g, lang)}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setLeaderboardSubjectId(activeSubjectId)}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50/90 px-4 text-sm font-bold text-amber-900 transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
          >
            <Trophy className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>
              {pickText(activeSubject.shortLabel, lang)} ·{' '}
              {uz ? 'Top 10 Reyting' : 'Top 10 Leaderboard'}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {SUBJECTS.map((subject) => {
          const Icon = SUBJECT_ICONS[subject.id];
          const theme = SUBJECT_THEMES[subject.id];
          const subjectAttempts = history.filter((h) => h.subjectId === subject.id);
          const completedCount = subjectAttempts.length;
          const practiceCount = subjectAttempts.filter((h) => h.mode === 'practice').length;
          const examCount = subjectAttempts.filter((h) => h.mode === 'exam').length;
          const bestAttempt = subjectAttempts.reduce<AttemptRecord | null>(
            (best, cur) => (!best || cur.percentage > best.percentage ? cur : best),
            null
          );
          const isCurrent = subject.id === activeSubjectId;
          const isProhibited = Boolean(prohibitedSubjects?.has(subject.id));
          const progressPct = bestAttempt ? bestAttempt.percentage : 0;

          const badgeClasses =
            completedCount >= 10
              ? 'border-amber-200 bg-amber-50 text-amber-800'
              : completedCount >= 5
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : completedCount > 0
                  ? `${theme.subtleBorder} ${theme.iconBg} ${theme.iconText}`
                  : 'border-slate-200 bg-slate-50 text-slate-500';

          const BadgeIcon =
            completedCount >= 10 ? Award : completedCount > 0 ? CheckCircle2 : ClipboardCheck;

          return (
            <article
              key={subject.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-6 transition-all duration-200 ${
                isProhibited
                  ? 'border-rose-300 bg-rose-50/30'
                  : isCurrent
                    ? `border-slate-300 ring-1 ring-teal-700/25`
                    : 'border-slate-200 hover:-translate-y-0.5 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      isProhibited
                        ? 'bg-rose-100 text-rose-700'
                        : `${theme.iconBg} ${theme.iconText}`
                    }`}
                  >
                    {isProhibited ? (
                      <Ban className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <span
                    className={`font-mono-num text-xs ${
                      isProhibited ? 'font-semibold text-rose-700' : 'font-medium text-slate-500'
                    }`}
                  >
                    {isProhibited
                      ? uz
                        ? 'Taqiqlangan (Prohibited)'
                        : 'Prohibited'
                      : isGrade7(effectiveGrade)
                        ? `${subject.questions.length} ${uz ? 'savol' : 'questions'} · 20 Test + 20 ${uz ? 'Imtihon' : 'Exam'}`
                        : `${getGradeLabel(effectiveGrade, lang)} · ${uz ? '3 daraja × 5 variant (25 savol)' : '3 tiers × 5 variants (25 Qs)'}`}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {pickText(subject.title, lang)}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${badgeClasses}`}
                    title={
                      completedCount > 0
                        ? uz
                          ? `${practiceCount} mashq · ${examCount} imtihon`
                          : `${practiceCount} practice · ${examCount} exam`
                        : uz
                          ? 'Hali test topshirilmagan'
                          : 'No quizzes completed yet'
                    }
                  >
                    <BadgeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="font-mono-num">
                      {completedCount}{' '}
                      {uz
                        ? 'ta test'
                        : completedCount === 1
                          ? 'quiz'
                          : 'quizzes'}
                    </span>
                  </span>
                </div>

                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {pickText(subject.subtitle, lang)}
                </p>

                <p className="mt-4 text-xs font-medium text-slate-500">
                  {pickText(subject.questionLangNote, lang)} · {subject.topics.length}{' '}
                  {uz ? 'mavzu (3 variantdan)' : 'topics (3 variants each)'}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="mb-2.5 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{uz ? 'Yakunlangan testlar:' : 'Quizzes completed:'}</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="flex items-center gap-1"
                      aria-label={
                        uz
                          ? `${completedCount} ta yakunlangan test`
                          : `${completedCount} completed quizzes`
                      }
                    >
                      {MILESTONE_SLOTS.map((slot) => (
                        <span
                          key={slot}
                          className={`h-1.5 w-3 rounded-full transition-colors ${
                            completedCount >= slot
                              ? isProhibited
                                ? 'bg-rose-400'
                                : theme.barFill
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono-num font-bold text-slate-800">
                      {completedCount}
                      {completedCount > 0 && (
                        <span className="ml-1 font-sans text-[11px] font-medium text-slate-500">
                          ({practiceCount}T / {examCount}E)
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                  <span>{copy.bestScore}:</span>
                  {bestAttempt ? (
                    <span className="font-mono-num font-semibold text-slate-900">
                      {bestAttempt.score}/{bestAttempt.total} ({bestAttempt.percentage}%) ·{' '}
                      {uz ? 'Baho' : 'Grade'} {bestAttempt.grade}
                    </span>
                  ) : (
                    <span>{copy.notAttempted}</span>
                  )}
                </div>

                <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isProhibited ? 'bg-rose-400' : theme.barFill
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  {isProhibited ? (
                    <button
                      type="button"
                      onClick={() => onStartSubjectQuiz(subject.id, 'exam', 'easy', effectiveGrade)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2"
                    >
                      <span>{lang === 'uz' ? 'Yopiq (Prohibited)' : 'Prohibited'}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onStartSubjectQuiz(subject.id, 'test', 'easy', effectiveGrade)}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                      >
                        <span>{copy.navTest}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartSubjectQuiz(subject.id, 'exam', 'easy', effectiveGrade)}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                      >
                        <span>{copy.navExam}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLeaderboardSubjectId(subject.id)}
                    aria-label={
                      uz
                        ? `${pickText(subject.shortLabel, lang)} — Top 10 reyting`
                        : `${pickText(subject.shortLabel, lang)} — Top 10 Leaderboard`
                    }
                    title={uz ? 'Top 10 reyting' : 'Top 10 Leaderboard'}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-amber-200 bg-amber-50/80 px-3 text-amber-700 transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
                  >
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSubjectGuide(subject.id)}
                    aria-label={`${pickText(subject.shortLabel, lang)} — ${copy.openGuide}`}
                    title={copy.openGuide}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                  >
                    <BookOpen className={`h-4 w-4 ${theme.accentText}`} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {leaderboardSubjectId && (
        <SubjectLeaderboardModal
          lang={lang}
          subjectId={leaderboardSubjectId}
          onChangeSubject={setLeaderboardSubjectId}
          currentUserUid={currentUserUid}
          usersList={usersList}
          cosmeticsMap={cosmeticsMap}
          history={history}
          prohibitedSubjects={prohibitedSubjects}
          onClose={() => setLeaderboardSubjectId(null)}
          onStartQuiz={onStartSubjectQuiz}
          onViewProfile={onViewProfile}
        />
      )}
    </section>
  );
}
