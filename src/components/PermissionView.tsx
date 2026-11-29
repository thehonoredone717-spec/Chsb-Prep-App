import { AlertTriangle, Ban, CheckCircle2, Lock, ShieldCheck, Trash2, Unlock, UserX, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SUBJECTS, SubjectPermission, pickText } from '../data/subjects';
import { UserProfile, getStudentGroupLabel, isNavPsStudent, resolveStudentGroup } from '../firebase';
import { SubjectId, UILanguage } from '../types/quiz';
import { deleteStudentAccountAsAdmin } from '../utils/accountDeletion';
import { TeacherScope } from './TopBar';

interface PermissionViewProps {
  lang: UILanguage;
  teacherScope: TeacherScope;
  permissions: Partial<Record<SubjectId, SubjectPermission>>;
  savingSubjectId: SubjectId | null;
  usersList?: UserProfile[];
  onSetSubjectProhibited: (subjectId: SubjectId, prohibited: boolean) => void;
}

export function PermissionView({
  lang,
  teacherScope,
  permissions,
  savingSubjectId,
  usersList = [],
  onSetSubjectProhibited,
}: PermissionViewProps) {
  const uz = lang === 'uz';
  const [pendingDeleteUser, setPendingDeleteUser] = useState<UserProfile | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const deletableStudents = useMemo(
    () =>
      usersList
        .filter((u) => u.role === 'student' && u.uid !== 'student_ibrohimbek_profile')
        .sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [usersList]
  );

  const handleConfirmDelete = async () => {
    if (!pendingDeleteUser || deletingUser) return;
    setDeletingUser(true);
    setDeleteError(null);
    try {
      await deleteStudentAccountAsAdmin(pendingDeleteUser);
      setPendingDeleteUser(null);
    } catch {
      setDeleteError(
        uz
          ? 'Hisobni o‘chirishda xatolik yuz berdi.'
          : 'Failed to delete student account.'
      );
      setPendingDeleteUser(null);
    } finally {
      setDeletingUser(false);
    }
  };

  const manageableSubjects =
    teacherScope === 'all'
      ? SUBJECTS
      : teacherScope === 'computing'
        ? SUBJECTS.filter((s) => s.id === 'computing')
        : teacherScope === 'math'
          ? SUBJECTS.filter((s) => s.id === 'math')
          : teacherScope === 'science'
            ? SUBJECTS.filter((s) => s.id === 'science')
            : teacherScope === 'english'
              ? SUBJECTS.filter((s) => s.id === 'english')
              : teacherScope === 'history'
                ? SUBJECTS.filter((s) => s.id === 'history')
                : teacherScope === 'uzbek'
                  ? SUBJECTS.filter((s) => s.id === 'uzbek')
                  : [];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>
              {teacherScope === 'all'
                ? uz
                  ? 'Admin boshqaruvi · Barcha fanlar'
                  : 'Admin Control · All Subjects'
                : uz
                  ? "O'qituvchi boshqaruvi · O'z fani"
                  : 'Teacher Control · Assigned Subject'}
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {uz ? 'Permission — Test ruxsatlari' : 'Permission — Subject Test Access'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            {teacherScope === 'all'
              ? uz
                ? "Admin sifatida barcha fanlardagi testlarni Allow (ruxsat berish) yoki Prohibit (to'liq qizil ekran bilan taqiqlash) qilishingiz mumkin."
                : 'As Admin, you can Allow or Prohibit quizzes across all subjects in real time.'
              : uz
                ? "O'z faningizdagi testlarni o'quvchilar uchun Allow (ruxsat berish) yoki Prohibit (to'liq qizil ekran bilan taqiqlash) qilishingiz mumkin."
                : 'Allow or Prohibit quizzes for your subject in real time across all students.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {manageableSubjects.map((subject) => {
          const perm = permissions[subject.id];
          const isProhibited = Boolean(perm?.prohibited);
          const isSaving = savingSubjectId === subject.id;

          return (
            <article
              key={subject.id}
              className={`flex flex-col justify-between rounded-xl border p-6 transition-colors ${
                isProhibited
                  ? 'border-rose-300 bg-rose-50/60'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
                      isProhibited
                        ? 'bg-rose-700 text-white'
                        : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                    }`}
                  >
                    {isProhibited ? (
                      <>
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{uz ? 'Prohibited (Taqiqlangan)' : 'Prohibited'}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{uz ? 'Allowed (Ochiq)' : 'Allowed'}</span>
                      </>
                    )}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                  {pickText(subject.title, lang)}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {pickText(subject.subtitle, lang)}
                </p>

                {perm?.updatedByName && (
                  <p className="mt-4 text-xs text-slate-500">
                    {uz ? 'Oxirgi o‘zgartirish: ' : 'Last updated by: '}
                    <span className="font-semibold text-slate-700">{perm.updatedByName}</span>
                  </p>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-slate-200/70 pt-4">
                <button
                  type="button"
                  disabled={isSaving || !isProhibited}
                  onClick={() => onSetSubjectProhibited(subject.id, false)}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 ${
                    !isProhibited
                      ? 'bg-emerald-700 text-white opacity-90 cursor-default'
                      : 'border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50 disabled:opacity-60'
                  }`}
                >
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  <span>Allow</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving || isProhibited}
                  onClick={() => onSetSubjectProhibited(subject.id, true)}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2 ${
                    isProhibited
                      ? 'bg-rose-700 text-white opacity-90 cursor-default'
                      : 'border border-rose-300 bg-white text-rose-700 hover:bg-rose-50 disabled:opacity-60'
                  }`}
                >
                  <Ban className="h-4 w-4" aria-hidden="true" />
                  <span>Prohibit</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {teacherScope === 'all' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  {uz ? 'O‘quvchi hisoblari' : 'Student Accounts'}
                </h2>
                <p className="text-xs text-slate-500">
                  {uz
                    ? 'Keraksiz yoki takroriy o‘quvchi hisoblarini platformadan o‘chirish'
                    : 'Remove duplicate or unused student accounts from the platform'}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
              {deletableStudents.length} ·{' '}
              {deletableStudents.filter((s) => isNavPsStudent(s)).length} NavPS
            </span>
          </div>

          {deleteError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {deleteError}
            </div>
          )}

          {deletableStudents.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              {uz ? 'Ro‘yxatdan o‘tgan o‘quvchilar topilmadi.' : 'No registered student accounts found.'}
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {deletableStudents.map((student) => {
                const group = resolveStudentGroup(student) ?? 'navps';
                return (
                <div
                  key={student.uid}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {student.displayName}
                      </p>
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          group === 'navps'
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {getStudentGroupLabel(group, lang)}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500">
                      @{student.username}
                      {student.email ? ` · ${student.email}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteUser(student)}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uz ? 'Hisobni o‘chirish' : 'Delete Account'}</span>
                  </button>
                </div>
                );
              })}
            </div>
          )}
        </div>
      )}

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
