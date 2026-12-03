// bank-8-unique.js: less-standard original puzzles (games, odd devices, self-reference). Checks are brute force / BFS / simulation.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, perms, combos, gcd } = MM.chk;
const ds = n => [...String(n)].map(Number);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const bfs = (start, goal, moves) => { const seen = new Set([start]); let layer = [start]; for (let d = 0; layer.length; d++) { if (layer.some(goal)) return d; const nx = []; for (const s of layer) for (const t of moves(s)) if (!seen.has(t)) { seen.add(t); nx.push(t); } layer = nx; } };
const SEG = [6, 2, 5, 5, 4, 5, 6, 3, 7, 6];
MM.addBank([
// ---------- strange machines ----------
{ topic: 'logic', diff: 3, q: R`A broken elevator in a $20$-storey building has only two buttons: "up $7$ floors" and "down $5$ floors". A button does nothing if it would leave the building. Starting on floor $1$, what is the fewest number of presses needed to reach floor $20$?`,
  choices: ['9', '11', '12', '13', '15'], ans: '13',
  sol: R`We need $7u - 5d = 19$ with $u$ ups and $d$ downs. Mod $5$: $2u \equiv 4$, so $u \equiv 2 \pmod 5$. $u = 2$ makes $d$ negative, so $u = 7$, $d = 6$.
  That is $13$ presses, and an order that stays inside the building exists ($1 \to 8 \to 15 \to 10 \to 17 \to 12 \to \cdots$).`, hint: 'Count ups and downs first; worry about the order later.',
  check: () => bfs(1, f => f === 20, f => [f + 7, f - 5].filter(x => x >= 1 && x <= 20)) },
{ topic: 'logic', diff: 3, q: R`A toy calculator shows $1$ and has only two keys: "$+3$" and "$\times 2$". What is the fewest number of key presses needed to show $100$?`,
  choices: ['5', '6', '7', '8', '9'], ans: '7',
  sol: R`Work backwards from $100$: halve when even, otherwise subtract $3$: $100 \leftarrow 50 \leftarrow 25 \leftarrow 22 \leftarrow 11 \leftarrow 8 \leftarrow 4 \leftarrow 1$.
  That is $7$ presses, and checking the routes with $6$ or fewer presses shows none reaches $100$.`, hint: 'Work backwards from 100.',
  check: () => bfs(1, n => n === 100, n => [n + 3, n * 2].filter(x => x <= 1000)) },
{ topic: ['logic', 'nt'], diff: 4, q: R`A car's odometer is faulty: it never shows the digit $4$, jumping straight from $3$ to $5$ in every position (so after $39$ comes $50$). It now reads $1500$. How many kilometres has the car really travelled?`,
  choices: ['1053', '1125', '1215', '1350', '1452'], ans: '1053',
  sol: R`The odometer counts in base $9$ using the digits $0,1,2,3,5,6,7,8,9$, where shown $5$ means $4$.
  $1500$ is base-$9$ $1400$: $1 \cdot 729 + 4 \cdot 81 = 1053$.`, hint: 'How many digits does each position use?',
  check: () => count(1, 1500, n => !String(n).includes('4')) },
{ topic: 'logic', diff: 3, q: R`You see a clock (with no numbers on its face) in a mirror, and it appears to show $2{:}20$. What is the real time, given as the number of minutes after $12{:}00$?`,
  choices: ['500', '560', '580', '620', '640'], ans: '580',
  sol: R`A mirror reflects each hand across the $12$–$6$ line, so a time $t$ and its reflection add up to $12{:}00$.
  $12{:}00 - 2{:}20 = 9{:}40$, which is $580$ minutes after $12$.`, hint: 'A time and its mirror image add to 12:00.',
  check: () => range(0, 719).find(t => (360 - 0.5 * t) % 360 === 0.5 * 140 && (360 - (6 * t) % 360) % 360 === 120) },
{ topic: 'logic', diff: 2, q: R`A digital display lights $6, 2, 5, 5, 4, 5, 6, 3, 7, 6$ segments to show the digits $0$ to $9$. Which year from $2000$ to $2099$ needs the most lit segments?`,
  choices: ['2000', '2008', '2068', '2088', '2099'], ans: '2088',
  sol: R`The first two digits are always $2, 0$. The digit $8$ uses the most segments ($7$).
  So the last two digits should both be $8$: $2088$.`, hint: 'Which digit lights every segment?',
  check: () => range(2000, 2099).reduce((b, y) => ds(y).reduce((s, d) => s + SEG[d], 0) > ds(b).reduce((s, d) => s + SEG[d], 0) ? y : b, 2000) },
{ topic: 'logic', diff: 3, q: R`Eight cards are stacked in order $1$ to $8$. A perfect shuffle splits the stack into the top four and bottom four and interleaves them, keeping the original top card on top. How many perfect shuffles bring the cards back to their original order?`,
  choices: ['2', '3', '4', '6', '8'], ans: '3',
  sol: R`Position $p$ (counting from $0$) moves to $2p \bmod 7$ (the bottom card stays put).
  $2^3 = 8 \equiv 1 \pmod 7$, so $3$ shuffles return every card.`, hint: 'Track where each position goes.',
  check: () => { let d = range(1, 8); for (let k = 1; ; k++) { d = d.slice(0, 4).flatMap((x, i) => [x, d[i + 4]]); if (d.every((x, i) => x === i + 1)) return k; } } },
{ topic: 'logic', diff: 3, q: R`Five light bulbs sit in a row, all off. Pressing a bulb toggles it and its immediate neighbours. What is the fewest presses that turns all five on?`,
  choices: ['1', '2', '3', '4', '5'], ans: '2',
  sol: R`One press lights at most three bulbs, so at least $2$ are needed.
  Press bulbs $1$ and $4$: bulb $1$ toggles bulbs $1, 2$, and bulb $4$ toggles $3, 4, 5$. All five come on.`, hint: 'The order of presses does not matter.',
  check: () => { let m = 9; for (let x = 0; x < 32; x++) { const p = i => (i >= 0 && i < 5) ? (x >> i) & 1 : 0; if (range(0, 4).every(i => (p(i - 1) + p(i) + p(i + 1)) % 2)) m = Math.min(m, count(0, 4, p)); } return m; } },
{ topic: 'logic', diff: 2, q: R`A strip of paper is folded in half, then in half again, then in half a third time, always in the same direction. The folded strip is then cut straight across its middle. Into how many pieces does the strip fall?`,
  choices: ['6', '8', '9', '10', '16'], ans: '9',
  sol: R`After three folds there are $8$ layers, so one cut crosses the original strip in $8$ places.
  $8$ cuts make $9$ pieces.`, hint: 'How many layers does the cut go through?',
  check: () => { let cuts = [0.5], len = 1; for (let k = 0; k < 3; k++) { cuts = cuts.flatMap(c => [c, 2 * len - c]); len *= 2; } return new Set(cuts).size + 1; } },

// ---------- games ----------
{ topic: 'logic', diff: 3, q: R`Two players take turns removing $1$, $2$ or $4$ stones from a pile, and whoever takes the last stone wins. For how many starting pile sizes from $1$ to $30$ can the second player force a win?`,
  choices: ['7', '8', '10', '12', '15'], ans: '10',
  sol: R`$3$ is losing for the player to move: every move leaves $2$ or $1$, which the opponent takes. From there the losing piles are exactly the multiples of $3$, because $1, 2, 4$ are never multiples of $3$ and some move always reaches one.
  There are $10$ multiples of $3$ up to $30$.`, hint: 'Find the first few losing pile sizes.',
  check: () => { const W = [false]; for (let n = 1; n <= 30; n++) W[n] = [1, 2, 4].some(k => k <= n && !W[n - k]); return count(1, 30, n => !W[n]); } },
{ topic: 'logic', diff: 2, q: R`A grasshopper sits on square $1$ of a strip of squares numbered $1$ to $12$. Each jump moves it forward $2$ or $3$ squares. In how many ways can it land exactly on square $12$?`,
  choices: ['7', '8', '9', '12', '13'], ans: '9',
  sol: R`Let $f(d)$ count ways to travel $d$ squares: $f(d) = f(d - 2) + f(d - 3)$ with $f(0) = 1$, $f(1) = 0$, $f(2) = 1$.
  $f = 1, 0, 1, 1, 1, 2, 2, 3, 4, 5, 7, 9$, so $f(11) = 9$.`, hint: 'Count by the last jump.',
  check: () => { const f = [1]; for (let d = 1; d <= 11; d++) f[d] = (f[d - 2] || 0) + (f[d - 3] || 0); return f[11]; } },
{ topic: 'logic', diff: 2, q: R`A token starts at $12$ on a clock face. Each step it moves to a neighbouring hour mark. In how many different $6$-step walks does it end back at $12$?`,
  choices: ['12', '15', '20', '32', '64'], ans: '20',
  sol: R`It must make $3$ clockwise and $3$ anticlockwise steps (six steps cannot go all the way around).
  Choose which $3$ steps are clockwise: $\binom63 = 20$.`, hint: 'Equal numbers of steps each way.',
  check: () => { let w = [1, ...Array(11).fill(0)]; for (let s = 0; s < 6; s++) w = w.map((_, i) => w[(i + 1) % 12] + w[(i + 11) % 12]); return w[0]; } },
{ topic: 'logic', diff: 2, q: R`A knight starts in a corner of an $8 \times 8$ chessboard. How many different squares can it be on after exactly $2$ moves?`,
  choices: ['6', '8', '9', '10', '12'], ans: '10',
  sol: R`After one move it is on one of $2$ squares. From these it can reach $6$ squares each.
  The two lists share the corner and one other square, leaving $6 + 6 - 2 = 10$.`, hint: 'List the moves from each of the two first squares.',
  check: () => { const K = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], ok = (x, y) => x >= 0 && y >= 0 && x < 8 && y < 8, S = new Set(); for (const [a, b] of K) if (ok(a, b)) for (const [c, d] of K) if (ok(a + c, b + d)) S.add(a + c + ',' + (b + d)); return S.size; } },
{ topic: 'logic', diff: 2, q: R`In how many ways can two rooks be placed on a $4 \times 4$ board so that they do not attack each other? (The rooks are identical.)`,
  choices: ['48', '64', '72', '96', '120'], ans: '72',
  sol: R`The first rook has $16$ squares; the second must avoid its row and column: $9$ squares.
  Identical rooks: $\frac{16 \cdot 9}{2} = 72$.`, hint: 'Divide by 2 for identical rooks.',
  check: () => combos(range(0, 15), 2).filter(([a, b]) => a % 4 !== b % 4 && (a >> 2) !== (b >> 2)).length },
{ topic: 'logic', diff: 3, q: R`What is the largest number of kings that can be placed on a $4 \times 4$ board so that no two attack each other (no two in neighbouring squares, diagonals included)?`,
  choices: ['2', '3', '4', '5', '6'], ans: '4',
  sol: R`Split the board into four $2 \times 2$ blocks; each block can hold only one king.
  Four kings in the top-left corners of the blocks work, so the answer is $4$.`, hint: 'Each 2 × 2 block holds at most one king.',
  check: () => { let best = 0; for (let m = 0; m < 1 << 16; m++) { const s = range(0, 15).filter(i => m >> i & 1); if (s.length <= best) continue; if (s.every(a => s.every(b => a === b || Math.max(Math.abs(a % 4 - b % 4), Math.abs((a >> 2) - (b >> 2))) > 1))) best = s.length; } return best; } },

// ---------- self-reference and sequences ----------
{ topic: ['logic', 'nt'], diff: 4, q: R`A four-digit number $\overline{abcd}$ is self-describing if $a$ is the number of $0$s in it, $b$ the number of $1$s, $c$ the number of $2$s and $d$ the number of $3$s. How many self-describing four-digit numbers are there?`,
  choices: ['0', '1', '2', '3', '4'], ans: '2',
  sol: R`The digits must add up to $4$ (they count the four digits). Trying the possibilities leaves exactly $1210$ and $2020$.
  For example, $1210$ has one $0$, two $1$s, one $2$ and no $3$s.`, hint: 'The digits add up to 4.',
  check: () => count(1000, 9999, n => ds(n).every((x, i) => x === ds(n).filter(y => y === i).length)) },
{ topic: ['logic', 'nt'], diff: 2, q: R`Start with $2025$. At each step, replace the number by the sum of the squares of its digits. What number do you have after $10$ steps?`,
  choices: ['1', '4', '16', '20', '89'], ans: '20',
  sol: R`$2025 \to 33 \to 18 \to 65 \to 61 \to 37 \to 58 \to 89 \to 145 \to 42 \to 20$.
  After $10$ steps: $20$.`, hint: 'Just keep going; the numbers stay small.',
  check: () => { let n = 2025; for (let i = 0; i < 10; i++) n = ds(n).reduce((s, d) => s + d * d, 0); return n; } },
{ topic: 'logic', diff: 2, q: R`In the "look and say" sequence $1, 11, 21, 1211, 111221, \ldots$, each term describes the previous one (for example, $21$ is "one 2, one 1", written $1211$). How many digits does the $8$th term have?`,
  choices: ['8', '9', '10', '12', '14'], ans: '10',
  sol: R`Continue: $312211$, $13112221$, $1113213211$.
  The $8$th term $1113213211$ has $10$ digits.`, hint: 'Read each term aloud.',
  check: () => { let t = '1'; for (let i = 1; i < 8; i++) t = t.replace(/(\d)\1*/g, m => m.length + m[0]); return t.length; } },
{ topic: ['logic', 'nt'], diff: 1, q: R`Starting from $12$, halve the number if it is even and otherwise triple it and add $1$. How many steps does it take to reach $1$?`,
  choices: ['7', '8', '9', '10', '12'], ans: '9',
  sol: R`$12 \to 6 \to 3 \to 10 \to 5 \to 16 \to 8 \to 4 \to 2 \to 1$.
  That is $9$ steps.`, hint: 'Write the chain out.',
  check: () => { let n = 12, k = 0; while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; k++; } return k; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`What is the largest number of integers you can choose from $1, 2, \ldots, 10$ so that no chosen number is the sum of two other (different) chosen numbers?`,
  choices: ['4', '5', '6', '7', '8'], ans: '6',
  sol: R`$\{5, 6, 7, 8, 9, 10\}$ works, since any two of them add up to more than $10$.
  Seven numbers always contain a sum (checking all $\binom{10}{7} = 120$ choices confirms it), so the answer is $6$.`, hint: 'Take the big numbers.',
  check: () => { let best = 0; for (let m = 0; m < 1024; m++) { const S = range(1, 10).filter(i => m >> (i - 1) & 1); if (S.every(c => !S.some(a => S.some(b => a < b && a + b === c)))) best = Math.max(best, S.length); } return best; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`In how many ways can $1$ be written as $\frac1a + \frac1b + \frac1c$ with positive integers $a \le b \le c$?`,
  choices: ['1', '2', '3', '4', '5'], ans: '3',
  sol: R`$a$ must be $2$ or $3$ (with $a \ge 4$ the sum is at most $\frac34$).
  $a = 3$: $(3, 3, 3)$. $a = 2$: $\frac1b + \frac1c = \frac12$ gives $(4, 4)$ or $(3, 6)$. So $3$ ways.`, hint: 'The smallest denominator is small.',
  check: () => { let c = 0; for (let a = 1; a <= 3; a++) for (let b = a; b <= 6; b++) for (let d = b; d <= 6; d++) if (b * d + a * d + a * b === a * b * d) c++; return c; } },
{ topic: ['logic', 'nt'], diff: 3, q: R`How many fractions $\frac ab$ with $1 \le a < b \le 10$ are already in lowest terms?`,
  choices: ['27', '29', '31', '33', '45'], ans: '31',
  sol: R`For each $b$, count the $a < b$ sharing no factor with $b$: $1, 2, 2, 4, 2, 6, 4, 6, 4$ for $b = 2, \ldots, 10$.
  The total is $31$.`, hint: 'Count, for each denominator, the numerators coprime to it.',
  check: () => { let c = 0; for (let b = 2; b <= 10; b++) for (let a = 1; a < b; a++) if (gcd(a, b) === 1) c++; return c; } },

// ---------- arrangements ----------
{ topic: ['logic', 'prob'], diff: 3, q: R`Five friends sit in a row of five chairs. Cy insists on an end chair, and Alex refuses to sit next to Bo. How many seating orders are possible?`,
  choices: ['12', '18', '24', '36', '48'], ans: '24',
  sol: R`Cy has $2$ end chairs. The other four friends fill four chairs in a row: $24$ orders, of which $3 \cdot 2 \cdot 2 = 12$ have Alex and Bo together.
  $2 \cdot 12 = 24$.`, hint: 'Place Cy first, then subtract the bad orders.',
  check: () => perms([0, 1, 2, 3, 4]).filter(p => [0, 4].includes(p.indexOf(2)) && Math.abs(p.indexOf(0) - p.indexOf(1)) !== 1).length },
{ topic: ['logic', 'prob'], diff: 2, q: R`Three identical red blocks and two identical blue blocks are stacked in a tower. In how many ways can this be done so that the two blue blocks do not touch?`,
  choices: ['3', '4', '6', '8', '10'], ans: '6',
  sol: R`The three reds leave $4$ gaps (above, below and between them). Put the blues in $2$ different gaps.
  $\binom42 = 6$.`, hint: 'Place the red blocks first.',
  check: () => new Set(perms([...'RRRBB']).map(p => p.join('')).filter(s => !s.includes('BB'))).size },
{ topic: ['logic', 'prob'], diff: 2, q: R`Each side of a square is coloured red, blue or green, and touching sides must have different colours. The square is fixed in place (rotations count as different). How many colourings are there?`,
  choices: ['12', '18', '24', '30', '36'], ans: '18',
  sol: R`Look at the top and bottom sides. If they match ($3$ ways), the left and right sides each avoid that colour: $2 \cdot 2 = 4$ ways, so $12$.
  If they differ ($3 \cdot 2 = 6$ ways), the left and right sides must both be the third colour: $6$.
  Total $12 + 6 = 18$.`, hint: 'Split by whether opposite sides match.',
  check: () => { let c = 0; for (let m = 0; m < 81; m++) { const s = [m % 3, (m / 3 | 0) % 3, (m / 9 | 0) % 3, (m / 27 | 0) % 3]; if (s.every((x, i) => x !== s[(i + 1) % 4])) c++; } return c; } },
{ topic: ['logic', 'alg'], diff: 3, q: R`In a number pyramid, each brick holds the sum of the two bricks directly below it. The bottom row of four bricks holds $1, 2, 3, 4$ in some order. What is the largest possible number in the top brick?`,
  choices: ['20', '22', '23', '24', '25'], ans: '24',
  sol: R`With bottom row $a, b, c, d$, the top is $a + 3b + 3c + d$.
  Put $3$ and $4$ in the middle: $1 + 3 \cdot 4 + 3 \cdot 3 + 2 = 24$.`, hint: 'How many times does each bottom brick count?',
  check: () => Math.max(...perms([1, 2, 3, 4]).map(r => { while (r.length > 1) r = r.slice(1).map((x, i) => x + r[i]); return r[0]; })) },
{ topic: 'logic', diff: 2, q: R`Four standard dice (opposite faces add to $7$) are glued in a row, each touching its neighbours face to face. What is the largest possible total of the pips that can still be seen?`,
  choices: ['60', '64', '66', '68', '70'], ans: '68',
  sol: R`A middle die hides two opposite faces ($7$ pips), so it shows $21 - 7 = 14$. An end die hides one face; hide the $1$ to show $20$.
  $2 \cdot 14 + 2 \cdot 20 = 68$.`, hint: 'Which faces does a middle die hide?',
  check: () => { let best = 0; for (let e1 = 1; e1 <= 6; e1++) for (let e2 = 1; e2 <= 6; e2++) for (let m1 = 1; m1 <= 6; m1++) for (let m2 = 1; m2 <= 6; m2++) best = Math.max(best, (21 - e1) + (21 - e2) + (21 - m1 - (7 - m1)) + (21 - m2 - (7 - m2))); return best; } },

// ---------- calendar, clocks, everyday ----------
{ topic: 'logic', diff: 1, q: R`On how many dates in a year is the day of the month equal to the square of the month number? (For example, April $16$.)`,
  choices: ['3', '4', '5', '6', '12'], ans: '5',
  sol: R`January $1$, February $4$, March $9$, April $16$, May $25$.
  June would need day $36$, which does not exist. So $5$.`, hint: 'Months only have up to 31 days.',
  check: () => count(1, 12, m => m * m <= new Date(2025, m, 0).getDate()) },
{ topic: 'logic', diff: 2, q: R`A $24$-hour digital clock shows times from 00:00 to 23:59. How many times of day read the same forwards and backwards (like 13:31)?`,
  choices: ['12', '15', '16', '20', '24'], ans: '16',
  sol: R`A palindrome $\overline{ab{:}ba}$ needs the minutes $\overline{ba}$ to be valid, so $b \le 5$.
  Hours $00$–$05$, $10$–$15$ and $20$–$23$ qualify: $6 + 6 + 4 = 16$.`, hint: 'The hour determines the minutes.',
  check: () => count(0, 1439, m => { const s = String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0'); return s === [...s].reverse().join(''); }) },
{ topic: 'logic', diff: 1, q: R`Buses leave a station every $15$ minutes and trams every $10$ minutes, and both leave at $8{:}00$. Counting $8{:}00$ and $18{:}00$, how many times between $8{:}00$ and $18{:}00$ do a bus and a tram leave together?`,
  choices: ['10', '20', '21', '30', '31'], ans: '21',
  sol: R`They coincide every $\operatorname{lcm}(15, 10) = 30$ minutes.
  Over $600$ minutes that is $\frac{600}{30} + 1 = 21$ times.`, hint: 'Use the lcm.',
  check: () => count(0, 600, t => t % 15 === 0 && t % 10 === 0) },
{ topic: 'logic', diff: 2, q: R`Matchsticks of length $1$ are used to build a $3 \times 3$ grid of unit squares. How many matchsticks are needed?`,
  choices: ['18', '21', '24', '27', '36'], ans: '24',
  sol: R`There are $4$ horizontal lines and $4$ vertical lines, each made of $3$ matches.
  $8 \cdot 3 = 24$.`, hint: 'Count the lines of matches.',
  check: () => { const E = new Set(); for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (const e of [`h${x},${y}`, `h${x},${y + 1}`, `v${x},${y}`, `v${x + 1},${y}`]) E.add(e); return E.size; } },
{ topic: 'logic', diff: 2, q: R`A double-six set of dominoes has one tile for every pair of numbers from $0$ to $6$ (doubles included). How many pips are there in the whole set?`,
  choices: ['84', '126', '147', '168', '196'], ans: '168',
  sol: R`There are $28$ tiles. Each number $0$–$6$ appears $8$ times (once with each number, twice on its double).
  $8(0 + 1 + \cdots + 6) = 8 \cdot 21 = 168$.`, hint: 'How often does each number appear?',
  check: () => { let s = 0; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) s += a + b; return s; } },
{ topic: ['logic', 'prob'], diff: 3, q: R`A "zigzag" number has digits that go alternately up and down (like $3142$ or $2413$). How many four-digit zigzag numbers have four different digits, all from $1$ to $5$?`,
  choices: ['20', '30', '40', '50', '60'], ans: '50',
  sol: R`Choose the $4$ digits ($5$ ways). For four distinct values there are $5$ up-down-up orders and $5$ down-up-down orders.
  $5 \cdot 10 = 50$.`, hint: 'First count zigzag orders of 1, 2, 3, 4.',
  check: () => combos([1, 2, 3, 4, 5], 4).flatMap(s => perms(s)).filter(p => { const d = p.slice(1).map((x, i) => Math.sign(x - p[i])); return d.every((x, i) => i === 0 || x === -d[i - 1]); }).length },
]);
})();
