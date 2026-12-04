// gen-geometry.js: geometry, coordinate geometry and vector templates.
(function () {
'use strict';
const MM = globalThis.MM;
const { ri, pick, nz, lv, frac, rad, pim, nice, poly, T, shuffle } = MM;
const R = String.raw;
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
const pt = (x, y) => `(${x}, ${y})`;
const sq = n => n < 0 ? `(${n})^2` : `${n}^2`;

const templates = [
{ name: 'Pythagorean theorem', gen(d) {
  if (d < 3) {
    const [a, b, c] = pick(d === 1 ? TRIPLES.slice(0, 3) : TRIPLES), s = ri(1, lv(d, 4, 3));
    if (d === 1) return { q: R`A right triangle has legs $${a * s}$ and $${b * s}$. Find the hypotenuse.`, answer: String(c * s),
      steps: [R`$c^2 = ${(a * s) ** 2} + ${(b * s) ** 2} = ${(c * s) ** 2}$.`, R`$c = ${c * s}$ (a multiple of the ${a}-${b}-${c} triple).`], hint: 'Look for a scaled Pythagorean triple.' };
    return { q: R`A right triangle has hypotenuse $${c * s}$ and one leg $${b * s}$. Find the other leg.`, answer: String(a * s),
      steps: [R`$a^2 = ${(c * s) ** 2} - ${(b * s) ** 2} = ${(a * s) ** 2}$.`, R`$a = ${a * s}$.`], hint: 'Look for a scaled Pythagorean triple.' };
  }
  const a = ri(1, 9), b = ri(a, 12), ans = rad(1, a * a + b * b);
  return { q: R`Find the length of the diagonal of an $${a}\times${b}$ rectangle.`, answer: ans,
    steps: [R`$d^2 = ${a * a} + ${b * b} = ${a * a + b * b}$.`, R`$d = ${T(ans)}$.`], hint: 'The diagonal is the hypotenuse.' };
} },

{ name: 'Areas and arcs', gen(d) {
  const opts = {
    1: [
      () => { const b = ri(2, 20), h = ri(2, 20); return { q: R`Find the area of a triangle with base $${b}$ and height $${h}$.`, answer: frac(b * h, 2), steps: [R`$\frac12\cdot${b}\cdot${h} = ${T(frac(b * h, 2))}$.`] }; },
      () => { const a = ri(2, 15), b = ri(2, 15), h = ri(2, 12); return { q: R`A trapezoid has parallel sides $${a}$ and $${b}$ and height $${h}$. Find its area.`, answer: frac((a + b) * h, 2), steps: [R`$\frac{${a} + ${b}}{2}\cdot ${h} = ${T(frac((a + b) * h, 2))}$.`] }; },
      () => { const p = ri(2, 20), q = ri(2, 20); return { q: R`A rhombus has diagonals $${p}$ and $${q}$. Find its area.`, answer: frac(p * q, 2), steps: [R`Area $= \frac{d_1 d_2}{2} = ${T(frac(p * q, 2))}$.`] }; },
    ],
    2: [
      () => { const t = pick([30, 45, 60, 90, 120, 135, 150, 240, 270]), r = ri(2, 12), ans = pim(t * r * r, 360); return { q: R`Find the area of a sector with radius $${r}$ and central angle $${t}^\circ$.`, answer: ans, steps: [R`Area $= \frac{${t}}{360}\pi(${r})^2 = ${T(ans)}$.`] }; },
      () => { const t = pick([30, 45, 60, 90, 120, 135, 150, 240, 270]), r = ri(2, 12), ans = pim(2 * t * r, 360); return { q: R`Find the arc length of a sector with radius $${r}$ and central angle $${t}^\circ$.`, answer: ans, steps: [R`Arc $= \frac{${t}}{360}\cdot 2\pi(${r}) = ${T(ans)}$.`] }; },
    ],
    3: [
      () => { const s = ri(2, 12), ans = rad(s * s, 3, 4); return { q: R`Find the area of an equilateral triangle with side $${s}$.`, answer: ans, steps: [R`Area $= \frac{\sqrt3}{4}s^2 = \frac{\sqrt3}{4}\cdot${s * s} = ${T(ans)}$.`] }; },
      () => { const s = ri(2, 10), ans = rad(3 * s * s, 3, 2); return { q: R`Find the area of a regular hexagon with side $${s}$.`, answer: ans, steps: [R`Six equilateral triangles: $6\cdot\frac{\sqrt3}{4}\cdot${s * s} = ${T(ans)}$.`] }; },
      () => { const s = ri(2, 12), ans = pim(s * s, 4); return { q: R`A circle is inscribed in a square of side $${s}$. Find the area of the circle.`, answer: ans, steps: [R`Radius $= ${T(frac(s, 2))}$, area $= \pi\left(${T(frac(s, 2))}\right)^2 = ${T(ans)}$.`] }; },
    ],
  };
  const o = pick(opts[d])(); o.hint = 'Recall the area formula for this shape.'; return o;
} },

{ name: 'Volumes and surface areas', gen(d) {
  const r = ri(1, 6), h = ri(1, 9);
  const opts = {
    1: [
      () => ({ q: R`Find the volume of a cylinder with radius $${r}$ and height $${h}$.`, answer: pim(r * r * h), steps: [R`$V = \pi r^2 h = \pi(${r * r})(${h}) = ${T(pim(r * r * h))}$.`] }),
      () => { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9); return { q: R`A box measures $${a}\times${b}\times${c}$. Find the length of its space diagonal.`, answer: rad(1, a * a + b * b + c * c), steps: [R`$d = \sqrt{${a * a} + ${b * b} + ${c * c}} = ${T(rad(1, a * a + b * b + c * c))}$.`] }; },
    ],
    2: [
      () => ({ q: R`Find the volume of a sphere with radius $${r}$.`, answer: pim(4 * r ** 3, 3), steps: [R`$V = \frac43\pi r^3 = \frac43\pi(${r ** 3}) = ${T(pim(4 * r ** 3, 3))}$.`] }),
      () => ({ q: R`Find the volume of a cone with radius $${r}$ and height $${h}$.`, answer: pim(r * r * h, 3), steps: [R`$V = \frac13\pi r^2h = \frac13\pi(${r * r})(${h}) = ${T(pim(r * r * h, 3))}$.`] }),
      () => ({ q: R`Find the volume of a hemisphere with radius $${r}$.`, answer: pim(2 * r ** 3, 3), steps: [R`$V = \frac23\pi r^3 = ${T(pim(2 * r ** 3, 3))}$.`] }),
    ],
    3: [
      () => ({ q: R`Find the surface area of a sphere with radius $${r}$.`, answer: pim(4 * r * r), steps: [R`$A = 4\pi r^2 = ${T(pim(4 * r * r))}$.`] }),
      () => ({ q: R`Find the total surface area of a closed cylinder with radius $${r}$ and height $${h}$.`, answer: pim(2 * r * r + 2 * r * h), steps: [R`$A = 2\pi r^2 + 2\pi rh = ${T(pim(2 * r * r))} + ${T(pim(2 * r * h))} = ${T(pim(2 * r * r + 2 * r * h))}$.`] }),
      () => { const [a, b, c] = pick(TRIPLES.slice(0, 3)), [rr, hh] = Math.random() < 0.5 ? [a, b] : [b, a]; return { q: R`A cone has radius $${rr}$ and height $${hh}$. Find its total surface area.`, answer: pim(rr * rr + rr * c), steps: [R`Slant height $\ell = \sqrt{${rr * rr} + ${hh * hh}} = ${c}$.`, R`$A = \pi r^2 + \pi r\ell = ${T(pim(rr * rr))} + ${T(pim(rr * c))} = ${T(pim(rr * rr + rr * c))}$.`] }; },
    ],
  };
  const o = pick(opts[d])(); o.hint = 'Recall the formula; keep π as a symbol.'; return o;
} },

{ name: 'Similar figures', gen(d) {
  if (d === 1) {
    const p = ri(2, 6), q = ri(1, 6), t = ri(1, 4), DE = p * t, BC = (p + q) * t;
    return { q: R`In $\triangle ABC$, $D$ is on $AB$ and $E$ is on $AC$ with $DE \parallel BC$. If $AD = ${p}$, $DB = ${q}$ and $DE = ${DE}$, find $BC$.`, answer: String(BC),
      steps: [R`$\triangle ADE \sim \triangle ABC$ with ratio $\frac{AD}{AB} = \frac{${p}}{${p + q}}$.`, R`$BC = ${DE}\cdot\frac{${p + q}}{${p}} = ${BC}$.`], hint: 'Parallel lines make similar triangles.' };
  }
  if (d === 2) {
    const m = ri(1, 5), n = ri(m + 1, 8), A1 = m * m * ri(1, 6), A2 = A1 * n * n / (m * m);
    return { q: R`Two similar triangles have corresponding sides $${m}$ and $${n}$. The smaller has area $${A1}$. Find the area of the larger.`, answer: String(A2),
      steps: [R`Areas scale by the square of the ratio: $\left(\frac{${n}}{${m}}\right)^2$.`, R`$${A1}\cdot\frac{${n * n}}{${m * m}} = ${A2}$.`], hint: 'Area ratio = (side ratio)².' };
  }
  const m = ri(1, 4), n = ri(m + 1, 5), V = m ** 3 * ri(1, 4), V2 = V * n ** 3 / m ** 3;
  return { q: R`Two similar solids have surface areas in the ratio $${m * m}:${n * n}$. The smaller has volume $${V}$. Find the volume of the larger.`, answer: String(V2),
    steps: [R`Length ratio $= \sqrt{${m * m}:${n * n}} = ${m}:${n}$.`, R`Volume ratio $= ${m ** 3}:${n ** 3}$, so $V = ${V}\cdot\frac{${n ** 3}}{${m ** 3}} = ${V2}$.`], hint: 'Area ratio k², volume ratio k³.' };
} },

{ name: 'Circle theorems', gen(d) {
  const opts = {
    1: [
      () => { const c = 2 * ri(10, 85); return { q: R`A central angle of a circle measures $${c}^\circ$. Find an inscribed angle subtending the same arc, in degrees.`, answer: String(c / 2), steps: [R`An inscribed angle is half the central angle: $${c / 2}^\circ$.`] }; },
      () => { const x = ri(15, 75); return { q: R`Triangle $ABC$ is inscribed in a circle with $AB$ a diameter. If $\angle A = ${x}^\circ$, find $\angle B$ in degrees.`, answer: String(90 - x), steps: [R`An angle in a semicircle is right: $\angle C = 90^\circ$.`, R`$\angle B = 180 - 90 - ${x} = ${90 - x}$.`] }; },
    ],
    2: [
      () => { const x = ri(50, 130); return { q: R`$ABCD$ is a cyclic quadrilateral with $\angle A = ${x}^\circ$. Find $\angle C$ in degrees.`, answer: String(180 - x), steps: [R`Opposite angles of a cyclic quadrilateral sum to $180^\circ$: $\angle C = ${180 - x}^\circ$.`] }; },
      () => { const p = 2 * ri(15, 70); return { q: R`Tangents $PA$ and $PB$ are drawn to a circle with centre $O$. If $\angle APB = ${p}^\circ$, find $\angle AOB$ in degrees.`, answer: String(180 - p), steps: [R`Radii meet tangents at $90^\circ$, so in quadrilateral $PAOB$: $\angle AOB = 360 - 90 - 90 - ${p} = ${180 - p}$.`] }; },
    ],
    3: [
      () => { const [a, b, c] = pick(TRIPLES.slice(0, 4)), s = ri(1, 3), [half, dist] = Math.random() < 0.5 ? [a, b] : [b, a]; return { q: R`A chord of length $${2 * half * s}$ is drawn in a circle of radius $${c * s}$. How far is the chord from the centre?`, answer: String(dist * s), steps: [R`The perpendicular from the centre bisects the chord: half-chord $${half * s}$.`, R`$d = \sqrt{${(c * s) ** 2} - ${(half * s) ** 2}} = ${dist * s}$.`] }; },
      () => { const [a, b, c] = pick(TRIPLES.slice(0, 4)), s = ri(1, 3), [r, t] = Math.random() < 0.5 ? [a, b] : [b, a]; return { q: R`A point is $${c * s}$ from the centre of a circle of radius $${r * s}$. Find the length of a tangent from the point to the circle.`, answer: String(t * s), steps: [R`The radius is perpendicular to the tangent, so $t^2 + ${(r * s) ** 2} = ${(c * s) ** 2}$.`, R`$t = ${t * s}$.`] }; },
    ],
  };
  const o = pick(opts[d])(); o.hint = 'Inscribed angle = half central; tangent ⟂ radius; opposite angles of a cyclic quad sum to 180°.'; return o;
} },

{ name: 'Distance between points', gen(d) {
  const x1 = ri(-8, 8), y1 = ri(-8, 8);
  let dx, dy;
  if (d < 3) { const [a, b] = pick(TRIPLES.slice(0, lv(d, 2, 4))); [dx, dy] = shuffle([a, b]).map(v => v * pick([-1, 1])); }
  else { dx = nz(-7, 7); dy = nz(-7, 7); }
  const x2 = x1 + dx, y2 = y1 + dy, ans = rad(1, dx * dx + dy * dy);
  return { q: R`Find the distance between $${pt(x1, y1)}$ and $${pt(x2, y2)}$.`, answer: ans,
    steps: [R`$\Delta x = ${dx}$, $\Delta y = ${dy}$.`, R`$d = \sqrt{${sq(dx)} + ${sq(dy)}} = \sqrt{${dx * dx + dy * dy}} = ${T(ans)}$.`], hint: R`$d = \sqrt{(\Delta x)^2 + (\Delta y)^2}$.` };
} },

{ name: 'Midpoints', gen(d) {
  const x1 = ri(-9, 9), y1 = ri(-9, 9);
  if (d < 3) {
    const x2 = d === 1 ? x1 + 2 * ri(-5, 5) : ri(-9, 9), y2 = d === 1 ? y1 + 2 * ri(-5, 5) : ri(-9, 9);
    const ans = `(${frac(x1 + x2, 2)}, ${frac(y1 + y2, 2)})`;
    return { q: R`Find the midpoint of the segment from $${pt(x1, y1)}$ to $${pt(x2, y2)}$. Answer as $(x, y)$.`, answer: ans,
      steps: [R`Average the coordinates: $\left(\frac{${x1} + ${x2 < 0 ? `(${x2})` : x2}}{2}, \frac{${y1} + ${y2 < 0 ? `(${y2})` : y2}}{2}\right) = ${T(ans)}$.`], hint: 'Average the x-coordinates and the y-coordinates.' };
  }
  const mx = ri(-6, 6), my = ri(-6, 6), ans = pt(2 * mx - x1, 2 * my - y1);
  return { q: R`$M${pt(mx, my)}$ is the midpoint of $AB$ and $A = ${pt(x1, y1)}$. Find $B$, as $(x, y)$.`, answer: ans,
    steps: [R`$B = 2M - A = (2\cdot${mx} - ${x1 < 0 ? `(${x1})` : x1},\ 2\cdot${my} - ${y1 < 0 ? `(${y1})` : y1})$.`, R`$B = ${T(ans)}$.`], hint: 'The midpoint is the average, so B = 2M − A.' };
} },

{ name: 'Slopes', gen(d) {
  const x1 = ri(-8, 8), y1 = ri(-8, 8), x2 = ri(-8, 8), y2 = ri(-8, 8);
  if (x1 === x2 || y1 === y2) return null;
  const m = frac(y2 - y1, x2 - x1);
  if (d === 1) return { q: R`Find the slope of the line through $${pt(x1, y1)}$ and $${pt(x2, y2)}$.`, answer: m,
    steps: [R`$m = \frac{${y2} - ${y1 < 0 ? `(${y1})` : y1}}{${x2} - ${x1 < 0 ? `(${x1})` : x1}} = \frac{${y2 - y1}}{${x2 - x1}} = ${T(m)}$.`], hint: R`$m = \frac{\Delta y}{\Delta x}$.` };
  if (d === 2) { const pm = frac(-(x2 - x1), y2 - y1); return { q: R`Find the slope of a line perpendicular to the line through $${pt(x1, y1)}$ and $${pt(x2, y2)}$.`, answer: pm,
    steps: [R`Slope of the line: $${T(m)}$.`, R`Perpendicular slope is the negative reciprocal: $${T(pm)}$.`], hint: 'Negative reciprocal.' }; }
  const mm = nz(-4, 4), a = ri(-6, 6), b = a + nz(-5, 5), c = ri(-9, 9), k = c - mm * (b - a);
  return { q: R`The line through $(${a}, k)$ and $${pt(b, c)}$ has slope $${mm}$. Find $k$.`, answer: String(k),
    steps: [R`$\frac{${c} - k}{${b - a}} = ${mm}$, so $${c} - k = ${mm * (b - a)}$.`, R`$k = ${k}$.`], hint: 'Set up the slope formula and solve for k.' };
} },

{ name: 'Equations of lines', gen(d) {
  if (d < 3) {
    const m = nz(-5, 5), p = ri(-5, 5), q = ri(-9, 9), b = q - m * p;
    if (d === 1) return { q: R`Find the equation of the line with slope $${m}$ through $${pt(p, q)}$. Answer as $y = mx + b$.`, answer: poly([m, b]), mode: 'expr',
      steps: [R`$y - ${q < 0 ? `(${q})` : q} = ${m}(x - ${p < 0 ? `(${p})` : p})$.`, R`$y = ${poly([m, b])}$.`], hint: 'Point-slope form, then simplify.' };
    const p2 = p + nz(-4, 4), q2 = q + m * (p2 - p);
    return { q: R`Find the equation of the line through $${pt(p, q)}$ and $${pt(p2, q2)}$. Answer as $y = mx + b$.`, answer: poly([m, b]), mode: 'expr',
      steps: [R`Slope: $\frac{${q2 - q}}{${p2 - p}} = ${m}$.`, R`$y = ${m}(x - ${p < 0 ? `(${p})` : p}) + ${q < 0 ? `(${q})` : q} = ${poly([m, b])}$.`], hint: 'Find the slope, then use point-slope form.' };
  }
  const m = nz(-3, 3), p = m * ri(-3, 3), q = ri(-6, 6), b = q + p / m, c = ri(-9, 9);
  const ans = Math.abs(m) === 1 ? poly([-1 / m, b]) : `(${frac(-1, m)})x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`.replace(/ [+-] 0$/, '');
  const tex = poly([[-1, m], b]);
  return { q: R`Find the equation of the line through $${pt(p, q)}$ perpendicular to $y = ${poly([m, c])}$. Answer as $y = mx + b$.`, answer: ans, answerTex: tex, mode: 'expr',
    steps: [R`Perpendicular slope: $${T(frac(-1, m))}$.`, R`$y = ${T(frac(-1, m))}(x - ${p < 0 ? `(${p})` : p}) + ${q < 0 ? `(${q})` : q} = ${tex}$.`], hint: 'Negative reciprocal slope, then point-slope form.' };
} },

{ name: 'Circles in the plane', gen(d) {
  const h = ri(-6, 6), k = ri(-6, 6);
  let r2, rs;
  if (d < 3) { const r = ri(1, 8); r2 = r * r; rs = String(r); } else { r2 = pick([2, 3, 5, 6, 7, 8, 10, 12, 13, 18, 20]); rs = rad(1, r2); }
  const D = -2 * h, E = -2 * k, Fc = h * h + k * k - r2;
  const eq = R`x^2 + y^2 ${D ? (D < 0 ? '- ' : '+ ') + Math.abs(D) + 'x ' : ''}${E ? (E < 0 ? '- ' : '+ ') + Math.abs(E) + 'y ' : ''}${Fc ? (Fc < 0 ? '- ' : '+ ') + Math.abs(Fc) + ' ' : ''}= 0`;
  const askC = d === 1 || (d === 2 && Math.random() < 0.5);
  if (d === 1) return { q: R`Find the centre of the circle $(x ${h <= 0 ? '+' : '-'} ${Math.abs(h)})^2 + (y ${k <= 0 ? '+' : '-'} ${Math.abs(k)})^2 = ${r2}$. Answer as $(x, y)$.`, answer: pt(h, k),
    steps: [R`Standard form $(x - h)^2 + (y - k)^2 = r^2$ has centre $(h, k) = ${pt(h, k)}$.`], hint: 'Watch the signs: (x − h).' };
  return { q: R`Find the ${askC ? R`centre, as $(x, y)$,` : 'radius'} of the circle $${eq}$.`, answer: askC ? pt(h, k) : rs,
    steps: [R`Complete the square: $(x ${h <= 0 ? '+' : '-'} ${Math.abs(h)})^2 + (y ${k <= 0 ? '+' : '-'} ${Math.abs(k)})^2 = ${h * h + k * k - Fc}$.`, askC ? R`Centre $${pt(h, k)}$.` : R`Radius $\sqrt{${r2}} = ${T(rs)}$.`], hint: 'Complete the square in x and in y.' };
} },

{ name: 'Vectors: dot product and magnitude', gen(d) {
  if (d === 1) {
    const u = [nz(-6, 6), nz(-6, 6)], v = [nz(-6, 6), nz(-6, 6)], dot = u[0] * v[0] + u[1] * v[1];
    return { q: R`Find $\vec u\cdot\vec v$ for $\vec u = \langle ${u.join(', ')}\rangle$ and $\vec v = \langle ${v.join(', ')}\rangle$.`, answer: String(dot),
      steps: [R`$(${u[0]})(${v[0]}) + (${u[1]})(${v[1]}) = ${dot}$.`], hint: 'Multiply matching components and add.' };
  }
  const base = d === 2 ? pick([[1, 2, 2], [2, 3, 6], [1, 4, 8], [2, 6, 9], [4, 4, 7], [2, 10, 11]]) : [ri(1, 5), ri(1, 5), ri(1, 5)];
  const u = shuffle(base).map(x => x * pick([-1, 1])), s = u.reduce((a, x) => a + x * x, 0), ans = rad(1, s);
  return { q: R`Find $|\vec u|$ for $\vec u = \langle ${u.join(', ')}\rangle$.`, answer: ans,
    steps: [R`$|\vec u| = \sqrt{${u.map(sq).join(' + ')}} = \sqrt{${s}} = ${T(ans)}$.`], hint: 'Square root of the sum of squared components.' };
} },

{ name: 'Angle between vectors', gen(d) {
  const P2 = [[[1, 0], [1, 1]], [[1, 1], [-1, 1]], [[1, 2], [3, 1]], [[2, 1], [1, 3]], [[1, 0], [-1, 1]], [[2, 0], [-1, 1]], [[1, 2], [-2, 1]], [[1, 1], [0, 1]], [[3, 1], [-1, 2]]];
  const P3 = [[[1, 1, 0], [0, 1, 1]], [[1, 0, 1], [1, 1, 0]], [[1, 1, 0], [-1, 0, 1]], [[1, 2, 2], [2, 1, -2]], [[1, 1, 1], [1, 1, -2]], [[1, 1, 0], [1, 0, 0]], [[0, 1, 1], [0, 0, 2]]];
  const [u0, v0] = pick(d === 3 ? P3 : P2), perm = shuffle([...u0.keys()]), sg = u0.map(() => pick([-1, 1]));
  const tr = w => perm.map((p, i) => w[p] * sg[i]), su = ri(1, lv(d, 1, 3, 2)), sv = ri(1, 2);
  const u = tr(u0).map(x => x * su), v = tr(v0).map(x => x * sv);
  const dot = u.reduce((a, x, i) => a + x * v[i], 0), nu = u.reduce((a, x) => a + x * x, 0), nv = v.reduce((a, x) => a + x * x, 0);
  const ang = Math.acos(dot / Math.sqrt(nu * nv)) * 180 / Math.PI;
  if (Math.abs(ang - Math.round(ang)) > 1e-6) return null;
  return { q: R`Find the angle, in degrees, between $\langle ${u.join(', ')}\rangle$ and $\langle ${v.join(', ')}\rangle$.`, answer: String(Math.round(ang)),
    steps: [R`$\vec u\cdot\vec v = ${dot}$, $|\vec u| = ${T(rad(1, nu))}$, $|\vec v| = ${T(rad(1, nv))}$.`, R`$\cos\theta = \frac{${dot}}{${T(rad(1, nu))}\cdot ${T(rad(1, nv))}} = ${T(nice(dot / Math.sqrt(nu * nv)))}$.`, R`$\theta = ${Math.round(ang)}^\circ$.`], hint: R`$\cos\theta = \frac{\vec u\cdot\vec v}{|\vec u||\vec v|}$.` };
} },

{ name: 'Perpendicular and parallel vectors', gen(d) {
  if (d === 3) {
    const k = nz(-6, 6), f = nz(-3, 3), a = nz(-4, 4), dd = nz(-4, 4), b = nz(-4, 4), e = (-k * f - a * dd) / b;
    if (!Number.isInteger(e) || Math.abs(e) > 12) return null;
    return { q: R`Find $k$ so that $\langle ${a}, ${b}, k\rangle$ is perpendicular to $\langle ${dd}, ${e}, ${f}\rangle$.`, answer: String(k),
      steps: [R`Dot product $= 0$: $${a * dd} + ${b * e < 0 ? `(${b * e})` : b * e} + ${f}k = 0$.`, R`$k = ${k}$.`], hint: 'Perpendicular means dot product 0.' };
  }
  const k = nz(-8, 8), c = nz(-6, 6), b = pick([1, -1, 2, -2, 3, -3].filter(x => (k * c) % x === 0));
  if (d === 1) { const a = -k * c / b; return { q: R`Find $k$ so that $\langle ${a}, k\rangle \perp \langle ${b}, ${c}\rangle$.`, answer: String(k),
    steps: [R`$${a}\cdot${b < 0 ? `(${b})` : b} + ${c < 0 ? `(${c})` : c}k = 0$.`, R`$k = ${k}$.`], hint: 'Perpendicular means dot product 0.' }; }
  const t = nz(-3, 3), a = ri(1, 4), b2 = a * t, c2 = k * t;
  return { q: R`Find $k$ so that $\langle ${a}, k\rangle$ is parallel to $\langle ${b2}, ${c2}\rangle$.`, answer: String(k),
    steps: [R`Parallel vectors are scalar multiples: $\langle ${b2}, ${c2}\rangle = ${t}\langle ${a}, k\rangle$.`, R`So $k = \frac{${c2}}{${t}} = ${k}$.`], hint: 'Parallel vectors are multiples of each other.' };
} },

{ name: 'Distance from a point to a line', gen(d) {
  const [A0, B0] = pick(d === 3 ? [[1, 1], [1, 2], [2, 1], [1, 3], [2, 3]] : [[3, 4], [4, 3], [5, 12], [12, 5], [8, 15], [6, 8]]);
  const A = A0 * pick([-1, 1]), B = B0 * pick([-1, 1]), Cc = ri(-12, 12), x0 = ri(-5, 5), y0 = ri(-5, 5), num = Math.abs(A * x0 + B * y0 + Cc);
  const ans = nice(num / Math.sqrt(A * A + B * B));
  if (!ans || !num) return null;
  return { q: R`Find the distance from $${pt(x0, y0)}$ to the line $${poly([A, 0]).replace(/x$/, 'x')} ${B < 0 ? '-' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}y ${Cc ? (Cc < 0 ? '- ' : '+ ') + Math.abs(Cc) : ''} = 0$.`, answer: ans,
    steps: [R`$d = \frac{|Ax_0 + By_0 + C|}{\sqrt{A^2 + B^2}} = \frac{|${A * x0} + ${B * y0 < 0 ? `(${B * y0})` : B * y0} + ${Cc < 0 ? `(${Cc})` : Cc}|}{\sqrt{${A * A + B * B}}}$.`, R`$= \frac{${num}}{${T(rad(1, A * A + B * B))}} = ${T(ans)}$.`], hint: R`$d = \frac{|Ax_0 + By_0 + C|}{\sqrt{A^2+B^2}}$.` };
} },
];

// ---------- Hard tier: multi-step versions. Each chk() recomputes the answer numerically. ----------
const K = MM.chk, co = k => k === 1 ? '' : k === -1 ? '-' : String(k), deg = d => d * Math.PI / 180, par = n => n < 0 ? `(${n})` : String(n);
const pair = (x, y) => `(${x}, ${y})`;
// y = mx + b with rational m = mn/md, b = bn/bd: ascii answer and TeX
const lineAns = (mn, md, bn, bd) => {
  const m = frac(mn, md), b = frac(bn, bd), mPart = m === '0' ? '' : m === '1' ? 'x' : m === '-1' ? '-x' : `(${m})x`;
  return { answer: (mPart + (b === '0' ? '' : (mPart ? (b[0] === '-' ? ` - ${b.slice(1)}` : ` + ${b}`) : b))) || '0', answerTex: poly([[mn, md], [bn, bd]]) };
};
const HARD = {
'Pythagorean theorem'() {
  if (Math.random() < 0.5) {
    const [L, pairs] = pick([[25, [[7, 24], [15, 20]]], [65, [[16, 63], [25, 60], [33, 56], [39, 52]]], [85, [[13, 84], [36, 77], [40, 75], [51, 68]]], [50, [[14, 48], [30, 40]]]]);
    const or = pairs.flatMap(([a, b]) => [[a, b], [b, a]]), [x1, y1] = pick(or), [x2, y2] = pick(or.filter(([, y]) => y < y1)) || [];
    if (x2 === undefined) return null;
    return { q: R`A $${L}$ m ladder leans against a wall with its foot $${x1}$ m from the wall. The top slides down $${y1 - y2}$ m. How far does the foot slide out, in m?`, answer: String(x2 - x1),
      steps: [R`Top starts at $\sqrt{${L}^2 - ${x1}^2} = ${y1}$ m and ends at $${y2}$ m.`, R`New foot distance: $\sqrt{${L}^2 - ${y2}^2} = ${x2}$ m.`, R`It slides $${x2} - ${x1} = ${x2 - x1}$ m.`],
      hint: 'Pythagoras before and after; the ladder length is fixed.', chk: () => Math.sqrt(L * L - (y1 - (y1 - y2)) ** 2) - Math.sqrt(L * L - y1 * y1) };
  }
  const a = ri(1, 8), b = ri(1, 8), c = ri(1, 8), fd = (u, v) => T(rad(1, u * u + v * v));
  return { q: R`A box has face diagonals $${fd(a, b)}$, $${fd(b, c)}$ and $${fd(a, c)}$. Find the length of its space diagonal.`, answer: rad(1, a * a + b * b + c * c),
    steps: [R`With edges $x, y, z$: $x^2 + y^2 = ${a * a + b * b}$, $y^2 + z^2 = ${b * b + c * c}$, $x^2 + z^2 = ${a * a + c * c}$.`, R`Add and halve: $x^2 + y^2 + z^2 = \frac{${2 * (a * a + b * b + c * c)}}{2} = ${a * a + b * b + c * c}$.`, R`Space diagonal $= ${T(rad(1, a * a + b * b + c * c))}$.`],
    hint: 'You never need the edges themselves: add the three equations.', chk: () => Math.hypot(a, b, c) };
},

'Areas and arcs'() {
  const kind = ri(0, 3);
  if (kind === 0) { const n = pick([3, 4, 6, 8]), s = ri(2, 12); return { q: R`Find the area of the ring between the circumscribed and inscribed circles of a regular ${{ 3: 'triangle', 4: 'square', 6: 'hexagon', 8: 'octagon' }[n]} with side $${s}$.`, answer: pim(s * s, 4),
    steps: [R`From the centre, the circumradius $R$, the inradius $r$ and half a side form a right triangle: $R^2 - r^2 = \left(\frac{${s}}{2}\right)^2$.`, R`Ring area $= \pi(R^2 - r^2) = ${T(pim(s * s, 4))}$ (the same for every regular polygon!).`], hint: R`You only need $R^2 - r^2$.`,
    chk: () => Math.PI * ((s / (2 * Math.sin(Math.PI / n))) ** 2 - (s / (2 * Math.tan(Math.PI / n))) ** 2) }; }
  if (kind === 1) { const h = ri(2, 12), ans = rad(h * h, 3, 3); return { q: R`An equilateral triangle has height $${h}$. Find its area.`, answer: ans,
    steps: [R`Side $s$: $h = \frac{\sqrt3}{2}s$, so $s = \frac{${2 * h}}{\sqrt3}$.`, R`Area $= \frac12 sh = \frac{${h * h}}{\sqrt3} = ${T(ans)}$.`], hint: R`Area $= \frac{h^2}{\sqrt3}$ for an equilateral triangle.`, chk: () => Math.sqrt(3) / 4 * (2 * h / Math.sqrt(3)) ** 2 }; }
  if (kind === 2) { const d = ri(2, 12), ans = rad(d * d, 3, 2); return { q: R`A regular hexagon has a short diagonal (joining vertices two apart) of length $${d}$. Find its area.`, answer: ans,
    steps: [R`A short diagonal is $s\sqrt3$, so $s^2 = \frac{${d * d}}{3}$.`, R`Area $= \frac{3\sqrt3}{2}s^2 = \frac{3\sqrt3}{2}\cdot\frac{${d * d}}{3} = ${T(ans)}$.`], hint: 'Find the side first.', chk: () => 3 * Math.sqrt(3) / 2 * (d / Math.sqrt(3)) ** 2 }; }
  const P = 4 * ri(2, 15);
  return { q: R`A sector has perimeter $${P}$ (two radii plus the arc). What is its largest possible area?`, answer: String(P * P / 16),
    steps: [R`Radius $r$, arc $${P} - 2r$; area $= \frac12 r(${P} - 2r)$.`, R`Maximized at $r = ${P / 4}$ (vertex of the parabola).`, R`Area $= \frac12\cdot${P / 4}\cdot${P / 2} = ${P * P / 16}$.`], hint: R`Sector area $= \frac12 r s$ where $s$ is the arc.`, chk: () => K.maxOn(r => r * (P - 2 * r) / 2, 0, P / 2) };
},

'Volumes and surface areas'() {
  const kind = ri(0, 2);
  if (kind === 0) { const [a, b, c] = pick(TRIPLES.slice(0, 3)), s = ri(1, 2), [r, h] = Math.random() < 0.5 ? [a * s, b * s] : [b * s, a * s]; return { q: R`A cone has slant height $${c * s}$ and base radius $${r}$. Find its volume.`, answer: pim(r * r * h, 3),
    steps: [R`Height: $\sqrt{${(c * s) ** 2} - ${r * r}} = ${h}$.`, R`$V = \frac13\pi r^2h = \frac13\pi(${r * r})(${h}) = ${T(pim(r * r * h, 3))}$.`], hint: 'Find the height first.', chk: () => Math.PI * r * r * Math.sqrt((c * s) ** 2 - r * r) / 3 }; }
  if (kind === 1) { const r = ri(1, 6); return { q: R`A sphere has volume $${T(pim(4 * r ** 3, 3))}$. Find its surface area.`, answer: pim(4 * r * r),
    steps: [R`$\frac43\pi r^3 = ${T(pim(4 * r ** 3, 3))}$ gives $r^3 = ${r ** 3}$, $r = ${r}$.`, R`$A = 4\pi r^2 = ${T(pim(4 * r * r))}$.`], hint: 'Recover r from the volume.', chk: () => 4 * Math.PI * Math.cbrt(3 * (4 * Math.PI * r ** 3 / 3) / (4 * Math.PI)) ** 2 }; }
  const r = ri(1, 4), Rr = r + ri(1, 4), h = ri(1, 9), n = h * (Rr * Rr + Rr * r + r * r);
  return { q: R`A frustum of a cone has base radii $${Rr}$ and $${r}$ and height $${h}$. Find its volume.`, answer: pim(n, 3),
    steps: [R`$V = \frac{\pi h}{3}(R^2 + Rr + r^2)$.`, R`$= \frac{${h}\pi}{3}(${Rr * Rr} + ${Rr * r} + ${r * r}) = ${T(pim(n, 3))}$.`], hint: 'Big cone minus small cone, or the frustum formula.',
    chk: () => { const H = h * Rr / (Rr - r); return Math.PI / 3 * (Rr * Rr * H - r * r * (H - h)); } };
},

'Similar figures'() {
  const kind = ri(0, 2);
  if (kind === 0) { const n = ri(2, 5), m = ri(1, n - 1), empty = Math.random() < 0.5, ans = empty ? frac(n ** 3 - m ** 3, n ** 3) : frac(m ** 3, n ** 3); return { q: R`An upright cone (point down) is filled with water to $${T(frac(m, n))}$ of its height. What fraction of the cone is ${empty ? 'empty' : 'full of water'}?`, answer: ans,
    steps: [R`The water forms a similar cone with scale factor $${T(frac(m, n))}$.`, R`Volumes scale by the cube: $${T(frac(m ** 3, n ** 3))}$.`, ...(empty ? [R`Empty: $1 - ${T(frac(m ** 3, n ** 3))} = ${T(ans)}$.`] : [])], hint: 'Volume ratio = (length ratio)³.', chk: () => { const v = (m / n) ** 3; return empty ? 1 - v : v; } }; }
  if (kind === 1) { const p = ri(1, 5), q = ri(1, 5), k = ri(1, 4), A = k * (p + q) ** 2; return { q: R`In $\triangle ABC$ (area $${A}$), $D$ on $AB$ and $E$ on $AC$ have $DE \parallel BC$ and $AD : DB = ${p} : ${q}$. Find the area of trapezoid $DECB$.`, answer: String(A - k * p * p),
    steps: [R`$\triangle ADE \sim \triangle ABC$ with ratio $\frac{${p}}{${p + q}}$, so its area is $${A}\cdot\frac{${p * p}}{${(p + q) ** 2}} = ${k * p * p}$.`, R`Trapezoid: $${A} - ${k * p * p} = ${A - k * p * p}$.`], hint: 'Area ratio = (side ratio)²; subtract.', chk: () => A * (1 - (p / (p + q)) ** 2) }; }
  const [a, b, c] = pick(TRIPLES.slice(0, 4)), s = ri(1, 3), seg = Math.random() < 0.5, ans = seg ? frac(a * a * s, c) : frac(a * b * s, c);
  return { q: R`A right triangle has legs $${a * s}$ and $${b * s}$. Find ${seg ? R`the length of the part of the hypotenuse adjacent to the leg $${a * s}$, cut off by the altitude to the hypotenuse` : 'the altitude to the hypotenuse'}.`, answer: ans,
    steps: [R`Hypotenuse $${c * s}$.`, seg ? R`The altitude splits the triangle into similar copies: segment $= \frac{(${a * s})^2}{${c * s}} = ${T(ans)}$.` : R`Twice the area two ways: $${a * s}\cdot${b * s} = ${c * s}\cdot h$, so $h = ${T(ans)}$.`], hint: 'Use area two ways, or the similar triangles.',
    chk: () => { const A = [a * s, 0], B = [0, b * s], t = (a * s) ** 2 / ((a * s) ** 2 + (b * s) ** 2), F = [A[0] * (1 - t), B[1] * t]; return seg ? K.dist(A, F) : Math.hypot(...F); } };
},

'Circle theorems'() {
  const kind = ri(0, 3);
  if (kind === 0) { const ap = ri(2, 12), pb = ri(2, 12), cp = ri(2, 12), ans = frac(ap * pb, cp); return { q: R`Chords $AB$ and $CD$ of a circle meet at $P$. If $AP = ${ap}$, $PB = ${pb}$ and $CP = ${cp}$, find $PD$.`, answer: ans,
    steps: [R`Intersecting chords: $AP\cdot PB = CP\cdot PD$.`, R`$PD = \frac{${ap}\cdot${pb}}{${cp}} = ${T(ans)}$.`], hint: 'Products of the chord pieces are equal.', chk: () => ap * pb / cp }; }
  if (kind === 1) { const pa = ri(1, 9), ab = ri(1, 12), ans = rad(1, pa * (pa + ab)); return { q: R`From an external point $P$, a secant meets a circle at $A$ then $B$ with $PA = ${pa}$ and $AB = ${ab}$. Find the length of a tangent from $P$.`, answer: ans,
    steps: [R`Tangent-secant: $PT^2 = PA\cdot PB = ${pa}\cdot${pa + ab} = ${pa * (pa + ab)}$.`, R`$PT = ${T(ans)}$.`], hint: R`$PT^2 = PA\cdot PB$ (whole secant, not just the chord).`, chk: () => Math.sqrt(pa * (pa + ab)) }; }
  if (kind === 2) { const th = pick([60, 90, 120]), r = ri(2, 12), ans = nice(r / Math.tan(deg(th / 2))); return { q: R`Two tangents from $P$ to a circle of radius $${r}$ meet at an angle of $${th}^\circ$. Find the length of each tangent.`, answer: ans,
    steps: [R`$OP$ bisects the angle; triangle $OTP$ has a right angle at $T$ and $\angle P = ${th / 2}^\circ$.`, R`$PT = \frac{r}{\tan ${th / 2}^\circ} = ${T(ans)}$.`], hint: 'Radius ⟂ tangent; the centre line bisects the angle.', chk: () => r * Math.cos(deg(th / 2)) / Math.sin(deg(th / 2)) }; }
  const th = pick([30, 45, 60, 120, 135, 150]), R0 = ri(2, 12), ans = nice(2 * R0 * Math.sin(deg(th)));
  return { q: R`A chord of a circle of radius $${R0}$ subtends an inscribed angle of $${th}^\circ$. Find the length of the chord.`, answer: ans,
    steps: [R`The central angle is $${2 * th}^\circ$ (or an inscribed angle sees chord $= 2R\sin\theta$).`, R`Chord $= 2\cdot${R0}\sin ${th}^\circ = ${T(ans)}$.`], hint: R`Chord $= 2R\sin(\text{inscribed angle})$.`, chk: () => 2 * R0 * Math.sin(Math.min(2 * deg(th), 2 * Math.PI - 2 * deg(th)) / 2) };
},

'Distance between points'() {
  if (Math.random() < 0.5) {
    const x1 = ri(-8, 8), y1 = ri(-8, 8), x2 = ri(-8, 8), y2 = ri(-8, 8);
    if (x1 === x2) return null;
    const ans = frac(x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1, 2 * (x2 - x1));
    return { q: R`Find the point on the $x$-axis equidistant from $${pair(x1, y1)}$ and $${pair(x2, y2)}$. Give its $x$-coordinate.`, answer: ans,
      steps: [R`$(x - ${par(x1)})^2 + ${y1 * y1} = (x - ${par(x2)})^2 + ${y2 * y2}$.`, R`The $x^2$ cancel: $${2 * (x2 - x1)}x = ${x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1}$.`, R`$x = ${T(ans)}$.`], hint: 'Set the squared distances equal; it becomes linear.',
      chk: () => K.roots(x => (x - x1) ** 2 + y1 * y1 - (x - x2) ** 2 - y2 * y2, -300, 300) };
  }
  const [a, b, c] = pick(TRIPLES.slice(0, 4)), s = ri(1, 2), x1 = ri(-6, 6), x2 = x1 + a * s * pick([-1, 1]), y2 = ri(-8, 8);
  return { q: R`The distance from $(${x1}, k)$ to $${pair(x2, y2)}$ is $${c * s}$. Find all possible $k$.`, answer: `${y2 - b * s}, ${y2 + b * s}`,
    steps: [R`$${(a * s) ** 2} + (k - ${par(y2)})^2 = ${(c * s) ** 2}$.`, R`$(k - ${par(y2)})^2 = ${(b * s) ** 2}$, so $k = ${y2} \pm ${b * s}$.`], hint: 'Two answers: above and below.', chk: () => K.roots(k => Math.hypot(x2 - x1, y2 - k) - c * s, -100, 100) };
},

'Midpoints'() {
  const kind = ri(0, 2), A = [ri(-9, 9), ri(-9, 9)], B = [ri(-9, 9), ri(-9, 9)], C = [ri(-9, 9), ri(-9, 9)];
  if (kind === 0) { const D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]]; return { q: R`$ABCD$ is a parallelogram with $A${pair(...A)}$, $B${pair(...B)}$, $C${pair(...C)}$. Find $D$, as $(x, y)$.`, answer: pair(...D),
    steps: [R`The diagonals bisect each other: midpoint of $AC$ = midpoint of $BD$.`, R`$D = A + C - B = ${pair(...D)}$.`], hint: 'Diagonals of a parallelogram share a midpoint.', chk: () => { const M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]; return [2 * M[0] - B[0], 2 * M[1] - B[1]]; } }; }
  if (kind === 1) { const m = ri(1, 4), n = ri(1, 4), P = [0, 1].map(i => frac(n * A[i] + m * B[i], m + n)); return { q: R`$P$ lies on segment $AB$ with $AP : PB = ${m} : ${n}$, where $A = ${pair(...A)}$ and $B = ${pair(...B)}$. Find $P$, as $(x, y)$.`, answer: `(${P[0]}, ${P[1]})`,
    steps: [R`$P = A + \frac{${m}}{${m + n}}(B - A)$.`, R`$= \left(${T(P[0])}, ${T(P[1])}\right)$.`], hint: 'Move the fraction m/(m+n) of the way from A to B.', chk: () => [0, 1].map(i => A[i] + m / (m + n) * (B[i] - A[i])) }; }
  const G = [0, 1].map(i => frac(A[i] + B[i] + C[i], 3));
  return { q: R`Find the centroid of the triangle with vertices $${pair(...A)}$, $${pair(...B)}$, $${pair(...C)}$, as $(x, y)$.`, answer: `(${G[0]}, ${G[1]})`,
    steps: [R`The centroid averages the vertices.`, R`$\left(\frac{${A[0]} + ${par(B[0])} + ${par(C[0])}}{3}, \frac{${A[1]} + ${par(B[1])} + ${par(C[1])}}{3}\right) = \left(${T(G[0])}, ${T(G[1])}\right)$.`], hint: 'Average all three vertices.',
    chk: () => { const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2]; return [0, 1].map(i => A[i] + 2 / 3 * (M[i] - A[i])); } };
},

'Slopes'() {
  if (Math.random() < 0.5) {
    const x1 = ri(-6, 0), x2 = x1 + ri(1, 5), x3 = x2 + ri(1, 5), y1 = ri(-9, 9), y3 = ri(-9, 9), ans = frac(y1 * (x3 - x1) + (y3 - y1) * (x2 - x1), x3 - x1);
    return { q: R`The points $${pair(x1, y1)}$, $(${x2}, k)$ and $${pair(x3, y3)}$ are collinear. Find $k$.`, answer: ans,
      steps: [R`Slope from the outer points: $\frac{${y3} - ${par(y1)}}{${x3} - ${par(x1)}} = ${T(frac(y3 - y1, x3 - x1))}$.`, R`$k = ${y1} + \left(${T(frac(y3 - y1, x3 - x1))}\right)(${x2} - ${par(x1)}) = ${T(ans)}$.`], hint: 'Equal slopes along the line.',
      chk: () => K.roots(k => (x2 - x1) * (y3 - y1) - (k - y1) * (x3 - x1), -300, 300) };
  }
  const a = pick([-4, -3, -2, 0, 2, 3, 4, 5]), perp = a !== 0 && Math.random() < 0.3, [n2, d2] = perp ? [-1, a] : [a + 1, 1 - a], c1 = ri(-9, 9), c2 = ri(-9, 9);
  const line2 = d2 < 0 ? R`${poly([-n2, 0])} + ${-d2}y${MM.sg(c2)} = 0` : R`${poly([n2, 0])} - ${d2 === 1 ? '' : d2}y${MM.sg(c2)} = 0`;
  const m2 = frac(n2, d2), ang = perp ? 90 : 45;
  return { q: R`Find the acute angle, in degrees, between the lines $y = ${poly([a, c1])}$ and $${line2.replace(' + 0 = 0', ' = 0').replace(/^0 [+-] /, '')}$.`, answer: String(ang),
    steps: [R`Slopes: $${a}$ and $${T(m2)}$.`, perp ? R`$m_1m_2 = -1$, so the lines are perpendicular.` : R`$\tan\theta = \left|\frac{m_2 - m_1}{1 + m_1m_2}\right| = 1$.`, R`$\theta = ${ang}^\circ$.`], hint: R`$\tan\theta = \left|\frac{m_2 - m_1}{1 + m_1 m_2}\right|$.`,
    chk: () => { const d = Math.abs(Math.atan(a) - Math.atan(n2 / d2)) * 180 / Math.PI; return Math.min(d, 180 - d); } };
},

'Equations of lines'() {
  if (Math.random() < 0.5) {
    const x1 = ri(-8, 8), y1 = ri(-8, 8), x2 = ri(-8, 8), y2 = ri(-8, 8);
    if (x1 === x2 || y1 === y2) return null;
    // perpendicular bisector: 2(x2-x1)x + 2(y2-y1)y = x2²+y2²-x1²-y1²
    const dx = x2 - x1, dy = y2 - y1, rhs = x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1, L = lineAns(-dx, dy, rhs, 2 * dy);
    return { q: R`Find the perpendicular bisector of the segment from $${pair(x1, y1)}$ to $${pair(x2, y2)}$. Answer as $y = mx + b$.`, ...L, mode: 'expr',
      steps: [R`Midpoint $\left(${T(frac(x1 + x2, 2))}, ${T(frac(y1 + y2, 2))}\right)$; segment slope $${T(frac(dy, dx))}$, so the bisector's slope is $${T(frac(-dx, dy))}$.`, R`Through the midpoint: $y = ${L.answerTex}$.`], hint: 'Midpoint plus negative-reciprocal slope.',
      chk: () => x => (rhs - 2 * dx * x) / (2 * dy) };
  }
  const [a0, b0, c0] = pick(TRIPLES.slice(0, 3)), s = ri(1, 2), a = a0 * s * pick([-1, 1]), b = b0 * s * pick([-1, 1]), r2 = (c0 * s) ** 2, L = lineAns(-a, b, r2, b);
  return { q: R`Find the tangent line to $x^2 + y^2 = ${r2}$ at $${pair(a, b)}$. Answer as $y = mx + b$.`, ...L, mode: 'expr',
    steps: [R`The radius to $${pair(a, b)}$ has slope $${T(frac(b, a))}$; the tangent is perpendicular: slope $${T(frac(-a, b))}$.`, R`$y - ${par(b)} = ${T(frac(-a, b))}(x - ${par(a)})$, i.e. $${a}x + ${par(b)}y = ${r2}$: $y = ${L.answerTex}$.`], hint: 'Tangent ⟂ radius.',
    chk: () => x => b - a / b * (x - a) };
},

'Circles in the plane'() {
  const kind = ri(0, 2), h = ri(-6, 6), k = ri(-6, 6);
  if (kind === 0) {
    const A = ri(2, 4), r2 = pick([4, 9, 16, 25, 2, 5, 8, 10, 13]), D = -2 * A * h, E = -2 * A * k, Fc = A * (h * h + k * k - r2);
    return { q: R`Find the radius of the circle $${A}x^2 + ${A}y^2 ${D ? MM.sg(D, 'x') : ''} ${E ? MM.sg(E, 'y') : ''} ${Fc ? MM.sg(Fc) : ''} = 0$.`.replace(/  +/g, ' '), answer: rad(1, r2),
      steps: [R`Divide by $${A}$: $x^2 + y^2 ${MM.sg(-2 * h, 'x')} ${MM.sg(-2 * k, 'y')} ${MM.sg(h * h + k * k - r2)} = 0$.`.replace(/ \+ 0[xy]?/g, ''), R`Complete the squares: $(x - ${par(h)})^2 + (y - ${par(k)})^2 = ${r2}$.`, R`$r = ${T(rad(1, r2))}$.`], hint: 'Divide by the leading coefficient first.',
      chk: () => Math.sqrt((D / (2 * A)) ** 2 + (E / (2 * A)) ** 2 - Fc / A) };
  }
  if (kind === 1) {
    const r = ri(3, 9), d = ri(0, r - 1), vert = Math.random() < 0.5, c = (vert ? h : k) + d * pick([-1, 1]), ans = rad(2, r * r - d * d);
    return { q: R`Find the length of the chord that the line $${vert ? 'x' : 'y'} = ${c}$ cuts from the circle $(x - ${par(h)})^2 + (y - ${par(k)})^2 = ${r * r}$.`, answer: ans,
      steps: [R`The line is $${d}$ from the centre $${pair(h, k)}$.`, R`Half-chord $= \sqrt{${r * r} - ${d * d}}$, so the chord is $2\sqrt{${r * r - d * d}} = ${T(ans)}$.`], hint: 'Perpendicular from the centre bisects the chord.',
      chk: () => { const rs = K.roots(t => (vert ? (c - h) ** 2 + (t - k) ** 2 : (t - h) ** 2 + (c - k) ** 2) - r * r, -40, 40); return rs[1] - rs[0]; } };
  }
  const r = ri(1, 6), px = h + ri(-9, 9), py = k + ri(-9, 9), t2 = (px - h) ** 2 + (py - k) ** 2 - r * r;
  if (t2 <= 0) return null;
  return { q: R`Find the length of a tangent from $${pair(px, py)}$ to the circle $(x - ${par(h)})^2 + (y - ${par(k)})^2 = ${r * r}$.`, answer: rad(1, t2),
    steps: [R`Distance to the centre squared: $${(px - h) ** 2} + ${(py - k) ** 2} = ${t2 + r * r}$.`, R`Tangent² $=$ distance² $-$ radius² $= ${t2}$, so the tangent is $${T(rad(1, t2))}$.`], hint: 'Radius ⟂ tangent: Pythagoras.',
    chk: () => Math.sqrt(Math.hypot(px - h, py - k) ** 2 - r * r) };
},

'Vectors: dot product and magnitude'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const a = ri(1, 8), b = ri(1, 8), th = pick([60, 90, 120]), minus = Math.random() < 0.5, cs = { 60: 1, 90: 0, 120: -1 }[th], s = a * a + b * b + (minus ? -1 : 1) * a * b * cs;
    return { q: R`$|\vec u| = ${a}$, $|\vec v| = ${b}$ and the angle between them is $${th}^\circ$. Find $|\vec u ${minus ? '-' : '+'} \vec v|$.`, answer: rad(1, s),
      steps: [R`$|\vec u ${minus ? '-' : '+'} \vec v|^2 = |\vec u|^2 + |\vec v|^2 ${minus ? '-' : '+'} 2\vec u\cdot\vec v$, with $\vec u\cdot\vec v = ${a}\cdot${b}\cos ${th}^\circ = ${T(frac(a * b * cs, 2))}$.`, R`$= ${a * a} + ${b * b} ${minus ? '-' : '+'} ${par(a * b * cs)} = ${s}$, so the length is $${T(rad(1, s))}$.`], hint: R`Expand $|\vec w|^2 = \vec w\cdot\vec w$.`,
      chk: () => { const v = [b * Math.cos(deg(th)), b * Math.sin(deg(th))], sg2 = minus ? -1 : 1; return Math.hypot(a + sg2 * v[0], sg2 * v[1]); } };
  }
  if (kind === 1) {
    const [p, q, h] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), v = MM.shuffle([p, q]).map(x => x * pick([-1, 1])), u = [nz(-9, 9), nz(-9, 9)], dot = u[0] * v[0] + u[1] * v[1];
    return { q: R`Find the scalar projection of $\vec u = \langle ${u.join(', ')}\rangle$ onto $\vec v = \langle ${v.join(', ')}\rangle$.`, answer: frac(dot, h),
      steps: [R`$\vec u\cdot\vec v = ${dot}$ and $|\vec v| = ${h}$.`, R`Scalar projection $= \frac{\vec u\cdot\vec v}{|\vec v|} = ${T(frac(dot, h))}$.`], hint: R`$\frac{\vec u\cdot\vec v}{|\vec v|}$.`,
      chk: () => Math.hypot(...u) * Math.cos(Math.atan2(u[1], u[0]) - Math.atan2(v[1], v[0])) };
  }
  const u = [ri(-3, 3), ri(-3, 3), ri(-3, 3)], v = [ri(-3, 3), ri(-3, 3), ri(-3, 3)], cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], s = cr.reduce((a, x) => a + x * x, 0);
  if (!s) return null;
  return { q: R`Find the area of the parallelogram spanned by $\langle ${u.join(', ')}\rangle$ and $\langle ${v.join(', ')}\rangle$.`, answer: rad(1, s),
    steps: [R`$\vec u\times\vec v = \langle ${cr.join(', ')}\rangle$.`, R`Area $= |\vec u\times\vec v| = \sqrt{${s}} = ${T(rad(1, s))}$.`], hint: R`Area $= |\vec u\times\vec v|$.`,
    chk: () => { const d = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0); return Math.sqrt(d(u, u) * d(v, v) - d(u, v) ** 2); } };
},

'Angle between vectors'() {
  if (Math.random() < 0.5) {
    const a = ri(1, 8), b = ri(1, 8), th = pick([60, 90, 120]), s = a * a + b * b + a * b * { 60: 1, 90: 0, 120: -1 }[th];
    if (s <= 0) return null;
    return { q: R`$|\vec u| = ${a}$, $|\vec v| = ${b}$ and $|\vec u + \vec v| = ${T(rad(1, s))}$. Find the angle between $\vec u$ and $\vec v$, in degrees.`, answer: String(th),
      steps: [R`$|\vec u + \vec v|^2 = ${a * a} + ${b * b} + 2\vec u\cdot\vec v = ${s}$, so $\vec u\cdot\vec v = ${T(frac(s - a * a - b * b, 2))}$.`, R`$\cos\theta = \frac{${T(frac(s - a * a - b * b, 2))}}{${a * b}} = ${T(frac(s - a * a - b * b, 2 * a * b))}$, so $\theta = ${th}^\circ$.`], hint: R`Expand $|\vec u + \vec v|^2$.`,
      chk: () => Math.acos((s - a * a - b * b) / (2 * a * b)) * 180 / Math.PI };
  }
  const p = ri(1, 6), q = ri(1, 6), r = ri(1, 6), num = r * p - q, den = p * q - r;
  if (!den || ![0, 0.5, -0.5].includes(num / den)) return null;
  const c = num / den, th = Math.round(Math.acos(c) * 180 / Math.PI);
  return { q: R`$\vec u$ and $\vec v$ are unit vectors with $(\vec u ${MM.sg(p, R`\vec v`)}) \perp (${co(q)}\vec u - ${r === 1 ? '' : r}\vec v)$. Find the angle between them, in degrees.`, answer: String(th),
    steps: [R`Dot product $0$: $${q}|\vec u|^2 - ${r * p}|\vec v|^2 + (${p * q} - ${r})\vec u\cdot\vec v = 0$.`, R`With unit vectors: $${q - r * p} + ${den}\cos\theta = 0$, so $\cos\theta = ${T(frac(num, den))}$.`, R`$\theta = ${th}^\circ$.`], hint: R`Expand the dot product; $|\vec u| = |\vec v| = 1$.`,
    chk: () => { for (let d = 0; d <= 180; d++) { const t = deg(d), u = [1, 0], v = [Math.cos(t), Math.sin(t)]; if (Math.abs((u[0] + p * v[0]) * (q * u[0] - r * v[0]) + (p * v[1]) * (-r * v[1])) < 1e-9) return d; } return NaN; } };
},

'Perpendicular and parallel vectors'() {
  if (Math.random() < 0.5) {
    const r1 = nz(-6, 6), r2 = nz(-6, 6);
    if (r1 === r2) return null;
    const P = r1 * r2, a = pick(MM.chk.divisors(Math.abs(P))) * pick([-1, 1]), c = P / a, b = -(r1 + r2);
    return { q: R`Find all $k$ such that $\langle k, ${a}, ${b}\rangle \perp \langle k, ${c}, k\rangle$.`, answer: `${Math.min(r1, r2)}, ${Math.max(r1, r2)}`,
      steps: [R`Dot product: $k^2 ${MM.sg(a * c)} ${MM.sg(b, 'k')} = 0$.`, R`$(k - ${par(r1)})(k - ${par(r2)}) = 0$: $k = ${r1}$ or $${r2}$.`], hint: 'Set the dot product to 0; it is a quadratic.', chk: () => K.roots(k => k * k + a * c + b * k, -30, 30) };
  }
  const u = [nz(-5, 5), nz(-5, 5)], v = [nz(-5, 5), nz(-5, 5)], d = (x, y) => x[0] * y[0] + x[1] * y[1], num = d(u, u) - d(u, v), den = d(v, v) - d(u, v);
  if (!den) return null;
  return { q: R`For $\vec u = \langle ${u.join(', ')}\rangle$ and $\vec v = \langle ${v.join(', ')}\rangle$, find $k$ so that $\vec u + k\vec v \perp \vec u - \vec v$.`, answer: frac(num, den),
    steps: [R`$(\vec u + k\vec v)\cdot(\vec u - \vec v) = |\vec u|^2 - \vec u\cdot\vec v + k(\vec u\cdot\vec v - |\vec v|^2) = 0$.`, R`$|\vec u|^2 = ${d(u, u)}$, $\vec u\cdot\vec v = ${d(u, v)}$, $|\vec v|^2 = ${d(v, v)}$: $${num} ${MM.sg(-den, 'k')} = 0$.`, R`$k = ${T(frac(num, den))}$.`], hint: 'Expand the dot product and solve the linear equation.',
    chk: () => { const g = k => (u[0] + k * v[0]) * (u[0] - v[0]) + (u[1] + k * v[1]) * (u[1] - v[1]); return -g(0) / (g(1) - g(0)); } };
},

'Distance from a point to a line'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const [A0, B0, H] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), A = A0 * pick([-1, 1]), B = B0, C1 = ri(-12, 12), C2 = ri(-24, 24), num = Math.abs(2 * C1 - C2);
    if (!num) return null;
    return { q: R`Find the distance between the parallel lines $${A}x + ${B}y ${MM.sg(C1)} = 0$ and $${2 * A}x + ${2 * B}y ${MM.sg(C2)} = 0$.`.replace(/ \+ 0 = 0/g, ' = 0'), answer: frac(num, 2 * H),
      steps: [R`Halve the second line to match: $${A}x + ${B}y ${C2 < 0 ? '-' : '+'} ${T(frac(Math.abs(C2), 2))} = 0$.`, R`Distance $= \frac{\left|${C1} - \left(${T(frac(C2, 2))}\right)\right|}{\sqrt{${A * A} + ${B * B}}} = \frac{${T(frac(num, 2))}}{${H}} = ${T(frac(num, 2 * H))}$.`], hint: 'Make the x and y coefficients match first.',
      chk: () => Math.abs(2 * A * 0 + 2 * B * (-C1 / B) + C2) / Math.hypot(2 * A, 2 * B) };
  }
  if (kind === 1) {
    const P = [[ri(-6, 6), ri(-6, 6)], [ri(-6, 6), ri(-6, 6)], [ri(-6, 6), ri(-6, 6)]], det = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]);
    if (!det) return null;
    return { q: R`Find the area of the triangle with vertices $${P.map(p => pair(...p)).join(', ')}$.`, answer: frac(Math.abs(det), 2),
      steps: [R`Area $= \frac12\left|(x_2 - x_1)(y_3 - y_1) - (x_3 - x_1)(y_2 - y_1)\right|$.`, R`$= \frac12|${det}| = ${T(frac(Math.abs(det), 2))}$.`], hint: 'Shoelace / cross-product formula.',
      chk: () => { const [a, b, c] = [K.dist(P[1], P[2]), K.dist(P[0], P[2]), K.dist(P[0], P[1])], s = (a + b + c) / 2; return Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c))); } };
  }
  const A = nz(-6, 6), B = nz(-6, 6), C = nz(-12, 12);
  return { q: R`Find the area of the triangle formed by the line $${A}x ${MM.sg(B, 'y')} = ${C}$ and the coordinate axes.`, answer: frac(C * C, 2 * Math.abs(A * B)),
    steps: [R`Intercepts: $x = ${T(frac(C, A))}$ and $y = ${T(frac(C, B))}$.`, R`Area $= \frac12\cdot${T(frac(Math.abs(C), Math.abs(A)))}\cdot${T(frac(Math.abs(C), Math.abs(B)))} = ${T(frac(C * C, 2 * Math.abs(A * B)))}$.`], hint: 'Find both intercepts.', chk: () => Math.abs(C / A * C / B) / 2 };
},
};
for (const t of templates) t.hard = HARD[t.name];

MM.gens.geo = { name: 'Geometry', templates };
})();
