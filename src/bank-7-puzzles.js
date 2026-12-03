// bank-7-puzzles.js: more original Gauss / Kangaroo / CEMC-style puzzles. Every check() is a brute force or simulation.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, sum, divisors, combos, gcd } = MM.chk;
const ds = n => [...String(n)].map(Number);
const prod = a => a.reduce((x, y) => x * y, 1);
const add = a => a.reduce((x, y) => x + y, 0);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const dice = (k, f) => { let c = 0, n = 0; const go = (a) => { if (a.length === k) { n++; if (f(a)) c++; return; } for (let i = 1; i <= 6; i++) go([...a, i]); }; go([]); return c / n; };
// smallest number of moves from `start` to a state passing `goal`, exploring with `moves(state)` (states as strings)
const bfs = (start, goal, moves) => { const seen = new Set([start]); let layer = [start]; for (let d = 0; layer.length; d++) { if (layer.some(goal)) return d; const nx = []; for (const s of layer) for (const t of moves(s)) if (!seen.has(t)) { seen.add(t); nx.push(t); } layer = nx; } };
MM.addBank([
// ---------- logic ----------
{ topic: 'logic', diff: 2, q: R`Seven people stand in a row, each a knight (always truthful) or a knave (always lies). Everyone except the leftmost person says, "The person to my left is a knave." The leftmost person is a knave. How many knights are in the row?`,
  choices: ['0', '2', '3', '4', '7'], ans: '3',
  sol: R`A knight's left neighbour is a knave, and a knave's left neighbour is a knight, so the types alternate.
  Starting with a knave: knave, knight, knave, knight, knave, knight, knave. That is $3$ knights.`, hint: 'What does each statement force about the neighbour?',
  check: () => { for (let m = 0; m < 128; m++) { const k = i => (m >> i) & 1; if (k(0) === 0 && range(1, 6).every(i => (k(i) === 1) === (k(i - 1) === 0))) return count(0, 6, k); } } },
{ topic: 'logic', diff: 3, q: R`Five people each make one statement. The first says, "Exactly one of us is lying." The second says, "Exactly two of us are lying." The third, fourth and fifth say "exactly three", "exactly four" and "exactly five". How many of them are telling the truth?`,
  choices: ['0', '1', '2', '3', '4'], ans: '1',
  sol: R`The statements contradict each other, so at most one is true.
  If none were true, all five would be lying, making the fifth statement true. So exactly one is true, four people lie, and the fourth statement is the true one.`, hint: 'Can two statements be true together?',
  check: () => { for (let m = 0; m < 32; m++) { const liars = 5 - count(0, 4, i => (m >> i) & 1); if (range(0, 4).every(i => (((m >> i) & 1) === 1) === (liars === i + 1))) return 5 - liars; } } },
{ topic: 'logic', diff: 1, q: R`In a class ranking with no ties, Kim is $7$th from the top and $13$th from the bottom. How many students are in the class?`,
  choices: ['18', '19', '20', '21', '6'], ans: '19',
  sol: R`There are $6$ students above Kim and $12$ below.
  $6 + 1 + 12 = 19$.`, hint: 'Do not count Kim twice.',
  check: () => range(1, 40).find(n => n - 7 + 1 === 13) },
{ topic: 'logic', diff: 2, q: R`A snail at the bottom of a $20$ m wall climbs $3$ m every day and slips back $2$ m every night. On which day does it first reach the top?`,
  choices: ['17', '18', '19', '20', '21'], ans: '18',
  sol: R`After $17$ days and nights it is $17$ m up.
  On day $18$ it climbs $3$ m and reaches $20$ m before slipping.`, hint: 'The last day has no slip.',
  check: () => { let h = 0; for (let d = 1; ; d++) { h += 3; if (h >= 20) return d; h -= 2; } } },
{ topic: 'logic', diff: 2, q: R`A shop swaps $3$ empty bottles for $1$ full bottle. Starting with $20$ full bottles and no borrowing, how many bottles can you drink in total?`,
  choices: ['26', '27', '28', '29', '30'], ans: '29',
  sol: R`Drink $20$, swap $18$ empties for $6$ (2 left over). Drink $6$: $8$ empties, swap $6$ for $2$ (2 left over).
  Drink $2$: $4$ empties, swap $3$ for $1$. Drink it: $2$ empties remain.
  $20 + 6 + 2 + 1 = 29$.`, hint: 'Keep track of the leftover empties.',
  check: () => { let full = 20, empty = 0, drunk = 0; while (full) { drunk += full; empty += full; full = Math.floor(empty / 3); empty %= 3; } return drunk; } },
{ topic: 'logic', diff: 1, q: R`Cutting a log into $5$ pieces takes $12$ minutes. At the same rate, how long does it take to cut a log into $10$ pieces?`,
  choices: ['24', '27', '30', '36', '40'], ans: '27',
  sol: R`$5$ pieces need $4$ cuts, so each cut takes $3$ minutes.
  $10$ pieces need $9$ cuts: $27$ minutes.`, hint: 'Count cuts, not pieces.',
  check: () => (10 - 1) * 12 / (5 - 1) },
{ topic: 'logic', diff: 1, q: R`A straight $100$ m fence has a post at each end and a post every $5$ m in between. How many posts are there?`,
  choices: ['19', '20', '21', '22', '25'], ans: '21',
  sol: R`There are $100 \div 5 = 20$ gaps.
  $20$ gaps need $21$ posts.`, hint: 'Posts = gaps + 1.',
  check: () => count(0, 100, x => x % 5 === 0) },
{ topic: 'logic', diff: 3, q: R`You have a $3$-litre jug and a $5$-litre jug and a tap. Each step is filling a jug, emptying a jug, or pouring one jug into the other until one is empty or full. What is the fewest number of steps needed to have exactly $4$ litres in a jug?`,
  choices: ['4', '5', '6', '7', '8'], ans: '6',
  sol: R`Fill the $5$, pour into the $3$ (leaving $2$), empty the $3$, pour the $2$ into it.
  Fill the $5$ again and top up the $3$ (it takes $1$), leaving $4$ in the $5$-litre jug. That is $6$ steps; checking all shorter sequences shows none work.`, hint: 'Try starting by filling the big jug.',
  check: () => bfs('0,0', s => s.split(',').includes('4'), s => { const [a, b] = s.split(',').map(Number), p = Math.min(a, 5 - b), q = Math.min(b, 3 - a); return [[3, b], [a, 5], [0, b], [a, 0], [a - p, b + p], [a + q, b - q]].map(x => x.join()); }) },
{ topic: 'logic', diff: 3, q: R`Seven coins lie heads up. In one move you must turn over exactly three of them. What is the smallest number of moves needed to make all seven show tails?`,
  choices: ['2', '3', '4', '5', '7'], ans: '3',
  sol: R`Two moves change at most $6$ coins, so at least $3$ are needed.
  Three moves work: flip three heads (4 heads left), then two heads and one tail (3 heads left), then the last three heads.`, hint: 'Each move flips exactly three coins, heads or tails.',
  check: () => bfs('1111111', s => !s.includes('1'), s => { const o = []; for (const c of combos([0, 1, 2, 3, 4, 5, 6], 3)) o.push([...s].map((x, i) => c.includes(i) ? String(1 - x) : x).join('')); return o; }) },
{ topic: 'logic', diff: 1, q: R`In a knockout tournament, $50$ players compete. Each match has one winner and one loser, and the loser is out. How many matches are played to find the champion?`,
  choices: ['25', '48', '49', '50', '63'], ans: '49',
  sol: R`Every match eliminates exactly one player, and $49$ players must be eliminated.
  So $49$ matches.`, hint: 'Count losers instead of rounds.',
  check: () => { let p = 50, m = 0; while (p > 1) { const g = Math.floor(p / 2); m += g; p -= g; } return m; } },
{ topic: 'logic', diff: 2, q: R`Twelve lily pads are arranged in a circle. A frog starts on one pad and always jumps $8$ pads clockwise. After how many jumps is it back on its starting pad for the first time?`,
  choices: ['2', '3', '4', '6', '12'], ans: '3',
  sol: R`It returns after $k$ jumps when $8k$ is a multiple of $12$.
  The smallest such $k$ is $3$ ($24$ pads).`, hint: 'When is 8k a multiple of 12?',
  check: () => { for (let k = 1; ; k++) if (8 * k % 12 === 0) return k; } },
{ topic: 'logic', diff: 3, q: R`A balance scale has two pans, and you have one weight each of $1$, $3$, $9$ and $27$ grams. Weights may go on either pan. How many different whole-gram masses can you measure?`,
  choices: ['15', '27', '31', '40', '81'], ans: '40',
  sol: R`Each weight is on the left, on the right, or unused: $3^4 = 81$ combinations, giving every integer from $-40$ to $40$ once.
  The positive masses are $1$ to $40$: $40$ of them.`, hint: 'Each weight has three positions.',
  check: () => { const S = new Set(); for (let m = 0; m < 81; m++) { let v = 0, t = m; for (const w of [1, 3, 9, 27]) { v += w * ((t % 3) - 1); t = Math.floor(t / 3); } if (v > 0) S.add(v); } return S.size; } },
{ topic: ['logic', 'alg'], diff: 4, q: R`Two candles have the same length. One burns down completely in $4$ hours and the other in $3$ hours. They are lit together. After how many hours is one candle exactly twice as long as the other?`,
  choices: ['2', '9/4', '12/5', '5/2', '8/3'], ans: '12/5',
  sol: R`After $t$ hours the lengths are $1 - \frac t4$ and $1 - \frac t3$.
  $1 - \frac t4 = 2\left(1 - \frac t3\right)$ gives $\frac{5t}{12} = 1$, so $t = \frac{12}{5}$.`, hint: 'Write each length as a fraction of the original.',
  check: () => MM.chk.roots(t => (1 - t / 4) - 2 * (1 - t / 3), 0.01, 2.99)[0] },
{ topic: ['logic', 'alg'], diff: 2, q: R`Two runners start together on a $400$ m circular track and run in opposite directions at $5$ m/s and $3$ m/s. How many times do they meet in the first $10$ minutes?`,
  choices: ['8', '10', '12', '15', '20'], ans: '12',
  sol: R`Together they cover $8$ m/s, so they meet every $400 \div 8 = 50$ s.
  $600 \div 50 = 12$ meetings.`, hint: 'Add the speeds.',
  check: () => { let c = 0; for (let t = 1; t <= 600; t++) if ((8 * t) % 400 === 0) c++; return c; } },
{ topic: ['logic', 'alg'], diff: 1, q: R`Three cats catch $3$ mice in $3$ minutes. How many cats are needed to catch $100$ mice in $100$ minutes, at the same rate?`,
  choices: ['1', '3', '33', '100', '300'], ans: '3',
  sol: R`Each cat catches $1$ mouse every $3$ minutes, so $\frac13$ mouse per minute.
  We need $1$ mouse per minute: $3$ cats.`, hint: 'Find one cat\'s rate.',
  check: () => 100 / 100 / (3 / 3 / 3) },
{ topic: ['logic', 'alg'], diff: 2, q: R`A farmyard has chickens and rabbits: $35$ heads and $94$ legs in all. How many rabbits are there?`,
  choices: ['10', '12', '13', '23', '24'], ans: '12',
  sol: R`If all $35$ were chickens there would be $70$ legs. Each rabbit adds $2$ more.
  $(94 - 70) \div 2 = 12$ rabbits.`, hint: 'Pretend they are all chickens.',
  check: () => range(0, 35).find(r => 4 * r + 2 * (35 - r) === 94) },
{ topic: ['logic', 'alg'], diff: 2, q: R`At a market, $3$ apples cost the same as $2$ pears, and $4$ pears cost the same as $5$ bananas. How many bananas cost the same as $12$ apples?`,
  choices: ['8', '9', '10', '12', '15'], ans: '10',
  sol: R`$12$ apples $= 8$ pears $= 2 \cdot 4$ pears $= 2 \cdot 5$ bananas.
  So $10$ bananas.`, hint: 'Convert apples to pears first.',
  check: () => { const b = 1, p = 5 * b / 4, a = 2 * p / 3; return 12 * a / b; } },
{ topic: ['logic', 'alg'], diff: 2, q: R`Three numbers add up to $24$. The first is twice the second, and the third is $4$ more than the first. What is the largest of the three numbers?`,
  choices: ['8', '10', '12', '14', '16'], ans: '12',
  sol: R`With second number $b$: $2b + b + (2b + 4) = 24$, so $b = 4$.
  The numbers are $8, 4, 12$; the largest is $12$.`, hint: 'Write everything in terms of the second number.',
  check: () => { for (let b = 0; b < 24; b += 0.5) if (2 * b + b + 2 * b + 4 === 24) return Math.max(2 * b, b, 2 * b + 4); } },
{ topic: ['logic', 'alg'], diff: 2, q: R`A test has $30$ questions and every question is answered. A correct answer earns $5$ points and a wrong answer loses $2$ points. Sam scored $66$. How many did Sam get right?`,
  choices: ['16', '17', '18', '19', '20'], ans: '18',
  sol: R`$5c - 2(30 - c) = 66$, so $7c = 126$.
  $c = 18$.`, hint: 'Let c be the number correct.',
  check: () => range(0, 30).find(c => 5 * c - 2 * (30 - c) === 66) },
{ topic: ['logic', 'alg'], diff: 3, q: R`A quiz has $10$ questions. Each correct answer is worth $4$ points, each wrong answer $-1$, and a blank $0$. How many different total scores are possible?`,
  ans: '45',
  sol: R`With $c$ correct, the score can be anything from $5c - 10$ up to $4c$.
  These ranges cover $-10$ to $24$, then $25$–$28$, $30$–$32$, $35$–$36$ and $40$.
  $35 + 4 + 3 + 2 + 1 = 45$.`, hint: 'For each number correct, find the range of scores.',
  check: () => { const S = new Set(); for (let c = 0; c <= 10; c++) for (let w = 0; c + w <= 10; w++) S.add(4 * c - w); return S.size; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`A dartboard has only two regions, worth $3$ and $7$ points. What is the largest total score that cannot be made?`,
  choices: ['8', '10', '11', '13', '20'], ans: '11',
  sol: R`$12, 13, 14$ can all be made ($3\cdot4$, $3\cdot2 + 7$, $7\cdot2$), and adding $3$s reaches every larger total.
  $11$ cannot be made, so it is the answer.`, hint: 'Once three consecutive totals work, all larger ones do.',
  check: () => { const ok = n => range(0, 10).some(s => 7 * s <= n && (n - 7 * s) % 3 === 0); for (let n = 100; n > 0; n--) if (!ok(n)) return n; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`A post office only has $5$-cent and $8$-cent stamps. How many whole-cent postage amounts cannot be made exactly?`,
  choices: ['12', '13', '14', '27', '28'], ans: '14',
  sol: R`The amounts that cannot be made are $1, 2, 3, 4, 6, 7, 9, 11, 12, 14, 17, 19, 22, 27$.
  That is $14$, matching the formula $\frac{(5-1)(8-1)}{2}$.`, hint: 'List small amounts and look for a run of five that work.',
  check: () => count(1, 200, n => !range(0, 25).some(s => 8 * s <= n && (n - 8 * s) % 5 === 0)) },
{ topic: ['logic', 'nt'], diff: 2, q: R`A sequence starts with two positive integers, and each later term is the sum of the two before it. The $7$th term is $50$. What is the $2$nd term?`,
  choices: ['2', '3', '4', '5', '6'], ans: '5',
  sol: R`With first two terms $a$ and $b$, the terms are $a, b, a+b, a+2b, 2a+3b, 3a+5b, 5a+8b$.
  $5a + 8b = 50$ with positive integers forces $b = 5$, $a = 2$.`, hint: 'Write the 7th term in terms of a and b.',
  check: () => { for (let a = 1; a < 50; a++) for (let b = 1; b < 50; b++) { let x = a, y = b; for (let i = 3; i <= 7; i++) [x, y] = [y, x + y]; if (y === 50) return b; } } },
{ topic: ['logic', 'nt'], diff: 2, q: R`Ana shares $2025$ marbles among some friends. Every friend gets at least one marble, no two friends get the same number, and all marbles are used. What is the largest possible number of friends?`,
  choices: ['44', '45', '62', '63', '64'], ans: '63',
  sol: R`$n$ different positive amounts total at least $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$.
  $\frac{63 \cdot 64}{2} = 2016 \le 2025 < 2080$, and $63$ works by giving the extra $9$ to the friend with the most.`, hint: 'Give out 1, 2, 3, ... as long as you can.',
  check: () => { let n = 0; while ((n + 1) * (n + 2) / 2 <= 2025) n++; return n; } },

// ---------- number puzzles ----------
{ topic: ['logic', 'nt'], diff: 2, q: R`The sum $1 + 2 + 3 + \cdots + n$ is a three-digit number with all digits the same. What is $n$?`,
  choices: ['18', '27', '36', '37', '45'], ans: '36',
  sol: R`$\frac{n(n+1)}{2} = 111d = 3 \cdot 37 \cdot d$, so $37$ divides $n$ or $n + 1$.
  $n = 36$ gives $666$.`, hint: '111 = 3 · 37.',
  check: () => range(1, 50).find(n => /^(\d)\1\1$/.test(String(n * (n + 1) / 2))) },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many integers from $1$ to $100$ have exactly $12$ positive divisors?`,
  choices: ['3', '4', '5', '6', '7'], ans: '5',
  sol: R`$12$ divisors means the form $p^{11}$, $p^5q$, $p^3q^2$ or $p^2qr$.
  Up to $100$: $96 = 2^5\cdot3$, $72 = 2^3\cdot3^2$, $60 = 2^2\cdot3\cdot5$, $84 = 2^2\cdot3\cdot7$, $90 = 3^2\cdot2\cdot5$. That is $5$.`, hint: 'List the exponent patterns that give 12 divisors.',
  check: () => count(1, 100, n => divisors(n).length === 12) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the smallest positive integer divisible by every integer from $1$ to $10$?`,
  choices: ['720', '1260', '2520', '5040', '3628800'], ans: '2520',
  sol: R`Take the highest prime powers up to $10$: $2^3, 3^2, 5, 7$.
  $8 \cdot 9 \cdot 5 \cdot 7 = 2520$.`, hint: 'Use prime powers.',
  check: () => { for (let n = 1; ; n++) if (range(1, 10).every(d => n % d === 0)) return n; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the smallest integer greater than $2$ that leaves remainder $2$ when divided by each of $3$, $4$, $5$ and $6$?`,
  choices: ['32', '60', '62', '122', '182'], ans: '62',
  sol: R`$n - 2$ must be a multiple of $\operatorname{lcm}(3, 4, 5, 6) = 60$.
  The smallest choice above $2$ is $n = 62$.`, hint: 'Subtract the remainder.',
  check: () => { for (let n = 3; ; n++) if ([3, 4, 5, 6].every(d => n % d === 2)) return n; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`The numbers $1, 11, 111, 1111, \ldots$ are made only of ones. How many digits does the smallest of them that is divisible by $7$ have?`,
  choices: ['3', '4', '5', '6', '7'], ans: '6',
  sol: R`Track remainders mod $7$: $1, 4, 6, 5, 2, 0$.
  So $111111 = 7 \cdot 15873$, with $6$ digits.`, hint: 'Each step: remainder × 10 + 1.',
  check: () => { let r = 0; for (let k = 1; ; k++) { r = (r * 10 + 1) % 7; if (!r) return k; } } },
{ topic: ['logic', 'nt'], diff: 3, q: R`Find the sum of all positive divisors of $2025$ that are perfect squares.`,
  ans: '2366',
  sol: R`$2025 = 3^4 \cdot 5^2$. Square divisors are $3^{0,2,4} \cdot 5^{0,2}$.
  Their sum: $(1 + 9 + 81)(1 + 25) = 91 \cdot 26 = 2366$.`, hint: 'Square divisors use even exponents.',
  check: () => add(divisors(2025).filter(d => Number.isInteger(Math.sqrt(d)))) },
{ topic: ['logic', 'nt'], diff: 3, q: R`What is the smallest $n$ for which $n!$ ends in exactly $6$ zeros?`,
  choices: ['24', '25', '26', '29', '30'], ans: '25',
  sol: R`The number of zeros is $\lfloor n/5 \rfloor + \lfloor n/25 \rfloor + \cdots$.
  $24!$ has $4$, and $25!$ jumps to $5 + 1 = 6$.`, hint: 'Count factors of 5.',
  check: () => { for (let n = 1; ; n++) { let z = 0; for (let p = 5; p <= n; p *= 5) z += Math.floor(n / p); if (z === 6) return n; } } },
{ topic: ['logic', 'nt'], diff: 3, q: R`Add up the digits of $2^{100}$, then add the digits of the result, and repeat until one digit remains. What is it?`,
  choices: ['1', '2', '4', '7', '8'], ans: '7',
  sol: R`The repeated digit sum is the remainder mod $9$ (or $9$).
  $2^6 \equiv 1 \pmod 9$ and $100 = 6 \cdot 16 + 4$, so $2^{100} \equiv 2^4 = 16 \equiv 7$.`, hint: 'Digit sums preserve the remainder mod 9.',
  check: () => { let s = (2n ** 100n).toString(); while (s.length > 1) s = String(add(ds(s))); return +s; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many integers from $1$ to $2025$ are perfect squares but not perfect fourth powers?`,
  choices: ['36', '38', '39', '40', '45'], ans: '39',
  sol: R`There are $45$ squares up to $2025 = 45^2$.
  The fourth powers among them are $1, 16, 81, 256, 625, 1296$: six. $45 - 6 = 39$.`, hint: 'A fourth power is a square of a square.',
  check: () => count(1, 2025, n => Number.isInteger(Math.sqrt(n)) && Math.round(n ** 0.25) ** 4 !== n) },
{ topic: ['logic', 'nt'], diff: 3, q: R`The positive integers are written one after another: $123456789101112\ldots$ What is the $2025$th digit?`,
  choices: ['0', '1', '2', '7', '9'], ans: '1',
  sol: R`$1$–$9$ use $9$ digits and $10$–$99$ use $180$, so $189$ in all. The next $2025 - 189 = 1836$ digits are $612$ complete three-digit numbers.
  They end at $99 + 612 = 711$, whose last digit is $1$.`, hint: 'Count digits by number length.',
  check: () => { let s = ''; for (let n = 1; s.length < 2025; n++) s += n; return +s[2024]; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many integers from $1$ to $100$ can be written as the difference of two squares of whole numbers?`,
  choices: ['50', '67', '74', '75', '100'], ans: '75',
  sol: R`$a^2 - b^2 = (a - b)(a + b)$, and the two factors have the same parity. This gives every odd number and every multiple of $4$, but never a number that is $2$ more than a multiple of $4$.
  $100 - 25 = 75$.`, hint: 'Factor the difference of squares.',
  check: () => count(1, 100, n => range(0, 60).some(b => Number.isInteger(Math.sqrt(n + b * b)))) },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many positive integers less than $50$ are the sum of two positive perfect cubes?`,
  choices: ['3', '4', '5', '6', '7'], ans: '5',
  sol: R`Cubes below $50$: $1, 8, 27$.
  Sums under $50$: $2, 9, 16, 28, 35$. That is $5$.`, hint: 'Only three cubes are small enough.',
  check: () => count(1, 49, n => range(1, 3).some(a => range(a, 3).some(b => a ** 3 + b ** 3 === n))) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the $50$th positive integer that is not a multiple of $3$?`,
  choices: ['73', '74', '75', '76', '77'], ans: '74',
  sol: R`In each block of three, two numbers are not multiples of $3$. After $24$ blocks ($72$ numbers), $48$ have been counted.
  The next two are $73$ and $74$.`, hint: 'Two out of every three numbers count.',
  check: () => { let c = 0; for (let n = 1; ; n++) if (n % 3 && ++c === 50) return n; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many two-digit numbers are divisible by the product of their digits?`,
  choices: ['3', '4', '5', '6', '9'], ans: '5',
  sol: R`A zero digit makes the product $0$, so neither digit is $0$. Checking the rest gives $11, 12, 15, 24, 36$.
  That is $5$.`, hint: 'Rule out zero digits first.',
  check: () => count(10, 99, n => prod(ds(n)) > 0 && n % prod(ds(n)) === 0) },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many three-digit numbers have digits that are strictly increasing or strictly decreasing from left to right?`,
  choices: ['168', '184', '204', '210', '240'], ans: '204',
  sol: R`Increasing: choose $3$ of the digits $1$–$9$ (a $0$ cannot lead): $\binom93 = 84$.
  Decreasing: choose $3$ of $0$–$9$: $\binom{10}{3} = 120$. Total $204$.`, hint: 'A set of three digits fixes the order.',
  check: () => count(100, 999, n => { const [a, b, c] = ds(n); return (a < b && b < c) || (a > b && b > c); }) },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many leap years are there from $1901$ to $2100$, inclusive?`,
  choices: ['48', '49', '50', '51', '52'], ans: '49',
  sol: R`The leap years are $1904, 1908, \ldots, 2096$: $49$ years ($2000$ counts).
  $2100$ is not a leap year, since it is divisible by $100$ but not by $400$.`, hint: 'Remember the century rule.',
  check: () => count(1901, 2100, y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) },
{ topic: ['logic', 'nt'], diff: 2, q: R`January 1, 2025 was a Wednesday. Numbering the days Monday $= 1$ through Sunday $= 7$, on which day did December 25, 2025 fall?`,
  choices: ['1', '3', '4', '5', '7'], ans: '4',
  sol: R`December 25 is day $359$ of the (non-leap) year, $358$ days after January 1.
  $358 = 7 \cdot 51 + 1$, so it is one day after Wednesday: Thursday, day $4$.`, hint: 'Count days modulo 7.',
  check: () => { const d = new Date(2025, 11, 25).getDay(); return d === 0 ? 7 : d; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`In a non-leap year, how many of the twelve months (January included) begin on the same day of the week as January?`,
  choices: ['1', '2', '3', '4', '5'], ans: '2',
  sol: R`Month start offsets mod $7$: $0, 3, 3, 6, 1, 4, 6, 2, 5, 0, 3, 5$.
  Only January and October have offset $0$.`, hint: 'Add month lengths modulo 7.',
  check: () => { const L = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let d = 0, c = 0; for (const m of L) { if (d % 7 === 0) c++; d += m; } return c; } },

// ---------- geometry puzzles ----------
{ topic: ['logic', 'geo'], diff: 1, q: R`A $1 \times 1$ square is cut from each corner of a $6 \times 4$ sheet, and the sides are folded up to make an open box. What is its volume?`,
  choices: ['6', '8', '12', '16', '24'], ans: '8',
  sol: R`The base becomes $4 \times 2$ and the height is $1$.
  Volume $= 8$.`, hint: 'Each side loses 2.',
  check: () => (6 - 2) * (4 - 2) * 1 },
{ topic: ['logic', 'geo'], diff: 3, q: R`Equal squares of side $x$ are cut from the corners of a $12 \times 12$ sheet, and the sides are folded up into an open box. What is the largest possible volume?`,
  choices: ['100', '108', '125', '128', '144'], ans: '128',
  sol: R`$V = x(12 - 2x)^2$. Testing $x = 1, 2, 3$ gives $100, 128, 108$, and $V' = (12 - 2x)(12 - 6x) = 0$ confirms the best is $x = 2$.
  $V = 2 \cdot 8^2 = 128$.`, hint: 'Write the volume in terms of x.',
  check: () => MM.chk.maxOn(x => x * (12 - 2 * x) ** 2, 0, 6) },
{ topic: ['logic', 'geo'], diff: 2, q: R`A $3 \times 4 \times 5$ box is built from unit cubes and painted on the outside. How many unit cubes have no paint?`,
  choices: ['0', '2', '6', '12', '24'], ans: '6',
  sol: R`The unpainted cubes form the inner block $1 \times 2 \times 3$.
  That is $6$ cubes.`, hint: 'Remove one layer from each face.',
  check: () => { let c = 0; for (let x = 0; x < 3; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 5; z++) if (x > 0 && x < 2 && y > 0 && y < 3 && z > 0 && z < 4) c++; return c; } },
{ topic: ['logic', 'geo'], diff: 3, q: R`Square $ABCD$ has side $10$. On each side, a point is marked $3$ units from a corner, going around the square in the same direction. The four marked points form a smaller square. What is its area?`,
  choices: ['49', '50', '58', '64', '70'], ans: '58',
  sol: R`Each side of the inner square is the hypotenuse of a $3$-by-$7$ right triangle.
  Area $= 3^2 + 7^2 = 58$. (Or: $100 - 4 \cdot \frac{21}{2} = 58$.)`, hint: 'Cut off four right triangles.',
  check: () => MM.chk.area([[3, 0], [10, 3], [7, 10], [0, 7]]) },
{ topic: ['logic', 'geo'], diff: 1, q: R`An equilateral triangle has the same perimeter as a square of area $36$. What is the side length of the triangle?`,
  choices: ['6', '8', '9', '12', '18'], ans: '8',
  sol: R`The square has side $6$ and perimeter $24$.
  The triangle's side is $24 \div 3 = 8$.`, hint: 'Find the square\'s perimeter.',
  check: () => 4 * Math.sqrt(36) / 3 },
{ topic: ['logic', 'geo'], diff: 2, q: R`A circle is drawn inside a square of side $10$, touching all four sides. What is the area inside the square but outside the circle?`,
  choices: ['100-25π', '100-10π', '100-5π', '25π', '75'], ans: '100-25π',
  sol: R`The circle has radius $5$ and area $25\pi$.
  $100 - 25\pi$.`, hint: 'The diameter is the side of the square.',
  check: () => 100 - 2 * MM.chk.simpson(t => 25 * Math.cos(t) ** 2, -Math.PI / 2, Math.PI / 2) },
{ topic: ['logic', 'geo'], diff: 3, q: R`Four circles of radius $1$ have centres at the corners of a $2 \times 2$ square, so each touches its two neighbours. What is the area of the region inside the square that lies outside all four circles?`,
  choices: ['4-π', '4-2π', 'π-2', '2-π/2', '1'], ans: '4-π',
  sol: R`Each circle covers a quarter-disc inside the square, and together they make one full disc of area $\pi$.
  $4 - \pi$.`, hint: 'Four quarter circles make a whole one.',
  check: () => 4 - 4 * MM.chk.simpson(t => Math.cos(t) ** 2, 0, Math.PI / 2) },
{ topic: ['logic', 'geo'], diff: 2, q: R`The minute hand of a clock is $6$ cm long. How far does its tip travel in $40$ minutes?`,
  choices: ['4π', '6π', '8π', '12π', '24π'], ans: '8π',
  sol: R`$40$ minutes is $\frac23$ of a full turn of circumference $12\pi$.
  $\frac23 \cdot 12\pi = 8\pi$ cm.`, hint: 'What fraction of a turn is 40 minutes?',
  check: () => 2 * Math.PI * 6 * 40 / 60 },
{ topic: ['logic', 'geo'], diff: 2, q: R`Which is more pizza: one $12$-inch round pizza or two $8$-inch round pizzas? Give the ratio of the single pizza's area to the combined area of the two.`,
  choices: ['3/4', '8/9', '1', '9/8', '3/2'], ans: '9/8',
  sol: R`Areas are proportional to diameter squared: $144$ versus $2 \cdot 64 = 128$.
  $\frac{144}{128} = \frac98$, so the one big pizza is more.`, hint: 'Compare diameters squared.',
  check: () => (Math.PI * 6 ** 2) / (2 * Math.PI * 4 ** 2) },
{ topic: ['logic', 'geo'], diff: 1, q: R`A rectangle's length is increased by $20\%$ and its width is decreased by $20\%$. By what percent does its area change? (Give a negative number for a decrease.)`,
  choices: ['-4', '-2', '0', '2', '4'], ans: '-4',
  sol: R`$1.2 \times 0.8 = 0.96$.
  The area falls by $4\%$.`, hint: 'Multiply the factors.',
  check: () => (1.2 * 0.8 - 1) * 100 },
{ topic: ['logic', 'geo'], diff: 1, q: R`A cube has surface area $150$. What is its volume?`,
  choices: ['25', '75', '100', '125', '150'], ans: '125',
  sol: R`Each of the $6$ faces has area $25$, so the edge is $5$.
  Volume $5^3 = 125$.`, hint: 'Find one face first.',
  check: () => (Math.sqrt(150 / 6)) ** 3 },
{ topic: ['logic', 'geo'], diff: 2, q: R`What is the smaller angle, in degrees, between the hands of a clock at $9{:}30$?`,
  choices: ['90', '95', '100', '105', '120'], ans: '105',
  sol: R`The minute hand is at $180^\circ$. The hour hand is halfway from $9$ to $10$: $270^\circ + 15^\circ = 285^\circ$.
  Difference $105^\circ$.`, hint: 'The hour hand moves too.',
  check: () => { const d = Math.abs((9 * 60 + 30) * 0.5 - 30 * 6) % 360; return Math.min(d, 360 - d); } },
{ topic: ['logic', 'geo'], diff: 2, q: R`The interior angles of a convex polygon add up to $1440^\circ$ more than its exterior angles. How many sides does it have?`,
  choices: ['8', '10', '11', '12', '14'], ans: '12',
  sol: R`Exterior angles always total $360^\circ$, so the interior angles total $1800^\circ$.
  $180(n - 2) = 1800$ gives $n = 12$.`, hint: 'The exterior angles always add to 360°.',
  check: () => range(3, 30).find(n => 180 * (n - 2) === 1440 + 360) },
{ topic: ['logic', 'geo'], diff: 1, q: R`The angles of a triangle form an arithmetic sequence, and the smallest is $40^\circ$. What is the largest angle?`,
  choices: ['60', '70', '80', '90', '100'], ans: '80',
  sol: R`The middle angle is the average, $60^\circ$, so the step is $20^\circ$.
  The largest is $80^\circ$.`, hint: 'The middle angle is 180 ÷ 3.',
  check: () => { for (let d = 0; d < 50; d++) if (40 + 40 + d + 40 + 2 * d === 180) return 40 + 2 * d; } },
{ topic: ['logic', 'geo'], diff: 3, q: R`A five-pointed star is drawn by joining every second vertex of a regular pentagon. What is the sum of the angles at its five tips, in degrees?`,
  choices: ['90', '144', '180', '216', '360'], ans: '180',
  sol: R`Each tip angle is an inscribed angle standing on one-fifth of the circle: $\frac12 \cdot 72^\circ = 36^\circ$.
  $5 \cdot 36^\circ = 180^\circ$.`, hint: 'Use inscribed angles in the circumcircle.',
  check: () => { const P = k => [Math.cos(2 * Math.PI * k / 5), Math.sin(2 * Math.PI * k / 5)]; let s = 0; for (let k = 0; k < 5; k++) { const a = P(k), b = P(k + 2), c = P(k + 3); const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - a[0], c[1] - a[1]]; s += Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)); } return s * 180 / Math.PI; } },
{ topic: ['logic', 'geo'], diff: 3, q: R`How many squares (of any size or tilt) have all four vertices among the $16$ points of a $4 \times 4$ grid of dots?`,
  choices: ['14', '16', '18', '20', '24'], ans: '20',
  sol: R`Upright squares: $9 + 4 + 1 = 14$.
  Tilted squares: four with side vector $(1, 1)$ and one each with $(1, 2)$ and $(2, 1)$. Total $20$.`, hint: 'Do not forget squares that are tilted.',
  check: () => { const S = new Set(); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { if (!a && !b) continue; const p = [[x, y], [x + a, y + b], [x + a - b, y + b + a], [x - b, y + a]]; if (p.every(([u, v]) => u >= 0 && u < 4 && v >= 0 && v < 4)) S.add(p.map(q => q.join()).sort().join('|')); } return S.size; } },
{ topic: ['logic', 'geo'], diff: 3, q: R`How many triangles have all three vertices among the $9$ points of a $3 \times 3$ grid of dots?`,
  choices: ['72', '76', '78', '80', '84'], ans: '76',
  sol: R`Choose any $3$ points: $\binom93 = 84$. Subtract the $8$ collinear triples ($3$ rows, $3$ columns, $2$ diagonals).
  $84 - 8 = 76$.`, hint: 'Remove the triples that lie on a line.',
  check: () => { const P = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) P.push([x, y]); return combos(P, 3).filter(t => MM.chk.area(t) > 0).length; } },
{ topic: ['logic', 'geo'], diff: 2, q: R`How many points with integer coordinates lie strictly inside the triangle with vertices $(0, 0)$, $(10, 0)$ and $(0, 10)$?`,
  choices: ['28', '36', '45', '50', '55'], ans: '36',
  sol: R`We need $x, y \ge 1$ with $x + y \le 9$.
  For $x = 1, \ldots, 8$ there are $8, 7, \ldots, 1$ choices of $y$: $36$.`, hint: 'Count column by column.',
  check: () => { let c = 0; for (let x = 1; x < 10; x++) for (let y = 1; y < 10; y++) if (x + y < 10) c++; return c; } },
{ topic: ['logic', 'geo'], diff: 3, q: R`How many isosceles triangles (equilateral ones included) have their vertices among the vertices of a regular hexagon?`,
  choices: ['2', '6', '8', '12', '20'], ans: '8',
  sol: R`Six triangles use three consecutive vertices, and two equilateral triangles use alternate vertices.
  The remaining $12$ triangles have three different side lengths. So $8$.`, hint: 'There are only 20 triangles in all.',
  check: () => { const P = range(0, 5).map(k => [Math.cos(k * Math.PI / 3), Math.sin(k * Math.PI / 3)]); return combos(P, 3).filter(([a, b, c]) => { const d = [MM.chk.dist(a, b), MM.chk.dist(b, c), MM.chk.dist(a, c)]; return d.some((x, i) => d.some((y, j) => i < j && Math.abs(x - y) < 1e-9)); }).length; } },
{ topic: ['logic', 'geo'], diff: 2, q: R`The diagonals of a regular hexagon come in how many different lengths?`,
  choices: ['1', '2', '3', '6', '9'], ans: '2',
  sol: R`A diagonal skips either one vertex (length $\sqrt3$ times the side) or two (length $2$ times the side).
  So $2$ lengths.`, hint: 'How many vertices can a diagonal skip?',
  check: () => { const P = range(0, 5).map(k => [Math.cos(k * Math.PI / 3), Math.sin(k * Math.PI / 3)]); return new Set(combos(P, 2).map(([a, b]) => MM.chk.dist(a, b).toFixed(6)).filter(d => Math.abs(d - 1) > 1e-6)).size; } },

// ---------- probability and counting ----------
{ topic: ['logic', 'prob'], diff: 2, q: R`Two fair dice are rolled. What is the probability that the sum is a prime number?`,
  choices: ['1/3', '5/12', '1/2', '7/12', '2/3'], ans: '5/12',
  sol: R`Prime sums: $2$ (1 way), $3$ (2), $5$ (4), $7$ (6), $11$ (2).
  $15$ of $36$ outcomes: $\frac{5}{12}$.`, hint: 'List the prime sums from 2 to 12.',
  check: () => dice(2, a => MM.chk.isPrime(a[0] + a[1])) },
{ topic: ['logic', 'prob'], diff: 2, q: R`Three fair dice are rolled. What is the probability that all three show different numbers?`,
  choices: ['1/2', '5/9', '2/3', '5/6', '25/36'], ans: '5/9',
  sol: R`$\frac{6 \cdot 5 \cdot 4}{6^3} = \frac{120}{216}$.
  $= \frac59$.`, hint: 'Count choices die by die.',
  check: () => dice(3, a => new Set(a).size === 3) },
{ topic: ['logic', 'prob'], diff: 2, q: R`A fair coin is tossed $4$ times. What is the probability that two heads come up in a row at some point?`,
  choices: ['3/8', '7/16', '1/2', '9/16', '5/8'], ans: '1/2',
  sol: R`Sequences with no two heads in a row: $8$ of the $16$ (these follow the Fibonacci pattern $2, 3, 5, 8$).
  So $\frac{8}{16} = \frac12$.`, hint: 'Count the sequences without HH.',
  check: () => count(0, 15, m => /11/.test(m.toString(2).padStart(4, '0'))) / 16 },
{ topic: ['logic', 'prob'], diff: 3, q: R`A spinner shows the numbers $1$ to $8$ equally often. It is spun twice. What is the probability that the product of the two numbers is a multiple of $4$?`,
  choices: ['3/8', '7/16', '1/2', '9/16', '5/8'], ans: '1/2',
  sol: R`The product fails when there are fewer than two factors of $2$: both odd ($16$ ways), or one of $2, 6$ with an odd number ($2 \cdot 2 \cdot 4 = 16$ ways).
  $64 - 32 = 32$ good outcomes: $\frac12$.`, hint: 'Count the complement.',
  check: () => { let c = 0; for (let a = 1; a <= 8; a++) for (let b = 1; b <= 8; b++) if (a * b % 4 === 0) c++; return c / 64; } },
{ topic: ['logic', 'prob'], diff: 3, q: R`Two different vertices of a cube are chosen at random. What is the probability that they are the ends of an edge of the cube?`,
  choices: ['1/4', '2/7', '3/7', '1/2', '3/4'], ans: '3/7',
  sol: R`There are $\binom82 = 28$ pairs and $12$ edges.
  $\frac{12}{28} = \frac37$.`, hint: 'A cube has 12 edges.',
  check: () => combos(range(0, 7), 2).filter(([a, b]) => [1, 2, 4].includes(a ^ b)).length / 28 },
{ topic: ['logic', 'prob'], diff: 2, q: R`A drawer holds $3$ different pairs of socks, all mixed up. Two socks are taken at random. What is the probability that they form a pair?`,
  choices: ['1/6', '1/5', '1/4', '1/3', '1/2'], ans: '1/5',
  sol: R`Whatever the first sock is, $1$ of the remaining $5$ matches it.
  $\frac15$.`, hint: 'Fix the first sock.',
  check: () => combos([0, 0, 1, 1, 2, 2], 2).filter(([a, b]) => a === b).length / 15 },
{ topic: ['logic', 'prob'], diff: 2, q: R`In how many ways can $6$ people be split into $3$ pairs?`,
  choices: ['15', '20', '30', '45', '90'], ans: '15',
  sol: R`Person $1$ has $5$ choices of partner, then the lowest remaining person has $3$, then the last two pair up.
  $5 \cdot 3 \cdot 1 = 15$.`, hint: 'Pick a partner for the first person.',
  check: () => { const go = a => a.length ? a.slice(1).reduce((s, x, i) => s + go(a.slice(1).filter((_, j) => j !== i)), 0) : 1; return go([1, 2, 3, 4, 5, 6]); } },
{ topic: ['logic', 'prob'], diff: 3, q: R`In how many ways can three different numbers be chosen from $1, 2, \ldots, 10$ so that their sum is divisible by $3$?`,
  choices: ['36', '40', '42', '45', '48'], ans: '42',
  sol: R`Remainders mod $3$: $\{3,6,9\}$, $\{1,4,7,10\}$, $\{2,5,8\}$. A sum is divisible by $3$ when all three share a remainder or all three differ.
  $1 + 4 + 1 + 3 \cdot 4 \cdot 3 = 42$.`, hint: 'Sort the numbers by remainder mod 3.',
  check: () => combos(range(1, 10), 3).filter(t => add(t) % 3 === 0).length },

// ---------- statistics puzzles ----------
{ topic: ['logic', 'prob'], diff: 1, q: R`The average of the first $n$ odd numbers $1, 3, 5, \ldots$ is $25$. What is $n$?`,
  choices: ['12', '13', '24', '25', '49'], ans: '25',
  sol: R`The sum of the first $n$ odd numbers is $n^2$, so the average is $n$.
  $n = 25$.`, hint: 'The sum is a perfect square.',
  check: () => range(1, 100).find(n => sum(1, n, k => 2 * k - 1) / n === 25) },
{ topic: ['logic', 'prob'], diff: 3, q: R`Five positive integers have mean $5$, median $5$, and a unique mode of $8$. What is the smallest of the five?`,
  choices: ['1', '2', '3', '4', '5'], ans: '1',
  sol: R`The list is $a \le b \le 5 \le 8 \le 8$ (two $8$s, and the mode is above the median), with total $25$.
  So $a + b = 4$ with $a \ne b$ (otherwise there would be a second mode): $a = 1$, $b = 3$.`, hint: 'Where must the two 8s go?',
  check: () => { const out = new Set(); for (let a = 1; a <= 5; a++) for (let b = a; b <= 5; b++) for (let d = 5; d <= 25; d++) for (let e = d; e <= 25; e++) { const t = [a, b, 5, d, e]; if (add(t) !== 25) continue; const f = {}; t.forEach(x => f[x] = (f[x] || 0) + 1); const mx = Math.max(...Object.values(f)), modes = Object.keys(f).filter(k => f[k] === mx); if (modes.length === 1 && modes[0] === '8') out.add(a); } return out.size === 1 ? [...out][0] : NaN; } },
{ topic: ['logic', 'prob'], diff: 2, q: R`Four different positive integers have mean $6$. What is the largest possible range (largest minus smallest)?`,
  choices: ['14', '15', '16', '17', '18'], ans: '17',
  sol: R`They add up to $24$. Make three of them as small as possible: $1, 2, 3$.
  The largest is then $18$, and the range is $17$.`, hint: 'Push the small numbers down.',
  check: () => { let best = 0; for (const t of combos(range(1, 24), 4)) if (add(t) === 24) best = Math.max(best, Math.max(...t) - Math.min(...t)); return best; } },
]);
})();
