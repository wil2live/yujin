/* 체스 컴퓨터(2026-11-29) — 급수(18급 ~ 1급)마다 읽는 깊이 · 생각 시간 · 실수 정도가 다름.
   규칙은 games/chess.js 의 _rules(legalWith · make · evaluate · inCheck · keyOf)를 씀. Web Worker 에서도, 화면 안에서도 돌아감.
   PG_ENGINES.chess = { move(s, lv, {keys}), analyze(s, ms), evalMove(s, m, ms) } — 수는 {f, t, p?, k?, e?} */
(function () {
  var W = typeof window !== 'undefined' ? window : self;
  var E = W.PG_ENGINES = W.PG_ENGINES || {};
  var R = W.ChessGame._rules;
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var MATE = 100000, STOP = {};
  function tv(p) { return VAL[p.toLowerCase()]; }
  function same(a, b) { return a && b && a.f === b.f && a.t === b.t && (a.p || '') === (b.p || ''); }
  function order(list, s, kl) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i].m, v = 0;
      if (m.x) v += 10 * tv(s.b[m.t] || 'p') - tv(s.b[m.f]) + 100000;
      if (m.p) v += VAL[m.p] + 90000;
      if (!v && kl && (same(kl[0], m) || same(kl[1], m))) v = 50000;
      list[i].o = v;
    }
    return list.sort(function (a, c) { return c.o - a.o; });
  }
  function tick(st) { if ((++st.n & 511) === 0 && Date.now() > st.until) throw STOP; }
  function qs(s, a, beta, d, st) {
    tick(st);
    var sp = R.evaluate(s);
    if (sp >= beta) return sp;
    if (sp > a) a = sp;
    if (d >= 5) return sp;
    var ms = order(R.legalWith(s, true), s, null);
    for (var i = 0; i < ms.length; i++) {
      var v = -qs(ms[i].n, -beta, -a, d + 1, st);
      if (v >= beta) return v;
      if (v > a) a = v;
    }
    return a;
  }
  function search(s, depth, a, beta, ply, st) {
    tick(st);
    if (ply > 0 && st.keys && st.keys[R.keyOf(s)]) return 0;   /* 같은 모양 반복 = 비김으로 봄 */
    if (depth <= 0) return st.q ? qs(s, a, beta, 0, st) : R.evaluate(s);
    var kl = st.kill[ply] || (st.kill[ply] = []), ms = order(R.legalWith(s, false), s, kl);
    if (!ms.length) return R.inCheck(s, s.t) ? -MATE + ply : 0;
    if (s.h >= 100) return 0;
    var best = -MATE * 2;
    for (var i = 0; i < ms.length; i++) {
      var v = -search(ms[i].n, depth - 1, -beta, -a, ply + 1, st);
      if (v > best) best = v;
      if (v > a) a = v;
      if (a >= beta) { if (!ms[i].m.x) { kl[1] = kl[0]; kl[0] = ms[i].m; } break; }
    }
    return best;
  }
  function rootAll(s, root, d, st) {
    var out = [];
    for (var i = 0; i < root.length; i++) out.push({ m: root[i].m, v: -search(root[i].n, d - 1, -MATE * 2, MATE * 2, 1, st) });
    out.sort(function (a, c) { return c.v - a.v; });
    return out;
  }
  function deepen(s, maxD, ms, q, all, keys) {
    var root = order(R.legalWith(s, false), s, null), seen = null, best = null;
    if (!root.length) return null;
    if (keys) { seen = {}; for (var k = 0; k < keys.length; k++) seen[keys[k]] = 1; }
    var st = { n: 0, until: Date.now() + ms, q: q, kill: [], keys: seen };
    for (var d = 1; d <= maxD; d++) {
      try {
        if (all) best = rootAll(s, root, d, st);
        else {
          var a = -MATE * 2, bm = null;
          for (var i = 0; i < root.length; i++) {
            var v = -search(root[i].n, d - 1, -MATE * 2, -a, 1, st);
            if (v > a || !bm) { a = v; bm = root[i]; }
          }
          best = [{ m: bm.m, v: a }];
        }
        for (i = 0; i < root.length; i++) if (same(root[i].m, best[0].m)) { var top = root.splice(i, 1)[0]; root.unshift(top); break; }
        if (best[0].v > MATE - 100) break;
      } catch (e) { if (e !== STOP) throw e; break; }
      if (Date.now() > st.until) break;
    }
    if (!best) { st.until = Infinity; st.q = false; best = rootAll(s, root, 1, st); }
    return best;
  }
  var DEP = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6];
  function lvIdx(lv) { if (typeof lv === 'number') return lv; if (lv === 'easy') return 2; if (lv === 'normal') return 8; if (lv === 'hard') return 13; var m = /^g(\d+)$/.exec(lv || ''); return m ? Math.max(0, Math.min(17, +m[1])) : 8; }
  function pack(m) { var o = { f: m.f, t: m.t }; if (m.p) o.p = m.p; return o; }
  function move(s, lv, extra) {
    var g = lvIdx(lv), ls = R.legal(s);
    if (!ls.length) return null;
    var rnd = [0.3, 0.22, 0.15, 0.1, 0.06, 0.03][g] || 0;
    if (Math.random() < rnd) return pack(ls[Math.floor(Math.random() * ls.length)]);
    var noise = Math.max(0, 300 - g * 22), ms = Math.min(1600, 120 + g * 85);
    var sc = deepen(s, DEP[g], ms, g >= 4, noise > 0, extra && extra.keys);
    var pick = sc[0];
    if (noise > 0) {
      for (var i = 0; i < sc.length; i++) sc[i].w = sc[i].v + (sc[i].v > MATE - 1000 ? 0 : Math.random() * noise);
      sc.sort(function (a, c) { return c.w - a.w; });
      pick = sc[0];
    }
    return pack(pick.m);
  }
  function analyze(s, ms) {
    var sc = deepen(s, 5, ms || 900, true, true, null);
    if (!sc) return null;
    return { best: pack(sc[0].m), v: sc[0].v, all: sc.map(function (x) { var o = pack(x.m); o.v = x.v; return o; }) };
  }
  function label(loss) { return loss <= 40 ? 'good' : loss <= 120 ? 'ok' : loss <= 300 ? 'bad' : 'blunder'; }
  function evalMove(s, m, ms) {
    var a = analyze(s, ms);
    if (!a) return null;
    var mine = null;
    for (var i = 0; i < a.all.length; i++) if (same(a.all[i], m)) mine = a.all[i];
    if (!mine) return null;
    var loss = Math.max(0, a.v - mine.v);
    if (a.v > MATE - 1000 && mine.v < MATE - 1000) loss = Math.max(loss, 600);
    return { best: a.best, same: same(a.best, m), loss: loss, label: label(loss) };
  }
  E.chess = { move: move, analyze: analyze, evalMove: evalMove, lvIdx: lvIdx };
})();
