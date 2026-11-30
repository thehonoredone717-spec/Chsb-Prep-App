import jsPDF from 'jspdf';
import { formatSchoolLocation, getSchoolDisplayLabel } from '../data/schools';
import { AttemptRecord, SUBJECT_MAP, pickText } from '../data/subjects';
import { UserProfile, isNavPsStudent } from '../firebase';
import { SubjectId, UILanguage } from '../types/quiz';
import { formatTime, getDifficultyLabel, getGradeLabel } from './quizEngine';

interface GenerateSchoolPdfReportParams {
  history: AttemptRecord[];
  currentUser?: UserProfile;
  lang: UILanguage;
}

function cleanPdfText(text: string | undefined | null): string {
  if (!text) return '';
  return text
    .replace(/[\u2018\u2019\u02BB\u02BC`]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .trim();
}

export function generateSchoolPdfReport({
  history,
  currentUser,
  lang,
}: GenerateSchoolPdfReportParams) {
  const uz = lang === 'uz';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182mm

  // Aggregated student statistics
  const totalAttempts = history.length;
  const totalScore = history.reduce((acc, h) => acc + h.score, 0);
  const totalMaxScore = history.reduce((acc, h) => acc + h.total, 0);
  const avgPercentage =
    totalAttempts > 0
      ? Math.round(history.reduce((acc, h) => acc + h.percentage, 0) / totalAttempts)
      : 0;
  const grade5Count = history.filter((h) => h.grade === 5).length;
  const grade4Count = history.filter((h) => h.grade === 4).length;
  const grade3Count = history.filter((h) => h.grade <= 3).length;
  const qualityRate =
    totalAttempts > 0 ? Math.round(((grade5Count + grade4Count) / totalAttempts) * 100) : 0;
  const avgGrade =
    totalAttempts > 0
      ? (history.reduce((acc, h) => acc + h.grade, 0) / totalAttempts).toFixed(1)
      : '0.0';

  // Per-subject statistics
  const subjectMap = new Map<
    string,
    { count: number; totalPct: number; bestScore: number; bestTotal: number; grades: number[] }
  >();

  history.forEach((h) => {
    const s = subjectMap.get(h.subjectId) || {
      count: 0,
      totalPct: 0,
      bestScore: 0,
      bestTotal: h.total,
      grades: [],
    };
    s.count += 1;
    s.totalPct += h.percentage;
    if (h.score > s.bestScore) {
      s.bestScore = h.score;
      s.bestTotal = h.total;
    }
    s.grades.push(h.grade);
    subjectMap.set(h.subjectId, s);
  });

  // Helper to draw the header on any page
  const drawPageHeader = (pageNumber: number) => {
    // Top decorative bar
    doc.setFillColor(15, 43, 92); // Deep Navy #0f2b5c
    doc.rect(0, 0, pageWidth, 16, 'F');

    doc.setFillColor(217, 119, 6); // Gold Accent #d97706
    doc.rect(0, 16, pageWidth, 1.8, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text(
      cleanPdfText(
        uz
          ? "RESPUBLIKA TA'LIM MONITORINGI · CHSB TEST VA AKADEMIK O'ZLASHTIRISH QAYDNOMASI"
          : 'NATIONAL ACADEMIC MONITORING · CHSB ASSESSMENT & PERFORMANCE GRADEBOOK'
      ),
      pageWidth / 2,
      9.5,
      { align: 'center' }
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(220, 230, 245);
    doc.text(
      cleanPdfText(
        uz
          ? "Maktab ma'muriyati va ota-onalar uchun rasmiy hisobot hujjati"
          : 'Official Report Document for School Administration & Parents'
      ),
      pageWidth / 2,
      13.5,
      { align: 'center' }
    );

    if (pageNumber > 1) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        cleanPdfText(
          `${currentUser?.displayName || 'Student'} (${currentUser?.username ? `@${currentUser.username}` : ''}) · ${new Date().toLocaleDateString(uz ? 'uz-UZ' : 'en-US')}`
        ),
        margin,
        22
      );
    }
  };

  // Helper to draw footer with page numbers
  const drawPageFooter = (pageNumber: number, totalPagesCount: number) => {
    const footerY = pageHeight - 8;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, footerY - 3, pageWidth - margin, footerY - 3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      cleanPdfText(
        uz
          ? "ChSB 7-Sinf Bilimdonlari monitoring platformasi tomonidan avtomatlashtirilgan hisobot."
          : 'Automated performance report generated via ChSB Grade 7 Assessment Platform.'
      ),
      margin,
      footerY
    );

    doc.text(
      cleanPdfText(uz ? `Sahifa ${pageNumber} / ${totalPagesCount}` : `Page ${pageNumber} of ${totalPagesCount}`),
      pageWidth - margin,
      footerY,
      { align: 'right' }
    );
  };

  // --- Page 1 Rendering ---
  drawPageHeader(1);
  let y = 23;

  // Title Block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(
    cleanPdfText(
      uz
        ? "O'QUVCHINING O'ZLASHTIRISH VA CHSB TESTLARI HISOBOTI"
        : 'STUDENT ACADEMIC ASSESSMENT & PERFORMANCE REPORT'
    ),
    pageWidth / 2,
    y,
    { align: 'center' }
  );

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const nowStr = new Date().toLocaleString(uz ? 'uz-UZ' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  doc.text(
    cleanPdfText(uz ? `Hujjat shakllantirilgan sana: ${nowStr}` : `Report generated on: ${nowStr}`),
    pageWidth / 2,
    y,
    { align: 'center' }
  );

  y += 6;

  // Student Profile Card
  const profileCardY = y;
  const profileCardHeight = 27;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, profileCardY, contentWidth, profileCardHeight, 2, 2, 'FD');

  // Student Info Left Column
  const studentName = currentUser?.displayName || history[0]?.studentName || 'Oquvchi';
  const studentUsername = currentUser?.username || history[0]?.username || 'student';
  const schoolName = currentUser?.school
    ? getSchoolDisplayLabel(currentUser.school, lang)
    : (history[0]?.school ? getSchoolDisplayLabel(history[0].school, lang) : "Umumta'lim maktabi");
  const locationStr = formatSchoolLocation(currentUser || history[0], lang);
  const gradeLabel = currentUser?.gradeLevel
    ? getGradeLabel(currentUser.gradeLevel, lang)
    : (uz ? '7-01 sinf' : 'Grade 7-01');
  const groupLabel = currentUser
    ? isNavPsStudent(currentUser)
      ? 'Navoiy Prezident / NavPS Guruhi'
      : (uz ? 'Umumiy guruh' : 'Standard Cohort')
    : 'NavPS';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(cleanPdfText(`O'quvchi (Student): ${studentName}`), margin + 4, profileCardY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(cleanPdfText(`Foydalanuvchi: @${studentUsername} · ${gradeLabel}`), margin + 4, profileCardY + 11.5);
  doc.text(cleanPdfText(`Muassasa: ${schoolName}`), margin + 4, profileCardY + 17);
  doc.text(cleanPdfText(`Hudud / Joylashuv: ${locationStr}`), margin + 4, profileCardY + 22.5);

  // Student Info Right Column (Academic Tag & Cohort)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 43, 92);
  doc.text(cleanPdfText(`Guruh: ${groupLabel}`), pageWidth - margin - 4, profileCardY + 6, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(cleanPdfText(`Monitoring ID: CHSB-${studentUsername.toUpperCase().slice(0, 8)}`), pageWidth - margin - 4, profileCardY + 11.5, {
    align: 'right',
  });
  doc.text(cleanPdfText(uz ? 'ChSB Standartlari asosida' : 'Aligned with ChSB Curriculum'), pageWidth - margin - 4, profileCardY + 17, {
    align: 'right',
  });

  y = profileCardY + profileCardHeight + 5;

  // Summary Metrics: 4 KPI Cards
  const kpiBoxWidth = (contentWidth - 9) / 4;
  const kpiBoxHeight = 16;

  const kpiItems = [
    {
      title: uz ? 'JAMI TOPSHIRILGAN' : 'TOTAL ATTEMPTS',
      value: `${totalAttempts} ${uz ? 'ta test' : 'tests'}`,
      accent: [15, 43, 92],
    },
    {
      title: uz ? "O'RTACHA NATIJA" : 'AVERAGE SCORE',
      value: `${avgPercentage}%`,
      accent: [4, 120, 87],
    },
    {
      title: uz ? 'SIFAT KO‘RSATKICHI' : 'QUALITY RATE (4/5)',
      value: `${qualityRate}%`,
      accent: [180, 83, 9],
    },
    {
      title: uz ? "O'RTACHA BAHO" : 'AVG GRADE',
      value: `${avgGrade} / 5.0`,
      accent: [99, 102, 241],
    },
  ];

  kpiItems.forEach((kpi, idx) => {
    const kx = margin + idx * (kpiBoxWidth + 3);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(kx, y, kpiBoxWidth, kpiBoxHeight, 1.5, 1.5, 'FD');

    // Colored mini top border
    doc.setFillColor(kpi.accent[0], kpi.accent[1], kpi.accent[2]);
    doc.rect(kx, y, kpiBoxWidth, 1.2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(cleanPdfText(kpi.title), kx + kpiBoxWidth / 2, y + 5.5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(kpi.accent[0], kpi.accent[1], kpi.accent[2]);
    doc.text(cleanPdfText(kpi.value), kx + kpiBoxWidth / 2, y + 12.5, { align: 'center' });
  });

  y += kpiBoxHeight + 6;

  // Section 1: Subject Breakdown Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(
    cleanPdfText(uz ? "1. Fanlar kesimidagi akademik o'zlashtirish" : '1. Subject-by-Subject Performance Breakdown'),
    margin,
    y
  );
  y += 3;

  // Table header for Subjects
  const subjHeaders = [
    { title: uz ? 'Fan Nomi' : 'Subject', width: 48, align: 'left' },
    { title: uz ? 'Testlar' : 'Tests', width: 22, align: 'center' },
    { title: uz ? "O'rtacha (%)" : 'Avg (%)', width: 26, align: 'center' },
    { title: uz ? 'Eng Yuqori' : 'Best Score', width: 28, align: 'center' },
    { title: uz ? "O'rtacha Baho" : 'Avg Grade', width: 26, align: 'center' },
    { title: uz ? 'Daraja / Holati' : 'Proficiency Status', width: 32, align: 'center' },
  ];

  doc.setFillColor(15, 43, 92);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);

  let curHeaderX = margin;
  subjHeaders.forEach((h) => {
    const textX = h.align === 'center' ? curHeaderX + h.width / 2 : curHeaderX + 2;
    doc.text(cleanPdfText(h.title), textX, y + 4.2, { align: h.align as any });
    curHeaderX += h.width;
  });

  y += 6;

  const subjectEntries = Array.from(subjectMap.entries());
  subjectEntries.forEach(([subjId, s], idx) => {
    const subjectCfg = SUBJECT_MAP[subjId as SubjectId];
    const subjName = subjectCfg ? pickText(subjectCfg.shortLabel, lang) : subjId;
    const subjAvg = Math.round(s.totalPct / s.count);
    const subjAvgGrade = (s.grades.reduce((a, b) => a + b, 0) / s.count).toFixed(1);
    const statusText =
      subjAvg >= 86
        ? uz ? "A'lo (Advanced)" : 'Advanced'
        : subjAvg >= 71
          ? uz ? 'Yaxshi (Proficient)' : 'Proficient'
          : subjAvg >= 56
            ? uz ? 'Qoniqarli (Basic)' : 'Basic'
            : uz ? "Qo'shimcha tayyorgarlik" : 'Needs Review';

    // Row background
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.rect(margin, y, contentWidth, 5.5, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(margin, y + 5.5, margin + contentWidth, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);

    let cellX = margin;
    // Subject Name
    doc.setFont('helvetica', 'bold');
    doc.text(cleanPdfText(subjName), cellX + 2, y + 4);
    cellX += subjHeaders[0].width;

    // Count
    doc.setFont('helvetica', 'normal');
    doc.text(cleanPdfText(`${s.count} ta`), cellX + subjHeaders[1].width / 2, y + 4, { align: 'center' });
    cellX += subjHeaders[1].width;

    // Avg %
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(subjAvg >= 86 ? 4 : subjAvg >= 71 ? 15 : 180, subjAvg >= 86 ? 120 : subjAvg >= 71 ? 43 : 83, subjAvg >= 86 ? 87 : subjAvg >= 71 ? 92 : 9);
    doc.text(cleanPdfText(`${subjAvg}%`), cellX + subjHeaders[2].width / 2, y + 4, { align: 'center' });
    cellX += subjHeaders[2].width;

    // Best Score
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(cleanPdfText(`${s.bestScore} / ${s.bestTotal}`), cellX + subjHeaders[3].width / 2, y + 4, { align: 'center' });
    cellX += subjHeaders[3].width;

    // Avg Grade
    doc.setFont('helvetica', 'bold');
    doc.text(cleanPdfText(`${subjAvgGrade}`), cellX + subjHeaders[4].width / 2, y + 4, { align: 'center' });
    cellX += subjHeaders[4].width;

    // Status
    doc.setFont('helvetica', 'normal');
    doc.text(cleanPdfText(statusText), cellX + subjHeaders[5].width / 2, y + 4, { align: 'center' });

    y += 5.5;
  });

  y += 6;

  // Section 2: Detailed Test Attempts Log
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(
    cleanPdfText(uz ? '2. Topshirilgan testlar qaydnomasi (Batafsil)' : '2. Detailed Test Attempts Log'),
    margin,
    y
  );
  y += 3;

  // Detailed Log Table Headers
  const logHeaders = [
    { title: '№', width: 10, align: 'center' },
    { title: uz ? 'Sana' : 'Date', width: 28, align: 'center' },
    { title: uz ? 'Fan' : 'Subject', width: 34, align: 'left' },
    { title: uz ? 'Rejim / Variant' : 'Mode / Variant', width: 32, align: 'center' },
    { title: uz ? 'Ball' : 'Score', width: 22, align: 'center' },
    { title: uz ? 'Foiz' : 'Pct', width: 18, align: 'center' },
    { title: uz ? 'Baho' : 'Grade', width: 16, align: 'center' },
    { title: uz ? 'Vaqt' : 'Time', width: 22, align: 'center' },
  ];

  const drawLogTableHeader = (atY: number) => {
    doc.setFillColor(15, 43, 92);
    doc.rect(margin, atY, contentWidth, 5.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(255, 255, 255);

    let curX = margin;
    logHeaders.forEach((h) => {
      const textX = h.align === 'center' ? curX + h.width / 2 : curX + 2;
      doc.text(cleanPdfText(h.title), textX, atY + 3.8, { align: h.align as any });
      curX += h.width;
    });
  };

  drawLogTableHeader(y);
  y += 5.5;

  let currentPage = 1;

  history.forEach((attempt, idx) => {
    // Check if we need a new page
    if (y > pageHeight - 32) {
      doc.addPage();
      currentPage += 1;
      drawPageHeader(currentPage);
      y = 26;
      drawLogTableHeader(y);
      y += 5.5;
    }

    const subjectCfg = SUBJECT_MAP[attempt.subjectId];
    const modeLabel =
      attempt.mode === 'exam'
        ? attempt.variant
          ? `Imtihon (Var. ${attempt.variant})`
          : uz
            ? 'Imtihon'
            : 'Exam'
        : attempt.variant
          ? `Mashq (Var. ${attempt.variant})`
          : uz
            ? 'Mashq'
            : 'Practice';
    const subjLabel = subjectCfg ? pickText(subjectCfg.shortLabel, lang) : attempt.subjectId;
    const timeLabel = formatTime(attempt.elapsedSeconds);
    const dateFormatted = cleanPdfText(attempt.completedAt ? attempt.completedAt.slice(0, 16).replace('T', ' ') : '—');

    // Row styling
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.rect(margin, y, contentWidth, 5, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(margin, y + 5, margin + contentWidth, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);

    let cellX = margin;

    // No
    doc.text(cleanPdfText(`${idx + 1}`), cellX + logHeaders[0].width / 2, y + 3.6, { align: 'center' });
    cellX += logHeaders[0].width;

    // Date
    doc.text(dateFormatted, cellX + logHeaders[1].width / 2, y + 3.6, { align: 'center' });
    cellX += logHeaders[1].width;

    // Subject
    doc.setFont('helvetica', 'bold');
    doc.text(cleanPdfText(subjLabel), cellX + 2, y + 3.6);
    doc.setFont('helvetica', 'normal');
    cellX += logHeaders[2].width;

    // Mode
    doc.text(cleanPdfText(modeLabel), cellX + logHeaders[3].width / 2, y + 3.6, { align: 'center' });
    cellX += logHeaders[3].width;

    // Score
    doc.text(cleanPdfText(`${attempt.score} / ${attempt.total}`), cellX + logHeaders[4].width / 2, y + 3.6, { align: 'center' });
    cellX += logHeaders[4].width;

    // Pct
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(attempt.percentage >= 86 ? 4 : attempt.percentage >= 71 ? 15 : 180, attempt.percentage >= 86 ? 120 : attempt.percentage >= 71 ? 43 : 83, attempt.percentage >= 86 ? 87 : attempt.percentage >= 71 ? 92 : 9);
    doc.text(cleanPdfText(`${attempt.percentage}%`), cellX + logHeaders[5].width / 2, y + 3.6, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    cellX += logHeaders[5].width;

    // Grade
    doc.setFont('helvetica', 'bold');
    doc.text(cleanPdfText(`${attempt.grade}`), cellX + logHeaders[6].width / 2, y + 3.6, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    cellX += logHeaders[6].width;

    // Time
    doc.text(cleanPdfText(timeLabel), cellX + logHeaders[7].width / 2, y + 3.6, { align: 'center' });

    y += 5;
  });

  y += 6;

  // Signature and School Verification Block
  if (y > pageHeight - 34) {
    doc.addPage();
    currentPage += 1;
    drawPageHeader(currentPage);
    y = 26;
  }

  const signBlockY = y;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, signBlockY, contentWidth, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 43, 92);
  doc.text(
    cleanPdfText(uz ? "RASMIY TASDIQLASH VA IMZOLAR" : 'OFFICIAL CERTIFICATION & SIGNATURES'),
    margin + 4,
    signBlockY + 5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    cleanPdfText(uz ? "Fan o'qituvchisi / Rahbari: ____________________" : 'Teacher / Department Head: ____________________'),
    margin + 4,
    signBlockY + 11
  );
  doc.text(
    cleanPdfText(uz ? "Maktab ma'muriyati (Direktor o'rinbosari): ____________________" : 'School Administration: ____________________'),
    margin + 4,
    signBlockY + 17
  );

  // Seal / Stamp placeholder
  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.4);
  doc.roundedRect(pageWidth - margin - 38, signBlockY + 3.5, 34, 15, 1, 1, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(180, 83, 9);
  doc.text(cleanPdfText(uz ? "[ M. O'. ]" : '[ OFFICIAL STAMP ]'), pageWidth - margin - 21, signBlockY + 9, {
    align: 'center',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.text(cleanPdfText(uz ? "Muhr o'rni" : 'School Seal Here'), pageWidth - margin - 21, signBlockY + 14, {
    align: 'center',
  });

  // Apply footers to all pages now that we know total count
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawPageFooter(p, totalPages);
  }

  // Save the PDF
  const safeFilename = `ChSB_Hisobot_${studentUsername}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(safeFilename);
}
