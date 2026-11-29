import { AttemptRecord, SUBJECT_MAP, pickText } from '../data/subjects';
import { SubjectId, UILanguage } from '../types/quiz';
import { getSpotlightSubject } from './xpAndStore';

export type BadgeTier = 'common' | 'rare' | 'epic' | 'legendary';

export type AchievementBadgeId =
  | 'first-victory'
  | 'perfect-score'
  | 'night-owl'
  | 'early-bird'
  | 'speed-demon'
  | 'challenge-champion'
  | 'hard-mode-hero'
  | 'polymath'
  | 'consistent-scholar'
  | 'exam-specialist'
  | 'golden-hat-trick'
  | 'spotlight-hunter';

export interface EvaluatedAchievement {
  id: AchievementBadgeId;
  tier: BadgeTier;
  title: { uz: string; en: string };
  description: { uz: string; en: string };
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
  unlockedAt?: string;
  evidence?: { uz: string; en: string };
}

function getLocalHour(isoStr: string): number | null {
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.getHours();
}

function toDateKey(isoStr: string): string | null {
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return null;
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function computeLongestActiveDayStreak(attempts: AttemptRecord[]): number {
  const dayKeys = Array.from(
    new Set(attempts.map((a) => toDateKey(a.completedAt)).filter((v): v is string => Boolean(v)))
  ).sort();

  if (dayKeys.length === 0) return 0;
  let longest = 1;
  let current = 1;

  for (let i = 1; i < dayKeys.length; i++) {
    const [py, pm, pd] = dayKeys[i - 1].split('-').map(Number);
    const [cy, cm, cd] = dayKeys[i].split('-').map(Number);
    const prevMs = Date.UTC(py, pm - 1, pd);
    const curMs = Date.UTC(cy, cm - 1, cd);
    const diffDays = Math.round((curMs - prevMs) / 86_400_000);
    if (diffDays === 1) {
      current += 1;
      if (current > longest) longest = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return longest;
}

function formatEvidenceSubject(subjectId: SubjectId, lang: UILanguage): string {
  const sub = SUBJECT_MAP[subjectId];
  return sub ? pickText(sub.shortLabel, lang) : subjectId;
}

function formatDurationShort(seconds: number, lang: UILanguage): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) {
    return lang === 'uz' ? `${secs} son` : `${secs}s`;
  }
  return lang === 'uz' ? `${mins} daq ${secs} son` : `${mins}m ${secs}s`;
}

export function evaluateHistoryAchievements(history: AttemptRecord[]): EvaluatedAchievement[] {
  const cleanAsc = history
    .filter((h) => !h.cheated)
    .slice()
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());

  // 1. First Victory
  const firstAttempt = cleanAsc[0];

  // 2. Perfect Score (100% / all answers right)
  const perfectAttempt = cleanAsc.find((h) => h.total > 0 && (h.percentage === 100 || h.score === h.total));

  // 3. Night Owl (22:00 - 04:59 local time)
  const nightOwlAttempt = cleanAsc.find((h) => {
    const hr = getLocalHour(h.completedAt);
    return hr !== null && (hr >= 22 || hr < 5);
  });

  // 4. Early Bird (05:00 - 08:59 local time)
  const earlyBirdAttempt = cleanAsc.find((h) => {
    const hr = getLocalHour(h.completedAt);
    return hr !== null && hr >= 5 && hr < 9;
  });

  // 5. Speed Demon (20+ questions completed in <= 300s with >= 80% accuracy)
  const speedQualifying = cleanAsc
    .filter((h) => h.total >= 20 && h.elapsedSeconds > 0 && h.elapsedSeconds <= 300 && h.percentage >= 80)
    .sort((a, b) => a.elapsedSeconds - b.elapsedSeconds);
  const speedAttempt = speedQualifying[0];

  // 6. Challenge Champion (Challenge Mode completed cleanly with >= 66% / Grade 4+)
  const challengeAttempt = cleanAsc.find((h) => h.challengeMode === true && h.percentage >= 66);

  // 7. Hard Mode Hero (Hard difficulty with Grade 5 / 86%+)
  const hardHeroAttempt = cleanAsc.find(
    (h) => h.difficulty === 'hard' && (h.grade === 5 || h.percentage >= 86)
  );

  // 8. Polymath (All 6 subjects attempted)
  const testedSubjects = new Set<SubjectId>();
  let sixthSubjectAttempt: AttemptRecord | undefined;
  for (const item of cleanAsc) {
    if (!testedSubjects.has(item.subjectId)) {
      testedSubjects.add(item.subjectId);
      if (testedSubjects.size === 6 && !sixthSubjectAttempt) {
        sixthSubjectAttempt = item;
      }
    }
  }

  // 9. Consistent Scholar (3+ consecutive active days)
  const longestStreak = computeLongestActiveDayStreak(cleanAsc);

  // 10. Exam Specialist (3 official exam attempts with Grade 5)
  const examFives = cleanAsc.filter((h) => h.mode === 'exam' && h.grade === 5);

  // 11. Golden Hat-Trick (3 consecutive Grade 5 attempts)
  let currentFives = 0;
  let maxFives = 0;
  let hatTrickAttempt: AttemptRecord | undefined;
  for (const item of cleanAsc) {
    if (item.grade === 5) {
      currentFives += 1;
      if (currentFives > maxFives) maxFives = currentFives;
      if (currentFives >= 3 && !hatTrickAttempt) {
        hatTrickAttempt = item;
      }
    } else {
      currentFives = 0;
    }
  }

  // 12. Spotlight Hunter (Quiz completed on daily spotlight subject)
  const spotlightAttempt = cleanAsc.find((h) => {
    const dateStr = h.completedAt ? h.completedAt.slice(0, 10) : '';
    if (!dateStr) return false;
    return h.subjectId === getSpotlightSubject(dateStr);
  });

  return [
    {
      id: 'perfect-score',
      tier: 'legendary',
      title: { uz: 'Mukammal Natija', en: 'Perfect Score' },
      description: {
        uz: 'Biror testda 100% (barcha savollar to‘g‘ri) natija ko‘rsating.',
        en: 'Score 100% with every answer correct on a quiz.',
      },
      unlocked: Boolean(perfectAttempt),
      progressCurrent: perfectAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: perfectAttempt?.completedAt,
      evidence: perfectAttempt
        ? {
            uz: `${formatEvidenceSubject(perfectAttempt.subjectId, 'uz')} · ${perfectAttempt.score}/${perfectAttempt.total} (100%)`,
            en: `${formatEvidenceSubject(perfectAttempt.subjectId, 'en')} · ${perfectAttempt.score}/${perfectAttempt.total} (100%)`,
          }
        : undefined,
    },
    {
      id: 'speed-demon',
      tier: 'epic',
      title: { uz: 'Tezkor Chaqmoq', en: 'Speed Demon' },
      description: {
        uz: 'Kamida 20 savolli testni 5 daqiqadan tez va 80%+ bilan yakunlang.',
        en: 'Finish a 20+ question quiz under 5 minutes with 80%+ accuracy.',
      },
      unlocked: Boolean(speedAttempt),
      progressCurrent: speedAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: speedAttempt?.completedAt,
      evidence: speedAttempt
        ? {
            uz: `${formatEvidenceSubject(speedAttempt.subjectId, 'uz')} · ${formatDurationShort(speedAttempt.elapsedSeconds, 'uz')} (${speedAttempt.percentage}%)`,
            en: `${formatEvidenceSubject(speedAttempt.subjectId, 'en')} · ${formatDurationShort(speedAttempt.elapsedSeconds, 'en')} (${speedAttempt.percentage}%)`,
          }
        : undefined,
    },
    {
      id: 'night-owl',
      tier: 'rare',
      title: { uz: 'Tungi Boyo‘g‘li', en: 'Night Owl' },
      description: {
        uz: 'Kechki 22:00 dan tonggi 05:00 gacha bo‘lgan vaqtda test yakunlang.',
        en: 'Complete a quiz late at night between 10:00 PM and 5:00 AM.',
      },
      unlocked: Boolean(nightOwlAttempt),
      progressCurrent: nightOwlAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: nightOwlAttempt?.completedAt,
      evidence: nightOwlAttempt
        ? {
            uz: `${formatEvidenceSubject(nightOwlAttempt.subjectId, 'uz')} · ${new Date(nightOwlAttempt.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            en: `${formatEvidenceSubject(nightOwlAttempt.subjectId, 'en')} · ${new Date(nightOwlAttempt.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          }
        : undefined,
    },
    {
      id: 'early-bird',
      tier: 'common',
      title: { uz: 'Tonggi Qush', en: 'Early Bird' },
      description: {
        uz: 'Ertalab soat 05:00 dan 09:00 gacha bo‘lgan vaqtda test topshiring.',
        en: 'Complete a morning study quiz between 5:00 AM and 9:00 AM.',
      },
      unlocked: Boolean(earlyBirdAttempt),
      progressCurrent: earlyBirdAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: earlyBirdAttempt?.completedAt,
      evidence: earlyBirdAttempt
        ? {
            uz: `${formatEvidenceSubject(earlyBirdAttempt.subjectId, 'uz')} · ${new Date(earlyBirdAttempt.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            en: `${formatEvidenceSubject(earlyBirdAttempt.subjectId, 'en')} · ${new Date(earlyBirdAttempt.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          }
        : undefined,
    },
    {
      id: 'challenge-champion',
      tier: 'epic',
      title: { uz: 'Challenge Chempioni', en: 'Challenge Conqueror' },
      description: {
        uz: '10 daqiqalik Challenge rejimida kamida 66% (4/5 baho) oling.',
        en: 'Pass a 10-minute Challenge Mode quiz with at least 66% (Grade 4+).',
      },
      unlocked: Boolean(challengeAttempt),
      progressCurrent: challengeAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: challengeAttempt?.completedAt,
      evidence: challengeAttempt
        ? {
            uz: `${formatEvidenceSubject(challengeAttempt.subjectId, 'uz')} · ${challengeAttempt.percentage}% (2× XP)`,
            en: `${formatEvidenceSubject(challengeAttempt.subjectId, 'en')} · ${challengeAttempt.percentage}% (2× XP)`,
          }
        : undefined,
    },
    {
      id: 'hard-mode-hero',
      tier: 'legendary',
      title: { uz: 'Qiyin Daraja Ustasi', en: 'Hard Mode Master' },
      description: {
        uz: 'Qiyin (Hard) darajadagi testda 5 baho (86%+) qo‘lga kiriting.',
        en: 'Achieve Grade 5 (86%+) on a Hard difficulty quiz.',
      },
      unlocked: Boolean(hardHeroAttempt),
      progressCurrent: hardHeroAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: hardHeroAttempt?.completedAt,
      evidence: hardHeroAttempt
        ? {
            uz: `${formatEvidenceSubject(hardHeroAttempt.subjectId, 'uz')} · ${hardHeroAttempt.percentage}%`,
            en: `${formatEvidenceSubject(hardHeroAttempt.subjectId, 'en')} · ${hardHeroAttempt.percentage}%`,
          }
        : undefined,
    },
    {
      id: 'golden-hat-trick',
      tier: 'legendary',
      title: { uz: 'Oltin Xet-Trik', en: 'Golden Hat-Trick' },
      description: {
        uz: 'Ketma-ket 3 ta testda 5 (a’lo) baho oling.',
        en: 'Earn Grade 5 on 3 consecutive clean quiz attempts.',
      },
      unlocked: Boolean(hatTrickAttempt),
      progressCurrent: Math.min(3, maxFives),
      progressTarget: 3,
      unlockedAt: hatTrickAttempt?.completedAt,
      evidence: hatTrickAttempt
        ? {
            uz: 'Ketma-ket 3× 5 baho',
            en: '3 consecutive Grade 5 runs',
          }
        : undefined,
    },
    {
      id: 'polymath',
      tier: 'epic',
      title: { uz: 'Barcha Fanlar Ustasi', en: 'Subject Polymath' },
      description: {
        uz: 'Barcha 6 ta fandan kamida bittadan test yakunlang.',
        en: 'Complete at least 1 clean quiz in all 6 subjects.',
      },
      unlocked: testedSubjects.size >= 6,
      progressCurrent: Math.min(6, testedSubjects.size),
      progressTarget: 6,
      unlockedAt: sixthSubjectAttempt?.completedAt,
      evidence:
        testedSubjects.size >= 6
          ? {
              uz: '6/6 fan yakunlandi',
              en: 'All 6/6 subjects completed',
            }
          : undefined,
    },
    {
      id: 'exam-specialist',
      tier: 'rare',
      title: { uz: 'Imtihon Ustasi', en: 'Exam Specialist' },
      description: {
        uz: 'Rasmiy Imtihon (Exam) rejimida 3 marta 5 baho oling.',
        en: 'Score Grade 5 in official Exam mode 3 times.',
      },
      unlocked: examFives.length >= 3,
      progressCurrent: Math.min(3, examFives.length),
      progressTarget: 3,
      unlockedAt: examFives[2]?.completedAt,
      evidence:
        examFives.length >= 3
          ? {
              uz: `${examFives.length} ta Imtihon 5 bahosi`,
              en: `${examFives.length} Exam Grade 5s`,
            }
          : undefined,
    },
    {
      id: 'consistent-scholar',
      tier: 'rare',
      title: { uz: 'Barqaror Bilimdon', en: 'Consistent Scholar' },
      description: {
        uz: 'Ketma-ket 3 kun davomida har kuni kamida 1 ta test ishlang.',
        en: 'Complete quizzes across 3 consecutive calendar days.',
      },
      unlocked: longestStreak >= 3,
      progressCurrent: Math.min(3, longestStreak),
      progressTarget: 3,
      evidence:
        longestStreak >= 3
          ? {
              uz: `Eng uzun seriya: ${longestStreak} kun`,
              en: `Longest streak: ${longestStreak} days`,
            }
          : undefined,
    },
    {
      id: 'spotlight-hunter',
      tier: 'common',
      title: { uz: 'Kun Fani Ovchisi', en: 'Spotlight Hunter' },
      description: {
        uz: 'Kunlik Spotlight tanlangan fandan test yakunlab 1.5× XP oling.',
        en: 'Complete a quiz in the active daily Spotlight subject.',
      },
      unlocked: Boolean(spotlightAttempt),
      progressCurrent: spotlightAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: spotlightAttempt?.completedAt,
      evidence: spotlightAttempt
        ? {
            uz: `${formatEvidenceSubject(spotlightAttempt.subjectId, 'uz')} · 1.5× Spotlight`,
            en: `${formatEvidenceSubject(spotlightAttempt.subjectId, 'en')} · 1.5× Spotlight`,
          }
        : undefined,
    },
    {
      id: 'first-victory',
      tier: 'common',
      title: { uz: 'Ilk G‘alaba', en: 'First Victory' },
      description: {
        uz: 'Platformadagi birinchi halol test urinishingizni yakunlang.',
        en: 'Complete your very first clean quiz attempt.',
      },
      unlocked: Boolean(firstAttempt),
      progressCurrent: firstAttempt ? 1 : 0,
      progressTarget: 1,
      unlockedAt: firstAttempt?.completedAt,
      evidence: firstAttempt
        ? {
            uz: `${formatEvidenceSubject(firstAttempt.subjectId, 'uz')} · ${firstAttempt.percentage}%`,
            en: `${formatEvidenceSubject(firstAttempt.subjectId, 'en')} · ${firstAttempt.percentage}%`,
          }
        : undefined,
    },
  ];
}
