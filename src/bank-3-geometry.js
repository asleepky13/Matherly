// bank-3-geometry.js: original contest problems, geometry. Checks use coordinates and numerics.
(function () {
const MM = globalThis.MM, R = String.raw;
const { count, roots, simpson, area, dist } = MM.chk;
const heron = (a, b, c) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };
// place a triangle with BC on the x-axis: returns [A, B, C] for side lengths a=BC, b=CA, c=AB
const tri = (a, b, c) => { const x = (c * c - b * b + a * a) / (2 * a); return [[x, Math.sqrt(c * c - x * x)], [0, 0], [a, 0]]; };
const lineX = (P, Q, U, V) => { // intersection of lines PQ and UV
  const d = (Q[0] - P[0]) * (V[1] - U[1]) - (Q[1] - P[1]) * (V[0] - U[0]);
  const t = ((U[0] - P[0]) * (V[1] - U[1]) - (U[1] - P[1]) * (V[0] - U[0])) / d;
  return [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])];
};
MM.addBank([
{ topic: 'geo', diff: 2, q: R`Square $ABCD$ has side $6$, and $M$ is the midpoint of $BC$. Find the area of $\triangle AMD$.`, choices: ['9', '12', '15', '18', '24'], ans: '18',
  sol: R`Base $AD = 6$; the height from $M$ to $AD$ is the full side, $6$.
  Area $= \frac12\cdot6\cdot6 = 18$.`, hint: 'Use AD as the base.',
  check: () => area([[0, 0], [6, 3], [0, 6]]) },
{ topic: 'geo', diff: 3, q: R`Find the area of a triangle with sides $13$, $14$ and $15$.`, ans: '84',
  sol: R`Drop the altitude to the side $14$: it splits it into $5$ and $9$, with height $12$ (from $5$-$12$-$13$ and $9$-$12$-$15$).
  Area $= \frac12\cdot14\cdot12 = 84$.`, hint: 'Split into two right triangles.',
  check: () => area(tri(14, 15, 13)) },
{ topic: 'geo', diff: 3, q: R`A triangle has sides $13$, $14$, $15$. Find the length of the altitude to the side of length $13$.`, choices: ['11', '12', '13', '168/13', '56/5'], ans: '168/13',
  sol: R`The area is $84$.
  Altitude $= \frac{2\cdot84}{13} = \frac{168}{13}$.`, hint: 'Area = ½ × base × height.',
  check: () => { const [A, B, C] = tri(13, 14, 15); return area([A, B, C]) * 2 / dist(B, C); } },
{ topic: 'geo', diff: 4, q: R`Two circles have radii $5$ and $3$ and centres $10$ apart. Find the length of a common external tangent segment.`, ans: '4√6',
  sol: R`Shift one radius: a right triangle with hypotenuse $10$ and leg $5 - 3 = 2$.
  Tangent length $= \sqrt{100 - 4} = \sqrt{96} = 4\sqrt6$.`, hint: 'Draw radii to the tangent points; they are parallel.',
  check: () => { const th = Math.acos((5 - 3) / 10), P = [5 * Math.cos(th), 5 * Math.sin(th)], Q = [10 + 3 * Math.cos(th), 3 * Math.sin(th)]; return dist(P, Q); } },
{ topic: 'geo', diff: 3, q: R`A cube has edge $2$. Find the distance from a vertex to the centre of the opposite face (the face not containing that vertex and parallel to a face containing it).`, ans: '√6',
  sol: R`Vertex $(0,0,0)$, opposite face centre $(1,1,2)$.
  Distance $= \sqrt{1 + 1 + 4} = \sqrt6$.`, hint: 'Use coordinates.', check: () => dist([0, 0, 0], [1, 1, 2]) },
{ topic: 'geo', diff: 4, q: R`A right triangle has vertices $(0,0)$, $(6,0)$, $(0,8)$. Find the distance between its incentre and circumcentre.`, choices: ['√3', '2', '√5', '√6', '3'], ans: '√5',
  sol: R`Circumcentre: midpoint of the hypotenuse, $(3, 4)$. Inradius $r = \frac{6 + 8 - 10}{2} = 2$, so the incentre is $(2, 2)$.
  Distance $= \sqrt{1 + 4} = \sqrt5$.`, hint: 'Each centre is easy to locate in a right triangle.',
  check: () => { const P = [[0, 0], [6, 0], [0, 8]], s = [10, 8, 6], T = 24; const I = [0, 1].map(k => P.reduce((a, p, i) => a + s[i] * p[k], 0) / T); return dist(I, [3, 4]); } },
{ topic: 'geo', diff: 3, q: R`The line $y = x + 1$ meets the circle $x^2 + y^2 = 25$ at $A$ and $B$. Find $AB$.`, choices: ['7', '5√2', '7√2', '10', '8√2'], ans: '7√2',
  sol: R`$x^2 + (x + 1)^2 = 25$ gives $x^2 + x - 12 = 0$, so $x = 3$ or $-4$.
  $A = (3, 4)$, $B = (-4, -3)$, and $AB = \sqrt{49 + 49} = 7\sqrt2$.`, hint: 'Substitute the line into the circle.',
  check: () => { const [a, b] = roots(x => x * x + (x + 1) ** 2 - 25, -10, 10); return dist([a, a + 1], [b, b + 1]); } },
{ topic: 'geo', diff: 3, q: R`An isosceles trapezoid has parallel sides $10$ and $22$ and legs of length $10$. Find its area.`, ans: '128',
  sol: R`Each leg overhangs $\frac{22 - 10}{2} = 6$, so the height is $\sqrt{100 - 36} = 8$.
  Area $= \frac{10 + 22}{2}\cdot8 = 128$.`, hint: 'Drop perpendiculars from the short base.',
  check: () => area([[0, 0], [22, 0], [16, 8], [6, 8]]) },
{ topic: 'geo', diff: 5, q: R`Square $ABCD$ has side $1$. Quarter circles of radius $1$ are drawn inside the square, centred at $A$ and at $B$. Find the area of the region inside both quarter circles.`, choices: ['π/3-√3/4', 'π/4', 'π/6', '2π/3-√3/2', '1-π/4'], ans: 'π/3-√3/4',
  sol: R`Put $A = (0,0)$, $B = (1,0)$. The arcs meet at $P = \left(\frac12, \frac{\sqrt3}{2}\right)$, so $\triangle ABP$ is equilateral.
  The region is sector $A$ (angle $60^\circ$) plus sector $B$ ($60^\circ$) minus the triangle (counted twice).
  $\frac{\pi}{6} + \frac{\pi}{6} - \frac{\sqrt3}{4} = \frac{\pi}{3} - \frac{\sqrt3}{4}$.`, hint: 'Find where the two arcs cross.',
  check: () => simpson(x => Math.min(Math.sqrt(Math.max(0, 1 - x * x)), Math.sqrt(Math.max(0, 1 - (x - 1) ** 2))), 0, 1, 2000000) },
{ topic: 'geo', diff: 4, q: R`Triangle $ABC$ has $AB = 7$, $BC = 8$ and $CA = 9$. Find the length of the median from $A$.`, ans: '7',
  sol: R`Median formula: $m_a^2 = \frac{2b^2 + 2c^2 - a^2}{4} = \frac{162 + 98 - 64}{4} = 49$.
  $m_a = 7$.`, hint: "Apollonius' theorem.",
  check: () => { const [A] = tri(8, 9, 7); return dist(A, [4, 0]); } },
{ topic: 'geo', diff: 4, q: R`In $\triangle ABC$, $AB = 13$, $AC = 15$, $BC = 14$. Let $D$ be the foot of the altitude from $A$ and $M$ the midpoint of $BC$. Find $DM$.`, ans: '2',
  sol: R`Put $B = (0,0)$, $C = (14,0)$. Then $x^2 + y^2 = 169$ and $(x - 14)^2 + y^2 = 225$ give $x = 5$.
  $D = (5, 0)$, $M = (7, 0)$, so $DM = 2$.`, hint: 'Coordinates with BC on the x-axis.',
  check: () => { const [A] = tri(14, 15, 13); return Math.abs(A[0] - 7); } },
{ topic: 'geo', diff: 3, q: R`In $\triangle ABC$, $AB = 6$, $AC = 9$, $BC = 10$. The bisector of $\angle A$ meets $BC$ at $D$. Find $BD$.`, choices: ['3', '4', '5', '6', '40/9'], ans: '4',
  sol: R`Angle bisector theorem: $\frac{BD}{DC} = \frac{AB}{AC} = \frac69 = \frac23$.
  $BD = \frac25\cdot10 = 4$.`, hint: 'Angle bisector theorem.',
  check: () => { const [A, B, C] = tri(10, 9, 6); const u = [(B[0] - A[0]) / 6 + (C[0] - A[0]) / 9, (B[1] - A[1]) / 6 + (C[1] - A[1]) / 9]; return dist(B, lineX(A, [A[0] + u[0], A[1] + u[1]], B, C)); } },
{ topic: 'geo', diff: 3, q: R`Chords $AB$ and $CD$ of a circle meet at $P$. If $AP = 4$, $PB = 9$ and $CP = 6$, find $CD$.`, ans: '12',
  sol: R`Power of a point: $AP\cdot PB = CP\cdot PD$, so $36 = 6\cdot PD$.
  $PD = 6$ and $CD = 12$.`, hint: 'Intersecting chords theorem.',
  check: () => { const c = [2.5, 3], r = dist(c, [-4, 0]), d = [Math.cos(1.1), Math.sin(1.1)]; const ts = roots(t => dist([t * d[0], t * d[1]], c) - r, -30, 30); return 6 + Math.abs(ts[0] * ts[1]) / 6; } },
{ topic: 'geo', diff: 2, q: R`Find the area of the region enclosed by $|x| + |y| = 5$.`, ans: '50',
  sol: R`It is a square with diagonals $10$ and $10$.
  Area $= \frac{10\cdot10}{2} = 50$.`, hint: 'Sketch it: a diamond.', check: () => simpson(x => 2 * (5 - Math.abs(x)), -5, 5, 200000) },
{ topic: 'geo', diff: 3, q: R`Find the area of the region $|x - 2| + |y + 1| \le 3$.`, choices: ['9', '12', '18', '24', '36'], ans: '18',
  sol: R`A diamond centred at $(2, -1)$ with diagonals $6$ and $6$.
  Area $= \frac{6\cdot6}{2} = 18$.`, hint: 'Translate to the origin.', check: () => simpson(x => 2 * Math.max(0, 3 - Math.abs(x - 2)), -1, 5, 200000) },
{ topic: 'geo', diff: 3, q: R`A circle passes through $(0,0)$, $(8,0)$ and $(0,6)$. Find its area.`, ans: '25π',
  sol: R`The angle at the origin is right, so the hypotenuse from $(8,0)$ to $(0,6)$ is a diameter.
  Diameter $10$, radius $5$, area $25\pi$.`, hint: 'A right angle inscribed in a circle sees a diameter.',
  check: () => { const [h] = roots(h => h * h - (h - 8) ** 2, -20, 20), [k] = roots(k => k * k - (k - 6) ** 2, -20, 20); return Math.PI * (h * h + k * k); } },
{ topic: 'geo', diff: 2, q: R`How many points with integer coordinates lie on the circle $x^2 + y^2 = 25$?`, ans: '12',
  sol: R`$(\pm5, 0)$, $(0, \pm5)$: four points. $(\pm3, \pm4)$ and $(\pm4, \pm3)$: eight more.
  Total $12$.`, hint: R`Use $25 = 0 + 25 = 9 + 16$.`,
  check: () => { let c = 0; for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) if (x * x + y * y === 25) c++; return c; } },
{ topic: 'geo', diff: 3, q: R`How many points with integer coordinates lie strictly inside the circle $x^2 + y^2 = 10$?`, ans: '29',
  sol: R`Count by $x$: $x = 0$: $|y| \le 3$, $7$ points. $x = \pm1$: $|y| \le 2$, $5$ each. $x = \pm2$: $|y| \le 2$, $5$ each. $x = \pm3$: $y = 0$, $1$ each.
  $7 + 10 + 10 + 2 = 29$.`, hint: 'Count column by column.',
  check: () => { let c = 0; for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (x * x + y * y < 10) c++; return c; } },
{ topic: 'geo', diff: 4, q: R`Square $ABCD$ has side $4$. Point $P$ inside it satisfies $PA = PB$ and $PC = 4$. Find $PA$.`, choices: ['2', '2√6-2√2', '√6', '4-√3', '2√2'], ans: '2√6-2√2',
  sol: R`$A = (0,0)$, $B = (4,0)$, $C = (4,4)$. $PA = PB$ puts $P$ at $(2, y)$.
  $PC^2 = 4 + (4 - y)^2 = 16$, so $y = 4 - 2\sqrt3$ (inside the square).
  $PA^2 = 4 + (4 - 2\sqrt3)^2 = 32 - 16\sqrt3$, so $PA = 4\sqrt{2 - \sqrt3} = 2\sqrt6 - 2\sqrt2$.`, hint: 'Coordinates; P is on the perpendicular bisector of AB.',
  check: () => { const [y] = roots(y => dist([2, y], [4, 4]) - 4, 0, 2); return dist([2, y], [0, 0]); } },
{ topic: 'geo', diff: 3, q: R`A triangle has vertices $(0,0)$, $(12,0)$, $(0,5)$. Find the distance from its incentre to the origin.`, ans: '2√2',
  sol: R`Hypotenuse $13$; inradius $r = \frac{12 + 5 - 13}{2} = 2$.
  The incentre is $(2, 2)$, at distance $2\sqrt2$ from the origin.`, hint: R`In a right triangle, $r = \frac{a + b - c}{2}$.`,
  check: () => { const P = [[0, 0], [12, 0], [0, 5]], s = [13, 5, 12], T = 30; return dist([0, 1].map(k => P.reduce((a, p, i) => a + s[i] * p[k], 0) / T), [0, 0]); } },
{ topic: 'geo', diff: 3, q: R`An equilateral triangle is inscribed in a circle of radius $6$. Find its area.`, choices: ['18√3', '27√3', '36√3', '54', '81'], ans: '27√3',
  sol: R`Side $= R\sqrt3 = 6\sqrt3$.
  Area $= \frac{\sqrt3}{4}\cdot108 = 27\sqrt3$.`, hint: R`Side $= R\sqrt3$.`,
  check: () => area([0, 1, 2].map(k => [6 * Math.cos(2 * k * Math.PI / 3), 6 * Math.sin(2 * k * Math.PI / 3)])) },
{ topic: 'geo', diff: 4, q: R`Triangle $ABC$ has $A = (0,0)$, $B = (10,0)$ and $C = (4,8)$. Find the $y$-coordinate of its orthocentre.`, ans: '3',
  sol: R`The altitude from $C$ is the line $x = 4$.
  $BC$ has direction $(-6, 8)$, so the altitude from $A$ is $-6x + 8y = 0$, i.e. $y = \frac34x$.
  At $x = 4$: $y = 3$.`, hint: 'Intersect two altitudes.',
  check: () => { const A = [0, 0], B = [10, 0], C = [4, 8]; const H = lineX(C, [C[0], C[1] - 1], A, [A[0] + 8, A[1] + 6]); const Hb = lineX(B, [B[0] + (C[1] - A[1]), B[1] - (C[0] - A[0])], C, [C[0], 0]); return (H[1] + Hb[1]) / 2; } },
{ topic: 'geo', diff: 5, q: R`Triangle $ABC$ has $AB = AC = 10$ and $BC = 12$. Find the distance between its centroid and its circumcentre.`, choices: ['7/12', '5/6', '11/12', '1', '13/12'], ans: '11/12',
  sol: R`$B = (-6, 0)$, $C = (6, 0)$, $A = (0, 8)$. Centroid: $\left(0, \frac83\right)$.
  Circumcentre $(0, k)$: $36 + k^2 = (8 - k)^2$ gives $k = \frac74$.
  Distance $= \frac83 - \frac74 = \frac{11}{12}$.`, hint: 'Both centres lie on the axis of symmetry.',
  check: () => { const [k] = roots(k => dist([0, k], [6, 0]) - dist([0, k], [0, 8]), -10, 10); return Math.abs(8 / 3 - k); } },
{ topic: 'geo', diff: 2, q: R`A $25$-foot ladder leans against a wall with its foot $7$ feet from the wall. If the foot slides $8$ feet farther out, how far does the top slide down?`, ans: '4',
  sol: R`Originally the top is at $\sqrt{625 - 49} = 24$.
  Afterwards the foot is $15$ out, so the top is at $\sqrt{625 - 225} = 20$. It slides $4$.`, hint: 'Two right triangles with hypotenuse 25.',
  check: () => Math.sqrt(625 - 49) - Math.sqrt(625 - 225) },
{ topic: 'geo', diff: 3, q: R`A circle is inscribed in a rhombus whose diagonals are $30$ and $40$. Find the radius of the circle.`, choices: ['10', '12', '25/2', '15', '24'], ans: '12',
  sol: R`The side is $\sqrt{15^2 + 20^2} = 25$ and the area is $\frac{30\cdot40}{2} = 600$.
  The height is $\frac{600}{25} = 24$, and the radius is half of it: $12$.`, hint: 'The diameter equals the height of the rhombus.',
  check: () => { const P = [[15, 0], [0, 20], [-15, 0], [0, -20]]; return 15 * 20 / dist(P[0], P[1]); } },
{ topic: 'geo', diff: 4, q: R`Square $ABCD$ has side $12$. Point $E$ is on $AB$ with $AE = 5$. Segment $DE$ meets diagonal $AC$ at $F$. Find the area of $\triangle AEF$.`, ans: '150/17',
  sol: R`Use $A = (0,0)$, $B = (12,0)$, $D = (0,12)$, $E = (5, 0)$; $AC$ is $y = x$.
  $DE$: $\frac x5 + \frac y{12} = 1$. With $y = x$: $x = \frac{60}{17}$.
  Area $= \frac12\cdot5\cdot\frac{60}{17} = \frac{150}{17}$.`, hint: 'Coordinates.',
  check: () => area([[0, 0], [5, 0], lineX([0, 12], [5, 0], [0, 0], [12, 12])]) },
]);
})();
