import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AlertTriangle, GraduationCap, ShieldAlert } from 'lucide-react';
import { FormEvent, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppNotification } from './components/NotificationBell';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SchoolPicker } from './components/SchoolPicker';
import { SideMenu } from './components/SideMenu';
import { SubjectBar } from './components/SubjectBar';
import { AppView, TeacherScope, TopBar } from './components/TopBar';

const AuthGate = lazy(() =>
  import('./components/AuthGate').then((m) => ({ default: m.AuthGate }))
);
const DashboardSection = lazy(() =>
  import('./components/DashboardSection').then((m) => ({ default: m.DashboardSection }))
);
const OverviewSection = lazy(() =>
  import('./components/OverviewSection').then((m) => ({ default: m.OverviewSection }))
);
const QuizSection = lazy(() =>
  import('./components/QuizSection').then((m) => ({ default: m.QuizSection }))
);
const StudyGuidePanel = lazy(() =>
  import('./components/StudyGuidePanel').then((m) => ({ default: m.StudyGuidePanel }))
);
const ResultsHistoryView = lazy(() =>
  import('./components/ResultsHistoryView').then((m) => ({ default: m.ResultsHistoryView }))
);
const AssignView = lazy(() =>
  import('./components/AssignView').then((m) => ({ default: m.AssignView }))
);
const PreviewView = lazy(() =>
  import('./components/PreviewView').then((m) => ({ default: m.PreviewView }))
);
const PermissionView = lazy(() =>
  import('./components/PermissionView').then((m) => ({ default: m.PermissionView }))
);
const UsersView = lazy(() =>
  import('./components/UsersView').then((m) => ({ default: m.UsersView }))
);
const StoreView = lazy(() =>
  import('./components/StoreView').then((m) => ({ default: m.StoreView }))
);
const ProfileView = lazy(() =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const PeopleDirectoryView = lazy(() =>
  import('./components/PeopleDirectoryView').then((m) => ({ default: m.PeopleDirectoryView }))
);
const PublicProfileModal = lazy(() =>
  import('./components/PublicProfileModal').then((m) => ({ default: m.PublicProfileModal }))
);
const MessengerView = lazy(() =>
  import('./components/MessengerView').then((m) => ({ default: m.MessengerView }))
);
const ShareResultModal = lazy(() =>
  import('./components/ShareResultModal').then((m) => ({ default: m.ShareResultModal }))
);
const PrivacyPolicyView = lazy(() =>
  import('./components/PrivacyPolicyView').then((m) => ({ default: m.PrivacyPolicyView }))
);
const FeedbackView = lazy(() =>
  import('./components/FeedbackView').then((m) => ({ default: m.FeedbackView }))
);
import type { FeedbackCategory, FeedbackRecord, FeedbackStatus } from './components/FeedbackView';
import type { StoreTab } from './components/StoreView';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  isSameSchoolIdentity,
  isValidSchoolSelection,
  makeSchoolKey,
  makeSchoolSubjectKey,
} from './data/schools';
import {
  AttemptRecord,
  SUBJECTS,
  SUBJECT_MAP,
  SubjectPermission,
  pickText,
} from './data/subjects';
import {
  COMPUTING_TEACHER_EMAIL,
  ENGLISH_TEACHER_EMAIL,
  HISTORY_TEACHER_EMAIL,
  MATH_TEACHER_EMAIL,
  OWNER_EMAIL,
  OperationType,
  SCIENCE_TEACHER_EMAIL,
  STUDENT_EMAIL,
  UZBEK_TEACHER_EMAIL,
  UserProfile,
  VARIANT_MAX_LEN,
  auth,
  db,
  deriveUsernameFromUser,
  handleFirestoreError,
  isAppOwner,
  isComputingTeacher,
  isEnglishTeacher,
  isHistoryTeacher,
  isMathTeacher,
  isScienceTeacher,
  isTeacherAdmin,
  isUzbekTeacher,
  isValidGradeLevel,
  isValidUsername,
  normalizeUsername,
  resolveStudentGroup,
  resolveStudentGroupFromSchool,
  sanitizeCityName,
  sanitizeDisplayName,
  sanitizePhotoUrl,
  sanitizeRegionName,
  sanitizeSchoolName,
  sanitizeTelegramUsername,
} from './firebase';
import {
  DifficultyLevel,
  GradeLevel,
  QuizSectionKind,
  SubjectId,
  TopicDrillRequest,
  UILanguage,
} from './types/quiz';
import { GRADE_LEVELS, getDifficultyLabel, getGradeLabel, getVariantLabel } from './utils/quizEngine';
import {
  exitAppFullscreen,
  isFullscreenActive,
  requestAppFullscreen,
} from './utils/fullscreen';
import {
  ConversationDoc,
  SharedResultPayload,
  isConversationUnread,
  makeConversationId,
} from './utils/messenger';
import { deleteOwnAccount } from './utils/accountDeletion';
import { useWarningsPaused } from './utils/warningPause';
import {
  EMPTY_USER_COSMETICS,
  STORE_BANNER_MAP,
  STORE_FRAME_MAP,
  STORE_TITLE_MAP,
  StoreBannerItem,
  StoreFrameItem,
  StoreTitleItem,
  TELEGRAM_STARS_RECIPIENT,
  UserCosmetics,
  XpOrderRecord,
  XpOrderStatus,
  canAccessStoreTitle,
  computeAttemptXp,
  computeEarnedXp,
  computeSubjectStats,
  readLocalBlitzBest,
  sanitizeSubjectStats,
  serializeSubjectStats,
} from './utils/xpAndStore';
import { UITheme, applyTheme, loadTheme, saveTheme } from './utils/theme';

const LANG_STORAGE_KEY = 'g7_chsb_lang_v1';

function loadLang(): UILanguage {
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'en' ? 'en' : 'uz';
  } catch {
    return 'uz';
  }
}

export default function App() {
  const warningsPaused = useWarningsPaused();
  const [lang, setLang] = useState<UILanguage>(() => loadLang());
  const [theme, setTheme] = useState<UITheme>(() => loadTheme());
  const [activeView, setActiveView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (path === '/privacy' || path.startsWith('/privacy/') || params.get('view') === 'privacy') {
        return 'privacy';
      }
    }
    return 'dashboard';
  });
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>('math');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [history, setHistory] = useState<AttemptRecord[]>([]);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [isQuizRunning, setIsQuizRunning] = useState<boolean>(false);
  const [pendingNavAction, setPendingNavAction] = useState<(() => void) | null>(null);
  const [pendingTopicDrill, setPendingTopicDrill] = useState<TopicDrillRequest | null>(null);
  const [pendingDifficulty, setPendingDifficulty] = useState<DifficultyLevel>('easy');
  const [pendingGrade, setPendingGrade] = useState<GradeLevel>('7-01');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isFullscreenActive());
  const [subjectPermissions, setSubjectPermissions] = useState<
    Partial<Record<SubjectId, SubjectPermission>>
  >({});
  const [savingPermissionId, setSavingPermissionId] = useState<SubjectId | null>(null);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [liveAssignments, setLiveAssignments] = useState<
    Array<{
      id: string;
      studentUid: string;
      subjectId: SubjectId;
      difficulty: DifficultyLevel;
      variant: number;
      assignedByName: string;
      updatedAtMs: number;
    }>
  >([]);
  const [liveRetakeCodes, setLiveRetakeCodes] = useState<
    Array<{
      id: string;
      assignmentId: string;
      studentUid: string;
      studentName: string;
      subjectId: SubjectId;
      difficulty: DifficultyLevel;
      variant: number;
      code: string;
      status: 'pending' | 'used';
      updatedAtMs: number;
    }>
  >([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(() => new Set());
  const [blitzBest, setBlitzBest] = useState<number>(0);
  const [cosmeticsMap, setCosmeticsMap] = useState<Record<string, UserCosmetics>>({});
  const [attemptsLoaded, setAttemptsLoaded] = useState(false);
  const [cosmeticsLoaded, setCosmeticsLoaded] = useState(false);
  const [savingStoreItemId, setSavingStoreItemId] = useState<string | null>(null);
  const [storeError, setStoreError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationDoc[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>([]);
  const [xpOrders, setXpOrders] = useState<XpOrderRecord[]>([]);
  const [requestedStoreTab, setRequestedStoreTab] = useState<{
    tab: StoreTab;
    nonce: number;
  } | null>(null);
  const [initialMessengerThreadId, setInitialMessengerThreadId] = useState<string | null>(null);
  const [viewedProfileUserId, setViewedProfileUserId] = useState<string | null>(null);
  const [sharingPayload, setSharingPayload] = useState<{
    result: SharedResultPayload;
    studentName: string;
  } | null>(null);
  const [confirmDeleteSelfOpen, setConfirmDeleteSelfOpen] = useState(false);
  const [deletingSelf, setDeletingSelf] = useState(false);
  const [deleteSelfError, setDeleteSelfError] = useState<string | null>(null);
  const [onboardingUsername, setOnboardingUsername] = useState('');
  const [onboardingRegion, setOnboardingRegion] = useState('');
  const [onboardingCity, setOnboardingCity] = useState('');
  const [onboardingSchool, setOnboardingSchool] = useState('');
  const [onboardingGrade, setOnboardingGrade] = useState<GradeLevel | ''>('');
  const [savingOnboarding, setSavingOnboarding] = useState(false);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);

  const pendingSignupRef = useRef<{
    username: string;
    displayName: string;
    region?: string;
    city?: string;
    school?: string;
    gradeLevel?: GradeLevel;
  } | null>(null);
  const finishQuizRef = useRef<(() => void) | null>(null);
  const hasManualSubjectSelectionRef = useRef<boolean>(false);
  const lastSyncedXpKeyRef = useRef<string>('');

  const handleRegisterFinishQuiz = useCallback((fn: (() => void) | null) => {
    finishQuizRef.current = fn;
  }, []);

  const viewedProfileUser = useMemo(() => {
    if (!viewedProfileUserId) return null;
    if (userProfile && viewedProfileUserId === userProfile.uid) return userProfile;
    return usersList.find((u) => u.uid === viewedProfileUserId) ?? null;
  }, [viewedProfileUserId, userProfile, usersList]);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [lang]);

  useEffect(() => {
    applyTheme(theme);
    saveTheme(theme);
  }, [theme]);

  // Keep fullscreen state synced and block right-click context menu (fullscreen starts when quiz Start is clicked)
  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(isFullscreenActive());
    };

    const handleBlockContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    document.addEventListener('contextmenu', handleBlockContextMenu, { capture: true });

    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      document.removeEventListener('contextmenu', handleBlockContextMenu, { capture: true });
    };
  }, []);

  const handleToggleFullscreen = () => {
    if (isFullscreenActive()) {
      if (isQuizRunning) {
        void requestAppFullscreen(true);
        return;
      }
      void exitAppFullscreen();
    } else {
      void requestAppFullscreen(isQuizRunning);
    }
  };

  // Monitor Firebase Auth and synchronize /users/{uid}
  useEffect(() => {
    let active = true;
    const authTimeout = window.setTimeout(() => {
      if (active) {
        setAuthReady(true);
      }
    }, 1000);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      window.clearTimeout(authTimeout);
      if (!active) return;
      setAuthUser(user);
      if (!user) {
        setUserProfile(null);
        setUsersList([]);
        setHistory([]);
        setSubjectPermissions({});
        setLiveAssignments([]);
        setLiveRetakeCodes([]);
        setCosmeticsMap({});
        setConversations([]);
        setFeedbacks([]);
        setXpOrders([]);
        setRequestedStoreTab(null);
        setInitialMessengerThreadId(null);
        setViewedProfileUserId(null);
        setSharingPayload(null);
        setConfirmDeleteSelfOpen(false);
        setDeleteSelfError(null);
        setBlitzBest(0);
        setStoreError(null);
        setReadNotificationIds(new Set());
        setActiveView('dashboard');
        setAuthReady(true);
        return;
      }

      const isOwner = isAppOwner(user);
      const isSubjectTeacher =
        isComputingTeacher(user) ||
        isMathTeacher(user) ||
        isScienceTeacher(user) ||
        isEnglishTeacher(user) ||
        isHistoryTeacher(user) ||
        isUzbekTeacher(user);

      const expectedRole: 'student' | 'teacher' | 'owner' = isOwner
        ? 'owner'
        : isSubjectTeacher
          ? 'teacher'
          : 'student';

      const fallbackUsername = deriveUsernameFromUser(user, pendingSignupRef.current?.username);
      const fallbackDisplayName = sanitizeDisplayName(
        pendingSignupRef.current?.displayName ?? user.displayName,
        fallbackUsername
      );
      const fallbackRegion = sanitizeRegionName(pendingSignupRef.current?.region);
      const fallbackCity = sanitizeCityName(pendingSignupRef.current?.city);
      const fallbackSchool = sanitizeSchoolName(pendingSignupRef.current?.school);
      const fallbackGradeLevel = isValidGradeLevel(pendingSignupRef.current?.gradeLevel)
        ? pendingSignupRef.current?.gradeLevel
        : undefined;
      const email = (user.email?.toLowerCase() || '').slice(0, 128);

      const fallbackStudentGroup =
        expectedRole === 'student' && fallbackSchool
          ? resolveStudentGroupFromSchool(fallbackSchool)
          : resolveStudentGroup({
              role: expectedRole,
              school: fallbackSchool || undefined,
              username: fallbackUsername,
              displayName: fallbackDisplayName,
              email,
            }) ?? undefined;

      setAuthReady(false);
      const profileTimeout = window.setTimeout(() => {
        if (!active) return;
        setUserProfile((prev) =>
          prev ?? {
            uid: user.uid,
            username: fallbackUsername,
            displayName: fallbackDisplayName,
            email,
            role: expectedRole,
            ...(fallbackStudentGroup ? { studentGroup: fallbackStudentGroup } : {}),
            ...(fallbackRegion ? { region: fallbackRegion } : {}),
            ...(fallbackCity ? { city: fallbackCity } : {}),
            ...(fallbackSchool ? { school: fallbackSchool } : {}),
            ...(fallbackGradeLevel ? { gradeLevel: fallbackGradeLevel } : {}),
          }
        );
        setAuthReady(true);
      }, 800);

      const userDocPath = `users/${user.uid}`;
      const userDocRef = doc(db, 'users', user.uid);

      void (async () => {
        try {
          const snap = await getDoc(userDocRef);
          if (!active) return;

          if (!snap.exists()) {
            const pending = pendingSignupRef.current;
            pendingSignupRef.current = null;
            const username = deriveUsernameFromUser(user, pending?.username);
            const displayName = sanitizeDisplayName(
              pending?.displayName ?? user.displayName,
              username
            );
            const role = expectedRole;
            const region = sanitizeRegionName(pending?.region);
            const city = sanitizeCityName(pending?.city);
            const school = sanitizeSchoolName(pending?.school);
            const gradeLevel = isValidGradeLevel(pending?.gradeLevel)
              ? pending?.gradeLevel
              : undefined;
            const photoUrl = sanitizePhotoUrl(user.photoURL);
            const studentGroup =
              role === 'student'
                ? resolveStudentGroup({
                    role,
                    displayName,
                    username,
                    email,
                    school,
                  }) ?? 'navps'
                : undefined;

            try {
              await setDoc(userDocRef, {
                uid: user.uid,
                username,
                displayName,
                role,
                ...(studentGroup ? { studentGroup } : {}),
                ...(region ? { region } : {}),
                ...(city ? { city } : {}),
                ...(school ? { school } : {}),
                ...(gradeLevel ? { gradeLevel } : {}),
                ...(email ? { email } : {}),
                ...(photoUrl ? { photoUrl } : {}),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (writeErr) {
              handleFirestoreError(writeErr, OperationType.CREATE, userDocPath);
            }

            if (active) {
              setUserProfile({
                uid: user.uid,
                username,
                displayName,
                email,
                role,
                ...(studentGroup ? { studentGroup } : {}),
                ...(region ? { region } : {}),
                ...(city ? { city } : {}),
                ...(school ? { school } : {}),
                ...(gradeLevel ? { gradeLevel } : {}),
                ...(photoUrl ? { photoUrl } : {}),
              });
            }
          } else {
            const data = snap.data() as Partial<UserProfile>;
            const resolvedEmail = email || data.email || '';
            const storedRole =
              data.role === 'owner' || data.role === 'teacher' || data.role === 'student'
                ? data.role
                : 'student';
            const resolvedRole: 'student' | 'teacher' | 'owner' = isOwner
              ? 'owner'
              : isSubjectTeacher
                ? 'teacher'
                : storedRole;
            const resolvedSubject =
              resolvedRole === 'teacher' && data.teacherSubject ? data.teacherSubject : undefined;

            const resolvedUsername = deriveUsernameFromUser(user, data.username);
            const resolvedDisplayName = sanitizeDisplayName(
              data.displayName,
              data.username || 'Student'
            );
            const resolvedRegion = sanitizeRegionName(data.region);
            const resolvedCity = sanitizeCityName(data.city);
            const resolvedSchool = sanitizeSchoolName(data.school);
            const resolvedGradeLevel = isValidGradeLevel(data.gradeLevel)
              ? data.gradeLevel
              : undefined;
            const resolvedTelegram = sanitizeTelegramUsername(data.telegramUsername);
            const resolvedPhotoUrl = sanitizePhotoUrl(data.photoUrl);
            const resolvedGroup =
              resolveStudentGroup({
                role: resolvedRole,
                studentGroup: data.studentGroup,
                school: resolvedSchool || undefined,
                username: resolvedUsername,
                displayName: resolvedDisplayName,
                email: resolvedEmail,
              }) ?? undefined;

            const profile: UserProfile = {
              uid: user.uid,
              username: resolvedUsername,
              displayName: resolvedDisplayName,
              email: resolvedEmail,
              role: resolvedRole,
              ...(resolvedSubject ? { teacherSubject: resolvedSubject } : {}),
              ...(resolvedGroup ? { studentGroup: resolvedGroup } : {}),
              ...(resolvedRegion ? { region: resolvedRegion } : {}),
              ...(resolvedCity ? { city: resolvedCity } : {}),
              ...(resolvedSchool ? { school: resolvedSchool } : {}),
              ...(resolvedGradeLevel ? { gradeLevel: resolvedGradeLevel } : {}),
              ...(resolvedTelegram ? { telegramUsername: resolvedTelegram } : {}),
              ...(resolvedPhotoUrl ? { photoUrl: resolvedPhotoUrl } : {}),
            };

            const needsRoleSync =
              (isOwner && data.role !== 'owner') ||
              (isSubjectTeacher && data.role !== 'teacher');

            if (needsRoleSync || (resolvedEmail && !data.email)) {
              try {
                await updateDoc(userDocRef, {
                  ...(needsRoleSync ? { role: resolvedRole } : {}),
                  ...(resolvedEmail ? { email: resolvedEmail } : {}),
                  updatedAt: serverTimestamp(),
                });
              } catch (updErr) {
                console.warn('Could not sync user role to Firestore:', updErr);
              }
            }

            if (active) {
              setUserProfile(profile);
            }
          }
          if (active) setAuthReady(true);
        } catch (err) {
          if (!active) return;
          if (err instanceof Error && err.message.startsWith('{')) {
            setFatalError(err);
          } else {
            // Fall back gracefully if offline/unreachable instead of crashing or hanging
            setUserProfile({
              uid: user.uid,
              username: fallbackUsername,
              displayName: fallbackDisplayName,
              email,
              role: expectedRole,
              ...(fallbackStudentGroup ? { studentGroup: fallbackStudentGroup } : {}),
              ...(fallbackRegion ? { region: fallbackRegion } : {}),
              ...(fallbackCity ? { city: fallbackCity } : {}),
              ...(fallbackSchool ? { school: fallbackSchool } : {}),
              ...(fallbackGradeLevel ? { gradeLevel: fallbackGradeLevel } : {}),
            });
          }
          setAuthReady(true);
        } finally {
          window.clearTimeout(profileTimeout);
        }
      })();
    });

    return () => {
      active = false;
      window.clearTimeout(authTimeout);
      unsubscribe();
    };
  }, []);

  const isFullAdmin = isTeacherAdmin(authUser) || userProfile?.role === 'owner';
  const isCompTeacher = isComputingTeacher(authUser);
  const isMathTch = isMathTeacher(authUser);
  const isScienceTch = isScienceTeacher(authUser);
  const isEnglishTch = isEnglishTeacher(authUser);
  const isHistoryTch = isHistoryTeacher(authUser);
  const isUzbekTch = isUzbekTeacher(authUser);
  const teacherScope: TeacherScope = isFullAdmin
    ? 'all'
    : isCompTeacher
      ? 'computing'
      : isMathTch
        ? 'math'
        : isScienceTch
          ? 'science'
          : isEnglishTch
            ? 'english'
            : isHistoryTch
              ? 'history'
              : isUzbekTch
                ? 'uzbek'
                : userProfile?.role === 'teacher'
                  ? userProfile.teacherSubject || 'all'
                  : 'none';

  // Subscribe to attempts only when auth and userProfile are ready
  useEffect(() => {
    if (!authReady || !authUser || !userProfile) return;

    const attemptsCollection = collection(db, 'attempts');
    const teacherSchoolKey =
      !isFullAdmin && teacherScope !== 'none'
        ? makeSchoolKey(userProfile.region, userProfile.city, userProfile.school)
        : '';

    const attemptsQuery = isFullAdmin
      ? query(attemptsCollection, orderBy('createdAt', 'desc'))
      : teacherScope !== 'none'
        ? teacherSchoolKey
          ? teacherScope === 'all'
            ? query(attemptsCollection, where('schoolKey', '==', teacherSchoolKey))
            : query(
                attemptsCollection,
                where(
                  'schoolSubjectKey',
                  '==',
                  makeSchoolSubjectKey(
                    userProfile.region,
                    userProfile.city,
                    userProfile.school,
                    teacherScope
                  )
                )
              )
          : null
        : query(attemptsCollection, where('userId', '==', authUser.uid));

    let unsubscribeAttempts: () => void = () => {};
    if (attemptsQuery) {
      unsubscribeAttempts = onSnapshot(
        attemptsQuery,
        (snapshot) => {
          const rows: AttemptRecord[] = snapshot.docs.map((d) => {
            const raw = d.data() as Partial<AttemptRecord>;
            return {
              id: raw.id || d.id,
              userId: raw.userId,
              username: raw.username,
              studentName: raw.studentName,
              subjectId: (raw.subjectId as SubjectId) || 'math',
              difficulty: raw.difficulty,
              variant: raw.variant || '1-variant',
              mode: raw.mode === 'exam' ? 'exam' : 'practice',
              score: typeof raw.score === 'number' ? raw.score : 0,
              total: typeof raw.total === 'number' ? raw.total : 25,
              percentage: typeof raw.percentage === 'number' ? raw.percentage : 0,
              grade: (raw.grade as 2 | 3 | 4 | 5) || 3,
              elapsedSeconds: typeof raw.elapsedSeconds === 'number' ? raw.elapsedSeconds : 0,
              completedAt: raw.completedAt || new Date().toISOString(),
              cheated: raw.cheated === true,
              challengeMode: raw.challengeMode === true,
              ...(typeof raw.region === 'string' && raw.region ? { region: raw.region } : {}),
              ...(typeof raw.city === 'string' && raw.city ? { city: raw.city } : {}),
              ...(typeof raw.school === 'string' && raw.school ? { school: raw.school } : {}),
              ...(typeof raw.schoolKey === 'string' && raw.schoolKey
                ? { schoolKey: raw.schoolKey }
                : {}),
              ...(typeof raw.schoolSubjectKey === 'string' && raw.schoolSubjectKey
                ? { schoolSubjectKey: raw.schoolSubjectKey }
                : {}),
            };
          });

          rows.sort(
            (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
          );
          setHistory(rows);
          setAttemptsLoaded(true);
        },
        (err) => {
          console.warn('Attempts listener error:', err);
          setAttemptsLoaded(true);
        }
      );
    } else {
      setHistory([]);
      setAttemptsLoaded(true);
    }

    const unsubscribeUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const profiles: UserProfile[] = snapshot.docs.map((d) => {
          const raw = d.data() as Partial<UserProfile>;
          const email = (raw.email || '').toLowerCase();
          const username = (raw.username || d.id).toLowerCase();
          const isUserOwner = email === OWNER_EMAIL;
          const isUserSubjectTeacher =
            email === COMPUTING_TEACHER_EMAIL ||
            email === MATH_TEACHER_EMAIL ||
            email === SCIENCE_TEACHER_EMAIL ||
            email === ENGLISH_TEACHER_EMAIL ||
            email === HISTORY_TEACHER_EMAIL ||
            email === UZBEK_TEACHER_EMAIL;

          const isIbrohim =
            email === 'ibrohimbekxujanazarov@gmail.com' ||
            username.includes('ibrohim') ||
            (raw.displayName && raw.displayName.toLowerCase().includes('ibrohim'));

          let role: 'owner' | 'teacher' | 'student' = 'student';
          if (isUserOwner) {
            role = 'owner';
          } else if (isUserSubjectTeacher) {
            role = 'teacher';
          } else if (raw.role === 'owner' || raw.role === 'teacher' || raw.role === 'student') {
            role = raw.role;
          }

          const userEmail = raw.email || (isIbrohim ? 'ibrohimbekxujanazarov@gmail.com' : undefined);

          const userDisplayName =
            raw.displayName || (isIbrohim ? 'Ibrohimbek Xujanazarov' : raw.username || 'Student');
          const resolvedUsername = raw.username || d.id;
          const region = sanitizeRegionName(raw.region);
          const city = sanitizeCityName(raw.city);
          const school = sanitizeSchoolName(raw.school);
          const gradeLevel = isValidGradeLevel(raw.gradeLevel) ? raw.gradeLevel : undefined;
          const telegramUsername = sanitizeTelegramUsername(raw.telegramUsername);
          const photoUrl = sanitizePhotoUrl(raw.photoUrl);
          const studentGroup =
            resolveStudentGroup({
              role,
              studentGroup: raw.studentGroup,
              school: school || undefined,
              username: resolvedUsername,
              displayName: userDisplayName,
              email: userEmail,
            }) ?? undefined;

          return {
            uid: d.id,
            username: resolvedUsername,
            displayName: userDisplayName,
            email: userEmail,
            role,
            ...(raw.teacherSubject ? { teacherSubject: raw.teacherSubject } : {}),
            ...(studentGroup ? { studentGroup } : {}),
            ...(region ? { region } : {}),
            ...(city ? { city } : {}),
            ...(school ? { school } : {}),
            ...(gradeLevel ? { gradeLevel } : {}),
            ...(telegramUsername ? { telegramUsername } : {}),
            ...(photoUrl ? { photoUrl } : {}),
          };
        });

        // Ensure ibrohimbek is present in usersList so they are never missing from students
        const hasIbrohim = profiles.some(
          (u) =>
            u.email === 'ibrohimbekxujanazarov@gmail.com' ||
            u.username.toLowerCase().includes('ibrohim')
        );
        if (!hasIbrohim) {
          profiles.push({
            uid: 'student_ibrohimbek_profile',
            username: 'ibrohimbekxujanazarov',
            displayName: 'Ibrohimbek Xujanazarov',
            email: 'ibrohimbekxujanazarov@gmail.com',
            role: 'student',
            studentGroup: 'navps',
          });
        }

        setUsersList(profiles);
      },
      (err) => {
        console.warn('Users listener error:', err);
      }
    );

    const permissionUnsubs = SUBJECTS.map((subject) =>
      onSnapshot(
        doc(db, 'subjectPermissions', subject.id),
        (snap) => {
          setSubjectPermissions((prev) => {
            if (!snap.exists()) {
              if (!(subject.id in prev)) return prev;
              const next = { ...prev };
              delete next[subject.id];
              return next;
            }
            const raw = snap.data() as Omit<Partial<SubjectPermission>, 'updatedAt'> & {
              updatedAt?: string | { toMillis?: () => number };
            };
            const updatedAtStr =
              typeof raw.updatedAt === 'string'
                ? raw.updatedAt
                : typeof raw.updatedAt?.toMillis === 'function'
                  ? String(raw.updatedAt.toMillis())
                  : undefined;
            return {
              ...prev,
              [subject.id]: {
                subjectId: subject.id,
                prohibited: raw.prohibited === true,
                updatedByUid: raw.updatedByUid,
                updatedByName: raw.updatedByName,
                updatedAt: updatedAtStr,
              },
            };
          });
        },
        (err) => {
          console.warn(`subjectPermissions/${subject.id} listener error:`, err);
        }
      )
    );

    const isIbrohimUser =
      userProfile.email?.toLowerCase() === STUDENT_EMAIL ||
      userProfile.username.toLowerCase().includes('ibrohim');
    const assignmentsQuery =
      teacherScope === 'none'
        ? query(
            collection(db, 'studentAssignments'),
            where(
              'studentUid',
              'in',
              isIbrohimUser ? [userProfile.uid, 'student_ibrohimbek_profile'] : [userProfile.uid]
            )
          )
        : teacherScope === 'all'
          ? collection(db, 'studentAssignments')
          : query(collection(db, 'studentAssignments'), where('subjectId', '==', teacherScope));

    const unsubscribeAssignments = onSnapshot(
      assignmentsQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => {
          const raw = d.data() as {
            id?: string;
            studentUid?: string;
            subjectId?: SubjectId;
            difficulty?: DifficultyLevel;
            variant?: number;
            assignedByName?: string;
            updatedAt?: { toMillis?: () => number };
          };
          const updatedAtMs =
            typeof raw.updatedAt?.toMillis === 'function' ? raw.updatedAt.toMillis() : 0;
          return {
            id: raw.id || d.id,
            studentUid: raw.studentUid || '',
            subjectId: raw.subjectId || 'math',
            difficulty: raw.difficulty || 'easy',
            variant: typeof raw.variant === 'number' ? raw.variant : 1,
            assignedByName: raw.assignedByName || 'Teacher',
            updatedAtMs,
          };
        });
        setLiveAssignments(list);
      },
      (err) => {
        console.warn('studentAssignments listener error:', err);
      }
    );

    let unsubscribeRetakeCodes: (() => void) | null = null;
    if (teacherScope !== 'none') {
      const retakeQuery =
        teacherScope === 'all'
          ? collection(db, 'retakeCodes')
          : query(collection(db, 'retakeCodes'), where('subjectId', '==', teacherScope));

      unsubscribeRetakeCodes = onSnapshot(
        retakeQuery,
        (snapshot) => {
          const list = snapshot.docs.map((d) => {
            const raw = d.data() as {
              id?: string;
              assignmentId?: string;
              studentUid?: string;
              studentName?: string;
              subjectId?: SubjectId;
              difficulty?: DifficultyLevel;
              variant?: number;
              code?: string;
              status?: 'pending' | 'used';
              updatedAt?: { toMillis?: () => number };
            };
            const updatedAtMs =
              typeof raw.updatedAt?.toMillis === 'function' ? raw.updatedAt.toMillis() : 0;
            return {
              id: raw.id || d.id,
              assignmentId: raw.assignmentId || d.id,
              studentUid: raw.studentUid || '',
              studentName: raw.studentName || 'Student',
              subjectId: raw.subjectId || 'math',
              difficulty: raw.difficulty || 'easy',
              variant: typeof raw.variant === 'number' ? raw.variant : 1,
              code: raw.code || '',
              status: (raw.status === 'used' ? 'used' : 'pending') as 'pending' | 'used',
              updatedAtMs,
            };
          });
          setLiveRetakeCodes(list);
        },
        (err) => {
          console.warn('retakeCodes listener error:', err);
        }
      );
    } else {
      setLiveRetakeCodes([]);
    }

    const unsubscribeCosmetics = onSnapshot(
      collection(db, 'userCosmetics'),
      (snapshot) => {
        const nextMap: Record<string, UserCosmetics> = {};
        snapshot.docs.forEach((d) => {
          const raw = d.data() as Partial<UserCosmetics>;
          const uid = typeof raw.uid === 'string' && raw.uid ? raw.uid : d.id;
          nextMap[uid] = {
            uid,
            ownedTitles: Array.isArray(raw.ownedTitles)
              ? raw.ownedTitles.filter((v): v is string => typeof v === 'string')
              : [],
            ownedFrames: Array.isArray(raw.ownedFrames)
              ? raw.ownedFrames.filter((v): v is string => typeof v === 'string')
              : [],
            ownedBanners: Array.isArray(raw.ownedBanners)
              ? raw.ownedBanners.filter((v): v is string => typeof v === 'string')
              : [],
            equippedTitle: typeof raw.equippedTitle === 'string' ? raw.equippedTitle : '',
            equippedFrame: typeof raw.equippedFrame === 'string' ? raw.equippedFrame : '',
            equippedBanner: typeof raw.equippedBanner === 'string' ? raw.equippedBanner : '',
            spentXp: typeof raw.spentXp === 'number' && raw.spentXp >= 0 ? Math.round(raw.spentXp) : 0,
            totalXp: typeof raw.totalXp === 'number' && raw.totalXp >= 0 ? Math.round(raw.totalXp) : 0,
            purchasedXp:
              typeof raw.purchasedXp === 'number' && raw.purchasedXp >= 0
                ? Math.round(raw.purchasedXp)
                : 0,
            subjectStats: sanitizeSubjectStats(raw.subjectStats),
          };
        });
        setCosmeticsMap(nextMap);
        setCosmeticsLoaded(true);
      },
      (err) => {
        console.warn('userCosmetics listener error:', err);
        setCosmeticsLoaded(true);
      }
    );

    const conversationsQuery = query(
      collection(db, 'conversations'),
      where('participantUids', 'array-contains', authUser.uid)
    );

    const unsubscribeConversations = onSnapshot(
      conversationsQuery,
      (snapshot) => {
        const list: ConversationDoc[] = snapshot.docs.map((d) => {
          const raw = d.data() as Partial<ConversationDoc>;
          const p1 = raw.participant1Uid || '';
          const p2 = raw.participant2Uid || '';
          return {
            id: raw.id || d.id,
            participant1Uid: p1,
            participant2Uid: p2,
            participantUids: Array.isArray(raw.participantUids) && raw.participantUids.length === 2
              ? [String(raw.participantUids[0]), String(raw.participantUids[1])]
              : [p1, p2],
            lastMessageText: typeof raw.lastMessageText === 'string' ? raw.lastMessageText : '',
            lastMessageKind: raw.lastMessageKind === 'result' ? 'result' : 'text',
            lastSenderUid: typeof raw.lastSenderUid === 'string' ? raw.lastSenderUid : '',
            lastSenderName: typeof raw.lastSenderName === 'string' ? raw.lastSenderName : '',
            lastMessageMs: typeof raw.lastMessageMs === 'number' ? raw.lastMessageMs : 0,
            readAt1: typeof raw.readAt1 === 'number' ? raw.readAt1 : 0,
            readAt2: typeof raw.readAt2 === 'number' ? raw.readAt2 : 0,
          };
        });
        list.sort((a, b) => b.lastMessageMs - a.lastMessageMs);
        setConversations(list);
      },
      (err) => {
        console.warn('conversations listener error:', err);
      }
    );

    const feedbacksQuery = isFullAdmin
      ? query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'feedbacks'), where('userId', '==', authUser.uid));

    const unsubscribeFeedbacks = onSnapshot(
      feedbacksQuery,
      (snapshot) => {
        const rows: FeedbackRecord[] = snapshot.docs.map((d) => {
          const raw = d.data() as {
            id?: string;
            userId?: string;
            username?: string;
            userName?: string;
            userRole?: 'student' | 'teacher' | 'owner';
            school?: string;
            category?: FeedbackCategory;
            rating?: number;
            title?: string;
            message?: string;
            status?: FeedbackStatus;
            adminReply?: string;
            createdAt?: { toMillis?: () => number };
            updatedAt?: { toMillis?: () => number };
          };
          const createdAtMs =
            typeof raw.createdAt?.toMillis === 'function' ? raw.createdAt.toMillis() : Date.now();
          const updatedAtMs =
            typeof raw.updatedAt?.toMillis === 'function' ? raw.updatedAt.toMillis() : createdAtMs;
          const cat: FeedbackCategory =
            raw.category === 'bug' ||
            raw.category === 'suggestion' ||
            raw.category === 'content' ||
            raw.category === 'other'
              ? raw.category
              : 'other';
          const status: FeedbackStatus =
            raw.status === 'reviewed' || raw.status === 'resolved' ? raw.status : 'new';
          const role: 'student' | 'teacher' | 'owner' =
            raw.userRole === 'owner' || raw.userRole === 'teacher' ? raw.userRole : 'student';
          return {
            id: raw.id || d.id,
            userId: raw.userId || '',
            username: raw.username || 'user',
            userName: raw.userName || raw.username || 'User',
            userRole: role,
            ...(typeof raw.school === 'string' && raw.school ? { school: raw.school } : {}),
            category: cat,
            rating:
              typeof raw.rating === 'number' ? Math.min(5, Math.max(1, Math.round(raw.rating))) : 5,
            title: typeof raw.title === 'string' ? raw.title : '',
            message: typeof raw.message === 'string' ? raw.message : '',
            status,
            ...(typeof raw.adminReply === 'string' && raw.adminReply
              ? { adminReply: raw.adminReply }
              : {}),
            createdAtMs,
            updatedAtMs,
          };
        });
        rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setFeedbacks(rows);
      },
      (err) => {
        console.warn('feedbacks listener error:', err);
      }
    );

    const xpOrdersQuery = isFullAdmin
      ? query(collection(db, 'xpOrders'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'xpOrders'), where('userId', '==', authUser.uid));

    const unsubscribeXpOrders = onSnapshot(
      xpOrdersQuery,
      (snapshot) => {
        const rows: XpOrderRecord[] = snapshot.docs.map((d) => {
          const raw = d.data() as {
            id?: string;
            userId?: string;
            username?: string;
            userName?: string;
            xpAmount?: number;
            priceSum?: number;
            stars?: number;
            cardTarget?: string;
            payerName?: string;
            telegramUsername?: string;
            cardLast4?: string;
            note?: string;
            receiptUrl?: string;
            paymentMethod?: 'telegram_stars' | 'payme' | 'click';
            status?: XpOrderStatus;
            adminNote?: string;
            reviewedByUid?: string;
            createdAt?: { toMillis?: () => number };
            updatedAt?: { toMillis?: () => number };
          };
          const createdAtMs =
            typeof raw.createdAt?.toMillis === 'function' ? raw.createdAt.toMillis() : Date.now();
          const updatedAtMs =
            typeof raw.updatedAt?.toMillis === 'function' ? raw.updatedAt.toMillis() : createdAtMs;
          const status: XpOrderStatus =
            raw.status === 'approved' || raw.status === 'rejected' ? raw.status : 'pending';
          return {
            id: raw.id || d.id,
            userId: raw.userId || '',
            username: raw.username || 'user',
            userName: raw.userName || raw.username || 'User',
            xpAmount: typeof raw.xpAmount === 'number' ? Math.round(raw.xpAmount) : 0,
            priceSum: typeof raw.priceSum === 'number' ? Math.round(raw.priceSum) : 0,
            ...(typeof raw.stars === 'number' && raw.stars > 0
              ? { stars: Math.round(raw.stars) }
              : {}),
            cardTarget:
              typeof raw.cardTarget === 'string' && raw.cardTarget
                ? raw.cardTarget
                : `Telegram Stars (${TELEGRAM_STARS_RECIPIENT})`,
            payerName: typeof raw.payerName === 'string' ? raw.payerName : '',
            ...(typeof raw.telegramUsername === 'string' && raw.telegramUsername
              ? { telegramUsername: raw.telegramUsername }
              : {}),
            ...(typeof raw.cardLast4 === 'string' && raw.cardLast4 ? { cardLast4: raw.cardLast4 } : {}),
            ...(typeof raw.note === 'string' && raw.note ? { note: raw.note } : {}),
            ...(typeof raw.receiptUrl === 'string' && raw.receiptUrl
              ? { receiptUrl: raw.receiptUrl }
              : {}),
            ...(raw.paymentMethod === 'telegram_stars' ||
            raw.paymentMethod === 'payme' ||
            raw.paymentMethod === 'click'
              ? { paymentMethod: raw.paymentMethod }
              : {}),
            status,
            ...(typeof raw.adminNote === 'string' && raw.adminNote ? { adminNote: raw.adminNote } : {}),
            ...(typeof raw.reviewedByUid === 'string' && raw.reviewedByUid
              ? { reviewedByUid: raw.reviewedByUid }
              : {}),
            createdAtMs,
            updatedAtMs,
          };
        });
        rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setXpOrders(rows);
      },
      (err) => {
        console.warn('xpOrders listener error:', err);
      }
    );

    return () => {
      unsubscribeAttempts();
      unsubscribeUsers();
      permissionUnsubs.forEach((unsub) => unsub());
      unsubscribeAssignments();
      unsubscribeRetakeCodes?.();
      unsubscribeCosmetics();
      unsubscribeConversations();
      unsubscribeFeedbacks();
      unsubscribeXpOrders();
      setFeedbacks([]);
      setXpOrders([]);
      setAttemptsLoaded(false);
      setCosmeticsLoaded(false);
    };
  }, [
    authReady,
    authUser,
    userProfile,
    isFullAdmin,
    isCompTeacher,
    isMathTch,
    isScienceTch,
    isEnglishTch,
    isHistoryTch,
    isUzbekTch,
    teacherScope,
  ]);

  useEffect(() => {
    if (!userProfile?.uid) return;
    setBlitzBest(readLocalBlitzBest(userProfile.uid));
    try {
      const raw = window.localStorage.getItem(`g7_chsb_read_notifs_${userProfile.uid}`);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setReadNotificationIds(new Set(parsed.filter((v): v is string => typeof v === 'string')));
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    setReadNotificationIds(new Set());
  }, [userProfile?.uid]);

  const persistReadNotificationIds = (nextSet: Set<string>) => {
    if (!userProfile?.uid) return;
    try {
      window.localStorage.setItem(
        `g7_chsb_read_notifs_${userProfile.uid}`,
        JSON.stringify(Array.from(nextSet).slice(-200))
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleMarkNotificationRead = (id: string) => {
    setReadNotificationIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      persistReadNotificationIds(next);
      return next;
    });
  };

  const notifications = useMemo<AppNotification[]>(() => {
    if (!userProfile) return [];
    const items: AppNotification[] = [];
    const uz = lang === 'uz';

    const isNonOwnerTeacher = !isFullAdmin && teacherScope !== 'none';

    // 0. Pending 2nd-attempt unlock codes for teachers/owner
    if (teacherScope !== 'none') {
      liveRetakeCodes.forEach((rc) => {
        if (rc.status !== 'pending' || !rc.code) return;
        const st = usersList.find((u) => u.uid === rc.studentUid);
        if (isNonOwnerTeacher && !isSameSchoolIdentity(st, userProfile)) return;
        const sub = SUBJECT_MAP[rc.subjectId];
        const subLabel = sub ? pickText(sub.shortLabel, lang) : rc.subjectId;
        const diffLabel = getDifficultyLabel(rc.difficulty, lang);
        const varLabel = getVariantLabel(rc.variant, lang);
        const studentLabel = st ? st.displayName : rc.studentName || rc.studentUid;

        items.push({
          id: `retake:${rc.id}:${rc.code}:${rc.updatedAtMs}`,
          kind: 'retake',
          title: uz
            ? `🔑 ${studentLabel} — 2-urinish kodi: ${rc.code}`
            : `🔑 ${studentLabel} — 2nd attempt code: ${rc.code}`,
          description: uz
            ? `${subLabel} (${diffLabel} · ${varLabel}) uchun qayta ishlash kodi. O‘quvchi 2-marta ishlashi uchun ushbu kodni bering.`
            : `Unlock code for ${subLabel} (${diffLabel} · ${varLabel}). Share this code with the student for a 2nd attempt.`,
          timestampMs: rc.updatedAtMs,
          onClick: () => {
            requestSectionLeave(() => setActiveView('assign'));
          },
        });
      });
    }

    // 1. Live variant assignments
    liveAssignments.forEach((asg) => {
      const sub = SUBJECT_MAP[asg.subjectId];
      const subLabel = sub ? pickText(sub.shortLabel, lang) : asg.subjectId;
      const diffLabel = getDifficultyLabel(asg.difficulty, lang);
      const varLabel = getVariantLabel(asg.variant, lang);

      if (teacherScope === 'none') {
        items.push({
          id: `assign:${asg.id}:v${asg.variant}:${asg.updatedAtMs}`,
          kind: 'assignment',
          title: uz
            ? `${subLabel}: ${varLabel} biriktirildi`
            : `${subLabel}: ${varLabel} assigned`,
          description: uz
            ? `${diffLabel} daraja · ${asg.assignedByName} tomonidan biriktirildi. Testni boshlash uchun bosing.`
            : `${diffLabel} tier · Assigned by ${asg.assignedByName}. Click to open quiz.`,
          timestampMs: asg.updatedAtMs,
          onClick: () => {
            requestSectionLeave(() => {
              hasManualSubjectSelectionRef.current = true;
              setActiveSubjectId(asg.subjectId);
              setActiveView('exam');
            });
          },
        });
      } else {
        const st = usersList.find((u) => u.uid === asg.studentUid);
        if (isNonOwnerTeacher && !isSameSchoolIdentity(st, userProfile)) return;
        const studentLabel = st
          ? st.displayName
          : asg.studentUid === 'student_ibrohimbek_profile'
            ? 'Ibrohimbek Xujanazarov'
            : asg.studentUid;
        items.push({
          id: `assign:${asg.id}:v${asg.variant}:${asg.updatedAtMs}`,
          kind: 'assignment',
          title: uz
            ? `${studentLabel} — ${subLabel} (${varLabel})`
            : `${studentLabel} — ${subLabel} (${varLabel})`,
          description: uz
            ? `${diffLabel} daraja · ${asg.assignedByName} tomonidan biriktirilgan`
            : `${diffLabel} tier · Assigned by ${asg.assignedByName}`,
          timestampMs: asg.updatedAtMs,
          onClick: () => {
            requestSectionLeave(() => setActiveView('assign'));
          },
        });
      }
    });

    // 2. Subject prohibitions
    SUBJECTS.forEach((sub) => {
      const perm = subjectPermissions[sub.id];
      if (!perm?.prohibited) return;
      const subLabel = pickText(sub.shortLabel, lang);
      const ts = perm.updatedAt ? Number(perm.updatedAt) || 0 : 0;
      items.push({
        id: `prohibit:${sub.id}:${perm.updatedAt ?? 'on'}`,
        kind: 'prohibition',
        title: uz ? `${subLabel} testlari yopilgan` : `${subLabel} quizzes locked`,
        description: uz
          ? `${perm.updatedByName ? `${perm.updatedByName} tomonidan ` : ''}hozircha ushbu fandan testlar to‘xtatilgan.`
          : `Tests for this subject are currently prohibited${perm.updatedByName ? ` by ${perm.updatedByName}` : ''}.`,
        timestampMs: ts,
        onClick: () => {
          requestSectionLeave(() => {
            hasManualSubjectSelectionRef.current = true;
            setActiveSubjectId(sub.id);
            setActiveView(teacherScope === 'none' ? 'guide' : 'permission');
          });
        },
      });
    });

    // 3. Recent attempts & proctoring alerts
    const recentHistory = history.slice(0, 15);
    recentHistory.forEach((att) => {
      const sub = SUBJECT_MAP[att.subjectId];
      const subLabel = sub ? pickText(sub.shortLabel, lang) : att.subjectId;
      const ts = new Date(att.completedAt).getTime() || 0;
      const studentProfile = att.userId
        ? usersList.find((u) => u.uid === att.userId)
        : undefined;
      const studentLabel =
        att.studentName ||
        studentProfile?.displayName ||
        att.username ||
        studentProfile?.username ||
        (uz ? 'O‘quvchi' : 'Student');
      const diffLabel = att.difficulty ? getDifficultyLabel(att.difficulty, lang) : '';

      if (att.cheated) {
        items.push({
          id: `cheated:${att.id}`,
          kind: 'warning',
          title:
            teacherScope === 'none'
              ? uz
                ? `${subLabel}: Proktoring ogohlantirishi (0 ball)`
                : `${subLabel}: Proctoring violation (0 score)`
              : uz
                ? `${studentLabel} — ${subLabel} qoidabuzarlik (0 ball)`
                : `${studentLabel} — ${subLabel} flagged (0 score)`,
          description: uz
            ? `${diffLabel ? `${diffLabel} · ` : ''}${att.variant} · Barcha 3 ta ogohlantirish tugagani uchun test 0 ball bilan yakunlandi.`
            : `${diffLabel ? `${diffLabel} · ` : ''}${att.variant} · Test ended with 0 due to 3 proctoring warnings.`,
          timestampMs: ts,
          onClick: () => requestSectionLeave(() => setActiveView('results')),
        });
      } else if (teacherScope === 'none') {
        items.push({
          id: `attempt:${att.id}`,
          kind: 'result',
          title: uz
            ? `${subLabel} natijasi: ${att.score}/${att.total} (${att.percentage}%)`
            : `${subLabel} result: ${att.score}/${att.total} (${att.percentage}%)`,
          description: uz
            ? `${diffLabel ? `${diffLabel} · ` : ''}${att.variant} · Baho: ${att.grade}`
            : `${diffLabel ? `${diffLabel} · ` : ''}${att.variant} · Grade: ${att.grade}`,
          timestampMs: ts,
          onClick: () => requestSectionLeave(() => setActiveView('results')),
        });
      } else {
        items.push({
          id: `attempt:${att.id}`,
          kind: 'result',
          title: uz
            ? `${studentLabel} — ${subLabel}: ${att.score}/${att.total} (${att.percentage}%)`
            : `${studentLabel} — ${subLabel}: ${att.score}/${att.total} (${att.percentage}%)`,
          description: uz
            ? `${diffLabel ? `${diffLabel} · ` : ''}${att.variant} · Baho: ${att.grade} · ${att.mode === 'exam' ? 'Imtihon' : 'Mashq'}`
            : `${diffLabel ? `${diffLabel} · ` : ''}${att.variant} · Grade: ${att.grade} · ${att.mode === 'exam' ? 'Exam' : 'Practice'}`,
          timestampMs: ts,
          onClick: () => requestSectionLeave(() => setActiveView('results')),
        });
      }
    });

    // 4. Feedback notifications (all submissions for platform owner, replies/status updates for submitters)
    if (isFullAdmin) {
      feedbacks.slice(0, 20).forEach((fb) => {
        const catLabel =
          fb.category === 'bug'
            ? uz
              ? 'Xatolik'
              : 'Bug'
            : fb.category === 'content'
              ? uz
                ? 'Test savoli'
                : 'Content'
              : fb.category === 'suggestion'
                ? uz
                  ? 'Taklif'
                  : 'Suggestion'
                : uz
                  ? 'Boshqa'
                  : 'Other';
        const preview = fb.message.length > 90 ? `${fb.message.slice(0, 87)}...` : fb.message;
        items.push({
          id: `feedback:${fb.id}`,
          kind: 'feedback',
          title: uz
            ? `💬 Yangi fikr: ${fb.userName} (@${fb.username})`
            : `💬 New feedback from ${fb.userName} (@${fb.username})`,
          description: `[${catLabel} · ★${fb.rating}/5] ${fb.title}${preview ? ` — ${preview}` : ''}`,
          timestampMs: fb.createdAtMs,
          onClick: () => requestSectionLeave(() => setActiveView('feedback')),
        });
      });
    } else {
      feedbacks.slice(0, 10).forEach((fb) => {
        if (!fb.adminReply && fb.status === 'new') return;
        items.push({
          id: `feedback_update:${fb.id}:${fb.status}:${fb.adminReply ?? ''}`,
          kind: 'feedback',
          title: uz
            ? `💬 Fikringizga javob: ${fb.title}`
            : `💬 Update on your feedback: ${fb.title}`,
          description: fb.adminReply
            ? fb.adminReply
            : fb.status === 'resolved'
              ? uz
                ? 'Murojaatingiz hal qilindi deb belgilandi.'
                : 'Your feedback was marked as resolved.'
              : uz
                ? 'Murojaatingiz platforma egasi tomonidan ko‘rib chiqildi.'
                : 'Your feedback was reviewed by the platform owner.',
          timestampMs: fb.updatedAtMs,
          onClick: () => requestSectionLeave(() => setActiveView('feedback')),
        });
      });
    }

    // 5. XP purchase orders (pending orders for owner, status updates for buyer)
    if (isFullAdmin) {
      xpOrders
        .filter((o) => o.status === 'pending')
        .slice(0, 20)
        .forEach((order) => {
          const isStars =
            order.priceSum <= 500 ||
            order.paymentMethod === 'telegram_stars' ||
            (order.cardTarget && order.cardTarget.includes('Telegram'));
          const sumFormatted = order.priceSum.toLocaleString('en-US').replace(/,/g, ' ');
          const sumText = isStars
            ? `⭐ ${sumFormatted} Stars`
            : `${sumFormatted} ${uz ? 'so‘m' : 'sum'}`;
          items.push({
            id: `xp_order:${order.id}:${order.createdAtMs}`,
            kind: 'xp_order',
            title: uz
              ? `🪙 XP buyurtma: ${order.userName} (+${order.xpAmount.toLocaleString()} XP)`
              : `🪙 XP order: ${order.userName} (+${order.xpAmount.toLocaleString()} XP)`,
            description: uz
              ? `${sumText} · To‘lovchi: ${order.payerName}. Tekshirish va tasdiqlash uchun bosing.`
              : `${sumText} · Payer: ${order.payerName}. Click to verify and approve.`,
            timestampMs: order.createdAtMs,
            onClick: () => {
              requestSectionLeave(() => {
                setRequestedStoreTab({ tab: 'buy_xp', nonce: Date.now() });
                setActiveView('store');
              });
            },
          });
        });
    } else {
      xpOrders.slice(0, 10).forEach((order) => {
        if (order.status === 'pending') return;
        const approved = order.status === 'approved';
        items.push({
          id: `xp_order_update:${order.id}:${order.status}:${order.updatedAtMs}`,
          kind: 'xp_order',
          title: approved
            ? uz
              ? `🪙 +${order.xpAmount.toLocaleString()} XP hisobingizga qo‘shildi!`
              : `🪙 +${order.xpAmount.toLocaleString()} XP added to your account!`
            : uz
              ? `🪙 XP buyurtmangiz rad etildi`
              : `🪙 Your XP order was rejected`,
          description: order.adminNote
            ? order.adminNote
            : approved
              ? uz
                ? `${order.xpAmount.toLocaleString()} XP xarid buyurtmangiz tasdiqlandi.`
                : `Your purchase of ${order.xpAmount.toLocaleString()} XP was approved.`
              : uz
                ? `${order.xpAmount.toLocaleString()} XP buyurtmangiz tasdiqlanmadi.`
                : `Your purchase of ${order.xpAmount.toLocaleString()} XP could not be verified.`,
          timestampMs: order.updatedAtMs,
          onClick: () => {
            requestSectionLeave(() => {
              setRequestedStoreTab({ tab: 'buy_xp', nonce: Date.now() });
              setActiveView('store');
            });
          },
        });
      });
    }

    items.sort((a, b) => b.timestampMs - a.timestampMs);
    return items.slice(0, 30);
  }, [userProfile, lang, liveRetakeCodes, liveAssignments, subjectPermissions, history, feedbacks, xpOrders, teacherScope, usersList, isFullAdmin]);

  const handleMarkAllNotificationsRead = () => {
    setReadNotificationIds((prev) => {
      const next = new Set(prev);
      notifications.forEach((n) => next.add(n.id));
      persistReadNotificationIds(next);
      return next;
    });
  };

  const prohibitedSubjects = useMemo(() => {
    const set = new Set<SubjectId>();
    SUBJECTS.forEach((s) => {
      if (subjectPermissions[s.id]?.prohibited) {
        set.add(s.id);
      }
    });
    return set;
  }, [subjectPermissions]);

  useEffect(() => {
    if (
      !hasManualSubjectSelectionRef.current &&
      prohibitedSubjects.has(activeSubjectId)
    ) {
      const firstOpen = SUBJECTS.find((s) => !prohibitedSubjects.has(s.id));
      if (firstOpen) {
        setActiveSubjectId(firstOpen.id);
      }
    }
  }, [prohibitedSubjects, activeSubjectId]);

  const activeSubject = SUBJECT_MAP[activeSubjectId];
  const isCurrentSubjectProhibited =
    prohibitedSubjects.has(activeSubjectId) &&
    (activeView === 'test' || activeView === 'exam');

  const requestSectionLeave = (action: () => void) => {
    if (
      (activeView === 'test' || activeView === 'exam') &&
      isQuizRunning &&
      !prohibitedSubjects.has(activeSubjectId)
    ) {
      setPendingNavAction(() => action);
      return;
    }
    action();
  };

  const handleSelectView = (view: AppView) => {
    if (view === 'users' && !isFullAdmin) return;
    if ((view === 'permission' || view === 'assign' || view === 'preview') && teacherScope === 'none') return;
    if (view === activeView) return;
    if (typeof window !== 'undefined') {
      if (view === 'privacy') {
        window.history.pushState({}, '', '/privacy');
      } else if (window.location.pathname === '/privacy') {
        window.history.pushState({}, '', '/');
      }
    }
    requestSectionLeave(() => setActiveView(view));
  };

  const handleSelectSubjectFromBar = (id: SubjectId) => {
    if (id === activeSubjectId && (activeView === 'test' || activeView === 'exam')) return;
    requestSectionLeave(() => {
      hasManualSubjectSelectionRef.current = true;
      setActiveSubjectId(id);
      if (
        activeView === 'dashboard' ||
        activeView === 'subjects' ||
        activeView === 'results' ||
        activeView === 'permission'
      ) {
        setActiveView('test');
      }
    });
  };

  const studentLockedGrade: GradeLevel | null =
    userProfile?.role === 'student' && isValidGradeLevel(userProfile.gradeLevel)
      ? userProfile.gradeLevel
      : null;

  useEffect(() => {
    if (studentLockedGrade) {
      setPendingGrade(studentLockedGrade);
    }
  }, [studentLockedGrade]);

  const needsStudentOnboarding =
    Boolean(authReady && authUser && userProfile) &&
    userProfile?.role === 'student' &&
    (!userProfile.region || !userProfile.city || !userProfile.school || !userProfile.gradeLevel);

  useEffect(() => {
    if (!needsStudentOnboarding || !userProfile) return;
    setOnboardingUsername((prev) => prev || userProfile.username || '');
    if (userProfile.region && userProfile.city && userProfile.school) {
      setOnboardingRegion((prev) => prev || userProfile.region || '');
      setOnboardingCity((prev) => prev || userProfile.city || '');
      setOnboardingSchool((prev) => prev || userProfile.school || '');
    } else if (userProfile.school === 'NavPS') {
      setOnboardingRegion((prev) => prev || 'Navoiy viloyati');
      setOnboardingCity((prev) => prev || 'Navoiy shahri');
      setOnboardingSchool((prev) => prev || 'NavPS');
    }
    setOnboardingGrade((prev) => prev || userProfile.gradeLevel || '');
    setOnboardingError(null);
  }, [needsStudentOnboarding, userProfile]);

  const handleSaveStudentOnboarding = async (e: FormEvent) => {
    e.preventDefault();
    if (!authUser || !userProfile || savingOnboarding) return;
    setOnboardingError(null);
    const candidateUsername = normalizeUsername(onboardingUsername);
    if (!isValidUsername(candidateUsername)) {
      setOnboardingError(
        lang === 'uz'
          ? "Username 3–32 belgi bo'lishi va faqat kichik harf, raqam, '_' yoki '.' dan iborat bo'lishi kerak."
          : 'Username must be 3–32 characters using lowercase letters, numbers, underscores, or dots.'
      );
      return;
    }
    if (
      candidateUsername === 'thehonoredone' &&
      userProfile.email?.toLowerCase() !== OWNER_EMAIL
    ) {
      setOnboardingError(
        lang === 'uz'
          ? 'Bu username band. Boshqa username tanlang.'
          : 'This username is unavailable. Please choose another.'
      );
      return;
    }
    const cleanRegion = sanitizeRegionName(onboardingRegion);
    const cleanCity = sanitizeCityName(onboardingCity);
    const cleanSchool = sanitizeSchoolName(onboardingSchool);
    if (!isValidSchoolSelection(cleanRegion, cleanCity, cleanSchool)) {
      setOnboardingError(
        lang === 'uz'
          ? 'Viloyat, tuman/shahar va maktabingizni ro‘yxatdan tanlang.'
          : 'Please select your region, city/district, and school from the list.'
      );
      return;
    }
    if (!isValidGradeLevel(onboardingGrade)) {
      setOnboardingError(
        lang === 'uz'
          ? 'Sinfingizni tanlang (5, 6, 7-01 yoki 7-02 sinf).'
          : 'Please select your grade (5, 6, 7-01, or 7-02).'
      );
      return;
    }

    setSavingOnboarding(true);
    try {
      if (candidateUsername !== userProfile.username.toLowerCase()) {
        const dupSnap = await getDocs(
          query(collection(db, 'users'), where('username', '==', candidateUsername))
        );
        if (dupSnap.docs.some((d) => d.id !== authUser.uid)) {
          setOnboardingError(
            lang === 'uz'
              ? 'Bu username allaqachon band. Boshqasini tanlang.'
              : 'This username is already taken. Please choose another.'
          );
          setSavingOnboarding(false);
          return;
        }
      }
      const studentGroup =
        resolveStudentGroup({
          role: userProfile.role,
          displayName: userProfile.displayName,
          username: candidateUsername,
          email: userProfile.email,
          school: cleanSchool,
        }) ?? 'navps';
      await updateDoc(doc(db, 'users', authUser.uid), {
        username: candidateUsername,
        region: cleanRegion,
        city: cleanCity,
        school: cleanSchool,
        gradeLevel: onboardingGrade,
        updatedAt: serverTimestamp(),
      });
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              username: candidateUsername,
              region: cleanRegion,
              city: cleanCity,
              school: cleanSchool,
              gradeLevel: onboardingGrade,
              studentGroup,
            }
          : prev
      );
      setPendingGrade(onboardingGrade);
    } catch (err) {
      console.error('Failed to save onboarding details:', err);
      setOnboardingError(
        lang === 'uz'
          ? 'Ma’lumotlarni saqlab bo‘lmadi. Qayta urinib ko‘ring.'
          : 'Could not save details. Please try again.'
      );
    } finally {
      setSavingOnboarding(false);
    }
  };

  const handleStartSubjectQuiz = (
    id: SubjectId,
    kind: QuizSectionKind = 'test',
    difficulty: DifficultyLevel = 'easy',
    grade: GradeLevel = '7-01'
  ) => {
    hasManualSubjectSelectionRef.current = true;
    setActiveSubjectId(id);
    setPendingTopicDrill(null);
    setPendingDifficulty(difficulty);
    setPendingGrade(studentLockedGrade ?? grade);
    setActiveView(kind);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTopicVariant = (topic: string, variant: number) => {
    hasManualSubjectSelectionRef.current = true;
    setPendingTopicDrill({
      subjectId: activeSubjectId,
      topic,
      variant,
      nonce: Date.now(),
    });
    setActiveView('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSubjectGuide = (id: SubjectId) => {
    hasManualSubjectSelectionRef.current = true;
    setActiveSubjectId(id);
    setActiveView('guide');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetSubjectProhibited = (subjectId: SubjectId, prohibited: boolean) => {
    if (!authUser || !userProfile || teacherScope === 'none') return;
    if (!isFullAdmin && teacherScope !== subjectId) return;

    const path = `subjectPermissions/${subjectId}`;
    setSavingPermissionId(subjectId);
    void (async () => {
      try {
        await setDoc(doc(db, 'subjectPermissions', subjectId), {
          subjectId,
          prohibited,
          updatedByUid: authUser.uid,
          updatedByName: sanitizeDisplayName(userProfile.displayName, userProfile.username),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, path);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      } finally {
        setSavingPermissionId(null);
      }
    })();
  };

  const handleRecordAttempt = (record: AttemptRecord) => {
    if (!authUser || !userProfile) return;

    const uid = authUser.uid;
    const safeId = record.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    const safeUsername = deriveUsernameFromUser(authUser, userProfile.username);
    const safeStudentName = sanitizeDisplayName(userProfile.displayName, safeUsername);
    const safeTotal = Math.max(5, Math.min(25, Math.round(record.total || 25)));
    const safeScore = Math.max(0, Math.min(safeTotal, Math.round(record.score)));
    const safePct = Math.max(0, Math.min(100, Math.round(record.percentage)));
    const safeGrade: 2 | 3 | 4 | 5 =
      record.grade === 5 || record.grade === 4 || record.grade === 3 || record.grade === 2
        ? record.grade
        : safePct >= 86
          ? 5
          : safePct >= 71
            ? 4
            : safePct >= 56
              ? 3
              : 2;
    const safeVariant =
      (record.variant || '1-variant').trim().slice(0, VARIANT_MAX_LEN) || '1-variant';
    const safeMode: 'practice' | 'exam' = record.mode === 'exam' ? 'exam' : 'practice';
    const safeElapsed = Math.max(0, Math.min(86400, Math.round(record.elapsedSeconds || 0)));
    const safeCompletedAt =
      (record.completedAt || new Date().toISOString()).trim().slice(0, 40) ||
      new Date().toISOString();

    const attemptPath = `attempts/${safeId}`;
    const region = sanitizeRegionName(userProfile.region);
    const city = sanitizeCityName(userProfile.city);
    const school = sanitizeSchoolName(userProfile.school);
    const schoolKey = region && city && school ? `${region}|${city}|${school}` : '';
    const schoolSubjectKey = schoolKey ? `${schoolKey}|${record.subjectId}` : '';
    const hasSchoolFields =
      Boolean(region && city && school && schoolKey && schoolSubjectKey) &&
      schoolKey.length <= 210 &&
      schoolSubjectKey.length <= 230;

    const localAttempt: AttemptRecord = {
      id: safeId,
      userId: uid,
      username: safeUsername,
      studentName: safeStudentName,
      subjectId: record.subjectId,
      difficulty: record.difficulty ?? 'easy',
      variant: safeVariant,
      mode: safeMode,
      score: safeScore,
      total: safeTotal,
      percentage: safePct,
      grade: safeGrade,
      elapsedSeconds: safeElapsed,
      completedAt: safeCompletedAt,
      cheated: Boolean(record.cheated),
      challengeMode: Boolean(record.challengeMode),
      ...(hasSchoolFields
        ? {
            region,
            city,
            school,
            schoolKey,
            schoolSubjectKey,
          }
        : {}),
    };

    const payload = {
      id: safeId,
      userId: uid,
      username: safeUsername,
      studentName: safeStudentName,
      subjectId: localAttempt.subjectId,
      difficulty: localAttempt.difficulty,
      variant: safeVariant,
      mode: safeMode,
      score: safeScore,
      total: safeTotal,
      percentage: safePct,
      grade: safeGrade,
      elapsedSeconds: safeElapsed,
      completedAt: safeCompletedAt,
      cheated: localAttempt.cheated,
      challengeMode: localAttempt.challengeMode,
      ...(hasSchoolFields
        ? {
            region,
            city,
            school,
            schoolKey,
            schoolSubjectKey,
          }
        : {}),
      createdAt: serverTimestamp(),
    };

    setHistory((prev) =>
      prev.some((h) => h.id === safeId) ? prev : [localAttempt, ...prev]
    );

    const attemptXp = computeAttemptXp(localAttempt);
    const nextPersonalHistory = personalHistory.some((h) => h.id === safeId)
      ? personalHistory
      : [localAttempt, ...personalHistory];
    const nextEarnedXp = computeEarnedXp(nextPersonalHistory, blitzBest);
    const nextSubjectStats = computeSubjectStats(nextPersonalHistory);
    const existingDoc = cosmeticsMap[uid];
    const existingPurchased = existingDoc?.purchasedXp ?? 0;
    const nextTotalXp = Math.min(
      5000000,
      Math.max(
        (existingDoc?.totalXp ?? 0) + attemptXp,
        (existingDoc?.spentXp ?? 0) + attemptXp,
        nextEarnedXp + existingPurchased
      )
    );
    const nextStatsKey = serializeSubjectStats(nextSubjectStats);
    const hasNextStats = Object.keys(nextSubjectStats).length > 0;
    lastSyncedXpKeyRef.current = `${uid}:${nextTotalXp}:${nextStatsKey}:${existingDoc ? 'u' : 'c'}`;

    if (attemptXp > 0 || hasNextStats) {
      setCosmeticsMap((prev) => {
        const current = prev[uid] ?? { ...EMPTY_USER_COSMETICS, uid };
        return {
          ...prev,
          [uid]: {
            ...current,
            totalXp: Math.max(current.totalXp ?? 0, nextTotalXp),
            ...(hasNextStats ? { subjectStats: nextSubjectStats } : {}),
          },
        };
      });
    }

    void (async () => {
      try {
        await setDoc(doc(db, 'attempts', safeId), payload);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.CREATE, attemptPath);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }

      if (attemptXp > 0 || hasNextStats) {
        try {
          const cosmeticsRef = doc(db, 'userCosmetics', uid);
          let docExists = Boolean(existingDoc);
          let persistedTotalXp = nextTotalXp;
          if (!docExists) {
            const snap = await getDoc(cosmeticsRef);
            if (snap.exists()) {
              docExists = true;
              const rawData = snap.data() as {
                totalXp?: number;
                spentXp?: number;
                purchasedXp?: number;
              };
              const remoteTotal =
                typeof rawData.totalXp === 'number' ? Math.round(rawData.totalXp) : 0;
              const remoteSpent =
                typeof rawData.spentXp === 'number' ? Math.round(rawData.spentXp) : 0;
              const remotePurchased =
                typeof rawData.purchasedXp === 'number' ? Math.round(rawData.purchasedXp) : 0;
              persistedTotalXp = Math.min(
                5000000,
                Math.max(
                  remoteTotal + attemptXp,
                  remoteSpent + attemptXp,
                  nextEarnedXp + remotePurchased
                )
              );
            }
          }
          if (!docExists) {
            await setDoc(cosmeticsRef, {
              uid,
              ownedTitles: [],
              ownedFrames: [],
              ownedBanners: [],
              equippedTitle: '',
              equippedFrame: '',
              equippedBanner: '',
              spentXp: 0,
              totalXp: persistedTotalXp,
              ...(hasNextStats ? { subjectStats: nextSubjectStats } : {}),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(cosmeticsRef, {
              totalXp: persistedTotalXp,
              ...(hasNextStats ? { subjectStats: nextSubjectStats } : {}),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.warn('Could not add attempt XP to userCosmetics:', err);
        }
      }
    })();
  };

  const handleDeleteAttempt = (attemptId: string) => {
    if (!isFullAdmin) return;
    const attemptPath = `attempts/${attemptId}`;
    void (async () => {
      try {
        await deleteDoc(doc(db, 'attempts', attemptId));
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.DELETE, attemptPath);
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    })();
  };

  const handleClearAllAttempts = () => {
    if (!isFullAdmin || history.length === 0) return;
    void (async () => {
      try {
        for (let i = 0; i < history.length; i += 450) {
          const chunk = history.slice(i, i + 450);
          const batch = writeBatch(db);
          chunk.forEach((item) => {
            batch.delete(doc(db, 'attempts', item.id));
          });
          await batch.commit();
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.DELETE, 'attempts');
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      }
    })();
  };

  const currentCosmetics: UserCosmetics = useMemo(() => {
    if (!authUser) return EMPTY_USER_COSMETICS;
    return cosmeticsMap[authUser.uid] ?? { ...EMPTY_USER_COSMETICS, uid: authUser.uid };
  }, [authUser, cosmeticsMap]);

  const personalHistory = useMemo(() => {
    if (!authUser) return [];
    return history.filter((h) => !h.userId || h.userId === authUser.uid);
  }, [history, authUser]);

  const earnedXp = useMemo(
    () => computeEarnedXp(personalHistory, blitzBest),
    [personalHistory, blitzBest]
  );
  const earnedSubjectStats = useMemo(
    () => computeSubjectStats(personalHistory),
    [personalHistory]
  );
  const purchasedXp = currentCosmetics.purchasedXp ?? 0;
  const effectiveTotalXp = Math.max(
    earnedXp + purchasedXp,
    currentCosmetics.totalXp ?? 0,
    currentCosmetics.spentXp
  );
  const availableXp = Math.max(0, effectiveTotalXp - currentCosmetics.spentXp);

  useEffect(() => {
    if (!authReady || !authUser || !userProfile || !attemptsLoaded || !cosmeticsLoaded) return;
    const uid = authUser.uid;
    const existingDoc = cosmeticsMap[uid];
    const localEarned = Math.max(0, Math.min(5000000, Math.round(earnedXp)));
    const existingPurchased = existingDoc?.purchasedXp ?? 0;
    const nextTotalXp = Math.min(
      5000000,
      Math.max(existingDoc?.totalXp ?? 0, existingDoc?.spentXp ?? 0, localEarned + existingPurchased)
    );
    const hasSubjectStats = Object.keys(earnedSubjectStats).length > 0;
    const nextStatsKey = serializeSubjectStats(earnedSubjectStats);
    const existingStatsKey = serializeSubjectStats(existingDoc?.subjectStats);
    const needsTotalXpSync = existingDoc ? existingDoc.totalXp !== nextTotalXp : nextTotalXp > 0;
    const needsStatsSync = hasSubjectStats && nextStatsKey !== existingStatsKey;

    if (!needsTotalXpSync && !needsStatsSync) return;

    const syncKey = `${uid}:${nextTotalXp}:${nextStatsKey}:${existingDoc ? 'u' : 'c'}`;
    if (lastSyncedXpKeyRef.current === syncKey) return;
    lastSyncedXpKeyRef.current = syncKey;

    const cosmeticsRef = doc(db, 'userCosmetics', uid);
    void (async () => {
      try {
        if (!existingDoc) {
          await setDoc(cosmeticsRef, {
            uid,
            ownedTitles: [],
            ownedFrames: [],
            ownedBanners: [],
            equippedTitle: '',
            equippedFrame: '',
            equippedBanner: '',
            spentXp: 0,
            totalXp: nextTotalXp,
            ...(hasSubjectStats ? { subjectStats: earnedSubjectStats } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(cosmeticsRef, {
            totalXp: nextTotalXp,
            ...(hasSubjectStats ? { subjectStats: earnedSubjectStats } : {}),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Could not sync totalXp/subjectStats to userCosmetics:', err);
      }
    })();
  }, [authReady, authUser, userProfile, attemptsLoaded, cosmeticsLoaded, cosmeticsMap, earnedXp, earnedSubjectStats]);

  const unreadMessagesCount = useMemo(() => {
    if (!authUser) return 0;
    return conversations.filter((c) => isConversationUnread(c, authUser.uid)).length;
  }, [conversations, authUser]);

  const persistCosmeticsMutation = async (
    itemId: string,
    patch: {
      ownedTitles?: string[];
      ownedFrames?: string[];
      ownedBanners?: string[];
      equippedTitle?: string;
      equippedFrame?: string;
      equippedBanner?: string;
      spentXp?: number;
    }
  ): Promise<boolean> => {
    if (!authUser) return false;
    const uid = authUser.uid;
    const cosmeticsRef = doc(db, 'userCosmetics', uid);
    const cosmeticsPath = `userCosmetics/${uid}`;
    const hasDoc = uid in cosmeticsMap;
    const syncedTotalXp = Math.max(
      0,
      Math.min(20000000, Math.round(Math.max(effectiveTotalXp, patch.spentXp ?? 0)))
    );

    setSavingStoreItemId(itemId);
    setStoreError(null);
    try {
      if (!hasDoc) {
        await setDoc(cosmeticsRef, {
          uid,
          ownedTitles: patch.ownedTitles ?? currentCosmetics.ownedTitles,
          ownedFrames: patch.ownedFrames ?? currentCosmetics.ownedFrames,
          ownedBanners: patch.ownedBanners ?? currentCosmetics.ownedBanners,
          equippedTitle: patch.equippedTitle ?? currentCosmetics.equippedTitle,
          equippedFrame: patch.equippedFrame ?? currentCosmetics.equippedFrame,
          equippedBanner: patch.equippedBanner ?? currentCosmetics.equippedBanner,
          spentXp: Math.max(0, Math.min(20000000, Math.round(patch.spentXp ?? currentCosmetics.spentXp))),
          totalXp: syncedTotalXp,
          ...(Object.keys(earnedSubjectStats).length > 0 ? { subjectStats: earnedSubjectStats } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(cosmeticsRef, {
          ...patch,
          ...(patch.spentXp !== undefined
            ? { spentXp: Math.max(0, Math.min(20000000, Math.round(patch.spentXp))) }
            : {}),
          totalXp: syncedTotalXp,
          updatedAt: serverTimestamp(),
        });
      }
      return true;
    } catch (err) {
      try {
        handleFirestoreError(err, hasDoc ? OperationType.UPDATE : OperationType.CREATE, cosmeticsPath);
      } catch (wrapped) {
        setStoreError(
          lang === 'uz'
            ? "Xaridni saqlashda xatolik yuz berdi. Iltimos, qayta urinib ko'ring."
            : 'Could not save store item to Firestore. Please try again.'
        );
        console.error(wrapped);
      }
      return false;
    } finally {
      setSavingStoreItemId(null);
    }
  };

  const handleBuyTitle = async (item: StoreTitleItem): Promise<boolean> => {
    if (!authUser || !(item.id in STORE_TITLE_MAP)) return false;
    const accessSubject = {
      uid: userProfile?.uid ?? authUser.uid,
      email: authUser.email || userProfile?.email,
      username: userProfile?.username,
      displayName: userProfile?.displayName,
    };
    if (!canAccessStoreTitle(item, accessSubject)) return false;
    if (currentCosmetics.ownedTitles.includes(item.id) || currentCosmetics.ownedTitles.length >= 120) {
      return false;
    }
    if (availableXp < item.price) return false;
    const nextOwnedTitles = [...currentCosmetics.ownedTitles, item.id];
    const nextSpentXp = currentCosmetics.spentXp + item.price;
    return persistCosmeticsMutation(item.id, {
      ownedTitles: nextOwnedTitles,
      equippedTitle: item.id,
      spentXp: nextSpentXp,
    });
  };

  const handleBuyFrame = async (item: StoreFrameItem): Promise<boolean> => {
    if (!authUser || !(item.id in STORE_FRAME_MAP)) return false;
    if (currentCosmetics.ownedFrames.includes(item.id) || currentCosmetics.ownedFrames.length >= 120) {
      return false;
    }
    if (availableXp < item.price) return false;
    const nextOwnedFrames = [...currentCosmetics.ownedFrames, item.id];
    const nextSpentXp = currentCosmetics.spentXp + item.price;
    return persistCosmeticsMutation(item.id, {
      ownedFrames: nextOwnedFrames,
      equippedFrame: item.id,
      spentXp: nextSpentXp,
    });
  };

  const handleBuyBanner = async (item: StoreBannerItem): Promise<boolean> => {
    if (!authUser || !(item.id in STORE_BANNER_MAP)) return false;
    if (currentCosmetics.ownedBanners.includes(item.id) || currentCosmetics.ownedBanners.length >= 120) {
      return false;
    }
    if (availableXp < item.price) return false;
    const nextOwnedBanners = [...currentCosmetics.ownedBanners, item.id];
    const nextSpentXp = currentCosmetics.spentXp + item.price;
    return persistCosmeticsMutation(item.id, {
      ownedBanners: nextOwnedBanners,
      equippedBanner: item.id,
      spentXp: nextSpentXp,
    });
  };

  const handleAwardBonusXp = async (bonusXp: number, boxCost: number): Promise<boolean> => {
    if (!authUser) return false;
    const nextSpentXp = Math.max(0, currentCosmetics.spentXp + boxCost - bonusXp);
    return persistCosmeticsMutation('mystery_box_vault', {
      spentXp: nextSpentXp,
    });
  };

  const handleEquipTitle = async (titleId: string): Promise<boolean> => {
    if (!authUser) return false;
    if (titleId !== '' && !currentCosmetics.ownedTitles.includes(titleId)) return false;
    const item = titleId ? STORE_TITLE_MAP[titleId] : undefined;
    if (
      item &&
      !canAccessStoreTitle(item, {
        uid: userProfile?.uid ?? authUser.uid,
        email: authUser.email || userProfile?.email,
        username: userProfile?.username,
        displayName: userProfile?.displayName,
      })
    ) {
      return false;
    }
    return persistCosmeticsMutation(titleId || 'unequip-title', {
      equippedTitle: titleId,
    });
  };

  const handleEquipFrame = async (frameId: string): Promise<boolean> => {
    if (!authUser) return false;
    if (frameId !== '' && !currentCosmetics.ownedFrames.includes(frameId)) return false;
    return persistCosmeticsMutation(frameId || 'unequip-frame', {
      equippedFrame: frameId,
    });
  };

  const handleEquipBanner = async (bannerId: string): Promise<boolean> => {
    if (!authUser) return false;
    if (bannerId !== '' && !currentCosmetics.ownedBanners.includes(bannerId)) return false;
    return persistCosmeticsMutation(bannerId || 'unequip-banner', {
      ownedBanners: currentCosmetics.ownedBanners,
      equippedBanner: bannerId,
    });
  };

  const handleSignOut = () => {
    void signOut(auth);
  };

  if (activeView === 'privacy') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-slate-500">
            {lang === 'uz' ? 'Yuklanmoqda...' : 'Loading Privacy Policy...'}
          </div>
        }
      >
        <PrivacyPolicyView lang={lang} onBack={() => handleSelectView('dashboard')} />
      </Suspense>
    );
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090e1a] text-sm font-semibold text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
          <span>{lang === 'uz' ? 'Yuklanmoqda...' : 'Loading ChSB Prep...'}</span>
        </div>
      </div>
    );
  }

  if (!authUser || !userProfile) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#060913] text-sm font-semibold text-slate-300">
            {lang === 'uz' ? 'Yuklanmoqda...' : 'Loading...'}
          </div>
        }
      >
        <AuthGate
          lang={lang}
          onChangeLang={setLang}
          onPrepareSignup={(username, displayName, region, city, school, gradeLevel) => {
            pendingSignupRef.current = { username, displayName, region, city, school, gradeLevel };
          }}
          onClearSignup={() => {
            pendingSignupRef.current = null;
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="app-shell flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#090e1a] dark:text-slate-100">
      {!isQuizRunning && !warningsPaused && (
        <div
          role="alert"
          className="border-b border-rose-800 bg-rose-700 px-4 py-2 text-white sm:px-6"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 text-center text-xs font-semibold leading-snug sm:text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-100" aria-hidden="true" />
            <span>
              {lang === 'uz'
                ? 'OGOHLANTIRISH: Test paytida diqqat va to‘liq ekran nazorati faol — boshqa oyna/desktopga 3 soniyadan ortiq o‘tish, skrinshot olish va Win / Win+G bosish taqiqlanadi (3 ta ogohlantirish tugasa, natija darhol 0 bo‘ladi).'
                : 'WARNING: Focus & fullscreen proctoring is active — leaving to another tab/window for over 3s, taking screenshots, or pressing Win / Win+G is prohibited (3 warnings = immediate 0 score).'}
            </span>
          </div>
        </div>
      )}

      {!isQuizRunning && (
        <TopBar
          lang={lang}
          onSelectView={handleSelectView}
          userProfile={userProfile}
          teacherScope={teacherScope}
          onSignOut={handleSignOut}
          isFullscreen={isFullscreen}
          isQuizRunning={isQuizRunning}
          onToggleFullscreen={handleToggleFullscreen}
          desktopMenuOpen={desktopMenuOpen}
          onToggleDesktopMenu={() => setDesktopMenuOpen((prev) => !prev)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          notifications={notifications}
          readNotificationIds={readNotificationIds}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          availableXp={availableXp}
          equippedTitle={currentCosmetics.equippedTitle}
          equippedFrame={currentCosmetics.equippedFrame}
          unreadMessagesCount={unreadMessagesCount}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        />
      )}

      <div className="flex flex-1">
        {!isQuizRunning && (
          <SideMenu
            lang={lang}
            activeView={activeView}
            teacherScope={teacherScope}
            userProfile={userProfile}
            desktopOpen={desktopMenuOpen}
            mobileOpen={mobileMenuOpen}
            onCloseDesktop={() => setDesktopMenuOpen(false)}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onSelectView={handleSelectView}
            equippedTitle={currentCosmetics.equippedTitle}
            equippedFrame={currentCosmetics.equippedFrame}
            unreadMessagesCount={unreadMessagesCount}
            newFeedbackCount={
              isFullAdmin ? feedbacks.filter((item) => item.status === 'new').length : 0
            }
            pendingXpOrdersCount={
              isFullAdmin ? xpOrders.filter((item) => item.status === 'pending').length : 0
            }
            onRequestDeleteOwnAccount={() => {
              setDeleteSelfError(null);
              setConfirmDeleteSelfOpen(true);
            }}
          />
        )}

        <div className={`flex min-w-0 flex-1 flex-col ${isQuizRunning ? '' : 'pb-20 lg:pb-0'}`}>
          {!isQuizRunning && (
            <SubjectBar
              lang={lang}
              onChangeLang={setLang}
              activeSubjectId={activeSubjectId}
              onSelectSubject={handleSelectSubjectFromBar}
              prohibitedSubjects={prohibitedSubjects}
            />
          )}

      {isCurrentSubjectProhibited && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-rose-700 p-6 text-center text-white"
        >
          <div className="w-full max-w-2xl rounded-2xl border-2 border-white/40 bg-rose-900/90 p-8 shadow-2xl sm:p-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 text-white">
              <ShieldAlert className="h-11 w-11" aria-hidden="true" />
            </div>

            <h2 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {lang === 'uz'
                ? `${pickText(activeSubject.shortLabel, lang).toUpperCase()} TESTLARI HOZIRCHA TAQIQLANGAN!`
                : `${pickText(activeSubject.shortLabel, lang).toUpperCase()} QUIZZES ARE PROHIBITED!`}
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-base font-medium leading-relaxed text-rose-100 sm:text-lg">
              {lang === 'uz'
                ? `Hozircha ${pickText(activeSubject.shortLabel, lang)} fani bo‘yicha testlar o‘qituvchi/admin tomonidan yopilgan. Qo‘llanmani o‘qishda davom etishingiz yoki boshqa ochiq fanlarni tanlashingiz mumkin.`
                : `Quizzes for ${pickText(activeSubject.shortLabel, lang)} are currently prohibited by the teacher/admin. You can still open the study guide or choose another available subject.`}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveView('guide')}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-white px-6 text-base font-extrabold text-rose-900 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {lang === 'uz' ? 'Qo‘llanmani ochish' : 'Open Study Guide'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const firstOpen = SUBJECTS.find((s) => !prohibitedSubjects.has(s.id));
                  if (firstOpen) {
                    setActiveSubjectId(firstOpen.id);
                  }
                  setActiveView('subjects');
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-white/50 bg-rose-800/70 px-6 text-base font-bold text-white transition-colors hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {lang === 'uz' ? 'Fanlar bo‘limiga qaytish' : 'Back to Subjects'}
              </button>
              <button
                type="button"
                onClick={() => setActiveView('results')}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-white/50 bg-rose-800/70 px-6 text-base font-bold text-white transition-colors hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {lang === 'uz' ? 'Natijalar' : 'Results'}
              </button>
              {teacherScope !== 'none' && (
                <button
                  type="button"
                  onClick={() => setActiveView('permission')}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-white/50 bg-rose-950/70 px-6 text-base font-bold text-white transition-colors hover:bg-rose-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Permission
                </button>
              )}
            </div>

            {SUBJECTS.some((s) => !prohibitedSubjects.has(s.id)) && (
              <div className="mt-6 border-t border-white/20 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-200">
                  {lang === 'uz' ? 'Ochiq fanlardan birini tanlang:' : 'Choose an available subject:'}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {SUBJECTS.filter((s) => !prohibitedSubjects.has(s.id)).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        hasManualSubjectSelectionRef.current = true;
                        setActiveSubjectId(s.id);
                      }}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-white/30 bg-rose-950/60 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-rose-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {pickText(s.shortLabel, lang)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {pendingNavAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              {lang === 'uz' ? 'Test hali yakunlanmadi' : 'Test still in progress'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {lang === 'uz'
                ? 'Hozir boshqa bo‘limga o‘tsangiz, joriy test yakunlanadi va natijasi saqlanadi.'
                : 'Leaving to another section now will finish and submit your current test.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingNavAction(null)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const proceed = pendingNavAction;
                  setPendingNavAction(null);
                  finishQuizRef.current?.();
                  setIsQuizRunning(false);
                  proceed();
                }}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                Finish the test
              </button>
            </div>
          </div>
        </div>
      )}

      <main
        className={`mx-auto w-full flex-1 px-4 sm:px-6 ${
          isQuizRunning ? 'max-w-5xl py-4 sm:py-6' : 'max-w-6xl py-8'
        }`}
      >
        <Suspense
          fallback={
            <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-sm font-semibold text-slate-500">
              {lang === 'uz' ? 'Bo‘lim yuklanmoqda...' : 'Loading section...'}
            </div>
          }
        >
          {activeView === 'dashboard' && (
            <DashboardSection
              lang={lang}
              userProfile={userProfile}
              teacherScope={teacherScope}
              isFullAdmin={isFullAdmin}
              history={history}
              usersList={
                !isFullAdmin && teacherScope !== 'none'
                  ? usersList.filter((u) => isSameSchoolIdentity(u, userProfile))
                  : usersList
              }
              cosmeticsMap={cosmeticsMap}
              prohibitedSubjects={prohibitedSubjects}
              blitzBest={blitzBest}
              onBlitzBestChange={setBlitzBest}
              availableXp={availableXp}
              equippedTitle={currentCosmetics.equippedTitle}
              equippedFrame={currentCosmetics.equippedFrame}
              onNavigate={handleSelectView}
              onStartSubjectQuiz={handleStartSubjectQuiz}
              onOpenSubjectGuide={handleOpenSubjectGuide}
              onViewProfile={(uid) => setViewedProfileUserId(uid)}
            />
          )}

          {activeView === 'subjects' && (
            <OverviewSection
              lang={lang}
              activeSubjectId={activeSubjectId}
              history={history}
              currentUserUid={authUser.uid}
              usersList={usersList}
              cosmeticsMap={cosmeticsMap}
              prohibitedSubjects={prohibitedSubjects}
              lockedGrade={studentLockedGrade}
              onStartSubjectQuiz={handleStartSubjectQuiz}
              onOpenSubjectGuide={handleOpenSubjectGuide}
              onViewProfile={(uid) => setViewedProfileUserId(uid)}
            />
          )}

          {(activeView === 'test' || activeView === 'exam') && !prohibitedSubjects.has(activeSubjectId) && (
            <QuizSection
              subject={activeSubject}
              sectionKind={activeView === 'exam' ? 'exam' : 'test'}
              initialTopicDrill={pendingTopicDrill}
              initialDifficulty={pendingDifficulty}
              initialGrade={studentLockedGrade ?? pendingGrade}
              lang={lang}
              userProfile={userProfile}
              history={history}
              onOpenGuide={() => requestSectionLeave(() => setActiveView('guide'))}
              onRecordAttempt={handleRecordAttempt}
              onShareResult={(result) =>
                setSharingPayload({
                  result,
                  studentName: userProfile.displayName || userProfile.username,
                })
              }
              onRunningStateChange={setIsQuizRunning}
              registerFinishQuiz={handleRegisterFinishQuiz}
            />
          )}

          {activeView === 'preview' && teacherScope !== 'none' && (
            <PreviewView lang={lang} teacherScope={teacherScope} />
          )}

          {activeView === 'assign' && teacherScope !== 'none' && (
            <AssignView
              lang={lang}
              userProfile={userProfile}
              teacherScope={teacherScope}
              isFullAdmin={isFullAdmin}
            />
          )}

          {activeView === 'guide' && (
            <StudyGuidePanel
              subject={activeSubject}
              lang={lang}
              isProhibited={prohibitedSubjects.has(activeSubjectId)}
              lockedGrade={studentLockedGrade}
              onStartQuiz={(kind = 'test') => handleStartSubjectQuiz(activeSubjectId, kind)}
              onStartTopicVariant={handleStartTopicVariant}
            />
          )}

          {activeView === 'results' && (
            <ResultsHistoryView
              lang={lang}
              history={history}
              teacherScope={teacherScope}
              isFullAdmin={isFullAdmin}
              currentUser={userProfile}
              usersList={usersList}
              cosmeticsMap={cosmeticsMap}
              onDeleteAttempt={handleDeleteAttempt}
              onClearAllAttempts={handleClearAllAttempts}
              onOpenSubjectQuiz={handleStartSubjectQuiz}
              onViewProfile={(uid) => setViewedProfileUserId(uid)}
              onShareAttempt={(item) =>
                setSharingPayload({
                  result: {
                    subjectId: item.subjectId,
                    variant: item.variant,
                    difficulty: item.difficulty || 'easy',
                    mode: item.mode,
                    score: item.score,
                    total: item.total,
                    percentage: item.percentage,
                    grade: item.grade,
                    completedAt: item.completedAt,
                    cheated: item.cheated,
                  },
                  studentName:
                    item.studentName ||
                    item.username ||
                    userProfile.displayName ||
                    'Student',
                })
              }
            />
          )}

          {activeView === 'messenger' && (
            <MessengerView
              lang={lang}
              userProfile={userProfile}
              isFullAdmin={isFullAdmin}
              usersList={usersList}
              conversations={conversations}
              cosmeticsMap={cosmeticsMap}
              history={history}
              initialThreadId={initialMessengerThreadId}
              onStartSubjectQuiz={(subjectId) => handleStartSubjectQuiz(subjectId, 'test')}
              onViewProfile={(uid) => setViewedProfileUserId(uid)}
            />
          )}

          {activeView === 'store' && (
            <StoreView
              lang={lang}
              userProfile={userProfile}
              userEmail={authUser.email || userProfile.email}
              isTeacher={teacherScope !== 'none'}
              isFullAdmin={isFullAdmin}
              earnedXp={effectiveTotalXp}
              cosmetics={currentCosmetics}
              cosmeticsMap={cosmeticsMap}
              xpOrders={xpOrders}
              requestedTab={requestedStoreTab}
              savingItemId={savingStoreItemId}
              storeError={storeError}
              onBuyTitle={handleBuyTitle}
              onBuyFrame={handleBuyFrame}
              onBuyBanner={handleBuyBanner}
              onEquipTitle={handleEquipTitle}
              onEquipFrame={handleEquipFrame}
              onEquipBanner={handleEquipBanner}
              onAwardBonusXp={handleAwardBonusXp}
              onNavigate={handleSelectView}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              lang={lang}
              userProfile={userProfile}
              usersList={usersList}
              googlePhotoUrl={sanitizePhotoUrl(authUser?.photoURL)}
              teacherScope={teacherScope}
              personalHistory={personalHistory}
              cosmetics={currentCosmetics}
              availableXp={availableXp}
              earnedXp={effectiveTotalXp}
              blitzBest={blitzBest}
              onProfileUpdated={(nextProfile) => {
                setUserProfile(nextProfile);
                if (nextProfile.role === 'student' && isValidGradeLevel(nextProfile.gradeLevel)) {
                  setPendingGrade(nextProfile.gradeLevel);
                }
              }}
              onNavigate={handleSelectView}
              onSignOut={handleSignOut}
              onRequestDeleteOwnAccount={
                userProfile.role !== 'owner'
                  ? () => {
                      setDeleteSelfError(null);
                      setConfirmDeleteSelfOpen(true);
                    }
                  : undefined
              }
            />
          )}

          {activeView === 'people' && (
            <PeopleDirectoryView
              lang={lang}
              currentUser={userProfile}
              usersList={usersList}
              cosmeticsMap={cosmeticsMap}
              history={history}
              blitzBest={blitzBest}
              onViewProfile={(uid) => setViewedProfileUserId(uid)}
              onOpenMessengerThread={(convId) => {
                setInitialMessengerThreadId(convId);
                handleSelectView('messenger');
              }}
            />
          )}

          {activeView === 'feedback' && (
            <FeedbackView
              lang={lang}
              userProfile={userProfile}
              isFullAdmin={isFullAdmin}
              feedbacks={feedbacks}
            />
          )}

          {activeView === 'permission' && teacherScope !== 'none' && (
            <PermissionView
              lang={lang}
              teacherScope={teacherScope}
              permissions={subjectPermissions}
              savingSubjectId={savingPermissionId}
              usersList={usersList}
              onSetSubjectProhibited={handleSetSubjectProhibited}
            />
          )}

          {activeView === 'users' && isFullAdmin && (
            <UsersView
              lang={lang}
              currentUser={userProfile}
              usersList={usersList}
              cosmeticsMap={cosmeticsMap}
              onOpenMessengerThread={(convId) => {
                setInitialMessengerThreadId(convId);
                handleSelectView('messenger');
              }}
              onViewProfile={(uid) => setViewedProfileUserId(uid)}
            />
          )}
        </Suspense>
      </main>

      {!isQuizRunning && (
        <footer className="border-t border-slate-200/80 bg-white/60 py-4 text-center text-xs font-medium text-slate-500">
          Developer: <span className="font-semibold text-slate-700">Ibrohimbek Xujanazarov</span>
        </footer>
      )}
        </div>
      </div>

      <MobileBottomNav
        lang={lang}
        activeView={activeView}
        onSelectView={handleSelectView}
        isQuizRunning={isQuizRunning}
      />

      {!isQuizRunning && <OfflineIndicator lang={lang} />}

      {sharingPayload && (
        <Suspense fallback={null}>
          <ShareResultModal
            lang={lang}
            result={sharingPayload.result}
            studentName={sharingPayload.studentName}
            userProfile={userProfile}
            usersList={usersList}
            conversations={conversations}
            cosmeticsMap={cosmeticsMap}
            onClose={() => setSharingPayload(null)}
            onOpenMessenger={(targetId) => {
              setInitialMessengerThreadId(targetId);
              handleSelectView('messenger');
            }}
          />
        </Suspense>
      )}

      {viewedProfileUser && (
        <Suspense fallback={null}>
          <PublicProfileModal
            lang={lang}
            targetUser={viewedProfileUser}
            currentUser={userProfile}
            cosmetics={cosmeticsMap[viewedProfileUser.uid]}
            userAttempts={history.filter(
              (h) =>
                h.userId === viewedProfileUser.uid ||
                (!h.userId && viewedProfileUser.uid === authUser.uid)
            )}
            blitzBest={viewedProfileUser.uid === authUser.uid ? blitzBest : 0}
            onClose={() => setViewedProfileUserId(null)}
            onSendMessage={(uid) => {
              setViewedProfileUserId(null);
              setInitialMessengerThreadId(makeConversationId(userProfile.uid, uid).convId);
              handleSelectView('messenger');
            }}
            onEditOwnProfile={() => {
              setViewedProfileUserId(null);
              handleSelectView('profile');
            }}
          />
        </Suspense>
      )}

      {confirmDeleteSelfOpen && authUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-extrabold text-slate-900">
                  {lang === 'uz' ? 'Hisobingizni o‘chirmoqchimisiz?' : 'Delete Your Account?'}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {lang === 'uz'
                    ? 'Bu amal hisobingizni, test natijalaringizni, XP bezaklaringizni va xabarlaringizni butunlay o‘chirib tashlaydi.'
                    : 'This will permanently delete your account, quiz results, XP cosmetics, and chat threads.'}
                </p>
              </div>
            </div>

            {deleteSelfError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {deleteSelfError}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingSelf}
                onClick={() => setConfirmDeleteSelfOpen(false)}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {lang === 'uz' ? 'Bekor qilish' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={deletingSelf}
                onClick={() => {
                  if (deletingSelf) return;
                  setDeletingSelf(true);
                  setDeleteSelfError(null);
                  void (async () => {
                    try {
                      await deleteOwnAccount(authUser, userProfile);
                      setConfirmDeleteSelfOpen(false);
                    } catch (err) {
                      const code =
                        err && typeof err === 'object' && 'code' in err
                          ? String((err as { code?: unknown }).code)
                          : '';
                      const msg = err instanceof Error ? err.message : '';
                      if (
                        msg === 'RECENT_LOGIN_REQUIRED' ||
                        code === 'auth/requires-recent-login'
                      ) {
                        setDeleteSelfError(
                          lang === 'uz'
                            ? 'Xavfsizlik uchun hisobdan chiqib, qayta kiring va darhol o‘chirishni tasdiqlang.'
                            : 'For security, please sign out, sign back in, and delete immediately.'
                        );
                      } else {
                        setDeleteSelfError(
                          lang === 'uz'
                            ? 'Hisobni o‘chirib bo‘lmadi. Qayta urinib ko‘ring.'
                            : 'Could not delete account. Please try again.'
                        );
                      }
                    } finally {
                      setDeletingSelf(false);
                    }
                  })();
                }}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-60"
              >
                {deletingSelf
                  ? lang === 'uz'
                    ? 'O‘chirilmoqda...'
                    : 'Deleting...'
                  : lang === 'uz'
                    ? 'Ha, hisobimni o‘chirish'
                    : 'Delete My Account'}
              </button>
            </div>
          </div>
        </div>
      )}
      {needsStudentOnboarding && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={(e) => void handleSaveStudentOnboarding(e)}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {lang === 'uz'
                    ? 'Maktab va sinfingizni kiriting'
                    : 'Enter Your School & Grade'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {lang === 'uz'
                    ? 'Testlar va qo‘llanmalar sizning sinfingizga moslab ko‘rsatiladi.'
                    : 'Tests and study guides will be tailored to your grade level.'}
                </p>
              </div>
            </div>

            {onboardingError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
              >
                {onboardingError}
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="onboarding_username"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {lang === 'uz' ? 'Foydalanuvchi nomi (Username)' : 'Username'}
                </label>
                <input
                  id="onboarding_username"
                  type="text"
                  maxLength={32}
                  disabled={savingOnboarding}
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={onboardingUsername}
                  onChange={(e) =>
                    setOnboardingUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))
                  }
                  placeholder="username"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'uz'
                    ? "3–32 belgi: kichik harflar, raqamlar, '_' yoki '.'"
                    : '3–32 chars: lowercase letters, numbers, underscore, or dot.'}
                </p>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {lang === 'uz'
                    ? 'Hudud va maktabingizni tanlang'
                    : 'Region, City & School'}
                </span>
                <SchoolPicker
                  lang={lang}
                  variant="modal"
                  idPrefix="onboarding"
                  region={onboardingRegion}
                  city={onboardingCity}
                  school={onboardingSchool}
                  disabled={savingOnboarding}
                  onChange={({ region, city, school }) => {
                    setOnboardingRegion(region);
                    setOnboardingCity(city);
                    setOnboardingSchool(school);
                  }}
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {lang === 'uz' ? 'Sinfingiz' : 'Grade Level'}
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {GRADE_LEVELS.map((g) => {
                    const active = onboardingGrade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setOnboardingGrade(g)}
                        className={`min-h-[40px] rounded-xl border text-xs font-bold transition-colors ${
                          active
                            ? 'border-teal-700 bg-teal-700 text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {getGradeLabel(g, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingOnboarding}
              className="mt-5 flex min-h-[42px] w-full items-center justify-center rounded-xl bg-teal-700 px-4 text-sm font-bold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
            >
              {savingOnboarding
                ? lang === 'uz'
                  ? 'Saqlanmoqda...'
                  : 'Saving...'
                : lang === 'uz'
                  ? 'Saqlash va davom etish'
                  : 'Save & Continue'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
