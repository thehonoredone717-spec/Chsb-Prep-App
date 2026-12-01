import {
  AlertTriangle,
  Award,
  BarChart3,
  Coins,
  Download,
  FileText,
  Printer,
  School,
  Share2,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatSchoolLocation, getSchoolDisplayLabel, isSameSchoolIdentity } from '../data/schools';
import { AttemptRecord, SUBJECTS, SUBJECT_MAP, UI_COPY, pickText } from '../data/subjects';
import { UserProfile, isGulasalStudent, isNavPsStudent } from '../firebase';
import { GradeLevel, QuizSectionKind, SubjectId, UILanguage } from '../types/quiz';
import { generateSchoolPdfReport } from '../utils/generateSchoolPdfReport';
import { GRADE_LEVELS, formatTime, getDifficultyLabel, getGradeLabel } from '../utils/quizEngine';
import { UserCosmetics, computeAttemptXp } from '../utils/xpAndStore';
import { CertificateModal } from './CertificateModal';
import { SubjectGradeChart } from './SubjectGradeChart';
import { TeacherScope } from './TopBar';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface ResultsHistoryViewProps {
  lang: UILanguage;
  history: AttemptRecord[];
  teacherScope: TeacherScope;
  isFullAdmin?: boolean;
  currentUser?: UserProfile;
  usersList: UserProfile[];
  cosmeticsMap?: Record<string, UserCosmetics>;
  onDeleteAttempt: (attemptId: string) => void;
  onClearAllAttempts: () => void;
  onOpenSubjectQuiz: (id: SubjectId, kind?: QuizSectionKind) => void;
  onShareAttempt?: (attempt: AttemptRecord) => void;
  onViewProfile?: (uid: string) => void;
}

export function ResultsHistoryView({
  lang,
  history,
  teacherScope,
  isFullAdmin = false,
  currentUser,
  usersList,
  cosmeticsMap = {},
  onDeleteAttempt,
  onClearAllAttempts,
  onOpenSubjectQuiz,
  onShareAttempt,
  onViewProfile,
}: ResultsHistoryViewProps) {
  const copy = UI_COPY[lang];
  const isAnyTeacher = teacherScope !== 'none';
  const isSchoolScopedTeacher = isAnyTeacher && !isFullAdmin;
  const teacherHasAssignedSchool = Boolean(
    currentUser?.region && currentUser?.city && currentUser?.school
  );
  const canManage = isFullAdmin;
  const [studentFilter, setStudentFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<'all' | 'navps' | 'external'>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [selectedCertAttempt, setSelectedCertAttempt] = useState<AttemptRecord | null>(null);

  const uz = lang === 'uz';

  const userByUid = useMemo(() => {
    const map = new Map<string, UserProfile>();
    usersList.forEach((u) => map.set(u.uid, u));
    return map;
  }, [usersList]);

  const isAttemptNavPs = (item: AttemptRecord): boolean => {
    const profile = item.userId ? userByUid.get(item.userId) : undefined;
    if (profile) {
      if (profile.role !== 'student') return false;
      return isNavPsStudent(profile);
    }
    return !isGulasalStudent({
      displayName: item.studentName,
      username: item.username,
    });
  };

  const studentOptions = useMemo(() => {
    if (isSchoolScopedTeacher && !teacherHasAssignedSchool) return [];
    const map = new Map<
      string,
      { userId: string; label: string; isNavPs: boolean; gradeLevel?: GradeLevel }
    >();
    usersList.forEach((u) => {
      if (u.role !== 'student') return;
      if (isSchoolScopedTeacher && !isSameSchoolIdentity(u, currentUser)) return;
      const navps = isNavPsStudent(u);
      const gradeTag = u.gradeLevel ? ` · ${getGradeLabel(u.gradeLevel, lang)}` : '';
      const schoolTag = u.school ? ` · ${getSchoolDisplayLabel(u.school, lang)}` : '';
      map.set(u.uid, {
        userId: u.uid,
        label: `${u.displayName} [${navps ? 'NavPS' : uz ? 'Tashqi' : 'Non-NavPS'}${gradeTag}${schoolTag}] (@${u.username})`,
        isNavPs: navps,
        gradeLevel: u.gradeLevel,
      });
    });
    history.forEach((item) => {
      if (item.userId && !map.has(item.userId)) {
        const profile = userByUid.get(item.userId);
        if (
          isSchoolScopedTeacher &&
          !isSameSchoolIdentity(profile || item, currentUser)
        ) {
          return;
        }
        const navps = !isGulasalStudent({
          displayName: item.studentName,
          username: item.username,
        });
        map.set(item.userId, {
          userId: item.userId,
          label: `${item.studentName || item.username || item.userId} [${navps ? 'NavPS' : uz ? 'Tashqi' : 'Non-NavPS'}] ${item.username ? `(@${item.username})` : ''}`.trim(),
          isNavPs: navps,
          gradeLevel: profile?.gradeLevel,
        });
      }
    });
    return Array.from(map.values())
      .filter((opt) => {
        if (groupFilter === 'navps' && !opt.isNavPs) return false;
        if (groupFilter === 'external' && opt.isNavPs) return false;
        if (gradeFilter !== 'all' && opt.gradeLevel !== gradeFilter) return false;
        return true;
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [
    history,
    usersList,
    groupFilter,
    gradeFilter,
    lang,
    uz,
    isSchoolScopedTeacher,
    teacherHasAssignedSchool,
    currentUser,
    userByUid,
  ]);

  const filteredHistory = useMemo(() => {
    if (isSchoolScopedTeacher && !teacherHasAssignedSchool) return [];
    return history.filter((item) => {
      if (!isAnyTeacher && currentUser?.uid && item.userId && item.userId !== currentUser.uid) {
        return false;
      }
      if (isSchoolScopedTeacher) {
        const studentProfile = item.userId ? userByUid.get(item.userId) : undefined;
        const matchesItem = isSameSchoolIdentity(item, currentUser);
        const matchesProfile = isSameSchoolIdentity(studentProfile, currentUser);
        if (!matchesItem && !matchesProfile) {
          return false;
        }
      }
      if (teacherScope === 'computing' && item.subjectId !== 'computing') {
        return false;
      }
      if (teacherScope === 'math' && item.subjectId !== 'math') {
        return false;
      }
      if (teacherScope === 'science' && item.subjectId !== 'science') {
        return false;
      }
      if (teacherScope === 'english' && item.subjectId !== 'english') {
        return false;
      }
      if (teacherScope === 'history' && item.subjectId !== 'history') {
        return false;
      }
      if (teacherScope === 'uzbek' && item.subjectId !== 'uzbek') {
        return false;
      }
      if (isAnyTeacher && groupFilter !== 'all') {
        const navps = isAttemptNavPs(item);
        if (groupFilter === 'navps' && !navps) return false;
        if (groupFilter === 'external' && navps) return false;
      }
      if (isAnyTeacher && gradeFilter !== 'all') {
        const studentProfile = item.userId ? userByUid.get(item.userId) : undefined;
        if (studentProfile?.gradeLevel !== gradeFilter) return false;
      }
      if (isAnyTeacher && studentFilter !== 'all' && item.userId !== studentFilter) {
        return false;
      }
      if (
        teacherScope !== 'computing' &&
        teacherScope !== 'math' &&
        teacherScope !== 'science' &&
        teacherScope !== 'english' &&
        teacherScope !== 'history' &&
        teacherScope !== 'uzbek' &&
        subjectFilter !== 'all' &&
        item.subjectId !== subjectFilter
      ) {
        return false;
      }
      return true;
    });
  }, [
    history,
    teacherScope,
    isAnyTeacher,
    isSchoolScopedTeacher,
    teacherHasAssignedSchool,
    currentUser,
    groupFilter,
    gradeFilter,
    studentFilter,
    subjectFilter,
    userByUid,
  ]);

  const teacherStats = useMemo(() => {
    const total = filteredHistory.length;
    const uniqueStudents = new Set(
      filteredHistory.map((h) => h.userId || h.username || 'unknown')
    ).size;
    const avgPct =
      total > 0
        ? Math.round(
            filteredHistory.reduce((sum, item) => sum + item.percentage, 0) / total
          )
        : 0;
    const gradeFives = filteredHistory.filter((item) => item.grade === 5).length;
    const gradeFours = filteredHistory.filter((item) => item.grade === 4).length;
    const gradeThrees = filteredHistory.filter((item) => item.grade <= 3).length;

    const fivePct = total > 0 ? Math.round((gradeFives / total) * 100) : 0;
    const fourPct = total > 0 ? Math.round((gradeFours / total) * 100) : 0;
    const threePct = total > 0 ? Math.max(0, 100 - fivePct - fourPct) : 0;
    const totalTestXp = filteredHistory.reduce((sum, item) => sum + computeAttemptXp(item), 0);

    return { total, uniqueStudents, avgPct, gradeFives, gradeFours, gradeThrees, fivePct, fourPct, threePct, totalTestXp };
  }, [filteredHistory]);

  // Top 3 Scholars / Leaderboard
  const topScholars = useMemo(() => {
    return [...filteredHistory]
      .filter((h) => !h.cheated)
      .sort((a, b) => b.percentage - a.percentage || a.elapsedSeconds - b.elapsedSeconds)
      .slice(0, 3);
  }, [filteredHistory]);

  const exportGradebookCsv = () => {
    if (filteredHistory.length === 0) return;
    const headers = [
      'No',
      uz ? "O'quvchi ismi" : 'Student Name',
      'Username',
      uz ? 'Viloyat' : 'Region',
      uz ? 'Tuman / Shahar' : 'City / District',
      uz ? 'Maktab' : 'School',
      uz ? 'Sinf' : 'Class / Grade',
      uz ? 'Fan' : 'Subject',
      uz ? 'Daraja' : 'Difficulty',
      'Variant',
      uz ? 'Rejim' : 'Mode',
      uz ? 'Ball' : 'Score',
      uz ? 'Jami' : 'Total',
      uz ? 'Foiz' : 'Percentage',
      uz ? 'Baho' : 'Grade',
      uz ? 'Vaqt (soniya)' : 'Time (sec)',
      uz ? 'Topshirilgan vaqt' : 'Completed Date',
      uz ? 'Qoidabuzarlik' : 'Cheated',
    ];

    const rows = filteredHistory.map((item, idx) => {
      const subject = SUBJECT_MAP[item.subjectId];
      const subjectName = subject ? pickText(subject.shortLabel, lang) : item.subjectId;
      const profile = item.userId ? userByUid.get(item.userId) : undefined;
      const rowRegion = profile?.region || item.region || '';
      const rowCity = profile?.city || item.city || '';
      const rowSchool = profile?.school || item.school || '';
      return [
        idx + 1,
        `"${(item.studentName || item.username || 'Student').replace(/"/g, '""')}"`,
        `"${(item.username || '').replace(/"/g, '""')}"`,
        `"${rowRegion.replace(/"/g, '""')}"`,
        `"${rowCity.replace(/"/g, '""')}"`,
        `"${getSchoolDisplayLabel(rowSchool, lang).replace(/"/g, '""')}"`,
        `"${profile?.gradeLevel ? getGradeLabel(profile.gradeLevel, lang) : ''}"`,
        `"${subjectName.replace(/"/g, '""')}"`,
        `"${item.difficulty || ''}"`,
        `"${item.variant || ''}"`,
        item.mode,
        item.score,
        item.total,
        `${item.percentage}%`,
        item.grade,
        item.elapsedSeconds,
        `"${item.completedAt}"`,
        item.cheated ? 'YES' : 'NO',
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ChSB_Gradebook_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportPdfReport = () => {
    if (filteredHistory.length === 0) return;
    generateSchoolPdfReport({
      history: filteredHistory,
      currentUser,
      lang,
    });
  };

  const printGradebook = () => {
    window.print();
  };

  const headingTitle =
    teacherScope === 'all'
      ? copy.ownerResultsTitle
      : teacherScope === 'computing'
        ? copy.computingResultsTitle
        : teacherScope === 'math'
          ? copy.mathResultsTitle
          : teacherScope === 'science'
            ? copy.scienceResultsTitle
            : teacherScope === 'english'
              ? copy.englishResultsTitle
              : teacherScope === 'history'
                ? copy.historyResultsTitle
                : teacherScope === 'uzbek'
                  ? copy.uzbekResultsTitle
                  : copy.historyTitle;

  return (
    <section className="space-y-6">
      {/* Header and Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {headingTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{copy.gradingScaleNote}</p>
          <p className="mt-0.5 text-xs text-slate-500">{copy.resultsSyncNote}</p>
          {isSchoolScopedTeacher && teacherHasAssignedSchool && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">
              <School className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatSchoolLocation(currentUser, lang)}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          {filteredHistory.length > 0 && (
            <>
              <button
                type="button"
                onClick={exportPdfReport}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-rose-700 px-3.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700"
                title={uz ? "Maktab ma'muriyati uchun rasmiy PDF hisobotni yuklab olish" : 'Export Official School PDF Report'}
              >
                <FileText className="h-4 w-4" />
                <span>{uz ? 'PDF Hisobot (Maktab)' : 'Export PDF Report'}</span>
              </button>

              <button
                type="button"
                onClick={exportGradebookCsv}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                title={uz ? 'Excel / CSV formatida yuklab olish' : 'Export as CSV'}
              >
                <Download className="h-4 w-4 text-teal-700" />
                <span>{uz ? 'CSV / Excel' : 'Export CSV'}</span>
              </button>

              <button
                type="button"
                onClick={printGradebook}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-3.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                title={uz ? 'Qaydnomani chop etish' : 'Print Gradebook'}
              >
                <Printer className="h-4 w-4" />
                <span>{uz ? 'Chop etish' : 'Print'}</span>
              </button>
            </>
          )}

          {canManage && history.length > 0 && (
            <button
              type="button"
              onClick={onClearAllAttempts}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{copy.clearHistory}</span>
            </button>
          )}
        </div>
      </div>

      {isSchoolScopedTeacher && !teacherHasAssignedSchool && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-bold">
              {uz
                ? 'Sizga hali hudud va maktab biriktirilmagan'
                : 'Your school has not been assigned yet'}
            </p>
            <p className="mt-0.5 text-xs font-medium text-amber-800">
              {uz
                ? 'Natijalarni ko‘rish uchun Owner foydalanuvchilar bo‘limidan sizning viloyat, tuman/shahar va maktabingizni belgilashi kerak.'
                : 'An Owner must assign your Region, City/District, and School in Users Management before you can view your school results.'}
            </p>
          </div>
        </div>
      )}

      {/* Summary Stats Cards */}
      <div className="space-y-4">
        {isAnyTeacher ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">{copy.totalAttempts}</p>
              <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
                {teacherStats.total}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">{copy.activeStudents}</p>
              <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
                {teacherStats.uniqueStudents}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">{copy.averagePct}</p>
              <p className="font-mono-num mt-1 text-2xl font-bold text-teal-700">
                {teacherStats.avgPct}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">{copy.gradeFiveCount}</p>
              <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700">
                {teacherStats.gradeFives}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">
                {uz ? 'Topshirilgan testlar' : 'Completed Tests'}
              </p>
              <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
                {teacherStats.total}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">{copy.averagePct}</p>
              <p className="font-mono-num mt-1 text-2xl font-bold text-teal-700">
                {teacherStats.avgPct}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">{copy.gradeFiveCount}</p>
              <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700">
                {teacherStats.gradeFives}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 shadow-xs">
              <p className="text-xs font-medium text-amber-800">
                {uz ? 'Testlardan olingan XP' : 'Test XP Earned'}
              </p>
              <p className="font-mono-num mt-1 flex items-center gap-1.5 text-2xl font-bold text-amber-700">
                <Coins className="h-5 w-5 text-amber-600" aria-hidden="true" />
                <span>+{teacherStats.totalTestXp.toLocaleString()} XP</span>
              </p>
            </div>
          </div>
        )}

        {/* D3 Subject Grade & Score Progression Chart */}
        <SubjectGradeChart lang={lang} history={filteredHistory} />

        {/* Grade Distribution Bar & Top Scholars */}
        {teacherStats.total > 0 && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 print:hidden">
            {/* Grade Distribution Visualizer */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-teal-700" />
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {uz ? 'Baholar Statistikasi (O‘zlashtirish tahlili)' : 'Grade Distribution Analytics'}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {teacherStats.total} {uz ? 'ta test' : 'submissions'}
                </span>
              </div>

              {/* Stacked Progress Bar */}
              <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  style={{ width: `${teacherStats.fivePct}%` }}
                  className="bg-emerald-500 transition-all duration-500"
                  title={`5 (A'lo): ${teacherStats.fivePct}%`}
                />
                <div
                  style={{ width: `${teacherStats.fourPct}%` }}
                  className="bg-teal-500 transition-all duration-500"
                  title={`4 (Yaxshi): ${teacherStats.fourPct}%`}
                />
                <div
                  style={{ width: `${teacherStats.threePct}%` }}
                  className="bg-amber-400 transition-all duration-500"
                  title={`3 (Qoniqarsiz): ${teacherStats.threePct}%`}
                />
              </div>

              {/* Legend with numbers */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="text-slate-700">
                    5 (A'lo, 86–100%): <strong className="text-emerald-700">{teacherStats.gradeFives} ({teacherStats.fivePct}%)</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-teal-500" />
                  <span className="text-slate-700">
                    4 (Yaxshi, 65–85%): <strong className="text-teal-700">{teacherStats.gradeFours} ({teacherStats.fourPct}%)</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="text-slate-700">
                    3 (0–64%): <strong className="text-amber-700">{teacherStats.gradeThrees} ({teacherStats.threePct}%)</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Top Scholars / Honor Roll */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {isAnyTeacher
                    ? uz
                      ? 'Eng Yuqori Natijalar (Top Scholars)'
                      : 'Honor Roll (Top Scholars)'
                    : uz
                      ? 'Eng Yaxshi Natijalarim (Top 3)'
                      : 'My Best Results (Top 3)'}
                </h3>
              </div>

              <div className="mt-3 space-y-2">
                {topScholars.length === 0 ? (
                  <p className="text-xs text-slate-500">{uz ? 'Hali natijalar yo‘q' : 'No records yet'}</p>
                ) : (
                  topScholars.map((top, rankIdx) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    const subject = SUBJECT_MAP[top.subjectId];
                    const scholarCosmetics = top.userId ? cosmeticsMap[top.userId] : undefined;
                    const scholarProfile = top.userId
                      ? usersList.find((u) => u.uid === top.userId)
                      : undefined;
                    const scholarName = scholarProfile?.displayName || top.studentName || top.username || 'Student';
                    return (
                      <div
                        key={top.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="shrink-0 text-base">{medals[rankIdx]}</span>
                          <UserAvatarFrame
                            name={scholarName}
                            frameId={scholarCosmetics?.equippedFrame}
                            photoUrl={scholarProfile?.photoUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            {onViewProfile && top.userId ? (
                              <button
                                type="button"
                                onClick={() => onViewProfile(top.userId!)}
                                title={uz ? 'Profilni ko‘rish' : 'View profile'}
                                className="block max-w-full truncate text-left font-bold text-slate-900 transition-colors hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                              >
                                {scholarName}
                              </button>
                            ) : (
                              <p className="truncate font-bold text-slate-900">{scholarName}</p>
                            )}
                            {scholarCosmetics?.equippedTitle && (
                              <UserTitleLabel
                                titleId={scholarCosmetics.equippedTitle}
                                lang={lang}
                                className="text-[11px]"
                              />
                            )}
                            <p className="truncate text-[11px] text-slate-500">
                              {subject ? pickText(subject.shortLabel, lang) : top.subjectId} · {top.variant}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span className="font-mono font-bold text-teal-700">
                            {top.score}/{top.total} ({top.percentage}%)
                          </span>
                          <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-800">
                            {top.grade}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* Filter dropdowns */}
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          {isAnyTeacher && (
            <div
              role="group"
              aria-label={uz ? 'O‘quvchilar guruhi filtri' : 'Student group filter'}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            >
              {(
                [
                  { id: 'all', label: uz ? 'Barchasi' : 'All' },
                  { id: 'navps', label: 'NavPS Students' },
                  { id: 'external', label: uz ? 'NavPS dan tashqari' : 'Non-NavPS' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setGroupFilter(tab.id);
                    setStudentFilter('all');
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                    groupFilter === tab.id
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {isAnyTeacher && (
            <select
              aria-label={uz ? 'Sinf bo‘yicha filtrlash' : 'Filter by class'}
              value={gradeFilter}
              onChange={(e) => {
                setGradeFilter(e.target.value as 'all' | GradeLevel);
                setStudentFilter('all');
              }}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              <option value="all">{uz ? 'Barcha sinflar' : 'All Classes'}</option>
              {GRADE_LEVELS.map((g) => (
                <option key={g} value={g}>
                  {getGradeLabel(g, lang)}
                </option>
              ))}
            </select>
          )}

          {isAnyTeacher && (
            <select
              aria-label={copy.studentCol}
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              <option value="all">{copy.allStudents}</option>
              {studentOptions.map((opt) => (
                <option key={opt.userId} value={opt.userId}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          {teacherScope !== 'computing' &&
            teacherScope !== 'math' &&
            teacherScope !== 'science' &&
            teacherScope !== 'english' &&
            teacherScope !== 'history' &&
            teacherScope !== 'uzbek' && (
            <select
              aria-label={copy.subjectCol}
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-xs focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              <option value="all">{copy.allSubjects}</option>
              {SUBJECTS.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {pickText(subj.shortLabel, lang)}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Printable School Header when Printing */}
      <div className="hidden print:block border-b-2 border-slate-800 pb-4 text-center">
        <h2 className="text-xl font-extrabold uppercase tracking-wide text-slate-900">
          ChSB Prep Imtihon Natijalari Rasmiy Qaydnomasi
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Sana: {new Date().toLocaleDateString()} · Jami urinishlar: {teacherStats.total} · O'rtacha o'zlashtirish: {teacherStats.avgPct}%
        </p>
      </div>

      {/* Results Table */}
      {filteredHistory.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          {copy.historyEmpty}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">№</th>
                  {isAnyTeacher && <th className="px-4 py-3">{copy.studentCol}</th>}
                  <th className="px-4 py-3">{copy.subjectCol}</th>
                  <th className="px-4 py-3">{copy.variantCol}</th>
                  <th className="px-4 py-3">{copy.modeCol}</th>
                  <th className="px-4 py-3">{copy.scoreLabel}</th>
                  <th className="px-4 py-3">{copy.gradeLabel}</th>
                  <th className="px-4 py-3">XP</th>
                  <th className="px-4 py-3">{copy.timeLabel}</th>
                  <th className="px-4 py-3">{copy.dateCol}</th>
                  <th className="px-4 py-3 text-center print:hidden">
                    {uz ? 'Guvohnoma / Ulashish' : 'Cert / Share'}
                  </th>
                  {canManage && <th className="px-4 py-3 text-right print:hidden" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((item, idx) => {
                  const subject = SUBJECT_MAP[item.subjectId];
                  const dt = new Date(item.completedAt);
                  const dateLabel = Number.isNaN(dt.getTime())
                    ? item.completedAt
                    : `${dt.toLocaleDateString()} ${dt.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`;
                  const diffText = item.difficulty
                    ? `${getDifficultyLabel(item.difficulty, lang)} · `
                    : '';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">
                        {idx + 1}
                      </td>
                      {isAnyTeacher && (() => {
                        const studentProfile = item.userId ? userByUid.get(item.userId) : undefined;
                        const locationText = formatSchoolLocation(studentProfile || item, lang);
                        return (
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900">
                              {onViewProfile && item.userId ? (
                                <button
                                  type="button"
                                  onClick={() => onViewProfile(item.userId!)}
                                  title={uz ? 'Profilni ko‘rish' : 'View profile'}
                                  className="text-left font-semibold text-slate-900 transition-colors hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                                >
                                  {item.studentName || item.username || 'Student'}
                                </button>
                              ) : (
                                <span>{item.studentName || item.username || 'Student'}</span>
                              )}
                              {isAttemptNavPs(item) ? (
                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                  NavPS
                                </span>
                              ) : (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                  {uz ? 'Tashqi' : 'Non-NavPS'}
                                </span>
                              )}
                              {studentProfile?.gradeLevel && (
                                <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                                  {getGradeLabel(studentProfile.gradeLevel, lang)}
                                </span>
                              )}
                              {locationText && (
                                <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                  <School className="h-2.5 w-2.5" aria-hidden="true" />
                                  <span>{locationText}</span>
                                </span>
                              )}
                            </div>
                            {item.userId && cosmeticsMap[item.userId]?.equippedTitle && (
                              <UserTitleLabel
                                titleId={cosmeticsMap[item.userId].equippedTitle}
                                lang={lang}
                                className="text-[11px]"
                              />
                            )}
                            {item.username && (
                              <div className="text-xs text-slate-500">@{item.username}</div>
                            )}
                          </td>
                        );
                      })()}
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenSubjectQuiz(item.subjectId, item.mode === 'exam' ? 'exam' : 'test')
                          }
                          className="text-left hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          {subject ? pickText(subject.shortLabel, lang) : item.subjectId}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {diffText}
                        {item.variant}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.mode === 'practice'
                          ? lang === 'uz'
                            ? 'Mashq'
                            : 'Practice'
                          : lang === 'uz'
                            ? 'Imtihon'
                            : 'Exam'}
                      </td>
                      <td className="font-mono-num px-4 py-3 font-semibold text-slate-900">
                        <span>
                          {item.score}/{item.total} ({item.percentage}%)
                        </span>
                        {item.cheated && item.score === 0 && (
                          <span className="ml-2 font-sans font-extrabold text-rose-600">
                            Cheated
                          </span>
                        )}
                      </td>
                      <td className="font-mono-num px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                            item.grade === 5
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.grade === 4
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.grade} {item.grade === 5 ? "(A'lo)" : item.grade === 4 ? '(Yaxshi)' : ''}
                        </span>
                      </td>
                      <td className="font-mono-num px-4 py-3">
                        {(() => {
                          const xp = computeAttemptXp(item);
                          return xp > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800">
                              +{xp} XP
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                              0 XP
                            </span>
                          );
                        })()}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-slate-600">
                        {formatTime(item.elapsedSeconds)}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-slate-500">
                        {dateLabel}
                      </td>
                      {/* Certificate & Share Modal Triggers */}
                      <td className="px-4 py-3 text-center print:hidden">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedCertAttempt(item)}
                            className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                            title={uz ? 'Sertifikatni ko‘rish va rasm sifatida yuklab olish' : 'View & Download Certificate'}
                          >
                            <Award className="h-3.5 w-3.5 text-amber-600" />
                            <span>{uz ? 'Guvohnoma' : 'Cert'}</span>
                          </button>
                          {onShareAttempt && (
                            <button
                              type="button"
                              onClick={() => onShareAttempt(item)}
                              className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                              title={uz ? 'Natijani ulashish' : 'Share result'}
                            >
                              <Share2 className="h-3.5 w-3.5 text-indigo-600" />
                              <span>{uz ? 'Ulashish' : 'Share'}</span>
                            </button>
                          )}
                        </div>
                      </td>
                      {canManage && (
                        <td className="px-4 py-3 text-right print:hidden">
                          <button
                            type="button"
                            onClick={() => onDeleteAttempt(item.id)}
                            title={copy.deleteRecord}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Official Sign-off Area for Printout */}
      <div className="hidden print:block mt-12 pt-8 border-t border-slate-300 text-xs text-slate-700">
        <div className="grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="font-bold">Fanni o‘qituvchi ustoz:</p>
            <p className="mt-8 border-b border-slate-400 mx-auto w-36"></p>
            <p className="text-[10px] text-slate-500 mt-1">(imzo va to‘liq ism)</p>
          </div>
          <div>
            <p className="font-bold">O‘quv ishlari bo‘yicha direktor o‘rinbosari:</p>
            <p className="mt-8 border-b border-slate-400 mx-auto w-36"></p>
            <p className="text-[10px] text-slate-500 mt-1">(imzo va muhr)</p>
          </div>
          <div>
            <p className="font-bold">Dastur muallifi:</p>
            <p className="mt-8 font-display font-semibold text-teal-800">Ibrohimbek Xujanazarov</p>
            <p className="text-[10px] text-slate-500 mt-1">Platform Creator</p>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {selectedCertAttempt && (
        <CertificateModal
          lang={lang}
          studentName={selectedCertAttempt.studentName || selectedCertAttempt.username || 'Student'}
          subject={SUBJECT_MAP[selectedCertAttempt.subjectId] || SUBJECTS[0]}
          score={selectedCertAttempt.score}
          total={selectedCertAttempt.total}
          grade={selectedCertAttempt.grade}
          dateStr={new Date(selectedCertAttempt.completedAt).toLocaleDateString()}
          onClose={() => setSelectedCertAttempt(null)}
        />
      )}
    </section>
  );
}
