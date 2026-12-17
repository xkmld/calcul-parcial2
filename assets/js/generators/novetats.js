/* ============================================================
   Càlcul · Parcial 2 (v2) — Novetats dels exàmens oficials 2025/26
   ------------------------------------------------------------
   Tipus d'exercici que surten al 2n parcial 2025/26 (versió 2) i a
   la recuperació del 03/02/2026 i que no hi eren abans:
   · canvi 1/v = y − b en y' = (y − a)(y − b), amb condicions
     inicials d'equilibri (solució constant)
   · logístic vs saturació lineal amb taxa r (I' = rK − rI)
   · lineal resolta per variació de constants + condició integral
     ∫₀¹ (h − g) = 0 per fixar la constant
   · 2n ordre amb arrel doble i condicions inicials
   · àrea amb paràmetre amb a² + x² i e^(−c x²)
   · fraccions simples amb x² (x² + a²)
   · comptar zeros de F(x) = ∫ g(t) dt amb el TFC (monotonia)
   · test: límit a l'infinit d'una primitiva racional, màxim de y'
     al model logístic, equilibris, arrel doble, límit d'una lineal
   Va en un fitxer a part i amb modes propis (INT-NOUS, EDO-NOUS,
   TEST-NOU, PARCIAL-REC): així els codis dels exercicis antics no
   canvien gens.
   ============================================================ */
(function (global) {
  'use strict';
  const R = String.raw;
  const F = global.F;
  const CG = global.CG;
  const { frTeX, frEx, coefTeX, $$, compose, fld } = CG;
  const pick = (rng, a) => rng.pick(a);
  const fx = (s) => String(s).replace(/\^\{1\}(?![0-9])/g, '');

  // x^e en TeX (e fracció): 0 → '', 1 → x
  const xPow = (e) => (e.isZero() ? '' : e.isOne() ? 'x' : 'x^{' + frTeX(e) + '}');
  // c·e^{−k} en TeX
  const cExp = (cf, k) => (cf === 0 ? '0' : (cf === 1 ? '' : cf === -1 ? '-' : String(cf)) + 'e^{-' + k + '}');
  // (y − a) en TeX
  const yMinus = (a, v) => (a === 0 ? (v || 'y') : '(' + (v || 'y') + (a > 0 ? ' - ' + a : ' + ' + (-a)) + ')');
  const expTeX = (k, v) => R`e^{${k === 1 ? '' : k === -1 ? '-' : k}${v || 'x'}}`;
  // decimal a l'estil de l'examen (0.3)
  const dec = (x) => String(x);

  /* ===================================================================
     EDO 1 · Canvi 1/v = y − b  i  PVI (amb possible equilibri)
     =================================================================== */
  function canviV(rng, o) {
    o = o || {};
    // y' = (y − a)(y − b), amb a < b
    const b = o.b !== undefined ? o.b : pick(rng, [1, 2, 3, -1, 2, 3]);
    const d = o.d !== undefined ? o.d : pick(rng, [1, 2, 3, 4, 5]);
    const a = b - d;
    const eq = R`y' = ${yMinus(a)}${yMinus(b)}`;
    const vCoef = coefTeX(F(a - b));
    const proof = {
      q: R`Proveu que el canvi de variable $\frac{1}{v} = y ${b < 0 ? '+ ' + (-b) : '- ' + b}$ transforma l'EDO $${eq}$ en $v' = ${vCoef}v - 1$.`,
      title: 'Canvi de variable',
      fields: [], self: true, selfNote: 'és una demostració',
      sol: R`<p>Aïllem $y = ${b} + \frac{1}{v}$ i derivem: $y' = -\frac{v'}{v^{2}}$. A més,</p>` +
        $$(R`y ${a < 0 ? '+ ' + (-a) : '- ' + a} = ${d} + \frac1v = \frac{${d === 1 ? '' : d}v + 1}{v},\qquad y ${b < 0 ? '+ ' + (-b) : '- ' + b} = \frac{1}{v}`.replace('y - 0', 'y')) +
        R`<p>Substituint a l'EDO:</p>` +
        $$(R`-\frac{v'}{v^{2}} = \frac{${d === 1 ? '' : d}v + 1}{v}\cdot\frac{1}{v} = \frac{${d === 1 ? '' : d}v + 1}{v^{2}} \;\Longrightarrow\; v' = ${vCoef}v - 1`) +
        R`<p>(Ara és una EDO lineal en $v$, fàcil de resoldre.)</p>`
    };
    // segona part: PVI, de vegades amb una altra equació (com a la versió 1)
    let a2 = a, b2 = b;
    if (o.sameEq === false || (o.sameEq === undefined && rng.chance(0.4))) {
      b2 = pick(rng, [1, 2, 3]); a2 = -b2; // (y − b)(y + b), com y' = (y − 1)(y + 1)
    }
    const d2 = b2 - a2;
    const eq2 = R`y' = ${yMinus(a2)}${yMinus(b2)}`;
    let y0 = o.y0;
    if (y0 === undefined) {
      const equil = rng.chance(0.3);
      if (equil) y0 = pick(rng, [a2, b2, b2]);
      else { do { y0 = rng.int(a2 - 2, b2 + 2); } while (y0 === a2 || y0 === b2); }
    }
    let piece2;
    if (y0 === a2 || y0 === b2) {
      piece2 = {
        q: R`Trobeu la solució de l'EDO $${eq2}$ amb $y(0) = ${y0}$.`,
        title: 'PVI (compte amb la condició inicial)',
        fields: [fld.fx('$y(x) =$', String(y0), [-1, 1], { test: { kind: 'ivp', residual: 'yp - (y - (' + a2 + '))*(y - (' + b2 + '))', x0: 0, y0 } })],
        sol: R`<p>Fixa't que $y = ${y0}$ anul·la el costat dret: $y(x) \equiv ${y0}$ compleix $y' = 0 = ${yMinus(a2, String(y0))}${yMinus(b2, String(y0))}$. És una <strong>solució d'equilibri</strong> i compleix la condició inicial; per unicitat, és la solució:</p>` +
          $$(R`y(x) = ${y0}\quad\text{per a tot } x`) +
          R`<div class="warn">Si separes variables dividint per $${yMinus(a2)}${yMinus(b2)}$ estàs dividint per zero just en aquesta solució: per això la fórmula general «no la troba». A la correcció oficial de 2025/26 ho comenten i fan l'exemple amb una altra condició inicial.</div>`
      };
    } else {
      // y = (b p − a q e^{dx}) / (p − q e^{dx}),  p = y0 − a,  q = y0 − b
      let p = y0 - a2, q = y0 - b2;
      if (p < 0) { p = -p; q = -q; }
      const num0 = b2 * p, num1 = -a2 * q; // numerador: num0 + num1 e^{dx}
      const E = expTeX(d2);
      const termTeX = (c0, c1) => {
        const s0 = c0 === 0 ? '' : String(c0);
        if (c1 === 0) return s0 || '0';
        const c1t = (c1 === 1 ? '' : c1 === -1 ? '-' : String(c1)) + E;
        return s0 ? s0 + (c1 > 0 ? ' + ' + (c1 === 1 ? '' : c1) + E : ' - ' + (c1 === -1 ? '' : -c1) + E) : c1t;
      };
      const ansTeX = R`\frac{${termTeX(num0, num1)}}{${termTeX(p, -q)}}`;
      const ans = '(' + num0 + ' + ' + num1 + '*exp(' + d2 + '*x))/(' + p + ' - ' + q + '*exp(' + d2 + '*x))';
      const M = p / q;
      let r = 0.6;
      if (M > 0) r = Math.min(0.6, 0.6 * Math.abs(Math.log(M)) / d2);
      const Kq = F(q, p);
      piece2 = {
        q: R`Trobeu la solució de l'EDO $${eq2}$ amb $y(0) = ${y0}$.`,
        title: 'PVI separable',
        fields: [fld.fx('$y(x) =$', ans, [-r, r], { test: { kind: 'ivp', residual: 'yp - (y - (' + a2 + '))*(y - (' + b2 + '))', x0: 0, y0 } })],
        sol: R`<p>És separable. Amb fraccions simples, $\frac{1}{${yMinus(a2)}${yMinus(b2)}} = ${d2 === 1 ? '' : R`\frac{1}{${d2}}`}\left(\frac{1}{${yMinus(b2)}} - \frac{1}{${yMinus(a2)}}\right)$, i integrant:</p>` +
          $$(R`${d2 === 1 ? '' : R`\frac{1}{${d2}}`}\ln\left|\frac{${yMinus(b2).replace(/^\(|\)$/g, '')}}{${yMinus(a2).replace(/^\(|\)$/g, '')}}\right| = x + c \;\Longrightarrow\; \frac{${yMinus(b2).replace(/^\(|\)$/g, '')}}{${yMinus(a2).replace(/^\(|\)$/g, '')}} = K${E}`) +
          R`<p>Amb $y(0) = ${y0}$: $K = ${frTeX(F(y0 - b2, y0 - a2))}$. Aïllant $y$:</p>` +
          $$(R`y(x) = ${ansTeX}`) +
          R`<p class="muted">També es pot fer amb el canvi $\frac1v = y ${b2 < 0 ? '+ ' + (-b2) : '- ' + b2}$, que la converteix en la lineal $v' = ${coefTeX(F(a2 - b2))}v - 1$.</p>`
      };
    }
    return [proof, piece2];
  }

  /* ===================================================================
     EDO 2 · Logístic vs saturació lineal amb taxa r
     =================================================================== */
  function logRate(rng, o) {
    o = o || {};
    const ctx = o.ctx || pick(rng, ['virus', 'rumor', 'app']);
    const K = o.K || pick(rng, [100, 200, 500, 1000]);
    const I0 = o.I0 || pick(rng, [K / 10, K / 20, K / 25, K / 5, K / 4].filter(v => Number.isInteger(v)));
    const r = o.r !== undefined ? o.r : pick(rng, [1, 1, 0.5, 0.3, 0.2, 2]);
    const L = ctx === 'rumor' ? 'R' : 'I';
    const A = F(K - I0, I0);
    const rT = r === 1 ? '' : dec(r) + R`\,`;
    const rK = +(r * K).toFixed(6);
    const ert = R`e^{-${r === 1 ? '' : dec(r)}t}`;
    const ertEx = 'exp(-' + r + '*t)';
    const intro = {
      virus: R`En una xarxa d'una empresa hi ha $K = ${K}$ ordinadors susceptibles d'infecció. Inicialment només $${L}(0) = ${I0}$ equips estan infectats. Els tècnics proposen dos models per descriure la propagació del virus.`,
      rumor: R`En una universitat circula un rumor per les xarxes internes. Com a màxim hi ha $K = ${K}$ estudiants que poden arribar a conèixer-lo. Inicialment només $${L}(0) = ${I0}$ estudiants el coneixen. Els analistes proposen dos models.`,
      app: R`Una aplicació nova es difon entre $K = ${K}$ usuaris potencials. Inicialment la tenen $${L}(0) = ${I0}$ usuaris. Es proposen dos models.`
    }[ctx];
    const models = R`<br>Model logístic: $${L}_L'(t) = ${rT}${L}_L(t)\left(1 - \frac{${L}_L(t)}{${K}}\right)$, $${L}_L(0) = ${I0}$.<br>Model de saturació lineal: $${L}_S'(t) = ${rK} - ${rT}${L}_S(t)$, $${L}_S(0) = ${I0}$.`;
    const LAns = K + '/(1 + ' + frEx(A) + '*' + ertEx + ')';
    const SAns = K + ' - ' + (K - I0) + '*' + ertEx;
    return [
      {
        q: intro + models + R`<br>Resoleu el model logístic i trobeu una expressió explícita per a $${L}_L(t)$.`,
        title: 'Model logístic',
        fields: [fld.fx(R`$${L}_L(t) =$`, LAns, [0, 4], { v: 't', test: { kind: 'ivp', residual: 'yp - ' + r + '*y*(1 - y/' + K + ')', x0: 0, y0: I0 }, wide: true })],
        sol: R`<p>És separable: $\frac{d${L}}{${L}\left(1 - \frac{${L}}{${K}}\right)} = ${r === 1 ? '' : dec(r)}\,dt$. Amb fraccions simples, $\frac{${K}}{${L}(${K} - ${L})} = \frac{1}{${L}} + \frac{1}{${K} - ${L}}$; integrant,</p>` +
          $$(R`\ln\frac{${L}}{${K} - ${L}} = ${r === 1 ? '' : dec(r)}t + c \;\Longrightarrow\; ${L}_L(t) = \frac{${K}}{1 + A${ert}}`) +
          R`<p>Amb $${L}_L(0) = ${I0}$: $\frac{${K}}{1 + A} = ${I0} \Rightarrow A = ${frTeX(A)}$.</p>` +
          $$(R`${L}_L(t) = \frac{${K}}{1 + ${frTeX(A)}${ert}}`)
      },
      {
        q: R`Resoleu el model de saturació lineal i trobeu $${L}_S(t)$.`,
        title: 'Model de saturació lineal',
        fields: [fld.fx(R`$${L}_S(t) =$`, SAns, [0, 4], { v: 't', test: { kind: 'ivp', residual: 'yp - (' + rK + ' - ' + r + '*y)', x0: 0, y0: I0 }, wide: true })],
        sol: R`<p>És lineal: $${L}_S' + ${rT}${L}_S = ${rK}$. Per <strong>variació de constants</strong> (com a la correcció oficial): l'homogènia $${L}' = -${rT}${L}$ dona $${L}_h = k${ert}$. Provem $${L}_S = k(t)${ert}$:</p>` +
          $$(R`k'(t)${ert} = ${rK} \;\Longrightarrow\; k(t) = ${K}e^{${r === 1 ? '' : dec(r)}t} + C \;\Longrightarrow\; ${L}_S(t) = ${K} + C${ert}`) +
          R`<p>Amb $${L}_S(0) = ${I0}$: $C = ${I0 - K}$.</p>` + $$(R`${L}_S(t) = ${K} - ${K - I0}${ert}`)
      },
      {
        q: R`Calculeu $\displaystyle\lim_{t\to\infty}\frac{${L}_L(t)}{${L}_S(t)}$.`,
        title: 'Límit',
        fields: [fld.num('Límit =', '1')],
        sol: R`<p>Com que $${ert} \to 0$, tots dos models tendeixen a la capacitat $K = ${K}$:</p>` +
          $$(R`\lim_{t\to\infty}\frac{${L}_L(t)}{${L}_S(t)} = \frac{${K}}{${K}} = 1`) +
          R`<p class="muted">Tots dos arriben al mateix límit, però de manera diferent: el logístic té forma de S (creix lent, ràpid i torna a frenar) i la saturació lineal creix de pressa des del principi.</p>`
      }
    ];
  }

  /* ===================================================================
     EDO 3 · 2n ordre amb arrel doble i PVI
     =================================================================== */
  function doubleRoot(rng, o) {
    o = o || {};
    const k = o.k || pick(rng, [1, 2, 3]);
    const v0 = o.v0 !== undefined ? o.v0 : (rng.chance(0.6) ? 1 - k : pick(rng, [0, -1, 1, 2, -2].filter(v => v !== 1 - k)));
    const c = v0 + k; // y = (1 + c x) e^{−kx}
    const eq = R`y'' + ${2 * k}y' + ${k * k === 1 ? '' : k * k}y = 0`;
    const E = expTeX(-k);
    const ansTeX = c === 0 ? E : R`(1 ${c > 0 ? '+' : '-'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x)${E}`;
    const ans = '(1 + ' + c + '*x)*exp(-' + k + '*x)';
    return {
      piece: {
        q: R`Trobeu la solució $y(x)$ de l'equació diferencial $${eq}$, amb $y(0) = 1$, $y'(0) = ${v0}$.`,
        title: 'Arrel doble i condicions inicials',
        fields: [fld.fx('$y(x) =$', ans, [-0.5, 1.5], { test: { kind: 'ivp2', residual: 'ypp + ' + 2 * k + '*yp + ' + k * k + '*y', x0: 0, y0: 1, v0 } })],
        sol: R`<p>Polinomi característic: $r^{2} + ${2 * k}r + ${k * k} = (r + ${k})^{2}$, arrel doble $r = -${k}$. Per tant</p>` +
          $$(R`y(x) = C_1${E} + C_2x${E}`) +
          R`<p>$y(0) = C_1 = 1$. Derivant, $y'(x) = -${k === 1 ? '' : k}C_1${E} + C_2${E} - ${k === 1 ? '' : k}C_2x${E}$, i $y'(0) = -${k === 1 ? '' : k}C_1 + C_2 = ${v0}$, així que $C_2 = ${c}$.</p>` +
          $$(R`y(x) = ${ansTeX}`)
      },
      k, c, v0
    };
  }

  /* ===================================================================
     EDO 4 · Lineal per variació de constants + condició integral
     p·x·h' + q·h = s·x^m ; h = A x^m + K x^e  (e = −q/p)
     condició ∫₀¹ (h(x) − g(x)) dx = 0,  g = (1 + c x) e^{−k x}
     =================================================================== */
  const EXPS = [
    { p: 2, q: -1, e: F(1, 2), tex: R`\sqrt{x}`, ex: 'sqrt(x)' },
    { p: 3, q: -1, e: F(1, 3), tex: R`\sqrt[3]{x}`, ex: 'x^(1/3)' },
    { p: 1, q: -1, e: F(1), tex: 'x', ex: 'x' },
    { p: 2, q: -3, e: F(3, 2), tex: R`x\sqrt{x}`, ex: 'x^(3/2)' }
  ];
  function intCond(rng, o) {
    o = o || {};
    const X = o.exp !== undefined ? EXPS[o.exp] : pick(rng, [EXPS[0], EXPS[0], EXPS[1], EXPS[2], EXPS[3]]);
    let m = o.m;
    if (m === undefined) { do { m = pick(rng, [1, 2, 3]); } while (F(m).eq(X.e)); }
    const pmq = X.p * m + X.q; // A = s / (pm + q)
    const A = o.A || pick(rng, [1, 1, 2]);
    const s = A * pmq;
    const k = o.k || pick(rng, [1, 2, 3]);
    const c = o.c !== undefined ? o.c : 1;
    const hName = o.name || 'h';
    // equació
    const lhs = R`${X.p === 1 ? '' : X.p}x${hName}' ${X.q < 0 ? '-' : '+'} ${Math.abs(X.q) === 1 ? '' : Math.abs(X.q)}${hName}`;
    const xm = m === 1 ? 'x' : 'x^{' + m + '}';
    const rhs = (s === 1 ? '' : s === -1 ? '-' : s) + xm;
    const eqTeX = lhs + ' = ' + rhs;
    const gTeX = (c === 0 ? '' : '(1 ' + (c > 0 ? '+ ' : '- ') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x)') + expTeX(-k);
    const gEx = '(1 + ' + c + '*x)*exp(-' + k + '*x)';
    // ∫₀¹ g = α + β e^{−k}
    const al = F(1, k).add(F(c, k * k));
    const be = F(1, k).add(F(c, k)).add(F(c, k * k)).neg();
    const e1 = X.e.add(1);
    const K0 = e1.mul(al.sub(F(A, m + 1)));
    const K1 = e1.mul(be);
    const Kex = '(' + frEx(K0) + ' + ' + frEx(K1) + '*exp(-' + k + '))';
    const K1abs = K1.abs();
    const KTeX = (K0.isZero() ? '' : frTeX(K0)) + (K1.isZero() ? '' : (K1.n < 0 ? ' - ' : (K0.isZero() ? '' : ' + ')) + R`\frac{${K1abs.n}}{${K1abs.d === 1 ? '' : K1abs.d}${k === 1 ? 'e' : 'e^{' + k + '}'}}`);
    const hGenTeX = (A === 1 ? '' : A) + xm + R` + K${X.tex}`;
    const hAns = A + '*x^' + m + ' + ' + Kex + '*' + X.ex;
    const residual = X.p + '*x*yp + (' + X.q + ')*y - ' + s + '*x^' + m;
    const alTeX = frTeX(al), beAbs = be.abs();
    const eK = k === 1 ? 'e' : 'e^{' + k + '}';
    const IgTeX = R`${alTeX} - \frac{${beAbs.n}}{${beAbs.d === 1 ? '' : beAbs.d}${eK}}`;
    const mme = F(m).sub(X.e);
    const general = {
      q: R`Trobeu totes les solucions $${hName}(x)$, $x > 0$, de l'equació $${eqTeX}$.`,
      title: 'Lineal (variació de constants)',
      fields: [fld.ode(R`$${hName}(x) =$`, residual, 1, [0.4, 2], { answer: A + '*x^' + m + ' + C*' + X.ex })],
      sol: R`<p>És lineal de primer ordre. <strong>1r pas, homogènia:</strong> $${lhs} = 0 \Rightarrow \frac{${hName}'}{${hName}} = \frac{${frTeX(X.e)}}{x} \Rightarrow \ln|${hName}| = ${frTeX(X.e)}\ln x + c$, és a dir</p>` +
        $$(R`${hName}_h(x) = K${X.tex},\quad K \in \mathbb{R}`) +
        R`<p><strong>2n pas, variació de constants:</strong> provem $${hName}_p = K(x)${X.tex}$. Els termes amb $K(x)$ es cancel·len i queda</p>` +
        $$(R`${X.p === 1 ? '' : X.p}x\,K'(x)\,${X.tex} = ${rhs} \;\Longrightarrow\; K'(x) = ${mme.sub(1).isZero() ? frTeX(F(s, X.p)) : coefTeX(F(s, X.p)) + xPow(mme.sub(1))} \;\Longrightarrow\; K(x) = ${coefTeX(F(s, X.p).div(mme))}${xPow(mme)}`) +
        R`<p>i $${hName}_p = ${A === 1 ? '' : A}${xm}$. La solució general és</p>` + $$(R`${hName}(x) = ${hGenTeX}`) +
        R`<p class="muted">Amb factor integrant surt igual: dividint per $${X.p === 1 ? '' : X.p}x$, $\mu = x^{${frTeX(X.e.neg())}}$.</p>`
    };
    const cond = {
      q: R`Entre totes les solucions $${hName}(x)$ de l'apartat anterior, trobeu la que compleix $\displaystyle\int_0^1 \big(${hName}(x) - ${gTeX}\big)\,dx = 0$.`,
      title: 'Condició integral',
      fields: [fld.fx(R`$${hName}(x) =$`, hAns, [0.3, 1.8], { wide: true }), fld.num('$K =$', Kex, { tol: 1e-4 })],
      sol: R`<p>Imposem la condició a $${hName}(x) = ${hGenTeX}$:</p>` +
        $$(R`\int_0^1 ${hName}(x)\,dx = \frac{${A}}{${m + 1}} + K\cdot\frac{1}{${frTeX(e1)}} = ${frTeX(F(A, m + 1))} + ${frTeX(e1.inv())}K`) +
        (c === 0
          ? $$(R`\int_0^1 ${gTeX}\,dx = \left[-\frac{${expTeX(-k)}}{${k}}\right]_0^1 = ${IgTeX}`.replace('\\frac{e^{-x}}{1}', 'e^{-x}'))
          : R`<p>I per parts ($u = 1 ${c > 0 ? '+' : '-'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x$, $dv = ${expTeX(-k)}dx$), una primitiva és $-${expTeX(-k)}\,\frac{${coefTeX(F(c * k))}x + ${k + c}}{${k * k}}$:</p>`.replace('\\frac{x + 2}{1}', '(x + 2)').replace(/\\frac\{([^{}]*)\}\{1\}/, '($1)').replace('+ -', '- ') +
            $$(R`\int_0^1 ${gTeX}\,dx = ${IgTeX}`)) +
        R`<p>Igualant les dues integrals:</p>` +
        $$(R`${frTeX(F(A, m + 1))} + ${frTeX(e1.inv())}K = ${IgTeX} \;\Longrightarrow\; K = ${KTeX} \approx ${CG.val(Kex).toFixed(4)}`) +
        $$(R`${hName}(x) = ${A === 1 ? '' : A}${xm} + \left(${KTeX}\right)${X.tex}`)
    };
    return { general, cond, gTeX, gEx };
  }

  /* ===================================================================
     INT · Àrea amb paràmetre (a² + x², e^{−c x²})
     =================================================================== */
  function areaParam2(rng, o) {
    o = o || {};
    const a = o.a || pick(rng, [1, 2, 3, 2]);
    const c = o.c || pick(rng, [1, 2, 3]);
    const a2 = a * a;
    const lnArg = F(a2 + 1, a2);
    const lnTeX = lnArg.isInt() ? R`\ln ${lnArg.n}` : R`\ln\frac{${lnArg.n}}{${lnArg.d}}`;
    const kTeX = c === 1 ? R`\frac{1 - e^{-1}}{${lnTeX}} = \frac{e - 1}{e\,${lnTeX}}` : R`\frac{1 - e^{-${c}}}{${c}\,${lnTeX}}`;
    const kEx = '(1 - exp(-' + c + '))/(' + c + '*ln(' + frEx(lnArg) + '))';
    const fTeX = R`\frac{2kx}{${a2} + x^{2}}`.replace('{1 + x', '{1 + x');
    const gTeX = R`2x${expTeX(-c, 'x^{2}')}`;
    return {
      q: R`Calculeu el valor de $k$ per tal que l'àrea definida entre $x = 0$ i $x = 1$ per la corba $f(x) = ${fTeX}$ sigui igual a l'àrea definida entre $x = 0$ i $x = 1$ per la corba $g(x) = ${gTeX}$.`,
      title: 'Àrea amb paràmetre',
      fields: [fld.num('$k =$', kEx, { wide: true, test: { kind: 'ratio', f: '2*x*exp(-' + c + '*x^2)', g: '2*x/(' + a2 + '+x^2)' } })],
      sol: R`<p>A $[0, 1]$ totes dues són $\ge 0$ (agafem $k > 0$), així que les àrees són les integrals. La primera és del tipus $\int\frac{f'}{f}$:</p>` +
        $$(R`A_f = k\int_0^1\frac{2x}{${a2} + x^{2}}\,dx = k\Big[\ln(${a2} + x^{2})\Big]_0^1 = k\,${lnTeX}`) +
        R`<p>La segona, amb el canvi $u = ${c === 1 ? '' : c}x^{2}$ (o directament, perquè $(${expTeX(-c, 'x^{2}')})' = -${c === 1 ? '' : c}\cdot 2x${expTeX(-c, 'x^{2}')}$):</p>` +
        $$(R`A_g = \int_0^1 2x${expTeX(-c, 'x^{2}')}\,dx = \left[-\frac{${expTeX(-c, 'x^{2}')}}{${c}}\right]_0^1 = \frac{1 - e^{-${c}}}{${c}}`.replace('\\frac{1 - e^{-1}}{1}', '1 - e^{-1}').replace('-\\frac{e^{-x^{2}}}{1}', '-e^{-x^{2}}')) +
        $$(R`A_f = A_g \iff k = ${kTeX} \approx ${CG.val(kEx).toFixed(4)}`)
    };
  }

  /* ===================================================================
     INT · Fraccions simples amb x²(x² + a²) o x(x² + a²)
     =================================================================== */
  function rationalX(rng, o) {
    o = o || {};
    const q = o.q || pick(rng, [1, 4, 9, 4]);
    const kx = o.kx || pick(rng, [1, 2]);
    return global.IntEx.rational(rng, Object.assign({ factors: [{ kind: 'lin', a: 0, k: kx }, { kind: 'quad', p: 0, q }] }, o.N ? { N: o.N } : {}));
  }

  /* ===================================================================
     INT · Zeros i monotonia de F(x) = ∫_c^{u(x)} g(t) dt
     =================================================================== */
  // u^{n} en TeX: si u ja és una potència, x^{a·n}
  const upow = (u, n) => { const m = /^x\^\{(\d+)\}$/.exec(u); return m ? 'x^{' + (+m[1] * n) + '}' : u + '^{' + n + '}'; };
  const GPOS = [
    { tex: R`\ln(1 + t^{4})`, at: u => R`\ln(1 + ${upow(u, 4)})`, ex: u => 'ln(1 + (' + u + ')^4)' },
    { tex: R`\arctan t`, at: u => R`\arctan(${u})`, ex: u => 'arctan(' + u + ')' },
    { tex: R`\ln(1 + t^{2})`, at: u => R`\ln(1 + ${upow(u, 2)})`, ex: u => 'ln(1 + (' + u + ')^2)' },
    { tex: R`\frac{t^{2}}{1 + t^{2}}`, at: u => R`\frac{${upow(u, 2)}}{1 + ${upow(u, 2)}}`, ex: u => '(' + u + ')^2/(1 + (' + u + ')^2)' },
    { tex: R`t\,e^{t}`, at: u => R`${u}e^{${u}}`, ex: u => '(' + u + ')*exp(' + u + ')' }
  ];
  function ftcZeros(rng, o) {
    o = o || {};
    const variant = o.variant || pick(rng, ['sq0', 'sq0', 'sq1', 'odd1', 'poly']);
    if (variant === 'poly') {
      const a = o.a || pick(rng, [1, 2, 3]);
      const a2 = a * a;
      return [
        {
          q: R`Sigui $F(x) = \int_0^{x}(t^{2} - ${a2})\,dt$. Calculeu $F'(x)$ i els intervals de creixement de $F$.`,
          title: 'TFC i monotonia',
          fields: [fld.fx("$F'(x) =$", 'x^2 - ' + a2, [-3, 3])],
          sol: R`<p>Pel TFC, $F'(x) = x^{2} - ${a2}$. És negativa a $(-${a}, ${a})$ i positiva fora: $F$ creix a $(-\infty, -${a})$ i a $(${a}, \infty)$, i decreix a $(-${a}, ${a})$.</p>`
        },
        {
          q: R`Quants zeros té $F$?`,
          title: 'Zeros',
          fields: [fld.num('Nombre de zeros =', '3')],
          sol: R`<p>Aquí sí que podem integrar: $F(x) = \frac{x^{3}}{3} - ${a2 === 1 ? '' : a2}x = x\left(\frac{x^{2}}{3} - ${a2}\right)$, que s'anul·la a $x = 0$ i $x = \pm${a === 1 ? '' : a}\sqrt{3}$. Té <strong>3 zeros</strong> (és coherent amb la monotonia: màxim relatiu a $-${a}$ amb $F > 0$, mínim a $${a}$ amb $F < 0$).</p>`
        }
      ];
    }
    const g = o.g !== undefined ? GPOS[o.g] : pick(rng, GPOS);
    const n = variant === 'odd1' ? pick(rng, [1, 3]) : 2;
    const c = variant === 'sq1' ? 1 : 0;
    const u = n === 1 ? 'x' : 'x^{' + n + '}';
    const uEx = n === 1 ? 'x' : 'x^' + n;
    const dTeX = n === 1 ? '' : R`\cdot ${n}x${n === 2 ? '' : '^{' + (n - 1) + '}'}`;
    const dEx = n === 1 ? '1' : n + '*x^' + (n - 1);
    const zeros = variant === 'sq1' ? 2 : 1;
    const isEven = n % 2 === 0;
    let reason;
    if (variant === 'sq0') {
      reason = R`<p>$F(0) = \int_0^0 = 0$, així que $x = 0$ és un zero. A més, $g(t) = ${g.tex} > 0$ per a $t > 0$, i $F'(x) = ${g.at(u)}${dTeX}$ té el signe de $x$: $F$ decreix a $(-\infty, 0)$ i creix a $(0, \infty)$. Per tant $F(x) > F(0) = 0$ si $x \ne 0$: <strong>només 1 zero</strong>.</p><p class="muted">És la pregunta 3 del test de la recuperació de 2025/26.</p>`;
    } else if (variant === 'sq1') {
      reason = R`<p>$F(x) = 0 \iff x^{2} = 1$, perquè l'integrand és positiu a $(0, \infty)$: si $x^{2} > 1$ la integral és positiva i si $0 \le x^{2} < 1$ és negativa (els límits estan girats). Per tant hi ha <strong>2 zeros</strong>: $x = \pm 1$.</p>`;
    } else {
      reason = R`<p>$F(0) = 0$. Com que l'integrand és positiu per a $t > 0$${g === GPOS[4] ? R` i negatiu per a $t < 0$` : ''}, $F$ és ${g === GPOS[4] || g === GPOS[1] ? R`positiva per a $x > 0$ i, per a $x < 0$, la integral $\int_0^{${u}} = -\int_{${u}}^0$ d'una funció negativa també és positiva` : R`positiva per a $x > 0$ i negativa per a $x < 0$ (els límits es giren)`}. Per tant <strong>només 1 zero</strong>: $x = 0$.</p>`;
    }
    const gAll = g.tex;
    if (variant === 'odd1' && (g === GPOS[0] || g === GPOS[2] || g === GPOS[3])) {
      reason = R`<p>$F(0) = 0$ i $F'(x) = ${g.at(u)}${dTeX} \ge 0$, i només s'anul·la a $x = 0$: $F$ és estrictament creixent, així que <strong>només té 1 zero</strong>, $x = 0$.</p>`;
    }
    return [
      {
        q: R`Sigui $F(x) = \int_{${c}}^{${u}} ${gAll}\,dt$. Calculeu $F'(x)$.`,
        title: 'Teorema fonamental',
        fields: [fld.fx("$F'(x) =$", g.ex(uEx) + '*' + dEx, [0.3, 1.2], { test: { kind: 'ftc', f: g.ex('t'), lo: String(c), hi: uEx } })],
        sol: R`<p>Pel TFC i la regla de la cadena:</p>` + $$(R`F'(x) = ${g.at(u)}${dTeX}`.replace('\\cdot 2x', '\\cdot 2x'))
      },
      {
        q: R`Quants zeros té $F$? Justifiqueu-ho amb el signe de $F'$ (no cal calcular la integral).`,
        title: 'Zeros',
        fields: [fld.num('Nombre de zeros =', String(zeros))],
        sol: reason + (isEven || variant !== 'odd1' ? '' : '')
      }
    ];
  }

  /* ===================================================================
     Problemes complets (modes INT-NOUS i EDO-NOUS)
     =================================================================== */
  function intProblem(rng) {
    const shape = pick(rng, ['v2', 'v2', 'recu']);
    let pieces;
    if (shape === 'v2') pieces = rationalX(rng).concat([global.IntEx.sinCos(rng, { definite: false, mn: pick(rng, [[3, 4], [4, 3], [3, 2], [2, 3], [5, 2], [2, 5], [3, 6], [4, 5]]) }), areaParam2(rng)]);
    else pieces = ftcZeros(rng).concat([rationalX(rng, { kx: 2 })[1] || rationalX(rng)[0], areaParam2(rng)]);
    return compose('', pieces, 'Problema d\'integrals (novetats 2025/26)', { kind: 'integrals' });
  }
  function edoProblem(rng) {
    const shape = pick(rng, ['v2', 'v2', 'recu']);
    let pieces;
    if (shape === 'v2') pieces = canviV(rng).concat(logRate(rng));
    else {
      const dr = doubleRoot(rng);
      const ic = intCond(rng, { k: dr.k, c: dr.c });
      pieces = [dr.piece, ic.general, ic.cond];
    }
    return compose('', pieces, 'Problema d\'EDO (novetats 2025/26)', { kind: 'edos' });
  }
  function generate(rng, topic) {
    rng = rng || new global.Rand.RNG();
    return topic === 'edos' ? edoProblem(rng) : intProblem(rng);
  }

  /* ===================================================================
     Test · preguntes noves (mode TEST-NOU)
     =================================================================== */
  const MC = () => global.MCQ;
  const m$ = s => '$' + s + '$';
  const Q = {};

  Q.zerosFTC = rng => {
    const v = pick(rng, ['sq0', 'sq0', 'sq1', 'poly', 'odd']);
    const opts = ['1', '2', '3', '0', R`\text{infinits}`].map(m$);
    if (v === 'poly') {
      const a = pick(rng, [1, 2, 3]);
      return MC().build(rng, 'TFC', R`Quants zeros té la funció $F(x) = \int_0^{x}(t^{2} - ${a * a})\,dt$?`, opts[2], [opts[0], opts[1], opts[3], opts[4]],
        R`<p>$F(x) = \frac{x^{3}}{3} - ${a === 1 ? '' : a * a}x = x\left(\frac{x^{2}}{3} - ${a * a}\right)$: zeros a $0$ i $\pm${a === 1 ? '' : a}\sqrt3$. Són 3.</p>`, { noNone: true });
    }
    const g = pick(rng, GPOS.slice(0, 3));
    if (v === 'sq1') {
      return MC().build(rng, 'TFC', R`Quants zeros té la funció $F(x) = \int_1^{x^{2}} ${g.tex}\,dt$?`, opts[1], [opts[0], opts[2], opts[3], opts[4]],
        R`<p>L'integrand és positiu per a $t > 0$, així que $F(x) = 0 \iff x^{2} = 1 \iff x = \pm 1$. Són 2.</p>`);
    }
    const n = v === 'odd' ? 3 : 2;
    return MC().build(rng, 'TFC', R`Quants zeros té la funció $F(x) = \int_0^{x^{${n}}} ${g.tex}\,dt$?`, opts[0], [opts[1], opts[2], opts[3], opts[4]],
      R`<p>$F(0) = 0$ i $F'(x) = ${g.at('x^{' + n + '}')}\cdot ${n}x^{${n - 1}}$. ` +
      (n === 2 ? R`Té el signe de $x$: $F$ decreix fins a $0$ i després creix, així que $F(x) > 0$ si $x \ne 0$.` : R`És $\ge 0$ i només s'anul·la a $0$: $F$ és estrictament creixent.`) + R` Un sol zero.</p>`);
  };

  Q.primLimit = rng => {
    const a = pick(rng, [1, 2, 3]), b = pick(rng, [1, 2, 3, 4].filter(v => v !== -a));
    const deg = pick(rng, [1, 1, 0, 2, 2]);
    let numTeX, ans;
    if (deg === 0) { numTeX = String(pick(rng, [1, 2, 3, 5])); ans = 0; }
    else if (deg === 1) { const p = rng.nonZero(-3, 3); numTeX = R`x ${p > 0 ? '+ ' + p : '- ' + (-p)}`; ans = 0; }
    else { const cc = pick(rng, [1, 2, -1]); const p = rng.nonZero(-3, 3); numTeX = (cc === 1 ? '' : cc === -1 ? '-' : cc) + R`x^{2} ${p > 0 ? '+ ' + p : '- ' + (-p)}`; ans = cc > 0 ? 1 : 2; }
    // opcions en text pla (sense $): així el «Cap…» de build() les cita bé
    const O = ['és finit', 'és +∞', 'és −∞', 'no existeix'];
    const q = R`Sigui $F(x)$ una primitiva de $\displaystyle f(x) = \frac{${numTeX}}{(x - ${a})(x + ${b})^{2}}$. El límit $\displaystyle\lim_{x\to+\infty} F(x)$:`;
    const sol = R`<p>Descomponem $f(x) = \frac{A}{x - ${a}} + \frac{B}{x + ${b}} + \frac{C}{(x + ${b})^{2}}$, i $F(x) = A\ln|x - ${a}| + B\ln|x + ${b}| - \frac{C}{x + ${b}} + K$. El terme $\frac{C}{x + ${b}} \to 0$, així que tot depèn de $A$ i $B$. Igualant el coeficient de $x^{2}$ a $A(x + ${b})^{2} + B(x - ${a})(x + ${b}) + C(x - ${a}) = ${numTeX}$ obtenim $A + B = ${deg === 2 ? R`\text{coef. de } x^{2} ${ans === 1 ? '> 0' : '< 0'}` : '0'}$.</p>` +
      (deg === 2
        ? R`<p>Llavors $F(x) \approx (A + B)\ln x \to ${ans === 1 ? '+' : '-'}\infty$.</p>`
        : R`<p>Si $B = -A$: $F(x) = A\ln\left|\frac{x - ${a}}{x + ${b}}\right| - \frac{C}{x + ${b}} + K \to A\ln 1 + 0 + K = K$: <strong>el límit és finit</strong>. (En general: si el grau del numerador és com a mínim 2 menys que el del denominador, $f$ és integrable a l'infinit.)</p>`);
    return MC().build(rng, 'Primitives', q, O[ans], O.filter((_, i) => i !== ans), sol, { noNone: true });
  };

  Q.logisticMax = rng => {
    const v = pick(rng, ['sym', 'num']);
    if (v === 'sym') {
      const r = pick(rng, ['', 'r\\,']);
      return MC().build(rng, 'EDO', R`Sigui $N > 2$ i $y(t)$ la solució de $y' = ${r}y\,(N - y)$${r ? ' (amb $r > 0$)' : ''}, $y(0) = 1$. Si $t_0$ és el punt on $y'$ assoleix el seu màxim, quant val $y(t_0)$?`,
        m$(R`\frac{N}{2}`), [m$('N'), m$('2N'), m$(R`\sqrt{N}`), m$(R`\frac{N}{4}`)],
        R`<p>Derivant l'EDO: $y'' = ${r}y'(N - y) - ${r}y'y = ${r}y'(N - 2y)$. Al màxim de $y'$, $y''(t_0) = 0$ i $y'(t_0) > 0$, per tant $N - 2y(t_0) = 0$: $y(t_0) = \frac{N}{2}$.</p><p class="muted">Alternativa: $y' = ${r}y(N - y)$ és una paràbola en $y$, màxima a $y = N/2$.</p>`);
    }
    const N = pick(rng, [10, 20, 100, 50]), r = pick(rng, [F(1), F(1, 2), F(1, 10), F(2)]);
    const val = r.mul(N * N).div(4);
    return MC().build(rng, 'EDO', R`La solució de $y' = ${r.isOne() ? '' : frTeX(r) + R`\,`}y\,(${N} - y)$, $y(0) = 1$, creix fins a $${N}$. Quin és el valor màxim de $y'(t)$?`,
      m$(frTeX(val)), [m$(frTeX(val.mul(2))), m$(frTeX(val.mul(4))), m$(frTeX(val.div(2))), m$(frTeX(r.mul(N))), m$(frTeX(F(N, 2))), m$(frTeX(r.mul(N * N)))].filter(x => x !== m$(frTeX(val))),
      R`<p>$y' = ${r.isOne() ? '' : frTeX(r)}y(${N} - y)$ és una paràbola en $y$ amb màxim a $y = ${N / 2}$ (la meitat de la capacitat), i hi arriba perquè $y$ passa de $1$ a $${N}$. Valor: $${r.isOne() ? '' : frTeX(r) + R`\cdot`}${N / 2}\cdot ${N / 2} = ${frTeX(val)}$.</p>`);
  };

  Q.equilibrium = rng => {
    const b = pick(rng, [1, 2, 3]), d = pick(rng, [1, 3, 4, 5]);
    const a = b - d;
    const y0 = a === 0 ? b : pick(rng, [a, b]);
    return MC().build(rng, 'EDO', R`La solució de l'EDO $y' = ${yMinus(a)}${yMinus(b)}$ amb $y(0) = ${y0}$ és:`,
      m$(R`y(x) = ${y0}\ \text{per a tot } x`), [m$(R`y(x) = ${coefTeX(F(y0))}e^{${d === 1 ? '' : d}x}`), m$(R`y(x) = ${coefTeX(F(y0))}e^{-${d === 1 ? '' : d}x}`), m$(R`y(x) = \frac{${y0}}{1 ${y0 < 0 ? '+ ' + (y0 === -1 ? '' : -y0) : '- ' + (y0 === 1 ? '' : y0)}x}`), m$(R`y(x) = ${y0} + x`), R`No té solució`],
      R`<p>$y = ${y0}$ anul·la el costat dret, així que la funció constant $y \equiv ${y0}$ és solució (d'equilibri) i compleix $y(0) = ${y0}$. Per unicitat, és <em>la</em> solució.</p>`);
  };

  Q.doubleRoot = rng => {
    const k = pick(rng, [1, 2, 3]), v0 = pick(rng, [1 - k, 0, 1, -1]);
    const c = v0 + k;
    const ans = cExp(1 + c, k);
    const w = [cExp(1 + v0, k), (1 + c === 0 ? 'e^{' + k + '}' : (1 + c === 1 ? '' : 1 + c) + 'e^{' + k + '}'), cExp(1, k), cExp(1 + v0 - k, k), cExp(2 + c, k)];
    return MC().build(rng, 'EDO 2n ordre', R`Sigui $y(x)$ la solució de $y'' + ${2 * k}y' + ${k * k === 1 ? '' : k * k}y = 0$, $y(0) = 1$, $y'(0) = ${v0}$. Quant val $y(1)$?`,
      m$(ans), w.filter(x => x !== ans).map(m$),
      R`<p>Arrel doble $r = -${k}$: $y = (C_1 + C_2x)e^{-${k === 1 ? '' : k}x}$. $C_1 = y(0) = 1$ i $y'(0) = C_2 - ${k === 1 ? '' : k}C_1 = ${v0}$, així que $C_2 = ${c}$ i $y(1) = (1 + ${c})e^{-${k}}$.</p>`);
  };

  Q.linearLimit = rng => {
    const a = pick(rng, [2, 3, 4, 5]), bb = pick(rng, [1, 2, 3, 6, 10]), y0 = pick(rng, [0, 1, 5]);
    const L = F(bb, a);
    return MC().build(rng, 'EDO', R`Sigui $y(t)$ la solució de $y' = ${bb} - ${a}y$, $y(0) = ${y0}$. Quant val $\displaystyle\lim_{t\to\infty} y(t)$?`,
      m$(frTeX(L)), [m$(String(y0 === 0 ? 1 : y0)), m$('0'), m$(R`+\infty`), m$(frTeX(F(a, bb))), m$(String(bb)), m$(frTeX(L.neg())), m$(frTeX(L.add(y0 || 1)))].filter(s => s !== m$(frTeX(L))),
      R`<p>Per variació de constants (o factor integrant $e^{${a}t}$): $y(t) = ${frTeX(L)} + Ce^{-${a}t}$. Com que $e^{-${a}t} \to 0$, el límit és $${frTeX(L)}$, independentment de $y(0)$ (és l'equilibri estable de la saturació lineal).</p>`);
  };

  const QKEYS = Object.keys(Q);
  function quizSet(n, rng, opts) {
    rng = rng || new global.Rand.RNG();
    opts = opts || {};
    n = n || 5;
    let keys;
    if (opts.mixOld) {
      const news = rng.shuffle(QKEYS).slice(0, 3).map(k => Object.assign(Q[k](rng), { key: 'nou:' + k }));
      const old = global.MCQ.generateSet(2, rng);
      return rng.shuffle(news.concat(old));
    }
    keys = rng.shuffle(QKEYS).slice(0, n);
    return keys.map(k => Object.assign(Q[k](rng), { key: 'nou:' + k }));
  }

  global.NouEx = { generate, intProblem, edoProblem, canviV, logRate, doubleRoot, intCond, areaParam2, rationalX, ftcZeros, quizSet, Q, EXPS, GPOS };
})(typeof window !== 'undefined' ? window : globalThis);
