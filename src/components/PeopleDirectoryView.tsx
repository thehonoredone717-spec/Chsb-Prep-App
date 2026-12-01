import {
  Award,
  Crown,
  Eye,
  GraduationCap,
  MessageCircle,
  School,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatSchoolLocation } from '../data/schools';
import { AttemptRecord, UI_COPY } from '../data/subjects';
import { UserProfile, resolveStudentGroup } from '../firebase';
import { GradeLevel, UILanguage } from '../types/quiz';
import { makeConversationId } from '../utils/messenger';
import { GRADE_LEVELS, getGradeLabel } from '../utils/quizEngine';
import {
  UserCosmetics,
  calculateUserLevel,
  computeEarnedXp,
} from '../utils/xpAndStore';
import { ProfileBannerArt } from './ProfileBannerArt';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface PeopleDirectoryViewProps {
  lang: UILanguage;
  currentUser: UserProfile;
  usersList: UserProfile[];
  cosmeticsMap: Record<string, UserCosmetics>;
  history: AttemptRecord[];
  blitzBest: number;
  onViewProfile: (uid: string) => void;
  onOpenMessengerThread: (convId: string) => void;
}

type RoleFilter = 'all' | 'student' | 'teacher' | 'owner';
type SortOption = 'xp' | 'name' | 'tests';

interface EnrichedUser {
  user: UserProfile;
  cosmetics?: UserCosmetics;
  earnedXp: number;
  testsCount: number;
  bestPct: number;
  level: number;
  schoolLabel: string;
}

export function PeopleDirectoryView({
  lang,
  currentUser,
  usersList,
  cosmeticsMap,
  history,
  blitzBest,
  onViewProfile,
  onOpenMessengerThread,
}: PeopleDirectoryViewProps) {
  const uz = lang === 'uz';
  const copy = UI_COPY[lang];

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const [sortBy, setSortBy] = useState<SortOption>('xp');

  const attemptsByUid = useMemo(() => {
    const map = new Map<string, AttemptRecord[]>();
    for (const item of history) {
      if (item.cheated || !item.userId) continue;
      const list = map.get(item.userId) ?? [];
      list.push(item);
      map.set(item.userId, list);
    }
    return map;
  }, [history]);

  const enrichedUsers = useMemo<EnrichedUser[]>(() => {
    const realUsers = usersList.filter((u) => u.uid !== 'student_ibrohimbek_profile');
    return realUsers.map((user) => {
      const cosmetics = cosmeticsMap[user.uid];
      const userAttempts = attemptsByUid.get(user.uid) ?? [];
      const attemptXp = computeEarnedXp(
        userAttempts,
        user.uid === currentUser.uid ? blitzBest : 0
      );
      const earnedXp = Math.max(
        cosmetics?.totalXp ?? 0,
        cosmetics?.spentXp ?? 0,
        attemptXp
      );

      let testsFromCosmetics = 0;
      let bestFromCosmetics = 0;
      if (cosmetics?.subjectStats) {
        Object.values(cosmetics.subjectStats).forEach((st) => {
          if (!st) return;
          testsFromCosmetics += st.testsCount ?? 0;
          bestFromCosmetics = Math.max(bestFromCosmetics, st.bestPct ?? 0);
        });
      }

      const testsCount = Math.max(userAttempts.length, testsFromCosmetics);
      const bestFromAttempts =
        userAttempts.length > 0
          ? userAttempts.reduce((m, a) => Math.max(m, a.percentage), 0)
          : 0;
      const bestPct = Math.max(bestFromAttempts, bestFromCosmetics);
      const level = calculateUserLevel(earnedXp).level;
      const schoolLabel = formatSchoolLocation(user, lang);

      return {
        user,
        cosmetics,
        earnedXp,
        testsCount,
        bestPct,
        level,
        schoolLabel,
      };
    });
  }, [usersList, cosmeticsMap, attemptsByUid, currentUser.uid, blitzBest, lang]);

  const counts = useMemo(() => {
    let students = 0;
    let teachers = 0;
    let owners = 0;
    enrichedUsers.forEach(({ user }) => {
      if (user.role === 'owner') owners += 1;
      else if (user.role === 'teacher') teachers += 1;
      else students += 1;
    });
    return {
      total: enrichedUsers.length,
      students,
      teachers,
      owners,
    };
  }, [enrichedUsers]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = enrichedUsers.filter(({ user, schoolLabel }) => {
      if (roleFilter !== 'all' && user.role !== roleFilter) {
        return false;
      }
      if (gradeFilter !== 'all') {
        if (user.role !== 'student' || user.gradeLevel !== gradeFilter) {
          return false;
        }
      }
      if (!q) return true;
      const gradeText = user.gradeLevel
        ? `${user.gradeLevel} ${getGradeLabel(user.gradeLevel, lang)}`
        : '';
      return (
        user.displayName.toLowerCase().includes(q) ||
        user.username.toLowerCase().includes(q) ||
        schoolLabel.toLowerCase().includes(q) ||
        (user.region || '').toLowerCase().includes(q) ||
        (user.city || '').toLowerCase().includes(q) ||
        (user.school || '').toLowerCase().includes(q) ||
        gradeText.toLowerCase().includes(q)
      );
    });

    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.user.displayName.localeCompare(b.user.displayName);
      }
      if (sortBy === 'tests') {
        if (b.testsCount !== a.testsCount) return b.testsCount - a.testsCount;
        if (b.earnedXp !== a.earnedXp) return b.earnedXp - a.earnedXp;
        return a.user.displayName.localeCompare(b.user.displayName);
      }
      // Default: highest XP first
      if (b.earnedXp !== a.earnedXp) return b.earnedXp - a.earnedXp;
      if (b.testsCount !== a.testsCount) return b.testsCount - a.testsCount;
      return a.user.displayName.localeCompare(b.user.displayName);
    });

    return filtered;
  }, [enrichedUsers, searchQuery, roleFilter, gradeFilter, sortBy, lang]);

  const getRoleBadge = (u: UserProfile) => {
    if (u.role === 'owner') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
          <Crown className="h-3 w-3" aria-hidden="true" />
          <span>{copy.ownerBadge}</span>
        </span>
      );
    }
    if (u.role === 'teacher') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          <span>{copy.teacherBadge}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        <GraduationCap className="h-3 w-3" aria-hidden="true" />
        <span>{copy.studentBadge}</span>
      </span>
    );
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{uz ? 'Hamjamiyat va Profillar' : 'Community Profiles'}</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            {uz ? 'Foydalanuvchilar profillari' : 'Profiles Directory'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {uz
              ? 'Platformadagi barcha o‘quvchilar va ustozlarning yutuqlari, XP darajalari hamda fan natijalarini ko‘ring.'
              : 'Browse and view profiles, XP levels, cosmetics, and subject progress of everyone on the platform.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            {counts.total} {uz ? 'a’zo' : 'members'}
          </span>
          <span className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
            {counts.students} {uz ? 'o‘quvchi' : 'students'}
          </span>
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            {counts.teachers + counts.owners} {uz ? 'ustoz' : 'staff'}
          </span>
        </div>
      </div>

      {/* Search, Role Filter, Grade Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              uz
                ? 'Ism, @username, maktab yoki sinf bo‘yicha qidirish...'
                : 'Search by name, @username, school, or grade...'
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: uz ? 'Barchasi' : 'All' },
              { id: 'student', label: uz ? 'O‘quvchilar' : 'Students' },
              { id: 'teacher', label: uz ? 'O‘qituvchilar' : 'Teachers' },
              { id: 'owner', label: 'Owner' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setRoleFilter(tab.id);
                if (tab.id !== 'all' && tab.id !== 'student') {
                  setGradeFilter('all');
                }
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                roleFilter === tab.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          aria-label={uz ? 'Sinf bo‘yicha filtrlash' : 'Filter by class'}
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value as 'all' | GradeLevel)}
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="all">{uz ? 'Barcha sinflar' : 'All Classes'}</option>
          {GRADE_LEVELS.map((g) => (
            <option key={g} value={g}>
              {getGradeLabel(g, lang)}
            </option>
          ))}
        </select>

        <select
          aria-label={uz ? 'Saralash' : 'Sort profiles'}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="xp">{uz ? 'Eng yuqori XP' : 'Highest XP'}</option>
          <option value="tests">{uz ? 'Eng ko‘p test' : 'Most Tests'}</option>
          <option value="name">{uz ? 'Ism (A–Z)' : 'Name (A–Z)'}</option>
        </select>
      </div>

      {/* Cards Grid */}
      {filteredAndSorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
          <Users className="h-9 w-9 text-slate-300 dark:text-slate-600" aria-hidden="true" />
          <p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">
            {uz ? 'Mos foydalanuvchi topilmadi' : 'No matching profiles found'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {uz
              ? 'Qidiruv so‘zini yoki filtrlarni o‘zgartirib ko‘ring.'
              : 'Try adjusting your search query or filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAndSorted.map(
            ({ user, cosmetics, earnedXp, testsCount, bestPct, level, schoolLabel }) => {
              const isSelf = user.uid === currentUser.uid;
              const studentGroup =
                user.role === 'student' ? resolveStudentGroup(user) : null;

              return (
                <article
                  key={user.uid}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
                >
                  {/* Mini Banner */}
                  <div className="relative">
                    <ProfileBannerArt
                      bannerId={cosmetics?.equippedBanner}
                      className="h-20 w-full"
                    />
                    <div className="absolute right-2.5 top-2 inline-flex items-center gap-1 rounded-md bg-slate-950/60 px-2 py-0.5 text-[10px] font-extrabold text-amber-300 backdrop-blur-xs">
                      <Award className="h-3 w-3" aria-hidden="true" />
                      <span>{uz ? `${level}-Daraja` : `Lvl ${level}`}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 pt-0">
                    <div>
                      <div className="flex items-end justify-between gap-2">
                        <div className="-mt-8 relative w-fit rounded-full bg-white p-1 shadow-xs dark:bg-slate-900">
                          <UserAvatarFrame
                            name={user.displayName}
                            isTeacher={user.role !== 'student'}
                            frameId={cosmetics?.equippedFrame}
                            photoUrl={user.photoUrl}
                            size="lg"
                          />
                        </div>

                        {isSelf && (
                          <span className="mb-1 rounded-md bg-teal-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                            {uz ? 'Siz' : 'You'}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 space-y-1">
                        <button
                          type="button"
                          onClick={() => onViewProfile(user.uid)}
                          className="block max-w-full truncate text-left font-display text-base font-extrabold text-slate-900 transition-colors hover:text-teal-700 dark:text-slate-100 dark:hover:text-teal-400"
                        >
                          {user.displayName}
                        </button>

                        {cosmetics?.equippedTitle && (
                          <UserTitleLabel
                            titleId={cosmetics.equippedTitle}
                            lang={lang}
                            className="block text-xs font-bold"
                          />
                        )}

                        <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                          @{user.username}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {getRoleBadge(user)}
                          {user.role === 'student' && user.gradeLevel && (
                            <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                              {getGradeLabel(user.gradeLevel, lang)}
                            </span>
                          )}
                          {studentGroup === 'navps' && (
                            <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                              NavPS
                            </span>
                          )}
                          {studentGroup === 'external' && (
                            <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                              {uz ? 'Tashqi' : 'Non-NavPS'}
                            </span>
                          )}
                        </div>

                        {schoolLabel && (
                          <p className="flex items-center gap-1 pt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            <School className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                            <span className="truncate">{schoolLabel}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-800/60">
                          <p className="text-[10px] font-semibold text-slate-400">XP</p>
                          <p className="font-mono-num flex items-center justify-center gap-1 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{earnedXp.toLocaleString()}</span>
                          </p>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-800/60">
                          <p className="text-[10px] font-semibold text-slate-400">
                            {uz ? 'Testlar' : 'Tests'}
                          </p>
                          <p className="font-mono-num text-xs font-extrabold text-slate-900 dark:text-slate-100">
                            {testsCount}
                          </p>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-800/60">
                          <p className="text-[10px] font-semibold text-slate-400">
                            {uz ? 'Eng yuqori' : 'Best'}
                          </p>
                          <p className="font-mono-num text-xs font-extrabold text-teal-700 dark:text-teal-400">
                            {testsCount > 0 ? `${bestPct}%` : '—'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewProfile(user.uid)}
                          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-bold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{uz ? 'Profilni ko‘rish' : 'View Profile'}</span>
                        </button>

                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenMessengerThread(
                                makeConversationId(currentUser.uid, user.uid).convId
                              )
                            }
                            aria-label={
                              uz
                                ? `${user.displayName}ga xabar yuborish`
                                : `Message ${user.displayName}`
                            }
                            title={uz ? 'Xabar yuborish' : 'Send Message'}
                            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}
