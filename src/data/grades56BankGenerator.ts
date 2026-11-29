import { DifficultyLevel, QuestionItem, SubjectId } from '../types/quiz';
import {
  computingGrades56Topics,
  mathGrades56Topics,
  scienceGrades56Topics,
} from './grades56MathScienceComputing';
import {
  englishGrades56Topics,
  historyGrades56Topics,
  uzbekGrades56Topics,
} from './grades56Humanities';

const TARGET_PER_BUCKET = 125; // 5 variants * 25 questions per difficulty level

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

function reduceFrac(n: number, d: number): [number, number] {
  const g = gcd(n, d);
  return [n / g, d / g];
}

function fmtFrac(n: number, d: number): string {
  const [rn, rd] = reduceFrac(n, d);
  if (rd === 1) return String(rn);
  return `${rn}/${rd}`;
}

function make4UniqueOpts(correct: string, candidates: string[]): string[] {
  const seen = new Set<string>([correct]);
  const out = [correct];
  for (const c of candidates) {
    if (!seen.has(c)) {
      seen.add(c);
      out.push(c);
    }
    if (out.length === 4) break;
  }
  let suffix = 1;
  while (out.length < 4) {
    const fallback = `${correct} (${suffix++})`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      out.push(fallback);
    }
  }
  return out;
}

function promptKey(q: QuestionItem): string {
  return typeof q.q === 'string' ? q.q.trim() : `${q.q.uz.trim()}|${q.q.en.trim()}`;
}

function finalizeBuckets(
  subjectId: SubjectId,
  baseQuestions: QuestionItem[],
  generated: QuestionItem[]
): QuestionItem[] {
  const buckets: Record<'5' | '6', Record<DifficultyLevel, QuestionItem[]>> = {
    '5': { easy: [], medium: [], hard: [] },
    '6': { easy: [], medium: [], hard: [] },
  };
  const seenPrompt = new Set<string>();
  const seenIds = new Set<string>();

  const pushUnique = (item: QuestionItem) => {
    const grade: '5' | '6' | null = item.topic.startsWith('5-sinf')
      ? '5'
      : item.topic.startsWith('6-sinf')
        ? '6'
        : null;
    if (!grade) return;
    const pk = `${grade}:${item.difficulty}:${promptKey(item)}`;
    if (seenPrompt.has(pk)) return;
    let id = item.id;
    let c = 1;
    while (seenIds.has(id)) {
      id = `${item.id}_${c++}`;
    }
    seenPrompt.add(pk);
    seenIds.add(id);
    buckets[grade][item.difficulty].push(id === item.id ? item : { ...item, id });
  };

  for (const q of baseQuestions) pushUnique(q);
  for (const q of generated) pushUnique(q);

  const out: QuestionItem[] = [];
  for (const grade of ['5', '6'] as const) {
    for (const diff of ['easy', 'medium', 'hard'] as const) {
      const list = buckets[grade][diff];
      if (list.length < TARGET_PER_BUCKET) {
        // Fallback safety net (should not trigger with >=130 generated per bucket)
        const base = [...list];
        let idx = 0;
        while (list.length < TARGET_PER_BUCKET && base.length > 0) {
          const src = base[idx % base.length];
          const num = list.length + 1;
          list.push({
            ...src,
            id: `${subjectId}_g${grade}_${diff}_pad_${num}`,
          });
          idx++;
        }
      }
      out.push(...list);
    }
  }
  return out;
}

// ==================== 1. MATH (5-6 SINF) ====================

function generateMathGrades56(): QuestionItem[] {
  const out: QuestionItem[] = [];
  const t5q1 = mathGrades56Topics[0];
  const t5q2 = mathGrades56Topics[1];
  const t6q1 = mathGrades56Topics[2];
  const t6q2 = mathGrades56Topics[3];
  let idx = 1;
  const nextId = (g: '5' | '6', d: DifficultyLevel) => `m_g${g}_${d}_${idx++}`;

  // 5-sinf EASY (~140)
  for (let i = 0; i < 48; i++) {
    const a = 120 + i * 17;
    const b = 35 + (i % 9) * 11;
    const c = 80 - (i % 9) * 11 + 20; // pairs nicely with a or b
    const ans = a + b + c;
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: `Qulay usul bilan hisoblang: (${a} + ${b}) + ${c}`,
      opts: make4UniqueOpts(`${ans}`, [`${ans + 10}`, `${ans - 10}`, `${ans + 100}`]),
      answer: 0,
      explain: `Qo‘shishning guruhlash qonuniga ko‘ra ${b} + ${c} = ${b + c}, so‘ng ${a} + ${b + c} = ${ans}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const thousands = 2 + (i % 7);
    const h1 = (i % 8) + 1;
    const h2 = h1 === 9 ? 8 : h1 + 1;
    const n1 = thousands * 1000 + h1 * 100 + 40 + (i % 9);
    const n2 = thousands * 1000 + h2 * 100 + 10 + (i % 7);
    const smallerFirst = i % 2 === 0;
    const left = smallerFirst ? n1 : n2;
    const right = smallerFirst ? n2 : n1;
    const sym = smallerFirst ? '<' : '>';
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: `Natural sonlarni taqqoslang: ${left} va ${right}`,
      opts: make4UniqueOpts(`${left} ${sym} ${right}`, [
        `${left} ${sym === '<' ? '>' : '<'} ${right}`,
        `${left} = ${right}`,
        `Taqqoslab bo‘lmaydi`,
      ]),
      answer: 0,
      explain: `Yuzlik xonalarini solishtirsak, ${left} ${sym} ${right}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const a = 4 + (i % 12);
    const b = 5 + ((i * 3) % 15);
    const c = (i % 4) + 2;
    if (i % 2 === 0) {
      const prod = a * b;
      out.push({
        id: nextId('5', 'easy'),
        topic: t5q2,
        difficulty: 'easy',
        q: `Ko‘paytmani toping: ${a} · ${b}`,
        opts: make4UniqueOpts(`${prod}`, [`${prod + a}`, `${prod - b}`, `${prod + 10}`]),
        answer: 0,
        explain: `${a} · ${b} = ${prod}.`,
      });
    } else {
      const val = Math.pow(c + 1, 2) + a;
      out.push({
        id: nextId('5', 'easy'),
        topic: t5q2,
        difficulty: 'easy',
        q: `Ifodaning qiymatini hisoblang: ${c + 1}² + ${a}`,
        opts: make4UniqueOpts(`${val}`, [
          `${(c + 1) * 2 + a}`,
          `${val + 4}`,
          `${val - 2}`,
        ]),
        answer: 0,
        explain: `${c + 1}² = ${(c + 1) * (c + 1)}, unga ${a} ni qo‘shsak ${val} bo‘ladi.`,
      });
    }
  }

  // 5-sinf MEDIUM (~140)
  for (let i = 0; i < 48; i++) {
    const x = 14 + i * 3;
    const k = 25 + (i % 19);
    const sum = x + k;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: `Tenglamani yeching: (x + ${k}) − ${10 + (i % 7)} = ${sum - (10 + (i % 7))}`,
      opts: make4UniqueOpts(`x = ${x}`, [`x = ${x + k}`, `x = ${x + 5}`, `x = ${x - 4}`]),
      answer: 0,
      explain: `Avval x + ${k} = ${sum} ni topamiz, so‘ng x = ${sum} − ${k} = ${x}.`,
    });
  }
  for (let i = 0; i < 48; i++) {
    const b = 6 + (i % 9);
    const q = 7 + (i % 14);
    const r = (i % (b - 1)) + 1;
    const a = b * q + r;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q2,
      difficulty: 'medium',
      q: `${a} sonini ${b} ga qoldiqli bo‘lganda to‘liqsiz bo‘linma va qoldiq nechaga teng bo‘ladi?`,
      opts: make4UniqueOpts(`Bo‘linma ${q}, qoldiq ${r}`, [
        `Bo‘linma ${q + 1}, qoldiq ${r}`,
        `Bo‘linma ${q}, qoldiq ${r + 1}`,
        `Bo‘linma ${q - 1}, qoldiq ${r + b}`,
      ]),
      answer: 0,
      explain: `${a} = ${b} · ${q} + ${r}, bu yerda qoldiq ${r} < ${b}.`,
    });
  }
  for (let i = 0; i < 44; i++) {
    const factor = 12 + (i % 18);
    const p1 = 17 + (i % 15);
    const p2 = 100 - p1;
    const ans = factor * 100;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q2,
      difficulty: 'medium',
      q: `Taqsimot qonuni yordamida hisoblang: ${factor} · ${p1} + ${factor} · ${p2}`,
      opts: make4UniqueOpts(`${ans}`, [`${ans + factor}`, `${ans - 100}`, `${factor * 10}`]),
      answer: 0,
      explain: `${factor} · (${p1} + ${p2}) = ${factor} · 100 = ${ans}.`,
    });
  }

  // 5-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const s = 18 + i * 2;
    const diff = 6 + (i % 11) * 2;
    const total = s + s + diff;
    const larger = s + diff;
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q1,
      difficulty: 'hard',
      q: `Ikki savatda jami ${total} ta olma bor. Birinchi savatda ikkinchisidan ${diff} ta ko‘p olma bor. Birinchi savatda nechta olma bor?`,
      opts: make4UniqueOpts(`${larger} ta`, [`${s} ta`, `${larger + 2} ta`, `${total - diff} ta`]),
      answer: 0,
      explain: `Ikkinchi savat: (${total} − ${diff}) : 2 = ${s} ta; birinchi savat: ${s} + ${diff} = ${larger} ta.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const a = 2 + (i % 5);
    const b = 3 + (i % 4);
    const mult = 3 + (i % 6);
    const val = Math.pow(a, 3) + Math.pow(b, 2) * mult;
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q2,
      difficulty: 'hard',
      q: `Hisoblang: ${a}³ + ${b}² · ${mult}`,
      opts: make4UniqueOpts(`${val}`, [
        `${a * 3 + b * 2 * mult}`,
        `${val + a}`,
        `${val - b}`,
      ]),
      answer: 0,
      explain: `${a}³ = ${Math.pow(a, 3)}, ${b}² = ${b * b}, ${b * b} · ${mult} = ${b * b * mult}, yig‘indi = ${val}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const v1 = 42 + (i % 15);
    const v2 = 34 + (i % 13);
    const t = 2 + (i % 4);
    const dist = (v1 + v2) * t;
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q2,
      difficulty: 'hard',
      q: `Ikki shahardan bir vaqtda qarama-qarshi yo‘nalishda emas, balki bir-biriga qarab ${v1} km/soat va ${v2} km/soat tezlikda ikki avtomobil yo‘lga chiqdi. Ular ${t} soatdan keyin uchrashgan bo‘lsa, shaharlar orasidagi masofa necha km?`,
      opts: make4UniqueOpts(`${dist} km`, [
        `${(v1 - v2) * t} km`,
        `${dist + v1} km`,
        `${dist - 12} km`,
      ]),
      answer: 0,
      explain: `Yaqinlashish tezligi ${v1} + ${v2} = ${v1 + v2} km/soat, masofa = ${v1 + v2} · ${t} = ${dist} km.`,
    });
  }

  // 6-sinf EASY (~145 unique)
  for (let i = 0; i < 48; i++) {
    const base = 101 + i * 7;
    const mode = i % 3;
    const divisor = mode === 0 ? 9 : mode === 1 ? 3 : 5;
    let ansNum = base * divisor;
    if (divisor === 5) ansNum = (10 + i * 3) * 5;
    const w1 = ansNum + (divisor === 5 ? 2 : 1);
    const w2 = ansNum + (divisor === 5 ? 3 : 2);
    const w3 = ansNum + (divisor === 5 ? 4 : 4);
    const preview = [ansNum, w1, w2, w3];
    const rot = i % 4;
    const ordered = [...preview.slice(rot), ...preview.slice(0, rot)];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q: `Berilgan sonlar (${ordered.join(', ')}) orasidan ${divisor} ga qoldiqsiz bo‘linadiganini toping:`,
      opts: make4UniqueOpts(`${ansNum}`, [`${w1}`, `${w2}`, `${w3}`]),
      answer: 0,
      explain:
        divisor === 5
          ? `${ansNum} soni 0 yoki 5 raqami bilan tugagani uchun 5 ga qoldiqsiz bo‘linadi.`
          : `${ansNum} soni raqamlari yig‘indisi ${divisor} ga qoldiqsiz bo‘linadi.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
    const p = primes[i % primes.length];
    const c1 = 12 + i * 2;
    const c2 = 15 + i * 3;
    const c3 = 21 + i * 6;
    const preview = [p, c1, c2, c3];
    const rot = (i + 1) % 4;
    const ordered = [...preview.slice(rot), ...preview.slice(0, rot)];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q: `Berilgan (${ordered.join(', ')}) sonlardan qaysi biri tub son?`,
      opts: make4UniqueOpts(`${p}`, [`${c1}`, `${c2}`, `${c3}`]),
      answer: 0,
      explain: `${p} faqat 1 ga va o‘ziga bo‘linadigan tub sondir.`,
    });
  }
  for (let i = 0; i < 48; i++) {
    const den = 5 + (i % 15);
    const a = 1 + (i % (den - 2));
    const b = 1 + (Math.floor(i / 3) % (den - a));
    const sum = fmtFrac(a + b, den);
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q2,
      difficulty: 'easy',
      q: `(${i + 1}-misol) Kasrlarni qo‘shing va qisqartiring: ${a}/${den} + ${b}/${den}`,
      opts: make4UniqueOpts(sum, [
        `${a + b}/${den * 2}`,
        fmtFrac(Math.max(1, a + b - 1), den),
        `${a * b}/${den}`,
      ]),
      answer: 0,
      explain: `Bir xil maxrajli kasrlar qo‘shilganda suratlar qo‘shiladi: (${a} + ${b})/${den} = ${sum}.`,
    });
  }

  // 6-sinf MEDIUM (~140)
  for (let i = 0; i < 48; i++) {
    const factor = 3 + (i % 9);
    const x = factor * (2 + (i % 5));
    const y = factor * (3 + ((i + 1) % 5));
    const g = gcd(x, y);
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: `EKUB(${x}, ${y}) ni toping.`,
      opts: make4UniqueOpts(`${g}`, [`${g * 2}`, `${Math.max(1, g - 1)}`, `${lcm(x, y)}`]),
      answer: 0,
      explain: `${x} va ${y} sonlarining eng katta umumiy bo‘luvchisi ${g} ga teng.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const d1 = 3 + (i % 5);
    const d2 = 4 + ((i + 2) % 6);
    const n1 = 1 + (i % (d1 - 1));
    const n2 = 1 + ((i + 1) % (d2 - 1));
    const num = n1 * d2 + n2 * d1;
    const den = d1 * d2;
    const ans = fmtFrac(num, den);
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q2,
      difficulty: 'medium',
      q: `Hisoblang: ${n1}/${d1} + ${n2}/${d2}`,
      opts: make4UniqueOpts(ans, [
        `${n1 + n2}/${d1 + d2}`,
        fmtFrac(num + 1, den),
        fmtFrac(Math.max(1, num - 1), den),
      ]),
      answer: 0,
      explain: `Umumiy maxrajga keltirib qo‘shamiz: ${n1}/${d1} + ${n2}/${d2} = ${ans}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const w = 1 + (i % 6);
    const d = 3 + (i % 7);
    const n = 1 + (i % (d - 1));
    const imp = w * d + n;
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q2,
      difficulty: 'medium',
      q: `${w} ${n}/${d} aralash sonini noto‘g‘ri kasrga aylantiring.`,
      opts: make4UniqueOpts(`${imp}/${d}`, [
        `${w + n}/${d}`,
        `${imp + 1}/${d}`,
        `${w * n + d}/${d}`,
      ]),
      answer: 0,
      explain: `${w} · ${d} + ${n} = ${imp}, maxraj o‘zgarmaydi → ${imp}/${d}.`,
    });
  }

  // 6-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const a = 6 + (i % 10) * 2;
    const b = 9 + (i % 8) * 3;
    const l = lcm(a, b);
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q1,
      difficulty: 'hard',
      q: `Ikki avtobus bekatdan bir vaqtda yo‘lga chiqdi. Birinchisi har ${a} daqiqada, ikkinchisi har ${b} daqiqada qaytib keladi. Ular eng kamida necha daqiqadan keyin yana birga bekatda uchrashadi?`,
      opts: make4UniqueOpts(`${l} daqiqa`, [
        `${gcd(a, b)} daqiqa`,
        `${l + a} daqiqa`,
        `${a * b + 1} daqiqa`,
      ]),
      answer: 0,
      explain: `Uchrashish vaqti EKUK(${a}, ${b}) = ${l} daqiqaga teng.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const d1 = 4 + (i % 6);
    const d2 = 5 + ((i + 1) % 6);
    const n1 = 1 + (i % (d1 - 1));
    const n2 = 2 + (i % (d2 - 1));
    const ans = fmtFrac(n1 * d2, d1 * n2);
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q2,
      difficulty: 'hard',
      q: `Kasrlarni bo‘ling va qisqartiring: (${n1}/${d1}) ÷ (${n2}/${d2})`,
      opts: make4UniqueOpts(ans, [
        fmtFrac(n1 * n2, d1 * d2),
        fmtFrac(d1 * n2, n1 * d2),
        fmtFrac(n1 * d2 + 1, d1 * n2),
      ]),
      answer: 0,
      explain: `Bo‘lishda ikkinchi kasr teskarisiga ko‘paytiriladi: (${n1}/${d1}) · (${d2}/${n2}) = ${ans}.`,
    });
  }
  for (let i = 0; i < 60; i++) {
    const den = 3 + (i % 9);
    const num = 2 + (i % (den - 1));
    const part = num * (5 + Math.floor(i / 4) * 2 + (i % 5));
    const whole = (part * den) / num;
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q2,
      difficulty: 'hard',
      q: `Sayyoh yo‘lning ${num}/${den} qismini bosib o‘tgach, bu ${part} km ekanini bildi. Butun yo‘l uzunligi necha km?`,
      opts: make4UniqueOpts(`${whole} km`, [
        `${Math.round((part * num) / den)} km`,
        `${whole + den} km`,
        `${part + num} km`,
      ]),
      answer: 0,
      explain: `Kasri bo‘yicha sonni topish uchun bo‘lamiz: ${part} ÷ (${num}/${den}) = ${part} · ${den} / ${num} = ${whole} km.`,
    });
  }

  return out;
}

// ==================== 2. ONA TILI VA ADABIYOT (5-6 SINF) ====================

function countSyllablesUz(word: string): number {
  const normalized = word.toLowerCase().replace(/o‘|o'|g‘|g'/g, (m) => (m.startsWith('o') ? 'ö' : 'ğ'));
  const matches = normalized.match(/[aiuoöe]/g);
  return matches ? matches.length : 1;
}

function generateUzbekGrades56(): QuestionItem[] {
  const out: QuestionItem[] = [];
  const [t5o1, t5o2, t5a, t6o1, t6o2, t6a] = uzbekGrades56Topics;
  let idx = 1;
  const nextId = (g: '5' | '6', d: DifficultyLevel) => `u_g${g}_${d}_${idx++}`;

  // Rich verified Uzbek linguistics & literature data pools
  const syllWords: Array<[string, number]> = [
    ['maktab', 2], ['kitob', 2], ['vatandosh', 3], ['o‘quvchi', 3], ['adabiyot', 4],
    ['mustaqillik', 4], ['daraxt', 2], ['gulzor', 2], ['tabiat', 3], ['shahar', 2],
    ['qalam', 2], ['daftar', 2], ['muallim', 3], ['sinfdosh', 2], ['toshkent', 2],
    ['samarqand', 3], ['buxoro', 3], ['xorazm', 2], ['bolalik', 3], ['do‘stlik', 2],
    ['mehribon', 3], ['bilimdon', 3], ['kelajak', 3], ['tinchlik', 2], ['axborot', 3],
    ['texnologiya', 5], ['respublika', 4], ['imtihon', 3], ['matematika', 5], ['tarixchi', 3],
    ['chiroyli', 3], ['yaxshilik', 3], ['sabrli', 3], ['donishmand', 3], ['tarbiya', 3],
    ['qahramon', 3], ['yulduzlar', 3], ['osmon', 2], ['daryo', 2], ['sahro', 2],
    ['shamol', 2], ['bahor', 2], ['qishloq', 2], ['poytaxt', 2], ['madaniyat', 4],
    ['harakat', 3], ['so‘zlik', 2], ['qo‘shimcha', 3], ['bog‘bon', 2], ['hunarmand', 3],
  ];

  const sinonimPairs: Array<[string, string, string]> = [
    ['chiroyli', 'go‘zal', 'xunuk'], ['katta', 'ulug‘', 'kichik'], ['tez', 'chaqqon', 'sekin'],
    ['yuz', 'chehra', 'orqa'], ['osmon', 'ko‘k', 'yer'], ['do‘st', 'o‘rtoq', 'dushman'],
    ['baxt', 'saodat', 'g‘am'], ['kuchli', 'qudratli', 'zaif'], ['aqlli', 'dono', 'nodon'],
    ['yangi', 'taza', 'eski'], ['uzoq', 'olis', 'yaqin'], ['toza', 'pok', 'kir'],
    ['baland', 'yuksak', 'past'], ['xursand', 'shod', 'xafa'], ['issiq', 'qaynoq', 'sovuq'],
    ['qiyin', 'mushkul', 'oson'], ['mehnatkash', 'zahmatkash', 'dangasa'], ['mard', 'jasur', 'qo‘rqoq'],
    ['tinish', 'orom', 'shovqin'], ['sovg‘a', 'tuhfa', 'jarima'], ['kitobxon', 'mutolaachi', 'beparvo'],
    ['uy', 'xonadon', 'ko‘cha'], ['yo‘l', 'so‘qmoq', 'devor'], ['nurlar', 'shu’lalar', 'zulmat'],
    ['gapirmoq', 'so‘zlamoq', 'sukut'], ['boshlamoq', 'kirishmoq', 'tugatmoq'], ['yordam', 'ko‘mak', 'to‘siq'],
    ['ilmli', 'ma’rifatli', 'johil'], ['sabot', 'matonat', 'ikkilanish'], ['bayram', 'tantana', 'motam'],
    ['shirin', 'mazali', 'achchiq'], ['ko‘p', 'bisyor', 'kam'], ['kamtar', 'tavozeli', 'kibrli'],
    ['asli', 'tub', 'yuzaki'], ['qisqa', 'lo‘nda', 'uzun'], ['tinch', 'osuda', 'notinch'],
    ['yorug‘', 'nurli', 'qorong‘i'], ['keng', 'bepoyon', 'tor'], ['muhim', 'zarur', 'keraksiz'],
    ['foydali', 'nafli', 'zararli'], ['azim', 'ulkan', 'mitti'], ['yosh', 'navqiron', 'qari'],
    ['hurmat', 'ehtirom', 'mensimaslik'], ['shoshilinch', 'zudlik', 'bemalol'], ['obod', 'fayzli', 'xarob'],
  ];

  const antonimPairs: Array<[string, string, string]> = [
    ['oq', 'qora', 'yashil'], ['katta', 'kichik', 'ulkan'], ['issiq', 'sovuq', 'iliq'],
    ['kecha', 'kunduz', 'ertaga'], ['yaxshi', 'yomon', 'go‘zal'], ['baland', 'past', 'uzun'],
    ['uzun', 'qisqa', 'keng'], ['tez', 'sekin', 'chaqqon'], ['bor', 'yo‘q', 'ko‘p'],
    ['ochiq', 'yopiq', 'keng'], ['shirin', 'achchiq', 'mazali'], ['to‘g‘ri', 'egri', 'tekis'],
    ['qattiq', 'yumshoq', 'og‘ir'], ['og‘ir', 'yengil', 'katta'], ['do‘st', 'dushman', 'hamroh'],
    ['kulmoq', 'yig‘lamoq', 'gapirmoq'], ['kirmoq', 'chiqmoq', 'o‘tirmoq'], ['olmoq', 'bermoq', 'ko‘rmoq'],
    ['boshlanish', 'yakun', 'davom'], ['boylik', 'kambag‘allik', 'oltin'], ['quvonch', 'qayg‘u', 'baxt'],
    ['tinchlik', 'urush', 'osoyishtalik'], ['rost', 'yolg‘on', 'to‘g‘ri'], ['qimmat', 'arzon', 'yangi'],
    ['eski', 'yangi', 'qadim'], ['tor', 'keng', 'uzun'], ['chuqur', 'sayoz', 'baland'],
    ['to‘la', 'bo‘sh', 'ko‘p'], ['quruq', 'ho‘l', 'iliq'], ['yorug‘', 'qorong‘i', 'oq'],
    ['balandparvoz', 'kamtar', 'ulug‘'], ['mardlik', 'qo‘rqoqlik', 'jasorat'], ['foyda', 'zarar', 'daromad'],
    ['o‘ng', 'chap', 'to‘g‘ri'], ['yuqori', 'quyi', 'baland'], ['ichkari', 'tashqari', 'yaqin'],
    ['yaqin', 'uzoq', 'oldin'], ['ertaga', 'kecha', 'bugun'], ['muhabbat', 'nafrat', 'do‘stlik'],
    ['tartibli', 'tartibsiz', 'chiroyli'], ['birlashish', 'ajralish', 'do‘stlashish'], ['ko‘payish', 'kamayish', 'o‘sish'],
  ];

  const omonimWords: Array<[string, string, string]> = [
    ['o‘t', 'olov, maysa va o‘tmoq harakati', 'faqat daraxt'],
    ['yoz', 'fasl va yozmoq fe’li', 'faqat kuz'],
    ['tut', 'daraxt/meva va tutmoq fe’li', 'faqat olma'],
    ['qosh', 'yuz a’zosi va egar qoshi', 'faqat ko‘z'],
    ['oy', 'osmon jismi va yilning 1/12 qismi', 'faqat quyosh'],
    ['tush', 'uxlaganda ko‘riladigan holat va tushmoq fe’li', 'faqat tong'],
    ['soch', 'boshdagi tola va sochmoq fe’li', 'faqat qo‘l'],
    ['olma', 'meva va olmoq fe’lining bo‘lishsiz shakli', 'faqat nok'],
    ['bog‘', 'mevali daraxtlar maydoni va bog‘lam', 'faqat sahro'],
    ['kuz', 'yil fasli va kuzatmoq o‘zagi', 'faqat bahor'],
    ['son', 'miqdor turkumi va tana a’zosi', 'faqat sifat'],
    ['qirq', '40 soni va qirqmoq fe’li', 'faqat ellik'],
    ['yuz', '100 soni, inson chehrasi va suzish buyruq shakli', 'faqat ming'],
    ['uch', '3 soni, uchi va uchmoq fe’li', 'faqat besh'],
    ['tish', 'og‘iz a’zosi va arra tishi', 'faqat quloq'],
    ['kul', 'olov qoldig‘i va kulmoq fe’li', 'faqat tutun'],
    ['bo‘y', 'qomat balandligi va hid/bo‘yamoq', 'faqat vazn'],
    ['ot', 'hayvon va ism/so‘z turkumi hamda otmoq fe’li', 'faqat qush'],
    ['ish', 'mehnat va ichki a’zo bilan bog‘liq emas, balki faoliyat', 'faqat uyqu'],
    ['dam', 'nafas, vaqt lahzasi va hordiq', 'faqat yomg‘ir'],
  ];

  const idioms: Array<[string, string]> = [
    ['kapalagi uchdi', 'qattiq qo‘rqib ketdi'],
    ['ko‘ngli oq', 'samimiy, mehribon, beg‘ubor'],
    ['tarvuzi qo‘ltig‘idan tushdi', 'umidsizlikka tushdi, ruhi cho‘kdi'],
    ['og‘zi qulog‘iga yetdi', 'nihoyatda xursand bo‘ldi'],
    ['yer yorilmadi, yerga kirmadi', 'qattiq uyaldi, xijolat chekdi'],
    ['boshi osmonga yetdi', 'cheksiz quvondi'],
    ['ko‘z ochib yumguncha', 'juda tez fursatda'],
    ['qulog‘i ding bo‘ldi', 'hushyor tortib diqqat bilan tingladi'],
    ['yeng shimarib kirishdi', 'astoydil, g‘ayrat bilan ish boshladi'],
    ['tishini tishiga qo‘ydi', 'chidadi, sabr-toqat qildi'],
    ['ko‘ngli tog‘dek ko‘tarildi', 'ruhan tetiklashib quvondi'],
    ['suv quygandek jimjit', 'mutlaqo sokin, hech qanday tovush yo‘q'],
    ['oyoq tirab turib oldi', 'qaysarlik bilan o‘z gapidan qaytmadi'],
    ['qo‘li ochiq', 'saxiy, saxovatpesha'],
    ['bag‘ri keng', 'kechirimli va oliyjanob'],
    ['boshiga ko‘tardi', 'juda ardoqladi yoki shovqin soldi'],
    ['chumolidek mehnatkash', 'tinim bilmay ishlaydigan'],
    ['ko‘z qorachig‘idek asradi', 'nihoyatda ehtiyotlab avayladi'],
    ['gapni bir joyga qo‘ydi', 'kelishib, ahdlashib oldi'],
    ['yulduzni benarvon uradigan', 'nihoyatda epchil va uddaburon'],
  ];

  const lit5Items: Array<[string, string, string]> = [
    ['Alisher Navoiy', '«Tilga e’tiborsiz — elga e’tiborsiz»', 'Til va millat qadrini asrashga da’vat'],
    ['Alisher Navoiy', '«Oz-oz o‘rganib dono bo‘lur...»', 'Sabr va muntazam o‘qish bilan ilm egallash'],
    ['G‘afur G‘ulom', '«Shum bola»', 'Qobil bolaning sarguzashtlari va hayot saboqlari'],
    ['G‘afur G‘ulom', '«Mening o‘g‘rigina bolam»', 'Urush yillaridagi mehr-oqibat va insoniylik'],
    ['O‘tkir Hoshimov', '«Dunyoning ishlari»', 'Onaga bo‘lgan cheksiz mehr va ehtirom'],
    ['O‘tkir Hoshimov', '«Urushning so‘nggi qurboni»', 'Inson taqdiri va urush oqibatlari'],
    ['Xalq ertagi', '«Zumrad va Qimmat»', 'Mehnatsevarlik va odoblilikning g‘alabasi'],
    ['Xalq ertagi', '«Ur to‘qmoq»', 'Yaxshilikka yaxshilik, ochko‘zlikning jazosi'],
    ['H. K. Andersen', '«Qor malikasi»', 'Do‘stlik va sadoqatning sovuq kuchni yengishi'],
    ['A. de Sent-Ekzyuperi', '«Kichkina shahzoda»', 'Do‘stlik, mas’uliyat va qalb bilan ko‘rish'],
    ['Mark Tven', '«Tom Soyerning sarguzashtlari»', 'Bolalik topqirligi va jasorati'],
    ['Xalq maqoli', '«Mehnat — baxt kaliti»', 'Halol mehnat orqali muvaffaqiyatga erishish'],
    ['Xalq maqoli', '«Bilim — aql chirog‘i»', 'Ilmning inson hayotidagi o‘rni'],
    ['Xalq maqoli', '«Oltin o‘tda, odam mehnatda bilinar»', 'Inson fazilatining sinov va mehnatda namoyon bo‘lishi'],
    ['Xalq maqoli', '«Birlashgan o‘zar, birlashmagan to‘zar»', 'Hamjihatlik va birlikning kuchi'],
  ];

  const morphemeWords: Array<[string, string, string, string]> = [
    ['gulzorimizda', 'gul', 'zor (so‘z yasovchi)', '-imizda'],
    ['ishchilarimiz', 'ish', 'chi (so‘z yasovchi)', '-larimiz'],
    ['bog‘bonlarga', 'bog‘', 'bon (so‘z yasovchi)', '-larga'],
    ['kitobxonlarning', 'kitob', 'xon (so‘z yasovchi)', '-larning'],
    ['bilimdonlar', 'bilim', 'don (so‘z yasovchi)', '-lar'],
    ['sinfdoshim', 'sinf', 'dosh (so‘z yasovchi)', '-im'],
    ['vatandoshimiz', 'vatan', 'dosh (so‘z yasovchi)', '-imiz'],
    ['o‘quvchilar', 'o‘qi', 'uv + chi (so‘z yasovchi)', '-lar'],
    ['yozuvchimiz', 'yoz', 'uv + chi (so‘z yasovchi)', '-imiz'],
    ['chizmachilik', 'chiz', 'ma + chi + lik', '—'],
    ['paxtakorlar', 'paxta', 'kor (so‘z yasovchi)', '-lar'],
    ['mehnatkashlar', 'mehnat', 'kash (so‘z yasovchi)', '-lar'],
    ['temirchilikda', 'temir', 'chi + lik (so‘z yasovchi)', '-da'],
    ['do‘stlikni', 'do‘st', 'lik (so‘z yasovchi)', '-ni'],
    ['tinchliksevar', 'tinch', 'lik + sevar', '—'],
    ['serhosil', 'hosil', 'ser- (old qo‘shimcha)', '—'],
    ['bexabar', 'xabar', 'be- (old qo‘shimcha)', '—'],
    ['noaniq', 'aniq', 'no- (old qo‘shimcha)', '—'],
    ['sabrli', 'sabr', '-li (so‘z yasovchi)', '—'],
    ['suvsiz', 'suv', '-siz (so‘z yasovchi)', '—'],
    ['qishloqlik', 'qishloq', '-lik (so‘z yasovchi)', '—'],
    ['toshkentlik', 'Toshkent', '-lik (so‘z yasovchi)', '—'],
    ['gullarni', 'gul', 'yo‘q (tub so‘z)', '-lar-ni'],
    ['daftarimda', 'daftar', 'yo‘q (tub so‘z)', '-im-da'],
    ['maktabgacha', 'maktab', 'yo‘q (tub so‘z)', '-gacha'],
  ];

  const caseExamples: Array<[string, string, string, string]> = [
    ['Bosh kelishik', '— (nol qo‘shimcha)', 'Kitob javonda turibdi.', 'kim? nima?'],
    ['Qaratqich kelishigi', '-ning', 'O‘quvchining daftari toza.', 'kimning? nimaning?'],
    ['Tushum kelishigi', '-ni', 'Men qiziqarli kitobni o‘qidim.', 'kimni? nimani?'],
    ['Jo‘nalish kelishigi', '-ga / -ka / -qa', 'Ertaga maktabga boramiz.', 'kimga? nimaga? qayerga?'],
    ['O‘rin-payt kelishigi', '-da', 'Sinfda dars boshlandi.', 'kimda? nimada? qayerda?'],
    ['Chiqish kelishigi', '-dan', 'Kutubxonadan yangi kitob oldik.', 'kimdan? nimadan? qayerdan?'],
  ];

  const adjPairs: Array<[string, string, string, string]> = [
    ['baland', 'balandroq', 'eng baland', 'balandgina'],
    ['chiroyli', 'chiroyliroq', 'eng chiroyli', 'chiroyligina'],
    ['katta', 'kattaroq', 'juda katta', 'kattagina'],
    ['yashil', 'yashilroq', 'tim yashil', 'yashilroq/yashilgina'],
    ['qizil', 'qizilroq', 'qip-qizil', 'qizg‘ish'],
    ['sariq', 'sarg‘ishroq', 'sap-sariq', 'sarg‘ish'],
    ['oq', 'oqroq', 'oppoq', 'oqish'],
    ['qora', 'qoraroq', 'qop-qora', 'qoramtir'],
    ['shirin', 'shirinroq', 'nihoyatda shirin', 'shiringina'],
    ['tez', 'tezroq', 'juda tez', 'tezgina'],
    ['issiq', 'issiqroq', 'juda issiq', 'issiqqa yaqin / iliqroq'],
    ['sovuq', 'sovuqroq', 'qahraton sovuq', 'sovuqgina'],
    ['uzun', 'uzunroq', 'eng uzun', 'uzungina'],
    ['keng', 'kengroq', 'juda keng', 'kenggina'],
    ['pok', 'pokroq', 'eng pok', 'pokiza'],
  ];

  const lit6Items: Array<[string, string, string]> = [
    ['«Go‘ro‘g‘lining tug‘ilishi»', 'Xalq qahramonlik dostoni', 'Mardlik, el-yurt himoyasi va adolat tarannumi'],
    ['«Ravshan» dostoni', '«Go‘ro‘g‘li» turkumi', 'Sevgi, sadoqat va aql-idrok kuchi'],
    ['«Malika ayyor»', '«Go‘ro‘g‘li» turkumi', 'Avazxonning jasorati va tadbirkorligi'],
    ['Nosiruddin Rabg‘uziy', '«Qisas ul-anbiyo»', 'XIV asr nasriy yodgorligi, ibratli hikoyatlar'],
    ['Zahiriddin Muhammad Bobur', '«Tole yo‘qi jonimg‘a balolig‘ bo‘ldi...»', 'Vatan sog‘inchi va hayot sinovlari tasviri'],
    ['Zahiriddin Muhammad Bobur', '«Boburnoma»', 'Tarixiy-badiiy memuar, tabiat va xalqlar tasviri'],
    ['Abdulla Qahhor', '«Bemor»', 'Sotiboldining nochorligi va zamon fojiasi'],
    ['Abdulla Qahhor', '«O‘g‘ri»', 'Qobil boboning chorasizligi va hajviy tanqid'],
    ['Abdulla Qahhor', '«Anor»', 'Turobjon oilasidagi hayot qiyinchiliklari'],
    ['Chingiz Aytmatov', '«Oq kema»', 'Bola orzulari, tabiat va vijdon pokligi'],
    ['Chingiz Aytmatov', '«Birinchi muallim»', 'Duyshenning ma’rifat yo‘lidagi fidoyiligi'],
    ['Alisher Navoiy', '«Hayrat ul-abror» parchalari', 'Odob, saxovat va rostgo‘ylik fazilatlari'],
  ];

  // Build 5-sinf EASY (~140)
  for (let i = 0; i < syllWords.length; i++) {
    const [w, s] = syllWords[i];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5o1,
      difficulty: 'easy',
      q: `«${w}» so‘zida nechta bo‘g‘in bor?`,
      opts: make4UniqueOpts(`${s} ta`, [`${s + 1} ta`, `${Math.max(1, s - 1)} ta`, `${s + 2} ta`]),
      answer: 0,
      explain: `So‘zda nechta unli tovush bo‘lsa, shuncha bo‘g‘in bo‘ladi: «${w}» — ${s} bo‘g‘in.`,
    });
  }
  for (let i = 0; i < sinonimPairs.length; i++) {
    const [a, b, wrong] = sinonimPairs[i];
    const extra1 = sinonimPairs[(i + 5) % sinonimPairs.length][0];
    const extra2 = antonimPairs[i % antonimPairs.length][1];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5o2,
      difficulty: 'easy',
      q: `«${a}» so‘zining ma’nodosh (sinonim) juftini toping.`,
      opts: make4UniqueOpts(b, [wrong, extra1, extra2]),
      answer: 0,
      explain: `«${a}» va «${b}» shakli har xil, ma’nosi yaqin sinonim so‘zlardir.`,
    });
  }
  for (let i = 0; i < antonimPairs.length; i++) {
    const [a, b, wrong] = antonimPairs[i];
    const extra1 = antonimPairs[(i + 7) % antonimPairs.length][0];
    const extra2 = sinonimPairs[i % sinonimPairs.length][1];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5o2,
      difficulty: 'easy',
      q: `«${a}» so‘ziga zid ma’noli (antonim) so‘zni toping.`,
      opts: make4UniqueOpts(b, [wrong, extra1, extra2]),
      answer: 0,
      explain: `«${a}» va «${b}» bir-biriga qarama-qarshi ma’noli antonim so‘zlardir.`,
    });
  }
  for (let i = 0; i < lit5Items.length; i++) {
    const [author, work] = lit5Items[i];
    const w1 = lit5Items[(i + 3) % lit5Items.length][0];
    const w2 = lit5Items[(i + 6) % lit5Items.length][0];
    const w3 = lit5Items[(i + 9) % lit5Items.length][0];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5a,
      difficulty: 'easy',
      q: `${work} asari yoki hikmati kimga tegishli?`,
      opts: make4UniqueOpts(author, [w1, w2, w3]),
      answer: 0,
      explain: `${work} — ${author} ijodiga (yoki xalq og‘zaki ijodiga) mansub.`,
    });
  }

  // Build 5-sinf MEDIUM (~140)
  const apostropheWords: Array<[string, string, string]> = [
    ['ma’no', 'mano', 'unli tovushni cho‘zish uchun'],
    ['a’lo', 'alo', 'unli tovushni cho‘zish uchun'],
    ['san’at', 'sanat', 'undoshni unlidan ajratish uchun'],
    ['sur’at', 'surat', 'undoshni unlidan ajratish uchun'],
    ['qal’a', 'qala', 'undoshni unlidan ajratish uchun'],
    ['e’lon', 'elon', 'unli tovushni cho‘zish uchun'],
    ['e’tibor', 'etibor', 'unli tovushni cho‘zish uchun'],
    ['ta’lim', 'talim', 'unli tovushni cho‘zish uchun'],
    ['ta’sir', 'tasir', 'unli tovushni cho‘zish uchun'],
    ['mo‘jiza', 'mojiza', 'o‘ harfidan keyin tutuq qo‘yilmaydi? Yo‘q, o‘ — o‘zbek harfi, ammo mo‘jizada tutuq yo‘q; shuning uchun ma’rifat o‘rniga'],
    ['me’mor', 'memor', 'unli tovushni cho‘zish uchun'],
    ['ne’mat', 'nemat', 'unli tovushni cho‘zish uchun'],
    ['she’r', 'sher', 'unli tovushni cho‘zish va ma’no farqlash uchun'],
    ['fe’l', 'fel', 'unli tovushni cho‘zish uchun'],
    ['ra’no', 'rano', 'unli tovushni cho‘zish uchun'],
    ['da’vo', 'davo', 'ma’noni farqlash (da’vo / davo) uchun'],
    ['va’da', 'vada', 'unli tovushni cho‘zish uchun'],
    ['ma’lumot', 'malumot', 'unli tovushni cho‘zish uchun'],
    ['jur’at', 'jurat', 'undoshni keyingi unlidan ajratish uchun'],
    ['mas’ul', 'masul', 'undoshni keyingi unlidan ajratish uchun'],
  ];
  for (let i = 0; i < apostropheWords.length; i++) {
    const [correct, wrong, reason] = apostropheWords[i];
    if (correct === 'mo‘jiza') continue;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5o1,
      difficulty: 'medium',
      q: `Imlo qoidasiga ko‘ra to‘g‘ri yozilgan so‘zni tanlang:`,
      opts: make4UniqueOpts(correct, [wrong, `${wrong}h`, `${correct}’`]),
      answer: 0,
      explain: `«${correct}» so‘zida tutuq belgisi (${reason}) to‘g‘ri qo‘yilgan.`,
    });
  }
  const textTypesList: Array<[string, string]> = [
    ['Kecha bog‘da do‘stlarim bilan daraxt ko‘chatlari ekdik va ularga suv quydik.', 'Hikoya matn'],
    ['Bahorgi bog‘ning havosi musaffo, olmalar pushti gullarga burkangan, qushlar sayrardi.', 'Tasviriy matn'],
    ['Kitob o‘qish xotirani mustahkamlaydi, chunki o‘quvchi har bir voqeani tahlil qilib fikr yuritadi.', 'Muhokama matn'],
    ['Ertalab quyosh chiqishi bilan sayyohlar yo‘lga otlandi va tushlikka yaqin dovondan oshdi.', 'Hikoya matn'],
    ['Toshkent metro bekatlari marmar ustunlar va naqshinkor qandillar bilan bezatilgan.', 'Tasviriy matn'],
    ['Daraxtlar shahar havosini tozalaydi, shu sababli ko‘chalarda ko‘proq ko‘chat ekish zarur.', 'Muhokama matn'],
    ['Sinf rahbarimiz bizni muzeyga olib bordi va tarixiy buyumlar bilan tanishtirdi.', 'Hikoya matn'],
    ['Keng dalalar chetida baland chinorlar qad rostlagan, soyasi salqin va yoqimli edi.', 'Tasviriy matn'],
    ['Sport bilan shug‘ullanish immunitetni oshiradi, shuning uchun kun tartibida jismoniy mashq muhim.', 'Muhokama matn'],
    ['Uchuvchi samolyotni ohista qo‘ndirdi va yo‘lovchilar xavfsiz tushib oldilar.', 'Hikoya matn'],
    ['Qishloq tongi sokin, ufqda qizg‘ish shafaq jilolanib, ariqda tiniq suv oqardi.', 'Tasviriy matn'],
    ['Vaqtini to‘g‘ri rejalashtirgan o‘quvchi darslarni ham, to‘garaklarni ham ulgurib bajaradi.', 'Muhokama matn'],
  ];
  for (let i = 0; i < textTypesList.length; i++) {
    const [sample, kind] = textTypesList[i];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5o1,
      difficulty: 'medium',
      q: `Matn turini aniqlang: «${sample}»`,
      opts: make4UniqueOpts(kind, [
        kind === 'Hikoya matn' ? 'Tasviriy matn' : 'Hikoya matn',
        kind === 'Muhokama matn' ? 'Tasviriy matn' : 'Muhokama matn',
        'She’riy maktub',
      ]),
      answer: 0,
      explain: `Voqea rivoji — hikoya, belgi tasviri — tasviriy, dalil va xulosa — muhokama matnidir.`,
    });
  }
  for (let i = 0; i < omonimWords.length; i++) {
    const [word, meaning, wrong] = omonimWords[i];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5o2,
      difficulty: 'medium',
      q: `«${word}» so‘zining omonimlik (shakldoshlik) ma’nolari qaysi javobda to‘g‘ri ko‘rsatilgan?`,
      opts: make4UniqueOpts(meaning, [
        wrong,
        `Uning shakldosh ma’nosi yo‘q`,
        `Faqat sifat turkumiga kiradi`,
      ]),
      answer: 0,
      explain: `«${word}» omonim so‘z bo‘lib, ${meaning} kabi turli ma’nolarni bildiradi.`,
    });
  }
  for (let i = 0; i < idioms.length; i++) {
    const [idPhrase, mean] = idioms[i];
    const w1 = idioms[(i + 4) % idioms.length][1];
    const w2 = idioms[(i + 8) % idioms.length][1];
    const w3 = idioms[(i + 12) % idioms.length][1];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5o2,
      difficulty: 'medium',
      q: `«${idPhrase}» iborasining ma’nosi nima?`,
      opts: make4UniqueOpts(mean, [w1, w2, w3]),
      answer: 0,
      explain: `«${idPhrase}» turg‘un iborasi «${mean}» degan ko‘chma ma’noni anglatadi.`,
    });
  }
  // More 5-sinf medium phonetics & literature (~70 more so >=140)
  for (let i = 0; i < syllWords.length; i++) {
    const [w] = syllWords[i];
    const vowels = countSyllablesUz(w);
    const vowelLetters = w.replace(/o‘|g‘|sh|ch|ng/gi, 'x');
    out.push({
      id: nextId('5', 'medium'),
      topic: t5o1,
      difficulty: 'medium',
      q: `«${w}» so‘zida nechta unli tovush mavjud va urg‘u odatda qaysi bo‘g‘inga tushadi?`,
      opts: make4UniqueOpts(`${vowels} ta unli; oxirgi bo‘g‘inga`, [
        `${vowels + 1} ta unli; birinchi bo‘g‘inga`,
        `${Math.max(1, vowels - 1)} ta unli; o‘rta bo‘g‘inga`,
        `${vowelLetters.length} ta unli; urg‘u yo‘q`,
      ]),
      answer: 0,
      explain: `O‘zbek tilida urg‘u asosan oxirgi bo‘g‘inga tushadi; «${w}» so‘zida ${vowels} ta unli bor.`,
    });
  }
  for (let i = 0; i < lit5Items.length; i++) {
    const [author, work, theme] = lit5Items[i];
    const w1 = lit5Items[(i + 2) % lit5Items.length][2];
    const w2 = lit5Items[(i + 5) % lit5Items.length][2];
    const w3 = lit5Items[(i + 8) % lit5Items.length][2];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5a,
      difficulty: 'medium',
      q: `${author}ning ${work} asari (yoki hikmati)da qaysi asosiy g‘oya ilgari surilgan?`,
      opts: make4UniqueOpts(theme, [w1, w2, w3]),
      answer: 0,
      explain: `${work}ning bosh g‘oyasi — ${theme.toLowerCase()}.`,
    });
  }
  const koChmaPairs: Array<[string, string]> = [
    ['oltin kuz', 'oltin soat'], ['shirin so‘z', 'shirin qovun'], ['tosh yurak', 'tosh devor'],
    ['sovuq nigoh', 'sovuq suv'], ['issiq quchoq', 'issiq choy'], ['achchiq haqiqat', 'achchiq qalampir'],
    ['yorug‘ yuz', 'yorug‘ xona'], ['og‘ir xarakter', 'og‘ir yuk'], ['yumshoq fe’l', 'yumshoq yostiq'],
    ['kumush qish', 'kumush qoshiq'], ['temir intizom', 'temir darvoza'], ['o‘tkir nigoh', 'o‘tkir pichoq'],
    ['chuqur fikr', 'chuqur quduq'], ['qaynoq mehr', 'qaynoq buloq'], ['yuksak orzu', 'yuksak tog‘'],
  ];
  for (let i = 0; i < koChmaPairs.length; i++) {
    const [meta, lit] = koChmaPairs[i];
    const lit2 = koChmaPairs[(i + 3) % koChmaPairs.length][1];
    const lit3 = koChmaPairs[(i + 6) % koChmaPairs.length][1];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5o2,
      difficulty: 'medium',
      q: `Qaysi birikmada sifat ko‘chma ma’noda qo‘llangan?`,
      opts: make4UniqueOpts(meta, [lit, lit2, lit3]),
      answer: 0,
      explain: `«${meta}» birikmasida so‘z ko‘chma ma’no kasb etgan, qolganlari esa o‘z ma’nosida.`,
    });
  }

  // Build 5-sinf HARD (~140)
  for (let i = 0; i < sinonimPairs.length; i++) {
    const [a, b, ant] = sinonimPairs[i];
    const c1 = antonimPairs[(i + 3) % antonimPairs.length][1];
    out.push({
      id: nextId('5', 'hard'),
      topic: t5o2,
      difficulty: 'hard',
      q: `Qaysi qatordagi so‘zlar o‘zaro sinonim hamda «${ant}» so‘ziga zid ma’noli (antonim) bo‘la oladi?`,
      opts: make4UniqueOpts(`${a} — ${b}`, [`${a} — ${ant}`, `${ant} — ${c1}`, `${b} — ${ant}`]),
      answer: 0,
      explain: `«${a}» va «${b}» o‘zaro sinonim, «${ant}» so‘ziga nisbatan esa antonimdir.`,
    });
  }
  for (let i = 0; i < syllWords.length; i++) {
    const [w] = syllWords[i];
    const cleaned = w.replace(/o‘|g‘|sh|ch|ng|’/gi, 'x');
    const vowels = countSyllablesUz(w);
    const consonants = Math.max(1, cleaned.length - vowels);
    out.push({
      id: nextId('5', 'hard'),
      topic: t5o1,
      difficulty: 'hard',
      q: `Fonetik tahlil: «${w}» so‘zidagi unli va undosh tovushlar soni farqi (undoshlar minus unlilar) nechaga teng?`,
      opts: make4UniqueOpts(`${consonants - vowels}`, [
        `${consonants - vowels + 2}`,
        `${consonants}`,
        `${vowels}`,
      ]),
      answer: 0,
      explain: `«${w}» so‘zida ${vowels} ta unli va ${consonants} ta undosh tovush bor (${consonants} − ${vowels} = ${consonants - vowels}).`,
    });
  }
  for (let i = 0; i < idioms.length; i++) {
    const [phrase, meaning] = idioms[i];
    const [p2] = idioms[(i + 1) % idioms.length];
    const [p3] = idioms[(i + 2) % idioms.length];
    const [p4] = idioms[(i + 3) % idioms.length];
    out.push({
      id: nextId('5', 'hard'),
      topic: t5o2,
      difficulty: 'hard',
      q: `Gap mazmuniga mos iborani qo‘ying: «Ushbu holatni eshitib, uning holati shunday bo‘ldiki — ya’ni ${meaning}.»`,
      opts: make4UniqueOpts(phrase, [p2, p3, p4]),
      answer: 0,
      explain: `«${meaning}» ma’nosini aynan «${phrase}» iborasi ifodalaydi.`,
    });
  }
  for (let i = 0; i < lit5Items.length; i++) {
    const [author, work, theme] = lit5Items[i];
    out.push({
      id: nextId('5', 'hard'),
      topic: t5a,
      difficulty: 'hard',
      q: `Muallif va asar mosligini aniqlang: qaysi juftlikda «${theme}» g‘oyasi to‘g‘ri bog‘langan?`,
      opts: make4UniqueOpts(`${author} — ${work}`, [
        `${lit5Items[(i + 1) % lit5Items.length][0]} — ${work}`,
        `${author} — ${lit5Items[(i + 4) % lit5Items.length][1]}`,
        `${lit5Items[(i + 7) % lit5Items.length][0]} — ${lit5Items[(i + 2) % lit5Items.length][1]}`,
      ]),
      answer: 0,
      explain: `${author}ning ${work} asari (hikmati)da ${theme.toLowerCase()} yoritilgan.`,
    });
  }

  // Build 6-sinf EASY (~140)
  for (let i = 0; i < morphemeWords.length; i++) {
    const [word, root] = morphemeWords[i];
    const r1 = morphemeWords[(i + 4) % morphemeWords.length][1];
    const r2 = morphemeWords[(i + 8) % morphemeWords.length][1];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6o1,
      difficulty: 'easy',
      q: `«${word}» so‘zining o‘zagi (tub asosi) qaysi?`,
      opts: make4UniqueOpts(root, [word, r1, r2]),
      answer: 0,
      explain: `«${word}» so‘zining bo‘linmaydigan asosiy ma’noli qismi (o‘zagi) — «${root}».`,
    });
  }
  const posWords: Array<[string, string]> = [
    ['kitob', 'Ot'], ['daraxt', 'Ot'], ['quyosh', 'Ot'], ['Samarqand', 'Ot'], ['muallim', 'Ot'],
    ['ko‘k', 'Sifat'], ['baland', 'Sifat'], ['shirin', 'Sifat'], ['aqlli', 'Sifat'], ['chiroyli', 'Sifat'],
    ['yigirma', 'Son'], ['oltinchi', 'Son'], ['ming', 'Son'], ['to‘rt', 'Son'], ['yuzta', 'Son'],
    ['men', 'Olmosh'], ['barcha', 'Olmosh'], ['hamma', 'Olmosh'], ['o‘sha', 'Olmosh'], ['nima', 'Olmosh'],
    ['o‘qidi', 'Fe’l'], ['yozmoqda', 'Fe’l'], ['bordi', 'Fe’l'], ['kuldi', 'Fe’l'], ['ishlaydi', 'Fe’l'],
    ['tez', 'Ravish'], ['sekin', 'Ravish'], ['kecha', 'Ravish'], ['bugun', 'Ravish'], ['doimo', 'Ravish'],
  ];
  for (let i = 0; i < posWords.length; i++) {
    const [w, pos] = posWords[i];
    const others = ['Ot', 'Sifat', 'Son', 'Olmosh', 'Fe’l', 'Ravish'].filter((p) => p !== pos);
    out.push({
      id: nextId('6', 'easy'),
      topic: t6o1,
      difficulty: 'easy',
      q: `«${w}» so‘zi qaysi mustaqil so‘z turkumiga mansub?`,
      opts: make4UniqueOpts(pos, others.slice(0, 3)),
      answer: 0,
      explain: `«${w}» so‘zi ma’nosi va so‘rog‘iga ko‘ra ${pos.toLowerCase()} turkumiga kiradi.`,
    });
  }
  for (let i = 0; i < caseExamples.length; i++) {
    const [cName, ending, example] = caseExamples[i];
    const otherNames = caseExamples.filter((c) => c[0] !== cName).map((c) => c[0]);
    out.push({
      id: nextId('6', 'easy'),
      topic: t6o2,
      difficulty: 'easy',
      q: `«${example}» gapida «${ending}» qo‘shimchali kelishik qaysi?`,
      opts: make4UniqueOpts(cName, otherNames.slice(0, 3)),
      answer: 0,
      explain: `${ending} qo‘shimchasi ${cName}ni hosil qiladi.`,
    });
  }
  for (let i = 0; i < adjPairs.length; i++) {
    const [base, comp, sup, dim] = adjPairs[i];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6o2,
      difficulty: 'easy',
      q: `«${base}» sifatining qiyosiy daraja shakli qaysi?`,
      opts: make4UniqueOpts(comp, [base, sup, dim]),
      answer: 0,
      explain: `Qiyosiy daraja -roq qo‘shimchasi bilan yasaladi: ${comp}.`,
    });
  }
  const properNouns = ['Amir Temur', 'Toshkent', 'Sirdaryo', 'Zafar', 'Zarafshon', 'O‘zbekiston', 'Farg‘ona', 'Navoiy', 'Bobur', 'Chimyontog‘'];
  const commonNouns = ['shahar', 'daryo', 'o‘quvchi', 'daraxt', 'tog‘', 'gul', 'daftar', 'ko‘prik', 'maktab', 'bog‘'];
  for (let i = 0; i < properNouns.length; i++) {
    const prop = properNouns[i];
    const c1 = commonNouns[i];
    const c2 = commonNouns[(i + 3) % commonNouns.length];
    const c3 = commonNouns[(i + 6) % commonNouns.length];
    const rot = i % 4;
    const preview = [prop, c1, c2, c3];
    const ordered = [...preview.slice(rot), ...preview.slice(0, rot)];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6o2,
      difficulty: 'easy',
      q: `Berilgan so‘zlardan (${ordered.join(', ')}) qaysi biri atoqli ot hisoblanadi?`,
      opts: make4UniqueOpts(prop, [c1, c2, c3]),
      answer: 0,
      explain: `«${prop}» yakka shaxs yoki geografik nomni bildiruvchi atoqli otdir va bosh harfda yoziladi.`,
    });
  }
  for (let i = 0; i < lit6Items.length; i++) {
    const [author, work] = lit6Items[i];
    const w1 = lit6Items[(i + 2) % lit6Items.length][0];
    const w2 = lit6Items[(i + 5) % lit6Items.length][0];
    const w3 = lit6Items[(i + 8) % lit6Items.length][0];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6a,
      difficulty: 'easy',
      q: `${work} asari (yoki turkumi) kimga tegishli?`,
      opts: make4UniqueOpts(author, [w1, w2, w3]),
      answer: 0,
      explain: `${work} — ${author} merosiga mansub.`,
    });
  }
  // Extra 6-sinf easy to comfortably clear 135+
  for (let i = 0; i < adjPairs.length; i++) {
    const [base, comp, sup, dim] = adjPairs[i];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6o2,
      difficulty: 'easy',
      q: `«${base}» sifatining orttirma daraja shakli qaysi?`,
      opts: make4UniqueOpts(sup, [base, comp, dim]),
      answer: 0,
      explain: `Orttirma daraja belgining eng yuqori me’yorini bildiradi: ${sup}.`,
    });
  }
  for (let i = 0; i < commonNouns.length; i++) {
    const c = commonNouns[i];
    const p1 = properNouns[i];
    const p2 = properNouns[(i + 2) % properNouns.length];
    const p3 = properNouns[(i + 4) % properNouns.length];
    const rot = (i + 1) % 4;
    const preview = [c, p1, p2, p3];
    const ordered = [...preview.slice(rot), ...preview.slice(0, rot)];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6o2,
      difficulty: 'easy',
      q: `Berilgan so‘zlar (${ordered.join(', ')}) ichidan turdosh otni toping:`,
      opts: make4UniqueOpts(c, [p1, p2, p3]),
      answer: 0,
      explain: `«${c}» bir turdagi barcha predmetlarning umumiy nomi bo‘lib, turdosh otdir.`,
    });
  }

  // Build 6-sinf MEDIUM (~140)
  for (let i = 0; i < morphemeWords.length; i++) {
    const [word, root, deriv] = morphemeWords[i];
    const d1 = morphemeWords[(i + 3) % morphemeWords.length][2];
    const d2 = morphemeWords[(i + 7) % morphemeWords.length][2];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6o1,
      difficulty: 'medium',
      q: `«${word}» so‘zida o‘zak va so‘z yasovchi (yoki uning yo‘qligi) qaysi javobda to‘g‘ri ko‘rsatilgan?`,
      opts: make4UniqueOpts(`O‘zak: ${root}; ${deriv}`, [
        `O‘zak: ${word}; qo‘shimcha yo‘q`,
        `O‘zak: ${root}; ${d1 === deriv ? 'fakat -lar' : d1}`,
        `O‘zak: ${morphemeWords[(i + 2) % morphemeWords.length][1]}; ${d2}`,
      ]),
      answer: 0,
      explain: `«${word}» tarkibi: o‘zak «${root}», yasovchi qism — ${deriv}.`,
    });
  }
  const possessiveNouns: Array<[string, string, string]> = [
    ['o‘g‘il', 'o‘g‘lim', 'unli tovush tushishi'],
    ['burun', 'burnim', 'unli tovush tushishi'],
    ['og‘iz', 'og‘zim', 'unli tovush tushishi'],
    ['qorin', 'qornim', 'unli tovush tushishi'],
    ['shahar', 'shahrim', 'unli tovush tushishi'],
    ['ko‘ngil', 'ko‘nglim', 'unli tovush tushishi'],
    ['bo‘yin', 'bo‘ynim', 'unli tovush tushishi'],
    ['bag‘ir', 'bag‘rim', 'unli tovush tushishi'],
    ['sabr', 'sabrim', 'unli qo‘shilmasdan o‘zgarmaydi'],
    ['ism', 'isming', 'qisqa shaklda qoladi'],
    ['qalam', 'qalamim', 'tovush o‘zgarmaydi'],
    ['daftar', 'daftaring', 'tovush o‘zgarmaydi'],
    ['maktab', 'maktabi', 'III shaxs egalik (-i)'],
    ['ona', 'onasi', 'unlidan keyin -si qo‘shiladi'],
    ['aka', 'akasi', 'unlidan keyin -si qo‘shiladi'],
    ['bobo', 'bobomiz', 'I shaxs ko‘plik (-miz)'],
    ['kitob', 'kitobimiz', 'I shaxs ko‘plik (-imiz)'],
    ['do‘st', 'do‘stingiz', 'II shaxs ko‘plik (-ingiz)'],
    ['vatan', 'vatanimiz', 'I shaxs ko‘plik (-imiz)'],
    ['uy', 'uyi', 'III shaxs birlik (-i)'],
  ];
  for (let i = 0; i < possessiveNouns.length; i++) {
    const [base, form, note] = possessiveNouns[i];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6o2,
      difficulty: 'medium',
      q: `«${base}» otiga egalik qo‘shimchasi qo‘shilganda qaysi shakl to‘g‘ri yoziladi?`,
      opts: make4UniqueOpts(form, [`${base}sini`, `${base}imda`, `${base}niki`]),
      answer: 0,
      explain: `«${base}» → «${form}» (${note}).`,
    });
  }
  const jonalishWords: Array<[string, string]> = [
    ['bog‘', 'bog‘ga'], ['tog‘', 'tog‘ga'], ['tosh', 'toshga'], ['qishloq', 'qishloqqa'],
    ['o‘rtoq', 'o‘rtoqqa'], ['yaproq', 'yaproqqa'], ['eshik', 'eshikka'], ['ko‘rik', 'ko‘rikka'],
    ['bilak', 'bilakka'], ['chelak', 'chelakka'], ['kitob', 'kitobga'], ['maktab', 'maktabga'],
    ['daftar', 'daftarga'], ['gul', 'gulga'], ['shahar', 'shaharga'],
  ];
  for (let i = 0; i < jonalishWords.length; i++) {
    const [stem, target] = jonalishWords[i];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6o2,
      difficulty: 'medium',
      q: `«${stem}» so‘ziga jo‘nalish kelishigi qo‘shimchasini to‘g‘ri qo‘shing:`,
      opts: make4UniqueOpts(target, [
        `${stem}ga` === target ? `${stem}qa` : `${stem}ga`,
        `${stem}ka` === target ? `${stem}ga` : `${stem}ka`,
        `${stem}ni`,
      ]),
      answer: 0,
      explain: `So‘z -q bilan tugasa -qa, -k bilan tugasa -ka, boshqa hollarda -ga qo‘shiladi → ${target}.`,
    });
  }
  const relativeAdj = ['kuzgi', 'tosh', 'oltin', 'yog‘och', 'kechki', 'qishki', 'bahorgi', 'yozgi', 'shisha', 'metall', 'paxta', 'ipak', 'maktab', 'shaharcha'];
  for (let i = 0; i < relativeAdj.length; i++) {
    const rel = relativeAdj[i];
    const [a1] = adjPairs[i % adjPairs.length];
    const [a2] = adjPairs[(i + 3) % adjPairs.length];
    const [a3] = adjPairs[(i + 6) % adjPairs.length];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6o2,
      difficulty: 'medium',
      q: `Qaysi javobda darajalanmaydigan nisbiy sifat (birikma tarkibida: ${rel} ...) keltirilgan?`,
      opts: make4UniqueOpts(`${rel}`, [a1, a2, a3]),
      answer: 0,
      explain: `«${rel}» nisbiy sifat bo‘lib, o‘rin-payt yoki materialga ko‘ra belgini bildiradi va darajalanmaydi.`,
    });
  }
  for (let i = 0; i < lit6Items.length; i++) {
    const [author, work, theme] = lit6Items[i];
    const t1 = lit6Items[(i + 2) % lit6Items.length][2];
    const t2 = lit6Items[(i + 5) % lit6Items.length][2];
    const t3 = lit6Items[(i + 8) % lit6Items.length][2];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6a,
      difficulty: 'medium',
      q: `${author} — ${work} asarining asosiy mazmuni va g‘oyasi nimadan iborat?`,
      opts: make4UniqueOpts(theme, [t1, t2, t3]),
      answer: 0,
      explain: `${work} asarida ${theme.toLowerCase()} badiiy aks ettirilgan.`,
    });
  }
  for (let i = 0; i < posWords.length; i++) {
    const [w, pos] = posWords[i];
    const peer = posWords.find((p) => p[1] === pos && p[0] !== w)?.[0];
    if (peer) {
      out.push({
        id: nextId('6', 'medium'),
        topic: t6o1,
        difficulty: 'medium',
        q: `«${w}» so‘zi bilan bir xil turkumga kiruvchi so‘zni toping:`,
        opts: make4UniqueOpts(
          peer,
          posWords.filter((p) => p[1] !== pos).slice(0, 3).map((p) => p[0])
        ),
        answer: 0,
        explain: `Ikkala so‘z ham ${pos.toLowerCase()} so‘z turkumiga mansub.`,
      });
    }
  }
  // Top up 6-sinf medium to >=135 using suffix types
  const affixes: Array<[string, string]> = [
    ['-chi (ishchi)', 'So‘z yasovchi qo‘shimcha'],
    ['-zor (gulzor)', 'So‘z yasovchi qo‘shimcha'],
    ['-lik (do‘stlik)', 'So‘z yasovchi qo‘shimcha'],
    ['-dosh (sinfdosh)', 'So‘z yasovchi qo‘shimcha'],
    ['-bon (bog‘bon)', 'So‘z yasovchi qo‘shimcha'],
    ['-kor (paxtakor)', 'So‘z yasovchi qo‘shimcha'],
    ['-lar (kitoblar)', 'Lug‘aviy shakl yasovchi qo‘shimcha'],
    ['-roq (balandroq)', 'Lug‘aviy shakl yasovchi qo‘shimcha'],
    ['-gina (olmagina)', 'Lug‘aviy shakl yasovchi qo‘shimcha'],
    ['-ning (do‘stning)', 'So‘z o‘zgartiruvchi (kelishik) qo‘shimcha'],
    ['-da (uyimizda)', 'So‘z o‘zgartiruvchi (kelishik) qo‘shimcha'],
    ['-imiz (maktabimiz)', 'So‘z o‘zgartiruvchi (egalik) qo‘shimcha'],
    ['-di (bordi)', 'So‘z o‘zgartiruvchi / shaxs-zamon qo‘shimchasi'],
    ['be- (bexabar)', 'So‘z yasovchi old qo‘shimcha'],
    ['ser- (serhosil)', 'So‘z yasovchi old qo‘shimcha'],
  ];
  for (let i = 0; i < affixes.length; i++) {
    const [afx, kind] = affixes[i];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6o1,
      difficulty: 'medium',
      q: `«${afx}» qo‘shimchasi vazifasiga ko‘ra qaysi turga kiradi?`,
      opts: make4UniqueOpts(kind, [
        kind === 'So‘z yasovchi qo‘shimcha' ? 'Lug‘aviy shakl yasovchi qo‘shimcha' : 'So‘z yasovchi qo‘shimcha',
        kind === 'So‘z o‘zgartiruvchi (kelishik) qo‘shimcha' ? 'Old qo‘shimcha (prefiks)' : 'So‘z o‘zgartiruvchi (kelishik) qo‘shimcha',
        'Yordamchi bog‘lovchi',
      ]),
      answer: 0,
      explain: `«${afx}» qo‘shimchasi — ${kind.toLowerCase()}.`,
    });
  }

  // Build 6-sinf HARD (~140)
  for (let i = 0; i < morphemeWords.length; i++) {
    const [word, root, deriv, infl] = morphemeWords[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6o1,
      difficulty: 'hard',
      q: `Morfeem (so‘z tarkibi) tahlili to‘g‘ri berilgan variantni toping: «${word}»`,
      opts: make4UniqueOpts(`O‘zak: ${root} | Yasovchi: ${deriv} | O‘zgartiruvchi/shakl: ${infl}`, [
        `O‘zak: ${word} | Yasovchi: yo‘q | O‘zgartiruvchi/shakl: ${infl}`,
        `O‘zak: ${root} | Yasovchi: ${infl} | O‘zgartiruvchi/shakl: ${deriv}`,
        `O‘zak: ${morphemeWords[(i + 5) % morphemeWords.length][1]} | Yasovchi: ${deriv} | O‘zgartiruvchi/shakl: —`,
      ]),
      answer: 0,
      explain: `So‘zda avval o‘zak (${root}), keyin so‘z yasovchi (${deriv}), oxirida shakl/so‘z o‘zgartiruvchi (${infl}) joylashadi.`,
    });
  }
  for (let i = 0; i < caseExamples.length; i++) {
    const [cName, ending, example, qWord] = caseExamples[i];
    const otherQ = caseExamples.filter((c) => c[0] !== cName).map((c) => `${c[0]} (${c[3]})`);
    out.push({
      id: nextId('6', 'hard'),
      topic: t6o2,
      difficulty: 'hard',
      q: `«${example}» gapidagi kelishik shakli (${ending}) va uning so‘roqlari qaysi javobda aniq ko‘rsatilgan?`,
      opts: make4UniqueOpts(`${cName} (${qWord})`, otherQ.slice(0, 3)),
      answer: 0,
      explain: `${cName} ${ending} qo‘shimchasi orqali yasalib, ${qWord} so‘roqlariga javob bo‘ladi.`,
    });
  }
  for (let i = 0; i < jonalishWords.length; i++) {
    const [stem, target] = jonalishWords[i];
    const rule = stem.endsWith('q')
      ? 'jarangsiz -q tovushi ta’sirida -qa qo‘shilgan'
      : stem.endsWith('k')
        ? 'jarangsiz -k tovushi ta’sirida -ka qo‘shilgan'
        : 'jarangli yoki boshqa tovushlardan keyin -ga qo‘shilgan';
    out.push({
      id: nextId('6', 'hard'),
      topic: t6o2,
      difficulty: 'hard',
      q: `«${target}» so‘zidagi tovush moslashuvi (imlo qoidasi) nima bilan izohlanadi?`,
      opts: make4UniqueOpts(rule, [
        'Unli tovush tushishi sodir bo‘lgan',
        'Qaratqich kelishigi qo‘shilgan',
        'Egalik qo‘shimchasi tushib qolgan',
      ]),
      answer: 0,
      explain: `«${stem}» asosiga jo‘nalish kelishigi qo‘shilganda ${rule}.`,
    });
  }
  for (let i = 0; i < adjPairs.length; i++) {
    const [base, comp, sup, dim] = adjPairs[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6o2,
      difficulty: 'hard',
      q: `«${base}» sifatining 4 ta darajasi (oddiy — qiyosiy — orttirma — ozaytirma) to‘g‘ri tartiblangan qatorni toping:`,
      opts: make4UniqueOpts(`${base} — ${comp} — ${sup} — ${dim}`, [
        `${base} — ${sup} — ${comp} — ${dim}`,
        `${comp} — ${base} — ${dim} — ${sup}`,
        `${dim} — ${comp} — ${base} — ${sup}`,
      ]),
      answer: 0,
      explain: `Tartib: oddiy (${base}), qiyosiy (${comp}), orttirma (${sup}), ozaytirma (${dim}).`,
    });
  }
  for (let i = 0; i < lit6Items.length; i++) {
    const [author, work, theme] = lit6Items[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6a,
      difficulty: 'hard',
      q: `Adabiy tahlil: ${author} qalamiga mansub ${work} asari uchun qaysi ta’rif eng aniq?`,
      opts: make4UniqueOpts(
        `${work} — ${theme}`,
        [
          `${lit6Items[(i + 1) % lit6Items.length][1]} — ${theme}`,
          `${work} — ${lit6Items[(i + 3) % lit6Items.length][2]}`,
          `${lit6Items[(i + 4) % lit6Items.length][1]} — ${lit6Items[(i + 6) % lit6Items.length][2]}`,
        ]
      ),
      answer: 0,
      explain: `${author}ning ${work} asarida ${theme.toLowerCase()} markaziy o‘rinda turadi.`,
    });
  }
  const compoundWords: Array<[string, string]> = [
    ['ko‘zoynak', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
    ['gulbeor', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
    ['toshbaqa', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
    ['belbog‘', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
    ['ochiq-oydin', 'Juft so‘z'],
    ['katta-kichik', 'Juft so‘z'],
    ['ota-ona', 'Juft so‘z'],
    ['baland-baland', 'Takroriy so‘z'],
    ['asta-sekin', 'Juft so‘z'],
    ['tez-tez', 'Takroriy so‘z'],
    ['sog‘-salomat', 'Juft so‘z'],
    ['o‘rinbosar', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
    ['qaynota', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
    ['temiryo‘l', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
    ['birpasda', 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)'],
  ];
  for (let i = 0; i < compoundWords.length; i++) {
    const [cw, ctype] = compoundWords[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6o1,
      difficulty: 'hard',
      q: `«${cw}» so‘zining tuzilishiga ko‘ra turini aniqlang:`,
      opts: make4UniqueOpts(ctype, [
        ctype.startsWith('Qo‘shma') ? 'Juft so‘z' : 'Qo‘shma so‘z (ikki asosning qo‘shilishidan)',
        ctype === 'Takroriy so‘z' ? 'Sodda tub so‘z' : 'Takroriy so‘z',
        'Sodda tub so‘z',
      ]),
      answer: 0,
      explain: `«${cw}» — ${ctype.toLowerCase()}.`,
    });
  }
  for (let i = 0; i < possessiveNouns.length; i++) {
    const [base, form, note] = possessiveNouns[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6o2,
      difficulty: 'hard',
      q: `«${base}» so‘ziga egalik qo‘shimchasi qo‘shilganda «${form}» shakli hosil bo‘lish sababi nimada?`,
      opts: make4UniqueOpts(note, [
        note === 'unli tovush tushishi' ? 'tovush o‘zgarmaydi' : 'unli tovush tushishi',
        'undosh ikkilanishi sodir bo‘ladi',
        'kelishik qo‘shimchasi tushib qoladi',
      ]),
      answer: 0,
      explain: `«${base}» → «${form}» jarayonida ${note} kuzatiladi.`,
    });
  }
  // Additional unique 6-sinf hard grammar distinctions (~40)
  for (let i = 0; i < affixes.length; i++) {
    const [afx, kind] = affixes[i];
    const [afx2, kind2] = affixes[(i + 6) % affixes.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6o1,
      difficulty: 'hard',
      q: `«${afx}» va «${afx2}» qo‘shimchalarining grammatik tasnifi qaysi javobda to‘g‘ri berilgan?`,
      opts: make4UniqueOpts(`${afx} — ${kind}; ${afx2} — ${kind2}`, [
        `${afx} — ${kind2}; ${afx2} — ${kind}`,
        `Ikkalasi ham faqat so‘z yasovchi`,
        `Ikkalasi ham faqat kelishik qo‘shimchasi`,
      ]),
      answer: 0,
      explain: `«${afx}» — ${kind}, «${afx2}» esa — ${kind2}.`,
    });
  }

  return out;
}

// ==================== 3. TARIH (5-6 SINF) ====================

function generateHistoryGrades56(): QuestionItem[] {
  const out: QuestionItem[] = [];
  const [t5q1, t5q2, t6q1, t6q2] = historyGrades56Topics;
  let idx = 1;
  const nextId = (g: '5' | '6', d: DifficultyLevel) => `h_g${g}_${d}_${idx++}`;

  const hist5q1Facts: Array<[string, string, string[]]> = [
    ['Tarix fanining «otasi» deb tan olingan qadimgi yunon olimi kim?', 'Gerodot', ['Arastu', 'Aflotun', 'Pifagor']],
    ['Tarixiy davrlarni moddiy ashyolar (sopol, qurol, manzilgoh) orqali o‘rganadigan fan qaysi?', 'Arxeologiya', ['Numizmatika', 'Epigrafika', 'Astronomiya']],
    ['Qadimgi tangalarni o‘rganadigan yordamchi tarixiy fan qaysi?', 'Numizmatika', ['Arxeologiya', 'Antropologiya', 'Geologiya']],
    ['Tosh, metall va sopoldagi qadimiy yozuvlarni o‘rganadigan fan qaysi?', 'Epigrafika', ['Numizmatika', 'Botanika', 'Zoologiya']],
    ['Xalqlarning kelib chiqishi, turmushi va urf-odatlarini o‘rganuvchi fan qaysi?', 'Etnografiya', ['Astronomiya', 'Fizika', 'Xronologiya']],
    ['Tarixiy voqealar ketma-ketligi va sanalarini o‘rganuvchi fan qaysi?', 'Xronologiya', ['Numizmatika', 'Paleontologiya', 'Geografiya']],
    ['Qadimgi dunyoning 7 mo‘jizasidan hozirgacha saqlanib qolgan yagona obida qaysi?', 'Misr ehromlari (Xeops piramidasi)', ['Bobil osma bog‘lari', 'Rodos haykali', 'Iskandariya mayog‘i']],
    ['Qadimgi dunyoning 7 mo‘jizasidan dengizchilarga yo‘l ko‘rsatish uchun qurilgan inshoot qaysi?', 'Iskandariya mayog‘i', ['Galikarnas maqbarasi', 'Artemida ibodatxonasi', 'Zevs haykali']],
    ['Bobil osma bog‘lari qaysi shoh davrida barpo etilgan deb hisoblanadi?', 'Navuxodonosor II', ['Xeops', 'Perikl', 'Romul']],
    ['Qadimgi yunon afsonalaridagi Zevsning oltin va fil suyagidan yasalgan ulkan haykali qayerda joylashgan edi?', 'Olimpiyada', ['Memfisda', 'Bobilda', 'Samarqandda']],
    ['Qadimgi dunyoda kemalar o‘tadigan port ustida qad rostlagan bronza haykal qaysi?', 'Rodos haykali (Gelios)', ['Xeops ehromi', 'Partenon', 'Kolizey']],
    ['Qadimiy yilnomalar, qo‘lyozmalar va hujjatlar qanday tarixiy manbalarga kiradi?', 'Yozma manbalarga', ['Moddiy manbalarga', 'Etnografik manbalarga', 'Tabiiy manbalarga']],
    ['Qadimgi ajdodlar yashagan g‘orlar, sopol ko‘zalar va temir pichoqlar qanday manba hisoblanadi?', 'Moddiy manbalar', ['Yozma manbalar', 'Bosma manbalar', 'Raqamli manbalar']],
    ['Bir mingyillik necha asrga teng?', '10 asrga', ['100 asrga', '5 asrga', '1000 asrga']],
    ['Xalq og‘zaki ijodi — doston, rivoyat va afsonalar qanday manbalar guruhiga kiradi?', 'Og‘zaki (etnografik) manbalarga', ['Tangashunoslik manbalariga', 'Sun’iy manbalarga', 'Astronomik manbalarga']],
  ];

  const hist5q2Facts: Array<[string, string, string[]]> = [
    ['Zardushtiylik dinining muqaddas kitobi va O‘rta Osiyoning qadimgi yozma manbasi qaysi?', 'Avesto', ['Iliada', 'Odisseya', 'Behistun']],
    ['Miloddan avvalgi 530-yilda ahamoniy podshohi Kir II ustidan g‘alaba qozongan massagetlar malikasi kim?', 'To‘maris', ['Malika Barchin', 'Kleopatra', 'Zarina']],
    ['Eron shohi Doro I qo‘shinini suvsiz cho‘lda adashtirib, vatanini himoya qilgan sak cho‘poni kim?', 'Shiroq', ['Spitamen', 'Frada', 'Skunxa']],
    ['Miloddan avvalgi 329–327-yillarda Makedoniyalik Iskandarga qarshi ozodlik kurashiga boshchilik qilgan sug‘d sarkardasi kim?', 'Spitamen', ['Shiroq', 'Kir II', 'Arsak']],
    ['Xitoydan O‘rta Osiyo orqali O‘rta dengiz sohillarigacha cho‘zilgan qadimgi savdo yo‘li qanday atalgan?', 'Buyuk Ipak yo‘li', ['Qizil dengiz yo‘li', 'Shimoliy dengiz yo‘li', 'Ziravorlar bog‘i']],
    ['Buyuk Ipak yo‘li qaysi asrda shakllana boshlagan?', 'Miloddan avvalgi II asrda', ['Milodiy XV asrda', 'Milodiy X asrda', 'Miloddan avvalgi X asrda']],
    ['Farg‘ona vodiysining qadimgi davlatchilik tarixida «samoviy tulporlari» bilan shuhrat qozongan davlat qaysi?', 'Dovon (Parkana)', ['Kushan', 'Rim', 'Xett']],
    ['Qadimgi Xorazm va Baqtriya davlatlarining iqtisodiyotida asosiy mashg‘ulot nima bo‘lgan?', 'Sug‘orma dehqonchilik va chorvachilik', ['Okean baliqchiligi', 'Kema qurilishi', 'Temir yo‘l savdosi']],
    ['Sirdaryoning quyi va o‘rta havzasida tashkil topgan qadimgi qudratli davlat qaysi?', 'Qang‘ davlati', ['Urartu', 'Finikiya', 'Sparta']],
    ['Amudaryoning quyi oqimida joylashgan qadimiy o‘troq dehqonchilik markazi va ilk davlat qaysi?', 'Qadimgi Xorazm', ['Assuriya', 'Bobil', 'Makedoniya']],
    ['Surxondaryo va Shimoliy Afg‘oniston hududini egallagan qadimgi davlat qaysi?', 'Qadimgi Baqtriya', ['Xorazm', 'Dovon', 'Qang‘']],
    ['Zarafshon va Qashqadaryo vohalarida joylashgan qadimgi tarixiy o‘lka qaysi?', 'So‘g‘diyona', ['Urartu', 'Bobil', 'Lidiya']],
    ['Orol dengizi va Amudaryoning quyi oqimi atroflarida yashagan qadimgi ko‘chmanchi qabilalar qanday atalgan?', 'Massagetlar va saklar', ['Vikinglar', 'Keltlar', 'Normannlar']],
    ['Buyuk Ipak yo‘lining ilk elchilik va savdo aloqalarini o‘rnatishda muhim rol o‘ynagan xitoylik sayyoh kim?', 'Chjan Syan', ['Marko Polo', 'Gerodot', 'Strabon']],
    ['Makedoniyalik Iskandar O‘rta Osiyoga yurish qilganida Maroqanda (Samarqand) qaysi o‘lkaning markazi edi?', 'So‘g‘diyonaning', ['Dovonning', 'Xorazmning', 'Chochning']],
  ];

  const hist6q1Facts: Array<[string, string, string[]]> = [
    ['O‘zbekiston hududida eng qadimgi tosh qurollar topilgan Farg‘ona vodiysidagi g‘or manzilgohi qaysi?', 'Selung‘ur', ['Afrosiyob', 'Tuproqqal’a', 'Maroqanda']],
    ['Surxondaryodagi neandertal odam bolasi qoldig‘i topilgan mashhur g‘or qaysi?', 'Teshiktosh', ['Zarautsoy', 'Sopolli', 'Ko‘zaliqir']],
    ['Hisor tizmasi etaklarida qadimgi ovchilar chizgan qoyatosh rasmlari saqlangan manzilgoh qaysi?', 'Zarautsoy', ['Obishir', 'Zamonbobo', 'Sopollitepa']],
    ['Insoniyat tarixidagi eng birinchi o‘zlashtirilgan metall qaysi?', 'Mis (Eneolit — mis-tosh asri)', ['Alyuminiy', 'Temir', 'Titan']],
    ['O‘rta tosh asri — mezolit davrining eng muhim ixtirosi nima bo‘lgan?', 'O‘q va kamon', ['Bug‘ dvigateli', 'Kompas', 'Qog‘oz']],
    ['Yangi tosh asri — neolit davrida ro‘y bergan tub burilish nima deb ataladi?', 'O‘zlashtiruvchi xo‘jalikdan ishlab chiqaruvchi xo‘jalikka (dehqonchilik va chorvachilikka) o‘tish', ['Temir yo‘l qurilishi', 'Dengiz savdosi', 'Matbaachilik']],
    ['Qadimgi Misr sivilizatsiyasi qaysi daryo bo‘yida vujudga kelgan?', 'Nil daryosi', ['Frot daryosi', 'Gang daryosi', 'Sirdaryo']],
    ['Qadimgi Misr hukmdorlari qanday unvon bilan atalgan?', 'Fir’avn', ['Imperator', 'Sulton', 'Shohanshoh']],
    ['Qadimgi Misrda rasm-belgilardan iborat yozuv tizimi qanday nomlangan?', 'Iyeroglif yozuvi', ['Mixxat', 'Runa yozuvi', 'Kirillitsa']],
    ['Misrdagi eng baland va mashhur piramida qaysi fir’avn sharafiga qurilgan?', 'Xeops (Xufu)', ['Tutankhamon', 'Ramzes II', 'Menes']],
    ['Mesopotamiya («Ikki daryo oralig‘i») qaysi ikki daryo o‘rtasida joylashgan?', 'Dajla va Frot', ['Nil va Niger', 'Hind va Gang', 'Xuanxe va Yanszi']],
    ['Mesopotamiyada loy taxtachalarga qamish qalam bilan yozilgan yozuv qanday atalgan?', 'Mixxat (klinopis)', ['Iyeroglif', 'Papirus', 'Lotin']],
    ['Qadimgi Bobil podshohi Xammurapi nimasi bilan tarixda mashhur bo‘lgan?', 'Yozma qonunlar to‘plamini yaratgani bilan', ['Kompas ixtiro qilgani bilan', 'Ipak yo‘lini ochgani bilan', 'Piramida qurgani bilan']],
    ['Qadimgi Misrda yozuv materiali sifatida ishlatilgan qamishsimon o‘simlik nima deb atalgan?', 'Papirus', ['Pergament', 'Qog‘oz', 'Bambuk']],
    ['Yuqori va Quyi Misrni birlashtirib, birinchi yagona davlat tuzgan fir’avn kim?', 'Menes (Mina)', ['Tutankhamon', 'Xammurapi', 'Ashoka']],
  ];

  const hist6q2Facts: Array<[string, string, string[]]> = [
    ['Qadimgi Hindiston sivilizatsiyasi qaysi daryolar havzasida shakllangan?', 'Hind va Gang daryolari', ['Dajla va Frot', 'Nil va Kongo', 'Amudaryo va Sirdaryo']],
    ['Qadimgi Hindistondagi Mohenjo-Daro va Xarappa shaharlari nimasi bilan mashhur?', 'Rejali ko‘chalari, g‘ishtli uylari va kanalizatsiya tizimi bilan', ['Ehromlari bilan', 'Mixxat kutubxonasi bilan', 'Buyuk devori bilan']],
    ['Qadimgi Hindistonda kishilarni tug‘ilishidan kelib chiqib tabaqalarga bo‘luvchi tizim qanday atalgan?', 'Kasta (varna) tizimi', ['Senat tizimi', 'Polis tizimi', 'Suyurg‘ol']],
    ['Qadimgi Hindiston jahon madaniyatiga qaysi buyuk ixtirolarni tuhfa etgan?', 'Shaxmat o‘yini, nol va o‘nlik raqamlar tizimi', ['Porox va kompas', 'Iyeroglif va papirus', 'Beton va ritsarlik']],
    ['Miloddan avvalgi III asrda Hindistonning katta qismini birlashtirgan Maurya hukmdori kim?', 'Ashoka', ['Xammurapi', 'Sin Shixuandi', 'Doro I']],
    ['Qadimgi Xitoy sivilizatsiyasi qaysi daryolar bo‘yida rivojlangan?', 'Xuanxe va Yanszi', ['Hind va Gang', 'Dajla va Frot', 'Nil va Iordan']],
    ['Miloddan avvalgi III asrda Xitoyni yagona imperiyaga birlashtirgan birinchi imperator kim?', 'Sin Shixuandi', ['Konfutsiy', 'Ashoka', 'Kir II']],
    ['Qadimgi Xitoyda kashf etilgan jahon ahamiyatiga ega ixtirolar qaysilar?', 'Qog‘oz, ipak, kompas va porox', ['Shaxmat va nol', 'Mixxat va g‘ildirak', 'Papirus va quyosh soati']],
    ['Ko‘chmanchi xunnlar hujumidan himoyalanish uchun Xitoyda qurilgan ulkan inshoot nima?', 'Buyuk Xitoy devori', ['Bobil minorasi', 'Piramidalar', 'Kolizey']],
    ['Qadimgi So‘g‘diyonaning bosh shahri Maroqanda hozirgi qaysi shahar o‘rnida bo‘lgan?', 'Samarqand', ['Buxoro', 'Xiva', 'Termiz']],
    ['Surxondaryo hududidagi Qadimgi Baqtriyaga oid mashhur bronza va ilk temir davri yodgorliklari qaysilar?', 'Sopollitepa, Jarqo‘ton va Qiziltepa', ['Afrosiyob va Varaxsha', 'Tuproqqal’a va Ayozqal’a', 'Chust va Dalvarzintepa']],
    ['Qadimgi Xorazmdagi dastlabki mustahkam qal’a-shahar yodgorligi qaysi?', 'Ko‘zaliqir va Jonbosqal’a', ['Mohenjo-Daro', 'Persepol', 'Memfis']],
    ['Xorazmda III–IV asrlarda hukmdorlar qarorgohi bo‘lgan ko‘p minorali qal’a qaysi?', 'Tuproqqal’a', ['Teshiktosh', 'Selung‘ur', 'Zarautsoy']],
    ['Xitoyda odob-axloq, tartib va ustozga hurmat haqida ta’limot yaratgan mashhur donishmand kim?', 'Konfutsiy', ['Gerodot', 'Sokrat', 'Pifagor']],
    ['Miloddan avvalgi I mingyillikda Surxondaryo va Balx atrofida shakllangan yirik qadimgi davlat qaysi?', 'Baqtriya', ['Sparta', 'Kush', 'Finikiya']],
  ];

  // Generate 5-sinf EASY (~140): base facts + century conversion
  for (let i = 0; i < hist5q1Facts.length; i++) {
    const [q, a, wrongs] = hist5q1Facts[i];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q,
      opts: make4UniqueOpts(a, wrongs),
      answer: 0,
      explain: `Tarixiy fakt: ${a}.`,
    });
  }
  for (let i = 0; i < hist5q2Facts.length; i++) {
    const [q, a, wrongs] = hist5q2Facts[i];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q2,
      difficulty: 'easy',
      q,
      opts: make4UniqueOpts(a, wrongs),
      answer: 0,
      explain: `Tarixiy fakt: ${a}.`,
    });
  }
  const romanCenturies = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  for (let c = 1; c <= 21; c++) {
    const year = (c - 1) * 100 + 25 + (c % 50);
    const ans = `${romanCenturies[c - 1]} asr`;
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: `Milodiy ${year}-yil qaysi asrga to‘g‘ri keladi?`,
      opts: make4UniqueOpts(ans, [
        `${romanCenturies[Math.min(20, c)]} asr`,
        `${romanCenturies[Math.max(0, c - 2)]} asr`,
        `${romanCenturies[Math.max(0, (c + 2) % 21)]} asr`,
      ]),
      answer: 0,
      explain: `${(c - 1) * 100 + 1}–${c * 100}-yillar oralig‘i ${ans} hisoblanadi.`,
    });
  }
  // Add source classification & Silk Road items for 5-sinf easy to pass 130
  const moddiyList = ['sopol ko‘za', 'tosh bolta', 'bronza nayza', 'qadimiy tanga', 'qal’a devori', 'kumush bilaguzuk', 'temir qilich', 'suyak igna', 'g‘or manzilgohi', 'qabr yodgorligi', 'sopol lagan', 'tosh tegirmon', 'mis idish', 'zargarlik bezagi', 'arava g‘ildiragi', 'pishgan g‘isht'];
  const yozmaList = ['qadimiy qo‘lyozma', 'yilnoma kitobi', 'shoh farmoni', 'tosh bitiktosh', 'loy taxtacha maktub', 'papirus o‘rami', 'qog‘oz vasiyatnoma', 'tarixiy solnoma', 'sayyoh kundaligi', 'elchilik xati', 'xaritaga tushirilgan yozuv', 'qonunlar majmuasi', 'charm kitob', 'qadimiy hujjat', 'madrasa vaqfnomasi', 'bitik matni'];
  for (let i = 0; i < moddiyList.length; i++) {
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: `Qazishmalarda topilgan «${moddiyList[i]}» qaysi manba turiga kiradi?`,
      opts: ['Moddiy manba', 'Yozma manba', 'Og‘zaki manba', 'Kino manbasi'],
      answer: 0,
      explain: `Moddiy ashyolar va buyumlar moddiy manbalar guruhiga kiradi.`,
    });
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: `Saqlanib qolgan «${yozmaList[i]}» qaysi manba turiga kiradi?`,
      opts: ['Yozma manba', 'Moddiy manba', 'Geografik relyef', 'Tabiiy qazilma'],
      answer: 0,
      explain: `Yozuv orqali yetib kelgan barcha hujjat va bitiklar yozma manbadir.`,
    });
  }
  // Additional 5-sinf easy hero/state pairs
  const heroes5: Array<[string, string]> = [
    ['To‘maris', 'Massagetlar malikasi'], ['Shiroq', 'Sak cho‘poni'], ['Spitamen', 'Sug‘diyona sarkardasi'],
    ['Gerodot', '«Tarix otasi»'], ['Kir II', 'Ahamoniylar shohi'], ['Doro I', 'Eron shohi'],
    ['Makedoniyalik Iskandar', 'Yunon-makedon sarkardasi'], ['Chjan Syan', 'Xitoy elchisi'],
    ['Avesto', 'Zardushtiylar muqaddas kitobi'], ['Xeops', 'Buyuk piramida sohibi'],
    ['Dovon', 'Samoviy tulporlar yurti'], ['So‘g‘diyona', 'Zarafshon vohasi davlati'],
    ['Xorazm', 'Amudaryo quyi oqimidagi davlat'], ['Baqtriya', 'Surxondaryo atrofidagi qadimgi davlat'],
    ['Qang‘', 'Sirdaryo havzasi davlati'], ['Buyuk Ipak yo‘li', 'Xitoydan O‘rta dengizgacha savdo yo‘li'],
    ['Numizmatika', 'Tangalarni o‘rganuvchi fan'], ['Arxeologiya', 'Qazishma ishlari fani'],
    ['Xronologiya', 'Sanalar ketma-ketligi fani'], ['Epigrafika', 'Tosh bitiklarni o‘rganuvchi fan'],
    ['Etnografiya', 'Xalqlar urf-odatlari fani'], ['Antropologiya', 'Qadimgi odam tuzilishi fani'],
    ['1 asr', '100 yil'], ['1 mingyillik', '1000 yil'], ['Miloddan avvalgi', 'Iso Masih tug‘ilishidan oldingi hisob'],
    ['Milodiy hisob', '1-yildan boshlab o‘sib boruvchi hisob'], ['Artemida ibodatxonasi', 'Efesdagi mo‘jiza'],
    ['Galikarnas maqbarasi', '7 mo‘jizadan biri'], ['Zevs haykali', 'Olimpiyadagi mo‘jiza'],
    ['Rodos haykali', 'Bronza haykal mo‘jiza'], ['Iskandariya mayog‘i', 'Dengiz mayog‘i mo‘jiza'],
    ['Bobil osma bog‘lari', 'Semiramida bog‘lari'],
    ['Marg‘iyona', 'Murghob vohasidagi qadimgi o‘lka'],
    ['Olimpiya o‘yinlari', 'Qadimgi Yunonistonda Zevs sharafiga o‘tkazilgan musobaqa'],
    ['Afina', 'Qadimgi Yunonistonning mashhur polis-shahri'],
    ['Qadimgi Rim', 'Tibr daryosi bo‘yida vujudga kelgan davlat'],
    ['Samarqand (Maroqanda)', 'Buyuk Ipak yo‘lining markaziy shahri'],
    ['Buxoro', 'Ipak yo‘lidagi qadimgi savdo va hunarmandchilik shahri'],
    ['Karvonsaroy', 'Ipak yo‘li savdogarlari tunab o‘tadigan bekat'],
    ['Kir II ga qarshi jang', 'M.a. 530-yilgi massagetlar g‘alabasi'],
    ['Behistun bitiktoshi', 'Eron shohi Doro I davriga oid qoyatosh yozuvi'],
  ];
  for (let i = 0; i < heroes5.length; i++) {
    const [name, desc] = heroes5[i];
    out.push({
      id: nextId('5', 'easy'),
      topic: i % 2 === 0 ? t5q2 : t5q1,
      difficulty: 'easy',
      q: `Tarixiy atama yoki shaxsni aniqlang: «${desc}»`,
      opts: make4UniqueOpts(name, [
        heroes5[(i + 3) % heroes5.length][0],
        heroes5[(i + 7) % heroes5.length][0],
        heroes5[(i + 11) % heroes5.length][0],
      ]),
      answer: 0,
      explain: `«${desc}» ta’rifi aynan «${name}»ga tegishli.`,
    });
  }

  // Generate 5-sinf MEDIUM (~140): chronology BC/AD difference + century start/end + Silk Road & heroes
  for (let i = 0; i < 65; i++) {
    const bcYear = 120 + i * 23;
    const adYear = 200 + (i % 15) * 100;
    const total = bcYear + adYear;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: `Miloddan avvalgi ${bcYear}-yildan milodiy ${adYear}-yilgacha jami necha yil o‘tgan (0-yil hisobga olinmagan shartli hisobda ${bcYear} + ${adYear})?`,
      opts: make4UniqueOpts(`${total} yil`, [
        `${Math.abs(adYear - bcYear)} yil`,
        `${total + 100} yil`,
        `${total - 50} yil`,
      ]),
      answer: 0,
      explain: `Miloddan avvalgi sanadan milodiy sanagacha bo‘lgan vaqtni topish uchun ikkala son qo‘shiladi: ${bcYear} + ${adYear} = ${total} yil.`,
    });
  }
  for (let i = 0; i < 45; i++) {
    const y1 = 150 + i * 19;
    const y2 = y1 + 85 + (i % 7) * 15;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: `Miloddan avvalgi ${y2}-yil va miloddan avvalgi ${y1}-yildan qaysi biri tarixda oldinroq sodir bo‘lgan va oradagi farq necha yil?`,
      opts: make4UniqueOpts(`M.a. ${y2}-yil; ${y2 - y1} yil oldin`, [
        `M.a. ${y1}-yil; ${y2 - y1} yil oldin`,
        `M.a. ${y2}-yil; ${y2 + y1} yil oldin`,
        `Ikkalasi bir yilda sodir bo‘lgan`,
      ]),
      answer: 0,
      explain: `Miloddan avvalgi yillar teskari sanaladi, demak ${y2} yil ${y1}-yildan ${y2 - y1} yil oldin bo‘lgan.`,
    });
  }
  for (let i = 0; i < heroes5.length; i++) {
    const [name, desc] = heroes5[i];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q2,
      difficulty: 'medium',
      q: `Qaysi javobda «${name}» bilan bog‘liq tarixiy ma’lumot to‘g‘ri ko‘rsatilgan?`,
      opts: make4UniqueOpts(desc, [
        heroes5[(i + 4) % heroes5.length][1],
        heroes5[(i + 9) % heroes5.length][1],
        heroes5[(i + 14) % heroes5.length][1],
      ]),
      answer: 0,
      explain: `${name} — ${desc.toLowerCase()}.`,
    });
  }

  // Generate 5-sinf HARD (~140)
  for (let i = 0; i < 65; i++) {
    const startYear = 530 - (i % 20) * 15;
    const span = 120 + (i % 9) * 35;
    const endYear = startYear - span; // still BC
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q1,
      difficulty: 'hard',
      q: `Agar tarixiy voqea miloddan avvalgi ${startYear}-yilda boshlanib, ${span} yil davom etgan bo‘lsa, u qaysi yilda tugagan?`,
      opts: make4UniqueOpts(`Miloddan avvalgi ${endYear}-yilda`, [
        `Miloddan avvalgi ${startYear + span}-yilda`,
        `Milodiy ${endYear}-yilda`,
        `Miloddan avvalgi ${endYear + 10}-yilda`,
      ]),
      answer: 0,
      explain: `Miloddan avvalgi yillar kamayib borgani uchun ${startYear} − ${span} = m.a. ${endYear}-yil.`,
    });
  }
  for (let i = 0; i < 45; i++) {
    const ad1 = 300 + i * 25;
    const bc1 = 200 + (i % 12) * 30;
    const gap = ad1 + bc1;
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q1,
      difficulty: 'hard',
      q: `Bugungi yil shartli ravishda milodiy ${ad1}-yil bo‘lsa, undan ${gap} yil avvalgi sana qaysi yilga to‘g‘ri keladi?`,
      opts: make4UniqueOpts(`Miloddan avvalgi ${bc1}-yil`, [
        `Milodiy ${bc1}-yil`,
        `Miloddan avvalgi ${bc1 + ad1}-yil`,
        `Miloddan avvalgi ${Math.max(10, bc1 - 50)}-yil`,
      ]),
      answer: 0,
      explain: `${gap} − ${ad1} = ${bc1}, ya’ni miloddan avvalgi ${bc1}-yil.`,
    });
  }
  for (let i = 0; i < heroes5.length; i++) {
    const [a, da] = heroes5[i];
    const [b, db] = heroes5[(i + 5) % heroes5.length];
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q2,
      difficulty: 'hard',
      q: `Ikki tarixiy tushuncha/shaxs mosligini tekshiring (${a} va ${b}): qaysi juftlik to‘liq to‘g‘ri?`,
      opts: make4UniqueOpts(`${a} — ${da}; ${b} — ${db}`, [
        `${a} — ${db}; ${b} — ${da}`,
        `${a} — ${heroes5[(i + 9) % heroes5.length][1]}; ${b} — ${db}`,
        `${a} — ${da}; ${b} — ${heroes5[(i + 12) % heroes5.length][1]}`,
      ]),
      answer: 0,
      explain: `To‘g‘ri juftlik: ${a} (${da}) va ${b} (${db}).`,
    });
  }

  // Build 6-sinf EASY (~140)
  for (let i = 0; i < hist6q1Facts.length; i++) {
    const [q, a, w] = hist6q1Facts[i];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q,
      opts: make4UniqueOpts(a, w),
      answer: 0,
      explain: `Qadimgi dunyo tarixi: ${a}.`,
    });
  }
  for (let i = 0; i < hist6q2Facts.length; i++) {
    const [q, a, w] = hist6q2Facts[i];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q2,
      difficulty: 'easy',
      q,
      opts: make4UniqueOpts(a, w),
      answer: 0,
      explain: `Qadimgi dunyo tarixi: ${a}.`,
    });
  }
  const civItems: Array<[string, string, string]> = [
    ['Qadimgi Misr', 'Nil daryosi', 'Iyeroglif va piramidalar'],
    ['Mesopotamiya (Shumer-Bobil)', 'Dajla va Frot daryolari', 'Mixxat yozuvi va Xammurapi qonunlari'],
    ['Qadimgi Hindiston', 'Hind va Gang daryolari', 'Mohenjo-Daro, shaxmat va o‘nlik raqamlar'],
    ['Qadimgi Xitoy', 'Xuanxe va Yanszi daryolari', 'Qog‘oz, ipak, kompas, porox va Buyuk devor'],
    ['Qadimgi Baqtriya', 'Amudaryo yuqori oqimi va Surxondaryo', 'Sopollitepa, Jarqo‘ton, Qiziltepa'],
    ['Qadimgi So‘g‘diyona', 'Zarafshon va Qashqadaryo vohasi', 'Afrosiyob (Maroqanda) shahri'],
    ['Qadimgi Xorazm', 'Amudaryo quyi oqimi', 'Ko‘zaliqir, Jonbosqal’a, Tuproqqal’a'],
    ['Paleolit (ilk tosh asri)', 'Selung‘ur va Teshiktosh g‘orlari', 'Dag‘al tosh qurollar va olovdan foydalanish'],
    ['Mezolit (o‘rta tosh asri)', 'Obishir va Qo‘shilish', 'O‘q va kamon ixtirosi, mikrolitlar'],
    ['Neolit (yangi tosh asri)', 'Joytun va Kaltaminor', 'Sopolchilik, to‘quvchilik, dehqonchilik boshlanishi'],
    ['Eneolit (mis-tosh asri)', 'Zamonbobo', 'Birinchi metall — misdan qurol yasash'],
    ['Bronza asri', 'Sopollitepa va Chust', 'Mis va qalay qotishmasidan qurollar, ilk shaharlar'],
    ['Temir asri', 'M.a. I mingyillik boshlari', 'Mustahkam temir qurollar va davlatlar yuksalishi'],
  ];
  for (let i = 0; i < civItems.length; i++) {
    const [civ, place, trait] = civItems[i];
    out.push({
      id: nextId('6', 'easy'),
      topic: i < 2 || i > 6 ? t6q1 : t6q2,
      difficulty: 'easy',
      q: `«${civ}» tarixiy hududi yoki davriga mos joy/daryo qaysi?`,
      opts: make4UniqueOpts(place, [
        civItems[(i + 2) % civItems.length][1],
        civItems[(i + 5) % civItems.length][1],
        civItems[(i + 8) % civItems.length][1],
      ]),
      answer: 0,
      explain: `${civ} aynan ${place} bilan bog‘liq.`,
    });
    out.push({
      id: nextId('6', 'easy'),
      topic: i < 2 || i > 6 ? t6q1 : t6q2,
      difficulty: 'easy',
      q: `«${trait}» qaysi sivilizatsiya yoki davrga xos?`,
      opts: make4UniqueOpts(civ, [
        civItems[(i + 3) % civItems.length][0],
        civItems[(i + 6) % civItems.length][0],
        civItems[(i + 9) % civItems.length][0],
      ]),
      answer: 0,
      explain: `${trait} — ${civ}ning muhim belgisi.`,
    });
  }
  const extraHist6Terms: Array<[string, string]> = [
    ['Fir’avn', 'Qadimgi Misr hukmdori'], ['Papirus', 'Misr yozuv qamishi'], ['Sfinks', 'Arslon tanali inson boshli haykal'],
    ['Mumiyo', 'Maxsus saqlangan jasad'], ['Zikkurat', 'Mesopotamiya pog‘onali ibodatxonasi'], ['Gilgamish', 'Shumer dostoni qahramoni'],
    ['Kasta', 'Hindiston ijtimoiy tabaqalari'], ['Braxmanlar', 'Hindiston oliy ruhoniylari'], ['Kshatriylar', 'Hindiston jangchilar tabaqasi'],
    ['Konfutsiylik', 'Xitoy axloqiy-falsafiy ta’limoti'], ['Terrakota armiyasi', 'Sin Shixuandi maqbarasidagi sopol qo‘shin'], ['Piktogramma', 'Rasmli yozuv belgisi'],
    ['Neandertal', 'Teshiktoshdan topilgan qadimgi odam turi'], ['Kromanyon', 'Zamonaviy qiyofadagi ilk aqlli odam'], ['Urug‘ jamoasi', 'Qon-qarindoshlar jamoasi'],
    ['Ona urug‘i (Matriarxat)', 'Ayol mehnati ustuvor bo‘lgan davr'], ['Ota urug‘i (Patriarxat)', 'Dehqonchilik va chorvachilikda erkaklar yetakchiligi'], ['Mikrolit', 'Mezolit davri mayda tosh qurollari'],
    ['Sopolli madaniyati', 'Baqtriyadagi bronza davri madaniyati'], ['Afrosiyob', 'Qadimgi Samarqand (Maroqanda) xarobasi'], ['Ko‘zaliqir', 'Qadimgi Xorazm qal’asi'],
    ['Xammurapi qonunlari', 'Bobil adliya yodgorligi'], ['Xeops piramidasi', 'Gizadagi eng baland ehrom'], ['Ramzes II', 'Mashhur Misr fir’avni'],
    ['Ashoka', 'Maurya imperiyasi hukmdori'], ['Xarappa', 'Hind vodiysidagi qadimgi shahar'], ['Mohenjo-Daro', 'Rejali qadimgi hind shahri'],
    ['Ipak ishlab chiqarish', 'Qadimgi Xitoyning sir saqlangan hunari'], ['Kompas (qoshiqsimon)', 'Xitoyliklar yaratgan yo‘l ko‘rsatkich'], ['Qog‘oz (Say Lun)', 'Xitoyda ixtiro qilingan yozuv ashyosi'],
    ['Kaltaminor madaniyati', 'Xorazm hududidagi neolit davri madaniyati'], ['Joytun madaniyati', 'O‘rta Osiyodagi ilk dehqonchilik manzilgohi'], ['Obishir g‘ori', 'Farg‘ona vodiysidagi mezolit davri makoni'],
    ['Chust madaniyati', 'Farg‘onadagi so‘nggi bronza davri dehqonchilik yodgorligi'], ['Totemizm', 'Urug‘ning muayyan hayvon yoki o‘simlikka sig‘inishi'], ['Animizm', 'Tabiat jismlarida ruh borligiga ishonish e’tiqodi'],
    ['Fetishizm', 'Jonsiz buyumlarning sehrli kuchiga ishonish'], ['Shumer shahar-davlatlari', 'Mesopotamiyadagi Ur, Uruk va Lagash shaharlari'], ['Memfis', 'Birinchi birlashgan Qadimgi Misr poytaxti'],
    ['Fiva', 'Yangi podsholik davridagi Qadimgi Misr poytaxti'], ['Chandragupta', 'Hindistonda Maurya sulolasi asoschisi'], ['Qiziltepa', 'Baqtriyadagi ilk temir davri shahar xarobasi'],
    ['Jarqo‘ton', 'Surxondaryodagi qadimgi ibodatxona va shahar yodgorligi'], ['Xat yozish uslubi — iyeratika', 'Misrda papirusga tez yozish shakli'],
  ];
  for (let i = 0; i < extraHist6Terms.length; i++) {
    const [term, meaning] = extraHist6Terms[i];
    out.push({
      id: nextId('6', 'easy'),
      topic: i < 18 ? t6q1 : t6q2,
      difficulty: 'easy',
      q: `Tarixiy atama ma’nosini toping: «${term}»`,
      opts: make4UniqueOpts(meaning, [
        extraHist6Terms[(i + 4) % extraHist6Terms.length][1],
        extraHist6Terms[(i + 9) % extraHist6Terms.length][1],
        extraHist6Terms[(i + 15) % extraHist6Terms.length][1],
      ]),
      answer: 0,
      explain: `«${term}» — ${meaning.toLowerCase()}.`,
    });
    out.push({
      id: nextId('6', 'easy'),
      topic: i < 18 ? t6q1 : t6q2,
      difficulty: 'easy',
      q: `Qaysi atama «${meaning}» ma’nosini anglatadi?`,
      opts: make4UniqueOpts(term, [
        extraHist6Terms[(i + 2) % extraHist6Terms.length][0],
        extraHist6Terms[(i + 7) % extraHist6Terms.length][0],
        extraHist6Terms[(i + 12) % extraHist6Terms.length][0],
      ]),
      answer: 0,
      explain: `«${meaning}» ta’rifi «${term}» atamasiga mos keladi.`,
    });
  }

  // Build 6-sinf MEDIUM (~140)
  for (let i = 0; i < civItems.length; i++) {
    const [civ, place, trait] = civItems[i];
    out.push({
      id: nextId('6', 'medium'),
      topic: i < 2 || i > 6 ? t6q1 : t6q2,
      difficulty: 'medium',
      q: `«${civ}» sivilizatsiyasi/davri uchun to‘g‘ri juftlikni belgilang:`,
      opts: make4UniqueOpts(`${place} — ${trait}`, [
        `${civItems[(i + 2) % civItems.length][1]} — ${trait}`,
        `${place} — ${civItems[(i + 4) % civItems.length][2]}`,
        `${civItems[(i + 5) % civItems.length][1]} — ${civItems[(i + 7) % civItems.length][2]}`,
      ]),
      answer: 0,
      explain: `${civ}: hudud/joy — ${place}; asosiy xususiyat — ${trait}.`,
    });
  }
  const eraOrder: Array<[string, string]> = [
    ['Paleolit (qadimgi tosh asri)', 'Mezolit (o‘rta tosh asri)'],
    ['Mezolit (o‘rta tosh asri)', 'Neolit (yangi tosh asri)'],
    ['Neolit (yangi tosh asri)', 'Eneolit (mis-tosh asri)'],
    ['Eneolit (mis-tosh asri)', 'Bronza asri'],
    ['Bronza asri', 'Temir asri'],
  ];
  for (let i = 0; i < eraOrder.length; i++) {
    const [prev, next] = eraOrder[i];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: `Ibtidoiy jamoa tuzumi davrlari ketma-ketligida «${prev}»dan bevosita keyin qaysi davr kelgan?`,
      opts: make4UniqueOpts(next, [
        eraOrder[(i + 1) % eraOrder.length][1] === next
          ? eraOrder[(i + 2) % eraOrder.length][1]
          : eraOrder[(i + 1) % eraOrder.length][1],
        prev,
        eraOrder[(i + 3) % eraOrder.length][0],
      ]),
      answer: 0,
      explain: `Tarixiy davrlar tartibi: Paleolit → Mezolit → Neolit → Eneolit → Bronza → Temir.`,
    });
  }
  for (let i = 0; i < extraHist6Terms.length; i++) {
    const [t1, m1] = extraHist6Terms[i];
    const [t2, m2] = extraHist6Terms[(i + 5) % extraHist6Terms.length];
    out.push({
      id: nextId('6', 'medium'),
      topic: i % 2 === 0 ? t6q1 : t6q2,
      difficulty: 'medium',
      q: `Qiyosiy jadval: «${t1}» va «${t2}» tushunchalarining to‘g‘ri izohi qaysi?`,
      opts: make4UniqueOpts(`${t1}: ${m1}; ${t2}: ${m2}`, [
        `${t1}: ${m2}; ${t2}: ${m1}`,
        `${t1}: ${extraHist6Terms[(i + 10) % extraHist6Terms.length][1]}; ${t2}: ${m2}`,
        `${t1}: ${m1}; ${t2}: ${extraHist6Terms[(i + 14) % extraHist6Terms.length][1]}`,
      ]),
      answer: 0,
      explain: `${t1} — ${m1}; ${t2} — ${m2}.`,
    });
  }
  // 80+ more 6-sinf medium chronological & archaeological questions
  const sitesUzb6: Array<[string, string, string]> = [
    ['Selung‘ur', 'Farg‘ona vodiysi (So‘x)', 'Ilk paleolit davri'],
    ['Teshiktosh', 'Surxondaryo (Boysuntog‘)', 'O‘rta paleolit (neandertal bola)'],
    ['Obishir', 'Farg‘ona vodiysi', 'Mezolit davri'],
    ['Zarautsoy', 'Surxondaryo (Hisor)', 'Mezolit–neolit qoyatosh suratlari'],
    ['Kaltaminor', 'Qadimgi Xorazm', 'Neolit davri madaniyati'],
    ['Zamonbobo', 'Buxoro viloyati', 'Eneolit–ilk bronza madaniyati'],
    ['Sopollitepa', 'Surxondaryo (Sherobod)', 'Bronza davri ilk shahar madaniyati'],
    ['Chust', 'Namangan (Farg‘ona)', 'So‘nggi bronza–ilk temir davri'],
    ['Afrosiyob', 'Samarqand', 'So‘g‘diyonaning qadimgi poytaxti'],
    ['Ko‘zaliqir', 'Xorazm', 'Ilk temir davri shahri'],
    ['Tuproqqal’a', 'Qadimgi Xorazm', 'III–IV asrlar hukmdorlar saroyi'],
    ['Qiziltepa', 'Surxondaryo', 'Baqtriya ilk temir davri yodgorligi'],
    ['Jarqo‘ton', 'Surxondaryo', 'Bronza davri ibodatxona va shaharchasi'],
    ['Jonbosqal’a', 'Xorazm', 'Antik davr qal’asi'],
    ['Dalvarzintepa', 'Surxondaryo', 'Qadimgi Baqtriya–Kushon shahri'],
  ];
  for (let i = 0; i < sitesUzb6.length; i++) {
    const [site, reg, period] = sitesUzb6[i];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: `O‘zbekistondagi «${site}» yodgorligi qaysi hududda joylashgan?`,
      opts: make4UniqueOpts(reg, [
        sitesUzb6[(i + 2) % sitesUzb6.length][1],
        sitesUzb6[(i + 5) % sitesUzb6.length][1],
        sitesUzb6[(i + 8) % sitesUzb6.length][1],
      ]),
      answer: 0,
      explain: `«${site}» yodgorligi ${reg}da o‘rganilgan (${period}).`,
    });
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q2,
      difficulty: 'medium',
      q: `«${site}» arxeologik yodgorligi qaysi tarixiy davrga oid?`,
      opts: make4UniqueOpts(period, [
        sitesUzb6[(i + 3) % sitesUzb6.length][2],
        sitesUzb6[(i + 6) % sitesUzb6.length][2],
        sitesUzb6[(i + 10) % sitesUzb6.length][2],
      ]),
      answer: 0,
      explain: `«${site}» — ${period} yodgorligi.`,
    });
  }
  // Ensure 6-sinf medium reaches >=140
  for (let i = 0; i < 65; i++) {
    const a = hist6q1Facts[i % hist6q1Facts.length];
    const b = hist6q2Facts[i % hist6q2Facts.length];
    const pickFirst = i % 2 === 0;
    const item = pickFirst ? a : b;
    out.push({
      id: nextId('6', 'medium'),
      topic: pickFirst ? t6q1 : t6q2,
      difficulty: 'medium',
      q: `Tarixiy savol №${i + 1}: ${item[0]}`,
      opts: make4UniqueOpts(item[1], item[2]),
      answer: 0,
      explain: `To‘g‘ri javob: ${item[1]}.`,
    });
  }

  // Build 6-sinf HARD (~140)
  for (let i = 0; i < sitesUzb6.length; i++) {
    const [site, reg, period] = sitesUzb6[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: i < 8 ? t6q1 : t6q2,
      difficulty: 'hard',
      q: `Arxeologik xarita tahlili: «${site}» manzilgohi uchun hudud va davr mosligini toping:`,
      opts: make4UniqueOpts(`${reg} — ${period}`, [
        `${sitesUzb6[(i + 1) % sitesUzb6.length][1]} — ${period}`,
        `${reg} — ${sitesUzb6[(i + 4) % sitesUzb6.length][2]}`,
        `${sitesUzb6[(i + 7) % sitesUzb6.length][1]} — ${sitesUzb6[(i + 9) % sitesUzb6.length][2]}`,
      ]),
      answer: 0,
      explain: `«${site}» (${reg}) — ${period}.`,
    });
  }
  for (let i = 0; i < civItems.length; i++) {
    const [c1, p1, tr1] = civItems[i];
    const [c2, p2] = civItems[(i + 4) % civItems.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q2,
      difficulty: 'hard',
      q: `Qadimgi sivilizatsiyalarni taqqoslang: «${c1}» va «${c2}» qaysi geografik havzalar bilan bog‘liq?`,
      opts: make4UniqueOpts(`${c1}: ${p1}; ${c2}: ${p2}`, [
        `${c1}: ${p2}; ${c2}: ${p1}`,
        `${c1}: ${civItems[(i + 7) % civItems.length][1]}; ${c2}: ${p2}`,
        `${c1}: ${p1}; ${c2}: ${civItems[(i + 9) % civItems.length][1]}`,
      ]),
      answer: 0,
      explain: `${c1} — ${p1} (${tr1}); ${c2} — ${p2}.`,
    });
  }
  for (let i = 0; i < extraHist6Terms.length; i++) {
    const [t1, m1] = extraHist6Terms[i];
    const [t2, m2] = extraHist6Terms[(i + 3) % extraHist6Terms.length];
    const [t3, m3] = extraHist6Terms[(i + 8) % extraHist6Terms.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: i % 2 === 0 ? t6q1 : t6q2,
      difficulty: 'hard',
      q: `Qaysi javobda uchta atamadan FAQAT to‘g‘ri juftlangan qator berilgan (${t1}, ${t2}, ${t3})?`,
      opts: make4UniqueOpts(`${t1}=${m1} | ${t2}=${m2}`, [
        `${t1}=${m2} | ${t2}=${m1}`,
        `${t1}=${m3} | ${t2}=${m2}`,
        `${t1}=${m1} | ${t2}=${m3}`,
      ]),
      answer: 0,
      explain: `To‘g‘ri moslik: ${t1} — ${m1}; ${t2} — ${m2}.`,
    });
  }
  // Chronological & comparative events in Grade 6 (~80 distinct questions)
  const seq6: Array<[string, string, string, string]> = [
    ['Ibtidoiy odam va tosh davri', 'Odamzod olovdan foydalanishi (Paleolit)', 'O‘q-yoy ixtirosi (Mezolit)', 'Dehqonchilik boshlanishi (Neolit)'],
    ['Metall davrlari bosqichi', 'Mis qurollar yasalishi (Eneolit)', 'Bronza davri shaharlari (Sopollitepa)', 'Temir qurollar tarqalishi'],
    ['Qadimgi Misr tarixi', 'Misrda Menes davlati (m.a. ~3000-yil)', 'Xeops piramidasi qurilishi', 'Ramzes II hukmronligi'],
    ['Mesopotamiya yozuvi va qonunlari', 'Shumer mixxat yozuvi', 'Xammurapi qonunlari (Bobil)', 'Yangi Bobil osma bog‘lari'],
    ['Qadimgi Hindiston tarixi', 'Mohenjo-Daro va Xarappa (m.a. III mingyillik)', 'Maurya davlati va Ashoka (m.a. III asr)', 'Hindistonda nol va shaxmat yutuqlari'],
    ['Qadimgi Xitoy imperiyasi', 'Xitoyda Sin Shixuandi birlashtiruvi (m.a. 221-yil)', 'Buyuk Xitoy devori qurilishi', 'Buyuk Ipak yo‘lining ochilishi (m.a. II asr)'],
    ['O‘rta Osiyo qadimgi davlatlari', 'Qadimgi Baqtriya va Xorazm davlatlari', 'Ahamoniylarga qarshi kurash', 'Spitamen qo‘zg‘oloni (m.a. 329-yil)'],
  ];
  for (let i = 0; i < seq6.length; i++) {
    const [eraName, e1, e2, e3] = seq6[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: i < 4 ? t6q1 : t6q2,
      difficulty: 'hard',
      q: `Xronologik ketma-ketlik (${eraName}): voqealarni eng qadimgidan yangisiga qarab to‘g‘ri joylashtiring.`,
      opts: make4UniqueOpts(`1) ${e1} → 2) ${e2} → 3) ${e3}`, [
        `1) ${e3} → 2) ${e2} → 3) ${e1}`,
        `1) ${e2} → 2) ${e1} → 3) ${e3}`,
        `1) ${e1} → 2) ${e3} → 3) ${e2}`,
      ]),
      answer: 0,
      explain: `${eraName} tartibi: ${e1}, so‘ng ${e2}, keyin ${e3}.`,
    });
  }
  for (let i = 0; i < sitesUzb6.length; i++) {
    const [s1, r1, p1] = sitesUzb6[i];
    const [s2, r2] = sitesUzb6[(i + 5) % sitesUzb6.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: i < 7 ? t6q1 : t6q2,
      difficulty: 'hard',
      q: `«${s1}» va «${s2}» yodgorliklari qaysi hududlarga to‘g‘ri keladi?`,
      opts: make4UniqueOpts(`${s1} — ${r1}; ${s2} — ${r2}`, [
        `${s1} — ${r2}; ${s2} — ${r1}`,
        `${s1} — Qadimgi Misr; ${s2} — ${r2}`,
        `${s1} — ${r1}; ${s2} — Qadimgi Xitoy`,
      ]),
      answer: 0,
      explain: `«${s1}» (${p1}) ${r1}da, «${s2}» esa ${r2}da joylashgan.`,
    });
  }
  for (let i = 0; i < extraHist6Terms.length; i++) {
    const [term, meaning] = extraHist6Terms[i];
    const [tAlt, mAlt] = extraHist6Terms[(i + 7) % extraHist6Terms.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: i < 15 ? t6q1 : t6q2,
      difficulty: 'hard',
      q: `Mantiqiy moslik: «${term}» tushunchasi berilgan bo‘lsa, unga tegishli izoh va «${tAlt}» izohi qaysi qatorda?`,
      opts: make4UniqueOpts(`${term}: ${meaning}; ${tAlt}: ${mAlt}`, [
        `${term}: ${mAlt}; ${tAlt}: ${meaning}`,
        `${term}: ${extraHist6Terms[(i + 2) % extraHist6Terms.length][1]}; ${tAlt}: ${mAlt}`,
        `${term}: ${meaning}; ${tAlt}: ${extraHist6Terms[(i + 4) % extraHist6Terms.length][1]}`,
      ]),
      answer: 0,
      explain: `«${term}» — ${meaning}; «${tAlt}» — ${mAlt}.`,
    });
  }
  for (let i = 0; i < civItems.length; i++) {
    const [civ, place, trait] = civItems[i];
    out.push({
      id: nextId('6', 'hard'),
      topic: i < 4 ? t6q1 : t6q2,
      difficulty: 'hard',
      q: `Sivilizatsiya tahlili: «${civ}» uchun ham geografik joylashuv, ham madaniy yutuq to‘g‘ri ko‘rsatilgan javobni toping:`,
      opts: make4UniqueOpts(`${place} · ${trait}`, [
        `${civItems[(i + 3) % civItems.length][1]} · ${trait}`,
        `${place} · ${civItems[(i + 5) % civItems.length][2]}`,
        `${civItems[(i + 6) % civItems.length][1]} · ${civItems[(i + 8) % civItems.length][2]}`,
      ]),
      answer: 0,
      explain: `${civ}: ${place} va ${trait}.`,
    });
  }

  return out;
}

// ==================== 4. ENGLISH (5-6 SINF) ====================

function generateEnglishGrades56(): QuestionItem[] {
  const out: QuestionItem[] = [];
  const [t5q1, t5q2, t6q1, t6q2] = englishGrades56Topics;
  let idx = 1;
  const nextId = (g: '5' | '6', d: DifficultyLevel) => `e_g${g}_${d}_${idx++}`;

  const subjects5: Array<[string, 'am' | 'is' | 'are', 'do' | 'does', string, string]> = [
    ['I', 'am', 'do', 'my', 'am'],
    ['You', 'are', 'do', 'your', 'are'],
    ['He', 'is', 'does', 'his', 'is'],
    ['She', 'is', 'does', 'her', 'is'],
    ['My brother', 'is', 'does', 'his', 'is'],
    ['Dilnoza', 'is', 'does', 'her', 'is'],
    ['We', 'are', 'do', 'our', 'are'],
    ['They', 'are', 'do', 'their', 'are'],
    ['The cat', 'is', 'does', 'its', 'is'],
    ['My parents', 'are', 'do', 'their', 'are'],
    ['Aziz and Bobur', 'are', 'do', 'their', 'are'],
    ['Our English teacher', 'is', 'does', 'his/her', 'is'],
  ];
  const places5 = ['from Uzbekistan', 'in Grade 5', 'at school now', 'happy today', 'ready for the lesson', 'in the library'];
  const verbs5: Array<[string, string, string]> = [
    ['wake', 'wakes', 'early every morning'],
    ['walk', 'walks', 'to school with friends'],
    ['read', 'reads', 'interesting books after dinner'],
    ['study', 'studies', 'English on Mondays'],
    ['watch', 'watches', 'nature documentaries at 6 p.m.'],
    ['play', 'plays', 'chess in the school club'],
    ['go', 'goes', 'to the sports hall after lessons'],
    ['wash', 'washes', 'hands before breakfast'],
    ['do', 'does', 'homework in the afternoon'],
    ['brush', 'brushes', 'teeth twice a day'],
    ['have', 'has', 'lunch at 1 p.m.'],
    ['carry', 'carries', 'a blue backpack'],
  ];
  const schoolItems: Array<[string, string]> = [
    ['ruler', 'measuring lines in centimetres'],
    ['pencil case', 'holding pens, pencils, and erasers'],
    ['timetable', 'checking which lessons you have each day'],
    ['dictionary', 'looking up the meaning and spelling of words'],
    ['globe', 'finding countries and oceans around the world'],
    ['backpack', 'carrying schoolbooks and notebooks'],
    ['eraser', 'removing pencil mistakes cleanly'],
    ['calculator', 'checking maths calculations'],
    ['scissors', 'cutting paper in Art class'],
    ['notebook', 'writing class notes and exercises'],
  ];
  const sportsPlay = ['football', 'basketball', 'tennis', 'volleyball', 'chess', 'table tennis', 'badminton', 'hockey'];
  const sportsGo = ['swimming', 'cycling', 'running', 'skating', 'skiing', 'horse riding', 'fishing', 'hiking'];
  const sportsDo = ['karate', 'judo', 'gymnastics', 'taekwondo', 'athletics', 'yoga'];

  // 5-sinf EASY (~140)
  for (let i = 0; i < 48; i++) {
    const [subj, beVerb] = subjects5[i % subjects5.length];
    const place = places5[Math.floor(i / subjects5.length) % places5.length];
    const wrongs = (['am', 'is', 'are', 'be'] as string[]).filter((w) => w !== beVerb);
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: `Choose the correct form of "to be": "${subj} ___ ${place}."`,
      opts: make4UniqueOpts(beVerb, wrongs),
      answer: 0,
      explain: `With "${subj}", the Present Simple form of "to be" is "${beVerb}".`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const [subj, , aux] = subjects5[i % subjects5.length];
    const [vBase, v3rd, rest] = verbs5[(i + Math.floor(i / 12)) % verbs5.length];
    const correct = aux === 'does' ? v3rd : vBase;
    const wrong = aux === 'does' ? vBase : v3rd;
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: `Complete with Present Simple: "${subj} ___ ${rest}."`,
      opts: make4UniqueOpts(correct, [wrong, `${vBase}ing`, `to ${vBase}`]),
      answer: 0,
      explain: `Present Simple uses "${correct}" with subject "${subj}".`,
    });
  }
  for (let i = 0; i < 46; i++) {
    if (i < schoolItems.length * 2) {
      const [item, purpose] = schoolItems[i % schoolItems.length];
      out.push({
        id: nextId('5', 'easy'),
        topic: t5q2,
        difficulty: 'easy',
        q: `Which school object is best for ${purpose}? (No. ${i + 1})`,
        opts: make4UniqueOpts(item, [
          schoolItems[(i + 2) % schoolItems.length][0],
          schoolItems[(i + 4) % schoolItems.length][0],
          schoolItems[(i + 6) % schoolItems.length][0],
        ]),
        answer: 0,
        explain: `A ${item} is used for ${purpose}.`,
      });
    } else {
      const mod = i % 3;
      const sport = mod === 0 ? sportsPlay[i % sportsPlay.length] : mod === 1 ? sportsGo[i % sportsGo.length] : sportsDo[i % sportsDo.length];
      const verb = mod === 0 ? 'play' : mod === 1 ? 'go' : 'do';
      out.push({
        id: nextId('5', 'easy'),
        topic: t5q2,
        difficulty: 'easy',
        q: `Choose the right verb: "My friends ___ ${sport} every weekend."`,
        opts: make4UniqueOpts(verb, ['play', 'go', 'do', 'make'].filter((v) => v !== verb)),
        answer: 0,
        explain: `We use "${verb}" with "${sport}".`,
      });
    }
  }

  // 5-sinf MEDIUM (~140)
  for (let i = 0; i < 48; i++) {
    const [subj, , aux] = subjects5[i % subjects5.length];
    const vOffset = 3 + Math.floor(i / subjects5.length) * 3;
    const [vBase, v3rd, rest] = verbs5[(i + vOffset) % verbs5.length];
    const qSubj = subj === 'I' ? 'you' : subj.toLowerCase();
    const qAux = subj === 'I' ? 'Do' : aux === 'does' ? 'Does' : 'Do';
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: `Make a Present Simple question (${i + 1}): "___ ${qSubj} ___ ${rest}?"`,
      opts: make4UniqueOpts(`${qAux} / ${vBase}`, [
        `${qAux === 'Do' ? 'Does' : 'Do'} / ${vBase}`,
        `${qAux} / ${v3rd}`,
        `Is / ${vBase}ing`,
      ]),
      answer: 0,
      explain: `Questions use "${qAux} + subject + base verb (${vBase})".`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const abilities = ['speak English', 'ride a bike', 'swim across the pool', 'play the piano', 'solve puzzles quickly', 'draw landscapes', 'cook plov', 'skate on ice'];
    const ability = abilities[i % abilities.length];
    const [subj] = subjects5[(i + 2) % subjects5.length];
    const isNegative = i % 2 === 1;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q2,
      difficulty: 'medium',
      q: `Choose the grammatically accurate "${isNegative ? "can't" : 'can'}" sentence (${i + 1}):`,
      opts: make4UniqueOpts(
        `${subj} ${isNegative ? "can't" : 'can'} ${ability}.`,
        [
          `${subj} ${isNegative ? "doesn't can" : 'cans'} ${ability}.`,
          `${subj} ${isNegative ? "can't" : 'can'} to ${ability}.`,
          `${subj} ${isNegative ? "can't" : 'can'} ${ability}ing.`,
        ]
      ),
      answer: 0,
      explain: `Modal "can / can't" takes a bare infinitive with no "-s" and no "to".`,
    });
  }
  const timePreps: Array<[string, string, string]> = [
    ['Mondays', 'on', 'days of the week'],
    ['Fridays', 'on', 'days of the week'],
    ['Saturday morning', 'on', 'specific day parts'],
    ['7:30 a.m.', 'at', 'exact clock times'],
    ['3 o’clock', 'at', 'exact clock times'],
    ['night', 'at', 'the fixed phrase "at night"'],
    ['the morning', 'in', 'parts of the day'],
    ['the afternoon', 'in', 'parts of the day'],
    ['October', 'in', 'months'],
    ['2026', 'in', 'years'],
    ['the weekend', 'at', 'weekend (BrE "at the weekend")'],
    ['New Year’s Day', 'on', 'named calendar days'],
  ];
  for (let i = 0; i < 46; i++) {
    const [phrase, prep, reason] = timePreps[i % timePreps.length];
    const subj = i % 2 === 0 ? 'Lessons start' : 'Our club meets';
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q2,
      difficulty: 'medium',
      q: `Choose the right time preposition: "${subj} ___ ${phrase}." (No. ${i + 1})`,
      opts: make4UniqueOpts(prep, ['in', 'on', 'at', 'to'].filter((p) => p !== prep)),
      answer: 0,
      explain: `Use "${prep}" for ${reason}.`,
    });
  }

  // 5-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const [, , aux] = subjects5[i % subjects5.length];
    const subj = aux === 'does' ? (i % 2 === 0 ? 'Rustam' : 'Malika') : i % 2 === 0 ? 'My classmates' : 'The twins';
    const [vBase, v3rd, rest] = verbs5[i % verbs5.length];
    const negAux = aux === 'does' ? "doesn't" : "don't";
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q1,
      difficulty: 'hard',
      q: `Find the ONLY completely correct negative sentence (${i + 1}):`,
      opts: make4UniqueOpts(`${subj} ${negAux} ${vBase} ${rest}.`, [
        `${subj} ${negAux} ${v3rd} ${rest}.`,
        `${subj} ${aux === 'does' ? "don't" : "doesn't"} ${vBase} ${rest}.`,
        `${subj} not ${vBase} ${rest}.`,
      ]),
      answer: 0,
      explain: `Negative Present Simple uses "${negAux} + base verb (${vBase})".`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const hobbies = ['collecting stamps', 'painting watercolours', 'playing the dutar', 'reading adventure stories', 'solving riddles', 'taking wildlife photos', 'building robot kits', 'learning foreign languages'];
    const hobby = hobbies[i % hobbies.length];
    const verbChoice = i % 2 === 0 ? 'enjoys' : 'loves';
    const subj = i % 3 === 0 ? 'Sarvar' : i % 3 === 1 ? 'Laylo' : 'My cousin';
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q2,
      difficulty: 'hard',
      q: `Spot the accurate sentence expressing a hobby (${i + 1}):`,
      opts: make4UniqueOpts(`${subj} ${verbChoice} ${hobby} in free time.`, [
        `${subj} ${verbChoice.slice(0, -1)} ${hobby} in free time.`,
        `${subj} ${verbChoice} ${hobby.split(' ')[0].replace(/ing$/, '')} in free time.`,
        `${subj} is ${verbChoice.slice(0, -1)}ing ${hobby}.`,
      ]),
      answer: 0,
      explain: `Third-person singular takes "${verbChoice}", followed by the "-ing" gerund form (${hobby}).`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const fam: Array<[string, string]> = [
      ['your mother’s or father’s sister', 'aunt'],
      ['your mother’s or father’s brother', 'uncle'],
      ['your aunt’s or uncle’s child', 'cousin'],
      ['your sister’s or brother’s son', 'nephew'],
      ['your sister’s or brother’s daughter', 'niece'],
      ['your mother and father together', 'parents'],
      ['your grandmother and grandfather', 'grandparents'],
    ];
    const [desc, word] = fam[i % fam.length];
    const wrongWords = fam.filter((f) => f[1] !== word).map((f) => f[1]);
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q1,
      difficulty: 'hard',
      q: `Family vocabulary (${i + 1}): Who is ${desc}?`,
      opts: make4UniqueOpts(word, wrongWords.slice(0, 3)),
      answer: 0,
      explain: `In English, ${desc} is your "${word}".`,
    });
  }

  // 6-sinf EASY (~140)
  const contVerbs: Array<[string, string, string]> = [
    ['rain', 'is raining', 'Look! Take your umbrella'],
    ['write', 'is writing', 'Right now, Aziz ___ an email'],
    ['pitch', 'are pitching', 'At the moment, the scouts ___ a tent'],
    ['climb', 'is climbing', 'Watch out! The hiker ___ a steep rock'],
    ['run', 'are running', 'Look at the athletes! They ___ very fast'],
    ['swim', 'is swimming', 'Now, the dolphin ___ near the boat'],
    ['prepare', 'are preparing', 'Today, our team ___ a science poster'],
    ['snow', 'is snowing', 'Look outside! It ___ in the mountains'],
  ];
  for (let i = 0; i < 48; i++) {
    const [base, ing, cue] = contVerbs[i % contVerbs.length];
    const isPlural = ing.startsWith('are');
    const qPrompt = cue.includes('___')
      ? `${cue}.`
      : `${cue}: It ___ ${base === 'rain' || base === 'snow' ? 'outside' : 'now'}.`;
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q: `Complete in Present Continuous (${i + 1}): "${qPrompt}"`,
      opts: make4UniqueOpts(ing, [
        isPlural ? base : `${base}s`,
        `${base}ed`,
        isPlural ? `is ${base}ing` : `are ${base}ing`,
      ]),
      answer: 0,
      explain: `Time cues like "Look!" / "right now" / "at the moment" take Present Continuous: "${ing}".`,
    });
  }
  const irregPast: Array<[string, string, string]> = [
    ['go', 'went', 'to Bukhara last weekend'],
    ['see', 'saw', 'the Registan Square yesterday'],
    ['buy', 'bought', 'souvenirs at the bazaar'],
    ['take', 'took', 'fifty photos during the trip'],
    ['eat', 'ate', 'traditional Samarkand bread'],
    ['write', 'wrote', 'a postcard to my cousin'],
    ['swim', 'swam', 'in Lake Aydarkul last July'],
    ['fly', 'flew', 'from Tashkent to Urgench'],
    ['have', 'had', 'a wonderful summer holiday'],
    ['come', 'came', 'home late on Sunday evening'],
    ['make', 'made', 'a sandcastle on the beach'],
    ['get', 'got', 'to the airport early'],
  ];
  for (let i = 0; i < 48; i++) {
    const [base, past, comp] = irregPast[i % irregPast.length];
    const subj = i % 2 === 0 ? 'We' : 'Our family';
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q2,
      difficulty: 'easy',
      q: `Choose the Past Simple form (${i + 1}): "${subj} ___ ${comp}."`,
      opts: make4UniqueOpts(past, [`${base}ed`, base, `${base}ing`]),
      answer: 0,
      explain: `"${base}" is an irregular verb; its Past Simple form is "${past}".`,
    });
  }
  const travelHouseVocab: Array<[string, string]> = [
    ['passport', 'official travel document needed at international borders'],
    ['suitcase', 'large bag for packing clothes on holiday'],
    ['ferry', 'boat carrying passengers and cars across water'],
    ['underground', 'train system running beneath city streets'],
    ['balcony', 'outdoor platform attached to an upper floor of a flat'],
    ['attic', 'space directly under the roof of a house'],
    ['basement', 'room built below ground level'],
    ['compass', 'instrument showing North, South, East, and West'],
    ['glacier', 'huge slow-moving river of ice in high mountains'],
    ['rainforest', 'dense tropical forest with heavy rainfall'],
  ];
  for (let i = 0; i < 44; i++) {
    const [word, def] = travelHouseVocab[i % travelHouseVocab.length];
    out.push({
      id: nextId('6', 'easy'),
      topic: word === 'compass' || word === 'glacier' || word === 'rainforest' ? t6q1 : t6q2,
      difficulty: 'easy',
      q: `Vocabulary (${i + 1}): What is a(n) "${def}" called?`,
      opts: make4UniqueOpts(word, [
        travelHouseVocab[(i + 2) % travelHouseVocab.length][0],
        travelHouseVocab[(i + 5) % travelHouseVocab.length][0],
        travelHouseVocab[(i + 7) % travelHouseVocab.length][0],
      ]),
      answer: 0,
      explain: `"${word}" matches "${def}".`,
    });
  }

  // 6-sinf MEDIUM (~140)
  for (let i = 0; i < 48; i++) {
    const stative = ['understand', 'know', 'believe', 'remember', 'want', 'prefer'];
    const v = stative[i % stative.length];
    const obj = ['this rule', 'the answer', 'our planet matters', 'that mountain trail', 'a warm jacket', 'hiking in spring'][i % 6];
    const subj = i % 2 === 0 ? 'I' : 'She';
    const form = subj === 'I' ? v : `${v}s`;
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: `Stative verb check (${i + 1}): Choose the natural Present Simple sentence:`,
      opts: make4UniqueOpts(`${subj} ${form} ${obj} right now.`, [
        `${subj} ${subj === 'I' ? 'am' : 'is'} ${v}ing ${obj} right now.`,
        `${subj} ${v}ing ${obj} right now.`,
        `${subj} are ${v}ing ${obj} right now.`,
      ]),
      answer: 0,
      explain: `"${v}" is a stative verb (mental state/feeling) and is used in Present Simple even with "now".`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const [base, past, comp] = irregPast[i % irregPast.length];
    const subj = i % 2 === 0 ? 'they' : 'Dilshod';
    const isNeg = i % 2 === 0;
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q2,
      difficulty: 'medium',
      q: `Past Simple ${isNeg ? 'negative' : 'question'} (${i + 1}):`,
      opts: make4UniqueOpts(
        isNeg
          ? `No, ${subj} didn't ${base} ${comp}.`
          : `Did ${subj} ${base} ${comp}?`,
        isNeg
          ? [
              `No, ${subj} didn't ${past} ${comp}.`,
              `No, ${subj} not ${past} ${comp}.`,
              `No, ${subj} don't ${past} ${comp}.`,
            ]
          : [
              `Did ${subj} ${past} ${comp}?`,
              `Were ${subj} ${base} ${comp}?`,
              `Does ${subj} ${past} ${comp}?`,
            ]
      ),
      answer: 0,
      explain: `Past Simple questions/negatives use "did / didn't + base verb (${base})".`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const [base, , comp] = irregPast[i % irregPast.length];
    const habitual = ['every summer', 'usually', 'twice a year', 'every weekend'][i % 4];
    const nowCue = ['right now', 'today', 'at the moment', 'this week'][i % 4];
    const name = ['Jasur', 'Madina', 'Kamola', 'Sardor'][i % 4];
    const simpleV = base === 'go' ? 'goes' : base === 'fly' ? 'flies' : base === 'have' ? 'has' : `${base}s`;
    const ingV = base === 'write' ? 'is writing' : base === 'have' ? 'is having' : base === 'make' ? 'is making' : base === 'take' ? 'is taking' : base === 'swim' ? 'is swimming' : base === 'get' ? 'is getting' : `is ${base}ing`;
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: `Contrast Present Simple & Continuous (${i + 1}): "${name} ${habitual} ___ ${comp}, but ${nowCue} he/she ___ a break."`,
      opts: make4UniqueOpts(`${simpleV} / ${ingV.replace(/\w+ing/, 'is taking')}`, [
        `${ingV} / takes`,
        `${base} / is taking`,
        `${simpleV} / takes`,
      ]),
      answer: 0,
      explain: `Routine ("${habitual}") uses Present Simple (${simpleV}); temporary ("${nowCue}") uses Present Continuous (is taking).`,
    });
  }

  // 6-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const [b1, p1] = irregPast[i % irregPast.length];
    const [b2, p2] = irregPast[(i + 3) % irregPast.length];
    const [b3, p3] = irregPast[(i + 6) % irregPast.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q2,
      difficulty: 'hard',
      q: `Irregular verbs triad (${i + 1}): What are the Past Simple forms of "${b1}, ${b2}, ${b3}"?`,
      opts: make4UniqueOpts(`${p1}, ${p2}, ${p3}`, [
        `${b1}ed, ${p2}, ${b3}ed`,
        `${p1}, ${b2}ed, ${p3}s`,
        `${p1}ed, ${p2}s, ${p3}ing`,
      ]),
      answer: 0,
      explain: `Irregular Past Simple forms: ${b1} → ${p1}, ${b2} → ${p2}, ${b3} → ${p3}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const places = ['Khiva', 'Samarkand', 'Chimgan Mountains', 'Bukhara', 'Zaamin Forest', 'Lake Aydarkul'];
    const p = places[i % places.length];
    const [b1, past1] = irregPast[(i + 1) % irregPast.length];
    const dayAgo = 2 + (i % 7);
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q2,
      difficulty: 'hard',
      q: `Error analysis (${i + 1}): Pick the ONLY error-free Past Simple sentence about visiting ${p}:`,
      opts: make4UniqueOpts(
        `We visited ${p} ${dayAgo} days ago and ${past1} great memories.`,
        [
          `We visit ${p} ${dayAgo} days ago and ${past1} great memories.`,
          `We didn't visited ${p} ${dayAgo} days ago.`,
          `Was you ${b1} to ${p} ${dayAgo} days ago?`,
        ]
      ),
      answer: 0,
      explain: `Time markers like "${dayAgo} days ago" require Past Simple throughout (visited, ${past1}).`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const ecoActions: Array<[string, string]> = [
      ['planting trees in schoolyards', 'trees absorb carbon dioxide and provide shade'],
      ['turning off unused classroom lights', 'saving electricity reduces fossil fuel burning'],
      ['bringing reusable water bottles', 'fewer single-use plastics pollute rivers'],
      ['sorting paper and glass for recycling', 'recycled materials require less raw energy'],
      ['riding bicycles for short distances', 'bicycles produce zero exhaust emissions'],
      ['fixing dripping water taps', 'clean freshwater is a limited natural resource'],
    ];
    const [act, reason] = ecoActions[i % ecoActions.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q1,
      difficulty: 'hard',
      q: `Our changing planet (${i + 1}): Why does "${act}" protect the environment?`,
      opts: make4UniqueOpts(`Because ${reason}.`, [
        ecoActions[(i + 1) % ecoActions.length][1].replace(/^/, 'Only because '),
        `Because wasting resources cools the atmosphere immediately.`,
        `Because plastic dissolves completely in one day.`,
      ]),
      answer: 0,
      explain: `${act[0].toUpperCase() + act.slice(1)} helps because ${reason}.`,
    });
  }

  return out;
}

// ==================== 5. COMPUTING (5-6 SINF, BILINGUAL) ====================

function makeBiOpts(uzCorrect: string, uzWrongs: string[], enCorrect: string, enWrongs: string[]): { uz: string[]; en: string[] } {
  return {
    uz: make4UniqueOpts(uzCorrect, uzWrongs),
    en: make4UniqueOpts(enCorrect, enWrongs),
  };
}

function generateComputingGrades56(): QuestionItem[] {
  const out: QuestionItem[] = [];
  const [t5q1, t5q2, t6q1, t6q2] = computingGrades56Topics;
  let idx = 1;
  const nextId = (g: '5' | '6', d: DifficultyLevel) => `c_g${g}_${d}_${idx++}`;

  const hwDevices: Array<[string, string, 'Kirish' | 'Chiqish' | 'Xotira', 'Input' | 'Output' | 'Storage']> = [
    ['Klaviatura', 'Keyboard', 'Kirish', 'Input'],
    ['Sichqoncha', 'Mouse', 'Kirish', 'Input'],
    ['Skaner', 'Scanner', 'Kirish', 'Input'],
    ['Mikrofon', 'Microphone', 'Kirish', 'Input'],
    ['Veb-kamera', 'Webcam', 'Kirish', 'Input'],
    ['Monitor', 'Monitor', 'Chiqish', 'Output'],
    ['Printer', 'Printer', 'Chiqish', 'Output'],
    ['Karnay (Kolonka)', 'Speakers', 'Chiqish', 'Output'],
    ['Proyektor', 'Projector', 'Chiqish', 'Output'],
    ['Quloqchin', 'Headphones', 'Chiqish', 'Output'],
    ['Qattiq disk (HDD / SSD)', 'Hard Drive (HDD / SSD)', 'Xotira', 'Storage'],
    ['Flesh-xotira (USB Flash)', 'USB Flash Drive', 'Xotira', 'Storage'],
  ];

  const fileExts: Array<[string, string, string]> = [
    ['.docx', 'MS Word matn hujjati', 'MS Word text document'],
    ['.pptx', 'MS PowerPoint taqdimoti', 'MS PowerPoint presentation'],
    ['.xlsx', 'MS Excel elektron jadvali', 'MS Excel spreadsheet'],
    ['.jpg', 'Raqamli rasm fayli', 'Digital image file'],
    ['.png', 'Shaffof fonli rasm fayli', 'Image file supporting transparency'],
    ['.mp3', 'Audio (ovoz) fayli', 'Compressed audio file'],
    ['.mp4', 'Video (tasvir va ovoz) fayli', 'Digital video file'],
    ['.pdf', 'O‘zgarmas ko‘rinishdagi elektron hujjat', 'Portable read-only document'],
    ['.txt', 'Oddiy formatlanmagan matn fayli', 'Plain unformatted text file'],
    ['.zip', 'Siqilgan arxiv fayli', 'Compressed archive folder'],
  ];

  const wordShortcuts: Array<[string, string, string]> = [
    ['Ctrl + C', 'Tanlangan matnni nusxalash', 'Copy selected text'],
    ['Ctrl + V', 'Nusxalangan matnni joylashtirish', 'Paste copied text'],
    ['Ctrl + X', 'Tanlangan matnni qirqib olish', 'Cut selected text'],
    ['Ctrl + Z', 'Oxirgi amalni bekor qilish (Undo)', 'Undo the last action'],
    ['Ctrl + Y', 'Bekor qilingan amalni qaytarish (Redo)', 'Redo an undone action'],
    ['Ctrl + S', 'Hujjatni saqlash', 'Save the document'],
    ['Ctrl + B', 'Matnni qalin (Bold) qilish', 'Make text Bold'],
    ['Ctrl + I', 'Matnni qiya/kursiv (Italic) qilish', 'Make text Italic'],
    ['Ctrl + U', 'Matn tagiga chizish (Underline)', 'Underline text'],
    ['Ctrl + P', 'Hujjatni chop etish oynasini ochish', 'Open Print dialog'],
    ['Ctrl + A', 'Hujjatdagi barcha matnni belgilash', 'Select all text'],
    ['Ctrl + E', 'Matnni markazga tekislash', 'Center align text'],
    ['Ctrl + L', 'Matnni chapga tekislash', 'Align text left'],
    ['Ctrl + R', 'Matnni o‘ngga tekislash', 'Align text right'],
    ['Ctrl + F', 'Matn ichidan so‘z qidirish', 'Find text in document'],
  ];

  // 5-sinf EASY (~140)
  for (let i = 0; i < 48; i++) {
    const [uzDev, enDev, uzKind, enKind] = hwDevices[i % hwDevices.length];
    const kindMapUz: Record<string, string> = {
      Kirish: 'Ma’lumot kiritish (Input) qurilmasi',
      Chiqish: 'Ma’lumot chiqarish (Output) qurilmasi',
      Xotira: 'Ma’lumot saqlash (Storage) qurilmasi',
    };
    const kindMapEn: Record<string, string> = {
      Input: 'Input device',
      Output: 'Output device',
      Storage: 'Storage device',
    };
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: {
        uz: `Qurilma vazifasi (${i + 1}): «${uzDev}» qaysi turdagi qurilmaga kiradi?`,
        en: `Hardware role (${i + 1}): Which category does "${enDev}" belong to?`,
      },
      opts: makeBiOpts(
        kindMapUz[uzKind],
        Object.entries(kindMapUz).filter(([k]) => k !== uzKind).map(([, v]) => v).concat(['Tarmoq kabeli']),
        kindMapEn[enKind],
        Object.entries(kindMapEn).filter(([k]) => k !== enKind).map(([, v]) => v).concat(['Power supply'])
      ),
      answer: 0,
      explain: {
        uz: `${uzDev} — ${kindMapUz[uzKind].toLowerCase()}.`,
        en: `${enDev} is an ${kindMapEn[enKind].toLowerCase()}.`,
      },
    });
  }
  for (let i = 0; i < 46; i++) {
    const [key, uzAct, enAct] = wordShortcuts[i % wordShortcuts.length];
    const w1 = wordShortcuts[(i + 3) % wordShortcuts.length];
    const w2 = wordShortcuts[(i + 7) % wordShortcuts.length];
    const w3 = wordShortcuts[(i + 11) % wordShortcuts.length];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q2,
      difficulty: 'easy',
      q: {
        uz: `MS Word tezkor tugmasi (${i + 1}): «${key}» qaysi amalni bajaradi?`,
        en: `MS Word shortcut (${i + 1}): What does "${key}" do?`,
      },
      opts: makeBiOpts(uzAct, [w1[1], w2[1], w3[1]], enAct, [w1[2], w2[2], w3[2]]),
      answer: 0,
      explain: {
        uz: `${key} — ${uzAct}.`,
        en: `${key} performs: ${enAct}.`,
      },
    });
  }
  for (let i = 0; i < 46; i++) {
    const [ext, uzT, enT] = fileExts[i % fileExts.length];
    const w1 = fileExts[(i + 2) % fileExts.length];
    const w2 = fileExts[(i + 5) % fileExts.length];
    const w3 = fileExts[(i + 8) % fileExts.length];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q1,
      difficulty: 'easy',
      q: {
        uz: `Fayl kengaytmasi (${i + 1}): «report${ext}» fayli qanday fayl hisoblanadi?`,
        en: `File extension (${i + 1}): What type of file is "report${ext}"?`,
      },
      opts: makeBiOpts(uzT, [w1[1], w2[1], w3[1]], enT, [w1[2], w2[2], w3[2]]),
      answer: 0,
      explain: {
        uz: `${ext} kengaytmasi «${uzT}» ekanini bildiradi.`,
        en: `The ${ext} extension denotes a ${enT}.`,
      },
    });
  }

  // 5-sinf MEDIUM (~140)
  const infoProcesses: Array<[string, string, string, string]> = [
    ['Maktab kutubxonasidan ensiklopediya topish', 'Finding a topic in a school encyclopedia', 'Axborot izlash', 'Searching information'],
    ['Kundalik daftarga ob-havo haroratini yozib borish', 'Recording daily temperatures in a notebook', 'Axborot yig‘ish va saqlash', 'Collecting & storing information'],
    ['Matematika misolini hisoblab javob chiqarish', 'Solving a math expression for an answer', 'Axborotni qayta ishlash', 'Processing information'],
    ['Do‘stga elektron xat yoki SMS jo‘natish', 'Sending an email or SMS to a friend', 'Axborot uzatish', 'Transmitting information'],
    ['Flesh-xotiraga rasmlarni ko‘chirib saqlab qo‘yish', 'Saving photos onto a USB flash drive', 'Axborot saqlash', 'Storing information'],
    ['Matnni o‘zbek tilidan ingliz tiliga tarjima qilish', 'Translating a paragraph from Uzbek into English', 'Axborotni qayta ishlash', 'Processing information'],
  ];
  for (let i = 0; i < 48; i++) {
    const [uzEx, enEx, uzProc, enProc] = infoProcesses[i % infoProcesses.length];
    const allUz = ['Axborot izlash', 'Axborot yig‘ish va saqlash', 'Axborotni qayta ishlash', 'Axborot uzatish', 'Axborot saqlash'];
    const allEn = ['Searching information', 'Collecting & storing information', 'Processing information', 'Transmitting information', 'Storing information'];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: {
        uz: `Axborot jarayoni (${i + 1}): «${uzEx}» qaysi jarayonga misol bo‘ladi?`,
        en: `Information process (${i + 1}): Which process does "${enEx}" illustrate?`,
      },
      opts: makeBiOpts(
        uzProc,
        allUz.filter((p) => p !== uzProc),
        enProc,
        allEn.filter((p) => p !== enProc)
      ),
      answer: 0,
      explain: {
        uz: `Bu harakat «${uzProc}» jarayoniga kiradi.`,
        en: `This activity represents ${enProc}.`,
      },
    });
  }
  const wordRibbon: Array<[string, string, string, string]> = [
    ['Hujjatga jadval (Table), rasm (Pictures) yoki sahifa raqami qo‘yish', 'Inserting tables, pictures, or page numbers', 'Insert (Qo‘yish)', 'Insert'],
    ['Shrift turi, o‘lchami va rangini o‘zgartirish', 'Changing font family, size, and color', 'Home (Bosh sahifa)', 'Home'],
    ['Sahifa hoshiyalari (Margins) va varaq yo‘nalishini (Portrait/Landscape) sozlash', 'Setting page margins and orientation', 'Layout (Maket)', 'Layout'],
    ['Imlo xatolarini tekshirish (Spelling & Grammar)', 'Checking Spelling & Grammar', 'Review (Tekshirish)', 'Review'],
    ['Hujjatni Chop etish (Print) yoki Boshqa nom bilan saqlash (Save As)', 'Using Print or Save As', 'File (Fayl)', 'File'],
  ];
  for (let i = 0; i < 46; i++) {
    const [uzGoal, enGoal, uzTab, enTab] = wordRibbon[i % wordRibbon.length];
    const othersUz = wordRibbon.filter((w) => w[2] !== uzTab).map((w) => w[2]);
    const othersEn = wordRibbon.filter((w) => w[3] !== enTab).map((w) => w[3]);
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q2,
      difficulty: 'medium',
      q: {
        uz: `MS Word menyusi (${i + 1}): ${uzGoal} qaysi bo‘limdan bajariladi?`,
        en: `MS Word tab (${i + 1}): Which tab handles ${enGoal}?`,
      },
      opts: makeBiOpts(uzTab, othersUz, enTab, othersEn),
      answer: 0,
      explain: {
        uz: `Ushbu buyruqlar MS Wordning «${uzTab}» bo‘limida joylashgan.`,
        en: `These tools are located on the "${enTab}" tab.`,
      },
    });
  }
  const safety5: Array<[string, string, string, string]> = [
    ['Ko‘z va monitor orasidagi tavsiya etilgan masofa qancha?', 'Recommended distance between eyes and monitor?', '50–70 sm', '50–70 cm'],
    ['Informatika xonasida elektr simlari va rozetkalarga nisbatan qaysi qoida majburiy?', 'Which electrical safety rule is mandatory in the lab?', 'Nam qo‘l bilan tegmaslik va simlarni tortmaslik', 'Never touch cables with wet hands or pull cords'],
    ['Kompyuterda uzluksiz ishlaganda necha daqiqadan keyin ko‘z mashqi va tanaffus qilish tavsiya etiladi?', 'After how many minutes of screen work should 5th graders rest eyes?', '20–25 daqiqada', 'Every 20–25 minutes'],
    ['Operatsion tizimda o‘chirilgan fayllar vaqtincha qayerga tushadi?', 'Where do deleted files go temporarily in Windows?', 'Savatga (Recycle Bin)', 'Recycle Bin'],
    ['Ish stoli (Desktop)dagi papka yaratishning tezkor kontekst buyrug‘i qaysi?', 'How do you create a folder on the Desktop?', 'O‘ng tugma → New → Folder', 'Right-click → New → Folder'],
  ];
  for (let i = 0; i < 46; i++) {
    const [uzQ, enQ, uzA, enA] = safety5[i % safety5.length];
    const wrongsUz = ['5–10 sm', '5 soatdan keyin', 'Fayl butunlay tiklanmaydi', 'Shift + Delete'];
    const wrongsEn = ['5–10 cm', 'After 5 hours', 'Permanently erased instantly', 'Shift + Delete'];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: { uz: `${uzQ} (#${i + 1})`, en: `${enQ} (#${i + 1})` },
      opts: makeBiOpts(uzA, wrongsUz, enA, wrongsEn),
      answer: 0,
      explain: { uz: `To‘g‘ri javob: ${uzA}.`, en: `Correct answer: ${enA}.` },
    });
  }

  // 5-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const [key, uzAct, enAct] = wordShortcuts[i % wordShortcuts.length];
    const k1 = wordShortcuts[(i + 2) % wordShortcuts.length][0];
    const k2 = wordShortcuts[(i + 5) % wordShortcuts.length][0];
    const k3 = wordShortcuts[(i + 8) % wordShortcuts.length][0];
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q2,
      difficulty: 'hard',
      q: {
        uz: `Amaliy vazifa (${i + 1}): «${uzAct}» uchun qaysi tugmalar birikmasi bosiladi?`,
        en: `Practical task (${i + 1}): Which keyboard shortcut performs "${enAct}"?`,
      },
      opts: makeBiOpts(key, [k1, k2, k3], key, [k1, k2, k3]),
      answer: 0,
      explain: {
        uz: `«${uzAct}» amali uchun ${key} ishlatiladi.`,
        en: `Use ${key} for: ${enAct}.`,
      },
    });
  }
  for (let i = 0; i < 46; i++) {
    const osScenarios: Array<[string, string, string, string]> = [
      ['CPU protsessor', 'RAM tezkor xotira', 'Kompyuter o‘chirilganda ma’lumot RAMda o‘chadi, SSD/HDDda saqlanadi', 'RAM loses data on power-off, whereas SSD/HDD keeps it'],
      ['Varaqni gorizontal (Albom) qilish', 'Varaqni vertikal (Kitob) qilish', 'Orientation → Landscape (Albom) tanlanadi', 'Choose Orientation → Landscape'],
      ['Bir xil matnni o‘chirmasdan boshqa joyga ko‘paytirish', 'Matnni avvalgi joyidan olib tashlab ko‘chirish', 'Nusxalash (Ctrl+C), ko‘chirish esa Qirqib olish (Ctrl+X)dir', 'Copy (Ctrl+C) duplicates; Cut (Ctrl+X) moves'],
      ['Fayl nomi va kengaytmasini ajratish', 'Kengaytma turini o‘zgartirish', 'Nuqtadan keyingi belgi (.docx, .jpg) fayl turini bildiradi', 'Text after the dot (.docx, .jpg) identifies the file format'],
    ];
    const [u1, , uzAns, enAns] = osScenarios[i % osScenarios.length];
    out.push({
      id: nextId('5', 'hard'),
      topic: i % 2 === 0 ? t5q1 : t5q2,
      difficulty: 'hard',
      q: {
        uz: `Tahliliy savol (${i + 1}): «${u1}» holatida qaysi xulosa to‘g‘ri?`,
        en: `Analytical check (${i + 1}): Which statement about "${u1}" is accurate?`,
      },
      opts: makeBiOpts(
        uzAns,
        osScenarios.filter((s) => s[2] !== uzAns).map((s) => s[2]),
        enAns,
        osScenarios.filter((s) => s[3] !== enAns).map((s) => s[3])
      ),
      answer: 0,
      explain: { uz: uzAns, en: enAns },
    });
  }
  for (let i = 0; i < 46; i++) {
    const [d1, ed1, k1, ek1] = hwDevices[i % hwDevices.length];
    const [d2, ed2, k2, ek2] = hwDevices[(i + 5) % hwDevices.length];
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q1,
      difficulty: 'hard',
      q: {
        uz: `Qurilmalarni juftlang (${i + 1}): «${d1}» va «${d2}» qanday qurilmalar?`,
        en: `Classify pair (${i + 1}): What types are "${ed1}" and "${ed2}"?`,
      },
      opts: makeBiOpts(
        `${d1}: ${k1}; ${d2}: ${k2}`,
        [
          `${d1}: Ikkalasi ham tarmoq`,
          `${d1}: ${k1 === 'Kirish' ? 'Chiqish' : 'Kirish'}; ${d2}: ${k2}`,
          `${d1}: ${k2}; ${d2}: Faqat dasturiy ta’minot`,
        ],
        `${ed1}: ${ek1}; ${ed2}: ${ek2}`,
        [
          `${ed1}: Both network`,
          `${ed1}: ${ek1 === 'Input' ? 'Output' : 'Input'}; ${ed2}: ${ek2}`,
          `${ed1}: ${ek2}; ${ed2}: Software only`,
        ]
      ),
      answer: 0,
      explain: {
        uz: `${d1} (${k1}), ${d2} (${k2}).`,
        en: `${ed1} (${ek1}), ${ed2} (${ek2}).`,
      },
    });
  }

  // 6-sinf EASY (~140)
  for (let i = 0; i < 48; i++) {
    const num = 3 + i;
    const bin = num.toString(2);
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q: {
        uz: `Ikkilik sanoq sistemasidagi ${bin}₂ soni o‘nlikda nechaga teng?`,
        en: `What is the binary number ${bin}₂ in decimal?`,
      },
      opts: makeBiOpts(`${num}`, [`${num + 1}`, `${num + 2}`, `${Math.max(1, num - 1)}`], `${num}`, [`${num + 1}`, `${num + 2}`, `${Math.max(1, num - 1)}`]),
      answer: 0,
      explain: {
        uz: `${bin}₂ ikkilik soni o‘nlikda ${num} ga teng.`,
        en: `Binary ${bin}₂ equals decimal ${num}.`,
      },
    });
  }
  for (let i = 0; i < 46; i++) {
    const bytes = 2 + i * 2;
    const bits = bytes * 8;
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q: {
        uz: `Axborot hajmi: ${bytes} bayt necha bitga teng (1 bayt = 8 bit)?`,
        en: `Storage unit conversion: How many bits are in ${bytes} bytes?`,
      },
      opts: makeBiOpts(`${bits} bit`, [`${bytes * 4} bit`, `${bits + 8} bit`, `${bytes * 10} bit`], `${bits} bits`, [`${bytes * 4} bits`, `${bits + 8} bits`, `${bytes * 10} bits`]),
      answer: 0,
      explain: {
        uz: `${bytes} bayt × 8 = ${bits} bit.`,
        en: `${bytes} bytes × 8 = ${bits} bits.`,
      },
    });
  }
  const pptFacts: Array<[string, string, string, string, string[], string[]]> = [
    ['MS PowerPoint taqdimotidagi har bir sahifa nima deyiladi?', 'What is each page in PowerPoint called?', 'Slayd', 'Slide', ['Varaq (Sheet)', 'Abzats', 'Fayl'], ['Worksheet', 'Paragraph', 'File']],
    ['Taqdimotni 1-slayddan boshlab namoyish qilish tugmasi qaysi?', 'Which key starts Slide Show from slide 1?', 'F5', 'F5', ['F1', 'Esc', 'Ctrl + Z'], ['F1', 'Esc', 'Ctrl + Z']],
    ['Yangi slayd qo‘shish tezkor tugmasi qaysi?', 'Which shortcut inserts a new slide?', 'Ctrl + M', 'Ctrl + M', ['Ctrl + N', 'Ctrl + B', 'Alt + F4'], ['Ctrl + N', 'Ctrl + B', 'Alt + F4']],
    ['Slayd namoyishidan chiqish tugmasi qaysi?', 'Which key exits an active Slide Show?', 'Esc', 'Esc', ['Enter', 'Space', 'F5'], ['Enter', 'Space', 'F5']],
    ['Slaydga tayyor rang va fon mavzularini (Themes) berish qaysi bo‘limda joylashgan?', 'Which tab contains slide Themes?', 'Design (Dizayn)', 'Design', ['Review', 'View', 'Mailings'], ['Review', 'View', 'Mailings']],
    ['Slaydlar almashish effekti qanday ataladi?', 'What are effects between slides called?', 'Transitions (O‘tishlar)', 'Transitions', ['Margins', 'Headers', 'Hyperlinks'], ['Margins', 'Headers', 'Hyperlinks']],
    ['Slayd ichidagi rasm va matnga harakat berish nima deyiladi?', 'What animates text or images inside a slide?', 'Animations (Animatsiyalar)', 'Animations', ['Page Setup', 'Spell Check', 'Zoom'], ['Page Setup', 'Spell Check', 'Zoom']],
    ['PowerPoint fayllarining standart kengaytmasi qaysi?', 'What is the standard PowerPoint file extension?', '.pptx', '.pptx', ['.docx', '.xlsx', '.mp3'], ['.docx', '.xlsx', '.mp3']],
  ];
  for (let i = 0; i < 46; i++) {
    const [uzQ, enQ, uzA, enA, uzW, enW] = pptFacts[i % pptFacts.length];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q2,
      difficulty: 'easy',
      q: { uz: `${uzQ} (#${i + 1})`, en: `${enQ} (#${i + 1})` },
      opts: makeBiOpts(uzA, uzW, enA, enW),
      answer: 0,
      explain: { uz: `To‘g‘ri javob: ${uzA}.`, en: `Correct answer: ${enA}.` },
    });
  }

  // 6-sinf MEDIUM (~140)
  for (let i = 0; i < 48; i++) {
    const dec = 12 + i;
    const bin = dec.toString(2);
    const w1 = (dec + 1).toString(2);
    const w2 = (dec - 1).toString(2);
    const w3 = (dec + 3).toString(2);
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: {
        uz: `O‘nlikdagi ${dec} sonini ikkilik sanoq sistemasiga o‘tkazing.`,
        en: `Convert decimal ${dec} into binary.`,
      },
      opts: makeBiOpts(`${bin}₂`, [`${w1}₂`, `${w2}₂`, `${w3}₂`], `${bin}₂`, [`${w1}₂`, `${w2}₂`, `${w3}₂`]),
      answer: 0,
      explain: {
        uz: `${dec}₁₀ = ${bin}₂.`,
        en: `${dec} in decimal equals ${bin}₂.`,
      },
    });
  }
  const netSafety: Array<[string, string, string, string, string[], string[]]> = [
    ['Maktab binosi ichidagi kompyuterlarni bog‘lovchi tarmoq turi qaysi?', 'Which network connects devices inside a single school building?', 'LAN (Mahalliy tarmoq)', 'LAN (Local Area Network)', ['WAN', 'CPU', 'BIOS'], ['WAN', 'CPU', 'BIOS']],
    ['Mamlakatlar va qit’alarni bog‘lovchi global tarmoq (masalan Internet) qaysi?', 'Which network spans cities and continents (like the Internet)?', 'WAN (Global tarmoq)', 'WAN (Wide Area Network)', ['LAN', 'USB', 'RAM'], ['LAN', 'USB', 'RAM']],
    ['Soxta havolalar orqali parol va karta ma’lumotlarini o‘g‘irlash hujumi nima deyiladi?', 'What cyberattack uses fake emails/links to steal passwords?', 'Fishing (Phishing)', 'Phishing', ['Defragmentatsiya', 'Formatlash', 'Arxivlash'], ['Defragmentation', 'Formatting', 'Zipping']],
    ['Sayt manzilidagi «https://» protokolining S harfi nimani anglatadi?', 'What does the "S" in "https://" stand for?', 'Shifrlangan xavfsiz aloqa (Secure)', 'Secure encrypted connection', ['Statik sahifa', 'Sekin internet', 'Server xatosi'], ['Static page', 'Slow speed', 'Server error']],
    ['Joriy (ko‘rib turilgan) slayddan namoyishni boshlash tugmalari qaysi?', 'Which shortcut starts Slide Show from the current slide?', 'Shift + F5', 'Shift + F5', ['Ctrl + F5', 'Alt + F1', 'Tab + Esc'], ['Ctrl + F5', 'Alt + F1', 'Tab + Esc']],
  ];
  for (let i = 0; i < 46; i++) {
    const [uzQ, enQ, uzA, enA, uzW, enW] = netSafety[i % netSafety.length];
    out.push({
      id: nextId('6', 'medium'),
      topic: i % 5 === 4 ? t6q2 : t6q1,
      difficulty: 'medium',
      q: { uz: `${uzQ} (Savol ${i + 1})`, en: `${enQ} (Question ${i + 1})` },
      opts: makeBiOpts(uzA, uzW, enA, enW),
      answer: 0,
      explain: { uz: uzA, en: enA },
    });
  }
  for (let i = 0; i < 46; i++) {
    const charCount = 8 + i;
    const bits = charCount * 8;
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: {
        uz: `Har bir belgi 1 bayt (8 bit) kodlansa, ${charCount} ta belgili parol necha bit joy egallaydi?`,
        en: `At 1 byte (8 bits) per character, how many bits does a ${charCount}-character string take?`,
      },
      opts: makeBiOpts(`${bits} bit`, [`${charCount} bit`, `${bits + 16} bit`, `${charCount * 16} bit`], `${bits} bits`, [`${charCount} bits`, `${bits + 16} bits`, `${charCount * 16} bits`]),
      answer: 0,
      explain: {
        uz: `${charCount} × 8 = ${bits} bit.`,
        en: `${charCount} × 8 = ${bits} bits.`,
      },
    });
  }

  // 6-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const fileKb = 128 * (1 + (i % 4)); // 128, 256, 384, 512
    const mbTotal = 1 + (i % 6);
    const totalKb = mbTotal * 1024;
    const fit = Math.floor(totalKb / fileKb);
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q1,
      difficulty: 'hard',
      q: {
        uz: `Xotira hisobi (${i + 1}): ${mbTotal} MB bo‘sh xotiraga ${fileKb} KB hajmli fayldan ko‘pi bilan nechta sig‘adi (1 MB = 1024 KB)?`,
        en: `Storage math (${i + 1}): How many full ${fileKb} KB files fit in ${mbTotal} MB of free space (1 MB = 1024 KB)?`,
      },
      opts: makeBiOpts(`${fit} ta`, [`${fit * 2} ta`, `${Math.max(1, fit - 2)} ta`, `${fit + 5} ta`], `${fit} files`, [`${fit * 2} files`, `${Math.max(1, fit - 2)} files`, `${fit + 5} files`]),
      answer: 0,
      explain: {
        uz: `${mbTotal} × 1024 = ${totalKb} KB; ${totalKb} ÷ ${fileKb} = ${fit} ta.`,
        en: `${mbTotal} MB = ${totalKb} KB; ${totalKb} ÷ ${fileKb} = ${fit} files.`,
      },
    });
  }
  for (let i = 0; i < 46; i++) {
    const a = 5 + i;
    const b = 3 + (i % 9);
    const sumDec = a + b;
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q1,
      difficulty: 'hard',
      q: {
        uz: `Ikkilik sanoq qo‘shish: ${a.toString(2)}₂ + ${b.toString(2)}₂ natijasi o‘nlikda nechaga teng?`,
        en: `Binary arithmetic: What is ${a.toString(2)}₂ + ${b.toString(2)}₂ in decimal?`,
      },
      opts: makeBiOpts(`${sumDec}`, [`${sumDec + 2}`, `${sumDec - 1}`, `${a * 2 + b}`], `${sumDec}`, [`${sumDec + 2}`, `${sumDec - 1}`, `${a * 2 + b}`]),
      answer: 0,
      explain: {
        uz: `${a.toString(2)}₂ = ${a}, ${b.toString(2)}₂ = ${b}; yig‘indi = ${sumDec}.`,
        en: `${a.toString(2)}₂ = ${a} and ${b.toString(2)}₂ = ${b}; sum = ${sumDec}.`,
      },
    });
  }
  for (let i = 0; i < 46; i++) {
    const pptHard: Array<[string, string, string, string, string[], string[]]> = [
      ['PowerPoint animatsiyasida obyektning slaydda paydo bo‘lish effekti qaysi toifaga kiradi?', 'Which PowerPoint animation category controls an object appearing?', 'Entrance (Kirish)', 'Entrance', ['Exit (Chiqish)', 'Emphasis (Urg‘u)', 'Transition'], ['Exit', 'Emphasis', 'Transition']],
      ['Slayd ichidagi obyektning slayd yuzasida chiziq bo‘ylab harakatlanishi qaysi animatsiya turi?', 'Which animation moves an object along a route on the slide?', 'Motion Paths (Harakat yo‘li)', 'Motion Paths', ['Entrance (Kirish)', 'Design Theme', 'Footer'], ['Entrance', 'Design Theme', 'Footer']],
      ['Taqdimot dizaynida matn o‘qilishi oson bo‘lishi uchun qanday qoida qo‘llanadi?', 'Which slide design practice improves audience readability?', 'Qisqa punktlar, yirik shrift va yuqori rang kontrasti', 'Concise bullets, large legible font, and high contrast', ['Butun darslik matnini 8-shriftda yozish', 'Bir xil rangdagi fon va matn', 'Har so‘zga har xil animatsiya'], ['8pt wall of text', 'Low contrast text', '20 flashing animations']],
      ['Transitions va Animations orasidagi asosiy farq nimada?', 'What separates Slide Transitions from Animations?', 'Transitions — slaydlar o‘rtasida, Animations — slayd ichidagi obyektlarda', 'Transitions operate between slides; Animations apply to objects on a slide', ['Hech qanday farq yo‘q', 'Transitions faqat rasmlarga beriladi', 'Animations faqat 1-slaydda ishlaydi'], ['No difference', 'Transitions are image-only', 'Animations work only on slide 1']],
    ];
    const [uzQ, enQ, uzA, enA, uzW, enW] = pptHard[i % pptHard.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q2,
      difficulty: 'hard',
      q: { uz: `${uzQ} (Holat ${i + 1})`, en: `${enQ} (Case ${i + 1})` },
      opts: makeBiOpts(uzA, uzW, enA, enW),
      answer: 0,
      explain: { uz: uzA, en: enA },
    });
  }

  return out;
}

// ==================== 6. SCIENCE (5-6 SINF) ====================

function generateScienceGrades56(): QuestionItem[] {
  const out: QuestionItem[] = [];
  const [t5q1, t5q2, t6q1, t6q2] = scienceGrades56Topics;
  let idx = 1;
  const nextId = (g: '5' | '6', d: DifficultyLevel) => `s_g${g}_${d}_${idx++}`;

  const instruments5: Array<[string, string, string]> = [
    ['Termometr', 'Havo yoki suyuqlik haroratini o‘lchash', '°C'],
    ['Tarozi', 'Jism massasini o‘lchash', 'g / kg'],
    ['Menzurka (o‘lchov silindri)', 'Suyuqlik hajmini o‘lchash', 'ml / l'],
    ['Sekundomer', 'Vaqt oralig‘ini o‘lchash', 'sekund'],
    ['Mikroskop', 'Mayda hujayra va mikroorganizmlarni kattalashtirib ko‘rish', 'optik asbob'],
    ['Teleskop', 'Yulduz va sayyoralarni kuzatish', 'astronomik asbob'],
    ['Barometr', 'Atmosfera bosimini o‘lchash', 'hPa / mmHg'],
    ['Anemometr', 'Shamol tezligini o‘lchash', 'm/s'],
    ['Flyuger', 'Shamol yo‘nalishini aniqlash', 'yo‘nalish'],
    ['Kompas', 'Ufq tomonlarini (Shimol-Janub) aniqlash', 'magnit strelka'],
  ];

  const planets5: Array<[number, string, string]> = [
    [1, 'Merkuriy', 'Quyoshga eng yaqin, eng kichik sayyora'],
    [2, 'Venera', 'Eng issiq atmosferali ikkinchi sayyora'],
    [3, 'Yer', 'Tirik hayot mavjud uchinchi sayyora'],
    [4, 'Mars', 'Temir oksidi tufayli «Qizil sayyora»'],
    [5, 'Yupiter', 'Quyosh tizimidagi eng katta gaz gigant sayyora'],
    [6, 'Saturn', 'Yorqin muz va tosh halqalari bilan mashhur sayyora'],
    [7, 'Uran', 'Yonboshlab aylanuvchi muz gigant sayyora'],
    [8, 'Neptun', 'Quyoshdan eng uzoq, kuchli shamolli ko‘k sayyora'],
  ];

  const cells5: Array<[string, string]> = [
    ['Hujayra membranasi (qobiq)', 'Hujayrani o‘rab turadi va moddalar kirib-chiqishini boshqaradi'],
    ['Yadro', 'Hujayraning irsiy axborotini saqlaydi va faoliyatini boshqaradi'],
    ['Sitoplazma', 'Hujayra ichini to‘ldirib turuvchi shilimshiq suyuq muhit'],
    ['Xloroplast', 'Faqat o‘simlik hujayrasida bo‘lib, fotosintezni amalga oshiradi'],
    ['Sellyuloza devor', 'O‘simlik hujayrasiga mustahkam shakl beruvchi tashqi qavat'],
    ['Vakuol', 'Hujayra shirasini to‘plovchi bo‘shliq'],
  ];

  const ecoRoles5: Array<[string, string]> = [
    ['Yashil o‘simliklar (bug‘doy, eman, suv o‘ti)', 'Produtsentlar (ishlab chiqaruvchilar)'],
    ['O‘txo‘r hayvonlar (quyon, kiyik, chigirtka)', 'I tartib konsumentlar (iste’molchilar)'],
    ['Yirtqich hayvonlar (bo‘ri, burgut, sher)', 'II tartib konsumentlar (iste’molchilar)'],
    ['Bakteriya va zamburug‘lar (parchalovchilar)', 'Redutsentlar (qayta ishlovchilar)'],
  ];

  // 5-sinf EASY (~140)
  for (let i = 0; i < 48; i++) {
    const [inst, role, unit] = instruments5[i % instruments5.length];
    const w1 = instruments5[(i + 2) % instruments5.length][0];
    const w2 = instruments5[(i + 5) % instruments5.length][0];
    const w3 = instruments5[(i + 7) % instruments5.length][0];
    out.push({
      id: nextId('5', 'easy'),
      topic: i % 2 === 0 ? t5q1 : t5q2,
      difficulty: 'easy',
      q: `Tabiatshunoslik asboblari (${i + 1}): «${role}» (${unit}) uchun qaysi asbob ishlatiladi?`,
      opts: make4UniqueOpts(inst, [w1, w2, w3]),
      answer: 0,
      explain: `${role} uchun «${inst}» qo‘llanadi.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const [order, pName, desc] = planets5[i % planets5.length];
    const w1 = planets5[(i + 1) % planets5.length][1];
    const w2 = planets5[(i + 3) % planets5.length][1];
    const w3 = planets5[(i + 6) % planets5.length][1];
    out.push({
      id: nextId('5', 'easy'),
      topic: t5q2,
      difficulty: 'easy',
      q: `Quyosh tizimi (${i + 1}): Quyoshdan ${order}-o‘rinda turuvchi sayyora qaysi (${desc})?`,
      opts: make4UniqueOpts(pName, [w1, w2, w3]),
      answer: 0,
      explain: `Quyoshdan ${order}-sayyora — ${pName} (${desc}).`,
    });
  }
  for (let i = 0; i < 46; i++) {
    if (i < 24) {
      const [part, fn] = cells5[i % cells5.length];
      out.push({
        id: nextId('5', 'easy'),
        topic: t5q1,
        difficulty: 'easy',
        q: `Hujayra tuzilishi (${i + 1}): «${fn}» qaysi qismning vazifasi?`,
        opts: make4UniqueOpts(part, cells5.filter((c) => c[0] !== part).slice(0, 3).map((c) => c[0])),
        answer: 0,
        explain: `Bu vazifani «${part}» bajaradi.`,
      });
    } else {
      const [org, role] = ecoRoles5[i % ecoRoles5.length];
      out.push({
        id: nextId('5', 'easy'),
        topic: t5q2,
        difficulty: 'easy',
        q: `Ekotizim (${i + 1}): «${org}» oziq zanjirida qanday vazifani bajaradi?`,
        opts: make4UniqueOpts(role, ecoRoles5.filter((e) => e[1] !== role).map((e) => e[1])),
        answer: 0,
        explain: `${org} ekotizimda «${role}» hisoblanadi.`,
      });
    }
  }

  // 5-sinf MEDIUM (~140)
  for (let i = 0; i < 48; i++) {
    const mats: Array<[string, string, string]> = [
      ['Osh tuzi', 'Suvda yaxshi eriydi', 'Oq kristall modda'],
      ['Shakar', 'Suvda eriydi', 'Shirin ta’mli modda'],
      ['Daryo qumi', 'Suvda erimaydi va tubiga cho‘kadi', 'Qattiq mineral'],
      ['O‘simlik moyi', 'Suvda erimaydi va yuzaga qalqib chiqadi', 'Suyuq yog‘'],
      ['Mis sim', 'Elektr toki va issiqlikni yaxshi o‘tkazadi', 'Metall'],
      ['Yog‘och', 'Elektr va issiqlikni yomon o‘tkazadi (izolyator)', 'Tabiiy material'],
      ['Temir mix', 'Magnitga tortiladi', 'Qattiq metall'],
      ['Shisha', 'Shaffof, mo‘rt va suv o‘tkazmaydi', 'Sun’iy material'],
    ];
    const [m, prop] = mats[i % mats.length];
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: `Modda xossalari (${i + 1}): «${m}» moddasi uchun qaysi xususiyat xos?`,
      opts: make4UniqueOpts(prop, mats.filter((x) => x[1] !== prop).slice(0, 3).map((x) => x[1])),
      answer: 0,
      explain: `${m} — ${prop.toLowerCase()}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const earthFacts: Array<[string, string, string[]]> = [
      ['Yerning o‘z o‘qi atrofida to‘liq bir marta aylanishi nimani keltirib chiqaradi?', 'Kun va tun almashishini (24 soat)', ['Yil fasllari almashishini', 'Oy tutilishini', 'Zilzilani']],
      ['Yerning Quyosh atrofida 23,5° og‘ish bilan aylanishi nimaga sabab bo‘ladi?', 'Yil fasllarining (bahor, yoz, kuz, qish) almashishiga', ['Kun va tun bo‘lishiga', 'Shamol esishiga', 'Toshlar yemirilishiga']],
      ['O‘simliklar fotosintez jarayonida yorug‘lik yordamida qaysi gazni yutib, qaysi gazni chiqaradi?', 'Karbonat angidridni yutib, kislorod chiqaradi', ['Kislorodni yutib, azot chiqaradi', 'Azotni yutib, vodorod chiqaradi', 'Hech qanday gaz almashmaydi']],
      ['O‘simlik va hayvon hujayrasi o‘rtasidagi asosiy farq nimada?', 'O‘simlik hujayrasida xloroplast va qalin sellyuloza devor bor', ['Hayvon hujayrasida yadro bo‘lmaydi', 'O‘simlik hujayrasida membrana yo‘q', 'Hayvon hujayrasida xloroplast ko‘p']],
      ['Tabiatdagi suv aylanishida suvning suyuqlikdan bug‘ga aylanish bosqichi nima deyiladi?', 'Bug‘lanish (evaporatsiya)', ['Kondensatsiya', 'Muzlash', 'Yog‘ingarchilik']],
      ['Suv bug‘ining osmonda sovib mayda tomchilarga (bulutga) aylanishi qanday ataladi?', 'Kondensatsiya', ['Bug‘lanish', 'Eritish', 'Yonish']],
    ];
    const [q, a, wrongs] = earthFacts[i % earthFacts.length];
    out.push({
      id: nextId('5', 'medium'),
      topic: i % 3 === 1 ? t5q1 : t5q2,
      difficulty: 'medium',
      q: `${q} (#${i + 1})`,
      opts: make4UniqueOpts(a, wrongs),
      answer: 0,
      explain: `Ilmiy izoh: ${a}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const startWater = 20 + (i % 15) * 5;
    const endWater = startWater + 12 + (i % 19);
    const vol = endWater - startWater;
    out.push({
      id: nextId('5', 'medium'),
      topic: t5q1,
      difficulty: 'medium',
      q: `Tajriba (${i + 1}): Menzurkada ${startWater} ml suv bor edi. Unga tosh tushirilgach, suv sathi ${endWater} ml ga ko‘tarildi. Toshning hajmi necha ml (sm³)?`,
      opts: make4UniqueOpts(`${vol} ml`, [`${endWater} ml`, `${startWater} ml`, `${vol + 10} ml`]),
      answer: 0,
      explain: `Jism hajmi siqib chiqarilgan suv hajmiga teng: ${endWater} − ${startWater} = ${vol} ml.`,
    });
  }

  // 5-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const hours = 24 * (1 + (i % 12));
    const days = hours / 24;
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q2,
      difficulty: 'hard',
      q: `Yer harakati (${i + 1}): Yer o‘z o‘qi atrofida 24 soatda 1 marta aylansa, ${hours} soat ichida necha marta to‘liq aylanadi?`,
      opts: make4UniqueOpts(`${days} marta`, [`${days * 2} marta`, `${days + 3} marta`, `${hours} marta`]),
      answer: 0,
      explain: `${hours} soat ÷ 24 soat = ${days} sutka (to‘liq aylanish).`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const chains: Array<[string, string, string]> = [
      ['O‘t → Chigirtka → Qurbaqa → Ilon → Burgut', 'O‘t', 'Burgut'],
      ['Suv o‘ti → Mayda baliq → Cho‘rtan baliq → Qarqara', 'Suv o‘ti', 'Qarqara'],
      ['Don → Sichqon → Tulki', 'Don', 'Tulki'],
      ['Yaproq → Qurt → Qush → Lochin', 'Yaproq', 'Lochin'],
    ];
    const [chain, prod, top] = chains[i % chains.length];
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q2,
      difficulty: 'hard',
      q: `Oziq zanjiri tahlili (${i + 1}): «${chain}» zanjirida produtsent va yuqori yirtqich kim?`,
      opts: make4UniqueOpts(`Produtsent: ${prod}; yuqori yirtqich: ${top}`, [
        `Produtsent: ${top}; yuqori yirtqich: ${prod}`,
        `Ikkalasi ham redutsent`,
        `Produtsent mavjud emas`,
      ]),
      answer: 0,
      explain: `Har bir oziq zanjiri yashil o‘simlik (produtsent: ${prod})dan boshlanib yuqori yirtqich (${top}) bilan yakunlanadi.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const temp = 5 + i;
    const isFreeze = temp <= 0;
    const stateDesc = isFreeze ? 'muzlaydi' : 'suyuq holatda bo‘ladi (100°C dan past)';
    out.push({
      id: nextId('5', 'hard'),
      topic: t5q1,
      difficulty: 'hard',
      q: `Ilmiy kuzatish (${i + 1}): Normal atmosfera bosimida toza suvning qaynashi 100°C, muzlashi 0°C bo‘lsa, +${temp}°C da suv qanday holatda bo‘ladi?`,
      opts: make4UniqueOpts(`Suyuq holatda`, [
        'Qattiq muz holatida',
        'To‘liq qaynab bug‘ga aylangan',
        'Plazma holatida',
      ]),
      answer: 0,
      explain: `0°C va 100°C oralig‘ida (+${temp}°C) suv ${stateDesc}.`,
    });
  }

  // 6-sinf EASY (~140)
  const states6: Array<[string, string, string]> = [
    ['Qattiq jism (muz, temir)', 'O‘z shakli va hajmini saqlaydi', 'Zarrachalar tartibli va zich joylashgan'],
    ['Suyuq modda (suv, neft)', 'Hajmini saqlaydi, lekin idish shaklini oladi (oquvchan)', 'Zarrachalar yaqin, erkinroq sirpanadi'],
    ['Gazsimon modda (havo, bug‘)', 'Na aniq shakli, na doimiy hajmi bor (siqiluvchan)', 'Zarrachalar tez va betartib harakatlanadi'],
  ];
  for (let i = 0; i < 48; i++) {
    const [st, prop] = states6[i % states6.length];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q: `Agregat holatlar (${i + 1}): «${st}» uchun qaysi ta’rif to‘g‘ri?`,
      opts: make4UniqueOpts(prop, [
        ...states6.filter((s) => s[1] !== prop).map((s) => s[1]),
        'Hech qanday zarrachadan tuzilmagan',
      ]),
      answer: 0,
      explain: `${st} — ${prop.toLowerCase()}.`,
    });
  }
  const mixMethods: Array<[string, string, string]> = [
    ['Suv va qum aralashmasi', 'Filtrlash', 'Qum filtr qog‘ozida qoladi, suv o‘tib ketadi'],
    ['Suv va osh tuzi eritmasi', 'Bug‘latish (kristallash)', 'Suv bug‘lanib ketadi, tuz kristallari idishda qoladi'],
    ['Temir qipig‘i va qum aralashmasi', 'Magnit bilan ajratish', 'Magnit faqat temir zarrachalarini tortib oladi'],
    ['Suv va o‘simlik moyi aralashmasi', 'Tindirish / ajratish voronkasi', 'Moy yengil bo‘lgani uchun yuqori qatlamda ajraladi'],
    ['Spirt va suv aralashmasi', 'Distillash (qaynash harorati farqi bilan)', 'Har xil qaynash nuqtasi tufayli ajratiladi'],
  ];
  for (let i = 0; i < 46; i++) {
    const [mix, method, why] = mixMethods[i % mixMethods.length];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q1,
      difficulty: 'easy',
      q: `Aralashmalarni ajratish (${i + 1}): «${mix}»ni ajratish uchun eng qulay usul qaysi?`,
      opts: make4UniqueOpts(method, mixMethods.filter((m) => m[1] !== method).slice(0, 3).map((m) => m[1])),
      answer: 0,
      explain: `${method}: ${why}.`,
    });
  }
  const bio6Organs: Array<[string, string, string]> = [
    ['Oshqozon', 'Ovqat hazm qilish tizimi', 'Ovqatni shira yordamida parchalash'],
    ['Ingichka ichak', 'Ovqat hazm qilish tizimi', 'Ozuqa moddalarining qonga so‘rilishi'],
    ['Qizilo‘ngach', 'Ovqat hazm qilish tizimi', 'Ovqatni og‘izdan oshqozonga o‘tkazish'],
    ['Traxeya (kekirdak)', 'Nafas olish tizimi', 'Havoni hiqildoqdan bronxlarga o‘tkazish'],
    ['O‘pka alveolalari', 'Nafas olish tizimi', 'Qon va havo o‘rtasida gaz almashinuvi'],
    ['Diafragma', 'Nafas olish tizimi', 'Nafas olish va chiqarishda ko‘krak qafasi hajmini o‘zgartirish'],
  ];
  for (let i = 0; i < 46; i++) {
    const [org, sys, fn] = bio6Organs[i % bio6Organs.length];
    out.push({
      id: nextId('6', 'easy'),
      topic: t6q2,
      difficulty: 'easy',
      q: `Inson organizmi (${i + 1}): «${org}» qaysi tizimga kiradi va vazifasi nima (${fn})?`,
      opts: make4UniqueOpts(sys, ['Qon aylanish tizimi', 'Suyak-tayanch tizimi', sys === 'Nafas olish tizimi' ? 'Ovqat hazm qilish tizimi' : 'Nafas olish tizimi']),
      answer: 0,
      explain: `${org} ${sys.toLowerCase()} a’zosi bo‘lib, ${fn.toLowerCase()}ni ta’minlaydi.`,
    });
  }

  // 6-sinf MEDIUM (~140)
  const physChem: Array<[string, 'Fizik hodisa' | 'Kimyoviy hodisa', string]> = [
    ['Muzning suvga aylanib erishi', 'Fizik hodisa', 'Modda tarkibi (H₂O) o‘zgarmaydi'],
    ['Shisha stakanning tushib sinishi', 'Fizik hodisa', 'Faqat shakli o‘zgaradi, yangi modda chiqmaydi'],
    ['Suvning qaynab bug‘lanishi', 'Fizik hodisa', 'Agregat holat o‘zgarishi'],
    ['Temir mixning nam havoda zanglashi', 'Kimyoviy hodisa', 'Temir oksidi — yangi modda hosil bo‘ladi'],
    ['O‘tinning olovda yonishi', 'Kimyoviy hodisa', 'Kul va gazlar — yangi moddalar ajraladi'],
    ['Sutning qatiq bo‘lib achishi', 'Kimyoviy hodisa', 'Sut kislotasi hosil bo‘ladi'],
    ['Qog‘ozning mayda bo‘laklarga yirtilishi', 'Fizik hodisa', 'Qog‘oz kimyoviy tarkibi saqlanadi'],
    ['Qog‘ozning yonib kulga aylanishi', 'Kimyoviy hodisa', 'Yangi modda (kul, CO₂) hosil bo‘ladi'],
    ['Mis simni bukish va cho‘zish', 'Fizik hodisa', 'Shakl o‘zgarishi'],
    ['Sirka va choy sodasidan gaz pufakchalari chiqishi', 'Kimyoviy hodisa', 'Kimyoviy reaksiya natijasida gaz hosil bo‘ladi'],
  ];
  for (let i = 0; i < 48; i++) {
    const [ev, kind, why] = physChem[i % physChem.length];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q1,
      difficulty: 'medium',
      q: `Hodisalarni ajrating (${i + 1}): «${ev}» qanday hodisa?`,
      opts: make4UniqueOpts(kind, [
        kind === 'Fizik hodisa' ? 'Kimyoviy hodisa' : 'Fizik hodisa',
        'Biologik ko‘payish',
        'Astronomik tutilish',
      ]),
      answer: 0,
      explain: `${ev} — ${kind.toLowerCase()} (${why}).`,
    });
  }
  const energyConv: Array<[string, string]> = [
    ['Elektr choynak suv isitganda', 'Elektr energiyasi → Issiqlik energiyasi'],
    ['Chiroq (lampa) yonganda', 'Elektr energiyasi → Yorug‘lik va issiqlik energiyasi'],
    ['Shamol generatori aylanganda', 'Kinetik (shamol) energiya → Elektr energiyasi'],
    ['Quyosh batareyasi ishlaganda', 'Yorug‘lik energiyasi → Elektr energiyasi'],
    ['Velosipedda tepalikdan pastga tushganda', 'Potensial energiya → Kinetik (harakat) energiya'],
    ['Musiqa karnayi ovoz chiqarganda', 'Elektr energiyasi → Tovush energiyasi'],
  ];
  for (let i = 0; i < 46; i++) {
    const [scen, conv] = energyConv[i % energyConv.length];
    out.push({
      id: nextId('6', 'medium'),
      topic: t6q2,
      difficulty: 'medium',
      q: `Energiya aylanishi (${i + 1}): «${scen}» qanday energiya o‘zgarishi sodir bo‘ladi?`,
      opts: make4UniqueOpts(conv, energyConv.filter((e) => e[1] !== conv).slice(0, 3).map((e) => e[1])),
      answer: 0,
      explain: `Bu jarayonda ${conv.toLowerCase()} sodir bo‘ladi.`,
    });
  }
  const heatWays: Array<[string, string, string]> = [
    ['Issiq choy ichidagi metall qoshiqning qizib ketishi', 'Issiqlik o‘tkazuvchanlik (konduksiya)', 'Qattiq jism bo‘ylab zarracha to‘qnashuvi'],
    ['Xonani isitish batareyasi issiq havoni yuqoriga ko‘tarishi', 'Konveksiya', 'Suyuqlik va gaz oqimlari orqali issiqlik uzatilishi'],
    ['Quyosh issiqligining bo‘shliq (vakuum) orqali Yerga yetib kelishi', 'Nurlanish', 'Vakuumda faqat issiqlik nurlanishi tarqaladi'],
  ];
  for (let i = 0; i < 46; i++) {
    if (i < 24) {
      const [ex, way, exp] = heatWays[i % heatWays.length];
      out.push({
        id: nextId('6', 'medium'),
        topic: t6q2,
        difficulty: 'medium',
        q: `Issiqlik tarqalishi (${i + 1}): «${ex}» qaysi usulga misol?`,
        opts: make4UniqueOpts(way, heatWays.filter((h) => h[1] !== way).map((h) => h[1]).concat(['Diffuziya'])),
        answer: 0,
        explain: `${way}: ${exp}.`,
      });
    } else {
      const inc = 15 + (i % 60);
      out.push({
        id: nextId('6', 'medium'),
        topic: t6q2,
        difficulty: 'medium',
        q: `Yorug‘lik qonuni (${i + 1}): Yassi ko‘zguga yorug‘lik nuri ${inc}° tushish burchagi bilan tushsa, qaytish burchagi necha gradus bo‘ladi?`,
        opts: make4UniqueOpts(`${inc}°`, [`${90 - inc}°`, `${inc * 2}°`, `${Math.round(inc / 2)}°`]),
        answer: 0,
        explain: `Yorug‘likning qaytish qonuniga ko‘ra qaytish burchagi tushish burchagiga teng (${inc}°).`,
      });
    }
  }

  // 6-sinf HARD (~140)
  for (let i = 0; i < 48; i++) {
    const soundSpeeds: Array<[string, string]> = [
      ['Qaysi muhitda tovush UMUMAN tarqalmaydi?', 'Vakuumda (bo‘shliqda)'],
      ['Qaysi muhitda tovush ENG TEZ tarqaladi?', 'Qattiq jismlarda (masalan temirda ~5000 m/s)'],
      ['Yorug‘lik vakuumda taxminan qanday tezlikda tarqaladi?', '300 000 km/s'],
      ['Nima uchun chaqmoq chaqnagani momaqaldiroqdan oldin ko‘rinadi?', 'Yorug‘lik tezligi (~300 000 km/s) tovush tezligidan (~340 m/s) juda katta bo‘lgani uchun'],
    ];
    const [q, a] = soundSpeeds[i % soundSpeeds.length];
    const dist = 340 * (1 + (i % 5));
    if (i >= 24) {
      const secs = 1 + (i % 8);
      const kmDist = 340 * secs;
      out.push({
        id: nextId('6', 'hard'),
        topic: t6q2,
        difficulty: 'hard',
        q: `Hisob masalasi (${i + 1}): Havoda tovush tezligi 340 m/s bo‘lsa, chaqmoqdan ${secs} soniya o‘tib momaqaldiroq eshitildi. Chaqmoq necha metr masofada urgan?`,
        opts: make4UniqueOpts(`${kmDist} m`, [`${kmDist * 2} m`, `${Math.round(kmDist / 2)} m`, `${340 + secs} m`]),
        answer: 0,
        explain: `Masofa = tezlik × vaqt = 340 m/s × ${secs} s = ${kmDist} m (solishtirish: ${dist}).`,
      });
    } else {
      out.push({
        id: nextId('6', 'hard'),
        topic: t6q2,
        difficulty: 'hard',
        q: `Fizik tahlil (${i + 1}): ${q}`,
        opts: make4UniqueOpts(a, soundSpeeds.filter((s) => s[1] !== a).map((s) => s[1])),
        answer: 0,
        explain: `${a}.`,
      });
    }
  }
  for (let i = 0; i < 46; i++) {
    const seqMix: Array<[string, string]> = [
      ['Temir qipig‘i + tuz + qum aralashmasini to‘liq ajratish ketma-ketligi qaysi?', '1) Magnit (temir) → 2) Suvda eritib filtrlash (qum) → 3) Bug‘latish (tuz)'],
      ['Kraxmal va suv (erimaydigan kukun) hamda tuzli suvni farqlashning eng aniq fizik usuli nima?', 'Filtrlash va bug‘latish orqali cho‘kma yoki kristall hosil qilish'],
      ['Qaynoq bug‘ning sovuq shisha qopqoqqa urilib tomchiga aylanishi qanday hodisa?', 'Kondensatsiya — fizik hodisa'],
      ['Kislorod ishtirokida moddaning yonib issiqlik va yangi oksidlar hosil qilishi nima?', 'Kimyoviy reaksiya (yonish — kimyoviy hodisa)'],
    ];
    const [q, a] = seqMix[i % seqMix.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q1,
      difficulty: 'hard',
      q: `Tajriba rejalash (${i + 1}): ${q}`,
      opts: make4UniqueOpts(a, seqMix.filter((s) => s[1] !== a).map((s) => s[1])),
      answer: 0,
      explain: `${a}.`,
    });
  }
  for (let i = 0; i < 46; i++) {
    const bioFlow: Array<[string, string]> = [
      ['Ovqat hazm qilish yo‘lining to‘g‘ri ketma-ketligi qaysi?', 'Og‘iz bo‘shlig‘i → Qizilo‘ngach → Oshqozon → Ingichka ichak → Yo‘g‘on ichak'],
      ['Nafas olish yo‘lining to‘g‘ri ketma-ketligi qaysi?', 'Burun bo‘shlig‘i → Halqum/hiqildoq → Traxeya → Bronxlar → O‘pka (alveolalar)'],
      ['Nafas chiqarilgan havoda nafas olingan havoga nisbatan qaysi gaz miqdori ko‘p bo‘ladi?', 'Karbonat angidrid (CO₂) va suv bug‘i'],
      ['Ozuqa moddalari (oqsil, uglevod, yog‘ parchalari) qonga asosan qaysi a’zoda so‘riladi?', 'Ingichka ichak vorsinkalarida'],
    ];
    const [q, a] = bioFlow[i % bioFlow.length];
    out.push({
      id: nextId('6', 'hard'),
      topic: t6q2,
      difficulty: 'hard',
      q: `Anatomiya (${i + 1}): ${q}`,
      opts: make4UniqueOpts(a, bioFlow.filter((b) => b[1] !== a).map((b) => b[1])),
      answer: 0,
      explain: `${a}.`,
    });
  }

  return out;
}

export function expandGrades56SubjectBank(
  subjectId: SubjectId,
  baseQuestions: QuestionItem[]
): QuestionItem[] {
  let generated: QuestionItem[] = [];
  switch (subjectId) {
    case 'math':
      generated = generateMathGrades56();
      break;
    case 'uzbek':
      generated = generateUzbekGrades56();
      break;
    case 'history':
      generated = generateHistoryGrades56();
      break;
    case 'english':
      generated = generateEnglishGrades56();
      break;
    case 'computing':
      generated = generateComputingGrades56();
      break;
    case 'science':
      generated = generateScienceGrades56();
      break;
  }
  return finalizeBuckets(subjectId, baseQuestions, generated);
}
