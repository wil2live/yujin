/* 바둑 컴퓨터(2026-11-29) — 급수(18급 ~ 1급)마다 다르게 둠.
   18 ~ 13급: 예전 방식(잡기 · 살리기 · 단수 점수)에 실수 섞기. 12급 ~ 1급: 몬테카를로 나무 탐색(끝까지 여러 번 둬 보고 많이 이기는 곳).
   급수가 오를수록 둬 보는 횟수가 늘어남(생각 시간 상한 있음 — 느린 기기 · 큰 판에서는 덜 둬 보고 둠).
   규칙은 games/baduk.js 의 _rules 를 씀. PG_ENGINES.baduk = { move(s, lv), analyze(s, ms), evalMove(s, m, ms) } — 수는 {q} 또는 {pass:true} */
(function () {
  var W = typeof window !== 'undefined' ? window : self;
  var E = W.PG_ENGINES = W.PG_ENGINES || {};
  var R = W.BadukGame._rules;
  var NBC = {};
  function nbOf(n) {
    if (NBC[n]) return NBC[n];
    var a = [];
    for (var q = 0; q < n * n; q++) {
      var r = (q / n) | 0, c = q % n, x = [];
      if (r > 0) x.push(q - n); if (r < n - 1) x.push(q + n); if (c > 0) x.push(q - 1); if (c < n - 1) x.push(q + 1);
      a.push(x);
    }
    return (NBC[n] = a);
  }
  var amC = new Int8Array(400), mark = new Int32Array(400), stamp = 1, stk = new Int32Array(400), gst = new Int32Array(400);
  /* q 무리의 숨 개수(2 이상이면 2에서 멈춤 — maxL), 돌은 gst[0..len) */
  var glen = 0, glib = -1;
  function libs(b, NB, q, maxL) {
    var col = b[q], sp = 0, nl = 0; stamp++; glen = 0; glib = -1;
    stk[sp++] = q; mark[q] = stamp;
    while (sp) {
      var p = stk[--sp]; gst[glen++] = p;
      var ns = NB[p];
      for (var i = 0; i < ns.length; i++) {
        var x = ns[i];
        if (mark[x] === stamp) continue;
        if (!b[x]) { mark[x] = stamp; nl++; glib = x; if (maxL && nl >= maxL) return nl; }
        else if (b[x] === col) { mark[x] = stamp; stk[sp++] = x; }
      }
    }
    return nl;
  }
  /* 놓기(판을 바꿈): 안 되면 -1(되돌려 둠), 되면 잡은 돌 수. P = {ko} */
  function play(b, NB, q, col, P) {
    if (b[q] || q === P.ko) return -1;
    var opp = 3 - col, took = 0, last = -1, ns = NB[q], i, k;
    b[q] = col;
    for (i = 0; i < ns.length; i++) {
      var x = ns[i];
      if (b[x] === opp && libs(b, NB, x, 1) === 0) { for (k = 0; k < glen; k++) b[gst[k]] = 0; took += glen; last = gst[0]; }
    }
    if (!took && libs(b, NB, q, 1) === 0) { b[q] = 0; return -1; }
    P.ko = took === 1 && libs(b, NB, q, 2) === 1 && glen === 1 ? last : -1;
    return took;
  }
  function isEye(b, n, NB, q, col) {
    var ns = NB[q];
    for (var i = 0; i < ns.length; i++) if (b[ns[i]] !== col) return false;
    var r = (q / n) | 0, c = q % n, bad = 0, edge = r === 0 || c === 0 || r === n - 1 || c === n - 1;
    for (var dr = -1; dr <= 1; dr += 2) for (var dc = -1; dc <= 1; dc += 2) {
      var rr = r + dr, cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
      if (b[rr * n + cc] === 3 - col) bad++;
    }
    return edge ? bad === 0 : bad < 2;
  }
  function areaScore(b, n, NB) {   /* 흑 − 백 (덤 빼기 전) — 빈 곳은 이웃이 한 색이면 그 색 */
    var sc = 0;
    for (var q = 0; q < n * n; q++) {
      if (b[q] === 1) sc++; else if (b[q] === 2) sc--;
      else { var ns = NB[q], s1 = 0, s2 = 0; for (var i = 0; i < ns.length; i++) { if (b[ns[i]] === 1) s1 = 1; else if (b[ns[i]] === 2) s2 = 1; } if (s1 && !s2) sc++; else if (s2 && !s1) sc--; }
    }
    return sc;
  }
  /* 한 판 끝까지 아무렇게나(눈은 안 메움, 단수 잡기 · 살리기는 자주) → 이긴 색(1 흑, 2 백) */
  var cand = new Int32Array(400), seqQ = new Int32Array(2000), seqC = new Int8Array(2000), seqN = 0;
  function playout(b, n, NB, col, P, cap, need, komi) {
    var N = n * n, max = N * 2, passes = 0, lastQ = P.last;
    for (var mv = 0; mv < max && passes < 2; mv++) {
      var q = -1, i, k;
      if (lastQ >= 0 && Math.random() < 0.85) {   /* 방금 수 둘레: 상대 단수 잡기 · 내 단수 살리기 */
        var ns = NB[lastQ];
        for (i = 0; i < ns.length && q < 0; i++) {
          var x = ns[i];
          if (b[x] === 3 - col && libs(b, NB, x, 2) === 1 && glib !== P.ko) q = glib;
        }
        for (i = 0; i < ns.length && q < 0; i++) {
          x = ns[i];
          if (b[x] === col && libs(b, NB, x, 2) === 1) { var lq = glib; b[lq] = col; var ok = libs(b, NB, lq, 3) >= 2; b[lq] = 0; if (ok) q = lq; }
        }
        if (q >= 0) { var t0 = play(b, NB, q, col, P); if (t0 < 0) q = -1; else { seqQ[seqN] = q; seqC[seqN++] = col; if (cap) { cap[col - 1] += t0; if (need && cap[col - 1] >= need) return col; } } }
      }
      if (q < 0) {
        var nc = 0;
        for (k = 0; k < N; k++) if (!b[k]) cand[nc++] = k;
        while (nc) {
          var j = (Math.random() * nc) | 0, c = cand[j];
          cand[j] = cand[--nc];
          if (isEye(b, n, NB, c, col)) continue;
          var t = play(b, NB, c, col, P);
          if (t < 0) continue;
          seqQ[seqN] = c; seqC[seqN++] = col;
          if (cap) { cap[col - 1] += t; if (need && cap[col - 1] >= need) return col; }
          q = c; break;
        }
      }
      if (q < 0) { passes++; P.ko = -1; } else passes = 0;
      lastQ = q; col = 3 - col;
    }
    if (need) { if (cap[0] !== cap[1]) return cap[0] > cap[1] ? 1 : 2; }
    return areaScore(b, n, NB) - komi > 0 ? 1 : 2;
  }
  /* 첫 판단(앞선 지식): 잡기 · 살리기 좋음, 스스로 단수 나쁨, 1줄 나쁨 */
  function prior(b, n, NB, q, col, P) {
    var bb = b.slice(), PP = { ko: P.ko }, t = play(bb, NB, q, col, PP);
    if (t < 0) return null;
    var v = 0.5;
    if (t) v += 0.3;
    var ns = NB[q];
    for (var i = 0; i < ns.length; i++) if (b[ns[i]] === col && libs(b, NB, ns[i], 2) === 1) v += 0.25;
    var my = libs(bb, NB, q, 3);
    if (my === 1 && !t) v -= 0.35;
    var r = (q / n) | 0, c = q % n, e = Math.min(r, c, n - 1 - r, n - 1 - c);
    if (e === 0) v -= 0.12; else if (e >= 2 && e <= 3) v += 0.04;
    return Math.max(0.05, Math.min(0.95, v));
  }
  /* 몬테카를로 나무 탐색. 돌려줌: {kids:[{q, n, w}], best, wr(둘 차례 쪽 이길 확률)} */
  function mcts(s, budget, ms) {
    var n = s.n, NB = nbOf(n), me = s.t + 1, M = R.MODES[s.mode], need = M.cap || 0, until = Date.now() + ms;
    var root = { n: 0, w: 0, kids: null, col: 3 - me };
    var b0 = new Int8Array(s.b), it = 0;
    function expand(node, b, col, P) {
      node.kids = [];
      for (var q = 0; q < n * n; q++) {
        if (b[q] || q === P.ko || isEye(b, n, NB, q, col)) continue;
        var pr = prior(b, n, NB, q, col, P);
        if (pr == null) continue;
        node.kids.push({ q: q, n: 0, w: 0, an: 0, aw: 0, p: pr, kids: null, col: col });
      }
    }
    while (it < budget && (it & 15 || Date.now() < until)) {
      it++;
      var b = b0.slice(), P = { ko: s.ko, last: -1 }, col = me, node = root, path = [root], cap = need ? [s.cap[0], s.cap[1]] : null, done = 0; seqN = 0;
      while (node.kids && node.kids.length) {
        var best = null, bv = -1, lg = Math.log(node.n + 1);
        for (var i = 0; i < node.kids.length; i++) {
          var k = node.kids[i], bt = Math.sqrt(500 / (3 * k.n + 500)), v = (1 - bt) * ((k.w + k.p * 2) / (k.n + 2)) + bt * ((k.aw + k.p * 6) / (k.an + 6)) + 0.25 * Math.sqrt(lg / (k.n + 1));
          if (v > bv) { bv = v; best = k; }
        }
        var t = play(b, NB, best.q, col, P);
        if (t < 0) { node.kids.splice(node.kids.indexOf(best), 1); continue; }
        if (cap) { cap[col - 1] += t; if (cap[col - 1] >= need) done = col; }
        seqQ[seqN] = best.q; seqC[seqN++] = col; P.last = best.q; node = best; path.push(node); col = 3 - col;
        if (done) break;
      }
      if (!done && node.n >= 1 && !node.kids) { expand(node, b, col, P); }
      var win = done || playout(b, n, NB, col, P, cap, need, s.komi);
      for (i = 0; i < path.length; i++) { path[i].n++; if (path[i].col === win) path[i].w++; }
      for (i = 0; i < path.length; i++) {
        var nd = path[i]; if (!nd.kids) continue;
        stamp++;
        for (var j = i; j < seqN; j++) { var qq = seqQ[j]; if (mark[qq] === stamp) continue; mark[qq] = stamp; amC[qq] = seqC[j]; }
        for (j = 0; j < nd.kids.length; j++) { var kd = nd.kids[j]; if (mark[kd.q] === stamp && amC[kd.q] === kd.col) { kd.an++; if (kd.col === win) kd.aw++; } }
      }
    }
    var kids = root.kids || [], top = null;
    for (i = 0; i < kids.length; i++) if (!top || kids[i].n > top.n) top = kids[i];
    return { kids: kids, best: top, wr: top && top.n ? top.w / top.n : 0, it: it };
  }
  function lvIdx(lv) { if (typeof lv === 'number') return lv; if (lv === 'easy') return 2; if (lv === 'normal') return 5; if (lv === 'hard') return 9; var m = /^g(\d+)$/.exec(lv || ''); return m ? Math.max(0, Math.min(17, +m[1])) : 8; }
  function areaLead(s) { var a = R.area(s).sc; return a[s.t] - a[1 - s.t]; }
  function capturable(s, q) {   /* q 에 두면 상대가 바로 잡을 수 있나 */
    var r = R.apply(s, { q: q }); if (!r) return true;
    for (var j = 0; j < s.n * s.n; j++) if (!r.s.b[j]) { var t = R.tryPlace(r.s, j); if (typeof t !== 'string' && t.took.length) return true; }
    return false;
  }
  function legalList(s) { var out = []; for (var q = 0; q < s.n * s.n; q++) if (!s.b[q] && typeof R.tryPlace(s, q) !== 'string') out.push(q); return out; }
  function move(s, lv) {
    var g = lvIdx(lv), N = s.n * s.n;
    if (s.mode === 'area' && s.passes === 1 && areaLead(s) > 0) return { pass: true };
    if (g < 6) {
      var rnd = [0.35, 0.25, 0.16, 0.1, 0.05, 0][g];
      if (Math.random() < rnd) { var L = legalList(s); if (L.length) return { q: L[(Math.random() * L.length) | 0] }; }
      return R.cpu(s, g < 3 ? 'easy' : g < 5 ? 'normal' : 'hard');
    }
    var budget = Math.round(300 * Math.pow(1.38, g - 6)), ms = Math.min(2000, 300 + g * 100);
    if (s.n > 9) budget = Math.round(budget * 81 / N * 2);
    if (R.MODES[s.mode].cap) budget *= 4;   /* 따먹기는 한 판이 짧아서 더 많이 둬 봄 */   /* 큰 판은 한 판이 길어서 덜 둬 봄 */
    if (R.MODES[s.mode].cap) {   /* 따먹기: 바로 잡을 수 있으면 잡기 */
      var bestCap = null, L2 = legalList(s);
      for (var i = 0; i < L2.length; i++) { var tp = R.tryPlace(s, L2[i]); if (tp.took.length && (!bestCap || tp.took.length > bestCap.n)) bestCap = { q: L2[i], n: tp.took.length }; }
      if (bestCap) return { q: bestCap.q };
    }
    var r = mcts(s, budget, ms);
    if (!r.best) return { pass: true };
    if (R.MODES[s.mode].cap && capturable(s, r.best.q)) {   /* 따먹기: 바로 잡히는 곳은 피함(안전한 곳 중 많이 둬 본 곳) */
      var ks = r.kids.slice().sort(function (a, c) { return c.n - a.n; });
      for (i = 0; i < ks.length && i < 12; i++) if (!capturable(s, ks[i].q)) return { q: ks[i].q };
    }
    if (s.mode === 'area') {
      if (r.wr < 0.03 && s.cnt > N * 0.5) return { pass: true };
      if (s.cnt > N * 1.3) return { pass: true };
    }
    return { q: r.best.q };
  }
  function analyze0(s, ms) {
    var r = mcts(s, 1e9, ms || 1000);
    if (!r.best) return { best: { pass: true }, wr: 0.5 };
    return { best: { q: r.best.q }, wr: r.wr, r: r };
  }
  function analyze(s, ms) { var a = analyze0(s, ms); return { best: a.best, wr: a.wr }; }   /* 밖으로는 나무를 빼고 보냄 */
  function label(loss) { return loss <= 0.06 ? 'good' : loss <= 0.15 ? 'ok' : loss <= 0.3 ? 'bad' : 'blunder'; }
  function evalMove(s, m, ms) {
    if (m.pass) return null;
    ms = ms || 1200;
    var a = analyze0(s, ms * 0.6), myWR = null;
    if (a.r) for (var i = 0; i < a.r.kids.length; i++) if (a.r.kids[i].q === m.q && a.r.kids[i].n >= 40) myWR = a.r.kids[i].w / a.r.kids[i].n;
    if (myWR == null) {
      var r = R.apply(s, m); if (!r) return null;
      var end = R.end(r.s);
      if (end) myWR = end.win === s.t ? 1 : end.win == null ? 0.5 : 0;
      else { var b = mcts(r.s, 1e9, ms * 0.4); myWR = b.best ? 1 - b.wr : 1; }
    }
    var loss = Math.max(0, a.wr - myWR);
    return { best: a.best, same: a.best.q === m.q, loss: loss, label: label(loss) };
  }
  E.baduk = { move: move, analyze: analyze, evalMove: evalMove, lvIdx: lvIdx };
})();
