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
    // 1. Powers (time-taking multi-step index laws & base conversions, clean follow-ups)
    case 0: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // 4^(x + a) × 2^(x - b) = 2^target (or base 3), find 2x + 1
        const xVal = ((seq * 2) % 9) + 3;
        const a = (seq % 5) + 1;
        const b = ((seq + 1) % 4) + 1;
        const target = 3 * xVal + 2 * a - b;
        const exprTarget = 2 * xVal + 1;
        if (section === 'test') {
          q = `Solve 4^(x + ${a}) × 2^(x − ${b}) = 2^${target}, and hence find the value of 2x + 1.`;
          opts = uniqueOpts(`${exprTarget}`, [
            `${xVal}`,
            `${exprTarget + 2}`,
            `${exprTarget - 2}`,
            `${exprTarget + 4}`,
          ]);
          explain = `Convert to base 2: 2^(2x + ${2 * a}) × 2^(x − ${b}) = 2^(3x + ${2 * a - b}) = 2^${target} ⇒ x = ${xVal}, so 2x + 1 = ${exprTarget}.`;
        } else {
          q = `Given 9^(x + ${a}) × 3^(x − ${b}) = 3^${target}, find the value of 2x + 1.`;
          opts = uniqueOpts(`${exprTarget}`, [
            `${xVal}`,
            `${exprTarget + 2}`,
            `${exprTarget - 2}`,
            `${exprTarget + 4}`,
          ]);
          explain = `Convert to base 3: 3^(2x + ${2 * a}) × 3^(x − ${b}) = 3^(3x + ${2 * a - b}) = 3^${target} ⇒ x = ${xVal}, so 2x + 1 = ${exprTarget}.`;
        }
      } else if (subType === 1) {
        // ((c1 a^p b^q)^2 × (c2 a^r b^s)) ÷ (c1*c2 a^u b^v) -> clean integer coeff c1
        const c1 = (seq % 4) + 2; // 2..5
        const c2 = ((seq + 1) % 3) + 2; // 2..4
        const p = (seq % 4) + 2;
        const qExp = ((seq + 1) % 3) + 2;
        const r = ((seq + 2) % 3) + 1;
        const s = (seq % 4) + 2;
        const u = p + r + 1;
        const v = qExp + 1;
        const resA = 2 * p + r - u;
        const resB = 2 * qExp + s - v;
        const div = c1 * c2;
        const ans = `${c1}a^${resA}b^${resB}`;
        q = `Simplify completely: ((${c1}a^${p}b^${qExp})² × ${c2}a^${r}b^${s}) ÷ (${div}a^${u}b^${v}).`;
        opts = uniqueOpts(ans, [
          `${c1 * c1 * c2}a^${resA}b^${resB}`,
          `${c1}a^${resA + 1}b^${resB}`,
          `${c1}a^${resA}b^${resB + 2}`,
          `${c2}a^${resA}b^${resB}`,
        ]);
        explain = `Numerator = ${c1 * c1}a^${2 * p}b^${2 * qExp} × ${c2}a^${r}b^${s} = ${c1 * c1 * c2}a^${2 * p + r}b^${2 * qExp + s}. Dividing by ${div}a^${u}b^${v} gives ${ans}.`;
      } else if (subType === 2) {
        // (p/q)^-2 + (m/n)^-1 - k^0 as exact fraction
        const p = (seq % 3) + 2; // 2..4
        const qn = p + ((seq % 2) + 1);
        const m = ((seq + 1) % 4) + 2;
        const n = m + ((seq % 3) + 2);
        const a1 = qn * qn;
        const b1 = p * p;
        const num = a1 * m + n * b1 - b1 * m;
        const den = b1 * m;
        const ans = fmtFrac(num, den);
        const baseZero = seq + 5;
        q = `Evaluate (${p}/${qn})^−2 + (${m}/${n})^−1 − (${baseZero})^0 as an exact fraction in simplest form.`;
        opts = uniqueOpts(ans, [
          fmtFrac(num + b1 * m, den),
          fmtFrac(num - b1 * m, den),
          fmtFrac(a1 * m + n * b1, den),
          fmtFrac(num + 1, den),
        ]);
        explain = `(${p}/${qn})^−2 = ${a1}/${b1}, (${m}/${n})^−1 = ${n}/${m}, and ${baseZero}^0 = 1. Over common denominator ${den}: ${ans}.`;
      } else {
        // Two clean exponent equations: 4^(x + a) = 2^(3x - b) and 9^(y + c) = 3^(y + d), find x + y (or x*y)
        const xVal = (seq % 7) + 3;
        const a = (seq % 4) + 2;
        const b = xVal - 2 * a;
        const yVal = ((seq + 2) % 6) + 4;
        const c = (seq % 3) + 1;
        const d = yVal + 2 * c;
        const ansVal = section === 'test' ? xVal + yVal : xVal * yVal;
        q =
          section === 'test'
            ? `Given that 4^(x + ${a}) = 2^(3x ${fmtTermSign(-b)}) and 9^(y + ${c}) = 3^(y + ${d}), find the value of x + y.`
            : `Given that 4^(x + ${a}) = 2^(3x ${fmtTermSign(-b)}) and 9^(y + ${c}) = 3^(y + ${d}), find the value of x × y.`;
        opts = uniqueOpts(`${ansVal}`, [
          `${ansVal + 2}`,
          `${Math.max(1, ansVal - 2)}`,
          `${ansVal + 4}`,
          `${xVal * 2 + yVal}`,
        ]);
        explain = `From 2^(2x + ${2 * a}) = 2^(3x ${fmtTermSign(-b)}), x = ${xVal}. From 3^(2y + ${2 * c}) = 3^(y + ${d}), y = ${yVal}. Therefore ${section === 'test' ? `${xVal} + ${yVal}` : `${xVal} × ${yVal}`} = ${ansVal}.`;
      }
      break;
    }

    // 2. Standard form
    case 1: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // ((a × 10^p) × (b × 10^q)) ÷ (c × 10^r)
        const a = [2.4, 3.6, 4.8, 5.4, 6.4, 7.2][seq % 6];
        const b = [5, 2.5, 4, 7.5][seq % 4];
        const c = [8, 6, 4, 9][seq % 4];
        const p = (seq % 6) + 3;
        const qExp = -((seq % 4) + 2);
        const r = -(((seq + 1) % 5) + 2);
        const rawMant = Math.round(((a * b) / c) * 1000) / 1000;
        let finalMant = rawMant;
        let finalExp = p + qExp - r;
        while (finalMant >= 10) {
          finalMant = Math.round((finalMant / 10) * 1000) / 1000;
          finalExp += 1;
        }
        while (finalMant < 1) {
          finalMant = Math.round(finalMant * 10 * 1000) / 1000;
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
        // (A × 10^p) + (B × 10^(p-1)) - (C × 10^(p-1))
        const aCoef = ((seq % 7) + 2) + ((seq % 3) * 0.2);
        const bCoef = ((seq % 6) + 3) * 0.8;
        const cCoef = ((seq % 4) + 1) * 0.5;
        const p = (seq % 6) + 4;
        const combined = Math.round((aCoef + bCoef / 10 - cCoef / 10) * 100) / 100;
        let ansMant = combined;
        let ansExp = p;
        while (ansMant >= 10) {
          ansMant = Math.round((ansMant / 10) * 1000) / 1000;
          ansExp += 1;
        }
        q = `Evaluate (${Math.round(aCoef * 10) / 10} × 10^${p}) + (${Math.round(bCoef * 10) / 10} × 10^${p - 1}) − (${Math.round(cCoef * 10) / 10} × 10^${p - 1}) and express your answer in standard form.`;
        opts = uniqueOpts(`${ansMant} × 10^${ansExp}`, [
          `${ansMant} × 10^${ansExp - 1}`,
          `${ansMant} × 10^${ansExp + 1}`,
          `${Math.round((ansMant + 0.4) * 100) / 100} × 10^${ansExp}`,
          `${Math.round((ansMant + 1.1) * 100) / 100} × 10^${ansExp}`,
        ]);
        explain = `Convert to 10^${p}: (${Math.round(aCoef * 10) / 10} + ${Math.round(bCoef) / 10} − ${Math.round(cCoef) / 10}) × 10^${p} = ${combined} × 10^${p} = ${ansMant} × 10^${ansExp}.`;
      } else if (subType === 2) {
        // ((A × 10^p) + (B × 10^(p-1))) ÷ (d × 10^q)
        const d = [2, 4, 5][seq % 3];
        const sumMant = [2.4, 3.6, 4.8, 6.0, 7.2, 8.4][seq % 6];
        const bVal = ((seq % 4) + 2) * 2; // 4, 6, 8, or 2*something -> B/10 = 0.2..0.8
        const bTen = bVal / 10;
        const aPart = Math.round((sumMant - bTen) * 10) / 10;
        const p = (seq % 5) + 4;
        const qExp = -((seq % 3) + 2);
        let ansMant = Math.round((sumMant / d) * 1000) / 1000;
        let ansExp = p - qExp;
        while (ansMant < 1) {
          ansMant = Math.round(ansMant * 10 * 1000) / 1000;
          ansExp -= 1;
        }
        q = `Work out ((${aPart} × 10^${p}) + (${bVal} × 10^${p - 1})) ÷ (${d} × 10^${fmtSignNum(qExp)}) in standard form.`;
        opts = uniqueOpts(`${ansMant} × 10^${ansExp}`, [
          `${ansMant} × 10^${ansExp - 1}`,
          `${ansMant} × 10^${ansExp + 1}`,
          `${ansMant} × 10^${p + qExp}`,
          `${Math.round((ansMant + 0.5) * 100) / 100} × 10^${ansExp}`,
        ]);
        explain = `Numerator = (${aPart} + ${bTen}) × 10^${p} = ${sumMant} × 10^${p}. Dividing by ${d} × 10^${fmtSignNum(qExp)} gives ${ansMant} × 10^${ansExp}.`;
      } else {
        // Clean 2-step mass/count word problem
        const massOne = [1.5, 2.5, 3.2, 4.5, 6.4][seq % 5];
        const expOne = -((seq % 4) + 6); // 10^-6..-9 g
        const totalKg = [3, 4.5, 6, 9, 12][((seq * 2) + 1) % 5];
        // Need clean division: totalG = totalKg * 1000 -> totalKg / massOne
        const mult = [1.5, 3, 4.5, 6, 9, 12][seq % 6];
        const mOne = [1.5, 2, 2.5, 3, 4][seq % 5];
        const totKg = mOne * mult;
        const totG = totKg * 1000;
        let mant = Math.round((totG / mOne) * 1000) / 1000; // = mult * 1000
        let ansExp = -expOne;
        while (mant >= 10) {
          mant = Math.round((mant / 10) * 1000) / 1000;
          ansExp += 1;
        }
        q = `Each tiny grain has a mass of ${mOne} × 10^${fmtSignNum(expOne)} g. How many grains are needed for a total mass of ${totKg} kg? (Give your answer in standard form)`;
        opts = uniqueOpts(`${mant} × 10^${ansExp}`, [
          `${mant} × 10^${ansExp - 3}`,
          `${mant} × 10^${ansExp + 1}`,
          `${mant} × 10^${ansExp - 1}`,
          `${Math.round((mant + 1) * 100) / 100} × 10^${ansExp}`,
        ]);
        explain = `${totKg} kg = ${totG} g = ${totG / 1000} × 10^3 g. Dividing by ${mOne} × 10^${fmtSignNum(expOne)} g gives ${mant} × 10^${ansExp}.`;
      }
      break;
    }

    // 3. Linear equations
    case 2: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // a(bx - c) - d(x + e) = gx + h -> find x
        const xVal = ((seq * 2) % 9) + 2;
        const a = (seq % 4) + 2;
        const b = ((seq + 1) % 3) + 2;
        const c = (seq % 5) + 1;
        const d = ((seq + 2) % 3) + 2;
        const e = (seq % 4) + 1;
        const g = (seq % 2) + 1;
        const lhsCoeff = a * b - d;
        const lhsConst = -a * c - d * e;
        const finalG = lhsCoeff === g ? g + 2 : g;
        const rhsConst = (lhsCoeff - finalG) * xVal + lhsConst;
        q = `Solve for x: ${a}(${b}x − ${c}) − ${d}(x + ${e}) = ${finalG === 1 ? '' : finalG}x ${fmtTermSign(rhsConst)}.`;
        opts = uniqueOpts(`x = ${xVal}`, [
          `x = ${xVal + 2}`,
          `x = ${xVal - 1}`,
          `x = ${xVal + 3}`,
          `x = ${-xVal}`,
        ]);
        explain = `Expand: ${a * b}x − ${a * c} − ${d}x − ${d * e} = ${finalG === 1 ? '' : finalG}x ${fmtTermSign(rhsConst)} ⇒ ${lhsCoeff}x ${fmtTermSign(lhsConst)} = ${finalG === 1 ? '' : finalG}x ${fmtTermSign(rhsConst)} ⇒ x = ${xVal}.`;
      } else if (subType === 1) {
        // 2-fraction linear equation with LCM 6, 12, or 15
        const pairs = [
          [2, 3, 6],
          [3, 4, 12],
          [3, 5, 15],
          [4, 5, 20],
        ];
        const [d1, d2, lcm] = pairs[seq % pairs.length];
        const xVal = (seq % 8) + 2;
        const m1 = (seq % 4) + 3; // quotient 1
        const m2 = (seq % 3) + 1; // quotient 2
        const c1 = (seq % 2) + 2; // 2 or 3
        const c2 = 1;
        const s1 = m1 * d1 - c1 * xVal;
        const s2 = m2 * d2 - c2 * xVal;
        const rhs = m1 - m2;
        q = `Solve for x: (${c1}x ${fmtTermSign(s1)})/${d1} − (x ${fmtTermSign(s2)})/${d2} = ${rhs}.`;
        opts = uniqueOpts(`x = ${xVal}`, [
          `x = ${xVal + 2}`,
          `x = ${Math.max(1, xVal - 2)}`,
          `x = ${xVal + 3}`,
          `x = ${xVal + 1}`,
        ]);
        explain = `Multiply through by LCM ${lcm}: ${lcm / d1}(${c1}x ${fmtTermSign(s1)}) − ${lcm / d2}(x ${fmtTermSign(s2)}) = ${rhs * lcm}. Collecting like terms gives x = ${xVal}.`;
      } else if (subType === 2) {
        // Cross-multiplication rational linear equation: (ax + b)/(cx - d) = p/q
        const xVal = (seq % 9) + 3;
        const p = (seq % 4) + 3;
        const qDen = p + ((seq % 2) + 1);
        const mult = (seq % 3) + 2;
        const a = (seq % 3) + 2;
        const cReal = ((seq + 1) % 3) + 2;
        const dShift = cReal * xVal - mult * qDen;
        const bShift = mult * p - a * xVal;
        q = `Solve for x: (${a}x ${fmtTermSign(bShift)}) / (${cReal}x ${fmtTermSign(-dShift)}) = ${p}/${qDen}.`;
        opts = uniqueOpts(`x = ${xVal}`, [
          `x = ${xVal + 2}`,
          `x = ${xVal - 2}`,
          `x = ${xVal + 4}`,
          `x = ${xVal + 1}`,
        ]);
        explain = `Cross-multiply: ${qDen}(${a}x ${fmtTermSign(bShift)}) = ${p}(${cReal}x ${fmtTermSign(-dShift)}). Expanding and collecting x terms gives x = ${xVal}.`;
      } else {
        // Classic Age multi-step word problem
        const kPast = (seq % 4) + 2;
        const mFuture = ((seq + 1) % 5) + 4;
        const bPastClean = kPast + mFuture;
        const bPresent = bPastClean + kPast;
        const aPresent = 3 * bPastClean + kPast;
        const ans = section === 'test' ? bPresent : aPresent;
        q =
          section === 'test'
            ? `${kPast} years ago, a mother was 3 times as old as her daughter. In ${mFuture} years' time, she will be twice as old as her daughter. Find the daughter's present age.`
            : `${kPast} years ago, an uncle was 3 times as old as his nephew. In ${mFuture} years' time, he will be twice as old as his nephew. Find the uncle's present age.`;
        opts = uniqueOpts(`${ans} years`, [
          `${ans + 4} years`,
          `${Math.max(4, ans - 4)} years`,
          `${ans + 6} years`,
          `${ans + 2} years`,
        ]);
        explain = `Let younger person's age ${kPast} years ago be x, so older was 3x. In ${mFuture} years (${kPast + mFuture} years later): 3x + ${kPast + mFuture} = 2(x + ${kPast + mFuture}) ⇒ x = ${bPastClean}. Present ages are ${aPresent} and ${bPresent}.`;
      }
      break;
    }

    // 4. Expanding brackets
    case 3: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // (ax + b)(cx - d) - (x + e)(x - f)
        const a = (seq % 3) + 2;
        const b = ((seq + 1) % 4) + 1;
        const c = (seq % 2) + 2;
        const d = ((seq + 2) % 4) + 2;
        const e = (seq % 4) + 1;
        const f = ((seq + 1) % 5) + 2;
        const x2 = a * c - 1;
        const x1 = b * c - a * d - (e - f);
        const x0 = -b * d + e * f;
        const ans = fmtPolyQuad(x2, x1, x0);
        q = `Expand and simplify completely: (${a}x + ${b})(${c}x − ${d}) − (x + ${e})(x − ${f})`;
        opts = uniqueOpts(ans, [
          fmtPolyQuad(x2, b * c - a * d + (e - f), -b * d - e * f),
          fmtPolyQuad(x2, x1, -b * d - e * f),
          fmtPolyQuad(a * c + 1, x1, x0),
          fmtPolyQuad(x2, x1 + 2, x0),
        ]);
        explain = `(${fmtPolyQuad(a * c, b * c - a * d, -b * d)}) − (${fmtPolyQuad(1, e - f, -e * f)}) = ${ans}.`;
      } else if (subType === 1) {
        // m(ax + b)^2 - (x - d)^2
        const m = (seq % 3) + 2;
        const a = (seq % 2) + 2;
        const b = ((seq + 1) % 4) + 1;
        const d = ((seq + 2) % 5) + 2;
        const x2 = m * a * a - 1;
        const x1 = 2 * m * a * b + 2 * d;
        const x0 = m * b * b - d * d;
        const ans = fmtPolyQuad(x2, x1, x0);
        q = `Expand and simplify completely: ${m}(${a}x + ${b})² − (x − ${d})²`;
        opts = uniqueOpts(ans, [
          fmtPolyQuad(x2, 2 * m * a * b - 2 * d, x0),
          fmtPolyQuad(x2, x1, m * b * b + d * d),
          fmtPolyQuad(m * a * a + 1, x1, x0),
          fmtPolyQuad(x2, x1 + 4, x0),
        ]);
        explain = `Expand ${m}(${a * a}x² + ${2 * a * b}x + ${b * b}) − (x² − ${2 * d}x + ${d * d}) and distribute the minus sign to get ${ans}.`;
      } else if (subType === 2) {
        // ax(bx^2 - cx + d) - e(x^3 + fx^2 - gx)
        const a = (seq % 3) + 2;
        const b = ((seq + 1) % 2) + 2;
        const c = (seq % 4) + 2;
        const d = ((seq + 2) % 4) + 1;
        const e = (seq % 3) + 2;
        const f = ((seq + 1) % 3) + 1;
        const g = (seq % 4) + 2;
        const k3 = a * b - e;
        const k2 = -a * c - e * f;
        const k1 = a * d + e * g;
        const ans = fmtPolyCubic(k3, k2, k1, 0);
        q = `Expand and simplify: ${a}x(${b}x² − ${c}x + ${d}) − ${e}(x³ + ${f}x² − ${g}x)`;
        opts = uniqueOpts(ans, [
          fmtPolyCubic(k3, -a * c + e * f, a * d - e * g, 0),
          fmtPolyCubic(k3, k2, a * d - e * g, 0),
          fmtPolyCubic(a * b + e, k2, k1, 0),
          fmtPolyCubic(k3, k2 + 2, k1, 0),
        ]);
        explain = `Expand both brackets: (${a * b}x³ − ${a * c}x² + ${a * d}x) − (${e}x³ + ${e * f}x² − ${e * g}x) = ${ans}.`;
      } else {
        // Geometric hall minus stage
        const a = (seq % 3) + 3;
        const b = ((seq + 1) % 4) + 2;
        const c = (seq % 2) + 2;
        const d = ((seq + 2) % 4) + 3;
        const f = ((seq + 1) % 3) + 1;
        const x2 = a * c - 2;
        const x1 = a * d + b * c - (2 * f - 1);
        const x0 = b * d + f;
        const ans = fmtPolyQuad(x2, x1, x0);
        q = `A rectangular hall measures (${a}x + ${b}) m by (${c}x + ${d}) m. Inside it is a stage measuring (x + ${f}) m by (2x − 1) m. Express the remaining floor area in simplified expanded form.`;
        opts = uniqueOpts(`${ans} m²`, [
          `${fmtPolyQuad(x2, a * d + b * c + (2 * f - 1), b * d - f)} m²`,
          `${fmtPolyQuad(x2, x1, b * d - f)} m²`,
          `${fmtPolyQuad(a * c + 2, x1, x0)} m²`,
          `${fmtPolyQuad(x2, x1 + 2, x0)} m²`,
        ]);
        explain = `Hall = ${fmtPolyQuad(a * c, a * d + b * c, b * d)}. Stage = ${fmtPolyQuad(2, 2 * f - 1, -f)}. Subtracting gives ${ans} m².`;
      }
      break;
    }

    // 5. Area and circumference of a circle
    case 4: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        if (section === 'test') {
          const r = (seq % 12) + 4;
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
          // Bicycle wheel revolutions -> metres
          const d = ((seq % 7) + 2) * 14; // 28, 42, ..., 112 cm
          const c = (22 * d) / 7;
          const revs = ((seq * 3) % 5 + 2) * 25; // 50, 75, 100, 125, 150
          const distM = (c * revs) / 100;
          q = `A circular wheel has a diameter of ${d} cm. Using π ≈ 22/7, how far in METRES does the wheel travel in ${revs} full revolutions?`;
          opts = uniqueOpts(`${distM} m`, [
            `${distM * 2} m`,
            `${distM / 2} m`,
            `${distM * 10} m`,
            `${distM + 22} m`,
          ]);
          explain = `Circumference = (22/7) × ${d} = ${c} cm. Total distance = ${revs} × ${c} = ${c * revs} cm = ${distM} m.`;
          diagram = { kind: 'circle', mode: 'd', valueLabel: `d = ${d} cm` };
        }
      } else if (subType === 1) {
        // Annulus (ring) area between concentric circles
        const rIn = (seq % 9) + 4;
        const rOut = rIn + ((seq % 6) + 3);
        const diffSq = rOut * rOut - rIn * rIn;
        q = `Two concentric circles have radii ${rOut} cm and ${rIn} cm. Find the exact area of the ring (annulus) between them in terms of π.`;
        opts = uniqueOpts(`${diffSq}π cm²`, [
          `${(rOut - rIn) * (rOut - rIn)}π cm²`,
          `${rOut * rOut + rIn * rIn}π cm²`,
          `${2 * (rOut - rIn)}π cm²`,
          `${diffSq + 10}π cm²`,
        ]);
        explain = `Ring area = π(${rOut}² − ${rIn}²) = π(${rOut * rOut} − ${rIn * rIn}) = ${diffSq}π cm².`;
      } else if (subType === 2) {
        // Reverse sector: given sector area = A*pi, find sector total perimeter!
        const angles = [60, 90, 120, 45];
        const ang = angles[seq % angles.length];
        const mult = 360 / ang;
        const r = mult * ((seq % 5) + 2);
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
        // Stadium (rectangle + 2 semicircles) area or concentric track difference
        if (section === 'test') {
          const straight = ((seq % 8) + 5) * 10; // 50..120
          const r = ((seq % 4) + 1) * 7; // 7, 14, 21, 28
          const d = 2 * r;
          const rectA = straight * d;
          const circA = 22 * r * (r / 7);
          const totalA = rectA + circA;
          q = `A sports track encloses a ${straight} m × ${d} m rectangle with a semicircle attached to each ${d} m end. Using π ≈ 22/7, find the total area.`;
          opts = uniqueOpts(`${totalA} m²`, [
            `${rectA} m²`,
            `${rectA + 2 * circA} m²`,
            `${totalA + circA} m²`,
            `${rectA + Math.round(circA / 2)} m²`,
          ]);
          explain = `Rectangle = ${straight} × ${d} = ${rectA} m². Two semicircles form one circle of radius ${r} m: (22/7)×${r}² = ${circA} m². Total = ${totalA} m².`;
          diagram = { kind: 'stadium', straight, d };
        } else {
          const rIn = ((seq % 7) + 2) * 7;
          const trackW = (((seq * 3) % 5) + 1) * 7;
          const rOut = rIn + trackW;
          const cIn = 44 * (rIn / 7);
          const cOut = 44 * (rOut / 7);
          const laps = (seq % 8) + 4;
          const ans = laps * (cOut - cIn);
          q = `Two concentric circular tracks have radii ${rIn} m and ${rOut} m. Both runners complete ${laps} laps. Using π ≈ 22/7, how many MORE metres does the outer-lane runner travel?`;
          opts = uniqueOpts(`${ans} m`, [
            `${ans + 44} m`,
            `${Math.max(22, ans - 44)} m`,
            `${cOut - cIn} m`,
            `${ans * 2} m`,
          ]);
          explain = `Outer circumference = ${cOut} m, inner = ${cIn} m (difference = ${cOut - cIn} m per lap). Over ${laps} laps: ${laps} × ${cOut - cIn} = ${ans} m.`;
        }
      }
      break;
    }

    // 6. Sequences (simple) (clean linear nth-term problems, NO Gauss series sums)
    case 5: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Given p-th term and q-th term, find N-th term
        const d = ((seq % 6) + 3) * (seq % 2 === 0 ? 1 : -1);
        const t1 = seq % 2 === 0 ? (seq % 9) + 2 : 95 + ((seq * 3) % 30);
        const p = (seq % 4) + 3;
        const qPos = p + ((seq % 5) + 4);
        const tp = t1 + (p - 1) * d;
        const tq = t1 + (qPos - 1) * d;
        const nTarget = qPos + ((seq % 7) + 6);
        const tn = t1 + (nTarget - 1) * d;
        q = `In a linear sequence, the ${p}th term is ${tp} and the ${qPos}th term is ${tq}. Find the ${nTarget}th term.`;
        opts = uniqueOpts(`${fmtSignNum(tn)}`, [
          `${fmtSignNum(tn + d)}`,
          `${fmtSignNum(tn - d)}`,
          `${fmtSignNum(tn + 2 * d)}`,
          `${fmtSignNum(t1)}`,
        ]);
        explain = `(${qPos} − ${p})d = ${tq} − (${tp}) = ${(qPos - p) * d} ⇒ d = ${d}. Then T₁ = ${t1}, so T_${nTarget} = ${t1} + ${nTarget - 1}×(${d}) = ${fmtSignNum(tn)}.`;
      } else if (subType === 1) {
        // Find term position OR count of terms below limit
        const d = (seq % 6) + 4;
        const a1 = (seq % 9) + 3;
        const n = (seq % 18) + 12;
        const targetVal = a1 + (n - 1) * d;
        q = `In the linear sequence ${a1}, ${a1 + d}, ${a1 + 2 * d}, ${a1 + 3 * d}, ..., which term position has the value ${targetVal}?`;
        opts = uniqueOpts(`${n}th term`, [
          `${n - 1}th term`,
          `${n + 1}th term`,
          `${n + 2}th term`,
          `${n - 2}th term`,
        ]);
        explain = `The nth term rule is ${d}n ${fmtTermSign(a1 - d)}. Setting ${d}n ${fmtTermSign(a1 - d)} = ${targetVal} gives ${d}n = ${targetVal - (a1 - d)} ⇒ n = ${n}.`;
      } else if (subType === 2) {
        // Two sequences: A_n = d1*n + c1 and B_n = d2*n + c2 -> find common term value where A_n = B_n
        const nEqual = (seq % 17) + 4;
        const d1 = (seq % 5) + 3;
        const d2 = d1 + ((seq % 4) + 2);
        const c1 = ((seq * 3) % 19) + 4;
        const commonVal = d1 * nEqual + c1;
        const c2 = commonVal - d2 * nEqual;
        q = `Two linear sequences have nth terms A_n = ${d1}n + ${c1} and B_n = ${d2}n ${fmtTermSign(c2)}. Find the common term value at the position n where A_n = B_n.`;
        opts = uniqueOpts(`${commonVal}`, [
          `${nEqual}`,
          `${commonVal + d1}`,
          `${commonVal + d2}`,
          `${Math.max(1, commonVal - d1)}`,
        ]);
        explain = `Set ${d1}n + ${c1} = ${d2}n ${fmtTermSign(c2)} ⇒ ${d2 - d1}n = ${(d2 - d1) * nEqual} ⇒ n = ${nEqual}. Substituting n = ${nEqual} gives ${commonVal}.`;
      } else {
        // Three consecutive algebraic terms -> find x, THEN find 10th term!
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
        const nTarget = (seq % 6) + 8;
        const tn = t1 + (nTarget - 1) * diff;
        q = `The first three terms of a linear sequence are (${c1}x + ${p}), (${c2}x + ${qShift}), and (${c3}x + ${r}). Find the ${nTarget}th term of this sequence.`;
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

    // 7. Linear graphs
    case 6: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Line through two points -> area of triangle with coordinate axes
        const m = ((seq % 4) + 2) * (seq % 2 === 0 ? 1 : -1);
        const xInt = ((seq % 5) + 2) * 2;
        const c = -m * xInt;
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
        // Parallel line -> find missing coordinate (x3, k)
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
        // Two points -> find x-intercept
        const m = ((seq % 4) + 2) * (seq % 2 === 0 ? 1 : -1);
        const xInt = ((seq % 7) + 2) * (seq % 3 === 0 ? -1 : 1);
        const c = -m * xInt;
        const x1 = (seq % 4) + 1;
        const x2 = x1 + ((seq % 3) + 2);
        const y1 = m * x1 + c;
        const y2 = m * x2 + c;
        q = `A straight line passes through (${x1}, ${fmtSignNum(y1)}) and (${x2}, ${fmtSignNum(y2)}). At what coordinates does it cross the x-axis?`;
        opts = uniqueOpts(`(${fmtSignNum(xInt)}, 0)`, [
          `(0, ${fmtSignNum(c)})`,
          `(${fmtSignNum(-xInt)}, 0)`,
          `(${fmtSignNum(xInt + 1)}, 0)`,
          `(0, ${fmtSignNum(xInt)})`,
        ]);
        explain = `Gradient m = ${m}, giving ${fmtLinear(m, c)}. Setting y = 0 gives ${m}x + (${c}) = 0 ⇒ x = ${xInt}, so (${xInt}, 0).`;
      } else {
        // Intersection of two lines -> coordinates (x0, y0)
        const xVal = ((seq % 6) + 2) * (seq % 2 === 0 ? 1 : -1);
        const yVal = ((seq + 2) % 5) + 2;
        const a = (seq % 3) + 2;
        const b = ((seq + 1) % 3) + 2;
        const p = a * xVal + b * yVal;
        const m = (seq % 3) + 2;
        const c = yVal - m * xVal;
        q = `Find the exact coordinates where the lines ${a}x + ${b}y = ${p} and ${fmtLinear(m, c)} intersect.`;
        opts = uniqueOpts(`(${fmtSignNum(xVal)}, ${yVal})`, [
          `(${yVal}, ${fmtSignNum(xVal)})`,
          `(${fmtSignNum(xVal + 1)}, ${yVal + m})`,
          `(${fmtSignNum(-xVal)}, ${yVal})`,
          `(${fmtSignNum(xVal)}, ${yVal + 2})`,
        ]);
        explain = `Substitute ${fmtLinear(m, c)} into ${a}x + ${b}y = ${p} to solve for x = ${xVal}, then y = ${yVal}. Intersection is (${xVal}, ${yVal}).`;
      }
      break;
    }

    // 8. Angles (Triangles and quadrilaterals)
    case 7: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // Exterior angle + algebraic interior angles -> find largest interior angle
        const xVal = (seq % 10) + 14;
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
        const extC = 180 - angC;
        const largest = Math.max(angA, angB, angC);
        const smallest = Math.min(angA, angB, angC);
        const fmtExpr = (coef: number, s: number) =>
          s === 0 ? `${coef}x` : s > 0 ? `${coef}x + ${s}` : `${coef}x − ${Math.abs(s)}`;
        q = `In triangle ABC, ∠A = (${fmtExpr(a, p)})°, ∠B = (${fmtExpr(b, qShift)})°, and the exterior angle at C measures ${extC}°. Find the LARGEST interior angle of ΔABC.`;
        opts = uniqueOpts(`${largest}°`, [
          `${smallest}°`,
          `${extC}°`,
          `${xVal}°`,
          `${largest + 6}°`,
          `${Math.max(10, largest - 8)}°`,
        ]);
        explain = `Exterior angle equals sum of opposite interiors: (${fmtExpr(a, p)}) + (${fmtExpr(b, qShift)}) = ${extC} ⇒ 5x + (${p + qShift}) = ${extC} ⇒ x = ${xVal}. Interior angles are ${angA}°, ${angB}°, and ${angC}°; largest = ${largest}°.`;
      } else if (subType === 1) {
        // Algebraic quadrilateral -> difference between largest & smallest angle
        const xVal = (seq % 11) + 20;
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
        if (section === 'test') {
          const angA = ((seq % 15) + 18) * 2;
          const sumBC = 180 - angA;
          const halfSum = sumBC / 2;
          const angBIC = 180 - halfSum;
          q = `In triangle ABC, ∠A = ${angA}°. The internal angle bisectors of ∠B and ∠C meet at point I. Find the obtuse angle ∠BIC.`;
          opts = uniqueOpts(`${angBIC}°`, [
            `${sumBC}°`,
            `${90 + angA}°`,
            `${angBIC - 12}°`,
            `${180 - angA}°`,
          ]);
          explain = `∠B + ∠C = 180° − ${angA}° = ${sumBC}°, so ½(∠B + ∠C) = ${halfSum}°. In ΔBIC, ∠BIC = 180° − ${halfSum}° = ${angBIC}°.`;
        } else {
          // Rhombus diagonal angle -> obtuse interior angle
          const halfA = (seq % 18) + 21; // 21..38 deg
          const angA = 2 * halfA;
          const ans = 180 - angA;
          q = `In rhombus ABCD, diagonal AC makes an angle of ${halfA}° with side AB. Find the obtuse interior angle ∠B.`;
          opts = uniqueOpts(`${ans}°`, [
            `${angA}°`,
            `${180 - halfA}°`,
            `${ans + 8}°`,
            `${halfA}°`,
          ]);
          explain = `Diagonals of a rhombus bisect interior angles, so ∠DAB = 2 × ${halfA}° = ${angA}°. Adjacent ∠B = 180° − ${angA}° = ${ans}°.`;
        }
      } else {
        // Kite with known equal opposite angles + ratio for remaining two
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
        const smallest = Math.min(adjEqual, smallKite);
        q = `In a kite, one pair of opposite angles are each ${adjEqual}°. The remaining two angles are in the ratio ${r1} : ${r2}. Find the SMALLEST angle of the kite.`;
        opts = uniqueOpts(`${smallest}°`, [
          `${largeKite}°`,
          `${adjEqual}°`,
          `${smallest + 8}°`,
          `${Math.max(4, smallest - 6)}°`,
          `${smallKite + r1}°`,
        ]);
        explain = `Remaining sum = 360° − 2(${adjEqual}°) = ${actualRem}°, giving ${smallKite}° and ${largeKite}°. The smallest angle is ${smallest}°.`;
      }
      break;
    }

    // 9. Changing subjects of a formula
    case 8: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        // T = k * √((ax + b)/c) -> x = (cT^2 - b*k^2)/(a*k^2)
        const a = (seq % 4) + 2;
        const b = ((seq + 1) % 5) + 2;
        const c = ((seq + 2) % 4) + 2;
        const k = (seq % 3) + 2;
        const k2 = k * k;
        q = `Make x the subject of the formula T = ${k}√((${a}x + ${b}) / ${c}).`;
        opts = uniqueOpts(`x = (${c}T² − ${b * k2}) / ${a * k2}`, [
          `x = (${c}T² + ${b * k2}) / ${a * k2}`,
          `x = (${c}T² − ${b * k}) / ${a * k}`,
          `x = (${c}T² − ${b}) / ${a * k2}`,
        ]);
        explain = `Divide by ${k} and square: T²/${k2} = (${a}x + ${b})/${c} ⇒ ${c}T² = ${a * k2}x + ${b * k2} ⇒ x = (${c}T² − ${b * k2}) / ${a * k2}.`;
      } else if (subType === 1) {
        // y = a / (bx + c) + d -> x = (a - c(y - d)) / (b(y - d)) = (a + cd - cy) / (by - bd)
        const a = (seq % 5) + 3;
        const b = ((seq + 1) % 4) + 2;
        const c = ((seq + 2) % 4) + 2;
        const d = (seq % 4) + 1;
        const numConst = a + c * d;
        const denConst = b * d;
        q = `Rearrange y = ${a} / (${b}x + ${c}) + ${d} to make x the subject.`;
        opts = uniqueOpts(`x = (${numConst} − ${c}y) / (${b}y − ${denConst})`, [
          `x = (${a} − ${c}y) / (${b}y − ${denConst})`,
          `x = (${numConst} + ${c}y) / (${b}y − ${denConst})`,
          `x = (${numConst} − ${c}y) / (${b}y + ${denConst})`,
        ]);
        explain = `y − ${d} = ${a}/(${b}x + ${c}) ⇒ ${b}x(y − ${d}) + ${c}(y − ${d}) = ${a} ⇒ ${b}x(y − ${d}) = ${numConst} − ${c}y ⇒ x = (${numConst} − ${c}y) / (${b}y − ${denConst}).`;
      } else if (subType === 2) {
        // Rational formula with x in num & den: P = (ax - b)/(cx + d)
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
        // E = a*m*v^2 + b*m*g -> make m the subject
        const a = (seq % 4) + 2;
        const b = ((seq + 1) % 5) + 2;
        q = `Make m the subject of the formula E = ${a}mv² + ${b}mgh.`;
        opts = uniqueOpts(`m = E / (${a}v² + ${b}gh)`, [
          `m = E / (${a}v² − ${b}gh)`,
          `m = (${a}v² + ${b}gh) / E`,
          `m = (E − ${b}gh) / (${a}v²)`,
        ]);
        explain = `Factorise m on the right-hand side: E = m(${a}v² + ${b}gh), then divide both sides by (${a}v² + ${b}gh).`;
      }
      break;
    }

    // 10. Percentages
    case 9: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        const disc = [10, 20, 25][seq % 3];
        const prof = [15, 20, 25, 40][((seq * 2) + 1) % 4];
        const bUnit = ((seq % 17) + 2) * 3;
        const unit = bUnit * 6;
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
        // Forward 2-year compound interest -> find interest earned
        const rate = [5, 10, 12, 15, 20][seq % 5];
        const principal = ((seq % 18) + 3) * 500; // $1,500 .. $10,000
        const factor = ((100 + rate) / 100) ** 2;
        const interest = Math.round(principal * (factor - 1));
        const finalAmt = principal + interest;
        q = `$${principal} is invested in an account at ${rate}% compound interest per year for 2 years. Find the total interest earned.`;
        opts = uniqueOpts(`$${interest}`, [
          `$${Math.round((principal * rate * 2) / 100)}`,
          `$${finalAmt}`,
          `$${interest + 50}`,
          `$${Math.max(20, interest - 50)}`,
        ]);
        explain = `After 2 years: $${principal} × ${(100 + rate) / 100}² = $${finalAmt}. Total interest = $${finalAmt} − $${principal} = $${interest}.`;
      } else if (subType === 2) {
        // Reverse percentage + second discount
        const inc = [10, 15, 20, 25][seq % 4];
        const disc = [10, 15, 20, 25][((seq * 3) + 1) % 4];
        const orig = ((seq % 20) + 4) * 20; // $80 .. $460
        const afterInc = Math.round(orig * (100 + inc) / 100);
        const afterDisc = Math.round(orig * (100 - disc) / 100);
        q = `After a ${inc}% price increase, an item costs $${afterInc}. If instead a ${disc}% discount had been applied to its original price, what would it cost?`;
        opts = uniqueOpts(`$${afterDisc}`, [
          `$${orig}`,
          `$${Math.round((afterInc * (100 - disc)) / 100)}`,
          `$${afterDisc + 12}`,
          `$${Math.max(10, afterDisc - 12)}`,
          `$${afterDisc + 20}`,
        ]);
        explain = `Original price = $${afterInc} ÷ ${(100 + inc) / 100} = $${orig}. With a ${disc}% discount: $${orig} × ${(100 - disc) / 100} = $${afterDisc}.`;
      } else {
        // Two items sold at same selling price: +p% and -p% -> net loss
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

    // 11. Area of triangles and rectangles
    default: {
      const subType = idx % 4;
      const seq = Math.floor(idx / 4) + 1;
      if (subType === 0) {
        const w = (seq % 7) + 6;
        const k = (seq % 2) + 2;
        const add = ((seq + 1) % 4) + 2;
        const l = k * w + add;
        const perim = 2 * (l + w);
        const rectArea = l * w;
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
        const w = ((seq % 6) + 7) * 2;
        const h = ((seq + 2) % 5) + 8;
        const am = Math.floor(w / 2);
        const bn = Math.floor(h / 2);
        const mb = w - am;
        const nc = h - bn;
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
        const w = (seq % 9) + 18;
        const h = ((seq * 2) % 7) + 12;
        const d = (seq % 3) + 2;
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
        // Rectangle with 4 corner squares + central triangle removed
        const l = (seq % 8) + 22;
        const w = ((seq + 1) % 6) + 14;
        const s = (seq % 3) + 2;
        const triB = ((seq % 4) + 3) * 2;
        const triH = (seq % 4) + 4;
        const rectA = l * w;
        const corners = 4 * s * s;
        const triA = (triB * triH) / 2;
        const rem = rectA - corners - triA;
        q = `A rectangular card measures ${l} cm by ${w} cm. Four squares of side ${s} cm are cut from the four corners, and a triangle of base ${triB} cm and height ${triH} cm is cut from the centre. Find the remaining area.`;
        opts = uniqueOpts(`${rem} cm²`, [
          `${rem + triA} cm²`,
          `${rem + corners} cm²`,
          `${rem - triA} cm²`,
          `${rectA - s * s - triA} cm²`,
        ]);
        explain = `Rectangle = ${rectA} cm². Four corners = 4×${s}² = ${corners} cm². Triangle = ½×${triB}×${triH} = ${triA} cm². Remaining = ${rectA} − ${corners} − ${triA} = ${rem} cm².`;
        diagram = { kind: 'rect', w: l, h: w, unit: 'cm' };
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
