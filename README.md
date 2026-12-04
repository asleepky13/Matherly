# Matherly

Grade 12 mental-math trainer: open `index.html` in a browser (KaTeX loads from a CDN).

- **Practice / Sprint**: 71 procedurally generated question templates across calculus, algebra, trig, geometry and probability. Hard is a separate multi-step variant of every template, each with a numeric cross-check in the self-test.
- **Contest**: 354 original Gauss / CEMC / Kangaroo-style problems (2–5 stars, mostly 3–4), each verified by an independent brute-force `check()`.
- **Review** and **Stats** (saved in localStorage). Hidden self-test: `Ctrl+Shift+T` or `?test=1`.

Source lives in `src/`; `node build.cjs` inlines it into `index.html`, and `node test.cjs` runs the self-test in Node.
