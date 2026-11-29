import React, { useState } from 'react';
import { toPng } from 'html-to-image';
import {
  Award,
  BookOpen,
  Compass,
  Crown,
  Download,
  Feather,
  FlaskConical,
  Globe,
  Hourglass,
  Landmark,
  Loader2,
  Scroll,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { pickText } from '../data/subjects';
import { SubjectConfig, SubjectId, UILanguage } from '../types/quiz';

interface CertificateModalProps {
  lang: UILanguage;
  studentName: string;
  subject: SubjectConfig;
  score: number;
  total: number;
  grade: number;
  dateStr: string;
  onClose: () => void;
}

interface TemplateConfig {
  deptEn: string;
  deptUz: string;
  titleEn: string;
  titleUz: string;
  subtitleEn: string;
  subtitleUz: string;
  citationEn: string;
  citationUz: string;
  instructorEn: string;
  instructorUz: string;
  instructorName: string;
  primaryColor: string;
  accentColor: string;
  borderColor: string;
  bgColor: string;
  iconBg: string;
  iconBorder: string;
  stampBg: string;
}

const CERTIFICATE_TEMPLATES: Record<SubjectId, TemplateConfig> = {
  math: {
    deptEn: 'DEPARTMENT OF MATHEMATICS',
    deptUz: 'MATEMATIKA FANI BO‘LIMI',
    titleEn: 'CERTIFICATE OF EXCELLENCE',
    titleUz: 'FAXRIY SERTIFIKAT',
    subtitleEn: 'This honor is proudly presented to',
    subtitleUz: 'Ushbu faxriy sertifikat bilan taqdirlanadi',
    citationEn: 'For outstanding analytical reasoning, geometric precision, and mastery in Mathematics.',
    citationUz: 'Matematika fanidan yuqori mantiqiy fikrlash va a‘lo natijalari uchun.',
    instructorEn: 'Mathematics Instructor',
    instructorUz: 'Matematika O‘qituvchisi',
    instructorName: "Qo'qonov Tohir",
    primaryColor: '#0f2b5c',
    accentColor: '#d97706',
    borderColor: '#1e3a8a',
    bgColor: '#fffdf9',
    iconBg: '#eff6ff',
    iconBorder: '#bfdbfe',
    stampBg: '#0f2b5c',
  },
  english: {
    deptEn: 'ENGLISH LANGUAGE ACADEMY',
    deptUz: 'INGLIZ TILI YO‘NALISHI',
    titleEn: 'CERTIFICATE OF ACHIEVEMENT',
    titleUz: 'MUVAFFAQIYAT SERTIFIKATI',
    subtitleEn: 'This prestigious certificate is awarded to',
    subtitleUz: 'Ushbu faxriy sertifikat bilan taqdirlanadi',
    citationEn: 'For exceptional fluency, articulate expression, and proficiency in English.',
    citationUz: 'Ingliz tilida ravon muloqot va mukammal bilim darajasi uchun.',
    instructorEn: 'English Instructor',
    instructorUz: 'Ingliz Tili O‘qituvchisi',
    instructorName: 'Mr.Mel',
    primaryColor: '#6b1d2f',
    accentColor: '#be123c',
    borderColor: '#831843',
    bgColor: '#fffdfb',
    iconBg: '#fff1f2',
    iconBorder: '#fecdd3',
    stampBg: '#831843',
  },
  history: {
    deptEn: 'DEPARTMENT OF HISTORY',
    deptUz: 'TARIX FANI BO‘LIMI',
    titleEn: 'CERTIFICATE OF DISTINCTION',
    titleUz: 'IMTIYOZLI SERTIFIKAT',
    subtitleEn: 'Proudly conferred upon',
    subtitleUz: 'Ushbu faxriy sertifikat taqdim etiladi',
    citationEn: 'In recognition of exemplary scholarship and deep insight in World & National History.',
    citationUz: 'Tarix fanini chuqur o‘zlashtirgani va yuksak bilimi uchun.',
    instructorEn: 'History Instructor',
    instructorUz: 'Tarix O‘qituvchisi',
    instructorName: "Qo'ziyev Oybek",
    primaryColor: '#451a03',
    accentColor: '#0d9488',
    borderColor: '#78350f',
    bgColor: '#fffbf0',
    iconBg: '#fef3c7',
    iconBorder: '#fde68a',
    stampBg: '#78350f',
  },
  science: {
    deptEn: 'DEPARTMENT OF NATURAL SCIENCES',
    deptUz: 'TABIIY FANLAR BO‘LIMI',
    titleEn: 'CERTIFICATE OF MERIT',
    titleUz: 'FAXRIY YORLIQ',
    subtitleEn: 'This honor is proudly awarded to',
    subtitleUz: 'Ushbu faxriy yorliq bilan taqdirlanadi',
    citationEn: 'For scientific curiosity, experimental discovery, and achievement in Science.',
    citationUz: 'Tabiiy fanlar bo‘yicha izlanuvchanligi va yuksak natijalari uchun.',
    instructorEn: 'Science Instructor',
    instructorUz: 'Tabiiy Fanlar O‘qituvchisi',
    instructorName: 'Mohinur Sayfullayevna',
    primaryColor: '#064e3b',
    accentColor: '#10b981',
    borderColor: '#047857',
    bgColor: '#f7fcfa',
    iconBg: '#ecfdf5',
    iconBorder: '#a7f3d0',
    stampBg: '#065f46',
  },
  computing: {
    deptEn: 'DEPARTMENT OF COMPUTER SCIENCE',
    deptUz: 'INFORMATIKA VA AXBOROT TEXNOLOGIYALARI',
    titleEn: 'CERTIFICATE OF MASTERY',
    titleUz: 'MAHORAT SERTIFIKATI',
    subtitleEn: 'This digital credential is awarded to',
    subtitleUz: 'Ushbu sertifikat bilan taqdirlanadi',
    citationEn: 'For outstanding algorithmic thinking, coding architecture, and innovation in Computer Science.',
    citationUz: 'Informatika fanidan algoritmik fikrlash va dasturlash ko‘nikmalari uchun.',
    instructorEn: 'CS Instructor',
    instructorUz: 'Informatika O‘qituvchisi',
    instructorName: 'Zarifa Xojiyeva',
    primaryColor: '#0369a1',
    accentColor: '#0284c7',
    borderColor: '#0284c7',
    bgColor: '#f8fafc',
    iconBg: '#f0f9ff',
    iconBorder: '#bae6fd',
    stampBg: '#0369a1',
  },
  uzbek: {
    deptEn: 'NATIVE LANGUAGE & LITERATURE',
    deptUz: 'ONA TILI VA ADABIYOT BO‘LIMI',
    titleEn: 'CERTIFICATE OF HONOR',
    titleUz: 'FAXRIY SERTIFIKAT',
    subtitleEn: 'This honor is proudly presented to',
    subtitleUz: 'Ushbu faxriy sertifikat bilan taqdirlanadi',
    citationEn: 'For eloquence, literary appreciation, and mastery in Native Language and Literature.',
    citationUz: 'Ona tili va adabiyot fanidan yuksak nutq madaniyati hamda badiiy mahorati uchun.',
    instructorEn: 'Literature Instructor',
    instructorUz: 'Adabiyot O‘qituvchisi',
    instructorName: 'Surayyo Hamroyevna',
    primaryColor: '#581c87',
    accentColor: '#d97706',
    borderColor: '#6b21a8',
    bgColor: '#fcfbfd',
    iconBg: '#faf5ff',
    iconBorder: '#e9d5ff',
    stampBg: '#581c87',
  },
};

export function CertificateModal({
  lang: initialLang,
  studentName,
  subject,
  score,
  total,
  grade,
  dateStr,
  onClose,
}: CertificateModalProps) {
  const [certLang, setCertLang] = useState<'uz' | 'en'>(initialLang === 'uz' ? 'uz' : 'en');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Certificate strictly locked to the tested subject
  const currentSubjectId = subject.id;
  const tpl = CERTIFICATE_TEMPLATES[currentSubjectId] || CERTIFICATE_TEMPLATES.math;
  const isUz = certLang === 'uz';
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  const deptText = isUz ? tpl.deptUz : tpl.deptEn;
  const titleText = isUz ? tpl.titleUz : tpl.titleEn;
  const subtitleText = isUz ? tpl.subtitleUz : tpl.subtitleEn;
  const citationText = isUz ? tpl.citationUz : tpl.citationEn;
  const instructorRoleText = isUz ? tpl.instructorUz : tpl.instructorEn;

  const handleDownloadImage = async () => {
    const el = document.getElementById('certificate-render-card');
    if (!el || isDownloading) return;

    setIsDownloading(true);
    setDownloadError(null);

    try {
      const dataUrl = await toPng(el, {
        pixelRatio: 2.5,
        cacheBust: true,
        skipFonts: true,
        backgroundColor: tpl.bgColor,
      });

      const safeName = (studentName || 'Oquvchi')
        .trim()
        .replace(/[^\w\s-]/gi, '')
        .replace(/\s+/g, '_') || 'Oquvchi';

      const link = document.createElement('a');
      link.download = `Sertifikat_${safeName}_${subject.id}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Certificate image generation error:', err);
      setDownloadError(isUz ? 'Rasmni yuklab olishda xatolik yuz berdi.' : 'Failed to download certificate image.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Render subject-specific header badge
  const renderHeaderBadge = () => {
    switch (currentSubjectId) {
      case 'math':
        return (
          <div className="flex items-center justify-center gap-4 text-xs font-bold tracking-widest text-amber-600">
            <span className="font-serif italic text-base">A</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-900 text-white font-mono text-[11px] shadow-xs">
              √x
            </span>
            <span className="text-lg leading-none">∞</span>
          </div>
        );
      case 'english':
        return (
          <div className="flex items-center justify-center gap-3.5 text-rose-800">
            <Feather className="h-4 w-4" />
            <Globe className="h-4 w-4" />
            <Crown className="h-4 w-4" />
          </div>
        );
      case 'history':
        return (
          <div className="flex items-center justify-center gap-3.5 text-amber-900">
            <Compass className="h-4 w-4 text-teal-700" />
            <Landmark className="h-4 w-4 text-amber-800" />
            <Hourglass className="h-4 w-4 text-teal-700" />
          </div>
        );
      case 'science':
        return (
          <div className="flex items-center justify-center gap-3.5 text-emerald-700">
            <Hourglass className="h-4 w-4" />
            <Sparkles className="h-4 w-4" />
            <FlaskConical className="h-4 w-4" />
          </div>
        );
      case 'computing':
        return (
          <div className="flex items-center justify-center gap-3 font-mono font-bold text-sky-700 text-xs tracking-wider">
            <span>&lt;/&gt;</span>
            <span className="flex h-5 w-5 items-center justify-center rounded bg-sky-900 text-white text-[10px]">
              &lt;&gt;
            </span>
            <span>&gt;_</span>
          </div>
        );
      case 'uzbek':
      default:
        return (
          <div className="flex items-center justify-center gap-3.5 text-purple-900">
            <Feather className="h-4 w-4 text-amber-600" />
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-900 text-white text-[10px]">
              ✍
            </span>
            <BookOpen className="h-4 w-4 text-amber-600" />
          </div>
        );
    }
  };

  // Render subject-specific center stamp / medallion icon
  const renderStampIcon = () => {
    switch (currentSubjectId) {
      case 'math':
        return <Award className="h-7 w-7 text-white" aria-hidden="true" />;
      case 'english':
        return <Sparkles className="h-7 w-7 text-white" aria-hidden="true" />;
      case 'history':
        return <Scroll className="h-7 w-7 text-amber-100" aria-hidden="true" />;
      case 'science':
        return <FlaskConical className="h-7 w-7 text-white" aria-hidden="true" />;
      case 'computing':
        return <ShieldCheck className="h-7 w-7 text-white" aria-hidden="true" />;
      case 'uzbek':
      default:
        return <BookOpen className="h-7 w-7 text-white" aria-hidden="true" />;
    }
  };

  // Render subject-specific corner ornaments (SVG vectors matching PDF)
  const renderCorners = () => {
    switch (currentSubjectId) {
      case 'math':
        return (
          <>
            <svg className="absolute left-3 top-3 h-10 w-10 pointer-events-none text-blue-900" viewBox="0 0 40 40" fill="none">
              <path d="M4 36V6a2 2 0 0 1 2-2h30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M10 24V10h14" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="10" cy="10" r="2.5" fill="#d97706" />
            </svg>
            <svg className="absolute right-3 top-3 h-10 w-10 pointer-events-none text-blue-900" viewBox="0 0 40 40" fill="none">
              <path d="M36 36V6a2 2 0 0 0-2-2H4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M30 24V10H16" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="30" cy="10" r="2.5" fill="#d97706" />
            </svg>
            <svg className="absolute left-3 bottom-3 h-10 w-10 pointer-events-none text-blue-900" viewBox="0 0 40 40" fill="none">
              <path d="M4 4v30a2 2 0 0 0 2 2h30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M10 16v14h14" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="10" cy="30" r="2.5" fill="#d97706" />
            </svg>
            <svg className="absolute right-3 bottom-3 h-10 w-10 pointer-events-none text-blue-900" viewBox="0 0 40 40" fill="none">
              <path d="M36 4v30a2 2 0 0 1-2 2H4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M30 16v14H16" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="30" cy="30" r="2.5" fill="#d97706" />
            </svg>
          </>
        );

      case 'english':
        return (
          <>
            <svg className="absolute left-3 top-3 h-12 w-12 pointer-events-none text-rose-950" viewBox="0 0 48 48" fill="none">
              <path d="M6 38 C 6 16, 16 6, 38 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="20" r="2" fill="#be123c" />
              <circle cx="20" cy="12" r="2" fill="#be123c" />
              <circle cx="7" cy="38" r="2.5" fill="currentColor" />
              <circle cx="38" cy="7" r="2.5" fill="currentColor" />
            </svg>
            <svg className="absolute right-3 top-3 h-12 w-12 pointer-events-none text-rose-950" viewBox="0 0 48 48" fill="none">
              <path d="M42 38 C 42 16, 32 6, 10 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="36" cy="20" r="2" fill="#be123c" />
              <circle cx="28" cy="12" r="2" fill="#be123c" />
              <circle cx="41" cy="38" r="2.5" fill="currentColor" />
              <circle cx="10" cy="7" r="2.5" fill="currentColor" />
            </svg>
            <svg className="absolute left-3 bottom-3 h-12 w-12 pointer-events-none text-rose-950" viewBox="0 0 48 48" fill="none">
              <path d="M6 10 C 6 32, 16 42, 38 42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="28" r="2" fill="#be123c" />
              <circle cx="20" cy="36" r="2" fill="#be123c" />
              <circle cx="7" cy="10" r="2.5" fill="currentColor" />
              <circle cx="38" cy="41" r="2.5" fill="currentColor" />
            </svg>
            <svg className="absolute right-3 bottom-3 h-12 w-12 pointer-events-none text-rose-950" viewBox="0 0 48 48" fill="none">
              <path d="M42 10 C 42 32, 32 42, 10 42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="36" cy="28" r="2" fill="#be123c" />
              <circle cx="28" cy="36" r="2" fill="#be123c" />
              <circle cx="41" cy="10" r="2.5" fill="currentColor" />
              <circle cx="10" cy="41" r="2.5" fill="currentColor" />
            </svg>
          </>
        );

      case 'history':
        return (
          <>
            <svg className="absolute left-3.5 top-3.5 h-11 w-11 pointer-events-none" viewBox="0 0 44 44" fill="none">
              <rect x="4" y="4" width="22" height="22" stroke="#78350f" strokeWidth="1.5" />
              <rect x="12" y="12" width="22" height="22" stroke="#0d9488" strokeWidth="1.5" />
              <polygon points="15,4 26,15 15,26 4,15" fill="#78350f" fillOpacity="0.2" />
            </svg>
            <svg className="absolute right-3.5 top-3.5 h-11 w-11 pointer-events-none" viewBox="0 0 44 44" fill="none">
              <rect x="18" y="4" width="22" height="22" stroke="#78350f" strokeWidth="1.5" />
              <rect x="10" y="12" width="22" height="22" stroke="#0d9488" strokeWidth="1.5" />
              <polygon points="29,4 40,15 29,26 18,15" fill="#78350f" fillOpacity="0.2" />
            </svg>
            <svg className="absolute left-3.5 bottom-3.5 h-11 w-11 pointer-events-none" viewBox="0 0 44 44" fill="none">
              <rect x="4" y="18" width="22" height="22" stroke="#78350f" strokeWidth="1.5" />
              <rect x="12" y="10" width="22" height="22" stroke="#0d9488" strokeWidth="1.5" />
              <polygon points="15,18 26,29 15,40 4,29" fill="#78350f" fillOpacity="0.2" />
            </svg>
            <svg className="absolute right-3.5 bottom-3.5 h-11 w-11 pointer-events-none" viewBox="0 0 44 44" fill="none">
              <rect x="18" y="18" width="22" height="22" stroke="#78350f" strokeWidth="1.5" />
              <rect x="10" y="10" width="22" height="22" stroke="#0d9488" strokeWidth="1.5" />
              <polygon points="29,18 40,29 29,40 18,29" fill="#78350f" fillOpacity="0.2" />
            </svg>
          </>
        );

      case 'science':
        return (
          <>
            <svg className="absolute left-3.5 top-3.5 h-12 w-12 pointer-events-none text-emerald-800" viewBox="0 0 48 48" fill="none">
              <polygon points="14,4 26,4 32,14 26,24 14,24 8,14" stroke="currentColor" strokeWidth="1.5" />
              <polygon points="26,18 36,18 41,27 36,36 26,36 21,27" stroke="#10b981" strokeWidth="1.5" />
              <circle cx="8" cy="14" r="2.5" fill="currentColor" />
              <circle cx="32" cy="14" r="2" fill="#10b981" />
              <circle cx="41" cy="27" r="2.5" fill="#10b981" />
            </svg>
            <svg className="absolute right-3.5 top-3.5 h-12 w-12 pointer-events-none text-emerald-800" viewBox="0 0 48 48" fill="none">
              <polygon points="34,4 22,4 16,14 22,24 34,24 40,14" stroke="currentColor" strokeWidth="1.5" />
              <polygon points="22,18 12,18 7,27 12,36 22,36 27,27" stroke="#10b981" strokeWidth="1.5" />
              <circle cx="40" cy="14" r="2.5" fill="currentColor" />
              <circle cx="16" cy="14" r="2" fill="#10b981" />
              <circle cx="7" cy="27" r="2.5" fill="#10b981" />
            </svg>
            <svg className="absolute left-3.5 bottom-3.5 h-12 w-12 pointer-events-none text-emerald-800" viewBox="0 0 48 48" fill="none">
              <polygon points="14,44 26,44 32,34 26,24 14,24 8,34" stroke="currentColor" strokeWidth="1.5" />
              <polygon points="26,30 36,30 41,21 36,12 26,12 21,21" stroke="#10b981" strokeWidth="1.5" />
              <circle cx="8" cy="34" r="2.5" fill="currentColor" />
              <circle cx="41" cy="21" r="2.5" fill="#10b981" />
            </svg>
            <svg className="absolute right-3.5 bottom-3.5 h-12 w-12 pointer-events-none text-emerald-800" viewBox="0 0 48 48" fill="none">
              <polygon points="34,44 22,44 16,34 22,24 34,24 40,34" stroke="currentColor" strokeWidth="1.5" />
              <polygon points="22,30 12,30 7,21 12,12 22,12 27,21" stroke="#10b981" strokeWidth="1.5" />
              <circle cx="40" cy="34" r="2.5" fill="currentColor" />
              <circle cx="7" cy="21" r="2.5" fill="#10b981" />
            </svg>
          </>
        );

      case 'computing':
        return (
          <>
            <svg className="absolute left-3 top-3 h-12 w-12 pointer-events-none text-sky-700" viewBox="0 0 48 48" fill="none">
              <path d="M4 40V12h12v-8h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="36" cy="4" r="2.5" fill="#0284c7" />
              <circle cx="4" cy="40" r="2.5" fill="#0284c7" />
              <path d="M12 24h12v12h12" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="36" cy="36" r="2" fill="currentColor" />
            </svg>
            <svg className="absolute right-3 top-3 h-12 w-12 pointer-events-none text-sky-700" viewBox="0 0 48 48" fill="none">
              <path d="M44 40V12h-12v-8h-16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="4" r="2.5" fill="#0284c7" />
              <circle cx="44" cy="40" r="2.5" fill="#0284c7" />
              <path d="M36 24h-12v12h-12" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="12" cy="36" r="2" fill="currentColor" />
            </svg>
            <svg className="absolute left-3 bottom-3 h-12 w-12 pointer-events-none text-sky-700" viewBox="0 0 48 48" fill="none">
              <path d="M4 8v28h12v8h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="36" cy="44" r="2.5" fill="#0284c7" />
              <circle cx="4" cy="8" r="2.5" fill="#0284c7" />
            </svg>
            <svg className="absolute right-3 bottom-3 h-12 w-12 pointer-events-none text-sky-700" viewBox="0 0 48 48" fill="none">
              <path d="M44 8v28h-12v8h-16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="44" r="2.5" fill="#0284c7" />
              <circle cx="44" cy="8" r="2.5" fill="#0284c7" />
            </svg>
          </>
        );

      case 'uzbek':
      default:
        return (
          <>
            <svg className="absolute left-3 top-3 h-12 w-12 pointer-events-none text-purple-950" viewBox="0 0 48 48" fill="none">
              <path d="M6 38 C 6 12, 12 6, 38 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 28 C 12 16, 16 12, 28 12" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="38" cy="6" r="2.5" fill="#d97706" />
              <circle cx="6" cy="38" r="2.5" fill="#d97706" />
            </svg>
            <svg className="absolute right-3 top-3 h-12 w-12 pointer-events-none text-purple-950" viewBox="0 0 48 48" fill="none">
              <path d="M42 38 C 42 12, 36 6, 10 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M36 28 C 36 16, 32 12, 20 12" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="10" cy="6" r="2.5" fill="#d97706" />
              <circle cx="42" cy="38" r="2.5" fill="#d97706" />
            </svg>
            <svg className="absolute left-3 bottom-3 h-12 w-12 pointer-events-none text-purple-950" viewBox="0 0 48 48" fill="none">
              <path d="M6 10 C 6 36, 12 42, 38 42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="38" cy="42" r="2.5" fill="#d97706" />
              <circle cx="6" cy="10" r="2.5" fill="#d97706" />
            </svg>
            <svg className="absolute right-3 bottom-3 h-12 w-12 pointer-events-none text-purple-950" viewBox="0 0 48 48" fill="none">
              <path d="M42 10 C 42 36, 36 42, 10 42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="10" cy="42" r="2.5" fill="#d97706" />
              <circle cx="42" cy="10" r="2.5" fill="#d97706" />
            </svg>
          </>
        );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6 overflow-y-auto backdrop-blur-sm"
    >
      <div className="relative w-full max-w-4xl flex flex-col items-center">
        {/* Top Control Bar */}
        <div className="w-full mb-3 flex flex-wrap items-center justify-between gap-3 bg-slate-900/95 text-white px-4 py-2.5 rounded-2xl border border-slate-700/80 shadow-xl">
          {/* Locked Subject Info Badge (Only displays the earned subject) */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-inner">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {isUz ? 'Sertifikat fani' : 'Certificate subject'}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-amber-300">
                  {pickText(subject.title, certLang)}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  • {score}/{total} ({isUz ? `${grade}-baho` : `Grade ${grade}`})
                </span>
              </div>
            </div>
          </div>

          {/* Language Toggle & Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* EN / UZ Switcher */}
            <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
              <button
                type="button"
                onClick={() => setCertLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                  !isUz ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setCertLang('uz')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                  isUz ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                UZ
              </button>
            </div>

            {/* Replaced Print with Download Image */}
            <button
              type="button"
              onClick={handleDownloadImage}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md hover:from-emerald-500 hover:to-teal-500 active:scale-95 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{isUz ? 'Yuklanmoqda...' : 'Generating...'}</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>{isUz ? 'Rasmni yuklab olish' : 'Download Image'}</span>
                </>
              )}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={isUz ? 'Yopish' : 'Close'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {downloadError && (
          <div className="w-full mb-3 rounded-lg bg-rose-900/40 border border-rose-500/50 p-2.5 text-xs text-rose-200 text-center">
            {downloadError}
          </div>
        )}

        {/* Certificate Card Container (Target for high-res PNG export) */}
        <div
          id="certificate-render-card"
          style={{ backgroundColor: tpl.bgColor }}
          className="relative w-full min-h-[360px] sm:aspect-[16/9.5] rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-2xl border-4 sm:border-8 border-slate-900/10 flex flex-col justify-between text-center overflow-hidden"
        >
          {/* Outer Border with rounded corners */}
          <div
            className="absolute inset-3 sm:inset-5 rounded-xl sm:rounded-2xl border-2 pointer-events-none"
            style={{ borderColor: tpl.primaryColor }}
          />

          {/* Inner Dashed Border */}
          <div
            className="absolute inset-5 sm:inset-7 rounded-lg sm:rounded-xl border border-dashed pointer-events-none opacity-80"
            style={{ borderColor: tpl.accentColor }}
          />

          {/* Subject Corner Ornaments */}
          {renderCorners()}

          {/* Side Center Bracket Anchors */}
          <div
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-2 h-16 rounded-full opacity-60 pointer-events-none"
            style={{ backgroundColor: tpl.accentColor }}
          />
          <div
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-2 h-16 rounded-full opacity-60 pointer-events-none"
            style={{ backgroundColor: tpl.accentColor }}
          />

          {/* TOP SECTION: Department & Header Badge */}
          <div className="relative z-10 pt-1 sm:pt-2">
            <div className="flex items-center justify-center gap-3 mb-1.5">
              <span className="h-px w-12 sm:w-20 opacity-40" style={{ backgroundColor: tpl.primaryColor }} />
              {renderHeaderBadge()}
              <span className="h-px w-12 sm:w-20 opacity-40" style={{ backgroundColor: tpl.primaryColor }} />
            </div>

            <p
              className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em]"
              style={{ color: tpl.accentColor }}
            >
              {deptText}
            </p>

            <h1
              className="font-serif text-2xl sm:text-4xl md:text-5xl font-black tracking-tight mt-1 sm:mt-1.5"
              style={{ color: tpl.primaryColor }}
            >
              {titleText}
            </h1>
          </div>

          {/* CENTER SECTION: Recipient, Citation & Result */}
          <div className="relative z-10 my-auto py-2 sm:py-3">
            <p className="font-serif italic text-xs sm:text-sm text-slate-600 mb-1.5 sm:mb-2">
              {subtitleText}
            </p>

            {/* Recipient Full Name */}
            <div className="relative inline-block max-w-full px-4 sm:px-8">
              <h2
                className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight truncate py-1"
                style={{ color: tpl.primaryColor }}
              >
                {studentName || (isUz ? 'Muhtaram O‘quvchi' : 'Honored Student')}
              </h2>
            </div>

            {/* Mini Rosette Divider */}
            <div className="flex items-center justify-center gap-1.5 my-1.5 sm:my-2.5 text-amber-500">
              <span className="text-[10px]">★</span>
              <span className="text-xs">★</span>
              <span className="text-[10px]">★</span>
            </div>

            {/* Citation Statement */}
            <p className="max-w-xl mx-auto text-xs sm:text-sm text-slate-700 leading-relaxed px-4">
              {citationText}
            </p>

            {/* Score & Grade Result inside Certificate */}
            <div
              className="mt-2.5 sm:mt-3.5 inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 rounded-xl border px-3.5 py-1.5 sm:px-5 sm:py-2"
              style={{
                backgroundColor: tpl.iconBg,
                borderColor: tpl.iconBorder,
              }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {isUz ? 'Natija:' : 'Score:'}
                </span>
                <span
                  className="font-mono-num text-xs sm:text-sm font-extrabold"
                  style={{ color: tpl.primaryColor }}
                >
                  {score} / {total} ({percentage}%)
                </span>
              </div>
              <span className="h-3.5 w-px opacity-30" style={{ backgroundColor: tpl.primaryColor }} />
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {isUz ? 'Baho:' : 'Grade:'}
                </span>
                <span
                  className="text-xs sm:text-sm font-extrabold"
                  style={{ color: tpl.accentColor }}
                >
                  {isUz ? `${grade}-baho` : `Grade ${grade}`}
                </span>
              </div>
            </div>
          </div>

          {/* BOTTOM SECTION: Date, Center Medallion Stamp, and Instructor Signature */}
          <div className="relative z-10 grid grid-cols-3 items-end pb-2 sm:pb-4 px-2 sm:px-6">
            {/* Left: Date */}
            <div className="text-left">
              <div className="font-semibold text-xs sm:text-sm text-slate-800 pb-1 border-b-2 border-slate-700 w-28 sm:w-44">
                {dateStr}
              </div>
              <p className="text-[10px] sm:text-xs font-medium text-slate-500 pt-1">
                {isUz ? 'Sana' : 'Date'}
              </p>
            </div>

            {/* Center: Medallion Stamp */}
            <div className="flex flex-col items-center justify-center -mb-2 sm:-mb-3">
              <div
                className="relative flex h-14 w-14 sm:h-20 sm:w-20 items-center justify-center rounded-full shadow-lg border-2 border-dashed border-amber-300"
                style={{ backgroundColor: tpl.stampBg }}
              >
                {renderStampIcon()}
                <div className="absolute inset-1 rounded-full border border-white/20 pointer-events-none" />
              </div>
              <div className="mt-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {isUz ? 'Rasmiy Muhr' : 'Official Seal'}
              </div>
            </div>

            {/* Right: Instructor / Signatory (Exact instructor name per subject) */}
            <div className="text-right flex flex-col items-end">
              <div className="font-serif font-bold text-xs sm:text-sm text-slate-900 pb-1 border-b-2 border-slate-700 w-36 sm:w-52 text-right truncate">
                {tpl.instructorName}
              </div>
              <p className="text-[10px] sm:text-xs font-medium text-slate-500 pt-1">
                {instructorRoleText}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Helper text */}
        <p className="mt-3 text-center text-xs text-slate-400">
          {isUz
            ? 'Ushbu sertifikat rasmiy Davlat ta’lim standarti ChSB tayyorgarligi natijasi bo‘yicha taqdim etiladi.'
            : 'This certificate is issued based on national educational standard ChSB assessment results.'}
        </p>
      </div>
    </div>
  );
}
