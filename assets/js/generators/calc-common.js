/* ============================================================
   Càlcul · Parcial 2 — Utilitats comunes dels generadors
   · Polinomis amb coeficients fracció (ordre ascendent: p[k] = coef. de x^k)
   · Format TeX (es renderitza amb KaTeX) i cadenes per a Expr
   · Integració numèrica per a les comprovacions
   ============================================================ */
(function (global) {
  'use strict';
  const F = global.F, Frac = global.Frac;

  /* ---------------- fraccions ---------------- */
  const fr = x => F(x);
  // TeX d'una fracció amb signe: 3, -2, \frac{1}{2}, -\frac{3}{4}
  function frTeX(x) {
    x = F(x);
    if (x.d === 1) return String(x.n);
    return (x.n < 0 ? '-' : '') + '\\frac{' + Math.abs(x.n) + '}{' + x.d + '}';
  }
  function frEx(x) { x = F(x); return x.d === 1 ? '(' + x.n + ')' : '(' + x.n + '/' + x.d + ')'; }
  // coeficient davant d'un cos: '' (1), '-' (−1), '3', '\frac{1}{2}'
  function coefTeX(c) {
    c = F(c);
    if (c.isOne()) return '';
    if (c.eq(-1)) return '-';
    return frTeX(c);
  }

  /* ---------------- sumes de termes ----------------
     terme = { c: Frac, tex: 'cos en TeX' (buit = constant), ex: 'cos per a Expr',
               over: true si el terme és c/den (tex = denominador) } */
  function termTeX(t, first) {
    const c = F(t.c);
    if (c.isZero()) return '';
    const neg = c.n < 0, a = c.abs();
    let body;
    if (t.over) {
      const den = a.d === 1 ? t.tex : a.d + (t.denP || t.tex);
      body = '\\frac{' + a.n + '}{' + den + '}';
    } else if (!t.tex) body = frTeX(a);
    else body = (a.isOne() ? '' : frTeX(a) + (t.dot ? '\\cdot ' : '')) + t.tex;
    if (first) return (neg ? '-' : '') + body;
    return (neg ? ' - ' : ' + ') + body;
  }
  function sumTeX(terms, opts) {
    opts = opts || {};
    const list = terms.filter(t => !F(t.c).isZero());
    let s = list.map((t, i) => termTeX(t, i === 0)).join('');
    if (!s) s = '0';
    if (opts.C) s += ' + C';
    return s;
  }
  function sumEx(terms) {
    const list = terms.filter(t => !F(t.c).isZero());
    if (!list.length) return '0';
    return list.map(t => {
      if (t.over) return frEx(t.c) + '/(' + t.ex + ')';
      if (!t.ex) return frEx(t.c);
      return frEx(t.c) + '*(' + t.ex + ')';
    }).join(' + ');
  }
  const term = (c, tex, ex, extra) => Object.assign({ c: F(c), tex, ex }, extra || {});

  /* ---------------- polinomis (ascendent) ---------------- */
  const P = {
    norm(p) { p = p.map(fr); while (p.length > 1 && p[p.length - 1].isZero()) p.pop(); return p.length ? p : [F(0)]; },
    deg(p) { p = P.norm(p); return p.length === 1 && p[0].isZero() ? -Infinity : p.length - 1; },
    add(a, b) { const n = Math.max(a.length, b.length); return P.norm(Array.from({ length: n }, (_, k) => fr(a[k] || 0).add(fr(b[k] || 0)))); },
    sub(a, b) { return P.add(a, P.scale(b, -1)); },
    scale(a, c) { return P.norm(a.map(x => fr(x).mul(fr(c)))); },
    mul(a, b) {
      const out = Array.from({ length: a.length + b.length - 1 }, () => F(0));
      a.forEach((x, i) => b.forEach((y, j) => { out[i + j] = out[i + j].add(fr(x).mul(fr(y))); }));
      return P.norm(out);
    },
    pow(a, k) { let r = [F(1)]; for (let i = 0; i < k; i++) r = P.mul(r, a); return r; },
    deriv(a) { a = P.norm(a); return a.length === 1 ? [F(0)] : P.norm(a.slice(1).map((c, k) => fr(c).mul(k + 1))); },
    integ(a) { return P.norm([F(0)].concat(a.map((c, k) => fr(c).div(k + 1)))); },
    evalF(a, x) { x = fr(x); return a.reduceRight((s, c) => s.mul(x).add(fr(c)), F(0)); },
    evalN(a, x) { return a.reduceRight((s, c) => s * x + fr(c).toNumber(), 0); },
    fromRoots(roots, lead) { return roots.reduce((p, r) => P.mul(p, [fr(r).neg(), F(1)]), [fr(lead === undefined ? 1 : lead)]); },
    divmod(a, b) {
      a = P.norm(a); b = P.norm(b);
      let r = a.slice();
      const q = Array.from({ length: Math.max(1, a.length - b.length + 1) }, () => F(0));
      const db = b.length - 1, lb = b[db];
      for (let k = r.length - 1; k >= db; k--) {
        const c = r[k].div(lb);
        q[k - db] = c;
        for (let j = 0; j <= db; j++) r[k - db + j] = r[k - db + j].sub(c.mul(b[j]));
      }
      return { q: P.norm(q), r: P.norm(r.slice(0, Math.max(1, db))) };
    },
    // TeX, grau alt primer. v = variable.
    tex(a, v) {
      v = v || 'x';
      a = P.norm(a);
      const terms = [];
      for (let k = a.length - 1; k >= 0; k--) {
        if (a[k].isZero()) continue;
        terms.push(term(a[k], k === 0 ? '' : v + (k > 1 ? '^{' + k + '}' : '')));
      }
      return sumTeX(terms);
    },
    ex(a, v) {
      v = v || 'x';
      a = P.norm(a);
      const parts = [];
      a.forEach((c, k) => { if (!c.isZero()) parts.push(frEx(c) + (k ? '*' + v + '^' + k : '')); });
      return parts.length ? '(' + parts.join(' + ') + ')' : '0';
    },
    isZero(a) { return P.norm(a).every(c => c.isZero()); }
  };

  // (x − a) bonic: "x - 3", "x + 2", "x"
  function xm(a, v) {
    v = v || 'x'; a = F(a);
    if (a.isZero()) return v;
    return v + (a.n < 0 ? ' + ' : ' - ') + frTeX(a.abs());
  }
  function xmEx(a, v) { v = v || 'x'; return '(' + v + ' - ' + frEx(a) + ')'; }
  // (x − a) amb parèntesis si cal i potència
  function xmP(a, k, v) {
    a = F(a);
    const base = a.isZero() ? (v || 'x') : '(' + xm(a, v) + ')';
    return base + (k && k > 1 ? '^{' + k + '}' : '');
  }

  /* ---------------- sistemes lineals amb fraccions ---------------- */
  function solve(M, b) {
    const n = M.length;
    const A = M.map((r, i) => r.map(fr).concat([fr(b[i])]));
    const m = A[0].length - 1;
    let row = 0;
    const piv = [];
    for (let c = 0; c < m && row < n; c++) {
      let p = row;
      while (p < n && A[p][c].isZero()) p++;
      if (p === n) continue;
      [A[row], A[p]] = [A[p], A[row]];
      const inv = A[row][c].inv();
      A[row] = A[row].map(x => x.mul(inv));
      for (let i = 0; i < n; i++) {
        if (i === row || A[i][c].isZero()) continue;
        const k = A[i][c];
        A[i] = A[i].map((x, j) => x.sub(k.mul(A[row][j])));
      }
      piv.push(c); row++;
    }
    if (piv.length < m) throw new Error('Sistema indeterminat');
    return piv.map((_, i) => A[i][m]);
  }

  /* ---------------- numèric ---------------- */
  function simpson(f, a, b, n) {
    n = n || 2000;
    if (n % 2) n++;
    const h = (b - a) / n;
    let s = f(a) + f(b);
    for (let k = 1; k < n; k++) s += f(a + k * h) * (k % 2 ? 4 : 2);
    return s * h / 3;
  }
  // valor real d'una expressió de text sense variables
  function val(src) {
    const v = global.Expr.value(src, { keepComma: true });
    return v.re;
  }
  function fnOf(src, vars) {
    const g = global.Expr.compile(src, vars || ['x']);
    return function () { return g.apply(null, arguments).re; };
  }

  /* ---------------- HTML ---------------- */
  const $ = s => '$' + s + '$';
  const $$ = s => '<div class="mblock">$$' + s + '$$</div>';
  const LETTER = i => '(' + 'abcdefgh'[i] + ')';

  // Compon un exercici a partir d'apartats.
  // piece = { q: enunciat de l'apartat, title, fields, sol, self?, selfNote? }
  /* Cada apartat pot portar dues solucions:
     · sol  — el text «canònic». És el que entra a l'empremta dels codis
              (Seeds.fingerprint), així que NO es pot canviar mai.
     · solV — una versió millorada per mostrar a pantalla (opcional).
     solutionHTML és sempre el canònic; viewSolutionHTML i les solucions
     de cada apartat (parts[i].solutionHTML) fan servir solV si n'hi ha. */
  function compose(intro, pieces, title, extra) {
    const parts = pieces.map((p, i) => ({
      title: p.title,
      fields: p.fields || [],
      self: !!p.self,
      selfNote: p.selfNote,
      solutionHTML: '<h4>' + LETTER(i) + ' ' + p.title + '</h4>' + (p.solV || p.sol)
    }));
    const canon = pieces.map((p, i) => '<h4>' + LETTER(i) + ' ' + p.title + '</h4>' + p.sol);
    const single = pieces.length === 1 && !intro;
    return Object.assign({
      title,
      statementHTML: (intro ? '<p>' + intro + '</p>' : '') +
        (single ? '<p>' + pieces[0].q + '</p>' : '<ol class="parts">' + pieces.map(p => '<li>' + p.q + (p.pts ? ' <span class="pts-inline">(' + p.pts + ')</span>' : '') + '</li>').join('') + '</ol>'),
      solutionHTML: '<div class="solution-block">' + canon.join('') + '</div>',
      viewSolutionHTML: '<div class="solution-block">' + parts.map(p => p.solutionHTML).join('') + '</div>',
      parts
    }, extra || {});
  }

  // Camps de resposta habituals
  const fld = {
    num: (label, answer, o) => Object.assign({ type: 'num', label, answer }, o || {}),
    prim: (label, answer, interval, o) => Object.assign({ type: 'prim', label, answer, interval }, o || {}),
    fx: (label, answer, interval, o) => Object.assign({ type: 'fx', label, answer, interval }, o || {}),
    ode: (label, residual, order, interval, o) => Object.assign({ type: 'ode', label, residual, order, interval }, o || {}),
    roots: (label, answers) => ({ type: 'roots', label, answers }),
    choice: (label, options, answer) => ({ type: 'choice', label, options, answer })
  };

  global.CG = { fr, frTeX, frEx, coefTeX, term, termTeX, sumTeX, sumEx, P, xm, xmEx, xmP, solve, simpson, val, fnOf, $, $$, LETTER, compose, fld };
})(typeof window !== 'undefined' ? window : globalThis);
