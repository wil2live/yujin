/* 짝꿍 그림 찾기(2026-12-18) — 가운데 카드와 내 카드에 똑같이 있는 그림 하나를 먼저 누르는 놀이(도블과 비슷한 방식 — 이름 · 그림은 새로). 화면 틀은 party.js(live = 차례 없이 동시에).
   1명 = 시간 재기(가장 빠른 기록 저장), 2~4명 = 한 화면에서 동시에(컴퓨터도). 동시에 하는 놀이라 다른 기기와 함께하기는 없음.
   카드는 소수 p 로 만든 짝(p = 3 → 그림 13가지 · 4개씩 13장, p = 5 → 31가지 · 6개씩 31장) — 어느 두 장도 같은 그림이 꼭 하나. 그림은 별 보상 스티커(reward.js)의 일반 32장. */
window.DobbleGame = (function () {
  var SEATC = ['#c8423a', '#2f6fb5', '#2f8a4f', '#8a55c0'], FREEZE = 2000, HINT = 15000;

  /* ---------- 규칙 ---------- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function deck(sym) {
    var p = sym - 1, out = [], i, j, k, c = [];
    for (i = 0; i <= p; i++) c.push(i);
    out.push(c);
    for (j = 0; j < p; j++) { c = [0]; for (k = 0; k < p; k++) c.push(p + 1 + p * j + k); out.push(c); }
    for (i = 0; i < p; i++) for (j = 0; j < p; j++) { c = [i + 1]; for (k = 0; k < p; k++) c.push(p + 1 + p * k + (i * k + j) % p); out.push(c); }
    return out;
  }
  var DECK = { 4: deck(4), 6: deck(6) };
  function match(G, a, b) { var x = DECK[G.o.sym][a], y = DECK[G.o.sym][b]; for (var i = 0; i < x.length; i++) if (y.indexOf(x[i]) >= 0) return x[i]; return -1; }
  /* 더미에서 한 장 — 다 쓰면 다시 섞고, 지금 누가 가진 카드는 건너뜀 */
  function drawCard(G) {
    for (;;) {
      if (!G.bag.length) G.bag = shuffle(DECK[G.o.sym].map(function (c, i) { return i; }));
      var x = G.bag.pop();
      if (G.card.indexOf(x) < 0 && x !== G.mid) return x;
    }
  }
  function newGame(seats, o) {
    var pics = []; for (var i = 0; i < 32; i++) pics.push(i);
    var G = { seats: seats, o: { sym: o.sym, n: o.n }, turn: 0, map: shuffle(pics).slice(0, DECK[o.sym].length), bag: [], card: [], mid: -1, cnt: [], done: 0, ms: 0, miss: 0, over: false, moves: 0, starGiven: false };
    seats.forEach(function () { G.card.push(drawCard(G)); G.cnt.push(0); });
    G.mid = drawCard(G);
    return G;
  }
  function win(G, i) {   /* i 가 가운데 카드를 가져감 */
    var m = G.mid; G.cnt[i]++; G.done++;
    if (G.done >= G.o.n) { G.over = true; return; }
    G.mid = drawCard(G); G.card[i] = m;
  }
  function cpuMs(sym, lv) { return (lv === 'easy' ? sym * 900 + Math.random() * sym * 1000 : sym * 450 + Math.random() * sym * 650); }

  /* ---------- 그림 ---------- */
  function pics() { return pics.l || (pics.l = window.PG_REWARD.LIST.filter(function (s) { return s.g === 0; })); }
  function pic(G, s) { return pics()[G.map[s]]; }
  /* 카드 안 그림 자리: 카드마다 늘 같은 모양(가운데 하나 + 둘레), 크기 · 기울기는 조금씩 다르게 */
  function spots(card, sym) {
    var s = (card + 1) * 7919, out = [], ring = sym === 4 ? 4 : 5, a0;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    r(); r(); a0 = r() * 360;
    if (sym === 6) out.push({ x: 50, y: 50, w: 27 + r() * 4, t: r() * 360 });
    for (var i = 0; i < ring; i++) {
      var a = (a0 + i * 360 / ring) * Math.PI / 180, d = sym === 4 ? 25.5 : 32;
      out.push({ x: 50 + d * Math.cos(a), y: 50 + d * Math.sin(a), w: (sym === 4 ? 29 : 24) + r() * 6, t: r() * 360 });
    }
    for (i = out.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), q = out[i]; out[i] = out[j]; out[j] = q; }
    return out;
  }

  /* ---------- 화면 ---------- */
  function circle(A, who, card) {   /* who: 자리 번호, -1 = 가운데 */
    var G = A.G, ui = A.ui, solo = G.seats.length === 1, on = ui.ph === 'go' && (who < 0 ? solo : G.seats[who].kind === 'p' && !(ui.fz && ui.fz[who])), pos = spots(card, G.o.sym), h = '';
    if (ui.ph === 'ready') return '<div class="dbl-c back">' + (who < 0 ? '<b>' + ui.n + '</b>' : '<b>?</b>') + '</div>';
    DECK[G.o.sym][card].forEach(function (s, k) {
      var p = pos[k], x = pic(G, s), hit = ui.ph === 'hit' && s === ui.sym && (who < 0 || who === ui.who), hint = ui.hint && who < 0 && s === ui.hint - 1;
      h += '<button class="dbl-s' + (hit ? ' hit' : '') + (hint ? ' hint' : '') + '" type="button" data-g="sym" data-v="' + who + ',' + s + '"' + (on ? '' : ' disabled') + ' aria-label="' + x.name + '" style="left:' + p.x.toFixed(1) + '%;top:' + p.y.toFixed(1) + '%;width:' + p.w.toFixed(1) + '%;height:' + p.w.toFixed(1) + '%;margin:-' + (p.w / 2).toFixed(1) + '% 0 0 -' + (p.w / 2).toFixed(1) + '%">' +
        '<svg viewBox="-10 -10 20 20" aria-hidden="true" style="transform:rotate(' + p.t.toFixed(0) + 'deg)">' + x.art + '</svg></button>';
    });
    return '<div class="dbl-c' + (ui.ph === 'hit' && who === ui.who ? ' win' : '') + '">' + h + (who >= 0 && ui.fz && ui.fz[who] ? '<span class="dbl-fz">잠깐!</span>' : '') + '</div>';
  }
  function board(A) {
    var G = A.G, h = '<div class="dbl-f"><div class="dbl-z mid" data-z="-1"><div class="dbl-n">가운데 카드</div>' + circle(A, -1, G.mid) + '</div>';
    G.seats.forEach(function (p, i) {
      h += '<div class="dbl-z" data-z="' + i + '"><div class="dbl-n" style="background:' + SEATC[i] + '"><span>' + A.esc(p.name) + '</span><b>' + G.cnt[i] + '장</b></div>' + circle(A, i, G.card[i]) + '</div>';
    });
    return h + '</div>';
  }
  /* 놓는 방법 후보 [가로 칸, 세로 칸, 가운데 카드 자리, 사람 자리들] 중 카드가 가장 커지는 것 */
  var PLANS = {
    1: [[2, 1, [0, 0], [[1, 0]]], [1, 2, [0, 0], [[0, 1]]]],
    2: [[3, 1, [1, 0], [[0, 0], [2, 0]]], [2, 2, [.5, 0], [[0, 1], [1, 1]]], [1, 3, [0, 1], [[0, 0], [0, 2]]]],
    3: [[3, 2, [1, 0], [[0, 1], [1, 1], [2, 1]]], [2, 2, [0, 0], [[1, 0], [0, 1], [1, 1]]], [4, 1, [1.5, 0], [[0, 0], [3, 0], [1.5, 0]]]].slice(0, 2),
    4: [[3, 2, [1, 0], [[0, 0], [2, 0], [.5, 1], [1.5, 1]]], [2, 3, [.5, 1], [[0, 0], [1, 0], [0, 2], [1, 2]]]]
  };
  function layout(A) {
    var f = A.$('.dbl-f'); if (!f) return;
    var W = f.clientWidth, H = f.clientHeight, L = Math.max(20, Math.min(46, H * .05)), best = null;
    PLANS[A.G.seats.length].forEach(function (p) { var d = Math.min(W / p[0], H / p[1] - L) * .97; if (!best || d > best.d) best = { d: d, p: p }; });
    var p = best.p, d = Math.max(60, best.d), cw = Math.min(W / p[0], d * 1.18), ch = Math.min(H / p[1], (d + L) * 1.12), ox = (W - cw * p[0]) / 2, oy = (H - ch * p[1]) / 2;
    [].forEach.call(f.children, function (z) {
      var i = +z.getAttribute('data-z'), q = i < 0 ? p[2] : p[3][i];
      z.style.width = d + 'px'; z.style.left = (ox + q[0] * cw + (cw - d) / 2) + 'px'; z.style.top = (oy + q[1] * ch + (ch - d - L) / 2) + 'px';
      z.style.fontSize = L * .58 + 'px'; z.firstChild.style.height = L + 'px'; z.lastChild.style.height = d + 'px';
    });
  }
  function sec(ms) { return (ms / 1000).toFixed(1); }
  function now(A) { return A.G.ms + (A.ui.ph === 'go' ? Date.now() - A.ui.t0 : 0); }
  function extra(A) {
    var G = A.G, solo = G.seats.length === 1, b = A.ctx.load(key(G), null);
    return '<div class="dbl-x"><b>' + (G.done + 1 > G.o.n ? G.o.n : G.done + 1) + '</b> / ' + G.o.n + '번째' + (solo ? '<span class="dbl-t">⏱ ' + sec(now(A)) + '초</span>' : '') + '</div>' +
      (solo && b ? '<div class="dbl-best">가장 빠른 기록 ' + sec(b) + '초</div>' : '') +
      '<div class="pty-say">' + (A.ui.ph === 'ready' ? '곧 시작해요. 눈을 크게!' : A.ui.ph === 'hit' ? '<b>' + pic(G, A.ui.sym).name + '</b>! ' + A.esc(G.seats[A.ui.who].name) + ' +1장' : '가운데 카드와 <b>내 카드</b>에 똑같이 있는 그림을 ' + (solo ? '누르세요.' : '<b>내 카드에서</b> 먼저 누르세요.')) + '</div>';
  }
  function key(G) { return 'dobble_best_' + G.o.sym + '_' + G.o.n; }

  /* ---------- 흐름: 3 · 2 · 1 → 찾기(go) → 찾음(hit, 1.1초) → 다음 카드 ---------- */
  function step(A) {
    var ui = A.ui; ui.ph = 'ready'; ui.n = 3; A.draw();
    (function tick() { A.later(function () { if (--ui.n > 0) { A.draw(); A.ctx.fx && A.ctx.fx('tick'); tick(); } else go(A); }, 700); })();
  }
  function go(A) {
    var G = A.G, ui = A.ui = { ph: 'go', t0: Date.now(), fz: {} };
    A.draw(); A.focus(['.dbl-s:not([disabled])']);
    function still() { return A.ui === ui && ui.ph === 'go'; }
    G.seats.forEach(function (p, i) { if (p.kind === 'cpu') A.later(function () { if (still()) found(A, i); }, cpuMs(G.o.sym, p.lv)); });
    (function tick() { A.later(function () { if (!still()) return; var t = A.$('.dbl-t'); if (t) { t.textContent = '⏱ ' + sec(now(A)) + '초'; tick(); } }, 200); })();
    A.later(function () { if (still() && A.help) { var h = G.seats.map(function (p, i) { return p.kind === 'p' ? i : -1; }).filter(function (i) { return i >= 0; })[0]; if (h != null) { ui.hint = match(G, G.mid, G.card[h]) + 1; A.draw(); } } }, HINT);
  }
  function found(A, i) {
    var G = A.G, ui = A.ui;
    G.ms += Date.now() - ui.t0;
    ui.ph = 'hit'; ui.who = i; ui.sym = match(G, G.mid, G.card[i]);
    A.ctx.fx && A.ctx.fx(G.seats[i].kind === 'p' ? 'ok' : 'put');
    A.draw();
    A.later(function () {
      win(G, i);
      if (G.over && G.seats.length === 1) { var b = A.ctx.load(key(G), null); G.rec = !b || G.ms < b; if (G.rec) A.ctx.save(key(G), G.ms); }
      A.commit();
      if (G.over) A.finish(); else go(A);
    }, 1100);
  }
  function tap(A, g, v) {
    if (g !== 'sym' || A.ui.ph !== 'go') return;
    var G = A.G, ui = A.ui, q = v.split(','), i = +q[0], s = +q[1];
    if (i < 0) { if (G.seats.length > 1) return; i = 0; }
    if (G.seats[i].kind !== 'p' || ui.fz[i]) return;
    if (s === match(G, G.mid, G.card[i])) return found(A, i);
    G.miss++; ui.fz[i] = 1; A.ctx.fx && A.ctx.fx('no'); A.draw();
    A.later(function () { delete ui.fz[i]; if (A.ui === ui && ui.ph === 'go') A.draw(); }, FREEZE);
  }
  function result(G) {
    var r = G.seats.map(function (s, i) { return i; }).sort(function (a, b) { return G.cnt[b] - G.cnt[a] || a - b; }), solo = r.length === 1;
    var rows = r.map(function (i) { return { i: i, rank: 1 + r.filter(function (j) { return G.cnt[j] > G.cnt[i]; }).length, val: solo ? sec(G.ms) + '초' : G.cnt[i] + '장' }; });
    var w = rows.filter(function (x) { return x.rank === 1; }).map(function (x) { return x.i; });
    return { win: w, rows: rows, title: solo ? (G.rec ? '최고 기록! ' : '끝! ') + sec(G.ms) + '초' : w.length > 1 ? '비겼어요!' : String(G.seats[w[0]].name).replace(/[&<>"]/g, '') + ' 승리!',
      why: solo ? '짝꿍 ' + G.o.n + '개를 모두 찾았어요' + (G.miss ? ' · 잘못 누른 것 ' + G.miss + '번' : ' · 한 번도 안 틀렸어요') : '카드를 가장 많이 모은 사람이 이겨요' };
  }

  function mount(host, ctx) {
    return window.PG_PARTY(host, ctx, {
      id: 'dobble', live: true, title: '짝꿍 그림 찾기', titleHTML: '짝꿍 그림 <em>찾기</em>', min: 1, max: 4, defN: 2, helpText: '오래 못 찾으면 힌트',
      nText: function (k) { return k === 1 ? '혼자' : k + '명'; },
      lineup: '<div class="dbl-line">' + pics().slice(0, 10).map(function (s) { return '<svg viewBox="-10 -10 20 20" aria-hidden="true">' + s.art + '</svg>'; }).join('') + '</div>',
      rules: ['<b>가운데 카드</b>와 <b>내 카드</b>에는 똑같은 그림이 꼭 <b>하나</b> 있어요. 크기나 방향은 다를 수 있어요.',
        '차례가 없어요! 똑같은 그림을 <b>내 카드에서 먼저 누른 사람</b>이 가운데 카드를 가져가요.',
        '잘못 누르면 <b>2초 동안</b> 쉬어요.',
        '카드를 <b>가장 많이 모은 사람</b>이 이겨요. 혼자 하면 <b>얼마나 빨리</b> 찾는지 시간을 재요.'],
      opts: [{ key: 'sym', label: '그림은?', choices: [{ v: 4, t: '4개씩 (쉬움)' }, { v: 6, t: '6개씩' }], def: 4 }, { key: 'n', label: '카드는?', choices: [{ v: 10, t: '10장' }, { v: 20, t: '20장' }], def: 10 }],
      note: function (n) { return n === 1 ? '시간 재기' : '한 화면에서 같이 눌러요'; },
      newGame: newGame, color: function (i) { return SEATC[i]; }, board: board, layout: layout, extra: extra, step: step, tap: tap, result: result,
      info: function () { return ''; }, score: function (A, i) { return A.G.cnt[i] + '장'; }
    });
  }
  return { mount: mount, _rules: { DECK: DECK, match: match, newGame: newGame, win: win, spots: spots, result: result } };
})();
