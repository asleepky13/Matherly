// gen-calculus.js: calculus question templates. Each gen(d) returns {q, answer, steps, hint, mode?} or null to retry.
(function () {
'use strict';
const MM = globalThis.MM;
const { ri, pick, nz, lv, frac, nice, cf, poly, T } = MM;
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

MM.gens.calc = { name: 'Calculus', templates };
})();
