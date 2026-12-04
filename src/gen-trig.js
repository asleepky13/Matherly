// gen-trig.js: trigonometry question templates.
(function () {
'use strict';
const MM = globalThis.MM;
const { ri, pick, nz, lv, frac, nice, pim, cf, poly, T, sg } = MM;
const R = String.raw;
const fT = f => '\\' + f; // TeX command from a name: a literal backslash before an interpolation would escape it
const rad = d => d * Math.PI / 180;
const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => Math.cos(x) / Math.sin(x) };
const exact = (fn, x) => { const v = F[fn](x); return isFinite(v) && Math.abs(v) < 1e6 ? nice(v) : null; };
const co = k => k === 1 ? '' : k === -1 ? '-' : String(k);
const degT = a => `${a}^\\circ`;
function refInfo(a) {
  const m = ((a % 360) + 360) % 360;
  if (m % 90 === 0) return R`$${degT(a)}$ lies on an axis; read the value from the unit-circle point $(\cos, \sin) = (${Math.round(Math.cos(rad(m)))}, ${Math.round(Math.sin(rad(m)))})$.`;
  const q = Math.floor(m / 90) + 1, ref = [m, 180 - m, m - 180, 360 - m][q - 1];
  return R`$${degT(a)}$ is in quadrant ${['I', 'II', 'III', 'IV'][q - 1]} with reference angle $${degT(ref)}$ (ASTC gives the sign).`;
}
const STD = [30, 45, 60, 90, 120, 135, 150];
const NICE_V = ['0', '1/2', '-1/2', '√2/2', '-√2/2', '√3/2', '-√3/2', '1', '-1'];

// [a, b, c] with angle C opposite c: 60° and 120° integer triangles
const TRI60 = [[3, 8, 7], [5, 8, 7], [8, 15, 13], [7, 15, 13], [5, 21, 19], [16, 21, 19]];
const TRI120 = [[3, 5, 7], [7, 8, 13], [5, 16, 19]];
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

// solve on [0, 2pi) by scanning multiples of pi/24 (every solution here is one)
function solve(f) { const out = []; for (let k = 0; k < 48; k++) if (Math.abs(f(k * Math.PI / 24)) < 1e-9) out.push(pim(k, 24)); return out; }

const templates = [
{ name: 'Unit circle (degrees)', gen(d) {
  const fns = lv(d, ['sin', 'cos'], ['sin', 'cos', 'tan'], ['sin', 'cos', 'tan', 'sec', 'csc', 'cot']);
  const fn = pick(fns), a = pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]) + (d === 3 ? pick([-360, 0, 360]) : 0);
  const v = exact(fn, rad(a));
  if (v === null) return null;
  return { q: R`Find the exact value of $${fT(fn)} ${degT(a)}$.`, answer: v, steps: [refInfo(a), R`$${fT(fn)} ${degT(a)} = ${T(v)}$.`], hint: 'Use the reference angle and the sign for the quadrant (ASTC).' };
} },

{ name: 'Unit circle (radians)', gen(d) {
  const n = pick([6, 4, 3, 2]), k = lv(d, ri(0, 2 * n), ri(0, 2 * n), ri(-2 * n, 4 * n)), fn = pick(lv(d, ['sin', 'cos'], ['sin', 'cos', 'tan'], ['sin', 'cos', 'tan']));
  const v = exact(fn, k * Math.PI / n);
  if (v === null) return null;
  const ang = T(pim(k, n));
  return { q: R`Find the exact value of $${fT(fn)}\left(${ang}\right)$.`, answer: v, steps: [R`$${ang} = ${degT(k * 180 / n)}$.`, refInfo(k * 180 / n), R`Value: $${T(v)}$.`], hint: R`Convert to degrees if that helps: $\pi = 180^\circ$.` };
} },

{ name: 'Reciprocal trig ratios', gen(d) {
  const n = pick([6, 4, 3]), k = ri(1, lv(d, n, 2 * n, 2 * n)), fn = pick(['sec', 'csc', 'cot']);
  const v = exact(fn, k * Math.PI / n);
  if (v === null) return null;
  const base = { sec: 'cos', csc: 'sin', cot: 'tan' }[fn], bv = exact(base, k * Math.PI / n), ang = T(pim(k, n));
  if (bv === null) return null; // e.g. cot(π/2): tan undefined, so the step would not make sense
  return { q: R`Find the exact value of $${fT(fn)}\left(${ang}\right)$.`, answer: v,
    steps: [R`$${fT(fn)} = \frac{1}{${fT(base)}}$ and $${fT(base)}\left(${ang}\right) = ${T(bv)}$.`, R`So the value is $${T(v)}$ (rationalized).`], hint: R`$\sec = 1/\cos$, $\csc = 1/\sin$, $\cot = 1/\tan$.` };
} },

{ name: 'Pythagorean identity with quadrants', gen(d) {
  const [p, q, h] = pick(TRIPLES), Q = ri(1, 4), sx = Q === 1 || Q === 4 ? 1 : -1, sy = Q <= 2 ? 1 : -1;
  const [opp, adj] = Math.random() < 0.5 ? [p, q] : [q, p], x = sx * adj, y = sy * opp;
  const given = pick(['sin', 'cos']), gv = given === 'sin' ? frac(y, h) : frac(x, h);
  const ask = pick(given === 'sin' ? lv(d, ['cos'], ['cos', 'tan'], ['cos', 'tan', 'sec', 'cot']) : lv(d, ['sin'], ['sin', 'tan'], ['sin', 'tan', 'csc', 'cot']));
  const val = { sin: frac(y, h), cos: frac(x, h), tan: frac(y, x), sec: frac(h, x), csc: frac(h, y), cot: frac(x, y) }[ask];
  return { q: R`If $${fT(given)}\theta = ${T(gv)}$ and $\theta$ is in quadrant ${['I', 'II', 'III', 'IV'][Q - 1]}, find $${fT(ask)}\theta$.`, answer: val,
    steps: [R`Build the triangle: $x = ${x}$, $y = ${y}$, $r = ${h}$ (from $${p}^2 + ${q}^2 = ${h}^2$, with signs from quadrant ${['I', 'II', 'III', 'IV'][Q - 1]}).`, R`$${fT(ask)}\theta = ${T(val)}$.`], hint: R`Use $x^2 + y^2 = r^2$ and the quadrant signs.` };
} },

{ name: 'Double angle formulas', gen(d) {
  const [p, q, h] = pick(TRIPLES), Q = lv(d, 1, ri(1, 2), ri(1, 4)), sx = Q === 1 || Q === 4 ? 1 : -1, sy = Q <= 2 ? 1 : -1;
  const x = sx * q, y = sy * p, ask = pick(lv(d, ['sin', 'cos'], ['sin', 'cos'], ['sin', 'cos', 'tan']));
  const val = { sin: frac(2 * x * y, h * h), cos: frac(x * x - y * y, h * h), tan: frac(2 * x * y, x * x - y * y) }[ask];
  const fml = { sin: R`\sin 2\theta = 2\sin\theta\cos\theta`, cos: R`\cos 2\theta = \cos^2\theta - \sin^2\theta`, tan: R`\tan 2\theta = \frac{2\tan\theta}{1 - \tan^2\theta}` }[ask];
  return { q: R`If $\sin\theta = ${T(frac(y, h))}$ and $\theta$ is in quadrant ${['I', 'II', 'III', 'IV'][Q - 1]}, find $${fT(ask)} 2\theta$.`, answer: val,
    steps: [R`$\cos\theta = ${T(frac(x, h))}$ (Pythagoras and the quadrant sign).`, R`$${fml}$.`, R`$= ${T(val)}$.`], hint: 'Find cos θ first, then use the double angle formula.' };
} },

{ name: 'Compound angle exact values', gen(d) {
  const A = pick(d === 1 ? [15, 75] : d === 2 ? [15, 75, 105, 165] : [105, 165, 195, 255, 285, 345]), fn = pick(['sin', 'cos', 'tan']);
  let x, y, plus;
  for (const yy of [45, 30, 60]) for (const xx of [30, 45, 60, 120, 135, 150, 180, 210, 225, 240, 300, 315, 330]) {
    if (x === undefined && xx + yy === A) { x = xx; y = yy; plus = true; }
    if (x === undefined && xx - yy === A) { x = xx; y = yy; plus = false; }
  }
  const v = F[fn](rad(A));
  const KN = ['(√6+√2)/4', '(√6-√2)/4', '2+√3', '2-√3'];
  let ans = null;
  for (const s of KN) { const n = MM.value(s); if (Math.abs(v - n) < 1e-9) ans = s; if (Math.abs(v + n) < 1e-9) ans = s[0] === '(' ? '-' + s : '-(' + s + ')'; }
  if (!ans) return null;
  const e = (f, a) => T(exact(f, rad(a))), s = plus ? '+' : '-', s2 = plus ? '-' : '+';
  const expand = { sin: R`\sin ${degT(x)}\cos ${degT(y)} ${s} \cos ${degT(x)}\sin ${degT(y)} = (${e('sin', x)})(${e('cos', y)}) ${s} (${e('cos', x)})(${e('sin', y)})`,
    cos: R`\cos ${degT(x)}\cos ${degT(y)} ${s2} \sin ${degT(x)}\sin ${degT(y)} = (${e('cos', x)})(${e('cos', y)}) ${s2} (${e('sin', x)})(${e('sin', y)})`,
    tan: R`\frac{\tan ${degT(x)} ${s} \tan ${degT(y)}}{1 ${s2} \tan ${degT(x)}\tan ${degT(y)}} = \frac{${e('tan', x)} ${s} ${e('tan', y)}}{1 ${s2} (${e('tan', x)})(${e('tan', y)})}` }[fn];
  return { q: R`Find the exact value of $${fT(fn)} ${degT(A)}$.`, answer: ans,
    steps: [R`Write $${degT(A)} = ${degT(x)} ${s} ${degT(y)}$.`, R`$${expand}$.`, R`Simplify: $${T(ans)}$.`], hint: R`Split the angle into two standard angles and use a compound angle formula.` };
} },

{ name: 'Recognizing compound and double angle forms', gen(d) {
  const kinds = lv(d, ['s+', 's-'], ['s+', 's-', 'c+', 'c-', '2sc'], ['s+', 's-', 'c+', 'c-', '2sc', 'c2', 't+']);
  const k = pick(kinds), S = pick(k === 't+' ? [30, 45, 60, 120, 135, 150] : STD);
  let A, B, tex, fn;
  if (k === 's+' || k === 'c+' || k === 't+') { A = 5 * ri(1, S / 5 - 1); B = S - A; }
  else if (k === 's-' || k === 'c-') { B = 5 * ri(1, 12); A = S + B; if (A >= 180) return null; }
  else { A = S / 2; }
  if (k === 't+' && (A === 90 || B === 90)) return null;
  const a = degT(A), b = degT(B);
  if (k === 's+') { tex = R`\sin ${a}\cos ${b} + \cos ${a}\sin ${b}`; fn = 'sin'; }
  if (k === 's-') { tex = R`\sin ${a}\cos ${b} - \cos ${a}\sin ${b}`; fn = 'sin'; }
  if (k === 'c+') { tex = R`\cos ${a}\cos ${b} - \sin ${a}\sin ${b}`; fn = 'cos'; }
  if (k === 'c-') { tex = R`\cos ${a}\cos ${b} + \sin ${a}\sin ${b}`; fn = 'cos'; }
  if (k === '2sc') { tex = R`2\sin ${a}\cos ${a}`; fn = 'sin'; }
  if (k === 'c2') { tex = R`\cos^2 ${a} - \sin^2 ${a}`; fn = 'cos'; }
  if (k === 't+') { tex = R`\frac{\tan ${a} + \tan ${b}}{1 - \tan ${a}\tan ${b}}`; fn = 'tan'; }
  const v = exact(fn, rad(S));
  if (v === null) return null;
  const formula = { 's+': R`\sin(${a} + ${b})`, 's-': R`\sin(${a} - ${b})`, 'c+': R`\cos(${a} + ${b})`, 'c-': R`\cos(${a} - ${b})`, '2sc': R`\sin(2\cdot${a})`, c2: R`\cos(2\cdot${a})`, 't+': R`\tan(${a} + ${b})` }[k];
  return { q: R`Evaluate $${tex}$.`, answer: v, steps: [R`This is the expansion of $${formula} = ${fT(fn)} ${degT(S)}$.`, R`$${fT(fn)} ${degT(S)} = ${T(v)}$.`], hint: 'Match the pattern to a compound or double angle formula.' };
} },

{ name: 'Identities with a given ratio', gen(d) {
  if (d === 3 && Math.random() < 0.5) {
    const [p, q] = pick([[7, 5], [1, 2], [1, 3], [4, 3], [6, 5], [5, 4], [1, 5]]), ans = frac(p * p - q * q, 2 * q * q);
    return { q: R`If $\sin\theta + \cos\theta = ${T(frac(p, q))}$, find $\sin\theta\cos\theta$.`, answer: ans,
      steps: [R`Square: $\sin^2\theta + 2\sin\theta\cos\theta + \cos^2\theta = ${T(frac(p * p, q * q))}$.`, R`$1 + 2\sin\theta\cos\theta = ${T(frac(p * p, q * q))}$, so $\sin\theta\cos\theta = ${T(ans)}$.`], hint: R`Square both sides and use $\sin^2 + \cos^2 = 1$.` };
  }
  const t = nz(-4, 4), a = nz(-3, 3), b = nz(-5, 5), c = nz(-3, 3), e = nz(-5, 5);
  if (c * t + e === 0) return null;
  const ans = frac(a * t + b, c * t + e), lin = (u, v) => R`${co(u)}\sin\theta ${v < 0 ? '-' : '+'} ${co(Math.abs(v))}\cos\theta`;
  return { q: R`If $\tan\theta = ${t}$, find $\dfrac{${lin(a, b)}}{${lin(c, e)}}$.`, answer: ans,
    steps: [R`Divide top and bottom by $\cos\theta$: $\frac{${a}\tan\theta ${sg(b)}}{${c}\tan\theta ${sg(e)}}$.`, R`$= \frac{${a * t + b}}{${c * t + e}} = ${T(ans)}$.`], hint: R`Divide numerator and denominator by $\cos\theta$.` };
} },

{ name: 'Solving trig equations', gen(d) {
  const s = Math.sin, c = Math.cos, t = Math.tan;
  let tex, f, note = '';
  if (d === 1) {
    const fn = pick(['sin', 'cos']), v = pick(NICE_V), vv = MM.value(v);
    tex = R`${fT(fn)} x = ${T(v)}`; f = x => F[fn](x) - vv;
  } else if (d === 2) {
    const opts = [
      ...['1', '-1', '√3', '-√3', '√3/3', '-√3/3'].map(v => [R`\tan x = ${T(v)}`, x => t(x) - MM.value(v)]),
      [R`2\sin x + 1 = 0`, x => 2 * s(x) + 1], [R`2\cos x - \sqrt{3} = 0`, x => 2 * c(x) - Math.sqrt(3)],
      [R`\sqrt{2}\sin x + 1 = 0`, x => Math.SQRT2 * s(x) + 1], [R`\sqrt{3}\tan x - 1 = 0`, x => Math.sqrt(3) * t(x) - 1],
      [R`2\cos x + 1 = 0`, x => 2 * c(x) + 1], [R`2\sin x - \sqrt{3} = 0`, x => 2 * s(x) - Math.sqrt(3)],
    ];
    [tex, f] = pick(opts);
  } else {
    const opts = [
      [R`2\sin^2 x - \sin x - 1 = 0`, x => 2 * s(x) ** 2 - s(x) - 1, R`$(2\sin x + 1)(\sin x - 1) = 0$`],
      [R`2\cos^2 x + \cos x - 1 = 0`, x => 2 * c(x) ** 2 + c(x) - 1, R`$(2\cos x - 1)(\cos x + 1) = 0$`],
      [R`2\sin^2 x = 1`, x => 2 * s(x) ** 2 - 1, R`$\sin x = \pm\frac{\sqrt2}{2}$`],
      [R`4\cos^2 x - 3 = 0`, x => 4 * c(x) ** 2 - 3, R`$\cos x = \pm\frac{\sqrt3}{2}$`],
      [R`\tan^2 x = 3`, x => t(x) ** 2 - 3, R`$\tan x = \pm\sqrt3$`],
      [R`\sin 2x = \cos x`, x => s(2 * x) - c(x), R`$\cos x(2\sin x - 1) = 0$`],
      [R`2\sin^2 x + 3\sin x + 1 = 0`, x => 2 * s(x) ** 2 + 3 * s(x) + 1, R`$(2\sin x + 1)(\sin x + 1) = 0$`],
      [R`\cos 2x = \cos x`, x => c(2 * x) - c(x), R`$2\cos^2 x - \cos x - 1 = (2\cos x + 1)(\cos x - 1) = 0$`],
      [R`\sin 2x = \sin x`, x => s(2 * x) - s(x), R`$\sin x(2\cos x - 1) = 0$`],
    ];
    let n; [tex, f, n] = pick(opts); note = R`Factor or rearrange: ${n}.`;
  }
  const sols = solve(f);
  if (!sols.length || sols.length > 4) return null;
  const ans = sols.join(', ');
  return { q: R`Solve $${tex}$ for $0 \le x < 2\pi$. Give all solutions, separated by commas.`, answer: ans,
    steps: [...(note ? [note] : []), R`Use reference angles in each quadrant where the sign matches.`, R`Solutions: $${T(ans)}$.`], hint: 'Isolate the trig function, find the reference angle, then list every quadrant where the sign fits.' };
} },

{ name: 'Counting solutions', gen(d) {
  const k = ri(2, lv(d, 3, 4, 5)), fn = pick(['sin', 'cos']), v = pick(NICE_V), vv = MM.value(v);
  let n = 0; for (let j = 0; j < 48 * k; j++) if (Math.abs(F[fn](k * j * Math.PI / (24 * k)) - vv) < 1e-9) n++;
  return { q: R`How many solutions does $${fT(fn)}(${k}x) = ${T(v)}$ have for $0 \le x < 2\pi$?`, answer: String(n),
    steps: [R`As $x$ runs over $[0, 2\pi)$, $${k}x$ runs over $[0, ${2 * k}\pi)$: ${k} full periods.`, Math.abs(vv) === 1 ? R`$${fT(fn)} u = ${T(v)}$ has 1 solution per period, so $${k}$ in total.` : R`$${fT(fn)} u = ${T(v)}$ has 2 solutions per period, so $${2 * k}$ in total.`],
    hint: 'Count the periods covered, then the solutions per period.' };
} },

{ name: 'Period, amplitude and phase shift', gen(d) {
  const A = nz(-5, 5), D = ri(-5, 5), fn = pick(['sin', 'cos']);
  if (d === 1) {
    const k = ri(2, 6), askP = Math.random() < 0.5;
    return { q: R`For $y = ${co(A)}${fT(fn)}(${k}x) ${sg(D)}$, find the ${askP ? 'period' : 'amplitude'}.`.replace(' + 0$', '$'), answer: askP ? pim(2, k) : String(Math.abs(A)),
      steps: [askP ? R`Period $= \frac{2\pi}{${k}} = ${T(pim(2, k))}$.` : R`Amplitude $= |${A}| = ${Math.abs(A)}$.`], hint: R`For $y = A\sin(kx)$: amplitude $|A|$, period $\frac{2\pi}{k}$.` };
  }
  if (d === 2) {
    const n = pick([2, 3, 4]), kind = pick(['period', 'max', 'min']);
    const ans = kind === 'period' ? pim(2 * n, 1) : String(kind === 'max' ? Math.abs(A) + D : D - Math.abs(A));
    return { q: R`For $y = ${co(A)}${fT(fn)}\left(\frac{x}{${n}}\right) ${sg(D)}$, find the ${kind === 'period' ? 'period' : kind === 'max' ? 'maximum value' : 'minimum value'}.`.replace(' + 0$', '$'), answer: ans,
      steps: [kind === 'period' ? R`$k = \frac{1}{${n}}$, period $= 2\pi \div \frac1{${n}} = ${T(ans)}$.` : R`The ${fn} term ranges over $[-${Math.abs(A)}, ${Math.abs(A)}]$, shifted by $${D}$: ${kind} $= ${ans}$.`], hint: R`Midline $y = D$, amplitude $|A|$.` };
  }
  const k = ri(2, 4), m = ri(1, 3), n = pick([2, 3, 4, 6]), ans = pim(m, n * k);
  return { q: R`Find the horizontal (phase) shift to the right of $y = ${co(A)}${fT(fn)}\left(${k}x - ${T(pim(m, n))}\right) ${sg(D)}$.`.replace(' + 0$', '$'), answer: ans,
    steps: [R`Factor out $${k}$: $${k}\left(x - ${T(ans)}\right)$.`, R`The shift is $${T(ans)}$ to the right.`], hint: R`Write the argument as $k(x - c)$; the shift is $c$.` };
} },

{ name: 'Sine law', gen(d) {
  const A = pick([30, 45, 60, 90, 120, 135]), B = pick([30, 45, 60, 90, 120, 135]);
  if (A === B || A + B >= 180) return null;
  const a = ri(2, lv(d, 8, 12, 16)), v = a * Math.sin(rad(B)) / Math.sin(rad(A)), ans = nice(v);
  if (!ans || !MM.isClean(ans)) return null;
  return { q: R`In $\triangle ABC$, $\angle A = ${degT(A)}$, $\angle B = ${degT(B)}$ and $a = ${a}$. Find $b$.`, answer: ans,
    steps: [R`$\frac{b}{\sin B} = \frac{a}{\sin A}$, so $b = \frac{${a}\sin ${degT(B)}}{\sin ${degT(A)}}$.`, R`$= \frac{${a}\cdot ${T(exact('sin', rad(B)))}}{${T(exact('sin', rad(A)))}} = ${T(ans)}$.`], hint: R`$\frac{a}{\sin A} = \frac{b}{\sin B}$.` };
} },

{ name: 'Cosine law', gen(d) {
  const kind = d === 1 ? 'side' : d === 2 ? pick(['side', 'angle']) : pick(['angle', 'rad']);
  if (kind === 'rad') {
    const a = ri(2, 9), b = ri(2, 9), C = pick([60, 120, 90]), c2 = a * a + b * b - 2 * a * b * Math.round(Math.cos(rad(C)) * 2) / 2;
    const ans = MM.rad(1, c2);
    return { q: R`In $\triangle ABC$, $a = ${a}$, $b = ${b}$ and $\angle C = ${degT(C)}$. Find $c$.`, answer: ans,
      steps: [R`$c^2 = a^2 + b^2 - 2ab\cos C = ${a * a} + ${b * b} - ${2 * a * b}(${T(exact('cos', rad(C)))}) = ${c2}$.`, R`$c = \sqrt{${c2}} = ${T(ans)}$.`], hint: R`$c^2 = a^2 + b^2 - 2ab\cos C$.` };
  }
  const is60 = Math.random() < 0.5, [a, b, c] = pick(is60 ? TRI60 : TRI120), s = ri(1, lv(d, 2, 3, 3)), C = is60 ? 60 : 120;
  if (kind === 'side') return { q: R`In $\triangle ABC$, $a = ${a * s}$, $b = ${b * s}$ and $\angle C = ${degT(C)}$. Find $c$.`, answer: String(c * s),
    steps: [R`$c^2 = ${(a * s) ** 2} + ${(b * s) ** 2} - 2(${a * s})(${b * s})\cos ${degT(C)} = ${(c * s) ** 2}$.`, R`$c = ${c * s}$.`], hint: R`$c^2 = a^2 + b^2 - 2ab\cos C$.` };
  return { q: R`A triangle has sides $${a * s}$, $${b * s}$ and $${c * s}$. Find its largest angle, in degrees.`, answer: String(C),
    steps: [R`The largest angle is opposite the longest side $${c * s}$.`, R`$\cos C = \frac{${(a * s) ** 2} + ${(b * s) ** 2} - ${(c * s) ** 2}}{2\cdot${a * s}\cdot${b * s}} = ${is60 ? R`\frac12` : R`-\frac12`}$.`, R`$C = ${degT(C)}$.`], hint: 'The largest angle is opposite the longest side.' };
} },

{ name: 'Triangle area with sine', gen(d) {
  const C = pick(lv(d, [30, 150, 90], [30, 150, 45, 135], [45, 135, 60, 120])), a = ri(2, 12), b = ri(2, 12), ans = nice(a * b / 2 * Math.sin(rad(C)));
  if (!ans) return null;
  return { q: R`Find the area of a triangle with sides $${a}$ and $${b}$ and included angle $${degT(C)}$.`, answer: ans,
    steps: [R`Area $= \frac12 ab\sin C = \frac12(${a})(${b})(${T(exact('sin', rad(C)))})$.`, R`$= ${T(ans)}$.`], hint: R`Area $= \frac12 ab\sin C$.` };
} },

{ name: 'Degree and radian conversion', gen(d) {
  if (Math.random() < 0.5) {
    const D = 15 * lv(d, ri(1, 24), ri(1, 24), ri(-24, 48));
    if (!D) return null;
    const ans = pim(D, 180);
    return { q: R`Convert $${degT(D)}$ to radians.`, answer: ans, steps: [R`Multiply by $\frac{\pi}{180^\circ}$: $${D}\cdot\frac{\pi}{180} = ${T(ans)}$.`], hint: R`$180^\circ = \pi$.` };
  }
  const n = pick([12, 6, 4, 3, 2]), k = lv(d, ri(1, 2 * n), ri(1, 2 * n), ri(-2 * n, 4 * n));
  if (!k) return null;
  return { q: R`Convert $${T(pim(k, n))}$ radians to degrees.`, answer: String(k * 180 / n), steps: [R`Multiply by $\frac{180^\circ}{\pi}$: $${T(pim(k, n))}\cdot\frac{180}{\pi} = ${degT(k * 180 / n)}$.`], hint: R`$\pi = 180^\circ$.` };
} },
];

// ---------- Hard tier: multi-step versions. chk() recomputes the answer numerically where useful. ----------
const K = MM.chk, QN = ['I', 'II', 'III', 'IV'];
const valT = (fn, a) => R`${fT(fn)}\left(${a}\right)`;
// product or sum of squares of two exact values at far-out angles
function twoValues(fns, angle, show) {
  const f1 = pick(fns), f2 = pick(fns), a1 = angle(), a2 = angle(), v1 = F[f1](a1.r), v2 = F[f2](a2.r);
  if (exact(f1, a1.r) === null || exact(f2, a2.r) === null) return null;
  const sq = Math.random() < 0.5, ans = nice(sq ? v1 * v1 + v2 * v2 : v1 * v2);
  if (!ans || !MM.isClean(ans)) return null;
  const e = sq ? R`${fT(f1)}^2\left(${a1.t}\right) + ${fT(f2)}^2\left(${a2.t}\right)` : R`${valT(f1, a1.t)}\,${valT(f2, a2.t)}`;
  return { q: R`Find the exact value of $${e}$.`, answer: ans,
    steps: [show(a1), show(a2), R`$${fT(f1)}\left(${a1.t}\right) = ${T(exact(f1, a1.r))}$ and $${fT(f2)}\left(${a2.t}\right) = ${T(exact(f2, a2.r))}$.`, R`${sq ? 'Sum of squares' : 'Product'}: $${T(ans)}$.`],
    hint: 'Strip off full turns first, then use the reference angle and ASTC.', chk: () => sq ? v1 * v1 + v2 * v2 : v1 * v2 };
}
const radAngle = () => { const n = pick([6, 4, 3]), k = ri(-6 * n, 12 * n); return { r: k * Math.PI / n, t: T(pim(k, n)), k, n }; };
const showRad = a => R`$${a.t} = ${degT(a.k * 180 / a.n)}$; ${refInfo(a.k * 180 / a.n).replace(/^\$[^$]*\$ /, 'it ')}`;
const HARD = {
'Unit circle (degrees)'() {
  return twoValues(['sin', 'cos', 'tan', 'sec', 'csc', 'cot'], () => { const d = pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]) + 360 * ri(-3, 5); return { r: rad(d), t: degT(d), d }; }, a => refInfo(a.d));
},
'Unit circle (radians)'() { return twoValues(['sin', 'cos', 'tan'], radAngle, showRad); },
'Reciprocal trig ratios'() { return twoValues(['sec', 'csc', 'cot'], radAngle, showRad); },

'Pythagorean identity with quadrants'() {
  const [p, q, h] = pick(TRIPLES), Q = ri(1, 4), sx = Q === 1 || Q === 4 ? 1 : -1, sy = Q <= 2 ? 1 : -1;
  const [opp, adj] = Math.random() < 0.5 ? [p, q] : [q, p], x = sx * adj, y = sy * opp, bySin = Math.random() < 0.5;
  const cond = bySin ? R`\sin\theta ${y > 0 ? '>' : '<'} 0` : R`\cos\theta ${x > 0 ? '>' : '<'} 0`;
  const kind = pick(['s+c', 'sec+tan', 'csc-cot', 'sc']);
  const ans = { 's+c': frac(x + y, h), 'sec+tan': frac(h + y, x), 'csc-cot': frac(h - x, y), sc: frac(x * y, h * h) }[kind];
  const ask = { 's+c': R`\sin\theta + \cos\theta`, 'sec+tan': R`\sec\theta + \tan\theta`, 'csc-cot': R`\csc\theta - \cot\theta`, sc: R`\sin\theta\cos\theta` }[kind];
  const th = Math.atan2(y, x);
  return { q: R`If $\tan\theta = ${T(frac(y, x))}$ and $${cond}$, find $${ask}$.`, answer: ans,
    steps: [R`$\tan\theta$ and the sign condition put $\theta$ in quadrant ${QN[Q - 1]}: $x = ${x}$, $y = ${y}$, $r = ${h}$.`, R`$\sin\theta = ${T(frac(y, h))}$, $\cos\theta = ${T(frac(x, h))}$.`, R`$${ask} = ${T(ans)}$.`],
    hint: 'Two sign facts pin down the quadrant; then build the triangle.',
    chk: () => ({ 's+c': Math.sin(th) + Math.cos(th), 'sec+tan': 1 / Math.cos(th) + Math.tan(th), 'csc-cot': 1 / Math.sin(th) - 1 / Math.tan(th), sc: Math.sin(th) * Math.cos(th) })[kind] };
},

'Double angle formulas'() {
  const kind = pick(['s3', 'c3', 'half']), [p, q, h] = pick(kind === 'half' ? TRIPLES : TRIPLES.slice(0, 2)); // cubes of 17 or 25 are not mental
  const Q = ri(1, 4), sx = Q === 1 || Q === 4 ? 1 : -1, sy = Q <= 2 ? 1 : -1, x = sx * q, y = sy * p, th = Math.atan2(y, x);
  const ans = { s3: frac(3 * y * h * h - 4 * y ** 3, h ** 3), c3: frac(4 * x ** 3 - 3 * x * h * h, h ** 3), half: frac(y, h + x) }[kind];
  const fml = { s3: R`\sin 3\theta = 3\sin\theta - 4\sin^3\theta`, c3: R`\cos 3\theta = 4\cos^3\theta - 3\cos\theta`, half: R`\tan\frac\theta2 = \frac{\sin\theta}{1 + \cos\theta}` }[kind];
  return { q: R`If $\sin\theta = ${T(frac(y, h))}$ and $\theta$ is in quadrant ${QN[Q - 1]}, find $${{ s3: R`\sin 3\theta`, c3: R`\cos 3\theta`, half: R`\tan\frac{\theta}{2}` }[kind]}$.`, answer: ans,
    steps: [R`$\cos\theta = ${T(frac(x, h))}$.`, R`$${fml}$ (from compound angle formulas).`, R`$= ${T(ans)}$.`], hint: R`Write $3\theta = 2\theta + \theta$, or use $\tan\frac\theta2 = \frac{\sin\theta}{1+\cos\theta}$.`,
    chk: () => ({ s3: Math.sin(3 * th), c3: Math.cos(3 * th), half: Math.tan(th / 2) })[kind] };
},

'Compound angle exact values'() {
  const A = pick([15, 75, 105, 165, 195, 255, 285, 345]), a = rad(A), kind = ri(0, 4), t = degT(A);
  const K5 = [
    [R`\sin ${t}\cos ${t}`, R`\frac12\sin ${degT(2 * A)}`, Math.sin(2 * a) / 2, Math.sin(a) * Math.cos(a)],
    [R`\tan ${t} + \cot ${t}`, R`\frac{\sin^2 + \cos^2}{\sin\cos} = \frac{2}{\sin ${degT(2 * A)}}`, 2 / Math.sin(2 * a), Math.tan(a) + 1 / Math.tan(a)],
    [R`\cos^2 ${t} - \sin^2 ${t}`, R`\cos ${degT(2 * A)}`, Math.cos(2 * a), Math.cos(a) ** 2 - Math.sin(a) ** 2],
    [R`\sin^4 ${t} - \cos^4 ${t}`, R`(\sin^2 - \cos^2)(\sin^2 + \cos^2) = -\cos ${degT(2 * A)}`, -Math.cos(2 * a), Math.sin(a) ** 4 - Math.cos(a) ** 4],
    [R`\sin ${t} + \cos ${t}`, R`\sqrt2\sin(${t} + 45^\circ) = \sqrt2\sin ${degT(A + 45)}`, Math.SQRT2 * Math.sin(rad(A + 45)), Math.sin(a) + Math.cos(a)],
  ][kind];
  const ans = nice(K5[2]);
  if (!ans) return null;
  return { q: R`Find the exact value of $${K5[0]}$.`, answer: ans, steps: [R`Rewrite: $${K5[0]} = ${K5[1]}$.`, R`$= ${T(ans)}$.`], hint: 'Turn it into a double angle (or a single shifted sine) before expanding anything.', chk: () => K5[3] };
},

'Recognizing compound and double angle forms'() {
  const kind = ri(0, 4);
  if (kind === 0) { const A = 5 * ri(1, 8), B = 45 - A; return { q: R`Evaluate $(1 + \tan ${degT(A)})(1 + \tan ${degT(B)})$.`, answer: '2',
    steps: [R`$${degT(A)} + ${degT(B)} = 45^\circ$, so $\tan(A + B) = 1 = \frac{\tan A + \tan B}{1 - \tan A\tan B}$.`, R`Hence $\tan A + \tan B + \tan A\tan B = 1$, and the product is $1 + 1 = 2$.`], hint: 'Notice the angles add to 45°.', chk: () => (1 + Math.tan(rad(A))) * (1 + Math.tan(rad(B))) }; }
  if (kind === 1) { const A = 5 * ri(1, 11); return { q: R`Evaluate $\cos^2 ${degT(A)} + \cos^2 ${degT(60 + A)} + \cos^2 ${degT(60 - A)}$.`.replace('{-', '{-'), answer: '3/2',
    steps: [R`$\cos^2 u = \frac{1 + \cos 2u}{2}$, so the sum is $\frac32 + \frac12\left[\cos ${degT(2 * A)} + \cos ${degT(120 + 2 * A)} + \cos ${degT(120 - 2 * A)}\right]$.`, R`$\cos(120^\circ + v) + \cos(120^\circ - v) = 2\cos 120^\circ\cos v = -\cos v$, so the bracket is $0$.`, R`Answer: $\frac32$.`], hint: 'Lower the powers with the double angle formula.', chk: () => Math.cos(rad(A)) ** 2 + Math.cos(rad(60 + A)) ** 2 + Math.cos(rad(60 - A)) ** 2 }; }
  if (kind === 2) { const A = 5 * ri(1, 8), B = 45 - A; return { q: R`Evaluate $\tan ${degT(A)} + \tan ${degT(B)} + \tan ${degT(A)}\tan ${degT(B)}$.`, answer: '1',
    steps: [R`$\tan 45^\circ = \frac{\tan ${degT(A)} + \tan ${degT(B)}}{1 - \tan ${degT(A)}\tan ${degT(B)}} = 1$.`, R`Cross-multiply: $\tan ${degT(A)} + \tan ${degT(B)} = 1 - \tan ${degT(A)}\tan ${degT(B)}$, so the expression is $1$.`], hint: 'The angles add to 45°.', chk: () => Math.tan(rad(A)) + Math.tan(rad(B)) + Math.tan(rad(A)) * Math.tan(rad(B)) }; }
  const sin = kind === 3, A = pick([10, 15, 20, 40, 50]), fn = sin ? Math.sin : Math.cos, ans = nice(fn(rad(3 * A)) / 4);
  return { q: R`Evaluate $${fT(sin ? 'sin' : 'cos')} ${degT(A)}\,${fT(sin ? 'sin' : 'cos')} ${degT(60 - A)}\,${fT(sin ? 'sin' : 'cos')} ${degT(60 + A)}$.`, answer: ans,
    steps: [R`Identity: $${sin ? R`\sin A\sin(60^\circ - A)\sin(60^\circ + A) = \frac14\sin 3A` : R`\cos A\cos(60^\circ - A)\cos(60^\circ + A) = \frac14\cos 3A`}$ (expand the last two factors as a product of a sum and a difference).`, R`$\frac14${fT(sin ? 'sin' : 'cos')} ${degT(3 * A)} = ${T(ans)}$.`],
    hint: R`Multiply out $(60^\circ - A)$ and $(60^\circ + A)$ factors first.`, chk: () => fn(rad(A)) * fn(rad(60 - A)) * fn(rad(60 + A)) };
},

'Identities with a given ratio'() {
  const [p, q] = pick([[7, 5], [1, 2], [1, 3], [4, 3], [6, 5], [5, 4], [1, 5], [-1, 5], [-1, 2], [7, 13]]), kind = pick(['cube', 'four', 'tc', 'diff']);
  const ans = { cube: frac(p * (3 * q * q - p * p), 2 * q ** 3), four: frac(2 * q ** 4 - (p * p - q * q) ** 2, 2 * q ** 4), tc: frac(2 * q * q, p * p - q * q), diff: frac(2 * q * q - p * p, q * q) }[kind];
  const ask = { cube: R`\sin^3\theta + \cos^3\theta`, four: R`\sin^4\theta + \cos^4\theta`, tc: R`\tan\theta + \cot\theta`, diff: R`(\sin\theta - \cos\theta)^2` }[kind];
  const P = frac(p * p - q * q, 2 * q * q), how = { cube: R`$(s + c)(s^2 - sc + c^2) = ${T(frac(p, q))}\left(1 - ${T(P).startsWith('-') ? `(${T(P)})` : T(P)}\right)$`, four: R`$(s^2 + c^2)^2 - 2s^2c^2 = 1 - 2\left(${T(P)}\right)^2$`, tc: R`$\frac{s^2 + c^2}{sc} = \frac{1}{sc}$`, diff: R`$1 - 2sc$` }[kind];
  const th = Math.asin(p / q / Math.SQRT2) - Math.PI / 4, s = Math.sin(th), c = Math.cos(th);
  return { q: R`If $\sin\theta + \cos\theta = ${T(frac(p, q))}$, find $${ask}$.`, answer: ans,
    steps: [R`Square: $1 + 2\sin\theta\cos\theta = ${T(frac(p * p, q * q))}$, so $\sin\theta\cos\theta = ${T(P)}$.`, R`${how} $= ${T(ans)}$.`], hint: R`Get $\sin\theta\cos\theta$ first by squaring.`,
    chk: () => ({ cube: s ** 3 + c ** 3, four: s ** 4 + c ** 4, tc: s / c + c / s, diff: (s - c) ** 2 })[kind] };
},

'Solving trig equations'() {
  const s = Math.sin, c = Math.cos, t = Math.tan;
  const opts = [
    [R`\sin 2x = \frac{\sqrt3}{2}`, x => s(2 * x) - Math.sqrt(3) / 2, R`$2x \in [0, 4\pi)$: two laps of the circle`],
    [R`\cos 2x + \cos x = 0`, x => c(2 * x) + c(x), R`$2\cos^2 x + \cos x - 1 = (2\cos x - 1)(\cos x + 1) = 0$`],
    [R`\tan 2x = 1`, x => t(2 * x) - 1, R`$2x = \frac\pi4 + k\pi$, with $2x \in [0, 4\pi)$`],
    [R`2\cos^2 x + 3\sin x - 3 = 0`, x => 2 * c(x) ** 2 + 3 * s(x) - 3, R`Use $\cos^2 x = 1 - \sin^2 x$: $(2\sin x - 1)(\sin x - 1) = 0$`],
    [R`\sqrt3\sin x - \cos x = 1`, x => Math.sqrt(3) * s(x) - c(x) - 1, R`Rewrite as $2\sin\left(x - \frac\pi6\right) = 1$`],
    [R`\sin x + \cos x = 1`, x => s(x) + c(x) - 1, R`Rewrite as $\sqrt2\sin\left(x + \frac\pi4\right) = 1$`],
    [R`\cos 2x = \sin x`, x => c(2 * x) - s(x), R`$1 - 2\sin^2 x = \sin x$: $(2\sin x - 1)(\sin x + 1) = 0$`],
    [R`\tan x = 2\sin x`, x => t(x) - 2 * s(x), R`$\sin x\left(\frac{1}{\cos x} - 2\right) = 0$`],
    [R`4\sin^2 x\cos^2 x = 1`, x => 4 * s(x) ** 2 * c(x) ** 2 - 1, R`$\sin^2 2x = 1$`],
    [R`\sin 3x = 1`, x => s(3 * x) - 1, R`$3x = \frac\pi2 + 2k\pi$ with $3x \in [0, 6\pi)$`],
  ];
  const [tex, f, note] = pick(opts), sols = solve(f);
  return { q: R`Solve $${tex}$ for $0 \le x < 2\pi$. Give all solutions, separated by commas.`, answer: sols.join(', '),
    steps: [R`${note}.`, R`List every solution in $[0, 2\pi)$.`, R`Solutions: $${T(sols.join(', '))}$.`], hint: 'Reduce to a single trig function of a single angle, then count laps.' };
},

'Counting solutions'() {
  const k = ri(2, 6), m = ri(1, 5), fn = pick(['sin', 'cos', 'tan']), v = pick(fn === 'tan' ? ['0', '1', '-1', '√3', '-√3', '√3/3'] : NICE_V), vv = MM.value(v);
  // every solution u = kx of these equations is a multiple of π/24, so scanning u covers them all
  let n = 0; for (let j = 0; j <= 24 * m * k; j++) { const y = F[fn](j * Math.PI / 24); if (Math.abs(y - vv) < 1e-9) n++; }
  return { q: R`How many solutions does $${fT(fn)}(${k}x) = ${T(v)}$ have for $0 \le x \le ${m === 1 ? '' : m}\pi$?`, answer: String(n),
    steps: [R`Let $u = ${k}x$; $u$ runs over $[0, ${k * m}\pi]$, both ends included.`, R`Count solutions of $${fT(fn)} u = ${T(v)}$ there (watch the endpoints): $${n}$.`], hint: 'Substitute u = kx and count over the stretched interval, endpoints included.' };
},

'Period, amplitude and phase shift'() {
  const kind = ri(0, 2);
  if (kind === 0) { const a = ri(2, 8), b = ri(2, 8); if (a === b) return null; const g = MM.gcd(a, b); return { q: R`Find the period of $y = \sin(${a}x) + \cos(${b}x)$.`, answer: pim(2, g),
    steps: [R`Periods: $\frac{2\pi}{${a}}$ and $\frac{2\pi}{${b}}$.`, R`The sum repeats at the least common multiple: $\frac{2\pi}{\gcd(${a}, ${b})} = ${T(pim(2, g))}$.`], hint: 'Least common multiple of the two periods.' }; }
  if (kind === 1) { const k = ri(2, 6), fn = pick(['sq', 'abs', 'tan']); return { q: R`Find the period of $y = ${{ sq: R`\sin^2(${k}x)`, abs: R`\left|\cos(${k}x)\right|`, tan: R`\tan(${k}x) + \sin(${2 * k}x)` }[fn]}$.`, answer: pim(1, k),
    steps: [fn === 'sq' ? R`$\sin^2 u = \frac{1 - \cos 2u}{2}$ has period $\pi$ in $u$.` : fn === 'abs' ? R`Taking $|\cdot|$ flips the negative half up, so the period halves to $\pi$ in $u$.` : R`$\tan u$ has period $\pi$; $\sin 2u$ has period $\pi$ too.`, R`With $u = ${k}x$: period $\frac{\pi}{${k}}$.`], hint: 'Squaring or |·| halves the period.' }; }
  const [a0, b0] = pick([[3, 4], [5, 12], [8, 15], [6, 8]]), a = a0 * pick([-1, 1]), b = b0 * pick([-1, 1]), c = ri(-9, 9), mx = Math.random() < 0.5, h = Math.hypot(a, b);
  return { q: R`Find the ${mx ? 'maximum' : 'minimum'} value of $${co(a)}\sin x ${b < 0 ? '-' : '+'} ${Math.abs(b)}\cos x ${MM.sg(c)}$.`.replace(' + 0$', '$'), answer: String(mx ? h + c : c - h),
    steps: [R`$a\sin x + b\cos x = R\sin(x + \alpha)$ with $R = \sqrt{${a * a} + ${b * b}} = ${h}$.`, R`It ranges over $[-${h}, ${h}]$, so the ${mx ? 'maximum' : 'minimum'} is $${mx ? h + c : c - h}$.`], hint: R`Combine into one sine: amplitude $\sqrt{a^2 + b^2}$.`,
    chk: () => (mx ? K.maxOn : K.minOn)(x => a * Math.sin(x) + b * Math.cos(x) + c, 0, 2 * Math.PI, 100000) };
},

'Sine law'() {
  if (Math.random() < 0.55) {
    const A = pick([30, 30, 45, 60, 120, 150]), b = 2 * ri(2, 10), h = b * Math.sin(rad(A));
    const a = A >= 90 ? ri(2, 2 * b) : pick([Math.ceil(h) - 1, Math.round(h) === h ? h : Math.floor(h), Math.floor(h) + 1, b - 1, b, b + ri(1, 5)].filter(x => x > 0));
    const n = A >= 90 ? (a > b ? 1 : 0) : a < h - 1e-9 ? 0 : Math.abs(a - h) < 1e-9 ? 1 : a < b ? 2 : 1;
    return { q: R`How many non-congruent triangles have $\angle A = ${degT(A)}$, $a = ${a}$ and $b = ${b}$?`, answer: String(n),
      steps: [A >= 90 ? R`$\angle A$ is obtuse, so $a$ must be the longest side: ${a > b ? R`$${a} > ${b}$, one triangle` : R`$${a} \le ${b}$, no triangle`}.` : R`Height from $C$: $h = b\sin A = ${T(nice(h))}$.`, ...(A < 90 ? [a < h - 1e-9 ? R`$a < h$: $a$ cannot reach the base, so $0$.` : Math.abs(a - h) < 1e-9 ? R`$a = h$: one right triangle.` : a < b ? R`$h < a < b$: the ambiguous case, $2$ triangles.` : R`$a \ge b$: exactly $1$.`] : [])],
      hint: R`Compare $a$ with $h = b\sin A$ and with $b$.`,
      chk: () => { const sB = b * Math.sin(rad(A)) / a; if (sB > 1 + 1e-12) return 0; const B1 = Math.asin(Math.min(1, sB)), Bs = Math.abs(B1 - Math.PI / 2) < 1e-6 ? [B1] : [B1, Math.PI - B1]; return Bs.filter(B => rad(A) + B < Math.PI - 1e-9).length; } };
  }
  const A = pick([30, 45, 60, 120, 135, 150]), a = ri(2, 16), ans = nice(a / (2 * Math.sin(rad(A))));
  return { q: R`In $\triangle ABC$, $a = ${a}$ and $\angle A = ${degT(A)}$. Find the radius of the circumscribed circle.`, answer: ans,
    steps: [R`Extended sine law: $\frac{a}{\sin A} = 2R$.`, R`$R = \frac{${a}}{2\sin ${degT(A)}} = \frac{${a}}{2\cdot ${T(exact('sin', rad(A)))}} = ${T(ans)}$.`], hint: R`$\frac{a}{\sin A} = 2R$.`, chk: () => a / 2 / Math.sin(rad(A)) };
},

'Cosine law'() {
  const kind = ri(0, 2);
  // side lengths a = BC, b = CA, c = AB with B = (0,0), C = (a,0)
  const place = (a, b, c) => { const x = (a * a + c * c - b * b) / (2 * a); return [x, Math.sqrt(c * c - x * x)]; };
  if (kind === 0) {
    const [p, q, r, A0] = pick([[13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [10, 13, 13, 60], [9, 10, 17, 36], [7, 15, 20, 42], [11, 13, 20, 66], [13, 20, 21, 126], [17, 25, 28, 210]]), s = ri(1, 2);
    const [a, b, c] = MM.shuffle([p * s, q * s, r * s]);
    return { q: R`Find the area of a triangle with sides $${a}$, $${b}$ and $${c}$.`, answer: String(A0 * s * s),
      steps: [R`Heron: $s = \frac{${a} + ${b} + ${c}}{2} = ${(a + b + c) / 2}$.`, R`Area $= \sqrt{s(s - a)(s - b)(s - c)} = \sqrt{${(a + b + c) / 2}\cdot${(b + c - a) / 2}\cdot${(a + c - b) / 2}\cdot${(a + b - c) / 2}} = ${A0 * s * s}$.`],
      hint: 'Heron’s formula (or drop an altitude).', chk: () => a * place(a, b, c)[1] / 2 };
  }
  const [a, b, c] = [ri(2, 12), ri(2, 12), ri(2, 12)].sort((x, y) => x - y);
  if (a + b <= c) return null;
  if (kind === 1) { const ans = frac(a * a + b * b - c * c, 2 * a * b); return { q: R`A triangle has sides $${a}$, $${b}$ and $${c}$. Find the cosine of its largest angle.`, answer: ans,
    steps: [R`The largest angle is opposite $${c}$.`, R`$\cos C = \frac{${a * a} + ${b * b} - ${c * c}}{2\cdot${a}\cdot${b}} = ${T(ans)}$.`], hint: 'Opposite the longest side.',
    chk: () => { const [x, y] = place(c, a, b), u = [-x, -y], v = [c - x, -y]; return (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v); } }; }
  const m2 = 2 * b * b + 2 * c * c - a * a, ans = MM.rad(1, m2, 2);
  return { q: R`A triangle has sides $a = ${a}$, $b = ${b}$, $c = ${c}$. Find the length of the median from $A$ to side $a$.`, answer: ans,
    steps: [R`Apollonius: $m_a^2 = \frac{2b^2 + 2c^2 - a^2}{4} = \frac{${2 * b * b} + ${2 * c * c} - ${a * a}}{4} = \frac{${m2}}{4}$.`, R`$m_a = ${T(ans)}$.`], hint: 'Cosine law in the two halves, or Apollonius’ theorem.',
    chk: () => { const [x, y] = place(a, b, c); return Math.hypot(x - a / 2, y); } };
},

'Triangle area with sine'() {
  const kind = ri(0, 2);
  if (kind === 0) { const n = pick([3, 4, 6, 8, 12]), r = ri(1, 8), ans = nice(n / 2 * r * r * Math.sin(2 * Math.PI / n)); return { q: R`Find the area of a regular ${{ 3: 'triangle', 4: 'square', 6: 'hexagon', 8: 'octagon', 12: '12-gon' }[n]} inscribed in a circle of radius $${r}$.`, answer: ans,
    steps: [R`Split into $${n}$ triangles with two sides $${r}$ and angle $\frac{360^\circ}{${n}} = ${degT(360 / n)}$.`, R`Area $= ${n}\cdot\frac12\cdot${r * r}\sin ${degT(360 / n)} = ${T(ans)}$.`], hint: R`Area of each slice: $\frac12 r^2\sin\theta$.`,
    chk: () => K.area(Array.from({ length: n }, (_, i) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n)])) }; }
  if (kind === 1) { const th = pick([30, 45, 60, 120, 135, 150]), a = ri(2, 12), b = ri(2, 12), ans = nice(a * b * Math.sin(rad(th))); return { q: R`A parallelogram has sides $${a}$ and $${b}$ with an angle of $${degT(th)}$ between them. Find its area.`, answer: ans,
    steps: [R`Two congruent triangles: area $= ab\sin\theta$.`, R`$= ${a * b}\cdot${T(exact('sin', rad(th)))} = ${T(ans)}$.`], hint: R`Parallelogram area $= ab\sin\theta$.`,
    chk: () => K.area([[0, 0], [a, 0], [a + b * Math.cos(rad(th)), b * Math.sin(rad(th))], [b * Math.cos(rad(th)), b * Math.sin(rad(th))]]) }; }
  const C = pick([30, 45, 60]), a = ri(2, 12), b = ri(2, 12), Kt = nice(a * b / 2 * Math.sin(rad(C)));
  return { q: R`A triangle has sides $${a}$ and $${b}$, area $${T(Kt)}$, and an acute angle between those sides. Find that angle in degrees.`, answer: String(C),
    steps: [R`$\frac12\cdot${a}\cdot${b}\sin C = ${T(Kt)}$, so $\sin C = ${T(exact('sin', rad(C)))}$.`, R`Acute: $C = ${degT(C)}$.`], hint: R`Solve $\frac12 ab\sin C = K$ for $\sin C$.`, chk: () => Math.asin(2 * MM.value(Kt) / (a * b)) * 180 / Math.PI };
},

'Degree and radian conversion'() {
  const kind = ri(0, 2);
  if (kind === 0) { const h = ri(1, 12), m = ri(0, 59), D2r = Math.abs(60 * h - 11 * m) % 720, D2 = Math.min(D2r, 720 - D2r); if (!D2) return null; return { q: R`At ${h}:${String(m).padStart(2, '0')}, what is the smaller angle between the hour and minute hands, in radians?`, answer: pim(D2, 360),
    steps: [R`Minute hand: $6^\circ$ per minute, $${6 * m}^\circ$. Hour hand: $30^\circ$ per hour plus $0.5^\circ$ per minute, $${T(frac(60 * (h % 12) + m, 2))}^\circ$.`, R`Smaller angle: $${T(frac(D2, 2))}^\circ = ${T(frac(D2, 2))}\cdot\frac{\pi}{180} = ${T(pim(D2, 360))}$.`], hint: 'The hour hand moves too: 0.5° per minute.',
    chk: () => { const d = Math.abs(((h % 12) * 30 + m / 2) - 6 * m) % 360; return Math.min(d, 360 - d) * Math.PI / 180; } }; }
  if (kind === 1) { const r = ri(2, 40), n = pick([15, 20, 30, 45, 60, 90, 120, 150, 300]); return { q: R`A wheel of radius $${r}$ cm turns at $${n}$ revolutions per minute. How fast does a point on the rim move, in cm/s?`, answer: pim(r * n, 30),
    steps: [R`Angular speed: $${n}\cdot 2\pi$ rad per $60$ s $= ${T(pim(n, 30))}$ rad/s.`, R`$v = r\omega = ${r}\cdot${T(pim(n, 30))} = ${T(pim(r * n, 30))}$ cm/s.`], hint: R`$v = r\omega$, with $\omega$ in rad/s.`, chk: () => 2 * Math.PI * r * n / 60 }; }
  const r = ri(2, 20), D = 5 * ri(1, 71);
  return { q: R`Find the length of an arc of a circle of radius $${r}$ subtending $${degT(D)}$ at the centre.`, answer: pim(r * D, 180),
    steps: [R`$${degT(D)} = ${T(pim(D, 180))}$ rad.`, R`$s = r\theta = ${r}\cdot${T(pim(D, 180))} = ${T(pim(r * D, 180))}$.`], hint: R`Convert to radians, then $s = r\theta$.`, chk: () => r * D * Math.PI / 180 };
},
};
for (const t of templates) t.hard = HARD[t.name];

MM.gens.trig = { name: 'Trigonometry', templates };
})();
