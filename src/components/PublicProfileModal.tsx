import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Code2,
  Crown,
  FlaskConical,
  Globe2,
  GraduationCap,
  Landmark,
  Languages,
  MessageCircle,
  Pencil,
  School,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { formatSchoolLocation } from '../data/schools';
import { AttemptRecord, SUBJECTS, UI_COPY, pickText } from '../data/subjects';
import { UserProfile, resolveStudentGroup } from '../firebase';
import { SubjectId, UILanguage } from '../types/quiz';
import { getGradeLabel } from '../utils/quizEngine';
import { SUBJECT_THEMES } from '../utils/subjectTheme';
import {
  STORE_BANNER_MAP,
  STORE_FRAME_MAP,
  STORE_TITLE_MAP,
  SubjectLeaderboardStat,
  UserCosmetics,
  calculateUserLevel,
  computeEarnedXp,
  computeSubjectStats,
} from '../utils/xpAndStore';
import { ProfileBannerArt } from './ProfileBannerArt';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface PublicProfileModalProps {
  lang: UILanguage;
  targetUser: UserProfile;
  currentUser: UserProfile;
  cosmetics?: UserCosmetics;
  userAttempts?: AttemptRecord[];
  blitzBest?: number;
  onClose: () => void;
  onSendMessage?: (uid: string) => void;
  onEditOwnProfile?: () => void;
}

const SUBJECT_ICONS: Record<SubjectId, typeof Calculator> = {
  math: Calculator,
  history: Landmark,
  science: FlaskConical,
  computing: Code2,
  english: Globe2,
  uzbek: Languages,
};

export function PublicProfileModal({
  lang,
  targetUser,
  currentUser,
  cosmetics,
  userAttempts = [],
  blitzBest = 0,
  onClose,
  onSendMessage,
  onEditOwnProfile,
}: PublicProfileModalProps) {
  const uz = lang === 'uz';
  const copy = UI_COPY[lang];
  const isSelf = targetUser.uid === currentUser.uid;
  const isSynthetic = targetUser.uid === 'student_ibrohimbek_profile';
  const isTeacherOrOwner = targetUser.role !== 'student';
  const studentGroup = !isTeacherOrOwner ? resolveStudentGroup(targetUser) : null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const roleLabel = useMemo(() => {
    if (targetUser.role === 'owner') return copy.ownerBadge;
    if (targetUser.role === 'teacher') {
      switch (targetUser.teacherSubject) {
        case 'computing':
          return copy.computingTeacherBadge;
        case 'math':
          return copy.mathTeacherBadge;
        case 'science':
          return copy.scienceTeacherBadge;
        case 'english':
          return copy.englishTeacherBadge;
        case 'history':
          return copy.historyTeacherBadge;
        case 'uzbek':
          return copy.uzbekTeacherBadge;
        default:
          return copy.teacherBadge;
      }
    }
    return copy.studentBadge;
  }, [targetUser.role, targetUser.teacherSubject, copy]);

  const {
    earnedXp,
    testsTaken,
    bestPct,
    avgPct,
    gradeFiveCount,
    ownedCosmeticsCount,
    subjectBreakdown,
  } = useMemo(() => {
    const validAttempts = userAttempts.filter((a) => !a.cheated);
    const fromAttemptsMap = computeSubjectStats(validAttempts);
    const fromCosmeticsMap = cosmetics?.subjectStats ?? {};

    const breakdown: Array<{
      id: SubjectId;
      stat: SubjectLeaderboardStat;
    }> = [];

    let aggTests = 0;
    let aggBest = 0;
    let aggWeightedSum = 0;
    let aggFives = 0;

    for (const subj of SUBJECTS) {
      const a = fromAttemptsMap[subj.id];
      const c = fromCosmeticsMap[subj.id];
      if (!a && !c) continue;

      const testsCount = Math.max(a?.testsCount ?? 0, c?.testsCount ?? 0);
      const xp = Math.max(a?.xp ?? 0, c?.xp ?? 0);
      const best = Math.max(a?.bestPct ?? 0, c?.bestPct ?? 0);
      const avg =
        a && a.testsCount >= (c?.testsCount ?? 0)
          ? a.avgPct
          : (c?.avgPct ?? a?.avgPct ?? 0);
      const fives = Math.max(a?.gradeFiveCount ?? 0, c?.gradeFiveCount ?? 0);

      if (testsCount <= 0 && xp <= 0) continue;

      breakdown.push({
        id: subj.id,
        stat: {
          xp,
          bestPct: best,
          avgPct: avg,
          testsCount,
          gradeFiveCount: fives,
        },
      });

      aggTests += testsCount;
      aggBest = Math.max(aggBest, best);
      aggWeightedSum += avg * Math.max(1, testsCount);
      aggFives += fives;
    }

    breakdown.sort((x, y) => y.stat.xp - x.stat.xp || y.stat.bestPct - x.stat.bestPct);

    const attemptXp = computeEarnedXp(validAttempts, isSelf ? blitzBest : 0);
    const totalXp = Math.max(
      cosmetics?.totalXp ?? 0,
      cosmetics?.spentXp ?? 0,
      attemptXp
    );

    const computedAvg = aggTests > 0 ? Math.round(aggWeightedSum / aggTests) : 0;

    const ownedCount =
      (cosmetics?.ownedTitles?.length ?? 0) +
      (cosmetics?.ownedFrames?.length ?? 0) +
      (cosmetics?.ownedBanners?.length ?? 0);

    return {
      earnedXp: totalXp,
      testsTaken: aggTests,
      bestPct: aggBest,
      avgPct: computedAvg,
      gradeFiveCount: aggFives,
      ownedCosmeticsCount: ownedCount,
      subjectBreakdown: breakdown,
    };
  }, [userAttempts, cosmetics, isSelf, blitzBest]);

  const levelInfo = useMemo(() => calculateUserLevel(earnedXp), [earnedXp]);
  const schoolLabel = formatSchoolLocation(targetUser, lang);

  const equippedTitleItem = cosmetics?.equippedTitle
    ? STORE_TITLE_MAP[cosmetics.equippedTitle]
    : undefined;
  const equippedFrameItem = cosmetics?.equippedFrame
    ? STORE_FRAME_MAP[cosmetics.equippedFrame]
    : undefined;
  const equippedBannerItem = cosmetics?.equippedBanner
    ? STORE_BANNER_MAP[cosmetics.equippedBanner]
    : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="public-profile-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Banner + Avatar Header */}
          <div className="relative">
            <ProfileBannerArt
              bannerId={cosmetics?.equippedBanner}
              className="h-28 w-full sm:h-36"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label={uz ? 'Yopish' : 'Close'}
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950/60 text-white backdrop-blur-xs transition-colors hover:bg-slate-950/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-6 px-5 pb-6 pt-0 sm:px-6">
            {/* Avatar & Identity Strip */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end">
                <div className="-mt-10 relative w-fit shrink-0 rounded-full bg-white p-1 shadow-sm sm:-mt-12 dark:bg-slate-900">
                  <UserAvatarFrame
                    name={targetUser.displayName}
                    isTeacher={isTeacherOrOwner}
                    frameId={cosmetics?.equippedFrame}
                    photoUrl={targetUser.photoUrl}
                    size="xl"
                  />
                </div>

                <div className="min-w-0 space-y-1.5 pt-1 sm:pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="public-profile-modal-title"
                      className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl"
                    >
                      {targetUser.displayName}
                    </h2>
                    {isSelf && (
                      <span className="rounded-md bg-teal-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        {uz ? 'Siz' : 'You'}
                      </span>
                    )}
                    {cosmetics?.equippedTitle && (
                      <UserTitleLabel
                        titleId={cosmetics.equippedTitle}
                        lang={lang}
                        className="text-sm font-bold"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      @{targetUser.username}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        targetUser.role === 'owner'
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                          : targetUser.role === 'teacher'
                            ? 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {targetUser.role === 'owner' ? (
                        <Crown className="h-3 w-3" aria-hidden="true" />
                      ) : targetUser.role === 'teacher' ? (
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <GraduationCap className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{roleLabel}</span>
                    </span>

                    {!isTeacherOrOwner && targetUser.gradeLevel && (
                      <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-teal-200/70 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-800">
                        {getGradeLabel(targetUser.gradeLevel, lang)}
                      </span>
                    )}

                    {studentGroup === 'navps' && (
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                        NavPS
                      </span>
                    )}
                    {studentGroup === 'external' && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        {uz ? 'Tashqi' : 'Non-NavPS'}
                      </span>
                    )}
                  </div>

                  {schoolLabel && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <School className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      <span>{schoolLabel}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 sm:pt-3">
                {!isSelf && !isSynthetic && onSendMessage && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSendMessage(targetUser.uid);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-teal-700 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{uz ? 'Xabar yuborish' : 'Send Message'}</span>
                  </button>
                )}

                {isSelf && onEditOwnProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEditOwnProfile();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 text-xs font-bold text-teal-800 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uz ? 'Profilni tahrirlash' : 'Edit My Profile'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Level & Rank Card */}
            <section
              aria-label={uz ? 'Daraja va unvon' : 'Level and Rank'}
              className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-900 via-slate-900 to-slate-950 p-5 text-white shadow-md dark:border-teal-900/60"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-teal-400/40 bg-teal-600/30 text-amber-300 shadow-inner">
                    <Award className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-teal-500/30 bg-teal-500/20 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-teal-200">
                        {uz ? `${levelInfo.level}-Daraja` : `Level ${levelInfo.level}`}
                      </span>
                      <span className="rounded-lg border border-amber-500/30 bg-amber-500/20 px-2.5 py-0.5 text-xs font-extrabold text-amber-300">
                        {uz ? levelInfo.rankTitle.uz : levelInfo.rankTitle.en}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono-num text-sm font-bold text-teal-100">
                      {earnedXp.toLocaleString()} XP {uz ? 'to‘plangan' : 'total earned'}
                    </p>
                  </div>
                </div>

                <div className="sm:min-w-[210px]">
                  <div className="flex justify-between text-xs font-semibold text-teal-100">
                    <span>
                      {uz
                        ? `Keyingi daraja (${levelInfo.level + 1})`
                        : `Next Level (${levelInfo.level + 1})`}
                    </span>
                    <span className="font-mono-num">
                      {levelInfo.currentLevelXp.toLocaleString()} /{' '}
                      {levelInfo.nextLevelXp.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-800/80">
                    <div
                      className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${levelInfo.progressPct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-right font-mono-num text-[11px] text-teal-300">
                    {levelInfo.progressPct}%
                  </p>
                </div>
              </div>
            </section>

            {/* Summary Stats Grid */}
            <section
              aria-label={uz ? 'Asosiy ko‘rsatkichlar' : 'Key statistics'}
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
            >
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span>{uz ? 'Jami XP' : 'Earned XP'}</span>
                </div>
                <p className="font-mono-num mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {earnedXp.toLocaleString()}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  <span>{uz ? 'Testlar' : 'Tests Taken'}</span>
                </div>
                <p className="font-mono-num mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {testsTaken}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Trophy className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  <span>{uz ? 'Eng yuqori' : 'Best Score'}</span>
                </div>
                <p className="font-mono-num mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {testsTaken > 0 ? `${bestPct}%` : '—'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{uz ? 'O‘rtacha' : 'Avg Score'}</span>
                </div>
                <p className="font-mono-num mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {testsTaken > 0 ? `${avgPct}%` : '—'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{uz ? '5 baholar' : 'Grade 5s'}</span>
                </div>
                <p className="font-mono-num mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {gradeFiveCount}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Crown className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span>{uz ? 'Bezaklar' : 'Cosmetics'}</span>
                </div>
                <p className="font-mono-num mt-1 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {ownedCosmeticsCount}
                </p>
              </div>
            </section>

            {/* Equipped Cosmetics Showcase */}
            <section
              aria-label={uz ? 'Jihozlangan bezaklar' : 'Equipped cosmetics'}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span>{uz ? 'Profil bezaklari' : 'Cosmetics Showcase'}</span>
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {cosmetics?.ownedTitles?.length ?? 0} {uz ? 'unvon' : 'titles'} ·{' '}
                  {cosmetics?.ownedFrames?.length ?? 0} {uz ? 'ramka' : 'frames'} ·{' '}
                  {cosmetics?.ownedBanners?.length ?? 0} {uz ? 'banner' : 'banners'}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {uz ? 'Faol unvon' : 'Active Title'}
                  </p>
                  <div className="mt-1">
                    {equippedTitleItem ? (
                      <UserTitleLabel
                        titleId={equippedTitleItem.id}
                        lang={lang}
                        className="text-xs font-bold"
                      />
                    ) : (
                      <span className="text-xs font-medium text-slate-500">
                        {uz ? 'Tanlanmagan' : 'None equipped'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {uz ? 'Faol ramka' : 'Active Frame'}
                  </p>
                  <p className="mt-1 truncate text-xs font-bold text-slate-800 dark:text-slate-200">
                    {equippedFrameItem
                      ? uz
                        ? equippedFrameItem.label.uz
                        : equippedFrameItem.label.en
                      : uz
                        ? 'Standart'
                        : 'Default'}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {uz ? 'Faol banner' : 'Active Banner'}
                  </p>
                  <p className="mt-1 truncate text-xs font-bold text-slate-800 dark:text-slate-200">
                    {equippedBannerItem
                      ? uz
                        ? equippedBannerItem.label.uz
                        : equippedBannerItem.label.en
                      : uz
                        ? 'Standart'
                        : 'Default'}
                  </p>
                </div>
              </div>
            </section>

            {/* Subject Breakdown */}
            <section aria-label={uz ? 'Fanlar bo‘yicha natijalar' : 'Subject performance'}>
              <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {uz ? 'Fanlar bo‘yicha natijalar' : 'Subject Performance'}
              </h3>

              {subjectBreakdown.length === 0 ? (
                <div className="mt-2.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
                  {uz
                    ? 'Hali yakunlangan fan testlari statistikasi mavjud emas.'
                    : 'No completed subject quiz statistics yet.'}
                </div>
              ) : (
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {subjectBreakdown.map(({ id, stat }) => {
                    const subj = SUBJECTS.find((s) => s.id === id);
                    if (!subj) return null;
                    const Icon = SUBJECT_ICONS[id];
                    const theme = SUBJECT_THEMES[id];
                    return (
                      <div
                        key={id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-800/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${theme.iconBg} ${theme.iconText}`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-100">
                                {pickText(subj.shortLabel, lang)}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {stat.testsCount}{' '}
                                {uz ? 'test' : stat.testsCount === 1 ? 'quiz' : 'quizzes'}
                                {stat.gradeFiveCount > 0 ? ` · ${stat.gradeFiveCount}× 5` : ''}
                              </p>
                            </div>
                          </div>

                          <span className="font-mono-num shrink-0 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                            {stat.xp.toLocaleString()} XP
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                          <span>
                            {uz ? 'Eng yuqori' : 'Best'}:{' '}
                            <strong className="font-mono-num">{stat.bestPct}%</strong>
                          </span>
                          <span>
                            {uz ? 'O‘rtacha' : 'Avg'}:{' '}
                            <strong className="font-mono-num">{stat.avgPct}%</strong>
                          </span>
                        </div>

                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                          <div
                            className={`h-full rounded-full ${theme.barFill}`}
                            style={{ width: `${Math.max(4, stat.bestPct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/50 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {uz ? 'Yopish' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
