/* ============================================================
   Càlcul · Parcial 2 — Exàmens d'anys anteriors
   Enunciats originals; les solucions surten dels mateixos
   motors del generador (amb els paràmetres de l'examen).
   ============================================================ */
(function (global) {
  'use strict';
  const R = String.raw;
  const CG = global.CG, I = global.IntEx, O = global.OdeEx;
  const { $$, compose, fld } = CG;
  const rng = () => new global.Rand.RNG(12345);
  const piece = (q, title, fields, sol, extra) => Object.assign({ q, title, fields, sol }, extra || {});
  const ex = (pieces, pts, title, intro) => Object.assign(compose(intro || '', pieces, title), { pts, title });
  const mcq = (q, options, answer, sol) => ({ q, options, answer, sol });
  const EXAMS = [];

  /* ======================= 2025/26 (versió 1) ======================= */
  const p26a = I.rational(rng(), { factors: [{ kind: 'lin', a: 0, k: 1 }, { kind: 'quad', p: 0, q: 1 }], N: [2, 5, 3] });
  p26a[0].q = R`Trobeu constants $A, B, C$ que compleixin $\frac{3x^{2} + 5x + 2}{x(x^{2} + 1)} = \frac{A}{x} + \frac{Bx + C}{x^{2} + 1}$.`;
  EXAMS.push({
    id: '2026', course: '2025/26 · v1', date: 'Segon parcial · versió 1 · format nou: test + problemes',
    note: 'Des d\'aquest curs el parcial té un <strong>test de 5 preguntes</strong> (4 punts: +0,8 si l\'encertes, −0,2 si falles) i <strong>dos problemes de 3 punts</strong>.',
    mcq: [
      mcq(R`Sigui $k < 0$. Considerem l'equació diferencial $P'(t) = kP(t)$ amb la condició inicial $P(0) = A$. Determineu el temps $t$ en el qual la solució pren el valor $P(t) = \frac{A}{4}$.`,
        ['$t = -\\ln(4)/k$', '$t = -\\ln(4A)/k$', '$t = -\\ln(A)/k$', 'Cap opció és correcta', '$t = -\\ln(k)/4$'], 0,
        R`<p>$P(t) = Ae^{kt}$; $\frac{A}{4} = Ae^{kt} \Rightarrow kt = -\ln 4 \Rightarrow t = -\frac{\ln 4}{k}$.</p>`),
      mcq(R`Considereu les funcions $f(x) = x^{3} - 4x$ i $g(x) = x$. L'àrea total compresa entre les gràfiques de $f$ i $g$ és:`,
        ['$\\frac{25}{2}$', '$\\frac{25}{4}$', '$\\frac{25}{8}$', '$-\\frac{25}{4}$', 'Cap opció és correcta'], 0,
        R`<p>Talls: $x^{3} - 5x = 0 \Rightarrow x = 0, \pm\sqrt5$. Per simetria: $\text{Àrea} = 2\int_0^{\sqrt5}(5x - x^{3})dx = 2\left(\frac{25}{2} - \frac{25}{4}\right) = \frac{25}{2}$.</p>`),
      mcq(R`Suposem que l'equació $y'' + by' + cy = 0$ té per solucions $e^{x}$ i $xe^{x}$. Aleshores l'equació és:`,
        ["$y'' - 2y' + y = 0$", "$y'' + y' - 2y = 0$", "$y'' - y = 0$", "$y'' + y = 0$", 'Cap opció és correcta'], 0,
        R`<p>$xe^{x}$ indica arrel doble $r = 1$: $(r - 1)^{2} = r^{2} - 2r + 1$, és a dir $y'' - 2y' + y = 0$.</p>`),
      mcq(R`Sigui $F(x) = \sqrt{\int_0^{x^{2}} te^{t}\,dt}$. El valor de $F'(1)$ és:`,
        ['$e$', '$2e$', '$\\frac{1}{e}$', '$e^{2}$', 'Cap opció és correcta'], 0,
        R`<p>Amb $G(u) = \int_0^u te^{t}dt$: $F'(x) = \frac{G'(x^{2})\cdot 2x}{2\sqrt{G(x^{2})}} = \frac{x^{3}e^{x^{2}}}{\sqrt{G(x^{2})}}$. Com que $G(1) = [(t - 1)e^{t}]_0^1 = 1$, $F'(1) = e$.</p>`),
      mcq(R`Per a l'equació diferencial $y'' + 4y = x^{3}\cos(2x)$, quina és la forma correcta d'una solució particular pel mètode dels coeficients indeterminats?`,
        ['$(Ax^{3} + Bx^{2} + Cx)\\cos(2x) + (Ex^{3} + Fx^{2} + Gx)\\sin(2x)$', '$x\\left[(Ax^{3} + Bx^{2} + Cx)\\cos(2x) + (Ex^{3} + Fx^{2} + Gx)\\sin(2x)\\right]$', '$(Ax^{3} + Bx^{2} + Cx + D)\\cos(2x)$', '$x^{2}\\left[(Ax^{3} + Bx^{2} + Cx)\\cos(2x) + (Ex^{3} + Fx^{2} + Gx)\\sin(2x)\\right]$', 'Cap opció és correcta'], 1,
        R`<p>$r = \pm 2i$ són arrels: ressonància, cal multiplicar per $x$. La correcció oficial donava la (b). <strong>Rigorosament</strong>, els polinomis haurien de ser complets ($Ax^{3} + Bx^{2} + Cx + D$ i $Ex^{3} + \cdots + H$); la (b) és l'única que té l'estructura correcta (factor $x$, cosinus i sinus).</p>`)
    ],
    exercises: [
      ex(p26a.concat([I.sinCos(rng(), { mn: [3, 4], definite: false }), I.areaParam(rng(), { p: 0, g: 1 })]), 3, 'Problema 1 · Integrals'),
      ex([
        piece(R`Proveu que el canvi $\frac{1}{v} = y - 2$ transforma l'EDO $y' = (y - 1)(y - 2)$ en $v' = -v - 1$.`, 'Canvi de variable', [],
          R`<p>$y = 2 + v^{-1} \Rightarrow y' = -\frac{v'}{v^{2}}$. Substituint: $-\frac{v'}{v^{2}} = \left(1 + \frac1v\right)\frac1v = \frac{v + 1}{v^{2}}$, i multiplicant per $-v^{2}$: $v' = -v - 1$.</p>`, { self: true, selfNote: 'és una demostració' }),
        Object.assign(O.separable(rng(), { kind: 'diffy', a: 1, b: -1, y0: 2 })[0], { q: R`Trobeu la solució de l'EDO $y' = (y - 1)(y + 1)$ amb $y(0) = 2$.` })
      ].concat(O.model(rng(), { kind: 'logistic', K: 100, I0: 10 })), 3, 'Problema 2 · Equacions diferencials')
    ]
  });

  /* ======================= 2025/26 (versió 2) =======================
     Mateix test que la versió 1; problemes amb altres dades. */
  const N = global.NouEx;
  const p26v2a = N.rationalX(rng(), { q: 4, kx: 1, N: [3, -1, 2] });
  p26v2a[0].q = R`Trobeu constants $A, B, C$ que compleixin $\frac{2x^{2} - x + 3}{x(x^{2} + 4)} = \frac{A}{x} + \frac{Bx + C}{x^{2} + 4}$.`;
  p26v2a[1].q = R`Calculeu $\displaystyle\int \frac{2x^{2} - x + 3}{x(x^{2} + 4)}\,dx$. <span class="muted">(A l'enunciat original el denominador d'aquest apartat posa $x^{2}(x^{2} + 4)$: és una errada, la integral que es demana és la de la descomposició anterior.)</span>`;
  EXAMS.push({
    id: '2026v2', course: '2025/26 · v2', date: 'Segon parcial · versió 2 (mateix test que la versió 1)',
    note: 'El test és idèntic al de la versió 1 (mira-hi les preguntes). Els problemes canvien les dades: atenció a l\'apartat 2(a)(ii), on la condició inicial és un <strong>equilibri</strong> i la solució és constant.',
    exercises: [
      ex(p26v2a.concat([I.sinCos(rng(), { mn: [4, 3], definite: false }), N.areaParam2(rng(), { a: 2, c: 2 })]), 3, 'Problema 1 · Integrals'),
      ex(N.canviV(rng(), { b: 3, d: 5, sameEq: true, y0: 3 }).concat(N.logRate(rng(), { ctx: 'rumor', K: 500, I0: 20, r: 0.3 })), 3, 'Problema 2 · Equacions diferencials')
    ]
  });

  /* ======================= Recuperació 03/02/2026 (part del 2n parcial) ======================= */
  const recP1d = (fTeX, quotTeX, lo, alpha, G, Gt, lead) => piece(
    R`Considerem $f(x) = ${fTeX}$ i $F(t) = \displaystyle\int_{${lo}}^{t} f(x)\,dx$. Per a quins valors de $\alpha$ el límit $\displaystyle\lim_{t\to\infty}\frac{F(t)}{t^{\alpha}}$ és finit? Escriu el valor mínim de $\alpha$.`,
    'Creixement d\'una integral',
    [fld.num('$\\alpha_{\\min} =$', String(alpha))],
    R`<p>Fem la divisió: $f(x) = ${quotTeX}$. Una primitiva és $G(x) = ${G}$, i $F(t) = G(t) - G(${lo})$:</p>` +
      $$(R`F(t) = ${Gt}`) +
      R`<p>El terme dominant quan $t \to \infty$ és $${lead}$ (els logaritmes i les potències més baixes són menyspreables). Per tant $\frac{F(t)}{t^{\alpha}}$ té límit finit si i només si $\alpha \ge ${alpha}$ (val $-\frac12$ si $\alpha = ${alpha}$ i $0$ si $\alpha > ${alpha}$; si $\alpha < ${alpha}$ tendeix a $-\infty$).</p>`);
  EXAMS.push({
    id: 'rec2026', course: 'Recu 2025/26', date: 'Recuperació 03/02/2026 · només la part del 2n parcial (versions A i B)',
    note: 'La recuperació tenia 5 preguntes de test (les dues primeres, de continuïtat i Taylor, són del 1r parcial i no surten aquí) i 2 problemes. El problema 1 és d\'estudi de funcions (1r parcial) excepte l\'apartat (d). A les solucions oficials, la lineal es resol per <strong>variació de constants</strong>.',
    mcq: [
      mcq(R`Quants zeros té la funció $F(x) = \int_0^{x^{2}} \ln(1 + t^{4})\,dt$?`,
        ['$1$', '$2$', '$3$', '$0$', 'Cap opció és correcta.'], 0,
        R`<p>$F(0) = 0$. Pel TFC, $F'(x) = 2x\ln(1 + x^{8})$, que és negativa per a $x < 0$ i positiva per a $x > 0$: $F$ decreix fins a $0$ i després creix, així que $F(x) > 0$ si $x \ne 0$. Només hi ha <strong>un</strong> zero.</p>`),
      mcq(R`Sigui $F(x)$ una primitiva de $\dfrac{x + 2}{(x - 1)(x + 3)^{2}}$. El límit $\displaystyle\lim_{x\to+\infty} F(x)$:`,
        ['és finit', 'és $\\infty$', 'és $-\\infty$', 'no existeix', 'Cap opció és correcta.'], 0,
        R`<p>$f = \frac{A}{x - 1} + \frac{B}{x + 3} + \frac{C}{(x + 3)^{2}}$ i $F = A\ln|x - 1| + B\ln|x + 3| - \frac{C}{x + 3} + K$. El coeficient de $x^{2}$ a $A(x + 3)^{2} + B(x - 1)(x + 3) + C(x - 1) = x + 2$ dona $A + B = 0$, així que $F = A\ln\left|\frac{x - 1}{x + 3}\right| - \frac{C}{x + 3} + K \to K$: <strong>és finit</strong>.</p>`),
      mcq(R`Sigui $N > 1$ i $y(t)$ la solució de l'equació diferencial $y' = y\,(N - y)$, $y(0) = 1$. Si $t_0$ és el punt on $y'$ assoleix el seu màxim, quant val $y(t_0)$?`,
        ['$\\frac{N}{2}$', '$N$', '$2N$', '$\\sqrt{N}$', 'Cap opció és correcta.'], 0,
        R`<p>Derivant l'EDO: $y'' = y'(N - y) - y'y = y'(N - 2y)$. Al màxim de $y'$, $y''(t_0) = 0$ amb $y'(t_0) > 0$, per tant $y(t_0) = \frac{N}{2}$.</p>`)
    ],
    exercises: [
      ex([recP1d(R`\frac{x^{3} + 2x^{2} + 3x + 2}{x^{2} + 1}`, R`x + 2 + \frac{2x}{x^{2} + 1}`, 't^{2}', 4,
        R`\frac{x^{2}}{2} + 2x + \ln(x^{2} + 1)`, R`\frac{t^{2}}{2} + 2t + \ln(t^{2} + 1) - \frac{t^{4}}{2} - 2t^{2} - \ln(t^{4} + 1)`, R`-\frac{t^{4}}{2}`)], 'part de 3', 'Problema 1 (d) · versió A'),
      ex([recP1d(R`\frac{x^{3} - x^{2} + 3x - 1}{x^{2} + 1}`, R`x - 1 + \frac{2x}{x^{2} + 1}`, 't^{3}', 6,
        R`\frac{x^{2}}{2} - x + \ln(x^{2} + 1)`, R`\frac{t^{2}}{2} - t + \ln(t^{2} + 1) - \frac{t^{6}}{2} + t^{3} - \ln(t^{6} + 1)`, R`-\frac{t^{6}}{2}`)], 'part de 3', 'Problema 1 (d) · versió B'),
      (() => { const d = N.doubleRoot(rng(), { k: 2, v0: -1 }); const c = N.intCond(rng(), { exp: 0, m: 2, A: 1, k: 2, c: 1 }); return ex([d.piece, c.general, c.cond], 3, 'Problema 2 · versió A'); })(),
      (() => { const d = N.doubleRoot(rng(), { k: 3, v0: -2 }); const c = N.intCond(rng(), { exp: 0, m: 2, A: 1, k: 3, c: 1 }); return ex([d.piece, c.general, c.cond], 3, 'Problema 2 · versió B'); })()
    ]
  });

  /* ======================= 2024/25 ======================= */
  EXAMS.push({
    id: '2025', course: '2024/25', date: 'Segon parcial (enunciats dels exercicis 2 i 3)',
    note: 'Només tenim l\'enunciat i la solució oficial dels exercicis 2 i 3.',
    exercises: [
      ex([
        piece(R`Trobeu la solució general de l'EDO $(\sin x)(\sin y) + (\cos y)\,y' = 0$.`, 'Variables separables',
          [fld.ode('$y(x) =$', 'sin(x)*sin(y) + cos(y)*yp', 1, [0.3, 1.2], { answer: 'arcsin(C*exp(cos(x)))' })],
          R`<p>Separem: $\frac{\cos y}{\sin y}\,y' = -\sin x$. Integrant: $\ln|\sin y| = \cos x + c$, és a dir $|\sin y| = Ce^{\cos x}$, o bé, en forma explícita, $y = \arcsin\left(Ce^{\cos x}\right)$.</p><p class="muted">A l'examen n'hi havia prou amb la forma implícita. Al camp escriu-la explícita: <code>arcsin(C e^(cos x))</code>.</p>`),
        O.linear(rng(), { kind: 'shift', c: 100, k: 1, y0: 10, single: true })[0],
        O.secondOrder(rng(), { mode: 'full', askRoots: false, rootType: 'real', r: [3, 4], forcing: 'exp', m: 2, k: 4 }).slice(-1)[0]
      ], 4, 'Exercici 2 · EDO'),
      ex([
        I.rational(rng(), { factors: [{ kind: 'lin', a: 1, k: 1 }, { kind: 'lin', a: -1, k: 2 }], N: [0, 0, 1], twoParts: false })[0],
        I.volume(rng(), { axis: 'ox', kind: 'xexp', c: 1 })
      ], 3, 'Exercici 3 · Integrals')
    ]
  });

  /* ======================= 2023/24 (juny 2024) ======================= */
  EXAMS.push({
    id: '2024', course: '2023/24', date: 'Juny 2024 · 3 exercicis (3+3+4 punts)',
    exercises: [
      ex([
        I.ftc(rng(), { fun: I.FTC_FUNS[0](2), variant: 'upper', n: 3, c: 0, name: 'H' }),
        I.sinCos(rng(), { mn: [3, 3], definite: true, area: true }),
        I.rational(rng(), { factors: [{ kind: 'lin', a: 3, k: 1 }, { kind: 'quad', p: 0, q: 4 }], N: [0, 1], twoParts: false })[0]
      ], '3+3+4', 'Exercici 1'),
      ex([
        I.chain(rng(), { inner: 'ln', outer: 'sqrt', b: 1, definite: true }),
        I.volume(rng(), { axis: 'oy', kind: 'sin', a: 3 }),
        O.model(rng(), { kind: 'maxsize', M: 10, d: [5, 3] })[0]
      ], '3+3+4', 'Exercici 2'),
      ex([
        O.linear(rng(), { kind: 'overx', k: 1, q: 'gauss', c: -2, y0: 2, single: true })[0],
        O.secondOrder(rng(), { mode: 'homog', askRoots: false, rootType: 'complex', al: 2, be: 3 })[0],
        O.secondOrder(rng(), { mode: 'full', askRoots: false, rootType: 'complex', al: 2, be: 3, forcing: 'exp', m: 1, k: 4 }).slice(-1)[0]
      ], '3+3+4', 'Exercici 3')
    ]
  });

  /* ======================= Recuperació juny 2024 ======================= */
  EXAMS.push({
    id: 'recu2024', course: 'Recu 2024', date: 'Recuperació juny 2024 (només la part del 2n parcial)',
    note: 'La recuperació també tenia límits i estudi de funcions (primer parcial), que aquí no surten.',
    exercises: [
      ex([I.rational(rng(), { factors: [{ kind: 'lin', a: 1, k: 1 }, { kind: 'quad', p: 0, q: 1 }], N: [1, 1], twoParts: false })[0]], 5, 'Exercici 3 (ii) · Integral racional'),
      ex(O.model(rng(), { kind: 'particle', X0: 100, V0: -10 }).concat([
        Object.assign(O.linear(rng(), { kind: 'const', a: 1, q: 'poly', qp: [0, 0, 0, 1], ivp: false, withMu: false })[0], { q: R`Resoleu l'equació $y' + y = x^{3}$.` })
      ]), 10, 'Exercici 4 · EDO')
    ]
  });

  /* ======================= 2022/23 (juny 2023) ======================= */
  EXAMS.push({
    id: '2023', course: '2022/23', date: 'Juny 2023 · 2 exercicis (3+3+4 punts)',
    exercises: [
      ex([
        piece(R`Calculeu la derivada de la funció $F(x) = \int_{-x}^{e^{x}} \frac{\sin t}{t}\,dt$.`, 'Teorema fonamental',
          [fld.fx("$F'(x) =$", 'sin(exp(x)) + sin(x)/x', [0.3, 1.5], { test: { kind: 'ftc', f: 'sin(t)/t', lo: '-x', hi: 'exp(x)' } })],
          R`<p>Amb $f(t) = \frac{\sin t}{t}$, $F'(x) = f(e^{x})\cdot e^{x} - f(-x)\cdot(-1)$:</p>` +
          $$(R`F'(x) = \frac{\sin(e^{x})}{e^{x}}e^{x} + \frac{\sin(-x)}{-x} = \sin(e^{x}) + \frac{\sin x}{x}`)),
        I.rational(rng(), { factors: [{ kind: 'lin', a: 1, k: 1 }, { kind: 'quad', p: 1, q: 2 }], N: [1], twoParts: false })[0],
        I.areaExp(rng(), { r1: 1, L: 1 })
      ], '3+3+4', 'Exercici 1'),
      ex([
        O.model(rng(), { kind: 'growth', T: 2, n: 3 })[0],
        Object.assign(O.linear(rng(), { kind: 'lambda', pi: 4, lam: -1, ivp: false, withMu: false })[0], { q: R`Trobeu totes les solucions de l'equació diferencial $y' - \cos(2x)\,y = \cos(2x)$.` }),
        Object.assign(O.secondOrder(rng(), { mode: 'ivp', askRoots: false, rootType: 'complex', al: 2, be: 3, forcing: 'exp', m: -1, k: 1, y0: 1, v0: 0 }).slice(-1)[0],
          { q: R`Trobeu la solució de $y'' - 4y' + 13y = e^{-x}$ que compleix $y(0) = 1$, $y'(0) = 0$. Indicació: busqueu una solució particular de la forma $y = Ae^{-x}$.` })
      ], '3+3+4', 'Exercici 2')
    ]
  });

  /* ======================= 2017/18 (juny 2018) ======================= */
  EXAMS.push({
    id: '2018', course: '2017/18', date: '21 de juny de 2018 · test + 4 problemes',
    mcq: [
      mcq(R`Per calcular la primitiva de $f(x) = \frac{1}{(x^{2} - 1)(x - 1)}$ es descompon la funció $f$ en fraccions simples de la manera:`,
        ['$f(x) = \\frac{A}{x - 1} + \\frac{B}{(x - 1)^{2}} + \\frac{C}{x + 1}$', '$f(x) = \\frac{A}{x - 1} + \\frac{B}{x + 1} + \\frac{C}{(x + 1)^{2}}$', '$f(x) = \\frac{Ax + B}{x^{2} - 1} + \\frac{C}{x - 1}$', '$f(x) = \\frac{A}{x + 1} + \\frac{Bx + C}{(x + 1)^{2}}$'], 0,
        R`<p>$(x^{2} - 1)(x - 1) = (x - 1)^{2}(x + 1)$: arrel doble $1$ i simple $-1$.</p>`),
      mcq(R`La derivada de la funció $f(x) = \int_1^{x} e^{t^{2}}\,dt$ en el punt $x = 2$ és:`, ['$e^{4}$', '$2e^{4}$', '$\\frac{1}{3}e^{8}$', '$0$'], 0, R`<p>TFC: $f'(x) = e^{x^{2}}$, $f'(2) = e^{4}$.</p>`),
      mcq(R`Una manera de resoldre $\int \sin^{19}x\cos^{21}x\,dx$ és fer un canvi de variable que la converteix en:`,
        ['$\\int -(1 - t^{2})^{9}t^{21}\\,dt$', '$\\int (1 - t^{2})^{18}t^{21}\\,dt$', '$\\int (1 - t^{2})^{9}t^{21}\\,dt$', '$\\int (1 - t)^{18}(1 + t)^{21}\\,dt$'], 0,
        R`<p>$\sin^{19}x = (1 - \cos^{2}x)^{9}\sin x$ i $t = \cos x$, $dt = -\sin x\,dx$.</p>`),
      mcq(R`Una solució particular de $y'' + y = 6e^{x}$ és:`, ['$y = 3e^{x}$', '$y = e^{x}$', '$y = \\cos x$', 'No en té'], 0, R`<p>$y = Ae^{x}$: $2A = 6$, $A = 3$.</p>`),
      mcq(R`La solució general de $y' = \frac{x}{y}$ és:`, ['$y = \\pm\\sqrt{x^{2} + C}$', '$y = \\pm\\sqrt{Cx^{2} + 1}$', '$y = C\\sqrt{x^{2} + 1}$', '$y = Cx\\sqrt{x + 1}$'], 0, R`<p>$y\,dy = x\,dx \Rightarrow y^{2} = x^{2} + C$.</p>`)
    ],
    exercises: [
      ex([I.rational(rng(), { factors: [{ kind: 'lin', a: 4, k: 1 }, { kind: 'lin', a: -3, k: 2 }], N: [2, 4, 5], twoParts: false })[0]], 2, 'Problema 1'),
      ex([I.chain(rng(), { inner: 'ln', outer: 'sqrt', b: 0, definite: false })], 1.5, 'Problema 2'),
      ex([O.secondOrder(rng(), { mode: 'full', askRoots: false, rootType: 'complex', al: 2, be: 3, forcing: 'exp', m: 1, k: 4 }).slice(-1)[0]], 2, 'Problema 3'),
      ex([Object.assign(O.linear(rng(), { kind: 'overx', k: 1, q: 'gauss', c: -1, ivp: false, withMu: false })[0], { title: 'Lineal de primer ordre' })], 1.5, 'Problema 4')
    ]
  });

  /* ======================= Gener 2018 (un altre grau) ======================= */
  EXAMS.push({
    id: '2018se', course: 'Gener 2018', date: 'Gener 2018 · un altre grau',
    note: 'Parcial d\'un altre grau amb el mateix temari d\'integrals i EDO; s\'han deixat fora el límit i el Taylor.',
    exercises: [
      ex([
        I.byParts(rng(), { kind: 'atan', which: 'xatan', definite: false }),
        piece(R`Calculeu l'àrea de la regió limitada per les corbes $f(x) = \frac{1}{1 + x^{2}}$ i $g(x) = \frac{1}{2}x^{2}$.`, 'Àrea entre corbes',
          [fld.num('Àrea =', 'pi/2 - 1/3', { test: { kind: 'quad', f: '1/(1+x^2) - x^2/2', a: '-1', b: '1', abs: true } })],
          R`<p>Talls: $\frac{1}{1 + x^{2}} = \frac{x^{2}}{2} \iff x^{4} + x^{2} - 2 = 0 \iff (x^{2} + 2)(x^{2} - 1) = 0 \iff x = \pm 1$. A $[-1, 1]$, $f \ge g$:</p>` +
          $$(R`\text{Àrea} = \int_{-1}^{1}\left(\frac{1}{1 + x^{2}} - \frac{x^{2}}{2}\right)dx = \Big[\arctan x - \frac{x^{3}}{6}\Big]_{-1}^{1} = \frac{\pi}{2} - \frac{1}{3}`))
      ], 2, 'Exercici 1'),
      ex([piece(R`Solucioneu l'equació diferencial $(x^{2} - 1)\,y' = 3xy$.`, 'Variables separables',
        [fld.ode('$y(x) =$', '(x^2-1)*yp - 3*x*y', 1, [1.2, 2.5], { answer: 'C*(x^2-1)^(3/2)' })],
        R`<p>$\frac{dy}{y} = \frac{3x}{x^{2} - 1}dx \Rightarrow \ln|y| = \frac32\ln|x^{2} - 1| + c \Rightarrow y = C|x^{2} - 1|^{3/2}$.</p>`)], 2, 'Exercici 4')
    ]
  });

  global.PastExams = { list: EXAMS };
})(typeof window !== 'undefined' ? window : globalThis);
