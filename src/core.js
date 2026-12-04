// core.js: shared helpers, the answer parser/checker, and ascii -> TeX conversion.
(function () {
'use strict';
const MM = globalThis.MM = globalThis.MM || { gens: {}, bank: [] };

// ---------- random + integer helpers ----------
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const nz = (a, b) => { let v; do v = ri(a, b); while (v === 0); return v; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const fact = n => n <= 1 ? 1 : n * fact(n - 1);
const lv = (d, ...opts) => opts[Math.min(d, opts.length) - 1]; // pick by tier 1..3 (gen tiers; Practice Easy/Medium = tiers 2/3)

// ---------- ascii answer formatting ----------
function frac(n, d = 1) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1; n /= g; d /= g;
  return d === 1 ? String(n) : n + '/' + d;
}
// c*sqrt(r)/d, simplified
function rad(c, r, d = 1) {
  if (r === 0 || c === 0) return '0';
  for (let k = Math.floor(Math.sqrt(r)); k > 1; k--) if (r % (k * k) === 0) { c *= k; r /= k * k; break; }
  if (d < 0) { c = -c; d = -d; }
  const g = gcd(c, d); c /= g; d /= g;
  if (r === 1) return frac(c, d);
  const s = (c === -1 ? '-' : c === 1 ? '' : c) + '√' + r;
  return d === 1 ? s : s + '/' + d;
}
// n*pi/d
function pim(n, d = 1) {
  if (n === 0) return '0';
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  const s = (n === -1 ? '-' : n === 1 ? '' : n) + 'π';
  return d === 1 ? s : s + '/' + d;
}
const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const SQF = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30, 31, 33, 34, 35, 37, 39, 41];
// Express a float as a clean ascii form (fraction, p√q/r, pπ/r) or null.
function nice(v) {
  if (!isFinite(v)) return null;
  const eq = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
  for (let d = 1; d <= 48; d++) { const n = Math.round(v * d); if (eq(v * d, n)) return frac(n, d); }
  for (const q of SQF) for (let d = 1; d <= 24; d++) { const n = Math.round(v * d / Math.sqrt(q)); if (n && eq(v * d / Math.sqrt(q), n)) return rad(n, q, d); }
  for (let d = 1; d <= 24; d++) { const n = Math.round(v * d / Math.PI); if (n && eq(v * d / Math.PI, n)) return pim(n, d); }
  return null;
}

// ---------- TeX helpers ----------
const cf = (k, v = 'x') => k === 1 ? v : k === -1 ? '-' + v : k + v; // coefficient * var
// signed term for building expressions: sg(3,'x') -> ' + 3x', sg(-1,'x') -> ' - x'
const sg = (k, v = '') => (k < 0 ? ' - ' : ' + ') + (Math.abs(k) === 1 && v ? '' : Math.abs(k)) + v;
// polynomial from descending coefficients; entries may be ints or [num, den]. ascii-safe when ints and powers <= 9.
function poly(cs, v = 'x') {
  const n = cs.length - 1; let s = '';
  cs.forEach((c, i) => {
    const p = n - i, val = Array.isArray(c) ? c[0] / c[1] : c;
    if (!val) return;
    const neg = val < 0;
    let a;
    if (Array.isArray(c)) { const f = frac(Math.abs(c[0]), Math.abs(c[1])); a = f === '1' && p ? '' : T(f); }
    else a = Math.abs(c) === 1 && p ? '' : String(Math.abs(c));
    const term = a + (p ? v + (p > 1 ? '^' + p : '') : '');
    s += s ? (neg ? ' - ' : ' + ') + term : (neg ? '-' : '') + term;
  });
  return s || '0';
}

function splitTop(s, ch = ',') {
  const out = []; let depth = 0, cur = '';
  for (const c of s) {
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (c === ch && depth === 0) { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur);
  return out;
}
const unwrap = s => (/^\(.*\)$/.test(s) && balanced(s.slice(1, -1))) ? s.slice(1, -1) : s;
function balanced(s) { let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')' && --d < 0) return false; } return d === 0; }
// top-level + or - after the first character?
function hasPM(s) { let d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if (d === 0 && i > 0 && (c === '+' || c === '-') && s[i - 1] !== '^') return true; } return false; }
function topIndex(s, ch) { let d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; else if (c === ')') d--; else if (c === ch && d === 0) return i; } return -1; }

// ascii answer -> TeX
function T(s) {
  s = String(s).trim();
  const parts = splitTop(s);
  if (parts.length > 1) return parts.map(T).join(',\\ ');
  if (/^\(.*\)$/.test(s) && balanced(s.slice(1, -1)) && splitTop(s.slice(1, -1)).length > 1) return '\\left(' + T(s.slice(1, -1)) + '\\right)';
  const i = topIndex(s, '/');
  if (i > 0 && topIndex(s.slice(i + 1), '/') < 0) {
    let n = s.slice(0, i).trim(), d = s.slice(i + 1).trim(), neg = '';
    if (n[0] === '-' && !hasPM(n.slice(1))) { neg = '-'; n = n.slice(1); }
    if (!hasPM(n) && !hasPM(d)) return neg + '\\frac{' + T(unwrap(n)) + '}{' + T(unwrap(d)) + '}';
  }
  return s
    .replace(/√\(([^()]*)\)/g, '\\sqrt{$1}').replace(/√(\d+|x)/g, '\\sqrt{$1}')
    .replace(/π/g, '\\pi ').replace(/\*/g, '\\cdot ')
    .replace(/\^\(([^()]*)\)/g, '^{$1}').replace(/\b(sin|cos|tan|ln|log)\b/g, '\\$1 ');
}

// ---------- parser ----------
const WORDS = ['sqrt', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'pi', 'π', '√', 'e', 'x'];
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: v => 1 / Math.cos(v), csc: v => 1 / Math.sin(v), cot: v => 1 / Math.tan(v), ln: Math.log, log: Math.log10, '√': Math.sqrt };
function tokenize(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[\d.]/.test(c)) { const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw Error('number'); t.push(parseFloat(m[0])); i += m[0].length; continue; }
    if ('+-*/^(),%'.includes(c)) { t.push(c); i++; continue; }
    const w = WORDS.find(w => s.startsWith(w, i));
    if (!w) throw Error('unknown symbol ' + c);
    t.push(w === 'pi' ? 'π' : w === 'sqrt' ? '√' : w); i += w.length;
  }
  return t;
}
function compile(src, allowX) {
  const t = tokenize(src); let p = 0;
  const peek = () => t[p];
  const isAtom = tk => tk !== undefined && (typeof tk === 'number' || tk === '(' || tk === 'π' || tk === 'e' || tk === 'x' || Object.prototype.hasOwnProperty.call(FN, tk));
  function expr() { let f = term(); while (peek() === '+' || peek() === '-') { const op = t[p++], g = term(), h = f; f = op === '+' ? x => h(x) + g(x) : x => h(x) - g(x); } return f; }
  function term() {
    let f = unary();
    for (;;) {
      const tk = peek(); let op;
      if (tk === '*' || tk === '/') { op = tk; p++; } else if (isAtom(tk)) op = '*'; else return f;
      const g = unary(), h = f; f = op === '*' ? x => h(x) * g(x) : x => h(x) / g(x);
    }
  }
  function unary() { if (peek() === '-') { p++; const g = unary(); return x => -g(x); } if (peek() === '+') { p++; return unary(); } return power(); }
  function power() { const b = postfix(); if (peek() === '^') { p++; const e = unary(); return x => Math.pow(b(x), e(x)); } return b; }
  function postfix() { let f = primary(); while (peek() === '%') { p++; const g = f; f = x => g(x) / 100; } return f; }
  function primary() {
    const tk = t[p++];
    if (typeof tk === 'number') return () => tk;
    if (tk === 'π') return () => Math.PI;
    if (tk === 'e') return () => Math.E;
    if (tk === 'x') { if (!allowX) throw Error('x'); return x => x; }
    if (tk === '(') { const f = expr(); if (t[p++] !== ')') throw Error('missing )'); return f; }
    if (Object.prototype.hasOwnProperty.call(FN, tk)) { const fn = FN[tk]; const g = tk === '√' || peek() === '(' ? postfix() : power(); return x => fn(g(x)); }
    throw Error('unexpected ' + tk);
  }
  if (!t.length) throw Error('empty');
  const f = expr();
  if (p !== t.length) throw Error('trailing input');
  return f;
}
function norm(s) {
  return String(s).toLowerCase().replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/')
    .replace(/\*\*/g, '^').replace(/°|degrees?|deg/g, '').replace(/\s+/g, '');
}
// strip "x=", "f(x)=", "+c" per item
const cleanItem = s => s.replace(/^([a-zθ]\([a-z]\)|[a-zθ])=/, '').replace(/\+c$/, '');
function items(s) {
  let str = norm(s), ordered = false;
  if (/^\(.*\)$/.test(str) && balanced(str.slice(1, -1)) && splitTop(str.slice(1, -1)).length > 1) { ordered = true; str = str.slice(1, -1); }
  return { ordered, parts: splitTop(str).map(cleanItem) };
}
const value = s => compile(items(s).parts[0])(0);
// can the input be read at all? (used by UI so typos aren't graded)
function readable(input, mode = 'num') {
  try { const U = items(input); return U.parts.every(p => p && isFinite(compile(p, mode !== 'num')(1.234))); } catch (e) { return false; }
}
function check(input, answer, mode = 'num') {
  try {
    const A = items(answer), U = items(input);
    if (A.parts.length !== U.parts.length || U.parts.some(s => !s)) return false;
    if (mode === 'num') {
      let a = A.parts.map(s => compile(s)(0)), u = U.parts.map(s => compile(s)(0));
      if (u.some(v => !isFinite(v))) return false;
      if (!A.ordered) { a = a.sort((x, y) => x - y); u = u.sort((x, y) => x - y); }
      return a.every((v, i) => close(u[i], v));
    }
    // 'expr' = same function of x; 'anti' = same up to a constant
    const f = compile(A.parts[0], true), g = compile(U.parts[0], true);
    let off = null, n = 0;
    for (const x of [-1.7, -0.6, 0.35, 1.3, 2.45, 3.1]) {
      const a = f(x), b = g(x);
      if (!isFinite(a)) continue;
      if (!isFinite(b)) return false;
      n++;
      if (mode === 'expr') { if (!close(b, a)) return false; }
      else { const d = b - a; if (off === null) off = d; else if (!close(d, off)) return false; }
    }
    return n > 0;
  } catch (e) { return false; }
}
const CLEAN = [/^-?\d+(\.\d{1,4})?$/, /^-?\d*(√\d+|π)?(\/\d+)?$/, /^-?\(?-?\d*√?\d*[+-]\d*√\d+\)?(\/\d+)?$/];
function isClean(ans) {
  try { return items(ans).parts.every(s => s && CLEAN.some(r => r.test(s)) && Math.abs(compile(s)(0)) < 1e5); } catch (e) { return false; }
}

// ---------- generator plumbing ----------
function finalize(q, topic, difficulty) {
  const mode = q.mode || 'num';
  const alts = new Set(q.alts || []);
  if (mode === 'num') {
    const plain = q.answer.replace(/√(\d+)/g, 'sqrt($1)').replace(/π/g, 'pi');
    if (plain !== q.answer) alts.add(plain);
    if (items(q.answer).parts.length === 1 && !/^-?\d+(\.\d+)?$/.test(q.answer)) {
      const v = value(q.answer), r = +v.toFixed(4);
      if (Math.abs(r - v) < 1e-12) alts.add(String(r));
    }
  }
  return {
    questionLatex: q.q, answer: q.answer, answerTex: q.answerTex || T(q.answer), acceptedForms: [...alts],
    solutionSteps: q.steps, hint: q.hint || '', topic, difficulty, mode,
  };
}
// returns a finished question from a random template of `topic`
function generate(topic, d, tIdx) {
  const set = MM.gens[topic];
  for (let tries = 0; tries < 50; tries++) {
    const tpl = tIdx == null ? pick(set.templates) : set.templates[tIdx];
    // Easy/Medium reuse the old Medium/Hard tiers; Hard is each template's own much harder variant
    const q = d >= 3 ? tpl.hard() : tpl.gen(d + 1);
    if (q) { const out = finalize(q, topic, d); out.template = tpl.name; if (q.chk) out.chk = q.chk; return out; }
  }
  throw Error('generator failed: ' + topic);
}

// ---------- contest bank ----------
// Bank files call MM.addBank([...]). `sol` may be an array or one string with a step per line.
const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const TOPICS = { calc: 'Calculus', alg: 'Algebra', trig: 'Trigonometry', geo: 'Geometry', prob: 'Probability & Statistics', nt: 'Number Theory', logic: 'Logic & Puzzles' };
function addBank(list) {
  for (const p of list) MM.bank.push({ ...p, id: 'c' + hash(p.q), topic: [].concat(p.topic),
    sol: Array.isArray(p.sol) ? p.sol : String(p.sol).split('\n').map(s => s.trim()).filter(Boolean) });
}

// Brute-force / numeric helpers used by the bank's independent check() functions.
const chk = {
  count(a, b, p) { let c = 0; for (let i = a; i <= b; i++) if (p(i)) c++; return c; },
  sum(a, b, f) { let s = 0; for (let i = a; i <= b; i++) s += f(i); return s; },
  isPrime(n) { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; },
  divisors(n) { const o = []; for (let d = 1; d <= n; d++) if (n % d === 0) o.push(d); return o; },
  gcd,
  modpow(b, e, m) { let r = 1n, B = BigInt(b) % BigInt(m), E = BigInt(e); const M = BigInt(m); while (E > 0n) { if (E & 1n) r = r * B % M; B = B * B % M; E >>= 1n; } return Number(r); },
  simpson(f, a, b, n = 20000) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; },
  // all sign-change roots of f on [a, b]
  roots(f, a, b, n = 100000) {
    const out = []; let x0 = a, f0 = f(a);
    for (let i = 1; i <= n; i++) {
      const x1 = a + (b - a) * i / n, f1 = f(x1);
      if (f0 === 0) out.push(x0);
      else if (f0 * f1 < 0) { let lo = x0, hi = x1; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } out.push((lo + hi) / 2); }
      x0 = x1; f0 = f1;
    }
    return out;
  },
  // Richardson-extrapolated one-sided limit of f at x0
  limit(f, x0 = 0, side = 1) { const T = []; for (let k = 0; k < 6; k++) { T.push([f(x0 + side * 0.01 / 2 ** k)]); for (let j = 1; j <= k; j++) T[k][j] = (2 ** j * T[k][j - 1] - T[k - 1][j - 1]) / (2 ** j - 1); } return T[5][5]; },
  deriv: (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h),
  deriv2: (f, x, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h),
  maxOn(f, a, b, n = 400000) { let m = -Infinity; for (let i = 0; i <= n; i++) m = Math.max(m, f(a + (b - a) * i / n)); return m; },
  minOn(f, a, b, n = 400000) { let m = Infinity; for (let i = 0; i <= n; i++) m = Math.min(m, f(a + (b - a) * i / n)); return m; },
  perms(arr) { if (arr.length <= 1) return [arr]; const o = []; arr.forEach((x, i) => { for (const p of chk.perms([...arr.slice(0, i), ...arr.slice(i + 1)])) o.push([x, ...p]); }); return o; },
  combos(arr, k) { if (!k) return [[]]; if (arr.length < k) return []; const [h, ...t] = arr; return [...chk.combos(t, k - 1).map(c => [h, ...c]), ...chk.combos(t, k)]; },
  area(pts) { let s = 0; pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; s += x * v - u * y; }); return Math.abs(s) / 2; },
  dist: (p, q) => Math.hypot(...p.map((v, i) => v - q[i])),
};

Object.assign(MM, { TOPICS, addBank, chk, ri, pick, nz, gcd, shuffle, C, fact, lv, frac, rad, pim, nice, close, cf, sg, poly, T, splitTop, compile, norm, items, value, readable, check, isClean, finalize, generate });
})();
