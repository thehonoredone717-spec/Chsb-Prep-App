import { AttemptRecord, SUBJECTS } from '../data/subjects';
import { SubjectId, UILanguage } from '../types/quiz';
import {
  BannerArtMotif,
  EXTRA_STORE_BANNERS,
  EXTRA_STORE_FRAMES,
  EXTRA_STORE_TITLES,
  FrameOrnamentKind,
} from './storeCatalogExtra';

export type { BannerArtMotif, FrameOrnamentKind };
export type StoreTier = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface StoreTitleItem {
  id: string;
  category: 'title';
  tier: StoreTier;
  price: number;
  isExclusive?: boolean;
  label: { uz: string; en: string };
  description: { uz: string; en: string };
  textClass: string;
  accentColor: string;
}

export const EGOIST_TITLE_ID = 'title_egoist';
const EGOIST_OWNER_EMAIL = 'ibrohimbekxujanazarov@gmail.com';
const EGOIST_OWNER_UID = 'student_ibrohimbek_profile';
const EGOIST_PARTNER_USERNAME = 'jaxongirazamatov150';

export interface StoreTitleAccessSubject {
  uid?: string | null;
  email?: string | null;
  username?: string | null;
  displayName?: string | null;
}

export function canAccessStoreTitle(
  item: StoreTitleItem,
  subject?: StoreTitleAccessSubject | null
): boolean {
  if (!item.isExclusive && item.id !== EGOIST_TITLE_ID) return true;
  if (!subject) return false;
  const email = (subject.email || '').trim().toLowerCase();
  const uid = (subject.uid || '').trim();
  const username = (subject.username || '').trim().toLowerCase();
  return (
    email === EGOIST_OWNER_EMAIL ||
    uid === EGOIST_OWNER_UID ||
    username === EGOIST_PARTNER_USERNAME
  );
}

export function getVisibleStoreTitles(
  subject?: StoreTitleAccessSubject | null
): StoreTitleItem[] {
  return STORE_TITLES.filter((item) => canAccessStoreTitle(item, subject));
}

export interface StoreFrameItem {
  id: string;
  category: 'frame';
  tier: StoreTier;
  price: number;
  label: { uz: string; en: string };
  description: { uz: string; en: string };
  ringClass: string;
  outerGlowClass: string;
  innerBgClass: string;
  hasCrown?: boolean;
  isAnimated?: boolean;
  ornament?: FrameOrnamentKind;
}

export interface StoreBannerItem {
  id: string;
  category: 'banner';
  tier: StoreTier;
  price: number;
  requiresBothBanners?: string[];
  label: { uz: string; en: string };
  description: { uz: string; en: string };
  bgClass: string;
  accentGlowClass?: string;
  patternKind?: 'grid' | 'waves' | 'stars' | 'mosaic' | 'horizon';
  artMotif?: BannerArtMotif;
  accentHex?: string;
}

export interface SubjectLeaderboardStat {
  xp: number;
  bestPct: number;
  avgPct: number;
  testsCount: number;
  gradeFiveCount: number;
}

export interface UserCosmetics {
  uid: string;
  ownedTitles: string[];
  ownedFrames: string[];
  ownedBanners: string[];
  equippedTitle: string;
  equippedFrame: string;
  equippedBanner: string;
  spentXp: number;
  totalXp?: number;
  purchasedXp?: number;
  subjectStats?: Partial<Record<SubjectId, SubjectLeaderboardStat>>;
}

export const TELEGRAM_STARS_RECIPIENT = '@Mr_Gojo';
export const TELEGRAM_STARS_URL = 'https://t.me/Mr_Gojo';
export const XP_TOPUP_CARD_NUMBER = '9860 1201 4018 9370';
export const XP_TOPUP_RECEIVER_NAME = "G'iyos Qalandarov";
export const PAYME_TRANSFER_URL = 'https://payme.uz/home/transfer';
export const CLICK_TRANSFER_URL = 'https://my.click.uz/';

export interface XpPackageItem {
  id: string;
  xpAmount: 1500 | 4000 | 10000 | 75000;
  stars: 25 | 50 | 100 | 500;
  priceSum: 25 | 50 | 100 | 500;
  badge?: { uz: string; en: string };
  discountPct?: number;
}

export function formatStars(amount: number): string {
  return `⭐ ${amount.toLocaleString('en-US')} Stars`;
}

export const XP_PACKAGES: XpPackageItem[] = [
  {
    id: 'xp_1500',
    xpAmount: 1500,
    stars: 25,
    priceSum: 25,
  },
  {
    id: 'xp_4000',
    xpAmount: 4000,
    stars: 50,
    priceSum: 50,
    discountPct: 20,
  },
  {
    id: 'xp_10000',
    xpAmount: 10000,
    stars: 100,
    priceSum: 100,
    badge: { uz: 'Ommabop', en: 'Popular' },
    discountPct: 35,
  },
  {
    id: 'xp_75000',
    xpAmount: 75000,
    stars: 500,
    priceSum: 500,
    badge: { uz: 'Eng katta paket', en: 'Best Value' },
    discountPct: 60,
  },
];

export type XpOrderStatus = 'pending' | 'approved' | 'rejected';

export interface XpOrderRecord {
  id: string;
  userId: string;
  username: string;
  userName: string;
  xpAmount: number;
  priceSum: number;
  stars?: number;
  cardTarget: string;
  payerName: string;
  telegramUsername?: string;
  cardLast4?: string;
  note?: string;
  receiptUrl?: string;
  paymentMethod?: 'telegram_stars' | 'payme' | 'click';
  status: XpOrderStatus;
  adminNote?: string;
  reviewedByUid?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export const EMPTY_USER_COSMETICS: UserCosmetics = {
  uid: '',
  ownedTitles: [],
  ownedFrames: [],
  ownedBanners: [],
  equippedTitle: '',
  equippedFrame: '',
  equippedBanner: '',
  spentXp: 0,
  totalXp: 0,
  purchasedXp: 0,
  subjectStats: {},
};

export const STORE_TIER_META: Record<
  StoreTier,
  { labelUz: string; labelEn: string; textClass: string; accentClass: string }
> = {
  common: {
    labelUz: 'Oddiy · 1-daraja',
    labelEn: 'Common · Tier 1',
    textClass: 'text-emerald-700',
    accentClass: 'bg-emerald-600',
  },
  rare: {
    labelUz: 'Noyob · 2-daraja',
    labelEn: 'Rare · Tier 2',
    textClass: 'text-sky-700',
    accentClass: 'bg-sky-600',
  },
  epic: {
    labelUz: 'Epik · 3-daraja',
    labelEn: 'Epic · Tier 3',
    textClass: 'text-indigo-700',
    accentClass: 'bg-indigo-600',
  },
  legendary: {
    labelUz: 'Afsonaviy · 4-daraja',
    labelEn: 'Legendary · Tier 4',
    textClass: 'text-amber-700',
    accentClass: 'bg-amber-600',
  },
  mythic: {
    labelUz: 'Mifik · 5-daraja',
    labelEn: 'Mythic · Tier 5',
    textClass: 'text-rose-700',
    accentClass: 'bg-rose-600',
  },
};

export const STORE_TITLES: StoreTitleItem[] = [
  {
    id: 'title_scholar',
    category: 'title',
    tier: 'common',
    price: 1200,
    label: { uz: '7-Sinf Bilimdoni', en: 'Grade 7 Scholar' },
    description: {
      uz: 'Ilk yutuqlarga erishgan o‘quvchilar uchun asosiy faxriy titul.',
      en: 'Classic academic title for students beginning their ChSB journey.',
    },
    textClass: 'text-teal-700 font-bold',
    accentColor: '#0f766e',
  },
  {
    id: 'title_blitz_runner',
    category: 'title',
    tier: 'rare',
    price: 2500,
    label: { uz: 'Tezkor Zehn', en: 'Blitz Sprinter' },
    description: {
      uz: '60 soniyalik tezkor savol-javob ustasi.',
      en: 'Awarded to sharp thinkers who conquer rapid-fire Blitz rounds.',
    },
    textClass: 'text-emerald-700 font-bold',
    accentColor: '#047857',
  },
  {
    id: 'title_polymath',
    category: 'title',
    tier: 'rare',
    price: 4500,
    label: { uz: 'Fan Ustasi', en: 'Subject Polymath' },
    description: {
      uz: 'Matematika, Science va Informatika bo‘yicha kuchli tayyorgarlik belgisi.',
      en: 'Marks balanced mastery across STEM and humanities subjects.',
    },
    textClass: 'text-sky-700 font-extrabold',
    accentColor: '#0369a1',
  },
  {
    id: 'title_strategist',
    category: 'title',
    tier: 'epic',
    price: 7500,
    label: { uz: 'ChSB Strategi', en: 'ChSB Strategist' },
    description: {
      uz: 'Har bir imtihon variantiga puxta reja bilan kiruvchi bilimdon.',
      en: 'For disciplined learners who approach every ChSB variant strategically.',
    },
    textClass: 'text-indigo-700 font-extrabold',
    accentColor: '#4338ca',
  },
  {
    id: 'title_olympian',
    category: 'title',
    tier: 'epic',
    price: 11000,
    label: { uz: 'Olimpiada Chempioni', en: 'Olympiad Champion' },
    description: {
      uz: 'Yuqori ball va tezkor fikrlash bilan ajralib turadigan yetakchi.',
      en: 'High-tier distinction for consistent top-percentile exam scores.',
    },
    textClass: 'text-amber-700 font-extrabold',
    accentColor: '#b45309',
  },
  {
    id: 'title_prodigy',
    category: 'title',
    tier: 'legendary',
    price: 16000,
    label: { uz: 'Akademik Vunderkind', en: 'Academic Prodigy' },
    description: {
      uz: 'Oltin darajadagi elita o‘quvchi tituli.',
      en: 'Prestigious gold-tier academic title reserved for standout scholars.',
    },
    textClass: 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 bg-clip-text text-transparent font-extrabold',
    accentColor: '#d97706',
  },
  {
    id: 'title_grand_sage',
    category: 'title',
    tier: 'legendary',
    price: 22000,
    label: { uz: 'Buyuk Alloma', en: 'Grand Sage' },
    description: {
      uz: 'Barcha fanlardan 5 baho sari intiluvchi ustozona maqom.',
      en: 'Royal crimson-gold title symbolizing elite command of ChSB Prep subjects.',
    },
    textClass: 'bg-gradient-to-r from-rose-700 via-amber-600 to-rose-700 bg-clip-text text-transparent font-extrabold',
    accentColor: '#be123c',
  },
  {
    id: 'title_mythic_legend',
    category: 'title',
    tier: 'mythic',
    price: 30000,
    label: { uz: 'ChSB Afsonasi', en: 'ChSB Mythic Legend' },
    description: {
      uz: 'Platformadagi eng noyob va qimmat mifik titul — haqiqiy rekordchilar uchun.',
      en: 'The rarest Mythic prestige title in the entire ChSB Prep arena.',
    },
    textClass: 'store-mythic-text font-extrabold',
    accentColor: '#9f1239',
  },
  {
    id: 'title_math_wizard',
    category: 'title',
    tier: 'epic',
    price: 9000,
    label: { uz: 'Matematika Afsungari', en: 'Math Wizard' },
    description: {
      uz: 'Algebra va Geometriya masalalarini chaqmoqdek yechuvchi bilimdon.',
      en: 'Master of algebra and geometric problem solving.',
    },
    textClass: 'text-teal-800 font-extrabold',
    accentColor: '#0f766e',
  },
  {
    id: 'title_history_historian',
    category: 'title',
    tier: 'epic',
    price: 9500,
    label: { uz: 'Tarix Bilimdoni', en: 'Master Historian' },
    description: {
      uz: 'Buyuk sarkardalar va jahon tarixi sanalarini mukammal biluvchi.',
      en: 'Expert in world history and historical epochs.',
    },
    textClass: 'text-amber-800 font-extrabold',
    accentColor: '#b45309',
  },
  {
    id: 'title_science_chemist',
    category: 'title',
    tier: 'epic',
    price: 10000,
    label: { uz: 'Science Laboranti', en: 'Science Expert' },
    description: {
      uz: 'Fizika, Biologiya va Tabiiy fanlar laboratoriya ustasi.',
      en: 'Master of physics, biology, and natural sciences.',
    },
    textClass: 'text-emerald-800 font-extrabold',
    accentColor: '#047857',
  },
  {
    id: 'title_computing_coder',
    category: 'title',
    tier: 'legendary',
    price: 18000,
    label: { uz: 'Informatika Daho', en: 'Computing Pro' },
    description: {
      uz: 'Algoritmlar va Python dasturlash tili mutaxassisi.',
      en: 'Expert programmer and algorithmic problem solver.',
    },
    textClass: 'text-cyan-800 font-extrabold',
    accentColor: '#0891b2',
  },
  {
    id: 'title_english_polyglot',
    category: 'title',
    tier: 'legendary',
    price: 19000,
    label: { uz: 'Ingliz tili Poliglot', en: 'English Polyglot' },
    description: {
      uz: 'Grammatika va lug‘at boyligi bo‘yicha eng yuqori natijali o‘quvchi.',
      en: 'Mastery of English grammar, vocabulary, and reading comprehension.',
    },
    textClass: 'text-indigo-800 font-extrabold',
    accentColor: '#4f46e5',
  },
  {
    id: 'title_uzbek_poet',
    category: 'title',
    tier: 'mythic',
    price: 35000,
    label: { uz: 'Ona Tili Adibi', en: 'Uzbek Literature Laureate' },
    description: {
      uz: 'Ona tili va mumtoz adabiyotimiz bilimdoni, eng oliy adabiy unvon.',
      en: 'Supreme laureate in Uzbek language and classical literature.',
    },
    textClass: 'store-mythic-text font-extrabold',
    accentColor: '#be123c',
  },
  {
    id: 'title_supreme_archmage',
    category: 'title',
    tier: 'mythic',
    price: 50000,
    label: { uz: 'Oliy Bilim Sirlari Hukmdori', en: 'Supreme Archmage of Knowledge' },
    description: {
      uz: 'Barcha 6 ta fanni mukammal egallagan yakkayu yagona oliy unvon.',
      en: 'The ultimate transcendent title for absolute mastery across all subjects.',
    },
    textClass: 'store-mythic-text font-extrabold animate-pulse',
    accentColor: '#881337',
  },
  {
    id: 'title_galaxy_sage',
    category: 'title',
    tier: 'mythic',
    price: 75000,
    label: { uz: 'Koinot Dahosi', en: 'Galaxy Sage' },
    description: {
      uz: 'ChSB platformasining barcha chempionlaridan ustun turuvchi koinot darajasidagi daho.',
      en: 'Intergalactic tier intelligence title for the apex scholar.',
    },
    textClass: 'store-mythic-text font-extrabold',
    accentColor: '#4c0519',
  },
  {
    id: 'title_physics_master',
    category: 'title',
    tier: 'epic',
    price: 10500,
    label: { uz: 'Fizika Ustasi', en: 'Physics Master' },
    description: {
      uz: 'Mexnika, elektr va issiqlik qonunlarini mukammal egallagan o‘quvchi.',
      en: 'Master of mechanics, electricity, and thermodynamics.',
    },
    textClass: 'text-teal-900 font-extrabold',
    accentColor: '#0f766e',
  },
  {
    id: 'title_biology_expert',
    category: 'title',
    tier: 'epic',
    price: 11000,
    label: { uz: 'Biologiya Eksperti', en: 'Biology Expert' },
    description: {
      uz: 'Tirik organizmlar olami va tabiat sirlari bilimdoni.',
      en: 'Expert in living systems, botany, and zoology.',
    },
    textClass: 'text-emerald-900 font-extrabold',
    accentColor: '#047857',
  },
  {
    id: 'title_geography_explorer',
    category: 'title',
    tier: 'rare',
    price: 6000,
    label: { uz: 'Geografiya Izlanuvchisi', en: 'Geography Explorer' },
    description: {
      uz: 'Materiklar, okeanlar va xarita sirlarini mukammal biluvchi.',
      en: 'Cartography and earth sciences explorer.',
    },
    textClass: 'text-sky-900 font-extrabold',
    accentColor: '#0369a1',
  },
  {
    id: 'title_literature_critic',
    category: 'title',
    tier: 'legendary',
    price: 21000,
    label: { uz: 'Adabiyot Tanqidchisi', en: 'Literature Critic' },
    description: {
      uz: 'Mumtoz va zamonaviy o‘zbek adabiyoti bilimdoni.',
      en: 'Expert analyst of classical and contemporary literature.',
    },
    textClass: 'text-rose-900 font-extrabold',
    accentColor: '#be123c',
  },
  {
    id: 'title_algebra_king',
    category: 'title',
    tier: 'legendary',
    price: 23000,
    label: { uz: 'Algebra Qiroli', en: 'Algebra King' },
    description: {
      uz: 'Tenglamalar va funksiyalar olamining hukmdori.',
      en: 'Supreme monarch of equations and algebraic formulas.',
    },
    textClass: 'text-indigo-900 font-extrabold',
    accentColor: '#4338ca',
  },
  {
    id: 'title_geometry_lord',
    category: 'title',
    tier: 'mythic',
    price: 45000,
    label: { uz: 'Geometriya Hukmdori', en: 'Geometry Lord' },
    description: {
      uz: 'Fazoviy shakllar va teoremalar dahosi.',
      en: 'Mythic master of spatial figures and geometric theorems.',
    },
    textClass: 'store-mythic-text font-extrabold',
    accentColor: '#881337',
  },
  {
    id: 'title_quantum_physicist',
    category: 'title',
    tier: 'legendary',
    price: 32000,
    label: { uz: 'Kvant Fizigi', en: 'Quantum Physicist' },
    description: {
      uz: 'Kvant mexanikasi va atom energiyasi tadqiqotchisi.',
      en: 'Master of quantum mechanics and subatomic physics.',
    },
    textClass: 'text-teal-900 font-extrabold',
    accentColor: '#0f766e',
  },
  {
    id: 'title_galactic_historian',
    category: 'title',
    tier: 'legendary',
    price: 33000,
    label: { uz: 'Galaktik Tarixchi', en: 'Galactic Historian' },
    description: {
      uz: 'Insoniyat tarixi va jahon sivilizatsiyalari bilimdoni.',
      en: 'Expert in global civilizations and historical epics.',
    },
    textClass: 'text-amber-900 font-extrabold',
    accentColor: '#b45309',
  },
  {
    id: 'title_ai_architect',
    category: 'title',
    tier: 'mythic',
    price: 55000,
    label: { uz: 'Sun’iy Intellekt Arxitektori', en: 'AI Architect' },
    description: {
      uz: 'Informatika va neyrotarmoqlar olamining oliy mutaxassisi.',
      en: 'Apex computing and algorithmic intelligence expert.',
    },
    textClass: 'store-mythic-text font-extrabold',
    accentColor: '#0891b2',
  },
  {
    id: 'title_linguistics_guru',
    category: 'title',
    tier: 'legendary',
    price: 34000,
    label: { uz: 'Lingvistika Guru', en: 'Linguistics Guru' },
    description: {
      uz: 'Ona tili va ingliz tili grammatikasining mukammal ustasi.',
      en: 'Supreme expert in language grammar and comparative literature.',
    },
    textClass: 'text-indigo-900 font-extrabold',
    accentColor: '#4f46e5',
  },
  {
    id: 'title_stellar_mathematician',
    category: 'title',
    tier: 'mythic',
    price: 60000,
    label: { uz: 'Yulduzli Matematik', en: 'Stellar Mathematician' },
    description: {
      uz: 'Matematik tahlil va kosmik hisob-kitoblar dahosi.',
      en: 'Mythic calculus and transcendental math master.',
    },
    textClass: 'store-mythic-text font-extrabold animate-pulse',
    accentColor: '#1d4ed8',
  },
  {
    id: 'title_eco_champion',
    category: 'title',
    tier: 'epic',
    price: 16000,
    label: { uz: 'Ekologiya Chempioni', en: 'Eco Champion' },
    description: {
      uz: 'Tabiiy fanlar va biosfera qonuniyatlari bilimdoni.',
      en: 'Master of environmental science and ecology.',
    },
    textClass: 'text-emerald-900 font-extrabold',
    accentColor: '#047857',
  },
  {
    id: 'title_supreme_scholar',
    category: 'title',
    tier: 'mythic',
    price: 70000,
    label: { uz: 'Oliy Akademik Hukmron', en: 'Supreme Academic Sovereign' },
    description: {
      uz: 'Barcha fanlar bo‘yicha eng yuksak ilmiy unvon.',
      en: 'The sovereign crown of academic excellence across all disciplines.',
    },
    textClass: 'store-mythic-text font-extrabold',
    accentColor: '#881337',
  },
  {
    id: 'title_cosmic_oracle',
    category: 'title',
    tier: 'mythic',
    price: 85000,
    label: { uz: 'Kosmik Orakul', en: 'Cosmic Oracle' },
    description: {
      uz: 'Koinot sirlarini ochuvchi afsonaviy donishmand.',
      en: 'Transcendent oracle of universal knowledge.',
    },
    textClass: 'store-mythic-text font-extrabold animate-pulse',
    accentColor: '#4c0519',
  },
  {
    id: 'title_eternal_sage',
    category: 'title',
    tier: 'mythic',
    price: 100000,
    label: { uz: 'Abadiy Alloma', en: 'Eternal Sage' },
    description: {
      uz: 'ChSB platformasining barcha zamonlardagi eng ulug‘ allomasi.',
      en: 'The eternal timeless sage of academic mastery.',
    },
    textClass: 'store-mythic-text font-extrabold animate-pulse',
    accentColor: '#701a75',
  },
  {
    id: 'title_apex_legend',
    category: 'title',
    tier: 'mythic',
    price: 125000,
    label: { uz: 'Cho‘qqi Afsonasi', en: 'Apex Legend' },
    description: {
      uz: 'Platformaning mutlaq cho‘qqisini zabt etgan yagona afsona.',
      en: 'The absolute apex legend at the summit of human achievement.',
    },
    textClass: 'store-mythic-text font-extrabold animate-bounce',
    accentColor: '#881337',
  },
  {
    id: 'title_egoist',
    category: 'title',
    tier: 'mythic',
    price: 150000,
    isExclusive: true,
    label: { uz: 'Egoist', en: 'Egoist' },
    description: {
      uz: 'Faqat @jaxongirazamatov150 va Ibrohim do‘koniga xos bo‘lgan mutlaq eksklyuziv mifik titul.',
      en: 'Ultra-exclusive mythic title reserved strictly for @jaxongirazamatov150 and Ibrohim.',
    },
    textClass:
      'bg-gradient-to-r from-rose-600 via-fuchsia-600 to-amber-500 bg-clip-text text-transparent font-black tracking-wide animate-pulse',
    accentColor: '#e11d48',
  },
  {
    id: 'title_jjk_sorcerer',
    category: 'title',
    tier: 'rare',
    price: 4800,
    label: { uz: 'Jujutsu Sehrgar', en: 'Jujutsu Sorcerer' },
    description: {
      uz: 'La’natli energiyani jilovlab, yovuz ruhlarga qarshi kurashuvchi sehrgar.',
      en: 'Disciplined sorcerer channeling cursed energy against dark spirits.',
    },
    textClass: 'text-indigo-700 font-bold',
    accentColor: '#4338ca',
  },
  {
    id: 'title_jjk_black_flash',
    category: 'title',
    tier: 'epic',
    price: 9000,
    label: { uz: 'Qora Chaqmoq', en: 'Black Flash' },
    description: {
      uz: 'Makonni bukuvchi va 2.5 darajali zarba beruvchi Qora Chaqmoq ustasi.',
      en: 'Spatial distortion strike unleashing cursed energy at an exponent of 2.5.',
    },
    textClass: 'text-rose-700 font-extrabold',
    accentColor: '#be123c',
  },
  {
    id: 'title_jjk_ten_shadows',
    category: 'title',
    tier: 'epic',
    price: 14500,
    label: { uz: 'O‘n Soya', en: 'Ten Shadows' },
    description: {
      uz: 'Qadimiy Zenin sulolasining sirli o‘n soya texnikasi vorisi.',
      en: 'Heir to the inherited shadow shikigami technique.',
    },
    textClass: 'text-slate-900 font-extrabold',
    accentColor: '#0f172a',
  },
  {
    id: 'title_jjk_cursed_speech',
    category: 'title',
    tier: 'epic',
    price: 17500,
    label: { uz: 'La’natli Nutq', en: 'Cursed Speech' },
    description: {
      uz: 'Har bir aytilgan so‘zi qonunga aylanadigan Inumaki uslubi.',
      en: 'Every spoken word carries absolute cursed command.',
    },
    textClass: 'text-violet-700 font-extrabold',
    accentColor: '#6d28d9',
  },
  {
    id: 'title_jjk_domain_master',
    category: 'title',
    tier: 'legendary',
    price: 28000,
    label: { uz: 'Hudud Kengaytirish', en: 'Domain Expansion' },
    description: {
      uz: 'O‘z hududini yoyib, har bir javobda kafolatlangan aniqlik qozonuvchi.',
      en: 'Manifests an innate domain where every strike is guaranteed to land.',
    },
    textClass:
      'bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 bg-clip-text text-transparent font-extrabold',
    accentColor: '#4f46e5',
  },
  {
    id: 'title_jjk_thunder_god',
    category: 'title',
    tier: 'legendary',
    price: 36000,
    label: { uz: 'Chaqmoq Xudosi', en: 'Mythical Beast Amber' },
    description: {
      uz: 'Yashin tezligida fikrlaydigan va elektr energiyasiga aylangan jangchi.',
      en: 'Blinding electric speed crackling with unstoppable cursed lightning.',
    },
    textClass:
      'bg-gradient-to-r from-violet-600 via-cyan-500 to-indigo-600 bg-clip-text text-transparent font-extrabold',
    accentColor: '#06b6d4',
  },
  {
    id: 'title_jjk_special_grade',
    category: 'title',
    tier: 'legendary',
    price: 45000,
    label: { uz: 'Maxsus Daraja', en: 'Special Grade' },
    description: {
      uz: 'Butun boshli hududlarni yakka o‘zi zabt eta oladigan eng oliy toifa.',
      en: 'An anomalous powerhouse standing above the entire grading hierarchy.',
    },
    textClass:
      'bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 bg-clip-text text-transparent font-extrabold',
    accentColor: '#dc2626',
  },
  {
    id: 'title_jjk_hollow_purple',
    category: 'title',
    tier: 'mythic',
    price: 65000,
    label: { uz: 'Bo‘shliq Binafsha', en: 'Hollow Purple' },
    description: {
      uz: 'Moviy va Qizil kuchlarni birlashtirib yo‘q qiluvchi xayoliy massa.',
      en: 'Imaginary mass born from colliding Blue attraction and Red repulsion.',
    },
    textClass:
      'bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent font-black animate-pulse',
    accentColor: '#9333ea',
  },
  {
    id: 'title_jjk_king_of_curses',
    category: 'title',
    tier: 'mythic',
    price: 95000,
    label: { uz: 'La’natlar Qiroli', en: 'King of Curses' },
    description: {
      uz: 'O‘tmish va hozirgi barcha la’natlar ustidan mutlaq hukmronlik qiluvchi.',
      en: 'Undisputed sovereign of curses wielding Malevolent Shrine.',
    },
    textClass:
      'bg-gradient-to-r from-red-700 via-rose-600 to-amber-500 bg-clip-text text-transparent font-black animate-pulse',
    accentColor: '#b91c1c',
  },
  {
    id: 'title_jjk_honored_one',
    category: 'title',
    tier: 'mythic',
    price: 135000,
    label: { uz: 'Ulug‘langan Zot', en: 'The Honored One' },
    description: {
      uz: 'Osmon va yer orasida yakka o‘zi eng yuksak maqomga erishgan zot.',
      en: 'Throughout heaven and earth, the sole honored wielder of Limitless.',
    },
    textClass:
      'bg-gradient-to-r from-sky-400 via-indigo-500 to-fuchsia-500 bg-clip-text text-transparent font-black tracking-wide animate-pulse',
    accentColor: '#0284c7',
  },
  {
    id: 'title_jjk_six_eyes',
    category: 'title',
    tier: 'mythic',
    price: 110000,
    label: { uz: 'Olti Ko‘z', en: 'Six Eyes' },
    description: {
      uz: 'Atom darajasidagi la’natli energiyani ko‘ruvchi afsonaviy olti ko‘z qobiliyati.',
      en: 'Perceiving cursed energy down to the atomic level with absolute precision.',
    },
    textClass:
      'bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-600 bg-clip-text text-transparent font-black animate-pulse',
    accentColor: '#0ea5e9',
  },
  {
    id: 'title_jjk_reverse_cursed',
    category: 'title',
    tier: 'legendary',
    price: 52000,
    label: { uz: 'Teskari La’nat Texnikasi', en: 'Reverse Cursed Technique' },
    description: {
      uz: 'Salbiy energiyani ijobiy energiya bilan ko‘paytirib, tanani to‘liq tiklovchi.',
      en: 'Multiplying negative energy to generate positive healing output.',
    },
    textClass:
      'bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 bg-clip-text text-transparent font-extrabold',
    accentColor: '#10b981',
  },
  {
    id: 'title_jjk_binding_vow',
    category: 'title',
    tier: 'legendary',
    price: 48000,
    label: { uz: 'Bitim Qasamyodi', en: 'Binding Vow' },
    description: {
      uz: 'O‘ziga cheklovlar qo‘yib, evaziga qudratli kuch qozonuvchi ustasi.',
      en: 'Sacrificing advantage to exponentially amplify cursed techniques.',
    },
    textClass:
      'bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 bg-clip-text text-transparent font-extrabold',
    accentColor: '#d97706',
  },
  {
    id: 'title_anime_hashira',
    category: 'title',
    tier: 'legendary',
    price: 42000,
    label: { uz: 'Ustun (Hashira)', en: 'Elite Pillar' },
    description: {
      uz: 'Qilichbozlikning eng yuksak cho‘qqisiga chiqqan nafas olish ustuni.',
      en: 'The absolute elite swordsman standing at the apex of breathing styles.',
    },
    textClass:
      'bg-gradient-to-r from-yellow-400 via-amber-500 to-rose-600 bg-clip-text text-transparent font-extrabold',
    accentColor: '#f59e0b',
  },
  {
    id: 'title_anime_monarch',
    category: 'title',
    tier: 'mythic',
    price: 125000,
    label: { uz: 'Soyalar Hukmdori', en: 'Shadow Monarch' },
    description: {
      uz: 'O‘lganlarni armiya sifatida qayta tiriltiruvchi mutlaq soyalar hukmdori.',
      en: 'Ruler of the dead commanding an endless shadow extraction army.',
    },
    textClass:
      'bg-gradient-to-r from-purple-600 via-indigo-700 to-black bg-clip-text text-transparent font-black animate-pulse',
    accentColor: '#7e22ce',
  },
  {
    id: 'title_academic_titan',
    category: 'title',
    tier: 'epic',
    price: 19500,
    label: { uz: 'Akademik Titan', en: 'Academic Titan' },
    description: {
      uz: 'Barcha test fanlarini temir intizom va yuqori ball bilan yenguvchi.',
      en: 'Titan-class academic powerhouse dominating every curriculum subject.',
    },
    textClass: 'text-teal-800 font-extrabold',
    accentColor: '#0f766e',
  },
  ...EXTRA_STORE_TITLES.map((item) => ({
    ...item,
    category: 'title' as const,
  })),
];

export const STORE_FRAMES: StoreFrameItem[] = [
  {
    id: 'frame_mint',
    category: 'frame',
    tier: 'common',
    price: 1800,
    label: { uz: 'Zumrad Halqa', en: 'Emerald Ring' },
    description: {
      uz: 'Toza zumrad rangli qo‘sh hoshiyali profil ramkasi.',
      en: 'Crisp emerald double-bevel border around your profile emblem.',
    },
    ringClass: 'bg-gradient-to-br from-emerald-400 to-teal-600',
    outerGlowClass: 'ring-1 ring-emerald-200',
    innerBgClass: 'bg-emerald-50 text-emerald-800',
  },
  {
    id: 'frame_cobalt',
    category: 'frame',
    tier: 'rare',
    price: 3500,
    label: { uz: 'Kobalt Qalqon', en: 'Cobalt Shield' },
    description: {
      uz: 'Chuqur ko‘k gradient va yorqin kumush hoshiyali ramka.',
      en: 'Deep cobalt-sapphire metallic rim with sharp contrast framing.',
    },
    ringClass: 'bg-gradient-to-br from-sky-400 via-blue-600 to-indigo-700',
    outerGlowClass: 'shadow-sm shadow-blue-500/25',
    innerBgClass: 'bg-sky-50 text-sky-900',
  },
  {
    id: 'frame_amethyst',
    category: 'frame',
    tier: 'rare',
    price: 5500,
    label: { uz: 'Ametist Prizma', en: 'Amethyst Prism' },
    description: {
      uz: 'Binafsha-indigo prizmatik nurli nafis profil ramkasi.',
      en: 'Violet-indigo prismatic border with subtle crystalline depth.',
    },
    ringClass: 'bg-gradient-to-tr from-indigo-500 via-violet-500 to-fuchsia-500',
    outerGlowClass: 'shadow-sm shadow-violet-500/30',
    innerBgClass: 'bg-violet-50 text-violet-900',
  },
  {
    id: 'frame_cyber_hex',
    category: 'frame',
    tier: 'epic',
    price: 8000,
    label: { uz: 'Raqamli Matritsa', en: 'Digital Matrix' },
    description: {
      uz: 'Aylanuvchi texnologik halqaga ega Informatika uslubidagi epik ramka.',
      en: 'Precision tech-halo frame with continuous rotational accent.',
    },
    ringClass: 'bg-gradient-to-tr from-teal-400 via-cyan-500 to-slate-800',
    outerGlowClass: 'shadow-md shadow-teal-500/30',
    innerBgClass: 'bg-slate-900 text-teal-300',
    isAnimated: true,
  },
  {
    id: 'frame_ruby_flame',
    category: 'frame',
    tier: 'epic',
    price: 12000,
    label: { uz: 'Yoqut Alanga', en: 'Ruby Flame' },
    description: {
      uz: 'Qizil yoqut va olovli qahrabo rangli epik profil ramkasi.',
      en: 'Blazing crimson-amber gradient ring built for competitive scorers.',
    },
    ringClass: 'bg-gradient-to-tr from-rose-600 via-red-500 to-amber-400',
    outerGlowClass: 'shadow-md shadow-rose-500/35',
    innerBgClass: 'bg-rose-950 text-amber-200',
    isAnimated: true,
  },
  {
    id: 'frame_solar_gold',
    category: 'frame',
    tier: 'legendary',
    price: 17000,
    label: { uz: 'Oltin Toj Ramka', en: 'Golden Crown Frame' },
    description: {
      uz: 'Yuqori qismida oltin toj nishoniga ega afsonaviy ramka.',
      en: 'Brushed 24k gold alloy border crowned with a scholar emblem.',
    },
    ringClass: 'bg-gradient-to-tr from-amber-600 via-yellow-300 to-amber-500',
    outerGlowClass: 'shadow-md shadow-amber-500/40',
    innerBgClass: 'bg-amber-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_astral_aurora',
    category: 'frame',
    tier: 'legendary',
    price: 24000,
    label: { uz: 'Yulduzli Aurora', en: 'Astral Aurora' },
    description: {
      uz: 'Tungi osmon va qutb yog‘dusi ranglarida tovlanuvchi ramka.',
      en: 'Celestial aurora conic ring radiating cool emerald-indigo light.',
    },
    ringClass: 'bg-gradient-to-tr from-emerald-400 via-sky-500 to-indigo-600',
    outerGlowClass: 'shadow-lg shadow-sky-500/35',
    innerBgClass: 'bg-slate-950 text-sky-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_mythic_phoenix',
    category: 'frame',
    tier: 'mythic',
    price: 35000,
    label: { uz: 'Mifik Imperator', en: 'Mythic Emperor' },
    description: {
      uz: 'Eng oliy mifik daraja — oltin toj va jonli prizmatik halqali imperator ramkasi.',
      en: 'Supreme Mythic frame combining animated prismatic light and royal crown.',
    },
    ringClass: 'store-mythic-ring',
    outerGlowClass: 'shadow-lg shadow-rose-500/40',
    innerBgClass: 'bg-slate-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_math_nexus',
    category: 'frame',
    tier: 'epic',
    price: 13000,
    label: { uz: 'Matematik Halqa', en: 'Math Nexus Ring' },
    description: {
      uz: 'Matematik formulalar va geometrik simmetriya naqshli ramka.',
      en: 'Mathematical symmetry and geometric precision frame.',
    },
    ringClass: 'bg-gradient-to-tr from-teal-600 via-emerald-600 to-cyan-700',
    outerGlowClass: 'shadow-md shadow-teal-500/30',
    innerBgClass: 'bg-slate-900 text-teal-200',
    isAnimated: true,
  },
  {
    id: 'frame_history_crown',
    category: 'frame',
    tier: 'legendary',
    price: 20000,
    label: { uz: 'Tarixiy Hukmdor', en: 'Imperial History Crown' },
    description: {
      uz: 'Qadimiy imperiyalar va tarixiy toj naqshli afsonaviy ramka.',
      en: 'Legendary frame styled with ancient royal insignia.',
    },
    ringClass: 'bg-gradient-to-tr from-amber-700 via-yellow-600 to-orange-800',
    outerGlowClass: 'shadow-lg shadow-amber-600/35',
    innerBgClass: 'bg-amber-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_science_atom',
    category: 'frame',
    tier: 'legendary',
    price: 22000,
    label: { uz: 'Atom Kvant Ramkasi', en: 'Quantum Atom Frame' },
    description: {
      uz: 'Kvant fizikasi va kimyoviy elementlar energiyasini taratuvchi ramka.',
      en: 'Quantum energy ring pulsing with scientific radiance.',
    },
    ringClass: 'bg-gradient-to-tr from-emerald-500 via-teal-400 to-blue-600',
    outerGlowClass: 'shadow-lg shadow-emerald-500/35',
    innerBgClass: 'bg-slate-950 text-emerald-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_uzbek_silk',
    category: 'frame',
    tier: 'mythic',
    price: 40000,
    label: { uz: 'atlas Ipak Nuri', en: 'Atlas Silk Radiance' },
    description: {
      uz: 'Milliy adras va atlas naqshlarining mifik jilosiga ega oliy ramka.',
      en: 'Mythic silk radiance frame celebrating traditional heritage.',
    },
    ringClass: 'store-mythic-ring',
    outerGlowClass: 'shadow-xl shadow-rose-600/50',
    innerBgClass: 'bg-slate-950 text-rose-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_transcendent_singularity',
    category: 'frame',
    tier: 'mythic',
    price: 60000,
    label: { uz: 'Transsendent Singulyarlik', en: 'Transcendent Singularity' },
    description: {
      uz: 'Fazoviy energiya va yulduzlar nuri bilan o‘ralgan eng oliy mifik ramka.',
      en: 'The transcendent apex frame swirling with cosmic starlight and singularity energy.',
    },
    ringClass: 'store-mythic-ring animate-spin',
    outerGlowClass: 'shadow-2xl shadow-indigo-600/70',
    innerBgClass: 'bg-slate-950 text-indigo-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_eternal_omnipotence',
    category: 'frame',
    tier: 'mythic',
    price: 90000,
    label: { uz: 'Abadiy Mutlaq Hukmronlik', en: 'Eternal Omnipotence' },
    description: {
      uz: 'Platformadagi eng qimmat va muhtasham ilohiy ramka.',
      en: 'The absolute pinnacle reward frame for legendary ChSB emperors.',
    },
    ringClass: 'store-mythic-ring',
    outerGlowClass: 'shadow-2xl shadow-amber-500/80',
    innerBgClass: 'bg-slate-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_emerald_matrix',
    category: 'frame',
    tier: 'epic',
    price: 14000,
    label: { uz: 'Zumrad Matritsa', en: 'Emerald Matrix Frame' },
    description: {
      uz: 'Yashil va zumrad rangli aylanuvchi energiya halqasi.',
      en: 'Emerald and teal glowing matrix ring.',
    },
    ringClass: 'bg-gradient-to-tr from-emerald-600 via-teal-500 to-green-700',
    outerGlowClass: 'shadow-md shadow-emerald-500/35',
    innerBgClass: 'bg-slate-900 text-emerald-200',
    isAnimated: true,
  },
  {
    id: 'frame_obsidian_gold',
    category: 'frame',
    tier: 'legendary',
    price: 25000,
    label: { uz: 'Qora Obsidian va Oltin', en: 'Obsidian Gold Frame' },
    description: {
      uz: 'Qora obsidian toshi va sof oltin hoshiyali afsonaviy ramka.',
      en: 'Dark obsidian stone framed with brushed 24k gold.',
    },
    ringClass: 'bg-gradient-to-tr from-stone-900 via-amber-500 to-stone-950',
    outerGlowClass: 'shadow-lg shadow-amber-500/40',
    innerBgClass: 'bg-stone-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_royal_sapphire',
    category: 'frame',
    tier: 'legendary',
    price: 28000,
    label: { uz: 'Qirol Safiri', en: 'Royal Sapphire Crown' },
    description: {
      uz: 'Shohona safir toshlari va qirollik tojiga ega ramka.',
      en: 'Royal blue sapphire gem embedded frame with crown.',
    },
    ringClass: 'bg-gradient-to-tr from-blue-600 via-indigo-500 to-blue-900',
    outerGlowClass: 'shadow-lg shadow-blue-600/40',
    innerBgClass: 'bg-slate-950 text-blue-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_cyber_neon',
    category: 'frame',
    tier: 'epic',
    price: 15000,
    label: { uz: 'Kiber Neon', en: 'Cyber Neon Glow' },
    description: {
      uz: 'Neon rangli yorqin kiber halqa.',
      en: 'High-voltage cyberpunk neon glowing ring.',
    },
    ringClass: 'bg-gradient-to-tr from-cyan-400 via-fuchsia-500 to-teal-500',
    outerGlowClass: 'shadow-md shadow-cyan-500/40',
    innerBgClass: 'bg-slate-950 text-cyan-200',
    isAnimated: true,
  },
  {
    id: 'frame_solar_flame',
    category: 'frame',
    tier: 'mythic',
    price: 50000,
    label: { uz: 'Quyosh Alangasi', en: 'Solar Flame Apex' },
    description: {
      uz: 'Quyosh energetikasi va otashin jiloga ega mifik ramka.',
      en: 'Blazing solar corona flame ring for elite scholars.',
    },
    ringClass: 'store-mythic-ring',
    outerGlowClass: 'shadow-2xl shadow-orange-500/70',
    innerBgClass: 'bg-slate-950 text-orange-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_galaxy_nebula',
    category: 'frame',
    tier: 'mythic',
    price: 70000,
    label: { uz: 'Galaktika Tumanligi', en: 'Galaxy Nebula Ring' },
    description: {
      uz: 'Koinot tumanliklari va yulduzlar tizimi tasvirlangan mifik ramka.',
      en: 'Cosmic nebula swirl ring capturing deep space wonder.',
    },
    ringClass: 'store-mythic-ring animate-pulse',
    outerGlowClass: 'shadow-2xl shadow-purple-600/80',
    innerBgClass: 'bg-slate-950 text-purple-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_plasma_vortex',
    category: 'frame',
    tier: 'mythic',
    price: 80000,
    label: { uz: 'Plazma Vorteksi', en: 'Plasma Vortex Apex' },
    description: {
      uz: 'Yuqori energiyali plazma oqimlari bilan o‘ralgan mifik ramka.',
      en: 'High-energy swirling plasma vortex ring.',
    },
    ringClass: 'store-mythic-ring animate-spin',
    outerGlowClass: 'shadow-2xl shadow-rose-500/80',
    innerBgClass: 'bg-slate-950 text-rose-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_hyper_nova',
    category: 'frame',
    tier: 'mythic',
    price: 95000,
    label: { uz: 'Gipernova Portlashi', en: 'Hypernova Burst' },
    description: {
      uz: 'Yulduz portlashi energiyasini taratuvchi oliy darajadagi ramka.',
      en: 'Stellar hypernova explosion radiant ring.',
    },
    ringClass: 'store-mythic-ring animate-pulse',
    outerGlowClass: 'shadow-2xl shadow-amber-500/90',
    innerBgClass: 'bg-slate-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_crystal_prism',
    category: 'frame',
    tier: 'legendary',
    price: 38000,
    label: { uz: 'Kristalli Prizma', en: 'Crystal Prism Ring' },
    description: {
      uz: 'Nur taratuvchi kristalli prizmatik afsonaviy ramka.',
      en: 'Crystalline light refracting legendary border.',
    },
    ringClass: 'bg-gradient-to-tr from-cyan-500 via-indigo-500 to-fuchsia-500',
    outerGlowClass: 'shadow-xl shadow-cyan-500/50',
    innerBgClass: 'bg-slate-950 text-cyan-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_neon_matrix',
    category: 'frame',
    tier: 'epic',
    price: 18000,
    label: { uz: 'Neon Kiber Matritsa', en: 'Neon Cyber Matrix' },
    description: {
      uz: 'Kibernerik neon nurli zamonaviy epik ramka.',
      en: 'Cybernetic neon grid glowing frame.',
    },
    ringClass: 'bg-gradient-to-tr from-teal-400 via-emerald-500 to-cyan-600',
    outerGlowClass: 'shadow-md shadow-teal-500/40',
    innerBgClass: 'bg-slate-950 text-teal-200',
    isAnimated: true,
  },
  {
    id: 'frame_royal_diamond',
    category: 'frame',
    tier: 'mythic',
    price: 110000,
    label: { uz: 'Qirollik Olmosi', en: 'Royal Diamond Apex' },
    description: {
      uz: 'Eng sof olmoslar bilan bezatilgan shohona mifik ramka.',
      en: 'Pristine diamond encrusted royal mythic frame.',
    },
    ringClass: 'store-mythic-ring',
    outerGlowClass: 'shadow-2xl shadow-blue-400/90',
    innerBgClass: 'bg-slate-950 text-blue-100',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_starlight_halo',
    category: 'frame',
    tier: 'legendary',
    price: 42000,
    label: { uz: 'Yulduz nuri Halqasi', en: 'Starlight Halo' },
    description: {
      uz: 'O‘n minglab yulduzlar nuri yog‘dusidan yasalgan afsonaviy ramka.',
      en: 'Radiant starlight aura glowing border.',
    },
    ringClass: 'bg-gradient-to-tr from-yellow-300 via-amber-400 to-indigo-600',
    outerGlowClass: 'shadow-xl shadow-amber-400/60',
    innerBgClass: 'bg-slate-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_nebula_core',
    category: 'frame',
    tier: 'mythic',
    price: 120000,
    label: { uz: 'Tumanlik Markazi', en: 'Nebula Core Singularity' },
    description: {
      uz: 'Koinot tumanligining markaziy o‘chog‘idan ilhomlangan mifik ramka.',
      en: 'Deep space nebula core energy ring.',
    },
    ringClass: 'store-mythic-ring animate-spin',
    outerGlowClass: 'shadow-2xl shadow-fuchsia-600/90',
    innerBgClass: 'bg-slate-950 text-fuchsia-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_solar_crown',
    category: 'frame',
    tier: 'legendary',
    price: 45000,
    label: { uz: 'Quyosh Toji Ramkasi', en: 'Solar Crown Frame' },
    description: {
      uz: 'Quyosh toj qatlami nurlari bilan jilolanuvchi afsonaviy ramka.',
      en: 'Solar corona crown radiant ring.',
    },
    ringClass: 'bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400',
    outerGlowClass: 'shadow-xl shadow-orange-500/60',
    innerBgClass: 'bg-slate-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_chronos_ring',
    category: 'frame',
    tier: 'mythic',
    price: 135000,
    label: { uz: 'Xronos Vaqt Halqasi', en: 'Chronos Time Ring' },
    description: {
      uz: 'Vaqt va makon oqimini boshqaruvchi eng oliy mifik ramka.',
      en: 'Mythic temporal time-bending eternity ring.',
    },
    ringClass: 'store-mythic-ring animate-pulse',
    outerGlowClass: 'shadow-2xl shadow-cyan-500/90',
    innerBgClass: 'bg-slate-950 text-cyan-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_infinity_singularity',
    category: 'frame',
    tier: 'mythic',
    price: 150000,
    label: { uz: 'Cheksizlik Singulyarligi', en: 'Infinity Singularity' },
    description: {
      uz: 'Platformaning eng so‘nggi va eng qudratli abadiy mifik ramkasi.',
      en: 'The absolute final infinity pinnacle frame of the platform.',
    },
    ringClass: 'store-mythic-ring animate-spin',
    outerGlowClass: 'shadow-2xl shadow-amber-500/95',
    innerBgClass: 'bg-slate-950 text-amber-100',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_jjk_cursed_energy',
    category: 'frame',
    tier: 'epic',
    price: 11000,
    label: { uz: 'La’natli Energiya', en: 'Cursed Energy Ring' },
    description: {
      uz: 'Yorqin ko‘k la’natli energiya oqimlari bilan o‘ralgan epik ramka.',
      en: 'Swirling azure cursed energy aura inspired by elite Jujutsu sorcerers.',
    },
    ringClass: 'bg-gradient-to-tr from-sky-500 via-blue-700 to-slate-950',
    outerGlowClass: 'shadow-md shadow-sky-500/40',
    innerBgClass: 'bg-slate-950 text-sky-200',
    isAnimated: true,
  },
  {
    id: 'frame_jjk_black_flash',
    category: 'frame',
    tier: 'epic',
    price: 16500,
    label: { uz: 'Qora Chaqmoq Halqasi', en: 'Black Flash Spark' },
    description: {
      uz: 'Qora va qip-qizil chaqmoq uchqunlari bilan yonuvchi jangovar ramka.',
      en: 'Obsidian and crimson sparks echoing a devastating Black Flash hit.',
    },
    ringClass: 'bg-gradient-to-tr from-zinc-950 via-rose-600 to-red-700',
    outerGlowClass: 'shadow-lg shadow-rose-600/45',
    innerBgClass: 'bg-zinc-950 text-rose-200',
    isAnimated: true,
  },
  {
    id: 'frame_jjk_boogie_woogie',
    category: 'frame',
    tier: 'legendary',
    price: 23000,
    label: { uz: 'Boogie Woogie Ritmi', en: 'Boogie Woogie Beat' },
    description: {
      uz: 'Bir qarsak bilan o‘rin almashuvchi afsonaviy Todo texnikasi ramkasi.',
      en: 'Vibrant violet-gold shockwave frame channeling instantaneous swaps.',
    },
    ringClass: 'bg-gradient-to-tr from-amber-500 via-purple-600 to-rose-500',
    outerGlowClass: 'shadow-lg shadow-purple-500/45',
    innerBgClass: 'bg-slate-950 text-amber-200',
    isAnimated: true,
  },
  {
    id: 'frame_jjk_ten_shadows',
    category: 'frame',
    tier: 'legendary',
    price: 32000,
    label: { uz: 'O‘n Soya Ximerasi', en: 'Ten Shadows Chimera' },
    description: {
      uz: 'Qora soyalar ichidan chiqadigan shikigami qudratiga ega tojli ramka.',
      en: 'Shadow-forged emerald rim summoning the Chimera Shadow Garden.',
    },
    ringClass: 'bg-gradient-to-tr from-slate-950 via-emerald-600 to-slate-800',
    outerGlowClass: 'shadow-xl shadow-emerald-600/45',
    innerBgClass: 'bg-slate-950 text-emerald-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_jjk_idle_death',
    category: 'frame',
    tier: 'legendary',
    price: 44000,
    label: { uz: 'Omadli Qimorboz', en: 'Restless Gambler' },
    description: {
      uz: '4 daqiqa 11 soniyalik cheksiz jackpot energiyasini taratuvchi ramka.',
      en: 'Overflowing neon jackpot aura inspired by Idle Death Gamble.',
    },
    ringClass: 'bg-gradient-to-tr from-emerald-400 via-yellow-400 to-fuchsia-600',
    outerGlowClass: 'shadow-xl shadow-emerald-400/60',
    innerBgClass: 'bg-slate-950 text-emerald-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_jjk_hollow_purple',
    category: 'frame',
    tier: 'mythic',
    price: 68000,
    label: { uz: 'Bo‘shliq Binafsha', en: 'Hollow Purple Halo' },
    description: {
      uz: 'Moviy va qizil to‘qnashuvidan tug‘ilgan binafsha mifik energiya halqasi.',
      en: 'Luminous purple singularity rimming your emblem with raw Limitless power.',
    },
    ringClass: 'bg-gradient-to-tr from-purple-700 via-fuchsia-500 to-sky-500',
    outerGlowClass: 'shadow-2xl shadow-fuchsia-600/75',
    innerBgClass: 'bg-slate-950 text-fuchsia-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_jjk_malevolent_shrine',
    category: 'frame',
    tier: 'mythic',
    price: 105000,
    label: { uz: 'Shafqatsiz Ziyoratgoh', en: 'Malevolent Shrine' },
    description: {
      uz: 'La’natlar Qiroli hududining qip-qizil va qora qudratli mifik ramkasi.',
      en: 'Crimson-black slashing aura forged inside the King of Curses’ shrine.',
    },
    ringClass: 'bg-gradient-to-tr from-red-700 via-zinc-950 to-amber-600',
    outerGlowClass: 'shadow-2xl shadow-red-600/80',
    innerBgClass: 'bg-zinc-950 text-rose-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_jjk_infinite_void',
    category: 'frame',
    tier: 'mythic',
    price: 140000,
    label: { uz: 'Cheksiz Bo‘shliq', en: 'Unlimited Void' },
    description: {
      uz: 'Cheksiz axborot va koinot sukunatini mujassam etgan eng oliy Gojo ramkasi.',
      en: 'Boundless cosmic infinity ring radiating Six Eyes brilliance.',
    },
    ringClass: 'bg-gradient-to-tr from-cyan-400 via-indigo-600 to-fuchsia-500',
    outerGlowClass: 'shadow-2xl shadow-sky-400/90',
    innerBgClass: 'bg-slate-950 text-sky-100',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_jjk_six_eyes',
    category: 'frame',
    tier: 'mythic',
    price: 115000,
    label: { uz: 'Olti Ko‘z Halqasi', en: 'Six Eyes Halo' },
    description: {
      uz: 'Satoru Gojoning cheksiz ko‘z nuri bilan porlovchi mifik ramka.',
      en: 'Radiant celestial azure ring imbued with Six Eyes perception.',
    },
    ringClass: 'bg-gradient-to-tr from-cyan-400 via-sky-600 to-indigo-700',
    outerGlowClass: 'shadow-2xl shadow-cyan-500/85',
    innerBgClass: 'bg-slate-950 text-cyan-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_jjk_domain_clash',
    category: 'frame',
    tier: 'legendary',
    price: 55000,
    label: { uz: 'Hududlar To‘qnashuvi', en: 'Domain Clash' },
    description: {
      uz: 'Ikki buyuk hudud kengayishi to‘qnashgan qizg‘in jangovar ramka.',
      en: 'Intense dimensional barrier clash crackling with cursed pressure.',
    },
    ringClass: 'bg-gradient-to-tr from-purple-600 via-rose-600 to-amber-500',
    outerGlowClass: 'shadow-xl shadow-purple-600/50',
    innerBgClass: 'bg-slate-950 text-amber-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_anime_eclipse',
    category: 'frame',
    tier: 'legendary',
    price: 48000,
    label: { uz: 'Qizil Tutilish', en: 'Crimson Eclipse Frame' },
    description: {
      uz: 'Quyosh tutilishi va qonli oy nurlari ostidagi sirli ramka.',
      en: 'Blood-red lunar eclipse aura wrapped around your emblem.',
    },
    ringClass: 'bg-gradient-to-tr from-red-600 via-rose-900 to-amber-600',
    outerGlowClass: 'shadow-xl shadow-red-600/50',
    innerBgClass: 'bg-slate-950 text-rose-200',
    hasCrown: true,
    isAnimated: true,
  },
  {
    id: 'frame_shadow_monarch',
    category: 'frame',
    tier: 'mythic',
    price: 125000,
    label: { uz: 'Soyalar Hukmdori Halqasi', en: 'Shadow Monarch Ring' },
    description: {
      uz: 'Tiriklayin soyalarni bo‘ysundiruvchi hukmdorning qora-binafsha ramkasi.',
      en: 'Dark monarch ring emanating abyssal shadow extraction power.',
    },
    ringClass: 'store-mythic-ring animate-spin',
    outerGlowClass: 'shadow-2xl shadow-purple-800/90',
    innerBgClass: 'bg-slate-950 text-purple-200',
    hasCrown: true,
    isAnimated: true,
    ornament: 'void',
  },
  ...EXTRA_STORE_FRAMES.map((item) => ({
    ...item,
    category: 'frame' as const,
  })),
];

export const STORE_BANNERS: StoreBannerItem[] = [
  {
    id: 'banner_mint_breeze',
    category: 'banner',
    tier: 'common',
    price: 1500,
    label: { uz: 'Yalpiz Shabadasi', en: 'Mint Breeze' },
    description: {
      uz: 'Musaffo zumrad va yalpiz tusli yengil profil muqovasi.',
      en: 'Fresh mint and teal coastal gradient cover for your profile.',
    },
    bgClass: 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500',
    accentGlowClass: 'from-white/25 via-transparent to-emerald-950/20',
    patternKind: 'waves',
  },
  {
    id: 'banner_sky_horizon',
    category: 'banner',
    tier: 'common',
    price: 2000,
    label: { uz: 'Moviy Ufq', en: 'Sky Horizon' },
    description: {
      uz: 'Ochiq osmon va toza ufq chizig‘i ko‘rinishidagi profil banneri.',
      en: 'Clean cerulean sky gradient with a soft horizon glow.',
    },
    bgClass: 'bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500',
    accentGlowClass: 'from-sky-200/20 via-transparent to-indigo-950/25',
    patternKind: 'horizon',
  },
  {
    id: 'banner_amber_dusk',
    category: 'banner',
    tier: 'rare',
    price: 4500,
    label: { uz: 'Qahrabo Shafaq', en: 'Amber Dusk' },
    description: {
      uz: 'Kechki quyosh botishi va iliq qahrabo nurlari aks etgan banner.',
      en: 'Warm sunset gradients blending amber gold into deep terracotta.',
    },
    bgClass: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500',
    accentGlowClass: 'from-yellow-200/25 via-transparent to-rose-950/30',
    patternKind: 'horizon',
  },
  {
    id: 'banner_midnight_grid',
    category: 'banner',
    tier: 'rare',
    price: 6000,
    label: { uz: 'Tun Chizmasi', en: 'Midnight Grid' },
    description: {
      uz: 'Qorong‘u tungi osmon va aniq geometrik koordinata to‘ri.',
      en: 'Deep slate night sky overlaid with an architectural blueprint grid.',
    },
    bgClass: 'bg-gradient-to-r from-slate-900 via-slate-800 to-cyan-900',
    accentGlowClass: 'from-cyan-400/20 via-transparent to-slate-950/40',
    patternKind: 'grid',
  },
  {
    id: 'banner_emerald_circuit',
    category: 'banner',
    tier: 'epic',
    price: 9500,
    label: { uz: 'Zumrad Zanjir', en: 'Emerald Circuit' },
    description: {
      uz: 'Informatika va algoritmlar ruhidagi texnologik zumrad banner.',
      en: 'Precision tech-inspired emerald matrix with glowing circuit lines.',
    },
    bgClass: 'bg-gradient-to-r from-emerald-950 via-teal-800 to-emerald-600',
    accentGlowClass: 'from-emerald-300/20 via-transparent to-slate-950/35',
    patternKind: 'grid',
  },
  {
    id: 'banner_violet_aurora',
    category: 'banner',
    tier: 'epic',
    price: 13500,
    label: { uz: 'Binafsha Yog‘du', en: 'Violet Aurora' },
    description: {
      uz: 'Shimol yog‘dusi ranglarida tovlanuvchi chuqur binafsha muqova.',
      en: 'Luminous northern lights swirling across deep indigo and violet.',
    },
    bgClass: 'bg-gradient-to-r from-indigo-900 via-violet-700 to-fuchsia-600',
    accentGlowClass: 'from-fuchsia-300/20 via-transparent to-indigo-950/35',
    patternKind: 'waves',
  },
  {
    id: 'banner_samarkand_tile',
    category: 'banner',
    tier: 'epic',
    price: 16000,
    label: { uz: 'Samarqand Koshini', en: 'Samarkand Tilework' },
    description: {
      uz: 'Registon gumbazlari ilhomida yaratilgan lojuvard va oltin naqshli banner.',
      en: 'Registan-inspired turquoise, cobalt, and warm gold geometric mosaic.',
    },
    bgClass: 'bg-gradient-to-r from-cyan-800 via-sky-700 to-amber-600',
    accentGlowClass: 'from-amber-200/25 via-transparent to-cyan-950/35',
    patternKind: 'mosaic',
  },
  {
    id: 'banner_crimson_valor',
    category: 'banner',
    tier: 'legendary',
    price: 22000,
    label: { uz: 'Yoqut Jasorat', en: 'Crimson Valor' },
    description: {
      uz: 'G‘oliblar uchun qizil yoqut va shohona olov rangidagi afsonaviy banner.',
      en: 'Bold ruby-crimson and obsidian cover crafted for top competitors.',
    },
    bgClass: 'bg-gradient-to-r from-rose-950 via-red-700 to-amber-600',
    accentGlowClass: 'from-amber-300/25 via-transparent to-rose-950/45',
    patternKind: 'mosaic',
  },
  {
    id: 'banner_golden_dynasty',
    category: 'banner',
    tier: 'legendary',
    price: 30000,
    label: { uz: 'Oltin Sulola', en: 'Golden Dynasty' },
    description: {
      uz: 'Sof oltin va bronza jilosiga ega muhtasham shohona banner.',
      en: 'Imperial 24k gold and bronze metallic sheen with radiant highlights.',
    },
    bgClass: 'bg-gradient-to-r from-stone-900 via-amber-600 to-yellow-500',
    accentGlowClass: 'from-yellow-100/30 via-transparent to-stone-950/40',
    patternKind: 'horizon',
  },
  {
    id: 'banner_nebula_odyssey',
    category: 'banner',
    tier: 'mythic',
    price: 48000,
    label: { uz: 'Tumanlik Sayohati', en: 'Nebula Odyssey' },
    description: {
      uz: 'Chuqur koinot yulduzlari va tumanlik nurlaridan to‘qilgan mifik banner.',
      en: 'Deep-space cosmic nebula filled with distant starlight.',
    },
    bgClass: 'bg-gradient-to-r from-slate-950 via-purple-800 to-cyan-600',
    accentGlowClass: 'from-purple-300/25 via-transparent to-slate-950/45',
    patternKind: 'stars',
  },
  {
    id: 'banner_solar_eclipse',
    category: 'banner',
    tier: 'mythic',
    price: 65000,
    label: { uz: 'Quyosh Tutilishi', en: 'Solar Eclipse' },
    description: {
      uz: 'Qora tutilish markazi atrofida chaqnayotgan quyosh toji nuri.',
      en: 'Dramatic obsidian eclipse rimmed with blazing solar corona.',
    },
    bgClass: 'bg-gradient-to-r from-zinc-950 via-orange-700 to-amber-500',
    accentGlowClass: 'from-amber-200/30 via-transparent to-zinc-950/50',
    patternKind: 'stars',
  },
  {
    id: 'banner_celestial_crown',
    category: 'banner',
    tier: 'mythic',
    price: 85000,
    label: { uz: 'Samoviy Toj', en: 'Celestial Crown' },
    description: {
      uz: 'Eng yuksak bilim cho‘qqisi egalari uchun prizmatik mifik muqova.',
      en: 'The pinnacle mythic cover uniting royal amethyst, rose gold, and starlight.',
    },
    bgClass: 'bg-gradient-to-r from-rose-700 via-amber-500 via-45% to-indigo-800',
    accentGlowClass: 'from-white/30 via-transparent to-indigo-950/45',
    patternKind: 'stars',
  },
  {
    id: 'banner_jjk_shibuya_incident',
    category: 'banner',
    tier: 'epic',
    price: 12000,
    label: { uz: 'Shibuya Tuni', en: 'Shibuya Midnight' },
    description: {
      uz: 'Parda ortidagi Shibuya bekatining sirli tungi chiroqlari va la’natli tumani.',
      en: 'Neon-lit midnight veil draped across the fateful Shibuya station.',
    },
    bgClass: 'bg-gradient-to-r from-slate-950 via-rose-900 to-purple-900',
    accentGlowClass: 'from-rose-400/20 via-transparent to-slate-950/50',
    patternKind: 'grid',
  },
  {
    id: 'banner_jjk_black_flash',
    category: 'banner',
    tier: 'legendary',
    price: 32000,
    label: { uz: 'Qora Chaqmoq (Black Flash)', en: 'Black Flash Lightning' },
    description: {
      uz: 'Qora chaqmoqlar va qizg‘ish la’natli nurlar to‘qnashgan jangovar muqova.',
      en: 'Intense pitch-black lightning crackling with blazing crimson cursed energy.',
    },
    bgClass: 'bg-gradient-to-r from-black via-red-950 to-zinc-950',
    accentGlowClass: 'from-red-600/40 via-transparent to-black/70',
    patternKind: 'mosaic',
  },
  {
    id: 'banner_jjk_chimera_garden',
    category: 'banner',
    tier: 'legendary',
    price: 26000,
    label: { uz: 'Soyalar Bog‘i', en: 'Chimera Shadow Garden' },
    description: {
      uz: 'Toshib chiqayotgan suyuq soyalar va zumrad tusli kengaygan hudud.',
      en: 'Surging liquid shadows rising from the Chimera Shadow Garden.',
    },
    bgClass: 'bg-gradient-to-r from-slate-950 via-emerald-950 to-teal-900',
    accentGlowClass: 'from-emerald-400/25 via-transparent to-slate-950/60',
    patternKind: 'waves',
  },
  {
    id: 'banner_jjk_authentic_love',
    category: 'banner',
    tier: 'legendary',
    price: 34000,
    label: { uz: 'Haqiqiy Muhabbat Hududi', en: 'True Mutual Love' },
    description: {
      uz: 'Cheksiz qilichlar va Yuta Okkotsu energiyasini aks ettiruvchi afsonaviy muqova.',
      en: 'Twilight field of countless cursed blades bound by unbreakable devotion.',
    },
    bgClass: 'bg-gradient-to-r from-indigo-950 via-rose-700 to-amber-500',
    accentGlowClass: 'from-pink-200/25 via-transparent to-indigo-950/50',
    patternKind: 'mosaic',
  },
  {
    id: 'banner_jjk_deadly_sentencing',
    category: 'banner',
    tier: 'legendary',
    price: 42000,
    label: { uz: 'O‘lim Hukmi', en: 'Deadly Sentencing' },
    description: {
      uz: 'Adolat tarozisi va qat’iy hukm chiqaruvchi Higuruma hududi banneri.',
      en: 'Solemn courtroom gilded in amber judgment and absolute verdict.',
    },
    bgClass: 'bg-gradient-to-r from-stone-950 via-amber-800 to-stone-800',
    accentGlowClass: 'from-amber-300/25 via-transparent to-black/55',
    patternKind: 'horizon',
  },
  {
    id: 'banner_jjk_hollow_purple',
    category: 'banner',
    tier: 'mythic',
    price: 58000,
    label: { uz: 'Bo‘shliq Texnikasi: Binafsha', en: 'Hollow Technique: Purple' },
    description: {
      uz: 'Moviy va qizil cheksizlik uchrashgan nuqtada chaqnagan binafsha portlash.',
      en: 'Blinding violet annihilation erasing everything in its path.',
    },
    bgClass: 'bg-gradient-to-r from-sky-900 via-purple-700 to-fuchsia-600',
    accentGlowClass: 'from-fuchsia-300/35 via-transparent to-indigo-950/55',
    patternKind: 'stars',
    artMotif: 'hollow_purple_sun',
    accentHex: '#d946ef',
  },
  {
    id: 'banner_jjk_infinite_void',
    category: 'banner',
    tier: 'mythic',
    price: 100000,
    label: { uz: 'Cheksiz Bo‘shliq', en: 'Unlimited Void' },
    description: {
      uz: 'Cheksiz bilim va koinot nuri yog‘iladigan Satoru Gojoning mifik hududi.',
      en: 'Inside the Limitless void where infinite perception surrounds all.',
    },
    bgClass: 'bg-gradient-to-r from-slate-950 via-indigo-700 to-cyan-500',
    accentGlowClass: 'from-sky-200/35 via-transparent to-slate-950/55',
    patternKind: 'stars',
  },
  {
    id: 'banner_jjk_lapse_blue',
    category: 'banner',
    tier: 'legendary',
    price: 35000,
    label: { uz: 'Moviy Muvozanat (Lapse Blue)', en: 'Lapse Blue Technique' },
    description: {
      uz: 'O‘ng tomonda chaqnayotgan Moviy sfera va chap tomonga cho‘zilgan ko‘k nurli sharli energiyalar.',
      en: 'Lapse Blue sphere on the right with glowing blue energy orbs stretching across the banner.',
    },
    bgClass: 'bg-gradient-to-r from-blue-950 via-indigo-900 to-sky-600',
    accentGlowClass: 'from-sky-300/30 via-transparent to-blue-950/60',
    patternKind: 'stars',
  },
  {
    id: 'banner_jjk_reversal_red',
    category: 'banner',
    tier: 'legendary',
    price: 35000,
    label: { uz: 'Qizil Portlash (Reversal Red)', en: 'Reversal Red Technique' },
    description: {
      uz: 'O‘ng tomonda chaqnayotgan Qizil sfera va chap tomonga otilgan qizg‘ish nurli zarbalar.',
      en: 'Reversal Red sphere on the right with crimson shockwaves stretching across the banner.',
    },
    bgClass: 'bg-gradient-to-r from-red-950 via-rose-900 to-orange-600',
    accentGlowClass: 'from-orange-300/30 via-transparent to-red-950/60',
    patternKind: 'horizon',
  },
  {
    id: 'banner_jjk_hollow_purple_fusion',
    category: 'banner',
    tier: 'mythic',
    price: 75000,
    requiresBothBanners: ['banner_jjk_lapse_blue', 'banner_jjk_reversal_red'],
    label: { uz: 'Hollow Purple (Quyosh Simtezi)', en: 'Hollow Purple Fusion' },
    description: {
      uz: 'Markazda quyoshdek porlayotgan va barcha tomonga nur taratuvchi Hollow Purple. (Moviy va Qizil bannerlarni sotib olgandan so‘ng ochiladi!)',
      en: 'Central Hollow Purple sphere radiating like a sun. Unlocked by acquiring both Lapse Blue & Reversal Red banners.',
    },
    bgClass: 'bg-gradient-to-r from-purple-950 via-fuchsia-800 to-indigo-950',
    accentGlowClass: 'from-fuchsia-300/40 via-transparent to-purple-950/70',
    patternKind: 'stars',
  },
  {
    id: 'banner_jjk_divine_flame',
    category: 'banner',
    tier: 'legendary',
    price: 45000,
    label: { uz: 'Ilohiy Olov (Fuga)', en: 'Divine Flame Arrow (Fuga)' },
    description: {
      uz: 'Chapdan o‘ngga qarab uchayotgan yagona qudratli Ilohiy Olov (Fuga) o‘qi.',
      en: 'A single colossal Divine Flame (Fuga) arrow streaking cleanly from left to right.',
    },
    bgClass: 'bg-gradient-to-r from-zinc-950 via-orange-900 to-amber-600',
    accentGlowClass: 'from-amber-400/30 via-transparent to-black/70',
    patternKind: 'mosaic',
  },
  {
    id: 'banner_jjk_malevolent_shrine',
    category: 'banner',
    tier: 'mythic',
    price: 90000,
    label: { uz: 'Malevolent Shrine Ziyoratgohi', en: 'Malevolent Shrine Domain' },
    description: {
      uz: 'Chap tomonda qonli qizil rangdagi dahshatli ziyoratgoh (Shrine) va tishli ustunlar.',
      en: 'Menacing demonic shrine silhouetted on the left in deep blood-red tones.',
    },
    bgClass: 'bg-gradient-to-r from-red-950 via-black to-zinc-950',
    accentGlowClass: 'from-red-600/40 via-transparent to-black/80',
    patternKind: 'grid',
    artMotif: 'shrine_gate',
    accentHex: '#dc2626',
  },
  ...EXTRA_STORE_BANNERS.map((item) => ({
    ...item,
    category: 'banner' as const,
  })),
];

export const STORE_TITLE_MAP: Record<string, StoreTitleItem> = Object.fromEntries(
  STORE_TITLES.map((item) => [item.id, item])
);

export const STORE_FRAME_MAP: Record<string, StoreFrameItem> = Object.fromEntries(
  STORE_FRAMES.map((item) => [item.id, item])
);

export const STORE_BANNER_MAP: Record<string, StoreBannerItem> = Object.fromEntries(
  STORE_BANNERS.map((item) => [item.id, item])
);

export function getSpotlightSubject(dateStr: string = new Date().toISOString().slice(0, 10)): SubjectId {
  const d = new Date(dateStr);
  const days = Math.floor(d.getTime() / (1000 * 60 * 60 * 24));
  const index = Math.abs(days) % SUBJECTS.length;
  return SUBJECTS[index].id;
}

export function computeAttemptXp(item: AttemptRecord): number {
  if (item.cheated) return 0;
  const completionBonus = 10;
  const base =
    completionBonus +
    item.score * 6 +
    (item.grade === 5 ? 40 : item.grade === 4 ? 15 : 0);
  const challengeMultiplier = item.challengeMode ? 2 : 1;
  const dateStr = item.completedAt
    ? item.completedAt.slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const spotlightForDate = getSpotlightSubject(dateStr);
  const isSpotlight = item.subjectId === spotlightForDate;
  const spotlightMultiplier = isSpotlight ? 1.5 : 1;
  return Math.round(base * challengeMultiplier * spotlightMultiplier);
}

export function computeEarnedXp(history: AttemptRecord[], blitzBest: number): number {
  const attemptXp = history.reduce((sum, item) => sum + computeAttemptXp(item), 0);
  return attemptXp + Math.max(0, blitzBest);
}

const VALID_SUBJECT_IDS: readonly SubjectId[] = [
  'math',
  'history',
  'science',
  'computing',
  'english',
  'uzbek',
];

export function computeSubjectStats(
  history: AttemptRecord[]
): Partial<Record<SubjectId, SubjectLeaderboardStat>> {
  const acc: Partial<
    Record<
      SubjectId,
      { xp: number; bestPct: number; sumPct: number; testsCount: number; gradeFiveCount: number }
    >
  > = {};

  for (const item of history) {
    if (item.cheated) continue;
    if (!VALID_SUBJECT_IDS.includes(item.subjectId)) continue;
    const current = acc[item.subjectId] ?? {
      xp: 0,
      bestPct: 0,
      sumPct: 0,
      testsCount: 0,
      gradeFiveCount: 0,
    };
    const pct = Math.max(0, Math.min(100, Math.round(item.percentage)));
    current.xp = Math.min(5000000, current.xp + computeAttemptXp(item));
    current.bestPct = Math.max(current.bestPct, pct);
    current.sumPct += pct;
    current.testsCount = Math.min(10000, current.testsCount + 1);
    if (item.grade === 5) {
      current.gradeFiveCount = Math.min(10000, current.gradeFiveCount + 1);
    }
    acc[item.subjectId] = current;
  }

  const result: Partial<Record<SubjectId, SubjectLeaderboardStat>> = {};
  for (const subjectId of VALID_SUBJECT_IDS) {
    const entry = acc[subjectId];
    if (!entry || entry.testsCount <= 0) continue;
    result[subjectId] = {
      xp: Math.max(0, Math.min(5000000, Math.round(entry.xp))),
      bestPct: Math.max(0, Math.min(100, Math.round(entry.bestPct))),
      avgPct: Math.max(0, Math.min(100, Math.round(entry.sumPct / entry.testsCount))),
      testsCount: Math.max(0, Math.min(10000, Math.round(entry.testsCount))),
      gradeFiveCount: Math.max(0, Math.min(10000, Math.round(entry.gradeFiveCount))),
    };
  }
  return result;
}

export function sanitizeSubjectStats(
  raw: unknown
): Partial<Record<SubjectId, SubjectLeaderboardStat>> {
  if (!raw || typeof raw !== 'object') return {};
  const record = raw as Record<string, unknown>;
  const out: Partial<Record<SubjectId, SubjectLeaderboardStat>> = {};
  for (const subjectId of VALID_SUBJECT_IDS) {
    const val = record[subjectId];
    if (!val || typeof val !== 'object') continue;
    const entry = val as Record<string, unknown>;
    const xp = typeof entry.xp === 'number' && Number.isFinite(entry.xp) ? Math.max(0, Math.min(5000000, Math.round(entry.xp))) : 0;
    const bestPct = typeof entry.bestPct === 'number' && Number.isFinite(entry.bestPct) ? Math.max(0, Math.min(100, Math.round(entry.bestPct))) : 0;
    const avgPct = typeof entry.avgPct === 'number' && Number.isFinite(entry.avgPct) ? Math.max(0, Math.min(100, Math.round(entry.avgPct))) : 0;
    const testsCount = typeof entry.testsCount === 'number' && Number.isFinite(entry.testsCount) ? Math.max(0, Math.min(10000, Math.round(entry.testsCount))) : 0;
    const gradeFiveCount = typeof entry.gradeFiveCount === 'number' && Number.isFinite(entry.gradeFiveCount) ? Math.max(0, Math.min(10000, Math.round(entry.gradeFiveCount))) : 0;
    if (testsCount > 0 || xp > 0) {
      out[subjectId] = { xp, bestPct, avgPct, testsCount, gradeFiveCount };
    }
  }
  return out;
}

export function serializeSubjectStats(
  stats?: Partial<Record<SubjectId, SubjectLeaderboardStat>>
): string {
  if (!stats) return '';
  return VALID_SUBJECT_IDS.map((subjectId) => {
    const s = stats[subjectId];
    if (!s) return `${subjectId}:-`;
    return `${subjectId}:${s.xp},${s.bestPct},${s.avgPct},${s.testsCount},${s.gradeFiveCount}`;
  }).join('|');
}

export function readLocalBlitzBest(uid: string): number {
  if (!uid || typeof window === 'undefined') return 0;
  try {
    const saved = window.localStorage.getItem(`g7_chsb_blitz_best_${uid}`);
    return saved ? Math.max(0, Number(saved) || 0) : 0;
  } catch {
    return 0;
  }
}

export function getStoreTierLabel(tier: StoreTier, lang: UILanguage): string {
  const meta = STORE_TIER_META[tier];
  return lang === 'uz' ? meta.labelUz : meta.labelEn;
}

export interface UserLevelInfo {
  level: number;
  rankTitle: { uz: string; en: string };
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
}

export function calculateUserLevel(totalXp: number): UserLevelInfo {
  const xp = Math.max(0, Math.round(totalXp));
  const level = Math.max(1, Math.min(100, Math.floor(Math.sqrt(xp / 250)) + 1));
  const currentLevelBaseXp = Math.pow(level - 1, 2) * 250;
  const nextLevelBaseXp = Math.pow(level, 2) * 250;
  const span = Math.max(1, nextLevelBaseXp - currentLevelBaseXp);
  const currentLevelXp = Math.max(0, xp - currentLevelBaseXp);
  const nextLevelXp = span;
  const progressPct = Math.min(100, Math.max(0, Math.round((currentLevelXp / span) * 100)));

  let rankTitle = { uz: 'Boshlovchi', en: 'Novice' };
  if (level >= 35) rankTitle = { uz: 'Mifik Donishmand', en: 'Mythic Sage' };
  else if (level >= 25) rankTitle = { uz: 'Grand Mayster', en: 'Grandmaster' };
  else if (level >= 18) rankTitle = { uz: 'Ustoz', en: 'Master' };
  else if (level >= 12) rankTitle = { uz: 'Alloma', en: 'Scholar' };
  else if (level >= 7) rankTitle = { uz: 'Mutaxassis', en: 'Expert' };
  else if (level >= 4) rankTitle = { uz: 'O‘quvchi', en: 'Apprentice' };

  return {
    level,
    rankTitle,
    currentLevelXp,
    nextLevelXp,
    progressPct,
  };
}
