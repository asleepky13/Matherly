// Runs the in-app self-test under Node, with KaTeX so TeX errors are caught too. Run: node test.cjs [N]
const fs = require('fs'), vm = require('vm');
const { FILES, src } = require('./build.cjs');
try { globalThis.katex = require('katex'); } catch (e) { console.warn('katex not installed: TeX not checked'); }
for (const f of FILES) vm.runInThisContext(fs.readFileSync(src(f), 'utf8'), { filename: f });
const r = MM.selfTest(+process.argv[2] || 500);
for (const f of r.fails) console.log('FAIL', f.where, '\n  ', f.problems.join('; '), f.q ? '\n   Q: ' + f.q : '', f.answer ? '\n   A: ' + f.answer : '');
console.log(`checker cases ${r.cases}, templates ${r.templates}, generator runs ${r.runs}, bank problems ${r.bank}, failures ${r.fails.length}, ${r.ms} ms`);
process.exit(r.fails.length ? 1 : 0);
