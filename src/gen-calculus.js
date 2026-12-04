// gen-calculus.js: calculus question templates. Each gen(d) returns {q, answer, steps, hint, mode?} or null to retry.
(function () {
'use strict';
const MM = globalThis.MM;
const { ri, pick, nz, lv, frac, nice, cf, poly, T, pim, rad } = MM;
const R = String.raw;
const lim = (a, e) => R`\displaystyle\lim_{x\to ${a}} ${e}`;
const co = k => k === 1 ? '' : k === -1 ? '-' : String(k); // coefficient prefix

const templates = [
{ name: 'Limit by factoring', gen(d) {
  if (d === 1) {
    const a = nz(-6, 6), c = nz(-7, 7), num = poly([1, c - a, -a * c]), den = poly([1, -a]);
    return { q: R`Evaluate $${lim(a, R`\frac{${num}}{${den}}`)}$.`, answer: String(a + c),
      steps: [R`Substituting gives $\frac{0}{0}$, so factor: $${num} = (${den})(${poly([1, c])})$.`, R`Cancel $(${den})$, leaving $${poly([1, c])}$.`, R`Substitute $x=${a}$: the limit is $${a + c}$.`],
      hint: 'Factor the numerator; one factor cancels the denominator.' };
  }
  if (d === 2) {
    const a = nz(-5, 5), c = nz(-7, 7), num = poly([1, c - a, -a * c]), den = poly([1, 0, -a * a]), ans = frac(a + c, 2 * a);
    return { q: R`Evaluate $${lim(a, R`\frac{${num}}{${den}}`)}$.`, answer: ans,
      steps: [R`Factor: $\frac{(${poly([1, -a])})(${poly([1, c])})}{(${poly([1, -a])})(${poly([1, a])})}$.`, R`Cancel $(${poly([1, -a])})$: $\frac{${poly([1, c])}}{${poly([1, a])}}$.`, R`At $x=${a}$: $\frac{${a + c}}{${2 * a}} = ${T(ans)}$.`],
      hint: 'Difference of squares in the denominator.' };
  }
  const n = pick([3, 4]), a = pick([-3, -2, -1, 1, 2, 3]);
  const num = poly([1, ...Array(n - 1).fill(0), -(a ** n)]), den = poly([1, -a]);
  const quo = poly(Array.from({ length: n }, (_, i) => a ** i));
  return { q: R`Evaluate $${lim(a, R`\frac{${num}}{${den}}`)}$.`, answer: String(n * a ** (n - 1)),
    steps: [R`Factor: $${num} = (${den})(${quo})$.`, R`Cancel and substitute $x=${a}$: $${n}\cdot(${a})^{${n - 1}} = ${n * a ** (n - 1)}$.`, R`(Equivalently, this is the derivative of $x^{${n}}$ at $x=${a}$.)`],
    hint: R`$x^n - a^n$ has a factor $x - a$.` };
} },

{ name: "L'Hôpital / standard limits", gen(d) {
  const k = ri(1, 6), m = ri(1, 6);
  const forms = [
    [1, R`\sin(${cf(k)})`, cf(m), frac(k, m), R`${co(k)}\cos(${cf(k)})`, String(m)],
    [1, R`e^{${cf(k)}} - 1`, cf(m), frac(k, m), R`${co(k)}e^{${cf(k)}}`, String(m)],
    [2, R`\tan(${cf(k)})`, cf(m), frac(k, m), R`${co(k)}\sec^2(${cf(k)})`, String(m)],
    [2, R`\ln(1 + ${cf(k)})`, cf(m), frac(k, m), R`\frac{${k}}{1 + ${cf(k)}}`, String(m)],
    [3, R`\sin(${cf(k)})`, R`\sin(${cf(m)})`, frac(k, m), R`${co(k)}\cos(${cf(k)})`, R`${co(m)}\cos(${cf(m)})`],
    [3, R`1 - \cos(${cf(k)})`, R`${co(m)}x^2`, frac(k * k, 2 * m), R`${co(k)}\sin(${cf(k)})`, R`${2 * m}x`],
  ].filter(f => f[0] <= d);
  const [, num, den, ans, dn, dd] = pick(forms);
  const steps = [R`At $x = 0$ the expression is $\frac{0}{0}$, so use L'Hôpital's rule.`, R`Differentiate top and bottom: $\frac{${dn}}{${dd}}$.`];
  if (num.startsWith('1 -')) steps.push(R`Still $\frac{0}{0}$; differentiate again: $\frac{${k * k === 1 ? '' : k * k}\cos(${cf(k)})}{${2 * m}}$.`);
  steps.push(R`Set $x = 0$: the limit is $${T(ans)}$.`);
  return { q: R`Evaluate $${lim(0, R`\frac{${num}}{${den}}`)}$.`, answer: ans, steps,
    hint: R`Plug in $x=0$ first: $\frac00$ means L'Hôpital (or a standard limit like $\frac{\sin u}{u}\to1$).` };
} },

{ name: 'Limits at infinity', gen(d) {
  if (d < 3) {
    const a = nz(-9, 9), e = nz(-9, 9), b = ri(-9, 9), c = nz(-9, 9), f = ri(-9, 9), g = nz(-9, 9);
    const top = d === 1 ? poly([a, b, c]) : `${c}${MM.sg(b, 'x')}${MM.sg(a, 'x^2')}`.replace(' + 0x', '').replace(' - 0x', '');
    return { q: R`Evaluate $${lim(R`\infty`, R`\frac{${top}}{${poly([e, f, g])}}`)}$.`, answer: frac(a, e),
      steps: [R`Divide top and bottom by $x^2$, the highest power.`, R`Every term with $x$ in a denominator goes to $0$.`, R`The limit is the ratio of leading coefficients: $\frac{${a}}{${e}} = ${T(frac(a, e))}$.`],
      hint: 'Compare the leading terms.' };
  }
  const a = ri(1, 3), b = nz(-9, 9);
  return { q: R`Evaluate $${lim(R`\infty`, R`\left(\sqrt{${a * a === 1 ? '' : a * a}x^2 ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x} - ${co(a)}x\right)`)}$.`, answer: frac(b, 2 * a),
    steps: [R`Multiply by the conjugate: $\frac{(${a * a}x^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}x) - ${a * a}x^2}{\sqrt{${a * a}x^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}x} + ${co(a)}x} = \frac{${b}x}{\sqrt{\cdots} + ${co(a)}x}$.`, R`Divide by $x$: the denominator tends to $${a} + ${a} = ${2 * a}$.`, R`Limit $= \frac{${b}}{${2 * a}} = ${T(frac(b, 2 * a))}$.`],
    hint: 'Multiply by the conjugate.' };
} },

{ name: 'Power rule', gen(d) {
  if (d < 3) {
    const n = lv(d, ri(2, 3), ri(3, 4)), a = nz(-4, 4), b = nz(-6, 6), c = ri(-9, 9), p = lv(d, ri(-3, 3), ri(-2, 2));
    const cs = d === 1 ? [a, ...Array(n - 2).fill(0), b, c] : [a, ...Array(n - 3).fill(0), b, c, 0];
    const f = poly(cs);
    let v = 0; const terms = [];
    cs.forEach((cc, i) => { const pw = cs.length - 1 - i; if (pw && cc) { v += cc * pw * p ** (pw - 1); terms.push([cc * pw, pw - 1]); } });
    const fp = poly(Array.from({ length: n }, (_, i) => { const t = terms.find(t => t[1] === n - 1 - i); return t ? t[0] : 0; }));
    return { q: R`If $f(x) = ${f}$, find $f'(${p})$.`, answer: String(v),
      steps: [R`Power rule: $f'(x) = ${fp}$.`, R`$f'(${p}) = ${v}$.`], hint: R`$\frac{d}{dx}x^n = nx^{n-1}$.` };
  }
  const a = nz(-6, 6), b = nz(-6, 6), s = ri(1, 3), p = s * s, ans = frac(a * s ** 3 - 2 * b, 2 * s ** 4);
  return { q: R`If $f(x) = ${co(a)}\sqrt{x} ${b < 0 ? '-' : '+'} \frac{${Math.abs(b)}}{x}$, find $f'(${p})$.`, answer: ans,
    steps: [R`Write $f(x) = ${a}x^{1/2} + (${b})x^{-1}$.`, R`$f'(x) = \frac{${a}}{2\sqrt{x}} - \frac{${b}}{x^2}$.`, R`$f'(${p}) = \frac{${a}}{${2 * s}} - \frac{${b}}{${p * p}} = ${T(ans)}$.`],
    hint: R`Rewrite roots and reciprocals as powers of $x$.` };
} },

{ name: 'Product rule', gen(d) {
  if (d < 3) {
    const a = nz(-5, 5), b = nz(-4, 4), c = ri(-6, 6), p = lv(d, ri(-2, 2), ri(-3, 3));
    const v = 2 * p * (b * p + c) + b * (p * p + a);
    return { q: R`If $f(x) = (${poly([1, 0, a])})(${poly([b, c])})$, find $f'(${p})$.`, answer: String(v),
      steps: [R`Product rule: $f'(x) = 2x(${poly([b, c])}) + ${b < 0 ? `(${b})` : b}(${poly([1, 0, a])})$.`, R`$f'(${p}) = ${2 * p}(${b * p + c}) + ${b}(${p * p + a}) = ${v}$.`],
      hint: R`$(uv)' = u'v + uv'$.` };
  }
  const a = ri(-4, 4), b = ri(-4, 4), c = ri(-4, 4), p = ri(-2, 2);
  const A = p + a, B = p + b, Cc = p + c, v = B * Cc + A * Cc + A * B;
  return { q: R`If $f(x) = (${poly([1, a])})(${poly([1, b])})(${poly([1, c])})$, find $f'(${p})$.`, answer: String(v),
    steps: [R`For three factors, $f' = u'vw + uv'w + uvw'$; each $u' = 1$ here.`, R`At $x=${p}$ the factors are $${A}, ${B}, ${Cc}$.`, R`$f'(${p}) = (${B})(${Cc}) + (${A})(${Cc}) + (${A})(${B}) = ${v}$.`],
    hint: 'Differentiate one factor at a time and add.' };
} },

{ name: 'Quotient rule', gen(d) {
  if (d < 3) {
    const a = nz(-5, 5), b = ri(-6, 6), c = nz(-3, 3), e = ri(-6, 6), p = ri(-3, 3);
    const det = a * e - b * c, den = c * p + e;
    if (!det || !den) return null;
    const ans = frac(det, den * den);
    return { q: R`If $f(x) = \dfrac{${poly([a, b])}}{${poly([c, e])}}$, find $f'(${p})$.`, answer: ans,
      steps: [R`Quotient rule: $f'(x) = \frac{${a}(${poly([c, e])}) - ${c < 0 ? `(${c})` : c}(${poly([a, b])})}{(${poly([c, e])})^2} = \frac{${det}}{(${poly([c, e])})^2}$.`, R`At $x=${p}$: $\frac{${det}}{(${den})^2} = ${T(ans)}$.`],
      hint: R`$\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$.` };
  }
  const a = ri(-6, 6), b = nz(-4, 4), p = ri(-3, 3);
  if (p + b === 0) return null;
  const ans = frac(p * p + 2 * b * p - a, (p + b) ** 2);
  return { q: R`If $f(x) = \dfrac{${poly([1, 0, a])}}{${poly([1, b])}}$, find $f'(${p})$.`, answer: ans,
    steps: [R`$f'(x) = \frac{2x(${poly([1, b])}) - (${poly([1, 0, a])})}{(${poly([1, b])})^2} = \frac{${poly([1, 2 * b, -a])}}{(${poly([1, b])})^2}$.`, R`At $x=${p}$: $\frac{${p * p + 2 * b * p - a}}{${(p + b) ** 2}} = ${T(ans)}$.`],
    hint: R`$\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$.` };
} },

{ name: 'Chain rule', gen(d) {
  if (d < 3) {
    const a = nz(-3, 3), p = ri(-2, 2), u = pick([-2, -1, 1, 2]), b = u - a * p, n = lv(d, ri(2, 3), ri(3, 5));
    const v = n * a * u ** (n - 1);
    return { q: R`If $f(x) = (${poly([a, b])})^{${n}}$, find $f'(${p})$.`, answer: String(v),
      steps: [R`Chain rule: $f'(x) = ${n}(${poly([a, b])})^{${n - 1}}\cdot ${a < 0 ? `(${a})` : a}$.`, R`At $x=${p}$ the inside is $${u}$, so $f'(${p}) = ${n}(${u})^{${n - 1}}(${a}) = ${v}$.`],
      hint: 'Outside derivative times inside derivative.' };
  }
  if (Math.random() < 0.5) {
    const a = ri(1, 5), p = ri(0, 4), s = ri(1, 4), b = s * s - a * p, ans = frac(a, 2 * s);
    return { q: R`If $f(x) = \sqrt{${poly([a, b])}}$, find $f'(${p})$.`, answer: ans,
      steps: [R`$f'(x) = \frac{${a}}{2\sqrt{${poly([a, b])}}}$.`, R`At $x=${p}$: $\sqrt{${s * s}} = ${s}$, so $f'(${p}) = \frac{${a}}{${2 * s}} = ${T(ans)}$.`],
      hint: R`$\frac{d}{dx}\sqrt{u} = \frac{u'}{2\sqrt u}$.` };
  }
  const a = ri(1, 9), p = nz(-3, 3), ans = frac(2 * p, p * p + a);
  return { q: R`If $f(x) = \ln(${poly([1, 0, a])})$, find $f'(${p})$.`, answer: ans,
    steps: [R`$f'(x) = \frac{2x}{${poly([1, 0, a])}}$.`, R`$f'(${p}) = \frac{${2 * p}}{${p * p + a}} = ${T(ans)}$.`],
    hint: R`$\frac{d}{dx}\ln u = \frac{u'}{u}$.` };
} },

{ name: 'Trig, exponential and log derivatives', gen(d) {
  const A = nz(-4, 4), k = ri(1, 4);
  const opts = {
    1: [
      () => ({ f: R`${co(A)}\sin(${cf(k)})`, x: '0', fp: R`${A * k === 1 ? '' : A * k === -1 ? '-' : A * k}\cos(${cf(k)})`, v: String(A * k) }),
      () => ({ f: R`${co(A)}e^{${cf(k)}}`, x: '0', fp: R`${A * k === 1 ? '' : A * k === -1 ? '-' : A * k}e^{${cf(k)}}`, v: String(A * k) }),
      () => ({ f: R`${co(A)}\cos(${cf(k)})`, x: T(MM.pim(1, 2 * k)), fp: R`${-A * k === 1 ? '' : -A * k === -1 ? '-' : -A * k}\sin(${cf(k)})`, v: String(-A * k) }),
    ],
    2: [
      () => { const a = ri(1, 5), p = ri(0, 3), b = ri(1, 6); return { f: R`\ln(${poly([a, b])})`, x: String(p), fp: R`\frac{${a}}{${poly([a, b])}}`, v: frac(a, a * p + b) }; },
      () => { const m = ri(1, 3); return { f: R`x\ln x`, x: R`e^{${m}}`, fp: R`\ln x + 1`, v: String(m + 1) }; },
      () => ({ f: R`${co(A)}\tan(${cf(k)})`, x: '0', fp: R`${A * k === 1 ? '' : A * k === -1 ? '-' : A * k}\sec^2(${cf(k)})`, v: String(A * k) }),
    ],
    3: [
      () => { const n = pick([12, 8, 6, 4, 3]); return { f: R`\sin^2 x`, x: T(MM.pim(1, n)), fp: R`2\sin x\cos x = \sin 2x`, v: nice(Math.sin(2 * Math.PI / n)) }; },
      () => { const n = pick([12, 8, 6, 4, 3]); return { f: R`\cos^2 x`, x: T(MM.pim(1, n)), fp: R`-2\sin x\cos x = -\sin 2x`, v: nice(-Math.sin(2 * Math.PI / n)) }; },
      () => ({ f: R`\tan(${cf(k)})`, x: T(MM.pim(1, 4 * k)), fp: R`${co(k)}\sec^2(${cf(k)})`, v: String(2 * k) }),
    ],
  };
  const o = pick(opts[d])();
  return { q: R`If $f(x) = ${o.f}$, find $f'\!\left(${o.x}\right)$.`, answer: o.v,
    steps: [R`$f'(x) = ${o.fp}$.`, R`Evaluate at $x = ${o.x}$: $${T(o.v)}$.`],
    hint: R`Recall $(\sin u)' = u'\cos u$, $(e^u)' = u'e^u$, $(\ln u)' = \frac{u'}{u}$, $(\tan u)' = u'\sec^2u$.` };
} },

{ name: 'Tangent lines', gen(d) {
  if (d < 3) {
    const a = nz(-3, 3), b = ri(-6, 6), c = ri(-9, 9), p = ri(-3, 3), m = 2 * a * p + b, k = c - a * p * p;
    const f = poly([a, b, c]);
    if (d === 1) return { q: R`Find the slope of the tangent to $y = ${f}$ at $x = ${p}$.`, answer: String(m),
      steps: [R`$y' = ${poly([2 * a, b])}$.`, R`At $x = ${p}$: slope $= ${m}$.`], hint: 'The slope of the tangent is the derivative.' };
    return { q: R`Find the equation of the tangent line to $y = ${f}$ at $x = ${p}$. Answer as $y = mx + b$.`, answer: poly([m, k]), mode: 'expr',
      steps: [R`Slope: $y'(${p}) = ${m}$. Point: $(${p}, ${a * p * p + b * p + c})$.`, R`$y - ${a * p * p + b * p + c} = ${m}(x - ${p})$, so $y = ${poly([m, k])}$.`],
      hint: 'Find the slope and a point, then use point-slope form.' };
  }
  const b = ri(-6, 6), p = nz(-2, 2), m = 3 * p * p + b, k = -2 * p ** 3, f = poly([1, 0, b, 0]), y0 = p ** 3 + b * p;
  return { q: R`Find the equation of the tangent line to $y = ${f}$ at $x = ${p}$. Answer as $y = mx + b$.`, answer: poly([m, k]), mode: 'expr',
    steps: [R`$y' = ${poly([3, 0, b])}$, so the slope is $${m}$. Point: $(${p}, ${y0})$.`, R`$y = ${m}(x - ${p < 0 ? `(${p})` : p}) + ${y0 < 0 ? `(${y0})` : y0} = ${poly([m, k])}$.`],
    hint: 'Find the slope and a point, then use point-slope form.' };
} },

{ name: 'Critical points', gen(d) {
  if (d === 1) {
    const a = nz(-3, 3), h = ri(-4, 4), k = ri(-9, 9), f = poly([a, -2 * a * h, a * h * h + k]);
    return { q: R`Find the ${a > 0 ? 'minimum' : 'maximum'} value of $f(x) = ${f}$.`, answer: String(k),
      steps: [R`$f'(x) = ${poly([2 * a, -2 * a * h])} = 0$ gives $x = ${h}$.`, R`$f(${h}) = ${k}$.`], hint: R`Solve $f'(x) = 0$.` };
  }
  if (d === 2) {
    const m = ri(1, 3), c = ri(-9, 9), f = poly([1, 0, -3 * m * m, c]);
    return { q: R`Find the local maximum value of $f(x) = ${f}$.`, answer: String(2 * m ** 3 + c),
      steps: [R`$f'(x) = 3x^2 - ${3 * m * m} = 3(x - ${m})(x + ${m})$.`, R`$f'$ changes from $+$ to $-$ at $x = -${m}$, so that is the local max.`, R`$f(-${m}) = ${-(m ** 3)} + ${3 * m ** 3}${MM.sg(c)} = ${2 * m ** 3 + c}$.`],
      hint: 'A cubic with positive leading coefficient has its local max at the smaller critical point.' };
  }
  let p = ri(-3, 4), q = ri(-3, 4); if (p === q) return null; if (p > q) [p, q] = [q, p];
  const f = poly([2, -3 * (p + q), 6 * p * q, 0]);
  return { q: R`At what value of $x$ does $f(x) = ${f}$ have a local minimum?`, answer: String(q),
    steps: [R`$f'(x) = 6x^2 ${MM.sg(-6 * (p + q), 'x')}${MM.sg(6 * p * q)} = 6(${poly([1, -p])})(${poly([1, -q])})$.`.replace(' + 0x', '').replace(' + 0', ''), R`Critical points $x = ${p}$ and $x = ${q}$; $f'$ goes $-$ to $+$ at the larger one.`, R`Local minimum at $x = ${q}$.`],
    hint: R`Factor $f'(x)$, then check where $f'$ changes from negative to positive.` };
} },

{ name: 'Optimization', gen(d) {
  const opts = {
    1: [
      () => { const S = 2 * ri(5, 20); return { q: R`Two positive numbers have sum $${S}$. What is the largest possible value of their product?`, answer: String(S * S / 4), steps: [R`Product $P = x(${S} - x)$, $P' = ${S} - 2x = 0$ gives $x = ${S / 2}$.`, R`$P = ${S / 2}^2 = ${S * S / 4}$.`] }; },
      () => { const P = 4 * ri(3, 15); return { q: R`A rectangle has perimeter $${P}$. What is its largest possible area?`, answer: String((P / 4) ** 2), steps: [R`Sides $x$ and $${P / 2} - x$; area $A = x(${P / 2} - x)$.`, R`$A' = 0$ at $x = ${P / 4}$: a square, area $${(P / 4) ** 2}$.`] }; },
    ],
    2: [
      () => { const L = 4 * ri(5, 25); return { q: R`A farmer has $${L}$ m of fence to enclose a rectangle along a straight river (no fence on the river side). What is the maximum area, in m²?`, answer: String(L * L / 8), steps: [R`Let the two sides perpendicular to the river be $x$; the third side is $${L} - 2x$.`, R`$A = x(${L} - 2x)$, $A' = ${L} - 4x = 0$ gives $x = ${L / 4}$.`, R`$A = ${L / 4}\cdot ${L / 2} = ${L * L / 8}$.`] }; },
      () => { const a = ri(1, 4), t = ri(1, 5), b = a * t * t; return { q: R`Find the minimum value of $${co(a)}x + \frac{${b}}{x}$ for $x > 0$.`, answer: String(2 * a * t), steps: [R`Derivative: $${a} - \frac{${b}}{x^2} = 0$ gives $x^2 = ${t * t}$, $x = ${t}$.`, R`Value: $${a * t} + ${b / t} = ${2 * a * t}$.`] }; },
    ],
    3: [
      () => { const s = 6 * ri(1, 4), x = s / 6; return { q: R`Equal squares of side $x$ are cut from the corners of a $${s}\times${s}$ sheet and the sides folded up to make an open box. Which $x$ maximizes the volume?`, answer: String(x), steps: [R`$V = x(${s} - 2x)^2$.`, R`$V' = (${s} - 2x)(${s} - 6x) = 0$ gives $x = ${s / 2}$ (no box) or $x = ${x}$.`, R`So $x = ${x}$.`] }; },
      () => { const D = 2 * ri(2, 12); return { q: R`Two numbers differ by $${D}$. What is the smallest possible value of their product?`, answer: String(-D * D / 4), steps: [R`$P = x(x + ${D})$, $P' = 2x + ${D} = 0$ gives $x = ${-D / 2}$.`, R`$P = (${-D / 2})(${D / 2}) = ${-D * D / 4}$.`] }; },
    ],
  };
  const o = pick(opts[d])();
  o.hint = 'Write the quantity as a function of one variable and set its derivative to 0.';
  return o;
} },

{ name: 'Antiderivatives', gen(d) {
  if (d === 1) {
    const A = nz(-4, 4), B = ri(-5, 5), c = nz(-9, 9);
    return { q: R`Find an antiderivative of $f(x) = ${poly([3 * A, 2 * B, c])}$.`, answer: poly([A, B, c, 0]), mode: 'anti',
      steps: [R`Integrate term by term with $\int x^n\,dx = \frac{x^{n+1}}{n+1}$.`, R`$F(x) = ${poly([A, B, c, 0])} + C$.`], hint: 'Raise the power by one and divide by the new power.' };
  }
  if (d === 2) {
    const A = nz(-3, 3), c = nz(-9, 9), k = nz(-6, 6);
    const ans = `${poly([A, 0, 0, c, 0])} ${k > 0 ? '-' : '+'} ${Math.abs(k)}/x`;
    const tex = R`${poly([A, 0, 0, c, 0])} ${k > 0 ? '-' : '+'} \frac{${Math.abs(k)}}{x}`;
    return { q: R`Find an antiderivative of $f(x) = ${poly([4 * A, 0, 0, c])} ${k < 0 ? '-' : '+'} \frac{${Math.abs(k)}}{x^2}$.`, answer: ans, answerTex: tex, mode: 'anti',
      steps: [R`$\int x^3\,dx = \frac{x^4}{4}$ and $\int x^{-2}\,dx = -x^{-1}$.`, R`$F(x) = ${tex} + C$.`], hint: R`Write $\frac{1}{x^2}$ as $x^{-2}$.` };
  }
  const m = ri(1, 3), k = m * nz(-3, 3), a = nz(-5, 5), km = k / m;
  const ans = `${co(km)}e^(${cf(m)}) ${a > 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}cos(x)`;
  const tex = R`${co(km)}e^{${cf(m)}} ${a > 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}\cos x`;
  return { q: R`Find an antiderivative of $f(x) = ${co(k)}e^{${cf(m)}} ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}\sin x$.`, answer: ans, answerTex: tex, mode: 'anti',
    steps: [R`$\int e^{${cf(m)}}dx = \frac{1}{${m}}e^{${cf(m)}}$ and $\int \sin x\,dx = -\cos x$.`, R`$F(x) = ${tex} + C$.`], hint: R`Divide by the inner coefficient for $e^{mx}$.` };
} },

{ name: 'Definite integrals of polynomials', gen(d) {
  const c3 = d === 3 ? ri(-2, 2) : 0, c2 = d >= 2 ? nz(-3, 3) : 0, c1 = nz(-4, 4), c0 = ri(-5, 5);
  const a = d === 3 ? ri(-2, 0) : 0, b = lv(d, ri(1, 4), ri(1, 3), ri(1, 3));
  const F = x => 3 * c3 * x ** 4 + 4 * c2 * x ** 3 + 6 * c1 * x * x + 12 * c0 * x; // 12·F(x)
  const ans = frac(F(b) - F(a), 12);
  const Ftex = poly([[c3, 4], [c2, 3], [c1, 2], c0, 0]);
  return { q: R`Evaluate $\displaystyle\int_{${a}}^{${b}} \left(${poly([c3, c2, c1, c0])}\right)dx$.`, answer: ans,
    steps: [R`Antiderivative: $F(x) = ${Ftex}$.`, R`$F(${b}) = ${T(frac(F(b), 12))}$ and $F(${a}) = ${T(frac(F(a), 12))}$.`, R`$F(${b}) - F(${a}) = ${T(ans)}$.`],
    hint: R`Find $F$, then compute $F(b) - F(a)$.` };
} },

{ name: 'Area under and between curves', gen(d) {
  const opts = {
    1: [
      () => { const b = ri(1, 6); return { q: R`Find the area under $y = x^2$ from $x = 0$ to $x = ${b}$.`, answer: frac(b ** 3, 3), steps: [R`$\int_0^{${b}} x^2\,dx = \frac{${b}^3}{3} = ${T(frac(b ** 3, 3))}$.`] }; },
      () => { const k = ri(1, 6), b = ri(1, 6); return { q: R`Find the area under $y = ${cf(k)}$ from $x = 0$ to $x = ${b}$.`, answer: frac(k * b * b, 2), steps: [R`$\int_0^{${b}} ${cf(k)}\,dx = \frac{${k}\cdot${b}^2}{2} = ${T(frac(k * b * b, 2))}$.`] }; },
    ],
    2: [
      () => { const m = ri(1, 4); return { q: R`Find the area enclosed by $y = ${m * m} - x^2$ and the $x$-axis.`, answer: frac(4 * m ** 3, 3), steps: [R`The curve meets the axis at $x = \pm${m}$.`, R`$\int_{-${m}}^{${m}} (${m * m} - x^2)\,dx = 2\left(${m ** 3} - \frac{${m ** 3}}{3}\right) = ${T(frac(4 * m ** 3, 3))}$.`] }; },
      () => { const k = ri(1, 6); return { q: R`Find the area enclosed by $y = ${poly([1, -k, 0])}$ and the $x$-axis.`, answer: frac(k ** 3, 6), steps: [R`Roots at $x = 0$ and $x = ${k}$; the curve is below the axis between them.`, R`Area $= \int_0^{${k}} (${k}x - x^2)\,dx = \frac{${k ** 3}}{2} - \frac{${k ** 3}}{3} = ${T(frac(k ** 3, 6))}$.`] }; },
    ],
    3: [
      () => { const k = ri(1, 6); return { q: R`Find the area of the region between $y = x^2$ and $y = ${cf(k)}$.`, answer: frac(k ** 3, 6), steps: [R`They meet where $x^2 = ${cf(k)}$: $x = 0, ${k}$.`, R`Area $= \int_0^{${k}} (${cf(k)} - x^2)\,dx = \frac{${k ** 3}}{2} - \frac{${k ** 3}}{3} = ${T(frac(k ** 3, 6))}$.`] }; },
      () => { const s = ri(1, 4); return { q: R`Find the area under $y = \sqrt{x}$ from $x = 0$ to $x = ${s * s}$.`, answer: frac(2 * s ** 3, 3), steps: [R`$\int_0^{${s * s}} x^{1/2}dx = \frac{2}{3}x^{3/2}\Big|_0^{${s * s}} = \frac{2}{3}\cdot${s ** 3} = ${T(frac(2 * s ** 3, 3))}$.`] }; },
    ],
  };
  const o = pick(opts[d])();
  o.hint = 'Sketch it, find where the curves meet, then integrate top minus bottom.';
  return o;
} },

{ name: 'Integrals of trig, exponential and 1/x', gen(d) {
  const A = ri(1, 5), k = ri(2, 4);
  const opts = {
    1: [
      () => ({ q: R`\int_0^{\pi} ${co(A)}\sin x\,dx`, v: String(2 * A), s: R`$\left[-${co(A)}\cos x\right]_0^{\pi} = ${A} + ${A} = ${2 * A}$.` }),
      () => ({ q: R`\int_0^{\pi/2} ${co(A)}\cos x\,dx`, v: String(A), s: R`$\left[${co(A)}\sin x\right]_0^{\pi/2} = ${A}$.` }),
    ],
    2: [
      () => ({ q: R`\int_0^{\pi/${k}} \sin(${k}x)\,dx`, v: frac(2, k), s: R`$\left[-\frac{1}{${k}}\cos(${k}x)\right]_0^{\pi/${k}} = \frac{1}{${k}} + \frac{1}{${k}} = ${T(frac(2, k))}$.` }),
      () => ({ q: R`\int_0^{\pi/${2 * k}} \cos(${k}x)\,dx`, v: frac(1, k), s: R`$\left[\frac{1}{${k}}\sin(${k}x)\right]_0^{\pi/${2 * k}} = \frac{1}{${k}}$.` }),
      () => { const m = ri(1, 4); return { q: R`\int_1^{e^{${m}}} \frac{${A}}{x}\,dx`, v: String(A * m), s: R`$\left[${co(A)}\ln x\right]_1^{e^{${m}}} = ${A}\cdot ${m} = ${A * m}$.` }; },
    ],
    3: [
      () => { const a = ri(2, 9); return { q: R`\int_0^{\ln ${a}} e^{x}\,dx`, v: String(a - 1), s: R`$\left[e^x\right]_0^{\ln ${a}} = ${a} - 1 = ${a - 1}$.` }; },
      () => { const a = ri(2, 6); return { q: R`\int_0^{\ln ${a}} e^{2x}\,dx`, v: frac(a * a - 1, 2), s: R`$\left[\tfrac12 e^{2x}\right]_0^{\ln ${a}} = \frac{${a * a} - 1}{2} = ${T(frac(a * a - 1, 2))}$.` }; },
      () => ({ q: R`\int_0^{\pi/4} ${co(A)}\sec^2 x\,dx`, v: String(A), s: R`$\left[${co(A)}\tan x\right]_0^{\pi/4} = ${A}$.` }),
    ],
  };
  const o = pick(opts[d])();
  return { q: R`Evaluate $\displaystyle ${o.q}$.`, answer: o.v, steps: [o.s], hint: 'Find an antiderivative, then evaluate at the bounds.' };
} },
];

// ---------- Hard tier: multi-step versions. Each chk() recomputes the answer numerically. ----------
const K = MM.chk, xpow = (n, c) => poly([1, ...Array(n - 1).fill(0), c]); // x^n + c
const HARD = {
'Limit by factoring'() {
  if (Math.random() < 0.5) {
    const a = pick([-2, -1, 1, 2]), [n, m] = MM.shuffle([2, 3, 4, 5]), ans = frac(n * a ** (n - 1), m * a ** (m - 1));
    return { q: R`Evaluate $${lim(a, R`\frac{${xpow(n, -(a ** n))}}{${xpow(m, -(a ** m))}}`)}$.`, answer: ans,
      steps: [R`Both top and bottom vanish at $x = ${a}$, so both have a factor $${poly([1, -a])}$.`, R`$x^k - a^k = (x - a)(x^{k-1} + ax^{k-2} + \cdots + a^{k-1})$, and the second factor equals $ka^{k-1}$ at $x = a$.`, R`Limit $= \frac{${n}(${a})^{${n - 1}}}{${m}(${a})^{${m - 1}}} = ${T(ans)}$.`],
      hint: R`Cancel $x - a$ from both, or think of each as a derivative of $x^k$ at $a$.`, chk: () => K.limit(x => (x ** n - a ** n) / (x ** m - a ** m), a) };
  }
  const s = ri(2, 5), p = nz(-4, 4), k = s * s - p, ans = frac(1, 4 * s * p);
  return { q: R`Evaluate $${lim(p, R`\frac{\sqrt{${poly([1, k])}} - ${s}}{x^2 - ${p * p}}`)}$.`, answer: ans,
    steps: [R`At $x = ${p}$: $\sqrt{${s * s}} - ${s} = 0$ over $0$.`, R`Multiply by the conjugate: $\frac{(${poly([1, k])}) - ${s * s}}{(x^2 - ${p * p})(\sqrt{${poly([1, k])}} + ${s})} = \frac{1}{(${poly([1, p])})(\sqrt{${poly([1, k])}} + ${s})}$.`, R`At $x = ${p}$: $\frac{1}{(${2 * p})(${2 * s})} = ${T(ans)}$.`],
    hint: 'Rationalize the numerator, then factor the difference of squares.', chk: () => K.limit(x => (Math.sqrt(x + k) - s) / (x * x - p * p), p) };
},

"L'Hôpital / standard limits"() {
  const k = ri(1, 3), m = ri(1, 4), kx = cf(k);
  const forms = [
    [R`e^{${kx}} - 1 - ${kx}`, R`${co(m)}x^2`, frac(k * k, 2 * m), R`e^u - 1 - u \approx \frac{u^2}{2}`, x => (Math.expm1(k * x) - k * x) / (m * x * x)],
    [R`${kx} - \sin(${kx})`, R`${co(m)}x^3`, frac(k ** 3, 6 * m), R`u - \sin u \approx \frac{u^3}{6}`, x => (k * x - Math.sin(k * x)) / (m * x ** 3)],
    [R`\tan(${kx}) - ${kx}`, R`${co(m)}x^3`, frac(k ** 3, 3 * m), R`\tan u - u \approx \frac{u^3}{3}`, x => (Math.tan(k * x) - k * x) / (m * x ** 3)],
    [R`1 - \cos(${kx})`, R`x\sin(${cf(m)})`, frac(k * k, 2 * m), R`1 - \cos u \approx \frac{u^2}{2}`, x => (1 - Math.cos(k * x)) / (x * Math.sin(m * x))],
    [R`\ln(1 + ${kx}) - ${kx}`, R`${co(m)}x^2`, frac(-k * k, 2 * m), R`\ln(1 + u) - u \approx -\frac{u^2}{2}`, x => (Math.log1p(k * x) - k * x) / (m * x * x)],
  ];
  const [num, den, ans, approx, f] = pick(forms);
  return { q: R`Evaluate $${lim(0, R`\frac{${num}}{${den}}`)}$.`, answer: ans,
    steps: [R`It is $\frac00$ at $x = 0$; one round of L'Hôpital is not enough, so expand to leading order instead.`, R`Use $${approx}$ with $u = ${kx}$.`, R`Divide by the denominator's leading term and let $x \to 0$: $${T(ans)}$.`],
    hint: R`Apply L'Hôpital two or three times, or use Taylor expansions about $0$.`, chk: () => K.limit(f, 0) };
},

'Limits at infinity'() {
  if (Math.random() < 0.5) {
    const a = ri(1, 3), b = nz(-8, 8), e = nz(-8, 8), c1 = nz(-9, 9), c2 = nz(-9, 9);
    if (b === e) return null;
    const ans = frac(b - e, 2 * a);
    return { q: R`Evaluate $${lim(R`\infty`, R`\left(\sqrt{${poly([a * a, b, c1])}} - \sqrt{${poly([a * a, e, c2])}}\right)`)}$.`, answer: ans,
      steps: [R`Multiply by the conjugate: the numerator becomes $(${poly([a * a, b, c1])}) - (${poly([a * a, e, c2])}) = ${poly([b - e, c1 - c2])}$.`, R`The denominator is about $${a}x + ${a}x = ${2 * a}x$.`, R`Limit $= \frac{${b - e}}{${2 * a}} = ${T(ans)}$.`],
      hint: 'Multiply by the conjugate; only the x-terms survive.', chk: () => K.limit(t => (Math.sqrt(a * a + b * t + c1 * t * t) - Math.sqrt(a * a + e * t + c2 * t * t)) / t, 0) };
  }
  const k = nz(-9, 9), ans = frac(k, 3);
  return { q: R`Evaluate $${lim(R`\infty`, R`\left(\sqrt[3]{${poly([1, k, 0, 0])}} - x\right)`)}$.`, answer: ans,
    steps: [R`Factor out $x$: $x\left(\sqrt[3]{1 + \frac{${k}}{x}} - 1\right)$.`, R`For small $u$, $\sqrt[3]{1 + u} \approx 1 + \frac{u}{3}$, so this is about $x\cdot\frac{${k}}{3x}$.`, R`Limit $= ${T(ans)}$.`],
    hint: R`$\sqrt[3]{1+u} \approx 1 + \frac u3$ for small $u$.`, chk: () => K.limit(t => (Math.cbrt(1 + k * t) - 1) / t, 0) };
},

'Power rule'() {
  if (Math.random() < 0.5) {
    const a = nz(-4, 4), b = nz(-9, 9), s = ri(1, 3), p = s * s, ans = frac(3 * a * s ** 4 - b, 2 * s ** 3);
    return { q: R`If $f(x) = \dfrac{${poly([a, 0, b])}}{\sqrt{x}}$, find $f'(${p})$.`, answer: ans,
      steps: [R`Split: $f(x) = ${co(a)}x^{3/2} ${MM.sg(b, 'x^{-1/2}')}$.`, R`$f'(x) = ${T(frac(3 * a, 2))}x^{1/2} ${b < 0 ? '+' : '-'} ${T(frac(Math.abs(b), 2))}x^{-3/2}$.`, R`At $x = ${p}$ ($\sqrt x = ${s}$): $${T(frac(3 * a, 2))}\cdot ${s} ${b < 0 ? '+' : '-'} \frac{${Math.abs(b)}}{${2 * s ** 3}} = ${T(ans)}$.`],
      hint: 'Divide each term by the root first, then use the power rule.', chk: () => K.deriv(x => (a * x * x + b) / Math.sqrt(x), p) };
  }
  const t = pick([1, 2, 3, -1, -2]), c = nz(-9, 9), ans = frac(4 * t ** 3 + c, 3 * t * t);
  return { q: R`If $f(x) = \sqrt[3]{x}\,(${poly([1, c])})$, find $f'(${t ** 3})$.`, answer: ans,
    steps: [R`$f(x) = x^{4/3} ${MM.sg(c, 'x^{1/3}')}$, so $f'(x) = \frac43x^{1/3} ${c < 0 ? '-' : '+'} \frac{${Math.abs(c)}}{3}x^{-2/3}$.`, R`At $x = ${t ** 3}$: $x^{1/3} = ${t}$, so $f' = \frac{${4 * t}}{3} ${c < 0 ? '-' : '+'} \frac{${Math.abs(c)}}{${3 * t * t}} = ${T(ans)}$.`],
    hint: 'Expand into powers of x first.', chk: () => K.deriv(x => Math.cbrt(x) * (x + c), t ** 3) };
},

'Product rule'() {
  if (Math.random() < 0.5) {
    const cs = [ri(-3, 3), ri(-3, 3), ri(-3, 3), ri(-3, 3)], p = ri(-2, 2), v = cs.map(c => p + c);
    if (v.filter(x => !x).length > 1) return null; // two zero factors would make the answer a trivial 0
    const ans = v.reduce((s, _, i) => s + v.reduce((pr, w, j) => pr * (i === j ? 1 : w), 1), 0);
    return { q: R`If $f(x) = ${cs.map(c => `(${poly([1, c])})`).join('')}$, find $f'(${p})$.`, answer: String(ans),
      steps: [R`For a product of four factors, $f'$ is the sum of four terms, each skipping one factor (each factor has derivative $1$).`, R`At $x = ${p}$ the factors are $${v.join(', ')}$.`, R`Sum of the products of three at a time: $${ans}$.`],
      hint: 'Differentiate one factor at a time and add; plug in before multiplying.', chk: () => K.deriv(x => cs.reduce((pr, c) => pr * (x + c), 1), p) };
  }
  const s = ri(1, 4), k = ri(-5, 5), p = s * s - k, ans = frac(3 * s * s - k, 2 * s);
  return { q: R`If $f(x) = x\sqrt{${poly([1, k])}}$, find $f'(${p})$.`, answer: ans,
    steps: [R`$f'(x) = \sqrt{${poly([1, k])}} + \frac{x}{2\sqrt{${poly([1, k])}}}$.`, R`At $x = ${p}$ the root is $${s}$: $f' = ${s} + \frac{${p}}{${2 * s}} = ${T(ans)}$.`],
    hint: R`Product rule with $(\sqrt u)' = \frac{u'}{2\sqrt u}$.`, chk: () => K.deriv(x => x * Math.sqrt(x + k), p) };
},

'Quotient rule'() {
  if (Math.random() < 0.5) {
    const b = ri(1, 9), a = ri(-9, 9), p = nz(-3, 3);
    if (a === b) return null;
    const ans = frac(2 * p * (b - a), (p * p + b) ** 2);
    return { q: R`If $f(x) = \dfrac{${poly([1, 0, a])}}{${poly([1, 0, b])}}$, find $f'(${p})$.`, answer: ans,
      steps: [R`$f'(x) = \frac{2x(${poly([1, 0, b])}) - 2x(${poly([1, 0, a])})}{(${poly([1, 0, b])})^2} = \frac{${2 * (b - a)}x}{(${poly([1, 0, b])})^2}$.`, R`At $x = ${p}$: $\frac{${2 * (b - a) * p}}{${(p * p + b) ** 2}} = ${T(ans)}$.`],
      hint: 'The x² terms cancel in the numerator of the quotient rule.', chk: () => K.deriv(x => (x * x + a) / (x * x + b), p) };
  }
  const c = ri(1, 9), s = ri(1, 3), ans = frac(c - s * s, 2 * s * (s * s + c) ** 2);
  return { q: R`If $f(x) = \dfrac{\sqrt{x}}{${poly([1, c])}}$, find $f'(${s * s})$.`, answer: ans,
    steps: [R`$f'(x) = \frac{\frac{1}{2\sqrt x}(${poly([1, c])}) - \sqrt x}{(${poly([1, c])})^2} = \frac{${c} - x}{2\sqrt x\,(${poly([1, c])})^2}$.`, R`At $x = ${s * s}$: $\frac{${c - s * s}}{${2 * s}\cdot ${(s * s + c) ** 2}} = ${T(ans)}$.`],
    hint: 'Quotient rule, then multiply top and bottom by 2√x.', chk: () => K.deriv(x => Math.sqrt(x) / (x + c), s * s) };
},

'Chain rule'() {
  const kind = ri(0, 3);
  if (kind === 0) {
    const n = ri(2, 4), s = ri(1, 3), ans = frac(n * (1 + s) ** (n - 1), 2 * s);
    return { q: R`If $f(x) = \left(1 + \sqrt{x}\right)^{${n}}$, find $f'(${s * s})$.`, answer: ans,
      steps: [R`$f'(x) = ${n}(1 + \sqrt x)^{${n - 1}}\cdot\frac{1}{2\sqrt x}$.`, R`At $x = ${s * s}$: $${n}\cdot${1 + s}^{${n - 1}}\cdot\frac{1}{${2 * s}} = ${T(ans)}$.`], hint: 'Outside derivative times inside derivative.', chk: () => K.deriv(x => (1 + Math.sqrt(x)) ** n, s * s) };
  }
  if (kind === 1) {
    const p = ri(1, 3), s = ri(1, 6), c = s * s - p ** 3, ans = frac(3 * p * p, 2 * s);
    return { q: R`If $f(x) = \sqrt{${xpow(3, c)}}$, find $f'(${p})$.`, answer: ans,
      steps: [R`$f'(x) = \frac{3x^2}{2\sqrt{${xpow(3, c)}}}$.`, R`At $x = ${p}$ the root is $\sqrt{${s * s}} = ${s}$: $f' = \frac{${3 * p * p}}{${2 * s}} = ${T(ans)}$.`], hint: R`$(\sqrt u)' = \frac{u'}{2\sqrt u}$.`, chk: () => K.deriv(x => Math.sqrt(x ** 3 + c), p) };
  }
  if (kind === 2) {
    const n = pick([3, 4, 6]), sin = Math.random() < 0.5, x0 = Math.PI / n;
    const ans = nice(sin ? 3 * Math.sin(x0) ** 2 * Math.cos(x0) : -3 * Math.cos(x0) ** 2 * Math.sin(x0));
    return { q: R`If $f(x) = ${sin ? R`\sin^3 x` : R`\cos^3 x`}$, find $f'\!\left(${T(pim(1, n))}\right)$.`, answer: ans,
      steps: [sin ? R`$f'(x) = 3\sin^2 x\cos x$.` : R`$f'(x) = -3\cos^2 x\sin x$.`, R`At $x = ${T(pim(1, n))}$: $${T(ans)}$.`], hint: 'Power of a function: bring down the power, then multiply by the inside derivative.',
      chk: () => K.deriv(x => (sin ? Math.sin(x) : Math.cos(x)) ** 3, x0) };
  }
  const k = nz(-5, 5), m = ri(1, 3), ans = k + 2 * m * k;
  return { q: R`If $f(x) = e^{${poly([1, -k, 0])}} ${MM.sg(m, 'x^2')}$, find $f'(${k})$.`, answer: String(ans),
    steps: [R`$f'(x) = (${poly([2, -k])})e^{${poly([1, -k, 0])}} + ${2 * m}x$.`, R`At $x = ${k}$ the exponent is $0$, so $e^0 = 1$: $f'(${k}) = ${k} + ${2 * m * k} = ${ans}$.`],
    hint: R`$(e^u)' = u'e^u$; notice where the exponent is $0$.`, chk: () => K.deriv(x => Math.exp(x * x - k * x) + m * x * x, k) };
},

'Trig, exponential and log derivatives'() {
  const kind = ri(0, 3), n = pick([3, 4, 6]), x0 = Math.PI / n, xT = T(pim(1, n));
  const F = [
    [R`\tan^2 x`, R`2\tan x\sec^2 x`, x => Math.tan(x) ** 2, 2 * Math.tan(x0) / Math.cos(x0) ** 2],
    [R`\ln(\sec x + \tan x)`, R`\frac{\sec x\tan x + \sec^2 x}{\sec x + \tan x} = \sec x`, x => Math.log(1 / Math.cos(x) + Math.tan(x)), 1 / Math.cos(x0)],
    [R`\ln\!\left(\frac{1 + \sin x}{1 - \sin x}\right)`, R`\frac{\cos x}{1 + \sin x} + \frac{\cos x}{1 - \sin x} = \frac{2}{\cos x}`, x => Math.log((1 + Math.sin(x)) / (1 - Math.sin(x))), 2 / Math.cos(x0)],
    [R`\frac{\sin x}{1 + \cos x}`, R`\frac{\cos x(1 + \cos x) + \sin^2 x}{(1 + \cos x)^2} = \frac{1}{1 + \cos x}`, x => Math.sin(x) / (1 + Math.cos(x)), 1 / (1 + Math.cos(x0))],
  ][kind];
  const ans = nice(F[3]);
  if (!ans) return null;
  return { q: R`If $f(x) = ${F[0]}$, find $f'\!\left(${xT}\right)$.`, answer: ans,
    steps: [R`$f'(x) = ${F[1]}$.`, R`At $x = ${xT}$: $${T(ans)}$.`], hint: 'Differentiate, then simplify with identities before substituting.', chk: () => K.deriv(F[2], x0) };
},

'Tangent lines'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const b = ri(-4, 4), c = ri(-6, 6), e = ri(-9, 9), p = ri(-3, 3), other = -b - 2 * p;
    if (other === p) return null;
    const f = x => x ** 3 + b * x * x + c * x + e;
    return { q: R`The tangent to $y = ${poly([1, b, c, e])}$ at $x = ${p}$ meets the curve again. At what $x$?`, answer: String(other),
      steps: [R`Curve minus tangent is a cubic with a double root at $x = ${p}$: $(x - ${par0(p)})^2(x - r)$.`, R`Its roots sum to $-${par0(b)}$ (Vieta), so $2(${p}) + r = ${-b}$.`, R`$r = ${other}$.`],
      hint: 'The tangent point is a double root of curve minus tangent; use the sum of roots.',
      chk: () => { const m = K.deriv(f, p), tl = x => f(p) + m * (x - p); return K.roots(x => f(x) - tl(x), -40, 40).filter(x => Math.abs(x - p) > 1e-3)[0]; } };
  }
  if (kind === 1) {
    const k = nz(-9, 9), p = nz(-4, 4);
    return { q: R`The tangent to $y = \dfrac{${k}}{x}$ at $x = ${p}$ forms a triangle with the coordinate axes. Find its area.`, answer: String(2 * Math.abs(k)),
      steps: [R`Slope $-\frac{${k}}{${p * p}}$; the tangent is $y = -\frac{${k}}{${p * p}}x + \frac{${2 * k}}{${p}}$.`, R`Intercepts: $x = ${2 * p}$ and $y = ${T(frac(2 * k, p))}$.`, R`Area $= \frac12\cdot${Math.abs(2 * p)}\cdot${T(frac(Math.abs(2 * k), Math.abs(p)))} = ${2 * Math.abs(k)}$ (the same for every tangent point!).`],
      hint: 'Find both intercepts of the tangent line.',
      chk: () => { const f = x => k / x, m = K.deriv(f, p), yi = f(p) - m * p, xi = -yi / m; return Math.abs(xi * yi) / 2; } };
  }
  const a = nz(-2, 2), b = ri(-5, 5), c = ri(-9, 9), p = ri(-3, 3), m = 2 * a * p + b, y0 = a * p * p + b * p + c;
  if (!m) return null;
  const ans = frac(y0 * m + p, m);
  return { q: R`Find the $y$-intercept of the normal line to $y = ${poly([a, b, c])}$ at $x = ${p}$.`, answer: ans,
    steps: [R`Tangent slope $${m}$, so the normal slope is $${T(frac(-1, m))}$. Point $(${p}, ${y0})$.`, R`$y = ${y0} ${T(frac(-1, m)).startsWith('-') ? '' : '+'}${T(frac(-1, m))}(x - ${par0(p)})$; at $x = 0$: $y = ${y0} + ${T(frac(p, m))} = ${T(ans)}$.`],
    hint: 'The normal is perpendicular to the tangent: slope −1/m.', chk: () => { const f = x => a * x * x + b * x + c; return f(p) + p / K.deriv(f, p); } };
},

'Critical points'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const h = ri(-3, 3), m = ri(1, 3), k = ri(-9, 9), sum = Math.random() < 0.5, cs = [1, -3 * h, 3 * h * h - 3 * m * m, -(h ** 3) + 3 * m * m * h + k];
    const f = x => ((cs[0] * x + cs[1]) * x + cs[2]) * x + cs[3];
    return { q: R`Find the ${sum ? 'sum' : 'difference (max minus min)'} of the local maximum and local minimum values of $f(x) = ${poly(cs)}$.`, answer: String(sum ? 2 * k : 4 * m ** 3),
      steps: [R`$f'(x) = 3x^2 ${MM.sg(-6 * h, 'x')} ${MM.sg(3 * h * h - 3 * m * m)} = 3(x - ${par0(h)})^2 - ${3 * m * m}$, zero at $x = ${h} \pm ${m}$.`.replace(' + 0x', '').replace(' + 0 ', ' '), R`A cubic is symmetric about its inflection point $x = ${h}$, where $f(${h}) = ${k}$; the extremes are $${k} \pm ${2 * m ** 3}$.`, R`${sum ? 'Sum' : 'Difference'}: $${sum ? 2 * k : 4 * m ** 3}$.`],
      hint: 'A cubic is point-symmetric about its inflection point.',
      chk: () => { const v = K.roots(x => 3 * x * x + 2 * cs[1] * x + cs[2], -20, 20).map(f); return sum ? v[0] + v[1] : Math.abs(v[0] - v[1]); } };
  }
  if (kind === 1) {
    const a = ri(2, 9);
    return { q: R`Find the local maximum value of $f(x) = x + \dfrac{${a * a}}{x}$.`, answer: String(-2 * a),
      steps: [R`$f'(x) = 1 - \frac{${a * a}}{x^2} = 0$ at $x = \pm ${a}$.`, R`$f'$ goes $+$ to $-$ at $x = -${a}$ (the local max), $-$ to $+$ at $x = ${a}$.`, R`$f(-${a}) = -${a} - ${a} = ${-2 * a}$ (smaller than the local min $${2 * a}$!).`],
      hint: 'Check the negative critical point too.', chk: () => K.maxOn(x => x + a * a / x, -60, -0.05) };
  }
  const a = ri(1, 3), c = ri(-20, 20);
  return { q: R`Find the minimum value of $f(x) = ${poly([1, 0, -2 * a * a, 0, c])}$.`, answer: String(c - a ** 4),
    steps: [R`$f'(x) = 4x^3 - ${4 * a * a}x = 4x(x - ${a})(x + ${a})$.`, R`Minima at $x = \pm${a}$: $f(${a}) = ${a ** 4} - ${2 * a ** 4} ${MM.sg(c)} = ${c - a ** 4}$.`.replace(' + 0 =', ' ='), R`(Or: $f = (x^2 - ${a * a})^2 ${MM.sg(c - a ** 4)}$.)`],
    hint: R`Complete the square in $x^2$.`, chk: () => K.minOn(x => x ** 4 - 2 * a * a * x * x + c, -10, 10) };
},

'Optimization'() {
  const kind = ri(0, 3);
  if (kind === 0) { const k = ri(1, 4), ans = rad(4 * k ** 3, 3, 9); return { q: R`A rectangle has its base on the $x$-axis and its top corners on $y = ${k * k} - x^2$. Find its largest possible area.`, answer: ans,
    steps: [R`Corners $(\pm x, ${k * k} - x^2)$: $A = 2x(${k * k} - x^2)$.`, R`$A' = ${2 * k * k} - 6x^2 = 0$ gives $x = \frac{${k}}{\sqrt3}$.`, R`$A = \frac{${2 * k}}{\sqrt3}\cdot\frac{${2 * k * k}}{3} = ${T(ans)}$.`], hint: 'Area as a function of the half-width x.', chk: () => K.maxOn(x => 2 * x * (k * k - x * x), 0, k) }; }
  if (kind === 1) { const a = ri(1, 10), ans = rad(1, 4 * a - 1, 2); return { q: R`Find the shortest distance from $(${a}, 0)$ to the curve $y = \sqrt{x}$.`, answer: ans,
    steps: [R`$D^2 = (x - ${a})^2 + x$; minimize this instead.`, R`Derivative $2(x - ${a}) + 1 = 0$ gives $x = ${T(frac(2 * a - 1, 2))}$.`, R`$D^2 = \frac14 + ${T(frac(2 * a - 1, 2))} = ${T(frac(4 * a - 1, 4))}$, so $D = ${T(ans)}$.`], hint: 'Minimize the squared distance.', chk: () => Math.sqrt(K.minOn(x => (x - a) ** 2 + x, 0, a + 5)) }; }
  if (kind === 2) { const t = ri(1, 5), V = 4 * t ** 3; return { q: R`An open-top box with a square base must hold $${V}$ cm³. What is the least possible surface area, in cm²?`, answer: String(12 * t * t),
    steps: [R`Base $s$, height $\frac{${V}}{s^2}$: $S = s^2 + \frac{${4 * V}}{s}$.`, R`$S' = 2s - \frac{${4 * V}}{s^2} = 0$ gives $s^3 = ${2 * V}$, $s = ${2 * t}$.`, R`$S = ${4 * t * t} + ${8 * t * t} = ${12 * t * t}$.`], hint: 'Eliminate the height using the volume.', chk: () => K.minOn(s => s * s + 4 * V / s, 0.5, 60) }; }
  const [A, B] = MM.shuffle(pick([[3, 4], [5, 12], [8, 15], [6, 8]])), c = ri(2, 20) * pick([-1, 1]), ans = frac(c * c, A * A + B * B);
  return { q: R`Find the smallest value of $x^2 + y^2$ if $${A}x + ${B}y = ${c}$.`, answer: ans,
    steps: [R`$x^2 + y^2$ is the squared distance from the origin to a point on the line.`, R`Distance from the origin to the line: $\frac{|${c}|}{\sqrt{${A * A} + ${B * B}}} = \frac{${Math.abs(c)}}{${Math.sqrt(A * A + B * B)}}$.`, R`Square it: $${T(ans)}$.`], hint: 'Interpret x² + y² geometrically.', chk: () => K.minOn(x => x * x + ((c - A * x) / B) ** 2, -20, 20) };
},

'Antiderivatives'() {
  const kind = ri(0, 4);
  if (kind === 0) {
    const a = nz(-4, 4), ans = `x^3/3 ${2 * a < 0 ? '-' : '+'} ${Math.abs(2 * a)}x - ${a * a}/x`, tex = R`\frac{x^3}{3} ${2 * a < 0 ? '-' : '+'} ${Math.abs(2 * a)}x - \frac{${a * a}}{x}`;
    return { q: R`Find an antiderivative of $f(x) = \dfrac{(${poly([1, 0, a])})^2}{x^2}$.`, answer: ans, answerTex: tex, mode: 'anti',
      steps: [R`Expand and divide: $f(x) = x^2 ${MM.sg(2 * a)} + ${a * a}x^{-2}$.`, R`$F(x) = ${tex} + C$.`], hint: 'Expand the square, divide each term by x², then integrate.', chk: () => x => (x * x + a) ** 2 / (x * x) };
  }
  if (kind === 1) {
    const k = nz(-6, 6), h = frac(k, 2);
    return { q: R`Find an antiderivative of $f(x) = ${co(k)}xe^{x^2}$.`, answer: `(${h})e^(x^2)`, answerTex: R`${T(h) === '1' ? '' : T(h) === '-1' ? '-' : T(h)}e^{x^2}`, mode: 'anti',
      steps: [R`Substitute $u = x^2$, $du = 2x\,dx$: $\int ${co(k)}xe^{x^2}dx = ${T(h)}\int e^u\,du$.`, R`$F(x) = ${T(h)}e^{x^2} + C$.`], hint: R`Spot $u = x^2$: its derivative $2x$ is already there.`, chk: () => x => k * x * Math.exp(x * x) };
  }
  if (kind === 2) {
    const a = nz(-6, 6), h = frac(a, 2);
    return { q: R`Find an antiderivative of $f(x) = ${co(a)}\tan x\sec^2 x$.`, answer: `(${h})tan(x)^2`, answerTex: R`${T(h)}\tan^2 x`, mode: 'anti',
      steps: [R`Substitute $u = \tan x$, $du = \sec^2 x\,dx$: $\int ${co(a)}u\,du = ${T(h)}u^2$.`, R`$F(x) = ${T(h)}\tan^2 x + C$.`], hint: R`$\sec^2 x$ is the derivative of $\tan x$.`, chk: () => x => a * Math.tan(x) / Math.cos(x) ** 2 };
  }
  if (kind === 3) {
    const c = nz(-6, 6), a = ri(1, 9), h = frac(c, 2);
    return { q: R`Find an antiderivative of $f(x) = \dfrac{${co(c)}x}{${poly([1, 0, a])}}$.`, answer: `(${h})ln(x^2 + ${a})`, answerTex: R`${T(h)}\ln(${poly([1, 0, a])})`, mode: 'anti',
      steps: [R`Substitute $u = ${poly([1, 0, a])}$, $du = 2x\,dx$: $${T(h)}\int\frac{du}{u}$.`, R`$F(x) = ${T(h)}\ln(${poly([1, 0, a])}) + C$.`], hint: R`The numerator is a multiple of the derivative of the denominator.`, chk: () => x => c * x / (x * x + a) };
  }
  const k = nz(-3, 3), q = frac(Math.abs(4 * k), 3);
  return { q: R`Find an antiderivative of $f(x) = \left(\sqrt{x} ${k < 0 ? '-' : '+'} ${Math.abs(k)}\right)^2$.`, answer: `x^2/2 ${k < 0 ? '-' : '+'} (${q})x^(3/2) + ${k * k}x`,
    answerTex: R`\frac{x^2}{2} ${k < 0 ? '-' : '+'} ${T(q)}x^{3/2} + ${k * k}x`, mode: 'anti',
    steps: [R`Expand: $x ${MM.sg(2 * k)}x^{1/2} + ${k * k}$.`, R`$F(x) = \frac{x^2}{2} ${k < 0 ? '-' : '+'} ${T(q)}x^{3/2} + ${k * k}x + C$.`], hint: 'Expand first; never integrate a square directly.', chk: () => x => (Math.sqrt(x) + k) ** 2 };
},

'Definite integrals of polynomials'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const c = ri(1, 3), b = c + ri(1, 3), ans = frac(4 * c ** 3 + b ** 3 - 3 * c * c * b, 3), f = x => Math.abs(x * x - c * c);
    return { q: R`Evaluate $\displaystyle\int_0^{${b}} \left|x^2 - ${c * c}\right|dx$.`, answer: ans,
      steps: [R`Split at $x = ${c}$ where the sign changes.`, R`$\int_0^{${c}} (${c * c} - x^2)dx = ${T(frac(2 * c ** 3, 3))}$ and $\int_{${c}}^{${b}} (x^2 - ${c * c})dx = ${T(frac(b ** 3 - 3 * c * c * b + 2 * c ** 3, 3))}$.`, R`Total: $${T(ans)}$.`],
      hint: 'Split the integral where the inside changes sign.', chk: () => K.simpson(f, 0, c) + K.simpson(f, c, b) };
  }
  if (kind === 1) {
    const a = ri(1, 3), c5 = nz(-9, 9), c3 = nz(-9, 9), c1 = nz(-9, 9), q = nz(-6, 6), r = ri(-9, 9), ans = frac(2 * q * a ** 3 + 6 * r * a, 3);
    return { q: R`Evaluate $\displaystyle\int_{-${a}}^{${a}} \left(${poly([c5, 0, c3, q, c1, r])}\right)dx$.`, answer: ans,
      steps: [R`On a symmetric interval the odd powers integrate to $0$.`, R`Left: $\int_{-${a}}^{${a}} (${poly([q, 0, r])})dx = 2\left(\frac{${q}\cdot${a ** 3}}{3} ${MM.sg(r * a)}\right)$.`.replace(' + 0\\right', '\\right'), R`$= ${T(ans)}$.`],
      hint: 'Odd functions vanish on [−a, a].', chk: () => K.simpson(x => c5 * x ** 5 + c3 * x ** 3 + q * x * x + c1 * x + r, -a, a) };
  }
  const a = ri(0, 2), b = a + ri(1, 3), c = pick([-3, -2, -1, 4, 5, 6].filter(v => v < a || v > b)), F6 = x => 2 * x ** 3 + 3 * c * x * x + 6 * c * c * x, ans = frac(F6(b) - F6(a), 6);
  return { q: R`Evaluate $\displaystyle\int_{${a}}^{${b}} \frac{${xpow(3, -(c ** 3))}}{${poly([1, -c])}}\,dx$.`, answer: ans,
    steps: [R`Factor: $${xpow(3, -(c ** 3))} = (${poly([1, -c])})(${poly([1, c, c * c])})$, so the integrand is $${poly([1, c, c * c])}$.`, R`Antiderivative $\frac{x^3}{3} ${MM.sg(c, R`\frac{x^2}{2}`)} ${MM.sg(c * c, 'x')}$.`.replace(R`- 1\frac`, R`-\frac`).replace(R`+ 1\frac`, R`+\frac`), R`Evaluate from $${a}$ to $${b}$: $${T(ans)}$.`],
    hint: 'Difference of cubes, then integrate the quadratic.', chk: () => K.simpson(x => (x ** 3 - c ** 3) / (x - c), a, b) };
},

'Area under and between curves'() {
  const kind = ri(0, 3);
  if (kind === 0) { const r = ri(-3, 2), s = r + ri(1, 4), ans = frac((s - r) ** 3, 6); return { q: R`Find the area enclosed by $y = x^2$ and $y = ${poly([r + s, -r * s])}$.`, answer: ans,
    steps: [R`They meet where $x^2 - ${par0(r + s)}x + ${par0(r * s)} = 0$: $x = ${r}, ${s}$.`, R`Area $= \int_{${r}}^{${s}} (x - ${par0(r)})(${s} - x)\,dx = \frac{(${s} - ${par0(r)})^3}{6} = ${T(ans)}$.`], hint: R`For a parabola and a chord: area $= \frac{|a|(\beta - \alpha)^3}{6}$.`, chk: () => K.simpson(x => Math.abs((r + s) * x - r * s - x * x), r, s) }; }
  if (kind === 1) { const k = ri(1, 3), f = x => Math.abs(x ** 3 - k * k * x); return { q: R`Find the total area enclosed between $y = x^3$ and $y = ${cf(k * k)}$.`, answer: frac(k ** 4, 2),
    steps: [R`They meet at $x = 0, \pm${k}$; by symmetry take twice the right lobe.`, R`$2\int_0^{${k}} (${cf(k * k)} - x^3)dx = 2\left(\frac{${k ** 4}}{2} - \frac{${k ** 4}}{4}\right) = ${T(frac(k ** 4, 2))}$.`], hint: 'Two lobes; use symmetry.', chk: () => K.simpson(f, -k, 0) + K.simpson(f, 0, k) }; }
  if (kind === 2) { const m = ri(1, 3); return { q: R`Find the area enclosed by $y = x^2$ and $y = ${2 * m * m} - x^2$.`, answer: frac(8 * m ** 3, 3),
    steps: [R`They meet where $2x^2 = ${2 * m * m}$: $x = \pm${m}$.`, R`$\int_{-${m}}^{${m}} (${2 * m * m} - 2x^2)dx = ${4 * m ** 3} - \frac{${4 * m ** 3}}{3} = ${T(frac(8 * m ** 3, 3))}$.`], hint: 'Top minus bottom between the intersections.', chk: () => K.simpson(x => 2 * m * m - 2 * x * x, -m, m) }; }
  const k = ri(1, 4);
  return { q: R`Find the area enclosed by $y = \sqrt{x}$ and $y = ${k === 1 ? 'x' : R`\frac{x}{${k}}`}$.`, answer: frac(k ** 3, 6),
    steps: [R`They meet where $\sqrt x = \frac{x}{${k}}$: $x = 0, ${k * k}$.`, R`$\int_0^{${k * k}} \left(\sqrt x - \frac{x}{${k}}\right)dx = \frac23\cdot${k ** 3} - \frac{${k ** 4}}{${2 * k}} = ${T(frac(k ** 3, 6))}$.`], hint: 'Find the intersections first.', chk: () => K.simpson(x => Math.sqrt(x) - x / k, 0, k * k) };
},

'Integrals of trig, exponential and 1/x'() {
  const kind = ri(0, 4);
  if (kind === 0) { const n = ri(2, 5); return { q: R`Evaluate $\displaystyle\int_0^{\pi/2} \sin x\cos^{${n}} x\,dx$.`, answer: frac(1, n + 1),
    steps: [R`Let $u = \cos x$, $du = -\sin x\,dx$; $x: 0 \to \frac\pi2$ means $u: 1 \to 0$.`, R`$\int_0^1 u^{${n}}du = \frac{1}{${n + 1}}$.`], hint: 'Substitute u = cos x.', chk: () => K.simpson(x => Math.sin(x) * Math.cos(x) ** n, 0, Math.PI / 2) }; }
  if (kind === 1) { const n = ri(1, 2), m = ri(1, 3), ans = frac(m ** (n + 1), n + 1); return { q: R`Evaluate $\displaystyle\int_1^{e^{${m}}} \frac{${n === 1 ? R`\ln x` : R`(\ln x)^{${n}}`}}{x}\,dx$.`, answer: ans,
    steps: [R`Let $u = \ln x$, $du = \frac{dx}{x}$; $u$ runs from $0$ to $${m}$.`, R`$\int_0^{${m}} u^{${n}}du = \frac{${m}^{${n + 1}}}{${n + 1}} = ${T(ans)}$.`], hint: R`Substitute $u = \ln x$.`, chk: () => K.simpson(x => Math.log(x) ** n / x, 1, Math.exp(m)) }; }
  if (kind === 2) { const A = ri(1, 6); return { q: R`Evaluate $\displaystyle\int_0^{\pi/2} ${co(A)}\sin^2 x\,dx$.`, answer: pim(A, 4),
    steps: [R`$\sin^2 x = \frac{1 - \cos 2x}{2}$.`, R`$${A}\left[\frac x2 - \frac{\sin 2x}{4}\right]_0^{\pi/2} = ${A}\cdot\frac{\pi}{4} = ${T(pim(A, 4))}$.`], hint: 'Use the double angle identity to remove the square.', chk: () => K.simpson(x => A * Math.sin(x) ** 2, 0, Math.PI / 2) }; }
  if (kind === 3) { const k = ri(2, 6), fn = pick(['sin', 'cos']); return { q: R`Evaluate $\displaystyle\int_0^{\pi} \left|${'\\' + fn}(${k}x)\right|dx$.`, answer: '2',
    steps: [R`On $[0, \pi]$, $${k}x$ covers $${k}$ half-periods, each contributing the same area.`, R`One hump: $\int_0^{\pi/${k}} \sin(${k}x)\,dx = \frac{2}{${k}}$.`, R`Total: $${k}\cdot\frac{2}{${k}} = 2$.`], hint: 'Count humps; each has the same area.', chk: () => K.simpson(x => Math.abs(Math[fn](k * x)), 0, Math.PI, 60000) }; }
  const k = ri(1, 6), n = pick([3, 4]), ans = n === 3 ? String(k) : `-${k}+${co(k)}√2`;
  return { q: R`Evaluate $\displaystyle\int_0^{\pi/${n}} ${co(k)}\sec x\tan x\,dx$.`, answer: ans,
    steps: [R`$\frac{d}{dx}\sec x = \sec x\tan x$.`, R`$${k}\left[\sec x\right]_0^{\pi/${n}} = ${k}(${T(nice(1 / Math.cos(Math.PI / n)))} - 1) = ${T(ans)}$.`], hint: R`Recognize the derivative of $\sec x$.`, chk: () => K.simpson(x => k * Math.tan(x) / Math.cos(x), 0, Math.PI / n) };
},
};
const par0 = n => n < 0 ? `(${n})` : String(n);
for (const t of templates) t.hard = HARD[t.name];

MM.gens.calc = { name: 'Calculus', templates };
})();
