// bank-4-probability.js: original contest problems, counting, probability and statistics. Checks enumerate outcomes.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, sum, isPrime, simpson, perms, combos } = MM.chk;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const distinct = arr => new Set(arr.map(p => p.join(''))).size;
const dice = n => { let o = [[]]; for (let i = 0; i < n; i++) o = o.flatMap(t => range(1, 6).map(v => [...t, v])); return o; };
const frac = (good, all) => good / all;
const grid = (f, n = 1000) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (f((i + 0.5) / n, (j + 0.5) / n)) c++; return c / (n * n); }; // area fraction of the unit square
MM.addBank([
{ topic: 'prob', diff: 2, q: R`An integer is chosen at random from $1$ to $30$. What is the probability that it is prime?`, choices: ['1/5', '3/10', '1/3', '2/5', '1/2'], ans: '1/3',
  sol: R`Primes up to $30$: $2, 3, 5, 7, 11, 13, 17, 19, 23, 29$: ten of them.
  $\frac{10}{30} = \frac13$.`, hint: 'List the primes.', check: () => count(1, 30, isPrime) / 30 },
{ topic: 'prob', diff: 3, q: R`Three fair dice are rolled. What is the probability that the sum is $10$?`, choices: ['1/9', '1/8', '5/36', '1/6', '7/36'], ans: '1/8',
  sol: R`Count ordered triples with sum $10$: the patterns $(1,3,6), (1,4,5), (2,2,6), (2,3,5), (2,4,4), (3,3,4)$ give $6 + 6 + 3 + 6 + 3 + 3 = 27$.
  $\frac{27}{216} = \frac18$.`, hint: 'Count the unordered patterns, then their orderings.',
  check: () => frac(dice(3).filter(t => t[0] + t[1] + t[2] === 10).length, 216) },
{ topic: 'prob', diff: 2, q: R`How many shortest lattice paths go from $(0,0)$ to $(5,3)$, moving one unit right or up at each step?`, ans: '56',
  sol: R`Choose which $3$ of the $8$ steps go up.
  $\binom83 = 56$.`, hint: 'Arrange R and U steps.',
  check: () => { const P = (x, y) => x === 0 || y === 0 ? 1 : P(x - 1, y) + P(x, y - 1); return P(5, 3); } },
{ topic: 'prob', diff: 3, q: R`How many shortest lattice paths from $(0,0)$ to $(4,4)$ (unit steps right or up) avoid the point $(2,2)$?`, ans: '34',
  sol: R`All paths: $\binom84 = 70$. Paths through $(2,2)$: $\binom42\binom42 = 36$.
  $70 - 36 = 34$.`, hint: 'Subtract the paths through (2, 2).',
  check: () => { const P = (x, y) => (x === 2 && y === 2) ? 0 : (x === 0 && y === 0) ? 1 : (x > 0 ? P(x - 1, y) : 0) + (y > 0 ? P(x, y - 1) : 0); return P(4, 4); } },
{ topic: 'prob', diff: 3, q: R`How many right triangles have all three vertices among the vertices of a regular octagon?`, choices: ['16', '20', '24', '28', '32'], ans: '24',
  sol: R`An inscribed triangle is right exactly when one side is a diameter.
  There are $4$ diameters, and each pairs with any of the other $6$ vertices: $24$.`, hint: "Thales' theorem.",
  check: () => { const V = range(0, 7).map(k => [Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]); return combos(range(0, 7), 3).filter(t => t.some((a, i) => { const [b, c] = t.filter((_, j) => j !== i); const u = [V[b][0] - V[a][0], V[b][1] - V[a][1]], v = [V[c][0] - V[a][0], V[c][1] - V[a][1]]; return Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-9; })).length; } },
{ topic: 'prob', diff: 4, q: R`How many ordered quadruples of non-negative integers $(a, b, c, d)$ satisfy $a + b + c + d = 10$ with $a \le 3$?`, ans: '202',
  sol: R`Without restriction: $\binom{13}{3} = 286$. With $a \ge 4$ (set $a' = a - 4$): $\binom93 = 84$.
  $286 - 84 = 202$.`, hint: 'Complement: count a ≥ 4.',
  check: () => { let c = 0; for (let a = 0; a <= 3; a++) for (let b = 0; a + b <= 10; b++) for (let cc = 0; a + b + cc <= 10; cc++) c++; return c; } },
{ topic: 'prob', diff: 4, q: R`A fair coin is flipped $8$ times. What is the probability that no two heads are consecutive?`, ans: '55/256',
  sol: R`Let $a_n$ count good sequences of length $n$: $a_n = a_{n-1} + a_{n-2}$ (end in T, or in TH), with $a_1 = 2$, $a_2 = 3$.
  $a_3, \dots, a_8 = 5, 8, 13, 21, 34, 55$.
  Probability $\frac{55}{256}$.`, hint: 'Build a Fibonacci-style recursion.',
  check: () => count(0, 255, m => !(m & (m >> 1))) / 256 },
{ topic: 'prob', diff: 3, q: R`A committee of $5$ is chosen from $6$ boys and $4$ girls. How many committees include at least $2$ girls?`, ans: '186',
  sol: R`Total $\binom{10}{5} = 252$. No girls: $\binom65 = 6$. One girl: $4\binom64 = 60$.
  $252 - 6 - 60 = 186$.`, hint: 'Subtract committees with 0 or 1 girl.',
  check: () => combos(range(0, 9), 5).filter(c => c.filter(x => x >= 6).length >= 2).length },
{ topic: 'prob', diff: 3, q: R`A bag has $4$ red and $6$ blue balls. Three are drawn without replacement. What is the probability that at least one is red?`, choices: ['2/3', '3/4', '5/6', '7/8', '29/30'], ans: '5/6',
  sol: R`$P(\text{no red}) = \frac{\binom63}{\binom{10}3} = \frac{20}{120} = \frac16$.
  So $P(\text{at least one red}) = \frac56$.`, hint: 'Complement.',
  check: () => { const C = combos(range(0, 9), 3); return C.filter(c => c.some(x => x < 4)).length / C.length; } },
{ topic: 'prob', diff: 3, q: R`Four couples sit in a row of $8$ chairs. In how many ways can they sit so that each couple sits together?`, ans: '384',
  sol: R`Arrange the $4$ couple-blocks: $4! = 24$. Each couple can sit in $2$ orders: $2^4 = 16$.
  $24\cdot16 = 384$.`, hint: 'Treat each couple as a block.',
  check: () => perms(range(0, 7)).filter(p => [0, 2, 4, 6].every(i => Math.floor(p[i] / 2) === Math.floor(p[i + 1] / 2))).length },
{ topic: 'prob', diff: 4, q: R`Two fair dice are rolled. What is the expected value of the larger number shown?`, ans: '161/36',
  sol: R`$P(\max = k) = \frac{k^2 - (k-1)^2}{36} = \frac{2k - 1}{36}$.
  $E = \frac{1\cdot1 + 2\cdot3 + 3\cdot5 + 4\cdot7 + 5\cdot9 + 6\cdot11}{36} = \frac{161}{36}$.`, hint: R`$P(\max \le k) = \frac{k^2}{36}$.`,
  check: () => dice(2).reduce((s, t) => s + Math.max(...t), 0) / 36 },
{ topic: 'prob', diff: 2, q: R`How many $3$-letter strings using the letters A, B, C, D (repetition allowed) contain at least one A?`, ans: '37',
  sol: R`All strings: $4^3 = 64$. Strings with no A: $3^3 = 27$.
  $64 - 27 = 37$.`, hint: 'Complement.',
  check: () => count(0, 63, n => [n % 4, (n >> 2) % 4, n >> 4].includes(0)) },
{ topic: 'prob', diff: 3, q: R`How many integers from $1$ to $1000$ contain at least one digit $7$?`, ans: '271',
  sol: R`Count $000$ to $999$ with no $7$: $9^3 = 729$. That includes $000$ but not $1000$ (which has no $7$), so $729$ numbers from $1$ to $1000$ have no $7$.
  $1000 - 729 = 271$.`, hint: 'Count numbers with no 7.',
  check: () => count(1, 1000, n => String(n).includes('7')) },
{ topic: 'prob', diff: 4, q: R`In how many ways can a $2\times8$ board be tiled with $1\times2$ dominoes?`, choices: ['21', '34', '55', '64', '89'], ans: '34',
  sol: R`Let $t_n$ count tilings of $2\times n$. The left end is one vertical domino or two stacked horizontal ones: $t_n = t_{n-1} + t_{n-2}$.
  $t_1 = 1, t_2 = 2$, so $t_8 = 34$.`, hint: 'Look at the leftmost column.',
  check: () => { const t = n => n <= 1 ? 1 : t(n - 1) + t(n - 2); return t(8); } },
{ topic: 'prob', diff: 3, q: R`In how many ways can you climb $10$ stairs taking $1$ or $2$ steps at a time?`, ans: '89',
  sol: R`$w_n = w_{n-1} + w_{n-2}$ with $w_1 = 1$, $w_2 = 2$.
  $w_{10} = 89$.`, hint: 'The last move is 1 or 2 steps.',
  check: () => { const go = s => s === 10 ? 1 : s > 10 ? 0 : go(s + 1) + go(s + 2); return go(0); } },
{ topic: 'prob', diff: 3, q: R`A point is chosen at random inside a square of side $2$. What is the probability that it is within distance $1$ of the centre?`, choices: ['π/8', '1/2', 'π/4', '3/4', '2/π'], ans: 'π/4',
  sol: R`The favourable region is a disc of area $\pi$; the square has area $4$.
  $\frac{\pi}{4}$.`, hint: 'Area ratio.',
  check: () => simpson(x => 2 * Math.sqrt(Math.max(0, 1 - x * x)), -1, 1, 2000000) / 4 },
{ topic: 'prob', diff: 3, q: R`A point $(x, y)$ is chosen uniformly from the unit square $[0,1]^2$. What is the probability that $x + y < \frac12$?`, ans: '1/8',
  sol: R`The region is a right triangle with legs $\frac12$.
  Area $= \frac12\cdot\frac12\cdot\frac12 = \frac18$.`, hint: 'Sketch the line x + y = ½.',
  check: () => simpson(x => Math.max(0, 0.5 - x), 0, 1, 200000) },
{ topic: 'prob', diff: 4, q: R`Two numbers $x, y$ are chosen independently and uniformly from $[0, 1]$. What is the probability that $|x - y| < \frac13$?`, ans: '5/9',
  sol: R`The complement is two corner triangles, each with legs $\frac23$, total area $\left(\frac23\right)^2 = \frac49$.
  $1 - \frac49 = \frac59$.`, hint: 'Draw the band around y = x.',
  check: () => simpson(x => Math.min(1, x + 1 / 3) - Math.max(0, x - 1 / 3), 0, 1, 600000) },
{ topic: 'prob', diff: 4, q: R`The data set $\{4, 7, x, 10, 12\}$ has mean equal to median. Find the sum of all possible values of $x$.`, ans: '109/4',
  sol: R`Mean $= \frac{33 + x}{5}$. If $x \le 7$, median $7$: $x = 2$. If $7 \le x \le 10$, median $x$: $33 + x = 5x$, $x = \frac{33}{4}$. If $x \ge 10$, median $10$: $x = 17$.
  All three are consistent; sum $= 2 + \frac{33}{4} + 17 = \frac{109}{4}$.`, hint: 'Split into cases by where x falls.',
  check: () => { let s = 0; for (let x = -50; x <= 50; x += 0.25) { const d = [4, 7, x, 10, 12].sort((a, b) => a - b); if (Math.abs((33 + x) / 5 - d[2]) < 1e-12) s += x; } return s; } },
{ topic: 'prob', diff: 3, q: R`The letters of LEVEL are arranged at random. What is the probability that the result is a palindrome?`, ans: '1/15',
  sol: R`There are $\frac{5!}{2!2!} = 30$ arrangements.
  A palindrome needs V in the middle, and the pairs (1st, 5th) and (2nd, 4th) are LL and EE in some order: $2$ ways.
  $\frac{2}{30} = \frac1{15}$.`, hint: 'The odd letter must be in the middle.',
  check: () => { const all = [...new Set(perms([...'LEVEL']).map(p => p.join('')))]; return all.filter(s => s === [...s].reverse().join('')).length / all.length; } },
{ topic: 'prob', diff: 4, q: R`How many subsets of $\{1, 2, \dots, 10\}$ (including the empty set) contain no two consecutive integers?`, choices: ['89', '120', '143', '144', '233'], ans: '144',
  sol: R`Let $f(n)$ count such subsets of $\{1..n\}$: $f(n) = f(n-1) + f(n-2)$ (exclude $n$, or include it and exclude $n-1$).
  $f(1) = 2$, $f(2) = 3$, ..., $f(10) = 144$.`, hint: 'Recursion on whether n is included.',
  check: () => count(0, 1023, m => !(m & (m >> 1))) },
{ topic: 'prob', diff: 3, q: R`How many five-digit positive integers have digits that strictly increase from left to right?`, ans: '126',
  sol: R`$0$ cannot appear (it would have to come first). Any $5$ of the digits $1$–$9$ give exactly one such number.
  $\binom95 = 126$.`, hint: 'Choosing the digits fixes their order.',
  check: () => count(10000, 99999, n => { const s = String(n); for (let i = 1; i < 5; i++) if (s[i] <= s[i - 1]) return false; return true; }) },
{ topic: 'prob', diff: 4, q: R`A permutation of $\{1, 2, 3, 4, 5, 6\}$ is chosen at random. What is the expected number of fixed points (numbers in their own position)?`, ans: '1',
  sol: R`Each number is fixed with probability $\frac16$.
  By linearity of expectation, $E = 6\cdot\frac16 = 1$.`, hint: 'Linearity of expectation.',
  check: () => { const P = perms(range(1, 6)); return P.reduce((s, p) => s + p.filter((v, i) => v === i + 1).length, 0) / P.length; } },
{ topic: 'prob', diff: 4, q: R`Five letters are placed in five addressed envelopes at random. In how many of the $120$ ways does no letter go into its own envelope?`, ans: '44',
  sol: R`Derangements: $D_5 = 5!\left(1 - 1 + \frac12 - \frac16 + \frac1{24} - \frac1{120}\right) = 60 - 20 + 5 - 1 = 44$.`, hint: 'Inclusion-exclusion.',
  check: () => perms(range(0, 4)).filter(p => p.every((v, i) => v !== i)).length },
{ topic: 'prob', diff: 3, q: R`A fair die is rolled three times. What is the probability that the three results are strictly increasing?`, choices: ['5/54', '1/9', '5/36', '1/6', '20/27'], ans: '5/54',
  sol: R`Each set of $3$ distinct values gives exactly one increasing order: $\binom63 = 20$ outcomes.
  $\frac{20}{216} = \frac{5}{54}$.`, hint: 'Choose the three values.',
  check: () => dice(3).filter(([a, b, c]) => a < b && b < c).length / 216 },
{ topic: 'prob', diff: 2, q: R`How many ways can you choose two squares of an $8\times8$ chessboard that share a side?`, ans: '112',
  sol: R`Horizontal neighbours: $8$ rows $\times$ $7$ pairs $= 56$. Vertical: also $56$.
  Total $112$.`, hint: 'Count horizontal and vertical pairs separately.',
  check: () => combos(range(0, 63), 2).filter(([a, b]) => (b - a === 1 && a % 8 !== 7) || b - a === 8).length },
{ topic: 'prob', diff: 3, q: R`A committee of $3$ is chosen from $5$ married couples. What is the probability that no couple is on the committee?`, ans: '2/3',
  sol: R`Choose $3$ different couples, then one person from each: $\binom53\cdot2^3 = 80$.
  Out of $\binom{10}{3} = 120$: $\frac{80}{120} = \frac23$.`, hint: 'Pick couples first.',
  check: () => { const C = combos(range(0, 9), 3); return C.filter(c => new Set(c.map(x => x >> 1)).size === 3).length / C.length; } },
{ topic: 'prob', diff: 4, q: R`Four different cards are drawn from cards numbered $1$ to $10$. What is the probability that their sum is even?`, ans: '11/21',
  sol: R`The sum is even when the number of odd cards is $0$, $2$ or $4$: $\binom54 + \binom52\binom52 + \binom54 = 5 + 100 + 5 = 110$.
  Out of $\binom{10}{4} = 210$: $\frac{110}{210} = \frac{11}{21}$.`, hint: 'Count odd cards.',
  check: () => { const C = combos(range(1, 10), 4); return C.filter(c => c.reduce((a, b) => a + b) % 2 === 0).length / C.length; } },
{ topic: 'prob', diff: 5, q: R`Seven positive integers have mean $7$, median $6$ and a unique mode of $5$. What is the largest possible value of the largest integer?`, choices: ['15', '16', '17', '18', '19'], ans: '17',
  sol: R`The sum is $49$. Sorted: $a \le b \le c \le 6 \le e \le f \le g$.
  If $5$ appears twice, every other value appears once, so $e, f \ge 7$ and distinct: minimize with $\{1, 5, 5, 6, 7, 8\}$, giving $g = 49 - 32 = 17$.
  If $5$ appears three times, $\{5, 5, 5, 6, 6, 7\}$ is the best case, giving only $g = 15$. So the answer is $17$.`, hint: 'Make everything else as small as the rules allow.',
  check: () => { let best = 0; for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) for (let c = b; c <= 6; c++) for (let e = 6; e <= 49; e++) for (let f = e; f <= 49; f++) { const g = 49 - (a + b + c + 6 + e + f); if (g < f) continue; const d = [a, b, c, 6, e, f, g], cnt = {}; d.forEach(v => cnt[v] = (cnt[v] || 0) + 1); const mx = Math.max(...Object.values(cnt)); if (cnt[5] === mx && Object.values(cnt).filter(v => v === mx).length === 1) best = Math.max(best, g); } return best; } },
{ topic: 'prob', diff: 5, q: R`Two numbers $x, y$ are chosen independently and uniformly from $[0, 2]$. What is the probability that $xy < 1$?`, choices: ['1/2', '(1+ln(4))/4', '3/4', 'ln(4)/2', '(1+ln(2))/2'], ans: '(1+ln(4))/4',
  sol: R`The favourable area is $\int_0^2 \min\!\left(2, \frac1x\right)dx = \int_0^{1/2}2\,dx + \int_{1/2}^2\frac{dx}{x} = 1 + \ln4$.
  Divide by the total area $4$: $\frac{1 + \ln4}{4}$.`, hint: R`Sketch the hyperbola $xy = 1$ in the square.`,
  check: () => simpson(x => Math.min(2, 1 / Math.max(x, 1e-300)), 0, 0.5, 1000) / 4 + simpson(x => Math.min(2, 1 / x), 0.5, 2, 200000) / 4 },
{ topic: 'prob', diff: 2, q: R`In how many ways can $8$ identical balls be placed in $3$ different boxes so that every box gets at least one ball?`, ans: '21',
  sol: R`Stars and bars with positive parts: $\binom72 = 21$.`, hint: 'Two dividers in seven gaps.',
  check: () => { let c = 0; for (let a = 1; a <= 8; a++) for (let b = 1; a + b < 8; b++) c++; return c; } },
{ topic: 'prob', diff: 3, q: R`A disease affects $1\%$ of a population. A test detects it $90\%$ of the time when present, and gives a false positive $10\%$ of the time when absent. If a random person tests positive, what is the probability they have the disease?`, choices: ['1/12', '1/10', '1/9', '9/10', '1/2'], ans: '1/12',
  sol: R`Out of $1000$ people: $10$ sick, of whom $9$ test positive; $990$ healthy, of whom $99$ test positive.
  $\frac{9}{9 + 99} = \frac{9}{108} = \frac1{12}$.`, hint: 'Imagine 1000 people.',
  check: () => { const sick = 100000 * 0.01, healthy = 100000 - sick, tp = sick * 0.9, fp = healthy * 0.1; return tp / (tp + fp); } },
{ topic: 'prob', diff: 4, q: R`How many non-congruent triangles with integer side lengths have perimeter $15$?`, ans: '7',
  sol: R`With $a \le b \le c$ and $a + b > c$, we need $c \le 7$.
  $c = 7$: $(1,7,7), (2,6,7), (3,5,7), (4,4,7)$. $c = 6$: $(3,6,6), (4,5,6)$. $c = 5$: $(5,5,5)$.
  Total $7$.`, hint: 'The longest side is less than half the perimeter.',
  check: () => { let n = 0; for (let a = 1; a <= 15; a++) for (let b = a; b <= 15; b++) { const c = 15 - a - b; if (c >= b && a + b > c) n++; } return n; } },
]);
})();
