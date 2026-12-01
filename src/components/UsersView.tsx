import { deleteField, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  Check,
  Crown,
  Eye,
  GraduationCap,
  Lock,
  MessageCircle,
  School,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatSchoolLocation, isValidSchoolSelection } from '../data/schools';
import { SUBJECTS, pickText } from '../data/subjects';
import {
  OWNER_EMAIL,
  OperationType,
  StudentGroup,
  TeacherSubjectScope,
  UserProfile,
  db,
  handleFirestoreError,
  isGulasalStudent,
  isValidGradeLevel,
  resolveStudentGroup,
  resolveStudentGroupFromSchool,
  sanitizeCityName,
  sanitizeRegionName,
  sanitizeSchoolName,
} from '../firebase';
import { GradeLevel, UILanguage } from '../types/quiz';
import { deleteStudentAccountAsAdmin } from '../utils/accountDeletion';
import { makeConversationId } from '../utils/messenger';
import { GRADE_LEVELS, getGradeLabel } from '../utils/quizEngine';
import { UserCosmetics } from '../utils/xpAndStore';
import { SchoolPicker } from './SchoolPicker';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface UsersViewProps {
  lang: UILanguage;
  currentUser: UserProfile;
  usersList: UserProfile[];
  cosmeticsMap: Record<string, UserCosmetics>;
  onOpenMessengerThread: (convId: string) => void;
  onViewProfile?: (uid: string) => void;
}

type RoleFilter = 'all' | 'student' | 'teacher' | 'owner';

export function UsersView({
  lang,
  currentUser,
  usersList,
  cosmeticsMap,
  onOpenMessengerThread,
  onViewProfile,
}: UsersViewProps) {
  const uz = lang === 'uz';

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | 'unassigned' | GradeLevel>('all');
  const [savingUid, setSavingUid] = useState<string | null>(null);
  const [savedUid, setSavedUid] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<UserProfile | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [schoolDrafts, setSchoolDrafts] = useState<
    Record<string, { region: string; city: string; school: string }>
  >({});

  const realUsers = useMemo(() => {
    return usersList
      .filter((u) => u.uid !== 'student_ibrohimbek_profile')
      .sort((a, b) => {
        const rank = { owner: 0, teacher: 1, student: 2 };
        if (rank[a.role] !== rank[b.role]) return rank[a.role] - rank[b.role];
        return a.displayName.localeCompare(b.displayName);
      });
  }, [usersList]);

  const counts = useMemo(() => {
    let owners = 0;
    let teachers = 0;
    let students = 0;
    realUsers.forEach((u) => {
      if (u.role === 'owner') owners += 1;
      else if (u.role === 'teacher') teachers += 1;
      else students += 1;
    });
    return {
      total: realUsers.length,
      owners,
      teachers,
      students,
    };
  }, [realUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return realUsers.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) {
        return false;
      }
      if (gradeFilter !== 'all') {
        if (u.role !== 'student') return false;
        if (gradeFilter === 'unassigned') {
          if (isValidGradeLevel(u.gradeLevel)) return false;
        } else if (u.gradeLevel !== gradeFilter) {
          return false;
        }
      }
      if (!q) return true;
      const gradeText = u.gradeLevel
        ? `${u.gradeLevel}-sinf ${u.gradeLevel} sinf grade ${u.gradeLevel}`
        : '';
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.region || '').toLowerCase().includes(q) ||
        (u.city || '').toLowerCase().includes(q) ||
        (u.school || '').toLowerCase().includes(q) ||
        gradeText.toLowerCase().includes(q)
      );
    });
  }, [realUsers, roleFilter, gradeFilter, searchQuery]);

  const isRowProtected = (u: UserProfile) =>
    u.uid === currentUser.uid || u.email?.toLowerCase() === OWNER_EMAIL;

  const canEditSchool = (u: UserProfile) =>
    u.uid === currentUser.uid || u.email?.toLowerCase() !== OWNER_EMAIL;

  const getSchoolDraft = (u: UserProfile) =>
    schoolDrafts[u.uid] ?? {
      region: u.region || '',
      city: u.city || '',
      school: u.school || '',
    };

  const handleUpdateSchool = async (target: UserProfile) => {
    if (!canEditSchool(target) || savingUid) return;
    const draft = getSchoolDraft(target);
    const cleanRegion = sanitizeRegionName(draft.region);
    const cleanCity = sanitizeCityName(draft.city);
    const cleanSchool = sanitizeSchoolName(draft.school);
    if (!isValidSchoolSelection(cleanRegion, cleanCity, cleanSchool)) {
      setActionError(
        uz
          ? 'Viloyat, tuman/shahar va maktabni to‘liq tanlang.'
          : 'Please select Region, City/District, and School.'
      );
      return;
    }
    if (
      cleanRegion === (target.region || '') &&
      cleanCity === (target.city || '') &&
      cleanSchool === (target.school || '')
    ) {
      return;
    }

    setSavingUid(target.uid);
    setActionError(null);
    const path = `users/${target.uid}`;
    const shouldSyncStudentGroup =
      target.uid !== currentUser.uid && target.role === 'student';
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        region: cleanRegion,
        city: cleanCity,
        school: cleanSchool,
        ...(shouldSyncStudentGroup
          ? { studentGroup: isGulasalStudent(target) ? 'external' : 'navps' }
          : {}),
        updatedAt: serverTimestamp(),
      });
      setSchoolDrafts((prev) => {
        const next = { ...prev };
        delete next[target.uid];
        return next;
      });
      setSavedUid(target.uid);
      window.setTimeout(() => {
        setSavedUid((prev) => (prev === target.uid ? null : prev));
      }, 2000);
    } catch (err) {
      setActionError(
        uz
          ? 'Maktab ma’lumotlarini saqlab bo‘lmadi. Ruxsatlarni tekshiring.'
          : 'Could not save school selection. Please check permissions and try again.'
      );
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setSavingUid(null);
    }
  };

  const handleClearSchool = async (target: UserProfile) => {
    if (!canEditSchool(target) || savingUid) return;
    if (!target.region && !target.city && !target.school) return;

    setSavingUid(target.uid);
    setActionError(null);
    const path = `users/${target.uid}`;
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        region: deleteField(),
        city: deleteField(),
        school: deleteField(),
        updatedAt: serverTimestamp(),
      });
      setSchoolDrafts((prev) => {
        const next = { ...prev };
        delete next[target.uid];
        return next;
      });
      setSavedUid(target.uid);
      window.setTimeout(() => {
        setSavedUid((prev) => (prev === target.uid ? null : prev));
      }, 2000);
    } catch (err) {
      setActionError(
        uz
          ? 'Maktabni tozalab bo‘lmadi. Ruxsatlarni tekshiring.'
          : 'Could not clear school assignment. Please check permissions.'
      );
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setSavingUid(null);
    }
  };

  const handleUpdateGradeLevel = async (target: UserProfile, nextGrade: GradeLevel | '') => {
    if (isRowProtected(target) || target.role !== 'student' || savingUid) return;
    if ((target.gradeLevel || '') === nextGrade) return;

    setSavingUid(target.uid);
    setActionError(null);
    const path = `users/${target.uid}`;
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        ...(isValidGradeLevel(nextGrade)
          ? { gradeLevel: nextGrade }
          : { gradeLevel: deleteField() }),
        updatedAt: serverTimestamp(),
      });
      setSavedUid(target.uid);
      window.setTimeout(() => {
        setSavedUid((prev) => (prev === target.uid ? null : prev));
      }, 2000);
    } catch (err) {
      setActionError(
        uz
          ? 'O‘quvchi sinfini saqlab bo‘lmadi. Ruxsatlarni tekshiring.'
          : 'Could not update student grade. Please check permissions and try again.'
      );
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setSavingUid(null);
    }
  };

  const handleUpdateUserRole = async (
    target: UserProfile,
    nextRole: 'student' | 'teacher' | 'owner',
    nextSubject?: TeacherSubjectScope
  ) => {
    if (isRowProtected(target) || savingUid) return;
    setSavingUid(target.uid);
    setActionError(null);

    const path = `users/${target.uid}`;
    const resolvedSubject: TeacherSubjectScope =
      nextSubject ?? target.teacherSubject ?? 'all';
    const nextStudentGroup: StudentGroup | null =
      nextRole === 'student'
        ? resolveStudentGroup({ ...target, role: 'student' }) ?? 'navps'
        : null;

    try {
      const userRef = doc(db, 'users', target.uid);
      await updateDoc(userRef, {
        role: nextRole,
        ...(nextRole === 'teacher'
          ? { teacherSubject: resolvedSubject }
          : target.teacherSubject
            ? { teacherSubject: deleteField() }
            : {}),
        ...(nextRole === 'student' && nextStudentGroup
          ? { studentGroup: nextStudentGroup }
          : target.studentGroup
            ? { studentGroup: deleteField() }
            : {}),
        ...(nextRole !== 'student' && target.gradeLevel
          ? { gradeLevel: deleteField() }
          : {}),
        updatedAt: serverTimestamp(),
      });
      setSavedUid(target.uid);
      window.setTimeout(() => {
        setSavedUid((prev) => (prev === target.uid ? null : prev));
      }, 2000);

      // Verify after short delay that an older open tab/published build didn't auto-revert the role
      window.setTimeout(() => {
        void (async () => {
          try {
            const verifySnap = await getDoc(userRef);
            if (verifySnap.exists()) {
              const verifiedRole = verifySnap.data()?.role;
              if (verifiedRole !== nextRole) {
                setActionError(
                  uz
                    ? `${target.displayName} roli saqlandi, lekin boshqa ochiq oyna (yoki eski nashr qilingan versiya) uni darhol "${verifiedRole}" ga qaytardi. Iltimos, boshqa barcha ilova oynalarini yoping va sahifani yangilang.`
                    : `${target.displayName}'s role was saved, but another open tab (or older published app URL) immediately reverted it to "${String(verifiedRole)}". Please close any other open tabs of this app, refresh, and try again.`
                );
              }
            }
          } catch {
            // Ignore verification read failure
          }
        })();
      }, 700);
    } catch (err) {
      setActionError(
        uz
          ? 'Rolni saqlab bo‘lmadi. Ruxsatlarni tekshiring.'
          : 'Could not update role. Please check permissions and try again.'
      );
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setSavingUid(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteUser || deletingUser) return;
    setDeletingUser(true);
    setActionError(null);
    try {
      await deleteStudentAccountAsAdmin(pendingDeleteUser);
      setPendingDeleteUser(null);
    } catch {
      setActionError(
        uz ? 'Hisobni o‘chirishda xatolik yuz berdi.' : 'Could not delete student account.'
      );
      setPendingDeleteUser(null);
    } finally {
      setDeletingUser(false);
    }
  };

  const getRoleBadge = (u: UserProfile) => {
    if (u.role === 'owner') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
          <Crown className="h-3 w-3" aria-hidden="true" />
          <span>Owner</span>
        </span>
      );
    }
    if (u.role === 'teacher') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-800">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          <span>{uz ? "O'qituvchi" : 'Teacher'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
        <GraduationCap className="h-3 w-3" aria-hidden="true" />
        <span>{uz ? "O'quvchi" : 'Student'}</span>
      </span>
    );
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <UserCog className="h-4 w-4" aria-hidden="true" />
            <span>{uz ? 'Platforma boshqaruvi' : 'Platform Administration'}</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {uz ? 'Foydalanuvchilar, maktab va sinflar' : 'Users, Schools & Role Management'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            {uz
              ? 'Foydalanuvchilarning rollarini (Student, Teacher, Owner), o‘qituvchi va o‘quvchilarning maktablarini hamda sinflarini belgilang.'
              : 'Manage Student, Teacher, or Owner roles, set schools for teachers and students, and assign student grade levels.'}
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">
            {uz ? 'Jami foydalanuvchilar' : 'Total Users'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-slate-900">{counts.total}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">
            {uz ? "O'quvchilar" : 'Students'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-slate-900">
            {counts.students}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">
            {uz ? "O'qituvchilar" : 'Teachers'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-teal-700">
            {counts.teachers}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">
            {uz ? 'Ownerlar' : 'Owners'}
          </p>
          <p className="mt-1 font-mono-num text-2xl font-extrabold text-amber-700">
            {counts.owners}
          </p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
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
                ? 'Ism, username, viloyat, tuman, maktab yoki sinf bo‘yicha qidirish...'
                : 'Search by name, @username, region, city, school, or grade...'
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: uz ? 'Barchasi' : 'All' },
              { id: 'student', label: uz ? "O'quvchi" : 'Students' },
              { id: 'teacher', label: uz ? "O'qituvchi" : 'Teachers' },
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
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          aria-label={uz ? 'Sinf bo‘yicha filtrlash' : 'Filter by class'}
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value as 'all' | 'unassigned' | GradeLevel)}
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 focus:border-teal-600 focus:bg-white focus:outline-none"
        >
          <option value="all">{uz ? 'Barcha sinflar' : 'All Classes'}</option>
          <option value="unassigned">{uz ? 'Sinf tanlanmagan' : 'No Class Set'}</option>
          {GRADE_LEVELS.map((g) => (
            <option key={g} value={g}>
              {getGradeLabel(g, lang)}
            </option>
          ))}
        </select>
      </div>

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {actionError}
        </div>
      )}

      {/* Users List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Users className="h-8 w-8 text-slate-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-slate-600">
              {uz ? 'Foydalanuvchi topilmadi' : 'No matching users found'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredUsers.map((user) => {
              const userCosmetics = cosmeticsMap[user.uid];
              const isProtected = isRowProtected(user);
              const allowSchoolEdit = canEditSchool(user);
              const isSaving = savingUid === user.uid;
              const isSaved = savedUid === user.uid;
              const draft = getSchoolDraft(user);
              const isDraftComplete = isValidSchoolSelection(
                draft.region,
                draft.city,
                draft.school
              );
              const isSchoolDirty =
                isDraftComplete &&
                (draft.region !== (user.region || '') ||
                  draft.city !== (user.city || '') ||
                  draft.school !== (user.school || ''));
              const locationLabel = formatSchoolLocation(user, lang);

              return (
                <div
                  key={user.uid}
                  className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 xl:flex-row xl:items-center xl:justify-between"
                >
                  {/* Identity */}
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatarFrame
                      name={user.displayName}
                      isTeacher={user.role !== 'student'}
                      frameId={userCosmetics?.equippedFrame || ''}
                      photoUrl={user.photoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                          {user.displayName}
                        </p>
                        {getRoleBadge(user)}
                        {user.role === 'student' && user.gradeLevel && (
                          <span className="inline-flex items-center rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                            {getGradeLabel(user.gradeLevel, lang)}
                          </span>
                        )}
                        {locationLabel && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            <School className="h-3 w-3 text-slate-500" aria-hidden="true" />
                            <span>{locationLabel}</span>
                          </span>
                        )}
                        {user.uid === currentUser.uid && (
                          <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                            {uz ? 'Siz' : 'You'}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span>@{user.username}</span>
                        {user.email && (
                          <>
                            <span>·</span>
                            <span className="truncate">{user.email}</span>
                          </>
                        )}
                      </div>
                      {userCosmetics?.equippedTitle && (
                        <UserTitleLabel
                          titleId={userCosmetics.equippedTitle}
                          lang={lang}
                          className="mt-0.5 text-[11px]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Role, School, Grade & Actions */}
                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    {isSaved && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{uz ? 'Saqlandi' : 'Saved'}</span>
                      </span>
                    )}

                    {allowSchoolEdit && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <SchoolPicker
                          lang={lang}
                          variant="compact"
                          idPrefix={`user_school_${user.uid}`}
                          region={draft.region}
                          city={draft.city}
                          school={draft.school}
                          disabled={isSaving}
                          onChange={(next) =>
                            setSchoolDrafts((prev) => ({
                              ...prev,
                              [user.uid]: next,
                            }))
                          }
                        />
                        <button
                          type="button"
                          disabled={isSaving || !isSchoolDirty}
                          onClick={() => void handleUpdateSchool(user)}
                          title={uz ? 'Maktabni saqlash' : 'Save school'}
                          className="inline-flex h-9 items-center rounded-lg border border-teal-200 bg-teal-50 px-2.5 text-xs font-bold text-teal-800 transition-colors hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          {uz ? 'Saqlash' : 'Save'}
                        </button>
                        {(user.region || user.city || user.school) && (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void handleClearSchool(user)}
                            title={uz ? 'Maktabni tozalash' : 'Clear school'}
                            aria-label={uz ? 'Maktabni tozalash' : 'Clear school'}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-45"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}

                    {isProtected ? (
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-500">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{uz ? 'Himoyalangan' : 'Protected'}</span>
                      </span>
                    ) : (
                      <>
                        <select
                          aria-label={`Role for ${user.displayName}`}
                          disabled={isSaving}
                          value={user.role}
                          onChange={(e) => {
                            const nextRole = e.target.value as 'student' | 'teacher' | 'owner';
                            void handleUpdateUserRole(user, nextRole);
                          }}
                          className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-800 focus:border-teal-600 focus:outline-none disabled:opacity-60"
                        >
                          <option value="student">{uz ? "O'quvchi (Student)" : 'Student'}</option>
                          <option value="teacher">{uz ? "O'qituvchi (Teacher)" : 'Teacher'}</option>
                          <option value="owner">Owner (Admin)</option>
                        </select>

                        {user.role === 'student' && (
                          <select
                            aria-label={`Class for ${user.displayName}`}
                            disabled={isSaving}
                            value={user.gradeLevel || ''}
                            onChange={(e) => {
                              const nextGrade = e.target.value as GradeLevel | '';
                              void handleUpdateGradeLevel(user, nextGrade);
                            }}
                            className={`h-9 rounded-lg border px-2.5 text-xs font-bold focus:border-teal-600 focus:outline-none disabled:opacity-60 ${
                              user.gradeLevel
                                ? 'border-teal-200 bg-teal-50/70 text-teal-900'
                                : 'border-amber-300 bg-amber-50 text-amber-900'
                            }`}
                          >
                            <option value="">{uz ? 'Sinfni tanlang —' : 'Set Class —'}</option>
                            {GRADE_LEVELS.map((g) => (
                              <option key={g} value={g}>
                                {getGradeLabel(g, lang)}
                              </option>
                            ))}
                          </select>
                        )}

                        {user.role === 'teacher' && (
                          <select
                            aria-label={`Teacher subject for ${user.displayName}`}
                            disabled={isSaving}
                            value={user.teacherSubject || 'all'}
                            onChange={(e) => {
                              const nextSubject = e.target.value as TeacherSubjectScope;
                              void handleUpdateUserRole(user, 'teacher', nextSubject);
                            }}
                            className="h-9 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 text-xs font-bold text-teal-900 focus:border-teal-600 focus:outline-none disabled:opacity-60"
                          >
                            <option value="all">{uz ? 'Barcha fanlar' : 'All Subjects'}</option>
                            {SUBJECTS.map((s) => (
                              <option key={s.id} value={s.id}>
                                {pickText(s.shortLabel, lang)}
                              </option>
                            ))}
                          </select>
                        )}
                      </>
                    )}

                    {onViewProfile && (
                      <button
                        type="button"
                        onClick={() => onViewProfile(user.uid)}
                        title={uz ? 'Profilni ko‘rish' : 'View profile'}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                        <span className="hidden sm:inline">{uz ? 'Profil' : 'Profile'}</span>
                      </button>
                    )}

                    {user.uid !== currentUser.uid && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenMessengerThread(makeConversationId(currentUser.uid, user.uid).convId)
                        }
                        title={uz ? 'Xabar yozish' : 'Message user'}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">{uz ? 'Chat' : 'Message'}</span>
                      </button>
                    )}

                    {!isProtected && user.role === 'student' && (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteUser(user)}
                        title={uz ? 'Hisobni o‘chirish' : 'Delete student account'}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
                      >
                        <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">{uz ? "O'chirish" : 'Delete'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Account Modal */}
      {pendingDeleteUser && (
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
                  {uz ? 'Hisobni o‘chirishni tasdiqlang' : 'Delete Student Account'}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {uz ? (
                    <>
                      <span className="font-bold text-slate-900">{pendingDeleteUser.displayName}</span>{' '}
                      (@{pendingDeleteUser.username}) hisobi hamda uning test natijalari,
                      topshiriqlari va suhbatlari o‘chiriladi.
                    </>
                  ) : (
                    <>
                      This will remove{' '}
                      <span className="font-bold text-slate-900">{pendingDeleteUser.displayName}</span>{' '}
                      (@{pendingDeleteUser.username}) along with their profile, quiz attempts,
                      assignments, and chat threads.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => setPendingDeleteUser(null)}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {uz ? 'Bekor qilish' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={deletingUser}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-700 px-4 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {deletingUser
                    ? uz
                      ? 'O‘chirilmoqda...'
                      : 'Deleting...'
                    : uz
                      ? 'Ha, hisobni o‘chirish'
                      : 'Delete Account'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
