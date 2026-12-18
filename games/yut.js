/* 윷놀이(2026-12-18) — 2~4명(4명은 2:2 편도), 말 2 · 4개, 빽도 있음 · 낙 없음. 화면 틀은 party.js.
   말판 자리 번호: 0 참먹이(출발 · 도착), 1~19 바깥 길(5 · 10 · 15 모서리), 21 22 [23 방] 24 25 = 5 → 15 지름길, 26 27 [23] 28 29 = 10 → 0 지름길.
   말 {p 자리(-1 대기 · 99 나감), h 지나온 자리(빽도로 되돌아갈 때 씀)} */
window.YutGame = (function () {
  var HOME = -1, DONE = 99, BACK = -1;
  var NAME = { '-1': '빽도', 1: '도', 2: '개', 3: '걸', 4: '윷', 5: '모' };
  var COL = ['#c8423a', '#2f6fb5', '#2f8a4f', '#8a55c0'];
  var FLAT = .55;      /* 윷가락 하나가 납작한 쪽으로 놓일 확률 — 도 20% · 개 37% · 걸 30% · 윷 9% · 모 4%, 도의 1/4 은 빽도 */

  /* ---------- 규칙 ---------- */
  function nSides(G) { return G.o.team ? 2 : G.seats.length; }
  function sideOf(G, i) { return G.o.team ? i % 2 : i; }
  function newGame(seats, o) {
    var G = { seats: seats, o: { k: o.k, team: !!(o.team && seats.length === 4) }, turn: Math.floor(Math.random() * seats.length), phase: 'throw', pend: [], last: null, ps: [], over: false, win: -1, moves: 0, starGiven: false };
    for (var s = 0; s < nSides(G); s++) { var a = []; for (var k = 0; k < G.o.k; k++) a.push({ p: HOME, h: [] }); G.ps.push(a); }
    return G;
  }
  function throwSticks() {
    var st = [], f = 0;
    for (var i = 0; i < 4; i++) { var v = Math.random() < FLAT ? 1 : 0; st.push(v); f += v; }
    return { st: st, r: f === 1 && st[0] ? BACK : f || 5 };      /* 첫 가락에 빽도 표시 */
  }
  /* r 칸 앞으로 → 지나는 자리들 */
  function forward(p, r) {
    var path = [], cur = p, prev = null;
    for (var i = 0; i < r; i++) {
      var nx;
      if (cur === HOME) nx = 1;
      else if (cur === 0) { path.push(DONE); break; }
      else if (i === 0 && cur === 5) nx = 21;
      else if (i === 0 && cur === 10) nx = 26;
      else if (cur === 23) nx = prev === 22 ? 24 : 28;
      else if (cur === 19 || cur === 29) nx = 0;
      else if (cur === 25) nx = 15;
      else if (cur === 27) nx = 23;
      else nx = cur + 1;
      prev = cur; cur = nx; path.push(nx);
    }
    return path;
  }
  /* 그 편이 r 로 옮길 수 있는 말들(업은 말은 한 덩어리, 대기 말은 하나만) */
  function movesFor(ps, r) {
    var out = [], seen = {};
    ps.forEach(function (x, i) {
      if (x.p === DONE || seen[x.p]) return;
      seen[x.p] = 1;
      var ids = [i];
      if (x.p !== HOME) ps.forEach(function (y, j) { if (j > i && y.p === x.p) ids.push(j); });
      if (r === BACK) {
        if (x.p === HOME || (x.p === 0 && !x.h.length)) return;
        var to = x.p === 1 ? 0 : x.h[x.h.length - 1];
        out.push({ ids: ids, r: r, path: [to], to: to, h: x.p === 1 ? [] : x.h.slice(0, -1) });
      } else {
        var path = forward(x.p, r);
        out.push({ ids: ids, r: r, path: path, to: path[path.length - 1], h: x.h.concat(x.p === HOME ? [] : [x.p], path.slice(0, -1)) });
      }
    });
    return out;
  }
  function allMoves(G) {
    var ps = G.ps[sideOf(G, G.turn)], out = [], seen = {};
    G.pend.forEach(function (r) { if (!seen[r]) { seen[r] = 1; out = out.concat(movesFor(ps, r)); } });
    return out;
  }
  function nextTurn(G) { G.turn = (G.turn + 1) % G.seats.length; G.phase = 'throw'; G.pend = []; }
  function addThrow(G, t) { G.last = { st: t.st, r: t.r, by: G.turn }; G.pend.push(t.r); G.phase = t.r >= 4 ? 'throw' : 'move'; }
  /* 옮기기 → {cap 잡은 수, up 업은 수, done 난 수} */
  function applyMove(G, m) {
    var s = sideOf(G, G.turn), me = G.ps[s], ev = { cap: 0, up: 0, done: 0 };
    if (m.to === DONE) ev.done = m.ids.length;
    else me.forEach(function (x, i) { if (m.ids.indexOf(i) < 0 && x.p === m.to) { ev.up++; x.h = m.h.slice(); } });
    m.ids.forEach(function (i) { me[i].p = m.to; me[i].h = m.to === DONE ? [] : m.h.slice(); });
    if (m.to !== DONE) G.ps.forEach(function (q, k) { if (k !== s) q.forEach(function (x) { if (x.p === m.to) { x.p = HOME; x.h = []; ev.cap++; } }); });
    G.pend.splice(G.pend.indexOf(m.r), 1);
    if (me.every(function (x) { return x.p === DONE; })) { G.over = true; G.win = s; G.pend = []; }
    else if (ev.cap) G.phase = 'throw';
    else if (!allMoves(G).length) nextTurn(G);
    return ev;
  }

  /* ---------- 컴퓨터 ----------
     E[자리] = 말 하나가 거기서 나기까지 드는 차례 수의 평균(한 번 계산해 둠). 업은 말은 한 번만 세므로 업기가 저절로 좋게 나옴. */
  var PROB = (function () { var q = 1 - FLAT, f = FLAT; return { 1: 3 * f * q * q * q, '-1': f * q * q * q, 2: 6 * f * f * q * q, 3: 4 * f * f * f * q, 4: f * f * f * f, 5: q * q * q * q }; })();
  var E = (function () {
    var e = { 99: 0 }, i, it; for (i = -1; i < 30; i++) e[i] = 8;
    for (it = 0; it < 200; it++) for (i = -1; i < 30; i++) {
      if (i === 20) continue;
      var v = 1 - PROB[4] - PROB[5];
      for (var r = 1; r <= 5; r++) { var p = forward(i, r); v += (PROB[r] + (r === 1 ? PROB[-1] : 0)) * e[p[p.length - 1]]; }
      e[i] = v;
    }
    return e;
  })();
  function cost(ps) {
    var seen = {}, c = 0;
    ps.forEach(function (x) { if (x.p === HOME) c += E[HOME]; else if (x.p !== DONE && !seen[x.p]) { seen[x.p] = 1; c += E[x.p]; } });
    return c;
  }
  function danger(all, s) {
    var d = 0, seen = {};
    all[s].forEach(function (x) {
      if (x.p < 0 || x.p === DONE) return;
      if (seen[x.p] != null) { d += seen[x.p] * E[HOME]; return; }
      var pr = 0;
      for (var k = 0; k < all.length; k++) if (k !== s) [-1, 1, 2, 3, 4, 5].forEach(function (r) { if (movesFor(all[k], r).some(function (m) { return m.to === x.p; })) pr += PROB[r]; });
      seen[x.p] = pr; d += pr * (E[HOME] - E[x.p] + 1);
    });
    return d;
  }
  function cpuMove(G, lv) {
    var ms = allMoves(G), s = sideOf(G, G.turn), best = null;
    if (lv === 'easy' && Math.random() < .6) return ms[Math.floor(Math.random() * ms.length)];
    ms.forEach(function (m) {
      var T = JSON.parse(JSON.stringify(G)), ev = applyMove(T, m), v = T.over ? 1e6 : -cost(T.ps[s]) + (ev.cap ? 1 : 0) - danger(T.ps, s) * .8;
      T.ps.forEach(function (q, k) { if (k !== s) v += cost(q) * .6 / (T.ps.length - 1); });
      v += Math.random() * .02;
      if (!best || v > best.v) best = { m: m, v: v };
    });
    return best && best.m;
  }
  function result(G) {
    var n = G.seats.length, val = [], rank = [], i;
    for (i = 0; i < nSides(G); i++) val.push({ d: G.ps[i].filter(function (x) { return x.p === DONE; }).length, c: cost(G.ps[i]) });
    for (i = 0; i < n; i++) rank.push(i);
    function cmp(a, b) { var x = val[sideOf(G, a)], y = val[sideOf(G, b)]; return y.d - x.d || x.c - y.c; }
    rank.sort(function (a, b) { return cmp(a, b) || a - b; });
    var win = rank.filter(function (k) { return sideOf(G, k) === G.win; });
    return { win: win, rank: rank, val: val, cmp: cmp };
  }

  /* ---------- 그림 ---------- */
  var XY = (function () {
    var a = {}, i; function p(i, x, y) { a[i] = [x, y]; }
    for (i = 0; i <= 5; i++) { p(i, 540, 540 - 96 * i); p(5 + i, 540 - 96 * i, 60); p(10 + i, 60, 60 + 96 * i); if (i < 5) p(15 + i, 60 + 96 * i, 540); }
    p(21, 460, 140); p(22, 380, 220); p(23, 300, 300); p(24, 220, 380); p(25, 140, 460); p(26, 140, 140); p(27, 220, 220); p(28, 380, 380); p(29, 460, 460);
    p(DONE, 540, 645);
    return a;
  })();
  var VW = 600, VH = 700;
  function boardSVG() {
    var h = '<svg class="yt-bg" viewBox="0 0 600 700" aria-hidden="true"><rect x="4" y="4" width="592" height="592" rx="26" fill="#f6e7c4" stroke="#9a6a35" stroke-width="6"/><rect x="16" y="16" width="568" height="568" rx="18" fill="none" stroke="#d3ad6d" stroke-width="2"/>' +
      '<path d="M60 60H540V540H60ZM60 60L540 540M540 60L60 540" fill="none" stroke="#a9793f" stroke-width="5"/>';
    for (var k in XY) {
      if (+k === DONE) continue;
      var big = [0, 5, 10, 15, 23].indexOf(+k) >= 0, c = XY[k];
      h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (big ? 33 : 22) + '" fill="' + (big ? '#fffaf0' : '#fbf0d6') + '" stroke="#8a5a2a" stroke-width="' + (big ? 5 : 3.5) + '"/>' + (big ? '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="24" fill="none" stroke="#c99a5a" stroke-width="2"/>' : '');
    }
    return h + '<text x="540" y="547" font-size="19" text-anchor="middle" fill="#8a3a22" class="yt-tx">출발</text>' +
      '<rect x="4" y="608" width="592" height="84" rx="18" fill="#e9d3a2" stroke="#9a6a35" stroke-width="4"/><text x="24" y="657" font-size="22" fill="#6b4a1e" class="yt-tx">기다리는 말</text><text x="486" y="657" font-size="22" text-anchor="end" fill="#6b4a1e" class="yt-tx">나가는 곳</text>' +
      '<circle cx="540" cy="650" r="30" fill="#fffaf0" stroke="#8a5a2a" stroke-width="4" stroke-dasharray="7 5"/></svg>';
  }
  var HORSE = '<path d="M-9,13 C-9,5 -4,2 -3,-2 C-6,0 -9,1.5 -11,0 C-12.5,-1.4 -11,-4 -8,-6 C-5,-9 -3,-11 1,-11.5 L3,-15 L5.5,-11 C11,-8 12.5,2 10.5,13Z" fill="#fffdf6"/><circle cx="-1.2" cy="-6" r="1.5" fill="#2a2018"/><path d="M5.6,-9 C9,-5 9.6,3 8,11" fill="none" stroke="#2a2018" stroke-width="1.6" opacity=".45"/>';
  function horse(s, cls) { return '<svg class="yt-h ' + (cls || '') + '" viewBox="-24 -24 48 50" aria-hidden="true"><ellipse cx="0" cy="3" rx="21" ry="21" fill="rgba(0,0,0,.35)"/><circle r="21" fill="' + COL[s] + '" stroke="#fffdf6" stroke-width="2.5"/>' + HORSE + '</svg>'; }
  function stick(v, i, cls) {
    return '<svg class="yt-st ' + (cls || '') + '" style="animation-delay:' + i * 40 + 'ms" viewBox="0 0 26 90" aria-hidden="true"><rect x="2" y="2" width="22" height="86" rx="11" fill="' + (v ? '#f7e3b5' : '#8a5426') + '" stroke="#4e2f16" stroke-width="2.5"/>' +
      (v ? '<rect x="6.5" y="7" width="13" height="76" rx="6.5" fill="#fdf2d2"/>' + (i === 0 ? '<circle cx="13" cy="45" r="5" fill="#c8423a"/>' : '')
        : '<g stroke="#f7e3b5" stroke-width="2.6" stroke-linecap="round"><path d="M8 20l10 9M18 20l-10 9M8 41l10 9M18 41l-10 9M8 62l10 9M18 62l-10 9"/></g>') + '</svg>';
  }
  function at(p) { return 'left:' + (XY[p][0] / VW * 100) + '%;top:' + (XY[p][1] / VH * 100) + '%'; }

  /* ---------- 화면 ---------- */
  function board(A) {
    var G = A.G, s = G.turn >= 0 ? sideOf(G, G.turn) : 0, ui = A.ui, can = A.me() && G.phase === 'move', ms = can ? allMoves(G) : [], h = '<div class="yt-wrap"><div class="yt-bd">' + boardSVG();
    function movable(i) { return ms.some(function (m) { return m.ids[0] === i; }); }
    G.ps.forEach(function (ps, k) {
      var by = {};
      ps.forEach(function (x, i) { var p = ui.pos && k === s && ui.pos.ids.indexOf(i) >= 0 ? ui.pos.p : x.p; if (p >= 0 && p !== DONE) { var key = ui.pos && k === s && ui.pos.ids.indexOf(i) >= 0 ? 'm' : p; (by[key] = by[key] || { p: p, ids: [] }).ids.push(i); } });
      for (var q in by) {
        var b = by[q], id = b.ids[0], on = k === s && movable(id);
        h += '<button class="yt-pc' + (on ? ' can' : '') + (on && ui.sel === id ? ' sel' : '') + (q === 'm' ? ' mv' : '') + '" type="button" style="' + at(b.p) + '"' + (on ? ' data-g="pc" data-v="' + id + '"' : ' disabled') + ' aria-label="말 ' + b.ids.length + '개">' + horse(k) + (b.ids.length > 1 ? '<b>' + b.ids.length + '</b>' : '') + '</button>';
      }
    });
    /* 기다리는 말(지금 차례인 편) */
    var w = 0;
    G.ps[s].forEach(function (x, i) {
      if (x.p !== HOME || (ui.pos && ui.pos.ids.indexOf(i) >= 0)) return;
      var on = movable(i);
      h += '<button class="yt-pc' + (on ? ' can' : '') + (on && ui.sel === i ? ' sel' : '') + '" type="button" style="left:' + ((178 + w++ * 52) / VW * 100) + '%;top:' + (650 / VH * 100) + '%"' + (on ? ' data-g="pc" data-v="' + i + '"' : ' disabled') + ' aria-label="기다리는 말">' + horse(s) + '</button>';
    });
    /* 갈 곳: 고른 말은 누르는 표, 나머지는(도움 켬) 작은 점 */
    var dest = {};
    ms.forEach(function (m) {
      if (ui.sel == null) { if (A.help) dest['g' + m.to] = '<span class="yt-dot" style="' + at(m.to) + ';background:' + COL[s] + '"></span>'; return; }
      if (m.ids[0] !== ui.sel) return;
      if (dest[m.to] && dest[m.to].r <= m.r) return;
      var foe = false, pal = false;
      if (m.to !== DONE) G.ps.forEach(function (q, k) { q.forEach(function (x, i) { if (x.p === m.to) { if (k !== s) foe = true; else if (m.ids.indexOf(i) < 0) pal = true; } }); });
      dest[m.to] = { r: m.r, h: '<button class="yt-to' + (foe ? ' foe' : '') + '" type="button" style="' + at(m.to) + '" data-g="to" data-v="' + m.ids[0] + ',' + m.r + '">' + NAME[m.r] + (A.help && (foe || pal) ? '<i>' + (foe ? '잡기!' : '업기') + '</i>' : '') + '</button>' };
    });
    for (var k in dest) h += dest[k].h || dest[k];
    return h + '</div></div>';
  }
  function layout(A) {
    var w = A.$('.yt-wrap'), b = A.$('.yt-bd'); if (!w || !b) return;
    var z = Math.min(w.clientWidth / VW, w.clientHeight / VH);
    b.style.width = Math.floor(VW * z) + 'px'; b.style.height = Math.floor(VH * z) + 'px'; b.style.fontSize = (z * 30).toFixed(1) + 'px';
  }
  function info(A, i) {
    var s = sideOf(A.G, i);
    return '<div class="yt-mini">' + A.G.ps[s].map(function (x) { return '<span class="' + (x.p === DONE ? 'done' : x.p === HOME ? 'home' : '') + '">' + horse(s) + (x.p === DONE ? '<i>✓</i>' : '') + '</span>'; }).join('') + '</div>';
  }
  function extra(A) {
    var G = A.G, L = G.last, st = L ? L.st : [1, 0, 1, 0];
    return '<div class="yt-mat' + (A.ui.roll ? ' roll' : '') + (L ? '' : ' none') + '"><div class="yt-sts">' + st.map(function (v, i) { return stick(v, i); }).join('') + '</div><div class="yt-res">' +
      (A.ui.roll ? '…' : L ? NAME[L.r] + (L.r >= 4 ? '!' : '') : '') + '</div>' +
      (G.pend.length > 1 && !A.ui.roll ? '<div class="yt-pend">쓸 수 있는 윷 ' + G.pend.map(function (r) { return '<b>' + NAME[r] + '</b>'; }).join('') + '</div>' : '') + '</div>';
  }
  function say(A) {
    var G = A.G;
    if (A.ui.roll) return '윷가락이 떨어져요…';
    if (A.ui.busy) return '';
    if (G.phase === 'throw') return G.pend.length || (G.last && G.last.by === G.turn && G.last.r >= 4) ? '한 번 더! <b>윷 던지기</b>를 누르세요.' : '<b>윷 던지기</b>를 누르세요.';
    if (!allMoves(G).length) return '움직일 말이 없어요.';
    return A.ui.sel == null ? '움직일 <b>말</b>을 누르세요.' : '말이 갈 <b>자리</b>를 누르세요.';
  }
  function ctl(A) { return '<button class="pty-btn go yt-go" type="button" data-g="throw" data-v=""' + (A.me() && A.G.phase === 'throw' ? '' : ' disabled') + '>윷 던지기</button>'; }

  function doThrow(A) {
    var G = A.G, who = A.esc(A.seat().name), t = throwSticks();
    addThrow(G, t); A.commit(who + ': ' + NAME[t.r] + (t.r >= 4 ? '! 한 번 더' : ''));
    A.ui.busy = true; A.ui.roll = true; A.draw(); A.ctx.fx && A.ctx.fx('tick');
    A.later(function () { A.ctx.fx && A.ctx.fx('put'); A.toast('<b>' + NAME[t.r] + '</b>' + (t.r >= 4 ? '! 한 번 더 던져요' : t.r === BACK ? ' — 한 칸 뒤로' : ' — ' + t.r + '칸'), 1300); A.begin(); }, 800);
  }
  function doMove(A, m) {
    var G = A.G, who = A.esc(A.seat().name), i = 0;
    A.ui = { busy: true, pos: { ids: m.ids, p: m.path[0] } };
    (function hop() {
      A.ui.pos.p = m.path[i]; A.draw(); A.ctx.fx && A.ctx.fx('key');
      if (++i < m.path.length) return A.later(hop, 190);
      A.later(function () {
        var ev = applyMove(G, m), msg = ev.cap ? '말 ' + ev.cap + '개를 잡았어요! 한 번 더' : ev.done ? '말 ' + ev.done + '개가 났어요!' : ev.up ? '말을 업었어요' : '';
        A.commit(who + ': ' + (msg || NAME[m.r] + ' 옮김'));
        if (msg) A.toast(who + ' ' + msg, 1500);
        if (ev.cap || ev.done) A.ctx.fx && A.ctx.fx('ok');
        A.begin();
      }, 240);
    })();
  }
  function step(A) {
    var G = A.G, cpu = A.seat().kind === 'cpu';
    if (G.phase === 'move') {
      var ms = allMoves(G);
      if (!ms.length) {       /* 나온 말이 없는데 빽도 */
        A.ui.busy = true; A.draw();
        A.later(function () { A.toast(NAME[G.pend[0]] + ' — 움직일 말이 없어서 넘어가요', 1500); nextTurn(G); A.commit(); A.begin(); }, 900);
        return;
      }
      if (cpu) return A.later(function () { doMove(A, cpuMove(G, A.seat().lv)); }, 800);
      if (ms.every(function (m) { return m.ids[0] === ms[0].ids[0]; })) { A.ui.sel = ms[0].ids[0]; A.draw(); }
      return A.focus(['.yt-to', '.yt-pc.can']);
    }
    if (cpu) return A.later(function () { doThrow(A); }, 750);
    A.focus(['.yt-go']);
  }
  function tap(A, g, v) {
    if (!A.me()) return;
    var G = A.G;
    if (g === 'throw' && G.phase === 'throw') return doThrow(A);
    if (G.phase !== 'move') return;
    if (g === 'pc') {
      var id = +v, mine = allMoves(G).filter(function (m) { return m.ids[0] === id; });
      if (A.ui.sel === id && mine.length === 1) return doMove(A, mine[0]);
      A.ui.sel = id; return A.draw();
    }
    if (g === 'to') { var q = v.split(','), m = allMoves(G).filter(function (x) { return x.ids[0] === +q[0] && x.r === +q[1]; })[0]; if (m) doMove(A, m); }
  }

  function mount(host, ctx) {
    return window.PG_PARTY(host, ctx, {
      id: 'yut', title: '윷놀이', titleHTML: '윷<em>놀이</em>', startText: '윷놀이 시작!', min: 2, max: 4, defN: 2, helpText: '갈 곳 미리 보기',
      lineup: '<div class="yt-line">' + [[1, 0, 0, 0, '빽도'], [0, 1, 0, 0, '도'], [0, 1, 1, 0, '개'], [0, 1, 1, 1, '걸'], [1, 1, 1, 1, '윷'], [0, 0, 0, 0, '모']].map(function (a) {
        return '<span><span class="yt-sts">' + [0, 1, 2, 3].map(function (i) { return stick(a[i], i); }).join('') + '</span>' + a[4] + '</span>';
      }).join('') + '</div>',
      rules: ['윷을 던져 <b>도 1칸 · 개 2칸 · 걸 3칸 · 윷 4칸 · 모 5칸</b> 움직여요. <b>윷이나 모</b>가 나오면 한 번 더 던져요.',
        '빨간 점이 있는 윷가락 하나만 뒤집히면 <b>빽도</b>! 한 칸 뒤로 가요.',
        '내 말끼리 만나면 <b>업고</b> 함께 가요. 다른 말을 만나면 <b>잡아서</b> 처음으로 보내고 한 번 더 던져요.',
        '모서리나 한가운데에 딱 멈추면 다음에는 <b>지름길</b>로 가요. 출발 자리를 <b>지나가면</b> 나고, 말이 모두 먼저 나면 이겨요.'],
      opts: [{ key: 'k', label: '말은?', choices: [{ v: 2, t: '2개 (짧게)' }, { v: 4, t: '4개' }], def: 4 },
        { key: 'team', label: '편은?', choices: [{ v: false, t: '따로따로' }, { v: true, t: '2 : 2 편' }], def: false, off: false, show: function (n) { return n === 4; } }],
      note: function (n, o) { return o.team ? '1 · 3번이 한편, 2 · 4번이 한편' : ''; },
      newGame: newGame,
      color: function (i, n, o) { return COL[o.team ? i % 2 : i]; },
      tag: function (i, n, o) { return o.team ? (i % 2 ? '파랑' : '빨강') : ''; },
      board: board, layout: layout, info: info, extra: extra, say: say, ctl: ctl, step: step, tap: tap,
      score: function (A, i) { return A.G.ps[sideOf(A.G, i)].filter(function (x) { return x.p === DONE; }).length + ' / ' + A.G.o.k; },
      result: function (G) {
        var R = result(G), nm = R.win.map(function (k) { return G.seats[k].name; }).join(' · ').replace(/[&<>"]/g, '');
        return { win: R.win, title: (G.o.team ? (G.win ? '파랑' : '빨강') + ' 편 승리!' : nm + ' 승리!'), why: (G.o.team ? nm + ' — ' : '') + '말 ' + G.o.k + '개가 모두 먼저 났어요',
          rows: R.rank.map(function (i) { return { i: i, rank: 1 + R.rank.filter(function (j) { return R.cmp(j, i) < 0; }).filter(function (j, x, a) { return !G.o.team || a.findIndex(function (y) { return sideOf(G, y) === sideOf(G, j); }) === x; }).length, val: '난 말 ' + R.val[sideOf(G, i)].d + '개' }; }) };
      }
    });
  }
  return { mount: mount, _rules: { HOME: HOME, DONE: DONE, forward: forward, movesFor: movesFor, allMoves: allMoves, newGame: newGame, throwSticks: throwSticks, addThrow: addThrow, applyMove: applyMove, nextTurn: nextTurn, cpuMove: cpuMove, sideOf: sideOf, E: E, PROB: PROB, result: result } };
})();
