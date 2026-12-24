/* ============================================================
   Càlcul · Parcial 2 (v2) — Controlador de la interfície
   v2: cada exercici, test i parcial té un codi amb llavor (Seeds)
   que el reprodueix exactament, i es pot desar.
   ============================================================ */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const VIEWS = ['inici', 'prioritats', 'teoria', 'generador', 'dossier', 'examen', 'anteriors', 'desats', 'formulari'];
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
    desats: 'Exercicis desats · Càlcul',
    formulari: 'Formulari · Càlcul'
  };
  const BADGES = { integrals: 'Integrals', edos: 'EDO' };
  const MODES = {
    integrals: [['mix', 'Problema tipus parcial'], ['tfc', 'Teorema fonamental'], ['racionals', 'Fraccions simples'], ['parts', 'Per parts'], ['canvi', 'Canvi de variable i trig.'], ['arees', 'Àrees'], ['volums', 'Volums'], ['nous', '★ Novetats 2025/26']],
    edos: [['mix', 'Problema tipus parcial'], ['separables', 'Separables'], ['lineals', 'Lineals 1r ordre'], ['segon', '2n ordre'], ['models', 'Models aplicats'], ['nous', '★ Novetats 2025/26']],
    test: [['all', 'Tot'], ['int', 'Integrals'], ['edo', 'EDO'], ['nou', '★ Novetats 2025/26']]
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
  const Seeds = global.Seeds;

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
  function routeHash(view, arg, code) { return '#' + view + (arg ? '/' + encodeURIComponent(arg) : '') + (code ? '/' + encodeURIComponent(code) : ''); }
  function updateHashSilently(view, arg, code) {
    const target = routeHash(view, arg, code);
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
    let view = 'inici', arg = '', code = '';
    if (raw) {
      const parts = raw.split('/');
      try {
        view = decodeURIComponent(parts[0] || 'inici');
        arg = decodeURIComponent(parts[1] || '');
        code = decodeURIComponent(parts.slice(2).join('/') || '');
      } catch (e) { view = 'inici'; arg = ''; code = ''; }
    }
    if (VIEWS.indexOf(view) === -1) { view = 'inici'; arg = ''; code = ''; }
    // #examen/CODI: el codi va directament després de la vista
    if (view === 'examen' && arg && !code) { code = arg; arg = ''; }
    return { view, arg, code };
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
    const { view, arg, code } = parseRoute();
    // Un codi a l'URL té prioritat: reprodueix exactament aquell exercici
    if (code && (view === 'generador' || view === 'examen')) {
      const cur = view === 'examen' ? state.exam : (state.topic === 'test' ? state.quiz : state.exercise);
      const curCode = cur && cur.seedInfo ? cur.seedInfo.code : '';
      if (code.toUpperCase() !== curCode && code.toUpperCase() !== (cur && cur.seedInfo && cur.seedInfo.typed)) {
        if (state.view === 'examen' && view !== 'examen') pauseTimer();
        state.view = view;
        if (loadCode(code, { fromRoute: true })) return;
      }
    }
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
    if (view === 'desats') renderSaved();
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
      else { paintSeedBar('quiz'); syncHash(); }
      return;
    }
    if (!state.exercise || state.exercise.topicKey !== state.topic || state.exercise.modeKey !== state.modes[state.topic]) generateExercise(true);
    else { renderExercise(state.exercise); syncHash(); }
  }
  function selectTopic(topic) {
    if (!TOPICS.includes(topic)) return;
    if (state.topic !== topic) { state.topic = topic; state.exercise = null; state.quiz = null; state.solutionVisible = false; }
    renderGenerator();
    syncHash();
  }
  function selectMode(mode) {
    if (state.modes[state.topic] === mode) return;
    state.modes[state.topic] = mode;
    paintModes();
    if (state.topic === 'test') generateQuiz(true); else generateExercise(true);
  }

  /* ---------------- llavors ----------------
     Tot el que es genera passa per aquí: build*(…, seed) és pur
     (només depèn de la llavor), i fresh() tria llavors noves de
     veritat aleatòries per mantenir la varietat d'exercicis. */
  function buildExercise(topic, mode, seed) {
    const rng = new global.Rand.RNG(seed);
    if (mode === 'nous') return global.NouEx.generate(rng, topic);
    const opts = mode && mode !== 'mix' ? { template: mode } : {};
    if (topic === 'integrals') return global.IntEx.generate(rng, opts);
    if (topic === 'edos') return global.OdeEx.generate(rng, opts);
    return null;
  }
  function buildQuiz(mode, seed) {
    if (mode === 'nou') return global.NouEx.quizSet(5, new global.Rand.RNG(seed));
    return global.MCQ.generateSet(5, new global.Rand.RNG(seed), mode === 'all' ? null : mode);
  }
  function buildExam(format, seed) { return global.ExamGen.generate(new global.Rand.RNG(seed), format); }
  function fresh(build) {
    for (let i = 0; i < 8; i++) {
      const seed = Seeds.newSeed();
      const out = safeRun(() => build(seed), null);
      if (out) return { out, seed };
    }
    return null;
  }
  function stamp(obj, kind, mode, seed, extra) {
    const fp = Seeds.fingerprint(kind, obj);
    const code = Seeds.encode(kind, String(mode).toUpperCase(), seed, fp);
    const info = Object.assign({ kind, mode: String(mode).toUpperCase(), seed, fp, code, status: 'new' }, extra || {});
    if (Array.isArray(obj)) Object.defineProperty(obj, 'seedInfo', { value: info, writable: true, enumerable: false });
    else obj.seedInfo = info;
    return obj;
  }
  function currentFor(target) { return target === 'exam' ? state.exam : target === 'quiz' ? state.quiz : state.exercise; }
  function syncHash() {
    if (state.view === 'generador') {
      const cur = state.topic === 'test' ? state.quiz : state.exercise;
      updateHashSilently('generador', state.topic, cur && cur.seedInfo ? cur.seedInfo.code : '');
    } else if (state.view === 'examen') {
      updateHashSilently('examen', state.exam && state.exam.seedInfo ? state.exam.seedInfo.code : '');
    }
  }

  function generateExercise(countIt, seed) {
    if (state.topic === 'test') { generateQuiz(countIt, seed); return true; }
    const topic = state.topic, mode = state.modes[topic];
    let ex = null;
    if (seed !== undefined) { ex = safeRun(() => buildExercise(topic, mode, seed), null); if (!ex) return false; }
    else { const r = fresh(sd => buildExercise(topic, mode, sd)); if (!r) return false; ex = r.out; seed = r.seed; }
    ex.topicKey = topic;
    ex.modeKey = mode;
    stamp(ex, Seeds.KIND_OF_TOPIC[topic], mode, seed);
    state.exercise = ex;
    state.solutionVisible = false;
    renderExercise(ex);
    syncHash();
    if (countIt) bumpCount(1);
    return true;
  }
  function renderExercise(ex) {
    if ($('exercise-badge')) $('exercise-badge').textContent = BADGES[ex.topicKey] || 'Exercici';
    if ($('exercise-title')) $('exercise-title').textContent = ex.title || '';
    const statement = $('exercise-statement'), solution = $('exercise-solution');
    const fresh = state.renderedExercise !== ex;
    state.renderedExercise = ex;
    if (statement && fresh) statement.innerHTML = (ex.statementHTML || '') + global.Practice.render(global.ExamGen.spec(ex, { title: 'Resol-ho tu' }));
    if (solution) {
      if (fresh) solution.innerHTML = ex.viewSolutionHTML || ex.solutionHTML || '';
      solution.hidden = !state.solutionVisible;
    }
    if ($('btn-toggle-solution')) $('btn-toggle-solution').textContent = state.solutionVisible ? 'Amaga la solució' : 'Mostra tota la solució';
    paintSeedBar('exercise');
  }
  function toggleSolution() { state.solutionVisible = !state.solutionVisible; if (state.exercise) renderExercise(state.exercise); }

  /* ---------------- test ---------------- */
  function generateQuiz(countIt, seed) {
    const mode = state.modes.test;
    let set = null;
    if (seed !== undefined) { set = safeRun(() => buildQuiz(mode, seed), null); if (!set) return false; }
    else { const r = fresh(sd => buildQuiz(mode, sd)); if (!r) return false; set = r.out; seed = r.seed; }
    stamp(set, 'TEST', mode, seed);
    state.quiz = set;
    state.quizFilterUsed = mode;
    state.quizRevealed = false;
    const list = $('quiz-list');
    if (list) list.innerHTML = global.McqUI.render(set) + '<p class="muted mcq-note">Clica una opció: et diem si és correcta i et mostrem la solució. Puntuació a l\'examen: +0,8 encert, −0,2 error.</p>';
    if ($('btn-reveal-quiz')) $('btn-reveal-quiz').textContent = 'Mostra solucions';
    paintSeedBar('quiz');
    syncHash();
    if (countIt) bumpCount(1);
    return true;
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
    else { if (state.examPainted !== state.exam) paintExam(); syncHash(); }
  }
  function paintFormats() {
    const box = $('exam-format');
    if (!box) return;
    const F = global.ExamGen.FORMATS;
    box.innerHTML = '<span class="toolbar-label">Format:</span>' + Object.keys(F).map(k =>
      '<button type="button" class="mode-chip' + (k === state.examFormat ? ' active' : '') + '" data-format="' + k + '">' + F[k].label + '</button>').join('');
  }
  function newExam(countIt, seed) {
    const format = state.examFormat;
    let exam = null;
    if (seed !== undefined) { exam = safeRun(() => buildExam(format, seed), null); if (!exam) return false; }
    else { const r = fresh(sd => buildExam(format, sd)); if (!r) return false; exam = r.out; seed = r.seed; }
    stamp(exam, 'PARCIAL', format, seed);
    state.exam = exam;
    state.examSolutions = false;
    state.examDelivered = false;
    state.timer.total = exam.minutes * 60;
    paintExam();
    resetTimer();
    syncHash();
    if (countIt) bumpCount(1);
    return true;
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
    paintSeedBar('exam');
    paintGrade();
    if (solutions) { solutions.innerHTML = state.exam.viewSolutionHTML || state.exam.solutionHTML; solutions.hidden = !state.examSolutions; }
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


  /* ---------------- codi de l'exercici, desar i carregar ---------------- */
  const SEED_BAR = { exercise: 'seed-bar-exercise', quiz: 'seed-bar-quiz', exam: 'seed-bar-exam' };
  const TEST_LABEL = { all: 'Integrals i EDO', int: 'Integrals', edo: 'EDO', nou: 'Novetats 2025/26' };

  function showToast(msg, kind) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.hidden = false;
    clearTimeout(showToast.id);
    showToast.id = setTimeout(() => { t.hidden = true; }, kind === 'bad' ? 6000 : 2600);
  }
  function copyText(text) {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    };
    if (global.navigator && global.navigator.clipboard && global.isSecureContext) {
      return global.navigator.clipboard.writeText(text).then(() => true, () => fallback());
    }
    return Promise.resolve(fallback());
  }
  function linkFor(info) {
    const base = global.location.href.split('#')[0];
    if (info.kind === 'PARCIAL') return base + routeHash('examen', info.code);
    return base + routeHash('generador', Seeds.KINDS[info.kind].topic, info.code);
  }
  function titleFor(target, obj) {
    const info = obj.seedInfo;
    if (target === 'exam') return 'Parcial · ' + global.ExamGen.FORMATS[info.mode].label;
    if (target === 'quiz') return 'Test · ' + TEST_LABEL[info.mode.toLowerCase()];
    return (BADGES[obj.topicKey] || 'Exercici') + ' · ' + (obj.title || '');
  }
  function snapshotOf(target, obj) {
    if (target === 'quiz') return { mcq: obj.map(q => ({ q: q.q, options: q.options, answer: q.answer, sol: q.solV || q.sol, topic: q.topic })) };
    if (target === 'exam') return { statementHTML: obj.statementHTML, solutionHTML: obj.viewSolutionHTML || obj.solutionHTML, mcq: obj.mcq };
    return { statementHTML: obj.statementHTML, solutionHTML: obj.viewSolutionHTML || obj.solutionHTML };
  }
  function statusHTML(info) {
    if (info.status === 'ok') return '<span class="seed-status ok" title="L\'exercici regenerat coincideix exactament amb el del codi">✓ Verificat</span>';
    if (info.status === 'mismatch') return '<span class="seed-status bad">⚠ No coincideix</span>';
    if (info.status === 'unchecked') return '<span class="seed-status warn" title="El codi no tenia els 3 caràcters de control">Sense control</span>';
    return '';
  }
  function paintSeedBar(target) {
    const el = $(SEED_BAR[target]);
    const cur = currentFor(target);
    if (!el) return;
    if (!cur || !cur.seedInfo) { el.hidden = true; return; }
    const info = cur.seedInfo;
    const saved = Seeds.isSaved(info.code);
    let warn = '';
    if (info.status === 'mismatch') {
      const rec = info.typed ? Seeds.get(info.typed) : null;
      warn = `<div class="seed-warn">El codi <code>${esc(info.typed || '')}</code> no correspon a aquest exercici: o bé hi ha una errada en copiar-lo, o es va crear amb una altra versió del generador. L'exercici que veus és el de la llavor <code>${Seeds.seedTo36(info.seed)}</code>, i el seu codi correcte és <code>${info.code}</code>.` +
        (rec && rec.snapshot ? ` <button type="button" class="link-btn" data-seed-act="snapshot" data-code="${esc(info.typed)}">Veure la còpia desada de l'exercici original →</button>` : '') + '</div>';
    }
    el.hidden = false;
    el.innerHTML = `
      <div class="seed-main">
        <span class="seed-label">Codi</span>
        <code class="seed-code" title="Llavor ${info.seed} · ${Seeds.GEN_VERSION}">${info.code}</code>
        ${statusHTML(info)}
      </div>
      <div class="seed-actions">
        <button type="button" class="btn tiny ghost" data-seed-act="copy" data-target="${target}">Copia el codi</button>
        <button type="button" class="btn tiny ghost" data-seed-act="link" data-target="${target}">Copia l'enllaç</button>
        <button type="button" class="btn tiny ${saved ? 'ghost seed-saved' : 'primary'}" data-seed-act="save" data-target="${target}" aria-pressed="${saved}">${saved ? '★ Desat' : '☆ Desa'}</button>
      </div>${warn}`;
  }
  function toggleSave(target) {
    const obj = currentFor(target);
    if (!obj || !obj.seedInfo) return;
    const info = obj.seedInfo;
    if (Seeds.isSaved(info.code)) {
      if (!global.confirm('Vols treure aquest exercici dels desats?\n' + info.code)) return;
      Seeds.remove(info.code);
      showToast('Tret dels desats.');
    } else {
      const ok = Seeds.save({ code: info.code, kind: info.kind, mode: info.mode, seed: info.seed, fp: info.fp, title: titleFor(target, obj), snapshot: snapshotOf(target, obj) });
      showToast(ok ? 'Desat! El trobaràs a «Desats».' : 'No s\'ha pogut desar (el navegador no deixa guardar dades).', ok ? 'good' : 'bad');
    }
    paintSeedBar(target);
    paintSavedCount();
  }
  function handleSeedAction(btn) {
    const act = btn.dataset.seedAct, target = btn.dataset.target;
    const obj = target ? currentFor(target) : null;
    if (act === 'copy' && obj) copyText(obj.seedInfo.code).then(ok => showToast(ok ? 'Codi copiat: ' + obj.seedInfo.code : 'Copia\'l a mà: ' + obj.seedInfo.code, ok ? 'good' : ''));
    else if (act === 'link' && obj) copyText(linkFor(obj.seedInfo)).then(ok => showToast(ok ? 'Enllaç copiat.' : 'No s\'ha pogut copiar l\'enllaç.', ok ? 'good' : 'bad'));
    else if (act === 'save') toggleSave(target);
    else if (act === 'snapshot') { navigate('desats'); showSnapshot(btn.dataset.code); }
  }

  /* Carrega un codi: regenera l'exercici amb la seva llavor i el verifica */
  function loadCode(raw, opts) {
    opts = opts || {};
    let parsed;
    try { parsed = Seeds.parse(raw); }
    catch (e) { showToast(e instanceof Seeds.CodeError ? e.message : 'Codi no vàlid.', 'bad'); return false; }
    const typed = Seeds.encode(parsed.kind, parsed.mode, parsed.seed) + (parsed.check ? '-' + parsed.check : '');
    let ok, target, view;
    if (parsed.kind === 'PARCIAL') {
      state.examFormat = parsed.mode; target = 'exam'; view = 'examen';
      pauseTimer();
      ok = newExam(true, parsed.seed);
    } else {
      state.topic = parsed.topic;
      state.modes[parsed.topic] = parsed.mode.toLowerCase();
      target = parsed.kind === 'TEST' ? 'quiz' : 'exercise'; view = 'generador';
      ok = parsed.kind === 'TEST' ? generateQuiz(true, parsed.seed) : generateExercise(true, parsed.seed);
    }
    if (!ok) { showToast('Aquest codi no genera cap exercici vàlid. Revisa\'l.', 'bad'); return false; }
    const info = currentFor(target).seedInfo;
    info.status = Seeds.verify(parsed, info.fp);
    info.typed = typed;
    if (!opts.fromRoute) {
      const hash = view === 'examen' ? routeHash('examen', info.code) : routeHash('generador', state.topic, info.code);
      try { global.history.pushState(null, '', hash); } catch (e) { /* res */ }
    }
    state.view = view;
    showView(view);
    paintSeedBar(target);
    if (info.status === 'ok') showToast('✓ Codi carregat i verificat: és exactament el mateix exercici.', 'good');
    else if (info.status === 'mismatch') showToast('⚠ Aquest codi no coincideix amb l\'exercici generat. Mira l\'avís sota l\'exercici.', 'bad');
    else showToast('Codi carregat (sense caràcters de control, no es pot verificar).');
    return true;
  }

  /* ---------------- vista «Desats» ---------------- */
  function paintSavedCount() {
    const n = Seeds.readAll().length;
    $$('[data-saved-count]').forEach(el => { el.textContent = String(n); });
  }
  function fmtDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('ca-ES', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });
  }
  function renderSaved() {
    paintSavedCount();
    const box = $('saved-list');
    if (!box) return;
    const list = Seeds.readAll();
    if (!list.length) {
      box.innerHTML = '<div class="saved-empty"><strong>Encara no has desat cap exercici.</strong><p class="muted">Al Generador, al Test o al Parcial, prem «☆ Desa» al costat del codi de l\'exercici.</p></div>';
      return;
    }
    box.innerHTML = list.map(r => {
      const K = Seeds.KINDS[r.kind] || { label: r.kind };
      return `
      <article class="saved-card" data-code="${esc(r.code)}">
        <div class="saved-top"><span class="tag ${r.kind === 'PARCIAL' ? 'amber' : r.kind === 'EDO' ? 'teal' : r.kind === 'TEST' ? 'red' : 'blue'}">${esc(K.label)}</span><strong>${esc(r.title || r.code)}</strong></div>
        <code class="seed-code">${esc(r.code)}</code>
        <div class="saved-meta muted">${r.savedAt ? 'Desat el ' + fmtDate(r.savedAt) : ''}</div>
        <input class="saved-note" type="text" maxlength="200" placeholder="Nota (p. ex. «el vaig fallar a l'apartat b»)" value="${esc(r.note || '')}" aria-label="Nota">
        <div class="saved-actions">
          <button type="button" class="btn small primary" data-saved-act="open">Obre</button>
          <button type="button" class="btn small ghost" data-saved-act="copy">Copia el codi</button>
          ${r.snapshot ? '<button type="button" class="btn small ghost" data-saved-act="snapshot">Còpia desada</button>' : ''}
          <button type="button" class="btn small ghost danger" data-saved-act="del">Esborra</button>
        </div>
      </article>`;
    }).join('');
  }
  function showSnapshot(code) {
    const rec = Seeds.get(code);
    const box = $('saved-preview');
    if (!box || !rec || !rec.snapshot) { showToast('No hi ha cap còpia desada d\'aquest exercici.', 'bad'); return; }
    const sn = rec.snapshot;
    let body = '';
    if (sn.mcq && !sn.statementHTML) body = global.McqUI.render(sn.mcq);
    else {
      body = sn.statementHTML || '';
      if (sn.mcq) body = body.replace(/<div class="mcq-slot"><\/div>/, global.McqUI.render(sn.mcq));
      body += '<h3 class="snapshot-sol-title">Solució</h3>' + (sn.solutionHTML || '');
    }
    box.hidden = false;
    box.innerHTML = `
      <div class="snapshot-head">
        <div><div class="eyebrow">Còpia desada · només lectura</div><h2>${esc(rec.title || rec.code)}</h2><code class="seed-code">${esc(rec.code)}</code></div>
        <button type="button" class="btn small ghost" data-saved-act="close-preview">Tanca</button>
      </div>
      <p class="muted">És el contingut exacte que tenies quan el vas desar. Per resoldre'l amb correcció automàtica, fes servir «Obre».</p>
      <div class="exam-paper snapshot-paper">${body}</div>`;
    const set = box.querySelector('.mcq-set');
    if (set) global.McqUI.reveal(set, true);
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function handleSavedClick(e) {
    const btn = e.target.closest('[data-saved-act]');
    if (!btn) return;
    const act = btn.dataset.savedAct;
    if (act === 'close-preview') { $('saved-preview').hidden = true; return; }
    const card = btn.closest('.saved-card');
    const code = card && card.dataset.code;
    if (!code) return;
    if (act === 'open') loadCode(code);
    else if (act === 'copy') copyText(code).then(ok => showToast(ok ? 'Codi copiat: ' + code : 'Copia\'l a mà: ' + code, ok ? 'good' : ''));
    else if (act === 'snapshot') showSnapshot(code);
    else if (act === 'del') {
      if (!global.confirm('Vols esborrar aquest exercici desat?\n' + code)) return;
      Seeds.remove(code);
      renderSaved();
      showToast('Esborrat.');
    }
  }
  function exportSaved() {
    const n = Seeds.readAll().length;
    if (!n) { showToast('No tens cap exercici desat per exportar.', 'bad'); return; }
    const blob = new Blob([Seeds.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'calcul-exercicis-desats-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast('Còpia de seguretat descarregada (' + n + ' exercicis).', 'good');
  }
  function importSaved(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const added = Seeds.importJSON(String(reader.result));
        renderSaved();
        showToast(added ? 'Importats ' + added + ' exercicis.' : 'No hi havia cap exercici nou per importar.', added ? 'good' : '');
      } catch (err) { showToast(err.message || 'No s\'ha pogut importar.', 'bad'); }
    };
    reader.readAsText(file);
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
        <div class="past-solution" data-ex="${i}" hidden>${ex.built.viewSolutionHTML || ex.built.solutionHTML}</div>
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
        <div class="past-solution" data-ex="${i}" hidden>${ex.viewSolutionHTML || ex.solutionHTML}</div>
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
    // llavors
    document.addEventListener('click', e => { const b = e.target.closest('[data-seed-act]'); if (b) handleSeedAction(b); });
    document.addEventListener('submit', e => {
      const form = e.target.closest('form.seed-load');
      if (!form) return;
      e.preventDefault();
      const input = form.querySelector('input');
      if (input && loadCode(input.value)) input.value = '';
    });
    on('saved-list', 'click', handleSavedClick);
    on('saved-preview', 'click', handleSavedClick);
    on('saved-list', 'change', e => {
      const inp = e.target.closest('.saved-note');
      if (!inp) return;
      const card = inp.closest('.saved-card');
      Seeds.update(card.dataset.code, { note: inp.value.slice(0, 200) });
      showToast('Nota desada.', 'good');
    });
    on('btn-export-saved', 'click', exportSaved);
    on('btn-import-saved', 'click', () => { const f = $('import-saved-file'); if (f) f.click(); });
    on('import-saved-file', 'change', e => { importSaved(e.target.files && e.target.files[0]); e.target.value = ''; });
    global.addEventListener('hashchange', handleRoute);
    global.addEventListener('storage', e => { if (e.key && e.key.indexOf('desats') !== -1) { paintSavedCount(); if (state.view === 'desats') renderSaved(); } });
  }

  function init() {
    generatedCount = readCount();
    paintCount();
    applyTheme(preferredTheme(), false);
    bind();
    paintTimer();
    paintSavedCount();
    handleRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
