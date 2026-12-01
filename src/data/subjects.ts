import { BilingualText, DifficultyLevel, SubjectConfig, SubjectId, UILanguage } from '../types/quiz';
import {
  computingExamQuestions,
  computingQuestions,
  computingStudyGuide,
  computingTestQuestions,
  computingTopics,
} from './computingQuestions';
import {
  englishExamQuestions,
  englishQuestions,
  englishStudyGuide,
  englishTestQuestions,
  englishTopics,
} from './englishQuestions';
import {
  historyExamQuestions,
  historyQuestions,
  historyStudyGuide,
  historyTestQuestions,
  historyTopics,
} from './historyQuestions';
import {
  mathExamQuestions,
  mathQuestions,
  mathStudyGuide,
  mathTestQuestions,
  mathTopics,
} from './mathQuestions';
import {
  scienceExamQuestions,
  scienceQuestions,
  scienceStudyGuide,
  scienceTestQuestions,
  scienceTopics,
} from './scienceQuestions';
import {
  uzbekExamQuestions,
  uzbekQuestions,
  uzbekStudyGuide,
  uzbekTestQuestions,
  uzbekTopics,
} from './uzbekQuestions';

export interface AttemptRecord {
  id: string;
  userId?: string;
  username?: string;
  studentName?: string;
  subjectId: SubjectId;
  difficulty?: DifficultyLevel;
  variant: string;
  mode: 'practice' | 'exam';
  score: number;
  total: number;
  percentage: number;
  grade: 2 | 3 | 4 | 5;
  elapsedSeconds: number;
  completedAt: string;
  cheated?: boolean;
  challengeMode?: boolean;
  region?: string;
  city?: string;
  school?: string;
  schoolKey?: string;
  schoolSubjectKey?: string;
}

export interface SubjectPermission {
  subjectId: SubjectId;
  prohibited: boolean;
  updatedByUid?: string;
  updatedByName?: string;
  updatedAt?: string;
}

export const SUBJECTS: SubjectConfig[] = [
  {
    id: 'math',
    title: { uz: 'Matematika (5–7-sinf)', en: 'Mathematics (G5–G7)' },
    shortLabel: { uz: 'Matematika', en: 'Math' },
    subtitle: {
      uz: "5–6-sinf (1–2-chorak: natural sonlar, daraja, bo‘linish, EKUB/EKUK, kasrlar) va 7-sinf (daraja, standart shakl, tenglama, ketma-ketlik, grafik, burchak, yuzalar)",
      en: "Grades 5–6 (natural numbers, divisibility, GCD/LCM, fractions) & Grade 7 (powers, standard form, equations, brackets, circles, sequences, graphs, angles, formulas, %, area)",
    },
    questionLangNote: { uz: 'Savollar tili: O‘zbekcha / Inglizcha', en: 'Question language: EN / UZ' },
    topics: mathTopics,
    studyGuide: mathStudyGuide,
    testQuestions: mathTestQuestions,
    examQuestions: mathExamQuestions,
    questions: mathQuestions,
  },
  {
    id: 'history',
    title: { uz: "Tarix (5–7-sinf · O'zbekiston va Jahon)", en: 'History (G5–G7 · Uzbekistan & World)' },
    shortLabel: { uz: 'Tarix', en: 'History' },
    subtitle: {
      uz: "5–6-sinf (Tarixdan hikoyalar, Qadimgi dunyo) va 7-sinf 1–3-Summativ (IV–VII asr Turon, Xoqonliklar)",
      en: 'Grades 5–6 (Stories from History, Ancient World) & Grade 7 Summative 1–3 topics',
    },
    questionLangNote: { uz: "Savollar tili: O'zbekcha", en: 'Question language: Uzbek' },
    topics: historyTopics,
    studyGuide: historyStudyGuide,
    testQuestions: historyTestQuestions,
    examQuestions: historyExamQuestions,
    questions: historyQuestions,
  },
  {
    id: 'science',
    title: { uz: 'Science (Tabiiy fanlar · 5–7-sinf)', en: 'Science (Combined G5–G7)' },
    shortLabel: { uz: 'Science', en: 'Science' },
    subtitle: {
      uz: "5–6-sinf (hujayra, quyosh tizimi, agregat holatlar, energiya, organizm) va 7-sinf kimyo-biologiya-fizika",
      en: 'Grades 5–6 (cells, solar system, states of matter, energy, body systems) & Grade 7 Science',
    },
    questionLangNote: { uz: 'Savollar tili: O‘zbekcha / Inglizcha', en: 'Question language: EN / UZ' },
    topics: scienceTopics,
    studyGuide: scienceStudyGuide,
    testQuestions: scienceTestQuestions,
    examQuestions: scienceExamQuestions,
    questions: scienceQuestions,
  },
  {
    id: 'computing',
    title: { uz: 'Informatika (Computing · 5–7-sinf)', en: 'Computing (G5–G7)' },
    shortLabel: { uz: 'Informatika', en: 'Computing' },
    subtitle: {
      uz: "5–6-sinf (kompyuter, MS Word, internet xavfsizligi, kodlash, PowerPoint) va 7-sinf tarmoq/CPU/dasturlash",
      en: 'Grades 5–6 (PC basics, MS Word, cyber safety, encoding, PowerPoint) & Grade 7 Computing',
    },
    questionLangNote: { uz: "Savollar tili: O'zbekcha / Inglizcha", en: 'Question language: Bilingual (EN / UZ)' },
    topics: computingTopics,
    studyGuide: computingStudyGuide,
    testQuestions: computingTestQuestions,
    examQuestions: computingExamQuestions,
    questions: computingQuestions,
  },
  {
    id: 'english',
    title: { uz: 'Ingliz tili (5–7-sinf)', en: 'English (G5–G7)' },
    shortLabel: { uz: 'Ingliz tili', en: 'English' },
    subtitle: {
      uz: "5–6-sinf (Guess What! / Prepare!: to be, can, Present & Past Simple) va 7-sinf Think 3 Units 1–5",
      en: 'Grades 5–6 (Guess What! / Prepare!) & Grade 7 Think 3 Units 1–5',
    },
    questionLangNote: { uz: 'Savollar tili: Inglizcha', en: 'Question language: English' },
    topics: englishTopics,
    studyGuide: englishStudyGuide,
    testQuestions: englishTestQuestions,
    examQuestions: englishExamQuestions,
    questions: englishQuestions,
  },
  {
    id: 'uzbek',
    title: { uz: 'Ona tili va Adabiyot (5–7-sinf)', en: 'Uzbek Language & Literature (G5–G7)' },
    shortLabel: { uz: 'Ona tili va Adabiyot', en: 'Ona tili' },
    subtitle: {
      uz: "5–6-sinf (fonetika, leksikologiya, ot, sifat, folklor, Navoiy, Bobur) va 7-sinf 1-semestr (olinma so‘zlar imlosi, fe’l, olmosh, uyushiq bo‘lak, son, sifat, bog‘lovchi, ko‘makchi, yuklama, gap bo‘laklari va adabiyot nazariyasi)",
      en: 'Grades 5–6 (phonetics, lexicology, nouns, adjectives, folklore, Bobur) & Grade 7 Term 1 (grammar rules, syntax, and literature terms)',
    },
    questionLangNote: { uz: "Savollar tili: O'zbekcha", en: 'Question language: Uzbek' },
    topics: uzbekTopics,
    studyGuide: uzbekStudyGuide,
    testQuestions: uzbekTestQuestions,
    examQuestions: uzbekExamQuestions,
    questions: uzbekQuestions,
  },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectConfig> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SubjectId, SubjectConfig>
);

export const TOTAL_QUESTION_COUNT = SUBJECTS.reduce(
  (sum, item) => sum + item.questions.length,
  0
);

export const UI_COPY: Record<
  UILanguage,
  {
    brand: string;
    navHome: string;
    navSubjects: string;
    navTest: string;
    navExam: string;
    navGuide: string;
    navResults: string;
    navMessenger: string;
    navStore: string;
    navProfile: string;
    navPeople: string;
    navFeedback: string;
    navPermission: string;
    navAssign: string;
    navPreview: string;
    navUsers: string;
    downloadHtml: string;
    heroTitle: string;
    heroSubtitle: string;
    questionsPerTest: string;
    variantsCount: string;
    totalBank: string;
    startTest: string;
    startExam: string;
    openGuide: string;
    bestScore: string;
    notAttempted: string;
    difficultyLabel: string;
    variant: string;
    randomVariant: string;
    modePractice: string;
    modeExam: string;
    startOver: string;
    startOverHint: string;
    questionOf: string;
    answeredCount: string;
    previous: string;
    next: string;
    finishExam: string;
    correctBadge: string;
    incorrectBadge: string;
    unansweredBadge: string;
    explanation: string;
    resultTitle: string;
    scoreLabel: string;
    gradeLabel: string;
    timeLabel: string;
    topicBreakdown: string;
    topicCol: string;
    correctCol: string;
    accuracyCol: string;
    answerReview: string;
    filterAll: string;
    filterWrong: string;
    yourAnswer: string;
    correctAnswer: string;
    notSelected: string;
    studyGuideTitle: string;
    topicsCovered: string;
    historyTitle: string;
    historyEmpty: string;
    clearHistory: string;
    subjectCol: string;
    variantCol: string;
    modeCol: string;
    dateCol: string;
    gradingScaleNote: string;
    backToTest: string;
    htmlDownloaded: string;
    signOut: string;
    ownerBadge: string;
    teacherBadge: string;
    computingTeacherBadge: string;
    mathTeacherBadge: string;
    scienceTeacherBadge: string;
    englishTeacherBadge: string;
    historyTeacherBadge: string;
    uzbekTeacherBadge: string;
    studentBadge: string;
    ownerResultsTitle: string;
    teacherResultsTitle: string;
    computingResultsTitle: string;
    mathResultsTitle: string;
    scienceResultsTitle: string;
    englishResultsTitle: string;
    historyResultsTitle: string;
    uzbekResultsTitle: string;
    studentCol: string;
    allStudents: string;
    allSubjects: string;
    totalAttempts: string;
    activeStudents: string;
    averagePct: string;
    gradeFiveCount: string;
    deleteRecord: string;
    resultsSyncNote: string;
  }
> = {
  uz: {
    brand: 'ChSB Prep',
    navHome: 'Dashboard',
    navSubjects: 'Fanlar',
    navTest: 'Test',
    navExam: 'Imtihon',
    navGuide: "Qo'llanma",
    navResults: 'Natijalar',
    navMessenger: 'Messenger',
    navStore: "Do'kon",
    navProfile: 'Profil',
    navPeople: 'Profillar',
    navFeedback: 'Fikr-mulohaza',
    navPermission: 'Permission',
    navAssign: 'Assign Variant',
    navPreview: 'Preview Questions',
    navUsers: 'Foydalanuvchilar',
    downloadHtml: 'HTML Yuklash',
    heroTitle: 'ChSB Prep — 5–7-Sinf ChSB Tayyorlov Platformasi',
    heroSubtitle:
      "6 ta asosiy fan bo‘yicha 5–6-sinf (har bir qiyinchilik darajasida 5 tadan 25 savollik variant) va 7-sinf (20 ta Test + 20 ta Imtihon varianti hamda mavzular bo‘yicha mashqlar).",
    questionsPerTest: '25 savol (variant) · 10 savol (mavzu)',
    variantsCount: '5–6-sinf: daraja × 5 variant · 7-sinf: 20 ta Test + 20 ta Imtihon',
    totalBank: `${TOTAL_QUESTION_COUNT} ta savol bazasi`,
    startTest: 'Test (Mashq)',
    startExam: 'Imtihon (ChSB)',
    openGuide: "Mavzular va qo'llanma",
    bestScore: 'Eng yaxshi natija',
    notAttempted: 'Hali topshirilmagan',
    difficultyLabel: 'Qiyinchilik darajasi',
    variant: 'Variant',
    randomVariant: 'Tasodifiy 25',
    modePractice: 'Mashq (darhol javob)',
    modeExam: 'Imtihon (yakunda tekshirish)',
    startOver: 'Start over · Qayta boshlash',
    startOverHint: 'Shu daraja ichida yangi variant va aralashtirilgan savollar ochiladi',
    questionOf: 'Savol',
    answeredCount: 'Javob berildi',
    previous: 'Oldingi',
    next: 'Keyingi',
    finishExam: 'Testni yakunlash',
    correctBadge: "To'g'ri",
    incorrectBadge: "Noto'g'ri",
    unansweredBadge: 'Belgilanmagan',
    explanation: 'Izoh',
    resultTitle: 'ChSB Test Natijasi',
    scoreLabel: 'Ball',
    gradeLabel: 'Baho (ChSB)',
    timeLabel: 'Sarflangan vaqt',
    topicBreakdown: "Mavzular bo'yicha tahlil",
    topicCol: 'Mavzu',
    correctCol: "To'g'ri",
    accuracyCol: 'Foiz',
    answerReview: 'Savollar tahlili',
    filterAll: 'Barcha 25 savol',
    filterWrong: 'Faqat xatolar',
    yourAnswer: 'Sizning javobingiz',
    correctAnswer: "To'g'ri javob",
    notSelected: 'Tanlanmagan',
    studyGuideTitle: "Tezkor takrorlash va mavzular ro'yxati",
    topicsCovered: 'Qamrab olingan mavzular',
    historyTitle: 'Topshirilgan testlar tarixi',
    historyEmpty: "Hali birorta 25 talik test yakunlanmagan. Istalgan fanni tanlab testni boshlang.",
    clearHistory: 'Tarixni tozalash',
    subjectCol: 'Fan',
    variantCol: 'Variant',
    modeCol: 'Rejim',
    dateCol: 'Vaqt',
    gradingScaleNote: "Baholash mezoni: 86–100% = 5 (a'lo) · 65–85% = 4 (yaxshi) · 0–64% = 3 (qoniqarsiz)",
    backToTest: 'Testga qaytish',
    htmlDownloaded: 'Offline HTML fayl yuklab olindi',
    signOut: 'Chiqish',
    ownerBadge: 'Owner',
    teacherBadge: "O'qituvchi",
    computingTeacherBadge: "Informatika O'qituvchisi",
    mathTeacherBadge: "Matematika O'qituvchisi",
    scienceTeacherBadge: "Science O'qituvchisi",
    englishTeacherBadge: "Ingliz tili O'qituvchisi",
    historyTeacherBadge: "Tarix O'qituvchisi",
    uzbekTeacherBadge: "Ona tili va adabiyot O'qituvchisi",
    studentBadge: "O'quvchi",
    ownerResultsTitle: "Barcha o'quvchilarning ChSB natijalari (Platforma Egasi)",
    teacherResultsTitle: "Barcha o'quvchilarning ChSB natijalari",
    computingResultsTitle: "O'quvchilarning Informatika (Computing) natijalari",
    mathResultsTitle: "O'quvchilarning Matematika natijalari",
    scienceResultsTitle: "O'quvchilarning Science (Tabiiy fanlar) natijalari",
    englishResultsTitle: "O'quvchilarning Ingliz tili natijalari",
    historyResultsTitle: "O'quvchilarning Tarix natijalari",
    uzbekResultsTitle: "O'quvchilarning Ona tili va adabiyot natijalari",
    studentCol: "O'quvchi",
    allStudents: "Barcha o'quvchilar",
    allSubjects: 'Barcha fanlar',
    totalAttempts: 'Jami urinishlar',
    activeStudents: "Faol o'quvchilar",
    averagePct: "O'rtacha foiz",
    gradeFiveCount: "5 (a'lo) baholar",
    deleteRecord: "O'chirish",
    resultsSyncNote: "Natijalar avtomatik ravishda bulutga saqlanadi va o'qituvchi panelida ko'rinadi.",
  },
  en: {
    brand: 'ChSB Prep',
    navHome: 'Dashboard',
    navSubjects: 'Subjects',
    navTest: 'Test',
    navExam: 'Exam',
    navGuide: 'Study Guide',
    navResults: 'Results',
    navMessenger: 'Messenger',
    navStore: 'Store',
    navProfile: 'Profile',
    navPeople: 'Profiles',
    navFeedback: 'Feedback',
    navPermission: 'Permission',
    navAssign: 'Assign Variant',
    navPreview: 'Preview Questions',
    navUsers: 'Users',
    downloadHtml: 'Download HTML',
    heroTitle: 'ChSB Prep — Grades 5–7 ChSB Exam Prep',
    heroSubtitle:
      '6 core subjects covering Grades 5–6 (5 variants × 25 questions per difficulty tier) and Grade 7 (20 Test + 20 Exam variants plus per-topic drills).',
    questionsPerTest: '25 questions / variant · 10 / topic',
    variantsCount: 'Grades 5–6: 5 variants / tier · Grade 7: 20 Test + 20 Exam',
    totalBank: `${TOTAL_QUESTION_COUNT} total questions`,
    startTest: 'Practice Test',
    startExam: 'ChSB Exam',
    openGuide: 'Topics & Study Guide',
    bestScore: 'Best score',
    notAttempted: 'Not attempted yet',
    difficultyLabel: 'Difficulty',
    variant: 'Variant',
    randomVariant: 'Random 25',
    modePractice: 'Practice (instant check)',
    modeExam: 'Exam (grade at end)',
    startOver: 'Start over',
    startOverHint: 'Switches to the next variant in this tier and shuffles order on every click',
    questionOf: 'Question',
    answeredCount: 'Answered',
    previous: 'Previous',
    next: 'Next',
    finishExam: 'Submit Test',
    correctBadge: 'Correct',
    incorrectBadge: 'Incorrect',
    unansweredBadge: 'Unanswered',
    explanation: 'Explanation',
    resultTitle: 'ChSB Test Results',
    scoreLabel: 'Score',
    gradeLabel: 'ChSB Grade',
    timeLabel: 'Time spent',
    topicBreakdown: 'Performance by Topic',
    topicCol: 'Topic',
    correctCol: 'Correct',
    accuracyCol: 'Accuracy',
    answerReview: 'Question Review',
    filterAll: 'All 25 questions',
    filterWrong: 'Incorrect only',
    yourAnswer: 'Your answer',
    correctAnswer: 'Correct answer',
    notSelected: 'Not answered',
    studyGuideTitle: 'Quick Revision Guide & Syllabus Topics',
    topicsCovered: 'Covered Syllabus Topics',
    historyTitle: 'Completed Test History',
    historyEmpty: 'No 25-question tests submitted yet. Pick any subject to begin.',
    clearHistory: 'Clear History',
    subjectCol: 'Subject',
    variantCol: 'Variant',
    modeCol: 'Mode',
    dateCol: 'Completed',
    gradingScaleNote: 'Grading scale: 86–100% = 5 (Excellent) · 65–85% = 4 (Good) · 0–64% = 3 (Unsatisfactory)',
    backToTest: 'Return to Quiz',
    htmlDownloaded: 'Offline HTML file downloaded',
    signOut: 'Sign Out',
    ownerBadge: 'Owner',
    teacherBadge: 'Teacher',
    computingTeacherBadge: 'Computing Teacher',
    mathTeacherBadge: 'Math Teacher',
    scienceTeacherBadge: 'Science Teacher',
    englishTeacherBadge: 'English Teacher',
    historyTeacherBadge: 'History Teacher',
    uzbekTeacherBadge: 'Uzbek Teacher',
    studentBadge: 'Student',
    ownerResultsTitle: "All Students' ChSB Results (Platform Owner)",
    teacherResultsTitle: 'All Students ChSB Results',
    computingResultsTitle: "Students' Computing Results",
    mathResultsTitle: "Students' Math Results",
    scienceResultsTitle: "Students' Science Results",
    englishResultsTitle: "Students' English Results",
    historyResultsTitle: "Students' History Results",
    uzbekResultsTitle: "Students' Uzbek Language Results",
    studentCol: 'Student',
    allStudents: 'All students',
    allSubjects: 'All subjects',
    totalAttempts: 'Total attempts',
    activeStudents: 'Active students',
    averagePct: 'Average score',
    gradeFiveCount: 'Grade 5 (Excellent)',
    deleteRecord: 'Delete',
    resultsSyncNote: 'Results sync automatically to the cloud and are visible in the teacher dashboard.',
  },
};

export function pickText(text: BilingualText, lang: UILanguage): string {
  return lang === 'uz' ? text.uz : text.en;
}
