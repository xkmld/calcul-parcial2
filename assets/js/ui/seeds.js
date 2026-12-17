/* ============================================================
   Càlcul · Parcial 2 (v2) — Llavors (seeds) i exercicis desats
   ------------------------------------------------------------
   Cada exercici, test o parcial es genera a partir d'una llavor
   de 32 bits. El codi que es mostra té la forma

       INT-RACIONALS-1Z4K8QA-7FX
       │   │         │       └─ control (3 car.): empremta del contingut
       │   │         └─ llavor en base 36
       │   └─ tipus d'exercici (mode del generador)
       └─ bloc: INT, EDO, TEST o PARCIAL

   · La llavor reprodueix exactament el mateix exercici (els
     generadors només fan servir el RNG amb llavor).
   · El codi de control és un hash de l'exercici generat: si en
     tornar-lo a carregar el resultat no coincideix (errada en
     copiar el codi o versió diferent del generador), es detecta
     i s'avisa. Mai es mostra en silenci un exercici diferent.
   · Els exercicis desats guarden també una còpia del contingut
     (enunciat i solució), per no perdre'ls mai.
   ============================================================ */
(function (global) {
  'use strict';

  const GEN_VERSION = 'calcul-p2-v2.0';
  const STORE_KEY = 'calcul-parcial2-v2-desats';

  /* Blocs i modes vàlids. Els noms formen part del codi: no es poden
     canviar ni treure (es poden afegir modes nous al final). */
  const KINDS = {
    INT: { topic: 'integrals', label: 'Integrals', modes: ['MIX', 'TFC', 'RACIONALS', 'PARTS', 'CANVI', 'AREES', 'VOLUMS', 'NOUS'] },
    EDO: { topic: 'edos', label: 'EDO', modes: ['MIX', 'SEPARABLES', 'LINEALS', 'SEGON', 'MODELS', 'NOUS'] },
    TEST: { topic: 'test', label: 'Test', modes: ['ALL', 'INT', 'EDO', 'NOU'] },
    PARCIAL: { topic: 'examen', label: 'Parcial', modes: ['2026', '2024', 'REC'] }
  };
  const KIND_OF_TOPIC = { integrals: 'INT', edos: 'EDO', test: 'TEST', examen: 'PARCIAL' };

  /* ---------- llavors noves: aleatorietat de veritat ---------- */
  function newSeed() {
    try {
      const a = new Uint32Array(1);
      global.crypto.getRandomValues(a);
      return a[0] >>> 0;
    } catch (e) {
      return (Math.floor(Math.random() * 4294967296) >>> 0);
    }
  }

  /* ---------- hash estable (cyrb53) ---------- */
  function hash(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).toUpperCase();
  }

  /* Empremta del contingut d'un exercici / test / parcial.
     Els decimals s'arrodoneixen a 9 xifres significatives: així
     l'empremta no depèn de l'última xifra que calcula cada
     navegador (Chrome, Firefox, Safari) amb exp, sin, log… */
  const roundNums = (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toPrecision(9)) : v);
  const stable = x => JSON.stringify(x, roundNums);
  function fingerprint(kind, obj) {
    if (kind === 'TEST') return hash(stable((obj || []).map(q => [q.q, q.options, q.answer, q.sol])));
    if (kind === 'PARCIAL') return hash(obj.statementHTML + '§' + obj.solutionHTML + '§' + stable((obj.mcq || []).map(q => [q.q, q.options, q.answer])));
    const answers = (obj.parts || []).map(p => (p.fields || []).map(f => [f.type, f.answer, f.answers]));
    return hash(obj.statementHTML + '§' + obj.solutionHTML + '§' + stable(answers));
  }

  function checkOf(kind, mode, seed, fp) {
    return hash(kind + '|' + mode + '|' + seed + '|' + fp).slice(-3).padStart(3, '0');
  }

  /* ---------- codi ↔ objecte ---------- */
  function seedTo36(seed) { return (seed >>> 0).toString(36).toUpperCase(); }

  function encode(kind, mode, seed, fp) {
    const base = kind + '-' + mode + '-' + seedTo36(seed);
    return fp ? base + '-' + checkOf(kind, mode, seed >>> 0, fp) : base;
  }

  class CodeError extends Error {}

  function parse(raw) {
    const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, '').replace(/[–—_]/g, '-');
    if (!code) throw new CodeError('Escriu un codi.');
    const parts = code.split('-');
    if (parts.length < 3 || parts.length > 4) throw new CodeError('El codi ha de tenir la forma BLOC-TIPUS-LLAVOR-CONTROL (p. ex. INT-RACIONALS-1Z4K8QA-7FX).');
    const [kind, mode, s36, check] = parts;
    const K = KINDS[kind];
    if (!K) throw new CodeError('Bloc desconegut «' + kind + '». Ha de ser INT, EDO, TEST o PARCIAL.');
    if (!K.modes.includes(mode)) throw new CodeError('Tipus desconegut «' + mode + '» per al bloc ' + kind + '. Vàlids: ' + K.modes.join(', ') + '.');
    if (!/^[0-9A-Z]{1,7}$/.test(s36)) throw new CodeError('La llavor «' + s36 + '» no és vàlida.');
    const seed = parseInt(s36, 36);
    if (!Number.isFinite(seed) || seed > 4294967295) throw new CodeError('La llavor «' + s36 + '» és massa gran.');
    if (check !== undefined && !/^[0-9A-Z]{3}$/.test(check)) throw new CodeError('El codi de control «' + check + '» ha de tenir 3 caràcters.');
    return { kind, mode, seed: seed >>> 0, check: check || null, topic: K.topic };
  }

  /* Comprova que l'exercici regenerat és el mateix que va produir el codi */
  function verify(parsed, fp) {
    if (!parsed.check) return 'unchecked';
    return checkOf(parsed.kind, parsed.mode, parsed.seed, fp) === parsed.check ? 'ok' : 'mismatch';
  }

  /* ---------- exercicis desats (localStorage) ---------- */
  function readAll() {
    try {
      const list = JSON.parse(global.localStorage.getItem(STORE_KEY) || '[]');
      return Array.isArray(list) ? list.filter(r => r && typeof r.code === 'string') : [];
    } catch (e) { return []; }
  }
  function writeAll(list) {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  function isSaved(code) { return readAll().some(r => r.code === code); }
  function save(rec) {
    const list = readAll().filter(r => r.code !== rec.code);
    list.unshift(Object.assign({ savedAt: new Date().toISOString(), ver: GEN_VERSION }, rec));
    if (writeAll(list)) return true;
    // si no hi cap, desa sense la còpia del contingut
    list[0] = Object.assign({}, list[0], { snapshot: null });
    return writeAll(list);
  }
  function remove(code) { writeAll(readAll().filter(r => r.code !== code)); }
  function update(code, patch) { writeAll(readAll().map(r => (r.code === code ? Object.assign({}, r, patch) : r))); }
  function get(code) { return readAll().find(r => r.code === code) || null; }

  function exportJSON() {
    return JSON.stringify({ app: 'calcul-parcial2', ver: GEN_VERSION, exportedAt: new Date().toISOString(), items: readAll() }, null, 1);
  }
  function importJSON(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new CodeError('El fitxer no és un JSON vàlid.'); }
    const items = Array.isArray(data) ? data : data && Array.isArray(data.items) ? data.items : null;
    if (!items) throw new CodeError('El fitxer no conté exercicis desats.');
    const list = readAll();
    let added = 0;
    items.forEach(it => {
      if (!it || typeof it.code !== 'string') return;
      try { parse(it.code); } catch (e) { return; }
      if (list.some(r => r.code === it.code)) return;
      list.push(it); added++;
    });
    list.sort((a, b) => String(b.savedAt || '').localeCompare(String(a.savedAt || '')));
    if (!writeAll(list)) throw new CodeError('No hi ha prou espai al navegador per importar-ho tot.');
    return added;
  }

  global.Seeds = {
    GEN_VERSION, KINDS, KIND_OF_TOPIC, CodeError,
    newSeed, hash, fingerprint, checkOf, encode, parse, verify, seedTo36,
    readAll, save, remove, update, get, isSaved, exportJSON, importJSON
  };
})(typeof window !== 'undefined' ? window : globalThis);
