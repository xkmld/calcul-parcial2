/* ============================================================
   Càlcul · Parcial 2 — Generador de parcials complets
   Dos formats reals:
   · «2025/26»: test de 5 preguntes (4 punts, +0,8/−0,2) +
     Problema 1 d'integrals (3 punts) + Problema 2 d'EDO (3 punts)
   · «2023/24»: 3 exercicis de 3+3+4 punts (integrals,
     integrals/aplicacions, EDO), nota sobre 10
   ============================================================ */
(function (global) {
  'use strict';
  const CG = global.CG;

  const FORMATS = {
    '2026': { label: 'Format 2025/26 (test + 2 problemes)', minutes: 120 },
    '2024': { label: 'Format juny 2024 (3 exercicis)', minutes: 120 },
    // v2: només afegit, no altera els codis dels formats anteriors
    'REC': { label: 'Novetats 2025/26 (v2 i recuperació)', minutes: 120 }
  };

  function head(subtitle) {
    return `
      <div class="exam-paper-head">
        <div class="exam-meta">
          <div><strong>Càlcul</strong></div>
          <div class="muted">Segon parcial</div>
        </div>
        <div class="exam-meta right">
          <div>Curs 2026/27</div>
          <div class="muted">${subtitle}</div>
        </div>
      </div>
      <div class="exam-title">SEGON PARCIAL</div>
      <div class="student-fields">
        <span>Nom i cognoms: ______________________________</span>
        <span>NIU: ____________________</span>
      </div>`;
  }

  function generate(rng, format) {
    rng = rng || new global.Rand.RNG();
    format = FORMATS[format] ? format : '2026';
    const blocks = [];
    let mcq = [];
    if (format === 'REC') {
      mcq = global.NouEx.quizSet(5, rng, { mixOld: true });
      const p1 = global.NouEx.intProblem(rng);
      const p2 = global.NouEx.edoProblem(rng);
      p1.title = 'Problema 1 · Integrals'; p2.title = 'Problema 2 · Equacions diferencials';
      blocks.push({ key: 'p1', name: 'Problema 1 (integrals)', pts: 3, ex: p1 });
      blocks.push({ key: 'p2', name: 'Problema 2 (EDO)', pts: 3, ex: p2 });
    } else if (format === '2026') {
      mcq = global.MCQ.generateSet(5, rng);
      const p1 = global.IntEx.examProblem(rng).pieces;
      const p2 = global.OdeEx.examProblem(rng).pieces;
      blocks.push({ key: 'p1', name: 'Problema 1 (integrals)', pts: 3, ex: CG.compose('', p1, 'Problema 1 · Integrals') });
      blocks.push({ key: 'p2', name: 'Problema 2 (EDO)', pts: 3, ex: CG.compose('', p2, 'Problema 2 · Equacions diferencials') });
    } else {
      const I = global.IntEx, O = global.OdeEx;
      const e1 = [I.ftc(rng, { variant: 'upper' }), I.area(rng, { kind: rng.pick(['trig', 'poly', 'exp', 'axis']) }), I.rational(rng, { twoParts: false, type: rng.pick(['quad', 'quadc', 'rep', 'lin3']) })[0]];
      const e2 = [I.substitution(rng, { kind: 'chain', definite: true }), I.volume(rng, {}), O.model(rng, { kind: rng.pick(['maxsize', 'growth', 'cooling', 'decay']) })[0]];
      // (b) homogènia i (c) no homogènia amb el mateix operador (com al juny de 2024)
      const seed = rng.int(1, 1e9);
      const rootType = rng.pick(['complex', 'complex', 'real', 'double']);
      const e3 = [O.linear(rng, { single: true, kind: rng.pick(['overx', 'gauss', 'const', 'lambda']) })[0],
        O.secondOrder(new global.Rand.RNG(seed), { mode: 'homog', askRoots: false, rootType })[0]];
      const full = O.secondOrder(new global.Rand.RNG(seed), { mode: 'full', askRoots: false, rootType });
      e3.push(full[full.length - 1]);
      const w = [0.3, 0.3, 0.4];
      [e1, e2, e3].forEach((pieces, i) => {
        pieces.forEach((p, k) => { p.pts = Math.round(w[k] * 10) + ' punts'; });
        blocks.push({ key: 'e' + (i + 1), name: 'Exercici ' + (i + 1), pts: 10 / 3, weights: w, ex: CG.compose('', pieces, 'Exercici ' + (i + 1)) });
      });
    }

    const mcqHTML = mcq.length ? `
      <section class="exam-exercise">
        <h2>Preguntes de test <span class="pts">(4 punts)</span></h2>
        <p class="muted">Aquestes 5 preguntes tenen 5 opcions de resposta. Cada resposta correcta suma 0,8 punts i cada resposta incorrecta resta 0,2 punts. Pots deixar-les en blanc (torna a clicar l'opció per desmarcar-la).</p>
        <div class="mcq-slot"></div>
      </section>` : '';

    const testLike = format !== '2024';
    const statementHTML = head(testLike ? 'Test (4 p) + 2 problemes (3 p + 3 p)' : '3 exercicis · (3+3+4 punts) cadascun') +
      (format === '2024' ? '<p class="exam-note">FEU EXERCICIS DIFERENTS EN FULLS DIFERENTS I POSEU EL NOM I EL NIU EN TOTS ELS FULLS.</p>' : '') +
      mcqHTML +
      blocks.map((b, i) => `
        <section class="exam-exercise">
          <h2>${testLike ? 'Problema ' + (i + 1) : (i + 1) + '.'} <span class="pts">(${testLike ? b.pts + ' punts' : '3+3+4 punts'})</span></h2>
          ${b.ex.statementHTML}
          <div class="practice-slot" data-slot="${b.key}"></div>
        </section>`).join('') +
      '<p class="exam-foot">Escriviu amb claredat justificant degudament les vostres respostes.</p>';

    const solutionHTML = `
      <div class="solution-block exam-solutions">
        <h2>Solucions del parcial</h2>
        ${mcq.length ? '<section><h3>Test</h3>' + mcq.map((q, i) => `<div class="theory-solution"><h4>${i + 1}. Resposta (${'abcde'[q.answer]})</h4>${q.sol}</div>`).join('') + '</section>' : ''}
        ${blocks.map(b => `<section><h3>${b.ex.title}</h3>${b.ex.solutionHTML}</section>`).join('')}
      </div>`;

    // la mateixa solució amb les explicacions millorades (no entra a l'empremta)
    const viewSolutionHTML = `
      <div class="solution-block exam-solutions">
        <h2>Solucions del parcial</h2>
        ${mcq.length ? '<section><h3>Test</h3>' + mcq.map((q, i) => `<div class="theory-solution"><h4>${i + 1}. Resposta (${'abcde'[q.answer]})</h4>${q.solV || q.sol}</div>`).join('') + '</section>' : ''}
        ${blocks.map(b => `<section><h3>${b.ex.title}</h3>${b.ex.viewSolutionHTML || b.ex.solutionHTML}</section>`).join('')}
      </div>`;
    return { format, blocks, mcq, statementHTML, solutionHTML, viewSolutionHTML, minutes: FORMATS[format].minutes };
  }

  // Full de respostes (Practice) a partir d'un exercici construït
  function spec(ex, opts) {
    opts = opts || {};
    return {
      title: opts.title || 'Resol-ho tu',
      exam: !!opts.exam,
      parts: ex.parts.map((p, i) => Object.assign({ label: '(' + 'abcdefgh'[i] + ')' }, p))
    };
  }

  global.ExamGen = { generate, spec, FORMATS };
})(typeof window !== 'undefined' ? window : globalThis);
