import {
  Award,
  Calculator,
  Code2,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  Play,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AttemptRecord, SUBJECTS, SUBJECT_MAP, pickText } from '../data/subjects';
import { UserProfile, isGulasalStudent, isNavPsStudent } from '../firebase';
import { QuizSectionKind, SubjectId, UILanguage } from '../types/quiz';
import { SUBJECT_THEMES } from '../utils/subjectTheme';
import {
  SubjectLeaderboardStat,
  UserCosmetics,
  computeSubjectStats,
} from '../utils/xpAndStore';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface SubjectLeaderboardModalProps {
  lang: UILanguage;
  subjectId: SubjectId;
  onChangeSubject: (id: SubjectId) => void;
  currentUserUid: string;
  usersList: UserProfile[];
  cosmeticsMap: Record<string, UserCosmetics>;
  history: AttemptRecord[];
  prohibitedSubjects?: ReadonlySet<SubjectId>;
  onClose: () => void;
  onStartQuiz?: (id: SubjectId, kind?: QuizSectionKind) => void;
  onViewProfile?: (uid: string) => void;
}

interface SubjectLeaderboardEntry {
  uid: string;
  displayName: string;
  username: string;
  isNavPs: boolean;
  xp: number;
  bestPct: number;
  avgPct: number;
  testsCount: number;
  gradeFiveCount: number;
  equippedTitle: string;
  equippedFrame: string;
  photoUrl?: string;
}

const SUBJECT_ICONS: Record<SubjectId, typeof Calculator> = {
  math: Calculator,
  history: Landmark,
  science: FlaskConical,
  computing: Code2,
  english: Globe2,
  uzbek: Languages,
};

const RANK_MEDALS = ['🥇', '🥈', '🥉'] as const;

export function SubjectLeaderboardModal({
  lang,
  subjectId,
  onChangeSubject,
  currentUserUid,
  usersList,
  cosmeticsMap,
  history,
  prohibitedSubjects,
  onClose,
  onStartQuiz,
  onViewProfile,
}: SubjectLeaderboardModalProps) {
  const uz = lang === 'uz';
  const [groupFilter, setGroupFilter] = useState<'all' | 'navps'>('all');
  const subject = SUBJECT_MAP[subjectId];
  const theme = SUBJECT_THEMES[subjectId];
  const SubjectIcon = SUBJECT_ICONS[subjectId];
  const isProhibited = Boolean(prohibitedSubjects?.has(subjectId));

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const { topTen, totalRanked, currentRank, currentEntry, currentUserIsStudent } = useMemo(() => {
    const nonStudentUids = new Set<string>();
    const studentProfiles = new Map<string, UserProfile>();
    let currentIsStudent = true;

    for (const user of usersList) {
      if (user.role === 'student') {
        studentProfiles.set(user.uid, user);
      } else {
        nonStudentUids.add(user.uid);
        if (user.uid === currentUserUid) {
          currentIsStudent = false;
        }
      }
    }

    // Group visible history attempts by student UID for this subject
    const attemptsByUid = new Map<string, AttemptRecord[]>();
    for (const item of history) {
      if (item.cheated || item.subjectId !== subjectId) continue;
      const uid = item.userId || currentUserUid;
      if (!uid || nonStudentUids.has(uid)) continue;
      const list = attemptsByUid.get(uid) ?? [];
      list.push(item);
      attemptsByUid.set(uid, list);
    }

    const candidateUids = new Set<string>();
    studentProfiles.forEach((_, uid) => candidateUids.add(uid));
    Object.keys(cosmeticsMap).forEach((uid) => {
      if (!nonStudentUids.has(uid)) {
        candidateUids.add(uid);
      }
    });
    attemptsByUid.forEach((_, uid) => {
      if (!nonStudentUids.has(uid)) {
        candidateUids.add(uid);
      }
    });

    const entries: SubjectLeaderboardEntry[] = [];

    candidateUids.forEach((uid) => {
      const profile = studentProfiles.get(uid);
      const cosmetics = cosmeticsMap[uid];
      const studentAttempts = attemptsByUid.get(uid) ?? [];
      const fromAttempts: SubjectLeaderboardStat | undefined =
        studentAttempts.length > 0 ? computeSubjectStats(studentAttempts)[subjectId] : undefined;
      const fromCosmetics = cosmetics?.subjectStats?.[subjectId];

      // Only include entries that have at least one completed quiz / XP in this subject
      const xp = Math.max(fromAttempts?.xp ?? 0, fromCosmetics?.xp ?? 0);
      const testsCount = Math.max(fromAttempts?.testsCount ?? 0, fromCosmetics?.testsCount ?? 0);
      const bestPct = Math.max(fromAttempts?.bestPct ?? 0, fromCosmetics?.bestPct ?? 0);
      const avgPct =
        fromAttempts && fromAttempts.testsCount >= (fromCosmetics?.testsCount ?? 0)
          ? fromAttempts.avgPct
          : (fromCosmetics?.avgPct ?? fromAttempts?.avgPct ?? 0);
      const gradeFiveCount = Math.max(
        fromAttempts?.gradeFiveCount ?? 0,
        fromCosmetics?.gradeFiveCount ?? 0
      );

      if (xp <= 0 && testsCount <= 0) return;
      if (!profile && studentAttempts.length === 0 && !fromCosmetics) return;

      const sampleAttempt = studentAttempts[0];
      const displayName =
        profile?.displayName ||
        sampleAttempt?.studentName ||
        profile?.username ||
        sampleAttempt?.username ||
        'Student';
      const username = profile?.username || sampleAttempt?.username || uid.slice(0, 10);

      const isNavPs = profile
        ? isNavPsStudent(profile)
        : !isGulasalStudent({ displayName, username });

      entries.push({
        uid,
        displayName,
        username,
        isNavPs,
        xp,
        bestPct,
        avgPct,
        testsCount,
        gradeFiveCount,
        equippedTitle: cosmetics?.equippedTitle ?? '',
        equippedFrame: cosmetics?.equippedFrame ?? '',
        photoUrl: profile?.photoUrl,
      });
    });

    const scopedEntries =
      groupFilter === 'navps' ? entries.filter((e) => e.isNavPs) : entries;

    scopedEntries.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.bestPct !== a.bestPct) return b.bestPct - a.bestPct;
      if (b.avgPct !== a.avgPct) return b.avgPct - a.avgPct;
      if (b.testsCount !== a.testsCount) return b.testsCount - a.testsCount;
      return a.displayName.localeCompare(b.displayName);
    });

    const rankIdx = scopedEntries.findIndex((e) => e.uid === currentUserUid);
    return {
      topTen: scopedEntries.slice(0, 10),
      totalRanked: scopedEntries.length,
      currentRank: rankIdx >= 0 ? rankIdx + 1 : null,
      currentEntry: rankIdx >= 0 ? scopedEntries[rankIdx] : null,
      currentUserIsStudent: currentIsStudent,
    };
  }, [usersList, cosmeticsMap, history, subjectId, currentUserUid, groupFilter]);

  const leaderXp = Math.max(1, topTen[0]?.xp ?? 1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-leaderboard-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-xs sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${theme.iconBg} ${theme.iconText}`}
              >
                <SubjectIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="subject-leaderboard-title"
                    className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-100 sm:text-xl"
                  >
                    {pickText(subject.shortLabel, lang)} —{' '}
                    {uz ? 'Top 10 Reyting' : 'Top 10 Leaderboard'}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
                    <Trophy className="h-3 w-3" aria-hidden="true" />
                    Top 10
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {uz
                    ? `${pickText(subject.title, lang)} fani bo‘yicha eng yuqori XP va natija to‘plagan o‘quvchilar`
                    : `Top 10 performers ranked by ${pickText(subject.title, lang)} XP & best scores`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={uz ? 'Yopish' : 'Close'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Subject Switcher Strip & Group Filter */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={uz ? 'Fanlar' : 'Subjects'}>
              {SUBJECTS.map((s) => {
                const Icon = SUBJECT_ICONS[s.id];
                const sTheme = SUBJECT_THEMES[s.id];
                const active = s.id === subjectId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeSubject(s.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                      active
                        ? `${sTheme.subtleBorder} ${sTheme.iconBg} ${sTheme.iconText} shadow-xs`
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{pickText(s.shortLabel, lang)}</span>
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label={uz ? 'O‘quvchilar guruhi' : 'Student group'}
              className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
            >
              <button
                type="button"
                onClick={() => setGroupFilter('all')}
                className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                  groupFilter === 'all'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {uz ? 'Barchasi' : 'All'}
              </button>
              <button
                type="button"
                onClick={() => setGroupFilter('navps')}
                className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                  groupFilter === 'navps'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                NavPS
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats Summary Strip */}
        <div className="grid grid-cols-3 gap-2.5 border-b border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/40 sm:px-6">
          <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900/80">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {uz ? 'Ishtirokchilar' : 'Ranked'}
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-extrabold text-slate-900 dark:text-slate-100">
              {totalRanked} {uz ? 'o‘quvchi' : totalRanked === 1 ? 'student' : 'students'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900/80">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {uz ? '#1 Natija' : '#1 Record'}
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-extrabold text-amber-700 dark:text-amber-300">
              {topTen[0] ? `${topTen[0].xp.toLocaleString()} XP` : '—'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900/80">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {uz ? 'Sizning o‘rningiz' : 'Your Rank'}
            </p>
            <p className="font-mono-num mt-0.5 text-sm font-extrabold text-teal-700 dark:text-teal-300">
              {!currentUserIsStudent
                ? uz
                  ? 'Ustoz'
                  : 'Teacher'
                : currentRank
                  ? `#${currentRank} (${currentEntry?.bestPct ?? 0}%)`
                  : uz
                    ? 'Hali yo‘q'
                    : 'Unranked'}
            </p>
          </div>
        </div>

        {/* Scrollable Top 10 List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {topTen.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
              <Award className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
              <p className="mt-3 font-display text-base font-bold text-slate-800 dark:text-slate-100">
                {uz
                  ? `${pickText(subject.shortLabel, lang)} fanidan hali natijalar yo‘q`
                  : `No rankings yet for ${pickText(subject.shortLabel, lang)}`}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {uz
                  ? 'Ushbu fandan test yechgan birinchi o‘quvchi bo‘ling va 1-o‘rinni egallang!'
                  : 'Complete a quiz in this subject to become #1 on the subject leaderboard.'}
              </p>
              {onStartQuiz && !isProhibited && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartQuiz(subjectId, 'test');
                  }}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-bold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uz ? 'Testni boshlash' : 'Start Quiz'}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {topTen.map((entry, idx) => {
                const isCurrentUser = entry.uid === currentUserUid;
                const pctWidth = Math.max(8, Math.round((entry.xp / leaderXp) * 100));
                const rowHighlight =
                  idx === 0
                    ? 'border-amber-200 bg-gradient-to-r from-amber-50/90 via-white to-orange-50/50 dark:border-amber-500/35 dark:from-amber-500/15 dark:via-slate-900 dark:to-orange-500/10'
                    : isCurrentUser
                      ? 'border-teal-300 bg-teal-50/60 dark:border-teal-500/40 dark:bg-teal-500/15'
                      : 'border-slate-200/80 bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800/50';

                return (
                  <div
                    key={entry.uid}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${rowHighlight}`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex w-8 shrink-0 items-center justify-center">
                        {idx < 3 ? (
                          <span className="text-xl leading-none" aria-label={`Rank ${idx + 1}`}>
                            {RANK_MEDALS[idx]}
                          </span>
                        ) : (
                          <span className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-200/80 text-xs font-extrabold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                            #{idx + 1}
                          </span>
                        )}
                      </div>

                      <UserAvatarFrame
                        name={entry.displayName}
                        frameId={entry.equippedFrame}
                        photoUrl={entry.photoUrl}
                        size="sm"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {onViewProfile ? (
                            <button
                              type="button"
                              onClick={() => onViewProfile(entry.uid)}
                              title={uz ? 'Profilni ko‘rish' : 'View profile'}
                              className="truncate text-left text-sm font-bold text-slate-900 transition-colors hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:text-slate-100 dark:hover:text-teal-300"
                            >
                              {entry.displayName}
                            </button>
                          ) : (
                            <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                              {entry.displayName}
                            </span>
                          )}
                          {entry.isNavPs ? (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                              NavPS
                            </span>
                          ) : (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                              {uz ? 'Tashqi' : 'Non-NavPS'}
                            </span>
                          )}
                          {isCurrentUser && (
                            <span className="rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                              {uz ? 'Siz' : 'You'}
                            </span>
                          )}
                          {entry.equippedTitle && (
                            <UserTitleLabel
                              titleId={entry.equippedTitle}
                              lang={lang}
                              className="text-[11px]"
                            />
                          )}
                        </div>

                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="truncate">@{entry.username}</span>
                          <span>
                            · {entry.testsCount}{' '}
                            {uz ? 'test' : entry.testsCount === 1 ? 'quiz' : 'quizzes'}
                          </span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            · {uz ? 'Eng yuqori' : 'Best'}: {entry.bestPct}%
                          </span>
                          <span>
                            · {uz ? 'O‘rtacha' : 'Avg'}: {entry.avgPct}%
                          </span>
                          {entry.gradeFiveCount > 0 && (
                            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                              · {entry.gradeFiveCount}× 5
                            </span>
                          )}
                        </div>

                        <div className="mt-1.5 h-1.5 w-full max-w-[240px] overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                          <div
                            className={`h-full rounded-full ${
                              idx === 0
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                                : idx === 1
                                  ? 'bg-slate-500 dark:bg-slate-400'
                                  : idx === 2
                                    ? 'bg-amber-700/80 dark:bg-amber-500'
                                    : theme.barFill
                            }`}
                            style={{ width: `${pctWidth}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-mono-num text-sm font-extrabold text-slate-900 dark:text-slate-100 sm:text-base">
                        {entry.xp.toLocaleString()} XP
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {uz ? `${idx + 1}-o‘rin` : `Rank #${idx + 1}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer for Current User if outside Top 10 or unranked */}
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/40 sm:px-6">
          {currentRank !== null && currentRank > 10 && currentEntry ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs dark:border-teal-500/35 dark:bg-teal-500/15">
              <div className="flex items-center gap-2 font-semibold text-teal-900 dark:text-teal-200">
                <span>
                  {uz
                    ? `Sizning o‘rningiz: #${currentRank}`
                    : `Your current rank: #${currentRank}`}
                </span>
                <span className="text-teal-700/80 dark:text-teal-300/80">
                  · {uz ? 'Eng yuqori' : 'Best'}: {currentEntry.bestPct}% · {currentEntry.testsCount}{' '}
                  {uz ? 'test' : currentEntry.testsCount === 1 ? 'quiz' : 'quizzes'}
                </span>
              </div>
              <span className="font-mono-num font-bold text-teal-800 dark:text-teal-200">
                {currentEntry.xp.toLocaleString()} XP
              </span>
            </div>
          ) : currentUserIsStudent && currentRank === null && topTen.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {uz
                  ? `${pickText(subject.shortLabel, lang)} fanidan test yechib Top 10 ga kiring.`
                  : `Take a ${pickText(subject.shortLabel, lang)} quiz to earn XP and join the Top 10.`}
              </p>
              {onStartQuiz && !isProhibited && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartQuiz(subjectId, 'test');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-bold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uz ? 'Testni boshlash' : 'Start Quiz'}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {uz
                  ? 'Reyting fanga oid yakunlangan testlar va Challenge/Spotlight XP asosida tuziladi.'
                  : 'Rankings are calculated from completed quizzes, Challenge & Spotlight XP for this subject.'}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {uz ? 'Yopish' : 'Close'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
