import { Award, ShoppingBag, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AttemptRecord } from '../data/subjects';
import { UserProfile, isGulasalStudent, isNavPsStudent } from '../firebase';
import { UILanguage } from '../types/quiz';
import { UserCosmetics, computeEarnedXp } from '../utils/xpAndStore';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface TopPerformersCardProps {
  lang: UILanguage;
  currentUserUid: string;
  usersList: UserProfile[];
  cosmeticsMap: Record<string, UserCosmetics>;
  history: AttemptRecord[];
  blitzBest: number;
  onNavigateStore?: () => void;
  onViewProfile?: (uid: string) => void;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  username: string;
  isNavPs: boolean;
  cumulativeXp: number;
  testsCount: number;
  gradeFiveCount: number;
  equippedTitle: string;
  equippedFrame: string;
  photoUrl?: string;
}

const RANK_MEDALS = ['🥇', '🥈', '🥉'] as const;

export function TopPerformersCard({
  lang,
  currentUserUid,
  usersList,
  cosmeticsMap,
  history,
  blitzBest,
  onNavigateStore,
  onViewProfile,
}: TopPerformersCardProps) {
  const uz = lang === 'uz';
  const [groupFilter, setGroupFilter] = useState<'all' | 'navps'>('all');

  const { topPerformers, currentStudentRank, currentStudentEntry } = useMemo(() => {
    const attemptsByUid = new Map<string, AttemptRecord[]>();
    const nonStudentUids = new Set<string>();
    const studentProfiles = new Map<string, UserProfile>();

    for (const user of usersList) {
      if (user.role === 'student') {
        studentProfiles.set(user.uid, user);
      } else {
        nonStudentUids.add(user.uid);
      }
    }

    for (const item of history) {
      if (item.cheated || !item.userId) continue;
      if (nonStudentUids.has(item.userId)) continue;
      const list = attemptsByUid.get(item.userId) ?? [];
      list.push(item);
      attemptsByUid.set(item.userId, list);
    }

    // Collect all known student UIDs across usersList, cosmeticsMap, and attempts history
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

    const entries: LeaderboardEntry[] = [];

    candidateUids.forEach((uid) => {
      const profile = studentProfiles.get(uid);
      const cosmetics = cosmeticsMap[uid];
      const studentAttempts = attemptsByUid.get(uid) ?? [];

      // Only include confirmed students (from usersList or attempt history if profile hasn't loaded yet)
      if (!profile && studentAttempts.length === 0) return;

      const attemptXp = computeEarnedXp(studentAttempts, uid === currentUserUid ? blitzBest : 0);
      const cosmeticTotalXp = cosmetics?.totalXp ?? 0;
      const cosmeticSpentXp = cosmetics?.spentXp ?? 0;
      const cumulativeXp = Math.max(attemptXp, cosmeticTotalXp, cosmeticSpentXp);

      if (cumulativeXp <= 0) return;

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
        cumulativeXp,
        testsCount: studentAttempts.length,
        gradeFiveCount: studentAttempts.filter((a) => a.grade === 5).length,
        equippedTitle: cosmetics?.equippedTitle ?? '',
        equippedFrame: cosmetics?.equippedFrame ?? '',
        photoUrl: profile?.photoUrl,
      });
    });

    const scopedEntries =
      groupFilter === 'navps' ? entries.filter((e) => e.isNavPs) : entries;

    scopedEntries.sort((a, b) => {
      if (b.cumulativeXp !== a.cumulativeXp) return b.cumulativeXp - a.cumulativeXp;
      if (b.gradeFiveCount !== a.gradeFiveCount) return b.gradeFiveCount - a.gradeFiveCount;
      if (b.testsCount !== a.testsCount) return b.testsCount - a.testsCount;
      return a.displayName.localeCompare(b.displayName);
    });

    const rankIdx = scopedEntries.findIndex((e) => e.uid === currentUserUid);
    return {
      topPerformers: scopedEntries.slice(0, 5),
      currentStudentRank: rankIdx >= 0 ? rankIdx + 1 : null,
      currentStudentEntry: rankIdx >= 0 ? scopedEntries[rankIdx] : null,
    };
  }, [usersList, cosmeticsMap, history, currentUserUid, blitzBest, groupFilter]);

  const leaderXp = topPerformers[0]?.cumulativeXp || 1;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {uz ? 'Eng Faol O‘quvchilar (Top 5)' : 'Top Performers'}
            </h2>
            <p className="text-xs text-slate-500">
              {uz
                ? 'Umumiy to‘plangan XP bo‘yicha yetakchi 5 nafar o‘quvchi'
                : 'Top 5 students ranked by highest cumulative XP'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={uz ? 'O‘quvchilar guruhi filtri' : 'Student group filter'}
            className="inline-flex rounded-lg bg-slate-100 p-0.5"
          >
            <button
              type="button"
              onClick={() => setGroupFilter('all')}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                groupFilter === 'all'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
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
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              NavPS
            </button>
          </div>

          {onNavigateStore && (
            <button
              type="button"
              onClick={onNavigateStore}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>{uz ? 'XP Do‘koni' : 'XP Store'}</span>
            </button>
          )}
        </div>
      </div>

      {topPerformers.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
          <Award className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            {uz ? 'Hali reyting shakllanmagan' : 'No XP leaderboard entries yet'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {uz
              ? 'Testlar va 60s Blitz orqali XP to‘plab Top 5 ga kiring.'
              : 'Complete quizzes or 60s Blitz to earn XP and claim #1.'}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {topPerformers.map((entry, idx) => {
            const isCurrentUser = entry.uid === currentUserUid;
            const pctWidth = Math.max(8, Math.round((entry.cumulativeXp / leaderXp) * 100));
            const rowHighlight =
              idx === 0
                ? 'border-amber-200 bg-gradient-to-r from-amber-50/80 via-white to-orange-50/40'
                : isCurrentUser
                  ? 'border-teal-300 bg-teal-50/50'
                  : 'border-slate-100 bg-slate-50/70';

            return (
              <div
                key={entry.uid}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${rowHighlight}`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex w-7 shrink-0 items-center justify-center">
                    {idx < 3 ? (
                      <span className="text-xl leading-none" aria-label={`Rank ${idx + 1}`}>
                        {RANK_MEDALS[idx]}
                      </span>
                    ) : (
                      <span className="font-mono-num inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-200/80 text-xs font-extrabold text-slate-700">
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
                          className="truncate text-left text-sm font-bold text-slate-900 transition-colors hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          {entry.displayName}
                        </button>
                      ) : (
                        <span className="truncate text-sm font-bold text-slate-900">
                          {entry.displayName}
                        </span>
                      )}
                      {entry.isNavPs ? (
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          NavPS
                        </span>
                      ) : (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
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

                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="truncate">@{entry.username}</span>
                      {entry.testsCount > 0 && (
                        <span>
                          · {entry.testsCount} {uz ? 'test' : entry.testsCount === 1 ? 'test' : 'tests'}
                        </span>
                      )}
                      {entry.gradeFiveCount > 0 && (
                        <span className="font-semibold text-emerald-700">
                          · {entry.gradeFiveCount}× 5
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className={`h-full rounded-full ${
                          idx === 0
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                            : idx === 1
                              ? 'bg-slate-500'
                              : idx === 2
                                ? 'bg-amber-700/80'
                                : 'bg-teal-600'
                        }`}
                        style={{ width: `${pctWidth}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-mono-num text-sm font-extrabold text-slate-900 sm:text-base">
                    {entry.cumulativeXp.toLocaleString()} XP
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {uz ? `${idx + 1}-o‘rin` : `Rank #${idx + 1}`}
                  </p>
                </div>
              </div>
            );
          })}

          {currentStudentRank !== null && currentStudentRank > 5 && currentStudentEntry && (
            <div className="mt-3 flex items-center justify-between rounded-lg border border-teal-200 bg-teal-50/60 px-3.5 py-2 text-xs">
              <span className="font-semibold text-teal-900">
                {uz
                  ? `Sizning o‘rningiz: #${currentStudentRank}`
                  : `Your current rank: #${currentStudentRank}`}
              </span>
              <span className="font-mono-num font-bold text-teal-800">
                {currentStudentEntry.cumulativeXp.toLocaleString()} XP
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
