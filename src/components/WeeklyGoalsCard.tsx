import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowRight,
  Calculator,
  Check,
  Code2,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  Minus,
  Plus,
  RotateCcw,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AttemptRecord, SUBJECTS, pickText } from '../data/subjects';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { QuizSectionKind, SubjectId, UILanguage } from '../types/quiz';

interface WeeklyGoalsCardProps {
  lang: UILanguage;
  userUid: string;
  history: AttemptRecord[];
  prohibitedSubjects: ReadonlySet<SubjectId>;
  onStartSubjectQuiz: (id: SubjectId, kind?: QuizSectionKind) => void;
}

type WeeklyTargets = Record<SubjectId, number>;

const DEFAULT_WEEKLY_TARGET = 3;
const MAX_WEEKLY_TARGET = 20;

const DEFAULT_TARGETS: WeeklyTargets = {
  math: DEFAULT_WEEKLY_TARGET,
  history: DEFAULT_WEEKLY_TARGET,
  science: DEFAULT_WEEKLY_TARGET,
  computing: DEFAULT_WEEKLY_TARGET,
  english: DEFAULT_WEEKLY_TARGET,
  uzbek: DEFAULT_WEEKLY_TARGET,
};

const SUBJECT_ICONS: Record<SubjectId, typeof Calculator> = {
  math: Calculator,
  history: Landmark,
  science: FlaskConical,
  computing: Code2,
  english: Globe2,
  uzbek: Languages,
};

const SUBJECT_RING_STROKE: Record<SubjectId, string> = {
  math: '#0d9488',
  science: '#059669',
  computing: '#4f46e5',
  history: '#d97706',
  english: '#0284c7',
  uzbek: '#7c3aed',
};

function sanitizeTarget(value: unknown, fallback = DEFAULT_WEEKLY_TARGET): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(MAX_WEEKLY_TARGET, Math.round(value)));
}

function getCurrentWeekBounds(now: Date = new Date()): {
  startMs: number;
  endMs: number;
  rangeLabelEn: string;
  rangeLabelUz: string;
} {
  const day = now.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diffToMonday,
    0,
    0,
    0,
    0
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
    23,
    59,
    59,
    999
  );
  const nextMonday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 7,
    0,
    0,
    0,
    0
  );

  const fmtEn = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fmtUz = (d: Date) => {
    const months = [
      'Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn',
      'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek',
    ];
    return `${d.getDate()}-${months[d.getMonth()]}`;
  };

  return {
    startMs: monday.getTime(),
    endMs: nextMonday.getTime(),
    rangeLabelEn: `${fmtEn(monday)} – ${fmtEn(sunday)}`,
    rangeLabelUz: `${fmtUz(monday)} – ${fmtUz(sunday)}`,
  };
}

function CircularGoalRing({
  done,
  target,
  strokeColor,
}: {
  done: number;
  target: number;
  strokeColor: string;
}) {
  const size = 64;
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const isDisabled = target <= 0;
  const ratio = isDisabled ? 0 : Math.min(1, done / target);
  const dashOffset = circumference * (1 - ratio);
  const reached = !isDisabled && done >= target;

  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="6"
        />
        {!isDisabled && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={reached ? '#10b981' : strokeColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500 ease-out"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {isDisabled ? (
          <span className="text-[11px] font-bold text-slate-400">—</span>
        ) : reached ? (
          <Check className="h-5 w-5 text-emerald-600" strokeWidth={2.75} aria-hidden="true" />
        ) : (
          <span className="font-mono-num text-xs font-extrabold text-slate-900">
            {done}/{target}
          </span>
        )}
      </div>
    </div>
  );
}

export function WeeklyGoalsCard({
  lang,
  userUid,
  history,
  prohibitedSubjects,
  onStartSubjectQuiz,
}: WeeklyGoalsCardProps) {
  const uz = lang === 'uz';
  const [targets, setTargets] = useState<WeeklyTargets>(DEFAULT_TARGETS);
  const [hasDoc, setHasDoc] = useState(false);
  const [savingSubject, setSavingSubject] = useState<SubjectId | 'all' | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Keep a local ref of latest targets so rapid +/- clicks merge cleanly
  const targetsRef = useRef<WeeklyTargets>(DEFAULT_TARGETS);
  targetsRef.current = targets;

  useEffect(() => {
    if (!userUid) return;
    const goalRef = doc(db, 'weeklyGoals', userUid);
    const unsub = onSnapshot(
      goalRef,
      (snap) => {
        if (!snap.exists()) {
          setHasDoc(false);
          setTargets(DEFAULT_TARGETS);
          return;
        }
        setHasDoc(true);
        const raw = snap.data() as { targets?: Partial<Record<SubjectId, unknown>> };
        const rawTargets = raw?.targets ?? {};
        setTargets({
          math: sanitizeTarget(rawTargets.math),
          history: sanitizeTarget(rawTargets.history),
          science: sanitizeTarget(rawTargets.science),
          computing: sanitizeTarget(rawTargets.computing),
          english: sanitizeTarget(rawTargets.english),
          uzbek: sanitizeTarget(rawTargets.uzbek),
        });
      },
      (err) => {
        console.warn('weeklyGoals listener error:', err);
      }
    );

    return () => unsub();
  }, [userUid]);

  const weekBounds = useMemo(() => getCurrentWeekBounds(), []);

  const weeklyCounts = useMemo(() => {
    const counts: Record<SubjectId, number> = {
      math: 0,
      history: 0,
      science: 0,
      computing: 0,
      english: 0,
      uzbek: 0,
    };

    for (const item of history) {
      if (item.cheated) continue;
      if (userUid && item.userId && item.userId !== userUid) continue;
      const completedMs = new Date(item.completedAt).getTime();
      if (Number.isNaN(completedMs)) continue;
      if (completedMs >= weekBounds.startMs && completedMs < weekBounds.endMs) {
        if (item.subjectId in counts) {
          counts[item.subjectId] += 1;
        }
      }
    }
    return counts;
  }, [history, userUid, weekBounds.startMs, weekBounds.endMs]);

  const persistTargets = async (
    nextTargets: WeeklyTargets,
    activeKey: SubjectId | 'all'
  ) => {
    if (!userUid) return;
    const prevTargets = targetsRef.current;
    setTargets(nextTargets);
    setSavingSubject(activeKey);
    setSaveError(null);

    const path = `weeklyGoals/${userUid}`;
    const goalRef = doc(db, 'weeklyGoals', userUid);
    try {
      if (!hasDoc) {
        await setDoc(goalRef, {
          uid: userUid,
          targets: nextTargets,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setHasDoc(true);
      } else {
        await updateDoc(goalRef, {
          targets: nextTargets,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      setTargets(prevTargets);
      try {
        handleFirestoreError(err, hasDoc ? OperationType.UPDATE : OperationType.CREATE, path);
      } catch (wrapped) {
        console.error(wrapped);
        setSaveError(
          uz
            ? 'Haftalik maqsadni saqlab bo‘lmadi. Qayta urinib ko‘ring.'
            : 'Could not save weekly goal. Please try again.'
        );
      }
    } finally {
      setSavingSubject(null);
    }
  };

  const handleAdjustTarget = (subjectId: SubjectId, delta: number) => {
    const current = targetsRef.current[subjectId] ?? DEFAULT_WEEKLY_TARGET;
    const nextVal = Math.max(0, Math.min(MAX_WEEKLY_TARGET, current + delta));
    if (nextVal === current) return;
    void persistTargets(
      {
        ...targetsRef.current,
        [subjectId]: nextVal,
      },
      subjectId
    );
  };

  const handleResetDefaults = () => {
    void persistTargets({ ...DEFAULT_TARGETS }, 'all');
  };

  const totalWeeklyDone = SUBJECTS.reduce(
    (sum, s) => sum + (targets[s.id] > 0 ? weeklyCounts[s.id] : 0),
    0
  );
  const totalWeeklyTarget = SUBJECTS.reduce((sum, s) => sum + targets[s.id], 0);
  const activeGoalsCount = SUBJECTS.filter((s) => targets[s.id] > 0).length;
  const reachedGoalsCount = SUBJECTS.filter(
    (s) => targets[s.id] > 0 && weeklyCounts[s.id] >= targets[s.id]
  ).length;
  const isCustomized = SUBJECTS.some((s) => targets[s.id] !== DEFAULT_WEEKLY_TARGET);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Target className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {uz ? 'Haftalik Maqsadlar' : 'Weekly Goals'}
              </h2>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {uz ? weekBounds.rangeLabelUz : weekBounds.rangeLabelEn}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {uz
                ? 'Har bir fan uchun haftalik test maqsadini belgilang va bajarilishini kuzating'
                : 'Set a weekly quiz target for each subject and track your circular progress'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
            <span className="font-mono-num font-extrabold text-teal-700">
              {totalWeeklyDone}/{totalWeeklyTarget}
            </span>{' '}
            {uz ? 'test' : 'quizzes'} ·{' '}
            <span className="font-mono-num font-bold text-emerald-700">
              {reachedGoalsCount}/{activeGoalsCount}
            </span>{' '}
            {uz ? 'maqsad bajarildi' : 'goals met'}
          </span>

          {isCustomized && (
            <button
              type="button"
              disabled={savingSubject !== null}
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uz ? 'Standart (3)' : 'Reset (3)'}</span>
            </button>
          )}
        </div>
      </div>

      {saveError && (
        <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {saveError}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUBJECTS.map((subject) => {
          const Icon = SUBJECT_ICONS[subject.id];
          const target = targets[subject.id];
          const done = weeklyCounts[subject.id];
          const isProhibited = prohibitedSubjects.has(subject.id);
          const reached = target > 0 && done >= target;
          const pct = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;
          const remaining = Math.max(0, target - done);

          return (
            <div
              key={subject.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                reached
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <CircularGoalRing
                  done={done}
                  target={target}
                  strokeColor={SUBJECT_RING_STROKE[subject.id]}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <Icon className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                    <h3 className="truncate font-display text-sm font-bold text-slate-900">
                      {pickText(subject.shortLabel, lang)}
                    </h3>
                  </div>

                  <p
                    className={`mt-1 text-xs font-semibold ${
                      target === 0
                        ? 'text-slate-400'
                        : reached
                          ? 'text-emerald-700'
                          : 'text-slate-600'
                    }`}
                  >
                    {target === 0
                      ? uz
                        ? 'Maqsad o‘chirilgan'
                        : 'Goal paused'
                      : reached
                        ? uz
                          ? `Maqsad bajarildi! (${done}/${target})`
                          : `Goal reached! (${done}/${target})`
                        : uz
                          ? `${pct}% · yana ${remaining} ta test`
                          : `${pct}% · ${remaining} left this week`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {uz ? 'Maqsad:' : 'Target:'}
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                    <button
                      type="button"
                      aria-label={
                        uz
                          ? `${pickText(subject.shortLabel, lang)} maqsadini kamaytirish`
                          : `Decrease ${pickText(subject.shortLabel, lang)} weekly goal`
                      }
                      disabled={target <= 0 || savingSubject === subject.id}
                      onClick={() => handleAdjustTarget(subject.id, -1)}
                      className="flex h-7 w-7 items-center justify-center text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-mono-num min-w-[28px] text-center text-xs font-extrabold text-slate-900">
                      {target}
                    </span>
                    <button
                      type="button"
                      aria-label={
                        uz
                          ? `${pickText(subject.shortLabel, lang)} maqsadini oshirish`
                          : `Increase ${pickText(subject.shortLabel, lang)} weekly goal`
                      }
                      disabled={target >= MAX_WEEKLY_TARGET || savingSubject === subject.id}
                      onClick={() => handleAdjustTarget(subject.id, 1)}
                      className="flex h-7 w-7 items-center justify-center text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {!isProhibited && target > 0 && !reached && (
                  <button
                    type="button"
                    onClick={() => onStartSubjectQuiz(subject.id, 'test')}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50 hover:text-teal-800"
                  >
                    <span>{uz ? 'Test' : 'Start'}</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
