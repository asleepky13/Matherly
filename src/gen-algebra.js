// gen-algebra.js: algebra question templates.
(function () {
'use strict';
const MM = globalThis.MM;
const { ri, pick, nz, lv, frac, gcd, poly, T, sg } = MM;
const R = String.raw;
const par = n => n < 0 ? `(${n})` : String(n);
const pow = (b, e) => e < 0 ? R`\frac{1}{${b ** -e}}` : String(b ** e);

const templates = [
{ name: 'Exponent laws', gen(d) {
  if (d === 1) {
    const b = pick([2, 3]), e = ri(0, b === 2 ? 6 : 4), m = ri(2, 7), n = ri(1, 6), k = m + n - e;
    if (k < 1) return null;
    return { q: R`Evaluate $\dfrac{${b}^{${m}}\cdot ${b}^{${n}}}{${b}^{${k}}}$.`, answer: String(b ** e),
      steps: [R`Add exponents on top, subtract the bottom: $${b}^{${m}+${n}-${k}} = ${b}^{${e}}$.`, R`$${b}^{${e}} = ${b ** e}$.`], hint: R`$a^m a^n = a^{m+n}$ and $\frac{a^m}{a^k} = a^{m-k}$.` };
  }
  const [r, q] = pick([[2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3]]);
  const N = r ** q, p = ri(1, q + 1);
  if (p % q === 0 || r ** p > 1000) return null;
  const neg = d === 3, ex = frac(neg ? -p : p, q), ans = neg ? frac(1, r ** p) : String(r ** p);
  return { q: R`Evaluate $${N}^{${T(ex)}}$.`, answer: ans,
    steps: [R`$${N} = ${r}^{${q}}$, so $${N}^{${T(ex)}} = ${r}^{${q}\cdot(${T(ex)})} = ${r}^{${neg ? -p : p}}$.`, R`$= ${T(ans)}$.`], hint: R`Write the base as a perfect power first; $a^{p/q} = (\sqrt[q]{a})^p$.` };
} },

{ name: 'Log laws', gen(d) {
  if (d === 1) {
    const r = pick([2, 3, 5, 10]), j = ri(-2, r === 2 ? 7 : 3);
    return { q: R`Evaluate $\log_{${r}} ${pow(r, j)}$.`, answer: String(j),
      steps: [R`$${pow(r, j)} = ${r}^{${j}}$, so the log is $${j}$.`], hint: R`$\log_b b^k = k$.` };
  }
  if (d === 2) {
    if (Math.random() < 0.5) {
      const b = pick([6, 10, 12, 15]), k = ri(1, 2), N = b ** k;
      const divs = []; for (let i = 2; i < N; i++) if (N % i === 0) divs.push(i);
      const x = pick(divs);
      return { q: R`Evaluate $\log_{${b}} ${x} + \log_{${b}} ${N / x}$.`, answer: String(k),
        steps: [R`$\log_b x + \log_b y = \log_b(xy) = \log_{${b}} ${N}$.`, R`$${N} = ${b}^{${k}}$, so the answer is $${k}$.`], hint: R`$\log_b x + \log_b y = \log_b(xy)$.` };
    }
    const r = pick([2, 3]), i = ri(2, 4), j = ri(-3, 6);
    if (j === 0 || r ** Math.abs(j) > 729 || r ** i > 81) return null;
    const ans = frac(j, i);
    return { q: R`Evaluate $\log_{${r ** i}} ${pow(r, j)}$.`, answer: ans,
      steps: [R`$\log_{${r ** i}} ${pow(r, j)} = \frac{\log_{${r}} ${pow(r, j)}}{\log_{${r}} ${r ** i}} = \frac{${j}}{${i}}$.`, R`$= ${T(ans)}$.`], hint: R`Write both as powers of $${r}$.` };
  }
  if (Math.random() < 0.5) {
    const a = pick([2, 3, 5]), c = pick([3, 5, 7, 11].filter(v => v !== a)), k = ri(2, a === 2 ? 6 : 3);
    return { q: R`Evaluate $\log_{${a}} ${c}\cdot\log_{${c}} ${a ** k}$.`, answer: String(k),
      steps: [R`Change of base: $\frac{\ln ${c}}{\ln ${a}}\cdot\frac{\ln ${a ** k}}{\ln ${c}} = \frac{\ln ${a ** k}}{\ln ${a}}$.`, R`$= \log_{${a}} ${a ** k} = ${k}$.`], hint: R`$\log_a b\cdot\log_b c = \log_a c$.` };
  }
  const r = pick([2, 3]), m = ri(2, 9), n = ri(1, 3);
  return { q: R`Evaluate $${r * r}^{\log_{${r}} ${m}} + ${r}^{\log_{${r}} ${m} + ${n}}$.`, answer: String(m * m + m * r ** n),
    steps: [R`$${r * r}^{\log_{${r}} ${m}} = (${r}^{\log_{${r}} ${m}})^2 = ${m}^2 = ${m * m}$.`, R`$${r}^{\log_{${r}} ${m} + ${n}} = ${m}\cdot ${r}^{${n}} = ${m * r ** n}$.`, R`Sum: $${m * m + m * r ** n}$.`], hint: R`$b^{\log_b m} = m$.` };
} },

{ name: 'Exponential equations', gen(d) {
  if (d === 1) {
    const b = pick([2, 3, 5]), k = ri(1, b === 2 ? 7 : 4), c = nz(-3, 3);
    return { q: R`Solve $${b}^{${poly([1, c])}} = ${b ** k}$.`, answer: String(k - c),
      steps: [R`$${b ** k} = ${b}^{${k}}$, so $${poly([1, c])} = ${k}$.`, R`$x = ${k - c}$.`], hint: 'Write both sides with the same base.' };
  }
  if (d === 2) {
    const r = pick([2, 3]), [i, j] = pick(r === 2 ? [[1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1], [2, 4], [4, 2], [3, 4], [4, 3]] : [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]);
    const c = nz(-3, 3), ans = frac(j * c, i - j);
    return { q: R`Solve $${r ** i}^{x} = ${r ** j}^{${poly([1, c])}}$.`, answer: ans,
      steps: [R`Base $${r}$: $${r}^{${i}x} = ${r}^{${j}(${poly([1, c])})}$.`, R`$${i}x = ${j}x ${sg(j * c)}$, so $${i - j}x = ${j * c}$.`, R`$x = ${T(ans)}$.`], hint: R`Write both bases as powers of $${r}$.` };
  }
  const b = pick([2, 3]), m = ri(0, b === 2 ? 2 : 1), n = ri(m + 1, b === 2 ? 3 : 2), p = b ** m, q = b ** n;
  return { q: R`Solve $${b * b}^{x} - ${p + q}\cdot ${b}^{x} + ${p * q} = 0$. Give all solutions.`, answer: `${m}, ${n}`,
    steps: [R`Let $u = ${b}^x$; then $${b * b}^x = u^2$ and $u^2 - ${p + q}u + ${p * q} = 0$.`, R`$(u - ${p})(u - ${q}) = 0$, so $${b}^x = ${p}$ or $${q}$.`, R`$x = ${m}$ or $x = ${n}$.`], hint: R`Substitute $u = ${b}^x$ to get a quadratic.` };
} },

{ name: 'Log equations', gen(d) {
  if (d === 1) {
    const b = pick([2, 3, 5, 10]), k = ri(1, b === 2 ? 6 : 3), a = nz(-9, 9);
    return { q: R`Solve $\log_{${b}}(${poly([1, a])}) = ${k}$.`, answer: String(b ** k - a),
      steps: [R`Exponentiate: $${poly([1, a])} = ${b}^{${k}} = ${b ** k}$.`, R`$x = ${b ** k - a}$.`], hint: R`$\log_b y = k \iff y = b^k$.` };
  }
  if (d === 2) {
    const b = pick([2, 3]), i = ri(1, b === 2 ? 5 : 3), j = ri(0, i - 1), a = b ** i - b ** j, k = i + j;
    return { q: R`Solve $\log_{${b}} x + \log_{${b}}(x - ${a}) = ${k}$.`, answer: String(b ** i),
      steps: [R`Combine: $x(x - ${a}) = ${b}^{${k}} = ${b ** k}$.`, R`$x^2 - ${a}x - ${b ** k} = 0 \Rightarrow (x - ${b ** i})(x + ${b ** j}) = 0$.`, R`Logs need $x > ${a}$, so $x = ${b ** i}$.`], hint: R`Combine the logs into one, then check the domain.` };
  }
  const r = pick([2, 3, 4, 5]), s = ri(1, 3), t = ri(1, 4);
  if (s === t || r ** t > 1000 || r ** s > 125) return null;
  const e = frac(t, s);
  return { q: R`Solve $\log_x ${r ** t} = ${T(e)}$ for $x > 0$.`, answer: String(r ** s),
    steps: [R`$x^{${T(e)}} = ${r ** t} = ${r}^{${t}}$.`, R`Raise both sides to the power $${T(frac(s, t))}$: $x = ${r}^{${s}} = ${r ** s}$.`], hint: R`Rewrite as $x^{k} = N$.` };
} },

{ name: "Vieta's formulas", gen(d) {
  if (d === 1) {
    const a = ri(2, 5), b = nz(-12, 12), c = nz(-12, 12);
    if (b * b - 4 * a * c < 0) return null;
    const sum = Math.random() < 0.5, ans = sum ? frac(-b, a) : frac(c, a);
    return { q: R`Find the ${sum ? 'sum' : 'product'} of the roots of $${poly([a, b, c])} = 0$.`, answer: ans,
      steps: [sum ? R`Sum of roots $= -\frac{b}{a} = -\frac{${b}}{${a}} = ${T(ans)}$.` : R`Product of roots $= \frac{c}{a} = \frac{${c}}{${a}} = ${T(ans)}$.`], hint: R`For $ax^2+bx+c$: sum $=-b/a$, product $=c/a$.` };
  }
  if (d === 2) {
    const r = nz(-6, 6), s = nz(-6, 6), S = r + s, P = r * s, sq = Math.random() < 0.5;
    const ans = sq ? String(S * S - 2 * P) : frac(S, P);
    return { q: R`If $r$ and $s$ are the roots of $${poly([1, -S, P])} = 0$, find ${sq ? '$r^2 + s^2$' : R`$\frac1r + \frac1s$`}.`, answer: ans,
      steps: [R`$r + s = ${S}$, $rs = ${P}$.`, sq ? R`$r^2 + s^2 = (r+s)^2 - 2rs = ${S * S} - ${par(2 * P)} = ${ans}$.` : R`$\frac1r + \frac1s = \frac{r+s}{rs} = \frac{${S}}{${P}} = ${T(ans)}$.`], hint: R`Express it in terms of $r+s$ and $rs$.` };
  }
  const r = ri(-4, 4), s = ri(-4, 4), t = ri(-4, 4), e1 = r + s + t, e2 = r * s + r * t + s * t, e3 = r * s * t;
  const kind = pick(['sq', 'pair', 'recip']);
  if (kind === 'recip' && !e3) return null;
  const ans = kind === 'sq' ? String(e1 * e1 - 2 * e2) : kind === 'pair' ? String(e2) : frac(e2, e3);
  const ask = { sq: '$r^2 + s^2 + t^2$', pair: '$rs + rt + st$', recip: R`$\frac1r + \frac1s + \frac1t$` }[kind];
  return { q: R`Let $r, s, t$ be the roots of $${poly([1, -e1, e2, -e3])} = 0$. Find ${ask}.`, answer: ans,
    steps: [R`Vieta: $r+s+t = ${e1}$, $rs+rt+st = ${e2}$, $rst = ${e3}$.`, { sq: R`$r^2+s^2+t^2 = (r+s+t)^2 - 2(rs+rt+st) = ${e1 * e1} - ${par(2 * e2)} = ${ans}$.`, pair: R`So the answer is $${e2}$.`, recip: R`$\frac{rs+rt+st}{rst} = \frac{${e2}}{${e3}} = ${T(ans)}$.` }[kind]],
    hint: R`For $x^3 + bx^2 + cx + d$: $\sum r = -b$, $\sum rs = c$, $rst = -d$.` };
} },

{ name: 'Remainder and factor theorems', gen(d) {
  if (d === 1) {
    const b = ri(-5, 5), c = ri(-6, 6), e = ri(-9, 9), a = nz(-3, 3), P = a ** 3 + b * a * a + c * a + e;
    return { q: R`Find the remainder when $${poly([1, b, c, e])}$ is divided by $${poly([1, -a])}$.`, answer: String(P),
      steps: [R`Remainder theorem: the remainder is $P(${a})$.`, R`$P(${a}) = ${par(a ** 3)} ${sg(b * a * a)} ${sg(c * a)} ${sg(e)} = ${P}$.`.replace(/ \+ 0(?!\d)/g, '')], hint: R`Dividing by $x - a$ leaves remainder $P(a)$.` };
  }
  if (d === 2) {
    const a = pick([-2, -1, 1, 2]), k = ri(-6, 6), c = ri(-6, 6), e = -(a ** 3 + k * a * a + c * a);
    return { q: R`Find $k$ if $${poly([1, -a])}$ is a factor of $x^3 + kx^2 ${sg(c, 'x')} ${sg(e)}$.`.replace(/ \+ 0x?(?!\d)/g, ''), answer: String(k),
      steps: [R`Factor theorem: $P(${a}) = 0$.`, R`$${par(a ** 3)} + ${a * a}k ${sg(c * a)} ${sg(e)} = 0$, so $${a * a}k = ${-(a ** 3) - c * a - e}$.`.replace(/ \+ 0(?!\d)/g, ''), R`$k = ${k}$.`], hint: R`$x - a$ is a factor exactly when $P(a) = 0$.` };
  }
  const al = nz(-5, 5), be = ri(-6, 6), R1 = al + be, R2 = be - al;
  return { q: R`A polynomial $P(x)$ leaves remainder $${R1}$ when divided by $x - 1$ and remainder $${R2}$ when divided by $x + 1$. Find the remainder when $P(x)$ is divided by $x^2 - 1$.`, answer: poly([al, be]), mode: 'expr',
    steps: [R`The remainder is linear: $P(x) = (x^2-1)Q(x) + ax + b$.`, R`$P(1) = a + b = ${R1}$ and $P(-1) = -a + b = ${R2}$.`, R`So $a = ${al}$, $b = ${be}$: remainder $${poly([al, be])}$.`], hint: R`Write $P(x) = (x^2-1)Q(x) + ax + b$ and plug in $x = \pm1$.` };
} },

{ name: 'Rational expressions', gen(d) {
  if (d < 3) {
    const a = nz(-6, 6), b = ri(-7, 7), c = ri(-7, 7);
    if (b === c || c === -a) return null;
    const num = poly([1, b - a, -a * b]), den = poly([1, c - a, -a * c]);
    return { q: R`Simplify $\dfrac{${num}}{${den}}$.`, answer: `(${poly([1, b])})/(${poly([1, c])})`, mode: 'expr',
      steps: [R`Factor: $\frac{(${poly([1, -a])})(${poly([1, b])})}{(${poly([1, -a])})(${poly([1, c])})}$.`, R`Cancel the common factor: $\frac{${poly([1, b])}}{${poly([1, c])}}$, for $x \ne ${a}$.`], hint: 'Factor top and bottom and cancel the shared factor.' };
  }
  const a = ri(-5, 5), b = ri(-5, 5);
  if (a === b) return null;
  const den = poly([1, -(a + b), a * b]);
  return { q: R`Write $\dfrac{1}{${poly([1, -a])}} - \dfrac{1}{${poly([1, -b])}}$ as a single fraction.`, answer: `${a - b}/(${den})`, mode: 'expr',
    steps: [R`Common denominator $(${poly([1, -a])})(${poly([1, -b])}) = ${den}$.`, R`Numerator: $(${poly([1, -b])}) - (${poly([1, -a])}) = ${a - b}$.`, R`Result: $\frac{${a - b}}{${den}}$.`], hint: 'Use the product of the denominators as the common denominator.' };
} },

{ name: 'Inequalities', gen(d) {
  if (d === 1) {
    if (Math.random() < 0.5) {
      const a = ri(-9, 9), b = ri(1, 8), strict = Math.random() < 0.5, ans = strict ? 2 * b - 1 : 2 * b + 1;
      return { q: R`How many integers $x$ satisfy $|${poly([1, -a])}| ${strict ? '<' : R`\le`} ${b}$?`, answer: String(ans),
        steps: [R`$${a - b} ${strict ? '<' : R`\le`} x ${strict ? '<' : R`\le`} ${a + b}$.`, R`That range contains $${ans}$ integers.`], hint: R`$|x - a| \le b$ means $a - b \le x \le a + b$.` };
    }
    const c = ri(-4, 4), a = c + ri(1, 4), b = ri(-9, 9), e = ri(-9, 9), num = e - b, den = a - c;
    const ans = num % den === 0 ? num / den - 1 : Math.floor(num / den);
    return { q: R`Find the largest integer $x$ with $${poly([a, b])} < ${poly([c, e])}$.`, answer: String(ans),
      steps: [R`Collect terms: $${den}x < ${num}$, so $x < ${T(frac(num, den))}$.`, R`The largest integer below that is $${ans}$.`], hint: 'Solve for x, then take the largest integer that still works.' };
  }
  if (d === 2) {
    const r = ri(-6, 4), s = r + ri(2, 7), strict = Math.random() < 0.5, ans = strict ? s - r - 1 : s - r + 1;
    return { q: R`How many integers satisfy $${poly([1, -(r + s), r * s])} ${strict ? '<' : R`\le`} 0$?`, answer: String(ans),
      steps: [R`Factor: $(${poly([1, -r])})(${poly([1, -s])}) ${strict ? '<' : R`\le`} 0$.`, R`The parabola is below the axis between its roots: $${r} ${strict ? '<' : R`\le`} x ${strict ? '<' : R`\le`} ${s}$.`, R`Count: $${ans}$.`], hint: 'Factor and find where the parabola is below the x-axis.' };
  }
  const r = ri(-5, 5), s = ri(-5, 5);
  if (r === s) return null;
  const lo = Math.min(r, s), hi = Math.max(r, s);
  return { q: R`How many integers satisfy $\dfrac{${poly([1, -r])}}{${poly([1, -s])}} \le 0$?`, answer: String(Math.abs(r - s)),
    steps: [R`Critical values $x = ${r}$ (allowed, gives 0) and $x = ${s}$ (not allowed, division by 0).`, R`The quotient is negative between them: $${lo} ${r === lo ? R`\le` : '<'} x ${r === hi ? R`\le` : '<'} ${hi}$.`, R`Count: $${Math.abs(r - s)}$.`], hint: 'Sign chart: the quotient is negative between its zero and its asymptote.' };
} },

{ name: 'Function composition', gen(d) {
  const a = nz(-4, 4), b = ri(-5, 5), c = ri(-5, 5), p = ri(-3, 3);
  const f = x => a * x + b, g = x => x * x + c, defs = R`$f(x) = ${poly([a, b])}$ and $g(x) = ${poly([1, 0, c])}$`;
  if (d === 3) {
    const fg = Math.random() < 0.5, ans = fg ? poly([a, 0, a * c + b]) : poly([a * a, 2 * a * b, b * b + c]);
    return { q: R`Given ${defs}, find $${fg ? 'f(g(x))' : 'g(f(x))'}$.`, answer: ans, mode: 'expr',
      steps: [fg ? R`$f(g(x)) = ${a}(${poly([1, 0, c])}) ${sg(b)}$.` : R`$g(f(x)) = (${poly([a, b])})^2 ${sg(c)}$.`, R`$= ${ans}$.`], hint: 'Substitute the inner function for x in the outer one.' };
  }
  const opts = d === 1 ? [['f(g', f, g], ['g(f', g, f]] : [['f(f', f, f], ['g(g', g, g], ['f(g', f, g]];
  const [nm, outer, inner] = pick(opts), mid = inner(p), v = outer(mid);
  if (Math.abs(v) > 200) return null;
  return { q: R`Given ${defs}, find $${nm}(${p}))$.`, answer: String(v),
    steps: [R`Inner first: $${nm.slice(-1)}(${p}) = ${mid}$.`, R`Then $${nm[0]}(${mid}) = ${v}$.`], hint: 'Work from the inside out.' };
} },

{ name: 'Inverse functions', gen(d) {
  if (d === 1) {
    const a = nz(-5, 5), b = ri(-9, 9), x0 = ri(-6, 6), k = a * x0 + b;
    return { q: R`If $f(x) = ${poly([a, b])}$, find $f^{-1}(${k})$.`, answer: String(x0),
      steps: [R`Solve $${poly([a, b])} = ${k}$.`, R`$x = ${x0}$.`], hint: R`$f^{-1}(k)$ is the $x$ with $f(x) = k$.` };
  }
  if (d === 2) {
    if (Math.random() < 0.5) {
      const b = ri(-9, 9), x0 = ri(-3, 3), k = x0 ** 3 + b;
      return { q: R`If $f(x) = ${poly([1, 0, 0, b])}$, find $f^{-1}(${k})$.`, answer: String(x0),
        steps: [R`Solve $x^3 ${sg(b)} = ${k}$: $x^3 = ${x0 ** 3}$.`.replace(' + 0 ', ' '), R`$x = ${x0}$.`], hint: R`$f^{-1}(k)$ is the $x$ with $f(x) = k$.` };
    }
    const a = ri(2, 6), b = nz(-9, 9);
    return { q: R`Find $f^{-1}(x)$ if $f(x) = ${poly([a, b])}$.`, answer: `(${poly([1, -b])})/${a}`, mode: 'expr',
      steps: [R`Swap: $x = ${a}y ${sg(b)}$.`, R`Solve: $y = \frac{${poly([1, -b])}}{${a}}$.`], hint: R`Swap $x$ and $y$, then solve for $y$.` };
  }
  const a = nz(-4, 4), b = ri(-6, 6), e = nz(-5, 5), x0 = ri(-5, 5);
  if (x0 === -e || a * e - b === 0) return null;
  const k = frac(a * x0 + b, x0 + e);
  return { q: R`If $f(x) = \dfrac{${poly([a, b])}}{${poly([1, e])}}$, find $f^{-1}\!\left(${T(k)}\right)$.`, answer: String(x0),
    steps: [R`Solve $\frac{${poly([a, b])}}{${poly([1, e])}} = ${T(k)}$ by cross-multiplying.`, R`This is linear in $x$; the solution is $x = ${x0}$ (check: $f(${x0}) = ${T(k)}$).`], hint: R`Set $f(x)$ equal to the value and solve for $x$.` };
} },

{ name: 'Arithmetic sequences and series', gen(d) {
  const a = ri(-10, 20), dd = nz(-6, 7);
  if (d === 1) {
    const n = ri(8, 30);
    return { q: R`An arithmetic sequence has $t_1 = ${a}$ and common difference $${dd}$. Find $t_{${n}}$.`, answer: String(a + (n - 1) * dd),
      steps: [R`$t_n = t_1 + (n-1)d = ${a} + ${n - 1}\cdot${par(dd)} = ${a + (n - 1) * dd}$.`], hint: R`$t_n = a + (n-1)d$.` };
  }
  if (d === 2) {
    const m = ri(2, 6), n = m + ri(2, 6), k = ri(10, 25), t = i => a + (i - 1) * dd;
    return { q: R`In an arithmetic sequence, $t_{${m}} = ${t(m)}$ and $t_{${n}} = ${t(n)}$. Find $t_{${k}}$.`, answer: String(t(k)),
      steps: [R`$d = \frac{${t(n)} - ${par(t(m))}}{${n} - ${m}} = ${dd}$.`, R`$t_{${k}} = t_{${m}} + ${k - m}d = ${t(m)} + ${par((k - m) * dd)} = ${t(k)}$.`], hint: 'Find the common difference from the two given terms.' };
  }
  const n = ri(10, 20), S = n * (2 * a + (n - 1) * dd) / 2;
  return { q: R`Find the sum of the first $${n}$ terms of the arithmetic series $${a} + ${par(a + dd)} + ${par(a + 2 * dd)} + \cdots$.`, answer: String(S),
    steps: [R`$d = ${dd}$, last term $t_{${n}} = ${a + (n - 1) * dd}$.`, R`$S = \frac{n}{2}(t_1 + t_n) = \frac{${n}}{2}(${a} + ${par(a + (n - 1) * dd)}) = ${S}$.`], hint: R`$S_n = \frac{n}{2}(\text{first} + \text{last})$.` };
} },

{ name: 'Geometric sequences and series', gen(d) {
  if (d === 1) {
    const a = ri(1, 5), r = pick([2, 3, -2, -3]), n = ri(3, 6), v = a * r ** (n - 1);
    if (Math.abs(v) > 1500) return null;
    return { q: R`A geometric sequence has $t_1 = ${a}$ and ratio $${r}$. Find $t_{${n}}$.`, answer: String(v),
      steps: [R`$t_n = ar^{n-1} = ${a}\cdot(${r})^{${n - 1}} = ${v}$.`], hint: R`$t_n = ar^{n-1}$.` };
  }
  const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3], [-1, 4], [2, 5]]);
  if (d === 2) {
    const a = ri(1, 12), S = frac(a * q, q - p);
    return { q: R`Find the sum of the infinite geometric series with first term $${a}$ and ratio $${T(frac(p, q))}$.`, answer: S,
      steps: [R`$S = \frac{a}{1 - r} = \frac{${a}}{1 - ${p < 0 ? `(${T(frac(p, q))})` : T(frac(p, q))}} = \frac{${a}}{${T(frac(q - p, q))}}$.`, R`$= ${T(S)}$.`], hint: R`$S_\infty = \frac{a}{1-r}$ when $|r| < 1$.` };
  }
  const a = ri(1, 9), S = frac(a * q, q - p);
  return { q: R`An infinite geometric series has first term $${a}$ and sum $${T(S)}$. Find the common ratio.`, answer: frac(p, q),
    steps: [R`$\frac{${a}}{1 - r} = ${T(S)}$, so $1 - r = ${a}\div${T(S)} = ${T(frac(q - p, q))}$.`, R`$r = ${T(frac(p, q))}$.`], hint: R`Use $S = \frac{a}{1-r}$ and solve for $r$.` };
} },

{ name: 'Quadratics and the discriminant', gen(d) {
  if (d === 1) {
    const r = ri(-8, 8), s = ri(-8, 8);
    if (r === s) return null;
    return { q: R`Solve $${poly([1, -(r + s), r * s])} = 0$. Give all solutions.`, answer: `${r}, ${s}`,
      steps: [R`Find two numbers with product $${r * s}$ and sum $${r + s}$: $${r}$ and $${s}$.`, R`$(${poly([1, -r])})(${poly([1, -s])}) = 0$, so $x = ${r}$ or $x = ${s}$.`], hint: 'Factor.' };
  }
  if (d === 2) {
    const a = ri(1, 4), t = nz(-5, 5), k = a * t * t;
    return { q: R`Find $k$ so that $${poly([a, 2 * a * t, 0])} + k = 0$ has exactly one solution.`, answer: String(k),
      steps: [R`One solution means discriminant $0$: $${(2 * a * t) ** 2} - 4\cdot${a}\cdot k = 0$.`, R`$k = \frac{${(2 * a * t) ** 2}}{${4 * a}} = ${k}$.`], hint: R`A double root needs $b^2 - 4ac = 0$.` };
  }
  const m = ri(1, 6), c = m * m;
  return { q: R`For how many integers $k$ does $x^2 + kx + ${c} = 0$ have no real solutions?`, answer: String(4 * m - 1),
    steps: [R`No real roots: $k^2 - ${4 * c} < 0$, so $|k| < ${2 * m}$.`, R`$k = ${-(2 * m - 1)}, \dots, ${2 * m - 1}$: that is $${4 * m - 1}$ integers.`], hint: R`Require $b^2 - 4ac < 0$.` };
} },
];

// ---------- Hard tier: multi-step versions. Each chk() recomputes the answer numerically. ----------
const K = MM.chk, xpow = (n, c) => poly([1, ...Array(n - 1).fill(0), c]);
const terms = ts => ts.filter(([k]) => k).map(([k, v], i) => (i ? (k < 0 ? ' - ' : ' + ') : (k < 0 ? '-' : '')) + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v).join('') || '0';
const HARD = {
'Exponent laws'() {
  if (Math.random() < 0.5) {
    const b = pick([2, 3, 5]), [p, q] = MM.shuffle([0, 1, 2, 3, 4]), r = ri(1, 3), plus = Math.random() < 0.5;
    const ex = k => k ? `n+${k}` : 'n', den = plus ? b ** r + 1 : b ** r - 1, ans = frac(b ** p + b ** q, den);
    return { q: R`Simplify $\dfrac{${b}^{${ex(p)}} + ${b}^{${ex(q)}}}{${b}^{${ex(r)}} ${plus ? '+' : '-'} ${b}^{n}}$.`, answer: ans,
      steps: [R`Factor $${b}^n$ out of every term: $\frac{${b}^n(${b ** p} + ${b ** q})}{${b}^n(${b ** r} ${plus ? '+' : '-'} 1)}$.`, R`Cancel $${b}^n$: $\frac{${b ** p + b ** q}}{${den}} = ${T(ans)}$.`],
      hint: R`Factor out the smallest power, $${b}^n$.`, chk: () => (b ** (3 + p) + b ** (3 + q)) / (b ** (3 + r) + (plus ? 1 : -1) * b ** 3) };
  }
  const P = [[2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [7, 2]];
  const [r1, q1] = pick(P), [r2, q2] = pick(P), p1 = ri(1, q1 + 1), p2 = ri(1, q2);
  if (p1 % q1 === 0 || p2 % q2 === 0 || r1 === r2 || r1 ** p1 > 500 || r2 ** p2 > 200) return null;
  const ans = frac(r1 ** p1, r2 ** p2);
  return { q: R`Evaluate $${r1 ** q1}^{${T(frac(p1, q1))}}\cdot ${r2 ** q2}^{-${T(frac(p2, q2))}}$.`, answer: ans,
    steps: [R`$${r1 ** q1} = ${r1}^{${q1}}$, so $${r1 ** q1}^{${T(frac(p1, q1))}} = ${r1}^{${p1}} = ${r1 ** p1}$.`, R`$${r2 ** q2} = ${r2}^{${q2}}$, so $${r2 ** q2}^{-${T(frac(p2, q2))}} = \frac{1}{${r2 ** p2}}$.`, R`Product: $${T(ans)}$.`],
    hint: 'Rewrite each base as a perfect power.', chk: () => (r1 ** q1) ** (p1 / q1) * (r2 ** q2) ** (-p2 / q2) };
},

'Log laws'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const s = pick([2, 3]), m = ri(2, s === 2 ? 6 : 4), N = s ** m, L = (a, b) => R`\log_{${a}} ${b}`;
    const shown = N - s <= 3 ? Array.from({ length: N - s }, (_, i) => L(s + i, s + i + 1)).join(R`\cdot `) : `${L(s, s + 1)}\\cdot ${L(s + 1, s + 2)}\\cdots ${L(N - 1, N)}`;
    return { q: R`Evaluate $${shown}$.`, answer: String(m),
      steps: [R`Change of base: each factor is $\frac{\ln(k+1)}{\ln k}$, and the product telescopes.`, R`What is left is $\frac{\ln ${N}}{\ln ${s}} = \log_{${s}} ${N} = ${m}$.`],
      hint: R`$\log_a b\cdot\log_b c = \log_a c$.`, chk: () => { let p = 1; for (let k = s; k < N; k++) p *= Math.log(k + 1) / Math.log(k); return p; } };
  }
  if (kind === 1) {
    const r = pick([2, 3, 5, 7]), m = pick([2, 3]), j = ri(1, 3), n = pick([2, 3, 4]), ans = frac(m * (j * n + 1), n);
    const root = (k, x) => k === 2 ? R`\sqrt{${x}}` : R`\sqrt[${k}]{${x}}`;
    return { q: R`Evaluate $\log_{${root(m, r)}}\left(${r}^{${j}}${root(n, r)}\right)$.`, answer: ans,
      steps: [R`Base: $${r}^{1/${m}}$. Argument: $${r}^{${j} + 1/${n}} = ${r}^{${T(frac(j * n + 1, n))}}$.`, R`$\log_{${r}^{1/${m}}} ${r}^{t} = ${m}t = ${m}\cdot${T(frac(j * n + 1, n))} = ${T(ans)}$.`],
      hint: R`Write base and argument as powers of $${r}$.`, chk: () => Math.log(r ** j * r ** (1 / n)) / Math.log(r ** (1 / m)) };
  }
  const r = pick([2, 3, 5]), k = pick([2, 3]), t = ri(2, k === 2 ? 9 : 5);
  return { q: R`Evaluate $${r}^{\log_{${r ** k}} ${t ** k}}$.`, answer: String(t),
    steps: [R`$\log_{${r ** k}} ${t ** k} = \frac{\log_{${r}} ${t ** k}}{\log_{${r}} ${r ** k}} = \frac{${k}\log_{${r}} ${t}}{${k}} = \log_{${r}} ${t}$.`, R`So the expression is $${r}^{\log_{${r}} ${t}} = ${t}$.`],
    hint: R`Change everything to base $${r}$; $b^{\log_b x} = x$.`, chk: () => r ** (Math.log(t ** k) / Math.log(r ** k)) };
},

'Exponential equations'() {
  if (Math.random() < 0.5) {
    const b = pick([2, 3]), k = ri(-2, 4), sum = Math.random() < 0.5, c = sum ? 1 + b + b * b : b * b - 1, rhs = k < 0 ? frac(c, b ** -k) : String(c * b ** k);
    const f = x => sum ? b ** x + b ** (x + 1) + b ** (x + 2) : b ** (x + 2) - b ** x;
    return { q: R`Solve $${sum ? R`${b}^{x} + ${b}^{x+1} + ${b}^{x+2}` : R`${b}^{x+2} - ${b}^{x}`} = ${T(rhs)}$.`, answer: String(k),
      steps: [R`Factor out $${b}^x$: $${b}^x(${sum ? `1 + ${b} + ${b * b}` : `${b * b} - 1`}) = ${b}^x\cdot ${c}$.`, R`So $${b}^x = ${T(rhs)} \div ${c} = ${T(k < 0 ? frac(1, b ** -k) : String(b ** k))}$.`, R`$x = ${k}$.`],
      hint: R`Factor out $${b}^x$.`, chk: () => { const v = MM.value(rhs); return K.roots(x => f(x) - v, -10, 10); } };
  }
  const b = pick([2, 3]), j = ri(0, 2), [m, n] = MM.shuffle([-2, -1, 0, 1, 2, 3]).slice(0, 2).sort((x, y) => x - y);
  if (m + j < 0 || n + j < 0) return null;
  const Kc = b ** (m + j) + b ** (n + j), L = b ** (m + n + j);
  if (Kc > 3000 || L > 3000) return null;
  return { q: R`Solve $${b}^{${j ? `2x+${j}` : '2x'}} - ${Kc}\cdot ${b}^{x} + ${L} = 0$. Give all solutions.`, answer: `${m}, ${n}`,
    steps: [R`Let $u = ${b}^x$: ${j ? R`$${b ** j}u^2` : R`$u^2`} - ${Kc}u + ${L} = 0$.`, R`Its roots are $u = ${T(frac(b ** (m + j), b ** j))}$ and $u = ${T(frac(b ** (n + j), b ** j))}$ (check with sum and product).`, R`So $x = ${m}$ or $x = ${n}$.`],
    hint: R`Substitute $u = ${b}^x$; $${b}^{2x} = u^2$.`, chk: () => K.roots(x => b ** (2 * x + j) - Kc * b ** x + L, -10, 10) };
},

'Log equations'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const b = pick([2, 3]), four = b === 2 && Math.random() < 0.5, t = four ? ri(1, 2) : ri(1, b === 2 ? 4 : 3), e = four ? 4 * t : 2 * t, c = four ? 7 * t : 3 * t, x = b ** e;
    return { q: R`Solve $\log_{${b}} x + \log_{${b * b}} x${four ? R` + \log_{${b ** 4}} x` : ''} = ${c}$.`, answer: String(x),
      steps: [R`$\log_{${b}^k} x = \frac1k\log_{${b}} x$, so the left side is $${four ? R`\left(1 + \frac12 + \frac14\right)` : R`\left(1 + \frac12\right)`}\log_{${b}} x = ${four ? R`\frac74` : R`\frac32`}\log_{${b}} x$.`, R`$\log_{${b}} x = ${e}$, so $x = ${b}^{${e}} = ${x}$.`],
      hint: 'Convert every log to the same base.', chk: () => K.roots(y => Math.log(y) / Math.log(b) * (four ? 1.75 : 1.5) - c, 0.5, 70000, 40000) };
  }
  if (kind === 1) {
    const b = pick([2, 3]), [m, n] = MM.shuffle([-1, 0, 1, 2, 3, ...(b === 2 ? [4] : [])]).slice(0, 2), pw = k => k < 0 ? frac(1, b ** -k) : String(b ** k);
    const L = R`\log_{${b}} x`;
    return { q: R`Solve $(${L})^2 ${terms([[-(m + n), L], [m * n, '']]).replace(/^(?!-)/, '+ ').replace(/^-/, '- ')} = 0$. Give all solutions.`.replace('+ 0 =', '='), answer: `${pw(m)}, ${pw(n)}`,
      steps: [R`Let $t = ${L}$: $t^2 ${MM.sg(-(m + n), 't')} ${MM.sg(m * n)} = 0$, so $(t - ${par(m)})(t - ${par(n)}) = 0$.`.replace(' + 0t', '').replace(' + 0 =', ' ='), R`$t = ${m}$ or $${n}$, so $x = ${T(pw(m))}$ or $x = ${T(pw(n))}$.`],
      hint: R`Treat $${L}$ as the unknown.`, chk: () => K.roots(x => { const t = Math.log(x) / Math.log(b); return (t - m) * (t - n); }, 0.05, 100, 40000) };
  }
  const b = pick([2, 3, 5, 7]);
  return { q: R`Solve $\log_x ${b} + \log_{${b}} x = \frac52$ for $x > 0$, $x \ne 1$. Give all solutions.`, answer: `${b * b}, √${b}`,
    steps: [R`Let $t = \log_{${b}} x$; then $\log_x ${b} = \frac1t$ and $t + \frac1t = \frac52$.`, R`$2t^2 - 5t + 2 = 0$: $t = 2$ or $t = \frac12$.`, R`$x = ${b}^2 = ${b * b}$ or $x = ${b}^{1/2} = \sqrt{${b}}$.`],
    hint: R`$\log_x b = \frac{1}{\log_b x}$.`, chk: () => K.roots(x => Math.log(b) / Math.log(x) + Math.log(x) / Math.log(b) - 2.5, 1.01, 60) };
},

"Vieta's formulas"() {
  if (Math.random() < 0.5) {
    const S = nz(-6, 6), P = nz(-9, 9), D = S * S - 4 * P;
    if (D <= 0) return null;
    const kind = pick(['cube', 'fourth', 'ratio', 'diff']);
    const ans = { cube: String(S ** 3 - 3 * P * S), fourth: String((S * S - 2 * P) ** 2 - 2 * P * P), ratio: frac(S * S - 2 * P, P), diff: String(D) }[kind];
    const ask = { cube: 'r^3 + s^3', fourth: 'r^4 + s^4', ratio: R`\frac rs + \frac sr`, diff: '(r - s)^2' }[kind];
    const how = { cube: R`$r^3 + s^3 = (r+s)^3 - 3rs(r+s) = ${par(S ** 3)} - ${par(3 * P * S)} = ${ans}$.`, fourth: R`$r^2 + s^2 = ${S * S - 2 * P}$, and $r^4 + s^4 = (r^2+s^2)^2 - 2(rs)^2 = ${(S * S - 2 * P) ** 2} - ${2 * P * P} = ${ans}$.`, ratio: R`$\frac{r^2 + s^2}{rs} = \frac{${S * S - 2 * P}}{${P}} = ${T(ans)}$.`, diff: R`$(r-s)^2 = (r+s)^2 - 4rs = ${S * S} - ${par(4 * P)} = ${ans}$.` }[kind];
    const r = (S + Math.sqrt(D)) / 2, s = (S - Math.sqrt(D)) / 2;
    return { q: R`Let $r$ and $s$ be the roots of $${poly([1, -S, P])} = 0$. Find $${ask}$ without solving.`, answer: ans,
      steps: [R`$r + s = ${S}$, $rs = ${P}$.`, how], hint: R`Rewrite in terms of $r + s$ and $rs$.`,
      chk: () => ({ cube: r ** 3 + s ** 3, fourth: r ** 4 + s ** 4, ratio: r / s + s / r, diff: (r - s) ** 2 })[kind] };
  }
  const e1 = ri(-4, 4), e2 = ri(-9, 3), e3 = nz(-6, 6), B = -e1, Cc = e2, D = -e3;
  if (18 * B * Cc * D - 4 * B ** 3 * D + B * B * Cc * Cc - 4 * Cc ** 3 - 27 * D * D <= 0) return null; // want three real roots
  const kind = pick(['cube', 'shift', 'recip2']);
  const ans = { cube: String(e1 ** 3 - 3 * e1 * e2 + 3 * e3), shift: String(1 + e1 + e2 + e3), recip2: frac(e2 * e2 - 2 * e1 * e3, e3 * e3) }[kind];
  const ask = { cube: 'r^3 + s^3 + t^3', shift: '(r+1)(s+1)(t+1)', recip2: R`\frac1{r^2} + \frac1{s^2} + \frac1{t^2}` }[kind];
  const how = { cube: R`$\sum r^3 = e_1^3 - 3e_1e_2 + 3e_3 = ${par(e1 ** 3)} - ${par(3 * e1 * e2)} + ${par(3 * e3)} = ${ans}$.`, shift: R`$(r+1)(s+1)(t+1) = rst + \sum rs + \sum r + 1 = ${e3} + ${par(e2)} + ${par(e1)} + 1 = ${ans}$.`, recip2: R`$\sum\frac1{r^2} = \frac{(\sum rs)^2 - 2rst\sum r}{(rst)^2} = \frac{${e2 * e2} - ${par(2 * e1 * e3)}}{${e3 * e3}} = ${T(ans)}$.` }[kind];
  const Pf = x => ((x + B) * x + Cc) * x + D;
  return { q: R`Let $r, s, t$ be the roots of $${poly([1, B, Cc, D])} = 0$. Find $${ask}$.`, answer: ans,
    steps: [R`Vieta: $e_1 = r+s+t = ${e1}$, $e_2 = rs+rt+st = ${e2}$, $e_3 = rst = ${e3}$.`, how], hint: R`Express it with $e_1, e_2, e_3$.`,
    chk: () => { const rs = K.roots(Pf, -30, 30); return { cube: rs.reduce((a, x) => a + x ** 3, 0), shift: rs.reduce((a, x) => a * (x + 1), 1), recip2: rs.reduce((a, x) => a + 1 / x ** 2, 0) }[kind]; } };
},

'Remainder and factor theorems'() {
  if (Math.random() < 0.5) {
    const [p, q] = pick([[1, 2], [-1, 1], [1, 3], [-1, 2], [-2, 1], [2, 3]]), n = ri(3, 7), k = ri(-9, 9), P = x => x ** n + k;
    if (Math.abs(q) ** n > 2200) return null;
    const a = (P(q) - P(p)) / (q - p), b = P(p) - a * p;
    return { q: R`Find the remainder when $${xpow(n, k)}$ is divided by $${poly([1, -(p + q), p * q])}$.`, answer: poly([a, b]), mode: 'expr',
      steps: [R`$${poly([1, -(p + q), p * q])} = (${poly([1, -p])})(${poly([1, -q])})$; write $P(x) = (\ldots)Q(x) + ax + b$.`, R`$P(${p}) = ${P(p)} = ${p}a + b$ and $P(${q}) = ${P(q)} = ${q}a + b$.`, R`So $a = ${a}$, $b = ${b}$: remainder $${poly([a, b])}$.`],
      hint: 'The remainder is linear; plug in both roots of the divisor.',
      chk: () => { let A = 0, Bc = 1; for (let i = 0; i < n; i++) [A, Bc] = [A * (p + q) + Bc, -A * p * q]; return x => A * x + Bc + k; } };
  }
  const p = nz(-3, 3), q = nz(-3, 3), r = nz(-4, 4);
  if (p === q) return null;
  const C = -p * q * r, a = -(p + q + r);
  return { q: R`$x^3 + ax^2 + bx ${MM.sg(C)}$ has factors $${poly([1, -p])}$ and $${poly([1, -q])}$. Find $a$.`, answer: String(a),
    steps: [R`The third root $r$ satisfies $${p}\cdot${par(q)}\cdot r = -${par(C)}$ (product of roots), so $r = ${r}$.`, R`$a = -(\text{sum of roots}) = -(${p} + ${par(q)} + ${par(r)}) = ${a}$.`],
    hint: 'Use the constant term to find the third root first.',
    chk: () => { const [a1, b1, c1] = [p * p, p, -(p ** 3) - C], [a2, b2, c2] = [q * q, q, -(q ** 3) - C]; return (c1 * b2 - c2 * b1) / (a1 * b2 - a2 * b1); } };
},

'Rational expressions'() {
  if (Math.random() < 0.5) {
    const a = nz(-4, 4);
    return { q: R`Simplify $\dfrac{${xpow(3, -(a ** 3))}}{${poly([1, 0, -a * a])}}$.`, answer: `(${poly([1, a, a * a])})/(${poly([1, a])})`, mode: 'expr',
      steps: [R`Difference of cubes on top: $(${poly([1, -a])})(${poly([1, a, a * a])})$.`, R`Difference of squares below: $(${poly([1, -a])})(${poly([1, a])})$.`, R`Cancel: $\frac{${poly([1, a, a * a])}}{${poly([1, a])}}$.`],
      hint: 'Factor a difference of cubes and a difference of squares.', chk: () => x => (x ** 3 - a ** 3) / (x * x - a * a) };
  }
  const p = nz(-5, 5), q = nz(-5, 5), r = nz(-5, 5);
  if (q === r || p === r || p === -r) return null;
  return { q: R`Simplify $\dfrac{${poly([1, p + q, p * q])}}{${poly([1, 0, -r * r])}} \div \dfrac{${poly([1, p])}}{${poly([1, -r])}}$.`, answer: `(${poly([1, q])})/(${poly([1, r])})`, mode: 'expr',
    steps: [R`Flip and multiply: $\frac{(${poly([1, p])})(${poly([1, q])})}{(${poly([1, -r])})(${poly([1, r])})}\cdot\frac{${poly([1, -r])}}{${poly([1, p])}}$.`, R`Cancel $(${poly([1, p])})$ and $(${poly([1, -r])})$: $\frac{${poly([1, q])}}{${poly([1, r])}}$.`],
    hint: 'Factor everything, flip the divisor, cancel.', chk: () => x => (x * x + (p + q) * x + p * q) / (x * x - r * r) / ((x + p) / (x - r)) };
},

'Inequalities'() {
  const kind = ri(0, 2), brute = f => () => K.count(-200, 200, f);
  if (kind === 0) {
    const a = ri(-6, 3), b = a + ri(1, 6), c = (b - a) + ri(0, 8), lo = Math.ceil((a + b - c) / 2), hi = Math.floor((a + b + c) / 2);
    return { q: R`How many integers $x$ satisfy $|${poly([1, -a])}| + |${poly([1, -b])}| \le ${c}$?`, answer: String(hi - lo + 1),
      steps: [R`Between $${a}$ and $${b}$ the sum is constant: $${b - a}$. Outside, it grows by $2$ per unit.`, R`So $${T(frac(a + b - c, 2))} \le x \le ${T(frac(a + b + c, 2))}$.`, R`Integers from $${lo}$ to $${hi}$: $${hi - lo + 1}$.`],
      hint: R`$|x - a| + |x - b|$ is the total distance to $a$ and $b$.`, chk: brute(x => Math.abs(x - a) + Math.abs(x - b) <= c) };
  }
  if (kind === 1) {
    const p = ri(1, 5), q = p + ri(2, 6);
    return { q: R`How many integers satisfy $(x^2 - ${p * p})(x^2 - ${q * q}) < 0$?`, answer: String(2 * (q - p - 1)),
      steps: [R`The product is negative when exactly one factor is: $${p * p} < x^2 < ${q * q}$.`, R`So $${p} < |x| < ${q}$: $${q - p - 1}$ positive and $${q - p - 1}$ negative integers.`, R`Total: $${2 * (q - p - 1)}$.`],
      hint: R`Think in terms of $x^2$ first.`, chk: brute(x => (x * x - p * p) * (x * x - q * q) < 0) };
  }
  const r = ri(-8, 4), s = r + ri(2, 9), sum = (s - r - 1) * (r + s) / 2;
  return { q: R`Find the sum of all integers $x$ with $${poly([1, -(r + s), r * s])} < 0$.`, answer: String(sum),
    steps: [R`Roots $${r}$ and $${s}$; the quadratic is negative strictly between them.`, R`Integers $${r + 1}$ to $${s - 1}$: $${s - r - 1}$ terms averaging $${T(frac(r + s, 2))}$.`, R`Sum $= ${sum}$.`],
    hint: 'Pair the integers from both ends.', chk: () => K.sum(-200, 200, x => x * x - (r + s) * x + r * s < 0 ? x : 0) };
},

'Function composition'() {
  if (Math.random() < 0.5) {
    const a = pick([2, 3, -2]), b = ri(-5, 5), p = ri(-5, 5), q = ri(-9, 9), k = ri(-6, 6);
    const cs = [a * a, 2 * a * b + p * a, b * b + p * b + q], disp = x => (cs[0] * x + cs[1]) * x + cs[2];
    return { q: R`If $f(${poly([a, b])}) = ${poly(cs)}$ for all $x$, find $f(${k})$.`, answer: String(k * k + p * k + q),
      steps: [R`Choose $x$ with $${poly([a, b])} = ${k}$: $x = ${T(frac(k - b, a))}$.`, R`$f(${k}) = ${cs[0]}\left(${T(frac(k - b, a))}\right)^2 ${MM.sg(cs[1])}\left(${T(frac(k - b, a))}\right) ${MM.sg(cs[2])} = ${k * k + p * k + q}$.`],
      hint: 'Pick the x that makes the inside equal the input you want.', chk: () => disp((k - b) / a) };
  }
  const n = ri(50, 2030), c = pick([2, 3, 4, -1, -2, -3]), vals = [frac(c), frac(1, 1 - c), frac(c - 1, c)], ans = vals[n % 3];
  return { q: R`Let $f(x) = \dfrac{1}{1 - x}$, $f_1 = f$ and $f_{k+1}(x) = f(f_k(x))$. Find $f_{${n}}(${c})$.`, answer: ans,
    steps: [R`$f(${c}) = ${T(vals[1])}$, $f(f(${c})) = ${T(vals[2])}$, $f(f(f(${c}))) = ${c}$: the values repeat every $3$.`, R`$${n} = 3\cdot${Math.floor(n / 3)} + ${n % 3}$, so $f_{${n}}(${c}) = ${T(ans)}$.`],
    hint: 'Apply f a few times and look for a cycle.', chk: () => { let x = c; for (let i = 0; i < n; i++) x = 1 / (1 - x); return x; } };
},

'Inverse functions'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const a = nz(-5, 5), b = ri(-6, 6), c = nz(-3, 3), d = ri(-6, 6);
    if (a * d - b * c === 0) return null;
    return { q: R`Find $f^{-1}(x)$ if $f(x) = \dfrac{${poly([a, b])}}{${poly([c, d])}}$.`, answer: `(${poly([d, -b])})/(${poly([-c, a])})`, mode: 'expr',
      steps: [R`Swap: $x = \frac{${poly([a, b], 'y')}}{${poly([c, d], 'y')}}$, so $x(${poly([c, d], 'y')}) = ${poly([a, b], 'y')}$.`, R`Collect $y$: $y(${poly([c, -a])}) = ${poly([-d, b])}$.`, R`$f^{-1}(x) = \frac{${poly([d, -b])}}{${poly([-c, a])}}$.`],
      hint: 'Swap x and y, cross-multiply, and collect the y terms.', chk: () => x => (b - d * x) / (c * x - a) };
  }
  if (kind === 1) {
    const h = ri(-4, 4), s = ri(1, 6), c = ri(-9, 9), v = s * s - h * h + c, f = x => x * x - 2 * h * x + c;
    return { q: R`Let $f(x) = ${poly([1, -2 * h, c])}$ for $x \ge ${h}$. Find $f^{-1}(${v})$.`, answer: String(h + s),
      steps: [R`Complete the square: $f(x) = (x - ${par(h)})^2 ${MM.sg(c - h * h)}$.`.replace(' + 0$', '$'), R`$(x - ${par(h)})^2 = ${v} - ${par(c - h * h)} = ${s * s}$, and $x \ge ${h}$ means $x - ${par(h)} = ${s}$.`, R`$x = ${h + s}$.`],
      hint: 'Complete the square; the domain picks the root.', chk: () => K.roots(x => f(x) - v, h + 1e-7, h + 50) };
  }
  const x0 = ri(-2, 2), a = ri(1, 5), b = ri(-5, 5), f = x => x ** 3 + a * x + b, v = f(x0);
  return { q: R`If $f(x) = ${poly([1, 0, a, b])}$, find $(f^{-1})'(${v})$.`, answer: frac(1, 3 * x0 * x0 + a),
    steps: [R`$f(${x0}) = ${v}$, so $f^{-1}(${v}) = ${x0}$.`, R`$(f^{-1})'(${v}) = \frac{1}{f'(${x0})} = \frac{1}{${3 * x0 * x0 + a}}$.`],
    hint: R`$(f^{-1})'(y) = \frac{1}{f'(x)}$ where $f(x) = y$.`,
    chk: () => { const g = y => K.roots(x => f(x) - y, -20, 20, 4000)[0]; return (g(v + 1e-4) - g(v - 1e-4)) / 2e-4; } };
},

'Arithmetic sequences and series'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const a = nz(-5, 5), b = ri(-9, 9), k = ri(5, 30), S = n => a * n * n + b * n;
    return { q: R`The sum of the first $n$ terms of a sequence is $S_n = ${poly([a, b, 0], 'n')}$. Find $t_{${k}}$.`, answer: String(S(k) - S(k - 1)),
      steps: [R`$t_{${k}} = S_{${k}} - S_{${k - 1}}$.`, R`$= ${S(k)} - ${par(S(k - 1))} = ${S(k) - S(k - 1)}$.`], hint: R`$t_n = S_n - S_{n-1}$.`, chk: () => S(k) - S(k - 1) };
  }
  if (kind === 1) {
    const t1 = ri(-10, 20), d = nz(-6, 6), m = ri(5, 12), S = n => n * (2 * t1 + (n - 1) * d) / 2;
    return { q: R`In an arithmetic series, $S_{${m}} = ${S(m)}$ and $S_{${2 * m}} = ${S(2 * m)}$. Find $S_{${3 * m}}$.`, answer: String(S(3 * m)),
      steps: [R`Consecutive blocks of $${m}$ terms have sums in arithmetic sequence: $S_{${m}}$, $S_{${2 * m}} - S_{${m}}$, $S_{${3 * m}} - S_{${2 * m}}$.`, R`Blocks: $${S(m)}$, $${S(2 * m) - S(m)}$, so the next is $${2 * (S(2 * m) - S(m)) - S(m)}$.`, R`$S_{${3 * m}} = ${S(2 * m)} + ${par(2 * (S(2 * m) - S(m)) - S(m))} = ${S(3 * m)}$.`],
      hint: 'Group the terms into blocks of equal length.', chk: () => K.sum(0, 3 * m - 1, i => t1 + i * d) };
  }
  const k = ri(3, 13), L = ri(10, 100), U = L + ri(50, 300), f = Math.ceil(L / k) * k, l = Math.floor(U / k) * k, n = (l - f) / k + 1;
  return { q: R`Find the sum of all multiples of $${k}$ between $${L}$ and $${U}$.`, answer: String(n * (f + l) / 2),
    steps: [R`First $${f}$, last $${l}$, count $\frac{${l} - ${f}}{${k}} + 1 = ${n}$.`, R`Sum $= \frac{${n}}{2}(${f} + ${l}) = ${n * (f + l) / 2}$.`], hint: 'Find the first, the last, and how many.', chk: () => K.sum(L, U, x => x % k ? 0 : x) };
},

'Geometric sequences and series'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3], [-2, 3]]), a = ri(1, 9), S = frac(a * q, q - p), ans = frac(a * a * q * q, q * q - p * p);
    return { q: R`An infinite geometric series has first term $${a}$ and sum $${T(S)}$. Find the sum of the squares of its terms.`, answer: ans,
      steps: [R`$1 - r = \frac{${a}}{${T(S)}}$, so $r = ${T(frac(p, q))}$.`, R`The squares form a geometric series with first term $${a * a}$ and ratio $${T(frac(p * p, q * q))}$.`, R`Sum $= \frac{${a * a}}{1 - ${T(frac(p * p, q * q))}} = ${T(ans)}$.`],
      hint: R`Find $r$, then use $\frac{a^2}{1 - r^2}$.`, chk: () => K.sum(0, 3000, i => (a * (p / q) ** i) ** 2) };
  }
  if (kind === 1) {
    const a = ri(0, 9), bc = ri(10, 99), ans = frac(100 * a + bc - a, 990);
    return { q: R`Write $0.${a}\overline{${bc}}$ as a fraction in lowest terms.`, answer: ans,
      steps: [R`Let $x = 0.${a}\overline{${bc}}$. Then $1000x = ${a}${bc}.\overline{${bc}}$ and $10x = ${a}.\overline{${bc}}$.`, R`Subtract: $990x = ${100 * a + bc - a}$, so $x = ${T(ans)}$.`],
      hint: 'Multiply to line up the repeating parts, then subtract.', chk: () => Number(`0.${a}${String(bc).repeat(8)}`) };
  }
  const a = ri(1, 5), r = pick([2, 3, -2, -3]), m = ri(1, 3), k = ri(1, 3), t = n => a * r ** (n - 1);
  if (Math.abs(t(m + 2 * k)) > 1e5) return null;
  return { q: R`In a geometric sequence, $t_{${m}} = ${t(m)}$ and $t_{${m + k}} = ${t(m + k)}$. Find $t_{${m + 2 * k}}$.`, answer: String(t(m + 2 * k)),
    steps: [R`$t_{${m}}, t_{${m + k}}, t_{${m + 2 * k}}$ are equally spaced, so they are themselves geometric.`, R`$t_{${m + 2 * k}} = \frac{t_{${m + k}}^2}{t_{${m}}} = \frac{${t(m + k) ** 2}}{${t(m)}} = ${t(m + 2 * k)}$.`],
    hint: 'Equally spaced terms of a geometric sequence are geometric.', chk: () => t(m + k) ** 2 / t(m) };
},

'Quadratics and the discriminant'() {
  const kind = ri(0, 2);
  if (kind === 0) {
    const c = pick([6, 8, 10, 12, 18, 20, 24, 30, 36, -6, -8, -12, -18, -24, -30]), ks = new Set();
    for (let d = -Math.abs(c); d <= Math.abs(c); d++) if (d && c % d === 0) ks.add(-(d + c / d));
    return { q: R`For how many integers $k$ does $x^2 + kx ${MM.sg(c)} = 0$ have two integer roots (possibly equal)?`, answer: String(ks.size),
      steps: [R`Integer roots $r, s$ with $rs = ${c}$ and $k = -(r + s)$.`, R`List the factor pairs of $${c}$ (both signs); each pair gives one $k$, giving $${ks.size}$ values.`],
      hint: 'Use Vieta: list the factor pairs of the constant term.',
      chk: () => K.count(-200, 200, k => { const D = k * k - 4 * c, s = Math.round(Math.sqrt(Math.max(D, 0))); return D >= 0 && s * s === D && (k + s) % 2 === 0; }) };
  }
  if (kind === 1) {
    const S = nz(-6, 6), P = nz(-9, 9), h = nz(-4, 4);
    return { q: R`Each root of $x^2 + bx + c = 0$ is $${h}$ more than a root of $${poly([1, -S, P])} = 0$. Find $c$.`, answer: String(h * h + S * h + P),
      steps: [R`New roots $r + ${par(h)}$, $s + ${par(h)}$ with $r + s = ${S}$, $rs = ${P}$.`, R`$c = (r + ${par(h)})(s + ${par(h)}) = rs + ${par(h)}(r + s) + ${h * h} = ${P} + ${par(h * S)} + ${h * h} = ${h * h + S * h + P}$.`],
      hint: 'Product of the shifted roots, using Vieta.', chk: () => { const old = x => x * x - S * x + P; return old(-h); } };
  }
  const t = ri(1, 5), m = t * t - 1;
  return { q: R`Find all $k$ for which $x^2 + kx + k ${MM.sg(m)} = 0$ has exactly one solution.`.replace(' + 0 = 0', ' = 0'), answer: `${2 - 2 * t}, ${2 + 2 * t}`,
    steps: [R`Discriminant $0$: $k^2 - 4(k ${MM.sg(m)}) = 0$, i.e. $k^2 - 4k ${MM.sg(-4 * m)} = 0$.`.replace(' + 0)', ')').replace(' + 0 =', ' ='), R`$(k - 2)^2 = ${4 * t * t}$, so $k = 2 \pm ${2 * t}$.`],
    hint: R`Set $b^2 - 4ac = 0$; that is a quadratic in $k$.`, chk: () => K.roots(k => k * k - 4 * k - 4 * m, -30, 30) };
},
};
for (const t of templates) t.hard = HARD[t.name];

MM.gens.alg = { name: 'Algebra', templates };
})();
