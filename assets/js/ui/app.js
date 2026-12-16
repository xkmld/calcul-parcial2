/* ============================================================
   Càlcul · Parcial 2 — Controlador de la interfície
   ============================================================ */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const VIEWS = ['inici', 'prioritats', 'teoria', 'generador', 'dossier', 'examen', 'anteriors', 'formulari'];
  const TOPICS = ['integrals', 'edos', 'test'];
  const DOSSIER_TOPICS = ['integrals', 'edos'];
  const VIEW_TITLES = {
    inici: 'Càlcul · Segon Parcial — Simulador i teoria',
    prioritats: 'Prioritats pel parcial · Càlcul',
    teoria: 'Teoria · Càlcul · Segon Parcial',
    generador: 'Generador d\'exercicis · Càlcul',
    dossier: 'Exercicis guiats · Càlcul',
    examen: 'Simulador de parcial · Càlcul',
    anteriors: 'Exàmens reals · Càlcul',
    formulari: 'Formulari · Càlcul'
  };
  const BADGES = { integrals: 'Integrals', edos: 'EDO' };
  const MODES = {
    integrals: [['mix', 'Problema tipus parcial'], ['tfc', 'Teorema fonamental'], ['racionals', 'Fraccions simples'], ['parts', 'Per parts'], ['canvi', 'Canvi de variable i trig.'], ['arees', 'Àrees'], ['volums', 'Volums']],
    edos: [['mix', 'Problema tipus parcial'], ['separables', 'Separables'], ['lineals', 'Lineals 1r ordre'], ['segon', '2n ordre'], ['models', 'Models aplicats']],
    test: [['all', 'Tot'], ['int', 'Integrals'], ['edo', 'EDO']]
  };
  const STAT_KEY = 'calcul-parcial2-generated';
  const THEME_KEY = 'calcul-parcial-theme';

  const state = {
    view: 'inici',
    theory: 'tfc',
    topic: 'integrals',
    modes: { integrals: 'mix', edos: 'mix', test: 'all' },
    quizFilterUsed: null,
    exercise: null,
    quiz: null,
    quizRevealed: false,
    solutionVisible: false,
    exam: null,
    examFormat: '2026',
    examSolutions: false,
    timer: { seconds: 120 * 60, total: 120 * 60, running: false, id: null },
    past: null,
    pastRendered: null,
    dossierTopic: 'integrals',
    dossierRendered: null,
    renderedExercise: null,
    examPainted: null,
    examDelivered: false
  };

  let generatedCount = 0;

  /* ---------------- utilitats ---------------- */
  function safeGet(key, fallback) {
    try { const v = global.localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function safeSet(key, value) {
    try { global.localStorage.setItem(key, String(value)); } catch (e) { /* file:// o mode privat */ }
  }
  function readCount() {
    const n = Number(safeGet(STAT_KEY, '0'));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }
  function paintCount() { const el = $('stat-generated'); if (el) el.textContent = String(generatedCount); }
  function bumpCount(n) { generatedCount += n; safeSet(STAT_KEY, generatedCount); paintCount(); }
  function routeHash(view, arg) { return '#' + view + (arg ? '/' + encodeURIComponent(arg) : ''); }
  function updateHashSilently(view, arg) {
    const target = routeHash(view, arg);
    if (global.location.hash === target) return;
    try { global.history.replaceState(null, '', target); } catch (e) { global.location.hash = target; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function safeRun(fn, fallback) { try { return fn(); } catch (e) { if (global.console) console.error(e); return fallback; } }
  const fmt = x => (Math.round(x * 100) / 100).toLocaleString('ca-ES');

  /* ---------------- tema ---------------- */
  function preferredTheme() {
    const stored = safeGet(THEME_KEY, '');
    if (stored === 'dark' || stored === 'light') return stored;
    return global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme, persist) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const icon = document.querySelector('#theme-toggle .theme-icon');
    if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
    const btn = $('theme-toggle');
    if (btn) { btn.setAttribute('aria-label', theme === 'dark' ? 'Activa el tema clar' : 'Activa el tema fosc'); btn.title = theme === 'dark' ? 'Tema clar' : 'Tema fosc'; }
    if (persist) safeSet(THEME_KEY, theme);
  }
  function toggleTheme() { applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true); }

  /* ---------------- navegació ---------------- */
  function parseRoute() {
    const raw = global.location.hash.replace(/^#\/?/, '');
    let view = 'inici', arg = '';
    if (raw) {
      const parts = raw.split('/');
      try { view = decodeURIComponent(parts[0] || 'inici'); arg = decodeURIComponent(parts.slice(1).join('/') || ''); } catch (e) { view = 'inici'; arg = ''; }
    }
    if (VIEWS.indexOf(view) === -1) { view = 'inici'; arg = ''; }
    return { view, arg };
  }

  function navigate(view, opts) {
    opts = opts || {};
    if (!VIEWS.includes(view)) view = 'inici';
    if (view === 'teoria' && opts.theory) state.theory = opts.theory;
    if (view === 'generador' && opts.topic && TOPICS.includes(opts.topic) && state.topic !== opts.topic) {
      state.topic = opts.topic; state.exercise = null; state.quiz = null; state.solutionVisible = false;
    }
    if (view === 'generador' && opts.mode && state.modes[state.topic] !== opts.mode) { state.modes[state.topic] = opts.mode; state.exercise = null; state.quiz = null; }
    if (view === 'dossier' && opts.topic && DOSSIER_TOPICS.includes(opts.topic)) state.dossierTopic = opts.topic;
    const arg = view === 'teoria' ? state.theory : view === 'generador' ? state.topic : view === 'dossier' ? state.dossierTopic : view === 'anteriors' ? (state.past || '') : '';
    const target = routeHash(view, arg);
    if (global.location.hash === target) handleRoute();
    else global.location.hash = target;
  }

  function handleRoute() {
    const { view, arg } = parseRoute();
    if (view === 'teoria' && arg && global.TheoryContent.getTheory()[arg]) state.theory = arg;
    if (view === 'generador' && TOPICS.includes(arg)) state.topic = arg;
    if (view === 'dossier' && DOSSIER_TOPICS.includes(arg)) state.dossierTopic = arg;
    if (view === 'anteriors' && arg && global.PastExams.list.some(e => e.id === arg)) state.past = arg;
    if (state.view === 'examen' && view !== 'examen') pauseTimer();
    state.view = view;
    showView(view);
  }

  function showView(view) {
    VIEWS.forEach(v => { const s = $('view-' + v); if (s) s.hidden = v !== view; });
    $$('.nav-link').forEach(btn => {
      const active = btn.dataset.view === view;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
    document.title = VIEW_TITLES[view] || VIEW_TITLES.inici;
    if (view === 'teoria') renderTheory();
    if (view === 'prioritats') paintReadiness();
    if (view === 'generador') renderGenerator();
    if (view === 'dossier') renderDossier();
    if (view === 'examen') ensureExam();
    if (view === 'anteriors') renderPast();
    global.scrollTo(0, 0);
  }

  /* ---------------- teoria ---------------- */
  function selectTheory(id) {
    if (!global.TheoryContent.getTheory()[id]) return;
    state.theory = id;
    renderTheory();
    updateHashSilently('teoria', id);
  }
  function renderTheory() {
    const section = global.TheoryContent.getSection(state.theory);
    const article = $('theory-article');
    if (article) article.innerHTML = '<h2>' + section.title + '</h2><p class="muted theory-subtitle">' + section.subtitle + '</p>' + section.html;
    $$('.theory-tab[data-theory]').forEach(tab => {
      const active = tab.dataset.theory === state.theory;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-current', active ? 'true' : 'false');
    });
  }

  /* ---------------- prioritats ---------------- */
  const SKILLS_KEY = 'calcul-parcial2-skills';
  const SKILL_TIER = {
    racionals: 's', segon: 's', tfc: 's', lineal: 's', arees: 's',
    separables: 'a', models: 'a', trig: 'a', canvi: 'a', ressonancia: 'a', pvi: 'a',
    volums: 'b', parts: 'b', parametre: 'b', canvivar: 'b', test: 'b'
  };
  const SKILL_WEIGHT = { s: 3, a: 2, b: 1 };
  const SKILL_LINK = {
    racionals: { go: 'generador', topic: 'integrals', mode: 'racionals' }, segon: { go: 'generador', topic: 'edos', mode: 'segon' },
    tfc: { go: 'generador', topic: 'integrals', mode: 'tfc' }, lineal: { go: 'generador', topic: 'edos', mode: 'lineals' },
    arees: { go: 'generador', topic: 'integrals', mode: 'arees' }, separables: { go: 'generador', topic: 'edos', mode: 'separables' },
    models: { go: 'generador', topic: 'edos', mode: 'models' }, trig: { go: 'generador', topic: 'integrals', mode: 'canvi' },
    canvi: { go: 'generador', topic: 'integrals', mode: 'canvi' }, ressonancia: { go: 'dossier', topic: 'edos' }, pvi: { go: 'generador', topic: 'edos', mode: 'segon' },
    volums: { go: 'generador', topic: 'integrals', mode: 'volums' }, parts: { go: 'generador', topic: 'integrals', mode: 'parts' },
    parametre: { go: 'anteriors', topic: '' }, canvivar: { go: 'dossier', topic: 'edos' }, test: { go: 'generador', topic: 'test' }
  };
  function readSkills() { try { return JSON.parse(global.localStorage.getItem(SKILLS_KEY) || '{}'); } catch (e) { return {}; } }
  function writeSkills(map) { try { global.localStorage.setItem(SKILLS_KEY, JSON.stringify(map)); } catch (e) { /* res */ } }
  function toggleSkill(slug) { const m = readSkills(); m[slug] = !m[slug]; writeSkills(m); paintReadiness(); }
  function paintReadiness() {
    const cards = $$('.mini-card[data-skill]');
    if (!cards.length) return;
    const map = readSkills();
    let num = 0, den = 0;
    const unmastered = [];
    cards.forEach(card => {
      const slug = card.dataset.skill, tier = SKILL_TIER[slug] || 'b', w = SKILL_WEIGHT[tier];
      den += w;
      const done = !!map[slug];
      if (done) num += w;
      else { const label = card.querySelector('strong'); unmastered.push({ slug, tier, label: label ? label.textContent : slug }); }
      let btn = card.querySelector('.skill-toggle');
      if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'skill-toggle'; card.appendChild(btn); }
      btn.textContent = done ? '✓ Ho domino' : 'Marca com a dominat';
      btn.classList.toggle('done', done);
      card.classList.toggle('mastered', done);
    });
    const pct = den ? Math.round(100 * num / den) : 0;
    if ($('readiness-fill')) $('readiness-fill').style.width = pct + '%';
    if ($('readiness-pct')) $('readiness-pct').textContent = pct + '%';
    if ($('readiness-detail')) $('readiness-detail').textContent = '(' + (cards.length - unmastered.length) + ' / ' + cards.length + ' punts marcats com a dominats)';
    const plan = $('readiness-plan');
    if (plan) {
      const order = { s: 0, a: 1, b: 2 };
      unmastered.sort((a, b) => order[a.tier] - order[b.tier]);
      plan.innerHTML = unmastered.length
        ? '<strong>Pla d\'estudi ordenat (el que et falta, per prioritat real):</strong><ol>' + unmastered.slice(0, 8).map(u => {
          const l = SKILL_LINK[u.slug] || { go: 'generador', topic: '' };
          return '<li><button type="button" class="link-btn" data-go="' + l.go + '" data-topic="' + (l.topic || '') + '"' + (l.mode ? ' data-mode="' + l.mode + '"' : '') + '>' + esc(u.label) + '</button> <span class="muted">(Nivell ' + u.tier.toUpperCase() + ')</span></li>';
        }).join('') + '</ol>'
        : '<strong>🎉 Tot marcat com a dominat. Ara toca cronometrar-te amb un <button type="button" class="link-btn" data-go="examen">parcial complet</button>.</strong>';
    }
  }

  /* ---------------- generador ---------------- */
  function paintModes() {
    const group = $('gen-modes');
    if (!group) return;
    const list = MODES[state.topic] || [];
    const current = state.modes[state.topic];
    group.innerHTML = '<span class="toolbar-label">' + (state.topic === 'test' ? 'Tema:' : 'Tipus:') + '</span>' +
      list.map(([mode, label]) => '<button type="button" class="mode-chip' + (mode === current ? ' active' : '') + '" data-mode="' + mode + '">' + label + '</button>').join('');
  }
  function syncGeneratorTabs() {
    $$('.gen-tab').forEach(tab => {
      const active = tab.dataset.topic === state.topic;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    paintModes();
    const isQuiz = state.topic === 'test';
    if ($('generator-exercise')) $('generator-exercise').hidden = isQuiz;
    if ($('generator-quiz')) $('generator-quiz').hidden = !isQuiz;
    if ($('btn-new-exercise')) $('btn-new-exercise').textContent = isQuiz ? '↻ Nou test' : '↻ Nou exercici';
  }
  function renderGenerator() {
    syncGeneratorTabs();
    if (state.topic === 'test') {
      if (!state.quiz || state.quizFilterUsed !== state.modes.test) generateQuiz(true);
      return;
    }
    if (!state.exercise || state.exercise.topicKey !== state.topic || state.exercise.modeKey !== state.modes[state.topic]) generateExercise(true);
    else renderExercise(state.exercise);
  }
  function selectTopic(topic) {
    if (!TOPICS.includes(topic)) return;
    if (state.topic !== topic) { state.topic = topic; state.exercise = null; state.quiz = null; state.solutionVisible = false; }
    renderGenerator();
    updateHashSilently('generador', topic);
  }
  function selectMode(mode) {
    if (state.modes[state.topic] === mode) return;
    state.modes[state.topic] = mode;
    paintModes();
    if (state.topic === 'test') generateQuiz(true); else generateExercise(true);
  }
  function makeExercise(topic, mode) {
    const opts = mode && mode !== 'mix' ? { template: mode } : {};
    if (topic === 'integrals') return global.IntEx.generate(null, opts);
    if (topic === 'edos') return global.OdeEx.generate(null, opts);
    return null;
  }
  function generateExercise(countIt) {
    if (state.topic === 'test') { generateQuiz(countIt); return; }
    let ex = null;
    for (let i = 0; i < 6 && !ex; i++) ex = safeRun(() => makeExercise(state.topic, state.modes[state.topic]), null);
    if (!ex) return;
    ex.topicKey = state.topic;
    ex.modeKey = state.modes[state.topic];
    state.exercise = ex;
    state.solutionVisible = false;
    renderExercise(ex);
    if (countIt) bumpCount(1);
  }
  function renderExercise(ex) {
    if ($('exercise-badge')) $('exercise-badge').textContent = BADGES[ex.topicKey] || 'Exercici';
    if ($('exercise-title')) $('exercise-title').textContent = ex.title || '';
    const statement = $('exercise-statement'), solution = $('exercise-solution');
    const fresh = state.renderedExercise !== ex;
    state.renderedExercise = ex;
    if (statement && fresh) statement.innerHTML = (ex.statementHTML || '') + global.Practice.render(global.ExamGen.spec(ex, { title: 'Resol-ho tu' }));
    if (solution) {
      if (fresh) solution.innerHTML = ex.solutionHTML || '';
      solution.hidden = !state.solutionVisible;
    }
    if ($('btn-toggle-solution')) $('btn-toggle-solution').textContent = state.solutionVisible ? 'Amaga la solució' : 'Mostra tota la solució';
  }
  function toggleSolution() { state.solutionVisible = !state.solutionVisible; if (state.exercise) renderExercise(state.exercise); }

  /* ---------------- test ---------------- */
  function generateQuiz(countIt) {
    const mode = state.modes.test;
    const set = global.MCQ.generateSet(mode === 'all' ? 5 : 5, null, mode === 'all' ? null : mode);
    state.quiz = set;
    state.quizFilterUsed = mode;
    state.quizRevealed = false;
    const list = $('quiz-list');
    if (list) list.innerHTML = global.McqUI.render(set) + '<p class="muted mcq-note">Clica una opció: et diem si és correcta i et mostrem la solució. Puntuació a l\'examen: +0,8 encert, −0,2 error.</p>';
    if ($('btn-reveal-quiz')) $('btn-reveal-quiz').textContent = 'Mostra solucions';
    if (countIt) bumpCount(1);
  }
  function revealQuiz() {
    state.quizRevealed = !state.quizRevealed;
    const set = document.querySelector('#quiz-list .mcq-set');
    if (set) global.McqUI.reveal(set, state.quizRevealed);
    if ($('btn-reveal-quiz')) $('btn-reveal-quiz').textContent = state.quizRevealed ? 'Amaga solucions' : 'Mostra solucions';
  }

  /* ---------------- simulador de parcial ---------------- */
  function ensureExam() {
    paintFormats();
    if (!state.exam) newExam(false);
    else if (state.examPainted !== state.exam) paintExam();
  }
  function paintFormats() {
    const box = $('exam-format');
    if (!box) return;
    const F = global.ExamGen.FORMATS;
    box.innerHTML = '<span class="toolbar-label">Format:</span>' + Object.keys(F).map(k =>
      '<button type="button" class="mode-chip' + (k === state.examFormat ? ' active' : '') + '" data-format="' + k + '">' + F[k].label + '</button>').join('');
  }
  function newExam(countIt) {
    let exam = null;
    for (let i = 0; i < 6 && !exam; i++) exam = safeRun(() => global.ExamGen.generate(null, state.examFormat), null);
    if (!exam) return;
    state.exam = exam;
    state.examSolutions = false;
    state.examDelivered = false;
    state.timer.total = exam.minutes * 60;
    paintExam();
    resetTimer();
    if (countIt) bumpCount(1);
  }
  function paintExam() {
    const paper = $('exam-paper'), solutions = $('exam-solutions');
    if (!state.exam) return;
    if (paper) {
      paper.innerHTML = state.exam.statementHTML;
      const slot = paper.querySelector('.mcq-slot');
      if (slot) slot.innerHTML = global.McqUI.render(state.exam.mcq, { exam: true });
      state.exam.blocks.forEach(b => {
        const el = paper.querySelector('.practice-slot[data-slot="' + b.key + '"]');
        if (el) el.innerHTML = global.Practice.render(global.ExamGen.spec(b.ex, { exam: true, title: 'Les teves respostes' }));
      });
    }
    state.examPainted = state.exam;
    paintGrade();
    if (solutions) { solutions.innerHTML = state.exam.solutionHTML; solutions.hidden = !state.examSolutions; }
    if ($('btn-show-exam-solutions')) $('btn-show-exam-solutions').textContent = state.examSolutions ? 'Amaga solucions' : 'Mostra solucions';
  }
  function setExamSolutions(show) {
    state.examSolutions = show;
    if ($('exam-solutions')) $('exam-solutions').hidden = !show;
    if ($('btn-show-exam-solutions')) $('btn-show-exam-solutions').textContent = show ? 'Amaga solucions' : 'Mostra solucions';
    const set = document.querySelector('#exam-paper .mcq-set');
    if (set && !state.examDelivered) global.McqUI.reveal(set, show);
  }
  function examGrade() {
    const paper = $('exam-paper');
    const exam = state.exam;
    const mcqRoot = paper.querySelector('.mcq-set');
    const test = mcqRoot ? global.McqUI.score(mcqRoot) : null;
    const roots = $$('.practice', paper);
    const blocks = exam.blocks.map((b, i) => {
      const sc = roots[i] ? global.Practice.score(roots[i]) : { correct: 0, total: 1, oks: [] };
      const w = b.weights || sc.oks.map(() => 1 / Math.max(1, sc.oks.length));
      const pts = b.pts * sc.oks.reduce((s, ok, k) => s + (ok ? (w[k] || 0) : 0), 0);
      return { name: b.name, pts, max: b.pts, correct: sc.correct, total: sc.total };
    });
    const total = (test ? test.pts : 0) + blocks.reduce((s, b) => s + b.pts, 0);
    return { test, blocks, total };
  }
  function paintGrade() {
    const box = $('exam-grade');
    if (!box) return;
    box.hidden = !state.examDelivered;
    if ($('btn-deliver-exam')) $('btn-deliver-exam').disabled = state.examDelivered;
    if (!state.examDelivered) return;
    const g = examGrade();
    box.innerHTML = `
      <div class="grade-main"><span>Nota</span><strong>${fmt(g.total)}</strong><span>/ 10</span></div>
      <ul class="grade-list">
        ${g.test ? `<li>Test: ${g.test.correct} encerts, ${g.test.wrong} errors, ${g.test.blank} en blanc → <strong>${fmt(g.test.pts)}</strong> / 4</li>` : ''}
        ${g.blocks.map(b => `<li>${b.name}: ${b.correct}/${b.total} apartats → <strong>${fmt(b.pts)}</strong> / ${fmt(b.max)}</li>`).join('')}
      </ul>
      <p class="muted">Correcció automàtica de les respostes finals. A l'examen real també compten el plantejament i els passos (una bona idea amb un error de càlcul treu punts parcials). Ara pots obrir la solució de cada apartat.</p>`;
  }
  function deliverExam() {
    if (!state.exam || state.examDelivered) return;
    pauseTimer();
    state.examDelivered = true;
    $$('#exam-paper .practice').forEach(root => global.Practice.checkAll(root));
    const set = document.querySelector('#exam-paper .mcq-set');
    if (set) global.McqUI.reveal(set, true);
    paintGrade();
    const box = $('exam-grade');
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- exercicis guiats ---------------- */
  function solToggle(cls, i, label) {
    return `<div class="past-tools"><button type="button" class="btn small ghost ${cls}" data-ex="${i}">${label || 'Mostra la solució'}</button></div>`;
  }
  function renderDossier() {
    const topic = state.dossierTopic;
    $$('#dossier-topics .mode-chip').forEach(chip => chip.classList.toggle('active', chip.dataset.dossier === topic));
    if (state.dossierRendered === topic) return;
    state.dossierRendered = topic;
    const paper = $('dossier-paper');
    if (!paper) return;
    const list = (global.Dossier && global.Dossier[topic]) || [];
    paper.innerHTML = list.map((ex, i) => `
      <section class="exam-exercise">
        <h2>${ex.num} · ${ex.title}</h2>
        ${ex.built.statementHTML}
        ${global.Practice.render(global.ExamGen.spec(ex.built, { title: 'Resol-ho tu' }))}
        ${solToggle('dossier-sol-toggle', i, 'Mostra tota la solució')}
        <div class="past-solution" data-ex="${i}" hidden>${ex.built.solutionHTML}</div>
        ${ex.note ? `<div class="tip">${ex.note}</div>` : ''}
      </section>`).join('');
  }
  function selectDossierTopic(topic) {
    if (!DOSSIER_TOPICS.includes(topic)) return;
    state.dossierTopic = topic;
    renderDossier();
    updateHashSilently('dossier', topic);
  }
  function handleDossierClick(e) {
    const toggle = e.target.closest('.dossier-sol-toggle');
    if (!toggle) return;
    const box = document.querySelector('#dossier-paper .past-solution[data-ex="' + toggle.dataset.ex + '"]');
    if (!box) return;
    box.hidden = !box.hidden;
    toggle.textContent = box.hidden ? 'Mostra tota la solució' : 'Amaga la solució';
  }

  /* ---------------- exàmens reals ---------------- */
  function pastExam() { const list = global.PastExams.list; return list.find(e => e.id === state.past) || list[0]; }
  function renderPast() {
    const exam = pastExam();
    state.past = exam.id;
    if (state.pastRendered === exam.id) return;
    state.pastRendered = exam.id;
    const years = $('past-years');
    if (years) {
      years.innerHTML = '<span class="toolbar-label">Examen:</span>' + global.PastExams.list.map(e =>
        '<button type="button" class="mode-chip' + (e.id === exam.id ? ' active' : '') + '" data-past="' + e.id + '">' + e.course + '</button>').join('');
    }
    const paper = $('past-paper');
    if (!paper) return;
    const mcq = exam.mcq ? `
      <section class="exam-exercise">
        <h2>Preguntes de test</h2>
        <p class="muted">Clica una opció per veure si és correcta i la solució.</p>
        ${global.McqUI.render(exam.mcq)}
      </section>` : '';
    const exercises = exam.exercises.map((ex, i) => `
      <section class="exam-exercise">
        <h2>${ex.title} <span class="pts">(${typeof ex.pts === 'number' ? ex.pts + ' punts' : ex.pts + ' punts'})</span></h2>
        ${ex.statementHTML}
        ${global.Practice.render(global.ExamGen.spec(ex, { title: 'Resol-ho tu' }))}
        ${solToggle('past-sol-toggle', i, 'Mostra tota la solució')}
        <div class="past-solution" data-ex="${i}" hidden>${ex.solutionHTML}</div>
      </section>`).join('');
    paper.innerHTML = `
      <div class="exam-paper-head">
        <div class="exam-meta"><div><strong>Càlcul</strong></div><div class="muted">Segon parcial</div></div>
        <div class="exam-meta right"><div>Curs ${exam.course}</div><div class="muted">${exam.date}</div></div>
      </div>
      <div class="exam-title">SEGON PARCIAL</div>
      ${exam.note ? '<p class="past-note">' + exam.note + '</p>' : ''}
      ${mcq}${exercises}`;
  }
  function selectPast(id) { state.past = id; renderPast(); updateHashSilently('anteriors', id); }
  function handlePastClick(e) {
    const toggle = e.target.closest('.past-sol-toggle');
    if (!toggle) return;
    const box = document.querySelector('#past-paper .past-solution[data-ex="' + toggle.dataset.ex + '"]');
    if (!box) return;
    box.hidden = !box.hidden;
    toggle.textContent = box.hidden ? 'Mostra tota la solució' : 'Amaga la solució';
  }

  /* ---------------- temporitzador ---------------- */
  function formatTimer(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function paintTimer() {
    if ($('timer-value')) $('timer-value').textContent = formatTimer(state.timer.seconds);
    const t = $('timer-toggle');
    if (t) { t.textContent = state.timer.running ? '❚❚' : (state.timer.seconds <= 0 ? '↺' : '▶'); t.setAttribute('aria-label', state.timer.running ? 'Pausar temporitzador' : 'Iniciar temporitzador'); }
    if ($('exam-timer')) $('exam-timer').title = state.timer.seconds <= 0 ? 'Temps esgotat' : 'Temporitzador de l\'examen';
  }
  function tickTimer() {
    if (!state.timer.running) return;
    state.timer.seconds -= 1;
    if (state.timer.seconds <= 0) { state.timer.seconds = 0; state.timer.running = false; if (state.timer.id) { clearInterval(state.timer.id); state.timer.id = null; } }
    paintTimer();
  }
  function startTimer() {
    if (state.timer.running) return;
    if (state.timer.seconds <= 0) state.timer.seconds = state.timer.total;
    state.timer.running = true;
    if (state.timer.id) clearInterval(state.timer.id);
    state.timer.id = setInterval(tickTimer, 1000);
    paintTimer();
  }
  function pauseTimer() {
    state.timer.running = false;
    if (state.timer.id) { clearInterval(state.timer.id); state.timer.id = null; }
    paintTimer();
  }
  function resetTimer() { pauseTimer(); state.timer.seconds = state.timer.total; paintTimer(); }

  /* ---------------- esdeveniments ---------------- */
  function on(id, ev, fn) { const el = $(id); if (el) el.addEventListener(ev, fn); }
  function bind() {
    on('theme-toggle', 'click', toggleTheme);
    $$('.nav-link, .footer-links button').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.view)));
    document.addEventListener('click', e => {
      const viewLink = e.target.closest('a[data-view-link]');
      if (viewLink) { e.preventDefault(); navigate(viewLink.dataset.viewLink, { theory: viewLink.dataset.theory, topic: viewLink.dataset.topic, mode: viewLink.dataset.mode }); return; }
      const go = e.target.closest('[data-go]');
      if (go) { navigate(go.dataset.go, { theory: go.dataset.theory, topic: go.dataset.topic, mode: go.dataset.mode }); return; }
      const skillBtn = e.target.closest('.skill-toggle');
      if (skillBtn) { const card = skillBtn.closest('.mini-card[data-skill]'); if (card) toggleSkill(card.dataset.skill); }
    });
    $$('.theory-tab[data-theory]').forEach(tab => tab.addEventListener('click', () => selectTheory(tab.dataset.theory)));
    $$('.gen-tab').forEach(tab => tab.addEventListener('click', () => selectTopic(tab.dataset.topic)));
    on('gen-modes', 'click', e => { const chip = e.target.closest('.mode-chip'); if (chip) selectMode(chip.dataset.mode); });
    on('btn-new-exercise', 'click', () => { if (state.topic === 'test') generateQuiz(true); else generateExercise(true); });
    on('btn-another', 'click', () => generateExercise(true));
    on('btn-toggle-solution', 'click', toggleSolution);
    on('btn-reveal-quiz', 'click', revealQuiz);
    on('btn-new-quiz', 'click', () => generateQuiz(true));
    on('exam-format', 'click', e => {
      const chip = e.target.closest('[data-format]');
      if (!chip || chip.dataset.format === state.examFormat) return;
      state.examFormat = chip.dataset.format;
      paintFormats();
      newExam(true);
    });
    on('btn-new-exam', 'click', () => newExam(true));
    on('btn-show-exam-solutions', 'click', () => setExamSolutions(!state.examSolutions));
    on('btn-print-exam', 'click', () => { ensureExam(); global.print(); });
    on('exam-paper', 'practice:change', paintGrade);
    on('exam-paper', 'mcq:change', () => { if (state.examDelivered) paintGrade(); });
    on('btn-deliver-exam', 'click', deliverExam);
    on('timer-toggle', 'click', () => { if (state.timer.running) pauseTimer(); else startTimer(); });
    on('timer-reset', 'click', resetTimer);
    on('dossier-topics', 'click', e => { const chip = e.target.closest('.mode-chip'); if (chip) selectDossierTopic(chip.dataset.dossier); });
    on('dossier-paper', 'click', handleDossierClick);
    on('past-years', 'click', e => { const chip = e.target.closest('[data-past]'); if (chip) selectPast(chip.dataset.past); });
    on('past-paper', 'click', handlePastClick);
    global.addEventListener('hashchange', handleRoute);
  }

  function init() {
    generatedCount = readCount();
    paintCount();
    applyTheme(preferredTheme(), false);
    bind();
    paintTimer();
    handleRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
