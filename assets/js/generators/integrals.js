/* ============================================================
   Càlcul · Parcial 2 — Generador d'exercicis d'integració
   Mateix estil que els parcials 2018–2026:
   · Teorema fonamental del càlcul: H'(x), H'(1)
   · Primitives racionals (fraccions simples)
   · Integració per parts
   · Canvi de variable i potències trigonomètriques
   · Àrees entre corbes (i amb paràmetre)
   · Volums de revolució (eix OX i eix vertical)
   Cada apartat porta camps de resposta i la solució pas a pas.
   ============================================================ */
(function (global) {
  'use strict';
  const R = String.raw;
  const F = global.F;
  const CG = global.CG;
  const { fr, frTeX, frEx, coefTeX, term, sumTeX, sumEx, P, xm, xmEx, xmP, solve, $, $$, compose, fld } = CG;
  const RNG = () => new global.Rand.RNG();

  const mono = k => (k === 1 ? 'x' : 'x^{' + k + '}');
  const monoEx = k => (k === 1 ? 'x' : 'x^' + k);
  const pick = (rng, arr) => arr[rng.int(0, arr.length - 1)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
  // e^{k x} amb format: e^{x}, e^{-2x}
  const expTeX = (k, v) => { k = F(k); v = v || 'x'; return 'e^{' + coefTeX(k) + v + '}'; };
  const expEx = (k, v) => 'exp(' + frEx(k) + '*' + (v || 'x') + ')';
  // √n simplificat: 2\sqrt{2}
  function sqrtTeX(n) {
    let out = 1, inn = n;
    for (let k = 2; k * k <= inn; k++) while (inn % (k * k) === 0) { inn /= k * k; out *= k; }
    if (inn === 1) return String(out);
    return (out === 1 ? '' : out) + '\\sqrt{' + inn + '}';
  }
  // e^{ax}·Q(x) amb format net (per a les explicacions ampliades)
  function polyE(Q, E) {
    const nz = P.norm(Q).filter(c => !c.isZero());
    if (nz.length !== 1) return E + R`\left(${P.tex(Q)}\right)`;
    const k = P.deg(Q), c = Q[k];
    if (k === 0) return c.isOne() ? E : c.eq(-1) ? '-' + E : frTeX(c) + E;
    return coefTeX(c) + mono(k) + E;
  }
  const parenP = p => (P.norm(p).filter(c => !c.isZero()).length > 1 ? '(' + P.tex(p) + ')' : P.tex(p));
  const lcm = (a, b) => a / gcd(a, b) * b;
  // n^{3/2} = n√n
  function pow32TeX(n) {
    let out = 1, inn = n;
    for (let k = 2; k * k <= inn; k++) while (inn % (k * k) === 0) { inn /= k * k; out *= k; }
    if (inn === 1) return String(n * out);
    return (n * out) + '\\sqrt{' + inn + '}';
  }

  /* =====================================================================
     1. TEOREMA FONAMENTAL DEL CÀLCUL
     ===================================================================== */
  // f(t): tex(k) = f(x^k) en TeX; ex(u) = f(u) per a Expr; at1 = f(1) en TeX; ft = f(t) en TeX
  const FTC_FUNS = [
    a => ({ ft: 'e^{' + coefTeX(a) + 't^{2}}', tex: k => 'e^{' + coefTeX(a) + 'x^{' + 2 * k + '}}', ex: u => 'exp(' + a + '*(' + u + ')^2)', at1: a === 1 ? 'e' : 'e^{' + a + '}', at1Ex: 'e^(' + a + ')', dom: [0.2, 1.4] }),
    () => ({ ft: R`\sin(t^{2})`, tex: k => R`\sin(x^{${2 * k}})`, ex: u => 'sin((' + u + ')^2)', at1: R`\sin 1`, at1Ex: 'sin(1)', dom: [0.2, 1.5] }),
    () => ({ ft: 'te^{t}', tex: k => mono(k) + 'e^{' + mono(k) + '}', ex: u => '(' + u + ')*exp(' + u + ')', at1: 'e', at1Ex: 'e', dom: [0.2, 1.4] }),
    () => ({ ft: R`\frac{1}{1+t^{2}}`, tex: k => R`\frac{1}{1+x^{${2 * k}}}`, ex: u => '1/(1+(' + u + ')^2)', at1: R`\frac{1}{2}`, at1Ex: '(1/2)', dom: [0.2, 1.5] }),
    () => ({ ft: R`\sqrt{1+t^{3}}`, tex: k => R`\sqrt{1+x^{${3 * k}}}`, ex: u => 'sqrt(1+(' + u + ')^3)', at1: R`\sqrt{2}`, at1Ex: 'sqrt(2)', dom: [0.2, 1.4] }),
    () => ({ ft: R`\ln(1+t^{2})`, tex: k => R`\ln(1+x^{${2 * k}})`, ex: u => 'ln(1+(' + u + ')^2)', at1: R`\ln 2`, at1Ex: 'ln(2)', dom: [0.2, 1.5] }),
    () => ({ ft: R`\cos(\pi t)`, tex: k => R`\cos(\pi ${mono(k)})`, ex: u => 'cos(pi*(' + u + '))', at1: '-1', at1Ex: '(-1)', dom: [0.2, 1.5] }),
    () => ({ ft: R`\frac{\sin t}{t}`, tex: k => R`\frac{\sin(${mono(k)})}{${mono(k)}}`, ex: u => 'sin(' + u + ')/(' + u + ')', at1: R`\sin 1`, at1Ex: 'sin(1)', dom: [0.3, 1.5] }),
    () => ({ ft: R`e^{-t}\cos t`, tex: k => R`e^{-${mono(k)}}\cos(${mono(k)})`, ex: u => 'exp(-(' + u + '))*cos(' + u + ')', at1: R`e^{-1}\cos 1`, at1Ex: '(exp(-1)*cos(1))', dom: [0.2, 1.5] })
  ];

  function ftc(rng, o) {
    o = o || {};
    const fun = o.fun || FTC_FUNS[rng.int(0, FTC_FUNS.length - 1)](rng.int(1, 3) * (rng.chance(0.3) ? -1 : 1));
    const variant = o.variant || pick(rng, ['upper', 'upper', 'lower', 'both']);
    const n = o.n || rng.int(2, 3);
    const m = variant === 'both' ? (o.m || (n === 3 ? 2 : 1)) : 0;
    let c = o.c !== undefined ? o.c : rng.int(0, 2);
    if (c === 0 && /frac\{\\sin t\}/.test(fun.ft)) c = 1;
    const name = o.name || pick(rng, ['H', 'F', 'G']);
    const nTeX = n === 1 ? '' : n;
    const chainU = k => (k === 1 ? '1' : k + mono(k - 1).replace(/^x\^\{1\}$/, 'x'));
    const der = k => (k === 1 ? '' : (k === 2 ? '2x' : k + 'x^{' + (k - 1) + '}'));
    let lo, hi, derTeX, derEx, val1TeX, val1Ex;
    if (variant === 'upper') {
      lo = String(c); hi = mono(n);
      derTeX = fun.tex(n) + R`\cdot ` + der(n);
      derEx = fun.ex(monoEx(n)) + '*' + n + '*x^' + (n - 1);
      val1TeX = (n === 1 ? '' : n + R`\cdot `) + fun.at1;
      val1Ex = n + '*' + fun.at1Ex;
    } else if (variant === 'lower') {
      lo = mono(n); hi = String(c);
      derTeX = '-' + fun.tex(n) + R`\cdot ` + der(n);
      derEx = '-' + fun.ex(monoEx(n)) + '*' + n + '*x^' + (n - 1);
      val1TeX = '-' + (n === 1 ? '' : n + R`\cdot `) + fun.at1;
      val1Ex = '-' + n + '*' + fun.at1Ex;
    } else {
      lo = mono(m); hi = mono(n);
      derTeX = fun.tex(n) + R`\cdot ` + der(n) + ' - ' + fun.tex(m) + (m === 1 ? '' : R`\cdot ` + der(m));
      derEx = fun.ex(monoEx(n)) + '*' + n + '*x^' + (n - 1) + ' - ' + fun.ex(monoEx(m)) + '*' + m + '*x^' + (m - 1);
      val1TeX = (n - m === 1 ? '' : (n - m) + R`\cdot `) + fun.at1;
      val1Ex = (n - m) + '*' + fun.at1Ex;
    }
    const def = R`${name}(x) = \int_{${lo}}^{${hi}} ${fun.ft}\,dt`;
    const askX = variant === 'both' || o.askX;
    const q = R`Considereu la funció $${def}$. ` + (askX ? R`Calculeu $${name}'(x)$ i el valor $${name}'(1)$.` : R`Calculeu $${name}'(1)$.`);
    const fields = [];
    const loEx = variant === 'upper' ? String(c) : monoEx(variant === 'both' ? m : n);
    const hiEx = variant === 'lower' ? String(c) : monoEx(n);
    const test = { kind: 'ftc', f: fun.ex('t'), lo: loEx, hi: hiEx };
    if (askX) fields.push(fld.fx(R`$${name}'(x) =$`, derEx, fun.dom, { test }));
    fields.push(fld.num(R`$${name}'(1) =$`, val1Ex, { test: Object.assign({ at: 1 }, test) }));
    const fName = 'f(t) = ' + fun.ft;
    let explain;
    if (variant === 'upper') explain = R`<p>Si $${fName}$ és contínua i $${name}(x) = \int_{${lo}}^{u(x)} f(t)\,dt$, pel teorema fonamental del càlcul i la regla de la cadena: $${name}'(x) = f(u(x))\cdot u'(x)$. Aquí $u(x) = ${hi}$, $u'(x) = ${der(n) || '1'}$.</p>`;
    else if (variant === 'lower') explain = R`<p>Primer giro els límits: $${name}(x) = -\int_{${hi}}^{${lo}} ${fun.ft}\,dt$. Pel TFC i la regla de la cadena, $${name}'(x) = -f(u(x))\,u'(x)$ amb $u(x) = ${lo}$.</p>`;
    else explain = R`<p>Partim per un punt fix: $${name}(x) = \int_{0}^{${hi}} f - \int_{0}^{${lo}} f$. Llavors $${name}'(x) = f(v(x))v'(x) - f(u(x))u'(x)$ (regla de Leibniz) amb $v = ${hi}$, $u = ${lo}$.</p>`;
    const sol = explain + $$(R`${name}'(x) = ${derTeX}`) +
      R`<p>Avaluem a $x = 1$ (tots els límits variables valen 1):</p>` + $$(R`${name}'(1) = ${val1TeX} \approx ${CG.val(val1Ex).toFixed(4)}`) +
      R`<div class="tip">No cal calcular la integral (sovint ni es pot fer amb funcions elementals): el TFC dona la derivada directament.</div>`;
    return { q, title: 'Teorema fonamental', fields, sol };
  }

  /* =====================================================================
     2. FRACCIONS SIMPLES
     ===================================================================== */
  // factor = { kind: 'lin', a, k } (x − a)^k | { kind: 'quad', p, q } x² + 2px + q (irreductible)
  function factorTeX(f, power) {
    if (f.kind === 'lin') return xmP(f.a, power);
    return '(' + P.tex([F(f.q), F(2 * f.p), F(1)]) + ')' + (power > 1 ? '^{' + power + '}' : '');
  }
  function factorPoly(f) { return f.kind === 'lin' ? [F(f.a).neg(), F(1)] : [F(f.q), F(2 * f.p), F(1)]; }

  function rationalData(rng, o) {
    o = o || {};
    for (let tries = 0; tries < 200; tries++) {
      const type = o.type || pick(rng, ['lin2', 'lin3', 'rep', 'rep', 'quad', 'quad', 'xquad', 'quadc']);
      const roots = rng.sample([-4, -3, -2, -1, 0, 1, 2, 3, 4], 3);
      let factors;
      if (type === 'lin2') factors = [{ kind: 'lin', a: roots[0], k: 1 }, { kind: 'lin', a: roots[1], k: 1 }];
      else if (type === 'lin3') factors = [{ kind: 'lin', a: roots[0], k: 1 }, { kind: 'lin', a: roots[1], k: 1 }, { kind: 'lin', a: roots[2], k: 1 }];
      else if (type === 'rep') factors = [{ kind: 'lin', a: roots[0], k: 1 }, { kind: 'lin', a: roots[1], k: 2 }];
      else if (type === 'quad') factors = [{ kind: 'lin', a: roots[0] || 2, k: 1 }, { kind: 'quad', p: 0, q: pick(rng, [1, 4, 9]) }];
      else if (type === 'xquad') factors = [{ kind: 'lin', a: 0, k: 1 }, { kind: 'quad', p: 0, q: pick(rng, [1, 1, 4]) }];
      else factors = [{ kind: 'lin', a: roots[0] || 1, k: 1 }, (() => { const p = pick(rng, [1, -1, 2]); const r2 = pick(rng, [1, 4]); return { kind: 'quad', p, q: p * p + r2 }; })()];
      if (o.factors) factors = o.factors;
      let D = [F(1)];
      factors.forEach(f => { D = P.mul(D, P.pow(factorPoly(f), f.k || 1)); });
      const deg = D.length - 1;
      // incògnites i multiplicadors
      const unknowns = [];
      factors.forEach(f => {
        if (f.kind === 'lin') {
          for (let j = 1; j <= (f.k || 1); j++) unknowns.push({ f, j, mult: P.divmod(D, P.pow(factorPoly(f), j)).q });
        } else {
          const rest = P.divmod(D, factorPoly(f)).q;
          unknowns.push({ f, j: 'x', mult: P.mul(rest, [F(0), F(1)]) });
          unknowns.push({ f, j: 'c', mult: rest });
        }
      });
      let N, coefs;
      const mode = o.N ? 'num' : (o.coefs ? 'coefs' : (rng.chance(0.5) ? 'num' : 'coefs'));
      if (mode === 'coefs') {
        coefs = o.coefs ? o.coefs.map(fr) : unknowns.map(() => F(rng.nonZero(-4, 4)));
        N = unknowns.reduce((s, u, i) => P.add(s, P.scale(u.mult, coefs[i])), [F(0)]);
      } else {
        N = o.N ? o.N.map(fr) : P.norm(Array.from({ length: rng.int(1, deg) }, (_, k) => F(k === 0 ? rng.int(-3, 4) : rng.int(-3, 5))));
        if (P.isZero(N)) continue;
        const M = Array.from({ length: deg }, (_, r) => unknowns.map(u => fr(u.mult[r] || 0)));
        coefs = solve(M, Array.from({ length: deg }, (_, r) => fr(N[r] || 0)));
      }
      if (P.deg(N) >= deg) continue;
      // no simplificable: el coeficient de la potència més alta de cada factor ≠ 0
      const bad = factors.some(f => {
        const us = unknowns.map((u, i) => ({ u, c: coefs[i] })).filter(x => x.u.f === f);
        if (f.kind === 'lin') return us[us.length - 1].c.isZero();
        return us.every(x => x.c.isZero());
      });
      if (bad && !o.N) continue;
      if (!o.N && !o.coefs && coefs.some(c => c.d > 26 || Math.abs(c.n) > 40)) continue;
      return { factors, D, N, unknowns, coefs, type };
    }
    throw new Error('rationalData');
  }

  function rationalPrimitive(data) {
    const termsT = [], termsE = [];
    const { unknowns, coefs } = data;
    const done = new Set();
    unknowns.forEach((u, i) => {
      const c = coefs[i];
      if (u.f.kind === 'lin') {
        const a = u.f.a;
        if (u.j === 1) { termsT.push(term(c, R`\ln|${xm(a)}|`)); termsE.push(term(c, '', 'ln(abs(' + xmEx(a) + '))')); }
        else {
          const k = u.j - 1; // ∫ (x−a)^{−j} = (x−a)^{1−j}/(1−j)
          const cc = c.div(-k);
          const den = k === 1 ? xm(a) : xmP(a, k);
          termsT.push(term(cc, den, '', { over: true, denP: den.startsWith('(') || den === 'x' ? den : '(' + den + ')' }));
          termsE.push(term(cc, '', xmEx(a) + '^' + k, { over: true }));
        }
      } else if (!done.has(u.f)) {
        done.add(u.f);
        const B = coefs[i], C = coefs[i + 1];
        const p = u.f.p, q = u.f.q, r2 = q - p * p, r = Math.sqrt(r2);
        const Q = P.tex([F(q), F(2 * p), F(1)]);
        termsT.push(term(B.div(2), R`\ln(${Q})`));
        termsE.push(term(B.div(2), '', 'ln(' + P.ex([F(q), F(2 * p), F(1)]) + ')'));
        const K = C.sub(B.mul(p)).div(r);
        const arg = p === 0 ? (r === 1 ? 'x' : R`\frac{x}{${r}}`) : (r === 1 ? xm(-p) : R`\frac{${xm(-p)}}{${r}}`);
        termsT.push(term(K, R`\arctan ${r === 1 && p !== 0 ? '(' + arg + ')' : arg}`));
        termsE.push(term(K, '', 'arctan((x + ' + p + ')/' + r + ')'));
      }
    });
    return { tex: sumTeX(termsT, { C: true }), ex: sumEx(termsE) };
  }

  function rational(rng, o) {
    o = o || {};
    const data = rationalData(rng, o);
    const { factors, N, unknowns, coefs } = data;
    const denTeX = factors.map(f => factorTeX(f, f.k || 1)).join('');
    const integrand = R`\frac{${P.tex(N)}}{${denTeX}}`;
    const integrandEx = P.ex(N) + '/' + P.ex(data.D);
    const names = ['A', 'B', 'C', 'D', 'E'];
    const formParts = [];
    let idx = 0;
    factors.forEach(f => {
      if (f.kind === 'lin') for (let j = 1; j <= (f.k || 1); j++) formParts.push(R`\frac{${names[idx++]}}{${factorTeX(f, j)}}`);
      else { formParts.push(R`\frac{${names[idx]}x + ${names[idx + 1]}}{${factorTeX(f, 1)}}`); idx += 2; }
    });
    const form = formParts.join(' + ');
    const prim = rationalPrimitive(data);
    const realRoots = factors.filter(f => f.kind === 'lin').map(f => f.a);
    const top = Math.max(...realRoots);
    const iv = [top + 0.4, top + 2.6];
    // explicació
    // N(x) = Σ (incògnita)·(resta de factors)
    const othersTeX = (f, drop) => factors.map(g => {
      let k = g.k || 1;
      if (g === f) k -= drop;
      return k > 0 ? factorTeX(g, k) : '';
    }).join('');
    const multParts = [];
    unknowns.forEach((u, i) => {
      if (u.f.kind === 'lin') multParts.push(names[i] + othersTeX(u.f, u.j));
      else if (u.j === 'x') multParts.push('(' + names[i] + 'x + ' + names[i + 1] + ')' + othersTeX(u.f, 1));
    });
    const multTeX = multParts.join(' + ');
    const subs = [];
    factors.forEach(f => {
      if (f.kind !== 'lin') return;
      const i = unknowns.findIndex(u => u.f === f && u.j === (f.k || 1));
      const val = P.evalF(N, f.a);
      const other = P.evalF(unknowns[i].mult, f.a);
      subs.push(R`$x = ${f.a}$: $\;${frTeX(val)} = ${frTeX(other)}\,${names[i]}$ $\Rightarrow$ $${names[i]} = ${frTeX(coefs[i])}$`);
    });
    const rest = unknowns.map((u, i) => i).filter(i => !subs.some(s => s.includes('$' + names[i] + ' =')));
    const sol1 = R`<p>El denominador ja està factoritzat i el grau del numerador és menor que el del denominador, així que no cal dividir. Plantegem:</p>` +
      $$(R`${integrand} = ${form}`) +
      R`<p>Multiplicant pel denominador:</p>` + $$(R`${P.tex(N)} = ${multTeX}`) +
      (subs.length ? '<ul>' + subs.map(s => '<li>' + s + '</li>').join('') + '</ul>' : '') +
      (rest.length ? R`<p>Per a la resta, igualem coeficients (o donem un altre valor a $x$, per exemple $x = ${top + 1}$): ${rest.map(i => '$' + names[i] + ' = ' + frTeX(coefs[i]) + '$').join(', ')}.</p>` : '') +
      $$(R`${integrand} = ${sumTeX(unknowns.map((u, i) => {
        if (u.f.kind === 'lin') return term(coefs[i], factorTeX(u.f, u.j), '', { over: true, denP: factorTeX(u.f, u.j).startsWith('(') ? factorTeX(u.f, u.j) : '(' + factorTeX(u.f, u.j) + ')' });
        return null;
      }).filter(Boolean))}${unknowns.some(u => u.f.kind === 'quad') ? (() => {
        const i = unknowns.findIndex(u => u.f.kind === 'quad');
        const num = P.tex([coefs[i + 1], coefs[i]]);
        return ' + \\frac{' + num + '}{' + factorTeX(unknowns[i].f, 1) + '}';
      })() : ''}`);
    // integració
    const qi = unknowns.findIndex(u => u.f.kind === 'quad');
    let quadNote = '';
    if (qi >= 0) {
      const f = unknowns[qi].f, B = coefs[qi], C = coefs[qi + 1], r = Math.sqrt(f.q - f.p * f.p);
      quadNote = R`<p>Per al terme quadràtic, separem la part que és «derivada del denominador»: ` +
        (f.p === 0 ? R`$\int \frac{x}{x^{2}+${f.q}}dx = \frac12\ln(x^{2}+${f.q})$ i $\int \frac{dx}{x^{2}+${f.q}} = ${r === 1 ? R`\arctan x` : R`\frac{1}{${r}}\arctan\frac{x}{${r}}`}$.`
          : R`$x^{2}${f.p > 0 ? '+' : '-'}${Math.abs(2 * f.p)}x+${f.q} = (${xm(-f.p)})^{2} + ${r * r}$; escrivim $Bx + C = B(${xm(-f.p)}) + (C ${f.p > 0 ? '-' : '+'} ${Math.abs(f.p)}B)$, amb $C - Bp = ${frTeX(C.sub(B.mul(f.p)))}$; la primera part dona un logaritme i la segona un arctangent.`) + '</p>';
    }
    const sol2 = R`<p>Integrem terme a terme ($\int\frac{dx}{x-a} = \ln|x-a|$, $\int\frac{dx}{(x-a)^{2}} = -\frac{1}{x-a}$):</p>` + quadNote +
      $$(R`\int ${integrand}\,dx = ${prim.tex}`);
    /* ---- Explicació ampliada per a pantalla (solV). sol1 i sol2 són el text
       canònic dels codis: no es poden tocar. ---- */
    const solved = new Set(unknowns.map((u, i) => i).filter(i => !rest.includes(i)));
    const eqs = Array.from({ length: P.deg(data.D) }, (_, r) => ({ r, c: unknowns.map(u => fr(u.mult[r] || 0)), rhs: fr(N[r] || 0) }));
    const powLbl = r => (r === 0 ? 'Terme independent' : R`Coeficient de $${r === 1 ? 'x' : 'x^{' + r + '}'}$`);
    const eqLine = e => sumTeX(unknowns.map((u, i) => term(e.c[i], names[i]))) + ' = ' + frTeX(e.rhs);
    const restLines = [];
    for (let guard = 0; guard < 8 && rest.some(i => !solved.has(i)); guard++) {
      const e = eqs.slice().reverse().find(q => unknowns.filter((u, i) => !q.c[i].isZero() && !solved.has(i)).length === 1);
      if (!e) break;
      const i = unknowns.findIndex((u, j) => !e.c[j].isZero() && !solved.has(j));
      const knownHere = unknowns.map((u, j) => j).filter(j => j !== i && !e.c[j].isZero());
      restLines.push(R`${powLbl(e.r)}: $${eqLine(e)}$.` + (knownHere.length ? R` Com que $${knownHere.map(j => names[j] + ' = ' + frTeX(coefs[j])).join(',\ ')}$, surt` : ' Surt') + R` $${names[i]} = ${frTeX(coefs[i])}$.`);
      solved.add(i);
    }
    if (rest.some(i => !solved.has(i))) restLines.push(R`Resolent el sistema que formen aquestes equacions: ${rest.map(i => '$' + names[i] + ' = ' + frTeX(coefs[i]) + '$').join(', ')}.`);
    const restV = rest.length ? R`<p>${subs.length ? 'Per a les constants que falten' : 'Per trobar les constants'}, desenvolupem la dreta i igualem els coeficients de cada potència de $x$:</p><ul>` + restLines.map(l => '<li>' + l + '</li>').join('') + '</ul>' : '';
    let decompV = sumTeX(unknowns.map((u, i) => {
      if (u.f.kind !== 'lin') return null;
      const den = factorTeX(u.f, u.j);
      return term(coefs[i], den, '', { over: true, denP: den.startsWith('(') ? den : '(' + den + ')' });
    }).filter(Boolean));
    if (qi >= 0) {
      const Lq = lcm(coefs[qi].d, coefs[qi + 1].d);
      let nb = coefs[qi].mul(Lq), nc = coefs[qi + 1].mul(Lq), sg = ' + ';
      if (nb.n < 0 || (nb.isZero() && nc.n < 0)) { nb = nb.neg(); nc = nc.neg(); sg = ' - '; }
      const Qp = factorTeX(unknowns[qi].f, 1);
      decompV += sg + R`\frac{${P.tex([nc, nb])}}{${Lq === 1 ? Qp.replace(/^\(|\)$/g, '') : Lq + Qp}}`;
    }
    const solV1 = R`<p>El denominador ja està factoritzat i el grau del numerador és menor que el del denominador, així que no cal dividir. Plantegem:</p>` +
      $$(R`${integrand} = ${form}`) +
      R`<p>Multipliquem les dues bandes pel denominador $${denTeX}$:</p>` + $$(R`${P.tex(N)} = ${multTeX}`) +
      (subs.length ? R`<p>Si donem a $x$ el valor d'una arrel del denominador, tots els termes menys un s'anul·len:</p><ul>` + subs.map(t => '<li>' + t + '</li>').join('') + '</ul>' : '') +
      restV + R`<p>Per tant:</p>` + $$(R`${integrand} = ${decompV}`) +
      R`<p class="muted">Comprovació ràpida: dona un valor qualsevol a $x$ (per exemple $x = ${top + 1}$) a les dues bandes; ha de sortir el mateix.</p>`;
    const intLines = [];
    unknowns.forEach((u, i) => {
      const c = coefs[i];
      if (u.f.kind === 'lin') {
        if (c.isZero()) return;
        const a = u.f.a, den = factorTeX(u.f, u.j);
        if (u.j === 1) intLines.push(R`$${sumTeX([term(c, R`\int\frac{dx}{${xm(a)}}`)])} = ${sumTeX([term(c, R`\ln|${xm(a)}|`)])}$`);
        else {
          const k = u.j - 1, dd = k === 1 ? xm(a) : xmP(a, k);
          intLines.push(R`$${sumTeX([term(c, R`\int\frac{dx}{${den}}`)])} = ${sumTeX([term(c.div(-k), dd, '', { over: true, denP: dd.startsWith('(') || dd === 'x' ? dd : '(' + dd + ')' })])}$ <span class="muted">(és una potència: $\int (${xm(a)})^{-${u.j}}dx = \frac{(${xm(a)})^{-${k}}}{-${k}}$)</span>`);
        }
      } else if (u.j === 'x') {
        const f = u.f, B = c, C = coefs[i + 1], r = Math.sqrt(f.q - f.p * f.p), Q = P.tex([F(f.q), F(2 * f.p), F(1)]);
        const K = C.sub(B.mul(f.p));
        const at = f.p === 0 ? (r === 1 ? 'x' : R`\frac{x}{${r}}`) : (r === 1 ? '(' + xm(-f.p) + ')' : R`\frac{${xm(-f.p)}}{${r}}`);
        let t = R`Terme amb $${Q}$ (amb $B = ${frTeX(B)}$, $C = ${frTeX(C)}$): `;
        if (f.p === 0) t += R`separem la part que és mitja derivada del denominador ($(${Q})' = 2x$):` + $$(R`${sumTeX([term(B.div(2), R`\int\frac{2x}{${Q}}dx`), term(C, R`\int\frac{dx}{${Q}}`)])} = ${sumTeX([term(B.div(2), R`\ln(${Q})`), term(C.div(r), R`\arctan ${at}`)])}`) ;
        else t += R`completem quadrats, $${Q} = (${xm(-f.p)})^{2} + ${r * r}$, i escrivim el numerador com $${sumTeX([term(B, '(' + xm(-f.p) + ')'), term(K, '')])}$ (la primera part és mitja derivada del denominador):` +
          $$(R`${sumTeX([term(B.div(2), R`\int\frac{2(${xm(-f.p)})}{${Q}}dx`), term(K, R`\int\frac{dx}{(${xm(-f.p)})^{2} + ${r * r}}`)])} = ${sumTeX([term(B.div(2), R`\ln(${Q})`), term(K.div(r), R`\arctan ${at}`)])}`) ;
        intLines.push(t);
      }
    });
    const solV2 = R`<p>Integrem cada fracció per separat:</p><ul>` + intLines.map(l => '<li>' + l + '</li>').join('') + '</ul>' +
      R`<p>Sumant-ho tot:</p>` + $$(R`\int ${integrand}\,dx = ${prim.tex}`) +
      R`<p class="muted">Recorda el valor absolut als $\ln|x - a|$; a $\ln(x^{2} + \ldots)$ no cal perquè el quadràtic és sempre positiu.</p>`;
    const pieces = [];
    const twoParts = o.twoParts !== undefined ? o.twoParts : true;
    if (twoParts) {
      pieces.push({
        q: R`Trobeu les constants de la descomposició $${integrand} = ${form}$.`,
        title: 'Fraccions simples',
        fields: unknowns.map((u, i) => fld.num('$' + names[i] + ' =$', frEx(coefs[i]))),
        coefs, names,
        sol: sol1, solV: solV1
      });
      pieces.push({ q: R`Calculeu $\displaystyle\int ${integrand}\,dx$.`, title: 'Primitiva', fields: [fld.prim(R`$\int = $`, prim.ex, iv, { test: { kind: 'deriv', f: integrandEx } })], sol: sol2, solV: solV2 });
      return pieces;
    }
    return [{ q: R`Calculeu $\displaystyle\int ${integrand}\,dx$.`, title: 'Primitiva racional', fields: [fld.prim(R`$\int = $`, prim.ex, iv, { test: { kind: 'deriv', f: integrandEx } })], sol: sol1 + sol2, solV: solV1 + solV2 }];
  }

  /* =====================================================================
     3. INTEGRACIÓ PER PARTS
     ===================================================================== */
  // ∫ p(x) e^{ax} dx = e^{ax} Q(x),  Q = Σ (−1)^k p^{(k)} / a^{k+1}
  function polyExpQ(p, a) {
    a = F(a);
    let Q = [F(0)], d = p, k = 0;
    while (!P.isZero(d)) { Q = P.add(Q, P.scale(d, F(k % 2 ? -1 : 1).div(a.pow(k + 1)))); d = P.deriv(d); k++; }
    return Q;
  }
  function polyTimesTeX(Q, fac) {
    // Q(x)·fac amb parèntesis si cal
    const nz = P.norm(Q).filter(c => !c.isZero()).length;
    if (nz === 1) { const k = P.deg(Q); const c = Q[k]; return coefTeX(c) + (k > 0 ? mono(k) : (c.abs().isOne() ? '1' : '')) + fac; }
    return fac + R`\left(${P.tex(Q)}\right)`;
  }

  function byParts(rng, o) {
    o = o || {};
    const kind = o.kind || pick(rng, ['polyexp', 'polyexp', 'polytrig', 'polylog', 'expsin', 'atan']);
    const definite = o.definite !== undefined ? o.definite : rng.chance(0.4);
    let integrand, primTeX, primEx, steps, iv = [0.3, 1.8], defTeX = null, lim = null, defVal = null, fEx, limEx;
    let stepsV = null, evalV = '';
    if (kind === 'polyexp') {
      const a = F(o.a !== undefined ? o.a : rng.pick([1, -1, 2, -2, 3]));
      const p = o.p ? o.p.map(fr) : (rng.chance(0.6) ? [F(rng.int(-2, 2)), F(1)] : [F(0), F(0), F(1)]);
      const Q = polyExpQ(p, a);
      const pT = P.tex(p);
      integrand = (P.norm(p).filter(c => !c.isZero()).length > 1 ? '(' + pT + ')' : pT) + expTeX(a);
      fEx = P.ex(p) + '*' + expEx(a);
      primTeX = (P.norm(Q).filter(c => !c.isZero()).length === 1 ? polyTimesTeX(Q, expTeX(a)) : expTeX(a) + R`\left(${P.tex(Q)}\right)`) + ' + C';
      primEx = expEx(a) + '*' + P.ex(Q);
      steps = R`<p>Per parts amb $u = ${pT}$ (el polinomi, que baixa de grau en derivar) i $dv = ${expTeX(a)}dx$, $v = ${coefTeX(a.inv())}${expTeX(a)}$${P.deg(p) > 1 ? ' (dues vegades)' : ''}:</p>` +
        $$((() => {
          const inv = a.inv();
          const vT = inv.isOne() ? expTeX(a) : (inv.n < 0 ? R`\left(${coefTeX(inv)}${expTeX(a)}\right)` : coefTeX(inv) + expTeX(a));
          const dp = P.deriv(p);
          return R`\int ${integrand}\,dx = ${P.norm(p).filter(c => !c.isZero()).length > 1 ? '(' + pT + ')' : pT}\cdot ${vT} - \int ${P.norm(dp).filter(c => !c.isZero()).length > 1 ? '(' + P.tex(dp) + ')' : P.tex(dp)}\cdot ${vT}\,dx`;
        })()) +
        R`<p>Truc: $\int p(x)e^{ax}dx = e^{ax}\left(\frac{p}{a} - \frac{p'}{a^{2}} + \frac{p''}{a^{3}} - \cdots\right)$.</p>`;
      {
        const inv = a.inv();
        const vT = inv.isOne() ? expTeX(a) : (inv.n < 0 ? R`\left(${coefTeX(inv)}${expTeX(a)}\right)` : coefTeX(inv) + expTeX(a));
        const dp = P.deriv(p), Qd = P.scale(polyExpQ(dp, a), inv);
        const trick = R`<p>Truc: $\int p(x)e^{ax}dx = e^{ax}\left(\frac{p}{a} - \frac{p'}{a^{2}} + \frac{p''}{a^{3}} - \cdots\right)$.</p>`;
        stepsV = steps.replace(trick, '') +
          R`<p>La integral que queda ${P.deg(dp) >= 1 ? R`torna a ser del mateix tipus: la fem un altre cop per parts, ara amb $u = ${P.tex(dp)}$` : 'és immediata'}:</p>` +
          $$(R`\int ${parenP(dp)}\cdot ${vT}\,dx = ${polyE(Qd, expTeX(a))}`) +
          R`<p>Restant-la del primer terme:</p>` + $$(R`\int ${integrand}\,dx = ${primTeX}`) +
          R`<div class="tip">Truc per anar més ràpid: $\int p(x)e^{ax}dx = e^{ax}\left(\frac{p}{a} - \frac{p'}{a^{2}} + \frac{p''}{a^{3}} - \cdots\right)$.</div>`;
      }
      if (definite) {
        lim = [0, 1];
        {
          const G1 = P.evalF(Q, 1), G0 = P.evalF(Q, 0);
          evalV = R`<p>Amb $G(x) = ${primTeX.replace(' + C', '')}$: $G(1) = ${sumTeX([term(G1, a.isOne() ? 'e' : 'e^{' + frTeX(a) + '}')])}$ i $G(0) = ${frTeX(G0)}$ (perquè $e^{0} = 1$).</p>`;
        }
        const Q1 = P.evalF(Q, 1), Q0 = P.evalF(Q, 0);
        defTeX = sumTeX([term(Q1, a.isOne() ? 'e' : 'e^{' + frTeX(a) + '}'), term(Q0.neg(), '')]);
        defVal = '(' + frEx(Q1) + '*exp(' + frEx(a) + ') - ' + frEx(Q0) + ')';
      }
    } else if (kind === 'polytrig') {
      const a = o.a || rng.int(1, 3);
      const fn = o.fn || pick(rng, ['sin', 'cos']);
      const p = o.p ? o.p.map(fr) : (rng.chance(0.75) ? [F(rng.int(-1, 1)), F(1)] : [F(0), F(0), F(1)]);
      const A = F(a);
      // ∫ p sin(ax) = −cos(ax)(p/a − p''/a³) + sin(ax)(p'/a²);  ∫ p cos(ax) = sin(ax)(p/a − p''/a³) + cos(ax)(p'/a²)
      const S1 = P.sub(P.scale(p, A.inv()), P.scale(P.deriv(P.deriv(p)), A.pow(3).inv()));
      const S2 = P.scale(P.deriv(p), A.pow(2).inv());
      const arg = (a === 1 ? '' : a) + 'x';
      const sinT = R`\sin(${arg})`, cosT = R`\cos(${arg})`;
      const sinE = 'sin(' + a + '*x)', cosE = 'cos(' + a + '*x)';
      const pT = P.tex(p);
      integrand = (P.norm(p).filter(c => !c.isZero()).length > 1 ? '(' + pT + ')' : pT) + (fn === 'sin' ? sinT : cosT);
      fEx = P.ex(p) + '*' + (fn === 'sin' ? sinE : cosE);
      const t1 = fn === 'sin' ? [P.scale(S1, -1), cosT, cosE] : [S1, sinT, sinE];
      const t2 = fn === 'sin' ? [S2, sinT, sinE] : [S2, cosT, cosE];
      const piece = (Q, T) => {
        if (P.isZero(Q)) return null;
        const nz = P.norm(Q).filter(c => !c.isZero()).length;
        if (nz === 1) { const k = P.deg(Q); return term(Q[k], (k > 0 ? mono(k) : '') + T); }
        return term(1, R`\left(${P.tex(Q)}\right)` + T);
      };
      primTeX = sumTeX([piece(t1[0], t1[1]), piece(t2[0], t2[1])].filter(Boolean), { C: true });
      primEx = P.ex(t1[0]) + '*' + t1[2] + ' + ' + P.ex(t2[0]) + '*' + t2[2];
      steps = R`<p>Per parts amb $u = ${pT}$, $dv = ${fn === 'sin' ? sinT : cosT}\,dx$, $v = ${fn === 'sin' ? '-' : ''}${a === 1 ? '' : R`\frac{1}{${a}}`}${fn === 'sin' ? cosT : sinT}$${P.deg(p) > 1 ? '; cal repetir-ho una segona vegada amb el terme que queda' : ''}.</p>` +
        $$(R`\int ${integrand}\,dx = ${fn === 'sin' ? '-' : ''}${a === 1 ? '' : R`\frac{1}{${a}}`}(${pT})${fn === 'sin' ? cosT : sinT} ${fn === 'sin' ? '+' : '-'} ${a === 1 ? '' : R`\frac{1}{${a}}`}\int ${P.tex(P.deriv(p))}\,${fn === 'sin' ? cosT : sinT}\,dx`);
      {
        const dp = P.deriv(p), ddp = P.deriv(dp), trig2 = fn === 'sin' ? cosT : sinT;
        const R1 = fn === 'sin' ? [piece(P.scale(dp, A.inv()), sinT), piece(P.scale(ddp, A.pow(2).inv()), cosT)] : [piece(P.scale(dp, A.inv().neg()), cosT), piece(P.scale(ddp, A.pow(2).inv()), sinT)];
        stepsV = steps + R`<p>La integral que queda ${P.deg(dp) >= 1 ? R`torna a ser per parts (ara amb $u = ${P.tex(dp)}$)` : 'és immediata'}:</p>` +
          $$(R`\int ${parenP(dp)}\,${trig2}\,dx = ${sumTeX(R1.filter(Boolean))}`) +
          R`<p>Ajuntant-ho tot (compte amb el signe i el factor $${a === 1 ? '1' : R`\frac{1}{${a}}`}$ de davant):</p>` + $$(R`\int ${integrand}\,dx = ${primTeX}`);
        evalV = R`<p>Valors que calen: a $x = \pi$, $\sin(${a === 1 ? '' : a}\pi) = 0$ i $\cos(${a === 1 ? '' : a}\pi) = ${a % 2 ? -1 : 1}$; a $x = 0$, $\sin 0 = 0$ i $\cos 0 = 1$.</p>`;
      }
      if (definite) {
        // [0, π]: sin(aπ) = 0, cos(aπ) = (−1)^a
        lim = [0, R`\pi`];
        const s = a % 2 ? -1 : 1;
        // valor = [t1 + t2](π) − [t1 + t2](0) com a polinomi en π
        const at = (Q, which, atPi) => {
          if (which === 'sin') return [F(0)];
          return atPi ? P.scale(Q, s) : [P.evalF(Q, 0)];
        };
        const whichOf = T => (T === cosT ? 'cos' : 'sin');
        const v = P.sub(P.add(at(t1[0], whichOf(t1[1]), true), at(t2[0], whichOf(t2[1]), true)),
          P.add(at(t1[0], whichOf(t1[1]), false), at(t2[0], whichOf(t2[1]), false)));
        defTeX = P.tex(v, R`\pi`);
        defVal = P.ex(v, 'pi');
        iv = [0.3, 2.5];
      }
    } else if (kind === 'polylog') {
      const n = o.n !== undefined ? o.n : pick(rng, [0, 1, 1, 2, 3, -2]);
      const k = n + 1;
      integrand = n === 0 ? R`\ln x` : n === -2 ? R`\frac{\ln x}{x^{2}}` : mono(n) + R`\ln x`;
      fEx = 'x^(' + n + ')*ln(x)';
      // ∫ x^n ln x = x^{n+1}/(n+1) ln x − x^{n+1}/(n+1)²
      const c1 = F(1, k), c2 = F(-1, k * k);
      const xk = k === 1 ? 'x' : k === -1 ? '' : mono(k);
      if (n === -2) {
        primTeX = R`-\frac{\ln x}{x} - \frac{1}{x} + C`;
        primEx = '-ln(x)/x - 1/x';
      } else {
        primTeX = sumTeX([term(c1, xk + R`\ln x`), term(c2, xk)], { C: true });
        primEx = frEx(c1) + '*x^' + k + '*ln(x) + ' + frEx(c2) + '*x^' + k;
      }
      steps = R`<p>Per parts amb $u = \ln x$ (el logaritme es deriva: $du = \frac{dx}{x}$) i $dv = ${n === 0 ? 'dx' : n === -2 ? R`\frac{dx}{x^{2}}` : mono(n) + 'dx'}$, $v = ${n === 0 ? 'x' : n === -2 ? R`-\frac{1}{x}` : R`\frac{${mono(k)}}{${k}}`}$:</p>` +
        $$(n === -2 ? R`\int \frac{\ln x}{x^{2}}dx = -\frac{\ln x}{x} + \int \frac{dx}{x^{2}}` : R`\int ${integrand}\,dx = ${n === 0 ? 'x' : R`\frac{${mono(k)}}{${k}}`}\ln x - \int ${n === 0 ? '1' : R`\frac{${mono(k)}}{${k}}\cdot\frac{1}{x}`}\,dx`);
      stepsV = steps + R`<p>La integral que queda és immediata: ${n === 0 ? R`$\int 1\,dx = x$` : n === -2 ? R`$\int\frac{dx}{x^{2}} = -\frac{1}{x}$` : R`$\frac{1}{${k}}\int ${mono(n)}\,dx = \frac{${mono(k)}}{${k * k}}$`}. Per tant:</p>` + $$(R`\int ${integrand}\,dx = ${primTeX}`);
      evalV = R`<p>Valors que calen: $\ln e = 1$ i $\ln 1 = 0$.</p>`;
      iv = [0.5, 3];
      if (definite && n !== -2) {
        lim = [1, 'e'];
        // e^{k}(1/k − 1/k²) + 1/k²
        const A = F(1, k).sub(F(1, k * k));
        defTeX = sumTeX([term(A, k === 1 ? 'e' : 'e^{' + k + '}'), term(F(1, k * k), '')]);
        defVal = '(' + frEx(A) + '*e^' + k + ' + ' + frEx(F(1, k * k)) + ')';
      }
    } else if (kind === 'expsin') {
      const a = o.a || pick(rng, [1, -1, 2]);
      const b = o.b || pick(rng, [1, 2, 3]);
      const fn = o.fn || pick(rng, ['sin', 'cos']);
      const d = a * a + b * b;
      const E = expTeX(a);
      const arg = (b === 1 ? '' : b) + 'x';
      integrand = E + (fn === 'sin' ? R`\sin(${arg})` : R`\cos(${arg})`);
      fEx = expEx(a) + '*' + fn + '(' + b + '*x)';
      const cs = fn === 'sin' ? [F(a, d), F(-b, d)] : [F(b, d), F(a, d)]; // coef de sin, cos
      primTeX = R`\frac{${E}}{${d}}\left(${sumTeX([term(fn === 'sin' ? a : b, R`\sin(${arg})`), term(fn === 'sin' ? -b : a, R`\cos(${arg})`)])}\right) + C`;
      primEx = expEx(a) + '*(' + frEx(cs[0]) + '*sin(' + b + '*x) + ' + frEx(cs[1]) + '*cos(' + b + '*x))';
      steps = R`<p>Integral «cíclica»: fem parts dues vegades (sempre amb $u$ = la trigonomètrica, o sempre amb $u = ${E}$) i tornem a trobar la integral inicial $I$:</p>` +
        $$(R`I = \int ${integrand}\,dx \;\Rightarrow\; \left(1 + \tfrac{${b * b}}{${a * a}}\right) I = \ldots \;\Rightarrow\; I = \frac{${E}}{a^{2}+b^{2}}\left(${fn === 'sin' ? R`a\sin bx - b\cos bx` : R`a\cos bx + b\sin bx`}\right)`) +
        R`<p>amb $a = ${a}$, $b = ${b}$, $a^{2}+b^{2} = ${d}$.</p>`;
      {
        const sT = R`\sin(${arg})`, cT = R`\cos(${arg})`, A1 = F(1, a), BA = F(b, a), BA2 = F(b, a * a), B2A2 = F(b * b, a * a);
        const f1 = fn === 'sin' ? sT : cT, f2 = fn === 'sin' ? cT : sT, sg = fn === 'sin' ? -1 : 1;
        stepsV = R`<p>Integral «cíclica»: fem parts <strong>dues vegades</strong>, sempre amb $u$ = la trigonomètrica i $dv = ${E}\,dx$ ($v = ${coefTeX(A1)}${E}$), i tornem a trobar la integral inicial $I$.</p>` +
          R`<p>Primera vegada ($u = ${f1}$):</p>` + $$(R`I = ${sumTeX([term(A1, E + f1), term(BA.mul(sg), R`\int ${E}${f2}\,dx`)])}`) +
          R`<p>Segona vegada, a la integral que queda ($u = ${f2}$):</p>` + $$(R`\int ${E}${f2}\,dx = ${sumTeX([term(A1, E + f2), term(BA.mul(-sg), 'I')])}`) +
          R`<p>Substituint, torna a aparèixer $I$ a la dreta:</p>` + $$(R`I = ${sumTeX([term(A1, E + f1), term(BA2.mul(sg), E + f2), term(B2A2.neg(), 'I')])}`) +
          R`<p>Passem $${frTeX(B2A2)}I$ a l'esquerra: $\left(1 + ${frTeX(B2A2)}\right)I = ${frTeX(F(d, a * a))}\,I$, i dividim:</p>` + $$(R`I = ${primTeX}`);
      }
    } else {
      // x·arctan x  o  arctan x
      const which = o.which || pick(rng, ['xatan', 'atan']);
      if (which === 'xatan') {
        integrand = R`x\arctan x`; fEx = 'x*arctan(x)';
        primTeX = R`\frac{x^{2}+1}{2}\arctan x - \frac{x}{2} + C`;
        primEx = '(x^2+1)/2*arctan(x) - x/2';
        steps = R`<p>Per parts amb $u = \arctan x$, $dv = x\,dx$, $v = \frac{x^{2}}{2}$:</p>` +
          $$(R`\int x\arctan x\,dx = \frac{x^{2}}{2}\arctan x - \frac12\int\frac{x^{2}}{1+x^{2}}dx`) +
          R`<p>i $\frac{x^{2}}{1+x^{2}} = 1 - \frac{1}{1+x^{2}}$, que integra a $x - \arctan x$.</p>`;
        if (definite) { lim = [0, 1]; defTeX = R`\frac{\pi}{4} - \frac{1}{2}`; defVal = '(pi/4 - 1/2)'; }
        evalV = R`<p>Valors que calen: $\arctan 1 = \frac{\pi}{4}$ i $\arctan 0 = 0$.</p>`;
      } else {
        integrand = R`\arctan x`; fEx = 'arctan(x)';
        primTeX = R`x\arctan x - \frac12\ln(1+x^{2}) + C`;
        primEx = 'x*arctan(x) - ln(1+x^2)/2';
        steps = R`<p>Per parts amb $u = \arctan x$, $dv = dx$: $\int \arctan x\,dx = x\arctan x - \int \frac{x}{1+x^{2}}dx$, i l'última és un logaritme (el numerador és mitja derivada del denominador).</p>`;
        if (definite) { lim = [0, 1]; defTeX = R`\frac{\pi}{4} - \frac{\ln 2}{2}`; defVal = '(pi/4 - ln(2)/2)'; }
        evalV = R`<p>Valors que calen: $\arctan 1 = \frac{\pi}{4}$, $\arctan 0 = 0$ i $\ln 1 = 0$.</p>`;
      }
    }
    if (definite && lim && defTeX) {
      return {
        q: R`Calculeu $\displaystyle\int_{${lim[0]}}^{${lim[1]}} ${integrand}\,dx$.`,
        title: 'Integral per parts',
        fields: [fld.num(R`$\int = $`, defVal, { wide: true, test: { kind: 'quad', f: fEx, a: lim[0] === 'e' ? 'e' : String(lim[0]).replace('\\pi', 'pi'), b: String(lim[1]).replace('\\pi', 'pi') } })],
        sol: steps + R`<p>Una primitiva és $${primTeX.replace(' + C', '')}$. Per Barrow:</p>` +
          $$(R`\int_{${lim[0]}}^{${lim[1]}} ${integrand}\,dx = \Big[\,\cdots\Big]_{${lim[0]}}^{${lim[1]}} = ${defTeX} \approx ${CG.val(defVal).toFixed(4)}`),
        solV: (stepsV || steps + $$(R`\int ${integrand}\,dx = ${primTeX}`)) +
          R`<p>Per Barrow, $\int_{${lim[0]}}^{${lim[1]}} = G(${lim[1]}) - G(${lim[0]})$ amb la primitiva $G$ d'abans.</p>` + evalV +
          $$(R`\int_{${lim[0]}}^{${lim[1]}} ${integrand}\,dx = \Big[${primTeX.replace(' + C', '')}\Big]_{${lim[0]}}^{${lim[1]}} = ${defTeX} \approx ${CG.val(defVal).toFixed(4)}`)
      };
    }
    return {
      q: R`Calculeu $\displaystyle\int ${integrand}\,dx$.`,
      title: 'Integral per parts',
      fields: [fld.prim(R`$\int = $`, primEx, iv, { test: { kind: 'deriv', f: fEx } })],
      sol: steps + $$(R`\int ${integrand}\,dx = ${primTeX}`) + R`<p class="muted">Comprova-ho derivant: ha de sortir l'integrand.</p>`,
      solV: stepsV ? stepsV + R`<p class="muted">Comprova-ho derivant: ha de sortir l'integrand.</p>` : undefined
    };
  }

  /* =====================================================================
     4. CANVI DE VARIABLE I TRIGONOMÈTRIQUES
     ===================================================================== */
  function binom(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
  function sinPow(m, v) { return m === 0 ? '' : (m === 1 ? R`\sin ` + v : R`\sin^{${m}} ` + v); }
  function cosPow(m, v) { return m === 0 ? '' : (m === 1 ? R`\cos ` + v : R`\cos^{${m}} ` + v); }

  function sinCos(rng, o) {
    o = o || {};
    const pairs = [[3, 0], [3, 2], [3, 4], [1, 4], [5, 0], [5, 2], [2, 3], [4, 3], [0, 3], [3, 3], [2, 5], [0, 5], [1, 2], [1, 6]];
    const [m, n] = o.mn || pick(rng, pairs);
    const definite = o.definite !== undefined ? o.definite : rng.chance(0.35);
    const oddSin = m % 2 === 1 && (n % 2 === 0 || m <= n);
    const k = oddSin ? (m - 1) / 2 : (n - 1) / 2;
    const other = oddSin ? n : m;
    const u = oddSin ? R`\cos x` : R`\sin x`;
    // primitiva com a polinomi en u
    const terms = [], ex = [];
    const poly = [];
    for (let j = 0; j <= k; j++) {
      const e = other + 2 * j + 1;
      const c = F(binom(k, j) * (j % 2 ? -1 : 1) * (oddSin ? -1 : 1), e);
      poly.push({ c, e });
      terms.push(term(c, e === 1 ? (oddSin ? R`\cos x` : R`\sin x`) : (oddSin ? R`\cos^{${e}}x` : R`\sin^{${e}}x`)));
      ex.push(frEx(c) + '*' + (oddSin ? 'cos(x)' : 'sin(x)') + '^' + e);
    }
    const integrand = (m === n ? R`(\sin x\cos x)^{${m}}` : (sinPow(m, 'x') + cosPow(n, 'x')).trim()) || '1';
    const fEx = 'sin(x)^' + m + '*cos(x)^' + n;
    const primTeX = sumTeX(terms, { C: true });
    const primEx = ex.join(' + ');
    const subst = oddSin
      ? R`<p>La potència del sinus és senar: separem un $\sin x$ i passem la resta a cosinus amb $\sin^{2}x = 1 - \cos^{2}x$. Canvi $t = \cos x$, $dt = -\sin x\,dx$:</p>` +
        $$(R`\int ${integrand}\,dx = \int (1 - \cos^{2}x)^{${k}}\cos^{${n}}x\,\sin x\,dx = -\int (1 - t^{2})^{${k}}\,t^{${n}}\,dt`.replace('^{1}', '').replace(R`\cos^{0}x\,`, '').replace(R`\,t^{0}`, ''))
      : R`<p>La potència del cosinus és senar: separem un $\cos x$ i passem la resta a sinus amb $\cos^{2}x = 1 - \sin^{2}x$. Canvi $t = \sin x$, $dt = \cos x\,dx$:</p>` +
        $$(R`\int ${integrand}\,dx = \int \sin^{${m}}x\,(1 - \sin^{2}x)^{${k}}\cos x\,dx = \int t^{${m}}(1 - t^{2})^{${k}}\,dt`.replace('^{1}', '').replace(R`\sin^{0}x\,`, '').replace(R`t^{0}`, ''));
    const tPoly = sumTeX(poly.map(p => term(p.c, p.e === 1 ? 't' : 't^{' + p.e + '}')));
    const sol = subst + $$(R`= ${tPoly} + C`) + R`<p>Desfent el canvi ($t = ${u}$):</p>` + $$(R`\int ${integrand}\,dx = ${primTeX}`);
    if (definite) {
      // [0, π/2]: cos(π/2) = 0, sin(π/2) = 1
      const at = (cosVal, sinVal) => poly.reduce((s, p) => s.add(p.c.mul(F(oddSin ? cosVal : sinVal).pow(p.e))), F(0));
      const value = at(0, 1).sub(at(1, 0));
      const asArea = o.area !== undefined ? o.area : rng.chance(0.5);
      return {
        q: asArea ? R`Calculeu l'àrea limitada per la gràfica de $f(x) = ${integrand}$, l'eix horitzontal i les rectes $x = 0$ i $x = \pi/2$.`
          : R`Calculeu $\displaystyle\int_{0}^{\pi/2} ${integrand}\,dx$.`,
        title: asArea ? 'Àrea (potències trigonomètriques)' : 'Integral trigonomètrica',
        fields: [fld.num(asArea ? 'Àrea =' : R`$\int = $`, frEx(value), { test: { kind: 'quad', f: fEx, a: '0', b: 'pi/2', abs: true } })],
        sol: (asArea ? R`<p>A $[0, \pi/2]$ el sinus i el cosinus són $\ge 0$, per tant $f \ge 0$ i l'àrea és directament la integral.</p>` : '') + sol +
          R`<p>Amb $\cos\frac{\pi}{2} = 0$, $\sin\frac{\pi}{2} = 1$, $\cos 0 = 1$, $\sin 0 = 0$:</p>` +
          $$(R`\int_{0}^{\pi/2} ${integrand}\,dx = ${frTeX(value)}`)
      };
    }
    return { q: R`Calculeu $\displaystyle\int ${integrand}\,dx$.`, title: 'Potències de sinus i cosinus', fields: [fld.prim(R`$\int = $`, primEx, [0.2, 1.3], { test: { kind: 'deriv', f: fEx } })], sol };
  }

  // potències parelles: fórmules de l'angle doble
  function evenTrig(rng, o) {
    o = o || {};
    const a = o.a || pick(rng, [1, 2, 3]);
    const which = o.which || pick(rng, ['sin2', 'cos2', 'sin4', 'sin2cos2']);
    const arg = (a === 1 ? '' : a) + 'x';
    let integrand, primTeX, primEx, sol, fEx;
    if (which === 'sin2' || which === 'cos2') {
      fEx = (which === 'sin2' ? 'sin' : 'cos') + '(' + a + '*x)^2';
      const s = which === 'sin2' ? -1 : 1;
      integrand = (which === 'sin2' ? R`\sin^{2}` : R`\cos^{2}`) + '(' + arg + ')';
      primTeX = R`\frac{x}{2} ${s < 0 ? '-' : '+'} \frac{\sin(${2 * a}x)}{${4 * a}} + C`;
      primEx = 'x/2 + ' + s + '*sin(' + 2 * a + '*x)/' + 4 * a;
      sol = R`<p>Potència parella: fem servir $${which === 'sin2' ? R`\sin^{2}\theta = \frac{1 - \cos 2\theta}{2}` : R`\cos^{2}\theta = \frac{1 + \cos 2\theta}{2}`}$:</p>` +
        $$(R`\int ${integrand}\,dx = \int \frac{1 ${s < 0 ? '-' : '+'} \cos(${2 * a}x)}{2}\,dx = ${primTeX}`);
    } else if (which === 'sin4') {
      integrand = R`\sin^{4}x`; fEx = 'sin(x)^4';
      primTeX = R`\frac{3x}{8} - \frac{\sin 2x}{4} + \frac{\sin 4x}{32} + C`;
      primEx = '3*x/8 - sin(2*x)/4 + sin(4*x)/32';
      sol = R`<p>Apliquem dues vegades l'angle doble:</p>` +
        $$(R`\sin^{4}x = \left(\frac{1-\cos 2x}{2}\right)^{2} = \frac{1 - 2\cos 2x + \cos^{2}2x}{4} = \frac{3}{8} - \frac{\cos 2x}{2} + \frac{\cos 4x}{8}`) +
        $$(R`\int \sin^{4}x\,dx = ${primTeX}`);
    } else {
      integrand = R`\sin^{2}x\cos^{2}x`; fEx = 'sin(x)^2*cos(x)^2';
      primTeX = R`\frac{x}{8} - \frac{\sin 4x}{32} + C`;
      primEx = 'x/8 - sin(4*x)/32';
      sol = R`<p>$\sin x\cos x = \frac{\sin 2x}{2}$, per tant $\sin^{2}x\cos^{2}x = \frac{\sin^{2}2x}{4} = \frac{1 - \cos 4x}{8}$:</p>` + $$(R`\int \sin^{2}x\cos^{2}x\,dx = ${primTeX}`);
    }
    return { q: R`Calculeu $\displaystyle\int ${integrand}\,dx$.`, title: 'Potència parella (angle doble)', fields: [fld.prim(R`$\int = $`, primEx, [0.2, 1.4], { test: { kind: 'deriv', f: fEx } })], sol };
  }

  // ∫ g'(x)·h(g(x)) dx
  function chain(rng, o) {
    o = o || {};
    const inner = o.inner || pick(rng, ['x2', 'x2', 'x3', 'ln', 'ln', 'exp']);
    const outer = o.outer || pick(rng, inner === 'x2' ? ['pow', 'sqrt', 'invsqrt', 'inv', 'expo'] : inner === 'ln' ? ['pow', 'sqrt', 'inv'] : ['pow', 'sqrt', 'invsqrt', 'inv']);
    const b = o.b !== undefined ? o.b : pick(rng, [1, 1, 2, 3, 4]);
    const s = o.s || (inner === 'x2' && outer === 'expo' ? -1 : 1);
    const kpow = o.k || pick(rng, [2, 3, 4]);
    let gTeX, gEx, factorTeX, scale, uName = 'u', dom = [0.4, 2.2], lim = null;
    if (inner === 'x2') { gTeX = (s < 0 ? '-' : '') + 'x^{2}' + (outer === 'expo' ? '' : ' + ' + b); gEx = (s < 0 ? '-' : '') + 'x^2' + (outer === 'expo' ? '' : '+' + b); factorTeX = 'x'; scale = F(1, 2 * s); lim = [0, 1]; }
    else if (inner === 'x3') { gTeX = 'x^{3} + ' + b; gEx = 'x^3+' + b; factorTeX = 'x^{2}'; scale = F(1, 3); lim = [0, 1]; }
    else if (inner === 'ln') { gTeX = (b === 0 ? '' : b + R` + `) + R`\ln x`; gEx = b + '+ln(x)'; factorTeX = R`\frac{1}{x}`; scale = F(1); dom = b === 0 ? [1.2, 3.2] : [0.6, 2.6]; lim = [1, 'e']; }
    else { gTeX = 'e^{x} + ' + b; gEx = 'exp(x)+' + b; factorTeX = 'e^{x}'; scale = F(1); }
    const gP = /[+-]/.test(gTeX.replace(/^-/, '')) ? '(' + gTeX + ')' : gTeX;
    let integrand, HTeX, HEx, Hof;
    if (outer === 'pow') {
      integrand = factorTeX === R`\frac{1}{x}` ? R`\frac{${gP}^{${kpow}}}{x}` : factorTeX + gP + '^{' + kpow + '}';
      HTeX = u => R`\frac{${u}^{${kpow + 1}}}{${kpow + 1}}`; HEx = u => '(' + u + ')^' + (kpow + 1) + '/' + (kpow + 1);
      Hof = v => F(v).pow(kpow + 1).div(kpow + 1);
    } else if (outer === 'sqrt') {
      integrand = factorTeX === R`\frac{1}{x}` ? R`\frac{\sqrt{${gTeX}}}{x}` : factorTeX + R`\sqrt{${gTeX}}`;
      HTeX = u => R`\frac{2}{3}${u}^{3/2}`; HEx = u => '2/3*(' + u + ')^(3/2)';
    } else if (outer === 'invsqrt') {
      integrand = R`\frac{${factorTeX === R`\frac{1}{x}` ? '1' : factorTeX}}{${factorTeX === R`\frac{1}{x}` ? 'x' : ''}\sqrt{${gTeX}}}`;
      HTeX = u => R`2\sqrt{${u.replace(/^\(|\)$/g, '')}}`; HEx = u => '2*sqrt(' + u + ')';
    } else if (outer === 'inv') {
      integrand = factorTeX === R`\frac{1}{x}` ? R`\frac{1}{x(${gTeX})}` : R`\frac{${factorTeX}}{${gTeX}}`;
      HTeX = u => R`\ln|${u.replace(/^\(|\)$/g, '')}|`; HEx = u => 'ln(abs(' + u + '))';
      if (inner === 'ln') dom = [1.2, 3];
    } else {
      integrand = 'x' + R`e^{${gTeX}}`;
      HTeX = u => (u === 'u' ? 'e^{u}' : R`e^{${gTeX}}`); HEx = u => 'exp(' + u + ')';
    }
    const factorEx = inner === 'x2' ? 'x' : inner === 'x3' ? 'x^2' : inner === 'ln' ? '(1/x)' : 'exp(x)';
    const hEx = outer === 'pow' ? u => '(' + u + ')^' + kpow : outer === 'sqrt' ? u => 'sqrt(' + u + ')' : outer === 'invsqrt' ? u => '1/sqrt(' + u + ')' : outer === 'inv' ? u => '1/(' + u + ')' : u => 'exp(' + u + ')';
    const fEx = factorEx + '*' + hEx(gEx);
    const primTeX = (scale.isOne() ? '' : coefTeX(scale)) + HTeX(gP) + ' + C';
    const primEx = frEx(scale) + '*' + HEx(gEx);
    const du = inner === 'x2' ? (s < 0 ? '-2x' : '2x') : inner === 'x3' ? '3x^{2}' : inner === 'ln' ? R`\frac{1}{x}` : 'e^{x}';
    const hInU = outer === 'pow' ? 'u^{' + kpow + '}' : outer === 'sqrt' ? R`\sqrt{u}` : outer === 'invsqrt' ? R`\frac{1}{\sqrt{u}}` : outer === 'inv' ? R`\frac{1}{u}` : 'e^{u}';
    const sol = R`<p>Dins hi ha $${uName} = ${gTeX}$ i fora (gairebé) la seva derivada: $du = ${du}\,dx$` + (scale.isOne() ? '' : R`, és a dir, $${factorTeX}\,dx = ${coefTeX(scale)}\,du$`) + '.</p>' +
      $$(R`\int ${integrand}\,dx = ${scale.isOne() ? '' : coefTeX(scale)}\int ${hInU}\,du = ${scale.isOne() ? '' : coefTeX(scale)}${HTeX('u')} + C = ${primTeX}`);
    const definite = o.definite !== undefined ? o.definite : (outer !== 'inv' || inner !== 'ln') && rng.chance(0.4);
    if (definite && lim && inner !== 'exp') {
      const gv = x => (inner === 'ln' ? b + (x === 'e' ? 1 : 0) : (inner === 'x2' ? (s < 0 ? -1 : 1) * x * x + (outer === 'expo' ? 0 : b) : x * x * x + b));
      const ga = gv(lim[0]), gb = gv(lim[1]);
      let vTeX;
      const valEx = '(' + frEx(scale) + '*(' + HEx(String(gb)) + ' - ' + HEx(String(ga)) + '))';
      if (outer === 'pow') vTeX = frTeX(scale.mul(Hof(gb).sub(Hof(ga))));
      else if (outer === 'sqrt') vTeX = R`${coefTeX(scale.mul(F(2, 3)))}\left(${pow32TeX(gb)} - ${pow32TeX(ga)}\right)`;
      else if (outer === 'invsqrt') vTeX = R`${coefTeX(scale.mul(2))}\left(${sqrtTeX(gb)} - ${sqrtTeX(ga)}\right)`;
      else if (outer === 'inv') vTeX = R`${coefTeX(scale)}\ln\frac{${gb}}{${ga}}`;
      else vTeX = R`${coefTeX(scale)}\left(e^{${gb}} - ${ga === 0 ? '1' : 'e^{' + ga + '}'}\right)`;
      return {
        q: R`Calculeu $\displaystyle\int_{${lim[0]}}^{${lim[1]}} ${integrand}\,dx$.`,
        title: 'Canvi de variable (integral definida)',
        fields: [fld.num(R`$\int = $`, valEx, { wide: true, test: { kind: 'quad', f: fEx, a: String(lim[0]), b: String(lim[1]) } })],
        sol: sol + R`<p>En una integral definida podem canviar també els límits: $x = ${lim[0]} \Rightarrow u = ${ga}$, $x = ${lim[1]} \Rightarrow u = ${gb}$.</p>` +
          $$(R`\int_{${lim[0]}}^{${lim[1]}} ${integrand}\,dx = ${coefTeX(scale)}\Big[${HTeX('u')}\Big]_{${ga}}^{${gb}} = ${vTeX} \approx ${CG.val(valEx).toFixed(4)}`)
      };
    }
    return { q: R`Calculeu $\displaystyle\int ${integrand}\,dx$.`, title: 'Canvi de variable', fields: [fld.prim(R`$\int = $`, primEx, dom, { test: { kind: 'deriv', f: fEx } })], sol };
  }

  function substitution(rng, o) {
    o = o || {};
    const k = o.kind || pick(rng, ['chain', 'chain', 'sincos', 'sincos', 'even']);
    if (k === 'sincos') return sinCos(rng, o);
    if (k === 'even') return evenTrig(rng, o);
    return chain(rng, o);
  }

  /* =====================================================================
     5. ÀREES
     ===================================================================== */
  // ∫_a^b |d(x)| per a un polinomi d amb arrels conegudes
  function polyArea(d, roots, a, b) {
    const pts = [a].concat(roots.filter(r => r > a && r < b)).concat([b]).sort((x, y) => x - y);
    const D = P.integ(d);
    let total = F(0);
    const pieces = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const v = P.evalF(D, pts[i + 1]).sub(P.evalF(D, pts[i]));
      pieces.push({ a: pts[i], b: pts[i + 1], v });
      total = total.add(v.abs());
    }
    return { total, pieces, D };
  }

  function areaPoly(rng, o) {
    o = o || {};
    for (let t = 0; t < 100; t++) {
      const cubic = o.cubic !== undefined ? o.cubic : rng.chance(0.55);
      const roots = (o.roots || rng.sample([-3, -2, -1, 0, 1, 2, 3], cubic ? 3 : 2)).slice().sort((x, y) => x - y);
      if (roots[roots.length - 1] - roots[0] > 5) continue;
      const k = F(o.k || (cubic ? rng.pick([1, -1]) : rng.pick([1, -1, 2, -2])));
      const d = P.fromRoots(roots, k);
      const gChoices = [[F(0), F(1)], [F(0), F(0), F(1)], [F(0), F(2)], [F(0), F(-1)], [F(1)], [F(rng.int(-2, 2)), F(1)]];
      const g = o.g ? o.g.map(fr) : pick(rng, gChoices);
      const f = P.add(g, d);
      if (P.deg(f) < 2 && !o.g) continue;
      const res = polyArea(d, roots, roots[0], roots[roots.length - 1]);
      const fT = P.tex(f), gT = P.tex(g);
      const q = R`Calculeu l'àrea de la regió limitada per les gràfiques de $f(x) = ${fT}$ i $g(x) = ${gT}$.`;
      const dT = P.tex(d);
      const fac = coefTeX(k) + roots.map(r => xmP(r)).join('');
      const sol = R`<p><strong>1. Punts de tall.</strong> $f(x) = g(x) \iff ${dT} = 0 \iff ${fac} = 0$, és a dir $x = ${roots.join(',\\ ')}$.</p>` +
        R`<p><strong>2. Qui està per sobre.</strong> Entre talls consecutius $f - g$ no canvia de signe; ho mirem amb un punt de prova a cada interval i integrem el valor absolut:</p>` +
        $$(R`\text{Àrea} = \int_{${roots[0]}}^{${roots[roots.length - 1]}} |f(x) - g(x)|\,dx`) +
        R`<p><strong>3. Primitiva</strong> de $f - g$: $D(x) = ${P.tex(res.D)}$.</p><ul>` +
        res.pieces.map(pc => R`<li>$\int_{${pc.a}}^{${pc.b}} (f - g)\,dx = D(${pc.b}) - D(${pc.a}) = ${frTeX(pc.v)}$ $\Rightarrow$ ${pc.v.n > 0 ? '$f$ per sobre' : '$g$ per sobre'}, aporta $${frTeX(pc.v.abs())}$</li>`).join('') + '</ul>' +
        $$(R`\text{Àrea} = ${res.pieces.map(pc => frTeX(pc.v.abs())).join(' + ')} = ${frTeX(res.total)}`) +
        (res.pieces.length > 1 ? R`<div class="warn">Error típic: fer directament $\int_{${roots[0]}}^{${roots[roots.length - 1]}}(f - g)\,dx = ${frTeX(res.pieces.reduce((s, pc) => s.add(pc.v), F(0)))}$. Les parts negatives es restarien!</div>` : '');
      return {
        q, title: 'Àrea entre dues corbes',
        fields: [fld.roots('Punts de tall (abscisses):', roots.map(r => r)), fld.num('Àrea =', frEx(res.total), { test: { kind: 'quad', f: P.ex(d), a: String(roots[0]), b: String(roots[roots.length - 1]), abs: true } })],
        sol
      };
    }
    throw new Error('areaPoly');
  }

  function areaAxis(rng, o) {
    o = o || {};
    for (let t = 0; t < 100; t++) {
      const roots = (o.roots || rng.sample([-2, -1, 0, 1, 2, 3], 2)).slice().sort((x, y) => x - y);
      const k = F(o.k || rng.pick([1, -1, 2]));
      const d = P.fromRoots(roots, k);
      const a = o.a !== undefined ? o.a : roots[0] - rng.int(0, 1);
      const b = o.b !== undefined ? o.b : roots[1] + rng.int(0, 1);
      if (b - a > 5 || b <= a) continue;
      const res = polyArea(d, roots, a, b);
      const q = R`Calculeu l'àrea limitada per la gràfica de $f(x) = ${P.tex(d)}$, l'eix horitzontal i les rectes $x = ${a}$ i $x = ${b}$.`;
      const sol = R`<p>$f(x) = ${coefTeX(k)}${roots.map(r => xmP(r)).join('')}$ talla l'eix a $x = ${roots.join(',\\ ')}$. A cada tros de $[${a}, ${b}]$ integrem i prenem el valor absolut. Primitiva: $D(x) = ${P.tex(res.D)}$.</p><ul>` +
        res.pieces.map(pc => R`<li>$\int_{${pc.a}}^{${pc.b}} f = ${frTeX(pc.v)}$ ${pc.v.n < 0 ? '(per sota de l\'eix)' : '(per sobre)'}</li>`).join('') + '</ul>' +
        $$(R`\text{Àrea} = ${res.pieces.map(pc => frTeX(pc.v.abs())).join(' + ')} = ${frTeX(res.total)}`);
      return { q, title: 'Àrea amb l\'eix OX', fields: [fld.num('Àrea =', frEx(res.total), { test: { kind: 'quad', f: P.ex(d), a: String(a), b: String(b), abs: true } })], sol };
    }
    throw new Error('areaAxis');
  }

  // e^{-x} i e^{-x}(1 + (x − r1)(x − r2))  (juny 2023)
  function areaExp(rng, o) {
    o = o || {};
    const r1 = o.r1 !== undefined ? o.r1 : rng.int(0, 2);
    const L = o.L || rng.int(1, 2);
    const r2 = r1 + L;
    const q2 = P.add(P.fromRoots([r1, r2]), [F(1)]);
    const fT = R`e^{-x}`, gT = R`e^{-x}(${P.tex(q2)})`;
    // ∫_{r1}^{r2} e^{−x}(x − r1)(x − r2) dx = e^{−r1}(2 − L) − e^{−r2}(L + 2)  (< 0)
    const vEx = '(exp(' + (-r2) + ')*' + (L + 2) + ' - exp(' + (-r1) + ')*' + (2 - L) + ')';
    const e = n => (n === 0 ? '1' : n === -1 ? 'e^{-1}' : 'e^{' + n + '}');
    const vTeX = (2 - L === 0) ? R`${L + 2}${e(-r2)}` : R`${L + 2}${e(-r2)} - ${2 - L === 1 ? '' : 2 - L}${e(-r1)}`;
    const q = R`Calculeu l'àrea limitada per la gràfica de les funcions $y = ${fT}$ i $y = ${gT}$.`;
    const sol = R`<p><strong>Talls:</strong> $e^{-x} = e^{-x}(${P.tex(q2)}) \iff ${P.tex(P.fromRoots([r1, r2]))} = 0 \iff x = ${r1}, ${r2}$ (perquè $e^{-x} \neq 0$).</p>` +
      R`<p>La diferència és $g - f = e^{-x}(${xm(r1)})(${xm(r2)})$, que és negativa entre ${r1} i ${r2}. L'àrea és $\int_{${r1}}^{${r2}} e^{-x}\big(-(${xm(r1)})(${xm(r2)})\big)dx$.</p>` +
      R`<p>Per parts (o amb $\int p(x)e^{-x}dx = -e^{-x}(p + p' + p'')$): amb $p = (${xm(r1)})(${xm(r2)}) = ${P.tex(P.fromRoots([r1, r2]))}$, $p' = ${P.tex(P.deriv(P.fromRoots([r1, r2])))}$, $p'' = 2$.</p>` +
      $$(R`\text{Àrea} = \Big[e^{-x}(p + p' + p'')\Big]_{${r1}}^{${r2}} = ${vTeX} \approx ${CG.val(vEx).toFixed(4)}`);
    return { q, title: 'Àrea entre exponencials', fields: [fld.roots('Punts de tall:', [r1, r2]), fld.num('Àrea =', vEx, { wide: true, test: { kind: 'quad', f: 'exp(-x)*' + P.ex(P.fromRoots([r1, r2])), a: String(r1), b: String(r2), abs: true } })], sol };
  }

  // Funcions positives a [0, 1] amb integral coneguda, per a l'àrea amb paràmetre (2026)
  const POS = [
    { fx: '2*x/(1+x^2)', tex: R`\frac{2x}{1+x^{2}}`, I: R`\ln 2`, ex: 'ln(2)', how: R`\left[\ln(1+x^{2})\right]_0^1 = \ln 2` },
    { fx: '2*x*exp(-x^2)', tex: R`2xe^{-x^{2}}`, I: R`1 - \frac{1}{e}`, ex: '(1-1/e)', how: R`\left[-e^{-x^{2}}\right]_0^1 = 1 - e^{-1}` },
    { fx: 'x^2', tex: 'x^{2}', I: R`\frac{1}{3}`, ex: '(1/3)', how: R`\left[\frac{x^{3}}{3}\right]_0^1 = \frac13` },
    { fx: 'sqrt(x)', tex: R`\sqrt{x}`, I: R`\frac{2}{3}`, ex: '(2/3)', how: R`\left[\frac{2}{3}x^{3/2}\right]_0^1 = \frac23` },
    { fx: 'exp(x)', tex: 'e^{x}', I: 'e - 1', ex: '(e-1)', how: R`\left[e^{x}\right]_0^1 = e - 1` },
    { fx: '1/(1+x^2)', tex: R`\frac{1}{1+x^{2}}`, I: R`\frac{\pi}{4}`, ex: '(pi/4)', how: R`\left[\arctan x\right]_0^1 = \frac{\pi}{4}` },
    { fx: 'sin(pi*x)', tex: R`\sin(\pi x)`, I: R`\frac{2}{\pi}`, ex: '(2/pi)', how: R`\left[-\frac{\cos(\pi x)}{\pi}\right]_0^1 = \frac{2}{\pi}` },
    { fx: '1/(1+x)', tex: R`\frac{1}{1+x}`, I: R`\ln 2`, ex: 'ln(2)', how: R`\left[\ln(1+x)\right]_0^1 = \ln 2` },
    { fx: 'x^3', tex: 'x^{3}', I: R`\frac{1}{4}`, ex: '(1/4)', how: R`\left[\frac{x^{4}}{4}\right]_0^1 = \frac14` },
    { fx: 'x*exp(x)', tex: 'xe^{x}', I: '1', ex: '1', how: R`\left[(x-1)e^{x}\right]_0^1 = 0 - (-1) = 1` }
  ];

  function areaParam(rng, o) {
    o = o || {};
    let pI, gI;
    do { pI = o.p !== undefined ? o.p : rng.int(0, POS.length - 1); gI = o.g !== undefined ? o.g : rng.int(0, POS.length - 1); } while (pI === gI || POS[pI].I === POS[gI].I);
    const p = POS[pI], g = POS[gI];
    const isF = s => /\\frac/.test(s);
    const kTeX = R`\frac{${g.I}}{${p.I}}`;
    const q = R`Calculeu el valor de $k > 0$ tal que l'àrea sota $f(x) = k\,${p.tex}$ entre $x = 0$ i $x = 1$ sigui igual a l'àrea sota $g(x) = ${g.tex}$ en el mateix interval.`;
    const sol = R`<p>Totes dues funcions són positives a $[0, 1]$, així que les àrees són les integrals.</p>` +
      $$(R`A_f = k\int_0^1 ${p.tex}\,dx = k\,${p.how}`) +
      R`<p>és a dir $A_f = ${p.I === '1' ? 'k' : R`k\cdot ` + (isF(p.I) || /[-+]/.test(p.I) ? '(' + p.I + ')' : p.I)}$, i</p>` +
      $$(R`A_g = \int_0^1 ${g.tex}\,dx = ${g.how}`) +
      $$(R`A_f = A_g \iff k = ${kTeX} \approx ${CG.val('(' + g.ex + ')/(' + p.ex + ')').toFixed(4)}`);
    const IpP = isF(p.I) || /[-+]/.test(p.I) ? '(' + p.I + ')' : p.I;
    const solV = R`<p>Totes dues funcions són positives a $[0, 1]$ (si $k > 0$), així que cada àrea és directament la seva integral. La $k$ és una constant: surt fora de la integral.</p>` +
      $$(R`A_f = k\int_0^1 ${p.tex}\,dx, \qquad \int_0^1 ${p.tex}\,dx = ${p.how}`) +
      R`<p>és a dir, $A_f = ${p.I === '1' ? 'k' : R`k\cdot ` + IpP}$. L'altra àrea no depèn de $k$:</p>` +
      $$(R`A_g = \int_0^1 ${g.tex}\,dx = ${g.how}`) +
      R`<p>Igualem i aïllem $k$:</p>` +
      $$(R`${p.I === '1' ? 'k' : R`k\cdot ` + IpP} = ${g.I} \iff k = ${kTeX} \approx ${CG.val('(' + g.ex + ')/(' + p.ex + ')').toFixed(4)}`);
    return { q, title: 'Àrea amb paràmetre', fields: [fld.num('$k =$', '(' + g.ex + ')/(' + p.ex + ')', { wide: true, test: { kind: 'ratio', f: g.fx, g: p.fx } })], sol, solV };
  }

  function areaTrig(rng, o) {
    o = o || {};
    const c = o.which || pick(rng, ['sincos', 'sin2x', 'sincube']);
    if (c === 'sincube') return sinCos(rng, { mn: [3, 3], definite: true, area: true });
    if (c === 'sin2x') {
      const a = o.a || pick(rng, [2, 3]);
      return {
        q: R`Calculeu l'àrea limitada per la gràfica de $f(x) = \sin(${a}x)$, l'eix horitzontal i les rectes $x = 0$ i $x = \pi$.`,
        title: 'Àrea amb canvis de signe',
        fields: [fld.num('Àrea =', '2', { test: { kind: 'quad', f: 'sin(' + a + '*x)', a: '0', b: 'pi', abs: true } })],
        sol: R`<p>$\sin(${a}x)$ canvia de signe a $x = \frac{k\pi}{${a}}$. A cada tros d'amplada $\frac{\pi}{${a}}$ l'àrea és $\int_0^{\pi/${a}}\sin(${a}x)dx = \frac{2}{${a}}$.</p>` +
          $$(R`\text{Àrea} = ${a}\cdot\frac{2}{${a}} = 2`) + R`<div class="warn">$\int_0^\pi \sin(${a}x)\,dx = ${a % 2 ? R`\frac{2}{${a}}` : '0'}$ no és l'àrea: els trossos negatius es resten.</div>`
      };
    }
    return {
      q: R`Calculeu l'àrea de la regió compresa entre les gràfiques de $f(x) = \sin x$ i $g(x) = \cos x$ a l'interval $[0, \pi]$.`,
      title: 'Àrea entre sinus i cosinus',
      fields: [fld.num('Àrea =', '2*sqrt(2)', { test: { kind: 'quad', f: 'sin(x)-cos(x)', a: '0', b: 'pi', abs: true } })],
      sol: R`<p>Es tallen on $\tan x = 1$: $x = \pi/4$. A $[0, \pi/4]$ el cosinus és més gran; a $[\pi/4, \pi]$, el sinus.</p>` +
        $$(R`\int_0^{\pi/4}(\cos x - \sin x)dx + \int_{\pi/4}^{\pi}(\sin x - \cos x)dx = (\sqrt2 - 1) + (1 + \sqrt2) = 2\sqrt{2}`)
    };
  }

  function area(rng, o) {
    o = o || {};
    const k = o.kind || pick(rng, ['poly', 'poly', 'axis', 'exp', 'param', 'trig']);
    if (k === 'poly') return areaPoly(rng, o);
    if (k === 'axis') return areaAxis(rng, o);
    if (k === 'exp') return areaExp(rng, o);
    if (k === 'param') return areaParam(rng, o);
    return areaTrig(rng, o);
  }

  /* =====================================================================
     6. VOLUMS DE REVOLUCIÓ
     ===================================================================== */
  function volume(rng, o) {
    o = o || {};
    const axis = o.axis || (rng.chance(0.55) ? 'ox' : 'oy');
    const kind = o.kind || (axis === 'ox' ? pick(rng, ['xexp', 'poly', 'sqrt', 'sin', 'exp', 'inv', 'washer']) : pick(rng, ['sin', 'cos', 'poly', 'gauss', 'exp']));
    let q, sol, ans, ansTeX, fT, lim, tf, ta = '0', tb = '1', tg = null, solV;
    if (axis === 'ox') {
      const intro = (f, a, b) => R`La figura limitada per la corba $y = ${f}$, l'eix $OX$ i les rectes $x = ${a}$ i $x = ${b}$ gira al voltant de l'eix $OX$. Calculeu el volum del cos de revolució generat.`;
      if (kind === 'xexp') {
        const c = o.c || pick(rng, [1, 1, -1, 2]);
        fT = 'x' + expTeX(c); lim = [0, 1]; tf = 'x*exp(' + c + '*x)';
        const Q = polyExpQ([F(0), F(0), F(1)], 2 * c);
        const Q1 = P.evalF(Q, 1), Q0 = P.evalF(Q, 0);
        ansTeX = R`\pi\left(${sumTeX([term(Q1, 'e^{' + 2 * c + '}'), term(Q0.neg(), '')])}\right)`;
        ans = 'pi*(' + frEx(Q1) + '*exp(' + 2 * c + ') - ' + frEx(Q0) + ')';
        q = intro(fT, 0, 1);
        sol = $$(R`V = \pi\int_0^1 f(x)^{2}\,dx = \pi\int_0^1 x^{2}e^{${2 * c}x}\,dx`) +
          R`<p>Per parts dues vegades (o $\int x^{2}e^{ax} = e^{ax}\left(\frac{x^{2}}{a} - \frac{2x}{a^{2}} + \frac{2}{a^{3}}\right)$ amb $a = ${2 * c}$):</p>` +
          $$(R`\int x^{2}e^{${2 * c}x}dx = e^{${2 * c}x}\left(${P.tex(Q)}\right)`) + $$(R`V = ${ansTeX} \approx ${CG.val(ans).toFixed(4)}`);
      } else if (kind === 'poly' || kind === 'sqrt' || kind === 'washer') {
        let f2, a, b, g2 = null, gT;
        if (kind === 'poly') { const r = rng.int(1, 2); fT = P.tex([F(0), F(r), F(-1)]); f2 = P.pow([F(0), F(r), F(-1)], 2); a = 0; b = r; tf = P.ex([F(0), F(r), F(-1)]); }
        else if (kind === 'sqrt') { const m = rng.int(1, 3), bb = pick(rng, [1, 4]); fT = R`\sqrt{${P.tex([F(bb), F(m)])}}`; f2 = [F(bb), F(m)]; a = 0; b = pick(rng, [2, 3, 4]); tf = 'sqrt(' + P.ex(f2) + ')'; }
        else { fT = 'x'; gT = 'x^{2}'; f2 = [F(0), F(0), F(1)]; g2 = [F(0), F(0), F(0), F(0), F(1)]; a = 0; b = 1; tf = 'x'; tg = 'x^2'; }
        ta = String(a); tb = String(b);
        const I = P.integ(g2 ? P.sub(f2, g2) : f2);
        const v = P.evalF(I, b).sub(P.evalF(I, a));
        ansTeX = coefTeX(v) + R`\pi`; ans = frEx(v) + '*pi';
        if (v.d !== 1) ansTeX = R`\frac{${v.n}\pi}{${v.d}}`;
        q = g2 ? R`La regió compresa entre $y = x$ i $y = x^{2}$ (per a $0 \le x \le 1$) gira al voltant de l'eix $OX$. Calculeu el volum generat.` : intro(fT, a, b);
        sol = g2 ? R`<p>Mètode de les volanderes: a cada $x$ hi ha un anell de radi exterior $x$ i interior $x^{2}$.</p>` + $$(R`V = \pi\int_0^1 \left(x^{2} - x^{4}\right)dx = \pi\left(\frac13 - \frac15\right) = ${ansTeX}`)
          : $$(R`V = \pi\int_{${a}}^{${b}} f(x)^{2}\,dx = \pi\int_{${a}}^{${b}} \left(${P.tex(f2)}\right)dx = \pi\Big[${P.tex(I)}\Big]_{${a}}^{${b}} = ${ansTeX}`);
      } else if (kind === 'sin') {
        const a = o.a || pick(rng, [1, 2]);
        fT = R`\sin(${a === 1 ? '' : a}x)`; tf = 'sin(' + a + '*x)'; tb = 'pi/' + a;
        ansTeX = R`\frac{\pi^{2}}{${2 * a}}`; ans = 'pi^2/' + 2 * a;
        q = intro(fT, 0, a === 1 ? R`\pi` : R`\pi/${a}`);
        sol = $$(R`V = \pi\int_0^{${a === 1 ? R`\pi` : R`\pi/${a}`}} \sin^{2}(${a === 1 ? '' : a}x)\,dx = \pi\int \frac{1 - \cos(${2 * a}x)}{2}dx = \pi\Big[\frac{x}{2} - \frac{\sin(${2 * a}x)}{${4 * a}}\Big]_0^{${a === 1 ? R`\pi` : R`\pi/${a}`}} = ${ansTeX}`);
      } else if (kind === 'exp') {
        const b = o.b || pick(rng, [1, 2]);
        fT = 'e^{-x}'; tf = 'exp(-x)'; tb = String(b);
        ansTeX = R`\frac{\pi}{2}\left(1 - e^{-${2 * b}}\right)`; ans = 'pi/2*(1-exp(-' + 2 * b + '))';
        q = intro(fT, 0, b);
        sol = $$(R`V = \pi\int_0^{${b}} e^{-2x}dx = \pi\Big[-\frac{e^{-2x}}{2}\Big]_0^{${b}} = ${ansTeX}`);
      } else {
        const b = o.b || pick(rng, [2, 3, 4]);
        fT = R`\frac{1}{x}`; tf = '1/x'; ta = '1'; tb = String(b);
        ansTeX = R`\pi\left(1 - \frac{1}{${b}}\right) = \frac{${b - 1}\pi}{${b}}`; ans = 'pi*(1-1/' + b + ')';
        q = intro(fT, 1, b);
        sol = $$(R`V = \pi\int_1^{${b}} \frac{dx}{x^{2}} = \pi\Big[-\frac{1}{x}\Big]_1^{${b}} = ${ansTeX}`);
      }
      sol = R`<p>Mètode dels discos: cada secció perpendicular a $OX$ és un cercle de radi $|f(x)|$, d'àrea $\pi f(x)^{2}$.</p>` + sol;
    } else {
      const intro = (f, a, b) => R`Calculeu el volum del cos obtingut en girar al voltant de l'eix vertical la regió limitada per la gràfica de $f(x) = ${f}$ i l'eix $OX$ entre $x = ${a}$ i $x = ${b}$.`;
      if (kind === 'sin' || kind === 'cos') {
        const a = o.a || pick(rng, [1, 2, 3]);
        const arg = (a === 1 ? '' : a) + 'x';
        const b = kind === 'sin' ? (a === 1 ? R`\pi` : R`\pi/${a}`) : (R`\pi/${2 * a}`);
        fT = kind === 'sin' ? R`\sin(${arg})` : R`\cos(${arg})`;
        tf = kind + '(' + a + '*x)'; tb = kind === 'sin' ? 'pi/' + a : 'pi/' + 2 * a;
        if (kind === 'sin') { ansTeX = R`\frac{2\pi^{2}}{${a * a}}`; ans = '2*pi^2/' + a * a; }
        else { ansTeX = R`\frac{\pi(\pi - 2)}{${a * a}}`; ans = 'pi*(pi-2)/' + a * a; }
        q = intro(fT, 0, b);
        const inner = kind === 'sin'
          ? R`\int_0^{${b}} x\sin(${arg})dx = \Big[-\frac{x\cos(${arg})}{${a}} + \frac{\sin(${arg})}{${a * a}}\Big]_0^{${b}} = \frac{\pi}{${a * a}}`
          : R`\int_0^{${b}} x\cos(${arg})dx = \Big[\frac{x\sin(${arg})}{${a}} + \frac{\cos(${arg})}{${a * a}}\Big]_0^{${b}} = \frac{\pi}{${2 * a * a}} - \frac{1}{${a * a}}`;
        sol = $$(R`V = 2\pi\int_0^{${b}} x\,f(x)\,dx`) + R`<p>Per parts ($u = x$):</p>` + $$(inner) + $$(R`V = ${ansTeX} \approx ${CG.val(ans).toFixed(4)}`);
        {
          const c2 = F(2, a * a), cpi = F(1, a * a);
          const nice = kind === 'sin' ? (c2.d === 1 ? (c2.n === 1 ? '' : c2.n) + R`\pi^{2}` : R`\frac{${c2.n === 1 ? '' : c2.n}\pi^{2}}{${c2.d}}`) : ansTeX;
          const innerVal = kind === 'sin' ? R`\frac{\pi}{${a * a}}` : R`\left(\frac{\pi}{${2 * a * a}} - \frac{1}{${a * a}}\right)`;
          solV = $$(R`V = 2\pi\int_0^{${b}} x\,f(x)\,dx`) + R`<p>Per parts, amb $u = x$ (que es simplifica en derivar) i $dv = ${fT}\,dx$:</p>` + $$(inner) +
            R`<p>(${kind === 'sin' ? R`a $x = ${b}$: $\cos(${a === 1 ? '' : a}x) = \cos\pi = -1$ i $\sin\pi = 0$` : R`a $x = ${b}$: $\sin = 1$, $\cos = 0$; a $x = 0$: $\cos 0 = 1$`}). Multiplicant per $2\pi$:</p>` +
            $$(R`V = 2\pi\cdot ${innerVal} = ${nice} \approx ${CG.val(ans).toFixed(4)}`);
        }
      } else if (kind === 'poly') {
        const r = rng.int(1, 2);
        const f = [F(0), F(r), F(-1)];
        fT = P.tex(f); tf = P.ex(f); tb = String(r);
        const I = P.integ(P.mul([F(0), F(1)], f));
        const v = P.evalF(I, r).mul(2);
        ansTeX = v.d === 1 ? coefTeX(v) + R`\pi` : R`\frac{${v.n}\pi}{${v.d}}`; ans = frEx(v) + '*pi';
        q = intro(fT, 0, r);
        sol = $$(R`V = 2\pi\int_0^{${r}} x(${fT})\,dx = 2\pi\Big[${P.tex(I)}\Big]_0^{${r}} = ${ansTeX}`);
      } else if (kind === 'gauss') {
        fT = R`e^{-x^{2}}`; tf = 'exp(-x^2)';
        ansTeX = R`\pi\left(1 - \frac{1}{e}\right)`; ans = 'pi*(1-1/e)';
        q = intro(fT, 0, 1);
        sol = $$(R`V = 2\pi\int_0^1 xe^{-x^{2}}dx = 2\pi\Big[-\frac{e^{-x^{2}}}{2}\Big]_0^1 = ${ansTeX}`) + R`<p class="muted">Curiosament $\int e^{-x^{2}}dx$ no té primitiva elemental, però amb el factor $x$ de les capes sí!</p>`;
      } else {
        fT = 'e^{x}'; tf = 'exp(x)';
        ansTeX = R`2\pi`; ans = '2*pi';
        q = intro(fT, 0, 1);
        sol = $$(R`V = 2\pi\int_0^1 xe^{x}dx = 2\pi\Big[(x - 1)e^{x}\Big]_0^1 = 2\pi(0 + 1) = 2\pi`);
      }
      const capes = R`<p>Gir al voltant de l'eix vertical: mètode de les <strong>capes cilíndriques</strong>. Una franja vertical a distància $x$ de l'eix, d'alçada $f(x)$ i gruix $dx$, genera un cilindre de volum $2\pi x f(x)\,dx$.</p>`;
      sol = capes + sol;
      if (solV) solV = capes + solV;
    }
    return { q, title: axis === 'ox' ? 'Volum de revolució (eix OX)' : 'Volum de revolució (eix vertical)', fields: [fld.num('Volum =', ans, { wide: true, test: { kind: axis === 'ox' ? 'volx' : 'voly', f: tf, g: tg, a: ta, b: tb } })], sol, solV };
  }

  /* =====================================================================
     Exercicis complets
     ===================================================================== */
  const TEMPLATES = {
    tfc: (rng, o) => [ftc(rng, o)],
    racionals: (rng, o) => rational(rng, o),
    parts: (rng, o) => [byParts(rng, o)],
    canvi: (rng, o) => [substitution(rng, o)],
    arees: (rng, o) => [area(rng, o)],
    volums: (rng, o) => [volume(rng, o)]
  };
  const TITLES = { tfc: 'Teorema fonamental del càlcul', racionals: 'Integral racional', parts: 'Integració per parts', canvi: 'Canvi de variable', arees: 'Càlcul d\'àrees', volums: 'Volums de revolució', mix: 'Integrals' };

  // Exercici d'examen: 3 apartats com als parcials (TFC / àrea / racional, o variants)
  function examProblem(rng) {
    const shape = pick(rng, ['2024', '2026', '2023', '2025']);
    let pieces;
    if (shape === '2024') pieces = [ftc(rng, { variant: 'upper' }), area(rng, { kind: pick(rng, ['poly', 'trig', 'axis']) }), rational(rng, { twoParts: false, type: pick(rng, ['quad', 'quadc', 'rep']) })[0]];
    else if (shape === '2026') pieces = rational(rng, { type: pick(rng, ['xquad', 'quad', 'rep']) }).concat([sinCos(rng, { definite: false }), areaParam(rng)]);
    else if (shape === '2023') pieces = [ftc(rng, { variant: 'both' }), rational(rng, { twoParts: false, type: pick(rng, ['quadc', 'lin3', 'rep']) })[0], area(rng, { kind: pick(rng, ['exp', 'poly']) })];
    else pieces = [rational(rng, { twoParts: false, type: 'rep' })[0], volume(rng, {}), substitution(rng, { definite: true, kind: 'chain' })];
    return { pieces, shape };
  }

  function generate(rng, opts) {
    rng = rng || RNG();
    opts = opts || {};
    const t = opts.template && TEMPLATES[opts.template] ? opts.template : null;
    if (!t) {
      const { pieces } = examProblem(rng);
      return compose('', pieces, 'Problema d\'integrals (estil parcial)', { kind: 'integrals' });
    }
    const pieces = TEMPLATES[t](rng, opts);
    if (rng.chance(0.5) && (t === 'parts' || t === 'canvi' || t === 'tfc')) pieces.push(TEMPLATES[t](rng, opts)[0]);
    return compose('', pieces, TITLES[t], { kind: 'integrals' });
  }

  global.IntEx = { generate, ftc, rational, rationalData, rationalPrimitive, byParts, sinCos, evenTrig, chain, substitution, area, areaPoly, areaAxis, areaExp, areaParam, areaTrig, volume, polyExpQ, examProblem, FTC_FUNS, POS, TITLES, sqrtTeX, pow32TeX };
})(typeof window !== 'undefined' ? window : globalThis);
