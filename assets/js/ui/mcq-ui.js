/* ============================================================
   Càlcul · Parcial 2 — Component de preguntes de test
   · mode pràctica: en clicar una opció es diu si és correcta
   · mode examen: només se selecciona (tornar a clicar = en blanc)
     i es corregeix en entregar (+0,8 / −0,2 / 0)
   ============================================================ */
(function (global) {
  'use strict';
  const LET = 'abcdefgh';

  function render(questions, opts) {
    opts = opts || {};
    return `<div class="mcq-set${opts.exam ? ' exam-mode' : ''}">` + questions.map((q, i) => `
      <div class="mcq-item" data-answer="${q.answer}">
        <div class="mcq-q"><span class="q-letter">${i + 1}.</span> <span>${q.q}</span>${q.topic ? `<span class="mcq-topic">${q.topic}</span>` : ''}</div>
        <div class="mcq-opts">${q.options.map((o, k) => `<button type="button" class="mcq-opt" data-i="${k}"><span class="mcq-let">(${LET[k]})</span> <span>${o}</span></button>`).join('')}</div>
        <div class="theory-feedback" hidden></div>
        <div class="mcq-sol" hidden>${q.solV || q.sol}</div>
      </div>`).join('') + '</div>';
  }

  function markItem(item, reveal) {
    const ans = Number(item.dataset.answer);
    const sel = item.querySelector('.mcq-opt.selected');
    item.querySelectorAll('.mcq-opt').forEach(b => {
      b.classList.toggle('correct-answer', reveal && Number(b.dataset.i) === ans);
      b.classList.toggle('wrong', reveal && b === sel && Number(b.dataset.i) !== ans);
    });
    const fb = item.querySelector('.theory-feedback');
    const sol = item.querySelector('.mcq-sol');
    if (!reveal) { fb.hidden = true; sol.hidden = true; return; }
    sol.hidden = false;
    fb.hidden = false;
    if (!sel) { fb.className = 'theory-feedback'; fb.textContent = 'En blanc (0 punts). Resposta correcta: (' + LET[ans] + ').'; }
    else if (Number(sel.dataset.i) === ans) { fb.className = 'theory-feedback good'; fb.textContent = 'Correcte (+0,8).'; }
    else { fb.className = 'theory-feedback bad'; fb.textContent = 'Incorrecte (−0,2). La correcta és la (' + LET[ans] + ').'; }
  }

  function reveal(root, on) {
    root.querySelectorAll('.mcq-item').forEach(item => markItem(item, on !== false));
    root.classList.toggle('revealed', on !== false);
  }

  function score(root) {
    let correct = 0, wrong = 0, blank = 0;
    root.querySelectorAll('.mcq-item').forEach(item => {
      const sel = item.querySelector('.mcq-opt.selected');
      if (!sel) blank++;
      else if (Number(sel.dataset.i) === Number(item.dataset.answer)) correct++;
      else wrong++;
    });
    return { correct, wrong, blank, total: correct + wrong + blank, pts: Math.max(0, 0.8 * correct - 0.2 * wrong) };
  }

  document.addEventListener('click', e => {
    const opt = e.target.closest('.mcq-opt');
    if (!opt) return;
    const set = opt.closest('.mcq-set');
    const item = opt.closest('.mcq-item');
    if (!set || !item || set.classList.contains('locked')) return;
    const was = opt.classList.contains('selected');
    item.querySelectorAll('.mcq-opt').forEach(b => b.classList.remove('selected'));
    if (set.classList.contains('exam-mode')) {
      if (!was) opt.classList.add('selected');
      if (set.classList.contains('revealed')) markItem(item, true);
      set.dispatchEvent(new CustomEvent('mcq:change', { bubbles: true }));
      return;
    }
    opt.classList.add('selected');
    markItem(item, true);
  });

  global.McqUI = { render, reveal, score };
})(typeof window !== 'undefined' ? window : globalThis);
