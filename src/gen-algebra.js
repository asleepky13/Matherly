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

MM.gens.alg = { name: 'Algebra', templates };
})();
