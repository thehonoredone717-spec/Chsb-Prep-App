import {
  Award,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  Lock,
  Medal,
  Moon,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunrise,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AttemptRecord } from '../data/subjects';
import { UILanguage } from '../types/quiz';
import {
  AchievementBadgeId,
  BadgeTier,
  EvaluatedAchievement,
  evaluateHistoryAchievements,
} from '../utils/achievements';

interface AchievementBadgesSectionProps {
  lang: UILanguage;
  history: AttemptRecord[];
  currentUserUid: string;
}

type BadgeFilter = 'all' | 'unlocked' | 'locked';

const BADGE_ICONS: Record<AchievementBadgeId, typeof Trophy> = {
  'perfect-score': Crown,
  'speed-demon': Zap,
  'night-owl': Moon,
  'early-bird': Sunrise,
  'challenge-champion': Timer,
  'hard-mode-hero': ShieldAlert,
  'golden-hat-trick': Trophy,
  polymath: Compass,
  'exam-specialist': Medal,
  'consistent-scholar': Flame,
  'spotlight-hunter': Sun,
  'first-victory': Sparkles,
};

const TIER_STYLES: Record<
  BadgeTier,
  {
    labelUz: string;
    labelEn: string;
    cardUnlocked: string;
    emblemUnlocked: string;
    tierTagUnlocked: string;
    barFill: string;
  }
> = {
  common: {
    labelUz: 'Oddiy',
    labelEn: 'Common',
    cardUnlocked:
      'border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/40 dark:border-emerald-500/35 dark:from-emerald-500/15 dark:via-slate-900 dark:to-teal-500/10',
    emblemUnlocked:
      'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/25',
    tierTagUnlocked:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300',
    barFill: 'bg-emerald-600',
  },
  rare: {
    labelUz: 'Noyob',
    labelEn: 'Rare',
    cardUnlocked:
      'border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/40 dark:border-indigo-500/35 dark:from-indigo-500/15 dark:via-slate-900 dark:to-sky-500/10',
    emblemUnlocked:
      'bg-gradient-to-br from-indigo-500 to-sky-600 text-white shadow-sm shadow-indigo-500/25',
    tierTagUnlocked:
      'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-500/35 dark:bg-indigo-500/15 dark:text-indigo-300',
    barFill: 'bg-indigo-600',
  },
  epic: {
    labelUz: 'Epik',
    labelEn: 'Epic',
    cardUnlocked:
      'border-cyan-200 bg-gradient-to-br from-cyan-50/80 via-white to-teal-50/40 dark:border-cyan-500/35 dark:from-cyan-500/15 dark:via-slate-900 dark:to-teal-500/10',
    emblemUnlocked:
      'bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-600 text-white shadow-md shadow-cyan-500/25',
    tierTagUnlocked:
      'border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-300',
    barFill: 'bg-cyan-600',
  },
  legendary: {
    labelUz: 'Afsonaviy',
    labelEn: 'Legendary',
    cardUnlocked:
      'border-amber-300 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60 dark:border-amber-500/40 dark:from-amber-500/15 dark:via-slate-900 dark:to-orange-500/10',
    emblemUnlocked:
      'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-md shadow-amber-500/30',
    tierTagUnlocked:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300',
    barFill: 'bg-amber-500',
  },
};

function formatUnlockDate(iso: string, lang: UILanguage): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString(lang === 'uz' ? 'uz-UZ' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function AchievementBadgesSection({
  lang,
  history,
  currentUserUid,
}: AchievementBadgesSectionProps) {
  const uz = lang === 'uz';
  const [filter, setFilter] = useState<BadgeFilter>('all');

  const personalAttempts = useMemo(() => {
    if (!currentUserUid) return history;
    return history.filter((item) => !item.userId || item.userId === currentUserUid);
  }, [history, currentUserUid]);

  const badges = useMemo<EvaluatedAchievement[]>(
    () => evaluateHistoryAchievements(personalAttempts),
    [personalAttempts]
  );

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const lockedCount = badges.length - unlockedCount;
  const completionPct = Math.round((unlockedCount / Math.max(1, badges.length)) * 100);

  const visibleBadges = useMemo(() => {
    const filtered =
      filter === 'unlocked'
        ? badges.filter((b) => b.unlocked)
        : filter === 'locked'
          ? badges.filter((b) => !b.unlocked)
          : badges;

    return filtered.slice().sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      return 0;
    });
  }, [badges, filter]);

  return (
    <section
      aria-labelledby="achievement-badges-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900"
    >
      {/* Header & Summary */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="achievement-badges-heading"
                className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-100"
              >
                {uz ? 'Yutuq Nishonlari (Achievements)' : 'Achievements & Visual Badges'}
              </h2>
              <span className="font-mono-num rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-800 dark:border-teal-500/35 dark:bg-teal-500/15 dark:text-teal-300">
                {unlockedCount} / {badges.length} ({completionPct}%)
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {uz
                ? 'Test natijalaringiz, tezligingiz va vaqt odatlaringizga qarab avtomatik beriladigan nishonlar'
                : 'Visual badges automatically unlocked by analyzing your quiz history, timing, and accuracy'}
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          role="group"
          aria-label={uz ? 'Nishonlarni saralash' : 'Filter achievement badges'}
          className="inline-flex shrink-0 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
        >
          {(
            [
              { key: 'all', label: uz ? `Barchasi (${badges.length})` : `All (${badges.length})` },
              { key: 'unlocked', label: uz ? `Ochilgan (${unlockedCount})` : `Earned (${unlockedCount})` },
              { key: 'locked', label: uz ? `Qulflangan (${lockedCount})` : `Locked (${lockedCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`min-h-[34px] rounded-md px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Overall Badge Completion Bar */}
      <div className="mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-600 via-emerald-500 to-amber-500 transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Badges Grid */}
      {visibleBadges.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <Trophy className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {filter === 'unlocked'
              ? uz
                ? 'Hali birorta nishon ochilmagan'
                : 'No achievement badges earned yet'
              : uz
                ? 'Barcha nishonlar ochib bo‘lingan!'
                : 'All achievement badges have been unlocked!'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {filter === 'unlocked'
              ? uz
                ? 'Test topshirib, birinchi yutuq nishoningizni qo‘lga kiriting.'
                : 'Complete a quiz to start earning your first visual badges.'
              : uz
                ? 'Ajoyib natija — barcha tarixiy yutuqlarni zabt etdingiz.'
                : 'Outstanding mastery across every badge milestone.'}
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleBadges.map((badge) => {
            const Icon = BADGE_ICONS[badge.id];
            const tierMeta = TIER_STYLES[badge.tier];
            const progressPct = Math.min(
              100,
              Math.max(0, Math.round((badge.progressCurrent / Math.max(1, badge.progressTarget)) * 100))
            );
            const unlockDateStr = badge.unlockedAt ? formatUnlockDate(badge.unlockedAt, lang) : '';

            return (
              <article
                key={badge.id}
                className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all ${
                  badge.unlocked
                    ? tierMeta.cardUnlocked
                    : 'border-slate-200/90 bg-slate-50/70 opacity-85 dark:border-slate-700/80 dark:bg-slate-800/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5">
                    {/* Visual Emblem Shield */}
                    <div
                      className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform ${
                        badge.unlocked
                          ? tierMeta.emblemUnlocked
                          : 'border border-dashed border-slate-300 bg-slate-200/70 text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-500'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {!badge.unlocked && (
                        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 shadow-xs dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400">
                          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          badge.unlocked
                            ? tierMeta.tierTagUnlocked
                            : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                        }`}
                      >
                        {uz ? tierMeta.labelUz : tierMeta.labelEn}
                      </span>
                      {badge.unlocked && unlockDateStr && (
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {unlockDateStr}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3
                    className={`mt-3 font-display text-sm font-extrabold ${
                      badge.unlocked
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {badge.title[lang]}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {badge.description[lang]}
                  </p>
                </div>

                <div className="mt-3.5 border-t border-slate-200/70 pt-2.5 dark:border-slate-700/70">
                  {badge.unlocked ? (
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{uz ? 'Qo‘lga kiritilgan' : 'Earned'}</span>
                      </span>
                      {badge.evidence && (
                        <span className="truncate font-mono-num font-semibold text-slate-600 dark:text-slate-300">
                          {badge.evidence[lang]}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>{uz ? 'Jarayon' : 'Progress'}</span>
                        <span className="font-mono-num">
                          {badge.progressCurrent} / {badge.progressTarget}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${tierMeta.barFill}`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
