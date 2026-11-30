/* 장기 컴퓨터(2026-11-29) — 급수(18급 ~ 1급)마다 읽는 깊이 · 생각 시간 · 실수 정도가 다름.
   한 판의 규칙은 games/janggi.js 의 _rules 를 그대로 씀. 화면 밖(Web Worker)에서도, 화면 안에서도 돌아감.
   PG_ENGINES.janggi = { move(s, lv), analyze(s, ms), evalMove(s, m, ms) } */
(function () {
  var W = typeof window !== 'undefined' ? window : self;
  var E = W.PG_ENGINES = W.PG_ENGINES || {};
  var R = W.JanggiGame._rules;
  var VAL = { K: 0, R: 1300, C: 650, H: 500, E: 300, A: 300, P: 200 };
  var MATE = 100000, STOP = {};

  /* 둘 차례 쪽에서 본 점수 */
  function evalb(b, side) {
    var v = 0, n = 0, q, p;
    for (q = 0; q < 90; q++) if (b[q]) n++;
    var cannon = 600 + (n - 16) * 5;   /* 말이 많을수록 포가 셈 */
    for (q = 0; q < 90; q++) {
      p = b[q]; if (!p) continue;
      var s0 = p[0] === 'c' ? 0 : 1, t = p[1], r = (q / 9) | 0, c = q % 9, x = t === 'C' ? cannon : VAL[t];
      var adv = s0 === 0 ? 9 - r : r;   /* 내 끝줄에서 몇 줄 나왔나 */
      if (t === 'P') { if (adv >= 5) x += (adv - 4) * 22 + (c >= 3 && c <= 5 ? 14 : 0); if (adv >= 9) x -= 40; }
      else if (t === 'H') x += 18 - Math.abs(4 - c) * 5 + (adv >= 2 && adv <= 6 ? 14 : 0);
      else if (t === 'C') x += c === 4 ? 12 : 0;
      else if (t === 'R') x += adv >= 4 ? 18 : 0;
      else if (t === 'A' || t === 'K') x += c === 4 ? 8 : 0;
      v += s0 === side ? x : -x;
    }
    return v;
  }
  function vOf(p) { return p[1] === 'C' ? 650 : VAL[p[1]]; }
  function order(ms, b, kl) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      m.o = m.x ? (m.x[1] === 'K' ? 1e7 : vOf(m.x) * 10 - vOf(b[m.f]) + 100000) : (kl && ((kl[0] && kl[0].f === m.f && kl[0].to === m.to) || (kl[1] && kl[1].f === m.f && kl[1].to === m.to)) ? 50000 : 0);
    }
    return ms.sort(function (a, c) { return c.o - a.o; });
  }
  function tick(st) { if ((++st.n & 511) === 0 && Date.now() > st.until) throw STOP; }
  function qs(b, side, a, beta, d, st) {
    tick(st);
    var sp = evalb(b, side);
    if (sp >= beta) return sp;
    if (sp > a) a = sp;
    if (d >= 5) return sp;
    var all = R.pseudo(b, side), ms = [];
    for (var i = 0; i < all.length; i++) if (all[i].x) { if (all[i].x[1] === 'K') return MATE; ms.push(all[i]); }
    order(ms, b, null);
    for (i = 0; i < ms.length; i++) {
      var v = -qs(R.move(b, ms[i]), 1 - side, -beta, -a, d + 1, st);
      if (v >= beta) return v;
      if (v > a) a = v;
    }
    return a;
  }
  function search(b, side, depth, a, beta, ply, st) {
    tick(st);
    if (depth <= 0) return st.q ? qs(b, side, a, beta, 0, st) : evalb(b, side);
    var ms = R.pseudo(b, side), best = -MATE * 2;
    for (var i = 0; i < ms.length; i++) if (ms[i].x && ms[i].x[1] === 'K') return MATE - ply;
    if (!ms.length) return -MATE + ply;
    var kl = st.kill[ply] || (st.kill[ply] = []);
    order(ms, b, kl);
    for (i = 0; i < ms.length; i++) {
      var v = -search(R.move(b, ms[i]), 1 - side, depth - 1, -beta, -a, ply + 1, st);
      if (v > best) best = v;
      if (v > a) a = v;
      if (a >= beta) { if (!ms[i].x) { kl[1] = kl[0]; kl[0] = ms[i]; } break; }
    }
    return best;
  }
  /* 첫 수마다 정확한 점수(깊이 d) — 실수 섞기 · 평가에 씀 */
  function rootAll(s, root, d, st) {
    var out = [];
    for (var i = 0; i < root.length; i++) out.push({ m: root[i], v: -search(R.move(s.b, root[i]), 1 - s.t, d - 1, -MATE * 2, MATE * 2, 1, st) });
    out.sort(function (a, c) { return c.v - a.v; });
    return out;
  }
  /* 시간 안에서 깊이 1, 2, 3 … 끝까지 본 깊이의 결과 */
  function deepen(s, maxD, ms, q, all) {
    var root = order(R.legal(s), s.b, null), st = { n: 0, until: Date.now() + ms, q: q, kill: [] }, best = null;
    if (!root.length) return null;
    for (var d = 1; d <= maxD; d++) {
      try {
        if (all) best = rootAll(s, root, d, st);
        else {
          var a = -MATE * 2, bm = null;
          for (var i = 0; i < root.length; i++) {
            var v = -search(R.move(s.b, root[i]), 1 - s.t, d - 1, -MATE * 2, -a, 1, st);
            if (v > a || !bm) { a = v; bm = root[i]; }
          }
          best = [{ m: bm, v: a }];
        }
        var top = best[0].m; root.splice(root.indexOf(top), 1); root.unshift(top);
        if (best[0].v > MATE - 100) break;
      } catch (e) { if (e !== STOP) throw e; break; }
      if (Date.now() > st.until) break;
    }
    if (!best) { st.until = Infinity; best = rootAll(s, root, 1, st); }
    return best;
  }
  /* 급수(0 = 18급 … 17 = 1급)마다: 깊이 · 시간 · 잡기 끝까지 보기 · 점수 흔들기 · 아무 수 */
  var DEP = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6];
  function lvIdx(lv) { if (typeof lv === 'number') return lv; if (lv === 'easy') return 2; if (lv === 'normal') return 8; if (lv === 'hard') return 13; var m = /^g(\d+)$/.exec(lv || ''); return m ? Math.max(0, Math.min(17, +m[1])) : 8; }
  function move(s, lv) {
    var g = lvIdx(lv), ls = R.legal(s);
    if (!ls.length) return null;
    var rnd = [0.3, 0.22, 0.15, 0.1, 0.06, 0.03][g] || 0;
    if (Math.random() < rnd) { var r = ls[Math.floor(Math.random() * ls.length)]; return { f: r.f, to: r.to }; }
    var noise = Math.max(0, 360 - g * 26), ms = Math.min(1600, 120 + g * 85);
    var sc = deepen(s, DEP[g], ms, g >= 4, noise > 0);
    var pick = sc[0];
    if (noise > 0) {
      for (var i = 0; i < sc.length; i++) sc[i].w = sc[i].v + (sc[i].v > MATE - 1000 ? 0 : Math.random() * noise);
      sc.sort(function (a, c) { return c.w - a.w; });
      pick = sc[0];
    }
    return { f: pick.m.f, to: pick.m.to };
  }
  function analyze(s, ms) {
    var sc = deepen(s, 5, ms || 900, true, true);
    if (!sc) return null;
    return { best: { f: sc[0].m.f, to: sc[0].m.to }, v: sc[0].v, all: sc.map(function (x) { return { f: x.m.f, to: x.m.to, v: x.v }; }) };
  }
  function label(loss) { return loss <= 60 ? 'good' : loss <= 180 ? 'ok' : loss <= 450 ? 'bad' : 'blunder'; }
  function evalMove(s, m, ms) {
    var a = analyze(s, ms);
    if (!a) return null;
    var mine = null;
    for (var i = 0; i < a.all.length; i++) if (a.all[i].f === m.f && a.all[i].to === m.to) mine = a.all[i];
    if (!mine) return null;
    var loss = Math.max(0, a.v - mine.v);
    if (a.v > MATE - 1000 && mine.v < MATE - 1000) loss = Math.max(loss, 800);
    return { best: a.best, same: a.best.f === m.f && a.best.to === m.to, loss: loss, label: label(loss) };
  }
  E.janggi = { move: move, analyze: analyze, evalMove: evalMove, lvIdx: lvIdx };
})();
