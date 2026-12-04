// selftest.js: runs every generator template N times and verifies every contest problem.
// Browser: Ctrl+Shift+T or ?test=1. Node: `node test.cjs`.
(function () {
'use strict';
const MM = globalThis.MM;
function texError(s) {
  s = String(s);
  if ((s.match(/(?<!\\)\$/g) || []).length % 2) return 'unbalanced $';
  const K = globalThis.katex;
  if (!K) return null;
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g; let m;
  while ((m = re.exec(s))) { try { K.renderToString(m[1] || m[2], { throwOnError: true }); } catch (e) { return 'TeX: ' + e.message.slice(0, 140); } }
  return null;
}

// q.chk(): an independent numeric recomputation. num: number or list; expr: f(x); anti: the integrand.
function chkOK(q) {
  const c = q.chk(), xs = [-1.7, -0.6, 0.35, 1.3, 2.45, 3.1];
  if (q.mode === 'num') {
    const A = MM.items(q.answer); let a = A.parts.map(s => MM.compile(s)(0)), u = [].concat(c);
    if (a.length !== u.length) return `got ${u.join(', ')}`;
    if (!A.ordered) { a.sort((x, y) => x - y); u = u.slice().sort((x, y) => x - y); }
    return a.every((v, i) => MM.close(u[i], v)) || `got ${u.join(', ')}`;
  }
  const F = MM.compile(MM.items(q.answer).parts[0], true);
  for (const x of xs) {
    const want = c(x), got = q.mode === 'anti' ? MM.chk.deriv(F, x, 1e-5) : F(x);
    if (!isFinite(want) || !isFinite(got)) continue;
    if (Math.abs(got - want) > 1e-5 * Math.max(1, Math.abs(want))) return `at x=${x}: ${got} vs ${want}`;
  }
  return true;
}

function testGenerators(N, fails) {
  let runs = 0;
  for (const [key, set] of Object.entries(MM.gens)) set.templates.forEach((tpl, ti) => {
    let shown = 0;
    for (let i = 0; i < N; i++) {
      const d = 1 + (i % 3), problems = []; runs++;
      let q;
      try { q = MM.generate(key, d, ti); } catch (e) { problems.push('threw: ' + e.message); }
      if (q) {
        for (const f of ['questionLatex', 'answer', 'acceptedForms', 'solutionSteps', 'topic', 'difficulty']) if (q[f] === undefined) problems.push('missing ' + f);
        const text = [q.questionLatex, ...q.solutionSteps, q.answerTex, q.answer].join(' ');
        if (/NaN|undefined|Infinity|null|\[object/.test(text)) problems.push('bad token in text');
        if (/\d\.\d*(0{6}|9{6})\d/.test(text)) problems.push('float noise in text');
        if (q.mode === 'num' && !MM.isClean(q.answer)) problems.push('answer not clean: ' + q.answer);
        if (!MM.check(q.answer, q.answer, q.mode)) problems.push('checker rejects canonical answer');
        for (const f of q.acceptedForms) if (!MM.check(f, q.answer, q.mode)) problems.push('checker rejects accepted form ' + f);
        const wrong = q.mode === 'num' ? (MM.items(q.answer).parts.length === 1 ? String(MM.value(q.answer) + 1) : null) : q.answer + (q.mode === 'anti' ? ' + x' : ' + 1');
        if (wrong && MM.check(wrong, q.answer, q.mode)) problems.push('checker accepts a wrong answer');
        if (q.chk) { let r; try { r = chkOK(q); } catch (e) { r = 'threw ' + e.message; } if (r !== true) problems.push('chk mismatch: ' + r); }
        for (const s of [q.questionLatex, ...q.solutionSteps, '$' + q.answerTex + '$', q.hint]) { const e = texError(s); if (e) { problems.push(e + ' in: ' + s.slice(0, 120)); break; } }
      }
      if (problems.length && shown++ < 3) fails.push({ where: `${key} / ${tpl.name} / d${d}`, problems, q: q && q.questionLatex, answer: q && q.answer });
    }
  });
  return runs;
}

function testBank(fails) {
  const ids = new Set();
  for (const p of MM.bank) {
    const problems = [];
    if (ids.has(p.id)) problems.push('duplicate question'); ids.add(p.id);
    if (!p.topic.length || p.topic.some(t => !MM.TOPICS[t])) problems.push('bad topic');
    if (!(p.diff >= 1 && p.diff <= 5)) problems.push('bad difficulty');
    if (!p.sol.length) problems.push('no solution');
    let v = NaN;
    try { v = MM.value(p.ans); } catch (e) { problems.push('answer does not parse'); }
    if (p.choices) {
      if (p.choices.length !== 5) problems.push('needs 5 choices');
      if (!p.choices.includes(p.ans)) problems.push('answer not among choices');
      try { const vals = p.choices.map(MM.value); if (vals.some((a, i) => vals.some((b, j) => j > i && MM.close(a, b)))) problems.push('duplicate choice values'); }
      catch (e) { problems.push('choice does not parse'); }
    }
    if (typeof p.check !== 'function') problems.push('no independent check');
    else { let c; try { c = p.check(); } catch (e) { c = 'threw ' + e.message; } if (!(typeof c === 'number' && MM.close(c, v))) problems.push(`check() gave ${c}, answer ${p.ans} = ${v}`); }
    for (const s of [p.q, ...p.sol, p.hint || '', ...(p.choices || []).map(c => '$' + MM.T(c) + '$'), '$' + MM.T(p.ans) + '$']) { const e = texError(s); if (e) { problems.push(e + ' in: ' + s.slice(0, 100)); break; } }
    if (problems.length) fails.push({ where: 'bank ' + p.id, problems, q: p.q.slice(0, 120), answer: p.ans });
  }
  return MM.bank.length;
}

// checker unit cases: [input, answer, mode, expected]
const CASES = [
  ['1/2', '1/2', 'num', true], ['0.5', '1/2', 'num', true], ['2/4', '1/2', 'num', true], ['0.49', '1/2', 'num', false],
  ['sqrt(3)/2', '√3/2', 'num', true], ['√3/2', '√3/2', 'num', true], ['sqrt3/2', '√3/2', 'num', true], ['3^(1/2)/2', '√3/2', 'num', true],
  ['pi/3', 'π/3', 'num', true], ['π/3', 'π/3', 'num', true], ['1.0472', 'π/3', 'num', false], ['2pi', '2π', 'num', true],
  ['-1', '-1', 'num', true], ['−1', '-1', 'num', true], ['x = 4', '4', 'num', true], ['3, 1', '1, 3', 'num', true],
  ['(3, 1)', '(1, 3)', 'num', false], ['(1, 3)', '(1, 3)', 'num', true], ['2√3', '2√3', 'num', true], ['2sqrt(3)', '2√3', 'num', true],
  ['68%', '0.68', 'num', true], ['120°', '120', 'num', true], ['1/3', '0.3333', 'num', false],
  ['y = 3x - 4', '3x - 4', 'expr', true], ['3x-5', '3x - 4', 'expr', false], ['x^3 + 2x + C', 'x^3 + 2x', 'anti', true], ['x^3 + 2x + 7', 'x^3 + 2x', 'anti', true],
  ['(x+3)/(x-2)', '(x + 3)/(x - 2)', 'expr', true], ['x', '4', 'num', false], ['', '4', 'num', false], ['2e^(3x) - 4cos(x)', '2e^(3x) - 4cos(x)', 'anti', true],
];
function testChecker(fails) {
  for (const [inp, ans, mode, exp] of CASES) if (MM.check(inp, ans, mode) !== exp) fails.push({ where: 'checker', problems: [`check(${inp}, ${ans}, ${mode}) should be ${exp}`] });
  return CASES.length;
}

MM.selfTest = function (N = 500) {
  const fails = [], t0 = Date.now();
  const cases = testChecker(fails), runs = testGenerators(N, fails), bank = testBank(fails);
  return { cases, runs, bank, fails, ms: Date.now() - t0, templates: Object.values(MM.gens).reduce((a, s) => a + s.templates.length, 0) };
};
})();
