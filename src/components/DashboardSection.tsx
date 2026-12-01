import {
  ArrowRight,
  Award,
  Ban,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Code2,
  Flame,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  LayoutDashboard,
  Lock,
  School,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatSchoolLocation } from '../data/schools';
import {
  AttemptRecord,
  SUBJECTS,
  SUBJECT_MAP,
  TOTAL_QUESTION_COUNT,
  UI_COPY,
  pickText,
} from '../data/subjects';
import { UserProfile, getStudentGroupLabel, isValidGradeLevel, resolveStudentGroup } from '../firebase';
import { DifficultyLevel, GradeLevel, QuizSectionKind, SubjectId, UILanguage } from '../types/quiz';
import { GRADE_LEVELS, getDifficultyLabel, getGradeLabel, isGrade7 } from '../utils/quizEngine';
import { calculateDailyStreak, toLocalDateKey } from '../utils/streak';
import { SUBJECT_THEMES } from '../utils/subjectTheme';
import { UserCosmetics } from '../utils/xpAndStore';
import { AchievementBadgesSection } from './AchievementBadgesSection';
import { AchievementsStrip } from './AchievementsStrip';
import { DailyWarmupCard } from './DailyWarmupCard';
import { TopPerformersCard } from './TopPerformersCard';
import { AppView, TeacherScope } from './TopBar';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';
import { WeeklyGoalsCard } from './WeeklyGoalsCard';
import { SubjectSpotlightCard } from './SubjectSpotlightCard';
import { SubjectSummary } from './SubjectSummary';

interface DashboardSectionProps {
  lang: UILanguage;
  userProfile: UserProfile;
  teacherScope: TeacherScope;
  isFullAdmin?: boolean;
  history: AttemptRecord[];
  usersList?: UserProfile[];
  cosmeticsMap?: Record<string, UserCosmetics>;
  prohibitedSubjects: ReadonlySet<SubjectId>;
  blitzBest: number;
  onBlitzBestChange: (newBest: number) => void;
  availableXp?: number;
  equippedTitle?: string;
  equippedFrame?: string;
  onNavigate: (view: AppView) => void;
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

export function DashboardSection({
  lang,
  userProfile,
  teacherScope,
  isFullAdmin = false,
  history,
  usersList = [],
  cosmeticsMap = {},
  prohibitedSubjects,
  blitzBest,
  onBlitzBestChange,
  availableXp = 0,
  equippedTitle = '',
  equippedFrame = '',
  onNavigate,
  onStartSubjectQuiz,
  onOpenSubjectGuide,
  onViewProfile,
}: DashboardSectionProps) {
  const uz = lang === 'uz';
  const copy = UI_COPY[lang];
  const needsTeacherSchoolNotice =
    !isFullAdmin &&
    teacherScope !== 'none' &&
    (!userProfile.region || !userProfile.city || !userProfile.school);

  const openSubjectsCount = SUBJECTS.filter((s) => !prohibitedSubjects.has(s.id)).length;
  const avgPct =
    history.length > 0
      ? Math.round(history.reduce((sum, item) => sum + item.percentage, 0) / history.length)
      : null;
  const bestPct =
    history.length > 0
      ? history.reduce((best, item) => Math.max(best, item.percentage), 0)
      : null;
  const masteredSubjectsCount = SUBJECTS.filter((s) =>
    history.some((h) => h.subjectId === s.id && h.percentage >= 86)
  ).length;
  const recentAttempts = history.slice(0, 5);

  const lockedGrade: GradeLevel | null =
    teacherScope === 'none' && isValidGradeLevel(userProfile.gradeLevel)
      ? userProfile.gradeLevel
      : null;

  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('easy');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(lockedGrade ?? '7-01');
  const [todayKey, setTodayKey] = useState(() => toLocalDateKey(new Date()));

  useEffect(() => {
    if (lockedGrade) {
      setSelectedGrade(lockedGrade);
    }
  }, [lockedGrade]);

  useEffect(() => {
    const syncDay = () => {
      const next = toLocalDateKey(new Date());
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    const intervalId = window.setInterval(syncDay, 60_000);
    window.addEventListener('focus', syncDay);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncDay);
    };
  }, []);

  const streak = useMemo(() => {
    const [y, m, d] = todayKey.split('-').map(Number);
    const refDate = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
    return calculateDailyStreak(history, lang, userProfile.uid, refDate);
  }, [history, lang, userProfile.uid, todayKey]);

  const firstOpenSubject = SUBJECTS.find((s) => !prohibitedSubjects.has(s.id));

  const studentGroup = teacherScope === 'none' ? resolveStudentGroup(userProfile) : null;
  const studentRoleLabel =
    studentGroup === 'navps'
      ? getStudentGroupLabel('navps', lang)
      : studentGroup === 'external'
        ? `${copy.studentBadge} (${getStudentGroupLabel('external', lang)})`
        : copy.studentBadge;

  const roleLabel =
    teacherScope === 'all'
      ? uz
        ? 'Owner · Barcha fanlar'
        : 'Owner · All Subjects'
      : teacherScope === 'computing'
        ? copy.computingTeacherBadge
        : teacherScope === 'math'
          ? copy.mathTeacherBadge
          : teacherScope === 'science'
            ? copy.scienceTeacherBadge
            : teacherScope === 'english'
              ? copy.englishTeacherBadge
              : teacherScope === 'history'
                ? copy.historyTeacherBadge
                : teacherScope === 'uzbek'
                  ? copy.uzbekTeacherBadge
                  : studentRoleLabel;

  return (
    <section className="space-y-6">
      {/* Welcome / Home Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-center">
            <UserAvatarFrame
              name={userProfile.displayName}
              isTeacher={teacherScope !== 'none'}
              frameId={equippedFrame}
              photoUrl={userProfile.photoUrl}
              size="lg"
            />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>
                  {uz ? 'ChSB Prep · Asosiy Dashboard' : 'ChSB Prep · Home Dashboard'} ·{' '}
                  {roleLabel}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {uz
                    ? `Xush kelibsiz, ${userProfile.displayName}!`
                    : `Welcome back, ${userProfile.displayName}!`}
                </h1>
                {equippedTitle && (
                  <UserTitleLabel titleId={equippedTitle} lang={lang} className="text-sm" />
                )}
              </div>

              {(userProfile.school || lockedGrade) && (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
                  {userProfile.school && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <School className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                      <span>{formatSchoolLocation(userProfile, lang)}</span>
                    </span>
                  )}
                  {lockedGrade && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                      <span>{getGradeLabel(lockedGrade, lang)}</span>
                    </span>
                  )}
                </div>
              )}

              {needsTeacherSchoolNotice && (
                <div className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>
                    {uz
                      ? 'Maktabingiz natijalarini ko‘rish uchun Owner sizga viloyat, tuman/shahar va maktab biriktirishi kerak.'
                      : 'An Owner must assign your Region, City/District, and School before you can view school results.'}
                  </span>
                </div>
              )}

              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {uz
                  ? `Platformada ${SUBJECTS.length} ta asosiy fan, ${TOTAL_QUESTION_COUNT} ta test savoli, interaktiv kartochkalar va fan laboratoriyalari mavjud.`
                  : `Access ${SUBJECTS.length} core subjects, ${TOTAL_QUESTION_COUNT} ChSB practice questions, interactive flashcards, and STEM formula labs.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              <span>{uz ? 'Fanlar bo‘limi' : 'Browse Subjects'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('store')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/90 px-4 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <ShoppingBag className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <span>
                {uz ? `XP Do‘koni (${availableXp} XP)` : `XP Store (${availableXp} XP)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <BookOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>{uz ? "Qo'llanmalar" : 'Study Guides'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <ClipboardList className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>{copy.navResults}</span>
            </button>

            {teacherScope !== 'none' && (
              <button
                type="button"
                onClick={() => onNavigate('permission')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{copy.navPermission}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Daily Quiz Streak Spotlight */}
      <div
        className={`rounded-xl border p-5 sm:p-6 ${
          streak.currentStreak > 0
            ? 'border-amber-200 bg-gradient-to-r from-amber-50/90 via-white to-orange-50/60'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4 sm:items-center">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl shadow-xs ${
                streak.completedToday
                  ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white'
                  : streak.currentStreak > 0
                    ? 'border border-amber-300 bg-amber-100 text-amber-700'
                    : 'bg-slate-100 text-slate-400'
              }`}
            >
              <Flame className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {uz ? 'Kunlik test seriyasi' : 'Daily Quiz Streak'}
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${
                    streak.completedToday
                      ? 'bg-emerald-100 text-emerald-800'
                      : streak.isAtRisk
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {streak.completedToday
                    ? uz
                      ? `Bugun bajarildi (${streak.todayQuizCount} ta test)`
                      : `Completed today (${streak.todayQuizCount} ${streak.todayQuizCount === 1 ? 'quiz' : 'quizzes'})`
                    : streak.isAtRisk
                      ? uz
                        ? 'Seriyani saqlab qoling!'
                        : 'Keep streak alive today!'
                      : uz
                        ? 'Bugun boshlang'
                        : 'Start today'}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-baseline gap-2">
                <span className="font-mono-num text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {streak.currentStreak}
                </span>
                <span className="font-display text-lg font-bold text-slate-700">
                  {uz
                    ? 'kun ketma-ket'
                    : streak.currentStreak === 1
                      ? 'consecutive day'
                      : 'consecutive days'}
                </span>
              </div>

              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                {streak.completedToday
                  ? uz
                    ? `Ajoyib davomiylik! Eng uzun seriya: ${streak.longestStreak} kun · Jami faol kunlar: ${streak.totalActiveDays}`
                    : `Great consistency! Longest streak: ${streak.longestStreak} ${streak.longestStreak === 1 ? 'day' : 'days'} · Total active days: ${streak.totalActiveDays}`
                  : streak.isAtRisk
                    ? uz
                      ? `${streak.currentStreak} kunlik seriyani uzmaslik uchun bugun kamida 1 ta test topshiring.`
                      : `Complete at least 1 quiz today to extend your ${streak.currentStreak}-day streak.`
                    : uz
                      ? `Har kuni kamida 1 ta test yakunlab kunlik seriyangizni oshiring.${streak.longestStreak > 0 ? ` Eng uzun seriya: ${streak.longestStreak} kun.` : ''}`
                      : `Complete at least 1 quiz each day to build your streak.${streak.longestStreak > 0 ? ` Personal best: ${streak.longestStreak} ${streak.longestStreak === 1 ? 'day' : 'days'}.` : ''}`}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {streak.last7Days.map((day) => (
                <div key={day.dateKey} className="flex flex-col items-center gap-1">
                  <span
                    className={`text-[10px] font-semibold uppercase ${
                      day.isToday ? 'text-amber-700' : 'text-slate-400'
                    }`}
                  >
                    {day.label}
                  </span>
                  <div
                    title={day.dateKey}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-bold transition-colors ${
                      day.completed
                        ? 'border-amber-300 bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xs'
                        : day.isToday
                          ? 'border-dashed border-amber-400 bg-amber-50/70 text-amber-700'
                          : 'border-slate-200 bg-slate-50 text-slate-300'
                    }`}
                  >
                    {day.completed ? (
                      <Flame className="h-4 w-4" aria-hidden="true" />
                    ) : day.isToday ? (
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {!streak.completedToday && firstOpenSubject && (
              <button
                type="button"
                onClick={() =>
                  onStartSubjectQuiz(firstOpenSubject.id, 'test', selectedDifficulty, selectedGrade)
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <span>{uz ? 'Test ishlash' : 'Take a Quiz'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{uz ? 'Ochiq fanlar' : 'Open Subjects'}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-slate-900">
            {openSubjectsCount} / {SUBJECTS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {uz ? 'Qo‘llanmalar barcha fanlarda ochiq' : 'All study guides remain open'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{uz ? '5 Baho (A’lo) Fanlar' : 'Grade 5 Mastery'}</span>
            <Award className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-slate-900">
            {masteredSubjectsCount} / {SUBJECTS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {uz ? '86%+ natija qayd etilgan fanlar' : 'Subjects scored 86%+'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{uz ? 'Topshirilgan testlar' : 'Completed Tests'}</span>
            <ClipboardList className="h-4 w-4 text-slate-600" aria-hidden="true" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-slate-900">
            {history.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {teacherScope === 'none'
              ? uz
                ? `${TOTAL_QUESTION_COUNT} savol bazasidan`
                : `Across ${TOTAL_QUESTION_COUNT} questions`
              : uz
                ? 'Ko‘rinadigan natijalar'
                : 'Scoped records'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{uz ? "O'rtacha natija" : 'Average Score'}</span>
            <TrendingUp className="h-4 w-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-slate-900">
            {avgPct !== null ? `${avgPct}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {bestPct !== null
              ? uz
                ? `Eng yuqori: ${bestPct}%`
                : `Best score: ${bestPct}%`
              : uz
                ? 'Hali test topshirilmagan'
                : 'No tests taken yet'}
          </p>
        </div>
      </div>

      {/* SubjectSummary Grid (Completed Quizzes & Current Grade Average per Subject) */}
      <SubjectSummary
        lang={lang}
        history={history}
        prohibitedSubjects={prohibitedSubjects}
        onStartSubjectQuiz={(id, kind) =>
          onStartSubjectQuiz(id, kind, selectedDifficulty, selectedGrade)
        }
        onOpenSubjectGuide={onOpenSubjectGuide}
      />

      {/* Top Performers Leaderboard (Top 5 Students by Cumulative XP) */}
      <TopPerformersCard
        lang={lang}
        currentUserUid={userProfile.uid}
        usersList={usersList}
        cosmeticsMap={cosmeticsMap}
        history={history}
        blitzBest={blitzBest}
        onNavigateStore={() => onNavigate('store')}
        onViewProfile={onViewProfile}
      />

      {/* Weekly Subject Quiz Goals with Circular Progress */}
      <WeeklyGoalsCard
        lang={lang}
        userUid={userProfile.uid}
        history={history}
        prohibitedSubjects={prohibitedSubjects}
        onStartSubjectQuiz={onStartSubjectQuiz}
      />

      {/* Daily Subject Spotlight Widget (1.5x XP Bonus) */}
      <SubjectSpotlightCard
        lang={lang}
        onStartSubjectQuiz={(id, kind) =>
          onStartSubjectQuiz(id, kind, selectedDifficulty, selectedGrade)
        }
        onOpenSubjectGuide={onOpenSubjectGuide}
      />

      {/* Interactive 60s Blitz & 5-Question Sprint */}
      <DailyWarmupCard
        lang={lang}
        userUid={userProfile.uid}
        prohibitedSubjects={prohibitedSubjects}
        blitzBest={blitzBest}
        onBlitzBestChange={onBlitzBestChange}
        onOpenSubjectGuide={onOpenSubjectGuide}
      />

      {/* Programmatic History-Based Visual Achievement Badges */}
      <AchievementBadgesSection
        lang={lang}
        history={history}
        currentUserUid={userProfile.uid}
      />

      {/* Academic Rank, Badges & Smart Next-Step Recommendation */}
      <AchievementsStrip
        lang={lang}
        history={history}
        blitzBest={blitzBest}
        availableXp={availableXp}
        prohibitedSubjects={prohibitedSubjects}
        onOpenSubjectGuide={onOpenSubjectGuide}
        onStartSubjectQuiz={onStartSubjectQuiz}
        onOpenStore={() => onNavigate('store')}
      />

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Subject Mastery & Quick Access */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {uz ? 'Fanlar bo‘yicha o‘zlashtirish' : 'Subject Mastery & Quick Access'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {uz
                  ? 'Sinf va qiyinchilik darajasini tanlab test yoki imtihonni boshlang'
                  : 'Choose grade & difficulty, then launch any subject test or exam'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Visual Grade Selector (Locked to student's grade if assigned) */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {uz ? 'Sinf:' : 'Grade:'}
                </span>
                {lockedGrade ? (
                  <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 text-xs font-bold text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    <span>{getGradeLabel(lockedGrade, lang)}</span>
                  </span>
                ) : (
                  <div
                    role="group"
                    aria-label={uz ? 'Sinfni tanlash' : 'Select Grade Level'}
                    className="inline-flex rounded-lg bg-slate-100 p-0.5"
                  >
                    {GRADE_LEVELS.map((g) => {
                      const active = selectedGrade === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setSelectedGrade(g)}
                          className={`min-h-[32px] rounded-md px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                            active
                              ? 'bg-teal-700 text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {getGradeLabel(g, lang)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Visual Difficulty Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {uz ? 'Daraja:' : 'Level:'}
                </span>
                <div
                  role="group"
                  aria-label={uz ? 'Quiz darajasini tanlash' : 'Quiz Difficulty Level'}
                  className="inline-flex rounded-lg bg-slate-100 p-0.5"
                >
                  {(['easy', 'medium', 'hard'] as const).map((lvl) => {
                    const active = selectedDifficulty === lvl;
                    const activeColor =
                      lvl === 'easy'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : lvl === 'medium'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-rose-700 text-white shadow-xs';
                    const labelUz = lvl === 'easy' ? 'Oson' : lvl === 'medium' ? "O'rta" : 'Qiyin';
                    const labelEn = lvl === 'easy' ? 'Easy' : lvl === 'medium' ? 'Medium' : 'Hard';
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSelectedDifficulty(lvl)}
                        className={`min-h-[32px] rounded-md px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                          active ? activeColor : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {uz ? labelUz : labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {SUBJECTS.map((subject) => {
              const Icon = SUBJECT_ICONS[subject.id];
              const theme = SUBJECT_THEMES[subject.id];
              const isProhibited = prohibitedSubjects.has(subject.id);
              const subAttempts = history.filter((h) => h.subjectId === subject.id);
              const best = subAttempts.reduce<AttemptRecord | null>(
                (acc, cur) => (!acc || cur.percentage > acc.percentage ? cur : acc),
                null
              );
              const bestVal = best ? best.percentage : 0;

              return (
                <div
                  key={subject.id}
                  className="flex flex-col justify-between gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        isProhibited
                          ? 'bg-rose-50 text-rose-700'
                          : `${theme.iconBg} ${theme.iconText}`
                      }`}
                    >
                      {isProhibited ? (
                        <Ban className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {pickText(subject.title, lang)}
                        </h3>
                        <span
                          className={`text-[11px] font-semibold ${
                            isProhibited ? 'text-rose-700' : 'text-emerald-700'
                          }`}
                        >
                          · {isProhibited ? (uz ? 'Test yopiq' : 'Prohibited') : uz ? 'Ochiq' : 'Open'}
                        </span>
                      </div>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {isGrade7(selectedGrade)
                          ? `${getGradeLabel(selectedGrade, lang)} · ${subject.topics.length} ${uz ? 'mavzu' : 'topics'} · 20 Test + 20 ${uz ? 'Imtihon' : 'Exam'} (${subject.questions.length} ${uz ? 'savol' : 'q.'})`
                          : `${getGradeLabel(selectedGrade, lang)} · 5 variant × 25 ${uz ? 'savol' : 'q.'} (${getDifficultyLabel(selectedDifficulty, lang)})`}
                        {best
                          ? ` · ${uz ? 'Eng yaxshi' : 'Best'}: ${best.percentage}% (${uz ? 'Baho' : 'Grade'} ${best.grade})`
                          : ''}
                      </p>

                      {/* Progress Bar */}
                      <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isProhibited ? 'bg-rose-400' : theme.barFill
                          }`}
                          style={{ width: `${bestVal}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenSubjectGuide(subject.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                    >
                      <BookOpen className={`h-3.5 w-3.5 ${theme.accentText}`} aria-hidden="true" />
                      <span>{copy.navGuide}</span>
                    </button>

                    {isProhibited ? (
                      <button
                        type="button"
                        onClick={() =>
                          onStartSubjectQuiz(subject.id, 'exam', selectedDifficulty, selectedGrade)
                        }
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-rose-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700"
                      >
                        <span>{uz ? 'Yopiq' : 'Locked'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onStartSubjectQuiz(subject.id, 'test', selectedDifficulty, selectedGrade)
                          }
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          <span>{copy.navTest}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onStartSubjectQuiz(subject.id, 'exam', selectedDifficulty, selectedGrade)
                          }
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                        >
                          <span>{copy.navExam}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Recent Activity & Rules */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Award className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{uz ? 'Oxirgi natijalar' : 'Recent Results'}</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                {uz ? 'Barchasi →' : 'View all →'}
              </button>
            </div>

            {recentAttempts.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">{copy.historyEmpty}</p>
            ) : (
              <div className="mt-4 space-y-3">
                {recentAttempts.map((item) => {
                  const sub = SUBJECT_MAP[item.subjectId];
                  const isCheatedZero = Boolean(item.cheated && item.score === 0);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {sub ? pickText(sub.shortLabel, lang) : item.subjectId}
                          {teacherScope !== 'none' && item.studentName
                            ? ` · ${item.studentName}`
                            : ''}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {item.variant} ·{' '}
                          {item.mode === 'exam'
                            ? uz
                              ? 'Imtihon'
                              : 'Exam'
                            : uz
                              ? 'Mashq'
                              : 'Practice'}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        {isCheatedZero ? (
                          <span className="text-xs font-extrabold uppercase tracking-wide text-rose-700">
                            Cheated
                          </span>
                        ) : (
                          <>
                            <p className="font-mono-num text-sm font-bold text-slate-900">
                              {item.score}/{item.total} ({item.percentage}%)
                            </p>
                            <p className="text-[11px] font-medium text-slate-500">
                              {uz ? 'Baho' : 'Grade'} {item.grade}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <ShieldAlert className="h-4 w-4 text-rose-700" aria-hidden="true" />
              <span>{uz ? 'Imtihon tartibi' : 'Exam Rules'}</span>
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              <li>
                {uz
                  ? "• To'liq ekran rejimi faqat testdagi Boshlash (Start) tugmasi bosilgandan keyin yoqiladi."
                  : '• Fullscreen mode activates only after you click Start inside a quiz.'}
              </li>
              <li>
                {uz
                  ? "• Test paytida boshqa desktop, tab yoki oynaga o'tish, skrinshot olish yoki Win / Win+Tab / Win+G bosish darhol ogohlantirish kamaytiradi (3 ogohlantirishdan keyin 0 ball / Cheated)."
                  : '• Switching desktops, tabs, or windows, screenshots, or pressing Win / Win+Tab / Win+G immediately deducts a warning (3 warnings = 0 score / Cheated).'}
              </li>
              <li>
                {uz
                  ? "• Biror fan testi yopilgan (Prohibited) bo'lsa ham, uning Qo'llanma va Interaktiv Kartochkalar bo'limi ochiq qoladi."
                  : '• Study Guides and Interactive Flashcards remain open even if quizzes for a subject are prohibited.'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
