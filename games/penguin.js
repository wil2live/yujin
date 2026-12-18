/* 펭귄 얼음탑(2026-12-18) — 색깔 펭귄 카드를 얼음 위에 탑으로 쌓는 놀이(펭귄파티와 비슷한 방식 — 이름 · 그림은 새로 만듦). 화면 틀은 party.js.
   2~6명, 카드 36장(초록 8 · 나머지 7). 맨 아랫줄은 옆으로 이어 8장까지(2명은 7장), 위에는 아래 두 장 중 하나와 같은 색만.
   놓을 곳이 없으면 그 판은 끝 · 남은 카드 = 벌점, 다 놓으면 벌점 2점 빼기. 사람 수만큼 판을 해서 벌점이 가장 적은 사람이 이김.
   탑 칸 = '줄,칸' → 색. (r, c) 는 (r-1, c) 와 (r-1, c+1) 위에 놓임. 맨 아랫줄 칸 번호는 왼쪽으로 음수도 됨. */
window.PenguinGame = (function () {
  var C = [
    { n: '빨강', hex: '#dd4a42', bg: '#fde3e0', m: '♥' }, { n: '노랑', hex: '#e2a90c', bg: '#fdf2c8', m: '★' }, { n: '초록', hex: '#3f9a48', bg: '#dff2dc', m: '♣' },
    { n: '파랑', hex: '#3372cf', bg: '#dce9fb', m: '●' }, { n: '보라', hex: '#8a4fc4', bg: '#ecdff8', m: '◆' }
  ];
  var CNT = [7, 7, 8, 7, 7], SEATC = ['#c8423a', '#2f6fb5', '#2f8a4f', '#8a55c0', '#c07a12', '#24808a'];

  /* ---------- 규칙 ---------- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function handSize(n) { return n === 2 ? 14 : Math.floor(36 / n); }
  function newGame(seats) {
    var n = seats.length, G = { seats: seats, o: {}, max: n === 2 ? 7 : 8, pen: [], round: 0, first: Math.floor(Math.random() * n), over: false, moves: 0, starGiven: false };
    for (var i = 0; i < n; i++) G.pen.push(0);
    deal(G);
    return G;
  }
  function deal(G) {
    var n = G.seats.length, d = [], i, c, hs = handSize(n);
    for (c = 0; c < 5; c++) for (i = 0; i < CNT[c]; i++) d.push(c);
    shuffle(d);
    G.round++; G.t = {}; G.lo = 0; G.hi = -1; G.hand = []; G.out = []; G.gain = []; G.last = null;
    for (i = 0; i < n; i++) { var h = [0, 0, 0, 0, 0]; for (c = 0; c < hs; c++) h[d.pop()]++; G.hand.push(h); G.out.push(false); G.gain.push(0); }
    if (n === 5) put(G, d.pop(), 0, 0);      /* 5명은 남는 한 장으로 시작 */
    G.turn = G.first;
  }
  function sum(h) { return h[0] + h[1] + h[2] + h[3] + h[4]; }
  function put(G, c, r, k) { G.t[r + ',' + k] = c; if (!r) { if (G.hi < G.lo) G.lo = G.hi = k; else { G.lo = Math.min(G.lo, k); G.hi = Math.max(G.hi, k); } } }
  /* 놓을 수 있는 빈자리 [{r, k, a, b}] — 맨 아랫줄은 a = b = -1(아무 색) */
  function spots(G) {
    var out = [], w = G.hi - G.lo + 1, r, k, t = G.t;
    if (!w) return [{ r: 0, k: 0, a: -1, b: -1 }];
    if (w < G.max) out.push({ r: 0, k: G.lo - 1, a: -1, b: -1 }, { r: 0, k: G.hi + 1, a: -1, b: -1 });
    for (r = 1; r < w; r++) {
      var any = false;
      for (k = G.lo; k <= G.hi - r; k++) {
        var a = t[(r - 1) + ',' + k], b = t[(r - 1) + ',' + (k + 1)];
        if (a != null) any = true;
        if (a != null && b != null && t[r + ',' + k] == null) out.push({ r: r, k: k, a: a, b: b });
      }
      if (!any) break;
    }
    return out;
  }
  function fits(s, c) { return s.a < 0 || s.a === c || s.b === c; }
  function options(G, i) {
    var sp = spots(G), h = G.hand[i], out = [];
    for (var c = 0; c < 5; c++) if (h[c]) for (var j = 0; j < sp.length; j++) if (fits(sp[j], c)) out.push({ c: c, r: sp[j].r, k: sp[j].k });
    return out;
  }
  function place(G, m) {
    var i = G.turn; G.hand[i][m.c]--; put(G, m.c, m.r, m.k); G.last = m.r + ',' + m.k;
    if (!sum(G.hand[i])) { G.out[i] = true; G.gain[i] = -Math.min(2, G.pen[i]); }
    return advance(G);
  }
  function stuck(G) { var i = G.turn; G.out[i] = true; G.gain[i] = sum(G.hand[i]); return advance(G); }
  /* 다음 사람. 모두 끝났으면 벌점을 더하고 'rest'(turn = -1) 또는 'over' */
  function advance(G) {
    var n = G.seats.length, i;
    for (i = 1; i <= n; i++) if (!G.out[(G.turn + i) % n]) { G.turn = (G.turn + i) % n; return 'turn'; }
    for (i = 0; i < n; i++) G.pen[i] += G.gain[i];
    if (G.round >= n) { G.over = true; return 'over'; }
    G.turn = -1; G.first = (G.first + 1) % n;
    return 'rest';
  }

  /* ---------- 컴퓨터 ----------
     쉬움 = 되는 것 아무거나. 보통 = 남의 손은 모르는 카드로 채워 보고(실제 손은 안 봄) 판 끝까지 여러 번 해 본 뒤, 내 벌점이 남보다 적게 나오는 수. */
  function guess(G, me) {
    var left = CNT.slice(), c, k, pool = [], n = G.seats.length;
    for (k in G.t) left[G.t[k]]--;
    for (c = 0; c < 5; c++) { left[c] -= G.hand[me][c]; while (left[c]-- > 0) pool.push(c); }
    shuffle(pool);
    var S = { seats: G.seats, max: G.max, pen: G.pen.slice(), round: 99, first: 0, t: {}, lo: G.lo, hi: G.hi, hand: [], out: G.out.slice(), gain: G.gain.slice(), turn: G.turn };
    for (k in G.t) S.t[k] = G.t[k];
    for (var i = 0; i < n; i++) { var h = i === me ? G.hand[i].slice() : [0, 0, 0, 0, 0]; if (i !== me) for (c = sum(G.hand[i]); c > 0 && pool.length; c--) h[pool.pop()]++; S.hand.push(h); }
    return S;
  }
  function cpuPick(G, lv, ms) {
    var o = options(G, G.turn), me = G.turn, n = G.seats.length, i;
    if (lv === 'easy' || o.length < 2) return o[Math.floor(Math.random() * o.length)];
    var v = o.map(function () { return 0; }), t0 = Date.now(), N = 0;
    do {
      var base = guess(G, me);
      for (i = 0; i < o.length; i++) {
        var S = i === o.length - 1 ? base : { seats: base.seats, max: base.max, pen: base.pen.slice(), round: 99, first: 0, t: Object.assign({}, base.t), lo: base.lo, hi: base.hi, hand: base.hand.map(function (h) { return h.slice(); }), out: base.out.slice(), gain: base.gain.slice(), turn: base.turn };
        var r = place(S, o[i]);
        while (r === 'turn') { var p = options(S, S.turn); r = p.length ? place(S, p[Math.floor(Math.random() * p.length)]) : stuck(S); }
        var other = 0; for (var j = 0; j < n; j++) if (j !== me) other += S.gain[j];
        v[i] -= S.gain[me] - .5 * other / (n - 1);
      }
      N++;
    } while (N < 60 && Date.now() - t0 < (ms || 160));
    var b = 0; for (i = 1; i < o.length; i++) if (v[i] > v[b]) b = i;
    return o[b];
  }

  /* ---------- 그림: 색마다 다른 옷(빨강 목도리 · 노랑 털모자 · 초록 나비넥타이 · 파랑 귀마개 · 보라 왕관) ---------- */
  var WEAR = [
    '<path d="M-13,1 Q0,8 13,1 L13,5.5 Q0,12.5 -13,5.5Z" fill="#fff" stroke="#8f2420" stroke-width="1.2"/><path d="M5,8 L11,6.5 L13,18 L7,18.5Z" fill="#fff" stroke="#8f2420" stroke-width="1.2"/>',
    '<path d="M-12,-13 C-12,-27 12,-27 12,-13Z" fill="#fff" stroke="#8a6500" stroke-width="1.2"/><rect x="-14" y="-15.5" width="28" height="5.5" rx="2.7" fill="#fff3c2" stroke="#8a6500" stroke-width="1.2"/><circle cx="0" cy="-25" r="3.6" fill="#fff" stroke="#8a6500" stroke-width="1.2"/>',
    '<path d="M0,6 L-9,1.5 V11Z M0,6 L9,1.5 V11Z" fill="#fff" stroke="#1f5c27" stroke-width="1.2" stroke-linejoin="round"/><circle cx="0" cy="6" r="2.6" fill="#fff" stroke="#1f5c27" stroke-width="1.2"/>',
    '<path d="M-14,-9 C-14,-27 14,-27 14,-9" fill="none" stroke="#fff" stroke-width="3"/><circle cx="-14.5" cy="-7" r="5" fill="#fff" stroke="#1b3f7c" stroke-width="1.2"/><circle cx="14.5" cy="-7" r="5" fill="#fff" stroke="#1b3f7c" stroke-width="1.2"/>',
    '<path d="M-9,-17 L-10,-27 L-4.5,-22.5 L0,-29 L4.5,-22.5 L10,-27 L9,-17Z" fill="#ffe27a" stroke="#4e2678" stroke-width="1.2" stroke-linejoin="round"/>'
  ];
  function penguin(c) {
    var x = C[c].hex;
    return '<svg class="pgu-p" viewBox="-26 -32 52 62" aria-hidden="true"><ellipse cx="0" cy="26.5" rx="17" ry="2.8" fill="rgba(0,0,0,.18)"/><path d="M-10,24 l-5,3 h10z M10,24 l5,3 h-10z" fill="#f39a1f"/>' +
      '<path d="M-14,-2 C-21,4 -22,13 -19,17 C-16,15 -13,10 -13,6Z M14,-2 C21,4 22,13 19,17 C16,15 13,10 13,6Z" fill="' + x + '"/><path d="M0,-21 C11,-21 14,-13 14,-6 C17,2 17,25 0,25 C-17,25 -17,2 -14,-6 C-14,-13 -11,-21 0,-21Z" fill="' + x + '"/>' +
      '<path d="M0,2 C9,2 10.5,23 0,23 C-10.5,23 -9,2 0,2Z" fill="#fffdf8"/><path d="M0,-12 C3,-16.5 10,-15 10,-8.5 C10,-3 4,0 0,0 C-4,0 -10,-3 -10,-8.5 C-10,-15 -3,-16.5 0,-12Z" fill="#fffdf8"/>' +
      '<circle cx="-4.4" cy="-8.4" r="1.9" fill="#23211f"/><circle cx="4.4" cy="-8.4" r="1.9" fill="#23211f"/><circle cx="-3.8" cy="-9" r=".6" fill="#fff"/><circle cx="5" cy="-9" r=".6" fill="#fff"/><path d="M-3.2,-5 H3.2 L0,-1.2Z" fill="#f39a1f"/>' + WEAR[c] + '</svg>';
  }
  function face(c) { return '<span class="pgu-m" style="color:' + C[c].hex + '">' + C[c].m + '</span>' + penguin(c); }
  function cardStyle(c) { return 'background:' + C[c].bg + ';border-color:' + C[c].hex; }

  /* ---------- 화면 ---------- */
  function viewer(A) { /* 손을 보여 줄 자리: 이 기기 사람이 하나면 늘 그 사람, 여럿이면 차례인 사람이 [카드 보기]를 눌렀을 때만 */
    var l = A.locals();
    if (l.length === 1) return l[0];
    return l.indexOf(A.G.turn) >= 0 && A.ui.open ? A.G.turn : -1;
  }
  function board(A) {
    var G = A.G, ui = A.ui, me = A.me(), v = viewer(A), h = '<div class="pgu-sea"><div class="pgu-tw">', k;
    for (k in G.t) h += '<span class="pgu-c' + (k === G.last ? ' last' : '') + '" data-at="' + k + '" style="' + cardStyle(G.t[k]) + '">' + face(G.t[k]) + '</span>';
    if (me && v === G.turn) {
      spots(G).forEach(function (s) {
        var ok = ui.c != null && fits(s, ui.c), hint = A.help && ui.c != null;
        if (hint && !ok) return;
        h += '<button class="pgu-c spot' + (hint ? ' ok' : '') + '" type="button" data-at="' + s.r + ',' + s.k + '" data-g="spot" data-v="' + s.r + ',' + s.k + '" aria-label="' + (s.r + 1) + '층 빈자리"' + (hint ? ' style="border-color:' + C[ui.c].hex + '"' : '') + '></button>';
      });
    }
    h += '</div></div><div class="pgu-hand">';
    var l = A.locals();
    if (v >= 0 && !G.over) {
      var op = me ? options(G, v) : [], any = false;
      for (var c = 0; c < 5; c++) {
        var n = G.hand[v][c]; if (!n) continue; any = true;
        var can = op.some(function (m) { return m.c === c; });
        h += '<button class="pgu-hc' + (ui.c === c ? ' sel' : '') + (me && A.help && !can ? ' no' : '') + '" type="button" data-g="card" data-v="' + c + '"' + (me ? '' : ' disabled') + ' aria-label="' + C[c].n + ' 펭귄 ' + n + '장" style="' + cardStyle(c) + '">' + face(c) + '<b style="background:' + C[c].hex + '">' + n + '</b></button>';
      }
      if (!any) h += '<span class="pgu-none">카드를 다 놓았어요!</span>';
    } else if (!G.over && l.indexOf(G.turn) >= 0 && !ui.busy) h += '<button class="pty-btn go pgu-open" type="button" data-g="open" data-v="">' + A.esc(A.seat().name) + ' 차례예요 — 카드 보기</button>';
    else if (!G.over && l.length) h += '<span class="pgu-none">🐧 카드는 자기 차례에 보여요</span>';
    return h + '</div>';
  }
  function layout(A) {
    var G = A.G, sea = A.$('.pgu-sea'), tw = A.$('.pgu-tw'); if (!sea) return;
    var w = Math.max(1, G.hi - G.lo + 1), top = 0, k;
    for (k in G.t) top = Math.max(top, +k.split(',')[0]);
    var cols = Math.max(5, Math.min(w + 2, G.max + 1)), rows = Math.max(3, Math.min(top + 2, G.max)), W = sea.clientWidth - 12, H = sea.clientHeight - 24;
    var cw = Math.max(18, Math.min(W / cols, H / (rows * 1.12), 130)), ch = cw * 1.12, mid = (G.lo + Math.max(G.lo, G.hi)) / 2;
    tw.style.fontSize = cw.toFixed(1) + 'px';
    [].forEach.call(tw.children, function (e) {
      var q = e.getAttribute('data-at').split(','), r = +q[0], c = +q[1];
      e.style.left = (sea.clientWidth / 2 + (c + r / 2 - mid - .5) * cw + cw * .02).toFixed(1) + 'px'; e.style.bottom = (12 + r * ch).toFixed(1) + 'px';
      e.style.width = (cw * .96).toFixed(1) + 'px'; e.style.height = (ch * .97).toFixed(1) + 'px';
    });
  }
  function info(A, i) {
    var G = A.G, n = sum(G.hand[i]);
    if (G.over) return '';
    return '<div class="pgu-inf">' + (G.out[i] ? (n ? '더 놓을 수 없어요 · 남은 카드 ' + n + '장' : '다 놓았어요! 🎉') : '<span class="pgu-back"></span>카드 ' + n + '장') + '</div>';
  }
  function say(A) {
    var G = A.G;
    if (A.ui.busy) return options(G, G.turn).length ? '' : '놓을 수 있는 카드가 없어요.';
    if (viewer(A) !== G.turn) return '다른 사람은 잠깐 눈을 감아요. <b>카드 보기</b>를 누르세요.';
    return A.ui.c == null ? '놓을 <b>펭귄</b>을 고르세요.' : '<b>' + C[A.ui.c].n + ' 펭귄</b>을 놓을 자리를 누르세요.';
  }
  function act(A, m) {
    var G = A.G, i = G.turn, who = A.esc(A.seat().name), r = m ? place(G, m) : stuck(G);
    var msg = m ? (sum(G.hand[i]) ? C[m.c].n + ' 펭귄을 놓았어요' : '카드를 다 놓았어요!') : '놓을 곳이 없어요 · 남은 카드 ' + sum(G.hand[i]) + '장';
    A.commit(who + ': ' + msg);
    A.ctx.fx && A.ctx.fx('put');
    if (!m || !sum(G.hand[i])) A.toast(who + ' ' + msg, 1700);
    if (r === 'over') return A.finish();
    if (r === 'rest') { A.ui = { busy: true }; A.draw(); return A.later(A.begin, 900); }
    A.begin();
  }
  function step(A) {
    var G = A.G, cpu = A.seat().kind === 'cpu', can = options(G, G.turn).length;
    if (!can) { A.ui.busy = true; A.ui.open = true; A.draw(); return A.later(function () { act(A, null); }, cpu ? 900 : 1500); }
    if (cpu) return A.later(function () { act(A, cpuPick(G, A.seat().lv)); }, 800);
    A.focus(['.pgu-open', '.pgu-hc:not(.no)']);
  }
  function tap(A, g, v) {
    var G = A.G;
    if (g === 'next') { if (G.turn >= 0 || (A.np.active() && !A.np.host())) return; deal(G); A.commit(G.round + '번째 판 시작!'); A.toast(G.round + '번째 판! ' + A.esc(A.seat().name) + '부터', 1600); return A.begin(); }
    if (!A.me()) return;
    if (g === 'open') { A.ui.open = true; A.draw(); return A.focus(['.pgu-hc:not(.no)']); }
    if (g === 'card') {
      var c = +v;
      if (!options(G, G.turn).some(function (m) { return m.c === c; })) return A.toast(C[c].n + ' 펭귄은 지금 놓을 곳이 없어요');
      A.ui.c = c; return A.draw();
    }
    if (g === 'spot') {
      if (A.ui.c == null) return A.toast('먼저 펭귄을 고르세요');
      var q = v.split(','), m = options(G, G.turn).filter(function (x) { return x.c === A.ui.c && x.r === +q[0] && x.k === +q[1]; })[0];
      if (!m) return A.toast('아래 두 펭귄 중 하나와 같은 색이어야 해요');
      act(A, m);
    }
  }
  function ranks(G) {
    var r = G.seats.map(function (s, i) { return i; }).sort(function (a, b) { return G.pen[a] - G.pen[b] || a - b; });
    return r.map(function (i) { return { i: i, rank: 1 + r.filter(function (j) { return G.pen[j] < G.pen[i]; }).length, val: '벌점 ' + G.pen[i] + '점' }; });
  }

  function mount(host, ctx) {
    return window.PG_PARTY(host, ctx, {
      id: 'penguin', title: '펭귄 얼음탑', titleHTML: '펭귄 <em>얼음탑</em>', startText: '쌓기 시작!', min: 2, max: 6, defN: 3, helpText: '놓을 곳 보기',
      lineup: '<div class="pgu-line">' + C.map(function (x, c) { return '<span style="' + cardStyle(c) + '">' + penguin(c) + x.n + '</span>'; }).join('') + '</div>',
      rules: ['차례마다 펭귄 한 장을 얼음 위에 놓아요. <b>맨 아랫줄</b>은 옆으로 이어서 아무 색이나 놓아요.',
        '위로 쌓을 때는 <b>아래 두 펭귄 중 하나와 같은 색</b>만 놓을 수 있어요.',
        '놓을 곳이 없으면 그 판은 쉬고, <b>남은 카드만큼 벌점</b>을 받아요. 카드를 <b>다 놓으면 벌점 2점</b>이 줄어요.',
        '사람 수만큼 판을 해서 <b>벌점이 가장 적은 사람</b>이 이겨요.'],
      note: function (n) { return '카드 ' + handSize(n) + '장씩 · ' + n + '판'; },
      newGame: newGame, color: function (i) { return SEATC[i]; },
      board: board, layout: layout, info: info, say: say, step: step, tap: tap,
      extra: function (A) { return '<div class="pgu-rd">' + A.G.round + '번째 판 / ' + A.G.seats.length + '판</div>'; },
      resting: function (G, i) { return G.out[i]; },
      score: function (A, i) { return '벌점 ' + A.G.pen[i]; },
      rest: function (A) {
        var G = A.G;
        return '<h2>' + G.round + '번째 판이 끝났어요</h2><ol>' + ranks(G).map(function (r) {
          var g = G.gain[r.i];
          return '<li><div class="pty-pl-h"><span class="pty-no" style="background:' + SEATC[r.i] + '">' + r.rank + '등</span>' + A.face(G.seats[r.i]) + '<span class="pty-pl-n">' + A.esc(G.seats[r.i].name) + '</span><small class="pgu-g ' + (g > 0 ? 'bad' : 'good') + '">' + (g > 0 ? '+' + g : g < 0 ? '−' + -g : sum(G.hand[r.i]) ? '0' : '다 놓음') + '</small><b>' + r.val + '</b></div></li>';
        }).join('') + '</ol>';
      },
      result: function (G) {
        var rows = ranks(G), win = rows.filter(function (r) { return r.rank === 1; }).map(function (r) { return r.i; });
        return { win: win, title: win.length > 1 ? '비겼어요!' : String(G.seats[win[0]].name).replace(/[&<>"]/g, '') + ' 승리!', why: '벌점이 가장 적은 사람이 이겨요', rows: rows };
      }
    });
  }
  return { mount: mount, _rules: { CNT: CNT, newGame: newGame, deal: deal, spots: spots, options: options, place: place, stuck: stuck, cpuPick: cpuPick, sum: sum, fits: fits, handSize: handSize } };
})();
