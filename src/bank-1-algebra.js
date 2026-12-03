// bank-1-algebra.js: original contest problems, algebra. Each check() recomputes the answer independently (brute force or numerics).
// Fields: topic, diff (1-5), q, choices (5 = multiple choice; omit for short answer), ans, sol (one step per line), hint, check.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, sum, roots, gcd } = MM.chk;
MM.addBank([
{ topic: 'alg', diff: 1, q: R`The sum of three consecutive integers is $141$. What is the largest of them?`, ans: '48',
  sol: R`Call them $n-1, n, n+1$; the sum is $3n = 141$, so $n = 47$.
  The largest is $48$.`, hint: 'The middle one is the average.',
  check: () => { for (let n = 0; n < 100; n++) if (n + n + 1 + n + 2 === 141) return n + 2; } },
{ topic: 'alg', diff: 3, q: R`Real numbers $a$ and $b$ satisfy $a + b = 7$ and $ab = 10$. Find $a^3 + b^3$.`, choices: ['117', '123', '133', '143', '153'], ans: '133',
  sol: R`$a^3 + b^3 = (a+b)^3 - 3ab(a+b)$.
  $= 343 - 3(10)(7) = 343 - 210 = 133$.`, hint: R`Expand $(a+b)^3$.`,
  check: () => { const [a, b] = roots(t => t * t - 7 * t + 10, -20, 20); return a ** 3 + b ** 3; } },
{ topic: 'alg', diff: 2, q: R`How many even positive integers $x$ satisfy $(x - 3)(x - 15) < 0$?`, ans: '6',
  sol: R`The product is negative strictly between the roots: $3 < x < 15$.
  The even integers there are $4, 6, 8, 10, 12, 14$: six of them.`, hint: 'Find where the parabola is below zero.',
  check: () => count(1, 100, x => x % 2 === 0 && (x - 3) * (x - 15) < 0) },
{ topic: 'alg', diff: 3, q: R`The quadratic $x^2 + bx + 36$ has two distinct positive integer roots. How many values of $b$ are possible?`, ans: '4',
  sol: R`The roots $r < s$ satisfy $rs = 36$: $(1,36), (2,18), (3,12), (4,9)$.
  Each pair gives a different $b = -(r+s)$, so there are $4$ values.`, hint: 'Vieta: the roots multiply to 36.',
  check: () => { const bs = new Set(); for (let r = 1; r <= 36; r++) for (let s = r + 1; s <= 36; s++) if (r * s === 36) bs.add(-(r + s)); return bs.size; } },
{ topic: 'alg', diff: 3, q: R`Find the sum of all integers $n$ for which $\dfrac{n^2 + 3n + 6}{n + 1}$ is an integer.`, ans: '-6',
  sol: R`Divide: $n^2 + 3n + 6 = (n+1)(n+2) + 4$.
  So $n + 1$ must divide $4$: $n + 1 \in \{\pm1, \pm2, \pm4\}$, giving $n \in \{0, -2, 1, -3, 3, -5\}$.
  Their sum is $-6$.`, hint: 'Do the polynomial division and look at the remainder.',
  check: () => sum(-1000, 1000, n => n !== -1 && (n * n + 3 * n + 6) % (n + 1) === 0 ? n : 0) },
{ topic: 'alg', diff: 3, q: R`Find the sum $1 + \frac23 + \frac{3}{9} + \frac{4}{27} + \frac{5}{81} + \cdots$.`, choices: ['2', '9/4', '5/2', '3', '7/2'], ans: '9/4',
  sol: R`Call the sum $S$. Then $\frac S3 = \frac13 + \frac29 + \frac{3}{27} + \cdots$.
  Subtract: $\frac{2S}{3} = 1 + \frac13 + \frac19 + \cdots = \frac32$.
  So $S = \frac94$.`, hint: 'Multiply by the ratio and subtract.',
  check: () => sum(1, 200, n => n / 3 ** (n - 1)) },
{ topic: 'alg', diff: 4, q: R`Let $f(x) = x^2 - 4x + 7$. How many real numbers $x$ satisfy $f(f(x)) = 7$?`, ans: '2',
  sol: R`$f(y) = 7$ means $y^2 - 4y = 0$, so $y = 0$ or $y = 4$.
  $f(x) = 0$: $x^2 - 4x + 7 = 0$ has discriminant $-12$, so no real roots.
  $f(x) = 4$: $x^2 - 4x + 3 = 0$, so $x = 1, 3$. Total: $2$.`, hint: 'Solve the outer equation first.',
  check: () => { const f = x => x * x - 4 * x + 7; return roots(x => f(f(x)) - 7, -20, 20).length; } },
{ topic: 'alg', diff: 2, q: R`For how many integers $n$ is $n^2 - 20n + 96$ negative?`, choices: ['2', '3', '4', '5', '6'], ans: '3',
  sol: R`$n^2 - 20n + 96 = (n - 8)(n - 12) < 0$ when $8 < n < 12$.
  That is $n = 9, 10, 11$.`, hint: 'Factor.',
  check: () => count(-100, 100, n => n * n - 20 * n + 96 < 0) },
{ topic: 'alg', diff: 4, q: R`A quadratic $P$ has $P(1) = 2$, $P(2) = 5$ and $P(3) = 10$. Find $P(5)$.`, choices: ['24', '25', '26', '27', '28'], ans: '26',
  sol: R`First differences are $3, 5$; the second difference is $2$, so the leading coefficient is $1$.
  Continue: $P(4) = 10 + 7 = 17$, $P(5) = 17 + 9 = 26$. (Indeed $P(x) = x^2 + 1$.)`, hint: 'Use finite differences.',
  check: () => { const xs = [1, 2, 3], ys = [2, 5, 10], x = 5; return xs.reduce((s, xi, i) => s + ys[i] * xs.reduce((p, xj, j) => j === i ? p : p * (x - xj) / (xi - xj), 1), 0); } },
{ topic: 'alg', diff: 4, q: R`Let $a, b, c$ be the roots of $x^3 - 4x^2 + x + 5 = 0$. Find $(a + 1)(b + 1)(c + 1)$.`, ans: '1',
  sol: R`With $P(x) = (x - a)(x - b)(x - c)$, we have $P(-1) = -(a+1)(b+1)(c+1)$.
  $P(-1) = -1 - 4 - 1 + 5 = -1$, so the product is $1$.`, hint: R`Evaluate the polynomial at $x = -1$.`,
  check: () => roots(x => x ** 3 - 4 * x * x + x + 5, -10, 10).reduce((p, r) => p * (r + 1), 1) },
{ topic: 'alg', diff: 4, q: R`The number $\sqrt{7 + 4\sqrt3}$ equals $a + \sqrt b$ for positive integers $a$ and $b$. Find $a + b$.`, choices: ['4', '5', '6', '7', '8'], ans: '5',
  sol: R`Try $(a + \sqrt b)^2 = a^2 + b + 2a\sqrt b = 7 + 4\sqrt3$.
  $a = 2$, $b = 3$ works: $4 + 3 + 4\sqrt3$. So $a + b = 5$.`, hint: R`Square $a + \sqrt b$ and match terms.`,
  check: () => { const v = Math.sqrt(7 + 4 * Math.sqrt(3)); for (let a = 1; a <= 10; a++) for (let b = 1; b <= 50; b++) if (Math.abs(a + Math.sqrt(b) - v) < 1e-9) return a + b; } },
{ topic: 'alg', diff: 1, q: R`The sum of the first $n$ positive odd integers is $361$. Find $n$.`, ans: '19',
  sol: R`The sum of the first $n$ odd numbers is $n^2$.
  $n^2 = 361$, so $n = 19$.`, hint: R`$1 + 3 + 5 + \cdots$ gives perfect squares.`,
  check: () => { let s = 0; for (let n = 1; ; n++) { s += 2 * n - 1; if (s === 361) return n; } } },
{ topic: 'alg', diff: 4, q: R`The sum of the first $10$ terms of an arithmetic sequence is $100$ and the sum of the first $20$ terms is $400$. Find the sum of the first $30$ terms.`, ans: '900',
  sol: R`$S_n = An^2 + Bn$. Then $100A + 10B = 100$ and $400A + 20B = 400$.
  Solving gives $A = 1$, $B = 0$, so $S_{30} = 900$.`, hint: R`$S_n$ is a quadratic in $n$ with no constant term.`,
  check: () => { for (let a = -50; a <= 50; a += 0.5) for (let d = -10; d <= 10; d += 0.5) { const S = n => n * (2 * a + (n - 1) * d) / 2; if (S(10) === 100 && S(20) === 400) return S(30); } } },
{ topic: 'alg', diff: 1, q: R`Which of these is largest?`, choices: ['2^(30)', '3^(20)', '5^(12)', '6^(10)', '7^(10)'], ans: '3^(20)',
  sol: R`Use a common exponent of $10$: $2^{30} = 8^{10}$ and $3^{20} = 9^{10}$, which beats $6^{10}$, $7^{10}$ and $8^{10}$.
  $5^{12} = 25\cdot 5^{10}$, while $9^{10} = (1.8)^{10}\cdot 5^{10}$ and $(1.8)^{10} > (1.8^2)^5 = 3.24^5 > 25$.
  So $3^{20}$ is largest.`, hint: 'Rewrite with a common exponent.',
  check: () => Math.max(2 ** 30, 3 ** 20, 5 ** 12, 6 ** 10, 7 ** 10) },
{ topic: 'alg', diff: 4, q: R`How many ordered pairs of positive integers $(x, y)$ satisfy $\frac1x + \frac1y = \frac16$?`, ans: '9',
  sol: R`Clear denominators: $6y + 6x = xy$, so $(x - 6)(y - 6) = 36$.
  Both factors are positive (each of $x, y$ exceeds $6$), so each divisor of $36$ gives one pair.
  $36$ has $9$ divisors.`, hint: "Simon's favourite factoring trick.",
  check: () => count(7, 100, x => (6 * x) % (x - 6) === 0) },
{ topic: 'alg', diff: 5, q: R`A function satisfies $f(x) + 2f(1 - x) = 3x$ for all real $x$. Find $f(2)$.`, choices: ['-5', '-4', '-2', '2', '4'], ans: '-4',
  sol: R`Replace $x$ by $1 - x$: $f(1-x) + 2f(x) = 3 - 3x$.
  Double this and subtract the original: $3f(x) = 6 - 9x$, so $f(x) = 2 - 3x$.
  $f(2) = -4$.`, hint: R`Substitute $1 - x$ for $x$ to get a second equation.`,
  check: () => { const a1 = 1, b1 = 2, c1 = 6, a2 = 2, b2 = 1, c2 = -3; return (c1 * b2 - b1 * c2) / (a1 * b2 - b1 * a2); } },
{ topic: 'alg', diff: 4, q: R`When $x^{101} + x^{50}$ is divided by $x^2 - 1$, the remainder is $ax + b$. Find $10a + b$.`, ans: '11',
  sol: R`Plug in $x = 1$: $a + b = 2$. Plug in $x = -1$: $-a + b = -1 + 1 = 0$.
  So $a = b = 1$, and $10a + b = 11$.`, hint: R`Evaluate at the roots of $x^2 - 1$.`,
  check: () => { const r = [0, 0]; for (const e of [101, 50]) r[e % 2]++; return 10 * r[1] + r[0]; } },
{ topic: 'alg', diff: 5, q: R`Find the minimum value of $\dfrac{x^2 + 7}{\sqrt{x^2 + 3}}$ over all real $x$.`, ans: '4',
  sol: R`Let $t = \sqrt{x^2 + 3} \ge \sqrt3$. The expression is $\frac{t^2 + 4}{t} = t + \frac4t$.
  By AM-GM, $t + \frac4t \ge 4$, with equality at $t = 2$ (which is allowed, since $2 \ge \sqrt3$, at $x = \pm1$).`, hint: R`Substitute $t = \sqrt{x^2+3}$.`,
  check: () => MM.chk.minOn(x => (x * x + 7) / Math.sqrt(x * x + 3), -10, 10) },
{ topic: 'alg', diff: 3, q: R`What is the largest integer $n$ with $n^2 + 20n < 2024$?`, ans: '36',
  sol: R`Complete the square: $(n + 10)^2 < 2124$.
  $46^2 = 2116 < 2124 < 2209 = 47^2$, so $n + 10 \le 46$ and $n = 36$.`, hint: 'Complete the square.',
  check: () => { let best; for (let n = -100; n <= 100; n++) if (n * n + 20 * n < 2024) best = n; return best; } },
{ topic: 'alg', diff: 4, q: R`Let $f(x) = \dfrac{x}{x - 1}$. Find $f(f(f(f(5))))$.`, choices: ['5/4', '5/3', '2', '4', '5'], ans: '5',
  sol: R`$f(5) = \frac54$, and $f\!\left(\frac54\right) = \frac{5/4}{1/4} = 5$.
  So $f(f(x)) = x$ here, and four applications return $5$.`, hint: 'Compute two steps and look for a cycle.',
  check: () => { let x = 5; for (let i = 0; i < 4; i++) x = x / (x - 1); return x; } },
{ topic: 'alg', diff: 3, q: R`A sequence has $a_1 = 1$ and $a_{n+1} = a_n + 2n$. Find $a_{20}$.`, ans: '381',
  sol: R`$a_{20} = 1 + 2(1 + 2 + \cdots + 19) = 1 + 2\cdot 190$.
  $= 381$.`, hint: 'Add up the increments.',
  check: () => { let a = 1; for (let n = 1; n < 20; n++) a += 2 * n; return a; } },
{ topic: 'alg', diff: 4, q: R`How many real solutions does $(x^2 - 4x + 2)^2 - 3(x^2 - 4x + 2) + 2 = 0$ have?`, choices: ['0', '1', '2', '3', '4'], ans: '4',
  sol: R`Let $u = x^2 - 4x + 2$: $u^2 - 3u + 2 = 0$, so $u = 1$ or $u = 2$.
  $x^2 - 4x + 1 = 0$ has two real roots; $x^2 - 4x = 0$ gives $x = 0, 4$.
  All four are distinct, so there are $4$ solutions.`, hint: 'Substitute for the repeated quadratic.',
  check: () => roots(x => { const u = x * x - 4 * x + 2; return u * u - 3 * u + 2; }, -10.0001, 10).length },
{ topic: 'alg', diff: 5, q: R`Let $p(x) = x^2 + ax + b$ have integer roots, with $p(1) = -8$ and $a, b$ integers. If one root is $5$, find the other root.`, ans: '-1',
  sol: R`$p(x) = (x - 5)(x - r)$, so $p(1) = (-4)(1 - r) = -8$.
  $1 - r = 2$, so $r = -1$.`, hint: 'Write p in factored form.',
  check: () => { for (let r = -50; r <= 50; r++) if ((1 - 5) * (1 - r) === -8) return r; } },
]);
})();
