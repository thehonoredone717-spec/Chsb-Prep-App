import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, User, getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { GradeLevel } from './types/quiz';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const OWNER_EMAIL = 'thehonoredone.717@gmail.com';
export const ADMIN_EMAILS = [OWNER_EMAIL] as const;
export const TEACHER_EMAIL = OWNER_EMAIL;
export const OWNER_ADMIN_EMAIL = OWNER_EMAIL;
export const COMPUTING_TEACHER_EMAIL = 'zarifa.xojiyeva2281@gmail.com';
export const MATH_TEACHER_EMAIL = 'qoqonovtohir@gmail.com';
export const SCIENCE_TEACHER_EMAIL = 'mohinurteshayeva19@gmail.com';
export const ENGLISH_TEACHER_EMAIL = 'melbernard24@gmail.com';
export const HISTORY_TEACHER_EMAIL = 'kuziyevoybek84@gmail.com';
export const UZBEK_TEACHER_EMAIL = 'qsurayyo1973@gmail.com';
export const STUDENT_EMAIL = 'ibrohimbekxujanazarov@gmail.com';
export const USERNAME_REGEX = /^[a-z0-9_.]{3,32}$/;
export const DISPLAY_NAME_MAX_LEN = 60;
export const REGION_MAX_LEN = 60;
export const CITY_MAX_LEN = 60;
export const SCHOOL_MAX_LEN = 80;
export const VARIANT_MAX_LEN = 24;
export const PHOTO_URL_MAX_LEN = 60000;

export type TeacherSubjectScope =
  | 'all'
  | 'math'
  | 'history'
  | 'science'
  | 'computing'
  | 'english'
  | 'uzbek';

export type StudentGroup = 'navps' | 'external';

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  email?: string;
  role: 'student' | 'teacher' | 'owner';
  teacherSubject?: TeacherSubjectScope;
  studentGroup?: StudentGroup;
  region?: string;
  city?: string;
  school?: string;
  gradeLevel?: GradeLevel;
  telegramUsername?: string;
  photoUrl?: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function isAppOwner(user: User | null): boolean {
  const email = user?.email?.toLowerCase();
  return Boolean(user && email && email === OWNER_EMAIL && user.emailVerified);
}

export function isTeacherAdmin(user: User | null): boolean {
  return isAppOwner(user);
}

export function isComputingTeacher(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === COMPUTING_TEACHER_EMAIL && user.emailVerified
  );
}

export function isMathTeacher(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === MATH_TEACHER_EMAIL && user.emailVerified
  );
}

export function isScienceTeacher(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === SCIENCE_TEACHER_EMAIL && user.emailVerified
  );
}

export function isEnglishTeacher(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === ENGLISH_TEACHER_EMAIL && user.emailVerified
  );
}

export function isHistoryTeacher(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === HISTORY_TEACHER_EMAIL && user.emailVerified
  );
}

export function isUzbekTeacher(user: User | null): boolean {
  return Boolean(
    user && user.email?.toLowerCase() === UZBEK_TEACHER_EMAIL && user.emailVerified
  );
}

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 32);
}

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

export function toAuthEmail(loginInput: string): string {
  const trimmed = loginInput.trim().toLowerCase();
  if (trimmed.includes('@')) {
    return trimmed;
  }
  return `${normalizeUsername(trimmed)}@chsb7.local`;
}

export function deriveUsernameFromUser(user: User, preferred?: string): string {
  const candidate = preferred
    ? normalizeUsername(preferred)
    : user.email
      ? normalizeUsername(user.email.split('@')[0] || '')
      : normalizeUsername(user.displayName || '');

  if (USERNAME_REGEX.test(candidate)) {
    return candidate;
  }
  const padded = `${candidate || 'student'}_${user.uid.toLowerCase().slice(0, 6)}`.slice(0, 32);
  const cleaned = normalizeUsername(padded);
  return USERNAME_REGEX.test(cleaned) ? cleaned : `user_${user.uid.toLowerCase().slice(0, 8)}`;
}

export function sanitizeDisplayName(raw: string | null | undefined, fallback: string): string {
  const cleaned = (raw ?? '').trim().replace(/\s+/g, ' ').slice(0, DISPLAY_NAME_MAX_LEN);
  if (cleaned.length >= 1) return cleaned;
  return fallback.slice(0, DISPLAY_NAME_MAX_LEN) || 'Student';
}

export function sanitizeRegionName(raw: string | null | undefined): string {
  return (raw ?? '').trim().replace(/\s+/g, ' ').slice(0, REGION_MAX_LEN);
}

export function sanitizeCityName(raw: string | null | undefined): string {
  return (raw ?? '').trim().replace(/\s+/g, ' ').slice(0, CITY_MAX_LEN);
}

export function sanitizeSchoolName(raw: string | null | undefined): string {
  return (raw ?? '').trim().replace(/\s+/g, ' ').slice(0, SCHOOL_MAX_LEN);
}

const DATA_IMAGE_REGEX = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const HTTPS_IMAGE_REGEX = /^https:\/\/[^\s]+$/;

export function sanitizePhotoUrl(raw: string | null | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed.length > PHOTO_URL_MAX_LEN) return '';
  if (DATA_IMAGE_REGEX.test(trimmed) || HTTPS_IMAGE_REGEX.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function sanitizeTelegramUsername(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/^@+/, '').replace(/\s+/g, '').slice(0, 32);
  if (!cleaned) return '';
  return `@${cleaned}`;
}

export function isValidTelegramUsername(raw: string): boolean {
  if (!raw) return true;
  return /^@[A-Za-z0-9_]{3,32}$/.test(raw);
}

export function isValidGradeLevel(value: unknown): value is GradeLevel {
  return (
    value === '5' ||
    value === '6' ||
    value === '7-01' ||
    value === '7-02'
  );
}

export function resolveStudentGroupFromSchool(_school: string): StudentGroup {
  return 'navps';
}

export function isGulasalStudent(
  profile: Partial<Pick<UserProfile, 'displayName' | 'username' | 'email'>> | null | undefined
): boolean {
  if (!profile) return false;
  const haystacks = [profile.displayName, profile.username, profile.email];
  return haystacks.some(
    (val) => typeof val === 'string' && val.trim().toLowerCase().includes('gulasal')
  );
}

export function resolveStudentGroup(
  profile:
    | Partial<Pick<UserProfile, 'role' | 'studentGroup' | 'school' | 'displayName' | 'username' | 'email'>>
    | null
    | undefined
): StudentGroup | null {
  if (!profile) return null;
  if (profile.role === 'teacher' || profile.role === 'owner') return null;
  if (isGulasalStudent(profile)) return 'external';
  return 'navps';
}

export function isNavPsStudent(
  profile:
    | Partial<Pick<UserProfile, 'role' | 'studentGroup' | 'school' | 'displayName' | 'username' | 'email'>>
    | null
    | undefined
): boolean {
  return resolveStudentGroup(profile) === 'navps';
}

export function getStudentGroupLabel(
  group: StudentGroup,
  lang: 'uz' | 'en',
  compact = false
): string {
  if (group === 'navps') {
    if (compact) return 'NavPS';
    return lang === 'uz' ? 'NavPS o‘quvchi' : 'NavPS Student';
  }
  if (compact) return lang === 'uz' ? 'Tashqi' : 'Non-NavPS';
  return lang === 'uz' ? 'NavPS dan tashqari' : 'Non-NavPS';
}
