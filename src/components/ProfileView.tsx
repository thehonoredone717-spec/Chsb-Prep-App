import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  AtSign,
  Award,
  Camera,
  CheckCircle2,
  Coins,
  Crown,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  KeyRound,
  LogOut,
  Mail,
  RotateCcw,
  Save,
  School,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingUp,
  User,
  UserX,
  Users,
  Zap,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatSchoolLocation,
  isValidSchoolSelection,
} from '../data/schools';
import { AttemptRecord, UI_COPY } from '../data/subjects';
import {
  DISPLAY_NAME_MAX_LEN,
  OWNER_EMAIL,
  OperationType,
  UserProfile,
  auth,
  db,
  handleFirestoreError,
  isValidGradeLevel,
  isValidTelegramUsername,
  isValidUsername,
  normalizeUsername,
  sanitizeCityName,
  sanitizeDisplayName,
  sanitizePhotoUrl,
  sanitizeRegionName,
  sanitizeSchoolName,
  sanitizeTelegramUsername,
} from '../firebase';
import { GradeLevel, UILanguage } from '../types/quiz';
import { compressAvatarFile } from '../utils/avatarImage';
import { GRADE_LEVELS, getGradeLabel } from '../utils/quizEngine';
import { calculateDailyStreak } from '../utils/streak';
import {
  STORE_BANNER_MAP,
  STORE_FRAME_MAP,
  STORE_TITLE_MAP,
  UserCosmetics,
  calculateUserLevel,
} from '../utils/xpAndStore';
import { ProfileBannerArt } from './ProfileBannerArt';
import { SchoolPicker } from './SchoolPicker';
import { AppView, TeacherScope } from './TopBar';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface ProfileViewProps {
  lang: UILanguage;
  userProfile: UserProfile;
  usersList: UserProfile[];
  googlePhotoUrl?: string;
  teacherScope: TeacherScope;
  personalHistory: AttemptRecord[];
  cosmetics: UserCosmetics;
  availableXp: number;
  earnedXp: number;
  blitzBest: number;
  onProfileUpdated: (nextProfile: UserProfile) => void;
  onNavigate: (view: AppView) => void;
  onSignOut: () => void;
  onRequestDeleteOwnAccount?: () => void;
}

function resolveInitialSchoolFields(profile: UserProfile): {
  region: string;
  city: string;
  school: string;
} {
  if (profile.region && profile.city && profile.school) {
    return {
      region: profile.region,
      city: profile.city,
      school: profile.school,
    };
  }
  if (profile.school === 'NavPS') {
    return {
      region: 'Navoiy viloyati',
      city: 'Navoiy shahri',
      school: 'NavPS',
    };
  }
  return {
    region: profile.region || '',
    city: profile.city || '',
    school: profile.school || '',
  };
}

export function ProfileView({
  lang,
  userProfile,
  usersList,
  googlePhotoUrl = '',
  teacherScope,
  personalHistory,
  cosmetics,
  availableXp,
  earnedXp,
  blitzBest,
  onProfileUpdated,
  onNavigate,
  onSignOut,
  onRequestDeleteOwnAccount,
}: ProfileViewProps) {
  const uz = lang === 'uz';
  const copy = UI_COPY[lang];
  const isStudent = userProfile.role === 'student';
  const isAnyTeacher = teacherScope !== 'none';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initialSchool = useMemo(
    () => resolveInitialSchoolFields(userProfile),
    [userProfile]
  );

  const [displayName, setDisplayName] = useState(userProfile.displayName);
  const [usernameInput, setUsernameInput] = useState(userProfile.username);
  const [telegramInput, setTelegramInput] = useState(userProfile.telegramUsername || '');
  const [region, setRegion] = useState(initialSchool.region);
  const [city, setCity] = useState(initialSchool.city);
  const [school, setSchool] = useState(initialSchool.school);
  const [gradeLevel, setGradeLevel] = useState<GradeLevel | ''>(
    isStudent && isValidGradeLevel(userProfile.gradeLevel)
      ? userProfile.gradeLevel
      : ''
  );

  const [saving, setSaving] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdBusy, setPwdBusy] = useState(false);
  const [resetLinkBusy, setResetLinkBusy] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    const resolved = resolveInitialSchoolFields(userProfile);
    setDisplayName(userProfile.displayName);
    setUsernameInput(userProfile.username);
    setTelegramInput(userProfile.telegramUsername || '');
    setRegion(resolved.region);
    setCity(resolved.city);
    setSchool(resolved.school);
    setGradeLevel(
      userProfile.role === 'student' && isValidGradeLevel(userProfile.gradeLevel)
        ? userProfile.gradeLevel
        : ''
    );
  }, [userProfile]);

  const roleLabel =
    teacherScope === 'all'
      ? copy.ownerBadge
      : teacherScope === 'computing'
        ? copy.computingTeacherBadge
        : teacherScope === 'math'
          ? copy.mathTeacherBadge
          : teacherScope === 'science'
            ? copy.scienceTeacherBadge
            : teacherScope === 'english'
              ? copy.englishTeacherBadge
              : teacherScope === 'history'
                ? copy.historyTeacherBadge
                : teacherScope === 'uzbek'
                  ? copy.uzbekTeacherBadge
                  : copy.studentBadge;

  const stats = useMemo(() => {
    const valid = personalHistory.filter((h) => !h.cheated);
    const totalTests = personalHistory.length;
    const avgPct =
      valid.length > 0
        ? Math.round(valid.reduce((sum, item) => sum + item.percentage, 0) / valid.length)
        : 0;
    const bestPct =
      valid.length > 0 ? Math.max(...valid.map((item) => item.percentage)) : 0;
    const gradeFiveCount = valid.filter((item) => item.grade === 5).length;
    const streak = calculateDailyStreak(personalHistory, lang, userProfile.uid);
    return {
      totalTests,
      avgPct,
      bestPct,
      gradeFiveCount,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
    };
  }, [personalHistory, lang, userProfile.uid]);

  const levelInfo = useMemo(() => calculateUserLevel(earnedXp), [earnedXp]);

  const equippedTitleItem = cosmetics.equippedTitle
    ? STORE_TITLE_MAP[cosmetics.equippedTitle]
    : undefined;
  const equippedFrameItem = cosmetics.equippedFrame
    ? STORE_FRAME_MAP[cosmetics.equippedFrame]
    : undefined;
  const equippedBannerItem = cosmetics.equippedBanner
    ? STORE_BANNER_MAP[cosmetics.equippedBanner]
    : undefined;

  const normalizedUsernameDraft = usernameInput.trim().toLowerCase();
  const normalizedTelegramDraft = sanitizeTelegramUsername(telegramInput);
  const isLocalCredentialAccount = Boolean(
    userProfile.email && userProfile.email.toLowerCase().endsWith('@chsb7.local')
  );
  const localLoginUsername = isLocalCredentialAccount
    ? userProfile.email!.toLowerCase().replace(/@chsb7\.local$/, '')
    : '';

  const hasChanges = useMemo(() => {
    const cleanName = displayName.trim().replace(/\s+/g, ' ');
    const nameChanged = cleanName !== userProfile.displayName;
    const usernameChanged = normalizedUsernameDraft !== userProfile.username.toLowerCase();
    const telegramChanged = normalizedTelegramDraft !== (userProfile.telegramUsername || '');
    const schoolChanged =
      region !== initialSchool.region ||
      city !== initialSchool.city ||
      school !== initialSchool.school;
    const gradeChanged =
      isStudent && gradeLevel !== (userProfile.gradeLevel || '');
    return nameChanged || usernameChanged || telegramChanged || schoolChanged || gradeChanged;
  }, [
    displayName,
    normalizedUsernameDraft,
    normalizedTelegramDraft,
    region,
    city,
    school,
    gradeLevel,
    userProfile,
    initialSchool,
    isStudent,
  ]);

  const handleResetForm = () => {
    setDisplayName(userProfile.displayName);
    setUsernameInput(userProfile.username);
    setTelegramInput(userProfile.telegramUsername || '');
    setRegion(initialSchool.region);
    setCity(initialSchool.city);
    setSchool(initialSchool.school);
    setGradeLevel(
      isStudent && isValidGradeLevel(userProfile.gradeLevel)
        ? userProfile.gradeLevel
        : ''
    );
    setSaveError(null);
    setSaveSuccess(false);
  };

  const persistPhotoUrl = async (nextPhotoUrl: string, successText: string) => {
    if (savingPhoto) return;
    setSavingPhoto(true);
    setPhotoFeedback(null);
    try {
      const safePhoto = sanitizePhotoUrl(nextPhotoUrl);
      await updateDoc(doc(db, 'users', userProfile.uid), {
        photoUrl: safePhoto,
        updatedAt: serverTimestamp(),
      });
      onProfileUpdated({
        ...userProfile,
        photoUrl: safePhoto || undefined,
      });
      setPhotoFeedback({ type: 'success', message: successText });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `users/${userProfile.uid}`);
      } catch {
        setPhotoFeedback({
          type: 'error',
          message: uz
            ? 'Profil rasmini saqlab bo‘lmadi. Qayta urinib ko‘ring.'
            : 'Could not save profile picture. Please try again.',
        });
      }
    } finally {
      setSavingPhoto(false);
    }
  };

  const handlePhotoFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoFeedback(null);
    setSavingPhoto(true);
    try {
      const compressed = await compressAvatarFile(file);
      await updateDoc(doc(db, 'users', userProfile.uid), {
        photoUrl: compressed,
        updatedAt: serverTimestamp(),
      });
      onProfileUpdated({
        ...userProfile,
        photoUrl: compressed,
      });
      setPhotoFeedback({
        type: 'success',
        message: uz ? 'Profil rasmi yangilandi.' : 'Profile picture updated.',
      });
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'INVALID_FILE_TYPE') {
        setPhotoFeedback({
          type: 'error',
          message: uz
            ? 'Faqat rasm faylini tanlang (PNG, JPG, WebP).'
            : 'Please select a valid image file (PNG, JPG, or WebP).',
        });
      } else if (code === 'FILE_TOO_LARGE' || code === 'COMPRESSION_TOO_LARGE') {
        setPhotoFeedback({
          type: 'error',
          message: uz
            ? 'Rasm hajmi juda katta. Boshqa kichikroq rasm tanlang.'
            : 'Image is too large. Please choose a smaller image.',
        });
      } else {
        setPhotoFeedback({
          type: 'error',
          message: uz
            ? 'Rasmni yuklab bo‘lmadi. Qayta urinib ko‘ring.'
            : 'Could not upload profile picture. Please try again.',
        });
      }
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setSaveError(null);
    setSaveSuccess(false);

    const rawTrimmed = displayName.trim().replace(/\s+/g, ' ');
    if (rawTrimmed.length < 1) {
      setSaveError(
        uz ? 'Ism va familiyangizni kiriting.' : 'Please enter your display name.'
      );
      return;
    }

    const candidateUsername = normalizedUsernameDraft;
    if (!isValidUsername(candidateUsername)) {
      setSaveError(
        uz
          ? "Username 3–32 belgi bo'lishi va faqat kichik harf, raqam, '_' yoki '.' dan iborat bo'lishi kerak."
          : 'Username must be 3–32 characters using lowercase letters, numbers, underscores, or dots.'
      );
      return;
    }

    if (
      candidateUsername === 'thehonoredone' &&
      userProfile.email?.toLowerCase() !== OWNER_EMAIL
    ) {
      setSaveError(
        uz
          ? 'Bu username band. Boshqa username tanlang.'
          : 'This username is unavailable. Please choose another.'
      );
      return;
    }

    const usernameChanged = candidateUsername !== userProfile.username.toLowerCase();
    if (usernameChanged) {
      const localDuplicate = usersList.some(
        (u) => u.uid !== userProfile.uid && u.username.toLowerCase() === candidateUsername
      );
      if (localDuplicate) {
        setSaveError(
          uz
            ? 'Bu username allaqachon band. Boshqasini tanlang.'
            : 'This username is already taken. Please choose another.'
        );
        return;
      }
    }

    if (normalizedTelegramDraft && !isValidTelegramUsername(normalizedTelegramDraft)) {
      setSaveError(
        uz
          ? 'Telegram username @belgisi bilan 3–32 ta harf, raqam yoki _ bo‘lishi kerak (masalan: @ali_student).'
          : 'Telegram username must be @ followed by 3–32 letters, numbers, or underscores (e.g., @ali_student).'
      );
      return;
    }

    const cleanDisplayName = sanitizeDisplayName(rawTrimmed, candidateUsername);
    const cleanRegion = sanitizeRegionName(region);
    const cleanCity = sanitizeCityName(city);
    const cleanSchool = sanitizeSchoolName(school);
    const anySchoolFieldFilled = Boolean(cleanRegion || cleanCity || cleanSchool);
    const schoolValid = isValidSchoolSelection(cleanRegion, cleanCity, cleanSchool);

    if (isStudent && !schoolValid) {
      setSaveError(
        uz
          ? 'Viloyat, tuman/shahar va maktabingizni ro‘yxatdan tanlang.'
          : 'Please select your region, city/district, and school from the list.'
      );
      return;
    }

    if (!isStudent && anySchoolFieldFilled && !schoolValid) {
      setSaveError(
        uz
          ? 'Maktabni saqlash uchun viloyat, tuman/shahar va maktabni to‘liq tanlang.'
          : 'Please complete region, city/district, and school selection.'
      );
      return;
    }

    if (isStudent && !isValidGradeLevel(gradeLevel)) {
      setSaveError(
        uz
          ? 'Sinfingizni tanlang (5, 6, 7-01 yoki 7-02 sinf).'
          : 'Please select your grade level (5, 6, 7-01, or 7-02).'
      );
      return;
    }

    setSaving(true);
    try {
      if (usernameChanged) {
        const dupSnap = await getDocs(
          query(collection(db, 'users'), where('username', '==', candidateUsername))
        );
        const takenByOther = dupSnap.docs.some((d) => d.id !== userProfile.uid);
        if (takenByOther) {
          setSaveError(
            uz
              ? 'Bu username allaqachon band. Boshqasini tanlang.'
              : 'This username is already taken. Please choose another.'
          );
          setSaving(false);
          return;
        }
      }

      const patch: Record<string, unknown> = {
        displayName: cleanDisplayName,
        username: candidateUsername,
        telegramUsername: normalizedTelegramDraft,
        updatedAt: serverTimestamp(),
      };

      if (schoolValid) {
        patch.region = cleanRegion;
        patch.city = cleanCity;
        patch.school = cleanSchool;
      }

      if (isStudent && isValidGradeLevel(gradeLevel)) {
        patch.gradeLevel = gradeLevel;
      }

      await updateDoc(doc(db, 'users', userProfile.uid), patch);

      onProfileUpdated({
        ...userProfile,
        displayName: cleanDisplayName,
        username: candidateUsername,
        telegramUsername: normalizedTelegramDraft || undefined,
        ...(schoolValid
          ? { region: cleanRegion, city: cleanCity, school: cleanSchool }
          : {}),
        ...(isStudent && isValidGradeLevel(gradeLevel) ? { gradeLevel } : {}),
      });
      setSaveSuccess(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `users/${userProfile.uid}`);
      } catch {
        setSaveError(
          uz
            ? 'Profil ma’lumotlarini saqlab bo‘lmadi. Qayta urinib ko‘ring.'
            : 'Could not save profile changes. Please try again.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const currentSchoolLabel = formatSchoolLocation(userProfile, lang);
  const safeGooglePhoto = sanitizePhotoUrl(googlePhotoUrl);
  const hasCustomPhoto = Boolean(userProfile.photoUrl);

  const currentAuthUser = auth.currentUser;
  const hasPasswordProvider = Boolean(
    currentAuthUser?.providerData.some((provider) => provider.providerId === 'password')
  );
  const resolvedAuthEmail = (currentAuthUser?.email || userProfile.email || '')
    .trim()
    .toLowerCase();
  const hasRealEmailForReset = Boolean(
    resolvedAuthEmail && !resolvedAuthEmail.endsWith('@chsb7.local')
  );

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pwdBusy || !currentAuthUser || !currentAuthUser.email) return;
    setPwdFeedback(null);

    if (!currentPassword) {
      setPwdFeedback({
        type: 'error',
        message: uz ? 'Joriy parolingizni kiriting.' : 'Please enter your current password.',
      });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      setPwdFeedback({
        type: 'error',
        message: uz
          ? "Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak."
          : 'New password must be between 6 and 128 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdFeedback({
        type: 'error',
        message: uz
          ? 'Yangi parol va tasdiqlash paroli mos emas.'
          : 'New password and confirmation do not match.',
      });
      return;
    }
    if (newPassword === currentPassword) {
      setPwdFeedback({
        type: 'error',
        message: uz
          ? 'Yangi parol avvalgisidan farq qilishi kerak.'
          : 'New password must be different from your current password.',
      });
      return;
    }

    setPwdBusy(true);
    try {
      const credential = EmailAuthProvider.credential(currentAuthUser.email, currentPassword);
      await reauthenticateWithCredential(currentAuthUser, credential);
      await updatePassword(currentAuthUser, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwdFeedback({
        type: 'success',
        message: uz
          ? 'Parolingiz muvaffaqiyatli yangilandi.'
          : 'Your password has been updated.',
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setPwdFeedback({
          type: 'error',
          message: uz ? "Joriy parol noto'g'ri." : 'Current password is incorrect.',
        });
      } else if (code === 'auth/weak-password') {
        setPwdFeedback({
          type: 'error',
          message: uz
            ? "Parol juda oddiy. Kamida 6 ta belgi kiriting."
            : 'Password is too weak. Use at least 6 characters.',
        });
      } else if (code === 'auth/too-many-requests') {
        setPwdFeedback({
          type: 'error',
          message: uz
            ? "Juda ko'p urinish. Biroz kutib qayta urinib ko'ring."
            : 'Too many attempts. Please wait a moment and try again.',
        });
      } else if (code === 'auth/network-request-failed') {
        setPwdFeedback({
          type: 'error',
          message: uz
            ? 'Tarmoq xatoligi. Internet aloqasini tekshiring.'
            : 'Network error. Please check your connection.',
        });
      } else {
        setPwdFeedback({
          type: 'error',
          message: uz
            ? 'Parolni yangilab bo‘lmadi. Qayta urinib ko‘ring.'
            : 'Could not update password. Please try again.',
        });
      }
    } finally {
      setPwdBusy(false);
    }
  };

  const handleSendResetLinkToEmail = async () => {
    if (resetLinkBusy || !hasRealEmailForReset) return;
    setPwdFeedback(null);
    setResetLinkBusy(true);
    try {
      await sendPasswordResetEmail(auth, resolvedAuthEmail);
      setPwdFeedback({
        type: 'success',
        message: uz
          ? `Parolni tiklash havolasi ${resolvedAuthEmail} manziliga yuborildi. Pochta va Spam jildini tekshiring.`
          : `Password reset link sent to ${resolvedAuthEmail}. Please check your inbox and spam folder.`,
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setPwdFeedback({
        type: 'error',
        message:
          code === 'auth/too-many-requests'
            ? uz
              ? "Juda ko'p so'rov yuborildi. Biroz kutib qayta urinib ko'ring."
              : 'Too many requests. Please wait a moment and try again.'
            : uz
              ? 'Tiklash havolasini yuborib bo‘lmadi. Qayta urinib ko‘ring.'
              : 'Could not send reset email. Please try again.',
      });
    } finally {
      setResetLinkBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header / Identity Showcase + Banner + PFP Controls */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={(e) => void handlePhotoFileSelected(e)}
          className="hidden"
          aria-label={uz ? 'Profil rasmini tanlash' : 'Choose profile picture'}
        />

        <div className="relative">
          <ProfileBannerArt
            bannerId={cosmetics.equippedBanner}
            className="h-28 w-full sm:h-36"
          />
          <button
            type="button"
            onClick={() => onNavigate('store')}
            className="absolute right-4 top-3 inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-slate-950/55 px-3 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-slate-950/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span>
              {equippedBannerItem
                ? uz
                  ? equippedBannerItem.label.uz
                  : equippedBannerItem.label.en
                : uz
                  ? 'Banner tanlash'
                  : 'Change Banner'}
            </span>
          </button>
        </div>

        <div className="p-6 pt-0">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="-mt-10 relative w-fit shrink-0 rounded-full bg-white p-1 shadow-sm sm:-mt-12 dark:bg-slate-900">
                <UserAvatarFrame
                  name={userProfile.displayName}
                  isTeacher={isAnyTeacher}
                  frameId={cosmetics.equippedFrame}
                  photoUrl={userProfile.photoUrl}
                  size="xl"
                />
                <button
                  type="button"
                  disabled={savingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  title={uz ? 'Profil rasmini o‘zgartirish' : 'Change profile picture'}
                  aria-label={uz ? 'Profil rasmini o‘zgartirish' : 'Change profile picture'}
                  className="absolute bottom-0 right-0 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-teal-700 text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 disabled:opacity-60 dark:border-slate-900"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="min-w-0 space-y-1.5 pt-1 sm:pt-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                    {userProfile.displayName}
                  </h1>
                  {cosmetics.equippedTitle && (
                    <UserTitleLabel
                      titleId={cosmetics.equippedTitle}
                      lang={lang}
                      className="text-sm font-bold"
                    />
                  )}
                </div>

                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  <span>@{userProfile.username}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    {roleLabel}
                  </span>
                  {isStudent && (
                    <>
                      <span aria-hidden="true"> · </span>
                      {userProfile.gradeLevel ? (
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {getGradeLabel(userProfile.gradeLevel, lang)}
                        </span>
                      ) : (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          {uz ? 'Sinf tanlanmagan' : 'Class not set'}
                        </span>
                      )}
                    </>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {userProfile.email && !isLocalCredentialAccount && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>{userProfile.email}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <School className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>
                      {currentSchoolLabel ||
                        (uz ? 'Maktab tanlanmagan' : 'No school selected')}
                    </span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={savingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Camera className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    <span>
                      {savingPhoto
                        ? uz
                          ? 'Yuklanmoqda...'
                          : 'Uploading...'
                        : hasCustomPhoto
                          ? uz
                            ? 'Rasmni almashtirish'
                            : 'Change Photo'
                          : uz
                            ? 'Rasm yuklash'
                            : 'Upload Photo'}
                    </span>
                  </button>

                  {safeGooglePhoto && userProfile.photoUrl !== safeGooglePhoto && (
                    <button
                      type="button"
                      disabled={savingPhoto}
                      onClick={() =>
                        void persistPhotoUrl(
                          safeGooglePhoto,
                          uz
                            ? 'Google profil rasmi o‘rnatildi.'
                            : 'Google profile photo applied.'
                        )
                      }
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <span>{uz ? 'Google rasmini qo‘yish' : 'Use Google Photo'}</span>
                    </button>
                  )}

                  {hasCustomPhoto && (
                    <button
                      type="button"
                      disabled={savingPhoto}
                      onClick={() =>
                        void persistPhotoUrl(
                          '',
                          uz ? 'Profil rasmi olib tashlandi.' : 'Profile picture removed.'
                        )
                      }
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{uz ? 'Olib tashlash' : 'Remove'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:pt-3">
              <button
                type="button"
                onClick={() => onNavigate('people')}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-teal-200 bg-teal-50/80 px-3.5 text-xs font-bold text-teal-800 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200 dark:hover:bg-teal-950/80"
              >
                <Users className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <span>{uz ? 'Barcha profillar' : 'Browse Profiles'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ShoppingBag className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <span>{uz ? 'Bezaklar (XP Store)' : 'Customize in Store'}</span>
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>{copy.signOut}</span>
              </button>
            </div>
          </div>

          {photoFeedback && (
            <div
              role={photoFeedback.type === 'error' ? 'alert' : 'status'}
              className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                photoFeedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              }`}
            >
              {photoFeedback.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{photoFeedback.message}</span>
            </div>
          )}
        </div>
      </section>

      {/* Academic & XP Summary */}
      <section
        aria-label={uz ? 'Profil statistikasi' : 'Profile statistics'}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Coins className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            <span>{uz ? 'Mavjud XP' : 'Available XP'}</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {availableXp.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{uz ? 'Jami XP' : 'Earned XP'}</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {earnedXp.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <GraduationCap className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{uz ? 'Testlar soni' : 'Tests Taken'}</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {stats.totalTests}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>{uz ? 'O‘rtacha ball' : 'Avg Score'}</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {stats.totalTests > 0 ? `${stats.avgPct}%` : '—'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
            <span>{uz ? 'Kunlik seriya' : 'Day Streak'}</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {stats.currentStreak} {uz ? 'kun' : 'd'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Zap className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>{uz ? '60s Blitz rekord' : '60s Blitz Best'}</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {blitzBest}
          </p>
        </div>
      </section>

      {/* Level & Rank Card */}
      <section
        aria-label={uz ? 'Daraja va unvon' : 'Level and Rank'}
        className="overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-900 via-slate-900 to-slate-950 p-6 text-white shadow-lg dark:border-teal-900/60"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-600/30 border border-teal-400/40 text-amber-300 shadow-inner">
              <Award className="h-8 w-8" aria-hidden="true" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-teal-500/20 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-teal-200 border border-teal-500/30">
                  {uz ? `${levelInfo.level}-Daraja` : `Level ${levelInfo.level}`}
                </span>
                <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-xs font-extrabold text-amber-300 border border-amber-500/30">
                  {uz ? levelInfo.rankTitle.uz : levelInfo.rankTitle.en}
                </span>
              </div>
              <h3 className="mt-2 font-display text-lg font-extrabold text-white sm:text-xl">
                {userProfile.displayName}
              </h3>
              <p className="text-xs text-teal-200/80">
                {uz
                  ? 'XP to‘plab yangi darajalar va nufuzli unvonlarga erishing'
                  : 'Earn cumulative XP to level up and unlock prestigious rank titles'}
              </p>
            </div>
          </div>

          <div className="sm:min-w-[240px]">
            <div className="flex justify-between text-xs font-semibold text-teal-100">
              <span>
                {uz ? `Keyingi daraja (${levelInfo.level + 1})` : `Next Level (${levelInfo.level + 1})`}
              </span>
              <span className="font-mono-num">
                {levelInfo.currentLevelXp.toLocaleString()} / {levelInfo.nextLevelXp.toLocaleString()} XP
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/80 border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
            <p className="mt-1 text-right text-[11px] font-mono-num text-teal-300">
              {levelInfo.progressPct}% {uz ? 'bajarildi' : 'completed'}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Edit Profile Form */}
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-slate-100">
                <User className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <span>{uz ? 'Profil ma’lumotlari' : 'Profile Settings'}</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {uz
                  ? 'Ismingiz, username, maktabingiz va sinfingizni yangilang. O‘zgarishlar darhol saqlanadi.'
                  : 'Update your display name, username, school selection, and grade level.'}
              </p>
            </div>
          </div>

          {saveError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{saveError}</span>
            </div>
          )}

          {saveSuccess && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {uz
                  ? 'Profil ma’lumotlari muvaffaqiyatli saqlandi.'
                  : 'Your profile changes have been saved.'}
              </span>
            </div>
          )}

          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile_display_name"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {uz ? 'Ism va familiya' : 'Display Name'}
                </label>
                <input
                  id="profile_display_name"
                  type="text"
                  maxLength={DISPLAY_NAME_MAX_LEN}
                  disabled={saving}
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    setSaveSuccess(false);
                  }}
                  placeholder={uz ? 'Ismingizni kiriting' : 'Enter your name'}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="profile_username"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {uz ? 'Foydalanuvchi nomi (Username)' : 'Username'}
                </label>
                <div className="relative">
                  <AtSign
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="profile_username"
                    type="text"
                    maxLength={32}
                    disabled={saving}
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={usernameInput}
                    onChange={(e) => {
                      const next = e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, '');
                      setUsernameInput(next);
                      setSaveSuccess(false);
                      setSaveError(null);
                    }}
                    onBlur={() => {
                      const norm = normalizeUsername(usernameInput);
                      if (norm) setUsernameInput(norm);
                    }}
                    placeholder="username"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {uz
                    ? "3–32 belgi: kichik harflar, raqamlar, '_' yoki '.'"
                    : '3–32 chars: lowercase letters, numbers, underscore, or dot.'}
                </p>
                {isLocalCredentialAccount &&
                  localLoginUsername &&
                  normalizedUsernameDraft &&
                  normalizedUsernameDraft !== localLoginUsername && (
                    <p className="mt-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      {uz
                        ? `Eslatma: Tizimga kirish IDingiz @${localLoginUsername} bo‘lib qoladi; platformada esa @${normalizedUsernameDraft} ko‘rinadi.`
                        : `Note: Your sign-in ID stays @${localLoginUsername}, while @${normalizedUsernameDraft} will display across the platform.`}
                    </p>
                  )}
              </div>
            </div>

            <div>
              <label
                htmlFor="profile_telegram_username"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                {uz ? 'Telegram Username (ixtiyoriy)' : 'Telegram Username (optional)'}
              </label>
              <div className="relative">
                <AtSign
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500"
                  aria-hidden="true"
                />
                <input
                  id="profile_telegram_username"
                  type="text"
                  maxLength={33}
                  disabled={saving}
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={telegramInput}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^@A-Za-z0-9_]/g, '');
                    setTelegramInput(cleaned);
                    setSaveSuccess(false);
                    setSaveError(null);
                  }}
                  onBlur={() => {
                    const norm = sanitizeTelegramUsername(telegramInput);
                    setTelegramInput(norm);
                  }}
                  placeholder="@telegram_username"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {uz
                  ? 'XP xarid qilishda va bog‘lanishda avtomatik to‘ldiriladi.'
                  : 'Used to pre-fill Telegram Stars XP orders and identify your Telegram account.'}
              </p>
            </div>

            {userProfile.email && !isLocalCredentialAccount && (
              <div>
                <label
                  htmlFor="profile_email"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {uz ? 'Elektron pochta' : 'Email Address'}
                </label>
                <input
                  id="profile_email"
                  type="text"
                  readOnly
                  value={userProfile.email}
                  className="h-11 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm font-medium text-slate-500 focus:outline-none dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400"
                />
              </div>
            )}

            <div>
              <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                {uz
                  ? 'Viloyat, tuman/shahar va maktab'
                  : 'Region, City / District & School'}
              </span>
              <SchoolPicker
                lang={lang}
                variant="modal"
                idPrefix="profile"
                region={region}
                city={city}
                school={school}
                disabled={saving}
                onChange={({ region: nextR, city: nextC, school: nextS }) => {
                  setRegion(nextR);
                  setCity(nextC);
                  setSchool(nextS);
                  setSaveSuccess(false);
                }}
              />
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {isStudent
                  ? uz
                    ? 'Maktabingizga biriktirilgan o‘qituvchilar natijalaringizni ko‘ra oladi.'
                    : 'Teachers assigned to your selected school can view your quiz results.'
                  : uz
                    ? 'O‘qituvchi sifatida tanlangan maktabingiz o‘quvchilarining natijalari ko‘rinadi.'
                    : 'Your teacher dashboard is scoped to students from your selected school.'}
              </p>
            </div>

            {isStudent && (
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {uz ? 'Sinfingiz (Majburiy)' : 'Your Class / Grade (Required)'}
                  </span>
                  {!isValidGradeLevel(gradeLevel) && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      {uz ? 'Sinfingizni tanlang va saqlang' : 'Select your class & save'}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {GRADE_LEVELS.map((g) => {
                    const active = gradeLevel === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        disabled={saving}
                        onClick={() => {
                          setGradeLevel(g);
                          setSaveSuccess(false);
                        }}
                        className={`min-h-[42px] whitespace-nowrap rounded-xl border text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 disabled:opacity-60 ${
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
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {uz
                    ? 'Testlar va qo‘llanmalar tanlangan sinf dasturiga moslab ko‘rsatiladi.'
                    : 'Tests, variants, and study guides adapt automatically to your grade level.'}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            {hasChanges && (
              <button
                type="button"
                disabled={saving}
                onClick={handleResetForm}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uz ? 'Bekor qilish' : 'Reset'}</span>
              </button>
            )}
              <button
                type="submit"
                disabled={saving || !hasChanges}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-teal-700 px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving
                    ? uz
                      ? 'Saqlanmoqda...'
                      : 'Saving...'
                    : uz
                      ? 'O‘zgarishlarni saqlash'
                      : 'Save Changes'}
                </span>
              </button>
            </div>
          </form>

          {/* Reset Password & Security */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  <KeyRound className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span>{uz ? 'Parolni tiklash va xavfsizlik' : 'Reset Password & Security'}</span>
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {hasPasswordProvider
                    ? uz
                      ? 'Parolingizni shu yerda o‘zgartiring yoki elektron pochtangizga tiklash havolasini yuboring.'
                      : 'Change your password below or send a password reset link to your email address.'
                    : uz
                      ? 'Siz Google hisobingiz bilan kirgansiz. Xohlasangiz elektron pochtangizga parol o‘rnatish/tiklash havolasini yuborishingiz mumkin.'
                      : 'You sign in with Google. You can also send a reset link to your email to set or reset a password.'}
                </p>
              </div>

              {hasRealEmailForReset && (
                <button
                  type="button"
                  disabled={resetLinkBusy}
                  onClick={() => void handleSendResetLinkToEmail()}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Mail className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span>
                    {resetLinkBusy
                      ? uz
                        ? 'Yuborilmoqda...'
                        : 'Sending...'
                      : uz
                        ? 'Emailga tiklash havolasi yuborish'
                        : 'Send Reset Link to Email'}
                  </span>
                </button>
              )}
            </div>

            {pwdFeedback && (
              <div
                role={pwdFeedback.type === 'error' ? 'alert' : 'status'}
                className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  pwdFeedback.type === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                }`}
              >
                {pwdFeedback.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{pwdFeedback.message}</span>
              </div>
            )}

            {hasPasswordProvider ? (
              <form onSubmit={(e) => void handleChangePassword(e)} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="profile_current_password"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {uz ? 'Joriy parol' : 'Current Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="profile_current_password"
                        type={showCurrentPwd ? 'text' : 'password'}
                        autoComplete="current-password"
                        maxLength={128}
                        disabled={pwdBusy}
                        value={currentPassword}
                        onChange={(e) => {
                          setCurrentPassword(e.target.value);
                          setPwdFeedback(null);
                        }}
                        placeholder="••••••••"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-10 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPwd((prev) => !prev)}
                        aria-label={showCurrentPwd ? 'Hide current password' : 'Show current password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                      >
                        {showCurrentPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile_new_password"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {uz ? 'Yangi parol' : 'New Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="profile_new_password"
                        type={showNewPwd ? 'text' : 'password'}
                        autoComplete="new-password"
                        maxLength={128}
                        disabled={pwdBusy}
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setPwdFeedback(null);
                        }}
                        placeholder="••••••••"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-10 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPwd((prev) => !prev)}
                        aria-label={showNewPwd ? 'Hide new password' : 'Show new password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                      >
                        {showNewPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile_confirm_password"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {uz ? 'Parolni tasdiqlang' : 'Confirm Password'}
                    </label>
                    <input
                      id="profile_confirm_password"
                      type={showNewPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      maxLength={128}
                      disabled={pwdBusy}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setPwdFeedback(null);
                      }}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                {!hasRealEmailForReset && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {uz
                      ? 'Bu hisob faqat username bilan ochilgani uchun emailga tiklash havolasi yuborilmaydi; parolni shu formadan yangilashingiz mumkin.'
                      : 'This account uses username sign-in without a real email inbox; update your password directly using this form.'}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={pwdBusy || !currentPassword || !newPassword || !confirmPassword}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-700 dark:hover:bg-teal-800"
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {pwdBusy
                        ? uz
                          ? 'Yangilanmoqda...'
                          : 'Updating...'
                        : uz
                          ? 'Parolni yangilash'
                          : 'Reset Password'}
                    </span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                {hasRealEmailForReset ? (
                  <p>
                    {uz
                      ? `Tiklash havolasi ${resolvedAuthEmail} manziliga yuboriladi. Havola orqali o‘tib hisobingiz uchun parol o‘rnatishingiz mumkin.`
                      : `Reset link will be sent to ${resolvedAuthEmail} so you can set or reset a password for your account.`}
                  </p>
                ) : (
                  <p>
                    {uz
                      ? 'Parolni tiklash havolasini yuborish uchun haqiqiy elektron pochta talab qilinadi.'
                      : 'A verified email address is required to send a password reset link.'}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Cosmetics Showcase & Account Controls */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-slate-100">
                <Crown className="h-4.5 w-4.5 text-amber-500" aria-hidden="true" />
                <span>{uz ? 'Profil bezaklari' : 'Equipped Cosmetics'}</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className="text-xs font-bold text-teal-700 hover:underline dark:text-teal-400"
              >
                {uz ? 'Do‘konga o‘tish' : 'Open Store'}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {uz ? 'Faol titul' : 'Active Title'}
                </p>
                <div className="mt-1">
                  {equippedTitleItem ? (
                    <UserTitleLabel
                      titleId={equippedTitleItem.id}
                      lang={lang}
                      className="text-sm font-bold"
                    />
                  ) : (
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {uz ? 'Titul tanlanmagan' : 'No title equipped'}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {uz ? 'Avatar ramkasi' : 'Avatar Frame'}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-200">
                  {equippedFrameItem
                    ? uz
                      ? equippedFrameItem.label.uz
                      : equippedFrameItem.label.en
                    : uz
                      ? 'Standart ramka'
                      : 'Default frame'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {uz ? 'Profil banneri' : 'Profile Banner'}
                </p>
                <div className="mt-2 overflow-hidden rounded-lg border border-slate-200/70 dark:border-slate-700">
                  <ProfileBannerArt bannerId={cosmetics.equippedBanner} className="h-10 w-full" />
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                  {equippedBannerItem
                    ? uz
                      ? equippedBannerItem.label.uz
                      : equippedBannerItem.label.en
                    : uz
                      ? 'Standart banner'
                      : 'Default banner'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>
                  {uz ? 'Sotib olinganlar:' : 'Owned items:'}{' '}
                  <strong className="font-mono-num text-slate-800 dark:text-slate-200">
                    {cosmetics.ownedTitles.length +
                      cosmetics.ownedFrames.length +
                      cosmetics.ownedBanners.length}
                  </strong>
                </span>
                <span>
                  {uz ? 'Sarflangan XP:' : 'Spent XP:'}{' '}
                  <strong className="font-mono-num text-slate-800 dark:text-slate-200">
                    {cosmetics.spentXp.toLocaleString()}
                  </strong>
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-slate-100">
              <Award className="h-4.5 w-4.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>{uz ? 'Yutuqlar xulosasi' : 'Milestones'}</span>
            </h2>
            <dl className="mt-3.5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">
                  {uz ? 'Eng yuqori test natijasi' : 'Best test score'}
                </dt>
                <dd className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                  {stats.totalTests > 0 ? `${stats.bestPct}%` : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">
                  {uz ? '5 (a’lo) baholar soni' : 'Grade 5 results'}
                </dt>
                <dd className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                  {stats.gradeFiveCount}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">
                  {uz ? 'Eng uzun seriya' : 'Longest streak'}
                </dt>
                <dd className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                  {stats.longestStreak} {uz ? 'kun' : 'days'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-slate-100">
              <ShieldCheck className="h-4.5 w-4.5 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              <span>{uz ? 'Hisob boshqaruvi' : 'Account'}</span>
            </h2>
            <div className="mt-3.5 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="flex min-h-[40px] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {uz ? 'Test natijalarimni ko‘rish' : 'View My Results'}
              </button>

              {userProfile.role !== 'owner' && onRequestDeleteOwnAccount && (
                <button
                  type="button"
                  onClick={onRequestDeleteOwnAccount}
                  className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                >
                  <UserX className="h-4 w-4" aria-hidden="true" />
                  <span>{uz ? 'Hisobimni o‘chirish' : 'Delete My Account'}</span>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
