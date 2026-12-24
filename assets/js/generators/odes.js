/* ============================================================
   Càlcul · Parcial 2 — Generador d'equacions diferencials
   · Variables separables (general i PVI)
   · Lineals de primer ordre (factor integrant)
   · Segon ordre amb coeficients constants (homogènia,
     coeficients indeterminats, PVI)
   · Models: creixement, refredament, mida màxima, logística…
   Les respostes es comproven substituint-les a l'equació.
   ============================================================ */
(function (global) {
  'use strict';
  const R = String.raw;
  const F = global.F;
  const CG = global.CG;
  const { fr, frTeX, frEx, coefTeX, term, sumTeX, sumEx, P, xm, xmP, solve, $, $$, compose, fld } = CG;
  const RNG = () => new global.Rand.RNG();
  const pick = (rng, arr) => arr[rng.int(0, arr.length - 1)];
  const expTeX = (k, v) => { k = F(k); v = v || 'x'; return k.isZero() ? '' : 'e^{' + coefTeX(k) + v + '}'; };
  const expEx = (k, v) => 'exp(' + frEx(k) + '*' + (v || 'x') + ')';
  // coeficient fraccionari inicial d'una cadena «(n/d)*x^e»
  const cqOf = ex => { const m = ex.match(/^\((-?\d+)(?:\/(\d+))?\)/); return m ? F(Number(m[1]), m[2] ? Number(m[2]) : 1) : F(0); };
  const fmt = (x, d) => { const s = Number(x).toFixed(d === undefined ? 4 : d); return s.replace(/\.?0+$/, ''); };

  /* =====================================================================
     1. VARIABLES SEPARABLES
     ===================================================================== */
  // p(x) i una primitiva Pp(x) (TeX i Expr)
  function pFun(rng, o) {
    const k = o.k || pick(rng, [1, 2, 3, -1, -2]);
    const list = [
      () => ({ tex: coefTeX(F(2 * k)) + 'x', ex: (2 * k) + '*x', Ptex: coefTeX(F(k)) + 'x^{2}', Pex: k + '*x^2', P0: 0 }),
      () => ({ tex: coefTeX(F(3 * k)) + 'x^{2}', ex: (3 * k) + '*x^2', Ptex: coefTeX(F(k)) + 'x^{3}', Pex: k + '*x^3', P0: 0 }),
      () => ({ tex: coefTeX(F(k)) + R`\cos x`, ex: k + '*cos(x)', Ptex: coefTeX(F(k)) + R`\sin x`, Pex: k + '*sin(x)', P0: 0 }),
      () => ({ tex: R`\frac{${2 * k}x}{1+x^{2}}`, ex: (2 * k) + '*x/(1+x^2)', Ptex: coefTeX(F(k)) + R`\ln(1+x^{2})`, Pex: k + '*ln(1+x^2)', P0: 0 }),
      () => ({ tex: coefTeX(F(k)), ex: String(k), Ptex: coefTeX(F(k)) + 'x', Pex: k + '*x', P0: 0, cst: true })
    ];
    return list[o.pi !== undefined ? o.pi : rng.int(0, list.length - 1)]();
  }

  function separable(rng, o) {
    o = o || {};
    const kind = o.kind || pick(rng, ['py', 'py', 'py2', 'yy', 'frac', 'diffy']);
    let q, eqTeX, residual, genTeX, genEx, ivp, ivpTeX, ivpEx, sol, iv = [0.1, 1.2], x0 = 0, y0;
    // explicacions ampliades (només pantalla): pas per trobar la constant i, si cal, solució general retocada
    let cStepV = '', solGV = null;
    const pm = (v, n) => (n > 0 ? v + ' + ' + n : n < 0 ? v + ' - ' + (-n) : String(v));
    if (kind === 'py') {
      const p = pFun(rng, o);
      y0 = o.y0 || pick(rng, [1, 2, 3, -1, 5]);
      eqTeX = R`y' = ${p.cst ? p.tex + 'y' : (p.tex.includes('frac') ? p.tex + R`\,y` : p.tex + R`\,y`)}`;
      residual = 'yp - (' + p.ex + ')*y';
      genTeX = R`y = C\,e^{${p.Ptex}}`; genEx = 'C*exp(' + p.Pex + ')';
      ivpTeX = R`y = ${y0 === 1 ? '' : y0 === -1 ? '-' : y0}e^{${p.Ptex}}`; ivpEx = y0 + '*exp(' + p.Pex + ')';
      sol = R`<p>Separem: $\frac{dy}{y} = ${p.tex}\,dx$ (si $y \ne 0$). Integrem els dos costats:</p>` +
        $$(R`\ln|y| = ${p.Ptex} + c \;\Rightarrow\; |y| = e^{c}e^{${p.Ptex}} \;\Rightarrow\; ${genTeX}`) +
        R`<p>(amb $C = \pm e^{c}$; $C = 0$ recupera la solució $y = 0$ que havíem perdut en dividir).</p>`;
      cStepV = R`<p>A $x = 0$ l'exponent val $0$, així que $y(0) = C\,e^{0} = C$. Per tant $C = ${y0}$.</p>`;
    } else if (kind === 'py2') {
      const m = o.m !== undefined ? o.m : rng.int(0, 3);
      const k = o.k || pick(rng, [1, -1, 2, -2, 3]);
      const c = F(k).mul(m + 1); // y' = c x^m y²,  P = k x^{m+1}
      y0 = o.y0 || pick(rng, [1, 2, -1, F(1, 2)]);
      y0 = F(y0);
      const xm1 = m + 1 === 1 ? 'x' : 'x^{' + (m + 1) + '}';
      eqTeX = R`y' = ${coefTeX(c)}${m === 0 ? '' : m === 1 ? 'x' : 'x^{' + m + '}'}y^{2}`;
      residual = 'yp - ' + frEx(c) + '*x^' + m + '*y^2';
      genTeX = R`y = \frac{1}{C ${k > 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${xm1}}`; genEx = '1/(C - ' + k + '*x^' + (m + 1) + ')';
      // y = 1/(1/y0 − k x^{m+1})
      const inv = y0.inv();
      ivpTeX = R`y = \frac{1}{${frTeX(inv)} ${k > 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${xm1}}`;
      ivpEx = '1/(' + frEx(inv) + ' - ' + k + '*x^' + (m + 1) + ')';
      iv = [0.05, 0.35];
      sol = R`<p>Separem: $\frac{dy}{y^{2}} = ${coefTeX(c)}${m === 0 ? '' : m === 1 ? 'x' : 'x^{' + m + '}'}\,dx$. Integrem:</p>` +
        $$(R`-\frac{1}{y} = ${coefTeX(F(k))}${xm1} - C \;\Rightarrow\; ${genTeX}`) +
        R`<p>(i també la solució constant $y = 0$, que s'ha perdut en dividir per $y^{2}$).</p>`;
      cStepV = R`<p>A $x = 0$: $y(0) = \frac{1}{C} = ${frTeX(y0)}$, així que $C = ${frTeX(inv)}$.</p>`;
    } else if (kind === 'yy') {
      const g = o.g || pick(rng, ['x', 'x2', 'cos', 'expfrac']);
      y0 = o.y0 || pick(rng, [1, 2, 3]);
      let gTeX, gEx, Gtex, Gex, G0;
      if (g === 'x') { gTeX = 'x'; gEx = 'x'; Gtex = R`\frac{x^{2}}{2}`; Gex = 'x^2/2'; G0 = 0; }
      else if (g === 'x2') { gTeX = 'x^{2}'; gEx = 'x^2'; Gtex = R`\frac{x^{3}}{3}`; Gex = 'x^3/3'; G0 = 0; }
      else if (g === 'cos') { gTeX = R`\cos x`; gEx = 'cos(x)'; Gtex = R`\sin x`; Gex = 'sin(x)'; G0 = 0; }
      else { gTeX = R`\frac{e^{x}}{1+e^{x}}`; gEx = 'exp(x)/(1+exp(x))'; Gtex = R`\ln(1+e^{x})`; Gex = 'ln(1+exp(x))'; G0 = Math.log(2); }
      eqTeX = g === 'expfrac' ? R`(1 + e^{x})\,y\,y' = e^{x}` : (g === 'x' ? R`y' = \frac{x}{y}` : R`y\,y' = ${gTeX}`);
      residual = 'y*yp - (' + gEx + ')';
      genTeX = R`y = \pm\sqrt{2${g === 'x' ? '' : ''}\,${Gtex.replace(/^\\frac\{x\^\{2\}\}\{2\}$/, '\\frac{x^{2}}{2}')} + C}`;
      genTeX = g === 'x' ? R`y = \pm\sqrt{x^{2} + C}` : g === 'x2' ? R`y = \pm\sqrt{\frac{2x^{3}}{3} + C}` : g === 'cos' ? R`y = \pm\sqrt{2\sin x + C}` : R`y = \pm\sqrt{2\ln(1+e^{x}) + C}`;
      genEx = 'sqrt(2*(' + Gex + ') + C)';
      const cst = y0 * y0 - 2 * G0;
      ivpTeX = g === 'expfrac' ? R`y = \sqrt{2\ln(1+e^{x}) + ${y0 * y0} - 2\ln 2}` : genTeX.replace(R`\pm`, '').replace('C', String(cst));
      ivpEx = 'sqrt(2*(' + Gex + ') + ' + cst + ')';
      iv = [0.1, 1.3];
      sol = R`<p>Separem: $y\,dy = ${gTeX}\,dx$. Integrem:</p>` + $$(R`\frac{y^{2}}{2} = ${Gtex} + c \;\Rightarrow\; ${genTeX}`) +
        R`<p>(amb $C = 2c$). El signe el fixa la condició inicial.</p>`;
      cStepV = R`<p>Com que $y(0) = ${y0} > 0$, ens quedem amb l'arrel <strong>positiva</strong>. Elevant al quadrat a $x = 0$: $${y0 * y0} = ${g === 'expfrac' ? R`2\ln 2` : '0'} + C$, així que $C = ${g === 'expfrac' ? y0 * y0 + R` - 2\ln 2` : cst}$.</p>`;
    } else if (kind === 'frac') {
      // y' = s(y + a)/(x + b)
      const a = o.a !== undefined ? o.a : rng.int(-2, 2), b = o.b !== undefined ? o.b : rng.int(-1, 2);
      const s = o.s || pick(rng, [1, -1]);
      const yA = a === 0 ? 'y' : 'y ' + (a > 0 ? '+ ' : '- ') + Math.abs(a);
      const xB = xm(-b);
      eqTeX = s > 0 ? R`y' = \frac{${yA}}{${xB}}` : R`(${yA}) + (${xB})\,y' = 0`;
      residual = 'yp - (' + s + ')*(y + ' + a + ')/(x + ' + b + ')';
      genTeX = s > 0 ? R`y = C(${xB}) ${a > 0 ? '-' : '+'} ${Math.abs(a)}`.replace(/ [+-] 0$/, '') : R`y = \frac{C}{${xB}} ${a > 0 ? '-' : '+'} ${Math.abs(a)}`.replace(/ [+-] 0$/, '');
      genEx = s > 0 ? 'C*(x + ' + b + ') - ' + a : 'C/(x + ' + b + ') - ' + a;
      x0 = 0; y0 = o.y0 !== undefined ? o.y0 : rng.int(-1, 3);
      if (b === 0) { x0 = 1; }
      const Cv = s > 0 ? F(y0 + a, x0 + b) : F((y0 + a) * (x0 + b));
      ivpTeX = s > 0 ? R`y = ${coefTeX(Cv)}(${xB}) ${a > 0 ? '-' : '+'} ${Math.abs(a)}`.replace(/ [+-] 0$/, '') : R`y = \frac{${frTeX(Cv)}}{${xB}} ${a > 0 ? '-' : '+'} ${Math.abs(a)}`.replace(/ [+-] 0$/, '');
      if (Cv.isZero()) ivpTeX = R`y = ${-a}`;
      ivpEx = s > 0 ? frEx(Cv) + '*(x + ' + b + ') - ' + a : frEx(Cv) + '/(x + ' + b + ') - ' + a;
      iv = [Math.max(x0, -b) + 0.3, Math.max(x0, -b) + 2];
      sol = R`<p>És de variables separades: $\frac{dy}{${yA}} = ${s > 0 ? '' : '-'}\frac{dx}{${xB}}$. Integrem:</p>` +
        $$(R`\ln|${yA}| = ${s > 0 ? '' : '-'}\ln|${xB}| + c \;\Rightarrow\; ${yA} = ${s > 0 ? R`C(${xB})` : R`\frac{C}{${xB}}`}`) +
        R`<p>és a dir, $${genTeX}$ (amb $C = \pm e^{c}$, i $C = 0$ dona la solució constant).</p>`;
      // «C(x)» es llegeix com una funció de x: a pantalla escrivim C·x
      if (xB === 'x') solGV = sol.split('C(x)').join('Cx');
      cStepV = (s > 0
        ? R`<p>A $x = ${x0}$: $${pm(y0, a)} = C\cdot(${pm(x0, b)})$, així que $C = ${frTeX(Cv)}$.</p>`
        : R`<p>A $x = ${x0}$: $${pm(y0, a)} = \frac{C}{${pm(x0, b)}}$, així que $C = ${frTeX(Cv)}$.</p>`) +
        (Cv.isZero() ? R`<p>Surt $C = 0$: la solució és la constant $y = ${-a}$. És una <strong>solució d'equilibri</strong> (fa zero el terme $${yA}$), i la condició inicial hi cau just a sobre.</p>` : '');
    } else {
      // y' = (y − a)(y − b)
      let a = o.a !== undefined ? o.a : rng.int(-1, 2), b = o.b !== undefined ? o.b : a - pick(rng, [1, 2]);
      y0 = o.y0 !== undefined ? o.y0 : a + pick(rng, [1, 2]);
      const D = b - a; // (y−b)/(y−a) = K e^{D x}
      const K = F(y0 - b, y0 - a);
      const fac = v => (v === 0 ? 'y' : '(y ' + (v > 0 ? '- ' : '+ ') + Math.abs(v) + ')');
      eqTeX = R`y' = ${fac(a)}${fac(b)}`;
      residual = 'yp - (y - ' + a + ')*(y - ' + b + ')';
      // y = (b − aK e^{Dx}) / (1 − K e^{Dx})
      const Kn = K.n, Kd = K.d; // y = (b Kd − a Kn e^{Dx}) / (Kd − Kn e^{Dx})
      const E = 'e^{' + coefTeX(F(D)) + 'x}';
      const numT = sumTeX([term(b * Kd, ''), term(-a * Kn, E)]);
      const denT = sumTeX([term(Kd, ''), term(-Kn, E)]);
      ivpTeX = R`y = \frac{${numT}}{${denT}}`;
      ivpEx = '(' + (b * Kd) + ' - ' + (a * Kn) + '*exp(' + D + '*x))/(' + Kd + ' - ' + Kn + '*exp(' + D + '*x))';
      genTeX = R`\frac{${fac(b).replace(/^\(|\)$/g, '')}}{${fac(a).replace(/^\(|\)$/g, '')}} = K\,${E}`;
      genEx = null;
      iv = [0.02, Math.abs(Math.log(Math.abs(Kd / Kn))) / Math.abs(D) * 0.6 + 0.03];
      if (!Number.isFinite(iv[1]) || iv[1] < 0.06) iv = [0.01, 0.05];
      sol = R`<p>Separem: $\frac{dy}{${fac(a)}${fac(b)}} = dx$. Descomponem en fraccions simples:</p>` +
        $$(R`\frac{1}{${fac(a)}${fac(b)}} = \frac{1}{${a - b}}\left(\frac{1}{${fac(a).replace(/^\(|\)$/g, '')}} - \frac{1}{${fac(b).replace(/^\(|\)$/g, '')}}\right)`) +
        $$(R`\frac{1}{${a - b}}\ln\left|\frac{${fac(a).replace(/^\(|\)$/g, '')}}{${fac(b).replace(/^\(|\)$/g, '')}}\right| = x + c \;\Rightarrow\; ${genTeX}`) +
        R`<p>Amb $y(0) = ${y0}$: $K = \frac{${y0} - (${b})}{${y0} - (${a})} = ${frTeX(K)}$. Aïllant $y$:</p>`;
      {
        const yb = fac(b).replace(/^\(|\)$/g, ''), ya = fac(a).replace(/^\(|\)$/g, '');
        solGV = R`<p>Separem: $\frac{dy}{${fac(a)}${fac(b)}} = dx$ (si $y \ne ${a}$ i $y \ne ${b}$, que són les dues solucions d'equilibri). Descomponem en fraccions simples:</p>` +
          $$(R`\frac{1}{${fac(a)}${fac(b)}} = ${coefTeX(F(1, a - b))}\left(\frac{1}{${ya}} - \frac{1}{${yb}}\right)`) +
          R`<p>Integrant les dues bandes:</p>` +
          $$(R`${coefTeX(F(1, a - b))}\ln\left|\frac{${ya}}{${yb}}\right| = x + c \;\Rightarrow\; ${genTeX}`) +
          R`<p>(hem girat la fracció i passat la constant a $K$). A $x = 0$: $K = \frac{${pm(y0, -b)}}{${pm(y0, -a)}} = ${frTeX(K)}$.</p>` +
          R`<p>Aïllem $y$: $${yb} = K${E}(${ya})$, és a dir, $y\left(1 - K${E}\right) = ${sumTeX([term(b, ''), term(-a, 'K' + E)])}$:</p>`;
      }
      x0 = 0;
    }
    if (ivpTeX === undefined) ivpTeX = '';
    const condTeX = R`y(${x0}) = ${frTeX(F(y0))}`;
    const pieces = [];
    if (genEx && o.askGeneral !== false) {
      pieces.push({ q: R`Trobeu la solució general de l'equació diferencial $${eqTeX}$.`, title: 'Solució general', fields: [fld.ode('$y(x) =$', residual, 1, iv, { answer: genEx })], sol, solV: solGV || undefined });
      pieces.push({
        q: R`Trobeu la solució que compleix $${condTeX}$.`, title: 'Problema de valor inicial', fields: [fld.fx('$y(x) =$', ivpEx, iv, { test: { kind: 'ivp', residual, x0, y0: F(y0).toNumber() } })],
        sol: R`<p>Imposem $${condTeX}$ a la solució general i aïllem la constant:</p>` + $$(ivpTeX) + R`<p class="muted">Comprova: $y(${x0}) = ${frTeX(F(y0))}$ i substituint a l'equació es compleix.</p>`,
        solV: R`<p>Imposem $${condTeX}$ a la solució general per trobar la constant.</p>` + cStepV + $$(ivpTeX) + R`<p class="muted">Comprova: $y(${x0}) = ${frTeX(F(y0))}$ i substituint a l'equació es compleix.</p>`
      });
    } else {
      pieces.push({
        q: R`Trobeu la solució de l'equació diferencial $${eqTeX}$ que compleix $${condTeX}$.`, title: 'Separables amb condició inicial',
        fields: [fld.fx('$y(x) =$', ivpEx, iv, { test: { kind: 'ivp', residual, x0, y0: F(y0).toNumber() } })],
        sol: sol + $$(ivpTeX),
        solV: (solGV || sol) + cStepV + $$(ivpTeX)
      });
    }
    return pieces;
  }

  /* =====================================================================
     2. LINEALS DE PRIMER ORDRE  y' + p(x) y = q(x)
     ===================================================================== */
  function linear(rng, o) {
    o = o || {};
    const kind = o.kind || pick(rng, ['const', 'const', 'overx', 'overx', 'lambda', 'gauss', 'shift']);
    let eqTeX, residual, muTeX, muEx, genTeX, genEx, steps, iv = [0.4, 2.2], x0 = 0, y0, ivpTeX, ivpEx, Cval;
    let stepsV = null, cStepV = '';
    if (kind === 'const') {
      // y' + a y = q(x)
      const a = o.a || pick(rng, [1, 2, -1, 3, -2]);
      const qk = o.q || pick(rng, ['poly', 'exp', 'exp', 'trig']);
      let qTeX, qEx, ypTeX, ypEx, yp0, why, whyV;
      if (qk === 'poly') {
        const qp = o.qp ? o.qp.map(fr) : (rng.chance(0.5) ? [F(rng.int(-3, 3)), F(rng.nonZero(-2, 3))] : [F(0), F(0), F(rng.pick([1, 2, -1]))]);
        // y_p polinomi: y_p' + a y_p = q
        const d = P.deg(qp);
        const M = [], rhs = [];
        for (let r = 0; r <= d; r++) { M.push(Array.from({ length: d + 1 }, (_, j) => F(j === r ? a : 0).add(F(j === r + 1 ? j : 0)))); rhs.push(fr(qp[r] || 0)); }
        const c = solve(M, rhs);
        qTeX = P.tex(qp); qEx = P.ex(qp); ypTeX = P.tex(c); ypEx = P.ex(c); yp0 = c[0];
        why = R`busquem $y_p$ polinomi del mateix grau: $y_p = ${d === 1 ? 'Ax + B' : 'Ax^{2} + Bx + C'}$ i igualem coeficients`;
        {
          const nm = j => 'ABC'[d - j];
          const lines = [];
          for (let r = d; r >= 0; r--) {
            lines.push(R`${r === 0 ? 'terme independent' : R`$${r === 1 ? 'x' : 'x^{' + r + '}'}$`}: $${sumTeX([term(a, nm(r)), r + 1 <= d ? term(r + 1, nm(r + 1)) : null].filter(Boolean))} = ${frTeX(fr(qp[r] || 0))}$ $\Rightarrow$ $${nm(r)} = ${frTeX(c[r])}$`);
          }
          whyV = R`provem un polinomi del mateix grau que el terme de la dreta, $y_p = ${d === 1 ? 'Ax + B' : 'Ax^{2} + Bx + C'}$. Llavors $y_p' = ${d === 1 ? 'A' : '2Ax + B'}$ i, substituint a $y_p' ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}y_p = ${qTeX}$, igualem coeficients (de la potència més alta cap avall):<ul>` +
            lines.map(l => '<li>' + l + '</li>').join('') + R`</ul>Per tant $y_p = ${ypTeX}$.`;
        }
      } else if (qk === 'exp') {
        let m = o.m || pick(rng, [1, 2, -1, 3]);
        if (m === -a) m = m + 1 || 2;
        const k = o.k || pick(rng, [1, 2, 3, 4]) * (m + a);
        const A = F(k, m + a);
        qTeX = (k === 1 ? '' : k === -1 ? '-' : k) + expTeX(m); qEx = k + '*' + expEx(m);
        ypTeX = coefTeX(A) + expTeX(m); ypEx = frEx(A) + '*' + expEx(m); yp0 = A;
        why = R`provem $y_p = A${expTeX(m)}$: $(${m} ${a < 0 ? '-' : '+'} ${Math.abs(a)})A = ${k}$, $A = ${frTeX(A)}$`;
        whyV = R`provem $y_p = A${expTeX(m)}$ (mateixa exponencial que a la dreta). Com que $y_p' = ${coefTeX(F(m))}A${expTeX(m)}$, substituint queda $${sumTeX([term(m, 'A'), term(a, 'A')])}${expTeX(m)} = ${qTeX}$, és a dir, $${m + a}A = ${k}$ i $A = ${frTeX(A)}$. Per tant $y_p = ${ypTeX}$.`;
      } else {
        const w = o.w || pick(rng, [1, 2]);
        const k = o.k || pick(rng, [1, 2, 5]) * (a * a + w * w) / (a * a + w * w);
        // y_p = A cos + B sin:  (aA + wB) cos + (aB − wA) sin = k cos
        const [A, B] = solve([[F(a), F(w)], [F(-w), F(a)]], [F(k), F(0)]);
        const arg = (w === 1 ? '' : w) + 'x';
        qTeX = (k === 1 ? '' : k) + R`\cos(${arg})`; qEx = k + '*cos(' + w + '*x)';
        ypTeX = sumTeX([term(A, R`\cos(${arg})`), term(B, R`\sin(${arg})`)]); ypEx = frEx(A) + '*cos(' + w + '*x) + ' + frEx(B) + '*sin(' + w + '*x)'; yp0 = A;
        why = R`provem $y_p = A\cos(${arg}) + B\sin(${arg})$ i igualem coeficients de cosinus i sinus`;
        whyV = R`provem $y_p = A\cos(${arg}) + B\sin(${arg})$ (calen <strong>tots dos</strong>, encara que a la dreta només hi hagi cosinus). Llavors $y_p' = ${coefTeX(F(-w))}A\sin(${arg}) + ${coefTeX(F(w))}B\cos(${arg})$ i, substituint i agrupant:` +
          $$(R`\begin{cases} \cos(${arg}):\ ${sumTeX([term(a, 'A'), term(w, 'B')])} = ${k} \\ \sin(${arg}):\ ${sumTeX([term(-w, 'A'), term(a, 'B')])} = 0 \end{cases} \;\Rightarrow\; A = ${frTeX(A)},\ B = ${frTeX(B)}`) +
          R`Per tant $y_p = ${ypTeX}$.`;
      }
      eqTeX = R`y' ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}y = ${qTeX}`;
      residual = 'yp + ' + a + '*y - (' + qEx + ')';
      muTeX = expTeX(a); muEx = expEx(a);
      genTeX = R`y = C${expTeX(-a)} + ${ypTeX}`.replace('+ -', '- ');
      genEx = 'C*' + expEx(-a) + ' + ' + ypEx;
      y0 = o.y0 !== undefined ? o.y0 : rng.int(-1, 3);
      Cval = F(y0).sub(yp0);
      ivpTeX = R`y = ${sumTeX([term(Cval, expTeX(-a))])} ${ypTeX.startsWith('-') ? '' : '+ '}${ypTeX}`.replace(/^y = 0 \+ /, 'y = ').replace(/^y = 0 /, 'y = ');
      ivpEx = frEx(Cval) + '*' + expEx(-a) + ' + ' + ypEx;
      steps = R`<p>Coeficients constants: la solució de l'homogènia és $y_h = C${expTeX(-a)}$; per a la particular, ${why}. També es pot fer amb el factor integrant $\mu = ${muTeX}$.</p>`;
      stepsV = R`<p>Té coeficients constants, així que la solució és $y = y_h + y_p$.</p><ul>` +
        R`<li><strong>Homogènia</strong> $y' ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}y = 0$: és separable, $\frac{dy}{y} = ${coefTeX(F(-a))}\,dx$, i surt $y_h = C${expTeX(-a)}$.</li>` +
        R`<li><strong>Particular</strong>: ${whyV}</li></ul>` +
        R`<p class="muted">També es pot fer amb el factor integrant $\mu = ${muTeX}$: $(\mu y)' = \mu q$. Surt el mateix.</p>`;
      cStepV = R`<p>A $x = 0$: $y(0) = C + y_p(0) = C ${yp0.n < 0 ? '-' : '+'} ${frTeX(yp0.abs())} = ${y0}$, així que $C = ${frTeX(Cval)}$.</p>`;
      iv = [0.1, 1.6];
    } else if (kind === 'overx') {
      // y' + (k/x) y = q,  μ = x^k
      const k = o.k || pick(rng, [1, 2, -1, -2, 3]);
      const qk = o.q || (k === 1 ? pick(rng, ['pow', 'gauss']) : k === -1 ? pick(rng, ['pow', 'xexp', 'xcos']) : 'pow');
      let qTeX, qEx, IqTeX, IqEx; // ∫ μ q
      if (qk === 'pow') {
        let m = o.m !== undefined ? o.m : pick(rng, [0, 1, 2, 3]);
        if (k + m + 1 === 0) m++;
        const cq = o.cq || pick(rng, [1, 2, 3, 4]);
        const e = k + m + 1;
        qTeX = (cq === 1 ? '' : cq) + (m === 0 ? (cq === 1 ? '1' : '') : m === 1 ? 'x' : 'x^{' + m + '}');
        qEx = cq + '*x^' + m;
        const c = F(cq, e);
        IqTeX = coefTeX(c) + (e === 1 ? 'x' : 'x^{' + e + '}'); IqEx = frEx(c) + '*x^' + e;
        if (!IqTeX || IqTeX === '-') IqTeX += '1';
      } else if (qk === 'gauss') {
        const c = o.c || pick(rng, [-1, -2]);
        qTeX = 'e^{' + coefTeX(F(c)) + 'x^{2}}'; qEx = 'exp(' + c + '*x^2)';
        const cc = F(1, 2 * c);
        IqTeX = coefTeX(cc) + qTeX; IqEx = frEx(cc) + '*exp(' + c + '*x^2)';
      } else if (qk === 'xexp') { qTeX = 'xe^{x}'; qEx = 'x*exp(x)'; IqTeX = 'e^{x}'; IqEx = 'exp(x)'; }
      else { qTeX = R`x\cos x`; qEx = 'x*cos(x)'; IqTeX = R`\sin x`; IqEx = 'sin(x)'; }
      const kAbs = Math.abs(k);
      eqTeX = R`y' ${k < 0 ? '-' : '+'} \frac{${kAbs === 1 ? '' : kAbs}y}{x} = ${qTeX}`.replace(R`\frac{y}{x}`, R`\frac{y}{x}`);
      residual = 'yp + ' + k + '*y/x - (' + qEx + ')';
      muTeX = k === 1 ? 'x' : k === -1 ? R`\frac{1}{x}` : k < 0 ? R`\frac{1}{x^{${-k}}}` : 'x^{' + k + '}'; muEx = 'x^(' + k + ')';
      const inv = k === -1 ? 'x' : k === 1 ? R`\frac{1}{x}` : k < 0 ? 'x^{' + (-k) + '}' : R`\frac{1}{x^{${k}}}`;
      genTeX = k < 0 ? R`y = ${inv}\left(${IqTeX} + C\right)` : R`y = \frac{${IqTeX} + C}{${k === 1 ? 'x' : 'x^{' + k + '}'}}`;
      genEx = 'x^(' + (-k) + ')*(' + IqEx + ' + C)';
      x0 = 1; y0 = o.y0 !== undefined ? o.y0 : pick(rng, [1, 2, 0, 3]);
      // C = y0 − (∫μq)(1)
      let CTeX;
      if (qk === 'pow') { const cf = F(cqOf(IqEx)); const Cf = F(y0).sub(cf); CTeX = frTeX(Cf); Cval = Cf.toNumber(); }
      else if (qk === 'gauss') { const c = Number(IqEx.match(/exp\((-?\d+)/)[1]); CTeX = (y0 === 0 ? '' : y0 + ' ') + (c < 0 ? '+' : '-') + R` \frac{e^{${c}}}{${Math.abs(2 * c)}}`; if (y0 === 0) CTeX = (c < 0 ? '' : '-') + R`\frac{e^{${c}}}{${Math.abs(2 * c)}}`; Cval = y0 - Math.exp(c) / (2 * c); }
      else if (qk === 'xexp') { CTeX = y0 === 0 ? '-e' : y0 + ' - e'; Cval = y0 - Math.E; }
      else { CTeX = y0 === 0 ? R`-\sin 1` : y0 + R` - \sin 1`; Cval = y0 - Math.sin(1); }
      ivpTeX = CTeX === '0' ? genTeX.replace(' + C', '') : CTeX.startsWith('-') ? genTeX.replace('+ C', '- ' + CTeX.slice(1)) : genTeX.replace('C', CTeX);
      ivpTeX = ivpTeX.replace(R`\left(${IqTeX}\right)`, IqTeX.includes('+') || IqTeX.includes(' - ') ? R`\left(${IqTeX}\right)` : IqTeX);
      ivpEx = 'x^(' + (-k) + ')*(' + IqEx + ' + ' + Cval + ')';
      {
        const I1 = qk === 'pow' ? frTeX(cqOf(IqEx)) : qk === 'gauss' ? (() => { const c = Number(IqEx.match(/exp\((-?\d+)/)[1]); return R`${coefTeX(F(1, 2 * c))}e^{${c}}`; })() : qk === 'xexp' ? 'e' : R`\sin 1`;
        cStepV = R`<p>A $x = 1$ el factor $${muTeX}$ val $1$, així que $y(1) = ${I1} + C = ${y0}$ i $C = ${CTeX}$.</p>`;
      }
      steps = R`<p>Factor integrant: $\mu(x) = e^{\int p(x)dx} = e^{${coefTeX(F(k))}\ln x} = ${muTeX}$ (per a $x > 0$). Multiplicant, l'equació queda $\left(${muTeX}\,y\right)' = ${muTeX}\cdot ${qTeX.includes('+') ? '(' + qTeX + ')' : qTeX}$, i integrant:</p>` +
        $$(R`${muTeX}\,y = \int ${muTeX}${qTeX === '1' ? '' : R`\cdot ` + qTeX}\,dx = ${IqTeX} + C`);
      iv = [0.5, 2.2];
    } else if (kind === 'lambda') {
      // y' + p(x) y = λ p(x) → y = λ + C e^{−P}
      const lam = o.lam !== undefined ? o.lam : pick(rng, [1, -1, 2, 3]);
      const list = [
        { tex: R`\sin x`, ex: 'sin(x)', Ptex: R`-\cos x`, Pex: '-cos(x)', mPtex: R`\cos x` },
        { tex: R`\cos(2x)`, ex: 'cos(2*x)', Ptex: R`\frac{\sin(2x)}{2}`, Pex: 'sin(2*x)/2', mPtex: R`-\frac{\sin(2x)}{2}` },
        { tex: '2x', ex: '2*x', Ptex: 'x^{2}', Pex: 'x^2', mPtex: '-x^{2}' },
        { tex: '3x^{2}', ex: '3*x^2', Ptex: 'x^{3}', Pex: 'x^3', mPtex: '-x^{3}' },
        { tex: R`-\cos(2x)`, ex: '-cos(2*x)', Ptex: R`-\frac{\sin(2x)}{2}`, Pex: '-sin(2*x)/2', mPtex: R`\frac{\sin(2x)}{2}` }
      ];
      const p = list[o.pi !== undefined ? o.pi : rng.int(0, list.length - 1)];
      const pIsNeg = p.tex.startsWith('-');
      eqTeX = pIsNeg ? R`y' - ${p.tex.slice(1)}\,y = ${lam === 1 ? '' : lam === -1 ? '-' : lam}${p.tex.slice(1)}`.replace('= -', '= -') : R`y' + ${p.tex}\,y = ${lam === 1 ? '' : lam === -1 ? '-' : lam}${p.tex}`;
      if (pIsNeg) eqTeX = R`y' - ${p.tex.slice(1)}\,y = ${-lam === 1 ? '' : -lam === -1 ? '-' : -lam}${p.tex.slice(1)}`;
      residual = 'yp + (' + p.ex + ')*y - ' + lam + '*(' + p.ex + ')';
      muTeX = R`e^{${p.Ptex}}`; muEx = 'exp(' + p.Pex + ')';
      genTeX = R`y = ${lam} + C\,e^{${p.mPtex}}`; genEx = lam + ' + C*exp(-(' + p.Pex + '))';
      x0 = 0; y0 = o.y0 !== undefined ? o.y0 : lam + pick(rng, [1, 2, -1]);
      // y(0) = λ + C e^{−P(0)}
      const P0 = CG.val(p.Pex.replace(/x/g, '(0)'));
      Cval = (y0 - lam) * Math.exp(P0);
      const CTeX = Math.abs(P0) < 1e-12 ? String(y0 - lam) : R`${y0 - lam === 1 ? '' : y0 - lam}e^{${P0 > 0 ? fmt(P0) : '-' + fmt(-P0)}}`.replace('e^{1}', 'e');
      ivpTeX = R`y = ${lam} ${Cval < 0 ? '-' : '+'} ${CTeX.replace(/^-/, '')}\,e^{${p.mPtex}}`.replace(/\+ 1\\,e/, '+ e').replace(/- 1\\,e/, '- e');
      ivpEx = lam + ' + ' + Cval + '*exp(-(' + p.Pex + '))';
      cStepV = Math.abs(P0) < 1e-12
        ? R`<p>A $x = 0$ l'exponent val $0$: $y(0) = ${lam} + C = ${y0}$, així que $C = ${y0 - lam}$.</p>`
        : R`<p>A $x = 0$: $y(0) = ${lam} + C\,${fmt(-P0) === '1' ? 'e' : 'e^{' + fmt(-P0) + '}'} = ${y0}$, així que $C = ${CTeX}$.</p>`;
      steps = R`<p>Observeu que $y = ${lam}$ és una solució particular (substituint: $0 + p(x)\cdot ${lam < 0 ? '(' + lam + ')' : lam} = ${coefTeX(F(lam))}p(x)$). L'homogènia $y' + p(x)y = 0$ dona $y_h = C\,e^{-\int p} = C\,e^{${p.mPtex}}$. També surt amb el factor integrant $\mu = ${muTeX}$:</p>` +
        $$(R`\left(${muTeX}\,y\right)' = ${lam}\,${p.tex.startsWith('-') ? '(' + p.tex + ')' : p.tex}\,${muTeX} \;\Rightarrow\; ${muTeX}\,y = ${lam}\,${muTeX} + C`);
      iv = [0.1, 1.5];
    } else if (kind === 'gauss') {
      // y' + 2x y = r(x) e^{−x²}
      const list = [
        { tex: '2x', ex: '2*x', R: 'x^{2}', Rex: 'x^2' },
        { tex: '1', ex: '1', R: 'x', Rex: 'x' },
        { tex: R`\cos x`, ex: 'cos(x)', R: R`\sin x`, Rex: 'sin(x)' },
        { tex: '3x^{2}', ex: '3*x^2', R: 'x^{3}', Rex: 'x^3' }
      ];
      const r = list[o.ri !== undefined ? o.ri : rng.int(0, list.length - 1)];
      eqTeX = R`y' + 2xy = ${r.tex === '1' ? '' : r.tex}e^{-x^{2}}`;
      residual = 'yp + 2*x*y - (' + r.ex + ')*exp(-x^2)';
      muTeX = 'e^{x^{2}}'; muEx = 'exp(x^2)';
      genTeX = R`y = \left(${r.R} + C\right)e^{-x^{2}}`; genEx = '(' + r.Rex + ' + C)*exp(-x^2)';
      x0 = 0; y0 = o.y0 !== undefined ? o.y0 : pick(rng, [1, 2, -1, 3]);
      Cval = y0;
      ivpTeX = R`y = \left(${r.R} ${y0 < 0 ? '-' : '+'} ${Math.abs(y0)}\right)e^{-x^{2}}`; ivpEx = '(' + r.Rex + ' + ' + y0 + ')*exp(-x^2)';
      cStepV = R`<p>A $x = 0$: $y(0) = (0 + C)\,e^{0} = C$, així que $C = ${y0}$.</p>`;
      steps = R`<p>$p(x) = 2x$, factor integrant $\mu = e^{\int 2x\,dx} = e^{x^{2}}$. Multiplicant: $\left(e^{x^{2}}y\right)' = ${r.tex === '1' ? '1' : r.tex}$, i integrant: $e^{x^{2}}y = ${r.R} + C$.</p>`;
      iv = [0.1, 1.5];
    } else {
      // y' + y/(x + c) = k  (2025)
      const c = o.c || pick(rng, [1, 2, 10, 100]);
      const k = o.k || pick(rng, [1, 2, 3]);
      eqTeX = R`y' + \frac{y}{x + ${c}} = ${k}`;
      residual = 'yp + y/(x + ' + c + ') - ' + k;
      muTeX = R`x + ${c}`; muEx = 'x + ' + c;
      const half = F(k, 2);
      genTeX = R`y = \frac{1}{x + ${c}}\left(C + ${coefTeX(half)}x^{2} + ${coefTeX(F(k * c))}x\right)`; genEx = '(C + ' + frEx(half) + '*x^2 + ' + k * c + '*x)/(x + ' + c + ')';
      x0 = 0; y0 = o.y0 !== undefined ? o.y0 : pick(rng, [10, 5, 1, 2]);
      Cval = y0 * c;
      ivpTeX = R`y = \frac{1}{x + ${c}}\left(${Cval} + ${coefTeX(half)}x^{2} + ${coefTeX(F(k * c))}x\right)`;
      cStepV = R`<p>A $x = 0$: $y(0) = \frac{C}{${c}} = ${y0}$, així que $C = ${Cval}$.</p>`; ivpEx = '(' + Cval + ' + ' + frEx(half) + '*x^2 + ' + k * c + '*x)/(x + ' + c + ')';
      steps = R`<p>Lineal amb $p(x) = \frac{1}{x + ${c}}$: $\mu = e^{\int\frac{dx}{x+${c}}} = e^{\ln(x+${c})} = x + ${c}$. Multiplicant: $\big((x + ${c})y\big)' = ${k}(x + ${c})$, i integrant: $(x + ${c})y = C + ${coefTeX(half)}x^{2} + ${coefTeX(F(k * c))}x$.</p>`;
      iv = [0.2, 2.5];
    }
    const condTeX = R`y(${x0}) = ${y0}`;
    const pieces = [];
    const withMu = o.withMu !== undefined ? o.withMu : rng.chance(0.4);
    const genSol = R`<p>Equació lineal de primer ordre $y' + p(x)\,y = q(x)$. Fórmula: $y = \frac{1}{\mu(x)}\left(\int \mu(x)q(x)\,dx + C\right)$ amb $\mu = e^{\int p(x)dx}$.</p>` + steps + $$(genTeX);
    const genSolV = stepsV
      ? stepsV + $$(genTeX)
      : R`<p>Equació lineal de primer ordre $y' + p(x)\,y = q(x)$. Multipliquem per $\mu = e^{\int p(x)dx}$: la banda esquerra es converteix en $(\mu y)'$, i només cal integrar $\mu q$. Al final, divideix <strong>també la constant</strong> per $\mu$.</p>` + steps + $$(genTeX);
    const ivpV = R`<p>Imposem $${condTeX}$ a la solució general per trobar $C$.</p>` + cStepV + $$(ivpTeX);
    if (withMu) pieces.push({ q: R`Considereu l'equació $${eqTeX}$. Trobeu un factor integrant $\mu(x)$.`, title: 'Factor integrant', fields: [fld.fx(R`$\mu(x) =$`, muEx, iv, { upToMul: true })], sol: R`<p>$\mu(x) = e^{\int p(x)\,dx} = ${muTeX}$. (Qualsevol múltiple constant també serveix.)</p>` });
    pieces.push({ q: withMu ? R`Trobeu-ne la solució general.` : R`Trobeu la solució general de l'equació diferencial $${eqTeX}$.`, title: 'Solució general', fields: [fld.ode('$y(x) =$', residual, 1, iv, { answer: genEx })], sol: genSol, solV: genSolV });
    if (o.ivp !== false) pieces.push({
      q: R`Trobeu la solució que compleix $${condTeX}$.`, title: 'Problema de valor inicial',
      fields: [fld.fx('$y(x) =$', ivpEx, iv, { test: { kind: 'ivp', residual, x0, y0 } })],
      sol: R`<p>Imposem $${condTeX}$ a la solució general per trobar $C$:</p>` + $$(ivpTeX),
      solV: ivpV
    });
    if (o.single) {
      return [{ q: R`Trobeu la solució de l'equació diferencial $${eqTeX}$ que compleix $${condTeX}$.`, title: 'Lineal de primer ordre (PVI)', fields: [fld.fx('$y(x) =$', ivpEx, iv, { test: { kind: 'ivp', residual, x0, y0 } })], sol: genSol + R`<p>Imposem $${condTeX}$:</p>` + $$(ivpTeX), solV: genSolV + ivpV }];
    }
    return pieces;
  }

  /* =====================================================================
     3. SEGON ORDRE AMB COEFICIENTS CONSTANTS  y'' + b y' + c y = g(x)
     ===================================================================== */
  function charData(rng, o) {
    const type = o.rootType || pick(rng, ['real', 'real', 'double', 'complex', 'complex']);
    let r1, r2, al, be, b, c;
    if (type === 'real') {
      do { r1 = rng.int(-4, 4); r2 = rng.int(-4, 4); } while (r1 === r2 || (o.noZero && (r1 === 0 || r2 === 0)));
      if (o.r) [r1, r2] = o.r;
      b = -(r1 + r2); c = r1 * r2;
    } else if (type === 'double') {
      r1 = r2 = o.r ? o.r[0] : rng.nonZero(-3, 3);
      b = -2 * r1; c = r1 * r1;
    } else {
      al = o.al !== undefined ? o.al : rng.int(-2, 2); be = o.be || rng.int(1, 3);
      b = -2 * al; c = al * al + be * be;
    }
    return { type, r1, r2, al, be, b, c };
  }
  function opTeX(b, c, rhs) {
    return sumTeX([term(1, "y''"), term(b, "y'"), term(c, 'y')]) + ' = ' + rhs;
  }
  function basis(ch) {
    // [{tex, ex, v0, d0}] dues solucions de l'homogènia, amb y(0), y'(0)
    if (ch.type === 'real') return [
      { tex: expTeX(ch.r1) || '', ex: expEx(ch.r1), v0: F(1), d0: F(ch.r1) },
      { tex: expTeX(ch.r2) || '', ex: expEx(ch.r2), v0: F(1), d0: F(ch.r2) }];
    if (ch.type === 'double') return [
      { tex: expTeX(ch.r1), ex: expEx(ch.r1), v0: F(1), d0: F(ch.r1) },
      { tex: 'x' + expTeX(ch.r1), ex: 'x*' + expEx(ch.r1), v0: F(0), d0: F(1) }];
    const E = ch.al ? expTeX(ch.al) : '';
    const arg = (ch.be === 1 ? '' : ch.be) + 'x';
    return [
      { tex: E + R`\cos(${arg})`, ex: expEx(ch.al) + '*cos(' + ch.be + '*x)', v0: F(1), d0: F(ch.al) },
      { tex: E + R`\sin(${arg})`, ex: expEx(ch.al) + '*sin(' + ch.be + '*x)', v0: F(0), d0: F(ch.be) }];
  }
  function homTeX(ch, names) {
    names = names || ['C_1', 'C_2'];
    const B = basis(ch);
    const t = (n, b) => (b.tex ? n + b.tex : n);
    if (ch.type === 'complex' && ch.al) {
      const arg = (ch.be === 1 ? '' : ch.be) + 'x';
      return expTeX(ch.al) + R`\left(${names[0]}\cos(${arg}) + ${names[1]}\sin(${arg})\right)`;
    }
    return t(names[0], B[0]) + ' + ' + t(names[1], B[1]);
  }
  function rootsTeX(ch) {
    if (ch.type === 'real') return R`r_1 = ${ch.r1},\; r_2 = ${ch.r2}`;
    if (ch.type === 'double') return R`r = ${ch.r1}\ \text{(doble)}`;
    return R`r = ${ch.al === 0 ? '' : ch.al} \pm ${ch.be === 1 ? '' : ch.be}i`;
  }
  function rootAnswers(ch) {
    if (ch.type === 'real') return [ch.r1, ch.r2];
    if (ch.type === 'double') return [ch.r1, ch.r1];
    return [global.Expr.cx(ch.al, ch.be), global.Expr.cx(ch.al, -ch.be)];
  }
  const Pch = (ch, m) => m * m + ch.b * m + ch.c;

  // Solució particular per coeficients indeterminats
  function particular(rng, ch, o) {
    const kind = o.forcing || pick(rng, ['exp', 'exp', 'poly', 'trig', 'expres']);
    let gTeX, gEx, ypTeX, ypEx, yp0, yp1, how, howV;
    if (kind === 'exp' || kind === 'expres') {
      let m;
      const roots = ch.type === 'complex' ? [] : [ch.r1, ch.r2];
      if (kind === 'expres' && ch.type !== 'complex') m = o.m !== undefined ? o.m : roots[0];
      else { m = o.m !== undefined ? o.m : pick(rng, [1, -1, 2, -2, 3].filter(v => !roots.includes(v))); }
      const s = roots.filter(r => r === m).length; // multiplicitat
      const den = s === 0 ? Pch(ch, m) : s === 1 ? 2 * m + ch.b : 2;
      const k = o.k || pick(rng, [1, 2, 3, 4]) * (Math.abs(den) <= 6 ? Math.abs(den) : 1) * (rng.chance(0.2) ? -1 : 1);
      const A = F(k, den);
      gTeX = (k === 1 ? '' : k === -1 ? '-' : k) + (m === 0 ? (Math.abs(k) === 1 ? '1' : '') : expTeX(m));
      gEx = k + '*' + expEx(m);
      const xs = s === 0 ? '' : s === 1 ? 'x' : 'x^{2}';
      const xsEx = s === 0 ? '1' : s === 1 ? 'x' : 'x^2';
      ypTeX = coefTeX(A) + xs + expTeX(m);
      if (ypTeX === '' || ypTeX === '-') ypTeX += '1';
      ypEx = frEx(A) + '*' + xsEx + '*' + expEx(m);
      yp0 = s === 0 ? A : F(0); yp1 = s === 0 ? A.mul(m) : s === 1 ? A : F(0);
      how = s === 0
        ? R`<p>$${m}$ no és arrel del polinomi característic, així que provem $y_p = A${expTeX(m)}$. Substituint: $(${sumTeX([term(m * m, ''), term(ch.b * m, ''), term(ch.c, '')])})A${expTeX(m)} = ${gTeX}$, és a dir $p(${m})\,A = ${k}$ amb $p(${m}) = ${den}$, i $A = ${frTeX(A)}$.</p>`
        : s === 1
          ? R`<p>Atenció: $${m}$ és arrel <strong>simple</strong> del polinomi característic (ressonància): $A${expTeX(m)}$ ja és solució de l'homogènia. Provem $y_p = Ax${expTeX(m)}$. Substituint, queda $p'(${m})\,A = (2\cdot ${m < 0 ? '(' + m + ')' : m} ${ch.b < 0 ? '-' : '+'} ${Math.abs(ch.b)})A = ${2 * m + ch.b}A = ${k}$, és a dir $A = ${frTeX(A)}$.</p>`
          : R`<p>Atenció: $${m}$ és arrel <strong>doble</strong>: provem $y_p = Ax^{2}${expTeX(m)}$. Substituint queda $2A = ${k}$, $A = ${frTeX(A)}$.</p>`;
    } else if (kind === 'poly') {
      const d = o.deg !== undefined ? o.deg : rng.int(0, 2);
      const qp = o.qp ? o.qp.map(fr) : Array.from({ length: d + 1 }, (_, i) => F(i === d ? rng.nonZero(-3, 3) * (ch.c || 1) : rng.int(-3, 3)));
      // incògnita polinomi grau d (o d+1 si c = 0)
      const shift = ch.c === 0 ? 1 : 0;
      const n = d + 1;
      // y = x^shift Σ a_j x^j
      const M = [], rhs = [];
      const yBasis = j => { const p = Array(j + shift + 1).fill(F(0)); p[j + shift] = F(1); return p; };
      const L = p => P.add(P.add(P.deriv(P.deriv(p)), P.scale(P.deriv(p), ch.b)), P.scale(p, ch.c));
      for (let r = 0; r < n + shift; r++) {
        M.push(Array.from({ length: n }, (_, j) => fr(L(yBasis(j))[r] || 0)));
        rhs.push(fr(qp[r] || 0));
      }
      // sistema possiblement sobredeterminat: agafem les primeres n equacions no trivials
      const a = solve(M.slice(0, n + shift).filter((row, i) => i < n + shift), rhs.slice(0, n + shift));
      const yp = P.norm(Array(shift).fill(F(0)).concat(a));
      gTeX = P.tex(qp); gEx = P.ex(qp);
      ypTeX = P.tex(yp); ypEx = P.ex(yp);
      yp0 = P.evalF(yp, 0); yp1 = P.evalF(P.deriv(yp), 0);
      how = R`<p>El terme independent és un polinomi de grau ${d}${shift ? R` i $0$ és arrel del polinomi característic ($c = 0$), així que provem $y_p = x\cdot(\text{polinomi de grau } ${d})$` : R`, i com que $c \neq 0$ provem un polinomi del mateix grau`}. Substituint i igualant coeficients:</p>` + $$(R`y_p = ${ypTeX}`);
      {
        const nm = j => 'ABCD'[n - 1 - j];
        const form = sumTeX(Array.from({ length: n }, (_, i) => n - 1 - i).map(j => term(1, nm(j) + (j + shift === 0 ? '' : j + shift === 1 ? 'x' : 'x^{' + (j + shift) + '}'))));
        const inner = sumTeX(Array.from({ length: n }, (_, i) => n - 1 - i).map(j => term(1, nm(j) + (j === 0 ? '' : j === 1 ? 'x' : 'x^{' + j + '}'))));
        const rows = [];
        for (let r = n + shift - 1; r >= 0; r--) {
          const cs = M[r].map(fr);
          if (cs.every(c => c.isZero()) && fr(rhs[r]).isZero()) continue;
          rows.push(R`${r === 0 ? R`x^{0}` : r === 1 ? 'x' : 'x^{' + r + '}'}:\ ` + sumTeX(cs.map((c, j) => term(c, nm(j)))) + ' = ' + frTeX(fr(rhs[r])));
        }
        howV = R`<p>El terme de la dreta és un polinomi de grau ${d}. ${shift ? R`Com que $c = 0$, $r = 0$ és arrel del polinomi característic i un polinomi del mateix grau no n'hi ha prou (el terme de grau més alt desapareixeria): multipliquem per $x$.` : R`Com que $c \neq 0$, n'hi ha prou amb un polinomi complet del mateix grau.`} Provem</p>` +
          $$(R`y_p = ${shift ? (n === 1 ? nm(0) + 'x' : 'x(' + inner + ')') : form}`) +
          R`<p>Calculem $y_p'$ i $y_p''$, substituïm a l'equació i igualem els coeficients de cada potència de $x$:</p>` +
          $$(R`\begin{cases} ${rows.join(R` \\ `)} \end{cases} \;\Rightarrow\; ${a.map((v, j) => nm(j) + ' = ' + frTeX(v)).reverse().join(',\ ')}`);
      }
    } else {
      const res = ch.type === 'complex' && ch.al === 0 && o.res !== false && (o.res === true || rng.chance(0.5));
      const w = res ? ch.be : (o.w || pick(rng, [1, 2, 3].filter(v => !(ch.type === 'complex' && ch.al === 0 && ch.be === v))));
      const fn = o.fn || pick(rng, ['cos', 'sin']);
      const arg = (w === 1 ? '' : w) + 'x';
      const k = o.k || pick(rng, [1, 2, 4, 6]);
      gTeX = (k === 1 ? '' : k) + '\\' + fn + '(' + arg + ')'; gEx = k + '*' + fn + '(' + w + '*x)';
      if (res) {
        // y'' + w² y = k cos(wx) → y_p = k/(2w) x sin(wx); k sin → −k/(2w) x cos
        const A = F(k, 2 * w).mul(fn === 'cos' ? 1 : -1);
        const other = fn === 'cos' ? 'sin' : 'cos';
        ypTeX = coefTeX(A) + 'x\\' + other + '(' + arg + ')'; ypEx = frEx(A) + '*x*' + other + '(' + w + '*x)';
        yp0 = F(0); yp1 = other === 'sin' ? F(0) : A;
        how = R`<p>Ressonància: $\cos(${arg})$ i $\sin(${arg})$ ja són solucions de l'homogènia ($\pm ${w === 1 ? '' : w}i$ són les arrels). Provem $y_p = x\big(A\cos(${arg}) + B\sin(${arg})\big)$. Substituint: $${2 * w}\big(-A\sin(${arg}) + B\cos(${arg})\big) = ${gTeX}$, d'on $${fn === 'cos' ? 'B' : 'A'} = ${frTeX(fn === 'cos' ? A : A)}$ i l'altre és $0$.</p>`;
      } else {
        // (c − w²)A + b w B = kc ; −b w A + (c − w²) B = ks
        const kc = fn === 'cos' ? k : 0, ks = fn === 'sin' ? k : 0;
        const [A, B] = solve([[F(ch.c - w * w), F(ch.b * w)], [F(-ch.b * w), F(ch.c - w * w)]], [F(kc), F(ks)]);
        ypTeX = sumTeX([term(A, R`\cos(${arg})`), term(B, R`\sin(${arg})`)]);
        ypEx = frEx(A) + '*cos(' + w + '*x) + ' + frEx(B) + '*sin(' + w + '*x)';
        yp0 = A; yp1 = B.mul(w);
        how = R`<p>$\pm ${w === 1 ? '' : w}i$ no són arrels del polinomi característic: provem $y_p = A\cos(${arg}) + B\sin(${arg})$ (calen <strong>tots dos</strong>, encara que a la dreta només hi hagi ${fn === 'cos' ? 'cosinus' : 'sinus'}). Substituint i igualant coeficients:</p>` +
          $$(R`\begin{cases} ${sumTeX([term(ch.c - w * w, 'A'), term(ch.b * w, 'B')])} = ${kc} \\ ${sumTeX([term(-ch.b * w, 'A'), term(ch.c - w * w, 'B')])} = ${ks} \end{cases} \;\Rightarrow\; A = ${frTeX(A)},\ B = ${frTeX(B)}`);
      }
    }
    return { gTeX, gEx, ypTeX, ypEx, yp0, yp1, how, howV, kind };
  }

  function secondOrder(rng, o) {
    o = o || {};
    const mode = o.mode || pick(rng, ['full', 'full', 'ivp', 'homog', 'homivp']);
    const ch = charData(rng, o);
    const homog = mode === 'homog' || mode === 'homivp';
    const part = homog ? null : particular(rng, ch, o);
    const eq = opTeX(ch.b, ch.c, homog ? '0' : part.gTeX);
    const resid = R => 'ypp + ' + ch.b + '*yp + ' + ch.c + '*y' + (R ? ' - (' + part.gEx + ')' : '');
    const B = basis(ch);
    const charPoly = sumTeX([term(1, 'r^{2}'), term(ch.b, 'r'), term(ch.c, '')]);
    const hom = homTeX(ch);
    const iv = [0.1, 1.2];
    const pieces = [];
    const rootsSol = R`<p>Polinomi característic: $${charPoly} = 0$. Arrels: $${rootsTeX(ch)}$.</p>`;
    const homSol = rootsSol + R`<p>${ch.type === 'real' ? 'Dues arrels reals diferents' : ch.type === 'double' ? R`Arrel doble: la segona solució és $x$ per la primera` : R`Arrels complexes $\alpha \pm \beta i$ amb $\alpha = ${ch.al}$, $\beta = ${ch.be}$: $e^{\alpha x}\cos\beta x$ i $e^{\alpha x}\sin\beta x$`}:</p>` + $$(R`y_h = ${hom}`);
    if (o.askRoots !== false && rng.chance(o.askRoots ? 1 : 0.5)) pieces.push({ q: R`Trobeu les arrels del polinomi característic de $${eq}$.`, title: 'Polinomi característic', fields: [fld.roots('Arrels:', rootAnswers(ch))], sol: rootsSol });
    const qHom = homog ? R`Trobeu totes les solucions de l'equació diferencial $${eq}$.` : R`Trobeu la solució general de l'equació homogènia associada a $${eq}$.`;
    const homEx = 'C1*' + B[0].ex + ' + C2*' + B[1].ex;
    pieces.push({ q: qHom, title: homog ? 'Solució general (homogènia)' : 'Homogènia associada', fields: [fld.ode('$y_h(x) =$', resid(false), 2, iv, { answer: homEx })], sol: homSol });
    let y0, v0, C1, C2;
    if (!homog) {
      pieces.push({ q: R`Trobeu una solució particular de $${eq}$.`, title: 'Solució particular', fields: [fld.ode('$y_p(x) =$', resid(true), 0, iv, { answer: part.ypEx })], sol: part.how + $$(R`y_p = ${part.ypTeX}`), solV: part.howV ? part.howV + $$(R`y_p = ${part.ypTeX}`) : undefined });
      pieces.push({ q: R`Doneu totes les solucions de $${eq}$.`, title: 'Solució general', fields: [fld.ode('$y(x) =$', resid(true), 2, iv, { answer: homEx + ' + ' + part.ypEx })], sol: R`<p>Solució general = homogènia + particular:</p>` + $$(R`y = ${hom} ${part.ypTeX.startsWith('-') ? '' : '+ '}${part.ypTeX}`) });
    }
    if (mode === 'ivp' || mode === 'homivp') {
      y0 = o.y0 !== undefined ? o.y0 : rng.int(-1, 2); v0 = o.v0 !== undefined ? o.v0 : rng.int(-2, 2);
      const p0 = homog ? F(0) : part.yp0, p1 = homog ? F(0) : part.yp1;
      [C1, C2] = solve([[B[0].v0, B[1].v0], [B[0].d0, B[1].d0]], [F(y0).sub(p0), F(v0).sub(p1)]);
      const ex = frEx(C1) + '*' + B[0].ex + ' + ' + frEx(C2) + '*' + B[1].ex + (homog ? '' : ' + ' + part.ypEx);
      const yTeX = sumTeX([term(C1, B[0].tex || '1'), term(C2, B[1].tex || '1')].concat(homog ? [] : [term(1, part.ypTeX.startsWith('-') ? '' : part.ypTeX)]).filter(t => t.tex !== ''), {}) + (homog ? '' : (part.ypTeX.startsWith('-') ? ' ' + part.ypTeX.replace(/^-/, '- ') : ''));
      const cond = R`y(0) = ${y0},\; y'(0) = ${v0}`;
      pieces.push({
        q: R`Trobeu la solució que compleix les condicions inicials $${cond}$.`, title: 'Condicions inicials',
        fields: [fld.fx('$y(x) =$', ex, iv, { test: { kind: 'ivp2', residual: resid(!homog), y0, v0 } })],
        sol: R`<p>Derivem la solució general i imposem les dues condicions a $x = 0$:</p>` +
          $$(R`\begin{cases} y(0) = ${sumTeX([term(B[0].v0, 'C_1'), term(B[1].v0, 'C_2')])}${homog || p0.isZero() ? '' : ' ' + (p0.n < 0 ? '- ' : '+ ') + frTeX(p0.abs())} = ${y0} \\ y'(0) = ${sumTeX([term(B[0].d0, 'C_1'), term(B[1].d0, 'C_2')])}${homog || p1.isZero() ? '' : ' ' + (p1.n < 0 ? '- ' : '+ ') + frTeX(p1.abs())} = ${v0} \end{cases} \Rightarrow C_1 = ${frTeX(C1)},\ C_2 = ${frTeX(C2)}`) +
          $$(R`y(x) = ${yTeX}`)
      });
    }
    return pieces;
  }

  /* =====================================================================
     4. MODELS (problemes aplicats)
     ===================================================================== */
  function model(rng, o) {
    o = o || {};
    const kind = o.kind || pick(rng, ['growth', 'cooling', 'maxsize', 'decay', 'logistic', 'particle', 'drop']);
    if (kind === 'growth') {
      const T = o.T || pick(rng, [2, 3, 5, 10]);
      const n = o.n || pick(rng, [3, 3, 5, 10]);
      const unit = pick(rng, ['hores', 'dies']);
      const tEx = T + '*ln(' + n + ')/ln(2)';
      return [{
        q: R`Suposem que la velocitat de creixement d'una població és directament proporcional a la seva mida. Sabem que la població triga ${T} ${unit} a duplicar-se. Quant de temps trigarà a ${n === 3 ? 'triplicar-se' : 'multiplicar-se per ' + n}?`,
        title: 'Creixement exponencial',
        fields: [fld.num('$k =$', 'ln(2)/' + T, { tol: 0.002 }), fld.num('Temps =', tEx, { tol: 0.002 })],
        sol: R`<p>$P' = kP \Rightarrow P(t) = P_0e^{kt}$. Duplicar-se en ${T} ${unit}: $2P_0 = P_0e^{${T}k} \Rightarrow k = \frac{\ln 2}{${T}} \approx ${fmt(Math.log(2) / T)}$.</p>` +
          $$(R`${n}P_0 = P_0e^{kt} \Rightarrow t = \frac{\ln ${n}}{k} = ${T}\frac{\ln ${n}}{\ln 2} \approx ${fmt(T * Math.log(n) / Math.log(2), 3)}\ \text{${unit}}`) +
          R`<p class="muted">S'accepten decimals amb 3 xifres correctes.</p>`
      }];
    }
    if (kind === 'decay') {
      const half = o.half || pick(rng, [5, 8, 10, 20]);
      const n = o.n || pick(rng, [4, 8, 16, 10]);
      return [{
        q: R`Una substància radioactiva es desintegra a una velocitat proporcional a la quantitat present, $Q' = -kQ$ ($k > 0$). El seu període de semidesintegració és de ${half} anys. (a) Quant val $k$? (b) Quant de temps cal perquè en quedi només $\frac{1}{${n}}$ de la quantitat inicial?`,
        title: 'Desintegració',
        fields: [fld.num('$k =$', 'ln(2)/' + half, { tol: 0.002 }), fld.num('Temps =', half + '*ln(' + n + ')/ln(2)', { tol: 0.002 })],
        sol: R`<p>$Q(t) = Q_0e^{-kt}$. Semidesintegració: $\frac{Q_0}{2} = Q_0e^{-${half}k} \Rightarrow k = \frac{\ln 2}{${half}}$.</p>` +
          $$(R`\frac{Q_0}{${n}} = Q_0e^{-kt} \Rightarrow t = \frac{\ln ${n}}{k} = ${half}\cdot\frac{\ln ${n}}{\ln 2} \approx ${fmt(half * Math.log(n) / Math.log(2), 3)}\ \text{anys}`)
      }];
    }
    if (kind === 'cooling') {
      const Ta = o.Ta || pick(rng, [20, 18, 25]);
      const q = o.q || pick(rng, [2, 3, 4]);
      const D = o.D || q * q * pick(rng, [4, 5, 6, 10]);
      const T0 = Ta + D, T1 = Ta + D / q;
      const t1 = o.t1 || pick(rng, [10, 15, 20, 30]);
      const nn = o.nn || 2;
      const T2 = Ta + D / Math.pow(q, nn);
      const k = Math.log(q) / t1;
      return [
        {
          q: R`Segons la llei de Newton, la velocitat de refredament d'un cos és proporcional a la diferència entre la seva temperatura $T$ i la de l'ambient. Un cos en una habitació a ${Ta} °C (constant) triga ${t1} minuts a refredar-se de ${T0} °C a ${T1} °C. Determineu $T(t)$ ($t$ en minuts).`,
          title: 'Llei de Newton: T(t)',
          fields: [fld.fx('$T(t) =$', Ta + ' + ' + D + '*exp(-ln(' + q + ')/' + t1 + '*t)', [1, 40], { v: 't' })],
          sol: R`<p>$T' = -k(T - ${Ta})$ és separable (o lineal): $\frac{dT}{T - ${Ta}} = -k\,dt \Rightarrow T(t) = ${Ta} + Ce^{-kt}$.</p>` +
            R`<p>$T(0) = ${T0} \Rightarrow C = ${D}$. $T(${t1}) = ${T1} \Rightarrow ${D}e^{-${t1}k} = ${D / q} \Rightarrow k = \frac{\ln ${q}}{${t1}} \approx ${fmt(k)}$.</p>` +
            $$(R`T(t) = ${Ta} + ${D}e^{-\frac{\ln ${q}}{${t1}}t} = ${Ta} + ${D}\cdot ${q}^{-t/${t1}}`)
        },
        {
          q: R`Quant temps (des de l'inici) necessita per refredar-se fins a ${fmt(T2, 4)} °C?`, title: 'Temps de refredament',
          fields: [fld.num('$t =$', String(nn * t1), { tol: 0.002 })],
          sol: $$(R`${fmt(T2, 4)} = ${Ta} + ${D}\cdot ${q}^{-t/${t1}} \Rightarrow ${q}^{t/${t1}} = ${Math.pow(q, nn)} \Rightarrow t = ${nn}\cdot ${t1} = ${nn * t1}\ \text{min}`)
        }
      ];
    }
    if (kind === 'maxsize') {
      const M = o.M || pick(rng, [10, 20, 50, 100]);
      // M − y(1) = d1, M − y(2) = d2, r = d2/d1
      const pairs = [[5, 3], [6, 4], [4, 2], [8, 6], [5, 4], [9, 6]];
      const [d1u, d2u] = o.d || pick(rng, pairs);
      const sc = M / 10;
      const d1 = d1u * sc, d2 = d2u * sc;
      const r = F(d2u, d1u);
      const y1 = M - d1, y2 = M - d2;
      const y3 = F(M).sub(F(d2).mul(r));
      const y0 = F(M).sub(F(d1).div(r));
      return [
        {
          q: R`La velocitat de creixement de cert organisme a temps $t$ és proporcional a la diferència entre la mida màxima, que és de ${M} mm, i la mida a temps $t$. Sabem que la mida a temps 1 és de ${y1} mm i a temps 2 és de ${y2} mm. Quina serà la mida a temps 3?`,
          title: 'Creixement fins a una mida màxima',
          fields: [fld.num('$y(3) =$', frEx(y3), { tol: 0.001 })],
          sol: R`<p>$y' = k(${M} - y)$. Separant: $\frac{dy}{${M} - y} = k\,dt \Rightarrow -\ln|${M} - y| = kt + c \Rightarrow ${M} - y(t) = Ae^{-kt}$.</p>` +
            R`<p>$t = 1$: $Ae^{-k} = ${d1}$; $t = 2$: $Ae^{-2k} = ${d2}$. Dividint: $e^{-k} = \frac{${d2}}{${d1}} = ${frTeX(r)}$ (no cal calcular $k$!).</p>` +
            $$(R`${M} - y(3) = Ae^{-3k} = Ae^{-2k}\cdot e^{-k} = ${d2}\cdot ${frTeX(r)} = ${frTeX(F(d2).mul(r))} \;\Rightarrow\; y(3) = ${frTeX(y3)} = ${fmt(y3.toNumber(), 4)}\ \text{mm}`)
        },
        {
          q: R`Quina era la mida a temps $t = 0$?`, title: 'Mida inicial',
          fields: [fld.num('$y(0) =$', frEx(y0), { tol: 0.001 })],
          sol: $$(R`${M} - y(0) = A = \frac{${d1}}{e^{-k}} = ${d1}\cdot ${frTeX(r.inv())} = ${frTeX(F(d1).div(r))} \;\Rightarrow\; y(0) = ${frTeX(y0)}\ \text{mm}`)
        }
      ];
    }
    if (kind === 'particle') {
      const X0 = o.X0 || pick(rng, [100, 50, 20]);
      const V0 = o.V0 || -pick(rng, [10, 5, 2]);
      const k = F(V0, X0);
      return [
        {
          q: R`Una partícula es mou sobre l'eix real sortint del punt $x(0) = ${X0}$ en direcció al punt $x = 0$ amb velocitat inicial $x'(0) = ${V0}$. La velocitat de la partícula és en cada instant proporcional a la posició. Doneu l'equació diferencial i trobeu $x(t)$.`,
          title: 'Moviment amb velocitat proporcional',
          fields: [fld.fx('$x(t) =$', X0 + '*exp(' + frEx(k) + '*t)', [0.5, 8], { v: 't' })],
          sol: R`<p>$x'(t) = k\,x(t) \Rightarrow x(t) = Ce^{kt}$. $x(0) = ${X0} \Rightarrow C = ${X0}$. $x'(0) = k\cdot ${X0} = ${V0} \Rightarrow k = ${frTeX(k)}$.</p>` + $$(R`x(t) = ${X0}e^{${frTeX(k)}t}`)
        },
        {
          q: R`Quan arribarà al punt $x = ${X0 / 2}$?`, title: 'Temps',
          fields: [fld.num('$t =$', 'ln(2)/' + frEx(k.neg()), { tol: 0.002 })],
          sol: $$(R`${X0 / 2} = ${X0}e^{${frTeX(k)}t} \Rightarrow t = ${frTeX(k.inv().neg())}\ln 2 \approx ${fmt(Math.log(2) / -k.toNumber(), 3)}`)
        }
      ];
    }
    if (kind === 'drop') {
      const r0 = o.r0 || pick(rng, [3, 4, 2]);
      const r1 = o.r1 || r0 - 1;
      const a = F(1, r1).sub(F(1, r0)); // 1/r = 1/r0 + a t
      return [
        {
          q: R`Una gota d'aigua esfèrica de ${r0} mm de radi s'evapora de manera que el radi disminueix a una velocitat proporcional a l'àrea de la seva superfície ($r' = -k\cdot 4\pi r^{2}$). Després d'una hora el radi és de ${r1} mm. Trobeu $r(t)$ ($t$ en hores).`,
          title: 'Evaporació d\'una gota',
          fields: [fld.fx('$r(t) =$', '1/(' + frEx(F(1, r0)) + ' + ' + frEx(a) + '*t)', [0.1, 3], { v: 't' })],
          sol: R`<p>$\frac{dr}{r^{2}} = -K\,dt$ (amb $K = 4\pi k$) $\Rightarrow \frac{1}{r} = Kt + c$. $r(0) = ${r0}$: $c = \frac{1}{${r0}}$. $r(1) = ${r1}$: $K = \frac{1}{${r1}} - \frac{1}{${r0}} = ${frTeX(a)}$.</p>` +
            $$(R`r(t) = \frac{1}{\frac{1}{${r0}} + ${frTeX(a)}t} = \frac{${r0 * r1 * (a.d / (r0 * r1)) === 1 ? r0 * r1 : r0 * r1}}{${r1} + ${r0 - r1}t}`.replace(/\+ 1t/, '+ t'))
        }
      ];
    }
    // logistic + saturació (2026)
    const K = o.K || pick(rng, [100, 1000, 50]);
    const I0 = o.I0 || pick(rng, [K / 10, K / 5, K / 4]);
    const A = F(K, I0).sub(1);
    return [
      {
        q: R`Un virus es propaga en una població de mida $K = ${K}$ i inicialment hi ha $I(0) = ${I0}$ infectats. Model logístic: $I_L' = I_L\left(1 - \frac{I_L}{${K}}\right)$. Trobeu $I_L(t)$.`,
        title: 'Model logístic',
        fields: [fld.fx('$I_L(t) =$', K + '/(1 + ' + frEx(A) + '*exp(-t))', [0, 4], { v: 't' })],
        sol: R`<p>Separable: $\frac{dI}{I(1 - I/K)} = dt$. Amb fraccions simples, $\frac{K}{I(K - I)} = \frac{1}{I} + \frac{1}{K - I}$, i integrant: $\ln\frac{I}{K - I} = t + c$. Aïllant:</p>` +
          $$(R`I_L(t) = \frac{K}{1 + Ae^{-t}},\quad I_L(0) = \frac{${K}}{1 + A} = ${I0} \Rightarrow A = ${frTeX(A)}`) + $$(R`I_L(t) = \frac{${K}}{1 + ${frTeX(A)}e^{-t}}`)
      },
      {
        q: R`Model de saturació lineal: $I_S' = ${K} - I_S$, amb el mateix $I_S(0) = ${I0}$. Trobeu $I_S(t)$.`, title: 'Model de saturació',
        fields: [fld.fx('$I_S(t) =$', K + ' - ' + (K - I0) + '*exp(-t)', [0, 4], { v: 't' })],
        sol: R`<p>Lineal: $I_S' + I_S = ${K}$. Factor integrant $e^{t}$: $(I_Se^{t})' = ${K}e^{t} \Rightarrow I_Se^{t} = ${K}e^{t} + C \Rightarrow I_S = ${K} + Ce^{-t}$. Amb $I_S(0) = ${I0}$: $C = ${I0 - K}$.</p>` + $$(R`I_S(t) = ${K} - ${K - I0}e^{-t}`)
      },
      {
        q: R`Calculeu $\displaystyle\lim_{t\to\infty} \frac{I_L(t)}{I_S(t)}$ i el temps en què $I_L$ arriba a la meitat de la població.`, title: 'Comportament a llarg termini',
        fields: [fld.num('Límit =', '1'), fld.num('$t =$', 'ln(' + frEx(A) + ')', { tol: 0.002 })],
        sol: R`<p>Tots dos tendeixen a $${K}$ (perquè $e^{-t} \to 0$), per tant el quocient tendeix a $1$.</p>` +
          $$(R`\frac{${K}}{2} = \frac{${K}}{1 + ${frTeX(A)}e^{-t}} \iff ${frTeX(A)}e^{-t} = 1 \iff t = \ln ${frTeX(A).replace(/^\\frac\{(\d+)\}\{(\d+)\}$/, '\\frac{$1}{$2}')} \approx ${fmt(Math.log(A.toNumber()), 3)}`)
      }
    ];
  }

  /* =====================================================================
     Exercicis complets
     ===================================================================== */
  const TEMPLATES = {
    separables: (rng, o) => separable(rng, o),
    lineals: (rng, o) => linear(rng, o),
    segon: (rng, o) => secondOrder(rng, o),
    models: (rng, o) => model(rng, o)
  };
  const TITLES = { separables: 'EDO de variables separables', lineals: 'EDO lineal de primer ordre', segon: 'EDO lineal de segon ordre', models: 'Problema aplicat (model)', mix: 'Equacions diferencials' };

  // Problema d'examen: 3 apartats (com 2024: lineal PVI + homogènia + no homogènia; 2025: separable + lineal PVI + 2n ordre)
  function examProblem(rng) {
    const shape = pick(rng, ['2024', '2025', '2023', '2026']);
    let pieces;
    if (shape === '2024') {
      const ch = { rootType: 'complex' };
      const seed = rng.int(1, 1e9);
      pieces = [linear(rng, { single: true, kind: pick(rng, ['overx', 'const', 'gauss']) })[0],
        secondOrder(new global.Rand.RNG(seed), Object.assign({ mode: 'homog', askRoots: false }, ch))[0],
        secondOrder(new global.Rand.RNG(seed), Object.assign({ mode: 'full', askRoots: false, forcing: 'exp' }, ch)).slice(-1)[0]];
      pieces[2].title = 'No homogènia';
    } else if (shape === '2025') {
      pieces = [separable(rng, { askGeneral: true, kind: pick(rng, ['frac', 'py', 'py2']) })[0], linear(rng, { single: true, kind: pick(rng, ['shift', 'lambda']) })[0], secondOrder(rng, { mode: 'full', askRoots: false }).slice(-1)[0]];
    } else if (shape === '2023') {
      pieces = [model(rng, { kind: pick(rng, ['growth', 'maxsize', 'decay']) })[0], linear(rng, { kind: 'lambda', ivp: false, withMu: false })[0], secondOrder(rng, { mode: 'ivp', askRoots: false }).slice(-1)[0]];
    } else {
      pieces = [separable(rng, { kind: 'diffy' })[0]].concat(model(rng, { kind: 'logistic' }).slice(0, 2));
    }
    return { pieces, shape };
  }

  function generate(rng, opts) {
    rng = rng || RNG();
    opts = opts || {};
    const t = opts.template && TEMPLATES[opts.template] ? opts.template : null;
    if (!t) return compose('', examProblem(rng).pieces, 'Problema d\'equacions diferencials (estil parcial)', { kind: 'edos' });
    return compose('', TEMPLATES[t](rng, opts), TITLES[t], { kind: 'edos' });
  }

  global.OdeEx = { generate, separable, linear, secondOrder, particular, charData, model, examProblem, TITLES, basis, homTeX, rootsTeX };
})(typeof window !== 'undefined' ? window : globalThis);
