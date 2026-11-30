import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  School,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatSchoolLocation, getSchoolDisplayLabel, isSameSchoolIdentity } from '../data/schools';
import { SUBJECTS, pickText } from '../data/subjects';
import {
  COMPUTING_TEACHER_EMAIL,
  ENGLISH_TEACHER_EMAIL,
  HISTORY_TEACHER_EMAIL,
  MATH_TEACHER_EMAIL,
  OWNER_EMAIL,
  SCIENCE_TEACHER_EMAIL,
  STUDENT_EMAIL,
  UZBEK_TEACHER_EMAIL,
  UserProfile,
  db,
  getStudentGroupLabel,
  isNavPsStudent,
  isValidGradeLevel,
  resolveStudentGroup,
  sanitizeCityName,
  sanitizeDisplayName,
  sanitizeRegionName,
  sanitizeSchoolName,
} from '../firebase';
import { DifficultyLevel, GradeLevel, SubjectId, UILanguage } from '../types/quiz';
import { GRADE_LEVELS, getDifficultyLabel, getGradeLabel, getVariantLabel } from '../utils/quizEngine';
import { TeacherScope } from './TopBar';

interface StudentAssignmentRecord {
  id: string;
  studentUid: string;
  subjectId: SubjectId;
  difficulty: DifficultyLevel;
  variant: number;
  attemptsAllowed: number;
  attemptsUsed: number;
  retakeCodePending: boolean;
  assignedByUid: string;
  assignedByName: string;
}

interface RetakeCodeRecord {
  id: string;
  assignmentId: string;
  studentUid: string;
  studentName: string;
  subjectId: SubjectId;
  difficulty: DifficultyLevel;
  variant: number;
  code: string;
  status: 'pending' | 'used';
}

interface AssignViewProps {
  lang: UILanguage;
  userProfile: UserProfile;
  teacherScope?: TeacherScope;
  isFullAdmin?: boolean;
}

function generateSixDigitCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

export function AssignView({
  lang,
  userProfile,
  teacherScope = 'all',
  isFullAdmin = false,
}: AssignViewProps) {
  const uz = lang === 'uz';
  const isSchoolScopedTeacher = !isFullAdmin && teacherScope !== 'none';
  const teacherHasAssignedSchool = Boolean(
    userProfile.region && userProfile.city && userProfile.school
  );

  const allowedSubjects = useMemo(() => {
    if (teacherScope === 'all' || teacherScope === 'none') return SUBJECTS;
    return SUBJECTS.filter((s) => s.id === teacherScope);
  }, [teacherScope]);

  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [assignments, setAssignments] = useState<StudentAssignmentRecord[]>([]);
  const [retakeCodes, setRetakeCodes] = useState<RetakeCodeRecord[]>([]);
  const [selectedStudentUid, setSelectedStudentUid] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId>(
    () => allowedSubjects[0]?.id ?? 'math'
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [variantNum, setVariantNum] = useState<number>(1);
  const [saving, setSaving] = useState<boolean>(false);
  const [studentGroupFilter, setStudentGroupFilter] = useState<'all' | 'navps' | 'external'>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const [assignMode, setAssignMode] = useState<'single' | 'class'>('single');
  const [selectedClassGrade, setSelectedClassGrade] = useState<GradeLevel>('7-01');
  const [updatingStudentClass, setUpdatingStudentClass] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (allowedSubjects.length > 0 && !allowedSubjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId(allowedSubjects[0].id);
    }
  }, [allowedSubjects, selectedSubjectId]);

  useEffect(() => {
    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list = snap.docs.map((d) => {
          const raw = d.data() as Partial<UserProfile>;
          const email = (raw.email || '').toLowerCase();
          const username = (raw.username || d.id).toLowerCase();
          const isUserOwner = email === OWNER_EMAIL || username === 'thehonoredone';
          const isUserSubjectTeacher =
            email === COMPUTING_TEACHER_EMAIL ||
            email === MATH_TEACHER_EMAIL ||
            email === SCIENCE_TEACHER_EMAIL ||
            email === ENGLISH_TEACHER_EMAIL ||
            email === HISTORY_TEACHER_EMAIL ||
            email === UZBEK_TEACHER_EMAIL;

          const isIbrohim =
            email === STUDENT_EMAIL ||
            username.includes('ibrohim') ||
            Boolean(raw.displayName && raw.displayName.toLowerCase().includes('ibrohim'));

          let role: 'owner' | 'teacher' | 'student' = 'student';
          if (isUserOwner) {
            role = 'owner';
          } else if (isUserSubjectTeacher) {
            role = 'teacher';
          } else if (raw.role === 'owner' || raw.role === 'teacher' || raw.role === 'student') {
            role = raw.role;
          }

          const userEmail = raw.email || (isIbrohim ? STUDENT_EMAIL : undefined);
          const resolvedUsername = raw.username || d.id;
          const resolvedDisplayName =
            raw.displayName || (isIbrohim ? 'Ibrohimbek Xujanazarov' : raw.username || 'Student');
          const cleanRegion = sanitizeRegionName(raw.region);
          const cleanCity = sanitizeCityName(raw.city);
          const cleanSchool = sanitizeSchoolName(raw.school);
          const gradeLevel = isValidGradeLevel(raw.gradeLevel) ? raw.gradeLevel : undefined;
          const studentGroup =
            resolveStudentGroup({
              role,
              studentGroup: raw.studentGroup,
              school: cleanSchool || undefined,
              username: resolvedUsername,
              displayName: resolvedDisplayName,
              email: userEmail,
            }) ?? undefined;

          return {
            uid: raw.uid || d.id,
            username: resolvedUsername,
            displayName: resolvedDisplayName,
            email: userEmail,
            role,
            ...(raw.teacherSubject ? { teacherSubject: raw.teacherSubject } : {}),
            ...(studentGroup ? { studentGroup } : {}),
            ...(cleanRegion ? { region: cleanRegion } : {}),
            ...(cleanCity ? { city: cleanCity } : {}),
            ...(cleanSchool ? { school: cleanSchool } : {}),
            ...(gradeLevel ? { gradeLevel } : {}),
          };
        });

        // Guarantee ibrohimbekxujanazarov@gmail.com is present in students list
        const hasIbrohim = list.some(
          (u) =>
            u.email?.toLowerCase() === STUDENT_EMAIL ||
            u.username.toLowerCase().includes('ibrohim')
        );
        if (!hasIbrohim) {
          list.push({
            uid: 'student_ibrohimbek_profile',
            username: 'ibrohimbekxujanazarov',
            displayName: 'Ibrohimbek Xujanazarov',
            email: STUDENT_EMAIL,
            role: 'student',
            studentGroup: 'navps',
          });
        }

        const students = list
          .filter((u) => {
            if (u.role !== 'student') return false;
            if (isSchoolScopedTeacher) {
              return isSameSchoolIdentity(u, userProfile);
            }
            return true;
          })
          .sort((a, b) => a.displayName.localeCompare(b.displayName));

        setUsersList(students);
        setSelectedStudentUid((prev) => {
          if (prev && students.some((s) => s.uid === prev)) return prev;
          return students[0]?.uid ?? '';
        });
      },
      (err) => {
        console.error('Failed to load users list:', err);
      }
    );

    const unsubAssignments = onSnapshot(
      collection(db, 'studentAssignments'),
      (snap) => {
        const list = snap.docs.map((d) => {
          const raw = d.data() as Partial<StudentAssignmentRecord>;
          return {
            id: raw.id || d.id,
            studentUid: raw.studentUid || '',
            subjectId: (raw.subjectId as SubjectId) || 'math',
            difficulty: raw.difficulty || 'easy',
            variant: raw.variant || 1,
            attemptsAllowed: typeof raw.attemptsAllowed === 'number' ? raw.attemptsAllowed : 1,
            attemptsUsed: typeof raw.attemptsUsed === 'number' ? raw.attemptsUsed : 0,
            retakeCodePending: raw.retakeCodePending === true,
            assignedByUid: raw.assignedByUid || '',
            assignedByName: raw.assignedByName || '',
          };
        });
        setAssignments(list);
      },
      (err) => {
        console.error('Failed to load assignments:', err);
      }
    );

    const retakeQuery =
      teacherScope === 'all' || teacherScope === 'none'
        ? collection(db, 'retakeCodes')
        : query(collection(db, 'retakeCodes'), where('subjectId', '==', teacherScope));

    const unsubRetakeCodes = onSnapshot(
      retakeQuery,
      (snap) => {
        const list = snap.docs.map((d) => {
          const raw = d.data() as Partial<RetakeCodeRecord>;
          return {
            id: raw.id || d.id,
            assignmentId: raw.assignmentId || d.id,
            studentUid: raw.studentUid || '',
            studentName: raw.studentName || 'Student',
            subjectId: (raw.subjectId as SubjectId) || 'math',
            difficulty: raw.difficulty || 'easy',
            variant: typeof raw.variant === 'number' ? raw.variant : 1,
            code: raw.code || '',
            status: (raw.status === 'used' ? 'used' : 'pending') as 'pending' | 'used',
          };
        });
        setRetakeCodes(list);
      },
      (err) => {
        console.error('Failed to load retake codes:', err);
      }
    );

    return () => {
      unsubUsers();
      unsubAssignments();
      unsubRetakeCodes();
    };
  }, [teacherScope, isSchoolScopedTeacher, userProfile]);

  const maxVariants = 20;

  const handleSubjectChange = (nextSubjectId: SubjectId) => {
    setSelectedSubjectId(nextSubjectId);
    const nextMax = 20;
    if (variantNum > nextMax) {
      setVariantNum(nextMax);
    }
  };

  const studentsInGroup = useMemo(() => {
    if (studentGroupFilter === 'all') return usersList;
    if (studentGroupFilter === 'navps') return usersList.filter((u) => isNavPsStudent(u));
    return usersList.filter((u) => !isNavPsStudent(u));
  }, [usersList, studentGroupFilter]);

  const classTargetStudents = useMemo(() => {
    return studentsInGroup.filter((u) => u.gradeLevel === selectedClassGrade);
  }, [studentsInGroup, selectedClassGrade]);

  const selectedStudentObj = useMemo(
    () => usersList.find((u) => u.uid === selectedStudentUid) ?? null,
    [usersList, selectedStudentUid]
  );

  const handleUpdateStudentClass = (target: UserProfile, nextGrade: GradeLevel | '') => {
    if (!isFullAdmin || target.uid === 'student_ibrohimbek_profile' || updatingStudentClass) return;
    if ((target.gradeLevel || '') === nextGrade) return;
    setUpdatingStudentClass(true);
    setFeedback(null);
    void (async () => {
      try {
        await updateDoc(doc(db, 'users', target.uid), {
          ...(isValidGradeLevel(nextGrade)
            ? { gradeLevel: nextGrade }
            : { gradeLevel: deleteField() }),
          updatedAt: serverTimestamp(),
        });
        setFeedback({
          type: 'success',
          text: uz
            ? `${target.displayName} sinfi ${isValidGradeLevel(nextGrade) ? getGradeLabel(nextGrade, lang) : 'tozalandi'} qilib yangilandi.`
            : `Updated ${target.displayName}'s class to ${isValidGradeLevel(nextGrade) ? getGradeLabel(nextGrade, lang) : 'unassigned'}.`,
        });
      } catch (err) {
        console.error('Failed to update student class:', err);
        setFeedback({
          type: 'error',
          text: uz
            ? 'O‘quvchi sinfini yangilab bo‘lmadi. Ruxsatlarni tekshiring.'
            : 'Could not update student class. Please check permissions.',
        });
      } finally {
        setUpdatingStudentClass(false);
      }
    })();
  };

  const handleAssign = () => {
    const clampedVariant = Math.max(1, Math.min(maxVariants, Number(variantNum) || 1));
    const assignerName = sanitizeDisplayName(userProfile.displayName, userProfile.username);

    if (assignMode === 'class') {
      if (classTargetStudents.length === 0) {
        setFeedback({
          type: 'error',
          text: uz
            ? `${getGradeLabel(selectedClassGrade, lang)} da biriktirish uchun o‘quvchilar topilmadi.`
            : `No students found in ${getGradeLabel(selectedClassGrade, lang)}.`,
        });
        return;
      }

      setSaving(true);
      setFeedback(null);

      void (async () => {
        try {
          const CHUNK_SIZE = 350;
          const pendingRetakeSet = new Set(retakeCodes.map((rc) => rc.id));

          for (let i = 0; i < classTargetStudents.length; i += CHUNK_SIZE) {
            const slice = classTargetStudents.slice(i, i + CHUNK_SIZE);
            const batch = writeBatch(db);
            for (const student of slice) {
              const assignmentId = `${student.uid}_${selectedSubjectId}_${difficulty}`;
              batch.set(doc(db, 'studentAssignments', assignmentId), {
                id: assignmentId,
                studentUid: student.uid,
                subjectId: selectedSubjectId,
                difficulty,
                variant: clampedVariant,
                attemptsAllowed: 1,
                attemptsUsed: 0,
                retakeCodePending: false,
                assignedByUid: userProfile.uid,
                assignedByName: assignerName,
                updatedAt: serverTimestamp(),
              });
              if (pendingRetakeSet.has(assignmentId)) {
                batch.delete(doc(db, 'retakeCodes', assignmentId));
              }
            }
            await batch.commit();
          }

          setFeedback({
            type: 'success',
            text: uz
              ? `${getGradeLabel(selectedClassGrade, lang)} dagi barcha (${classTargetStudents.length} ta) o‘quvchiga ${getVariantLabel(clampedVariant, lang)} (1 marta urinish) muvaffaqiyatli biriktirildi.`
              : `Assigned ${getVariantLabel(clampedVariant, lang)} (1 attempt) to all ${classTargetStudents.length} students in ${getGradeLabel(selectedClassGrade, lang)}.`,
          });
        } catch (err) {
          console.error('Failed to bulk-assign variant to class:', err);
          setFeedback({
            type: 'error',
            text: uz
              ? 'Sinf o‘quvchilariga variant biriktirishda xatolik yuz berdi. Ruxsatlarni tekshiring.'
              : 'Failed to assign variant to the class. Please check permissions.',
          });
        } finally {
          setSaving(false);
        }
      })();
      return;
    }

    if (!selectedStudentUid) return;
    const assignmentId = `${selectedStudentUid}_${selectedSubjectId}_${difficulty}`;
    setSaving(true);
    setFeedback(null);

    void (async () => {
      try {
        await setDoc(doc(db, 'studentAssignments', assignmentId), {
          id: assignmentId,
          studentUid: selectedStudentUid,
          subjectId: selectedSubjectId,
          difficulty,
          variant: clampedVariant,
          attemptsAllowed: 1,
          attemptsUsed: 0,
          retakeCodePending: false,
          assignedByUid: userProfile.uid,
          assignedByName: assignerName,
          updatedAt: serverTimestamp(),
        });
        void deleteDoc(doc(db, 'retakeCodes', assignmentId)).catch(() => {});
        const student = usersList.find((u) => u.uid === selectedStudentUid);
        setFeedback({
          type: 'success',
          text: uz
            ? `${student ? student.displayName : 'O‘quvchi'} uchun ${getVariantLabel(clampedVariant, lang)} (1 marta urinish) muvaffaqiyatli biriktirildi.`
            : `Assigned ${getVariantLabel(clampedVariant, lang)} (1 attempt) to ${student ? student.displayName : 'student'}.`,
        });
      } catch (err) {
        console.error('Failed to assign variant:', err);
        setFeedback({
          type: 'error',
          text: uz
            ? 'Variantni biriktirishda xatolik yuz berdi. Ruxsatlarni tekshiring.'
            : 'Failed to assign variant. Please check permissions.',
        });
      } finally {
        setSaving(false);
      }
    })();
  };

  const handleIssueRetakeCode = (asg: StudentAssignmentRecord) => {
    setFeedback(null);
    const newCode = generateSixDigitCode();
    const st = usersList.find((u) => u.uid === asg.studentUid);
    const studentName = sanitizeDisplayName(
      st?.displayName ||
        (asg.studentUid === 'student_ibrohimbek_profile' ? 'Ibrohimbek Xujanazarov' : 'Student'),
      'Student'
    );
    const existingCode = retakeCodes.find((rc) => rc.id === asg.id);

    void (async () => {
      try {
        const batch = writeBatch(db);
        const codeRef = doc(db, 'retakeCodes', asg.id);
        if (existingCode) {
          batch.update(codeRef, {
            code: newCode,
            status: 'pending',
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(codeRef, {
            id: asg.id,
            assignmentId: asg.id,
            studentUid: asg.studentUid,
            studentName,
            subjectId: asg.subjectId,
            difficulty: asg.difficulty,
            variant: asg.variant,
            code: newCode,
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        batch.update(doc(db, 'studentAssignments', asg.id), {
          retakeCodePending: true,
          assignedByUid: userProfile.uid,
          assignedByName: sanitizeDisplayName(userProfile.displayName, userProfile.username),
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
        setFeedback({
          type: 'success',
          text: uz
            ? `${studentName} uchun 2-urinish kodi yaratildi: ${newCode}`
            : `Generated 2nd-attempt unlock code for ${studentName}: ${newCode}`,
        });
      } catch (err) {
        console.error('Failed to issue retake code:', err);
        setFeedback({
          type: 'error',
          text: uz
            ? 'Qayta ishlash kodini yaratishda xatolik yuz berdi.'
            : 'Failed to generate retake code.',
        });
      }
    })();
  };

  const handleRemoveAssignment = (assignmentId: string) => {
    setFeedback(null);
    void (async () => {
      try {
        await deleteDoc(doc(db, 'studentAssignments', assignmentId));
        void deleteDoc(doc(db, 'retakeCodes', assignmentId)).catch(() => {});
        setFeedback({
          type: 'success',
          text: uz ? 'Biriktirish o‘chirildi.' : 'Assignment removed.',
        });
      } catch (err) {
        console.error('Failed to remove assignment:', err);
        setFeedback({
          type: 'error',
          text: uz
            ? 'Biriktirishni o‘chirishda xatolik yuz berdi.'
            : 'Failed to remove assignment.',
        });
      }
    })();
  };

  const filteredStudents = useMemo(() => {
    if (gradeFilter === 'all') return studentsInGroup;
    return studentsInGroup.filter((u) => u.gradeLevel === gradeFilter);
  }, [studentsInGroup, gradeFilter]);

  useEffect(() => {
    if (filteredStudents.length === 0) return;
    if (!filteredStudents.some((s) => s.uid === selectedStudentUid)) {
      setSelectedStudentUid(filteredStudents[0].uid);
    }
  }, [filteredStudents, selectedStudentUid]);

  const visibleAssignments = useMemo(() => {
    if (isSchoolScopedTeacher && !teacherHasAssignedSchool) return [];
    const bySubject =
      teacherScope === 'all' || teacherScope === 'none'
        ? assignments
        : assignments.filter((a) => a.subjectId === teacherScope);
    const bySchool = isSchoolScopedTeacher
      ? bySubject.filter((asg) => usersList.some((u) => u.uid === asg.studentUid))
      : bySubject;
    return bySchool.filter((asg) => {
      const st = usersList.find((u) => u.uid === asg.studentUid);
      if (studentGroupFilter !== 'all') {
        const navps = st ? isNavPsStudent(st) : true;
        if (studentGroupFilter === 'navps' && !navps) return false;
        if (studentGroupFilter === 'external' && navps) return false;
      }
      if (gradeFilter !== 'all') {
        if (st?.gradeLevel !== gradeFilter) return false;
      }
      return true;
    });
  }, [
    assignments,
    teacherScope,
    studentGroupFilter,
    gradeFilter,
    usersList,
    isSchoolScopedTeacher,
    teacherHasAssignedSchool,
  ]);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {uz ? 'Assign Variant — O‘quvchiga variant biriktirish' : 'Assign Variant to Student'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {uz
              ? 'Har bir o‘quvchiga Imtihon bo‘limi uchun har bir fan va darajada 1–20 gacha bo‘lgan aniq bir variant biriktiring. Test mashqlari va mavzu testlari hamma uchun ochiq.'
              : 'Assign a specific exam variant (1–20) to each student per subject and tier for the Imtihon section. Practice tests and topic drills stay open to all students.'}
          </p>
          {isSchoolScopedTeacher && teacherHasAssignedSchool && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">
              <School className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatSchoolLocation(userProfile, lang)}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={uz ? 'Sinf filtri' : 'Class filter'}
            className="inline-flex flex-wrap rounded-lg bg-slate-100 p-0.5"
          >
            <button
              type="button"
              onClick={() => setGradeFilter('all')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors ${
                gradeFilter === 'all'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {uz ? 'Barcha sinflar' : 'All Classes'}
            </button>
            {GRADE_LEVELS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGradeFilter(g);
                  setSelectedClassGrade(g);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  gradeFilter === g
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {getGradeLabel(g, lang)}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label={uz ? 'O‘quvchi guruhi filtri' : 'Student group filter'}
            className="inline-flex rounded-lg bg-slate-100 p-0.5"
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
                onClick={() => setStudentGroupFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  studentGroupFilter === tab.id
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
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
                ? 'O‘quvchilarga variant biriktirish uchun Owner foydalanuvchilar bo‘limidan sizning viloyat, tuman/shahar va maktabingizni belgilashi kerak.'
                : 'An Owner must assign your Region, City/District, and School in Users Management before you can assign variants to students.'}
            </p>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Assignment Builder Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            {uz ? 'Yangi biriktirish qo‘shish' : 'Create / Update Assignment'}
          </h2>

          <div
            role="group"
            aria-label={uz ? 'Biriktirish rejimi' : 'Assignment target mode'}
            className="inline-flex rounded-lg bg-slate-100 p-0.5"
          >
            <button
              type="button"
              onClick={() => setAssignMode('single')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                assignMode === 'single'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              <span>{uz ? 'Bitta o‘quvchi' : 'Single Student'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAssignMode('class')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                assignMode === 'class'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uz ? 'Butun sinfga birdaniga' : 'Entire Class at Once'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {assignMode === 'single' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {uz ? 'O‘quvchi' : 'Student'}
              </label>
              <select
                value={selectedStudentUid}
                onChange={(e) => setSelectedStudentUid(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
              >
                {filteredStudents.length === 0 ? (
                  <option value="">{uz ? 'O‘quvchilar topilmadi' : 'No students found'}</option>
                ) : (
                  filteredStudents.map((st) => {
                    const group = resolveStudentGroup(st) ?? 'navps';
                    const gradePart = st.gradeLevel ? ` · ${getGradeLabel(st.gradeLevel, lang)}` : '';
                    const schoolPart = st.school ? ` · ${getSchoolDisplayLabel(st.school, lang)}` : '';
                    return (
                      <option key={st.uid} value={st.uid}>
                        {st.displayName} [{getStudentGroupLabel(group, lang, true)}{gradePart}{schoolPart}] ({st.email || `@${st.username}`})
                      </option>
                    );
                  })
                )}
              </select>
              {isFullAdmin &&
                selectedStudentObj &&
                selectedStudentObj.uid !== 'student_ibrohimbek_profile' && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      {uz ? 'Sinfini tahrirlash:' : 'Edit class:'}
                    </span>
                    <select
                      aria-label={uz ? 'O‘quvchi sinfini tahrirlash' : 'Edit student class'}
                      disabled={updatingStudentClass}
                      value={selectedStudentObj.gradeLevel || ''}
                      onChange={(e) =>
                        handleUpdateStudentClass(
                          selectedStudentObj,
                          e.target.value as GradeLevel | ''
                        )
                      }
                      className="rounded-md border border-teal-200 bg-teal-50/70 px-2 py-1 text-xs font-bold text-teal-900 focus:border-teal-600 focus:outline-none disabled:opacity-60"
                    >
                      <option value="">{uz ? 'Sinf tanlanmagan' : 'No Class'}</option>
                      {GRADE_LEVELS.map((g) => (
                        <option key={g} value={g}>
                          {getGradeLabel(g, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {uz ? 'Sinfni tanlang' : 'Select Class'}
              </label>
              <select
                value={selectedClassGrade}
                onChange={(e) => setSelectedClassGrade(e.target.value as GradeLevel)}
                className="mt-1.5 w-full rounded-lg border border-teal-300 bg-teal-50/50 px-3 py-2 text-sm font-bold text-teal-900"
              >
                {GRADE_LEVELS.map((g) => {
                  const count = studentsInGroup.filter((u) => u.gradeLevel === g).length;
                  return (
                    <option key={g} value={g}>
                      {getGradeLabel(g, lang)} ({count} {uz ? "o'quvchi" : 'students'})
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {uz ? 'Fan' : 'Subject'}
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => handleSubjectChange(e.target.value as SubjectId)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            >
              {allowedSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {pickText(s.title, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {uz ? 'Daraja' : 'Difficulty'}
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            >
              <option value="easy">{uz ? 'Oson (Easy)' : 'Easy'}</option>
              <option value="medium">{uz ? 'O‘rta (Medium)' : 'Medium'}</option>
              <option value="hard">{uz ? 'Qiyin (Hard)' : 'Hard'}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {uz ? 'Variant raqami' : 'Variant Number'}
            </label>
            <select
              value={variantNum}
              onChange={(e) => setVariantNum(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            >
              {Array.from({ length: maxVariants }, (_, i) => i + 1).map((v) => (
                <option key={v} value={v}>
                  {getVariantLabel(v, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {assignMode === 'class' && (
          <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
            {classTargetStudents.length === 0 ? (
              <span className="font-semibold text-amber-800">
                {uz
                  ? `${getGradeLabel(selectedClassGrade, lang)} da hozircha o‘quvchilar yo‘q.`
                  : `No students currently assigned to ${getGradeLabel(selectedClassGrade, lang)}.`}
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold">
                  {uz
                    ? `${getGradeLabel(selectedClassGrade, lang)} · ${classTargetStudents.length} ta o‘quvchiga biriktiriladi:`
                    : `${getGradeLabel(selectedClassGrade, lang)} · Will assign to ${classTargetStudents.length} students:`}
                </span>
                <span className="text-teal-800">
                  {classTargetStudents
                    .slice(0, 6)
                    .map((s) => s.displayName)
                    .join(', ')}
                  {classTargetStudents.length > 6
                    ? uz
                      ? ` va yana ${classTargetStudents.length - 6} ta`
                      : ` and ${classTargetStudents.length - 6} more`
                    : ''}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            disabled={
              saving ||
              (assignMode === 'single' ? !selectedStudentUid : classTargetStudents.length === 0)
            }
            onClick={handleAssign}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-teal-700 px-6 text-sm font-bold text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
          >
            {assignMode === 'class' ? (
              <Users className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {assignMode === 'class'
                ? uz
                  ? `${getGradeLabel(selectedClassGrade, lang)} barcha (${classTargetStudents.length}) o‘quvchiga biriktirish`
                  : `Assign to All (${classTargetStudents.length}) in ${getGradeLabel(selectedClassGrade, lang)}`
                : uz
                  ? 'Variantni biriktirish'
                  : 'Assign Variant'}
            </span>
          </button>
        </div>
      </div>

      {/* Existing Assignments Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="font-display text-base font-bold text-slate-900">
          {uz ? 'Biriktirilgan variantlar ro‘yxati' : 'Current Active Assignments'}
        </h2>

        {visibleAssignments.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            {uz ? 'Hali hech qanday variant biriktirilmagan.' : 'No active student assignments found.'}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-700">
                <tr>
                  <th className="px-4 py-3">{uz ? 'O‘quvchi' : 'Student'}</th>
                  <th className="px-4 py-3">{uz ? 'Fan' : 'Subject'}</th>
                  <th className="px-4 py-3">{uz ? 'Daraja' : 'Difficulty'}</th>
                  <th className="px-4 py-3">{uz ? 'Variant' : 'Variant'}</th>
                  <th className="px-4 py-3">{uz ? 'Urinish / 2-kod' : 'Attempts / Code'}</th>
                  <th className="px-4 py-3">{uz ? 'Biriktirgan' : 'Assigned By'}</th>
                  <th className="px-4 py-3 text-right">{uz ? 'Amal' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleAssignments.map((asg) => {
                  const st = usersList.find((u) => u.uid === asg.studentUid);
                  const sub = SUBJECTS.find((s) => s.id === asg.subjectId);
                  const rc = retakeCodes.find((item) => item.id === asg.id);
                  const studentLabel = st
                    ? `${st.displayName} (${st.email || `@${st.username}`})`
                    : asg.studentUid === 'student_ibrohimbek_profile'
                      ? `Ibrohimbek Xujanazarov (${STUDENT_EMAIL})`
                      : asg.studentUid.slice(0, 10);

                  const group = st ? (resolveStudentGroup(st) ?? 'navps') : 'navps';

                  return (
                    <tr key={asg.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span>{studentLabel}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              group === 'navps'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {getStudentGroupLabel(group, lang, true)}
                          </span>
                          {st?.gradeLevel && (
                            <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                              {getGradeLabel(st.gradeLevel, lang)}
                            </span>
                          )}
                          {st?.school && (
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                              <School className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>{formatSchoolLocation(st, lang)}</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {sub ? pickText(sub.shortLabel, lang) : asg.subjectId}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {getDifficultyLabel(asg.difficulty, lang)}
                      </td>
                      <td className="px-4 py-3 font-bold text-teal-700">
                        {getVariantLabel(asg.variant, lang)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono-num rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                            {asg.attemptsUsed}/{asg.attemptsAllowed}
                          </span>
                          {rc?.status === 'pending' && rc.code ? (
                            <span className="font-mono-num inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-xs font-extrabold text-indigo-800 ring-1 ring-indigo-200">
                              <KeyRound className="h-3 w-3" aria-hidden="true" />
                              <span>{rc.code}</span>
                            </span>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => handleIssueRetakeCode(asg)}
                            title={
                              uz
                                ? '2-urinish uchun yangi 6 xonali kod yaratish'
                                : 'Generate fresh 6-digit retake code'
                            }
                            className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                          >
                            <RefreshCw className="h-3 w-3" aria-hidden="true" />
                            <span>{rc?.status === 'pending' ? (uz ? 'Yangilash' : 'Rotate') : (uz ? 'Kod berish' : 'Issue Code')}</span>
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{asg.assignedByName}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveAssignment(asg.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{uz ? 'O‘chirish' : 'Remove'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
