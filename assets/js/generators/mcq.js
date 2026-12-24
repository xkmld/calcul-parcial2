/* ============================================================
   Càlcul · Parcial 2 — Preguntes de test (format 2025/26)
   5 preguntes, 5 opcions, +0,8 encert / −0,2 error / 0 en blanc.
   Models extrets dels tests reals (2018, 2021, 2025/26).
   ============================================================ */
(function (global) {
  'use strict';
  const R = String.raw;
  const F = global.F;
  const CG = global.CG;
  const { frTeX, coefTeX, term, sumTeX, P, $$ } = CG;
  const pick = (rng, arr) => arr[rng.int(0, arr.length - 1)];
  const NONE = 'Cap de les anteriors és correcta';
  const m$ = s => '$' + s + '$';

  // Construeix la pregunta: barreja opcions, afegeix «Cap…» al final i,
  // de tant en tant, treu la correcta perquè la bona sigui «Cap…».
  const tidy = s => String(s).replace(/([a-z])\^\{1\}/g, '$1').replace(/\(1x\)/g, '(x)').replace(/([{(\s=-])1x/g, '$1x');
  function build(rng, topic, q, correct, wrongs, sol, o) {
    o = o || {};
    q = tidy(q); sol = tidy(sol); correct = tidy(correct); wrongs = wrongs.map(tidy);
    const uniq = [];
    [correct].concat(wrongs).forEach(x => { if (!uniq.includes(x)) uniq.push(x); });
    let opts = [uniq[0]].concat(rng.shuffle(uniq.slice(1)).slice(0, 3));
    let answer;
    const noneCorrect = !o.noNone && rng.chance(0.12);
    if (noneCorrect) {
      const extra = rng.shuffle(uniq.slice(1)).find(x => !opts.includes(x));
      opts = opts.slice(1).concat(extra ? [extra] : []);
      opts = rng.shuffle(opts);
      answer = opts.length;
    } else {
      opts = rng.shuffle(opts);
      answer = opts.indexOf(correct);
    }
    opts.push(NONE);
    const pre = noneCorrect ? R`<p><strong>Atenció:</strong> la resposta correcta, $${correct.replace(/^\$|\$$/g, '')}$, no és entre les opcions, així que la bona és «${NONE}».</p>` : '';
    // solV: explicació ampliada per a pantalla (sol és canònic: entra a l'empremta dels codis)
    return Object.assign({ topic, q, options: opts, answer, sol: pre + sol }, o.solV ? { solV: pre + tidy(o.solV) } : {});
  }

  const T = {};

  T.decay = rng => {
    const n = pick(rng, [2, 3, 4, 5, 10]);
    const q = R`Sigui $k < 0$. Considerem l'equació diferencial $P'(t) = kP(t)$ amb la condició inicial $P(0) = A$. En quin temps $t$ la solució pren el valor $P(t) = \frac{A}{${n}}$?`;
    return build(rng, 'EDO', q, m$(R`t = -\frac{\ln ${n}}{k}`), [m$(R`t = -\frac{\ln(${n}A)}{k}`), m$(R`t = -\frac{\ln A}{k}`), m$(R`t = -\frac{\ln k}{${n}}`), m$(R`t = \frac{\ln ${n}}{k}`), m$(R`t = -${n}k`)],
      R`<p>$P(t) = Ae^{kt}$. Llavors $\frac{A}{${n}} = Ae^{kt} \Rightarrow kt = \ln\frac{1}{${n}} = -\ln ${n} \Rightarrow t = -\frac{\ln ${n}}{k}$ (positiu perquè $k < 0$).</p>`);
  };

  T.areaCubic = rng => {
    const mm = pick(rng, [2, 3]);
    const d = pick(rng, [1, 2, -1, 0].filter(v => mm * mm - v > 0));
    const c = mm * mm - d;
    const A = F(mm ** 4, 2);
    const g = d === 0 ? '0' : d === 1 ? 'x' : d === -1 ? '-x' : d + 'x';
    const q = R`Considereu les funcions $f(x) = x^{3} - ${c}x$ i $g(x) = ${g}$. L'àrea total compresa entre les gràfiques de $f$ i $g$ és:`;
    return build(rng, 'Àrees', q, m$(frTeX(A)), [m$(frTeX(A.div(2))), m$(frTeX(A.div(4))), m$(frTeX(A.div(2).neg())), m$('0'), m$(frTeX(A.mul(2)))],
      R`<p>$f - g = x^{3} - ${mm * mm}x = x(x - ${mm})(x + ${mm})$: talls a $x = 0, \pm ${mm}$. Per simetria (funció senar):</p>` +
      R`$$\text{Àrea} = 2\int_0^{${mm}} (${mm * mm}x - x^{3})\,dx = 2\left(\frac{${mm * mm}\cdot ${mm * mm}}{2} - \frac{${mm ** 4}}{4}\right) = ${frTeX(A)}$$` +
      R`<p class="muted">Si integres directament de $-${mm}$ a $${mm}$ surt $0$: les dues parts es cancel·len.</p>`);
  };

  T.odeFromSol = rng => {
    const kind = pick(rng, ['double', 'real', 'trig', 'complex']);
    let sols, b, c;
    if (kind === 'double') { const a = rng.nonZero(-2, 2); sols = [R`e^{${coefTeX(F(a))}x}`, R`xe^{${coefTeX(F(a))}x}`]; b = -2 * a; c = a * a; }
    else if (kind === 'real') { let a, bb; do { a = rng.int(-2, 2); bb = rng.int(-2, 3); } while (a >= bb); sols = [a === 0 ? '1' : R`e^{${coefTeX(F(a))}x}`, bb === 0 ? '1' : R`e^{${coefTeX(F(bb))}x}`]; b = -(a + bb); c = a * bb; }
    else if (kind === 'trig') { const w = rng.int(1, 3); const arg = (w === 1 ? '' : w) + 'x'; sols = [R`\cos(${arg})`, R`\sin(${arg})`]; b = 0; c = w * w; }
    else { const a = rng.nonZero(-1, 1), w = rng.int(1, 2); const arg = (w === 1 ? '' : w) + 'x'; sols = [R`e^{${coefTeX(F(a))}x}\cos(${arg})`, R`e^{${coefTeX(F(a))}x}\sin(${arg})`]; b = -2 * a; c = a * a + w * w; }
    const eq = (bb, cc) => m$(sumTeX([term(1, "y''"), term(bb, "y'"), term(cc, 'y')]) + ' = 0');
    const wrongs = [eq(-b, c), eq(b, -c), eq(0, -c || -1), eq(c, b || 1), eq(-b, -c), eq(b === 0 ? 1 : 0, c)].filter(x => x !== eq(b, c));
    const q = R`Suposem que l'equació $y'' + by' + cy = 0$ té per solucions $${sols[0]}$ i $${sols[1]}$. Aleshores l'equació és:`;
    const why = kind === 'double' ? R`$${sols[1]}$ indica arrel doble $r = ${-b / 2}$: $(r - (${-b / 2}))^{2} = ${sumTeX([term(1, 'r^{2}'), term(b, 'r'), term(c, '')])}$`
      : kind === 'real' ? R`les arrels del polinomi característic són els exponents: $(r - r_1)(r - r_2) = ${sumTeX([term(1, 'r^{2}'), term(b, 'r'), term(c, '')])}$`
        : R`les arrels són $\alpha \pm \beta i$, i $(r - \alpha)^{2} + \beta^{2} = ${sumTeX([term(1, 'r^{2}'), term(b, 'r'), term(c, '')])}$`;
    return build(rng, 'EDO 2n ordre', q, eq(b, c), wrongs, R`<p>Reconstruïm el polinomi característic: ${why}. Canviant $r^{2} \to y''$, $r \to y'$, $1 \to y$ surt l'equació.</p>`);
  };

  T.ftcPow = rng => {
    const gs = [
      { t: 'te^{t}', g1: 'e', g1n: Math.E, note: R`\int_0^1 te^{t}dt = [(t - 1)e^{t}]_0^1 = 1` },
      { t: '2t', g1: '2', g1n: 2, note: R`\int_0^1 2t\,dt = 1` },
      { t: '3t^{2}', g1: '3', g1n: 3, note: R`\int_0^1 3t^{2}dt = 1` },
      { t: '4t^{3}', g1: '4', g1n: 4, note: R`\int_0^1 4t^{3}dt = 1` }
    ];
    const g = pick(rng, gs);
    const n = pick(rng, [2, 3]);
    const p = pick(rng, ['1/2', '2', '3']);
    const pn = p === '1/2' ? 0.5 : Number(p);
    const outer = p === '1/2' ? (s => R`\sqrt{${s}}`) : (s => R`\left(${s}\right)^{${p}}`);
    const coef = F(pn === 0.5 ? 1 : pn * 2, 2).mul(n); // p·n
    const val = (c, s) => { const t = coefTeX(c); return /^\d|^-/.test(s) && !/[a-z]/.test(s) ? frTeX(c.mul(Number(s))) : (t === '' ? s : t + s); };
    const correct = m$(val(coef, g.g1));
    const wrongs = [m$(val(F(pn === 0.5 ? 1 : pn * 2, 2), g.g1)), m$(val(F(n), g.g1)), m$(g.g1), m$(val(coef.mul(2), g.g1)), m$(val(coef.div(2), g.g1)), m$(g.g1 + '^{2}')];
    const q = R`Sigui $F(x) = ${outer(R`\int_0^{x^{${n}}} ${g.t}\,dt`)}$. El valor de $F'(1)$ és:`;
    return build(rng, 'TFC', q, correct, wrongs,
      R`<p>Sigui $G(u) = \int_0^u ${g.t}\,dt$, de manera que $F(x) = ${outer('G(x^{' + n + '})')}$. Regla de la cadena + TFC ($G'(u) = ${g.t.replace(/t/g, 'u')}$):</p>` +
      R`$$F'(x) = ${p === '1/2' ? R`\frac{1}{2\sqrt{G(x^{${n}})}}` : p + R`\,G(x^{${n}})^{${pn - 1 === 1 ? '' : pn - 1}}`.replace('^{}', '')}\cdot G'(x^{${n}})\cdot ${n}x^{${n - 1}}$$` +
      R`<p>A $x = 1$: $G(1) = ${g.note.split('=').pop().trim()}$ (${m$(g.note)}), $G'(1) = ${g.g1}$, i per tant $F'(1) = ${correct.replace(/\$/g, '')}$.</p>`);
  };

  T.ansatz = rng => {
    const w = pick(rng, [1, 2, 3]);
    const k = pick(rng, [1, 2, 3]);
    const res = rng.chance(0.6);
    const mu = res ? w : pick(rng, [1, 2, 3].filter(v => v !== w));
    const arg = (mu === 1 ? '' : mu) + 'x';
    const xk = k === 1 ? 'x' : 'x^{' + k + '}';
    const fn = pick(rng, ['cos', 'sin']);
    const polyA = ['A', 'B', 'C', 'D'].slice(0, k + 1), polyB = ['E', 'F', 'G', 'H'].slice(0, k + 1);
    const pol = (L, full) => sumTeX(L.slice(0, full ? L.length : L.length - 1).map((c, i) => term(1, c + (k - i === 0 ? '' : k - i === 1 ? 'x' : 'x^{' + (k - i) + '}'))));
    const form = (pre, full, both) => m$(pre + R`\left[(${pol(polyA, full)})\cos(${arg})` + (both ? R` + (${pol(polyB, full)})\sin(${arg})` : '') + R`\right]`);
    const correct = form(res ? 'x' : '', true, true);
    const wrongs = [form(res ? '' : 'x', true, true), form(res ? 'x' : '', true, false), form(res ? 'x^{2}' : 'x', true, true), form(res ? 'x' : '', false, true), m$(R`(${pol(polyA, true)})\${fn}(${arg})`.replace(R`\${fn}`, '\\' + fn))];
    const q = R`Per a l'equació $y'' + ${w * w}y = ${xk}\${fn}(${arg})`.replace(R`\${fn}`, '\\' + fn) + R`$, quina és la forma correcta d'una solució particular pel mètode dels coeficients indeterminats?`;
    return build(rng, 'EDO 2n ordre', q, correct, wrongs,
      R`<p>Homogènia: $r^{2} + ${w * w} = 0 \Rightarrow r = \pm ${w === 1 ? '' : w}i$, $y_h = C_1\cos(${w === 1 ? '' : w}x) + C_2\sin(${w === 1 ? '' : w}x)$.</p>` +
      R`<p>El terme independent és (polinomi de grau ${k})·$\${fn}(${arg})$: cal proposar <strong>polinomis complets</strong> de grau ${k} (amb terme independent) davant del cosinus <strong>i</strong> del sinus. ${res ? R`Com que $\pm ${mu === 1 ? '' : mu}i$ <strong>són</strong> arrels (ressonància), es multiplica tot per $x$.` : R`Com que $\pm ${mu === 1 ? '' : mu}i$ no són arrels, no cal multiplicar per $x$.`}</p>`.replace(/\\\$\{fn\}/g, '\\' + fn) +
      R`<p class="muted">Nota: a l'examen de 2025/26 l'opció oficial oblidava el terme constant del polinomi; aquí les opcions són rigoroses.</p>`, { noNone: false });
  };

  T.pfShape = rng => {
    const cases = [
      { den: R`(x^{2} - 1)(x - 1)`, why: R`(x^{2} - 1)(x - 1) = (x - 1)^{2}(x + 1)`, ok: R`\frac{A}{x - 1} + \frac{B}{(x - 1)^{2}} + \frac{C}{x + 1}`, bad: [R`\frac{A}{x - 1} + \frac{B}{x + 1} + \frac{C}{(x + 1)^{2}}`, R`\frac{Ax + B}{x^{2} - 1} + \frac{C}{x - 1}`, R`\frac{A}{x + 1} + \frac{Bx + C}{(x + 1)^{2}}`, R`\frac{A}{x - 1} + \frac{B}{x + 1}`] },
      { den: R`x^{2}(x + 2)`, why: R`x^{2}(x + 2)`, ok: R`\frac{A}{x} + \frac{B}{x^{2}} + \frac{C}{x + 2}`, bad: [R`\frac{A}{x^{2}} + \frac{B}{x + 2}`, R`\frac{Ax + B}{x^{2}} + \frac{C}{(x + 2)^{2}}`, R`\frac{A}{x} + \frac{B}{x + 2}`, R`\frac{A}{x} + \frac{Bx + C}{x + 2}`] },
      { den: R`(x - 1)(x^{2} + 4)`, why: R`(x - 1)(x^{2} + 4),\ x^{2} + 4 \text{ irreductible}`, ok: R`\frac{A}{x - 1} + \frac{Bx + C}{x^{2} + 4}`, bad: [R`\frac{A}{x - 1} + \frac{B}{x - 2} + \frac{C}{x + 2}`, R`\frac{A}{x - 1} + \frac{B}{x^{2} + 4}`, R`\frac{Ax + B}{x - 1} + \frac{C}{x^{2} + 4}`, R`\frac{A}{x - 1} + \frac{B}{(x^{2} + 4)^{2}}`] },
      { den: R`(x^{2} - 4)(x + 2)`, why: R`(x^{2} - 4)(x + 2) = (x - 2)(x + 2)^{2}`, ok: R`\frac{A}{x - 2} + \frac{B}{x + 2} + \frac{C}{(x + 2)^{2}}`, bad: [R`\frac{A}{x - 2} + \frac{B}{(x - 2)^{2}} + \frac{C}{x + 2}`, R`\frac{A}{x - 2} + \frac{B}{x + 2}`, R`\frac{Ax + B}{x^{2} - 4} + \frac{C}{x + 2}`, R`\frac{A}{x + 2} + \frac{Bx + C}{(x + 2)^{2}}`] },
      { den: R`x(x^{2} + 2x + 2)`, why: R`x^{2} + 2x + 2 = (x + 1)^{2} + 1 \text{ irreductible}`, ok: R`\frac{A}{x} + \frac{Bx + C}{x^{2} + 2x + 2}`, bad: [R`\frac{A}{x} + \frac{B}{x + 1} + \frac{C}{(x + 1)^{2}}`, R`\frac{A}{x} + \frac{B}{x^{2} + 2x + 2}`, R`\frac{Ax + B}{x} + \frac{C}{x^{2} + 2x + 2}`, R`\frac{A}{x} + \frac{B}{x + 1}`] }
    ];
    const c = pick(rng, cases);
    const num = pick(rng, ['1', 'x', '3x + 1', 'x^{2} + 1']);
    const den = c.den;
    const q = R`Per calcular la primitiva de $f(x) = \frac{${num}}{${den}}$ es descompon $f$ en fraccions simples de la manera:`;
    return build(rng, 'Fraccions simples', q, m$('f(x) = ' + c.ok), c.bad.map(b => m$('f(x) = ' + b)),
      R`<p>Primer factoritzem del tot el denominador: $${c.why}$. Cada factor lineal $(x - a)^{k}$ aporta $\frac{A_1}{x - a} + \cdots + \frac{A_k}{(x - a)^{k}}$ i cada quadràtic irreductible aporta $\frac{Bx + C}{x^{2} + px + q}$.</p>`,
      { solV: R`<p><strong>1. Factoritza del tot el denominador:</strong> $${c.why}$.</p><p><strong>2. Aplica la regla a cada factor:</strong> un factor lineal $(x - a)^{k}$ aporta $k$ fraccions, $\frac{A_1}{x - a} + \cdots + \frac{A_k}{(x - a)^{k}}$ (totes les potències fins a $k$); un quadràtic irreductible aporta $\frac{Bx + C}{x^{2} + px + q}$ (numerador de grau 1, no una constant).</p><p>Per tant:</p>` + $$(R`f(x) = ${c.ok}`) + R`<p class="muted">El numerador ($${num}$) no canvia la forma de la descomposició: només els valors de les constants.</p>` });
  };

  T.sinCosSub = rng => {
    const k = pick(rng, [4, 5, 7, 9]);
    const m = 2 * k + 1;
    const n = pick(rng, [2, 4, 6, 10, 20, 21]);
    const q = R`Una manera de resoldre $\int \sin^{${m}}x\,\cos^{${n}}x\,dx$ és fer un canvi de variable que la converteix en:`;
    return build(rng, 'Primitives', q, m$(R`\int -(1 - t^{2})^{${k}}\,t^{${n}}\,dt`), [m$(R`\int (1 - t^{2})^{${2 * k}}\,t^{${n}}\,dt`), m$(R`\int (1 - t^{2})^{${k}}\,t^{${n}}\,dt`), m$(R`\int (1 - t)^{${2 * k}}(1 + t)^{${n}}\,dt`), m$(R`\int -(1 - t^{2})^{${k}}\,t^{${n + 1}}\,dt`)],
      R`<p>La potència del sinus és senar: $\sin^{${m}}x = (\sin^{2}x)^{${k}}\sin x = (1 - \cos^{2}x)^{${k}}\sin x$. Amb $t = \cos x$, $dt = -\sin x\,dx$:</p>$$\int (1 - \cos^{2}x)^{${k}}\cos^{${n}}x\,\sin x\,dx = \int -(1 - t^{2})^{${k}}\,t^{${n}}\,dt$$`);
  };

  T.particularExp = rng => {
    const a = pick(rng, [1, 2, 3, 4, 5]);
    const k = (1 + a) * pick(rng, [1, 2, 3]);
    const A = k / (1 + a);
    const q = R`Una solució particular de $y'' + ${a === 1 ? '' : a}y = ${k}e^{x}$ és:`;
    return build(rng, 'EDO 2n ordre', q, m$(R`y = ${A === 1 ? '' : A}e^{x}`), [m$(R`y = ${k === 1 ? '' : k}e^{x}`), m$(R`y = \cos x`), m$(R`y = ${A === 1 ? '' : A}xe^{x}`), m$(R`y = e^{x}`), 'No en té cap'].filter(x => x !== m$(R`y = ${A === 1 ? '' : A}e^{x}`)),
      R`<p>$1$ no és arrel de $r^{2} + ${a}$, així que provem $y = Ae^{x}$: $Ae^{x} + ${a}Ae^{x} = ${k}e^{x} \Rightarrow A = \frac{${k}}{${1 + a}} = ${A}$.</p>`);
  };

  T.genSep = rng => {
    const c = pick(rng, ['xy', 'xovery', 'yoverx']);
    let q, ok, bad, sol;
    if (c === 'xovery') { q = R`La solució general de $y' = \frac{x}{y}$ és:`; ok = R`y = \pm\sqrt{x^{2} + C}`; bad = [R`y = \pm\sqrt{Cx^{2} + 1}`, R`y = C\sqrt{x^{2} + 1}`, R`y = Cx\sqrt{x + 1}`, R`y = Ce^{x^{2}/2}`]; sol = R`<p>$y\,dy = x\,dx \Rightarrow \frac{y^{2}}{2} = \frac{x^{2}}{2} + c \Rightarrow y = \pm\sqrt{x^{2} + C}$.</p>`; }
    else if (c === 'yoverx') { q = R`La solució general de $y' = \frac{y}{x}$ ($x > 0$) és:`; ok = R`y = Cx`; bad = [R`y = x + C`, R`y = Ce^{x}`, R`y = \pm\sqrt{x^{2} + C}`, R`y = C\ln x`]; sol = R`<p>$\frac{dy}{y} = \frac{dx}{x} \Rightarrow \ln|y| = \ln x + c \Rightarrow y = Cx$.</p>`; }
    else { const k = pick(rng, [1, 2, 3]); q = R`La solució general de $y' = ${k === 1 ? '' : k}xy$ és:`; ok = R`y = Ce^{${k === 2 ? '' : R`\frac{${k}}{2}`}x^{2}}`; bad = [R`y = e^{${k === 2 ? '' : R`\frac{${k}}{2}`}x^{2}} + C`, R`y = Ce^{${k}x}`, R`y = C\,${k === 2 ? '' : R`\frac{${k}}{2}`}x^{2}`, R`y = \pm\sqrt{${k}x^{2} + C}`]; sol = R`<p>$\frac{dy}{y} = ${k === 1 ? '' : k}x\,dx \Rightarrow \ln|y| = \frac{${k}x^{2}}{2} + c \Rightarrow ${ok}$. Atenció: la constant multiplica, no suma.</p>`; }
    return build(rng, 'EDO', q, m$(ok), bad.map(m$), sol);
  };

  T.defParts = rng => {
    const cs = [
      { q: R`\int_0^{\pi} x\sin x\,dx`, ok: R`\pi`, bad: [R`-\pi`, '0', R`2\pi`, R`\pi - 2`], sol: R`[-x\cos x + \sin x]_0^{\pi} = -\pi\cos\pi = \pi` },
      { q: R`\int_0^{1} xe^{x}\,dx`, ok: '1', bad: ['e', 'e - 1', '2e - 1', '0'], sol: R`[(x - 1)e^{x}]_0^1 = 0 - (-1) = 1` },
      { q: R`\int_1^{e} \ln x\,dx`, ok: '1', bad: ['e', 'e - 1', '0', R`\frac{1}{e}`], sol: R`[x\ln x - x]_1^e = (e - e) - (0 - 1) = 1` },
      { q: R`\int_0^{\pi/2} x\cos x\,dx`, ok: R`\frac{\pi}{2} - 1`, bad: [R`\frac{\pi}{2}`, R`\frac{\pi}{2} + 1`, R`1 - \frac{\pi}{2}`, '1'], sol: R`[x\sin x + \cos x]_0^{\pi/2} = \frac{\pi}{2} - 1` },
      { q: R`\int_1^{e} x\ln x\,dx`, ok: R`\frac{e^{2} + 1}{4}`, bad: [R`\frac{e^{2} - 1}{4}`, R`\frac{e^{2}}{2}`, R`\frac{e^{2} + 1}{2}`, '1'], sol: R`\left[\frac{x^{2}}{2}\ln x - \frac{x^{2}}{4}\right]_1^e = \frac{e^{2}}{2} - \frac{e^{2}}{4} + \frac14` }
    ];
    const c = pick(rng, cs);
    return build(rng, 'Integrals', R`La integral $${c.q}$ val:`, m$(c.ok), c.bad.map(m$), R`<p>Per parts: $${c.sol}$.</p>`);
  };

  T.ivpValue = rng => {
    const m = pick(rng, [1, 3]);
    const x1 = pick(rng, [1, 2]);
    // y' = −(m+1) x^m y² ... fem servir y' = −x^m y², y(0) = 1 → y = (m+1)/(x^{m+1} + m + 1)
    const val = F(m + 1, x1 ** (m + 1) + m + 1);
    const q = R`Sigui $y(x)$ la solució de l'equació diferencial $y' = -${m === 1 ? 'x' : 'x^{' + m + '}'}y^{2}$ que compleix $y(0) = 1$. Quant val $y(${x1})$?`;
    return build(rng, 'EDO', q, m$(frTeX(val)), [m$(frTeX(F(1, x1 ** (m + 1) + 1))), m$(frTeX(val.inv())), m$(frTeX(F(m + 1, x1 ** (m + 1)))), m$(frTeX(F(-1, x1 ** (m + 1) + m + 1))), m$('0')],
      R`<p>Separable: $-\frac{dy}{y^{2}} = x^{${m}}dx \Rightarrow \frac{1}{y} = \frac{x^{${m + 1}}}{${m + 1}} + C$. Amb $y(0) = 1$: $C = 1$. Per tant $y = \frac{${m + 1}}{x^{${m + 1}} + ${m + 1}}$ i $y(${x1}) = ${frTeX(val)}$.</p>`);
  };

  T.ftcLower = rng => {
    const n = pick(rng, [2, 3]);
    const fs = [{ t: R`\sin(t^{2})`, f: u => R`\sin(${u}^{2})`, fx: k => R`\sin(x^{${2 * k}})` }, { t: R`e^{t^{2}}`, f: u => R`e^{${u}^{2}}`, fx: k => R`e^{x^{${2 * k}}}` }, { t: R`\cos t`, f: u => R`\cos ${u}`, fx: k => R`\cos(x^{${k}})` }];
    const f = pick(rng, fs);
    const b = pick(rng, [1, 2, R`\pi`]);
    const ok = R`F'(x) = -${n}x^{${n - 1}}${f.fx(n)}`.replace('x^{1}', 'x');
    const q = R`Sigui $F(x) = \int_{x^{${n}}}^{${b}} ${f.t}\,dt$. Aleshores:`;
    return build(rng, 'TFC', q, m$(ok), [m$(R`F'(x) = ${n}x^{${n - 1}}${f.fx(n)}`.replace('x^{1}', 'x')), m$(R`F'(x) = -${f.fx(n)}`), m$(R`F'(x) = ${f.fx(n)}`), m$(R`F'(x) = -${n}x^{${n - 1}}${f.fx(1)}`.replace('x^{1}', 'x')), m$(R`F'(x) = ${f.f(b)} - ${f.fx(n)}`)],
      R`<p>$F(x) = -\int_{${b}}^{x^{${n}}} ${f.t}\,dt$, i pel TFC amb la regla de la cadena, $F'(x) = -f(x^{${n}})\cdot ${n}x^{${n - 1}}$.</p>`.replace('x^{1}', 'x'));
  };

  T.intFactor = rng => {
    const cs = [
      { eq: R`y' + \frac{2}{x}y = x`, ok: 'x^{2}', bad: [R`\frac{1}{x^{2}}`, 'e^{2x}', R`2\ln x`, 'e^{x^{2}}'], why: R`e^{\int 2/x\,dx} = e^{2\ln x} = x^{2}` },
      { eq: R`y' + 2xy = x`, ok: 'e^{x^{2}}', bad: ['e^{2x}', 'e^{-x^{2}}', 'x^{2}', 'e^{x}'], why: R`e^{\int 2x\,dx} = e^{x^{2}}` },
      { eq: R`y' - 3y = e^{x}`, ok: 'e^{-3x}', bad: ['e^{3x}', R`-3x`, R`e^{-x}`, R`\frac{1}{3}`], why: R`e^{\int -3\,dx} = e^{-3x}` },
      { eq: R`y' + (\cos x)\,y = \cos x`, ok: R`e^{\sin x}`, bad: [R`e^{\cos x}`, R`e^{-\sin x}`, R`\sin x`, R`e^{x}\cos x`], why: R`e^{\int\cos x\,dx} = e^{\sin x}` },
      { eq: R`y' - \frac{y}{x} = x^{2}`, ok: R`\frac{1}{x}`, bad: ['x', R`e^{-x}`, R`-\ln x`, R`\frac{1}{x^{2}}`], why: R`e^{-\int dx/x} = e^{-\ln x} = \frac{1}{x}` }
    ];
    const c = pick(rng, cs);
    return build(rng, 'EDO', R`Un factor integrant de l'equació lineal $${c.eq}$ és:`, m$(R`\mu(x) = ${c.ok}`), c.bad.map(b => m$(R`\mu(x) = ${b}`)), R`<p>Per a $y' + p(x)y = q(x)$, $\mu = e^{\int p(x)dx}$: $${c.why}$.</p>`, { noNone: true });
  };

  T.volume = rng => {
    const b = pick(rng, [1, 2, 3, 4]);
    const V = F(b * b, 2);
    const q = R`La regió limitada per $y = \sqrt{x}$, l'eix $OX$ i la recta $x = ${b}$ gira al voltant de l'eix $OX$. El volum generat és:`;
    const t = v => (v.d === 1 ? (v.n === 1 ? R`\pi` : v.n + R`\pi`) : R`\frac{${v.n}\pi}{${v.d}}`);
    return build(rng, 'Volums', q, m$(t(V)), [m$(t(V.mul(2))), m$(t(V.div(2))), m$(t(F(2 * b ** 1.5 > 0 ? b : 1, 1))), m$(t(F(b ** 3, 3)))],
      R`<p>Discos: $V = \pi\int_0^{${b}} (\sqrt{x})^{2}dx = \pi\int_0^{${b}} x\,dx = \pi\frac{${b * b}}{2} = ${t(V)}$.</p>`);
  };

  T.charGeneral = rng => {
    const kind = pick(rng, ['real', 'double', 'complex']);
    let eq, ok, bad, why = '';
    const rr = v => (v > 0 ? 'r - ' + v : v < 0 ? 'r + ' + (-v) : 'r');
    if (kind === 'real') { const a = rng.int(1, 3), bb = -rng.int(1, 2); eq = sumTeX([term(1, "y''"), term(-(a + bb), "y'"), term(a * bb, 'y')]); ok = R`C_1e^{${a === 1 ? '' : a}x} + C_2e^{${bb === -1 ? '-' : bb}x}`; bad = [R`C_1e^{${-a}x} + C_2e^{${-bb === 1 ? '' : -bb}x}`, R`(C_1 + C_2x)e^{${a === 1 ? '' : a}x}`, R`C_1\cos(${a === 1 ? '' : a}x) + C_2\sin(${-bb === 1 ? '' : -bb}x)`, R`C_1e^{${a === 1 ? '' : a}x}`]; why = R`Factoritza: $${sumTeX([term(1, 'r^{2}'), term(-(a + bb), 'r'), term(a * bb, '')])} = (${rr(a)})(${rr(bb)})$. Arrels <strong>reals diferents</strong>: $r_1 = ${a}$, $r_2 = ${bb}$. Cada arrel dona una exponencial $e^{rx}$.`; }
    else if (kind === 'double') { const a = rng.nonZero(-2, 2); eq = sumTeX([term(1, "y''"), term(-2 * a, "y'"), term(a * a, 'y')]); const e = coefTeX(F(a)) + 'x'; ok = R`(C_1 + C_2x)e^{${e}}`; bad = [R`C_1e^{${e}} + C_2e^{${e}}`, R`(C_1 + C_2x)e^{${coefTeX(F(-a))}x}`, R`C_1e^{${e}} + C_2e^{${coefTeX(F(-a))}x}`, R`C_1\cos(${Math.abs(a) === 1 ? '' : Math.abs(a)}x) + C_2\sin(${Math.abs(a) === 1 ? '' : Math.abs(a)}x)`]; why = R`És un quadrat perfecte: $${sumTeX([term(1, 'r^{2}'), term(-2 * a, 'r'), term(a * a, '')])} = (${rr(a)})^{2}$. Arrel <strong>doble</strong> $r = ${a}$: la primera solució és $e^{${e}}$ i la segona s'obté multiplicant per $x$. (Posar $C_1e^{${e}} + C_2e^{${e}}$ no serveix: és una sola funció.)`; }
    else { const al = rng.int(1, 2), be = rng.int(1, 3); eq = sumTeX([term(1, "y''"), term(-2 * al, "y'"), term(al * al + be * be, 'y')]); const arg = (be === 1 ? '' : be) + 'x'; ok = R`e^{${al === 1 ? '' : al}x}\left(C_1\cos(${arg}) + C_2\sin(${arg})\right)`; bad = [R`e^{${be === 1 ? '' : be}x}\left(C_1\cos(${al === 1 ? '' : al}x) + C_2\sin(${al === 1 ? '' : al}x)\right)`, R`C_1e^{${al === 1 ? '' : al}x} + C_2e^{${be === 1 ? '' : be}x}`, R`e^{-${al === 1 ? '' : al}x}\left(C_1\cos(${arg}) + C_2\sin(${arg})\right)`, R`C_1\cos(${arg}) + C_2\sin(${arg})`]; why = R`Fórmula de segon grau: $r = \frac{${2 * al} \pm \sqrt{${4 * al * al} - ${4 * (al * al + be * be)}}}{2} = \frac{${2 * al} \pm \sqrt{-${4 * be * be}}}{2} = ${al} \pm ${be === 1 ? '' : be}i$. Arrels <strong>complexes</strong> $\alpha \pm \beta i$ amb $\alpha = ${al}$ (va a l'exponencial) i $\beta = ${be}$ (va dins del sinus i el cosinus).`; }
    return build(rng, 'EDO 2n ordre', R`La solució general de $${eq} = 0$ és:`, m$('y = ' + ok), bad.map(b => m$('y = ' + b)), R`<p>Resolem el polinomi característic i apliquem la regla: arrels reals diferents → $e^{r_1x}, e^{r_2x}$; doble → $e^{rx}, xe^{rx}$; complexes $\alpha \pm \beta i$ → $e^{\alpha x}\cos\beta x, e^{\alpha x}\sin\beta x$.</p>`,
      { solV: R`<p>Canviem $y'' \to r^{2}$, $y' \to r$, $y \to 1$ i resolem el polinomi característic.</p><p>${why}</p>` + $$(R`y = ${ok}`) +
        R`<p class="muted">Regla: arrels reals diferents → $C_1e^{r_1x} + C_2e^{r_2x}$; doble → $(C_1 + C_2x)e^{rx}$; complexes $\alpha \pm \beta i$ → $e^{\alpha x}(C_1\cos\beta x + C_2\sin\beta x)$.</p>` });
  };

  const TOPIC_OF = { decay: 'edo', areaCubic: 'int', odeFromSol: 'edo', ftcPow: 'int', ansatz: 'edo', pfShape: 'int', sinCosSub: 'int', particularExp: 'edo', genSep: 'edo', defParts: 'int', ivpValue: 'edo', ftcLower: 'int', intFactor: 'edo', volume: 'int', charGeneral: 'edo' };

  // Un test de n preguntes: barreja d'integrals i EDO, sense repetir model
  function generateSet(n, rng, filter) {
    rng = rng || new global.Rand.RNG();
    n = n || 5;
    let keys = Object.keys(T);
    if (filter) keys = keys.filter(k => TOPIC_OF[k] === filter);
    // estil 2025/26: TFC, àrea, EDO 1r ordre, EDO 2n ordre, ...
    const order = rng.shuffle(keys);
    const chosen = [];
    const must = filter ? [] : [['decay', 'genSep', 'ivpValue', 'intFactor'], ['areaCubic', 'volume', 'defParts'], ['odeFromSol', 'ansatz', 'particularExp', 'charGeneral'], ['ftcPow', 'ftcLower'], ['pfShape', 'sinCosSub']];
    must.forEach(group => { const k = pick(rng, group); if (!chosen.includes(k)) chosen.push(k); });
    order.forEach(k => { if (chosen.length < n && !chosen.includes(k)) chosen.push(k); });
    return rng.shuffle(chosen.slice(0, n)).map(k => Object.assign(T[k](rng), { key: k }));
  }

  global.MCQ = { generateSet, T, NONE, TOPIC_OF, build, m$ };
})(typeof window !== 'undefined' ? window : globalThis);
