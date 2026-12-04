// gen-probstats.js: counting, probability and statistics templates.
(function () {
'use strict';
const MM = globalThis.MM;
const { ri, pick, nz, lv, frac, rad, nice, T, C, fact, shuffle } = MM;
const R = String.raw;
const DICE = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) DICE.push([a, b]);
const count = p => DICE.filter(([a, b]) => p(a, b)).length;
const setT = xs => xs.join(',\\ ');

const templates = [
{ name: 'Permutations', gen(d) {
  if (d === 1) {
    const n = ri(4, 9), r = ri(2, 3), v = fact(n) / fact(n - r);
    return { q: R`In how many ways can $${r}$ of $${n}$ runners finish ${r === 2 ? 'first and second' : 'first, second and third'}?`, answer: String(v),
      steps: [R`Order matters: $P(${n}, ${r}) = ${Array.from({ length: r }, (_, i) => n - i).join(R`\cdot`)} = ${v}$.`], hint: 'Order matters, so multiply the choices for each place.' };
  }
  if (d === 2) {
    const w = pick(['LEVEL', 'APPLE', 'BANANA', 'LETTER', 'COFFEE', 'PEPPER', 'RADAR', 'SEES', 'ALPHA', 'CANCEL', 'TATTOO']);
    const cnt = {}; for (const ch of w) cnt[ch] = (cnt[ch] || 0) + 1;
    const reps = Object.entries(cnt).filter(([, c]) => c > 1), v = fact(w.length) / reps.reduce((a, [, c]) => a * fact(c), 1);
    return { q: R`How many distinct arrangements of the letters of $\text{${w}}$ are there?`, answer: String(v),
      steps: [R`$${w.length}$ letters with repeats ${reps.map(([ch, c]) => `${ch}×${c}`).join(', ')}.`, R`$\frac{${w.length}!}{${reps.map(([, c]) => c + '!').join(R`\,`)}} = ${v}$.`], hint: 'Divide n! by the factorial of each repeat count.' };
  }
  const n = ri(4, 7), tog = Math.random() < 0.5, v = tog ? 2 * fact(n - 1) : fact(n) - 2 * fact(n - 1);
  return { q: R`In how many ways can $${n}$ people stand in a row if two particular people must ${tog ? '' : 'not '}stand next to each other?`, answer: String(v),
    steps: [R`Glue the pair into one block: $${n - 1}!$ orders, times $2$ for the pair's order: $${2 * fact(n - 1)}$.`, ...(tog ? [] : [R`Complement: $${n}! - ${2 * fact(n - 1)} = ${v}$.`])], hint: 'Treat the pair as a single block.' };
} },

{ name: 'Combinations', gen(d) {
  if (d === 1) {
    const n = ri(5, 12), r = ri(2, Math.min(4, n - 2));
    return { q: R`How many ways can a committee of $${r}$ be chosen from $${n}$ people?`, answer: String(C(n, r)),
      steps: [R`$\binom{${n}}{${r}} = ${C(n, r)}$.`], hint: 'Order does not matter: use combinations.' };
  }
  const m = ri(3, 7), w = ri(3, 7), k = ri(2, 4);
  if (d === 2) {
    const i = ri(1, k - 1), v = C(m, i) * C(w, k - i);
    return { q: R`A club has $${m}$ men and $${w}$ women. How many committees of $${k}$ have exactly $${i}$ ${i === 1 ? 'man' : 'men'}?`, answer: String(v),
      steps: [R`$\binom{${m}}{${i}}\binom{${w}}{${k - i}} = ${C(m, i)}\cdot${C(w, k - i)} = ${v}$.`], hint: 'Choose the men and the women separately, then multiply.' };
  }
  const v = C(m + w, k) - C(m, k);
  return { q: R`A club has $${m}$ men and $${w}$ women. How many committees of $${k}$ include at least one woman?`, answer: String(v),
    steps: [R`Total: $\binom{${m + w}}{${k}} = ${C(m + w, k)}$. All men: $\binom{${m}}{${k}} = ${C(m, k)}$.`, R`$${C(m + w, k)} - ${C(m, k)} = ${v}$.`], hint: 'Count the complement: committees with no women.' };
} },

{ name: 'Dice probability', gen(d) {
  const opts = lv(d,
    [() => { const s = ri(2, 12); return [R`the sum is $${s}$`, (a, b) => a + b === s]; }, () => [R`a double is rolled`, (a, b) => a === b]],
    [() => { const s = ri(4, 11); return [R`the sum is at least $${s}$`, (a, b) => a + b >= s]; }, () => [R`the product is even`, (a, b) => a * b % 2 === 0], () => { const k = ri(1, 4); return [R`the numbers differ by $${k}$`, (a, b) => Math.abs(a - b) === k]; }],
    [() => [R`the product is a perfect square`, (a, b) => Number.isInteger(Math.sqrt(a * b))], () => [R`the sum is prime`, (a, b) => [2, 3, 5, 7, 11].includes(a + b)], () => { const k = pick([3, 4, 5, 6]); return [R`the sum is a multiple of $${k}$`, (a, b) => (a + b) % k === 0]; }, () => [R`the larger number is at least twice the smaller`, (a, b) => Math.max(a, b) >= 2 * Math.min(a, b)]]);
  const [txt, p] = pick(opts)(), n = count(p), ans = frac(n, 36);
  return { q: R`Two fair dice are rolled. What is the probability that ${txt}?`, answer: ans,
    steps: [R`There are $36$ equally likely outcomes; $${n}$ of them work.`, R`$P = \frac{${n}}{36} = ${T(ans)}$.`], hint: 'List the favourable outcomes out of 36.' };
} },

{ name: 'Drawing without replacement', gen(d) {
  const r = ri(2, 7), b = ri(2, 7), n = r + b;
  if (d === 1) { const ans = frac(r * (r - 1), n * (n - 1)); return { q: R`A bag has $${r}$ red and $${b}$ blue marbles. Two are drawn without replacement. Find $P(\text{both red})$.`, answer: ans,
    steps: [R`$\frac{${r}}{${n}}\cdot\frac{${r - 1}}{${n - 1}} = ${T(ans)}$.`], hint: 'Multiply along the branch; the bag shrinks.' }; }
  if (d === 2) { const ans = frac(2 * r * b, n * (n - 1)); return { q: R`A bag has $${r}$ red and $${b}$ blue marbles. Two are drawn without replacement. Find $P(\text{one of each colour})$.`, answer: ans,
    steps: [R`RB or BR: $2\cdot\frac{${r}}{${n}}\cdot\frac{${b}}{${n - 1}} = ${T(ans)}$.`], hint: 'Red-then-blue plus blue-then-red.' }; }
  const ans = frac(r * (r - 1) * (r - 2), n * (n - 1) * (n - 2));
  if (r < 3) return null;
  return { q: R`A bag has $${r}$ red and $${b}$ blue marbles. Three are drawn without replacement. Find $P(\text{all red})$.`, answer: ans,
    steps: [R`$\frac{\binom{${r}}{3}}{\binom{${n}}{3}} = \frac{${C(r, 3)}}{${C(n, 3)}} = ${T(ans)}$.`], hint: 'Favourable combinations over total combinations.' };
} },

{ name: 'Conditional probability', gen(d) {
  const pairs = [
    [R`at least one die shows a $6$`, (a, b) => a === 6 || b === 6, R`the sum is at least $10$`, (a, b) => a + b >= 10],
    [R`the first die is even`, a => a % 2 === 0, R`the sum is $8$`, (a, b) => a + b === 8],
    [R`the sum is $7$`, (a, b) => a + b === 7, R`one die shows a $2$`, (a, b) => a === 2 || b === 2],
    [R`the dice show different numbers`, (a, b) => a !== b, R`the sum is even`, (a, b) => (a + b) % 2 === 0],
    [R`the sum is at least $9$`, (a, b) => a + b >= 9, R`a double is rolled`, (a, b) => a === b],
    [R`the product is even`, (a, b) => a * b % 2 === 0, R`the sum is odd`, (a, b) => (a + b) % 2 === 1],
    [R`the sum is $6$`, (a, b) => a + b === 6, R`the first die is at most $2$`, a => a <= 2],
  ];
  if (d === 1) {
    const a = ri(1, 9) / 10, ab = ri(1, Math.round(a * 10)) / 10, ans = frac(Math.round(ab * 100), Math.round(a * 100));
    return { q: R`$P(A) = ${a}$ and $P(A \cap B) = ${ab}$. Find $P(B \mid A)$.`, answer: ans,
      steps: [R`$P(B\mid A) = \frac{P(A\cap B)}{P(A)} = \frac{${ab}}{${a}} = ${T(ans)}$.`], hint: R`$P(B\mid A) = \frac{P(A\cap B)}{P(A)}$.` };
  }
  const [gt, g, et, e] = pick(d === 2 ? pairs.slice(0, 4) : pairs), nG = count(g), nB = count((x, y) => g(x, y) && e(x, y));
  if (!nB) return null;
  const ans = frac(nB, nG);
  return { q: R`Two fair dice are rolled. Given that ${gt}, what is the probability that ${et}?`, answer: ans,
    steps: [R`Restrict to the $${nG}$ outcomes where ${gt}.`, R`Of these, $${nB}$ also have ${et}.`, R`$P = \frac{${nB}}{${nG}} = ${T(ans)}$.`], hint: 'Shrink the sample space to the given condition.' };
} },

{ name: 'Expected value', gen(d) {
  if (d === 1) {
    const n = pick([4, 6, 8, 10, 12, 20]);
    return { q: R`What is the expected value of a roll of a fair $${n}$-sided die numbered $1$ to $${n}$?`, answer: frac(n + 1, 2),
      steps: [R`$E = \frac{1 + 2 + \cdots + ${n}}{${n}} = \frac{${n + 1}}{2}$.`], hint: 'Average of the faces.' };
  }
  if (d === 2) {
    const cost = ri(1, 5), win = ri(2, 12), k = ri(1, 3), ans = frac(k * win - 6 * cost, 6);
    return { q: R`A game costs $${cost}$ dollars to play. You roll a die and win $${win}$ dollars if you roll ${k === 1 ? 'a $6$' : `$${7 - k}$ or higher`}. What is your expected net gain, in dollars?`, answer: ans,
      steps: [R`$P(\text{win}) = \frac{${k}}{6}$.`, R`$E = \frac{${k}}{6}\cdot${win} - ${cost} = ${T(ans)}$.`], hint: 'Expected winnings minus the cost.' };
  }
  const xs = shuffle([0, 1, 2, 3, 4, 5, 10]).slice(0, 3).sort((a, b) => a - b), p1 = ri(1, 6), p2 = ri(1, 8 - p1), p3 = 10 - p1 - p2;
  const ans = frac(xs[0] * p1 + xs[1] * p2 + xs[2] * p3, 10);
  return { q: R`A random variable takes the values $${xs.join(', ')}$ with probabilities $${p1 / 10}, ${p2 / 10}, ${p3 / 10}$. Find $E(X)$.`, answer: ans,
    steps: [R`$E = ${xs[0]}(${p1 / 10}) + ${xs[1]}(${p2 / 10}) + ${xs[2]}(${p3 / 10}) = ${T(ans)}$.`], hint: R`$E(X) = \sum x\,P(x)$.` };
} },

{ name: 'Binomial probability', gen(d) {
  const n = ri(2, lv(d, 3, 4, 5)), m = pick(lv(d, [2], [2, 3], [2, 3, 4, 6])), k = ri(0, n);
  const num = C(n, k) * (m - 1) ** (n - k), den = m ** n, ans = frac(num, den);
  const pT = T(frac(1, m));
  if (d === 3 && Math.random() < 0.4) {
    const a = frac(den - (m - 1) ** n, den);
    return { q: R`An event has probability $${pT}$ on each of $${n}$ independent trials. Find the probability it happens at least once.`, answer: a,
      steps: [R`$P(\text{never}) = \left(${T(frac(m - 1, m))}\right)^{${n}} = ${T(frac((m - 1) ** n, den))}$.`, R`$P(\text{at least once}) = 1 - ${T(frac((m - 1) ** n, den))} = ${T(a)}$.`], hint: 'Use the complement.' };
  }
  return { q: R`An event has probability $${pT}$ on each of $${n}$ independent trials. Find the probability it happens exactly $${k}$ time${k === 1 ? '' : 's'}.`, answer: ans,
    steps: [R`$P = \binom{${n}}{${k}}\left(${pT}\right)^{${k}}\left(${T(frac(m - 1, m))}\right)^{${n - k}}$.`, R`$= \frac{${C(n, k)}\cdot${(m - 1) ** (n - k)}}{${den}} = ${T(ans)}$.`], hint: R`$\binom{n}{k}p^k(1-p)^{n-k}$.` };
} },

{ name: 'Mean', gen(d) {
  const n = ri(4, lv(d, 5, 6, 7)), xs = Array.from({ length: n }, () => ri(lv(d, 1, -5, -10), lv(d, 20, 30, 50))), S = xs.reduce((a, b) => a + b, 0);
  if (d === 2 && Math.random() < 0.5) {
    const m = ri(5, 20), missing = m * (n + 1) - S;
    return { q: R`The mean of $${n + 1}$ numbers is $${m}$. ${n} of them are $${xs.join(', ')}$. Find the remaining number.`, answer: String(missing),
      steps: [R`Total $= ${n + 1}\cdot${m} = ${m * (n + 1)}$.`, R`Known sum $= ${S}$, so the last number is $${missing}$.`], hint: 'Mean × count = total.' };
  }
  const ans = frac(S, n);
  return { q: R`Find the mean of $${xs.join(', ')}$.`, answer: ans,
    steps: [R`Sum $= ${S}$, count $= ${n}$.`, R`Mean $= \frac{${S}}{${n}} = ${T(ans)}$.`], hint: 'Add them up and divide by how many there are.' };
} },

{ name: 'Median', gen(d) {
  const n = ri(5, lv(d, 7, 8, 10)), xs = Array.from({ length: n }, () => ri(1, 40)), s = xs.slice().sort((a, b) => a - b);
  const ans = n % 2 ? String(s[(n - 1) / 2]) : frac(s[n / 2 - 1] + s[n / 2], 2);
  return { q: R`Find the median of $${xs.join(', ')}$.`, answer: ans,
    steps: [R`Sort: $${s.join(', ')}$.`, n % 2 ? R`The middle (position ${(n + 1) / 2}) value is $${ans}$.` : R`Average the two middle values: $\frac{${s[n / 2 - 1]} + ${s[n / 2]}}{2} = ${T(ans)}$.`], hint: 'Sort first.' };
} },

{ name: 'Mode and range', gen(d) {
  const n = ri(6, 9), mode = ri(1, 20), xs = [mode, mode, mode];
  while (xs.length < n) { const v = ri(1, 25); if (xs.filter(x => x === v).length < 2 && v !== mode) xs.push(v); }
  const s = shuffle(xs), range = Math.max(...xs) - Math.min(...xs), kind = lv(d, pick(['mode', 'range']), 'mode+range', 'mean-mode');
  const S = xs.reduce((a, b) => a + b, 0);
  const ans = kind === 'mode' ? String(mode) : kind === 'range' ? String(range) : kind === 'mode+range' ? String(mode + range) : frac(S - n * mode, n);
  const ask = { mode: 'the mode', range: 'the range', 'mode+range': 'the mode plus the range', 'mean-mode': 'the mean minus the mode' }[kind];
  return { q: R`For the data $${s.join(', ')}$, find ${ask}.`, answer: ans,
    steps: [R`Mode $= ${mode}$ (appears 3 times); range $= ${Math.max(...xs)} - ${Math.min(...xs)} = ${range}$.`, ...(kind === 'mean-mode' ? [R`Mean $= \frac{${S}}{${n}}$, so mean $-$ mode $= ${T(ans)}$.`] : []), R`Answer: $${T(ans)}$.`], hint: 'Mode = most frequent; range = max − min.' };
} },

{ name: 'Standard deviation', gen(d) {
  const pats = lv(d, [[-1, 1], [-1, -1, 1, 1], [-2, 0, 0, 2], [-3, 0, 0, 3]], [[-3, -1, 1, 3], [-2, -1, 0, 1, 2], [-1, 0, 1], [-2, -2, 1, 1, 1, 1]], [[-4, -2, 0, 2, 4], [-3, 0, 3], [-2, -1, 1, 2], [-3, -1, 1, 3]]);
  const p = pick(pats), k = ri(1, 3), m = ri(2, 20);
  const xs = shuffle(p.map(x => m + k * x)), vNum = p.reduce((a, x) => a + x * x, 0) * k * k, ans = nice(Math.sqrt(vNum / p.length));
  if (!ans) return null;
  return { q: R`Find the population standard deviation of $${xs.join(', ')}$.`, answer: ans,
    steps: [R`Mean $= ${m}$; deviations $${xs.map(x => x - m).join(', ')}$.`, R`Variance $= \frac{${vNum}}{${p.length}} = ${T(frac(vNum, p.length))}$.`, R`$\sigma = \sqrt{${T(frac(vNum, p.length))}} = ${T(ans)}$.`], hint: 'Average of squared deviations, then square root.' };
} },

{ name: 'z-scores and the 68-95-99.7 rule', gen(d) {
  const mu = 5 * ri(8, 20), sig = pick([2, 4, 5, 8, 10, 12, 15]);
  if (d === 1) {
    const z = pick([-3, -2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3]), x = mu + z * sig;
    if (!Number.isInteger(x)) return null;
    return { q: R`A distribution has mean $${mu}$ and standard deviation $${sig}$. Find the $z$-score of $${x}$.`, answer: String(z),
      steps: [R`$z = \frac{x - \mu}{\sigma} = \frac{${x} - ${mu}}{${sig}} = ${z}$.`], hint: R`$z = \frac{x-\mu}{\sigma}$.` };
  }
  const rules = d === 2
    ? [[-1, 1, '0.68'], [-2, 2, '0.95'], [-3, 3, '0.997'], [1, null, '0.16'], [2, null, '0.025'], [null, -1, '0.16']]
    : [[0, 2, '0.475'], [-1, 2, '0.815'], [-2, 1, '0.815'], [null, -2, '0.025'], [-1, null, '0.84'], [3, null, '0.0015'], [1, 2, '0.135'], [0, 1, '0.34']];
  const [lo, hi, ans] = pick(rules), L = lo === null ? null : mu + lo * sig, H = hi === null ? null : mu + hi * sig;
  const ev = L !== null && H !== null ? R`${L} < X < ${H}` : L !== null ? R`X > ${L}` : R`X < ${H}`;
  return { q: R`$X$ is normal with mean $${mu}$ and standard deviation $${sig}$. Using the 68-95-99.7 rule, find $P(${ev})$ as a decimal.`, answer: ans,
    steps: [R`In $z$-scores: $${lo !== null && hi !== null ? `${lo} < Z < ${hi}` : lo !== null ? `Z > ${lo}` : `Z < ${hi}`}$.`, R`68% lie within $1\sigma$, 95% within $2\sigma$, 99.7% within $3\sigma$; the curve is symmetric.`, R`$P = ${ans}$.`], hint: 'Convert to z-scores, then split the 68/95/99.7 areas symmetrically.' };
} },

{ name: 'Complements: at least one', gen(d) {
  if (d === 1) {
    const n = ri(2, 6), ans = frac(2 ** n - 1, 2 ** n);
    return { q: R`A fair coin is flipped $${n}$ times. What is the probability of at least one head?`, answer: ans,
      steps: [R`$P(\text{no heads}) = \frac{1}{${2 ** n}}$.`, R`$1 - \frac{1}{${2 ** n}} = ${T(ans)}$.`], hint: 'Complement of "no heads".' };
  }
  const n = ri(2, lv(d, 2, 3, 4)), ans = frac(6 ** n - 5 ** n, 6 ** n);
  return { q: R`A fair die is rolled $${n}$ times. What is the probability of at least one six?`, answer: ans,
    steps: [R`$P(\text{no six}) = \left(\frac56\right)^{${n}} = \frac{${5 ** n}}{${6 ** n}}$.`, R`$1 - \frac{${5 ** n}}{${6 ** n}} = ${T(ans)}$.`], hint: 'Complement of "no sixes".' };
} },

{ name: 'Independent events', gen(d) {
  const a = ri(1, 9) / 10, b = ri(1, 9) / 10, A = Math.round(a * 10), B = Math.round(b * 10);
  const kind = lv(d, 'and', pick(['or', 'neither']), pick(['exactly', 'or']));
  const n100 = { and: A * B, or: 10 * A + 10 * B - A * B, neither: (10 - A) * (10 - B), exactly: 10 * A + 10 * B - 2 * A * B }[kind];
  const ans = String(n100 / 100), txt = { and: 'both occur', or: R`$A$ or $B$ (or both) occurs`, neither: 'neither occurs', exactly: 'exactly one occurs' }[kind];
  const how = { and: R`$P(A)P(B) = ${a}\cdot${b}$`, or: R`$P(A) + P(B) - P(A)P(B) = ${a} + ${b} - ${(A * B) / 100}$`, neither: R`$(1 - ${a})(1 - ${b})$`, exactly: R`$P(A) + P(B) - 2P(A)P(B)$` }[kind];
  return { q: R`$A$ and $B$ are independent with $P(A) = ${a}$ and $P(B) = ${b}$. Find the probability that ${txt}.`, answer: ans,
    steps: [R`${how}.`, R`$= ${ans}$.`], hint: R`Independent: $P(A\cap B) = P(A)P(B)$.` };
} },
];

// ---------- Hard tier: multi-step versions. chk() recounts by brute force where possible. ----------
const K = MM.chk;
const tuples = (m, n) => { let out = [[]]; for (let i = 0; i < n; i++) out = out.flatMap(t => Array.from({ length: m }, (_, v) => [...t, v + 1])); return out; };
const DICE3 = tuples(6, 3), count3 = p => DICE3.filter(t => p(...t)).length;
const HARD = {
'Permutations'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const n = ri(5, 7), v = fact(n - 1) - 2 * fact(n - 2);
    return { q: R`In how many ways can $${n}$ people sit around a round table if two particular people refuse to sit next to each other? (Rotations count as the same.)`, answer: String(v),
      steps: [R`Around a circle: $(${n} - 1)! = ${fact(n - 1)}$ seatings in all.`, R`Together: glue the pair, $(${n - 1} - 1)!\cdot 2 = ${2 * fact(n - 2)}$.`, R`Apart: $${fact(n - 1)} - ${2 * fact(n - 2)} = ${v}$.`], hint: 'Complement: count the seatings where they are together.',
      chk: () => K.perms([...Array(n - 1).keys()].map(i => i + 1)).filter(p => { const s = [0, ...p], i = s.indexOf(1), j = s.indexOf(2); return Math.abs(i - j) !== 1 && Math.abs(i - j) !== n - 1; }).length };
  }
  if (kind === 1) {
    const w = pick(['ALGEBRA', 'PROBLEM', 'MEDIAN', 'SQUARE', 'FACTOR', 'ANSWER', 'DECIMAL', 'NUMBER', 'DOMAIN', 'BALLOON']), isV = ch => 'AEIOU'.includes(ch);
    const reps = xs => { const c = {}; for (const ch of xs) c[ch] = (c[ch] || 0) + 1; return Object.values(c).reduce((a, k) => a * fact(k), 1); };
    const cs = [...w].filter(ch => !isV(ch)), vs = [...w].filter(isV), v = fact(cs.length + 1) / reps(cs) * fact(vs.length) / reps(vs);
    return { q: R`How many distinct arrangements of the letters of $\text{${w}}$ keep all the vowels together?`, answer: String(v),
      steps: [R`Glue the vowels ${vs.join(', ')} into one block: arrange it with the consonants ${cs.join(', ')}: $\frac{${cs.length + 1}!}{${reps(cs)}} = ${fact(cs.length + 1) / reps(cs)}$.`, R`Arrange inside the block: $\frac{${vs.length}!}{${reps(vs)}} = ${fact(vs.length) / reps(vs)}$.`, R`Total: $${v}$.`], hint: 'Treat the vowels as one block, then arrange inside it; divide out repeated letters.',
      chk: () => new Set(K.perms([...w]).map(p => p.join('')).filter(s => /^[^AEIOU]*[AEIOU]+[^AEIOU]*$/.test(s))).size };
  }
  const k = pick(['even', 'odd', 'five', 'big', 'inc']);
  const v = { even: 9 * 8 * 7 + 4 * 8 * 8 * 7, odd: 5 * 8 * 8 * 7, five: 9 * 8 * 7 + 8 * 8 * 7, big: 5 * 9 * 8 * 7, inc: C(9, 4) }[k];
  const txt = { even: 'are even', odd: 'are odd', five: 'are divisible by $5$', big: 'are greater than $5000$', inc: 'have strictly increasing digits (left to right)' }[k];
  const how = { even: R`Ends in $0$: $9\cdot8\cdot7 = 504$. Ends in $2, 4, 6, 8$: $4\cdot8\cdot8\cdot7 = 1792$ (first digit can't be $0$).`, odd: R`Last digit: $5$ choices; first: $8$ (not $0$, not the last); then $8\cdot7$: $5\cdot8\cdot8\cdot7$.`, five: R`Ends in $0$: $9\cdot8\cdot7 = 504$; ends in $5$: $8\cdot8\cdot7 = 448$.`, big: R`First digit $5$–$9$: $5$ choices, then $9\cdot8\cdot7$.`, inc: R`Choose $4$ distinct nonzero digits; there is one increasing order: $\binom94$.` }[k];
  return { q: R`How many four-digit numbers with all digits different ${txt}?`, answer: String(v), steps: [how, R`Total: $${v}$.`], hint: 'Fill the most restricted place first.',
    chk: () => K.count(1000, 9999, x => { const d = String(x); if (new Set(d).size < 4) return false; return { even: x % 2 === 0, odd: x % 2 === 1, five: x % 5 === 0, big: x > 5000, inc: d === [...d].sort().join('') }[k]; }) };
},

'Combinations'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const a = ri(3, 6), b = ri(3, 6), p = ri(1, a - 1), q = ri(1, b - 1), v = C(a + b, a) - C(p + q, p) * C(a - p + b - q, a - p);
    return { q: R`Moving only right or up one unit at a time, how many paths go from $(0, 0)$ to $(${a}, ${b})$ while avoiding the point $(${p}, ${q})$?`, answer: String(v),
      steps: [R`All paths: $\binom{${a + b}}{${a}} = ${C(a + b, a)}$.`, R`Through $(${p}, ${q})$: $\binom{${p + q}}{${p}}\binom{${a + b - p - q}}{${a - p}} = ${C(p + q, p) * C(a - p + b - q, a - p)}$.`, R`Avoiding: $${v}$.`], hint: 'Total minus the paths through the bad point.',
      chk: () => { const W = Array.from({ length: a + 1 }, () => Array(b + 1).fill(0)); for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) W[i][j] = i === p && j === q ? 0 : !i && !j ? 1 : (i ? W[i - 1][j] : 0) + (j ? W[i][j - 1] : 0); return W[a][b]; } };
  }
  if (kind === 1) {
    const m = ri(3, 7), w = ri(3, 7), k = ri(3, 5), v = C(m + w, k) - C(m, k) - w * C(m, k - 1);
    return { q: R`A club has $${m}$ men and $${w}$ women. How many committees of $${k}$ include at least two women?`, answer: String(v),
      steps: [R`Total $\binom{${m + w}}{${k}} = ${C(m + w, k)}$.`, R`No women: $\binom{${m}}{${k}} = ${C(m, k)}$. Exactly one: $${w}\binom{${m}}{${k - 1}} = ${w * C(m, k - 1)}$.`, R`$${C(m + w, k)} - ${C(m, k)} - ${w * C(m, k - 1)} = ${v}$.`], hint: 'Subtract the committees with zero or one woman.',
      chk: () => K.sum(2, k, i => C(w, i) * C(m, k - i)) };
  }
  const four = Math.random() < 0.4, lo = four ? 1 : pick([1, 2]), n = ri(four ? 6 : 8, four ? 12 : 16), vars = four ? 4 : 3, v = C(n - vars * lo + vars - 1, vars - 1);
  return { q: R`How many solutions does $${four ? 'a + b + c + d' : 'a + b + c'} = ${n}$ have in integers with each variable at least $${lo}$?`, answer: String(v),
    steps: [...(lo > 1 ? [R`Subtract $${lo - 1}$ from each: the new variables are positive and sum to $${n - vars * (lo - 1)}$.`] : []), R`Stars and bars: $\binom{${n - vars * lo + vars - 1}}{${vars - 1}} = ${v}$.`], hint: 'Stars and bars: put dividers in the gaps.',
    chk: () => { let c = 0; for (let a = lo; a <= n; a++) for (let b = lo; b <= n; b++) { if (four) { for (let d = lo; d <= n; d++) if (n - a - b - d >= lo) c++; } else if (n - a - b >= lo) c++; } return c; } };
},

'Dice probability'() {
  const kind = ri(0, 5), kk = ri(2, 6), s = ri(5, 16);
  const F = [
    [R`the largest number shown is $${kk}$`, (a, b, c) => Math.max(a, b, c) === kk, kk ** 3 - (kk - 1) ** 3, R`All $\le ${kk}$ minus all $\le ${kk - 1}$: $${kk}^3 - ${kk - 1}^3 = ${kk ** 3 - (kk - 1) ** 3}$.`],
    [R`the sum is $${s}$`, (a, b, c) => a + b + c === s, null, R`Count the ordered triples by listing the possible first dice.`],
    [R`all three numbers are different`, (a, b, c) => a !== b && b !== c && a !== c, 120, R`$6\cdot5\cdot4 = 120$.`],
    [R`the product is even`, (a, b, c) => a * b * c % 2 === 0, 189, R`Complement: all odd, $3^3 = 27$; $216 - 27 = 189$.`],
    [R`exactly two of the numbers are equal`, (a, b, c) => new Set([a, b, c]).size === 2, 90, R`Pick the repeated value ($6$), the other value ($5$), and its position ($3$): $90$.`],
    [R`the numbers are strictly increasing from first to third`, (a, b, c) => a < b && b < c, 20, R`Choose $3$ distinct values; one increasing order: $\binom63 = 20$.`],
  ][kind];
  const n = F[2] === null ? count3(F[1]) : F[2], ans = frac(n, 216);
  return { q: R`Three fair dice are rolled. What is the probability that ${F[0]}?`, answer: ans,
    steps: [R`$6^3 = 216$ equally likely outcomes.`, F[3], R`$P = \frac{${n}}{216} = ${T(ans)}$.`], hint: 'Count favourable ordered triples out of 216.', chk: () => count3(F[1]) / 216 };
},

'Drawing without replacement'() {
  const r = ri(2, 5), b = ri(2, 5), g = ri(1, 4), n = r + b + g, kind = ri(0, 2), col = i => i < r ? 'r' : i < r + b ? 'b' : 'g';
  const draws = k => { const out = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j !== i) { if (k === 2) out.push([i, j]); else for (let l = 0; l < n; l++) if (l !== i && l !== j) out.push([i, j, l]); } return out; };
  const bag = R`A bag has $${r}$ red, $${b}$ blue and $${g}$ green marbles.`;
  if (kind === 0) { const ans = frac(r * b * g, C(n, 3)); return { q: R`${bag} Three are drawn without replacement. Find $P(\text{one of each colour})$.`, answer: ans,
    steps: [R`Favourable: $${r}\cdot${b}\cdot${g} = ${r * b * g}$ sets. All: $\binom{${n}}{3} = ${C(n, 3)}$.`, R`$P = ${T(ans)}$.`], hint: 'Count unordered sets.', chk: () => { const d = draws(3); return d.filter(t => new Set(t.map(col)).size === 3).length / d.length; } }; }
  if (kind === 1) { const ans = frac(C(n, 3) - C(n - r, 3), C(n, 3)); return { q: R`${bag} Three are drawn without replacement. Find $P(\text{at least one red})$.`, answer: ans,
    steps: [R`No red: $\frac{\binom{${n - r}}{3}}{\binom{${n}}{3}} = \frac{${C(n - r, 3)}}{${C(n, 3)}}$.`, R`$P = 1 - \frac{${C(n - r, 3)}}{${C(n, 3)}} = ${T(ans)}$.`], hint: 'Complement: no red at all.', chk: () => { const d = draws(3); return d.filter(t => t.some(i => col(i) === 'r')).length / d.length; } }; }
  return { q: R`${bag} Two are drawn without replacement. What is the probability that the second one is red?`, answer: frac(r, n),
    steps: [R`$P = P(RR) + P(\text{not }R, R) = \frac{${r}}{${n}}\cdot\frac{${r - 1}}{${n - 1}} + \frac{${n - r}}{${n}}\cdot\frac{${r}}{${n - 1}} = \frac{${r * (n - 1)}}{${n * (n - 1)}}$.`, R`$= ${T(frac(r, n))}$: by symmetry, the second draw is as likely to be red as the first.`], hint: 'Symmetry: every position is alike.',
    chk: () => { const d = draws(2); return d.filter(t => col(t[1]) === 'r').length / d.length; } };
},

'Conditional probability'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const p = pick([1, 2, 5, 10, 20]), s = pick([80, 90, 95, 100]), f = pick([5, 10, 20]), ans = frac(p * s, p * s + (100 - p) * f);
    return { q: R`A disease affects $${p}\%$ of people. A test detects it $${s}\%$ of the time when present, but also gives a positive result $${f}\%$ of the time when absent. If a person tests positive, what is the probability they have the disease?`, answer: ans,
      steps: [R`Out of $10000$ people: $${p * 100}$ sick, of whom $${p * s}$ test positive.`, R`$${(100 - p) * 100}$ healthy, of whom $${(100 - p) * f}$ test positive.`, R`$P = \frac{${p * s}}{${p * s} + ${(100 - p) * f}} = ${T(ans)}$.`], hint: 'Imagine 10000 people and count the positives.',
      chk: () => { const sick = p / 100 * s / 100, healthy = (1 - p / 100) * f / 100; return sick / (sick + healthy); } };
  }
  if (kind === 1) {
    const a = ri(1, 6), b = ri(1, 6), c = ri(1, 6), d = ri(1, 6), ans = frac(a * (c + d), a * (c + d) + c * (a + b));
    return { q: R`Box $A$ has $${a}$ red and $${b}$ blue balls; box $B$ has $${c}$ red and $${d}$ blue. A fair coin picks a box and a ball is drawn from it. It is red. What is the probability it came from box $A$?`, answer: ans,
      steps: [R`$P(A \cap \text{red}) = \frac12\cdot\frac{${a}}{${a + b}}$, $P(B \cap \text{red}) = \frac12\cdot\frac{${c}}{${c + d}}$.`, R`$P(A \mid \text{red}) = \frac{\frac{${a}}{${a + b}}}{\frac{${a}}{${a + b}} + \frac{${c}}{${c + d}}} = ${T(ans)}$.`], hint: 'Bayes: the coin flip probabilities cancel.',
      chk: () => { let num = 0, all = 0; for (const [box, R0, B0] of [['A', a, b], ['B', c, d]]) { const pr = 0.5 * R0 / (R0 + B0); all += pr; if (box === 'A') num += pr; } return num / all; } };
  }
  const k = ri(2, 6), j = ri(1, k - 1), given = DICE.filter(([x, y]) => Math.max(x, y) === k), good = given.filter(([x, y]) => Math.min(x, y) <= j), ans = frac(good.length, given.length);
  return { q: R`Two fair dice are rolled. Given that the larger number is $${k}$, what is the probability that the smaller number is at most $${j}$?`, answer: ans,
    steps: [R`Outcomes with maximum $${k}$: $${k}^2 - ${k - 1}^2 = ${given.length}$.`, R`Of these, the smaller is at most $${j}$ in $${good.length}$ (the pairs $(${k}, m)$ and $(m, ${k})$ with $m \le ${j}$).`, R`$P = \frac{${good.length}}{${given.length}} = ${T(ans)}$.`], hint: 'List the outcomes in the condition first.' };
},

'Expected value'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const n = pick([4, 6, 8]), what = pick(['max', 'min', 'diff', 'prod']), pairs = [];
    for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) pairs.push([a, b]);
    const g = { max: (a, b) => Math.max(a, b), min: (a, b) => Math.min(a, b), diff: (a, b) => Math.abs(a - b), prod: (a, b) => a * b }[what];
    const ans = frac(pairs.reduce((s, [a, b]) => s + g(a, b), 0), n * n);
    const name = { max: 'the larger of the two numbers', min: 'the smaller of the two numbers', diff: 'the absolute difference of the two numbers', prod: 'the product of the two numbers' }[what];
    return { q: R`Two fair $${n}$-sided dice (numbered $1$ to $${n}$) are rolled. Find the expected value of ${name}.`, answer: ans,
      steps: [what === 'prod' ? R`Independent: $E(XY) = E(X)E(Y) = \left(${T(frac(n + 1, 2))}\right)^2$.` : what === 'diff' ? R`$|X - Y| = d$ happens in $2(${n} - d)$ of the $${n * n}$ outcomes for $d \ge 1$.` : R`$P(${what === 'max' ? R`\max = k) = \frac{k^2 - (k-1)^2}{${n * n}}` : R`\min = k) = \frac{(${n + 1} - k)^2 - (${n} - k)^2}{${n * n}}`}$.`, R`Summing: $${T(ans)}$.`], hint: what === 'prod' ? 'Independent dice: multiply the expectations.' : 'Find the distribution, then sum value × probability.',
      chk: () => ({ max: K.sum(1, n, k => 1 - ((k - 1) / n) ** 2), min: K.sum(1, n, k => ((n - k + 1) / n) ** 2), diff: (n * n - 1) / (3 * n), prod: ((n + 1) / 2) ** 2 })[what] };
  }
  if (kind === 1) {
    const n = ri(2, 4), ans = frac(6 * (6 ** n - 5 ** n), 6 ** n);
    return { q: R`A fair die is rolled $${n}$ times. What is the expected number of different faces that appear?`, answer: ans,
      steps: [R`For each face, $P(\text{it appears}) = 1 - \left(\frac56\right)^{${n}} = ${T(frac(6 ** n - 5 ** n, 6 ** n))}$.`, R`Add over the $6$ faces (linearity of expectation): $${T(ans)}$.`], hint: 'Linearity: sum the chance each face shows up.',
      chk: () => tuples(6, n).reduce((s, t) => s + new Set(t).size, 0) / 6 ** n };
  }
  const m = pick([4, 6, 8, 10, 12, 20]), k = ri(2, m), p = frac(m - k + 1, m), ans = frac(m, m - k + 1);
  return { q: R`A fair $${m}$-sided die is rolled until it shows $${k}$ or more. What is the expected number of rolls?`, answer: ans,
    steps: [R`Each roll succeeds with $p = ${T(p)}$.`, R`Waiting time for a first success: $E = \frac1p = ${T(ans)}$.`], hint: R`Geometric waiting time: $E = \frac1p$.`,
    chk: () => { const q = (m - k + 1) / m; return K.sum(1, 4000, t => t * q * (1 - q) ** (t - 1)); } };
},

'Binomial probability'() {
  const n = ri(3, 6), m = pick([2, 3, 4, 6]), k = ri(1, n), den = m ** n;
  if (den > 50000) return null;
  const atLeast = j => K.sum(j, n, i => C(n, i) * (m - 1) ** (n - i)), pT = T(frac(1, m)), cond = Math.random() < 0.4;
  const ans = cond ? frac(C(n, k) * (m - 1) ** (n - k), atLeast(1)) : frac(atLeast(k), den);
  const succ = t => t.filter(v => v === 1).length;
  return { q: cond ? R`An event has probability $${pT}$ on each of $${n}$ independent trials. Given that it happens at least once, find the probability it happens exactly $${k}$ time${k === 1 ? '' : 's'}.` : R`An event has probability $${pT}$ on each of $${n}$ independent trials. Find the probability it happens at least $${k}$ time${k === 1 ? '' : 's'}.`, answer: ans,
    steps: cond ? [R`$P(X = ${k}) = \frac{\binom{${n}}{${k}}\cdot${(m - 1) ** (n - k)}}{${den}}$ and $P(X \ge 1) = 1 - \frac{${(m - 1) ** n}}{${den}} = \frac{${atLeast(1)}}{${den}}$.`, R`Divide: $${T(ans)}$.`]
      : [R`$P(X \ge ${k}) = \sum_{i \ge ${k}}\binom{${n}}{i}\frac{${m - 1}^{${n} - i}}{${den}}$.`, R`Numerators: $${Array.from({ length: n - k + 1 }, (_, i) => C(n, k + i) * (m - 1) ** (n - k - i)).join(' + ')} = ${atLeast(k)}$, so $P = ${T(ans)}$.`],
    hint: cond ? 'Conditional: divide by P(at least once).' : 'Add the binomial terms (or use the complement if shorter).',
    chk: () => { const all = tuples(m, n); return cond ? all.filter(t => succ(t) === k).length / all.filter(t => succ(t) >= 1).length : all.filter(t => succ(t) >= k).length / all.length; } };
},

'Mean'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const n = ri(5, 12), m = ri(10, 40), m2 = m + nz(-4, 4), x = n * m - (n - 1) * m2;
    return { q: R`The mean of $${n}$ numbers is $${m}$. When one number is removed, the mean of the rest is $${m2}$. What number was removed?`, answer: String(x),
      steps: [R`Total before: $${n}\cdot${m} = ${n * m}$; after: $${n - 1}\cdot${m2} = ${(n - 1) * m2}$.`, R`Removed: $${n * m} - ${(n - 1) * m2} = ${x}$.`], hint: 'Work with totals, not means.', chk: () => n * m - (n - 1) * m2 };
  }
  if (kind === 1) {
    const n1 = ri(10, 30), n2 = ri(10, 30), m1 = ri(60, 90), M = ri(60, 90), m2n = M * (n1 + n2) - n1 * m1;
    if (m2n % n2) return null;
    return { q: R`Class A ($${n1}$ students) averaged $${m1}$ on a test. Together with class B ($${n2}$ students) the average was $${M}$. What was class B's average?`, answer: String(m2n / n2),
      steps: [R`Combined total: $${n1 + n2}\cdot${M} = ${M * (n1 + n2)}$; class A's total: $${n1 * m1}$.`, R`Class B: $\frac{${m2n}}{${n2}} = ${m2n / n2}$.`], hint: 'Totals add; means do not.', chk: () => (M * (n1 + n2) - n1 * m1) / n2 };
  }
  const k = ri(3, 13), L = ri(10, 100), U = L + ri(50, 300), f = Math.ceil(L / k) * k, l = Math.floor(U / k) * k;
  return { q: R`Find the mean of all multiples of $${k}$ between $${L}$ and $${U}$.`, answer: frac(f + l, 2),
    steps: [R`They form an arithmetic sequence from $${f}$ to $${l}$.`, R`Its mean is the average of the ends: $\frac{${f} + ${l}}{2} = ${T(frac(f + l, 2))}$.`], hint: 'Mean of an arithmetic sequence = average of first and last.',
    chk: () => K.sum(L, U, x => x % k ? 0 : x) / K.count(L, U, x => x % k === 0) };
},

'Median'() {
  if (Math.random() < 0.6) {
    const distinct = Math.random() < 0.5, D = ri(3, 12), M = ri(D, D + 8), top = distinct ? 5 * M - 2 * D - 4 : 5 * M - 2 - 2 * D;
    if (top < (distinct ? D + 2 : D)) return null;
    return { q: R`Five ${distinct ? 'different ' : ''}positive integers have mean $${M}$ and median $${D}$. What is the largest possible value of the largest one?`, answer: String(top),
      steps: [R`Their sum is $5\cdot${M} = ${5 * M}$; the middle one is $${D}$.`, R`Make the others as small as allowed: ${distinct ? R`$1, 2$ below and $${D + 1}$ just above` : R`$1, 1$ below and $${D}$ just above`}.`, R`Largest $= ${5 * M} - ${distinct ? 3 + D + D + 1 : 2 + D + D} = ${top}$.`], hint: 'Fix the sum; shrink everything else.',
      chk: () => { let best = -1; for (let a = 1; a <= D; a++) for (let b = a + (distinct ? 1 : 0); b <= D - (distinct ? 1 : 0); b++) for (let d = D + (distinct ? 1 : 0); d <= 5 * M; d++) { const e = 5 * M - a - b - D - d; if (e >= d + (distinct ? 1 : 0)) best = Math.max(best, e); } return best; } };
  }
  const vals = MM.shuffle([...Array(30).keys()].map(i => i + 1)).slice(0, 5).sort((a, b) => a - b), fs = vals.map(() => ri(1, 7)), N = fs.reduce((a, b) => a + b, 0);
  const list = vals.flatMap((v, i) => Array(fs[i]).fill(v)), ans = N % 2 ? String(list[(N - 1) / 2]) : frac(list[N / 2 - 1] + list[N / 2], 2);
  return { q: R`Find the median of the data in the table: value $${vals.join(', ')}$ with frequencies $${fs.join(', ')}$ respectively.`, answer: ans,
    steps: [R`$${N}$ values in all; the median is ${N % 2 ? R`value number $${(N + 1) / 2}$` : R`the average of values $${N / 2}$ and $${N / 2 + 1}$`}.`, R`Running totals: $${fs.map((_, i) => fs.slice(0, i + 1).reduce((a, b) => a + b, 0)).join(', ')}$.`, R`Median $= ${T(ans)}$.`], hint: 'Use cumulative frequencies to find the middle position.' };
},

'Mode and range'() {
  const [a, b, c, d] = MM.shuffle([...Array(25).keys()].map(i => i + 1)).slice(0, 4).sort((x, y) => x - y), S = a + b + c + d, sols = [];
  if (5 * b - S <= b) sols.push(5 * b - S);
  if (S >= 4 * b && S <= 4 * c) sols.push(S / 4);
  if (5 * c - S >= c) sols.push(5 * c - S);
  const uniq = [...new Set(sols)].sort((x, y) => x - y), ans = uniq.map(v => frac(Math.round(4 * v), 4)).join(', ');
  const med = x => [a, b, c, d, x].sort((p, q) => p - q)[2];
  return { q: R`The mean of $${a}, ${b}, ${c}, ${d}, x$ equals their median. Find all possible values of $x$.`, answer: ans,
    steps: [R`Mean $= \frac{${S} + x}{5}$. The median is $${b}$ if $x \le ${b}$, $x$ if $${b} \le x \le ${c}$, and $${c}$ if $x \ge ${c}$.`, R`Case by case: ${[R`$x = ${5 * b - S}$ ${5 * b - S <= b ? '(valid)' : '(rejected)'}`, R`$x = ${T(frac(S, 4))}$ ${S >= 4 * b && S <= 4 * c ? '(valid)' : '(rejected)'}`, R`$x = ${5 * c - S}$ ${5 * c - S >= c ? '(valid)' : '(rejected)'}`].join('; ')}.`, R`Answer: $${T(ans)}$.`],
    hint: 'Split into cases by where x falls in the order.', chk: () => { const r = K.roots(x => (S + x) / 5 - med(x), -400, 400, 20000); return r.filter((v, i) => !i || Math.abs(v - r[i - 1]) > 1e-6); } };
},

'Standard deviation'() {
  if (Math.random() < 0.5) {
    const s = ri(2, 9), a = nz(-5, 5), b = ri(-20, 20), vr = Math.random() < 0.5;
    return { q: R`A data set has standard deviation $${s}$. Each value is multiplied by $${a}$ and then $${b}$ is added. Find the new ${vr ? 'variance' : 'standard deviation'}.`, answer: String(vr ? a * a * s * s : Math.abs(a) * s),
      steps: [R`Adding a constant shifts every value and the mean equally: no change in spread.`, R`Multiplying by $${a}$ scales the SD by $|${a}|$: new SD $${Math.abs(a) * s}$.`, ...(vr ? [R`Variance $= ${Math.abs(a) * s}^2 = ${a * a * s * s}$.`] : [])], hint: R`$\sigma_{aX+b} = |a|\sigma_X$.`,
      chk: () => { const xs = [10 - s, 10 + s].map(x => a * x + b), mu = (xs[0] + xs[1]) / 2, v = ((xs[0] - mu) ** 2 + (xs[1] - mu) ** 2) / 2; return vr ? v : Math.sqrt(v); } };
  }
  const n = pick([3, 5, 7, 9]), d = ri(1, 4), x0 = ri(1, 20), xs = Array.from({ length: n }, (_, i) => x0 + i * d), ans = nice(d * Math.sqrt((n * n - 1) / 12));
  return { q: R`Find the population standard deviation of $${xs.join(', ')}$.`, answer: ans,
    steps: [R`Mean $= ${x0 + (n - 1) / 2 * d}$; deviations are $${d}\times(${Array.from({ length: n }, (_, i) => i - (n - 1) / 2).join(', ')})$.`, R`Variance $= ${d * d}\cdot\frac{${Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) ** 2).reduce((p, q) => p + q, 0)}}{${n}} = ${T(frac(d * d * (n * n - 1), 12))}$.`, R`$\sigma = ${T(ans)}$.`], hint: 'Equally spaced data: deviations are symmetric.',
    chk: () => { const mu = xs.reduce((p, q) => p + q, 0) / n; return Math.sqrt(xs.reduce((p, x) => p + (x - mu) ** 2, 0) / n); } };
},

'z-scores and the 68-95-99.7 rule'() {
  const mu = 5 * ri(8, 20), sig = pick([2, 4, 5, 8, 10, 12, 15]), kind = ri(0, 2);
  const tails = [[1, '16'], [2, '2.5'], [3, '0.15']], [z, pct] = pick(tails), top = Math.random() < 0.5;
  if (kind === 0) return { q: R`Scores are normal with mean $${mu}$ and SD $${sig}$. Using the 68-95-99.7 rule, what score marks the ${top ? 'top' : 'bottom'} $${pct}\%$?`, answer: String(mu + (top ? z : -z) * sig),
    steps: [R`Outside $\pm${z}\sigma$ lies $${{ 1: 32, 2: 5, 3: 0.3 }[z]}\%$, so each tail holds $${pct}\%$.`, R`Cutoff: $${mu} ${top ? '+' : '-'} ${z}\cdot${sig} = ${mu + (top ? z : -z) * sig}$.`], hint: 'Each tail is half of what lies outside the band.' };
  const x = mu + (top ? z : -z) * sig;
  if (kind === 1) return { q: R`A normal distribution has mean $${mu}$, and $${pct}\%$ of values are ${top ? 'above' : 'below'} $${x}$. Using the 68-95-99.7 rule, find the standard deviation.`, answer: String(sig),
    steps: [R`A tail of $${pct}\%$ sits beyond $${z}\sigma$.`, R`$${x} - ${mu} = ${top ? '' : '-'}${z}\sigma$, so $\sigma = ${sig}$.`], hint: 'Match the tail percentage to 1, 2 or 3 SDs.' };
  return { q: R`A normal distribution has standard deviation $${sig}$, and $${pct}\%$ of values are ${top ? 'above' : 'below'} $${x}$. Using the 68-95-99.7 rule, find the mean.`, answer: String(mu),
    steps: [R`A tail of $${pct}\%$ sits beyond $${z}\sigma = ${z * sig}$.`, R`$\mu = ${x} ${top ? '-' : '+'} ${z * sig} = ${mu}$.`], hint: 'Match the tail percentage to 1, 2 or 3 SDs.' };
},

'Complements: at least one'() {
  if (Math.random() < 0.5) {
    const m = pick([4, 6, 8]), k = ri(2, Math.min(4, m)), fall = Array.from({ length: k }, (_, i) => m - i).reduce((a, b) => a * b, 1), ans = frac(m ** k - fall, m ** k);
    if (m ** k > 5000) return null;
    return { q: R`$${k}$ fair $${m}$-sided dice are rolled. What is the probability that at least two show the same number?`, answer: ans,
      steps: [R`Complement: all different, $${Array.from({ length: k }, (_, i) => m - i).join(R`\cdot`)} = ${fall}$ of the $${m ** k}$ outcomes.`, R`$P = 1 - \frac{${fall}}{${m ** k}} = ${T(ans)}$.`], hint: 'Complement: all different (the birthday problem).',
      chk: () => tuples(m, k).filter(t => new Set(t).size < k).length / m ** k };
  }
  const n = ri(2, 4), ans = frac(6 ** n - 2 * 5 ** n + 4 ** n, 6 ** n);
  return { q: R`A fair die is rolled $${n}$ times. What is the probability of getting at least one $1$ and at least one $6$?`, answer: ans,
    steps: [R`Inclusion-exclusion on the bad events "no 1" and "no 6": $P(\text{bad}) = 2\left(\frac56\right)^{${n}} - \left(\frac46\right)^{${n}}$.`, R`$P = \frac{${6 ** n} - ${2 * 5 ** n} + ${4 ** n}}{${6 ** n}} = ${T(ans)}$.`], hint: 'Inclusion–exclusion on "no 1" and "no 6".',
    chk: () => tuples(6, n).filter(t => t.includes(1) && t.includes(6)).length / 6 ** n };
},

'Independent events'() {
  const kind = ri(0, 2), [A, B, Cn] = [ri(1, 9), ri(1, 9), ri(1, 9)], [a, b, c] = [A / 10, B / 10, Cn / 10];
  if (kind < 2) {
    const two = kind === 0, n = two ? A * B * (10 - Cn) + A * (10 - B) * Cn + (10 - A) * B * Cn : 1000 - (10 - A) * (10 - B) * (10 - Cn);
    return { q: R`$A$, $B$, $C$ are independent with $P(A) = ${a}$, $P(B) = ${b}$, $P(C) = ${c}$. Find the probability that ${two ? 'exactly two of them occur' : 'at least one of them occurs'}.`, answer: String(n / 1000),
      steps: two ? [R`Three cases: $AB\bar C$, $A\bar BC$, $\bar ABC$.`, R`$${a}\cdot${b}\cdot${(10 - Cn) / 10} + ${a}\cdot${(10 - B) / 10}\cdot${c} + ${(10 - A) / 10}\cdot${b}\cdot${c} = ${n / 1000}$.`] : [R`Complement: none occur, $${(10 - A) / 10}\cdot${(10 - B) / 10}\cdot${(10 - Cn) / 10} = ${(1000 - n) / 1000}$.`, R`$P = 1 - ${(1000 - n) / 1000} = ${n / 1000}$.`],
      hint: two ? 'Add the three exactly-two cases.' : 'Complement: none occur.',
      chk: () => { let s = 0; for (let m = 0; m < 8; m++) { const on = [m & 1, m & 2, m & 4].map(Boolean), p = [a, b, c].reduce((t, x, i) => t * (on[i] ? x : 1 - x), 1), k = on.filter(Boolean).length; if (two ? k === 2 : k >= 1) s += p; } return s; } };
  }
  const u = (10 * A + 10 * B - A * B) / 100;
  return { q: R`$A$ and $B$ are independent, $P(A) = ${a}$ and $P(A \cup B) = ${u}$. Find $P(B)$.`, answer: String(b),
    steps: [R`$P(A\cup B) = P(A) + P(B) - P(A)P(B) = ${a} + ${(10 - A) / 10}\,P(B)$.`,R`$P(B) = \frac{${u} - ${a}}{${(10 - A) / 10}} = ${b}$.`], hint: R`Solve $P(A\cup B) = P(A) + P(B)(1 - P(A))$.`, chk: () => (u - a) / (1 - a) };
},
};
for (const t of templates) t.hard = HARD[t.name];

MM.gens.prob = { name: 'Probability & Statistics', templates };
})();
