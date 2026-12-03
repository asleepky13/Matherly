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

MM.gens.prob = { name: 'Probability & Statistics', templates };
})();
