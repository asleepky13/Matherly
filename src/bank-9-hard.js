// bank-9-hard.js: original 3–5 star contest problems (Pascal/Cayley/Fermat/Euclid/Kangaroo-senior style). Checks are brute force or exact numerics.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, sum, divisors, combos, perms, gcd, simpson, roots, maxOn, area, modpow } = MM.chk;
const ds = n => [...String(n)].map(Number);
const add = a => a.reduce((x, y) => x + y, 0);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const { sqrt, PI, floor, abs, hypot } = Math;
MM.addBank([
// ---------- number theory ----------
{ topic: 'nt', diff: 3, q: R`For how many integers $n$ with $1 \le n \le 1000$ is $n^2 + n + 1$ divisible by $7$?`,
  choices: ['142', '143', '284', '286', '287'], ans: '286',
  sol: R`Test $n = 0, 1, \ldots, 6$ mod $7$: $n^2 + n + 1 \equiv 0$ only for $n \equiv 2$ and $n \equiv 4$.
  $1000 = 7 \cdot 142 + 6$, so each residue $1$–$6$ occurs $143$ times and $0$ occurs $142$ times. $2 \cdot 143 = 286$.`, hint: 'Only the remainder of n mod 7 matters.',
  check: () => count(1, 1000, n => (n * n + n + 1) % 7 === 0) },
{ topic: 'nt', diff: 4, q: R`How many ordered pairs of positive integers $(a, b)$ have $\operatorname{lcm}(a, b) = 72$?`,
  choices: ['12', '24', '25', '35', '36'], ans: '35',
  sol: R`$72 = 2^3 \cdot 3^2$. For the prime $2$, the exponents $(x, y)$ need $\max(x, y) = 3$: $4^2 - 3^2 = 7$ choices. For $3$: $3^2 - 2^2 = 5$.
  $7 \cdot 5 = 35$.`, hint: 'Handle each prime separately.',
  check: () => { let c = 0; for (let a = 1; a <= 72; a++) for (let b = 1; b <= 72; b++) if (a * b / gcd(a, b) === 72) c++; return c; } },
{ topic: 'nt', diff: 4, q: R`How many different values does $\left\lfloor \dfrac{n^2}{50} \right\rfloor$ take for $n = 1, 2, \ldots, 50$?`,
  choices: ['25', '36', '37', '38', '50'], ans: '38',
  sol: R`Consecutive values differ by $\frac{2n+1}{50}$. For $n \le 24$ this is less than $1$, so $n = 1..25$ hit every integer from $0$ to $12$: $13$ values.
  For $n \ge 25$ the gaps exceed $1$, so $n = 26..50$ give $25$ new, distinct values (starting at $13$). $13 + 25 = 38$.`, hint: 'When do consecutive values differ by more than 1?',
  check: () => new Set(range(1, 50).map(n => floor(n * n / 50))).size },
{ topic: 'nt', diff: 4, q: R`How many positive divisors of $10^6$ are neither perfect squares nor perfect cubes?`,
  choices: ['21', '24', '28', '33', '36'], ans: '28',
  sol: R`Divisors $2^a5^b$ with $0 \le a, b \le 6$: $49$. Squares: $4 \cdot 4 = 16$. Cubes: $3 \cdot 3 = 9$. Sixth powers (both): $2 \cdot 2 = 4$.
  $49 - 16 - 9 + 4 = 28$.`, hint: 'Inclusion–exclusion on squares and cubes.',
  check: () => divisors(1e6).filter(d => !Number.isInteger(sqrt(d)) && Math.round(Math.cbrt(d)) ** 3 !== d).length },
{ topic: 'nt', diff: 3, q: R`What is the smallest positive integer $n$ such that $n$, $n + 1$ and $n + 2$ each have exactly four positive divisors?`,
  choices: ['14', '21', '33', '85', '93'], ans: '33',
  sol: R`Four divisors means $pq$ (distinct primes) or $p^3$. Scan for three in a row: $14, 15$ work but $16$ fails; $21, 22$ work but $23$ fails.
  $33 = 3 \cdot 11$, $34 = 2 \cdot 17$, $35 = 5 \cdot 7$ all work.`, hint: 'Look for runs of products of two primes.',
  check: () => { for (let n = 2; ; n++) if ([n, n + 1, n + 2].every(m => divisors(m).length === 4)) return n; } },
{ topic: 'nt', diff: 3, q: R`How many six-digit numbers, using only the digits $1$, $2$ and $3$, are divisible by $6$?`,
  choices: ['27', '54', '81', '108', '243'], ans: '81',
  sol: R`The last digit must be $2$, and the digit sum must be a multiple of $3$.
  The first five digits ($3^5 = 243$ choices) split evenly among the three remainders mod $3$, so exactly $\frac{243}{3} = 81$ give the right total.`, hint: 'Even means the last digit is 2.',
  check: () => { let c = 0; const go = (s, k, last) => { if (k === 6) { if (s % 3 === 0 && last === 2) c++; return; } for (const d of [1, 2, 3]) go(s + d, k + 1, d); }; go(0, 0, 0); return c; } },
{ topic: 'nt', diff: 3, q: R`What is the smallest positive integer, written only with the digits $0$ and $1$, that is divisible by $225$?`,
  ans: '11111111100',
  sol: R`$225 = 9 \cdot 25$. Divisible by $25$ with only $0$s and $1$s means it ends in $00$.
  Divisible by $9$ needs the number of $1$s to be a multiple of $9$. Smallest: nine $1$s then $00$.`, hint: 'Split 225 into coprime factors.',
  check: () => { for (let m = 1; m < 1 << 14; m++) { const n = BigInt(m.toString(2)); if (n % 225n === 0n) return Number(n); } } },
{ topic: 'nt', diff: 3, q: R`What is the smallest positive integer whose digits multiply to $2025$?`,
  choices: ['3355', '5599', '9955', '33355', '35559'], ans: '5599',
  sol: R`$2025 = 3^4 \cdot 5^2$. Digits are at most $9$, so use as few as possible: $9, 9, 5, 5$.
  Arrange them in increasing order: $5599$.`, hint: 'Fewer digits beats a smaller first digit.',
  check: () => { for (let n = 1; ; n++) if (ds(n).reduce((x, y) => x * y, 1) === 2025) return n; } },
{ topic: 'nt', diff: 5, q: R`The sum of $2024$ consecutive positive integers is a perfect square. What is the smallest possible first term?`,
  ans: '127',
  sol: R`With first term $a$: sum $= 2024a + \frac{2024 \cdot 2023}{2} = 1012(2a + 2023)$, and $1012 = 2^2 \cdot 11 \cdot 23$.
  So $253(2a + 2023)$ must be a square: $2a + 2023 = 253k^2$ with $k$ odd. $k = 1$ is too small; $k = 3$ gives $2277$, so $a = 127$.`, hint: 'Factor 1012.',
  check: () => { for (let a = 1; ; a++) { const s = 1012 * (2 * a + 2023), r = Math.round(sqrt(s)); if (r * r === s) return a; } } },
{ topic: 'nt', diff: 3, q: R`Find the remainder when $1\cdot2 + 2\cdot3 + 3\cdot4 + \cdots + 99\cdot100$ is divided by $1000$.`,
  choices: ['0', '100', '300', '330', '700'], ans: '300',
  sol: R`$\sum_{k=1}^{n} k(k+1) = \frac{n(n+1)(n+2)}{3}$.
  With $n = 99$: $\frac{99 \cdot 100 \cdot 101}{3} = 333300$, remainder $300$.`, hint: 'k(k+1) telescopes as a difference of products of three.',
  check: () => sum(1, 99, k => k * (k + 1)) % 1000 },
{ topic: 'nt', diff: 4, q: R`How many ordered pairs of positive integers $(a, b)$ satisfy $\frac1a + \frac1b = \frac{1}{2025}$?`,
  choices: ['15', '23', '30', '45', '90'], ans: '45',
  sol: R`Clear denominators: $(a - 2025)(b - 2025) = 2025^2$ (both factors positive).
  $2025^2 = 3^8 \cdot 5^4$ has $9 \cdot 5 = 45$ divisors, one pair for each.`, hint: "Simon's favourite factoring trick.",
  check: () => count(1, 2025 * 2025, d => (2025 * 2025) % d === 0) },
{ topic: 'nt', diff: 4, q: R`When $2025!$ is written in base $6$, how many zeros does it end with?`,
  choices: ['505', '1008', '1010', '2017', '2025'], ans: '1010',
  sol: R`Each trailing zero needs a factor $6 = 2 \cdot 3$; there are far more $2$s than $3$s.
  Factors of $3$: $675 + 225 + 75 + 25 + 8 + 2 = 1010$.`, hint: 'Count the scarcer prime.',
  check: () => { let v2 = 0, v3 = 0; for (let n = 1; n <= 2025; n++) { let m = n; while (m % 2 === 0) { v2++; m /= 2; } m = n; while (m % 3 === 0) { v3++; m /= 3; } } return Math.min(v2, v3); } },
{ topic: 'nt', diff: 3, q: R`Using $\log_{10} 2 \approx 0.30103$, how many digits does $2^{2025}$ have?`,
  choices: ['608', '609', '610', '611', '675'], ans: '610',
  sol: R`$\log_{10} 2^{2025} \approx 2025 \cdot 0.30103 = 609.59$.
  So $2^{2025}$ lies between $10^{609}$ and $10^{610}$, giving $610$ digits.`, hint: 'Digits = floor(log₁₀) + 1.',
  check: () => (2n ** 2025n).toString().length },
{ topic: 'nt', diff: 4, q: R`What are the last two digits of $3^{2025}$? (Give them as a two-digit number.)`,
  choices: ['03', '27', '43', '49', '83'], ans: '43',
  sol: R`$3^{10} = 59049 \equiv 49$, so $3^{20} \equiv 49^2 = 2401 \equiv 1 \pmod{100}$.
  $2025 = 20 \cdot 101 + 5$, so $3^{2025} \equiv 3^5 = 243 \equiv 43$.`, hint: 'Find a small power of 3 that is 1 mod 100.',
  check: () => modpow(3, 2025, 100) },
{ topic: 'nt', diff: 3, q: R`Find the sum of all positive integers $n < 100$ such that $n^2$ ends in the same digit as $n$.`,
  choices: ['1600', '1840', '1920', '1950', '2000'], ans: '1920',
  sol: R`The last digit must be $0, 1, 5$ or $6$.
  Sums: ending $0$: $450$; ending $1$: $460$; ending $5$: $500$; ending $6$: $510$. Total $1920$.`, hint: 'Which digits square to themselves mod 10?',
  check: () => sum(1, 99, n => n * n % 10 === n % 10 ? n : 0) },
{ topic: 'nt', diff: 3, q: R`How many positive integers less than $1000$ have exactly three positive divisors?`,
  choices: ['10', '11', '12', '30', '31'], ans: '11',
  sol: R`Exactly three divisors means $p^2$ for a prime $p$.
  $p^2 < 1000$ means $p \le 31$: the primes $2, 3, 5, \ldots, 31$, which number $11$.`, hint: 'Divisors usually come in pairs.',
  check: () => count(1, 999, n => divisors(n).length === 3) },
{ topic: ['nt', 'alg'], diff: 3, q: R`For how many positive integers $k$ does $x^2 - kx + 2025 = 0$ have two integer roots (equal roots allowed)?`,
  choices: ['7', '8', '9', '15', '16'], ans: '8',
  sol: R`The roots multiply to $2025$ and add to $k > 0$, so both are positive divisors $d$ and $\frac{2025}{d}$.
  $2025$ has $15$ divisors, giving $8$ unordered pairs (including $45 \cdot 45$).`, hint: 'Vieta: the product of the roots is 2025.',
  check: () => new Set(divisors(2025).map(d => d + 2025 / d)).size },
{ topic: ['nt', 'geo'], diff: 3, q: R`How many points with integer coordinates lie on the circle $x^2 + y^2 = 2025$?`,
  choices: ['4', '8', '12', '16', '20'], ans: '12',
  sol: R`The four axis points $(\pm45, 0)$, $(0, \pm45)$, plus solutions with both coordinates nonzero.
  $2025 = 27^2 + 36^2$ (a $3$-$4$-$5$ triangle scaled by $9$), giving $8$ more points. Total $12$.`, hint: '45 = 9 · 5.',
  check: () => { let c = 0; for (let x = -45; x <= 45; x++) { const y = sqrt(2025 - x * x); if (Number.isInteger(y)) c += y ? 2 : 1; } return c; } },
{ topic: 'nt', diff: 3, q: R`How many three-element subsets of $\{1, 2, \ldots, 20\}$ form an arithmetic sequence (in some order)?`,
  choices: ['81', '90', '100', '171', '180'], ans: '90',
  sol: R`The outer two numbers must have the same parity (their average is the middle). Choose $2$ odds or $2$ evens: $2\binom{10}{2} = 90$.`, hint: 'The middle term is the average of the outer two.',
  check: () => combos(range(1, 20), 3).filter(([a, b, c]) => a + c === 2 * b).length },
{ topic: ['nt', 'prob'], diff: 4, q: R`How many four-digit numbers have digits that never decrease from left to right (like $1135$ or $2229$)?`,
  choices: ['210', '330', '462', '495', '715'], ans: '495',
  sol: R`No digit can be $0$ (the first is at least $1$). Such a number is a multiset of $4$ digits from $1$–$9$.
  Stars and bars: $\binom{9 + 4 - 1}{4} = \binom{12}{4} = 495$.`, hint: 'A non-decreasing number is just a multiset of digits.',
  check: () => count(1000, 9999, n => ds(n).every((x, i, d) => !i || x >= d[i - 1])) },

// ---------- algebra ----------
{ topic: 'alg', diff: 3, q: R`Find the real number $x$ such that $\lfloor x \rfloor \cdot x = 18$.`,
  ans: '9/2',
  sol: R`If $\lfloor x \rfloor = k$ then $x = \frac{18}{k}$ must lie in $[k, k + 1)$, so $k^2 \le 18 < k^2 + k$.
  Only $k = 4$ works: $x = \frac{18}{4} = \frac92$. (Negative $k$ give no solutions.)`, hint: 'Let k be the floor and bound k.',
  check: () => { const r = roots(x => floor(x) * x - 18, -9.97, 9.97).filter(x => abs(floor(x) * x - 18) < 1e-6); return r.length === 1 ? r[0] : NaN; } },
{ topic: 'alg', diff: 4, q: R`Find the sum of all real numbers $x$ for which $(x^2 - 7x + 11)^{x^2 - 13x + 42} = 1$.`,
  choices: ['13', '20', '21', '27', '29'], ans: '27',
  sol: R`Three cases. Exponent $0$: $x = 6, 7$. Base $1$: $x^2 - 7x + 10 = 0$, $x = 2, 5$. Base $-1$ with an even exponent: $x = 3, 4$, where the exponents are $12$ and $6$.
  Sum: $6 + 7 + 2 + 5 + 3 + 4 = 27$.`, hint: 'When can a power equal 1?',
  check: () => sum(-50, 50, x => Math.pow(x * x - 7 * x + 11, x * x - 13 * x + 42) === 1 ? x : 0) },
{ topic: 'alg', diff: 4, q: R`Real numbers $x, y, z$ satisfy $x + y + z = 6$ and $xy + yz + zx = 9$. What is the largest possible value of $z$?`,
  choices: ['3', '7/2', '4', '9/2', '6'], ans: '4',
  sol: R`$x + y = 6 - z$ and $xy = 9 - z(6 - z)$. For real $x, y$: $(6 - z)^2 \ge 4\left(9 - 6z + z^2\right)$.
  This simplifies to $3z(4 - z) \ge 0$, so $0 \le z \le 4$. At $z = 4$: $x = y = 1$.`, hint: 'x and y are roots of a quadratic.',
  check: () => maxOn(z => (6 - z) ** 2 - 4 * (9 - z * (6 - z)) >= 0 ? z : -Infinity, -10, 10) },
{ topic: ['alg', 'nt'], diff: 3, q: R`A geometric sequence starts $2025, 1350, 900, \ldots$ How many of its terms are integers?`,
  choices: ['3', '4', '5', '6', '9'], ans: '5',
  sol: R`The ratio is $\frac23$, so the $k$th term after the first is $2025 \cdot \frac{2^k}{3^k}$.
  $2025 = 3^4 \cdot 25$, so the terms are integers for $k = 0, 1, 2, 3, 4$: five terms.`, hint: 'How many factors of 3 does 2025 have?',
  check: () => count(0, 20, k => (2025 * 2 ** k) % 3 ** k === 0) },
{ topic: ['alg', 'geo'], diff: 3, q: R`Find the area of the triangle bounded by the lines $y = x$, $y = -x$ and $y = 2x - 6$.`,
  choices: ['6', '8', '12', '16', '18'], ans: '12',
  sol: R`The vertices are $(0, 0)$, $(6, 6)$ and $(2, -2)$.
  Area $= \frac12\left|6 \cdot (-2) - 2 \cdot 6\right| = 12$.`, hint: 'Find the three intersection points.',
  check: () => { const [a] = roots(x => x - (2 * x - 6), -50, 50), [b] = roots(x => -x - (2 * x - 6), -50, 50); return area([[0, 0], [a, a], [b, -b]]); } },

// ---------- geometry ----------
{ topic: 'geo', diff: 4, q: R`A unit square is rotated $45^\circ$ about its centre. What is the area of the region covered by the square in at least one of its two positions?`,
  choices: ['3/2', '4-2√2', '2√2-1', '√2', '2-√2/2'], ans: '4-2√2',
  sol: R`The overlap is a regular octagon with inradius $\frac12$, whose area is $8 \cdot \frac14 \cdot \tan22.5^\circ = 2(\sqrt2 - 1)$.
  Union $= 2 - 2(\sqrt2 - 1) = 4 - 2\sqrt2$.`, hint: 'Union = sum of areas minus overlap.',
  check: () => { const h = 0.5, r = sqrt(2) / 2; return 2 - simpson(x => { const lo = Math.max(-h, -r - x, x - r), hi = Math.min(h, r - x, x + r); return Math.max(0, hi - lo); }, -h, h, 200000); } },
{ topic: 'geo', diff: 3, q: R`A rectangle measures $8$ by $15$. How far is a vertex from the diagonal that does not pass through it?`,
  choices: ['60/17', '7', '120/17', '15/2', '8'], ans: '120/17',
  sol: R`The diagonal has length $17$. Twice the triangle's area is $8 \cdot 15 = 120$, so the height to the diagonal is $\frac{120}{17}$.`, hint: 'Compute the area two ways.',
  check: () => { const [x, y] = [15, 0]; return abs(8 * x - 15 * y) / hypot(15, 8); } },
{ topic: 'geo', diff: 4, q: R`A circle is inscribed in a $3$-$4$-$5$ right triangle. A smaller circle sits in the right-angle corner, touching both legs and the inscribed circle. What is its radius?`,
  choices: ['1/4', '3-2√2', '√2-1', '1/3', '2-√3'], ans: '3-2√2',
  sol: R`The incircle has radius $1$ and centre $(1, 1)$. A circle of radius $s$ in the corner has centre $(s, s)$.
  Tangency: $\sqrt2(1 - s) = 1 + s$, so $s = \frac{\sqrt2 - 1}{\sqrt2 + 1} = 3 - 2\sqrt2$.`, hint: 'Both centres lie on the angle bisector.',
  check: () => roots(s => hypot(1 - s, 1 - s) - (1 + s), 0.001, 0.999)[0] },
{ topic: 'geo', diff: 3, q: R`Square $ABCD$ has side $6$ ($A$ at the bottom left, going anticlockwise). $E$ is the midpoint of $AB$ and $F$ the midpoint of $BC$. Lines $DE$ and $AF$ meet at $G$. Find the area of $\triangle ADG$.`,
  choices: ['6', '36/5', '8', '9', '12'], ans: '36/5',
  sol: R`With $A = (0, 0)$, $D = (0, 6)$, $E = (3, 0)$, $F = (6, 3)$: line $AF$ is $y = \frac x2$ and line $DE$ is $y = 6 - 2x$.
  They meet at $G = \left(\frac{12}{5}, \frac65\right)$. Area $= \frac12 \cdot 6 \cdot \frac{12}{5} = \frac{36}{5}$.`, hint: 'Use coordinates.',
  check: () => { const [x] = roots(x => x / 2 - (6 - 2 * x), -10, 10); return area([[0, 0], [0, 6], [x, x / 2]]); } },
{ topic: 'geo', diff: 4, q: R`An $8 \times 6$ rectangular sheet is folded so that two opposite corners meet. How long is the crease?`,
  choices: ['6', '7', '15/2', '8', '10'], ans: '15/2',
  sol: R`The crease is the perpendicular bisector of the diagonal (length $10$), through the centre.
  Similar triangles: half the crease is $5 \cdot \frac68 = \frac{15}{4}$, so the crease is $\frac{15}{2}$.`, hint: 'The crease is the perpendicular bisector of the diagonal.',
  check: () => { const P = s => [4 - 6 * s, 3 + 8 * s]; const [a] = roots(s => P(s)[1], -1, 1), [b] = roots(s => P(s)[1] - 6, -1, 1); return MM.chk.dist(P(a), P(b)); } },
{ topic: 'geo', diff: 3, q: R`A point inside an equilateral triangle of side $6$ is at distance $1$ from one side and $2$ from another. How far is it from the third side?`,
  choices: ['1', '3√3-3', '2√3-1', '3', '√3'], ans: '3√3-3',
  sol: R`For any interior point, the three distances add up to the height $3\sqrt3$ (split the triangle into three pieces from the point).
  So the third distance is $3\sqrt3 - 3$.`, hint: 'Add the areas of three small triangles.',
  check: () => { const x = 5 / sqrt(3), y = 1; return abs(sqrt(3) * x + y - 6 * sqrt(3)) / 2; } },
{ topic: 'geo', diff: 4, q: R`Two circles of radius $4$ have their centres $4$ apart. What is the area of the region inside both circles?`,
  choices: ['8π/3', '32π/3-8√3', '16π/3-4√3', '8π-8√3', '32π/3'], ans: '32π/3-8√3',
  sol: R`Each circle passes through the other's centre, so the common chord subtends $120^\circ$ at each centre.
  The lens is two segments: $2\left(\frac{120}{360} \cdot 16\pi - \frac{\sqrt3}{4} \cdot 16\right) = \frac{32\pi}{3} - 8\sqrt3$.`, hint: 'Sector minus triangle, twice.',
  check: () => 4 * simpson(t => 16 * Math.cos(t) ** 2, PI / 6, PI / 2) },
{ topic: 'geo', diff: 4, q: R`A $3 \times 4 \times 5$ box is built from $60$ unit cubes. A straight line is drawn from one corner of the box to the opposite corner. Through the interiors of how many unit cubes does it pass?`,
  choices: ['8', '10', '11', '12', '13'], ans: '10',
  sol: R`The line enters a new cube each time it crosses a grid plane: $(3 - 1) + (4 - 1) + (5 - 1) = 9$ crossings, since $3, 4, 5$ are pairwise coprime and no two crossings coincide.
  So it visits $1 + 9 = 10$ cubes.`, hint: 'Count the planes the line crosses.',
  check: () => { const S = new Set(), N = 2e6; for (let i = 0; i < N; i++) { const t = (i + 0.37) / N; S.add(floor(3 * t) + ',' + floor(4 * t) + ',' + floor(5 * t)); } return S.size; } },
{ topic: 'geo', diff: 4, q: R`How many diagonals of a regular $12$-gon are parallel to at least one of its sides?`,
  choices: ['12', '18', '24', '30', '54'], ans: '24',
  sol: R`Number the vertices $0$–$11$. Chord $\{i, j\}$ is parallel to side $\{k, k+1\}$ when $i + j \equiv 2k + 1 \pmod{12}$, which happens exactly when $i + j$ is odd.
  Pairs of opposite parity: $6 \cdot 6 = 36$, minus the $12$ sides: $24$.`, hint: 'Parallel chords have the same i + j mod 12.',
  check: () => { const P = range(0, 11).map(k => [Math.cos(k * PI / 6), Math.sin(k * PI / 6)]); const dir = (a, b) => { let t = Math.atan2(P[b][1] - P[a][1], P[b][0] - P[a][0]); t = ((t % PI) + PI) % PI; return t; }; const S = range(0, 11).map(k => dir(k, (k + 1) % 12)); let c = 0; for (const [i, j] of combos(range(0, 11), 2)) { if (j - i === 1 || j - i === 11) continue; const t = dir(i, j); if (S.some(s => abs(s - t) < 1e-9 || abs(abs(s - t) - PI) < 1e-9)) c++; } return c; } },
{ topic: 'geo', diff: 3, q: R`How many non-congruent isosceles triangles have integer side lengths and perimeter $30$?`,
  choices: ['5', '6', '7', '8', '14'], ans: '7',
  sol: R`Equal sides $b$ and base $30 - 2b$: need $30 - 2b > 0$ and $2b > 30 - 2b$, so $8 \le b \le 14$.
  That is $7$ triangles (including the equilateral one with $b = 10$).`, hint: 'Triangle inequality on the base.',
  check: () => { let c = 0; for (let a = 1; a < 30; a++) for (let b = a; b < 30; b++) { const e = 30 - a - b; if (e >= b && a + b > e && (a === b || b === e)) c++; } return c; } },
{ topic: 'geo', diff: 3, q: R`A rectangle is drawn inside a semicircle of radius $5$, with one side on the diameter. What is the largest possible area of the rectangle?`,
  choices: ['20', '24', '25', '25π/4', '50'], ans: '25',
  sol: R`With half-width $x$ and height $y$: $x^2 + y^2 = 25$ and area $2xy \le x^2 + y^2 = 25$ (AM–GM).
  Equality at $x = y = \frac{5}{\sqrt2}$.`, hint: '2xy ≤ x² + y².',
  check: () => maxOn(x => 2 * x * sqrt(25 - x * x), 0, 5) },
{ topic: ['geo', 'alg'], diff: 3, q: R`The point $(3, 4)$ is reflected in the line $y = 2x$. What is the sum of the coordinates of its image?`,
  choices: ['5', '31/5', '7', '33/5', '27/5'], ans: '31/5',
  sol: R`The image $(a, b)$ has its midpoint with $(3, 4)$ on the line and the segment perpendicular to it: $\frac{b - 4}{a - 3} = -\frac12$ and $\frac{b + 4}{2} = a + 3$.
  Solving gives $(a, b) = \left(\frac75, \frac{24}{5}\right)$, with sum $\frac{31}{5}$.`, hint: 'Midpoint on the line, segment perpendicular.',
  check: () => { const [a] = roots(a => { const b = 4 - (a - 3) / 2; return (b + 4) / 2 - (a + 3); }, -20, 20); return a + 4 - (a - 3) / 2; } },
{ topic: ['geo', 'logic'], diff: 3, q: R`How many minutes after $4{:}00$ are the hands of a clock first at right angles?`,
  choices: ['5', '60/11', '6', '30/11', '120/11'], ans: '60/11',
  sol: R`At $4{:}00$ the hour hand is $120^\circ$ ahead. The minute hand gains $5.5^\circ$ per minute and needs the gap to shrink to $90^\circ$.
  $30 \div 5.5 = \frac{60}{11}$ minutes.`, hint: 'The gap starts at 120°.',
  check: () => roots(t => (120 + 0.5 * t - 6 * t) - 90, 0.001, 30)[0] },
{ topic: ['geo', 'logic'], diff: 3, q: R`How many times in a $12$-hour period are the hands of a clock exactly at right angles?`,
  choices: ['11', '12', '22', '24', '44'], ans: '22',
  sol: R`The minute hand laps the hour hand $11$ times in $12$ hours, and each lap passes through $90^\circ$ and $270^\circ$ once.
  $2 \cdot 11 = 22$.`, hint: 'How many laps does the minute hand gain?',
  check: () => count(-10, 100, k => { const t = (90 + 180 * k) / 5.5; return t >= 0 && t < 720; }) },

// ---------- counting and probability ----------
{ topic: 'prob', diff: 4, q: R`Three different vertices of a regular octagon are chosen at random. What is the probability that the triangle they form contains the centre of the octagon in its interior?`,
  choices: ['1/8', '1/7', '1/4', '2/7', '3/8'], ans: '1/7',
  sol: R`Going around, the three gaps between chosen vertices add up to $8$. The centre is inside exactly when every gap is less than $4$, so the gaps are $3, 3, 2$ in some order.
  That gives $8$ triangles out of $\binom83 = 56$: probability $\frac17$.`, hint: 'Look at the arcs between the chosen vertices.',
  check: () => { const P = range(0, 7).map(k => [Math.cos(k * PI / 4), Math.sin(k * PI / 4)]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); return combos(P, 3).filter(([a, b, c]) => { const s = [cr(a, b, [0, 0]), cr(b, c, [0, 0]), cr(c, a, [0, 0])]; return s.every(x => x > 1e-9) || s.every(x => x < -1e-9); }).length / 56; } },
{ topic: 'prob', diff: 4, q: R`Three different numbers are chosen at random from $1, 2, \ldots, 10$. What is the probability that they are the side lengths of a triangle?`,
  choices: ['1/3', '5/12', '1/2', '7/12', '5/8'], ans: '5/12',
  sol: R`Count by the largest number $c$: pairs $a < b < c$ with $a + b > c$ number $0, 1, 2, 4, 6, 9, 12, 16$ for $c = 3, \ldots, 10$.
  $50$ of the $120$ triples: $\frac{5}{12}$.`, hint: 'Fix the largest side.',
  check: () => combos(range(1, 10), 3).filter(([a, b, c]) => a + b > c).length / 120 },
{ topic: 'prob', diff: 4, q: R`A path goes from $(0, 0)$ to $(6, 6)$ using unit steps right or up, and never goes above the line $y = x$. How many such paths are there?`,
  choices: ['42', '132', '429', '462', '924'], ans: '132',
  sol: R`This is the Catalan number $C_6 = \frac{1}{7}\binom{12}{6} = \frac{924}{7} = 132$.
  (The reflection trick: bad paths correspond to paths to $(5, 7)$, so the count is $\binom{12}{6} - \binom{12}{5} = 924 - 792$.)`, hint: 'Count all paths, subtract the reflected bad ones.',
  check: () => { const D = range(0, 6).map(() => Array(7).fill(0)); D[0][0] = 1; for (let x = 0; x <= 6; x++) for (let y = 0; y <= x; y++) if (x || y) D[x][y] = (x ? D[x - 1][y] : 0) + (y && y <= x ? D[x][y - 1] : 0); return D[6][6]; } },
{ topic: 'prob', diff: 4, q: R`How many strings of ten $0$s and $1$s contain no three consecutive $1$s?`,
  choices: ['274', '401', '504', '512', '927'], ans: '504',
  sol: R`Let $a_n$ count good strings of length $n$. A string ends in $0$, $01$ or $011$, so $a_n = a_{n-1} + a_{n-2} + a_{n-3}$.
  From $a_1, a_2, a_3 = 2, 4, 7$: $13, 24, 44, 81, 149, 274, 504$.`, hint: 'Classify by how the string ends.',
  check: () => count(0, 1023, m => !/111/.test(m.toString(2).padStart(10, '0'))) },
{ topic: 'prob', diff: 3, q: R`A fair coin is tossed until either HT or TT appears as two consecutive tosses. What is the probability that HT appears first?`,
  choices: ['1/4', '1/2', '2/3', '3/4', '7/8'], ans: '3/4',
  sol: R`Once an H appears, the next T completes HT before TT can happen. So TT wins only if the first two tosses are both T.
  $P(\text{HT first}) = 1 - \frac14 = \frac34$.`, hint: 'What happens after the first H?',
  check: () => { let st = { S: 1, H: 0, T: 0 }, win = 0; for (let n = 0; n < 200; n++) { win += st.H / 2; st = { S: 0, H: st.S / 2 + st.H / 2 + st.T / 2, T: st.S / 2 }; } return win; } },
{ topic: 'prob', diff: 4, q: R`What is the expected number of tosses of a fair coin needed to get two heads in a row?`,
  choices: ['4', '5', '6', '7', '8'], ans: '6',
  sol: R`Let $E$ be the expected count from scratch and $F$ after one head. $E = 1 + \frac12F + \frac12E$ and $F = 1 + \frac12 \cdot 0 + \frac12E$.
  Solving: $E = 6$.`, hint: 'Set up equations for the states.',
  check: () => { let p = [1, 0], e = 0; for (let n = 1; n < 400; n++) { const done = p[1] / 2; e += n * done; p = [(p[0] + p[1]) / 2, p[0] / 2]; } return e; } },
{ topic: 'prob', diff: 3, q: R`Two fair dice are rolled. What is the expected value of the (non-negative) difference between the two numbers?`,
  choices: ['5/3', '35/18', '2', '7/3', '5/2'], ans: '35/18',
  sol: R`Difference $d > 0$ occurs in $2(6 - d)$ of the $36$ outcomes.
  $\frac{1}{36}\sum_{d=1}^{5} 2d(6 - d) = \frac{2(5 + 8 + 9 + 8 + 5)}{36} = \frac{70}{36} = \frac{35}{18}$.`, hint: 'Count outcomes for each difference.',
  check: () => { let s = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) s += abs(a - b); return s / 36; } },
{ topic: 'prob', diff: 3, q: R`A three-digit number is chosen at random. What is the probability that its digits are strictly increasing from left to right?`,
  choices: ['1/10', '7/75', '2/25', '14/135', '1/12'], ans: '7/75',
  sol: R`Increasing digits cannot include $0$, and each $3$-set from $1$–$9$ gives one number: $\binom93 = 84$.
  $\frac{84}{900} = \frac{7}{75}$.`, hint: 'A set of digits has one increasing order.',
  check: () => count(100, 999, n => { const [a, b, c] = ds(n); return a < b && b < c; }) / 900 },
{ topic: 'prob', diff: 4, q: R`A bag holds $5$ red and $5$ blue marbles. Marbles are drawn one at a time without replacement until the first red one appears. What is the expected number of draws?`,
  choices: ['3/2', '5/3', '11/6', '2', '11/5'], ans: '11/6',
  sol: R`The $5$ reds split the $5$ blues into $6$ gaps, each holding $\frac56$ of a blue on average (by symmetry).
  The draws are the blues before the first red plus the red itself: $\frac56 + 1 = \frac{11}{6}$.`, hint: 'By symmetry, each gap between reds holds the same number of blues on average.',
  check: () => { let s = 0, n = 0; for (const c of combos(range(0, 9), 5)) { n++; s += Math.min(...c) + 1; } return s / n; } },
{ topic: ['prob', 'logic'], diff: 4, q: R`Five teams play a round robin (each pair plays once, no draws). In how many ways can the results turn out so that every team wins exactly two games?`,
  choices: ['12', '24', '32', '48', '120'], ans: '24',
  sol: R`Team $1$ beats $2$ of the other $4$: $\binom42 = 6$ ways. Once that is fixed, checking the remaining games shows each case extends in exactly $4$ ways.
  $6 \cdot 4 = 24$.`, hint: 'Fix one team\'s results first.',
  check: () => { const E = combos(range(0, 4), 2); let c = 0; for (let m = 0; m < 1024; m++) { const w = [0, 0, 0, 0, 0]; E.forEach(([a, b], k) => w[(m >> k) & 1 ? a : b]++); if (w.every(x => x === 2)) c++; } return c; } },
{ topic: ['prob', 'logic'], diff: 4, q: R`The digits $1$ to $9$ are placed in a $3 \times 3$ grid, one per cell, so that every row has an odd sum. In how many ways can this be done?`,
  choices: ['2880', '25920', '51840', '77760', '120960'], ans: '77760',
  sol: R`A row has an odd sum when it holds $1$ or $3$ odd digits. The $5$ odd digits must split as $3 + 1 + 1$: choose the full row ($3$ ways) and the odd cell in each other row ($3 \cdot 3$): $27$ patterns.
  Then place the odd digits ($5!$) and the even digits ($4!$): $27 \cdot 120 \cdot 24 = 77760$.`, hint: 'Track only which cells hold odd digits.',
  check: () => perms([1, 2, 3, 4, 5, 6, 7, 8, 9]).filter(p => [0, 3, 6].every(i => (p[i] + p[i + 1] + p[i + 2]) % 2)).length },

// ---------- logic ----------
{ topic: 'logic', diff: 4, q: R`Twelve people sit around a round table. Each is a knight (always truthful) or a knave (always lies), and at least one is a knight. Each says, "Exactly one of my two neighbours is a knave." How many knights are there?`,
  choices: ['4', '6', '8', '9', '12'], ans: '8',
  sol: R`A knave's statement is false, so its two neighbours are the same type. If a knave had a knave neighbour, that knave would too, and so on around the table: everyone would be a knave, which is ruled out. So every knave sits between two knights.
  Each knight has exactly one knave neighbour, so its other neighbour is a knight. This forces the pattern knight, knight, knave repeating.
  Twelve seats hold four copies of this pattern: $8$ knights.`, hint: 'Start from a knight and see what its neighbours must be.',
  check: () => { const S = new Set(); for (let m = 1; m < 4096; m++) { const k = i => (m >> ((i + 12) % 12)) & 1; if (range(0, 11).every(i => ((2 - k(i - 1) - k(i + 1)) === 1) === (k(i) === 1))) S.add(count(0, 11, k)); } return S.size === 1 ? [...S][0] : NaN; } },
{ topic: 'logic', diff: 4, q: R`A $3 \times 3$ grid of lights starts with every light off. Pressing a light toggles it and the lights directly above, below, left and right of it. What is the fewest presses that turns every light on?`,
  choices: ['3', '4', '5', '6', '9'], ans: '5',
  sol: R`Press the four corners and the centre. Each corner is toggled once, each edge light twice by corners and once by the centre, and the centre once.
  So all nine end up on. A search of all $2^9$ press sets shows no set of $4$ or fewer works.`, hint: 'Order does not matter, and pressing twice does nothing.',
  check: () => { let best = 99; for (let m = 0; m < 512; m++) { const p = (r, c) => r >= 0 && r < 3 && c >= 0 && c < 3 ? (m >> (3 * r + c)) & 1 : 0; let ok = true; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!((p(r, c) + p(r - 1, c) + p(r + 1, c) + p(r, c - 1) + p(r, c + 1)) % 2)) ok = false; if (ok) best = Math.min(best, m.toString(2).split('1').length - 1); } return best; } },
]);
})();
