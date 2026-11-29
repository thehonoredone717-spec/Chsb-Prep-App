import { SubjectId, UILanguage } from '../types/quiz';

export interface RegionOption {
  id: string;
  name: string;
  cities: string[];
}

export const REGION_MAX_LEN = 60;
export const CITY_MAX_LEN = 60;
export const SCHOOL_KEY_MAX_LEN = 200;
export const SCHOOL_SUBJECT_KEY_MAX_LEN = 220;

export const UZ_REGIONS: RegionOption[] = [
  {
    id: 'navoiy',
    name: 'Navoiy viloyati',
    cities: [
      'Navoiy shahri',
      'Zarafshon shahri',
      "G'ozg'on shahri",
      'Karmana tumani',
      'Konimex tumani',
      'Navbahor tumani',
      'Nurota tumani',
      'Qiziltepa tumani',
      'Tomdi tumani',
      'Uchquduq tumani',
      'Xatirchi tumani',
    ],
  },
  {
    id: 'tashkent_city',
    name: 'Toshkent shahri',
    cities: [
      'Bektemir tumani',
      'Chilonzor tumani',
      'Mirobod tumani',
      "Mirzo Ulug'bek tumani",
      'Olmazor tumani',
      'Sergeli tumani',
      'Shayxontohur tumani',
      'Uchtepa tumani',
      'Yakkasaroy tumani',
      'Yangihayot tumani',
      'Yashnobod tumani',
      'Yunusobod tumani',
    ],
  },
  {
    id: 'tashkent_region',
    name: 'Toshkent viloyati',
    cities: [
      'Nurafshon shahri',
      'Angren shahri',
      'Bekobod shahri',
      'Chirchiq shahri',
      'Ohangaron shahri',
      'Olmaliq shahri',
      "Yangiyo'l shahri",
      'Bekobod tumani',
      "Bo'ka tumani",
      "Bo'stonliq tumani",
      'Chinoz tumani',
      "Oqqo'rg'on tumani",
      'Ohangaron tumani',
      "O'rta Chirchiq tumani",
      'Parkent tumani',
      'Piskent tumani',
      'Qibray tumani',
      'Quyi Chirchiq tumani',
      'Toshkent tumani',
      "Yangiyo'l tumani",
      'Yuqori Chirchiq tumani',
      'Zangiota tumani',
    ],
  },
  {
    id: 'samarkand',
    name: 'Samarqand viloyati',
    cities: [
      'Samarqand shahri',
      "Kattaqo'rg'on shahri",
      "Bulung'ur tumani",
      'Ishtixon tumani',
      'Jomboy tumani',
      "Kattaqo'rg'on tumani",
      'Narpay tumani',
      'Nurobod tumani',
      'Oqdaryo tumani',
      "Pastdarg'om tumani",
      'Paxtachi tumani',
      'Payariq tumani',
      "Qo'shrabot tumani",
      'Samarqand tumani',
      'Toyloq tumani',
      'Urgut tumani',
    ],
  },
  {
    id: 'bukhara',
    name: 'Buxoro viloyati',
    cities: [
      'Buxoro shahri',
      'Kogon shahri',
      'Buxoro tumani',
      "G'ijduvon tumani",
      'Jondor tumani',
      'Kogon tumani',
      'Olot tumani',
      'Peshku tumani',
      "Qorako'l tumani",
      'Qorovulbozor tumani',
      'Romitan tumani',
      'Shofirkon tumani',
      'Vobkent tumani',
    ],
  },
  {
    id: 'andijan',
    name: 'Andijon viloyati',
    cities: [
      'Andijon shahri',
      'Xonobod shahri',
      'Andijon tumani',
      'Asaka tumani',
      'Baliqchi tumani',
      "Bo'ston tumani",
      'Buloqboshi tumani',
      'Izboskan tumani',
      'Jalaquduq tumani',
      'Marhamat tumani',
      "Oltinko'l tumani",
      'Paxtaobod tumani',
      "Qo'rg'ontepa tumani",
      'Shahrixon tumani',
      "Ulug'nor tumani",
      "Xo'jaobod tumani",
    ],
  },
  {
    id: 'fergana',
    name: "Farg'ona viloyati",
    cities: [
      "Farg'ona shahri",
      "Marg'ilon shahri",
      "Qo'qon shahri",
      'Quvasoy shahri',
      "Bag'dod tumani",
      'Beshariq tumani',
      'Buvayda tumani',
      "Dang'ara tumani",
      "Farg'ona tumani",
      'Furqat tumani',
      'Oltiariq tumani',
      "O'zbekiston tumani",
      "Qo'shtepa tumani",
      'Quva tumani',
      'Rishton tumani',
      "So'x tumani",
      'Toshloq tumani',
      "Uchko'prik tumani",
      'Yozyovon tumani',
    ],
  },
  {
    id: 'namangan',
    name: 'Namangan viloyati',
    cities: [
      'Namangan shahri',
      'Chortoq tumani',
      'Chust tumani',
      'Kosonsoy tumani',
      'Mingbuloq tumani',
      'Namangan tumani',
      'Norin tumani',
      'Pop tumani',
      "To'raqo'rg'on tumani",
      "Uchqo'rg'on tumani",
      'Uychi tumani',
      "Yangiqo'rg'on tumani",
    ],
  },
  {
    id: 'kashkadarya',
    name: 'Qashqadaryo viloyati',
    cities: [
      'Qarshi shahri',
      'Shahrisabz shahri',
      'Chiroqchi tumani',
      'Dehqonobod tumani',
      "G'uzor tumani",
      'Kasbi tumani',
      'Kitob tumani',
      "Ko'kdala tumani",
      'Koson tumani',
      'Mirishkor tumani',
      'Muborak tumani',
      'Nishon tumani',
      'Qamashi tumani',
      'Qarshi tumani',
      'Shahrisabz tumani',
      "Yakkabog' tumani",
    ],
  },
  {
    id: 'surkhandarya',
    name: 'Surxondaryo viloyati',
    cities: [
      'Termiz shahri',
      'Angor tumani',
      'Bandixon tumani',
      'Boysun tumani',
      'Denov tumani',
      "Jarqo'rg'on tumani",
      'Muzrabot tumani',
      'Oltinsoy tumani',
      'Qiziriq tumani',
      "Qumqo'rg'on tumani",
      'Sariosiyo tumani',
      'Sherobod tumani',
      "Sho'rchi tumani",
      'Termiz tumani',
      'Uzun tumani',
    ],
  },
  {
    id: 'khorezm',
    name: 'Xorazm viloyati',
    cities: [
      'Urganch shahri',
      'Xiva shahri',
      "Bog'ot tumani",
      'Gurlan tumani',
      "Qo'shko'pir tumani",
      'Shovot tumani',
      "Tuproqqal'a tumani",
      'Urganch tumani',
      'Xazorasp tumani',
      'Xiva tumani',
      'Xonqa tumani',
      'Yangiariq tumani',
      'Yangibozor tumani',
    ],
  },
  {
    id: 'jizzakh',
    name: 'Jizzax viloyati',
    cities: [
      'Jizzax shahri',
      'Arnasoy tumani',
      'Baxmal tumani',
      "Do'stlik tumani",
      'Forish tumani',
      "G'allaorol tumani",
      "Mirzacho'l tumani",
      'Paxtakor tumani',
      'Sharof Rashidov tumani',
      'Yangiobod tumani',
      'Zafarobod tumani',
      'Zarbdor tumani',
      'Zomin tumani',
    ],
  },
  {
    id: 'syrdarya',
    name: 'Sirdaryo viloyati',
    cities: [
      'Guliston shahri',
      'Shirin shahri',
      'Yangiyer shahri',
      'Boyovut tumani',
      'Guliston tumani',
      'Mirzaobod tumani',
      'Oqoltin tumani',
      'Sardoba tumani',
      'Sayxunobod tumani',
      'Sirdaryo tumani',
      'Xovos tumani',
    ],
  },
  {
    id: 'karakalpakstan',
    name: "Qoraqalpog'iston Respublikasi",
    cities: [
      'Nukus shahri',
      'Amudaryo tumani',
      'Beruniy tumani',
      "Bo'zatov tumani",
      'Chimboy tumani',
      "Ellikqal'a tumani",
      'Kegeyli tumani',
      "Mo'ynoq tumani",
      'Nukus tumani',
      "Qanliko'l tumani",
      "Qo'ng'irot tumani",
      "Qorao'zak tumani",
      'Shumanay tumani',
      'Taxiatosh tumani',
      "Taxtako'pir tumani",
      "To'rtko'l tumani",
      "Xo'jayli tumani",
    ],
  },
];

const REGIONAL_CENTER_PRESIDENTIAL_SCHOOLS: Record<string, string> = {
  'Navoiy viloyati|Navoiy shahri': 'NavPS',
  "Toshkent shahri|Mirzo Ulug'bek tumani": 'Toshkent Prezident maktabi',
  'Toshkent viloyati|Nurafshon shahri': 'Nurafshon Prezident maktabi',
  'Samarqand viloyati|Samarqand shahri': 'Samarqand Prezident maktabi',
  'Buxoro viloyati|Buxoro shahri': 'Buxoro Prezident maktabi',
  'Andijon viloyati|Andijon shahri': 'Andijon Prezident maktabi',
  "Farg'ona viloyati|Farg'ona shahri": "Farg'ona Prezident maktabi",
  'Namangan viloyati|Namangan shahri': 'Namangan Prezident maktabi',
  'Qashqadaryo viloyati|Qarshi shahri': 'Qarshi Prezident maktabi',
  'Surxondaryo viloyati|Termiz shahri': 'Termiz Prezident maktabi',
  'Xorazm viloyati|Urganch shahri': 'Urganch Prezident maktabi',
  'Jizzax viloyati|Jizzax shahri': 'Jizzax Prezident maktabi',
  'Sirdaryo viloyati|Guliston shahri': 'Guliston Prezident maktabi',
  "Qoraqalpog'iston Respublikasi|Nukus shahri": 'Nukus Prezident maktabi',
};

const TASHKENT_SPECIAL_SCHOOLS: Record<string, string[]> = {
  "Mirzo Ulug'bek tumani": ["Mirzo Ulug'bek nomidagi ixtisoslashtirilgan maktab"],
  'Yashnobod tumani': ['Muhammad al-Xorazmiy nomidagi ixtisoslashtirilgan maktab'],
  'Chilonzor tumani': ['Abu Ali ibn Sino nomidagi ixtisoslashtirilgan maktab'],
};

function makeNumberedSchools(count: number): string[] {
  return Array.from({ length: count }, (_, idx) => `${idx + 1}-maktab`);
}

export function getCitiesForRegion(region: string): string[] {
  const found = UZ_REGIONS.find((r) => r.name === region);
  return found ? found.cities : [];
}

export function getSchoolsForCity(region: string, city: string): string[] {
  if (!region || !city) return [];
  const reg = UZ_REGIONS.find((r) => r.name === region);
  if (!reg || !reg.cities.includes(city)) return [];

  const schools: string[] = [];
  const centerKey = `${region}|${city}`;
  const psName = REGIONAL_CENTER_PRESIDENTIAL_SCHOOLS[centerKey];
  if (psName) {
    schools.push(psName);
  }

  if (region === 'Toshkent shahri' && TASHKENT_SPECIAL_SCHOOLS[city]) {
    schools.push(...TASHKENT_SPECIAL_SCHOOLS[city]);
  }

  schools.push('1-ixtisoslashtirilgan maktab');
  if (psName || city.endsWith('shahri')) {
    schools.push('2-ixtisoslashtirilgan maktab');
  }

  schools.push(...makeNumberedSchools(psName ? 25 : 30));
  return schools;
}

export function isValidSchoolSelection(region: string, city: string, school: string): boolean {
  const r = (region || '').trim();
  const c = (city || '').trim();
  const s = (school || '').trim();
  if (!r || !c || !s) return false;
  if (r.length > REGION_MAX_LEN || c.length > CITY_MAX_LEN || s.length > 80) return false;
  const reg = UZ_REGIONS.find((item) => item.name === r);
  if (!reg || !reg.cities.includes(c)) return false;
  return s.length >= 1 && s.length <= 80;
}

export function isValidSchoolName(school: string): boolean {
  const s = (school || '').trim();
  return s.length >= 1 && s.length <= 80;
}

export function getSchoolDisplayLabel(school: string, lang: UILanguage): string {
  if (!school) return '';
  if (school === 'NavPS') {
    return lang === 'uz'
      ? 'NavPS (Navoiy Prezident maktabi)'
      : 'NavPS (Navoi Presidential School)';
  }
  return school;
}

export function makeSchoolKey(region?: string, city?: string, school?: string): string {
  const r = (region || '').trim();
  const c = (city || '').trim();
  const s = (school || '').trim();
  if (!r || !c || !s) return '';
  return `${r}|${c}|${s}`.slice(0, SCHOOL_KEY_MAX_LEN);
}

export function makeSchoolSubjectKey(
  region: string | undefined,
  city: string | undefined,
  school: string | undefined,
  subjectId: SubjectId
): string {
  const base = makeSchoolKey(region, city, school);
  if (!base) return '';
  return `${base}|${subjectId}`.slice(0, SCHOOL_SUBJECT_KEY_MAX_LEN);
}

export function isSameSchoolIdentity(
  a: { region?: string; city?: string; school?: string } | null | undefined,
  b: { region?: string; city?: string; school?: string } | null | undefined
): boolean {
  if (!a || !b) return false;
  const keyA = makeSchoolKey(a.region, a.city, a.school);
  const keyB = makeSchoolKey(b.region, b.city, b.school);
  if (!keyA || !keyB) return false;
  return keyA === keyB;
}

export function formatSchoolLocation(
  profile: { region?: string; city?: string; school?: string } | null | undefined,
  lang: UILanguage
): string {
  if (!profile?.school) return '';
  const schoolLabel = getSchoolDisplayLabel(profile.school, lang);
  if (profile.city && profile.region) {
    return `${schoolLabel} · ${profile.city}, ${profile.region}`;
  }
  if (profile.region) {
    return `${schoolLabel} · ${profile.region}`;
  }
  return schoolLabel;
}
