import { AttemptRecord } from '../data/subjects';
import { UILanguage } from '../types/quiz';

export interface StreakDayEntry {
  dateKey: string;
  label: string;
  completed: boolean;
  isToday: boolean;
}

export interface DailyStreakSummary {
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
  todayQuizCount: number;
  totalActiveDays: number;
  isAtRisk: boolean;
  last7Days: StreakDayEntry[];
}

const WEEKDAY_LABELS_UZ = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'] as const;
const WEEKDAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function addDaysToKey(dateKey: string, deltaDays: number): string {
  const dt = parseLocalDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function calculateDailyStreak(
  history: AttemptRecord[],
  lang: UILanguage,
  userUid?: string,
  now: Date = new Date()
): DailyStreakSummary {
  const dayCounts = new Map<string, number>();

  for (const item of history) {
    if (item.cheated) continue;
    if (userUid && item.userId && item.userId !== userUid) continue;
    if (!item.completedAt) continue;

    const parsed = new Date(item.completedAt);
    if (Number.isNaN(parsed.getTime())) continue;

    const key = toLocalDateKey(parsed);
    dayCounts.set(key, (dayCounts.get(key) ?? 0) + 1);
  }

  const todayKey = toLocalDateKey(now);
  const yesterdayKey = addDaysToKey(todayKey, -1);
  const todayQuizCount = dayCounts.get(todayKey) ?? 0;
  const completedToday = todayQuizCount > 0;

  let currentStreak = 0;
  if (dayCounts.has(todayKey)) {
    let cursor = todayKey;
    while (dayCounts.has(cursor)) {
      currentStreak += 1;
      cursor = addDaysToKey(cursor, -1);
    }
  } else if (dayCounts.has(yesterdayKey)) {
    let cursor = yesterdayKey;
    while (dayCounts.has(cursor)) {
      currentStreak += 1;
      cursor = addDaysToKey(cursor, -1);
    }
  }

  const sortedKeys = Array.from(dayCounts.keys()).sort();
  let longestStreak = 0;
  let running = 0;

  for (let i = 0; i < sortedKeys.length; i++) {
    if (i === 0 || addDaysToKey(sortedKeys[i - 1], 1) === sortedKeys[i]) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) {
      longestStreak = running;
    }
  }

  const weekdayLabels = lang === 'uz' ? WEEKDAY_LABELS_UZ : WEEKDAY_LABELS_EN;
  const last7Days: StreakDayEntry[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dateKey = addDaysToKey(todayKey, offset);
    const dayOfWeek = parseLocalDateKey(dateKey).getDay();
    last7Days.push({
      dateKey,
      label: weekdayLabels[dayOfWeek],
      completed: dayCounts.has(dateKey),
      isToday: offset === 0,
    });
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    completedToday,
    todayQuizCount,
    totalActiveDays: dayCounts.size,
    isAtRisk: !completedToday && currentStreak > 0,
    last7Days,
  };
}
