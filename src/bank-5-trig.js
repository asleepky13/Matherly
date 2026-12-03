// bank-5-trig.js: original contest problems, trigonometry. Checks evaluate numerically.
(function () {
const MM = globalThis.MM, R = String.raw;
const { sum, roots, maxOn, minOn, area, dist } = MM.chk;
const D = d => d * Math.PI / 180, { sin, cos, tan, acos, asin, atan, sqrt, PI } = Math;
// count exact solutions of f = 0 on [a, b): scan sign changes plus exact grid zeros at multiples of PI/48
const nsol = (f, a, b) => { const S = new Set(); for (let k = Math.ceil(a / (PI / 48)); k * PI / 48 < b - 1e-12; k++) if (Math.abs(f(k * PI / 48)) < 1e-9) S.add(+(k * PI / 48).toFixed(6)); for (const r of roots(f, a + 1e-7, b - 1e-7, 200000)) if (Math.abs(f(r)) < 1e-6) S.add(+r.toFixed(6)); return [...S]; };
const dedupe = xs => xs.filter((x, i) => xs.findIndex(y => Math.abs(y - x) < 1e-5) === i);
MM.addBank([
{ topic: 'trig', diff: 3, q: R`Evaluate $\tan20^\circ + \tan25^\circ + \tan20^\circ\tan25^\circ$.`, choices: ['0', '1/2', '1', '√2', '√3'], ans: '1',
  sol: R`$\tan45^\circ = \frac{\tan20^\circ + \tan25^\circ}{1 - \tan20^\circ\tan25^\circ} = 1$.
  So $\tan20^\circ + \tan25^\circ = 1 - \tan20^\circ\tan25^\circ$, and the expression is $1$.`, hint: R`$20^\circ + 25^\circ = 45^\circ$.`,
  check: () => tan(D(20)) + tan(D(25)) + tan(D(20)) * tan(D(25)) },
{ topic: 'trig', diff: 2, q: R`How many solutions does $2\sin x = 1$ have for $0 \le x \le 4\pi$?`, ans: '4',
  sol: R`$\sin x = \frac12$ at $x = \frac{\pi}{6}, \frac{5\pi}{6}$ in each period.
  Two periods: $4$ solutions.`, hint: 'Two solutions per period.', check: () => nsol(x => 2 * sin(x) - 1, 0, 4 * PI + 1e-9).length },
{ topic: 'trig', diff: 4, q: R`Evaluate $\sin10^\circ\sin50^\circ\sin70^\circ$.`, choices: ['1/16', '1/8', '1/4', '√3/8', '1/2'], ans: '1/8',
  sol: R`Use $\sin\theta\sin(60^\circ - \theta)\sin(60^\circ + \theta) = \frac14\sin3\theta$ with $\theta = 10^\circ$.
  $= \frac14\sin30^\circ = \frac18$.`, hint: 'Product-to-sum, or the triple-angle product identity.',
  check: () => sin(D(10)) * sin(D(50)) * sin(D(70)) },
{ topic: 'trig', diff: 4, q: R`Evaluate $\cos36^\circ - \cos72^\circ$.`, ans: '1/2',
  sol: R`With $\cos36^\circ = \frac{1 + \sqrt5}{4}$ and $\cos72^\circ = \frac{\sqrt5 - 1}{4}$:
  The difference is $\frac24 = \frac12$.`, hint: 'Use the golden-ratio values.', check: () => cos(D(36)) - cos(D(72)) },
{ topic: 'trig', diff: 4, q: R`If $\sin\theta + \cos\theta = \frac15$ and $0 < \theta < \pi$, find $\tan\theta$.`, ans: '-4/3',
  sol: R`Square: $1 + 2\sin\theta\cos\theta = \frac1{25}$, so $\sin\theta\cos\theta = -\frac{12}{25}$.
  Then $(\sin\theta - \cos\theta)^2 = 1 + \frac{24}{25}$, and since $\sin\theta > 0 > \cos\theta$, $\sin\theta - \cos\theta = \frac75$.
  So $\sin\theta = \frac45$, $\cos\theta = -\frac35$, $\tan\theta = -\frac43$.`, hint: 'Square the equation.',
  check: () => tan(roots(t => sin(t) + cos(t) - 0.2, 1e-6, PI - 1e-6)[0]) },
{ topic: 'trig', diff: 4, q: R`Evaluate $\sin^2 1^\circ + \sin^2 2^\circ + \sin^2 3^\circ + \cdots + \sin^2 89^\circ$.`, ans: '89/2',
  sol: R`Pair $\sin^2 k^\circ$ with $\sin^2(90 - k)^\circ = \cos^2 k^\circ$: each pair sums to $1$.
  $44$ pairs plus $\sin^2 45^\circ = \frac12$: total $\frac{89}{2}$.`, hint: R`$\sin(90^\circ - x) = \cos x$.`,
  check: () => sum(1, 89, k => sin(D(k)) ** 2) },
{ topic: 'trig', diff: 4, q: R`Evaluate $\tan1^\circ\cdot\tan2^\circ\cdot\tan3^\circ\cdots\tan89^\circ$.`, ans: '1',
  sol: R`$\tan k^\circ\tan(90 - k)^\circ = \tan k^\circ\cot k^\circ = 1$.
  Every factor pairs off, and $\tan45^\circ = 1$. Product: $1$.`, hint: 'Pair complementary angles.',
  check: () => { let p = 1; for (let k = 1; k <= 89; k++) p *= tan(D(k)); return p; } },
{ topic: 'trig', diff: 3, q: R`How many solutions does $\cos2x + \cos x = 0$ have for $0 \le x < 2\pi$?`, ans: '3',
  sol: R`$2\cos^2x + \cos x - 1 = 0$ factors as $(2\cos x - 1)(\cos x + 1) = 0$.
  $\cos x = \frac12$: $x = \frac\pi3, \frac{5\pi}{3}$. $\cos x = -1$: $x = \pi$. Total $3$.`, hint: R`Write $\cos2x = 2\cos^2x - 1$.`,
  check: () => nsol(x => cos(2 * x) + cos(x), 0, 2 * PI).length },
{ topic: 'trig', diff: 3, q: R`Find the sum of all solutions of $\tan^2x = 1$ with $0 \le x < 2\pi$.`, choices: ['2π', '3π', '4π', '5π', '8π'], ans: '4π',
  sol: R`$\tan x = \pm1$: $x = \frac\pi4, \frac{3\pi}4, \frac{5\pi}4, \frac{7\pi}4$.
  Sum $= \frac{16\pi}{4} = 4\pi$.`, hint: 'Four solutions, one per quadrant.',
  check: () => nsol(x => sin(x) ** 2 - cos(x) ** 2, 0, 2 * PI).reduce((a, b) => a + b, 0) },
{ topic: 'trig', diff: 2, q: R`What is the angle, in degrees, between the hour and minute hands of a clock at $3{:}40$?`, ans: '130',
  sol: R`Minute hand: $40\cdot6 = 240^\circ$. Hour hand: $3\cdot30 + 40\cdot0.5 = 110^\circ$.
  Difference: $130^\circ$.`, hint: 'The hour hand moves 0.5° per minute.',
  check: () => { const t = 3 * 60 + 40, m = (t % 60) * 360 / 60, h = (t % 720) * 360 / 720, d = Math.abs(m - h); return Math.min(d, 360 - d); } },
{ topic: 'trig', diff: 5, q: R`Find the maximum value of $\sin x\cos x + \sin x + \cos x$.`, ans: '1/2+√2',
  sol: R`Let $t = \sin x + \cos x \in [-\sqrt2, \sqrt2]$; then $\sin x\cos x = \frac{t^2 - 1}{2}$.
  $f = \frac{t^2 - 1}{2} + t$ is increasing for $t > -1$, so the maximum is at $t = \sqrt2$: $\frac12 + \sqrt2$.`, hint: R`Substitute $t = \sin x + \cos x$.`,
  check: () => maxOn(x => sin(x) * cos(x) + sin(x) + cos(x), 0, 2 * PI, 2000000) },
{ topic: 'trig', diff: 5, q: R`A triangle has sides $4$, $5$, $6$. Let $A$ be the angle opposite side $4$ and $C$ the angle opposite side $6$. Find $\frac{C}{A}$.`, choices: ['3/2', '2', '5/2', '3', '4'], ans: '2',
  sol: R`$\cos A = \frac{25 + 36 - 16}{60} = \frac34$ and $\cos C = \frac{16 + 25 - 36}{40} = \frac18$.
  $\cos2A = 2\cdot\frac9{16} - 1 = \frac18 = \cos C$, and both angles are acute, so $C = 2A$.`, hint: 'Compute both cosines, then try a double angle.',
  check: () => acos(1 / 8) / acos(3 / 4) },
{ topic: 'trig', diff: 3, q: R`Evaluate $\tan\frac{\pi}{12} + \cot\frac{\pi}{12}$.`, ans: '4',
  sol: R`$\tan x + \cot x = \frac{\sin^2x + \cos^2x}{\sin x\cos x} = \frac{2}{\sin2x}$.
  With $2x = \frac\pi6$: $\frac{2}{1/2} = 4$.`, hint: 'Combine into one fraction.', check: () => tan(PI / 12) + 1 / tan(PI / 12) },
{ topic: 'trig', diff: 5, q: R`Evaluate $\cos\frac{\pi}{7}\cos\frac{2\pi}{7}\cos\frac{4\pi}{7}$.`, ans: '-1/8',
  sol: R`Multiply by $\sin\frac\pi7$ and use $2\sin u\cos u = \sin 2u$ three times: $\sin\frac\pi7\cdot P = \frac18\sin\frac{8\pi}{7}$.
  $\sin\frac{8\pi}{7} = -\sin\frac{\pi}{7}$, so $P = -\frac18$.`, hint: R`Multiply by $\sin\frac\pi7$.`,
  check: () => cos(PI / 7) * cos(2 * PI / 7) * cos(4 * PI / 7) },
{ topic: 'trig', diff: 5, q: R`How many real solutions does $\sin x = \log_{10} x$ have?`, choices: ['1', '2', '3', '4', '5'], ans: '3',
  sol: R`Solutions need $\log_{10}x \le 1$, so $0 < x \le 10$.
  On $(1, \pi)$ the graphs cross once. On $(2\pi, 3\pi)$, $\sin$ rises to $1$ at $x = \frac{5\pi}{2} \approx 7.85$ where $\log_{10}x \approx 0.89$, so they cross twice.
  Elsewhere $\sin x < \log_{10}x$ or $\sin x \le 0 < \log x$. Total: $3$.`, hint: 'Sketch both graphs up to x = 10.',
  check: () => roots(x => sin(x) - Math.log10(x), 0.01, 12, 400000).length },
{ topic: 'trig', diff: 3, q: R`If $\sec\theta - \tan\theta = \frac13$, find $\sec\theta + \tan\theta$.`, ans: '3',
  sol: R`$(\sec\theta - \tan\theta)(\sec\theta + \tan\theta) = \sec^2\theta - \tan^2\theta = 1$.
  So $\sec\theta + \tan\theta = 3$.`, hint: R`$\sec^2 - \tan^2 = 1$.`,
  check: () => { const t = roots(t => 1 / cos(t) - tan(t) - 1 / 3, -PI / 2 + 1e-6, PI / 2 - 1e-6)[0]; return 1 / cos(t) + tan(t); } },
{ topic: 'trig', diff: 4, q: R`Angles $\alpha$ and $\beta$ satisfy $\sin\alpha + \sin\beta = 1$ and $\cos\alpha + \cos\beta = \sqrt2$. Find $\cos(\alpha - \beta)$.`, ans: '1/2',
  sol: R`Square and add: $2 + 2(\cos\alpha\cos\beta + \sin\alpha\sin\beta) = 1 + 2$.
  $2 + 2\cos(\alpha - \beta) = 3$, so $\cos(\alpha - \beta) = \frac12$.`, hint: 'Square both equations and add.',
  check: () => { const h = atan(1 / sqrt(2)), c = 1 / (2 * sin(h)); const half = acos(c), a = h + half, b = h - half; return Math.abs(sin(a) + sin(b) - 1) < 1e-9 ? cos(a - b) : NaN; } },
{ topic: 'trig', diff: 4, q: R`From a point on level ground, the angle of elevation of a tower's top is $30^\circ$. After walking $20$ m toward the tower, it is $60^\circ$. Find the height of the tower.`, ans: '10√3',
  sol: R`$\frac{h}{\tan30^\circ} - \frac{h}{\tan60^\circ} = 20$, i.e. $h\sqrt3 - \frac{h}{\sqrt3} = 20$.
  $\frac{2h}{\sqrt3} = 20$, so $h = 10\sqrt3$.`, hint: 'Write both horizontal distances in terms of h.',
  check: () => roots(h => h / tan(D(30)) - h / tan(D(60)) - 20, 0.1, 100)[0] },
{ topic: 'trig', diff: 4, q: R`Evaluate $\sin\!\left(\arccos\frac35 + \arcsin\frac5{13}\right)$.`, ans: '63/65',
  sol: R`Let $a = \arccos\frac35$ ($\sin a = \frac45$) and $b = \arcsin\frac5{13}$ ($\cos b = \frac{12}{13}$).
  $\sin(a + b) = \frac45\cdot\frac{12}{13} + \frac35\cdot\frac5{13} = \frac{48 + 15}{65} = \frac{63}{65}$.`, hint: 'Compound angle formula.',
  check: () => sin(acos(3 / 5) + asin(5 / 13)) },
{ topic: 'trig', diff: 4, q: R`Evaluate $\arctan\frac12 + \arctan\frac13$, in radians.`, ans: 'π/4',
  sol: R`$\tan(a + b) = \frac{\frac12 + \frac13}{1 - \frac16} = 1$.
  Both angles are small positive, so the sum is $\frac\pi4$.`, hint: 'Take the tangent of the sum.', check: () => atan(1 / 2) + atan(1 / 3) },
{ topic: 'trig', diff: 4, q: R`Evaluate $\sin20^\circ\sin40^\circ\sin80^\circ$.`, choices: ['1/8', '√3/8', '1/4', '√3/4', '3/8'], ans: '√3/8',
  sol: R`$\sin\theta\sin(60^\circ - \theta)\sin(60^\circ + \theta) = \frac14\sin3\theta$ with $\theta = 20^\circ$.
  $= \frac14\sin60^\circ = \frac{\sqrt3}{8}$.`, hint: 'The same identity as for sin 10° sin 50° sin 70°.',
  check: () => sin(D(20)) * sin(D(40)) * sin(D(80)) },
{ topic: 'trig', diff: 5, q: R`Evaluate $\dfrac{1}{\sin10^\circ} - \dfrac{\sqrt3}{\cos10^\circ}$.`, ans: '4',
  sol: R`Combine: $\frac{\cos10^\circ - \sqrt3\sin10^\circ}{\sin10^\circ\cos10^\circ} = \frac{2\cos70^\circ}{\frac12\sin20^\circ}$.
  $\cos70^\circ = \sin20^\circ$, so the value is $4$.`, hint: 'Write the numerator as 2cos(10° + 60°).',
  check: () => 1 / sin(D(10)) - sqrt(3) / cos(D(10)) },
{ topic: 'trig', diff: 5, q: R`Evaluate $\displaystyle\sum_{k=1}^{6}\cos\frac{2\pi k}{7}$.`, choices: ['-1', '-1/2', '0', '1/2', '1'], ans: '-1',
  sol: R`The seventh roots of unity sum to $0$; their real parts are $1$ and these six cosines.
  So the sum is $-1$.`, hint: 'Roots of unity.', check: () => sum(1, 6, k => cos(2 * PI * k / 7)) },
{ topic: 'trig', diff: 3, q: R`A regular octagon is inscribed in a circle of radius $2$. Find its area.`, ans: '8√2',
  sol: R`Eight isosceles triangles with sides $2, 2$ and apex angle $45^\circ$.
  $8\cdot\frac12\cdot4\cdot\sin45^\circ = 16\cdot\frac{\sqrt2}{2} = 8\sqrt2$.`, hint: R`Area $= \frac12 ab\sin C$, eight times.`,
  check: () => area([0, 1, 2, 3, 4, 5, 6, 7].map(k => [2 * cos(k * PI / 4), 2 * sin(k * PI / 4)])) },
{ topic: 'trig', diff: 4, q: R`How many solutions does $\sin3x = \cos x$ have for $0 \le x \le \pi$?`, choices: ['2', '3', '4', '5', '6'], ans: '3',
  sol: R`$\sin3x = \sin\left(\frac\pi2 - x\right)$: either $3x = \frac\pi2 - x + 2\pi k$, so $x = \frac\pi8 + \frac{\pi k}{2}$, or $3x = \frac\pi2 + x + 2\pi k$, so $x = \frac\pi4 + \pi k$.
  In $[0, \pi]$: $\frac\pi8, \frac{5\pi}8, \frac\pi4$. That is $3$.`, hint: R`Write $\cos x$ as $\sin\left(\frac\pi2 - x\right)$.`,
  check: () => dedupe(nsol(x => sin(3 * x) - cos(x), 0, PI + 1e-9)).length },
]);
})();
