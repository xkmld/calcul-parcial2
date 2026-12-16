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

  function renderNow(el) {
    if (!global.renderMathInElement || !el) return;
    try { global.renderMathInElement(el, OPTS); } catch (e) { if (global.console) console.error(e); }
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
  global.MathRender = { render: renderNow };
})(typeof window !== 'undefined' ? window : globalThis);
