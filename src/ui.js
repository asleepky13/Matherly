// ui.js: tabs, question card, modes, stats, keyboard, self-test overlay.
(function () {
'use strict';
const MM = globalThis.MM;
const $ = s => document.querySelector(s);
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : String(k));
  return e;
};
const KD = [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }];
function math(el, s) {
  el.textContent = s;
  if (window.renderMathInElement) try { renderMathInElement(el, { delimiters: KD, throwOnError: false }); } catch (e) { /* leave raw TeX */ }
  return el;
}
const tex = s => '$' + MM.T(s) + '$';
const pct = (c, a) => a ? Math.round(100 * c / a) + '%' : '–';
const GEN = ['calc', 'alg', 'trig', 'geo', 'prob'];
const DIFF = ['Easy', 'Medium', 'Hard'];

// ---------- storage ----------
const KEY = 'headwork-v1';
const blank = () => ({ topics: {}, streak: 0, best: 0, total: 0, correct: 0, sprint: {}, review: [],
  prefs: { topics: [...GEN], diff: 1, dur: 60, cTopics: [], cDiffs: [], cTimer: 0 } });
let S = blank();
try { const saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) S = { ...S, ...saved, prefs: { ...S.prefs, ...saved.prefs } }; } catch (e) { /* corrupt or blocked storage: start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode / quota: keep in memory */ } };

function record(q, ok) {
  for (const t of q.topics) { const r = S.topics[t] || (S.topics[t] = { a: 0, c: 0 }); r.a++; if (ok) r.c++; }
  S.total++; if (ok) S.correct++;
  S.streak = ok ? S.streak + 1 : 0; S.best = Math.max(S.best, S.streak);
  const i = S.review.findIndex(r => r.key === q.key);
  if (!ok && i < 0) S.review.push(q);
  if (ok && i >= 0 && q.fromReview) S.review.splice(i, 1);
  if (S.review.length > 300) S.review.shift();
  save();
}

// ---------- question objects ----------
const fromGen = g => ({ key: 'g:' + g.questionLatex, q: g.questionLatex, ans: g.answer, ansTex: g.answerTex, mode: g.mode,
  steps: g.solutionSteps, hint: g.hint, topics: [g.topic], label: MM.TOPICS[g.topic] + ' · ' + DIFF[g.difficulty - 1] });
const fromBank = p => ({ key: 'b:' + p.id, q: p.q, ans: p.ans, ansTex: MM.T(p.ans), mode: 'num', steps: p.sol, hint: p.hint || '',
  topics: p.topic, choices: p.choices ? MM.shuffle([...p.choices]) : null, label: 'Contest · ' + p.topic.map(t => MM.TOPICS[t]).join(', ') + ' · ' + '★'.repeat(p.diff) });

// ---------- the question card ----------
// opts: onDone(ok, ms), next(), timeLimit (s), sprint (bool), tools (hint/solution buttons)
let cur = null;
function ask(root, q, opts = {}) {
  root.replaceChildren();
  let done = false, timer = null;
  const t0 = performance.now();
  const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
  const hintBox = math(h('div', { class: 'hint hidden' }), q.hint ? 'Hint: ' + q.hint : '');
  const sol = h('div', { class: 'sol hidden' },
    h('ol', {}, q.steps.map(s => math(h('li'), s))),
    math(h('div', { class: 'final' }), 'Answer: $' + q.ansTex + '$'));
  const clock = h('span', { class: 'clock' });
  const card = h('div', { class: 'panel card' }, h('div', { class: 'meta' }, h('span', {}, q.label), clock), math(h('div', { class: 'q' }), q.q));

  let input = null; const btns = [];
  if (q.choices) {
    const box = h('div', { class: 'choices' });
    q.choices.forEach((c, i) => {
      const b = h('button', { class: 'choice', onclick: () => submit(c) }, h('span', { class: 'key' }, 'ABCDE'[i]), math(h('span'), tex(c)));
      b.dataset.v = c; btns.push(b); box.append(b);
    });
    card.append(box);
  } else {
    const preview = h('div', { class: 'preview', 'aria-hidden': 'true' });
    input = h('input', { class: 'ans', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer',
      placeholder: q.mode === 'num' ? 'e.g. 3/4, sqrt(2)/2, 2pi, -1' : 'an expression in x, e.g. 3x^2 + 2x' });
    input.addEventListener('input', () => {
      const v = input.value.trim();
      if (!v || !window.katex) { preview.textContent = ''; return; }
      try { katex.render(MM.T(v), preview, { throwOnError: false }); } catch (e) { preview.textContent = ''; }
      fb.textContent = ''; fb.className = 'fb';
    });
    card.append(h('div', { class: 'row' }, input, h('button', { class: 'btn primary', onclick: () => submit(input.value) }, 'Submit')), preview,
      h('div', { class: 'syntax' }, q.mode === 'num' ? 'Fractions, sqrt( ) or √, pi or π, ^ for powers. Several answers: separate with commas.' : 'Use x, ^, sqrt( ), sin( ), e^( ), ln( ). Constant of integration optional.'));
  }

  const hintBtn = h('button', { class: 'btn ghost', onclick: () => hintBox.classList.remove('hidden'), disabled: !q.hint }, 'Hint');
  const solBtn = h('button', { class: 'btn ghost', title: 'Reveals the answer; counts as incorrect', onclick: () => finish(false, 'Solution shown') }, 'Show solution');
  const skipBtn = h('button', { class: 'btn ghost', title: 'Counts as incorrect', onclick: () => finish(false, 'Skipped') }, 'Skip');
  const nextBtn = h('button', { class: 'btn primary hidden', onclick: () => opts.next() }, 'Next ›');
  card.append(h('div', { class: 'actions' }, opts.sprint ? null : [hintBtn, solBtn], skipBtn, h('span', { class: 'spacer' }), nextBtn), fb, hintBox, sol,
    h('div', { class: 'kbd' }, h('kbd', {}, 'Enter'), ' submit / next  ', h('kbd', {}, 'N'), ' next', q.choices ? ['  ', h('kbd', {}, 'A'), '–', h('kbd', {}, 'E'), ' choose'] : ''));
  root.append(card);

  if (opts.timeLimit) {
    const end = t0 + opts.timeLimit * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      clock.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      clock.classList.toggle('low', left <= 10);
      if (left <= 0) finish(false, "Time's up");
    };
    tick(); timer = setInterval(tick, 250);
  }

  function submit(v) {
    if (done) return;
    if (!q.choices) {
      if (!v.trim()) return;
      if (!MM.readable(v, q.mode)) { fb.textContent = "Can't read that. Check the syntax (not graded)."; fb.className = 'fb warn'; return; }
    }
    const ok = q.choices ? v === q.ans : MM.check(v, q.ans, q.mode);
    btns.forEach(b => { if (b.dataset.v === v && !ok) b.classList.add('wrong'); });
    finish(ok, ok ? 'Correct!' : 'Not quite.');
  }
  function finish(ok, msg) {
    if (done) return;
    done = true; clearInterval(timer);
    const ms = performance.now() - t0;
    if (input) input.disabled = true;
    btns.forEach(b => { b.disabled = true; if (b.dataset.v === q.ans) b.classList.add('right'); });
    [hintBtn, solBtn, skipBtn].forEach(b => b.disabled = true);
    fb.className = 'fb ' + (ok ? 'good' : 'bad');
    math(fb, ok ? msg : msg + ' Answer: $' + q.ansTex + '$');
    card.classList.add(ok ? 'flash-good' : 'flash-bad');
    if (!opts.sprint) { sol.classList.remove('hidden'); nextBtn.classList.remove('hidden'); nextBtn.focus(); }
    opts.onDone && opts.onDone(ok, ms);
  }
  cur = {
    done: () => done,
    submit: () => input ? submit(input.value) : null,
    choose: i => btns[i] && submit(btns[i].dataset.v),
    next: () => done && !opts.sprint && opts.next(),
    stop: () => clearInterval(timer),
  };
  if (input) input.focus({ preventScroll: true });
  return cur;
}

// ---------- shared widgets ----------
function chips(list, selected, onChange, multi = true) {
  const box = h('div', { class: 'chips' });
  const paint = () => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', String(multi ? selected.includes(list[i][0]) : selected[0] === list[i][0])));
  list.forEach(([val, label]) => box.append(h('button', { class: 'chip', onclick: () => {
    if (!multi) selected.splice(0, selected.length, val);
    else if (selected.includes(val)) selected.splice(selected.indexOf(val), 1);
    else selected.push(val);
    if (multi && !selected.length && !onChange.allowEmpty) selected.push(val);
    paint(); onChange(selected); save();
  } }, label)));
  paint();
  return box;
}
const field = (label, el) => h('div', {}, h('label', { class: 'h' }, label), el);
function topicDiffControls() {
  const diff = [S.prefs.diff];
  return [
    field('Topics', chips(GEN.map(t => [t, MM.TOPICS[t]]), S.prefs.topics, () => {})),
    field('Difficulty', chips(DIFF.map((d, i) => [i + 1, d]), diff, v => { S.prefs.diff = v[0]; }, false)),
  ];
}
const genQ = () => fromGen(MM.generate(MM.pick(S.prefs.topics), S.prefs.diff));

// ---------- views ----------
const views = {
  practice(app) {
    let n = 0, c = 0;
    const score = h('span', { class: 'syntax' });
    const area = h('div');
    const next = () => { const q = genQ(); ask(area, q, { next, onDone: ok => { record(q, ok); n++; if (ok) c++; score.textContent = `This session: ${c} / ${n} correct`; } }); };
    app.append(h('div', { class: 'panel controls' }, topicDiffControls(), score), area);
    next();
  },

  sprint(app) {
    const dur = [S.prefs.dur];
    const area = h('div');
    const setup = () => {
      area.replaceChildren(h('div', { class: 'panel' }, h('p', { class: 'syntax' }, 'Answer as many as you can. Wrong answers and skips show the answer briefly, then move on.'),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: start }, 'Start sprint'),
          h('span', { class: 'syntax', style: 'align-self:center' }, 'Best: ' + (S.sprint[dur[0]] ? S.sprint[dur[0]].score : '–')))));
    };
    app.append(h('div', { class: 'panel controls' },
      field('Duration', chips([[60, '60 s'], [180, '3 min'], [300, '5 min']], dur, v => { S.prefs.dur = v[0]; setup(); }, false)),
      topicDiffControls()), area);
    setup();

    function start() {
      const D = dur[0], end = performance.now() + D * 1000;
      let n = 0, c = 0, ms = 0, over = false, q, pending = null;
      const clock = h('div', { class: 'big' }), sc = h('div', { class: 'big' });
      const qa = h('div');
      area.replaceChildren(h('div', { class: 'panel grid' },
        h('div', { class: 'tile' }, h('div', { class: 'k' }, 'Time'), clock), h('div', { class: 'tile' }, h('div', { class: 'k' }, 'Score'), sc)), qa);
      const tick = () => {
        const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
        clock.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
        clock.classList.toggle('low', left <= 10); sc.textContent = c;
        if (left <= 0) stop();
      };
      const iv = setInterval(tick, 200); tick();
      const next = () => { if (over) return; q = genQ(); ask(qa, q, { sprint: true, onDone: (ok, t) => {
        record(q, ok); n++; ms += t; if (ok) c++; tick();
        pending = setTimeout(next, ok ? 350 : 1600);
      } }); };
      next();
      function stop() {
        if (over) return; over = true; clearInterval(iv); clearTimeout(pending); cur && cur.stop(); cur = null;
        const prev = S.sprint[D], best = !prev || c > prev.score;
        if (best) { S.sprint[D] = { score: c, n, acc: n ? c / n : 0, date: new Date().toISOString().slice(0, 10) }; save(); }
        area.replaceChildren(h('div', { class: 'panel' }, h('h2', {}, best && c ? 'New best!' : "Time's up"),
          h('div', { class: 'grid' },
            [['Score', c], ['Answered', n], ['Accuracy', pct(c, n)], ['Avg time', n ? (ms / n / 1000).toFixed(1) + ' s' : '–'], ['Best', S.sprint[D].score]]
              .map(([k, v]) => h('div', { class: 'tile' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v)))),
          h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: start }, 'Go again'), h('button', { class: 'btn', onclick: setup }, 'Back'))));
      }
      stopSprint = stop;
    }
  },

  contest(app) {
    const P = S.prefs, seen = new Set();
    const ALL = Object.keys(MM.TOPICS).filter(t => MM.bank.some(p => p.topic.includes(t)));
    const DIFFS = [1, 2, 3, 4, 5].filter(d => MM.bank.some(p => p.diff === d));
    // drop saved filters that no longer match anything in the bank
    P.cTopics = P.cTopics.filter(t => ALL.includes(t)); P.cDiffs = P.cDiffs.filter(d => DIFFS.includes(d));
    const timer = [P.cTimer];
    let n = 0, c = 0;
    const info = h('span', { class: 'syntax' }), area = h('div');
    const pool = () => MM.bank.filter(p => (!P.cTopics.length || p.topic.some(t => P.cTopics.includes(t))) && (!P.cDiffs.length || P.cDiffs.includes(p.diff)));
    const upd = () => { info.textContent = `${pool().length} problems match · session ${c} / ${n}`; };
    const any = f => (f.allowEmpty = true, f);
    app.append(h('div', { class: 'panel controls' },
      field('Topics (none = all)', chips(ALL.map(t => [t, MM.TOPICS[t]]), P.cTopics, any(upd))),
      field('Difficulty (none = all)', chips(DIFFS.map(d => [d, '★'.repeat(d)]), P.cDiffs, any(upd))),
      field('Timer per problem', chips([[0, 'Off'], [60, '1 min'], [120, '2 min'], [180, '3 min'], [300, '5 min']], timer, v => { P.cTimer = v[0]; }, false)),
      h('div', { class: 'row', style: 'align-items:center;justify-content:space-between' }, info, h('button', { class: 'btn', onclick: () => next() }, 'New problem'))), area);
    const next = () => {
      let list = pool();
      if (!list.length) { cur = null; area.replaceChildren(h('div', { class: 'panel empty' }, 'No problems match these filters.')); return; }
      if (list.every(p => seen.has(p.id))) seen.clear();
      list = list.filter(p => !seen.has(p.id));
      const p = MM.pick(list); seen.add(p.id);
      const q = fromBank(p);
      ask(area, q, { next, timeLimit: P.cTimer, onDone: ok => { record(q, ok); n++; if (ok) c++; upd(); } });
    };
    upd(); next();
  },

  review(app) {
    const area = h('div');
    app.append(area);
    const menu = () => {
      cur = null;
      area.replaceChildren(h('div', { class: 'panel' },
        S.review.length
          ? [h('h2', {}, `${S.review.length} question${S.review.length > 1 ? 's' : ''} to review`),
             h('p', { class: 'syntax' }, 'Questions you missed land here. Get one right in Review and it leaves the list.'),
             h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: run }, 'Start review'),
               h('button', { class: 'btn ghost', onclick: () => { if (confirm('Clear the review list?')) { S.review = []; save(); menu(); } } }, 'Clear list'))]
          : h('div', { class: 'empty' }, 'Nothing to review. Missed questions from any mode show up here.')));
    };
    function run() {
      const queue = S.review.slice(); let i = 0, c = 0;
      const next = () => {
        if (i >= queue.length) { cur = null; area.replaceChildren(h('div', { class: 'panel' }, h('h2', {}, `Review done: ${c} / ${queue.length}`),
          h('div', { class: 'actions' }, h('button', { class: 'btn primary', onclick: menu }, 'Back')))); return; }
        const q = { ...queue[i++], fromReview: true };
        ask(area, q, { next, onDone: ok => { record(q, ok); if (ok) c++; } });
        area.firstChild.querySelector('.meta span').textContent = `Review ${i} / ${queue.length} · ${q.label}`;
      };
      next();
    }
    menu();
  },

  stats(app) {
    const rows = Object.keys(MM.TOPICS).map(t => ({ t, ...(S.topics[t] || { a: 0, c: 0 }) }));
    const rated = rows.filter(r => r.a >= 5).sort((x, y) => x.c / x.a - y.c / y.a);
    const weak = new Set(rated.length > 1 ? rated.slice(0, 2).filter(r => r.c < r.a).map(r => r.t) : []);
    const tile = (k, v) => h('div', { class: 'tile' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v));
    app.append(
      h('div', { class: 'panel' }, h('div', { class: 'grid' }, tile('Answered', S.total), tile('Accuracy', pct(S.correct, S.total)),
        tile('Current streak', S.streak), tile('Best streak', S.best), tile('To review', S.review.length))),
      h('div', { class: 'panel' }, h('h2', {}, 'By topic'),
        h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Topic'), h('th', { class: 'n' }, 'Right'), h('th', { class: 'n' }, 'Tried'), h('th', { class: 'n' }, 'Accuracy'), h('th', {}, ''))),
          h('tbody', {}, rows.map(r => h('tr', { class: weak.has(r.t) ? 'weak' : '' }, h('td', {}, MM.TOPICS[r.t]), h('td', { class: 'n' }, r.c), h('td', { class: 'n' }, r.a),
            h('td', { class: 'n' }, pct(r.c, r.a)), h('td', {}, h('div', { class: 'meter' }, h('i', { style: `width:${r.a ? 100 * r.c / r.a : 0}%` }))))))),
        h('p', { class: 'syntax' }, 'Weakest topics are flagged once a topic has at least 5 attempts. Contest problems count toward every topic they are tagged with.')),
      h('div', { class: 'panel' }, h('h2', {}, 'Best sprints'),
        h('div', { class: 'grid' }, [[60, '60 s'], [180, '3 min'], [300, '5 min']].map(([d, l]) => {
          const b = S.sprint[d];
          return h('div', { class: 'tile' }, h('div', { class: 'k' }, l), h('div', { class: 'v' }, b ? b.score : '–'), h('div', { class: 'syntax' }, b ? `${pct(b.acc * 100, 100)} accuracy · ${b.date}` : 'no sprint yet'));
        }))),
      h('div', { class: 'actions' }, h('span', { class: 'spacer' }), h('button', { class: 'btn ghost', onclick: () => {
        if (confirm('Reset all stats, sprint records and the review list?')) { const prefs = S.prefs; S = blank(); S.prefs = prefs; save(); show('stats'); }
      } }, 'Reset stats')));
  },
};

// ---------- tabs ----------
const TABS = [['practice', 'Practice'], ['sprint', 'Sprint'], ['contest', 'Contest'], ['review', 'Review'], ['stats', 'Stats']];
let stopSprint = null;
function show(name) {
  if (stopSprint) { const s = stopSprint; stopSprint = null; s(); }
  if (cur) cur.stop(); cur = null;
  const app = $('#app'); app.replaceChildren();
  [...$('#tabs').children].forEach(b => b.setAttribute('aria-selected', String(b.dataset.v === name)));
  try { localStorage.setItem(KEY + '-tab', name); } catch (e) { /* ignore */ }
  views[name](app);
}

// ---------- self-test ----------
function runSelfTest() {
  const dlg = $('#testDlg'), out = $('#testOut');
  out.textContent = 'Running every generator 500 times and checking every contest problem…';
  if (!dlg.open) dlg.showModal();
  setTimeout(() => {
    const r = MM.selfTest(500);
    out.replaceChildren(
      h('p', {}, h('b', { style: `color:var(--${r.fails.length ? 'bad' : 'good'})` }, r.fails.length ? `${r.fails.length} failure(s)` : 'All passed'),
        ` · ${r.templates} templates, ${r.runs} generator runs, ${r.cases} checker cases, ${r.bank} contest problems, ${(r.ms / 1000).toFixed(1)} s` +
        (window.katex ? '' : ' · KaTeX not loaded, TeX not checked')),
      r.fails.length ? h('pre', {}, r.fails.slice(0, 60).map(f => `${f.where}\n  ${f.problems.join('; ')}\n  q: ${f.q || ''}\n  answer: ${f.answer || ''}\n`).join('\n')) : '');
    console.log('self-test', r);
  }, 30);
}

// ---------- keyboard ----------
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') { e.preventDefault(); runSelfTest(); return; }
  if (!cur || e.ctrlKey || e.metaKey || e.altKey || $('#testDlg').open) return;
  const typing = e.target.classList && e.target.classList.contains('ans') && !e.target.disabled;
  if (e.key === 'Enter') {
    if (cur.done()) { e.preventDefault(); cur.next(); }
    else if (typing) { e.preventDefault(); cur.submit(); }
    return;
  }
  if (typing || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'n') cur.next();
  else if (k.length === 1 && 'abcde'.includes(k) && !cur.done()) cur.choose('abcde'.indexOf(k));
});

// ---------- boot ----------
function boot() {
  const root = document.documentElement;
  let theme = null; try { theme = localStorage.getItem(KEY + '-theme'); } catch (e) { /* ignore */ }
  if (theme) root.dataset.theme = theme;
  $('#theme').onclick = () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem(KEY + '-theme', root.dataset.theme); } catch (e) { /* ignore */ }
  };
  TABS.forEach(([v, l]) => { const b = h('button', { role: 'tab', onclick: () => show(v) }, l); b.dataset.v = v; $('#tabs').append(b); });
  let tab = 'practice'; try { tab = localStorage.getItem(KEY + '-tab') || tab; } catch (e) { /* ignore */ }
  show(views[tab] ? tab : 'practice');
  if (new URLSearchParams(location.search).get('test') === '1') runSelfTest();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
