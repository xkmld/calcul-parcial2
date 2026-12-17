/* ============================================================
   Càlcul · Parcial 2 — Exercicis guiats
   Seminari 4 (integrals), Seminari 5 (EDO) i problemes de la
   setmana 12, amb camps de resposta i solució completa.
   ============================================================ */
(function (global) {
  'use strict';
  const R = String.raw;
  const CG = global.CG, I = global.IntEx, O = global.OdeEx;
  const { $$, compose, fld } = CG;
  const rng = () => new global.Rand.RNG(777);
  const piece = (q, title, fields, sol, extra) => Object.assign({ q, title, fields, sol }, extra || {});
  const item = (num, title, pieces, opts) => Object.assign({ num, title, built: compose('', pieces, title) }, opts || {});

  /* ======================= INTEGRALS (Seminari 4) ======================= */
  const INT = [];
  INT.push(item('S4 · 1', 'Derivada d\'una integral amb límit variable', [
    piece(R`Calculeu la derivada de $f(x) = \int_2^{x^{3}} \frac{1}{2 + \sin^{2}t}\,dt$.`, "f'(x)",
      [fld.fx("$f'(x) =$", '3*x^2/(2 + sin(x^3)^2)', [0.2, 1.4], { test: { kind: 'ftc', f: '1/(2+sin(t)^2)', lo: '2', hi: 'x^3' } })],
      R`<p>TFC + regla de la cadena: $f'(x) = \frac{1}{2 + \sin^{2}(x^{3})}\cdot 3x^{2}$.</p>`),
    piece(R`Feu el mateix amb $g(x) = \int_{x^{3}}^{2} \frac{1}{2 + \sin^{2}t}\,dt$.`, "g'(x)",
      [fld.fx("$g'(x) =$", '-3*x^2/(2 + sin(x^3)^2)', [0.2, 1.4], { test: { kind: 'ftc', f: '1/(2+sin(t)^2)', lo: 'x^3', hi: '2' } })],
      R`<p>$g = -f$, per tant $g'(x) = -\frac{3x^{2}}{2 + \sin^{2}(x^{3})}$.</p>`)
  ], { note: 'Si el límit variable és a baix, canvia el signe.' }));

  INT.push(item('S4 · 2', 'Potència d\'una integral', [
    piece(R`Calculeu la derivada de $f(x) = \left(\int_0^{x^{2}} (1 + 3t^{2})\,dt\right)^{3}$ i avalueu-la a $x = 1$.`, "f'(1)",
      [fld.num("$f'(1) =$", '96')],
      R`<p>Sigui $G(u) = \int_0^u (1 + 3t^{2})dt = u + u^{3}$. Aleshores $f(x) = G(x^{2})^{3}$ i</p>` +
      $$(R`f'(x) = 3G(x^{2})^{2}\cdot G'(x^{2})\cdot 2x = 3(x^{2} + x^{6})^{2}(1 + 3x^{4})\,2x`) +
      R`<p>A $x = 1$: $3\cdot 2^{2}\cdot 4\cdot 2 = 96$. (Aquí també es podria integrar primer: $f(x) = (x^{2} + x^{6})^{3}$.)</p>`)
  ]));

  INT.push(item('S4 · 3', 'Punt crític d\'una funció integral', [
    piece(R`Demostreu que $f(x) = \int_{-4}^{x^{7}} \sin^{2}t\cos t\,dt$ té un punt crític a $x = 0$.`, 'Punt crític', [],
      R`<p>$f'(x) = \sin^{2}(x^{7})\cos(x^{7})\cdot 7x^{6}$, i $f'(0) = 0$. Per tant $x = 0$ és un punt crític.</p>`, { self: true, selfNote: 'és una demostració' })
  ]));

  INT.push(item('S4 · 4', 'Àrea entre x² i x³', [
    piece(R`Calculeu l'àrea compresa entre $f(x) = x^{2}$ i $g(x) = x^{3}$ a l'interval $[0, 1]$.`, 'Àrea',
      [fld.num('Àrea =', '1/12', { test: { kind: 'quad', f: 'x^2 - x^3', a: '0', b: '1', abs: true } })],
      R`<p>A $[0, 1]$, $x^{3} \le x^{2}$: $\int_0^1 (x^{2} - x^{3})dx = \frac13 - \frac14 = \frac{1}{12}$.</p>`)
  ]));

  const s5val = (() => { const f = x => Math.abs(x * x * x - x * x - x); const a = (1 - Math.sqrt(5)) / 2, b = (1 + Math.sqrt(5)) / 2; return CG.simpson(f, a, 0, 4000) + CG.simpson(f, 0, b, 4000); })();
  INT.push(item('S4 · 5', 'Àrea amb talls irracionals', [
    piece(R`Plantegeu (i calculeu) l'àrea de la regió limitada per $f(x) = x^{3} - x$ i $g(x) = x^{2}$ a l'interval $\left[\frac{1 - \sqrt5}{2}, \frac{1 + \sqrt5}{2}\right]$.`, 'Àrea',
      [fld.num('Àrea ≈', s5val, { tol: 0.002 })],
      R`<p>$f - g = x(x^{2} - x - 1)$ s'anul·la a $0$ i $\frac{1 \pm \sqrt5}{2}$. A l'esquerra de 0, $f \ge g$; a la dreta, $g \ge f$:</p>` +
      $$(R`\text{Àrea} = \int_{\frac{1-\sqrt5}{2}}^{0}(x^{3} - x^{2} - x)\,dx + \int_0^{\frac{1+\sqrt5}{2}}(x + x^{2} - x^{3})\,dx \approx ${s5val.toFixed(4)}`))
  ], { note: 'Al seminari n\'hi havia prou amb plantejar les integrals.' }));

  INT.push(item('S4 · 6a', 'Per parts: ∫ x eˣ', [I.byParts(rng(), { kind: 'polyexp', a: 1, p: [0, 1], definite: false })]));
  INT.push(item('S4 · 6b', 'Per parts: ∫ ln x', [I.byParts(rng(), { kind: 'polylog', n: 0, definite: false })]));
  INT.push(item('S4 · 6c', 'Per parts cíclica: ∫ eˣ sin x', [I.byParts(rng(), { kind: 'expsin', a: 1, b: 1, fn: 'sin', definite: false })]));
  INT.push(item('S4 · 7a', 'Canvi: ∫ sin⁵x cos x', [I.sinCos(rng(), { mn: [5, 1], definite: false })]));
  INT.push(item('S4 · 7b', 'Canvi: ∫ 1/(x ln x)', [
    piece(R`Calculeu $\displaystyle\int \frac{1}{x\ln x}\,dx$.`, 'Canvi de variable',
      [fld.prim(R`$\int =$`, 'ln(abs(ln(x)))', [1.3, 3], { test: { kind: 'deriv', f: '1/(x*ln(x))' } })],
      R`<p>$u = \ln x$, $du = \frac{dx}{x}$: $\int\frac{du}{u} = \ln|u| + C = \ln|\ln x| + C$.</p>`)
  ]));
  INT.push(item('S4 · 7c', 'Canvi: ∫ e²ˣ/√(eˣ+1)', [
    piece(R`Calculeu $\displaystyle\int \frac{e^{2x}}{\sqrt{e^{x} + 1}}\,dx$ (pista: $u = \sqrt{e^{x} + 1}$ o bé $u = e^{x} + 1$).`, 'Canvi de variable',
      [fld.prim(R`$\int =$`, '2/3*(exp(x)+1)^(3/2) - 2*sqrt(exp(x)+1)', [-1, 1.5], { test: { kind: 'deriv', f: 'exp(2*x)/sqrt(exp(x)+1)' } })],
      R`<p>Amb $u = e^{x} + 1$: $du = e^{x}dx$ i $e^{2x}dx = e^{x}\cdot e^{x}dx = (u - 1)\,du$.</p>` +
      $$(R`\int \frac{u - 1}{\sqrt u}\,du = \int \left(u^{1/2} - u^{-1/2}\right)du = \frac23u^{3/2} - 2u^{1/2} + C = \frac23(e^{x} + 1)^{3/2} - 2\sqrt{e^{x} + 1} + C`))
  ]));
  INT.push(item('S4 · 8a', 'Trigonomètrica: ∫ sin³x', [I.sinCos(rng(), { mn: [3, 0], definite: false })], { note: 'Potència senar: separa un sinus i passa la resta a cosinus.' }));
  INT.push(item('S4 · 8b', 'Trigonomètrica: ∫ sin⁴x', [I.evenTrig(rng(), { which: 'sin4' })], { note: 'Potència parella: angle doble.' }));

  /* ======================= EDO (Seminari 5 + setmana 12) ======================= */
  const EDO = [];
  EDO.push(item('S5 · 1', 'Ordre i comprovació d\'una solució', [
    piece(R`De quin ordre és l'EDO $y' + 2y = e^{x}$?`, 'Ordre', [fld.choice('Ordre:', [{ v: '1', label: '1' }, { v: '2', label: '2' }, { v: '0', label: 'No té ordre' }], '1')],
      R`<p>L'ordre és el de la derivada més alta que hi apareix: $1$.</p>`),
    piece(R`Demostreu que $y(x) = 2e^{-2x} + \frac{e^{x}}{3}$ és solució.`, 'Comprovació', [],
      R`<p>$y' = -4e^{-2x} + \frac{e^{x}}{3}$, i $y' + 2y = -4e^{-2x} + \frac{e^{x}}{3} + 4e^{-2x} + \frac{2e^{x}}{3} = e^{x}$. ✓</p>`, { self: true, selfNote: 'és una comprovació' })
  ]));
  EDO.push(item('S5 · 2', 'Variables separades', [Object.assign(O.separable(rng(), { kind: 'frac', a: 1, b: -1, s: -1 })[0], { q: R`Trobeu la solució general de $(1 + y) - (1 - x)\,y' = 0$.` })]));
  EDO.push(item('S5 · 3', 'Lineal de primer ordre', O.linear(rng(), { kind: 'overx', k: 2, q: 'pow', m: 1, cq: 1, ivp: false, withMu: true })));
  EDO.push(item('12.01', 'Llei de refredament de Newton', O.model(rng(), { kind: 'cooling', Ta: 20, q: 4, D: 60, t1: 20, nn: 2 })));
  EDO.push(item('12.02', 'Població que es duplica en 2 hores', O.model(rng(), { kind: 'growth', T: 2, n: 3 })));
  EDO.push(item('12.03a', 'PVI separable', [
    piece(R`Trobeu la solució de $y' = 2y$ amb $y(1) = 3e^{2}$.`, 'PVI',
      [fld.fx('$y(x) =$', '3*exp(2*x)', [0.2, 1.5], { test: { kind: 'ivp', residual: 'yp - 2*y', x0: 1, y0: 3 * Math.exp(2) } })],
      R`<p>$y = Ce^{2x}$ i $y(1) = Ce^{2} = 3e^{2} \Rightarrow C = 3$: $y = 3e^{2x}$.</p>`)
  ]));
  EDO.push(item('12.03b', 'PVI separable amb exponencials', O.separable(rng(), { kind: 'yy', g: 'expfrac', y0: 1, askGeneral: false })));
  EDO.push(item('12.03c', 'Canvi z = x + y', [
    piece(R`Trobeu la solució de $y' = (x + y)^{2}$ amb $y(0) = 1$ (fent el canvi $z = x + y$).`, 'Canvi de variable',
      [fld.fx('$y(x) =$', 'tan(x + pi/4) - x', [0.05, 0.5], { test: { kind: 'ivp', residual: 'yp - (x + y)^2', x0: 0, y0: 1 } })],
      R`<p>$z = x + y \Rightarrow z' = 1 + y' = 1 + z^{2}$, separable: $\frac{dz}{1 + z^{2}} = dx \Rightarrow \arctan z = x + C$. Amb $z(0) = 1$: $C = \frac{\pi}{4}$.</p>` +
      $$(R`z = \tan\left(x + \frac{\pi}{4}\right) \;\Rightarrow\; y = \tan\left(x + \frac{\pi}{4}\right) - x`))
  ]));
  EDO.push(item('12.03d', 'Canvi z = x² + y²', [
    piece(R`Trobeu la solució de $x^{2} + y^{2} = 2xyy'$ amb $y(1) = 1$ (feu el canvi $z = x^{2} + y^{2}$, o bé $u = y^{2}$).`, 'Canvi de variable',
      [fld.fx('$y(x) =$', 'x', [0.5, 2], { test: { kind: 'ivp', residual: 'x^2 + y^2 - 2*x*y*yp', x0: 1, y0: 1 } })],
      R`<p>Amb $u = y^{2}$, $u' = 2yy'$ i l'equació és $x^{2} + u = xu'$, és a dir, $u' - \frac{u}{x} = x$ (lineal). Factor integrant $\frac1x$: $\left(\frac ux\right)' = 1 \Rightarrow u = x^{2} + Cx$.</p>` +
      R`<p>$y(1) = 1 \Rightarrow 1 = 1 + C \Rightarrow C = 0$, per tant $y^{2} = x^{2}$ i, com que $y(1) = 1 > 0$, $y = x$.</p>`)
  ]));
  EDO.push(item('12.04a', 'Lineal: y\' + (sin x) y = sin x', [O.linear(rng(), { kind: 'lambda', pi: 0, lam: 1, ivp: false, withMu: false })[0]]));
  EDO.push(item('12.04b', 'Lineal: y\' + 2xy = 2x e^(−x²)', [O.linear(rng(), { kind: 'gauss', ri: 0, ivp: false, withMu: false })[0]]));
  EDO.push(item('12.04c', 'Lineal amb coeficients constants', [O.linear(rng(), { kind: 'const', a: 2, q: 'poly', qp: [0, 2, 1], ivp: false, withMu: false })[0]]));
  EDO.push(item('12.04d', 'Separable amb condició inicial', [
    piece(R`Resoleu $2xy'y = 3x^{2}$ amb $y(1) = 3$.`, 'PVI',
      [fld.fx('$y(x) =$', 'sqrt((3*x^2 + 15)/2)', [0.5, 2], { test: { kind: 'ivp', residual: '2*x*yp*y - 3*x^2', x0: 1, y0: 3 } })],
      R`<p>Per a $x \ne 0$: $2yy' = 3x \Rightarrow y^{2} = \frac{3x^{2}}{2} + C$. Amb $y(1) = 3$: $C = \frac{15}{2}$.</p>` + $$(R`y = \sqrt{\frac{3x^{2} + 15}{2}}`))
  ]));
  EDO.push(item('12.05a', 'Separable: y\' = y² cos x sin³x', [
    piece(R`Resoleu $y' = y^{2}\cos x\sin^{3}x$.`, 'Solució general',
      [fld.ode('$y(x) =$', 'yp - y^2*cos(x)*sin(x)^3', 1, [0.3, 1.2], { answer: '-4/(sin(x)^4 + C)' })],
      R`<p>$\frac{dy}{y^{2}} = \sin^{3}x\cos x\,dx \Rightarrow -\frac{1}{y} = \frac{\sin^{4}x}{4} + c \Rightarrow y = -\frac{4}{\sin^{4}x + C}$ (i la solució $y = 0$).</p>`)
  ]));
  EDO.push(item('12.05b', 'Lineal: y\' − y/x = x eˣ', O.linear(rng(), { kind: 'overx', k: -1, q: 'xexp', ivp: false, withMu: true })));
  EDO.push(item('12.05d', 'Separable amb fraccions simples', [
    piece(R`Resoleu $y' = (y^{2} - 1)\,x$.`, 'Solució general',
      [fld.ode('$y(x) =$', 'yp - (y^2 - 1)*x', 1, [0.2, 0.8], { answer: '(1 + C*exp(x^2))/(1 - C*exp(x^2))' })],
      R`<p>$\frac{dy}{y^{2} - 1} = x\,dx$ i $\frac{1}{y^{2} - 1} = \frac12\left(\frac{1}{y - 1} - \frac{1}{y + 1}\right)$:</p>` +
      $$(R`\frac12\ln\left|\frac{y - 1}{y + 1}\right| = \frac{x^{2}}{2} + c \;\Rightarrow\; \frac{y - 1}{y + 1} = Ce^{x^{2}} \;\Rightarrow\; y = \frac{1 + Ce^{x^{2}}}{1 - Ce^{x^{2}}}`) +
      R`<p>(i les solucions constants $y = \pm 1$).</p>`)
  ]));
  EDO.push(item('12.06', 'Evaporació d\'una gota', O.model(rng(), { kind: 'drop', r0: 3, r1: 2 })));
  EDO.push(item('2n ordre', 'Els tres casos del polinomi característic', [
    O.secondOrder(rng(), { mode: 'homog', askRoots: false, rootType: 'real', r: [2, -3] })[0],
    O.secondOrder(rng(), { mode: 'homog', askRoots: false, rootType: 'double', r: [3] })[0],
    O.secondOrder(rng(), { mode: 'homog', askRoots: false, rootType: 'complex', al: -1, be: 2 })[0]
  ], { note: 'Arrels reals diferents → exponencials; doble → multiplica per x; complexes α ± βi → e^(αx)(cos βx, sin βx).' }));
  EDO.push(item('Ressonància', 'Coeficients indeterminats amb ressonància', [
    O.secondOrder(rng(), { mode: 'full', askRoots: false, rootType: 'real', r: [1, 2], forcing: 'expres', m: 1, k: 3 }).slice(1, 2)[0],
    O.secondOrder(rng(), { mode: 'full', askRoots: false, rootType: 'complex', al: 0, be: 2, forcing: 'trig', fn: 'cos', k: 4, res: true }).slice(1, 2)[0]
  ], { note: 'Si el terme de la dreta ja és solució de l\'homogènia, multiplica la proposta per x (o per x² si l\'arrel és doble).' }));

  global.Dossier = { integrals: INT, edos: EDO };
})(typeof window !== 'undefined' ? window : globalThis);
