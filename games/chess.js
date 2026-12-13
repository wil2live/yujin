/* 체스 — 식구끼리(한 화면) 또는 컴퓨터(쉬움 · 보통 · 어려움)와.
   원래 규칙 전부(캐슬링 · 앙파상 · 승진 · 체크메이트 · 비김 규칙: 스테일메이트 · 50수 · 같은 모양 3번 · 말 모자람)
   + 쉬운 표시(말을 누르면 갈 수 있는 칸 점 · 잡을 수 있는 말 테 · 체크면 킹 빨갛게 · 말 움직이는 법 설명, 켜고 끌 수 있음) + 무르기.
   mount(host, ctx) → 정리 함수. 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.ChessGame = (function () {
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var NAME = { p: '폰', n: '나이트', b: '비숍', r: '룩', q: '퀸', k: '킹' };
  var HOW = {
    p: '앞으로 한 칸(처음엔 두 칸까지), 잡을 때는 대각선 앞으로 한 칸.',
    n: 'ㄱ자(두 칸 + 옆으로 한 칸)로 뛰어요. 다른 말을 넘을 수 있어요.',
    b: '대각선으로 쭉 가요.',
    r: '앞뒤 · 옆으로 쭉 가요.',
    q: '여덟 방향 어디로든 쭉 가요. 가장 힘센 말!',
    k: '어느 쪽이든 한 칸. 킹이 잡히면 지니까 잘 지켜요!'
  };
  var CPU = { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)', hard: '컴퓨터(어려움)' };
  var SIDE = { w: '흰 말', b: '검은 말' };
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var MATE = 100000;

  /* ---------- 규칙 ----------
     판 b[64]: 0 = a8 … 7 = h8, 56 = a1 … 63 = h1. 흰 말 대문자 'PNBRQK', 검은 말 소문자, 빈 칸 ''.
     상태 s = { b, t: 'w'|'b'(둘 차례), c: 캐슬링 가능 'KQkq', ep: 앙파상 칸 | -1, h: 50수 세기, n: 수 번호 } */
  function sqOf(s) { return (8 - +s[1]) * 8 + (s.charCodeAt(0) - 97); }
  function sqName(i) { return String.fromCharCode(97 + (i & 7)) + (8 - (i >> 3)); }
  function fromFEN(f) {
    var a = f.split(' '), b = [], rows = a[0].split('/');
    for (var r = 0; r < 8; r++) for (var i = 0; i < rows[r].length; i++) {
      var ch = rows[r][i];
      if (ch >= '1' && ch <= '8') for (var k = 0; k < +ch; k++) b.push(''); else b.push(ch);
    }
    return { b: b, t: a[1] || 'w', c: a[2] && a[2] !== '-' ? a[2] : '', ep: a[3] && a[3] !== '-' ? sqOf(a[3]) : -1, h: +(a[4] || 0), n: +(a[5] || 1) };
  }
  function colorOf(p) { return p ? (p < 'a' ? 'w' : 'b') : ''; }
  function typeOf(p) { return p.toLowerCase(); }
  function other(c) { return c === 'w' ? 'b' : 'w'; }

  var KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  var KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]], ALL8 = DIAG.concat(ORTH);

  function ray(b, r, f, dirs, set) {
    for (var d = 0; d < 4; d++) {
      var rr = r + dirs[d][0], ff = f + dirs[d][1];
      while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
        var p = b[rr * 8 + ff];
        if (p) { if (set.indexOf(p) >= 0) return true; break; }
        rr += dirs[d][0]; ff += dirs[d][1];
      }
    }
    return false;
  }
  /* sq 칸을 by 쪽 말이 노리고 있나 */
  function attacked(b, sq, by) {
    var r = sq >> 3, f = sq & 7, i, rr, ff;
    var pr = by === 'w' ? r + 1 : r - 1, pawn = by === 'w' ? 'P' : 'p';
    if (pr >= 0 && pr < 8) {
      if (f > 0 && b[pr * 8 + f - 1] === pawn) return true;
      if (f < 7 && b[pr * 8 + f + 1] === pawn) return true;
    }
    var kn = by === 'w' ? 'N' : 'n', kg = by === 'w' ? 'K' : 'k';
    for (i = 0; i < 8; i++) { rr = r + KN[i][0]; ff = f + KN[i][1]; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === kn) return true; }
    for (i = 0; i < 8; i++) { rr = r + KG[i][0]; ff = f + KG[i][1]; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === kg) return true; }
    if (ray(b, r, f, DIAG, by === 'w' ? 'BQ' : 'bq')) return true;
    if (ray(b, r, f, ORTH, by === 'w' ? 'RQ' : 'rq')) return true;
    return false;
  }
  function kingSq(b, c) { return b.indexOf(c === 'w' ? 'K' : 'k'); }
  function inCheck(s, c) { var k = kingSq(s.b, c); return k >= 0 && attacked(s.b, k, other(c)); }

  function addP(out, f, t, promo, x) {
    if (promo) { var ps = ['q', 'r', 'b', 'n']; for (var i = 0; i < 4; i++) out.push({ f: f, t: t, p: ps[i], x: x }); }
    else out.push({ f: f, t: t, x: x });
  }
  function castles(s, out) {
    var b = s.b;
    if (s.t === 'w') {
      if (b[60] !== 'K' || attacked(b, 60, 'b')) return;
      if (s.c.indexOf('K') >= 0 && b[63] === 'R' && !b[61] && !b[62] && !attacked(b, 61, 'b') && !attacked(b, 62, 'b')) out.push({ f: 60, t: 62, k: 'K' });
      if (s.c.indexOf('Q') >= 0 && b[56] === 'R' && !b[59] && !b[58] && !b[57] && !attacked(b, 59, 'b') && !attacked(b, 58, 'b')) out.push({ f: 60, t: 58, k: 'Q' });
    } else {
      if (b[4] !== 'k' || attacked(b, 4, 'w')) return;
      if (s.c.indexOf('k') >= 0 && b[7] === 'r' && !b[5] && !b[6] && !attacked(b, 5, 'w') && !attacked(b, 6, 'w')) out.push({ f: 4, t: 6, k: 'k' });
      if (s.c.indexOf('q') >= 0 && b[0] === 'r' && !b[3] && !b[2] && !b[1] && !attacked(b, 3, 'w') && !attacked(b, 2, 'w')) out.push({ f: 4, t: 2, k: 'q' });
    }
  }
  /* 규칙만 맞는 수(내 킹이 잡히는지는 아직 안 봄). tac = 잡기 · 승진만 */
  function pseudo(s, tac) {
    var b = s.b, me = s.t, out = [];
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (!p || colorOf(p) !== me) continue;
      var t = typeOf(p), r = i >> 3, f = i & 7, k, rr, ff, to, q;
      if (t === 'p') {
        var dir = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1, last = me === 'w' ? 0 : 7, r1 = r + dir;
        if (r1 < 0 || r1 > 7) continue;
        if (!b[r1 * 8 + f]) {
          if (r1 === last) addP(out, i, r1 * 8 + f, true, 0);
          else if (!tac) { out.push({ f: i, t: r1 * 8 + f }); if (r === start && !b[(r + 2 * dir) * 8 + f]) out.push({ f: i, t: (r + 2 * dir) * 8 + f }); }
        }
        for (var df = -1; df <= 1; df += 2) {
          ff = f + df; if (ff < 0 || ff > 7) continue;
          to = r1 * 8 + ff;
          if (b[to] && colorOf(b[to]) !== me) addP(out, i, to, r1 === last, 1);
          else if (to === s.ep && !b[to]) out.push({ f: i, t: to, e: 1, x: 1 });
        }
      } else if (t === 'n' || t === 'k') {
        var L = t === 'n' ? KN : KG;
        for (k = 0; k < 8; k++) {
          rr = r + L[k][0]; ff = f + L[k][1];
          if (rr < 0 || rr > 7 || ff < 0 || ff > 7) continue;
          to = rr * 8 + ff; q = b[to];
          if (!q) { if (!tac) out.push({ f: i, t: to }); }
          else if (colorOf(q) !== me) out.push({ f: i, t: to, x: 1 });
        }
        if (t === 'k' && !tac) castles(s, out);
      } else {
        var dirs = t === 'b' ? DIAG : t === 'r' ? ORTH : ALL8;
        for (var d = 0; d < dirs.length; d++) {
          rr = r + dirs[d][0]; ff = f + dirs[d][1];
          while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
            to = rr * 8 + ff; q = b[to];
            if (!q) { if (!tac) out.push({ f: i, t: to }); }
            else { if (colorOf(q) !== me) out.push({ f: i, t: to, x: 1 }); break; }
            rr += dirs[d][0]; ff += dirs[d][1];
          }
        }
      }
    }
    return out;
  }
  var RIGHTS = { 60: 'KQ', 63: 'K', 56: 'Q', 4: 'kq', 7: 'k', 0: 'q' };
  function strip(c, sq) { var r = RIGHTS[sq]; if (!r) return c; for (var i = 0; i < r.length; i++) c = c.replace(r[i], ''); return c; }
  function make(s, m) {
    var b = s.b.slice(), p = b[m.f], me = s.t, cap = b[m.t];
    b[m.t] = p; b[m.f] = '';
    if (m.e) { b[m.t + (me === 'w' ? 8 : -8)] = ''; cap = 'p'; }
    if (m.p) b[m.t] = me === 'w' ? m.p.toUpperCase() : m.p;
    if (m.k === 'K') { b[61] = 'R'; b[63] = ''; }
    else if (m.k === 'Q') { b[59] = 'R'; b[56] = ''; }
    else if (m.k === 'k') { b[5] = 'r'; b[7] = ''; }
    else if (m.k === 'q') { b[3] = 'r'; b[0] = ''; }
    var c = strip(strip(s.c, m.f), m.t), pawn = typeOf(p) === 'p';
    return {
      b: b, t: other(me), c: c,
      ep: pawn && Math.abs(m.t - m.f) === 16 ? (m.f + m.t) / 2 : -1,
      h: pawn || cap ? 0 : s.h + 1,
      n: me === 'b' ? s.n + 1 : s.n
    };
  }
  /* 둘 수 있는 수 + 둔 뒤 상태 */
  function legalWith(s, tac) {
    var ps = pseudo(s, tac), out = [];
    for (var i = 0; i < ps.length; i++) { var n = make(s, ps[i]); if (!inCheck(n, s.t)) out.push({ m: ps[i], n: n }); }
    return out;
  }
  function legal(s) { return legalWith(s, false).map(function (x) { return x.m; }); }
  function keyOf(s) { var k = ''; for (var i = 0; i < 64; i++) k += s.b[i] || '.'; return k + s.t + s.c + s.ep; }
  function lackMaterial(b) {
    var minor = [], i;
    for (i = 0; i < 64; i++) {
      var p = b[i]; if (!p) continue;
      var t = typeOf(p);
      if (t === 'k') continue;
      if (t === 'p' || t === 'r' || t === 'q') return false;
      minor.push({ t: t, sq: i });
    }
    if (minor.length <= 1) return true;
    for (i = 0; i < minor.length; i++) if (minor[i].t !== 'b') return false;
    var col = ((minor[0].sq >> 3) + (minor[0].sq & 7)) & 1;
    for (i = 1; i < minor.length; i++) if ((((minor[i].sq >> 3) + (minor[i].sq & 7)) & 1) !== col) return false;
    return true;
  }
  /* 지금 판이 끝났나: null | {kind:'mate'|'stale'|'fifty'|'rep'|'mat', win:'w'|'b'|null} */
  function verdict(G) {
    var s = G.s;
    if (!legalWith(s, false).length) return inCheck(s, s.t) ? { kind: 'mate', win: other(s.t) } : { kind: 'stale', win: null };
    if (s.h >= 100) return { kind: 'fifty', win: null };
    var k = keyOf(s), n = 0;
    for (var i = 0; i < G.keys.length; i++) if (G.keys[i] === k) n++;
    if (n >= 3) return { kind: 'rep', win: null };
    if (lackMaterial(s.b)) return { kind: 'mat', win: null };
    return null;
  }
  function newGame(seats) {
    var s = fromFEN(START);
    return { s: s, seats: seats, keys: [keyOf(s)], past: [], last: null, over: false, result: null, starGiven: false, practice: false, hints: 0, flip: seats[0].kind === 'cpu' && seats[1].kind === 'p' };
  }
  function play(G, m) {
    G.past.push({ s: G.s, last: G.last, m: { f: m.f, t: m.t, p: m.p || '' } });
    G.s = make(G.s, m);
    G.last = { f: m.f, t: m.t };
    G.keys.push(keyOf(G.s));
  }

  /* ---------- 컴퓨터 ---------- */
  var PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]
  };
  function kingEnd(i) { var r = i >> 3, f = i & 7; return -Math.round((Math.abs(3.5 - r) + Math.abs(3.5 - f)) * 10); }
  /* 둘 차례 쪽에서 본 점수 */
  function evaluate(s) {
    var b = s.b, sc = 0, heavy = 0, i, p, t;
    for (i = 0; i < 64; i++) { p = b[i]; if (p) { t = typeOf(p); if (t !== 'p' && t !== 'k') heavy += VAL[t]; } }
    var end = heavy <= 1400;
    for (i = 0; i < 64; i++) {
      p = b[i]; if (!p) continue;
      t = typeOf(p);
      var w = p < 'a', sq = w ? i : (7 - (i >> 3)) * 8 + (i & 7);
      var v = VAL[t] + (t === 'k' && end ? kingEnd(sq) : PST[t][sq]);
      sc += w ? v : -v;
    }
    return s.t === 'w' ? sc : -sc;
  }
  function order(list, s) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i].m, v = 0;
      if (m.x) v += 10 * VAL[typeOf(s.b[m.t] || 'p')] - VAL[typeOf(s.b[m.f])] + 1000;
      if (m.p) v += VAL[m.p] + 800;
      list[i].o = v;
    }
    return list.sort(function (a, c) { return c.o - a.o; });
  }
  var STOP = {};
  function quiesce(s, alpha, beta, q, st) {
    if ((++st.nodes & 1023) === 0 && Date.now() > st.until) throw STOP;
    var stand = evaluate(s);
    if (q >= 4 || stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    var ms = order(legalWith(s, true), s);
    for (var i = 0; i < ms.length; i++) {
      var v = -quiesce(ms[i].n, -beta, -alpha, q + 1, st);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function search(s, depth, alpha, beta, ply, st) {
    if ((++st.nodes & 1023) === 0 && Date.now() > st.until) throw STOP;
    if (depth <= 0) return st.q ? quiesce(s, alpha, beta, 0, st) : evaluate(s);
    var ms = order(legalWith(s, false), s);
    if (!ms.length) return inCheck(s, s.t) ? -MATE + ply : 0;
    if (s.h >= 100) return 0;
    for (var i = 0; i < ms.length; i++) {
      var v = -search(ms[i].n, depth - 1, -beta, -alpha, ply + 1, st);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  /* 첫 수들의 점수(정확한 값 — 쉬움 · 보통이 조금 흔들어 고를 수 있게) */
  function rootScores(s, depth, st, root) {
    var out = [];
    for (var i = 0; i < root.length; i++) out.push({ m: root[i].m, v: -search(root[i].n, depth - 1, -MATE - 1, MATE + 1, 1, st), n: root[i].n });
    return out;
  }
  function cpuPick(G, lv, rnd) {
    rnd = rnd || Math.random;
    var s = G.s, root = order(legalWith(s, false), s), i;
    if (!root.length) return null;
    if (root.length === 1) return root[0].m;
    /* 같은 모양을 세 번 만들어 비기지 않게: 이기고 있으면 반복 수에 벌점 */
    function repPenalty(x) { var k = keyOf(x.n), n = 0; for (var j = 0; j < G.keys.length; j++) if (G.keys[j] === k) n++; return n ? 40 * n : 0; }
    var st = { nodes: 0, until: Date.now() + (lv === 'hard' ? 1800 : 1200), q: lv !== 'easy' }, best = null;
    if (lv === 'easy') {
      if (rnd() < .3) return root[Math.floor(rnd() * root.length)].m;
      var sc = rootScores(s, 1, st, root);
      for (i = 0; i < sc.length; i++) sc[i].v += rnd() * 160 - repPenalty(sc[i]);
      sc.sort(function (a, c) { return c.v - a.v; });
      return sc[0].m;
    }
    if (lv === 'normal') {
      var sn;
      try { sn = rootScores(s, 2, st, root); } catch (e) { if (e !== STOP) throw e; st.until = Infinity; st.q = false; sn = rootScores(s, 1, st, root); }
      for (i = 0; i < sn.length; i++) sn[i].v += rnd() * 40 - (sn[i].v > 0 ? repPenalty(sn[i]) : 0);
      sn.sort(function (a, c) { return c.v - a.v; });
      return sn[0].m;
    }
    /* 어려움: 깊이 1 → 2 → 3 → 4, 시간이 다 되면 다 본 깊이의 가장 좋은 수 */
    for (var d = 1; d <= 4; d++) {
      try {
        var alpha = -MATE - 1, bm = null;
        for (i = 0; i < root.length; i++) {
          var v = -search(root[i].n, d - 1, -MATE - 1, -alpha, 1, st);
          if (v > 0) v -= repPenalty(root[i]);
          if (v > alpha || !bm) { alpha = v; bm = root[i]; }
        }
        best = bm.m;
        root.splice(root.indexOf(bm), 1); root.unshift(bm);
        if (alpha > MATE - 100) break;
      } catch (e) { if (e !== STOP) throw e; break; }
    }
    return best || root[0].m;
  }

  /* ---------- 말 그림 (45×45, 입체: 빛 그라데이션 · 바닥 그림자 · 테두리 빛) — 2026-11-28 사용자 요청으로 눈 그림 없앰 ---------- */
  function pieceSVG(p) {
    var w = p < 'a', t = typeOf(p);
    var fill = w ? 'url(#csGW) #fffaf0' : 'url(#csGB) #3d3533', line = w ? '#6b5537' : '#050302', hi = w ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.32)';
    var a = ' fill="' + fill + '" stroke="' + line + '" stroke-width="1.4" stroke-linejoin="round"';
    var shade = '<ellipse cx="23.5" cy="40.6" rx="14.5" ry="3" fill="rgba(0,0,0,.32)"/>';
    var base = '<path d="M9 40 Q9 35.5 12 34.8 L33 34.8 Q36 35.5 36 40 Z"' + a + '/><path d="M11.5 34.9 Q12 32.2 15 31.6 L30 31.6 Q33 32.2 33.5 34.9 Z"' + a + '/>';
    var gl = function (d) { return '<path d="' + d + '" fill="none" stroke="' + hi + '" stroke-width="1.6" stroke-linecap="round"/>'; };
    var s = '';
    if (t === 'p') s = '<path d="M16.5 31.8 Q18.5 25 20 21.5 L25 21.5 Q26.5 25 28.5 31.8 Z"' + a + '/><ellipse cx="22.5" cy="21.2" rx="6.4" ry="2"' + a + '/><circle cx="22.5" cy="14" r="6"' + a + '/>' +
      gl('M19 11.2 Q20 9.4 22 9') + gl('M18.6 29.5 Q19.6 26 20.8 23.2');
    else if (t === 'r') s = '<path d="M14.5 31.8 L16 16.5 L29 16.5 L30.5 31.8 Z"' + a + '/><path d="M12.5 8 h4.4 v3 h3.4 v-3 h4.4 v3 h3.4 v-3 h4.4 v8.6 h-20 Z"' + a + '/>' +
      '<path d="M15.8 20 h13.4" stroke="' + line + '" stroke-width="1" opacity=".5"/>' + gl('M17.4 29.5 L18.4 19') + gl('M14 9.5 v4.5');
    else if (t === 'b') s = '<path d="M16.5 31.8 Q19 27 19.6 23.4 L25.4 23.4 Q26 27 28.5 31.8 Z"' + a + '/><ellipse cx="22.5" cy="23.4" rx="6.8" ry="2.1"' + a + '/>' +
      '<path d="M22.5 6.8 C29.5 12.4 30.4 18.6 26.4 22.6 L18.6 22.6 C14.6 18.6 15.5 12.4 22.5 6.8 Z"' + a + '/><circle cx="22.5" cy="5" r="2.2"' + a + '/>' +
      '<path d="M25.4 11 L21.4 16.4" stroke="' + line + '" stroke-width="1.5" stroke-linecap="round"/>' + gl('M18.4 19.5 Q17.4 15 20 11.2');
    else if (t === 'n') s = '<path d="M15.5 31.8 C15.5 27.5 19 25 20.5 22.4 C16.8 23.4 12.8 23.2 10.8 20.6 C9.6 18.6 11.4 15.6 14.4 13.8 C16.6 10.8 19 8.8 21.8 8 L22.8 4 L26.2 8 C31.4 9.4 34.4 15 33.4 21.6 C32.8 26.4 31.2 29.8 31 31.8 Z"' + a + '/>' +
      '<circle cx="20.2" cy="13.4" r="1.4" fill="' + line + '"/><circle cx="13.2" cy="19" r=".8" fill="' + line + '"/>' +
      '<path d="M26.6 10.4 C29.6 13 30.6 17 30 21" fill="none" stroke="' + line + '" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>' + gl('M14.6 15.4 Q17.4 11.8 21 10') + gl('M18.4 29.4 Q19 26.6 21.4 24');
    else if (t === 'q') s = '<path d="M15 31.8 L17 21.5 L28 21.5 L30 31.8 Z"' + a + '/><path d="M13.6 22 L10.8 11 L17.6 16 L22.5 7.8 L27.4 16 L34.2 11 L31.4 22 Z"' + a + '/>' +
      '<circle cx="10.8" cy="10" r="2.2"' + a + '/><circle cx="22.5" cy="6.4" r="2.3"' + a + '/><circle cx="34.2" cy="10" r="2.2"' + a + '/>' + gl('M18.4 29.6 L19.6 23.6') + gl('M14.6 19.8 L13.2 14.4');
    else if (t === 'k') s = '<path d="M15 31.8 L17 22.5 L28 22.5 L30 31.8 Z"' + a + '/><path d="M14.2 22.8 C11.6 16.2 16.6 13 22.5 15.2 C28.4 13 33.4 16.2 30.8 22.8 Z"' + a + '/>' +
      '<rect x="21" y="3.4" width="3" height="11" rx="1"' + a + '/><rect x="17.6" y="6.2" width="9.8" height="3.2" rx="1"' + a + '/>' + gl('M18.4 29.6 L19.6 24.4') + gl('M15 20.4 Q14.2 17 17 16');
    return shade + base + gl('M12 38.6 Q12.4 36.4 14 36') + s;
  }

  /* ---------- 붙이기 ---------- */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SQ = 50, M = 20;

  function mount(host, ctx) {
    var G = null, timers = [], offs = [], ro = null;
    var sel = null, kc = null, promo = null, cpuShow = null, legalCache = null;
    var help = ctx.load('chess_help', true), setup = ctx.load('chess_setup', null);
    /* 급수 · 배우기(2026-11-29): 컴퓨터는 급수(18급~1급) 하나로 고르고, 혼자 컴퓨터와 둘 때 힌트 · 평가 · 복기 · 승급전(games/ai/chess-ai.js) */
    var GR = window.PG_GRADE, GM = !!(window.PG_AI && PG_AI.has('chess') && GR), cg = setup && setup.cg != null ? setup.cg : null;
    var hintMv = null, rv = null, coach = '', aiBusy = false;
    function myG() { return GM ? GR.get(ctx, 'chess').g : 0; }
    function cgNow() { return cg != null ? cg : Math.min(GR.TOP, myG() + 1); }
    function dname(p) { return GM && p.kind === 'cpu' && p.lv === 'g' ? GR.cpuName(cgNow()) : p.name; }
    function gradeName(p) { return GM && p.kind === 'p' && p.id === ctx.me ? ' <small class="cs-gr">' + GR.name(myG()) + '</small>' : ''; }

    function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save('chess_game', G && !G.over ? G : null); }
    var netRot = false;   /* 함께하는 판: 내 말이 아래로 오게(⟲ 로 이 기기에서만 돌림) */
    function netFlip() { var me1 = G.seats[1].ctrl === ctx.uid && G.seats[0].ctrl !== ctx.uid; return me1 !== netRot; }

    host.innerHTML = '<div class="cs board"><div class="cs-body" id="csBody"></div><div class="cs-toast" id="csToast" hidden></div></div>';
    var body = host.querySelector('#csBody'), toastEl = host.querySelector('#csToast'), toastT = null;
    function toast(msg, ms) {
      toastEl.innerHTML = msg; toastEl.hidden = false;
      if (toastT) clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1700);
    }
    var np = PG_NETPLAY(ctx, {
      game: 'chess', title: '체스', startText: '시작하기', el: body, box: host.firstChild, toast: toast,
      face: function (s) { return face(s); }, label: function (i) { return pieceIcon(i ? 'k' : 'K') + '<br>' + SIDE[i ? 'b' : 'w']; },
      newGame: function (seats) { return newGame(seats); }, cur: function (g) { return g.s.t === 'w' ? 0 : 1; }, turnKey: function (g) { return g.keys.length; },
      state: function () { return G; },
      onGame: function (g, fresh) {
        if (fresh || !G) startGame(g, true);
        else { clearTimers(); closeOver(); G = g; sel = null; promo = null; cpuShow = null; legalCache = null; }
        G.flip = netFlip();
        if (G.over) return finish(G.result, true);
        if (!fresh) beginTurn(); else draw();
      },
      onLobby: function () { clearTimers(); G = null; sel = null; promo = null; },
      onExit: function () { showSetup(); }
    });

    /* ----- 자리 고르기 (다른 놀이와 같은 목록 방식) ----- */
    function seatOptions() {
      var list = [], ppl = ctx.people();
      for (var i = 0; i < ppl.length; i++) list.push({ kind: 'p', id: ppl[i].id, name: ppl[i].name, avatar: ppl[i].avatar });
      np.options().forEach(function (o) { list.push(o); });
      if (GM) { list.push({ kind: 'cpu', lv: 'g', name: '컴퓨터' }); return list; }
      list.push({ kind: 'cpu', lv: 'easy', name: CPU.easy });
      list.push({ kind: 'cpu', lv: 'normal', name: CPU.normal });
      list.push({ kind: 'cpu', lv: 'hard', name: CPU.hard });
      return list;
    }
    function sameSeat(a, b) { return a.kind === b.kind && (a.kind === 'p' ? a.id === b.id : a.kind === 'r' ? a.uid === b.uid : a.lv === b.lv); }
    function freshSeats(old) {
      var opts = seatOptions(), out = [], me = null, i;
      for (i = 0; i < opts.length; i++) if (opts[i].kind === 'p' && opts[i].id === ctx.me) me = opts[i];
      for (i = 0; i < 2; i++) {
        var keep = null;
        if (old && old[i]) for (var j = 0; j < opts.length; j++) if (sameSeat(opts[j], old[i])) keep = opts[j];
        out.push(keep || (i === 0 ? me || opts[0] : opts[opts.length - (GM ? 1 : 3)]));
      }
      return out;
    }
    var draft = freshSeats(setup && setup.seats);
    var pickOpen = null, focusSeat = null;
    function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="cs-bot">' + (GR ? GR.bot(p.lv === 'g' && GM ? 'g' + cgNow() : p.lv) : ({ easy: '🙂', normal: '🤖', hard: '🦉' })[p.lv]) + '</span>'; }
    function pieceIcon(p, cls) { return '<svg class="cs-ic ' + (cls || '') + '" viewBox="0 0 45 45" aria-hidden="true">' + pieceSVG(p) + '</svg>'; }

    function showSetup() {
      clearTimers(); G = null; sel = null; promo = null; cpuShow = null; rv = null; hintMv = null; coach = '';
      var saved = ctx.load('chess_game', null), i;
      var h = '<div class="cs-setup"><h1>체스</h1><div class="cs-lineup">';
      ['k', 'q', 'r', 'b', 'n', 'p'].forEach(function (t) { h += '<span>' + pieceIcon(t.toUpperCase()) + NAME[t] + '</span>'; });
      h += '</div><ol class="cs-rules">' +
        '<li><b>흰 말</b>이 먼저, 번갈아 말을 <b>하나씩</b> 움직여요.</li>' +
        '<li>상대 말이 있는 칸으로 가면 그 말을 <b>잡아요</b>.</li>' +
        '<li>상대 <b>킹</b>이 도망칠 곳 없이 잡히게 되면(<b>체크메이트</b>) 이겨요!</li>' +
        '<li>말을 누르면 갈 수 있는 칸이 <b>점</b>으로 보여요.</li></ol><div class="cs-seats">';
      for (i = 0; i < 2; i++) {
        var open = pickOpen === i, c = i ? 'b' : 'w';
        h += '<div class="cs-seat' + (open ? ' open' : '') + '"><span class="cs-col">' + pieceIcon(i ? 'k' : 'K') + '<em>' + SIDE[c] + (i ? '' : '<small>먼저</small>') + '</em></span>' +
          '<div class="cs-seat-w"><button class="cs-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(dname(draft[i])) + gradeName(draft[i]) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
        if (open) {
          var opts = seatOptions();
          h += '<div class="cs-who" role="listbox">';
          for (var j = 0; j < opts.length; j++) {
            var cur = sameSeat(opts[j], draft[i]), oth = opts[j].kind !== 'cpu' && sameSeat(opts[j], draft[1 - i]);
            h += '<button class="cs-who-o' + (cur ? ' on' : '') + '" type="button" role="option" aria-selected="' + cur + '" data-sp="' + i + ',' + j + '">' +
              face(opts[j]) + '<span>' + esc(dname(opts[j])) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' + (cur ? '<i>✓</i>' : oth ? '<i>' + SIDE[i ? 'w' : 'b'] + '과 바꿈</i>' : '') + '</button>';
          }
          h += '</div>';
        }
        h += '</div></div>';
      }
      h += '</div>';
      if (GM && (draft[0].lv === 'g' || draft[1].lv === 'g')) {
        var mg = myG(), c0 = cgNow(), kd = GR.kind(mg, c0), meIn = (draft[0].kind === 'p' && draft[0].id === ctx.me) || (draft[1].kind === 'p' && draft[1].id === ctx.me);
        h += '<div class="du-row du-grow"><span class="du-lbl">컴퓨터 급수</span><button class="du-opt" type="button" data-act="cg-"' + (c0 <= 0 ? ' disabled' : '') + ' aria-label="급수 낮추기">◀</button><b class="du-cg">' + GR.name(c0) + '</b>' +
          '<button class="du-opt" type="button" data-act="cg+"' + (c0 >= GR.TOP ? ' disabled' : '') + ' aria-label="급수 높이기">▶</button>' + (meIn ? '<span class="cs-gtag ' + kd + '">' + GR.kindName(kd) + '</span>' : '') + '</div>' +
          (meIn ? '<p class="cs-gnote">' + GR.status(ctx, 'chess') + '</p>' : '');
      }
      h += '<div class="cs-go-row"><button class="cs-btn" type="button" data-act="swapc">⇅ 흰 · 검 바꾸기</button><span class="cs-sp"></span>' +
        (saved && saved.seats ? '<button class="cs-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') +
        np.rejoinBtn('cs-btn') +
        '<button class="cs-btn go" type="button" data-act="start">' + (np.hasRemote(draft) ? '초대하고 대기실로 ▶' : '시작하기') + '</button></div>' +
        (np.hasRemote(draft) ? '<p class="cs-why">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 들어오면 시작해요.</p>' : '') + '</div>';
      body.className = 'cs-body at-setup';
      body.innerHTML = h;
      var b = pickOpen != null ? body.querySelector('.cs-who-o.on') || body.querySelector('.cs-who-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.cs-btn.go');
      focusSeat = null;
      if (b) b.focus();
    }

    /* ----- 놀이 화면 ----- */
    function seatOf(c) { return G.seats[c === 'w' ? 0 : 1]; }
    function humanTurn() { return G && !G.over && !promo && seatOf(G.s.t).kind === 'p' && np.mine(seatOf(G.s.t)); }
    function legalNow() {
      if (!legalCache || legalCache.k !== G.keys.length + ':' + G.past.length) legalCache = { k: G.keys.length + ':' + G.past.length, list: legal(G.s) };
      return legalCache.list;
    }
    function startGame(g, fromNet) {
      clearTimers(); closeOver();
      G = g; sel = null; promo = null; cpuShow = null; kc = null; legalCache = null; rv = null; hintMv = null; coach = ''; aiBusy = false;
      body.className = 'cs-body at-game';
      body.innerHTML = '<div class="cs-left" id="csLeft"><svg class="cs-board" id="csBoard" tabindex="0" aria-label="체스판" viewBox="0 0 ' + (M + 8 * SQ + 6) + ' ' + (8 * SQ + M + 6) + '"></svg></div><div class="cs-side" id="csSide"></div>';
      fit();
      if (!fromNet) saveGame();
      beginTurn();
    }
    function fit() {
      var left = body.querySelector('#csLeft'), svg = body.querySelector('#csBoard');
      if (!left || !svg || !G) return;
      var W = M + 8 * SQ + 6, k = Math.min(left.clientWidth / W, left.clientHeight / W);
      if (!(k > 0)) return;
      svg.setAttribute('width', Math.floor(W * k));
      svg.setAttribute('height', Math.floor(W * k));
    }
    /* 보이는 자리(줄 dr, 칸 dc) ↔ 판 칸 */
    function sqAt(dr, dc) { return G.flip ? (7 - dr) * 8 + (7 - dc) : dr * 8 + dc; }
    function posOf(sq) { var r = sq >> 3, f = sq & 7; return G.flip ? [7 - r, 7 - f] : [r, f]; }

    function drawBoard() {
      var svg = body.querySelector('#csBoard');
      if (!G || !svg) return;
      var RV = rv && rv.ready && rv.pick.length ? rv.pick[rv.k] : null, bs = RV ? RV.s : G.s;   /* 복기 중이면 그때 판 */
      var b = bs.b, tg = {}, i, s = '', moves = RV ? [] : legalNow(), hint = RV ? RV.best : hintMv;
      if (sel != null && !RV) for (i = 0; i < moves.length; i++) if (moves[i].f === sel) tg[moves[i].t] = moves[i].x ? 'x' : 'm';
      var chk = inCheck(bs, bs.t) ? kingSq(b, bs.t) : -1;
      var last = RV ? RV.m : cpuShow || G.last;
      s += '<rect x="' + (M - 6) + '" y="0" width="' + (8 * SQ + 12) + '" height="' + (8 * SQ + 12) + '" rx="8" class="cs-frame"/><rect x="' + (M - 2) + '" y="4" width="' + (8 * SQ + 4) + '" height="' + (8 * SQ + 4) + '" rx="3" class="cs-inset"/>';
      for (var dr = 0; dr < 8; dr++) for (var dc = 0; dc < 8; dc++) {
        var sq = sqAt(dr, dc), x = M + dc * SQ, y = 6 + dr * SQ, light = (((sq >> 3) + (sq & 7)) & 1) === 0, p = b[sq];
        var g = '<rect x="' + x + '" y="' + y + '" width="' + SQ + '" height="' + SQ + '" class="' + (light ? 'cs-l' : 'cs-d') + '"/>';
        if (last && (sq === last.f || sq === last.t)) g += '<rect x="' + x + '" y="' + y + '" width="' + SQ + '" height="' + SQ + '" class="cs-last"/>';
        if (sq === sel) g += '<rect x="' + x + '" y="' + y + '" width="' + SQ + '" height="' + SQ + '" class="cs-sel"/>';
        if (sq === chk) g += '<circle cx="' + (x + 25) + '" cy="' + (y + 25) + '" r="23" class="cs-chk"/>';
        if (p) g += '<g transform="translate(' + (x + 2.5) + ' ' + (y + 2) + ')">' + pieceSVG(p) + '</g>';
        if (hint && (sq === hint.f || sq === hint.t)) g += '<circle cx="' + (x + 25) + '" cy="' + (y + 25) + '" r="' + (sq === hint.t ? 22 : 9) + '" class="du-hint"/>';
        if (tg[sq] && help) g += tg[sq] === 'x' ? '<circle cx="' + (x + 25) + '" cy="' + (y + 25) + '" r="21.5" class="cs-cap"/>' : '<circle cx="' + (x + 25) + '" cy="' + (y + 25) + '" r="7.5" class="cs-dot"/>';
        if (sq === kc) g += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (SQ - 4) + '" height="' + (SQ - 4) + '" class="cs-cur"/>';
        s += '<g class="cs-sq' + (tg[sq] ? ' tg' : '') + '" data-q="' + sq + '">' + g + '</g>';
      }
      for (i = 0; i < 8; i++) {
        var fl = G.flip ? 7 - i : i, rk = G.flip ? i + 1 : 8 - i;
        s += '<text x="' + (M + i * SQ + SQ / 2) + '" y="' + (8 * SQ + M + 2) + '" class="cs-co">' + String.fromCharCode(97 + fl) + '</text>';
        s += '<text x="' + (M / 2 - 2) + '" y="' + (6 + i * SQ + SQ / 2 + 5) + '" class="cs-co">' + rk + '</text>';
      }
      svg.innerHTML = s;
    }
    function captured(by) {
      /* by 쪽이 잡은 상대 말 (처음 개수 − 지금 개수) */
      var start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, now = { p: 0, n: 0, b: 0, r: 0, q: 0 }, oc = other(by), b = G.s.b, out = [];
      for (var i = 0; i < 64; i++) if (b[i] && colorOf(b[i]) === oc && b[i].toLowerCase() !== 'k') now[typeOf(b[i])]++;
      ['q', 'r', 'b', 'n', 'p'].forEach(function (t) { for (var k = now[t]; k < start[t]; k++) out.push(t); });
      return out;
    }
    function material(c) { var v = 0, b = G.s.b; for (var i = 0; i < 64; i++) if (b[i] && colorOf(b[i]) === c) v += VAL[typeOf(b[i])]; return v; }
    function playerCard(c) {
      var p = seatOf(c), now = !G.over && G.s.t === c, caps = captured(c), lead = Math.round((material(c) - material(other(c))) / 100), h = '';
      h += '<div class="cs-pl' + (now ? ' now' : '') + '"><div class="cs-pl-h">' + pieceIcon(c === 'w' ? 'K' : 'k', 'side') + face(p) + '<span class="cs-pl-n">' + esc(p.name) + gradeName(p) + '</span>' +
        (now ? '<span class="cs-pl-t">차례</span>' : '') + '</div><div class="cs-caps">';
      for (var i = 0; i < caps.length; i++) h += pieceIcon(c === 'w' ? caps[i] : caps[i].toUpperCase(), 'cap');
      h += (lead > 0 ? '<b>+' + lead + '</b>' : '') + (caps.length ? '' : '<small>잡은 말 없음</small>') + '</div></div>';
      return h;
    }
    /* ----- 배우기(혼자 컴퓨터와): 힌트 · 방금 수 평가 · 복기 ----- */
    function learn() { return GM && G && !np.active() && (G.seats[0].kind === 'p') !== (G.seats[1].kind === 'p'); }
    function myCol() { return G.seats[0].kind === 'p' ? 'w' : 'b'; }
    function lastMine() { var c = myCol(); for (var i = G.past.length - 1; i >= 0; i--) if (G.past[i].s.t === c && G.past[i].m) return G.past[i]; return null; }
    function mvText(s, m) { var p = s.b[m.f]; return p ? NAME[typeOf(p)] + ' ' + sqName(m.f) + ' → ' + sqName(m.t) + (s.b[m.t] ? ' (' + NAME[typeOf(s.b[m.t])] + ' 잡기)' : '') : ''; }
    function askHint() {
      if (!humanTurn() || G.hints >= 3 || aiBusy) return;
      var g0 = G, n0 = G.keys.length;
      G.hints++; G.practice = true; aiBusy = true; coach = '💡 생각하는 중…'; drawSide();
      PG_AI.ask('chess', 'analyze', [G.s, 1000]).then(function (a) {
        aiBusy = false; if (G !== g0 || G.keys.length !== n0) return;
        hintMv = a && a.best;
        coach = hintMv ? '💡 <b>초록 점선</b>이 추천 수예요 — ' + mvText(G.s, hintMv) + '. 힌트를 쓴 판은 급수에 안 들어가요.' : '추천할 수를 못 찾았어요.';
        saveGame(); draw();
      }, function () { aiBusy = false; coach = '지금은 힌트를 볼 수 없어요.'; drawSide(); });
    }
    function askJudge() {
      var e = lastMine(); if (!e || aiBusy) return;
      var g0 = G, n0 = G.keys.length;
      aiBusy = true; coach = '🔍 방금 둔 수를 살펴보는 중…'; drawSide();
      PG_AI.ask('chess', 'evalMove', [e.s, e.m, 1200]).then(function (r) {
        aiBusy = false; if (G !== g0 || G.keys.length !== n0) return;
        coach = r ? '🔍 ' + GR.LABEL[r.label] + (r.same ? ' 컴퓨터도 같은 수를 골랐어요.' : r.label === 'good' ? '' : ' 그때 더 좋은 수: ' + mvText(e.s, r.best) + ' — 끝나고 [복기]에서 판으로 볼 수 있어요.') : '이 수는 평가할 수 없어요.';
        drawSide();
      }, function () { aiBusy = false; coach = '지금은 평가할 수 없어요.'; drawSide(); });
    }
    function startReview() {
      var c = myCol(), list = [], i;
      for (i = 0; i < G.past.length; i++) if (G.past[i].s.t === c && G.past[i].m) list.push({ e: G.past[i], no: Math.floor(i / 2) + 1 });
      list = list.slice(-20);
      if (!list.length) return toast('복기할 수가 없어요');
      closeOver();
      var g0 = G, k = 0;
      rv = { items: [], todo: list.length, done: 0, ready: false, k: 0, pick: [] }; sel = null; draw();
      (function next() {
        if (G !== g0 || !rv) return;
        if (k >= list.length) {
          rv.pick = rv.items.filter(function (x) { return x.label === 'bad' || x.label === 'blunder'; }).sort(function (a, b) { return b.loss - a.loss; }).slice(0, 3).sort(function (a, b) { return a.no - b.no; });
          rv.ready = true; return draw();
        }
        var it = list[k++];
        PG_AI.ask('chess', 'evalMove', [it.e.s, it.e.m, 400]).then(function (r) {
          if (!rv) return;
          if (r) rv.items.push({ s: it.e.s, m: it.e.m, best: r.best, loss: r.loss, label: r.label, same: r.same, no: it.no });
          rv.done = k; drawSide(); next();
        }, function () { if (rv) { rv.done = k; next(); } });
      })();
    }
    function reviewSide() {
      var h = '<div class="cs-rv"><h3>📝 복기</h3>';
      if (!rv.ready) h += '<p>내가 둔 수를 살펴보는 중… <b>' + rv.done + ' / ' + rv.todo + '</b></p>';
      else {
        var cnt = { good: 0, ok: 0, bad: 0, blunder: 0 };
        rv.items.forEach(function (x) { cnt[x.label]++; });
        var sum = '<p class="du-rv-sum">좋은 수 ' + cnt.good + ' · 괜찮은 수 ' + cnt.ok + ' · 아쉬운 수 ' + cnt.bad + ' · 큰 실수 ' + cnt.blunder + '</p>';
        if (!rv.pick.length) h += '<p>큰 실수 없이 잘 두었어요! 👍</p>' + sum;
        else {
          var it = rv.pick[rv.k];
          h += '<p><b>' + it.no + '번째 수</b> — ' + GR.LABEL[it.label] + '</p><p class="du-rv-k"><i class="du-k mine"></i>내가 둔 수: ' + mvText(it.s, it.m) + '<br><i class="du-k best"></i>더 좋은 수: ' + mvText(it.s, it.best) + '</p>' + sum +
            '<div class="cs-ctl"><button class="cs-btn" type="button" data-act="rv-"' + (rv.k ? '' : ' disabled') + '>◀</button><span class="du-rv-n">' + (rv.k + 1) + ' / ' + rv.pick.length + '</span><button class="cs-btn" type="button" data-act="rv+"' + (rv.k < rv.pick.length - 1 ? '' : ' disabled') + '>▶</button></div>';
        }
      }
      return h + '<div class="cs-ctl"><button class="cs-btn go" type="button" data-act="rvx">복기 끝</button></div></div>';
    }
    function drawSide() {
      if (!G) return;
      if (ctx.turn && !G.over) ctx.turn(seatOf(G.s.t));
      if (rv) { body.querySelector('#csSide').innerHTML = reviewSide(); return; }
      var side = body.querySelector('#csSide'), t = G.s.t, sp = seatOf(t), top = G.flip ? 'w' : 'b';
      var h = '<div class="cs-players">' + playerCard(top) + playerCard(other(top)) + '</div>';
      if (G.over) {
        h += '<div class="cs-turn done">끝났어요</div><div class="cs-ctl"><button class="cs-btn" type="button" data-act="setup">처음 화면</button>' + (!np.active() || np.host() ? '<button class="cs-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
      } else {
        var chk = inCheck(G.s, t);
        var away = np.active() && !np.mine(sp);
        h += '<div class="cs-turn ' + t + (chk ? ' chk' : '') + '">' + (chk ? '체크! ' : '') + esc(sp.name) + (sp.kind === 'cpu' ? ' 생각 중…' : away ? ' 차례 — 기다려요' : ' 차례') + '<small>' + SIDE[t] + '</small></div>';
        h += '<div class="cs-say">' + sayText(chk) + '</div>';
        h += '<div class="cs-ctl">' + (np.active() ? '' : '<button class="cs-btn" type="button" data-act="undo"' + (canUndo() ? '' : ' disabled') + '>↶ 무르기</button>') +
          '<button class="cs-btn" type="button" data-act="rot">⟲ 판 돌리기</button></div>';
        if (learn()) {
          var hm = humanTurn() && !aiBusy;
          h += '<div class="cs-coach">' + (coach ? '<p class="cs-coach-m">' + coach + '</p>' : '') + '<div class="cs-ctl">' +
            '<button class="cs-btn" type="button" data-act="hint"' + (hm && G.hints < 3 ? '' : ' disabled') + '>💡 힌트 <small>' + (3 - G.hints) + '번</small></button>' +
            '<button class="cs-btn" type="button" data-act="judge"' + (hm && lastMine() ? '' : ' disabled') + '>🔍 방금 둔 수 평가</button></div></div>';
        }
      }
      h += '<div class="cs-sys"><label class="cs-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> 갈 수 있는 칸 보기</label>' +
        '<button class="cs-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>' + np.tag();
      side.innerHTML = h;
    }
    function sayText(chk) {
      if (!humanTurn() && np.active() && !np.mine(seatOf(G.s.t))) return (G.lastMsg ? '방금: ' + G.lastMsg : '상대가 두면 여기에 바로 보여요.');
      if (!humanTurn()) return cpuShow ? NAME[typeOf(G.s.b[cpuShow.f])] + '을(를) 움직여요.' : '';
      if (sel == null) return (chk ? '킹이 공격받고 있어요. <b>킹을 지키는 수</b>만 둘 수 있어요. ' : '') + '움직일 ' + SIDE[G.s.t] + '을 누르세요.';
      var t = typeOf(G.s.b[sel]), n = 0, mv = legalNow();
      for (var i = 0; i < mv.length; i++) if (mv[i].f === sel) n++;
      return '<b>' + NAME[t] + '</b> — ' + HOW[t] + (n ? (help ? ' 점 칸을 누르면 가요.' : ' 갈 칸을 누르세요.') : ' <b>지금은 갈 수 있는 칸이 없어요.</b>');
    }
    function draw() { drawBoard(); drawSide(); }
    function canUndo() {
      if (!G || G.over || !humanTurn() || !G.past.length || np.active()) return false;
      /* 컴퓨터가 먼저 둔 첫 수만 남았으면 무를 게 없음 */
      for (var i = G.past.length - 1; i >= 0; i--) if (seatOf(G.past[i].s.t).kind === 'p') return true;
      return false;
    }
    function undo() {
      if (!canUndo()) return;
      do {
        var e = G.past.pop();
        G.s = e.s; G.last = e.last; G.keys.pop();
      } while (G.past.length && seatOf(G.s.t).kind !== 'p');
      sel = null; legalCache = null; hintMv = null; coach = '';
      if (learn()) G.practice = true;
      saveGame(); toast('한 수 물렀어요' + (learn() ? ' — 무르기를 쓴 판은 급수에 안 들어가요' : ''), 2200); draw();
    }

    function tap(sq) {
      if (!humanTurn()) return;
      var p = G.s.b[sq], mv = legalNow(), i;
      if (sel != null) {
        var cand = [];
        for (i = 0; i < mv.length; i++) if (mv[i].f === sel && mv[i].t === sq) cand.push(mv[i]);
        if (cand.length) {
          if (cand[0].p) { promo = { f: sel, t: sq }; draw(); return showPromo(); }
          return commit(cand[0]);
        }
      }
      if (p && colorOf(p) === G.s.t) {
        sel = sel === sq ? null : sq;
        return draw();
      }
      if (sel != null) toast(p ? '그 말은 잡을 수 없어요' : '거기로는 갈 수 없어요');
      else toast(p ? '상대 말이에요. ' + SIDE[G.s.t] + '을 누르세요' : '먼저 움직일 말을 누르세요');
    }
    function showPromo() {
      var c = G.s.t, h = '<div class="cs-over"><div class="cs-over-b"><h2>폰이 끝까지 왔어요!</h2><p class="cs-why">무엇으로 바꿀까요?</p><div class="cs-promo">';
      ['q', 'r', 'b', 'n'].forEach(function (t) { h += '<button class="cs-pr" type="button" data-pr="' + t + '">' + pieceIcon(c === 'w' ? t.toUpperCase() : t) + '<span>' + NAME[t] + '</span></button>'; });
      h += '</div><div class="cs-ctl"><button class="cs-btn" type="button" data-act="nopromo">취소</button></div></div></div>';
      var ov = document.createElement('div'); ov.innerHTML = h; body.appendChild(ov.firstChild);
      var f = body.querySelector('.cs-pr'); if (f) f.focus();
    }
    function closeOver() { var ov = body.querySelector('.cs-over'); if (ov) ov.parentNode.removeChild(ov); }
    function commit(m) {
      var cap = G.s.b[m.t] || (m.e ? 'p' : ''), mover = G.s.b[m.f], who = seatOf(G.s.t);
      play(G, m);
      sel = null; promo = null; cpuShow = null; legalCache = null; hintMv = null; coach = '';
      if (m.k) toast('캐슬링! 킹과 룩이 함께 움직였어요');
      else if (m.e) toast('앙파상! 지나간 폰을 잡았어요');
      else if (m.p) toast('폰이 ' + NAME[m.p] + '(으)로 바뀌었어요!');
      else if (cap && who.kind === 'p') toast(NAME[typeOf(cap)] + '을(를) 잡았어요!');
      else if (cap) toast(esc(who.name) + '이(가) ' + NAME[typeOf(cap)] + '을(를) 잡았어요');
      void mover;
      if (np.active()) {   /* 끝났으면 끝난 판을 한 번에 저장(두 기기가 따로 끝내지 않게) */
        var vv = verdict(G);
        np.note(G, esc(who.name) + ': ' + NAME[typeOf(mover)] + ' ' + sqName(m.f) + '→' + sqName(m.t) + (cap ? ' (' + NAME[typeOf(cap)] + ' 잡음)' : '') + (inCheck(G.s, G.s.t) ? ' 체크!' : ''));
        if (vv) { G.over = true; G.result = vv; saveGame(); return finish(vv, true); }
      }
      saveGame();
      beginTurn();
    }
    function beginTurn() {
      if (!G || G.over) return;
      var v = verdict(G);
      if (v) return finish(v);
      draw();
      var p = seatOf(G.s.t);
      if (p.kind === 'cpu' && np.mine(p)) {
        var g0 = G, n0 = G.keys.length;
        later(function () {
          function got(m) {
            if (G !== g0 || G.keys.length !== n0 || G.over) return;
            if (m) { var lm = legalNow(); m = lm.filter(function (x) { return x.f === m.f && x.t === m.t && (x.p || '') === (m.p || ''); })[0]; }   /* 받은 수를 규칙의 수(캐슬링 · 앙파상 표시 포함)로 */
            if (!m) return finish(verdict(G) || { kind: 'stale', win: null });
            cpuShow = { f: m.f, t: m.t }; draw();
            later(function () { commit(m); }, 650);
          }
          if (window.PG_AI && PG_AI.has('chess')) PG_AI.ask('chess', 'move', [G.s, p.lv, { keys: G.keys }]).then(got, function () { got(cpuPick(G, p.lv)); });   /* 화면 밖에서 생각 */
          else got(cpuPick(G, p.lv));
        }, 450);
      }
    }
    var WHY = {
      mate: '체크메이트! 킹이 도망칠 곳이 없어요.',
      stale: '스테일메이트 — 체크는 아닌데 움직일 수가 없어서 비겨요.',
      fifty: '50번씩 두는 동안 잡거나 폰을 움직이지 않아서 비겨요.',
      rep: '같은 모양이 세 번 나와서 비겨요.',
      mat: '남은 말로는 체크메이트를 할 수 없어서 비겨요.'
    };
    function finish(v, remote) {
      G.over = true; G.result = v; sel = null; cpuShow = null; closeOver();
      var star = false, hasHuman = (G.seats[0].kind === 'p' && np.mine(G.seats[0])) || (G.seats[1].kind === 'p' && np.mine(G.seats[1]));
      if (np.active()) { if (!remote) saveGame(); if (hasHuman && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
      else { if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; } ctx.save('chess_game', null); }
      var gmsg = '';
      if (learn() && !remote) {   /* 급수: 혼자 컴퓨터(급수)와, 힌트 · 무르기 없이 둔 판만 */
        var mc = myCol(), c = GR.cpuIdx(seatOf(other(mc)).lv);
        if (seatOf(mc).id === ctx.me && c >= 0) {
          if (G.graded) gmsg = G.graded;
          else if (G.practice) gmsg = '힌트나 무르기를 쓴 연습 판이라 급수에는 안 들어가요.';
          else gmsg = GR.record(ctx, 'chess', c, v.win === mc ? 1 : v.win ? 0 : .5).msg;
          G.graded = gmsg;
        }
      }
      draw();
      var title = v.win ? esc(seatOf(v.win).name) + ' 승리!' : '비겼어요!';
      var big = ctx.cheer ? ctx.cheer(v.win ? [seatOf(v.win)] : G.seats, G.seats) : '';
      var h = '<div class="cs-over"><div class="cs-over-b"><h2>' + title + '</h2>' + big + (v.win ? '<div class="cs-winp">' + pieceIcon(v.win === 'w' ? 'K' : 'k') + (big && seatOf(v.win).kind !== 'cpu' ? '' : face(seatOf(v.win))) + '</div>' : '') +
        '<p class="cs-why">' + WHY[v.kind] + '</p>' + (gmsg ? '<p class="cs-gmsg">' + gmsg + '</p>' : '') + (star ? '<p class="cs-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
        (learn() && G.past.length ? '<div class="cs-ctl"><button class="cs-btn" type="button" data-act="review">📝 복기 — 아쉬운 수 다시 보기</button></div>' : '') +
        (np.active() && !np.host() ? '<p class="cs-why">방장이 [한 판 더]를 누르면 바로 시작해요</p>' : '') +
        '<div class="cs-ctl"><button class="cs-btn" type="button" data-act="look">판 보기</button><button class="cs-btn" type="button" data-act="setup">처음 화면</button>' +
        (!np.active() || np.host() ? '<button class="cs-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
      var ov = document.createElement('div'); ov.innerHTML = h; body.appendChild(ov.firstChild);
      var g = body.querySelector('.cs-over .go'); if (g) g.focus();
    }

    /* ----- 누르기 ----- */
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-seat],[data-sp],[data-act],[data-pr],[data-q]');
      if (!G && pickOpen != null && !e.target.closest('.cs-seat.open')) {
        var was = pickOpen; pickOpen = null;
        if (!b) { focusSeat = was; return showSetup(); }
      }
      if (!b || b.disabled) return;
      var d = b.dataset || {};
      if (d.seat) {
        var si = +d.seat;
        if (pickOpen === si) { pickOpen = null; focusSeat = si; } else pickOpen = si;
        return showSetup();
      }
      if (d.sp) {
        var pk = d.sp.split(','), pi = +pk[0], opt = seatOptions()[+pk[1]];
        if (opt.kind !== 'cpu' && sameSeat(opt, draft[1 - pi])) draft[1 - pi] = draft[pi];
        draft[pi] = opt; pickOpen = null; focusSeat = pi;
        return showSetup();
      }
      if (d.act === 'swapc') { draft = [draft[1], draft[0]]; pickOpen = null; return showSetup(); }
      if (d.act === 'again' && np.active()) { if (np.host()) np.again(); return; }
      if (d.act === 'cg-' || d.act === 'cg+') { cg = Math.max(0, Math.min(GR.TOP, cgNow() + (d.act === 'cg+' ? 1 : -1))); return showSetup(); }
      var real = draft.map(function (s) { if (GM && s.kind === 'cpu' && s.lv === 'g') { var c = {}; for (var k in s) c[k] = s[k]; c.lv = 'g' + cgNow(); c.name = GR.cpuName(cgNow()); return c; } return s; });
      if (d.act === 'start' && np.hasRemote(draft)) { ctx.save('chess_setup', { seats: draft, cg: cg }); return np.start(real); }
      if (d.act === 'start' || d.act === 'again') {
        if (d.act === 'start') ctx.save('chess_setup', { seats: draft, cg: cg });
        var seats = d.act === 'again' && G ? G.seats : real;
        return startGame(newGame(seats.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; })));
      }
      if (d.act === 'resume') { var sv = ctx.load('chess_game', null); if (sv) startGame(sv); return; }
      if (d.act === 'setup') {
        if (np.active()) { np.leave(G); return; }
        if (G && !G.over && G.past.length > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
        return showSetup();
      }
      if (d.act === 'look') return closeOver();
      if (d.act === 'help') return;
      if (!G) return;
      if (d.act === 'hint') return askHint();
      if (d.act === 'judge') return askJudge();
      if (d.act === 'review') return startReview();
      if (d.act === 'rv-' || d.act === 'rv+') { if (rv && rv.ready) { rv.k = Math.max(0, Math.min(rv.pick.length - 1, rv.k + (d.act === 'rv+' ? 1 : -1))); draw(); } return; }
      if (d.act === 'rvx') { rv = null; return draw(); }
      if (d.act === 'rot') { if (np.active()) { netRot = !netRot; G.flip = netFlip(); return draw(); } G.flip = !G.flip; saveGame(); return draw(); }
      if (d.pr && promo) { var pm = promo; closeOver(); var mv = legalNow(); for (var i = 0; i < mv.length; i++) if (mv[i].f === pm.f && mv[i].t === pm.t && mv[i].p === d.pr) return commit(mv[i]); return; }
      if (d.act === 'nopromo') { promo = null; sel = null; closeOver(); return draw(); }
      if (d.act === 'undo') return undo();
      if (d.q != null) tap(+d.q);
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save('chess_help', help); draw(); }
    });
    /* 리모컨 · 자판: 판에 초점이 있을 때 화살표로 칸 옮기기, 확인(Enter) = 그 칸 누르기, Esc = 고른 말 놓기 */
    on(document, 'keydown', function (e) {
      if (!G && pickOpen != null) {
        var os = [].slice.call(body.querySelectorAll('.cs-who-o')), at = os.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
        return;
      }
      if (!humanTurn()) return;
      var svg = body.querySelector('#csBoard'), k = e.key;
      if (document.activeElement !== svg) return;
      var dv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k];
      if (dv) {
        e.preventDefault();
        if (kc == null) kc = sel != null ? sel : kingSq(G.s.b, G.s.t);
        else { var ps = posOf(kc), r = Math.max(0, Math.min(7, ps[0] + dv[0])), c = Math.max(0, Math.min(7, ps[1] + dv[1])); kc = sqAt(r, c); }
        drawBoard();
      } else if ((k === 'Enter' || k === ' ') && kc != null) { e.preventDefault(); tap(kc); }
      else if (k === 'Escape' && sel != null) { e.preventDefault(); sel = null; draw(); }
    });
    if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(host); }
    else on(window, 'resize', fit);

    var meOpt = null; seatOptions().forEach(function (o) { if (o.kind === 'p' && o.id === ctx.me) meOpt = o; });
    if (!np.boot(meOpt || seatOptions()[0])) showSetup();
    return function () {
      var wasNet = np.active();
      np.destroy();
      clearTimers(); if (toastT) clearTimeout(toastT);
      if (G && !G.over && !wasNet) saveGame();
      for (var i = 0; i < offs.length; i++) offs[i]();
      if (ro) ro.disconnect();
      host.innerHTML = '';
    };
  }

  return { mount: mount, _rules: { fromFEN: fromFEN, legal: legal, legalWith: legalWith, make: make, inCheck: inCheck, verdict: verdict, newGame: newGame, play: play, cpuPick: cpuPick, keyOf: keyOf, sqName: sqName, evaluate: evaluate, lackMaterial: lackMaterial } };
})();
