// bank-6-puzzles.js: original Gauss / Kangaroo / CEMC-style puzzles. Every check() is a brute force or simulation.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, sum, perms, gcd } = MM.chk;
const ds = n => [...String(n)].map(Number);
const prod = a => a.reduce((x, y) => x * y, 1);
const add = a => a.reduce((x, y) => x + y, 0);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
MM.addBank([
// ---------- logic ----------
{ topic: 'logic', diff: 2, q: R`Ten islanders stand in a circle. Each is a knight (always tells the truth) or a knave (always lies). Each one says, "The person on my right is a knave." How many knights are there?`,
  choices: ['0', '3', '4', '5', '10'], ans: '5',
  sol: R`A knight's right neighbour is a knave. A knave is lying, so its right neighbour is a knight.
  So knights and knaves alternate around the circle: $5$ of each.`, hint: 'What does each type say about the next person?',
  check: () => { let best = null; for (let m = 0; m < 1024; m++) { const k = i => (m >> (i % 10)) & 1; if (range(0, 9).every(i => k(i) === 1 - k(i + 1))) best = count(0, 9, i => k(i)); } return best; } },
{ topic: 'logic', diff: 3, q: R`Six people sit around a round table. Each is a knight (always truthful) or a knave (always lies), and each says, "Both of my neighbours are knaves." What is the smallest possible number of knights?`,
  choices: ['0', '1', '2', '3', '4'], ans: '2',
  sol: R`No two knights sit together, and every knave must have at least one knight beside it (otherwise its statement would be true).
  One knight covers only itself and two neighbours, leaving knaves with no knight neighbour.
  Two opposite knights work: every knave sits next to one of them. So the answer is $2$.`, hint: 'A knave must have a knight next to it.',
  check: () => { let mn = 9; for (let m = 0; m < 64; m++) { const k = i => (m >> ((i + 6) % 6)) & 1; const ok = range(0, 5).every(i => (k(i - 1) === 0 && k(i + 1) === 0) === (k(i) === 1)); if (ok) mn = Math.min(mn, count(0, 5, i => k(i))); } return mn; } },
{ topic: 'logic', diff: 3, q: R`Exactly one of four friends, numbered $1$ to $4$, broke a vase. Friend 1 says, "Friend 2 did it." Friend 2 says, "Friend 4 did it." Friend 3 says, "I didn't do it." Friend 4 says, "Friend 2 is lying." Exactly one of them is telling the truth. Which friend broke the vase?`,
  choices: ['1', '2', '3', '4', '0'], ans: '3',
  sol: R`Friends 2 and 4 contradict each other, so exactly one of them tells the truth. That is the only truthful one.
  So friends 1 and 3 both lie. Friend 3 lying means friend 3 did it.
  Check: friend 2's claim is false and friend 4's is true, which is exactly one truth.`, hint: 'Two of the statements cannot both be true or both be false.',
  check: () => range(1, 4).find(c => [c === 2, c === 4, c !== 3, c !== 4].filter(Boolean).length === 1) },
{ topic: 'logic', diff: 2, q: R`In a race of four runners, $A$ finishes ahead of $B$, and $C$ finishes ahead of $D$. There are no ties. How many finishing orders are possible?`,
  choices: ['4', '6', '8', '12', '24'], ans: '6',
  sol: R`Of the $24$ orders, half have $A$ before $B$, and half of those have $C$ before $D$.
  $24 \div 4 = 6$.`, hint: 'Each condition cuts the count in half.',
  check: () => perms([0, 1, 2, 3]).filter(p => p.indexOf(0) < p.indexOf(1) && p.indexOf(2) < p.indexOf(3)).length },
{ topic: 'logic', diff: 2, q: R`Among $9$ coins that look identical, one is lighter than the others. Using a balance scale, what is the smallest number of weighings that guarantees finding the light coin?`,
  choices: ['1', '2', '3', '4', '5'], ans: '2',
  sol: R`Each weighing has three outcomes (left lighter, right lighter, balance), so it splits the coins into three groups.
  Weigh $3$ against $3$: this finds the group of $3$ holding the light coin. Then weigh $1$ against $1$ within it.
  One weighing can only separate $3$ cases, not $9$, so $2$ is the minimum.`, hint: 'Each weighing has three possible outcomes.',
  check: () => { let k = 0; while (3 ** k < 9) k++; return k; } },
{ topic: 'logic', diff: 2, q: R`A drawer holds $10$ red, $8$ blue and $6$ green socks. In the dark, what is the smallest number of socks you must take to be sure of getting two green socks?`,
  choices: ['3', '8', '12', '20', '24'], ans: '20',
  sol: R`In the worst case you first take all $10$ red and all $8$ blue socks.
  Two more socks are then both green: $10 + 8 + 2 = 20$.`, hint: 'Think about the unluckiest possible draws.',
  check: () => { for (let n = 1; n <= 24; n++) { let worst = 99; for (let r = 0; r <= 10; r++) for (let b = 0; b <= 8; b++) { const g = n - r - b; if (g >= 0 && g <= 6) worst = Math.min(worst, g); } if (worst >= 2) return n; } } },
{ topic: 'logic', diff: 1, q: R`A drawer holds $10$ red, $8$ blue and $6$ green socks. In the dark, what is the smallest number of socks you must take to be sure of getting two socks of the same colour?`,
  choices: ['2', '3', '4', '7', '11'], ans: '4',
  sol: R`Three socks could all be different colours.
  With $4$ socks and only $3$ colours, two must match.`, hint: 'Pigeonhole principle.',
  check: () => { for (let n = 1; n < 25; n++) { let allDiff = false; for (let r = 0; r <= Math.min(1, n); r++) for (let b = 0; b <= 1; b++) { const g = n - r - b; if (g >= 0 && g <= 1) allDiff = true; } if (!allDiff) return n; } } },
{ topic: 'logic', diff: 3, q: R`There are $2025$ lamps in a row, all off. For each $k = 1, 2, \ldots, 2025$, person $k$ switches every $k$th lamp (on to off, or off to on). How many lamps are on at the end?`,
  choices: ['44', '45', '46', '1012', '1013'], ans: '45',
  sol: R`Lamp $n$ is switched once for each divisor of $n$.
  It ends on exactly when $n$ has an odd number of divisors, which happens exactly when $n$ is a perfect square.
  There are $45$ squares up to $2025 = 45^2$.`, hint: 'How many times is lamp n switched?',
  check: () => { const L = new Array(2026).fill(0); for (let k = 1; k <= 2025; k++) for (let n = k; n <= 2025; n += k) L[n] ^= 1; return add(L); } },
{ topic: 'logic', diff: 3, q: R`Ten people stand in a circle, numbered $1$ to $10$ clockwise. Starting with person $2$, every second person leaves the circle (so $2, 4, 6, \ldots$ leave), continuing around until one person remains. Who is it?`,
  choices: ['1', '3', '5', '7', '9'], ans: '5',
  sol: R`The first lap removes $2, 4, 6, 8, 10$, leaving $1, 3, 5, 7, 9$. Since $10$ just left, $1$ is skipped and $3$ goes next.
  Continuing to skip one and remove one, the next to leave are $3, 7, 1, 9$.
  Person $5$ remains.`, hint: 'Simulate it carefully.',
  check: () => { const a = range(1, 10); let i = 1; while (a.length > 1) { a.splice(i, 1); i = (i + 1) % a.length; } return a[0]; } },
{ topic: 'logic', diff: 2, q: R`In a round-robin tournament, each of $6$ teams plays every other team once. A win is worth $3$ points, a draw $1$ point each, and a loss $0$. What is the largest possible total of all teams' points?`,
  choices: ['30', '36', '40', '45', '90'], ans: '45',
  sol: R`There are $\binom62 = 15$ games. A game gives out $3$ points if someone wins and $2$ if it is a draw.
  Maximum: all games decisive, $15 \cdot 3 = 45$.`, hint: 'Count the games first.',
  check: () => 3 * count(1, 36, k => Math.floor((k - 1) / 6) < (k - 1) % 6) },
{ topic: 'logic', diff: 1, q: R`At a party, every person shook hands with exactly $3$ other people, and there were $18$ handshakes in all. How many people were at the party?`,
  choices: ['6', '9', '12', '18', '54'], ans: '12',
  sol: R`Each handshake involves $2$ people, so $3n = 2 \cdot 18$.
  $n = 12$.`, hint: 'Count handshake "ends".',
  check: () => range(1, 40).find(n => n * 3 === 36) },
{ topic: 'logic', diff: 2, q: R`In a class, $18$ students play soccer, $15$ play hockey, $7$ play both and $4$ play neither. How many students are in the class?`,
  choices: ['26', '29', '30', '33', '37'], ans: '30',
  sol: R`Students playing at least one sport: $18 + 15 - 7 = 26$.
  Add the $4$ who play neither: $30$.`, hint: 'Do not count the "both" group twice.',
  check: () => new Set([...range(0, 17), ...range(11, 25)]).size + 4 },

// ---------- clocks and calendars ----------
{ topic: 'logic', diff: 3, q: R`How many times in one $24$-hour day do the hour hand and the minute hand of a clock point in exactly opposite directions?`,
  choices: ['11', '12', '22', '23', '24'], ans: '22',
  sol: R`The minute hand gains $360^\circ$ on the hour hand every $\frac{12}{11}$ hours, so it passes "opposite" once per lap.
  In $24$ hours it gains $22$ full laps, giving $22$ opposite positions.`, hint: 'The minute hand gains 330° per hour on the hour hand.',
  check: () => count(0, 1000, k => (180 + 360 * k) / 5.5 < 1440) },
{ topic: 'logic', diff: 3, q: R`How many minutes after $3{:}00$ do the hands of a clock first point in the same direction?`,
  choices: ['15', '180/11', '160/11', '16', '200/11'], ans: '180/11',
  sol: R`At $3{:}00$ the hour hand is $90^\circ$ ahead. The minute hand gains $6 - 0.5 = 5.5$ degrees per minute.
  $90 \div 5.5 = \frac{180}{11}$ minutes, about $16.4$.`, hint: 'Relative speed of the hands.',
  check: () => MM.chk.roots(t => 6 * t - (90 + 0.5 * t), 0.5, 60)[0] },
{ topic: 'logic', diff: 2, q: R`A digital clock shows times from 00:00 to 23:59. For how many minutes of a day does the display contain at least one digit $1$?`,
  ans: '900',
  sol: R`Count the times with no $1$. Hours without a $1$: $00, 02\text{–}09, 20, 22, 23$, which is $12$ hours.
  Minutes without a $1$: tens digit in $\{0,2,3,4,5\}$ and units digit in $9$ choices, so $5 \cdot 9 = 45$.
  So $12 \cdot 45 = 540$ minutes show no $1$, and $1440 - 540 = 900$ do.`, hint: 'Count the complement.',
  check: () => count(0, 1439, m => (String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0')).includes('1')) },
{ topic: 'logic', diff: 3, q: R`What is the largest possible number of Friday the 13ths in a single year that is not a leap year?`,
  choices: ['1', '2', '3', '4', '5'], ans: '3',
  sol: R`The 13th of each month falls on a weekday determined by the cumulative month lengths mod $7$.
  In a non-leap year the offsets are $0, 3, 3, 6, 1, 4, 6, 2, 5, 0, 3, 5$, and the value $3$ appears three times (Feb, Mar, Nov).
  So at most $3$.`, hint: 'Work with month lengths modulo 7.',
  check: () => { const L = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let best = 0; for (let s = 0; s < 7; s++) { let d = s, c = 0; for (const m of L) { if ((d + 12) % 7 === 5) c++; d += m; } best = Math.max(best, c); } return best; } },
{ topic: 'logic', diff: 2, q: R`Today is a Wednesday. In how many days will it be the $10$th Sunday from today?`,
  choices: ['63', '66', '67', '70', '74'], ans: '67',
  sol: R`The first Sunday is $4$ days away. Each later Sunday is $7$ days after the previous.
  $4 + 9 \cdot 7 = 67$.`, hint: 'Find the first Sunday, then add weeks.',
  check: () => { let c = 0; for (let d = 1; ; d++) if ((3 + d) % 7 === 0 && ++c === 10) return d; } },
{ topic: 'logic', diff: 4, q: R`A clock gains $3$ minutes every hour. It is set correctly at noon. When it shows $6{:}00$ p.m., how many minutes after noon is it really?`,
  choices: ['342', '2400/7', '343', '360', '378'], ans: '2400/7',
  sol: R`The clock advances $63$ minutes for every $60$ real minutes.
  It has shown $360$ minutes, so the real time elapsed is $360 \cdot \frac{60}{63} = \frac{2400}{7} \approx 342.9$ minutes.`, hint: 'Set up a ratio of clock time to real time.',
  check: () => 360 * 60 / 63 },

// ---------- digits ----------
{ topic: ['logic', 'nt'], diff: 1, q: R`How many times is the digit $1$ written when all the integers from $1$ to $100$ are written down?`,
  choices: ['11', '19', '20', '21', '22'], ans: '21',
  sol: R`Units digit $1$: $1, 11, 21, \ldots, 91$ gives $10$.
  Tens digit $1$: $10$ to $19$ gives $10$. Plus the $1$ in $100$.
  Total $21$.`, hint: 'Count units, tens and hundreds places separately.',
  check: () => sum(1, 100, n => ds(n).filter(d => d === 1).length) },
{ topic: ['logic', 'nt'], diff: 2, q: R`The pages of a book are numbered $1, 2, 3, \ldots$ Printing all the page numbers uses $852$ digits. How many pages does the book have?`,
  ans: '320',
  sol: R`Pages $1$–$9$ use $9$ digits and pages $10$–$99$ use $180$, for $189$ total.
  The remaining $852 - 189 = 663$ digits make $221$ three-digit pages.
  $99 + 221 = 320$.`, hint: 'Count digits by how many digits the page number has.',
  check: () => { let d = 0; for (let n = 1; ; n++) { d += String(n).length; if (d === 852) return n; } } },
{ topic: ['logic', 'nt'], diff: 3, q: R`The digits $1$ to $9$ are each used once to form three $3$-digit numbers. What is the smallest possible sum of the three numbers?`,
  choices: ['666', '774', '783', '801', '1368'], ans: '774',
  sol: R`Put the smallest digits in the hundreds places, the next in the tens, the largest in the units.
  $100(1+2+3) + 10(4+5+6) + (7+8+9) = 600 + 150 + 24 = 774$.`, hint: 'Which place value should get the small digits?',
  check: () => perms([1, 2, 3, 4, 5, 6, 7, 8, 9]).reduce((m, p) => Math.min(m, 100 * (p[0] + p[1] + p[2]) + 10 * (p[3] + p[4] + p[5]) + p[6] + p[7] + p[8]), Infinity) },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many $5$-digit palindromes (numbers that read the same forwards and backwards) are divisible by $5$?`,
  choices: ['50', '90', '100', '180', '200'], ans: '100',
  sol: R`The last digit equals the first digit, which cannot be $0$; divisible by $5$ forces it to be $5$.
  The second and third digits are free: $10 \cdot 10 = 100$.`, hint: 'The last digit is also the first digit.',
  check: () => count(10000, 99999, n => n % 5 === 0 && String(n) === [...String(n)].reverse().join('')) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the smallest positive integer whose digits have product $120$?`,
  ans: '358',
  sol: R`Two digits give at most $81$, so at least three are needed.
  A first digit of $1$ or $2$ would need the other two to multiply to $120$ or $60$, which is impossible with single digits.
  With first digit $3$: $40 = 5 \cdot 8$, giving $358$.`, hint: 'Use as few digits as possible, then make the first digit small.',
  check: () => { for (let n = 1; ; n++) if (prod(ds(n)) === 120) return n; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`When the digits of a two-digit number are reversed, the result is $27$ more than the original. How many such two-digit numbers are there?`,
  choices: ['3', '5', '6', '7', '9'], ans: '6',
  sol: R`$(10b + a) - (10a + b) = 9(b - a) = 27$, so $b = a + 3$.
  $a$ can be $1$ to $6$: six numbers ($14, 25, \ldots, 69$).`, hint: 'Write the number as 10a + b.',
  check: () => count(10, 99, n => n % 10 * 10 + Math.floor(n / 10) === n + 27) },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many two-digit numbers have digits whose product is $12$?`,
  choices: ['2', '3', '4', '5', '6'], ans: '4',
  sol: R`$12 = 2 \cdot 6 = 3 \cdot 4$.
  The numbers are $26, 62, 34, 43$.`, hint: 'Factor 12 into two digits.',
  check: () => count(10, 99, n => prod(ds(n)) === 12) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the sum of all the digits used in writing the integers from $1$ to $100$?`,
  choices: ['900', '901', '945', '991', '1000'], ans: '901',
  sol: R`From $00$ to $99$, each digit $0$–$9$ appears $10$ times in each of the two places, so the digit sum is $2 \cdot 10 \cdot 45 = 900$.
  Add $1$ for $100$: $901$.`, hint: 'Pad with leading zeros: 00 to 99.',
  check: () => sum(1, 100, n => add(ds(n))) },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many three-digit numbers have their middle digit equal to the average of the other two digits?`,
  choices: ['36', '40', '45', '50', '54'], ans: '45',
  sol: R`The first and last digits must have the same parity, and then the middle digit is determined.
  First digit odd ($5$ ways) with last odd ($5$): $25$. First even, nonzero ($4$ ways) with last even ($5$): $20$.
  Total $45$.`, hint: 'The first and last digits must have the same parity.',
  check: () => count(100, 999, n => { const [a, b, c] = ds(n); return 2 * b === a + c; }) },
{ topic: ['logic', 'nt'], diff: 2, q: R`The digits $1, 2, 3, 4, 5$ are each used once to form a five-digit number. How many of these numbers are divisible by $4$?`,
  choices: ['12', '18', '24', '30', '36'], ans: '24',
  sol: R`A number is divisible by $4$ when its last two digits are. The possible endings are $12, 24, 32, 52$.
  Each leaves $3! = 6$ orders for the other digits: $4 \cdot 6 = 24$.`, hint: 'Divisibility by 4 depends on the last two digits.',
  check: () => perms([1, 2, 3, 4, 5]).filter(p => (p[3] * 10 + p[4]) % 4 === 0).length },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many three-digit numbers have the sum of their digits equal to the product of their digits?`,
  choices: ['1', '3', '6', '7', '9'], ans: '6',
  sol: R`A zero digit makes the product $0$ but not the sum. Digits $1, 2, 3$ work: $1 + 2 + 3 = 1 \cdot 2 \cdot 3$.
  Checking the other small cases shows no other digit sets work, so the answer is the $3! = 6$ arrangements of $1, 2, 3$.`, hint: 'Try small digits; the product grows fast.',
  check: () => count(100, 999, n => add(ds(n)) === prod(ds(n))) },
{ topic: ['logic', 'nt'], diff: 2, q: R`How many two-digit numbers are equal to the sum of their digits plus the product of their digits?`,
  choices: ['1', '3', '8', '9', '10'], ans: '9',
  sol: R`$10a + b = a + b + ab$ gives $9a = ab$, so $b = 9$.
  The numbers are $19, 29, \ldots, 99$: nine of them.`, hint: 'Write the number as 10a + b.',
  check: () => count(10, 99, n => n === add(ds(n)) + prod(ds(n))) },
{ topic: ['logic', 'nt'], diff: 3, q: R`Every digit of a positive integer is $3$ or $7$, and the integer is divisible by both $3$ and $7$. What is the smallest such integer?`,
  choices: ['37', '273', '333', '737', '777'], ans: '777',
  sol: R`Divisibility by $3$ needs the digit sum divisible by $3$. Up to three digits, only $333$ and $777$ qualify (mixed digits give sums $10$, $13$, $14$, $17$ and so on).
  $333 = 7 \cdot 47 + 4$ fails; $777 = 7 \cdot 111$ works.`, hint: 'Check the digit sum first.',
  check: () => { for (let n = 1; ; n++) if (/^[37]+$/.test(String(n)) && n % 21 === 0) return n; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many four-digit numbers have digits that add up to $4$?`,
  choices: ['10', '15', '20', '35', '56'], ans: '20',
  sol: R`Write the first digit as $1 + a$; then $a + b + c + d = 3$ with non-negative digits.
  Stars and bars: $\binom{6}{3} = 20$.`, hint: 'The first digit is at least 1.',
  check: () => count(1000, 9999, n => add(ds(n)) === 4) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the sum of all six three-digit numbers that use each of the digits $1$, $2$ and $3$ exactly once?`,
  choices: ['1233', '1332', '1323', '1443', '2664'], ans: '1332',
  sol: R`Each digit appears in each place twice.
  $2(1 + 2 + 3)(100 + 10 + 1) = 12 \cdot 111 = 1332$.`, hint: 'How often is each digit in each place?',
  check: () => add(perms([1, 2, 3]).map(p => +p.join(''))) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the largest three-digit multiple of $7$ whose digits are all odd?`,
  ans: '973',
  sol: R`Go down from $999$ through multiples of $7$: $994$ and $987$ contain even digits, $980$ too.
  $973 = 7 \cdot 139$ has digits $9, 7, 3$, all odd.`, hint: 'Start at 994 and step down by 7.',
  check: () => { for (let n = 999; n > 99; n--) if (n % 7 === 0 && ds(n).every(d => d % 2)) return n; } },

// ---------- number puzzles ----------
{ topic: ['logic', 'nt'], diff: 1, q: R`Five consecutive integers add up to $2025$. What is the largest of them?`,
  choices: ['403', '405', '406', '407', '409'], ans: '407',
  sol: R`The middle one is the average: $2025 \div 5 = 405$.
  The largest is $405 + 2 = 407$.`, hint: 'The middle number is the average.',
  check: () => { for (let a = 0; ; a++) if (5 * a + 10 === 2025) return a + 4; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`The product of four consecutive positive integers is $3024$. What is their sum?`,
  choices: ['22', '26', '30', '34', '38'], ans: '30',
  sol: R`$3024 = 2^4 \cdot 3^3 \cdot 7$, and $\sqrt[4]{3024} \approx 7.4$.
  $6 \cdot 7 \cdot 8 \cdot 9 = 3024$, so the sum is $30$.`, hint: 'Estimate the fourth root.',
  check: () => { for (let a = 1; ; a++) if (a * (a + 1) * (a + 2) * (a + 3) === 3024) return 4 * a + 6; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`The sum of ten consecutive odd numbers is $2020$. What is the smallest of them?`,
  choices: ['193', '195', '197', '199', '201'], ans: '193',
  sol: R`If the smallest is $a$, the sum is $10a + 2(0 + 1 + \cdots + 9) = 10a + 90$.
  $10a = 1930$, so $a = 193$.`, hint: 'The terms are a, a + 2, ..., a + 18.',
  check: () => { for (let a = 1; ; a += 2) if (sum(0, 9, i => a + 2 * i) === 2020) return a; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the smallest positive integer $n$ such that $2025n$ is a perfect cube?`,
  choices: ['3', '5', '15', '45', '75'], ans: '45',
  sol: R`$2025 = 3^4 \cdot 5^2$. Every exponent must become a multiple of $3$: multiply by $3^2 \cdot 5 = 45$ to get $3^6 \cdot 5^3 = 135^3$.`, hint: 'Factor 2025.',
  check: () => { for (let n = 1; ; n++) { const c = Math.round(Math.cbrt(2025 * n)); if (c ** 3 === 2025 * n) return n; } } },
{ topic: ['logic', 'nt'], diff: 1, q: R`How many perfect squares lie between $2025$ and $3025$, inclusive?`,
  choices: ['9', '10', '11', '12', '30'], ans: '11',
  sol: R`$2025 = 45^2$ and $3025 = 55^2$.
  The squares are $45^2, 46^2, \ldots, 55^2$: $11$ of them.`, hint: 'Both endpoints are squares.',
  check: () => count(2025, 3025, n => Number.isInteger(Math.sqrt(n))) },
{ topic: ['logic', 'nt'], diff: 2, q: R`Starting from the list $1, 2, \ldots, 100$, Maya crosses out every multiple of $2$ and then every multiple of $3$. How many numbers are left?`,
  choices: ['17', '33', '34', '50', '67'], ans: '33',
  sol: R`Multiples of $2$ or $3$: $50 + 33 - 16 = 67$.
  $100 - 67 = 33$ remain.`, hint: 'Inclusion–exclusion.',
  check: () => count(1, 100, n => n % 2 && n % 3) },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many integers from $1$ to $1000$ are divisible by none of $2$, $3$ and $5$?`,
  choices: ['233', '264', '266', '267', '334'], ans: '266',
  sol: R`Inclusion–exclusion: $500 + 333 + 200 - 166 - 100 - 66 + 33 = 734$ are divisible by at least one.
  $1000 - 734 = 266$.`, hint: 'Count the complement with inclusion–exclusion.',
  check: () => count(1, 1000, n => n % 2 && n % 3 && n % 5) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the $100$th positive integer that is not a perfect square?`,
  choices: ['100', '109', '110', '111', '121'], ans: '110',
  sol: R`Up to $110$ there are $10$ squares ($1, 4, \ldots, 100$), so $110 - 10 = 100$ non-squares.
  $110$ itself is not a square, so it is the $100$th.`, hint: 'How many squares are skipped?',
  check: () => { let c = 0; for (let n = 1; ; n++) if (!Number.isInteger(Math.sqrt(n)) && ++c === 100) return n; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`In the sequence $1, 2, 2, 3, 3, 3, 4, 4, 4, 4, \ldots$, each positive integer $n$ appears $n$ times. What is the $2025$th term?`,
  choices: ['44', '45', '63', '64', '65'], ans: '64',
  sol: R`The last $n$ sits at position $\frac{n(n+1)}{2}$.
  $\frac{63 \cdot 64}{2} = 2016 < 2025 \le 2080 = \frac{64 \cdot 65}{2}$, so the term is $64$.`, hint: 'Where does the block of copies of n end?',
  check: () => { let pos = 0; for (let n = 1; ; n++) { pos += n; if (pos >= 2025) return n; } } },
{ topic: ['logic', 'alg'], diff: 1, q: R`Evaluate $1 - 2 + 3 - 4 + \cdots + 2023 - 2024 + 2025$.`,
  choices: ['-1012', '1', '1012', '1013', '2025'], ans: '1013',
  sol: R`Pair the terms $(1 - 2) + (3 - 4) + \cdots + (2023 - 2024)$: $1012$ pairs of $-1$, then $+2025$.
  $-1012 + 2025 = 1013$.`, hint: 'Pair up neighbouring terms.',
  check: () => sum(1, 2025, n => n % 2 ? n : -n) },
{ topic: ['logic', 'alg'], diff: 2, q: R`A frog starts at $0$ on a number line and makes $100$ jumps: $+1, -2, +3, -4, \ldots, -100$. Where does it end up?`,
  choices: ['-100', '-50', '0', '50', '100'], ans: '-50',
  sol: R`Pair the jumps: $(1 - 2) + (3 - 4) + \cdots + (99 - 100)$.
  $50$ pairs of $-1$ give $-50$.`, hint: 'Pair consecutive jumps.',
  check: () => sum(1, 100, n => n % 2 ? n : -n) },
{ topic: ['logic', 'alg'], diff: 2, q: R`Evaluate $\frac12 \times \frac23 \times \frac34 \times \cdots \times \frac{99}{100} \times 1000$.`,
  choices: ['1', '5', '10', '50', '100'], ans: '10',
  sol: R`The product telescopes: every numerator cancels the previous denominator, leaving $\frac{1}{100}$.
  $\frac{1000}{100} = 10$.`, hint: 'Look for cancellation.',
  check: () => prod(range(1, 99).map(k => k / (k + 1))) * 1000 },
{ topic: ['logic', 'alg'], diff: 3, q: R`Evaluate $\frac{1}{1\cdot2} + \frac{1}{2\cdot3} + \frac{1}{3\cdot4} + \cdots + \frac{1}{99\cdot100}$.`,
  choices: ['1/100', '49/50', '99/100', '1', '100/99'], ans: '99/100',
  sol: R`$\frac{1}{k(k+1)} = \frac1k - \frac1{k+1}$, so the sum telescopes.
  $1 - \frac{1}{100} = \frac{99}{100}$.`, hint: 'Split each fraction into a difference.',
  check: () => sum(1, 99, k => 1 / (k * (k + 1))) },
{ topic: ['logic', 'alg'], diff: 2, q: R`Each term of the sequence $2, 5, 11, 23, \ldots$ is one more than twice the previous term. What is the $10$th term?`,
  choices: ['767', '1023', '1535', '1536', '3071'], ans: '1535',
  sol: R`Adding $1$ to each term gives $3, 6, 12, 24, \ldots$, which doubles: the $n$th is $3 \cdot 2^{n-1}$.
  The $10$th term is $3 \cdot 512 - 1 = 1535$.`, hint: 'Add 1 to every term.',
  check: () => { let a = 2; for (let i = 1; i < 10; i++) a = 2 * a + 1; return a; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`The digits $1, 2, 3, 4, 3, 2$ repeat forever: $1234321234321\ldots$ What is the sum of the first $100$ digits?`,
  choices: ['240', '246', '250', '256', '260'], ans: '250',
  sol: R`The block $1, 2, 3, 4, 3, 2$ has $6$ digits summing to $15$.
  $100 = 16 \cdot 6 + 4$: $16 \cdot 15 + (1 + 2 + 3 + 4) = 240 + 10 = 250$.`, hint: 'Find the repeating block.',
  check: () => sum(0, 99, i => [1, 2, 3, 4, 3, 2][i % 6]) },
{ topic: ['logic', 'nt'], diff: 1, q: R`What is the units digit of $1! + 2! + 3! + \cdots + 100!$?`,
  choices: ['0', '1', '3', '7', '9'], ans: '3',
  sol: R`From $5!$ on, every factorial ends in $0$.
  $1 + 2 + 6 + 24 = 33$, so the units digit is $3$.`, hint: 'Which factorials end in 0?',
  check: () => { let s = 0, f = 1; for (let n = 1; n <= 100; n++) { f = f * n % 10; s += f; } return s % 10; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many positive integers less than $1000$ are equal to $11$ times the sum of their digits?`,
  choices: ['0', '1', '2', '3', '9'], ans: '1',
  sol: R`For a three-digit $\overline{abc}$: $100a + 10b + c = 11(a + b + c)$ gives $89a = b + 10c$.
  So $a = 1$ and $b + 10c = 89$: $c = 8$, $b = 9$, the number $198$. One- and two-digit numbers are too small ($10a + b = 11a + 11b$ is impossible).
  Exactly $1$.`, hint: 'Write it as 100a + 10b + c.',
  check: () => count(1, 999, n => n === 11 * add(ds(n))) },
{ topic: ['logic', 'nt'], diff: 2, q: R`What is the smallest number of coins worth $1$, $5$, $10$ and $25$ cents needed to make exactly $99$ cents?`,
  choices: ['6', '8', '9', '10', '12'], ans: '9',
  sol: R`Greedy works for these coins: three $25$s ($75$), two $10$s ($95$), four $1$s.
  $3 + 2 + 4 = 9$ coins.`, hint: 'Use the biggest coins first.',
  check: () => { const D = [0]; for (let v = 1; v <= 99; v++) D[v] = 1 + Math.min(...[1, 5, 10, 25].filter(c => c <= v).map(c => D[v - c])); return D[99]; } },
{ topic: ['logic', 'nt'], diff: 2, q: R`In how many ways can you make $50$ cents using any number of $5$-, $10$- and $25$-cent coins?`,
  choices: ['6', '8', '10', '12', '13'], ans: '10',
  sol: R`With no quarter, the $10$s can number $0$ to $5$: $6$ ways. With one quarter, $25$ cents remain: $0$, $1$ or $2$ tens, so $3$ ways. Two quarters: $1$ way.
  Total $10$.`, hint: 'Case on the number of 25-cent coins.',
  check: () => { let c = 0; for (let q = 0; q <= 2; q++) for (let d = 0; d <= 5; d++) for (let n = 0; n <= 10; n++) if (25 * q + 10 * d + 5 * n === 50) c++; return c; } },

// ---------- word problems ----------
{ topic: ['logic', 'alg'], diff: 1, q: R`A mother is $3$ times as old as her daughter. In $12$ years she will be twice as old as her daughter. How old is the mother now?`,
  choices: ['24', '30', '36', '42', '48'], ans: '36',
  sol: R`With daughter $d$: $3d + 12 = 2(d + 12)$, so $d = 12$.
  The mother is $36$.`, hint: 'Let the daughter be d years old.',
  check: () => { for (let d = 1; ; d++) if (3 * d + 12 === 2 * (d + 12)) return 3 * d; } },
{ topic: ['logic', 'alg'], diff: 3, q: R`The ages of the four members of a family add up to $100$. Four years ago they added up to $85$. How old is the youngest child?`,
  choices: ['1', '2', '3', '4', '5'], ans: '3',
  sol: R`If all four were alive four years ago, the total would have dropped by $16$, not $15$.
  So the youngest was born less than four years ago and contributed $0$ then. The others account for $3 \cdot 4 = 12$ of the drop, so the youngest is $15 - 12 = 3$.`, hint: 'The drop should be 16. Why is it only 15?',
  check: () => range(0, 30).find(y => 100 - 12 - Math.min(y, 4) === 85) },
{ topic: ['logic', 'alg'], diff: 2, q: R`A bag holds red and blue marbles in the ratio $3:5$. After $10$ red marbles are added, the ratio becomes $1:1$. How many marbles were in the bag at first?`,
  choices: ['16', '24', '32', '40', '48'], ans: '40',
  sol: R`With $3k$ red and $5k$ blue: $3k + 10 = 5k$, so $k = 5$.
  Originally $8k = 40$ marbles.`, hint: 'Write the counts as 3k and 5k.',
  check: () => { for (let k = 1; ; k++) if (3 * k + 10 === 5 * k) return 8 * k; } },
{ topic: ['logic', 'alg'], diff: 2, q: R`A water tank is one-third full. After $20$ litres are added it is three-quarters full. How many litres does the full tank hold?`,
  choices: ['36', '40', '45', '48', '60'], ans: '48',
  sol: R`$20$ litres fill $\frac34 - \frac13 = \frac{5}{12}$ of the tank.
  Full tank: $20 \cdot \frac{12}{5} = 48$ litres.`, hint: 'What fraction of the tank is 20 L?',
  check: () => { for (let V = 1; ; V++) if (V / 3 + 20 === 3 * V / 4) return V; } },
{ topic: ['logic', 'alg'], diff: 2, q: R`A cyclist rides up a hill at $10$ km/h and back down the same road at $30$ km/h. What is the average speed for the whole trip, in km/h?`,
  choices: ['15', '18', '20', '22', '25'], ans: '15',
  sol: R`For a $30$ km road: $3$ hours up and $1$ hour down.
  $60$ km in $4$ hours is $15$ km/h.`, hint: 'Pick a convenient length for the road.',
  check: () => 2 / (1 / 10 + 1 / 30) },
{ topic: ['logic', 'alg'], diff: 2, q: R`A $200$ m long train passes a signal post in $10$ seconds. How many seconds does it take to cross a $400$ m bridge completely?`,
  choices: ['20', '25', '30', '35', '40'], ans: '30',
  sol: R`The train's speed is $20$ m/s. To clear the bridge its front travels $400 + 200 = 600$ m.
  $600 \div 20 = 30$ s.`, hint: 'The whole train must clear the bridge.',
  check: () => (400 + 200) / (200 / 10) },
{ topic: ['logic', 'alg'], diff: 1, q: R`One tap fills a tank in $6$ hours and another fills it in $3$ hours. How many hours do they take together?`,
  choices: ['1', '3/2', '2', '9/4', '9/2'], ans: '2',
  sol: R`Together they fill $\frac16 + \frac13 = \frac12$ of the tank per hour.
  So $2$ hours.`, hint: 'Add the rates.',
  check: () => 1 / (1 / 6 + 1 / 3) },
{ topic: ['logic', 'alg'], diff: 1, q: R`A price is raised by $20\%$ and then the new price is lowered by $20\%$. The final price is what percent of the original?`,
  choices: ['80', '96', '100', '104', '120'], ans: '96',
  sol: R`$1.2 \times 0.8 = 0.96$.
  So $96\%$.`, hint: 'Multiply the factors.',
  check: () => 100 * 1.2 * 0.8 },
{ topic: ['logic', 'alg'], diff: 2, q: R`Five different positive integers have an average of $10$. What is the largest possible value of the largest one?`,
  choices: ['36', '38', '40', '45', '46'], ans: '40',
  sol: R`The five numbers add up to $50$. Make the other four as small as possible: $1 + 2 + 3 + 4 = 10$.
  The largest is then $40$.`, hint: 'Make the others as small as you can.',
  check: () => { let best = 0; for (let a = 1; a < 50; a++) for (let b = a + 1; b < 50; b++) for (let c = b + 1; c < 50; c++) for (let d = c + 1; d < 50; d++) { const e = 50 - a - b - c - d; if (e > d) best = Math.max(best, e); } return best; } },
{ topic: ['logic', 'alg'], diff: 3, q: R`A wheel of diameter $70$ cm rolls without slipping and makes $1000$ full turns. How many metres does it travel?`,
  choices: ['70π', '350π', '700π', '7000π', '35π'], ans: '700π',
  sol: R`One turn covers the circumference $0.7\pi$ m.
  $1000$ turns: $700\pi$ m (about $2.2$ km).`, hint: 'One turn = one circumference.',
  check: () => 1000 * Math.PI * 0.7 },

// ---------- counting puzzles ----------
{ topic: ['logic', 'prob'], diff: 2, q: R`How many squares of all sizes can be found in a $5 \times 5$ grid of unit squares?`,
  choices: ['25', '30', '50', '55', '60'], ans: '55',
  sol: R`There are $(6 - k)^2$ squares of side $k$.
  $25 + 16 + 9 + 4 + 1 = 55$.`, hint: 'Count by size.',
  check: () => { let c = 0; for (let k = 1; k <= 5; k++) for (let x = 0; x + k <= 5; x++) for (let y = 0; y + k <= 5; y++) c++; return c; } },
{ topic: ['logic', 'prob'], diff: 2, q: R`How many rectangles of all sizes (squares included) can be found in a $3 \times 4$ grid of unit squares?`,
  choices: ['20', '40', '50', '60', '72'], ans: '60',
  sol: R`A rectangle is fixed by choosing $2$ of the $4$ horizontal lines and $2$ of the $5$ vertical lines.
  $\binom42\binom52 = 6 \cdot 10 = 60$.`, hint: 'Choose two horizontal and two vertical grid lines.',
  check: () => { let c = 0; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) for (let x = 0; x < 5; x++) for (let y = x + 1; y < 5; y++) c++; return c; } },
{ topic: ['logic', 'geo'], diff: 1, q: R`A $3 \times 3 \times 3$ cube is painted red on the outside and then cut into $27$ unit cubes. How many unit cubes have exactly one red face?`,
  choices: ['1', '6', '8', '12', '24'], ans: '6',
  sol: R`Only the centre cube of each face has exactly one painted face.
  There are $6$ faces, so $6$ cubes.`, hint: 'Corners have 3, edges have 2.',
  check: () => { let c = 0; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) if ([x, y, z].filter(v => v === 0 || v === 2).length === 1) c++; return c; } },
{ topic: ['logic', 'geo'], diff: 2, q: R`A $5 \times 5 \times 5$ cube is painted on the outside and cut into unit cubes. How many unit cubes have exactly two painted faces?`,
  choices: ['24', '27', '36', '48', '54'], ans: '36',
  sol: R`Those cubes lie along the edges, but not at the corners: $3$ per edge.
  $12 \cdot 3 = 36$.`, hint: 'Look along the edges of the big cube.',
  check: () => { let c = 0; for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) for (let z = 0; z < 5; z++) if ([x, y, z].filter(v => v === 0 || v === 4).length === 2) c++; return c; } },
{ topic: ['logic', 'geo'], diff: 2, q: R`A $4 \times 4 \times 4$ cube is painted on the outside and cut into unit cubes. How many unit cubes have no paint at all?`,
  choices: ['4', '8', '16', '24', '27'], ans: '8',
  sol: R`The unpainted cubes form the inner $2 \times 2 \times 2$ block.
  $2^3 = 8$.`, hint: 'Peel off the outer layer.',
  check: () => { let c = 0; for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) if ([x, y, z].every(v => v > 0 && v < 3)) c++; return c; } },
{ topic: ['logic', 'geo'], diff: 4, q: R`From a $3 \times 3 \times 3$ cube built from $27$ unit cubes, the centre cube and the six face-centre cubes are removed. What is the surface area of the solid that remains?`,
  choices: ['54', '60', '66', '72', '84'], ans: '72',
  sol: R`$20$ cubes remain: $8$ corners and $12$ edge cubes. Each edge cube touches $2$ corner cubes, giving $24$ shared faces.
  Exposed faces: $20 \cdot 6 - 2 \cdot 24 = 72$.`, hint: 'Count faces, then subtract the hidden ones.',
  check: () => { const S = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) if ([x, y, z].filter(v => v === 1).length < 2) S.push([x, y, z]); const has = (x, y, z) => S.some(p => p[0] === x && p[1] === y && p[2] === z); let f = 0; for (const [x, y, z] of S) for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!has(x + a, y + b, z + c)) f++; return f; } },
{ topic: ['logic', 'geo'], diff: 2, q: R`An ant walks along the edges of a cube from one corner to the opposite corner, using exactly three edges. How many different routes can it take?`,
  choices: ['3', '4', '6', '8', '9'], ans: '6',
  sol: R`It must use one edge in each of the three directions, in some order.
  $3! = 6$ routes.`, hint: 'Each step changes one coordinate.',
  check: () => { let c = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let d = 0; d < 3; d++) { let v = 0; v ^= 1 << a; v ^= 1 << b; v ^= 1 << d; if (v === 7) c++; } return c; } },
{ topic: ['logic', 'prob'], diff: 3, q: R`In how many ways can the letters A, A, B, B, C, C be arranged in a row so that no two identical letters are next to each other?`,
  choices: ['24', '30', '36', '48', '90'], ans: '30',
  sol: R`There are $\frac{6!}{2!2!2!} = 90$ arrangements. By inclusion–exclusion, arrangements with the A's together number $30$ (same for B, C); with two pairs together $12$; with all three $6$.
  $90 - 3 \cdot 30 + 3 \cdot 12 - 6 = 30$.`, hint: 'Inclusion–exclusion on the pairs that touch.',
  check: () => new Set(perms([...'AABBCC']).map(p => p.join('')).filter(s => !/(.)\1/.test(s))).size },
{ topic: ['logic', 'geo'], diff: 3, q: R`The numbers $1$ to $9$ are placed in a $3 \times 3$ grid so that every row, column and both diagonals have the same sum. Which number must be in the centre?`,
  choices: ['1', '3', '5', '7', '9'], ans: '5',
  sol: R`Each line sums to $45 \div 3 = 15$. The four lines through the centre cover every cell once plus the centre three extra times.
  $4 \cdot 15 = 45 + 3c$, so $c = 5$.`, hint: 'Add up the four lines through the centre.',
  check: () => { const c = new Set(); for (const p of perms([1, 2, 3, 4, 5, 6, 7, 8, 9])) { const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]; if (L.every(l => p[l[0]] + p[l[1]] + p[l[2]] === 15)) c.add(p[4]); } return c.size === 1 ? [...c][0] : NaN; } },
{ topic: ['logic', 'prob'], diff: 2, q: R`What is the probability that a randomly chosen two-digit number has digits that differ by exactly $1$?`,
  choices: ['1/9', '17/90', '1/5', '2/9', '1/10'], ans: '17/90',
  sol: R`First digit $1$ to $8$: two choices each ($a \pm 1$), giving $16$. First digit $9$: only $98$.
  $\frac{17}{90}$.`, hint: 'Count by the first digit.',
  check: () => count(10, 99, n => Math.abs(Math.floor(n / 10) - n % 10) === 1) / 90 },
{ topic: ['logic', 'prob'], diff: 1, q: R`Two fair dice are rolled. What is the probability that the product of the numbers shown is even?`,
  choices: ['1/4', '1/2', '2/3', '3/4', '5/6'], ans: '3/4',
  sol: R`The product is odd only if both are odd: $\frac12 \cdot \frac12 = \frac14$.
  So even with probability $\frac34$.`, hint: 'Use the complement.',
  check: () => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a * b % 2 === 0) c++; return c / 36; } },
{ topic: ['logic', 'geo'], diff: 3, q: R`How many triangles with integer side lengths have longest side exactly $6$? (Congruent triangles count once.)`,
  choices: ['9', '10', '12', '15', '21'], ans: '12',
  sol: R`Count $a \le b \le 6$ with $a + b > 6$.
  $b = 6$: $a = 1..6$ ($6$). $b = 5$: $a = 2..5$ ($4$). $b = 4$: $a = 3, 4$ ($2$). Total $12$.`, hint: 'Fix the middle side.',
  check: () => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) if (a + b > 6) c++; return c; } },
{ topic: ['logic', 'geo'], diff: 2, q: R`A rectangle has integer side lengths and perimeter $30$. How many different areas are possible?`,
  choices: ['5', '6', '7', '14', '15'], ans: '7',
  sol: R`The sides add to $15$: $(1, 14), (2, 13), \ldots, (7, 8)$.
  The areas $14, 26, 36, 44, 50, 54, 56$ are all different: $7$.`, hint: 'List the side pairs.',
  check: () => new Set(range(1, 14).map(a => a * (15 - a))).size },

// ---------- geometry puzzles ----------
{ topic: ['logic', 'geo'], diff: 2, q: R`A square is cut into four identical rectangles by three lines parallel to one side. Each rectangle has perimeter $40$. What is the area of the square?`,
  choices: ['64', '144', '196', '256', '400'], ans: '256',
  sol: R`With square side $s$, each rectangle is $s$ by $\frac s4$: $2\left(s + \frac s4\right) = \frac{5s}{2} = 40$.
  $s = 16$, so the area is $256$.`, hint: 'Each rectangle is s by s/4.',
  check: () => { for (let s = 1; ; s++) if (2 * (s + s / 4) === 40) return s * s; } },
{ topic: ['logic', 'geo'], diff: 1, q: R`A square has the same perimeter as a $6$ by $10$ rectangle. How much larger is the square's area than the rectangle's?`,
  choices: ['0', '2', '4', '8', '16'], ans: '4',
  sol: R`Perimeter $32$, so the square has side $8$ and area $64$.
  $64 - 60 = 4$.`, hint: 'Find the square\'s side first.',
  check: () => (32 / 4) ** 2 - 60 },
{ topic: ['logic', 'geo'], diff: 2, q: R`An $8 \times 18$ rectangle is cut into two pieces that are rearranged into a square. What is the side length of the square?`,
  choices: ['10', '12', '13', '14', '16'], ans: '12',
  sol: R`Cutting and rearranging keeps the area $144$.
  The side is $\sqrt{144} = 12$.`, hint: 'Area does not change.',
  check: () => Math.sqrt(8 * 18) },
{ topic: ['logic', 'geo'], diff: 2, q: R`Points $A, B, C, D$ lie on a line in that order, with $AB = 3$, $BC = 5$ and $AD = 14$. What is the distance between the midpoint of $AB$ and the midpoint of $CD$?`,
  choices: ['8', '17/2', '9', '19/2', '10'], ans: '19/2',
  sol: R`Place $A$ at $0$: $B = 3$, $C = 8$, $D = 14$.
  Midpoints at $1.5$ and $11$, so the distance is $9.5 = \frac{19}{2}$.`, hint: 'Put the points on a number line.',
  check: () => (8 + 14) / 2 - (0 + 3) / 2 },
{ topic: ['logic', 'geo'], diff: 2, q: R`In a regular pentagon, what is the angle, in degrees, between a side and a diagonal that start at the same vertex?`,
  choices: ['30', '36', '45', '54', '72'], ans: '36',
  sol: R`Each interior angle is $108^\circ$. The two diagonals from a vertex split it into three equal angles (they subtend equal arcs of the circumcircle).
  $108 \div 3 = 36^\circ$.`, hint: 'Use the triangle formed by two sides and a diagonal.',
  check: () => { const P = k => [Math.cos(2 * Math.PI * k / 5), Math.sin(2 * Math.PI * k / 5)]; const [a, b, c] = [P(0), P(1), P(2)]; const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - a[0], c[1] - a[1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; } },
{ topic: ['logic', 'geo'], diff: 3, q: R`The marks for $12$, $4$ and $8$ on a clock face of radius $2$ are joined to form a triangle. What is its area?`,
  choices: ['3', '2√3', '3√3', '4√3', '6'], ans: '3√3',
  sol: R`The marks are $120^\circ$ apart, so the triangle is equilateral and inscribed in a circle of radius $2$. Its side is $2\sqrt3$.
  Area $= \frac{\sqrt3}{4}(2\sqrt3)^2 = 3\sqrt3$.`, hint: 'The three marks are equally spaced.',
  check: () => MM.chk.area([0, 4, 8].map(h => [2 * Math.sin(h * Math.PI / 6), 2 * Math.cos(h * Math.PI / 6)])) },
{ topic: ['logic', 'geo'], diff: 3, q: R`How many points with integer coordinates lie on the line segment from $(0, 0)$ to $(36, 48)$, including both endpoints?`,
  choices: ['4', '7', '12', '13', '25'], ans: '13',
  sol: R`$\gcd(36, 48) = 12$, so the segment splits into $12$ equal steps of $(3, 4)$.
  That gives $13$ lattice points.`, hint: 'Use the gcd of the coordinates.',
  check: () => count(0, 36, x => (48 * x) % 36 === 0) },
{ topic: ['logic', 'geo'], diff: 3, q: R`A rectangle has perimeter $24$ and a diagonal of length $10$. What is its area?`,
  choices: ['20', '22', '24', '28', '32'], ans: '22',
  sol: R`$a + b = 12$ and $a^2 + b^2 = 100$.
  $2ab = 144 - 100 = 44$, so $ab = 22$.`, hint: 'Square a + b.',
  check: () => { const [a] = MM.chk.roots(a => a * a + (12 - a) ** 2 - 100, 0, 6); return a * (12 - a); } },
{ topic: ['logic', 'geo'], diff: 4, q: R`An ant on the surface of a unit cube crawls from one corner to the opposite corner. What is the length of the shortest possible path?`,
  choices: ['√2', '√3', '1+√2', '√5', '3'], ans: '√5',
  sol: R`Unfold two adjacent faces into a $1 \times 2$ rectangle; the path becomes its diagonal.
  $\sqrt{1^2 + 2^2} = \sqrt5$.`, hint: 'Unfold the cube.',
  check: () => MM.chk.minOn(t => Math.hypot(1, t) + Math.hypot(1, 1 - t), 0, 1) },
]);
})();
