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

MM.gens.geo = { name: 'Geometry', templates };
})();
