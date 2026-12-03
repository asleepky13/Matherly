// Inlines src/ into one self-contained index.html. Run: node build.cjs
const fs = require('fs'), path = require('path');
const src = f => path.join(__dirname, 'src', f);
const banks = fs.readdirSync(path.join(__dirname, 'src')).filter(f => /^bank-.*\.js$/.test(f)).sort();
const FILES = ['core.js', 'gen-calculus.js', 'gen-algebra.js', 'gen-trig.js', 'gen-geometry.js', 'gen-probstats.js', ...banks, 'selftest.js'];
module.exports = { FILES, src };

if (require.main === module) {
  const scripts = [...FILES, 'ui.js'].map(f => {
    const code = fs.readFileSync(src(f), 'utf8');
    if (/<\/script/i.test(code)) throw Error(f + ' contains </script');
    return `<script id="${f.replace('.js', '')}">\n${code}\n</script>`;
  }).join('\n');
  const html = fs.readFileSync(src('shell.html'), 'utf8').replace('<!-- SCRIPTS -->', () => scripts);
  fs.writeFileSync(path.join(__dirname, 'index.html'), html);
  console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
}
