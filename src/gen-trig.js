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

MM.gens.trig = { name: 'Trigonometry', templates };
})();
