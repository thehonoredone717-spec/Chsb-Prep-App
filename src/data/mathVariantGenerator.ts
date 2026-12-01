import { DifficultyLevel, MathDiagramSpec, QuestionItem } from '../types/quiz';

export const G7_MATH_TOPICS = [
  '1. Powers',
  '2. Standard form',
  '3. Linear equations',
  '4. Expanding brackets',
  '5. Area and circumference of a circle',
  '6. Sequences (simple)',
  '7. Linear graphs',
  '8. Angles (Triangles and quadrilaterals)',
  '9. Changing subjects of a formula',
  '10. Percentages',
  '11. Area of triangles and rectangles',
] as const;

function uniqueOpts(correct: string, candidates: string[]): string[] {
  const out = [correct];
  for (const c of candidates) {
    if (out.length >= 4) break;
    if (c !== correct && !out.includes(c)) {
      out.push(c);
    }
  }
  let bump = 1;
  while (out.length < 4 && bump < 50) {
    const fallback = `${correct} [${bump++}]`;
    if (!out.includes(fallback)) out.push(fallback);
  }
  return out.slice(0, 4);
}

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

function fmtFrac(num: number, den: number): string {
  const sign = (num < 0) !== (den < 0) ? '−' : '';
  const n = Math.abs(num);
  const d = Math.abs(den);
  const g = gcd(n, d);
  const rn = n / g;
  const rd = d / g;
  return rd === 1 ? `${sign}${rn}` : `${sign}${rn}/${rd}`;
}

function fmtLinear(m: number, c: number): string {
  const mStr = m === 1 ? 'x' : m === -1 ? '−x' : `${m < 0 ? '−' + Math.abs(m) : m}x`;
  if (c === 0) return `y = ${mStr}`;
  const cStr = c > 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
  return `y = ${mStr} ${cStr}`;
}

function fmtSignNum(n: number): string {
  return n < 0 ? `−${Math.abs(n)}` : `${n}`;
}

function fmtTermSign(n: number): string {
  return n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`;
}

function fmtPolyQuad(a: number, b: number, c: number): string {
  const lead = a === 1 ? 'x²' : a === -1 ? '−x²' : `${fmtSignNum(a)}x²`;
  const mid =
    b === 0
      ? ''
      : b > 0
        ? ` + ${b === 1 ? '' : b}x`
        : ` − ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`;
  const tail = c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`;
  return `${lead}${mid}${tail}`;
}

function fmtPolyCubic(a: number, b: number, c: number, d: number): string {
  const t3 = a === 1 ? 'x³' : a === -1 ? '−x³' : `${fmtSignNum(a)}x³`;
  const t2 =
    b === 0
      ? ''
      : b > 0
        ? ` + ${b === 1 ? '' : b}x²`
        : ` − ${Math.abs(b) === 1 ? '' : Math.abs(b)}x²`;
  const t1 =
    c === 0
      ? ''
      : c > 0
        ? ` + ${c === 1 ? '' : c}x`
        : ` − ${Math.abs(c) === 1 ? '' : Math.abs(c)}x`;
  const t0 = d === 0 ? '' : d > 0 ? ` + ${d}` : ` − ${Math.abs(d)}`;
  return `${t3}${t2}${t1}${t0}`;
}

function buildMathProblem(
  topicIndex: number,
  k: number,
  section: 'test' | 'exam'
): Omit<QuestionItem, 'id'> {
  const topic = G7_MATH_TOPICS[topicIndex];
  const diffs: DifficultyLevel[] = ['easy', 'medium', 'hard'];
  const difficulty = diffs[k % 3];

  let q = '';
  let opts: string[] = [];
  let explain = '';
  let diagram: MathDiagramSpec | undefined;

  // Offset pools cleanly so Test and Exam never collide
  const idx = section === 'test' ? k : k + 180;

  switch (topicIndex) {
    // 1. Powers (multi-step base conversions, algebraic fraction powers, paired exponent equations)
    case 0: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Solve 3-base exponent equation: 4^(2x + a) × 8^(x - b) ÷ 16^(x + c) = 2^target
        const xVal = ((seq * 2) % 9) + 3;
        const a = (seq % 5) + 1;
        const b = ((seq + 1) % 4) + 1;
        const c = ((seq + 2) % 3) + 1;
        if (section === 'test') {
          // 2*(2x+a) + 3*(x-b) - 4*(x+c) = 3x + (2a - 3b - 4c)
          const target = 3 * xVal + 2 * a - 3 * b - 4 * c;
          const exprTarget = 2 * xVal + 3;
          q = `Solve 4^(2x + ${a}) × 8^(x − ${b}) ÷ 16^(x + ${c}) = 2^${fmtSignNum(target)}, and hence find the value of 2x + 3.`;
          opts = uniqueOpts(`${exprTarget}`, [
            `${exprTarget + 2}`,
            `${exprTarget - 2}`,
            `${xVal}`,
            `${exprTarget + 4}`,
          ]);
          explain = `Rewrite in base 2: 2^(4x + ${2 * a}) × 2^(3x − ${3 * b}) ÷ 2^(4x + ${4 * c}) = 2^${fmtSignNum(target)}. Combine exponents: 3x + (${2 * a - 3 * b - 4 * c}) = ${target} ⇒ x = ${xVal}, so 2x + 3 = ${exprTarget}.`;
        } else {
          // Base 3: 9^(2x + a) × 27^(x - b) ÷ 81^(x + c) = 3^target => (4x+2a) + (3x-3b) - (4x+4c) = 3x + 2a - 3b - 4c
          const target = 3 * xVal + 2 * a - 3 * b - 4 * c;
          const exprTarget = 3 * xVal - 2;
          q = `Given 9^(2x + ${a}) × 27^(x − ${b}) ÷ 81^(x + ${c}) = 3^${fmtSignNum(target)}, find the value of 3x − 2.`;
          opts = uniqueOpts(`${exprTarget}`, [
            `${exprTarget + 3}`,
            `${exprTarget - 3}`,
            `${xVal}`,
            `${exprTarget + 6}`,
          ]);
          explain = `Convert to base 3: 3^(4x + ${2 * a}) × 3^(3x − ${3 * b}) ÷ 3^(4x + ${4 * c}) = 3^${fmtSignNum(target)}. Equating indices gives 3x + (${2 * a - 3 * b - 4 * c}) = ${target} ⇒ x = ${xVal}, so 3x − 2 = ${exprTarget}.`;
        }
      } else if (subType === 1) {
        // ((6a^p b^-q)^2 × (2a^r b^s)^3) ÷ (12a^u b^-v)
        const c1 = (seq % 3) + 2; // 2..4
        const c2 = ((seq + 1) % 2) + 2; // 2..3
        const p = (seq % 4) + 2;
        const qExp = ((seq + 1) % 3) + 1;
        const r = ((seq + 2) % 3) + 1;
        const s = (seq % 3) + 2;
        const u = p + r + 1;
        const v = (seq % 4) + 1;
        const coeffNum = c1 * c1 * c2 * c2 * c2;
        const div = c1 * c2; // clean divisor => final coeff = c1 * c2^2
        const finalCoeff = c1 * c2 * c2;
        const resA = 2 * p + 3 * r - u;
        const resB = -2 * qExp + 3 * s + v;
        const ans = `${finalCoeff}a^${resA}b^${resB}`;
        q = `Simplify completely: ((${c1}a^${p}b^−${qExp})² × (${c2}a^${r}b^${s})³) ÷ (${div}a^${u}b^−${v}).`;
        opts = uniqueOpts(ans, [
          `${coeffNum}a^${resA}b^${resB}`,
          `${finalCoeff}a^${resA}b^${-2 * qExp + 3 * s - v}`,
          `${finalCoeff}a^${2 * p + 3 * r + u}b^${resB}`,
          `${c1 * c2}a^${resA + 1}b^${resB}`,
        ]);
        explain = `Numerator = (${c1 * c1}a^${2 * p}b^−${2 * qExp}) × (${c2 ** 3}a^${3 * r}b^${3 * s}) = ${coeffNum}a^${2 * p + 3 * r}b^${-2 * qExp + 3 * s}. Dividing by ${div}a^${u}b^−${v} (and subtracting −${v} for b) gives ${ans}.`;
      } else if (subType === 2) {
        // Multi-step fractional powers with negative & zero exponents:
        // ((p/q)^-2 × (r/s)^1) + (m/n)^-1 - k^0
        const p = (seq % 3) + 2; // 2..4
        const qn = p + ((seq % 2) + 1); // 3..6
        const m = ((seq + 1) % 4) + 2;
        const n = m + ((seq % 3) + 2);
        const a1 = qn * qn;
        const b1 = p * p;
        // Compute (p/qn)^-2 + (m/n)^-1 - (seq+5)^0 = qn^2/p^2 + n/m - 1
        const num = a1 * m + n * b1 - b1 * m;
        const den = b1 * m;
        const ans = fmtFrac(num, den);
        const baseZero = seq + 5;
        q = `Evaluate (${p}/${qn})^−2 + (${m}/${n})^−1 − (${baseZero})^0 as an exact fraction in simplest form.`;
        opts = uniqueOpts(ans, [
          fmtFrac(num + b1 * m, den),
          fmtFrac(p * p * n + m * qn * qn - qn * qn * n, qn * qn * n),
          fmtFrac(num - 1, den),
          fmtFrac(a1 * m + n * b1, den),
        ]);
        explain = `(${p}/${qn})^−2 = ${a1}/${b1}, (${m}/${n})^−1 = ${n}/${m}, and ${baseZero}^0 = 1. Over common denominator ${den}: (${a1 * m} + ${n * b1} − ${b1 * m})/${den} = ${ans}.`;
      } else {
        // Paired exponent equations: 4^(x + a) = 2^(3x - b) and 9^(y - c) = 27^(y - d), find x*y or 2x+y
        const xVal = (seq % 7) + 3;
        const a = (seq % 4) + 2;
        const b = xVal - 2 * a; // 2x + 2a = 3x - b => x = 2a + b
        const yVal = ((seq + 2) % 6) + 4;
        const c = (seq % 3) + 1;
        // 2(y - c) = 3(y - d) => y = 3d - 2c. Pick d = yVal/3? Easier: 9^(y + c) = 3^(y + d) => 2y + 2c = y + d => y = d - 2c
        const d = yVal + 2 * c;
        const ansVal = section === 'test' ? xVal * yVal : xVal * xVal + yVal;
        q =
          section === 'test'
            ? `Given that 4^(x + ${a}) = 2^(3x ${fmtTermSign(-b)}) and 9^(y + ${c}) = 3^(y + ${d}), find the value of x × y.`
            : `Given that 4^(x + ${a}) = 2^(3x ${fmtTermSign(-b)}) and 9^(y + ${c}) = 3^(y + ${d}), find the value of x² + y.`;
        opts = uniqueOpts(`${ansVal}`, [
          `${ansVal + xVal}`,
          `${Math.max(1, ansVal - yVal)}`,
          `${xVal + yVal}`,
          `${ansVal + 6}`,
        ]);
        explain = `From 2^(2x + ${2 * a}) = 2^(3x ${fmtTermSign(-b)}), x = ${xVal}. From 3^(2y + ${2 * c}) = 3^(y + ${d}), y = ${yVal}. Therefore ${section === 'test' ? `${xVal} × ${yVal}` : `${xVal}² + ${yVal}`} = ${ansVal}.`;
      }
      break;
    }

    // 2. Standard form (3-term mixed ops, nested square root of sum, multi-step unit conversion)
    case 1: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // ((A × 10^p) × (B × 10^q)) ÷ (C × 10^r)
        const a = [2.4, 3.6, 4.8, 5.4, 6.4, 7.2][seq % 6];
        const b = [5, 2.5, 4, 7.5][seq % 4];
        const c = [8, 6, 4, 9][seq % 4];
        const p = (seq % 6) + 3;
        const qExp = -((seq % 4) + 2);
        const r = -(((seq + 1) % 5) + 3);
        const rawMant = Math.round(((a * b) / c) * 1000) / 1000;
        let finalMant = rawMant;
        let finalExp = p + qExp - r;
        while (finalMant >= 10) {
          finalMant = Math.round((finalMant / 10) * 1000) / 1000;
          finalExp += 1;
        }
        while (finalMant < 1) {
          finalMant = Math.round((finalMant * 10) * 1000) / 1000;
          finalExp -= 1;
        }
        q = `Calculate ((${a} × 10^${p}) × (${b} × 10^${fmtSignNum(qExp)})) ÷ (${c} × 10^${fmtSignNum(r)}) and give your answer in standard form.`;
        opts = uniqueOpts(`${finalMant} × 10^${fmtSignNum(finalExp)}`, [
          `${finalMant} × 10^${fmtSignNum(finalExp - 1)}`,
          `${finalMant} × 10^${fmtSignNum(finalExp + 1)}`,
          `${finalMant} × 10^${fmtSignNum(p + qExp + r)}`,
          `${Math.round(finalMant * 2 * 100) / 100} × 10^${fmtSignNum(finalExp)}`,
        ]);
        explain = `Coefficients: (${a} × ${b}) ÷ ${c} = ${rawMant}. Powers: 10^(${p} + (${qExp}) − (${r})) = 10^${p + qExp - r}. Normalising gives ${finalMant} × 10^${fmtSignNum(finalExp)}.`;
      } else if (subType === 1) {
        // ((A × 10^p) + (B × 10^(p-1)) - (C × 10^(p-2))) ÷ (D × 10^q)
        const d = [2, 4, 5, 8][seq % 4];
        const qStep = ((seq % 5) + 3) * 0.4; // multiple of 0.4 -> clean when multiplied by d
        const sumMant = Math.round(d * qStep * 100) / 100;
        // Split sumMant into A + B/10 - C/100
        const aInt = Math.floor(sumMant);
        const fracHundredths = Math.round((sumMant - aInt) * 100);
        const cTen = 5 + (seq % 4); // 5..8
        const bVal = (fracHundredths + cTen) / 10; // e.g., 85 + 5 = 90 -> 9.0 or 8.5
        const p = (seq % 5) + 5;
        const qExp = -((seq % 4) + 2);
        let ansMant = Math.round((sumMant / d) * 1000) / 1000;
        let ansExp = p - qExp;
        while (ansMant >= 10) {
          ansMant = Math.round((ansMant / 10) * 1000) / 1000;
          ansExp += 1;
        }
        while (ansMant < 1) {
          ansMant = Math.round((ansMant * 10) * 1000) / 1000;
          ansExp -= 1;
        }
        q = `Evaluate ((${aInt} × 10^${p}) + (${bVal} × 10^${p - 1}) − (${cTen} × 10^${p - 2})) ÷ (${d} × 10^${fmtSignNum(qExp)}) in standard form.`;
        opts = uniqueOpts(`${ansMant} × 10^${ansExp}`, [
          `${ansMant} × 10^${ansExp - 1}`,
          `${ansMant} × 10^${ansExp + 1}`,
          `${ansMant} × 10^${p + qExp}`,
          `${Math.round((ansMant + 0.5) * 100) / 100} × 10^${ansExp}`,
        ]);
        explain = `Align numerator to 10^${p}: (${aInt} + ${bVal / 10} − ${cTen / 100}) × 10^${p} = ${sumMant} × 10^${p}. Dividing by ${d} × 10^${fmtSignNum(qExp)} gives ${ansMant} × 10^${ansExp}.`;
      } else if (subType === 2) {
        // √((A × 10^(2m+1)) + (B × 10^(2m))) where A*10 + B = kRoot^2
        const kRoot = [4, 5, 6, 7, 8, 9, 11, 12][seq % 8];
        const kSq = kRoot * kRoot; // 16..144
        const m = (seq % 5) + 3;
        // Split kSq into 10*A + B cleanly: e.g. kSq = 81 -> A = 7.2, B = 9 => 7.2*10 + 9 = 81
        const bCoef = (seq % 4) + 2; // 2..5
        const aCoef = Math.round(((kSq - bCoef) / 10) * 10) / 10;
        const evenExp = 2 * m;
        let ansMant = kRoot;
        let ansExp = m;
        if (ansMant >= 10) {
          ansMant = ansMant / 10;
          ansExp += 1;
        }
        q = `Find the exact value of √((${aCoef} × 10^${evenExp + 1}) + (${bCoef} × 10^${evenExp})) in standard form.`;
        opts = uniqueOpts(`${ansMant} × 10^${ansExp}`, [
          `${ansMant} × 10^${ansExp + 1}`,
          `${ansMant} × 10^${ansExp - 1}`,
          `${kSq / 10} × 10^${ansExp}`,
          `${ansMant} × 10^${evenExp}`,
        ]);
        explain = `Rewrite ${aCoef} × 10^${evenExp + 1} as ${aCoef * 10} × 10^${evenExp}. Adding gives ${kSq} × 10^${evenExp}. Taking the square root gives ${kRoot} × 10^${m} = ${ansMant} × 10^${ansExp}.`;
      } else {
        // Multi-step density / unit conversion word problem in standard form
        const volM3 = [2.4, 3.6, 4.5, 5.4, 7.2][seq % 5];
        const eVol = -((seq % 3) + 2); // 10^-2..-4 m^3
        const dropVolCm3 = [1.5, 2, 3, 4][seq % 4];
        const massMg = [2.5, 3.5, 4, 5][seq % 4];
        // Total vol in cm^3 = volM3 * 10^(eVol + 6)
        // Drops = (volM3 / dropVolCm3) * 10^(eVol + 6)
        // Mass in mg = drops * massMg -> in g = / 10^3 -> in kg = / 10^6!
        // Ask for total mass in GRAMS
        const rawCoeff = Math.round(((volM3 / dropVolCm3) * massMg) * 1000) / 1000;
        let ansMant = rawCoeff;
        let ansExp = eVol + 6 - 3; // eVol + 3
        while (ansMant >= 10) {
          ansMant = Math.round((ansMant / 10) * 1000) / 1000;
          ansExp += 1;
        }
        while (ansMant < 1) {
          ansMant = Math.round((ansMant * 10) * 1000) / 1000;
          ansExp -= 1;
        }
        q = `A laboratory vessel holds ${volM3} × 10^${fmtSignNum(eVol)} m³ of serum. Each drop has volume ${dropVolCm3} cm³ and mass ${massMg} mg. Find the total mass of the serum in GRAMS, in standard form.`;
        opts = uniqueOpts(`${ansMant} × 10^${ansExp} g`, [
          `${ansMant} × 10^${ansExp + 3} g`,
          `${ansMant} × 10^${ansExp - 2} g`,
          `${ansMant} × 10^${ansExp + 1} g`,
          `${ansMant} × 10^${ansExp - 3} g`,
        ]);
        explain = `1 m³ = 10^6 cm³, so volume = ${volM3} × 10^${eVol + 6} cm³. Number of drops = (${volM3}/${dropVolCm3}) × 10^${eVol + 6}. Multiplying by ${massMg} mg and dividing by 10^3 gives ${ansMant} × 10^${ansExp} g.`;
      }
      break;
    }

    // 3. Linear equations (nested brackets + target expr, 3-fraction LCM, proportion, multi-step word problem)
    case 2: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Solve a[bx - c(x - d)] - e(x + f) = gx + h, then find 3x - 2
        const xVal = ((seq * 2) % 9) + 2;
        const a = (seq % 3) + 2;
        const b = ((seq + 1) % 3) + 3; // 3..5
        const c = (seq % 2) + 2; // 2..3 (so b - c >= 1)
        const d = ((seq + 2) % 4) + 2;
        const e = (seq % 3) + 2;
        const f = ((seq + 1) % 3) + 1;
        const g = (seq % 2) + 1;
        // LHS = a((b-c)x + cd) - e(x+f) = (a(b-c) - e)x + (acd - ef)
        const lhsCoeff = a * (b - c) - e;
        const lhsConst = a * c * d - e * f;
        const finalCoeff = lhsCoeff === g ? g + 2 : g;
        const rhsConst = (lhsCoeff - finalCoeff) * xVal + lhsConst;
        const target = 3 * xVal - 2;
        q = `Solve ${a}[${b}x − ${c}(x − ${d})] − ${e}(x + ${f}) = ${finalCoeff === 1 ? '' : finalCoeff}x ${fmtTermSign(rhsConst)}, and hence find the value of 3x − 2.`;
        opts = uniqueOpts(`${target}`, [
          `${target + 3}`,
          `${target - 3}`,
          `${xVal}`,
          `${target + 6}`,
        ]);
        explain = `Inner bracket: ${b - c}x + ${c * d}. Expanding gives ${lhsCoeff}x ${fmtTermSign(lhsConst)} = ${finalCoeff === 1 ? '' : finalCoeff}x ${fmtTermSign(rhsConst)} ⇒ ${lhsCoeff - finalCoeff}x = ${(lhsCoeff - finalCoeff) * xVal} ⇒ x = ${xVal}. Thus 3x − 2 = ${target}.`;
      } else if (subType === 1) {
        // 3-fraction linear equation with LCM 12 or 30
        const sets = [
          [2, 3, 4, 12],
          [2, 3, 5, 30],
          [3, 4, 6, 12],
          [2, 5, 6, 30],
        ];
        const [d1, d2, d3, lcm] = sets[seq % sets.length];
        const xVal = (seq % 8) + 2;
        const m1 = (seq % 4) + 2;
        const m2 = ((seq + 1) % 3) + 1;
        const m3 = ((seq + 2) % 4) + 2;
        const c1 = (seq % 2) + 1;
        const c2 = ((seq + 1) % 2) + 1;
        const c3 = 1;
        const s1 = m1 * d1 - c1 * xVal;
        const s2 = m2 * d2 - c2 * xVal;
        const s3 = m3 * d3 - c3 * xVal;
        const rhs = m1 - m2 + m3;
        const fmtN = (coef: number, sh: number) =>
          `${coef === 1 ? '' : coef}x ${fmtTermSign(sh)}`;
        const target = 2 * xVal + 5;
        q = `Solve (${fmtN(c1, s1)})/${d1} − (${fmtN(c2, s2)})/${d2} + (${fmtN(c3, s3)})/${d3} = ${rhs}, then calculate 2x + 5.`;
        opts = uniqueOpts(`${target}`, [
          `${target + 2}`,
          `${target - 2}`,
          `${xVal}`,
          `${target + 4}`,
        ]);
        explain = `Multiply every term by LCM ${lcm}, distribute the minus sign carefully over the second numerator, and collect like terms to find x = ${xVal}. Therefore 2x + 5 = ${target}.`;
      } else if (subType === 2) {
        // Cross-multiplication rational linear equation: (ax + b)/(cx - d) = p/q
        const xVal = (seq % 9) + 3;
        const p = (seq % 4) + 3;
        const qDen = p + ((seq % 2) + 1);
        const mult = (seq % 3) + 2;
        const a = (seq % 3) + 2;
        const c = (seq % 2) + 2;
        const d = (seq % 4) + 1;
        // Make cx - d = mult * qDen -> wait: better make (ax+b) = mult*p and (cx-d) = mult*qDen!
        const cReal = ((seq + 1) % 3) + 2;
        const dShift = cReal * xVal - mult * qDen; // so cReal*x - dShift = mult*qDen
        const bShift = mult * p - a * xVal; // so a*x + bShift = mult*p
        const target = xVal * xVal;
        q = `Solve (${a}x ${fmtTermSign(bShift)}) / (${cReal}x ${fmtTermSign(-dShift)}) = ${p}/${qDen}, and find x².`;
        opts = uniqueOpts(`${target}`, [
          `${(xVal + 1) * (xVal + 1)}`,
          `${(xVal - 1) * (xVal - 1)}`,
          `${xVal}`,
          `${(xVal + 2) * (xVal + 2)}`,
        ]);
        explain = `Cross-multiply: ${qDen}(${a}x ${fmtTermSign(bShift)}) = ${p}(${cReal}x ${fmtTermSign(-dShift)}). Solving gives x = ${xVal}, so x² = ${target}.`;
      } else {
        // Age / Ratio multi-step word problem
        const kPast = (seq % 4) + 2; // years ago
        const mFuture = ((seq + 1) % 5) + 4; // years ahead
        const bPast = (seq % 5) + 5; // B's age kPast years ago
        const multPast = (seq % 2) + 3; // 3 or 4
        // A - kPast = multPast * (B - kPast) => A = multPast*bPast + kPast
        const bNow = bPast + kPast;
        const aNow = multPast * bPast + kPast;
        // In mFuture years: A + mFuture = multFuture * (B + mFuture)? Instead state exact difference or ratio!
        // Better: Pick clean integer ratio in future! If multPast = 3, multFuture = 2:
        // (3*bPast + kPast + mFuture) = 2*(bPast + kPast + mFuture) => bPast = kPast + mFuture!
        const bPastClean = kPast + mFuture;
        const bPresent = bPastClean + kPast;
        const aPresent = 3 * bPastClean + kPast;
        const ans = section === 'test' ? aPresent + bPresent : aPresent - bPresent;
        q =
          section === 'test'
            ? `${kPast} years ago, a mother was 3 times as old as her daughter. In ${mFuture} years' time, she will be twice as old as her daughter. Find the SUM of their present ages.`
            : `${kPast} years ago, an uncle was 3 times as old as his nephew. In ${mFuture} years' time, he will be twice as old as his nephew. How many years older is the uncle than the nephew?`;
        opts = uniqueOpts(`${ans} years`, [
          `${ans + 4} years`,
          `${Math.max(4, ans - 4)} years`,
          `${bPresent} years`,
          `${aPresent} years`,
        ]);
        explain = `Let daughter/nephew's age ${kPast} years ago be x, so older person was 3x. In ${mFuture} years (which is ${kPast + mFuture} years later): 3x + ${kPast + mFuture} = 2(x + ${kPast + mFuture}) ⇒ x = ${bPastClean}. Present ages are ${aPresent} and ${bPresent}, so ${section === 'test' ? 'sum' : 'difference'} = ${ans} years.`;
      }
      break;
    }

    // 4. Expanding brackets (triple brackets, weighted squared difference, identity coeff solving, geometric frame)
    case 3: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // (x + a)(x - b)(cx + d)
        const a = (seq % 5) + 1;
        const b = ((seq + 2) % 5) + 2;
        const c = (seq % 3) + 2; // 2..4
        const d = ((seq + 1) % 4) + 1;
        // (x+a)(x-b) = x^2 + p*x + q0
        const p = a - b;
        const q0 = -a * b;
        // * (cx + d) = c*x^3 + (d + c*p)*x^2 + (d*p + c*q0)*x + d*q0
        const k3 = c;
        const k2 = d + c * p;
        const k1 = d * p + c * q0;
        const k0 = d * q0;
        const ans = fmtPolyCubic(k3, k2, k1, k0);
        q = `Expand and simplify completely: (x + ${a})(x − ${b})(${c}x + ${d})`;
        opts = uniqueOpts(ans, [
          fmtPolyCubic(k3, k2 + 2 * c, k1, k0),
          fmtPolyCubic(k3, k2, k1 - 2 * d, k0),
          fmtPolyCubic(k3, k2, k1, -k0),
          fmtPolyCubic(k3 + 1, k2, k1, k0),
        ]);
        explain = `First expand (x + ${a})(x − ${b}) = ${fmtPolyQuad(1, p, q0)}. Multiply every term by (${c}x + ${d}) and collect like terms to get ${ans}.`;
      } else if (subType === 1) {
        // m(ax + b)^2 - n(cx - d)^2 + p(x - e)
        const m = (seq % 3) + 2;
        const a = (seq % 2) + 2; // 2..3
        const b = ((seq + 1) % 4) + 1;
        const n = (seq % 2) + 2;
        const c = 1;
        const d = ((seq + 2) % 4) + 2;
        const p = (seq % 4) + 3;
        const e = ((seq + 1) % 3) + 2;
        const x2 = m * a * a - n * c * c;
        const x1 = 2 * m * a * b + 2 * n * c * d + p;
        const x0 = m * b * b - n * d * d - p * e;
        const ans = fmtPolyQuad(x2, x1, x0);
        q = `Expand and simplify completely: ${m}(${a}x + ${b})² − ${n}(x − ${d})² + ${p}(x − ${e})`;
        opts = uniqueOpts(ans, [
          fmtPolyQuad(x2, 2 * m * a * b - 2 * n * c * d + p, x0),
          fmtPolyQuad(x2, x1, m * b * b + n * d * d - p * e),
          fmtPolyQuad(m * a * a + n * c * c, x1, x0),
          fmtPolyQuad(x2, x1 - p, x0 + p * e),
        ]);
        explain = `Expand ${m}(${a * a}x² + ${2 * a * b}x + ${b * b}) − ${n}(x² − ${2 * d}x + ${d * d}) + ${p}x − ${p * e}, then distribute the minus sign to get ${ans}.`;
      } else if (subType === 2) {
        // Identity: (ax + p)(bx - q) + r(x + s) ≡ Ax^2 + Bx + C -> find p + q or a*q + p
        const a = (seq % 3) + 2;
        const b = ((seq + 1) % 3) + 2;
        const p = ((seq + 2) % 4) + 2;
        const qVal = (seq % 5) + 2;
        const r = ((seq + 1) % 4) + 2;
        const s = (seq % 3) + 1;
        // (ax + p)(bx - qVal) + r(x + s) = ab x^2 + (bp - aq + r)x + (rs - pq)
        const A = a * b;
        const B = b * p - a * qVal + r;
        const C = r * s - p * qVal;
        const ans = p * qVal;
        q = `If (${a}x + p)(${b}x − q) + ${r}(x + ${s}) ≡ ${fmtPolyQuad(A, B, C)} where p and q are positive integers, find the value of p × q.`;
        opts = uniqueOpts(`${ans}`, [
          `${Math.abs(C)}`,
          `${ans + r * s}`,
          `${ans + p}`,
          `${Math.max(2, ans - s)}`,
        ]);
        explain = `Constant term on LHS is −pq + ${r * s} = ${C} ⇒ pq = ${r * s} − (${C}) = ${ans}.`;
      } else {
        // Geometric area via expanding two double brackets: (ax + b)(cx + d) - (ex + f)(gx - h)
        const a = (seq % 3) + 3;
        const b = ((seq + 1) % 4) + 2;
        const c = (seq % 2) + 2;
        const d = ((seq + 2) % 4) + 3;
        const e = 1;
        const f = ((seq + 1) % 3) + 1;
        const g = 2;
        const h = 1;
        const x2 = a * c - e * g;
        const x1 = a * d + b * c - (f * g - e * h);
        const x0 = b * d + f * h;
        const ans = fmtPolyQuad(x2, x1, x0);
        q = `A rectangular hall measures (${a}x + ${b}) m by (${c}x + ${d}) m. Inside it is a stage measuring (x + ${f}) m by (2x − 1) m. Express the remaining floor area in simplified expanded form.`;
        opts = uniqueOpts(`${ans} m²`, [
          `${fmtPolyQuad(x2, a * d + b * c + (f * g - e * h), b * d - f * h)} m²`,
          `${fmtPolyQuad(x2, x1, b * d - f * h)} m²`,
          `${fmtPolyQuad(a * c + e * g, x1, x0)} m²`,
        ]);
        explain = `Hall = ${fmtPolyQuad(a * c, a * d + b * c, b * d)}. Stage = ${fmtPolyQuad(e * g, f * g - e * h, -f * h)}. Subtracting carefully gives ${ans} m².`;
      }
      break;
    }

    // 5. Area and circumference of a circle (reverse circle->square/wire, annulus sector, reverse sector, multi-track)
    case 4: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        if (section === 'test') {
          // Given circle area A*pi -> find shaded area of circumscribed square minus circle!
          const r = (seq % 10) + 4;
          const s = 2 * r;
          q = `A circle with exact area ${r * r}π cm² is inscribed inside a square, touching all four sides. Find the exact area inside the square but outside the circle in terms of π.`;
          opts = uniqueOpts(`${s * s} − ${r * r}π cm²`, [
            `${s * s} − ${2 * r}π cm²`,
            `${r * r} − ${r * r}π cm²`,
            `${s * s} + ${r * r}π cm²`,
          ]);
          explain = `From πr² = ${r * r}π, radius r = ${r} cm, so square side s = 2r = ${s} cm (area ${s * s} cm²). Remaining area = ${s * s} − ${r * r}π cm².`;
          diagram = { kind: 'square_minus_circle', s };
        } else {
          // Semicircle wire reshaped into a rectangle
          const r = ((seq % 6) + 2) * 7; // multiple of 7: 14, 21, 28...
          // Semicircle perimeter using 22/7 = 22/7 * r + 2r = (36/7)r
          const wireLen = (36 * r) / 7; // always even integer!
          const halfPerim = wireLen / 2;
          const rectW = Math.floor(halfPerim / 3);
          const rectL = halfPerim - rectW;
          const rectArea = rectL * rectW;
          q = `A wire forms a semicircle of radius ${r} cm (including its straight diameter). It is straightened and bent into a rectangle of length ${rectL} cm. Using π ≈ 22/7, find the area of the rectangle.`;
          opts = uniqueOpts(`${rectArea} cm²`, [
            `${rectL * Math.max(2, rectW - r / 2)} cm²`,
            `${wireLen * rectL} cm²`,
            `${rectArea + rectL} cm²`,
          ]);
          explain = `Wire length = (22/7)×${r} + 2(${r}) = ${wireLen} cm. Rectangle width = (${wireLen} ÷ 2) − ${rectL} = ${rectW} cm. Area = ${rectL} × ${rectW} = ${rectArea} cm².`;
          diagram = { kind: 'semicircle', mode: 'r', valueLabel: `r = ${r} cm` };
        }
      } else if (subType === 1) {
        // Annulus sector: outer R, inner r, central angle theta
        const angles = [60, 90, 120, 45];
        const ang = angles[seq % angles.length];
        const mult = 360 / ang;
        const rIn = ((seq % 4) + 2) * 2;
        const rOut = rIn + ((seq % 3) + 2) * 2;
        // Make rOut^2 - rIn^2 divisible by mult if needed, or just scale both by mult/gcd?
        // Actually scale rIn and rOut by 2 if mult=8 -> diffSq divisible by 4, scale by 3 if mult=3 or 6 -> let's scale by multFactor
        const scale = mult === 8 ? 2 : mult === 6 ? 3 : mult === 3 ? 3 : 2;
        const r1 = rIn * scale / 2;
        const r2 = rOut * scale / 2;
        // Ensure integer diffSq / mult:
        // Better: pick r1 = mult * a, r2 = mult * b! Then r2^2 - r1^2 is divisible by mult^2!
        const a = (seq % 3) + 2;
        const b = a + ((seq % 3) + 1);
        const rInner = mult * a;
        const rOuter = mult * b;
        const areaCoeff = ((rOuter * rOuter - rInner * rInner) / mult);
        const perimArc = (2 * (rOuter + rInner)) / mult;
        const perimLine = 2 * (rOuter - rInner);
        if (section === 'test') {
          q = `A shaded annulus sector lies between concentric radii ${rInner} cm and ${rOuter} cm with central angle ${ang}°. Find its exact area in terms of π.`;
          opts = uniqueOpts(`${areaCoeff}π cm²`, [
            `${((rOuter - rInner) * (rOuter - rInner)) / mult}π cm²`,
            `${areaCoeff * 2}π cm²`,
            `${rOuter * rOuter - rInner * rInner}π cm²`,
          ]);
          explain = `Area = (${ang}/360) × π(${rOuter}² − ${rInner}²) = (1/${mult}) × ${rOuter * rOuter - rInner * rInner}π = ${areaCoeff}π cm².`;
        } else {
          q = `A shaded annulus sector has inner radius ${rInner} cm, outer radius ${rOuter} cm, and central angle ${ang}°. Find its exact total perimeter in terms of π.`;
          opts = uniqueOpts(`${perimArc}π + ${perimLine} cm`, [
            `${perimArc}π cm`,
            `${(2 * (rOuter - rInner)) / mult}π + ${perimLine} cm`,
            `${perimArc}π + ${rOuter - rInner} cm`,
          ]);
          explain = `Two arcs = (1/${mult})×2π(${rOuter} + ${rInner}) = ${perimArc}π cm. Plus two straight sides of (${rOuter} − ${rInner}) = ${perimLine} cm total.`;
        }
        diagram = { kind: 'sector', r: rOuter, angle: ang };
      } else if (subType === 2) {
        // Reverse sector: given sector area = A*pi, find sector total perimeter!
        const angles = [60, 90, 120, 45];
        const ang = angles[seq % angles.length];
        const mult = 360 / ang;
        const r = mult * ((seq % 4) + 2);
        const secArea = (r * r) / mult;
        const arcLen = (2 * r) / mult;
        q = `A sector with central angle ${ang}° has an exact area of ${secArea}π cm². Find the exact total perimeter of this sector in terms of π.`;
        opts = uniqueOpts(`${arcLen}π + ${2 * r} cm`, [
          `${arcLen}π cm`,
          `${arcLen}π + ${r} cm`,
          `${2 * arcLen}π + ${2 * r} cm`,
        ]);
        explain = `From (${ang}/360)πr² = ${secArea}π, r² = ${r * r} ⇒ r = ${r} cm. Arc = (1/${mult})×2π(${r}) = ${arcLen}π cm. Adding 2r gives ${arcLen}π + ${2 * r} cm.`;
        diagram = { kind: 'sector', r, angle: ang };
      } else {
        // Concentric tracks: N outer laps vs M inner laps difference
        const rIn = ((seq % 7) + 2) * 7; // 14..56
        const trackW = (((seq * 3) % 5) + 1) * 7; // 7..35
        const rOut = rIn + trackW;
        const cIn = 44 * (rIn / 7);
        const cOut = 44 * (rOut / 7);
        const lapsOut = (seq % 11) + 3;
        const lapsIn = lapsOut + (((seq * 2) % 5) + 1);
        const diff = Math.abs(lapsOut * cOut - lapsIn * cIn);
        const actualLapsOut = diff === 0 ? lapsOut + 1 : lapsOut;
        const distOut = actualLapsOut * cOut;
        const distIn = lapsIn * cIn;
        const ans = Math.abs(distOut - distIn);
        q = `Two concentric circular running lanes have radii ${rIn} m and ${rOut} m. Runner A completes ${actualLapsOut} laps on the outer lane while Runner B completes ${lapsIn} laps on the inner lane. Using π ≈ 22/7, what is the difference in total distance run?`;
        opts = uniqueOpts(`${ans} m`, [
          `${ans + 44} m`,
          `${ans + 88} m`,
          `${Math.max(22, ans - 44)} m`,
          `${ans + 22} m`,
          `${ans * 2} m`,
        ]);
        explain = `Outer circumference = 2×(22/7)×${rOut} = ${cOut} m (${actualLapsOut} laps = ${distOut} m). Inner circumference = ${cIn} m (${lapsIn} laps = ${distIn} m). Difference = ${ans} m.`;
      }
      break;
    }

    // 6. Sequences (non-consecutive terms->distant term/sum, sum of range, two-sequence comparison, algebraic -> nth term)
    case 5: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Given p-th term and q-th term, find target N-th term (or sum of first K terms)
        const d = ((seq % 6) + 3) * (seq % 2 === 0 ? 1 : -1);
        const t1 = seq % 2 === 0 ? (seq % 9) + 2 : 95 + ((seq * 3) % 30);
        const p = (seq % 4) + 3; // 3..6
        const qPos = p + ((seq % 5) + 5); // 8..15
        const tp = t1 + (p - 1) * d;
        const tq = t1 + (qPos - 1) * d;
        const nTarget = qPos + ((seq % 7) + 8);
        const tn = t1 + (nTarget - 1) * d;
        q = `In an arithmetic sequence, the ${p}th term is ${tp} and the ${qPos}th term is ${tq}. Find the ${nTarget}th term.`;
        opts = uniqueOpts(`${fmtSignNum(tn)}`, [
          `${fmtSignNum(tn + d)}`,
          `${fmtSignNum(tn - d)}`,
          `${fmtSignNum(tn + 2 * d)}`,
          `${fmtSignNum(t1)}`,
        ]);
        explain = `(${qPos} − ${p})d = ${tq} − (${tp}) = ${(qPos - p) * d} ⇒ d = ${d}. Then T₁ = ${t1}, so T_${nTarget} = ${t1} + ${nTarget - 1}×(${d}) = ${fmtSignNum(tn)}.`;
      } else if (subType === 1) {
        // Sum of finite arithmetic series: a1 + (a1+d) + ... + lastTerm
        const d = (seq % 6) + 4;
        const a1 = (seq % 9) + 3;
        const n = (seq % 14) + 12; // 12..25 terms
        const last = a1 + (n - 1) * d;
        const sum = (n * (a1 + last)) / 2;
        q = `Find the exact sum of all terms in the arithmetic sequence: ${a1}, ${a1 + d}, ${a1 + 2 * d}, ..., ${last}.`;
        opts = uniqueOpts(`${sum}`, [
          `${sum + last}`,
          `${sum - a1}`,
          `${((n - 1) * (a1 + last)) / 2}`,
          `${sum + d}`,
        ]);
        explain = `Find term count: ${a1} + (n − 1)×${d} = ${last} ⇒ n = ${n}. Sum = n(first + last)/2 = ${n}(${a1} + ${last})/2 = ${sum}.`;
      } else if (subType === 2) {
        // Two sequences: A_n = d1*n + c1 and B_n = d2*n + c2 -> find value where A_n = B_n OR sum of both
        const nEqual = (seq % 17) + 4;
        const d1 = (seq % 5) + 3;
        const d2 = d1 + ((seq % 4) + 2);
        const c1 = ((seq * 3) % 19) + 4;
        const commonVal = d1 * nEqual + c1;
        const c2 = commonVal - d2 * nEqual;
        const valNext = d1 * (nEqual + 1) + c1 + (d2 * (nEqual + 1) + c2);
        if (section === 'test') {
          q = `Two arithmetic sequences have nth terms A_n = ${d1}n + ${c1} and B_n = ${d2}n ${fmtTermSign(c2)}. Find the common term value at the position n where A_n = B_n.`;
          opts = uniqueOpts(`${commonVal}`, [
            `${nEqual}`,
            `${commonVal + d1}`,
            `${commonVal + d2}`,
            `${Math.max(1, commonVal - d1)}`,
            `${commonVal + 2 * d1}`,
          ]);
          explain = `Set ${d1}n + ${c1} = ${d2}n ${fmtTermSign(c2)} ⇒ ${d2 - d1}n = ${(d2 - d1) * nEqual} ⇒ n = ${nEqual}. Substituting n = ${nEqual} gives ${commonVal}.`;
        } else {
          q = `Two sequences are defined by A_n = ${d1}n + ${c1} and B_n = ${d2}n ${fmtTermSign(c2)}. First find the position n where A_n = B_n, then calculate A_(n+1) + B_(n+1).`;
          opts = uniqueOpts(`${valNext}`, [
            `${2 * commonVal}`,
            `${valNext + d1}`,
            `${valNext + d2}`,
            `${Math.max(2, valNext - d1)}`,
            `${valNext + 2 * d2}`,
          ]);
          explain = `Solving A_n = B_n gives n = ${nEqual}, so n + 1 = ${nEqual + 1}. Then A_${nEqual + 1} = ${d1 * (nEqual + 1) + c1} and B_${nEqual + 1} = ${d2 * (nEqual + 1) + c2}, summing to ${valNext}.`;
        }
      } else {
        // Three consecutive algebraic terms -> find x, THEN find Nth term!
        const xVal = (seq % 8) + 3;
        const c1 = (seq % 3) + 2;
        const c2 = c1 + 2;
        const c3 = c1 + 3;
        const p = (seq % 5) + 1;
        const qShift = ((seq + 1) % 4) + 2;
        const r = xVal + 2 * qShift - p;
        const t1 = c1 * xVal + p;
        const t2 = c2 * xVal + qShift;
        const diff = t2 - t1;
        const nTarget = (seq % 10) + 12;
        const tn = t1 + (nTarget - 1) * diff;
        q = `The first three terms of a linear sequence are (${c1}x + ${p}), (${c2}x + ${qShift}), and (${c3}x + ${r}). Find the exact value of the ${nTarget}th term of this sequence.`;
        opts = uniqueOpts(`${tn}`, [
          `${tn + diff}`,
          `${tn - diff}`,
          `${xVal}`,
          `${tn + xVal}`,
        ]);
        explain = `Equate differences: (${c2}x + ${qShift}) − (${c1}x + ${p}) = (${c3}x + ${r}) − (${c2}x + ${qShift}) ⇒ x = ${xVal}. So T₁ = ${t1}, d = ${diff}, and T_${nTarget} = ${t1} + ${nTarget - 1}×${diff} = ${tn}.`;
      }
      break;
    }

    // 7. Linear graphs (2 points -> area with axes, parallel line -> missing coord, 2 lines + axis area, simultaneous -> expr)
    case 6: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Line through two points -> find area of triangle formed with coordinate axes!
        const m = ((seq % 4) + 2) * (seq % 2 === 0 ? 1 : -1);
        const xInt = ((seq % 5) + 2) * 2; // positive even x-intercept -> so c = -m*xInt
        const c = -m * xInt; // y-intercept
        const x1 = (seq % 3) + 1;
        const x2 = x1 + ((seq % 3) + 2);
        const y1 = m * x1 + c;
        const y2 = m * x2 + c;
        const area = (Math.abs(xInt) * Math.abs(c)) / 2;
        q = `A straight line L passes through (${x1}, ${fmtSignNum(y1)}) and (${x2}, ${fmtSignNum(y2)}). Find the area of the triangle formed by line L and the two coordinate axes.`;
        opts = uniqueOpts(`${area} square units`, [
          `${Math.abs(xInt * c)} square units`,
          `${area + Math.abs(c)} square units`,
          `${Math.abs(xInt) + Math.abs(c)} square units`,
        ]);
        explain = `Gradient m = (${y2} − (${y1}))/(${x2} − ${x1}) = ${m}, giving ${fmtLinear(m, c)}. Intercepts are (${xInt}, 0) and (0, ${c}). Area = ½ × ${xInt} × ${Math.abs(c)} = ${area} square units.`;
      } else if (subType === 1) {
        // Line L2 parallel to ay + bx = d passes through (x0, y0); find k where (x3, k) or (k, y3) lies on L2
        const m = ((seq % 4) + 2) * (section === 'test' ? 1 : -1);
        const kMult = (seq % 3) + 2;
        const a = kMult;
        const b = -m * kMult;
        const dLine = kMult * ((seq % 5) + 3);
        const x0 = (seq % 4) + 1;
        const cNew = ((seq * 2) % 7) - 3 || 2;
        const y0 = m * x0 + cNew;
        const x3 = x0 + ((seq % 5) + 4);
        const y3 = m * x3 + cNew;
        const eqStr = b >= 0 ? `${a}y + ${b}x = ${dLine}` : `${a}y − ${Math.abs(b)}x = ${dLine}`;
        q = `Line L is parallel to ${eqStr} and passes through (${x0}, ${fmtSignNum(y0)}). If the point (${x3}, k) lies on line L, find the value of k.`;
        opts = uniqueOpts(`${fmtSignNum(y3)}`, [
          `${fmtSignNum(y3 + m)}`,
          `${fmtSignNum(y3 - cNew)}`,
          `${fmtSignNum(-y3)}`,
          `${fmtSignNum(m * x3 + dLine / a)}`,
        ]);
        explain = `From ${eqStr}, gradient m = ${m}. Using (${x0}, ${y0}) gives L: ${fmtLinear(m, cNew)}. At x = ${x3}, k = ${m}(${x3}) + (${cNew}) = ${y3}.`;
      } else if (subType === 2) {
        // Area bounded by L1, L2, and the y-axis!
        const xInt = ((seq % 5) + 2) * 2; // positive x-coord of intersection
        const m1 = (seq % 3) + 2;
        const m2 = -((seq % 3) + 1);
        const c1 = -((seq % 5) + 2);
        const yInt = m1 * xInt + c1;
        const c2 = yInt - m2 * xInt;
        const baseY = Math.abs(c2 - c1);
        const area = (baseY * xInt) / 2;
        q = `Line L₁ has equation ${fmtLinear(m1, c1)} and line L₂ has equation ${fmtLinear(m2, c2)}. Find the area of the triangle bounded by L₁, L₂, and the y-axis.`;
        opts = uniqueOpts(`${area} square units`, [
          `${baseY * xInt} square units`,
          `${area + xInt} square units`,
          `${Math.abs(yInt * xInt) / 2} square units`,
        ]);
        explain = `y-intercepts are (0, ${c1}) and (0, ${c2}), giving base ${baseY} along the y-axis. Solving ${m1}x + (${c1}) = ${m2}x + (${c2}) gives x = ${xInt} (height). Area = ½ × ${baseY} × ${xInt} = ${area} square units.`;
      } else {
        // Intersection of two standard-form lines ax + by = p and cx - dy = q, then find 2x + 3y
        const xVal = ((seq % 6) + 2) * (seq % 2 === 0 ? 1 : -1);
        const yVal = ((seq + 2) % 5) + 2;
        const a = (seq % 3) + 2;
        const b = ((seq + 1) % 3) + 2;
        const p = a * xVal + b * yVal;
        const c = (seq % 2) + 2;
        const d = ((seq + 2) % 2) + 1;
        const qVal = c * xVal - d * yVal;
        const target = 2 * xVal + 3 * yVal;
        q = `The straight lines ${a}x + ${b}y = ${p} and ${c}x − ${d === 1 ? '' : d}y = ${fmtSignNum(qVal)} intersect at point (x₀, y₀). Find the value of 2x₀ + 3y₀.`;
        opts = uniqueOpts(`${target}`, [
          `${target + 3}`,
          `${target - 2}`,
          `${xVal + yVal}`,
          `${target + 5}`,
        ]);
        explain = `Solve the simultaneous equations to get intersection (${xVal}, ${yVal}). Therefore 2x₀ + 3y₀ = 2(${xVal}) + 3(${yVal}) = ${target}.`;
      }
      break;
    }

    // 8. Angles (Triangles and quadrilaterals)
    case 7: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Exterior angle + algebraic interior angles -> find difference between largest & smallest interior angles
        const xVal = (seq % 10) + 14; // 14..23
        const a = 2;
        const b = 3;
        const c = (seq % 3) + 2;
        const sumCoeff = a + b + c;
        const shiftTotal = 180 - sumCoeff * xVal;
        const p = Math.floor(shiftTotal / 2);
        const qShift = -Math.floor(shiftTotal / 4);
        const r = shiftTotal - p - qShift;
        const angA = a * xVal + p;
        const angB = b * xVal + qShift;
        const angC = c * xVal + r;
        const extC = 180 - angC; // = angA + angB = 5x + p + qShift
        const diff = Math.max(angA, angB, angC) - Math.min(angA, angB, angC);
        const fmtExpr = (coef: number, s: number) =>
          s === 0 ? `${coef}x` : s > 0 ? `${coef}x + ${s}` : `${coef}x − ${Math.abs(s)}`;
        q = `In triangle ABC, ∠A = (${fmtExpr(a, p)})°, ∠B = (${fmtExpr(b, qShift)})°, and the exterior angle at C measures ${extC}°. Find the difference between the largest and smallest interior angles of ΔABC.`;
        opts = uniqueOpts(`${diff}°`, [
          `${xVal}°`,
          `${Math.max(angA, angB, angC)}°`,
          `${diff + 8}°`,
          `${diff + 12}°`,
          `${diff + 16}°`,
          `${Math.max(4, diff - 6)}°`,
        ]);
        explain = `Exterior angle equals sum of opposite interiors: (${fmtExpr(a, p)}) + (${fmtExpr(b, qShift)}) = ${extC} ⇒ 5x + (${p + qShift}) = ${extC} ⇒ x = ${xVal}. Interior angles are ${angA}°, ${angB}°, and ${angC}°; difference = ${diff}°.`;
      } else if (subType === 1) {
        // Algebraic quadrilateral -> difference between largest & smallest angle
        const xVal = (seq % 11) + 20; // 20..30
        const shiftTotal = 360 - 12 * xVal;
        const s1 = 12;
        const s2 = -16;
        const s3 = shiftTotal - s1 - s2;
        const a1 = 2 * xVal + s1;
        const a2 = 3 * xVal + s2;
        const a3 = 4 * xVal + s3;
        const a4 = 3 * xVal;
        const largest = Math.max(a1, a2, a3, a4);
        const smallest = Math.min(a1, a2, a3, a4);
        const diff = largest - smallest;
        q = `The four interior angles of quadrilateral PQRS are (2x + 12)°, (3x − 16)°, (4x ${fmtTermSign(s3)})°, and 3x°. Find the difference between the largest and smallest interior angles.`;
        opts = uniqueOpts(`${diff}°`, [
          `${largest}°`,
          `${smallest}°`,
          `${xVal}°`,
          `${diff + 10}°`,
        ]);
        explain = `Sum = 360°: 12x + (${shiftTotal}) = 360 ⇒ x = ${xVal}. Angles are ${a1}°, ${a2}°, ${a3}°, and ${a4}°. Difference = ${largest}° − ${smallest}° = ${diff}°.`;
      } else if (subType === 2) {
        // Triangle angle bisectors OR double isosceles / trapezium-triangle combination
        if (section === 'test') {
          const angA = ((seq % 15) + 18) * 2; // even 36..64
          const sumBC = 180 - angA;
          const halfSum = sumBC / 2;
          const angBIC = 180 - halfSum;
          // Add extra step: given exterior angle at A = 180 - angA, find ∠BIC!
          const extA = 180 - angA;
          q = `In triangle ABC, the exterior angle at vertex A is ${extA}°. The internal angle bisectors of ∠B and ∠C meet at point I. Find the obtuse angle ∠BIC.`;
          opts = uniqueOpts(`${angBIC}°`, [
            `${extA}°`,
            `${90 + angA}°`,
            `${angBIC - 12}°`,
            `${180 - angA}°`,
          ]);
          explain = `Interior ∠A = 180° − ${extA}° = ${angA}°. Thus ∠B + ∠C = ${sumBC}°, so ½(∠B + ∠C) = ${halfSum}°. In ΔBIC, ∠BIC = 180° − ${halfSum}° = ${angBIC}°.`;
        } else {
          // Rhombus diagonals meet at 90 deg -> algebraic triangle inside rhombus
          const xVal = (seq % 10) + 11; // 11..20
          const a = 2;
          const b = 3;
          const shift = 90 - 5 * xVal;
          const p = Math.floor(shift / 2);
          const qShift = shift - p;
          const halfA = a * xVal + p;
          const angA = 2 * halfA;
          const angB = 180 - angA;
          const ans = Math.max(angA, angB);
          q = `The diagonals of rhombus ABCD intersect at O. Given that ∠BAO = (2x ${fmtTermSign(p)})° and ∠ABO = (3x ${fmtTermSign(qShift)})°, find the obtuse interior angle of the rhombus.`;
          opts = uniqueOpts(`${ans}°`, [
            `${180 - ans}°`,
            `${halfA}°`,
            `${ans + 8}°`,
          ]);
          explain = `Diagonals of a rhombus bisect interior angles and meet at 90°. So (2x ${fmtTermSign(p)}) + (3x ${fmtTermSign(qShift)}) = 90 ⇒ x = ${xVal}, ∠BAO = ${halfA}°, ∠DAB = ${angA}°, and obtuse angle = ${ans}°.`;
        }
      } else {
        // Isosceles triangle on top of parallelogram / kite with algebraic ratio
        const equalOpp = ((seq % 10) + 46) * 2;
        const remSum = 360 - 2 * equalOpp;
        const r1 = (seq % 3) + 2;
        const r2 = r1 + 1;
        const totalRatio = r1 + r2;
        const unit = Math.max(8, Math.floor(remSum / totalRatio));
        const actualRem = unit * totalRatio;
        const adjEqual = (360 - actualRem) / 2;
        const smallKite = r1 * unit;
        const largeKite = r2 * unit;
        const diff = Math.max(adjEqual, largeKite) - Math.min(adjEqual, smallKite);
        q = `In a kite, one pair of opposite angles are each ${adjEqual}°. The remaining two angles are in the ratio ${r1} : ${r2}. Find the difference between the largest and smallest angles of the kite.`;
        opts = uniqueOpts(`${diff}°`, [
          `${diff + 12}°`,
          `${diff + 18}°`,
          `${Math.max(4, diff - 8)}°`,
          `${largeKite}°`,
          `${smallKite}°`,
          `${adjEqual}°`,
        ]);
        explain = `Remaining sum = 360° − 2(${adjEqual}°) = ${actualRem}°, giving ${smallKite}° and ${largeKite}°. Largest minus smallest = ${Math.max(adjEqual, largeKite)}° − ${Math.min(adjEqual, smallKite)}° = ${diff}°.`;
      }
      break;
    }

    // 9. Changing subjects of a formula (5-step root of rational, 3-term reciprocals, shifted rational, quadratic rational)
    case 8: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // T = k * √((ax + b)/(cx - d)) -> x = (dk^2 T^2? wait: T^2/k^2 = (ax+b)/(cx-d))
        // Keep integer coeff clean: T = k * √((ax + b)/(x - c)) -> x = (cT^2 + bk^2)/(T^2 - ak^2)
        const a = (seq % 4) + 2;
        const b = ((seq + 1) % 5) + 2;
        const c = ((seq + 2) % 4) + 2;
        const k = (seq % 3) + 2;
        const k2 = k * k;
        q = `Make x the subject of the formula T = ${k}√((${a}x + ${b}) / (x − ${c})).`;
        opts = uniqueOpts(`x = (${c}T² + ${b * k2}) / (T² − ${a * k2})`, [
          `x = (${c}T² − ${b * k2}) / (T² + ${a * k2})`,
          `x = (${c}T² + ${b * k}) / (T² − ${a * k})`,
          `x = (${c}T² + ${b * k2}) / (${a * k2} − T²)`,
        ]);
        explain = `Divide by ${k} and square: T²/${k2} = (${a}x + ${b})/(x − ${c}). Cross-multiply: xT² − ${c}T² = ${a * k2}x + ${b * k2} ⇒ x(T² − ${a * k2}) = ${c}T² + ${b * k2}.`;
      } else if (subType === 1) {
        // 3-term weighted reciprocal: a/x + b/y = c/z -> make x subject
        const a = (seq % 5) + 2;
        const b = ((seq + 1) % 4) + 2;
        const c = b + ((seq % 4) + 1); // guaranteed c != b
        q = `Rearrange ${a}/x + ${b}/y = ${c}/z to make x the subject.`;
        opts = uniqueOpts(`x = ${a}yz / (${c}y − ${b}z)`, [
          `x = ${a}yz / (${c}y + ${b}z)`,
          `x = (${c}y − ${b}z) / (${a}yz)`,
          `x = ${a}yz / (${b}y − ${c}z)`,
          `x = ${a}yz / (${c}z − ${b}y)`,
        ]);
        explain = `${a}/x = ${c}/z − ${b}/y = (${c}y − ${b}z)/(yz). Taking reciprocals and multiplying by ${a} gives x = ${a}yz / (${c}y − ${b}z).`;
      } else if (subType === 2) {
        // Rational formula with x in num and den + four distinct coefficients: P = (ax - b)/(cx + d)
        const a = (seq % 4) + 3;
        const b = ((seq + 1) % 5) + 2;
        const c = ((seq + 2) % 3) + 2;
        const d = ((seq * 2) % 5) + 2;
        q = `Make x the subject of the formula P = (${a}x − ${b}) / (${c}x + ${d}).`;
        opts = uniqueOpts(`x = (${d}P + ${b}) / (${a} − ${c}P)`, [
          `x = (${d}P − ${b}) / (${a} − ${c}P)`,
          `x = (${d}P + ${b}) / (${a} + ${c}P)`,
          `x = (${a} − ${c}P) / (${d}P + ${b})`,
        ]);
        explain = `Multiply by (${c}x + ${d}): ${c}Px + ${d}P = ${a}x − ${b} ⇒ ${d}P + ${b} = (${a} − ${c}P)x ⇒ x = (${d}P + ${b}) / (${a} − ${c}P).`;
      } else {
        // Quadratic subject appearing twice: A = (px^2 - q) / (rx^2 + s) -> x = √((sA + q)/(p - rA))
        const p = (seq % 4) + 3;
        const qVal = ((seq + 1) % 5) + 2;
        const r = ((seq + 2) % 3) + 2;
        const s = (seq % 4) + 2;
        q = `Make x (where x > 0) the subject of A = (${p}x² − ${qVal}) / (${r}x² + ${s}).`;
        opts = uniqueOpts(`x = √((${s}A + ${qVal}) / (${p} − ${r}A))`, [
          `x = √((${s}A − ${qVal}) / (${p} − ${r}A))`,
          `x = (${s}A + ${qVal}) / (${p} − ${r}A)`,
          `x = √((${s}A + ${qVal}) / (${p} + ${r}A))`,
        ]);
        explain = `${r}Ax² + ${s}A = ${p}x² − ${qVal} ⇒ x²(${p} − ${r}A) = ${s}A + ${qVal} ⇒ x = √((${s}A + ${qVal}) / (${p} − ${r}A)).`;
      }
      break;
    }

    // 10. Percentages (reverse discount+profit chain, reverse compound interest, alloy/evaporation mixture, equal-price profit/loss)
    case 9: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Marked price M -> discount d% -> selling price S, which still gives profit p% on cost C.
        const disc = [10, 20, 25][seq % 3];
        const prof = [15, 20, 25, 40][((seq * 2) + 1) % 4];
        const bUnit = ((seq % 17) + 2) * 3;
        const unit = bUnit * 6; // divisible by 9, 4, 3
        const cost = 100 * unit;
        const sell = (100 + prof) * unit;
        const marked = (sell * 100) / (100 - disc);
        const profitDollars = sell - cost;
        q = `A jacket has a marked price of $${marked}. A store sells it at a ${disc}% discount and still makes a ${prof}% profit on its cost price. How much profit (in dollars) does the store make?`;
        opts = uniqueOpts(`$${profitDollars}`, [
          `$${Math.round((marked * prof) / 100)}`,
          `$${profitDollars + 30}`,
          `$${profitDollars + 60}`,
          `$${Math.max(20, profitDollars - 40)}`,
          `$${profitDollars + 90}`,
        ]);
        explain = `Selling price = $${marked} × ${(100 - disc) / 100} = $${sell}. Since $${sell} is ${100 + prof}% of cost, Cost = ${sell} ÷ ${(100 + prof) / 100} = $${cost}. Profit = $${sell} − $${cost} = $${profitDollars}.`;
      } else if (subType === 1) {
        // Reverse 2-year interest ONLY: Year 1 +r1%, Year 2 +r2%, total interest = $I -> find initial principal P!
        const r1 = [10, 15, 20, 25][seq % 4];
        const r2 = [10, 12, 15, 20, 25][(seq * 3 + 1) % 5];
        const mult = ((seq % 19) + 3) * 50;
        const principal = mult * 20;
        const factor = ((100 + r1) * (100 + r2)) / 10000;
        const interest = Math.round(principal * (factor - 1));
        q = `An investment grows by ${r1}% in the first year and by ${r2}% in the second year. If the total compound interest earned over the two years is $${interest}, find the initial amount invested.`;
        opts = uniqueOpts(`$${principal}`, [
          `$${Math.round(interest / ((r1 + r2) / 100))}`,
          `$${principal + 500}`,
          `$${principal + 1000}`,
          `$${Math.max(500, principal - 500)}`,
          `$${principal + 1500}`,
        ]);
        explain = `Combined multiplier = ${(100 + r1) / 100} × ${(100 + r2) / 100} = ${factor.toFixed(4)}, so interest is ${Math.round((factor - 1) * 10000) / 100}% of P. Thus P = ${interest} ÷ ${(factor - 1).toFixed(4)} = $${principal}.`;
      } else if (subType === 2) {
        // Alloy / solution percentage mixture (conserve unchanged component!)
        const pairs = [
          [20, 50],
          [25, 40],
          [40, 60],
          [10, 25],
          [20, 60],
          [25, 50],
          [10, 40],
        ];
        const [p1, p2] = pairs[seq % pairs.length];
        const M = ((seq % 23) + 2) * 20; // 40..480 kg -> 7*23 = 161 unique problems!
        const otherMass = (M * (100 - p1)) / 100;
        const newTotal = (otherMass * 100) / (100 - p2);
        const addMass = Math.round((newTotal - M) * 10) / 10;
        q = `An ${M} kg brass alloy contains ${p1}% copper and ${100 - p1}% zinc. How many kilograms of pure copper must be melted into it so the new alloy is ${p2}% copper?`;
        opts = uniqueOpts(`${addMass} kg`, [
          `${Math.round(((M * (p2 - p1)) / 100) * 10) / 10} kg`,
          `${addMass + 10} kg`,
          `${addMass + 20} kg`,
          `${Math.max(2, addMass - 8)} kg`,
          `${addMass * 2} kg`,
        ]);
        explain = `Zinc stays constant at ${100 - p1}% of ${M} = ${otherMass} kg. In the new alloy, ${otherMass} kg is ${100 - p2}%, so new total mass = ${otherMass} ÷ ${(100 - p2) / 100} = ${newTotal} kg. Pure copper added = ${newTotal} − ${M} = ${addMass} kg.`;
      } else {
        // Two items sold at same selling price: one +p%, one -p% -> net loss in dollars!
        const p = [10, 20, 25][seq % 3];
        const unitS = p === 10 ? 99 : p === 20 ? 96 : 375;
        const mult = (seq % 19) + 2;
        const sellEach = unitS * mult * (p === 25 ? 1 : 2);
        const cost1 = Math.round((sellEach * 100) / (100 + p));
        const cost2 = Math.round((sellEach * 100) / (100 - p));
        const loss = cost1 + cost2 - 2 * sellEach;
        q = `A dealer sells two items for $${sellEach} each. On the first item he makes a ${p}% profit, and on the second he suffers a ${p}% loss. Find his overall net loss in dollars.`;
        opts = uniqueOpts(`$${loss} loss`, [
          `$0 (break-even)`,
          `$${loss * 2} loss`,
          `$${loss + 20} loss`,
          `$${Math.round((sellEach * p) / 100)} loss`,
          `$${loss + 40} loss`,
        ]);
        explain = `Cost₁ = ${sellEach} ÷ ${(100 + p) / 100} = $${cost1}; Cost₂ = ${sellEach} ÷ ${(100 - p) / 100} = $${cost2}. Total cost = $${cost1 + cost2} vs total sales = $${2 * sellEach} ⇒ $${loss} loss.`;
      }
      break;
    }

    // 11. Area of triangles and rectangles (multi-step perimeter->rect->triangle, ΔDMN inside rect, cross-roads, sum/product diff)
    default: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Perimeter + relation -> rectangle area -> triangle with same area & height H -> find base!
        const w = (seq % 7) + 6;
        const k = (seq % 2) + 2;
        const add = ((seq + 1) % 4) + 2;
        const l = k * w + add;
        const perim = 2 * (l + w);
        const rectArea = l * w;
        // Make triangle height = w (or l/2 if even) so base = 2*l cleanly!
        const h = w;
        const triBase = 2 * l;
        q = `A rectangle's length is ${add} cm more than ${k === 2 ? 'twice' : 'three times'} its width, and its perimeter is ${perim} cm. A triangle has the SAME area as this rectangle and a perpendicular height of ${h} cm. Find the base of the triangle.`;
        opts = uniqueOpts(`${triBase} cm`, [
          `${l} cm`,
          `${rectArea} cm`,
          `${triBase + 4} cm`,
          `${Math.max(4, triBase - w)} cm`,
        ]);
        explain = `2(${k}w + ${add} + w) = ${perim} ⇒ w = ${w} cm, l = ${l} cm, Area = ${rectArea} cm². For the triangle, ½ × b × ${h} = ${rectArea} ⇒ b = ${triBase} cm.`;
      } else if (subType === 1) {
        // Triangle DMN inside rectangle ABCD: M on AB, N on BC
        const w = ((seq % 6) + 7) * 2; // 14..24
        const h = ((seq + 2) % 5) + 8; // 8..12
        const am = Math.floor(w / 2); // or offset split
        const bn = Math.floor(h / 2);
        const mb = w - am;
        const nc = h - bn;
        // Ensure integer areas: make am, mb, bn, nc even or w*h even
        const aDAM = (am * h) / 2;
        const aMBN = (mb * bn) / 2;
        const aNCD = (w * nc) / 2;
        const rectA = w * h;
        const dmn = rectA - (aDAM + aMBN + aNCD);
        q = `Rectangle ABCD has AB = ${w} cm and BC = ${h} cm. Point M lies on AB with AM = ${am} cm, and point N lies on BC with BN = ${bn} cm. Find the exact area of triangle DMN.`;
        opts = uniqueOpts(`${dmn} cm²`, [
          `${rectA / 2} cm²`,
          `${aDAM + aMBN + aNCD} cm²`,
          `${dmn + am} cm²`,
          `${dmn + 12} cm²`,
          `${Math.max(4, dmn - 8)} cm²`,
        ]);
        explain = `Rectangle = ${rectA} cm². Subtract the three corner right triangles: ΔDAM = ${aDAM}, ΔMBN = ${aMBN}, ΔNCD = ${aNCD}. Area(ΔDMN) = ${rectA} − ${aDAM + aMBN + aNCD} = ${dmn} cm².`;
        diagram = { kind: 'rect', w, h, unit: 'cm' };
      } else if (subType === 2) {
        // Cross-roads through rectangular park + remaining grass area
        const w = (seq % 9) + 18;
        const h = ((seq * 2) % 7) + 12;
        const d = (seq % 3) + 2; // path width 2..4
        const remArea = (w - d) * (h - d);
        const pathArea = w * h - remArea;
        if (section === 'test') {
          q = `A rectangular park measures ${w} m by ${h} m. Two straight paths, each ${d} m wide, run parallel to the sides and cross at right angles through the middle. Find the area of the remaining grass sections.`;
          opts = uniqueOpts(`${remArea} m²`, [
            `${remArea - d * d} m²`,
            `${pathArea} m²`,
            `${remArea + d * d} m²`,
            `${remArea + 2 * d} m²`,
            `${Math.max(10, remArea - 2 * d)} m²`,
          ]);
          explain = `Total = ${w * h} m². Path area = ${d}×${w} + ${d}×${h} − ${d}² = ${pathArea} m² (subtracting the central ${d}×${d} overlap once). Remaining grass = ${remArea} m².`;
        } else {
          const costPerM2 = (seq % 4) + 5;
          q = `A ${w} m by ${h} m rectangular courtyard has two perpendicular ${d} m wide walkways crossing through its centre. Paving the walkways costs $${costPerM2} per m². Find the total paving cost.`;
          opts = uniqueOpts(`$${pathArea * costPerM2}`, [
            `$${(pathArea + d * d) * costPerM2}`,
            `$${(pathArea - d * d) * costPerM2}`,
            `$${remArea * costPerM2}`,
            `$${(pathArea + 2 * d) * costPerM2}`,
            `$${Math.max(20, (pathArea - 2 * d) * costPerM2)}`,
          ]);
          explain = `Walkway area = ${d}(${w}) + ${d}(${h}) − ${d}² = ${pathArea} m² (do not double-count the ${d}×${d} intersection). Total cost = ${pathArea} × $${costPerM2} = $${pathArea * costPerM2}.`;
        }
        diagram = { kind: 'rect', w, h, unit: 'm' };
      } else {
        // L-shape + cost/triangle cut or rectangle with known P and A -> diff between l and w
        const l = (seq % 8) + 13; // 13..20
        const w = Math.max(5, l - ((seq % 5) + 3)); // 5..15
        const perim = 2 * (l + w);
        const area = l * w;
        const diff = l - w;
        q = `A rectangular plot has a perimeter of ${perim} m and an area of ${area} m². Find the positive difference between its length and width.`;
        opts = uniqueOpts(`${diff} m`, [
          `${diff + 2} m`,
          `${Math.max(1, diff - 2)} m`,
          `${w} m`,
          `${l} m`,
        ]);
        explain = `l + w = ${perim / 2} and l × w = ${area}. Testing factor pairs of ${area} gives l = ${l} m and w = ${w} m, so difference = ${diff} m.`;
      }
      break;
    }
  }

  return {
    topic,
    difficulty,
    q,
    opts,
    answer: 0,
    explain,
    diagram,
  };
}

export function generateMathTestExtras(existingQuestions: QuestionItem[]): QuestionItem[] {
  const seen = new Set(
    existingQuestions.map((item) => (typeof item.q === 'string' ? item.q.trim() : item.q.en.trim()))
  );
  const needed = Math.max(0, 500 - existingQuestions.length);
  const out: QuestionItem[] = [];
  const topicCounts = new Array(G7_MATH_TOPICS.length).fill(0);
  let idCounter = 133;

  for (let i = 0; out.length < needed && i < 12000; i++) {
    const topicIndex = i % G7_MATH_TOPICS.length;
    const k = topicCounts[topicIndex]++;
    const built = buildMathProblem(topicIndex, k, 'test');
    const stem = (typeof built.q === 'string' ? built.q : built.q.en).trim();
    if (seen.has(stem)) continue;
    seen.add(stem);
    out.push({
      id: `m_t_${idCounter++}`,
      ...built,
    });
  }
  return out;
}

export function generateMathExamBank(testQuestions: QuestionItem[]): QuestionItem[] {
  const seen = new Set(
    testQuestions.map((item) => (typeof item.q === 'string' ? item.q.trim() : item.q.en.trim()))
  );
  const out: QuestionItem[] = [];
  const topicCounts = new Array(G7_MATH_TOPICS.length).fill(0);
  let idCounter = 1;

  for (let i = 0; out.length < 500 && i < 12000; i++) {
    const topicIndex = i % G7_MATH_TOPICS.length;
    const k = topicCounts[topicIndex]++;
    const built = buildMathProblem(topicIndex, k, 'exam');
    const stem = (typeof built.q === 'string' ? built.q : built.q.en).trim();
    if (seen.has(stem)) continue;
    seen.add(stem);
    out.push({
      id: `m_e_${idCounter++}`,
      ...built,
    });
  }
  return out;
}
