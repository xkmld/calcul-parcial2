/* ============================================================
   Càlcul · Parcial 2 — Renderitzat de fórmules amb KaTeX
   Qualsevol contingut nou amb $…$ o $$…$$ es renderitza sol.
   ============================================================ */
(function (global) {
  'use strict';
  const OPTS = {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false }
    ],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input'],
    throwOnError: false,
    strict: 'ignore'
  };
  let pending = new Set();
  let scheduled = false;
  let observer = null;

  /* Retocs només de presentació (no canvien el contingut generat, i per
     tant tampoc l'empremta dels codis): \frac{X}{1} → X, \frac{1\pi}{…},
     i el factor buit (1 - \cos^{2}x)^{0}. */
  function topLevelSum(a) {
    let depth = 0;
    for (let i = 0; i < a.length; i++) {
      const ch = a[i];
      if (ch === '{' || ch === '(') depth++;
      else if (ch === '}' || ch === ')') depth--;
      else if (depth === 0 && i > 0 && (ch === '+' || ch === '-')) return true;
    }
    return false;
  }
  function tidyTeX(s) {
    let out = s.replace(/\(1 - \\(?:cos|sin)\^\{2\}x\)\^\{0\}/g, '')
      .replace(/\\frac\{1\\pi\}/g, '\\frac{\\pi}')
      .replace(/\\cdot -(\d+)(?![\d.])/g, '\\cdot (-$1)')          // 3\cdot -1 → 3\cdot(-1)
      .replace(/\)\^\{1\}/g, ')')                                   // (1 - t^2)^{1} → (1 - t^2)
      .replace(/([-+]) \((\d+)\)/g, '$1 $2')                         // r - (1) → r - 1
      .replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{\(((?:[^(){}]|\{[^{}]*\})*)\)\}/g, '\\frac{$1}{$2}'); // \frac{A}{(x - 3)} → \frac{A}{x - 3}
    if (out.indexOf('\\frac') === -1) return out;
    const re = /\\frac\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}\{1\}/g;
    out = out.replace(re, (m, a, off, str) => {
      const prev = str.slice(Math.max(0, off - 1), off);
      const needParens = topLevelSum(a) && /[A-Za-z0-9})\]]/.test(prev);
      return needParens ? '(' + a + ')' : a;
    });
    return out;
  }
  function tidyTree(el) {
    if (!el || !global.document.createTreeWalker) return;
    const w = global.document.createTreeWalker(el, 4 /* SHOW_TEXT */);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      const v = n.nodeValue;
      if (v && v.indexOf('$') !== -1) { const t = tidyTeX(v); if (t !== v) n.nodeValue = t; }
    });
  }

  function renderNow(el) {
    if (!global.renderMathInElement || !el) return;
    try { tidyTree(el); global.renderMathInElement(el, OPTS); } catch (e) { if (global.console) console.error(e); }
  }

  function flush() {
    scheduled = false;
    const list = Array.from(pending);
    pending = new Set();
    if (observer) observer.disconnect();
    list.forEach(el => { if (el.isConnected && /\$/.test(el.textContent)) renderNow(el); });
    if (observer) observer.observe(document.body, { childList: true, subtree: true });
  }

  function queue(el) {
    pending.add(el);
    if (!scheduled) { scheduled = true; (global.requestAnimationFrame || setTimeout)(flush); }
  }

  function start() {
    renderNow(document.body);
    observer = new MutationObserver(muts => {
      muts.forEach(m => m.addedNodes.forEach(n => {
        if (n.nodeType === 1) queue(n);
        else if (n.nodeType === 3 && n.parentElement) queue(n.parentElement);
      }));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  global.MathRender = { render: renderNow, tidyTeX };
})(typeof window !== 'undefined' ? window : globalThis);
