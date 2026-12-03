// bank-2-number-theory.js: original contest problems, number theory. Checks are brute force.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, sum, isPrime, divisors, gcd, modpow } = MM.chk;
const nd = n => divisors(n).length;
const vp = (n, p) => { let c = 0; for (let k = 1; k <= n; k++) { let m = k; while (m % p === 0) { c++; m /= p; } } return c; }; // exponent of p in n!
const digits = n => String(n).split('').map(Number);
MM.addBank([
{ topic: 'nt', diff: 2, q: R`How many integers from $1$ to $200$ are divisible by $3$ or $5$?`, choices: ['87', '90', '93', '96', '99'], ans: '93',
  sol: R`Multiples of $3$: $66$. Multiples of $5$: $40$. Multiples of $15$: $13$.
  Inclusion-exclusion: $66 + 40 - 13 = 93$.`, hint: 'Inclusion-exclusion.', check: () => count(1, 200, n => n % 3 === 0 || n % 5 === 0) },
{ topic: 'nt', diff: 3, q: R`How many zeros are at the end of $125!$?`, choices: ['25', '28', '30', '31', '32'], ans: '31',
  sol: R`Count factors of $5$: $\lfloor125/5\rfloor + \lfloor125/25\rfloor + \lfloor125/125\rfloor = 25 + 5 + 1$.
  $= 31$ (there are more than enough 2s).`, hint: 'Count factors of 5.', check: () => vp(125, 5) },
{ topic: 'nt', diff: 3, q: R`What is the smallest positive integer with exactly $10$ positive divisors?`, ans: '48',
  sol: R`$10 = 10$ or $5\cdot2$, so $n = p^9$ or $n = p^4q$.
  Smallest: $2^9 = 512$ or $2^4\cdot3 = 48$. The answer is $48$.`, hint: 'Factor 10 to find the possible exponent patterns.',
  check: () => { for (let n = 1; ; n++) if (nd(n) === 10) return n; } },
{ topic: 'nt', diff: 3, q: R`Find the remainder when $1! + 2! + 3! + \cdots + 50!$ is divided by $12$.`, choices: ['0', '3', '6', '9', '11'], ans: '9',
  sol: R`For $n \ge 4$, $n!$ is a multiple of $24$, so of $12$.
  Remainder $= 1 + 2 + 6 = 9$.`, hint: 'Most terms are multiples of 12.',
  check: () => { let f = 1, s = 0; for (let n = 1; n <= 50; n++) { f = f * n % 12; s = (s + f) % 12; } return s; } },
{ topic: 'nt', diff: 2, q: R`Find the sum of the digits of $10^{20} - 20$.`, ans: '170',
  sol: R`$10^{20} - 20 = 99\ldots980$: eighteen $9$s, then $8$, then $0$.
  Digit sum $= 18\cdot9 + 8 = 170$.`, hint: 'Write out a small case like 10000 − 20.',
  check: () => String(10n ** 20n - 20n).split('').reduce((s, d) => s + +d, 0) },
{ topic: 'nt', diff: 3, q: R`How many three-digit positive integers have digits that sum to $9$?`, ans: '45',
  sol: R`Write $a + b + c = 9$ with $a \ge 1$; let $a' = a - 1$: $a' + b + c = 8$.
  Stars and bars: $\binom{10}{2} = 45$ (no digit can exceed $9$).`, hint: 'Stars and bars.',
  check: () => count(100, 999, n => digits(n).reduce((a, b) => a + b) === 9) },
{ topic: 'nt', diff: 3, q: R`How many positive divisors of $2^4\cdot3^3\cdot5^2$ are perfect squares?`, choices: ['6', '8', '10', '12', '18'], ans: '12',
  sol: R`A square divisor uses even exponents: $2^{0,2,4}$, $3^{0,2}$, $5^{0,2}$.
  $3\cdot2\cdot2 = 12$.`, hint: 'All exponents must be even.',
  check: () => divisors(16 * 27 * 25).filter(d => Number.isInteger(Math.sqrt(d))).length },
{ topic: 'nt', diff: 4, q: R`How many positive integers $n \le 1000$ are perfect squares or perfect cubes?`, choices: ['36', '37', '38', '39', '41'], ans: '38',
  sol: R`Squares: $31$ ($31^2 = 961$). Cubes: $10$. Both (sixth powers): $1, 64, 729$, so $3$.
  $31 + 10 - 3 = 38$.`, hint: 'Inclusion-exclusion; overlaps are sixth powers.',
  check: () => count(1, 1000, n => Math.round(Math.sqrt(n)) ** 2 === n || Math.round(Math.cbrt(n)) ** 3 === n) },
{ topic: 'nt', diff: 2, q: R`Find the sum of all positive integers $n$ for which $\dfrac{n + 30}{n}$ is an integer.`, ans: '72',
  sol: R`$\frac{n + 30}{n} = 1 + \frac{30}{n}$, so $n$ divides $30$.
  Sum of divisors of $30$: $(1+2)(1+3)(1+5) = 72$.`, hint: 'Split the fraction.',
  check: () => sum(1, 100, n => (n + 30) % n === 0 ? n : 0) },
{ topic: 'nt', diff: 3, q: R`How many ordered pairs of positive integers $(a, b)$ satisfy $ab = 360$?`, ans: '24',
  sol: R`Each divisor $a$ of $360$ determines $b$.
  $360 = 2^3\cdot3^2\cdot5$ has $4\cdot3\cdot2 = 24$ divisors.`, hint: 'Count divisors.', check: () => count(1, 360, a => 360 % a === 0) },
{ topic: 'nt', diff: 3, q: R`For how many positive integers $n \le 100$ is $n^2 + 1$ divisible by $5$?`, ans: '40',
  sol: R`Need $n^2 \equiv 4 \pmod 5$, i.e. $n \equiv 2$ or $3 \pmod 5$.
  Two residues out of every five: $40$ values.`, hint: 'Work mod 5.', check: () => count(1, 100, n => (n * n + 1) % 5 === 0) },
{ topic: 'nt', diff: 4, q: R`What is the smallest positive integer $n$ such that $n!$ is divisible by $1000$?`, ans: '15',
  sol: R`$1000 = 2^3\cdot5^3$; factors of $2$ are plentiful, so we need three factors of $5$.
  $15!$ contains $5, 10, 15$: exactly three. $14!$ has only two.`, hint: 'Count factors of 5.',
  check: () => { let f = 1n; for (let n = 1; ; n++) { f *= BigInt(n); if (f % 1000n === 0n) return n; } } },
{ topic: 'nt', diff: 4, q: R`As $n$ ranges over the positive integers, what is the largest possible value of $\gcd(n^2 + 1, (n+1)^2 + 1)$?`, choices: ['1', '2', '3', '5', '10'], ans: '5',
  sol: R`A common divisor $d$ divides the difference $2n + 1$.
  Then $d$ divides $4(n^2 + 1) - (2n+1)(2n-1) = 5$.
  At $n = 2$: $\gcd(5, 10) = 5$, so $5$ is achieved.`, hint: 'Use the Euclidean algorithm on the expressions.',
  check: () => { let m = 0; for (let n = 1; n <= 2000; n++) m = Math.max(m, gcd(n * n + 1, (n + 1) ** 2 + 1)); return m; } },
{ topic: 'nt', diff: 2, q: R`How many two-digit positive integers equal $4$ times the sum of their digits?`, ans: '4',
  sol: R`$10a + b = 4a + 4b$ gives $b = 2a$.
  $a = 1, 2, 3, 4$: the numbers $12, 24, 36, 48$.`, hint: 'Write the number as 10a + b.',
  check: () => count(10, 99, n => n === 4 * digits(n).reduce((a, b) => a + b)) },
{ topic: 'nt', diff: 4, q: R`What are the last two digits of $7^{100}$? (Give the two-digit number as an integer.)`, ans: '1',
  sol: R`$7^4 = 2401 \equiv 1 \pmod{100}$.
  $7^{100} = (7^4)^{25} \equiv 1$, so the last two digits are $01$.`, hint: 'Find a small power of 7 ending in 01.', check: () => modpow(7, 100, 100) },
{ topic: 'nt', diff: 5, q: R`How many positive divisors of $30^4$ are not divisors of $30^3$?`, choices: ['51', '59', '61', '64', '125'], ans: '61',
  sol: R`$30^4 = 2^4 3^4 5^4$ has $5^3 = 125$ divisors; $30^3$ has $4^3 = 64$.
  Every divisor of $30^3$ divides $30^4$, so the answer is $125 - 64 = 61$.`, hint: 'Count both and subtract.',
  check: () => divisors(810000).filter(d => 27000 % d !== 0).length },
{ topic: 'nt', diff: 2, q: R`What is the smallest prime $p$ such that $p + 10$ and $p + 20$ are also prime?`, ans: '3',
  sol: R`$p = 2$: $12$ is not prime.
  $p = 3$: $13$ and $23$ are prime. So $p = 3$.`, hint: 'Just try small primes.',
  check: () => { for (let p = 2; ; p++) if (isPrime(p) && isPrime(p + 10) && isPrime(p + 20)) return p; } },
{ topic: 'nt', diff: 3, q: R`How many integers $x$ with $1 \le x \le 1000$ satisfy $x \equiv 2 \pmod 3$ and $x \equiv 3 \pmod 5$?`, ans: '67',
  sol: R`By CRT, $x \equiv 8 \pmod{15}$.
  $x = 8, 23, \dots$; the largest is $8 + 15\cdot66 = 998$, giving $67$ values.`, hint: 'Combine the congruences.',
  check: () => count(1, 1000, x => x % 3 === 2 && x % 5 === 3) },
{ topic: 'nt', diff: 2, q: R`Find the remainder when $1 + 2 + 3 + \cdots + 2025$ is divided by $9$.`, choices: ['0', '1', '3', '6', '8'], ans: '0',
  sol: R`The sum is $\frac{2025\cdot2026}{2} = 2025\cdot1013$.
  $2025 = 81\cdot25$ is a multiple of $9$, so the remainder is $0$.`, hint: 'Use the formula for the sum.',
  check: () => { let s = 0; for (let n = 1; n <= 2025; n++) s = (s + n) % 9; return s; } },
{ topic: 'nt', diff: 4, q: R`$N$ has no prime factors other than $2$ and $3$, is divisible by $36$, and has exactly $12$ positive divisors. Find the smallest such $N$.`, ans: '72',
  sol: R`$N = 2^a3^b$ with $a, b \ge 2$ and $(a+1)(b+1) = 12$.
  Options: $(a, b) = (2, 3)$ giving $108$, or $(3, 2)$ giving $72$.
  Smallest: $72$.`, hint: 'Count divisors from the exponents.',
  check: () => { for (let n = 36; ; n += 36) { let m = n; while (m % 2 === 0) m /= 2; while (m % 3 === 0) m /= 3; if (m === 1 && nd(n) === 12) return n; } } },
{ topic: 'nt', diff: 4, q: R`How many positive integers $n < 1000$ have digit sum $10$?`, ans: '63',
  sol: R`Count digit strings $abc$ (allowing leading zeros) with $a + b + c = 10$: $\binom{12}{2} = 66$.
  Remove the three with a digit equal to $10$: $66 - 3 = 63$.`, hint: 'Stars and bars, then remove invalid digits.',
  check: () => count(1, 999, n => digits(n).reduce((a, b) => a + b) === 10) },
{ topic: 'nt', diff: 4, q: R`How many perfect squares divide $12!$?`, choices: ['24', '30', '36', '42', '48'], ans: '36',
  sol: R`$12! = 2^{10}\cdot3^5\cdot5^2\cdot7\cdot11$.
  Even exponents: $2$: $6$ choices, $3$: $3$, $5$: $2$, $7$ and $11$: $1$ each.
  $6\cdot3\cdot2 = 36$.`, hint: 'Factor 12! with Legendre.',
  check: () => { const F = 479001600; return count(1, 21900, k => F % (k * k) === 0); } },
{ topic: 'nt', diff: 3, q: R`The four-digit number $\overline{3AB5}$ is divisible by $45$. How many such numbers are there?`, ans: '11',
  sol: R`It ends in $5$, so it is divisible by $5$. For $9$: $3 + A + B + 5$ must be a multiple of $9$, so $A + B = 1$ or $10$.
  $A + B = 1$: $2$ ways. $A + B = 10$: $9$ ways ($A = 1, \dots, 9$).
  Total $11$.`, hint: R`$45 = 5\cdot9$.`,
  check: () => count(0, 99, ab => (3005 + 10 * ab) % 45 === 0) },
{ topic: 'nt', diff: 4, q: R`Find the remainder when $2025^{2025}$ is divided by $7$.`, ans: '1',
  sol: R`$2025 = 7\cdot289 + 2$, so we need $2^{2025} \bmod 7$.
  $2^3 \equiv 1$ and $2025 = 3\cdot675$, so the remainder is $1$.`, hint: 'Reduce the base first.', check: () => modpow(2025, 2025, 7) },
{ topic: 'nt', diff: 3, q: R`How many integers $1 \le n \le 500$ are divisible by exactly one of $4$ and $6$?`, ans: '126',
  sol: R`Multiples of $4$: $125$; of $6$: $83$; of both (i.e. of $12$): $41$.
  Exactly one: $125 + 83 - 2\cdot41 = 126$.`, hint: 'Subtract the overlap twice.',
  check: () => count(1, 500, n => (n % 4 === 0) !== (n % 6 === 0)) },
{ topic: 'nt', diff: 5, q: R`When $2025!$ is written in base $12$, how many zeros does it end with?`, choices: ['1006', '1008', '1010', '1012', '2017'], ans: '1008',
  sol: R`$12 = 2^2\cdot3$. Count: $v_2(2025!) = 1012 + 506 + 253 + 126 + 63 + 31 + 15 + 7 + 3 + 1 = 2017$.
  $v_3(2025!) = 675 + 225 + 75 + 25 + 8 + 2 = 1010$.
  Zeros $= \min(\lfloor 2017/2\rfloor, 1010) = 1008$.`, hint: 'Count 2s and 3s separately.',
  check: () => Math.min(Math.floor(vp(2025, 2) / 2), vp(2025, 3)) },
{ topic: 'nt', diff: 2, q: R`Three consecutive primes have sum $49$. What is the largest of them?`, ans: '19',
  sol: R`The average is about $16$; try $13, 17, 19$.
  $13 + 17 + 19 = 49$. The largest is $19$.`, hint: 'Primes near 49/3.',
  check: () => { const P = []; for (let n = 2; n < 100; n++) if (isPrime(n)) P.push(n); for (let i = 0; i + 2 < P.length; i++) if (P[i] + P[i + 1] + P[i + 2] === 49) return P[i + 2]; } },
{ topic: 'nt', diff: 2, q: R`How many positive integers less than $1000$ are divisible by $7$ but not by $11$?`, ans: '130',
  sol: R`Multiples of $7$: $142$. Multiples of $77$: $12$.
  $142 - 12 = 130$.`, hint: 'Remove the multiples of 77.', check: () => count(1, 999, n => n % 7 === 0 && n % 11 !== 0) },
{ topic: 'nt', diff: 4, q: R`What is the smallest positive integer that leaves remainder $1$ when divided by each of $2, 3, 4, 5, 6$ and is divisible by $7$?`, choices: ['121', '241', '301', '361', '421'], ans: '301',
  sol: R`$n = 60k + 1$ (60 is the LCM of 2 through 6).
  $60k + 1 \equiv 4k + 1 \equiv 0 \pmod 7$ gives $k \equiv 5$, so $n = 301$.`, hint: 'n − 1 is a multiple of 60.',
  check: () => { for (let n = 1; ; n++) if ([2, 3, 4, 5, 6].every(m => n % m === 1) && n % 7 === 0) return n; } },
{ topic: 'nt', diff: 4, q: R`How many ordered pairs of positive integers $(m, n)$ satisfy $m^2 - n^2 = 96$?`, ans: '4',
  sol: R`$(m - n)(m + n) = 96$ with both factors the same parity, so both even, and $m - n < m + n$.
  Pairs: $(2, 48), (4, 24), (6, 16), (8, 12)$. That's $4$.`, hint: 'Factor as a difference of squares.',
  check: () => { let c = 0; for (let m = 1; m <= 100; m++) for (let n = 1; n < m; n++) if (m * m - n * n === 96) c++; return c; } },
{ topic: 'nt', diff: 3, q: R`What is the $2025$th digit after the decimal point in the decimal expansion of $\frac17$?`, ans: '2',
  sol: R`$\frac17 = 0.\overline{142857}$, period $6$.
  $2025 \equiv 3 \pmod 6$, and the third digit of the block is $2$.`, hint: 'The digits repeat every 6.',
  check: () => { let r = 1, d; for (let i = 0; i < 2025; i++) { r *= 10; d = Math.floor(r / 7); r %= 7; } return d; } },
{ topic: 'nt', diff: 4, q: R`Find the sum of all two-digit positive integers $n$ such that $n^2$ ends in the two digits of $n$.`, ans: '101',
  sol: R`We need $n(n - 1) \equiv 0 \pmod{100}$; since $n$ and $n - 1$ are coprime, one is divisible by $4$ and the other by $25$.
  Two-digit solutions: $25$ ($24$ divisible by $4$) and $76$ ($75$ divisible by $25$).
  Sum: $101$.`, hint: 'n and n − 1 share no factors.', check: () => sum(10, 99, n => (n * n) % 100 === n ? n : 0) },
{ topic: 'nt', diff: 3, q: R`For how many positive integers $n$ is $\dfrac{n + 12}{n - 3}$ an integer?`, choices: ['4', '5', '6', '7', '8'], ans: '5',
  sol: R`$\frac{n + 12}{n - 3} = 1 + \frac{15}{n - 3}$, so $n - 3$ divides $15$.
  $n - 3 \in \{1, 3, 5, 15, -1\}$ give positive $n$: $4, 6, 8, 18, 2$. ($-3$ gives $0$; $-5, -15$ negative.)
  That is $5$ values.`, hint: 'Split off the integer part.',
  check: () => count(1, 1000, n => n !== 3 && (n + 12) % (n - 3) === 0) },
{ topic: 'nt', diff: 4, q: R`Find the remainder when $1^2 + 2^2 + 3^2 + \cdots + 100^2$ is divided by $11$.`, choices: ['0', '1', '2', '5', '10'], ans: '1',
  sol: R`The sum is $\frac{100\cdot101\cdot201}{6} = 338350$.
  $338350 = 11\cdot30759 + 1$, so the remainder is $1$.`, hint: R`Use $\sum k^2 = \frac{n(n+1)(2n+1)}{6}$.`,
  check: () => sum(1, 100, k => k * k) % 11 },
{ topic: 'nt', diff: 5, q: R`How many positive integers $n \le 2025$ satisfy $\gcd(n, 2025) = 1$?`, ans: '1080',
  sol: R`$2025 = 3^4\cdot5^2$.
  $\varphi(2025) = 2025\cdot\frac23\cdot\frac45 = 1080$.`, hint: "Euler's totient.",
  check: () => count(1, 2025, n => gcd(n, 2025) === 1) },
]);
})();
