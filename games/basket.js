/* 열매 바구니 — 차례마다 열매 카드를 한 장 뒤집어 바구니에 넣거나, 바구니 하나를 통째로 가져가 색을 모으는 놀이.
   (컬러레토와 비슷한 방식 — 이름 · 그림 · 테마는 새로 만듦)
   2~5명, 자리마다 식구 또는 컴퓨터(쉬움 · 보통). 2명은 바구니 1 · 2 · 3칸, 3~5명은 사람 수만큼 3칸 바구니.
   점수: 가장 많은 3색은 더하기(1 · 3 · 6 · 10 · 15 · 21), 나머지 색은 빼기, 구름 2점씩, 무지개 열매는 끝날 때 가장 좋은 색으로.
   mount(host, ctx) → 정리 함수. 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.BasketGame = (function () {
  var FR = [
    { k: 'straw', name: '딸기', hex: '#e0413a', tint: '#fde3e0' },
    { k: 'tang', name: '귤', hex: '#f28a1f', tint: '#fde9d2' },
    { k: 'banana', name: '바나나', hex: '#e9b81c', tint: '#fbf2c9' },
    { k: 'kiwi', name: '키위', hex: '#5a9e3a', tint: '#e2f1d6' },
    { k: 'berry', name: '블루베리', hex: '#3a6fd0', tint: '#dde7fa' },
    { k: 'grape', name: '포도', hex: '#8a4fc4', tint: '#ece0f8' },
    { k: 'peach', name: '복숭아', hex: '#ee7fa0', tint: '#fde4ec' }
  ];
  var WILD = 7, PLUS = 8, END = 9, PER = 9, NWILD = 3, NPLUS = 10, UNDER = 15;
  var TRI = [0, 1, 3, 6, 10, 15, 21];
  var CPU = { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)' };
  var SEATC = ['#c8423a', '#2f6fb5', '#2f8a4f', '#8a55c0', '#c07a12'];

  /* ---------- 규칙 ---------- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nColors(n) { return n === 2 ? 5 : n === 3 ? 6 : 7; }
  function tri(n) { return TRI[Math.min(6, n)]; }
  function emptyHave() { return { c: [0, 0, 0, 0, 0, 0, 0], w: 0, p: 0 }; }
  function cloneHave(h) { return { c: h.c.slice(), w: h.w, p: h.p }; }
  function addCard(h, x) { if (x === WILD) h.w++; else if (x === PLUS) h.p++; else h.c[x]++; }
  function newGame(seats) {
    var n = seats.length, nc = nColors(n), deck = [], i, c, cols = [];
    for (c = 0; c < nc; c++) { cols.push(c); for (i = 0; i < PER; i++) deck.push(c); }
    for (i = 0; i < NWILD; i++) deck.push(WILD);
    for (i = 0; i < NPLUS; i++) deck.push(PLUS);
    shuffle(deck); shuffle(cols);
    var have = [];
    /* 처음에 한 장씩 — 사람마다 다른 색 */
    for (i = 0; i < n; i++) { deck.splice(deck.indexOf(cols[i]), 1); var h = emptyHave(); h.c[cols[i]] = 1; have.push(h); }
    /* '마지막 판' 카드는 아래에서 16번째(뒤에서 뽑으므로 앞쪽이 아래) */
    deck.splice(UNDER, 0, END);
    var sizes = n === 2 ? [1, 2, 3] : [], out = [];
    if (n > 2) for (i = 0; i < n; i++) sizes.push(3);
    for (i = 0; i < n; i++) out.push(false);
    return { seats: seats, nc: nc, deck: deck, have: have, out: out, turn: Math.floor(Math.random() * n),
      baskets: sizes.map(function (s) { return { size: s, cards: [], by: -1 }; }),
      drawn: null, lastRound: false, over: false, starGiven: false, moves: 0, round: 1, lastTaker: -1, last: null };
  }
  function openBasket(G, b) { var k = G.baskets[b]; return k && k.by < 0 && k.cards.length < k.size; }
  function canDraw(G) {
    if (G.drawn != null || !G.deck.length) return false;
    if (G.deck.length === 1 && G.deck[0] === END) return false;
    for (var b = 0; b < G.baskets.length; b++) if (openBasket(G, b)) return true;
    return false;
  }
  function canTake(G, b) { var k = G.baskets[b]; return G.drawn == null && k && k.by < 0 && k.cards.length > 0; }
  function canPlace(G, b) { return G.drawn != null && openBasket(G, b); }
  /* 뒤집기: '마지막 판' 카드가 나오면 옆에 두고 한 장 더 */
  function drawCard(G) {
    var x = G.deck.pop(), end = false;
    if (x === END) { G.lastRound = true; end = true; x = G.deck.pop(); }
    G.drawn = x; G.moves++;
    return end;
  }
  function placeCard(G, b) { G.baskets[b].cards.push(G.drawn); G.last = { kind: 'put', b: b, s: G.turn }; G.drawn = null; return nextTurn(G); }
  function takeBasket(G, b) {
    var s = G.turn, k = G.baskets[b];
    for (var i = 0; i < k.cards.length; i++) addCard(G.have[s], k.cards[i]);
    G.last = { kind: 'take', b: b, s: s, cards: k.cards.slice() };
    k.by = s; G.out[s] = true; G.lastTaker = s; G.moves++;
    return nextTurn(G);
  }
  /* 다음 차례. 모두 가져갔으면 판이 끝남 → 'round' | 'over' | 'turn' */
  function nextTurn(G) {
    var n = G.seats.length, i;
    for (i = 1; i <= n; i++) { var t = (G.turn + i) % n; if (!G.out[t]) { G.turn = t; return 'turn'; } }
    if (G.lastRound) { G.over = true; return 'over'; }
    for (i = 0; i < G.baskets.length; i++) { G.baskets[i].cards = []; G.baskets[i].by = -1; }
    for (i = 0; i < n; i++) G.out[i] = false;
    G.turn = G.lastTaker; G.round++; G.last = null;
    return 'round';
  }
  /* 점수: 무지개 열매는 가장 좋은 색으로(모두 따져 봄) */
  function countScore(c) {
    var s = c.slice().map(function (v, i) { return { v: v, i: i }; }).sort(function (a, b) { return b.v - a.v; }), pos = 0, neg = 0, top = [];
    for (var k = 0; k < s.length; k++) {
      if (!s[k].v) continue;
      if (top.length < 3) { pos += tri(s[k].v); top.push(s[k].i); } else neg += tri(s[k].v);
    }
    return { pos: pos, neg: neg, top: top };
  }
  function scoreOf(h, nc) {
    var best = null;
    function go(c, left) {
      if (!left) {
        var r = countScore(c), tot = r.pos - r.neg + h.p * 2;
        if (!best || tot > best.total) best = { total: tot, pos: r.pos, neg: r.neg, plus: h.p * 2, top: r.top, cnt: c.slice() };
        return;
      }
      for (var i = 0; i < (nc || 7); i++) { c[i]++; go(c, left - 1); c[i]--; }
    }
    go(h.c.slice(), h.w);
    return best;
  }
  function gainWith(G, s, cards) {
    var h = cloneHave(G.have[s]);
    for (var i = 0; i < cards.length; i++) addCard(h, cards[i]);
    return scoreOf(h, G.nc).total - scoreOf(G.have[s], G.nc).total;
  }
  function takeGain(G, s, b) { return gainWith(G, s, G.baskets[b].cards); }

  /* 컴퓨터: 쉬움 = 좋은 바구니가 보이면 가끔 가져감 · 아무 데나 넣음, 보통 = 미리 해 보기(아래) */
  function cpuAct(G, s, lv) {
    if (lv === 'normal') return cpuSmartAct(G, s);
    var best = null;
    for (var b = 0; b < G.baskets.length; b++) if (canTake(G, b)) { var g = takeGain(G, s, b) + Math.random() * .01; if (!best || g > best.g) best = { b: b, g: g }; }
    if (!canDraw(G)) return best ? { take: best.b } : null;
    if (!best) return { draw: true };
    return best.g >= 4 || (best.g > 0 && Math.random() < .3) ? { take: best.b } : { draw: true };
  }
  /* 보통: 할 수 있는 수마다 이번 판 끝까지 여러 번 미리 해 봄(남은 카드는 섞어서 — 실제 순서는 안 봄) → 내 점수 − 가장 높은 남의 점수가 큰 수 */
  function cloneFor(G) {
    var deck = []; for (var i = 0; i < G.deck.length; i++) if (G.deck[i] !== END) deck.push(G.deck[i]);
    return { seats: G.seats, nc: G.nc, deck: shuffle(deck), have: G.have.map(cloneHave), out: G.out.slice(), turn: G.turn, drawn: G.drawn,
      baskets: G.baskets.map(function (k) { return { size: k.size, cards: k.cards.slice(), by: k.by }; }), lastRound: true, over: false, moves: 0, round: 1, lastTaker: G.lastTaker };
  }
  function quickStep(S) { /* 미리 해 보기용 빠른 수: 쉬움과 비슷 */
    var s = S.turn, best = null;
    if (S.drawn != null) {
      var op = []; for (var b = 0; b < S.baskets.length; b++) if (openBasket(S, b)) op.push(b);
      return placeCard(S, op[Math.floor(Math.random() * op.length)]);
    }
    for (var k = 0; k < S.baskets.length; k++) if (canTake(S, k)) { var g = takeGain(S, s, k); if (!best || g > best.g) best = { b: k, g: g }; }
    if (best && (!canDraw(S) || best.g >= 3 || (best.g > 0 && Math.random() < .35))) return takeBasket(S, best.b);
    if (!canDraw(S)) { S.over = true; return 'over'; }
    S.drawn = S.deck.pop();
    return 'turn';
  }
  function rollout(S, me, r) {
    var guard = 0;
    while (r === 'turn' && guard++ < 80) r = quickStep(S);
    var mine = scoreOf(S.have[me], S.nc).total, other = -1e9;
    for (var i = 0; i < S.seats.length; i++) if (i !== me) other = Math.max(other, scoreOf(S.have[i], S.nc).total);
    return mine - other;
  }
  function smartChoose(G, s, opts) {
    var M = G.seats.length >= 4 ? 24 : 40, best = null;
    for (var o = 0; o < opts.length; o++) {
      var sum = 0;
      for (var m = 0; m < M; m++) {
        var S = cloneFor(G), r;
        if (opts[o].take != null) r = takeBasket(S, opts[o].take);
        else if (opts[o].put != null) r = placeCard(S, opts[o].put);
        else { S.drawn = S.deck.pop(); r = 'turn'; }
        sum += rollout(S, s, r);
      }
      var v = sum / M + Math.random() * .05;
      if (!best || v > best.v) best = { o: opts[o], v: v };
    }
    return best ? best.o : null;
  }
  function cpuSmartAct(G, s) {
    var opts = [];
    for (var b = 0; b < G.baskets.length; b++) if (canTake(G, b)) opts.push({ take: b });
    if (canDraw(G)) opts.push({ draw: true });
    return smartChoose(G, s, opts);
  }
  function cpuSmartPlace(G, s) {
    var opts = [];
    for (var b = 0; b < G.baskets.length; b++) if (openBasket(G, b)) opts.push({ put: b });
    var c = smartChoose(G, s, opts);
    return c ? c.put : -1;
  }
  function cpuPlace(G, s, lv) {
    if (lv === 'normal') return cpuSmartPlace(G, s);
    var op = [];
    for (var b = 0; b < G.baskets.length; b++) if (openBasket(G, b)) op.push(b);
    return op.length ? op[Math.floor(Math.random() * op.length)] : -1;
  }

  /* ---------- 그림 ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var LEAF = '<path d="M1,-7.2 C3.6,-10 6.6,-9.6 7.4,-8.6 C6,-6.4 3.6,-5.6 1,-6.4Z" fill="#4c9a3c"/>';
  var ART = [
    /* 딸기 */ '<path d="M0,8.6 C-6,4.8 -8,-1 -6.6,-4.4 C-5.2,-7.6 -1.6,-6.6 0,-5.6 C1.6,-6.6 5.2,-7.6 6.6,-4.4 C8,-1 6,4.8 0,8.6Z" fill="#e0413a"/>' +
      '<g fill="#ffe7a8"><circle cx="-3" cy="-1.6" r=".8"/><circle cx="2.6" cy="-2" r=".8"/><circle cx="-.2" cy="1.4" r=".8"/><circle cx="-3.2" cy="2.6" r=".7"/><circle cx="3" cy="2.4" r=".7"/><circle cx="0" cy="5" r=".7"/></g>' +
      '<path d="M-4.4,-6 L-1.6,-5 L0,-8 L1.6,-5 L4.4,-6 L2.6,-3.8 L0,-4.6 L-2.6,-3.8Z" fill="#3f8f35"/>',
    /* 귤 */ '<circle cx="0" cy="1" r="7.4" fill="#f28a1f"/><circle cx="-2.6" cy="-1.8" r="1.6" fill="#fbbf6e" opacity=".8"/><circle cx="0" cy="-6" r="1" fill="#7a5a1a"/>' + LEAF,
    /* 바나나 */ '<path d="M-7.6,-4.6 C-6,4 0,8 7.4,5.4 C8.4,4.8 8,3.6 7,3.8 C1,4.6 -3.6,1 -5.4,-5.2Z" fill="#f2c51f" stroke="#b58a00" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="M-7.6,-4.6 L-6.6,-7.4 L-5.2,-6.8 L-5.4,-5.2Z" fill="#6b5320"/>',
    /* 키위 */ '<circle cx="0" cy="0" r="8" fill="#8a6234"/><circle cx="0" cy="0" r="6.6" fill="#7cc04a"/><circle cx="0" cy="0" r="2.2" fill="#f3f7d6"/>' +
      '<g fill="#2b2a1c"><circle cx="0" cy="-3.8" r=".6"/><circle cx="3.3" cy="-1.9" r=".6"/><circle cx="3.3" cy="1.9" r=".6"/><circle cx="0" cy="3.8" r=".6"/><circle cx="-3.3" cy="1.9" r=".6"/><circle cx="-3.3" cy="-1.9" r=".6"/></g>',
    /* 블루베리 */ '<circle cx="-3.4" cy="2.6" r="4.4" fill="#3a6fd0"/><circle cx="3.6" cy="2.8" r="4.4" fill="#2f5fb8"/><circle cx="0" cy="-3.2" r="4.6" fill="#4b80e0"/>' +
      '<g fill="#1d3d7c"><circle cx="0" cy="-3.6" r="1.1"/><circle cx="-3.4" cy="2.4" r="1"/><circle cx="3.6" cy="2.6" r="1"/></g>',
    /* 포도 */ '<g fill="#8a4fc4"><circle cx="-4" cy="-3" r="2.8"/><circle cx="1.6" cy="-3" r="2.8"/><circle cx="-1.2" cy="1.4" r="2.8"/><circle cx="4.2" cy="1.2" r="2.6"/><circle cx="-4.6" cy="2.2" r="2.4"/><circle cx="1.6" cy="5.6" r="2.6"/></g>' +
      '<g fill="#b98ae6"><circle cx="-4.8" cy="-3.8" r=".9"/><circle cx=".8" cy="-3.8" r=".9"/><circle cx="-2" cy=".6" r=".9"/></g><path d="M-1,-5.6 L-.4,-8.8" stroke="#6b4a1e" stroke-width="1.3" stroke-linecap="round"/>' + LEAF,
    /* 복숭아 */ '<path d="M0,-5 C5,-8 8.6,-3 7.6,2 C6.6,7 2.6,8.4 0,7.2 C-2.6,8.4 -6.6,7 -7.6,2 C-8.6,-3 -5,-8 0,-5Z" fill="#f39ab2"/>' +
      '<path d="M0,-5 C-1.6,-1 -1.2,3.6 0,7.2" fill="none" stroke="#d76b8c" stroke-width="1"/><circle cx="3.4" cy="-1" r="1.8" fill="#ffd0dc" opacity=".9"/>' + LEAF,
    /* 무지개 열매 */ '<g fill="none" stroke-width="1.7" stroke-linecap="round"><path d="M-8,4 A8,8 0 0,1 8,4" stroke="#e0413a"/><path d="M-6.2,4 A6.2,6.2 0 0,1 6.2,4" stroke="#f28a1f"/>' +
      '<path d="M-4.4,4 A4.4,4.4 0 0,1 4.4,4" stroke="#e9b81c"/><path d="M-2.6,4 A2.6,2.6 0 0,1 2.6,4" stroke="#5a9e3a"/></g><circle cx="0" cy="5.4" r="2.4" fill="#8a4fc4"/><circle cx="-.7" cy="4.7" r=".7" fill="#fff" opacity=".7"/>',
    /* 구름 */ '<path d="M-6.4,5.6 C-9.4,5.6 -9.8,1 -6.8,.4 C-7,-3.4 -2.6,-4.6 -1,-2.2 C.2,-6.4 6.4,-6 6.6,-1.2 C9.6,-.8 9.6,5.6 6.2,5.6Z" fill="#ffffff" stroke="#5b9bd5" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<circle cx="-2.6" cy="2" r=".7" fill="#4a5a70"/><circle cx="1.8" cy="2" r=".7" fill="#4a5a70"/><path d="M-1.4,3.3 Q-.4,4.3 .6,3.3" fill="none" stroke="#4a5a70" stroke-width=".7" stroke-linecap="round"/>'
  ];
  function nameOf(x) { return x === WILD ? '무지개 열매' : x === PLUS ? '구름' : FR[x].name; }
  function tintOf(x) { return x === WILD ? '#f4eefc' : x === PLUS ? '#e3f1fc' : FR[x].tint; }
  function icon(x, cls) { return '<svg class="fbk-ic ' + (cls || '') + '" viewBox="-10 -10 20 20" aria-hidden="true">' + ART[x] + '</svg>'; }
  function cardHTML(x, cls) {
    if (x === END) return '<span class="fbk-card end ' + (cls || '') + '"><b>마지막<br>판</b></span>';
    return '<span class="fbk-card ' + (cls || '') + '" style="background:' + tintOf(x) + '" title="' + nameOf(x) + '">' + icon(x) + (x === PLUS ? '<i>+2</i>' : '') + '</span>';
  }

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var G = null, timers = [], offs = [];
    var selB = -1, cpuB = -1;
    var help = ctx.load('basket_help', true), setup = ctx.load('basket_setup', null);

    function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save('basket_game', G && !G.over ? G : null); }

    host.innerHTML = '<div class="fbk board"><div class="fbk-body" id="fbBody"></div><div class="fbk-toast" id="fbToast" hidden></div></div>';
    var body = host.querySelector('#fbBody'), toastEl = host.querySelector('#fbToast'), toastT = null;
    function toast(msg, ms) {
      toastEl.innerHTML = msg; toastEl.hidden = false;
      if (toastT) clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1700);
    }

    /* ----- 자리 고르기 (다른 놀이와 같은 방식) ----- */
    /* 함께하기(2026-11-28, js/netplay.js) — 다른 기기 사람과 같은 판 */
    var np = PG_NETPLAY(ctx, {
      game: 'basket', title: '열매 바구니', startText: '시작하기', el: body, box: host.firstChild, toast: toast,
      face: function (p) { return p.kind === 'p' ? ctx.avatar(p.avatar, 'mini') : '<span class="pgn-bot">🤖</span>'; },
      newGame: function (seats) { return newGame(seats); }, cur: function (g) { return g.turn; }, turnKey: function (g) { return (g.moves || 0) + ':' + g.turn; },
      state: function () { return G; },
      onGame: function (g, fresh) {
        clearTimers();
        var ov = body.querySelector('.fbk-over'); if (ov) ov.parentNode.removeChild(ov);
        if (fresh || !G) startGame(g, true); else { G = g; selB = -1; cpuB = -1; }
        if (G.over) return finish(true);
        if (!fresh) beginTurn();
      },
      onLobby: function () { clearTimers(); G = null; },
      onExit: function () { showSetup(); }
    });
    function seatOptions() {
      var list = [], ppl = ctx.people();
      for (var i = 0; i < ppl.length; i++) list.push({ kind: 'p', id: ppl[i].id, name: ppl[i].name, avatar: ppl[i].avatar });
      np.options().forEach(function (o) { list.push(o); });
      list.push({ kind: 'cpu', lv: 'easy', name: CPU.easy });
      list.push({ kind: 'cpu', lv: 'normal', name: CPU.normal });
      return list;
    }
    function sameSeat(a, b) { return a.kind === b.kind && (a.kind === 'p' ? a.id === b.id : a.kind === 'r' ? a.uid === b.uid : a.lv === b.lv); }
    function freshSeats(n, old) {
      var opts = seatOptions(), out = [], me = null, i;
      for (i = 0; i < opts.length; i++) if (opts[i].kind === 'p' && opts[i].id === ctx.me) me = opts[i];
      for (i = 0; i < n; i++) {
        var keep = null;
        if (old && old[i]) for (var j = 0; j < opts.length; j++) if (sameSeat(opts[j], old[i])) keep = opts[j];
        out.push(keep || (i === 0 ? me || opts[0] : opts[opts.length - 2]));
      }
      return out;
    }
    var draft = setup && setup.seats ? freshSeats(setup.seats.length, setup.seats) : freshSeats(3);
    var pickOpen = null, focusSeat = null;
    function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="fbk-bot">' + (p.lv === 'easy' ? '🙂' : '🤖') + '</span>'; }

    function showSetup() {
      clearTimers(); G = null;
      var saved = ctx.load('basket_game', null), n = draft.length, i;
      var h = '<div class="fbk-setup"><h1>열매 <em>바구니</em></h1><div class="fbk-fruits">';
      for (i = 0; i < 7; i++) h += '<span>' + icon(i) + FR[i].name + '</span>';
      h += '<span>' + icon(WILD) + '무지개</span><span>' + icon(PLUS) + '구름 +2</span></div><ol class="fbk-rules">' +
        '<li>내 차례에는 둘 중 하나! <b>열매 한 장을 뒤집어 바구니에 넣기</b>, 또는 <b>바구니 하나를 통째로 가져가기</b>.</li>' +
        '<li>바구니를 가져가면 그 판은 쉬어요. 모두 하나씩 가져가면 새 판이 시작돼요.</li>' +
        '<li>가장 많이 모은 <b>3가지 열매는 더하기</b>(1 · 3 · 6 · 10 · 15 · 21점), <b>나머지 열매는 빼기</b>! 구름은 2점씩.</li>' +
        '<li>무지개 열매는 아무 열매나 돼요. 🍂 <b>마지막 판</b> 카드가 나오면 그 판까지만 해요.</li></ol>' +
        '<div class="fbk-row"><span class="fbk-lbl">몇 명?</span>';
      for (var k = 2; k <= 5; k++) h += '<button class="fbk-opt' + (n === k ? ' on' : '') + '" type="button" data-n="' + k + '">' + k + '명</button>';
      h += '<span class="fbk-note">열매 ' + nColors(n) + '가지 · 바구니 ' + (n === 2 ? '3개(1 · 2 · 3칸)' : n + '개') + '</span></div><div class="fbk-seats">';
      var opts = seatOptions();
      for (i = 0; i < n; i++) {
        var open = pickOpen === i;
        h += '<div class="fbk-seat' + (open ? ' open' : '') + '"><span class="fbk-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          '<div class="fbk-seat-w"><button class="fbk-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(draft[i].name) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
        if (open) {
          h += '<div class="fbk-pick" role="listbox">';
          for (var j = 0; j < opts.length; j++) {
            var cur = sameSeat(opts[j], draft[i]), other = -1;
            if (opts[j].kind !== 'cpu') for (var m = 0; m < n; m++) if (m !== i && sameSeat(opts[j], draft[m])) other = m;
            h += '<button class="fbk-pick-o' + (cur ? ' on' : '') + '" type="button" role="option" aria-selected="' + cur + '" data-sp="' + i + ',' + j + '">' + /* data-pick 은 공통 틀이 쓰는 이름이라 피함 */
              face(opts[j]) + '<span>' + esc(opts[j].name) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' +
              (cur ? '<i>✓</i>' : other >= 0 ? '<i>' + (other + 1) + '번 자리와 바꿈</i>' : '') + '</button>';
          }
          h += '</div>';
        }
        h += '</div></div>';
      }
      h += '</div><div class="fbk-go-row">' +
        (saved && saved.seats ? '<button class="fbk-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') +
        np.rejoinBtn('fbk-btn') +
        '<button class="fbk-btn go" type="button" data-act="start">' + (np.hasRemote(draft) ? '초대하고 대기실로 ▶' : '시작하기') + '</button></div>' +
        (np.hasRemote(draft) ? '<p class="pgn-note">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 모두 들어오면 시작해요.</p>' : '') + '</div>';
      body.className = 'fbk-body at-setup';
      body.innerHTML = h;
      var b = pickOpen != null ? body.querySelector('.fbk-pick-o.on') || body.querySelector('.fbk-pick-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.fbk-btn.go');
      focusSeat = null;
      if (b) b.focus();
    }

    /* ----- 놀이 화면 ----- */
    function startGame(g, fromNet) {
      G = g; selB = -1; cpuB = -1;
      body.className = 'fbk-body at-game';
      body.innerHTML = '<div class="fbk-left" id="fbLeft"></div><div class="fbk-side" id="fbSide"></div>';
      if (!fromNet) saveGame();
      beginTurn();
    }
    function seat() { return G.seats[G.turn]; }
    function humanTurn() { return G && !G.over && seat().kind === 'p' && np.mine(seat()); }
    function gainTag(g) { return '<em class="fbk-gain ' + (g > 0 ? 'up' : g < 0 ? 'down' : 'zero') + '">' + (g > 0 ? '+' + g : g) + '점</em>'; }
    function drawLeft() {
      var left = body.querySelector('#fbLeft'), me = humanTurn(), i, j;
      var h = '<div class="fbk-top"><div class="fbk-deck"><span class="fbk-card back"><b>' + G.deck.length + '</b></span><small>남은 카드</small></div>' +
        '<div class="fbk-drawn' + (G.drawn != null ? ' has' : '') + '">' + (G.drawn != null ? cardHTML(G.drawn, 'big') + '<small>' + nameOf(G.drawn) + '</small>' : '<span class="fbk-card ghost"></span><small>뒤집은 열매</small>') + '</div>' +
        '<div class="fbk-round"><b>' + G.round + '번째 판</b>' + (G.lastRound ? '<span class="fbk-endtag">🍂 마지막 판</span>' : '') + '</div></div><div class="fbk-baskets">';
      for (i = 0; i < G.baskets.length; i++) {
        var k = G.baskets[i], cls = 'fbk-bk', foot = '';
        if (k.by >= 0) { cls += ' taken'; foot = face(G.seats[k.by]) + '<span>' + esc(G.seats[k.by].name) + ' 가져감</span>'; }
        else if (G.drawn != null) {
          if (openBasket(G, i)) { cls += ' can'; if (me && help) foot = '넣고 가져가면 ' + gainTag(gainWith(G, G.turn, k.cards.concat([G.drawn]))); else foot = '여기에 넣기'; }
          else { cls += ' full'; foot = '꽉 찼어요'; }
        } else if (k.cards.length) {
          if (me) cls += ' can';
          foot = me && help ? '가져가면 ' + gainTag(takeGain(G, G.turn, i)) : k.cards.length + '장';
        } else foot = '비었어요';
        if (i === selB || i === cpuB) cls += ' sel';
        if (G.last && G.last.b === i && G.last.kind === 'put') cls += ' last';
        h += '<button class="' + cls + '" type="button" data-b="' + i + '"' + (k.by >= 0 ? ' disabled' : '') + '><span class="fbk-slots">';
        for (j = 0; j < k.size; j++) h += j < k.cards.length ? cardHTML(k.cards[j], G.last && G.last.kind === 'put' && G.last.b === i && j === k.cards.length - 1 ? 'new' : '') : '<span class="fbk-card empty"></span>';
        h += '</span><span class="fbk-bk-f">' + foot + '</span></button>';
      }
      left.innerHTML = h + '</div>';
    }
    function haveHTML(s, big) {
      var h = G.have[s], sc = scoreOf(h, G.nc), r = '<div class="fbk-have' + (big ? ' big' : '') + '">', any = false;
      var top = help ? countScore(h.c).top : [];
      for (var c = 0; c < 7; c++) if (h.c[c]) {
        any = true;
        var t = top.indexOf(c) >= 0 ? ' plus' : help && top.length >= 3 ? ' minus' : '';
        r += '<span class="fbk-hv' + t + '" title="' + FR[c].name + ' ' + h.c[c] + '장">' + icon(c) + '<b>' + h.c[c] + '</b></span>';
      }
      if (h.w) { any = true; r += '<span class="fbk-hv" title="무지개 열매">' + icon(WILD) + '<b>' + h.w + '</b></span>'; }
      if (h.p) { any = true; r += '<span class="fbk-hv plus" title="구름">' + icon(PLUS) + '<b>' + h.p + '</b></span>'; }
      if (!any) r += '<span class="fbk-none">아직 없어요</span>';
      return { html: r + '</div>', sc: sc };
    }
    function drawSide() {
      if (ctx.turn && !G.over) ctx.turn(seat());
      var side = body.querySelector('#fbSide'), s = seat(), i, h = '<div class="fbk-players">';
      for (i = 0; i < G.seats.length; i++) {
        var p = G.seats[i], hv = haveHTML(i);
        h += '<div class="fbk-pl' + (i === G.turn && !G.over ? ' now' : '') + (G.out[i] && !G.over ? ' rest' : '') + '"><div class="fbk-pl-h"><span class="fbk-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          face(p) + '<span class="fbk-pl-n">' + esc(p.name) + '</span>' +
          (G.out[i] && !G.over ? '<span class="fbk-pl-r">쉬는 중</span>' : i === G.turn && !G.over ? '<span class="fbk-pl-t">차례</span>' : '') +
          '<span class="fbk-pl-s">' + hv.sc.total + '점</span></div>' + hv.html + '</div>';
      }
      h += '</div>';
      if (G.over) {
        side.innerHTML = h + '<div class="fbk-turn done">끝났어요</div><div class="fbk-go-row"><button class="fbk-btn" type="button" data-act="setup">처음 화면</button>' +
          (!np.active() || np.host() ? '<button class="fbk-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
        return;
      }
      h += '<div class="fbk-turn" style="background:' + SEATC[G.turn] + '">' + esc(s.name) + (s.kind === 'cpu' ? ' 생각 중…' : ' 차례') + '</div>';
      if ((s.kind === 'p' && np.mine(s))) {
        h += '<div class="fbk-say">' + sayText() + '</div>';
        if (G.drawn == null) {
          h += '<div class="fbk-ctl"><button class="fbk-btn" type="button" data-act="draw"' + (canDraw(G) ? '' : ' disabled') + '>🃏 열매 뒤집기</button>' +
            '<button class="fbk-btn go" type="button" data-act="take"' + (selB >= 0 && canTake(G, selB) ? '' : ' disabled') + '>🧺 바구니 가져가기</button></div>';
        }
      }
      h += '<div class="fbk-sys"><label class="fbk-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> 점수 미리 보기</label>' +
        '<button class="fbk-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>' +
        (np.active() && !G.over && !np.mine(seat()) ? '<p class="pgn-wait">' + np.waitText(G) + '</p>' : '') + np.tag();
      side.innerHTML = h;
    }
    function sayText() {
      if (G.drawn != null) return '<b>' + nameOf(G.drawn) + '</b>! 넣을 바구니를 누르세요.';
      if (!canDraw(G)) return '바구니가 꽉 찼어요. <b>가져갈 바구니</b>를 누르세요.';
      if (selB >= 0 && canTake(G, selB)) return (selB + 1) + '번 바구니를 골랐어요. 한 번 더 누르거나 [가져가기]를 누르세요.';
      return '<b>열매 뒤집기</b>를 하거나, 가져갈 <b>바구니</b>를 누르세요.';
    }
    function draw() { drawLeft(); drawSide(); }
    function focusKeep(fn) {
      var a = document.activeElement, key = a && a.getAttribute && (a.getAttribute('data-b') != null ? '[data-b="' + a.getAttribute('data-b') + '"]' : a.getAttribute('data-act') ? '[data-act="' + a.getAttribute('data-act') + '"]' : null);
      fn();
      if (key) { var el = body.querySelector(key); if (el && !el.disabled) el.focus(); }
    }

    function doDraw() {
      if (drawCard(G)) toast('🍂 마지막 판 카드! 이번 판이 끝나면 놀이도 끝나요', 2600);
      selB = -1; saveGame();
    }
    function after(r) {
      selB = -1; cpuB = -1;
      if (r === 'over') return finish();
      if (r === 'round') {
        if (G.lastRound) return finish();
        toast(G.round + '번째 판! ' + esc(seat().name) + '부터', 1600);
      }
      saveGame();
      beginTurn();
    }
    function beginTurn() {
      if (!G || G.over) return;
      var s = G.turn, p = G.seats[s];
      selB = -1; cpuB = -1;
      focusKeep(draw);
      if (!np.mine(p)) return;
      if (p.kind === 'p') {
        if (G.drawn == null && !canDraw(G)) { var any = false; for (var b = 0; b < G.baskets.length; b++) if (canTake(G, b)) any = true; if (!any) return finish(); }
        var f = body.querySelector(G.drawn != null ? '.fbk-bk.can' : '[data-act="draw"]:not([disabled])') || body.querySelector('.fbk-bk.can');
        if (f && !body.querySelector('.fbk-side :focus') && !body.querySelector('.fbk-left :focus')) f.focus();
        return;
      }
      later(function () {
        if (G.drawn != null) return cpuPut(s, p);
        var a = cpuAct(G, s, p.lv);
        if (!a) return finish();
        if (a.take != null) {
          cpuB = a.take; draw();
          later(function () { var n = G.baskets[a.take].cards.length; toast(esc(p.name) + ' ' + (a.take + 1) + '번 바구니를 가져갔어요 (' + n + '장)'); after(takeBasket(G, a.take)); }, 900);
        } else { doDraw(); draw(); later(function () { cpuPut(s, p); }, 900); }
      }, 650);
    }
    function cpuPut(s, p) {
      var b = cpuPlace(G, s, p.lv);
      if (b < 0) { G.drawn = null; return after(nextTurn(G)); }
      cpuB = b; draw();
      later(function () { after(placeCard(G, b)); }, 650);
    }
    function tapBasket(b) {
      if (!humanTurn()) return;
      if (G.drawn != null) {
        if (!canPlace(G, b)) { toast(G.baskets[b].by >= 0 ? '이미 가져간 바구니예요' : '꽉 찬 바구니예요'); return; }
        return after(placeCard(G, b));
      }
      if (!canTake(G, b)) { toast('빈 바구니는 가져갈 수 없어요'); return; }
      if (selB === b) return humanTake();
      selB = b; focusKeep(draw);
    }
    function humanTake() {
      if (!humanTurn() || selB < 0 || !canTake(G, selB)) return;
      var b = selB, g = takeGain(G, G.turn, b);
      if (help) toast((b + 1) + '번 바구니! ' + (g > 0 ? '+' + g : g) + '점');
      after(takeBasket(G, b));
    }
    function finish(remote) {
      G.over = true; selB = -1; cpuB = -1; G.drawn = null;
      var rank = [], i, hasHuman = false, sc = [];
      for (i = 0; i < G.seats.length; i++) { rank.push(i); sc.push(scoreOf(G.have[i], G.nc)); if (G.seats[i].kind === 'p' && np.mine(G.seats[i])) hasHuman = true; }
      rank.sort(function (x, y) { return sc[y].total - sc[x].total || G.have[y].p - G.have[x].p; });
      var star = false;
      if (np.active()) { if (!remote && np.mine(G.seats[G.turn])) saveGame(); if (hasHuman && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
      else if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; }
      if (!np.active()) ctx.save('basket_game', null);
      draw();
      var winners = [rank[0]];
      for (i = 1; i < rank.length; i++) if (sc[rank[i]].total === sc[rank[0]].total && G.have[rank[i]].p === G.have[rank[0]].p) winners.push(rank[i]);
      var h = '<div class="fbk-over"><div class="fbk-over-b"><h2>' + (winners.length > 1 ? '비겼어요!' : esc(G.seats[winners[0]].name) + ' 승리!') + '</h2>' + (ctx.cheer ? ctx.cheer(winners.map(function (k) { return G.seats[k]; }), G.seats) : '') +
        '<p class="fbk-why">많은 3가지 열매는 더하기, 나머지는 빼기 · 점수가 같으면 구름이 많은 사람</p><ol>';
      for (i = 0; i < rank.length; i++) {
        var si = rank[i], s = sc[si], hv = haveHTML(si);
        h += '<li><div class="fbk-pl-h"><span class="fbk-no" style="background:' + SEATC[si] + '">' + (i + 1) + '등</span>' + face(G.seats[si]) +
          '<span class="fbk-pl-n">' + esc(G.seats[si].name) + '</span><b>' + s.total + '점</b></div>' + hv.html +
          '<p class="fbk-calc">더하기 +' + s.pos + (s.neg ? ' · 빼기 −' + s.neg : '') + (s.plus ? ' · 구름 +' + s.plus : '') + (G.have[si].w ? ' · 무지개 ' + G.have[si].w + '장은 좋은 색으로' : '') + '</p></li>';
      }
      h += '</ol>' + (star ? '<p class="fbk-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
        '<div class="fbk-go-row"><button class="fbk-btn" type="button" data-act="look">판 보기</button><button class="fbk-btn" type="button" data-act="setup">처음 화면</button>' +
        (!np.active() || np.host() ? '<button class="fbk-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
      var ov = document.createElement('div'); ov.innerHTML = h;
      body.appendChild(ov.firstChild);
      var gbtn = body.querySelector('.fbk-over .go'); if (gbtn) gbtn.focus();
    }

    /* ----- 누르기 ----- */
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-n],[data-seat],[data-sp],[data-act],[data-b]');
      if (!G && pickOpen != null && !e.target.closest('.fbk-seat.open')) {
        var was = pickOpen; pickOpen = null;
        if (!b) { focusSeat = was; return showSetup(); }
      }
      if (!b || b.disabled) return;
      var d = b.dataset || {};
      if (d.n) { pickOpen = null; draft = freshSeats(+d.n, draft); return showSetup(); }
      if (d.seat) {
        var si = +d.seat;
        if (pickOpen === si) { pickOpen = null; focusSeat = si; } else pickOpen = si;
        return showSetup();
      }
      if (d.sp) {
        var pk = d.sp.split(','), pi = +pk[0], opt = seatOptions()[+pk[1]];
        if (opt.kind !== 'cpu') for (var m = 0; m < draft.length; m++) if (m !== pi && sameSeat(opt, draft[m])) draft[m] = draft[pi];
        draft[pi] = opt; pickOpen = null; focusSeat = pi;
        return showSetup();
      }
      if (d.act === 'again' && np.active()) { if (np.host()) np.again(); return; }
      if (d.act === 'start' && np.hasRemote(draft)) return np.start(draft);
      if (d.act === 'start' || d.act === 'again') {
        if (d.act === 'start') ctx.save('basket_setup', { seats: draft });
        var seats = d.act === 'again' && G ? G.seats : draft;
        return startGame(newGame(seats.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; })));
      }
      if (d.act === 'resume') { var sv = ctx.load('basket_game', null); if (sv) startGame(sv); return; }
      if (d.act === 'setup') {
        if (np.active()) { np.leave(G); return; }
        if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
        return showSetup();
      }
      if (d.act === 'look') { var ov = body.querySelector('.fbk-over'); if (ov) ov.parentNode.removeChild(ov); return; }
      if (d.act === 'help') return;
      if (!humanTurn()) return;
      if (d.act === 'draw') { if (!canDraw(G)) return; doDraw(); focusKeep(draw); var f = body.querySelector('.fbk-bk.can'); if (f) f.focus(); return; }
      if (d.act === 'take') return humanTake();
      if (d.b != null) tapBasket(+d.b);
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save('basket_help', help); if (G) focusKeep(draw); }
    });
    /* 리모컨 · 자판: 바구니끼리 화살표로 옮기기(확인 = 누르기), 자리 목록은 위 · 아래 · Esc */
    on(document, 'keydown', function (e) {
      if (!G && pickOpen != null) {
        var os = [].slice.call(body.querySelectorAll('.fbk-pick-o')), at = os.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
        return;
      }
      if (!G || G.over) return;
      var a = document.activeElement;
      if (!a || !a.classList || !a.classList.contains('fbk-bk')) return;
      var list = [].slice.call(body.querySelectorAll('.fbk-bk:not([disabled])')), i = list.indexOf(a);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var t = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length]; if (t) t.focus();
      } else if (e.key === 'ArrowDown' && G.drawn == null) {
        var c = body.querySelector('.fbk-ctl .fbk-btn:not([disabled])'); if (c) { e.preventDefault(); c.focus(); }
      }
    });

    var meOpt = null; seatOptions().forEach(function (o) { if (o.kind === 'p' && o.id === ctx.me) meOpt = o; });
    if (!np.boot(meOpt || seatOptions()[0])) showSetup();
    return function () {
      var wasNet = np.active();
      np.destroy();
      clearTimers(); if (toastT) clearTimeout(toastT);
      if (G && !G.over && !wasNet) saveGame();
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }

  return { mount: mount, _rules: { FR: FR, WILD: WILD, PLUS: PLUS, END: END, newGame: newGame, canDraw: canDraw, canTake: canTake, canPlace: canPlace, drawCard: drawCard,
    placeCard: placeCard, takeBasket: takeBasket, nextTurn: nextTurn, scoreOf: scoreOf, takeGain: takeGain, cpuAct: cpuAct, cpuPlace: cpuPlace, openBasket: openBasket } };
})();
