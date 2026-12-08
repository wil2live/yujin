/* 컴퓨터 생각을 화면 밖(Web Worker, js/ai-worker.js)에서 — 생각하는 동안 화면이 멈추지 않게(2026-11-29).
   Worker 를 못 쓰는 곳(오래된 브라우저 · 파일로 열기)이면 같은 엔진을 화면 안에서 돌림.
   PG_AI.ask(놀이 id, 'move'|'analyze'|'evalMove', [인자]) → Promise. 엔진은 games/ai/*-ai.js (PG_ENGINES). */
window.PG_AI = (function () {
  var w = null, broken = false, seq = 0, wait = {};
  function local(game, fn, args) { var E = window.PG_ENGINES && window.PG_ENGINES[game]; return E[fn].apply(null, args); }
  function worker() {
    if (w || broken || !window.Worker) return w;
    try {
      w = new Worker('js/ai-worker.js?v=20261208');
      w.onmessage = function (e) {
        var d = e.data, p = wait[d.id]; if (!p) return;
        delete wait[d.id]; clearTimeout(p.t);
        if (d.err) p.run(); else p.ok(d.res);
      };
      w.onerror = function () {
        broken = true; w = null;
        Object.keys(wait).forEach(function (k) { var p = wait[k]; delete wait[k]; clearTimeout(p.t); p.run(); });
      };
    } catch (e) { broken = true; w = null; }
    return w;
  }
  function ask(game, fn, args) {
    return new Promise(function (ok, no) {
      function run() { setTimeout(function () { try { ok(local(game, fn, args)); } catch (e) { no(e); } }, 0); }
      var wk = worker();
      if (!wk) return run();
      var id = ++seq;
      wait[id] = { ok: ok, run: run, t: setTimeout(function () { if (wait[id]) { delete wait[id]; run(); } }, 15000) };
      try { wk.postMessage({ id: id, game: game, fn: fn, args: JSON.parse(JSON.stringify(args)) }); }
      catch (e) { delete wait[id]; run(); }
    });
  }
  function has(game) { return !!(window.PG_ENGINES && window.PG_ENGINES[game]); }
  return { ask: ask, has: has };
})();
