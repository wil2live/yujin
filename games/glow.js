/* 여섯 빛 모으기 — 육각 판에 '빛 두 칸' 타일을 이어 놓고, 놓은 칸에서 곧게 이어진 같은 빛 수만큼 점수를 받는 놀이.
   (인지니어스와 비슷한 방식 — 이름 · 그림은 새로 만듦)
   2명 91칸 · 3명 127칸 · 4명 169칸 판, 자리마다 식구 또는 컴퓨터(쉬움 · 보통).
   끝나면 '가장 약한 빛' 점수가 높은 사람이 이김. 한 빛이 18점이 되면 한 번 더.
   mount(host, ctx) → 정리 함수. 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.GlowGame = (function () {
  var COL = [
    { k: 'sun', name: '해', hex: '#e5483d' },
    { k: 'star', name: '별', hex: '#f28a1f' },
    { k: 'moon', name: '달', hex: '#f1c232' },
    { k: 'leaf', name: '잎', hex: '#3da45a' },
    { k: 'drop', name: '물방울', hex: '#3a80d6' },
    { k: 'heart', name: '하트', hex: '#9356cc' }
  ];
  var MAX = 18, HAND = 6, H = 20, SQ3 = Math.sqrt(3);
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  var CPU = { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)' };
  var SEATC = ['#c8423a', '#2f6fb5', '#2f8a4f', '#8a55c0'];

  /* ---------- 판 모양 ---------- */
  var GEO = {};
  function geo(R) {
    if (GEO[R]) return GEO[R];
    var cells = [], idx = {}, q, r;
    for (r = -R; r <= R; r++) for (q = -R; q <= R; q++) {
      if (Math.abs(q + r) > R) continue;
      idx[q + ',' + r] = cells.length; cells.push([q, r]);
    }
    var nb = cells.map(function (c) {
      return DIRS.map(function (d) { var k = (c[0] + d[0]) + ',' + (c[1] + d[1]); return k in idx ? idx[k] : -1; });
    });
    var pos = cells.map(function (c) { return [H * SQ3 * (c[0] + c[1] / 2), H * 1.5 * c[1]]; });
    GEO[R] = { R: R, cells: cells, idx: idx, nb: nb, pos: pos };
    return GEO[R];
  }
  function radiusFor(n) { return n === 2 ? 5 : n === 3 ? 6 : 7; }

  /* ---------- 규칙 ---------- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function newGame(seats) {
    var n = seats.length, R = radiusFor(n), g = geo(R), sr = n === 2 ? 4 : 5, board = [], starts = [], i, a, b;
    for (i = 0; i < g.cells.length; i++) board.push(-1);
    for (i = 0; i < 6; i++) { var id = g.idx[(DIRS[i][0] * sr) + ',' + (DIRS[i][1] * sr)]; board[id] = i; starts.push(id); }
    var bag = [];
    for (a = 0; a < 6; a++) for (b = a; b < 6; b++) for (i = 0; i < (a === b ? 5 : 6); i++) bag.push([a, b]);
    shuffle(bag);
    var G = { R: R, seats: seats, board: board, starts: starts, used: [], firstDone: [], hands: [], sc: [], bag: bag,
      turn: 0, extra: 0, ask: false, over: false, starGiven: false, moves: 0, last: null, win18: -1 };
    for (i = 0; i < n; i++) { G.hands.push(bag.splice(0, HAND)); G.sc.push([0, 0, 0, 0, 0, 0]); G.firstDone.push(false); }
    return G;
  }
  function startFree(G, i) {
    var nb = geo(G.R).nb[i];
    for (var d = 0; d < 6; d++) { var j = nb[d]; if (j >= 0 && G.starts.indexOf(j) >= 0 && G.used.indexOf(j) < 0) return j; }
    return -1;
  }
  function adjacent(G, a, b) { return geo(G.R).nb[a].indexOf(b) >= 0; }
  /* 빈 칸 두 곳 짝. 첫 장이면 빛 무늬 옆(아직 아무도 안 쓴 무늬)만 — 그런 곳이 없으면 아무 데나 */
  function pairs(G, s) {
    var g = geo(G.R), first = !G.firstDone[s];
    for (var pass = first ? 0 : 1; pass < 2; pass++) {
      var out = [];
      for (var i = 0; i < g.cells.length; i++) {
        if (G.board[i] !== -1) continue;
        for (var d = 0; d < 3; d++) {
          var j = g.nb[i][d];
          if (j < 0 || G.board[j] !== -1) continue;
          if (pass === 0 && startFree(G, i) < 0 && startFree(G, j) < 0) continue;
          out.push([i, j]);
        }
      }
      if (out.length) return out;
    }
    return [];
  }
  function needStart(G, s) {
    if (G.firstDone[s]) return false;
    var g = geo(G.R);
    for (var i = 0; i < g.cells.length; i++) {
      if (G.board[i] !== -1 || startFree(G, i) < 0) continue;
      for (var d = 0; d < 6; d++) { var j = g.nb[i][d]; if (j >= 0 && G.board[j] === -1) return true; }
    }
    return false;
  }
  function canPlace(G, s, a, b) {
    if (a == null || b == null || a === b || G.board[a] !== -1 || G.board[b] !== -1 || !adjacent(G, a, b)) return false;
    if (needStart(G, s) && startFree(G, a) < 0 && startFree(G, b) < 0) return false;
    return true;
  }
  /* 놓은 칸마다 짝 칸 쪽을 뺀 다섯 방향으로 곧게 이어진 같은 빛을 셈 */
  function gain(G, a, b, ca, cb, want) {
    var g = geo(G.R), pts = [0, 0, 0, 0, 0, 0], cnt = want ? [] : null;
    function side(i, other, c) {
      for (var d = 0; d < 6; d++) {
        var j = g.nb[i][d];
        if (j === other) continue;
        while (j >= 0 && G.board[j] === c) { pts[c]++; if (cnt) cnt.push(j); j = g.nb[j][d]; }
      }
    }
    side(a, b, ca); side(b, a, cb);
    return { pts: pts, cells: cnt };
  }
  function apply(G, s, ti, a, b, ca, cb) {
    var gn = gain(G, a, b, ca, cb).pts, hit = [], sc = G.sc[s];
    if (!G.firstDone[s]) {
      var u = startFree(G, a); if (u < 0) u = startFree(G, b);
      if (u >= 0) G.used.push(u);
      G.firstDone[s] = true;
    }
    G.board[a] = ca; G.board[b] = cb;
    for (var c = 0; c < 6; c++) if (gn[c]) {
      var before = sc[c]; sc[c] = Math.min(MAX, before + gn[c]);
      if (before < MAX && sc[c] === MAX) hit.push(c);
    }
    G.hands[s].splice(ti, 1);
    G.last = [a, b]; G.moves++;
    return { pts: gn, hit: hit };
  }
  function refill(G, s) { var h = G.hands[s]; while (h.length < HAND && G.bag.length) h.push(G.bag.pop()); }
  function lowOf(sc) { var m = Math.min.apply(null, sc), out = []; for (var c = 0; c < 6; c++) if (sc[c] === m) out.push(c); return out; }
  function canSwap(G, s) {
    if (!G.bag.length) return false;
    var low = lowOf(G.sc[s]), h = G.hands[s];
    if (G.sc[s][low[0]] >= MAX) return false;
    for (var i = 0; i < h.length; i++) if (low.indexOf(h[i][0]) >= 0 || low.indexOf(h[i][1]) >= 0) return false;
    return true;
  }
  function swapHand(G, s) { G.bag = shuffle(G.bag.concat(G.hands[s])); G.hands[s] = []; refill(G, s); }
  function allMax(sc) { for (var c = 0; c < 6; c++) if (sc[c] < MAX) return false; return true; }
  function sorted(sc) { return sc.slice().sort(function (x, y) { return x - y; }); }
  /* 가장 약한 빛부터 견줌: 큰 쪽이 앞 */
  function cmp(a, b) { var x = sorted(a), y = sorted(b); for (var i = 0; i < 6; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; }

  /* 컴퓨터: 쉬움 = 점수 많이 + 대충, 보통 = 약한 빛을 키우기 + 18점 노리기 */
  function cpuPick(G, s, lv) {
    var ps = pairs(G, s), hand = G.hands[s], sc = G.sc[s], best = null, bs = -1e9, seen = {};
    var mn = Math.min.apply(null, sc), mx = Math.max.apply(null, sc);
    for (var ti = 0; ti < hand.length; ti++) {
      var t = hand[ti], key = Math.min(t[0], t[1]) + ',' + Math.max(t[0], t[1]);
      if (seen[key]) continue;
      seen[key] = 1;
      var ors = t[0] === t[1] ? [[t[0], t[1]]] : [[t[0], t[1]], [t[1], t[0]]];
      for (var p = 0; p < ps.length; p++) for (var o = 0; o < ors.length; o++) {
        var gn = gain(G, ps[p][0], ps[p][1], ors[o][0], ors[o][1]).pts, v = 0, c;
        if (lv === 'easy') {
          for (c = 0; c < 6; c++) v += Math.min(MAX, sc[c] + gn[c]) - sc[c];
          v += Math.random() * 5;
        } else {
          var nmin = 99;
          for (c = 0; c < 6; c++) {
            var ns = Math.min(MAX, sc[c] + gn[c]);
            v += (ns - sc[c]) * (1 + (mx - sc[c]) / 3);
            if (sc[c] < MAX && ns === MAX) v += 6;
            if (ns < nmin) nmin = ns;
          }
          v += (nmin - mn) * 4 + Math.random() * 0.8;
        }
        if (v > bs) { bs = v; best = { ti: ti, a: ps[p][0], b: ps[p][1], ca: ors[o][0], cb: ors[o][1] }; }
      }
    }
    return best;
  }

  /* ---------- 그림 ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var RAYS = (function () {
    var s = '';
    for (var k = 0; k < 8; k++) {
      var an = Math.PI / 4 * k, c = Math.cos(an), n = Math.sin(an);
      s += '<line x1="' + (6.3 * c).toFixed(2) + '" y1="' + (6.3 * n).toFixed(2) + '" x2="' + (8.9 * c).toFixed(2) + '" y2="' + (8.9 * n).toFixed(2) + '"/>';
    }
    return s;
  })();
  var STAR = (function () {
    var p = [];
    for (var k = 0; k < 10; k++) { var an = -Math.PI / 2 + Math.PI / 5 * k, r = k % 2 ? 3.7 : 8.8; p.push((r * Math.cos(an)).toFixed(2) + ',' + (r * Math.sin(an) + .6).toFixed(2)); }
    return '<polygon points="' + p.join(' ') + '"/>';
  })();
  var SYM = [
    '<circle r="4.4"/><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">' + RAYS + '</g>',
    STAR,
    '<path d="M3.6,-7.6 A8,8 0 1,0 3.6,7.6 A9,9 0 0,1 3.6,-7.6Z"/>',
    '<path d="M-6.5,6.5 C-7.6,-3 -1.5,-8.2 7.4,-7.4 C7.6,1.4 2,7.4 -6.5,6.5Z"/><path d="M-4.8,4.8 L4,-4" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2" stroke-linecap="round"/>',
    '<path d="M0,-8.6 C4,-3.2 6.4,-.2 6.4,2.8 A6.4,6.4 0 0,1 -6.4,2.8 C-6.4,-.2 -4,-3.2 0,-8.6Z"/>',
    '<path d="M0,7.6 C-9,1.2 -8.2,-6.6 -3.9,-6.6 C-1.9,-6.6 -.5,-5.1 0,-3.9 C.5,-5.1 1.9,-6.6 3.9,-6.6 C8.2,-6.6 9,1.2 0,7.6Z"/>'
  ];
  function symAt(c, x, y, k, color) {
    return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k + ')" fill="' + color + '" color="' + color + '">' + SYM[c] + '</g>';
  }
  function inkOn(c) { return c === 2 ? '#7a5600' : '#fffdf6'; }
  function hexPts(x, y, h) {
    var s = '';
    for (var k = 0; k < 6; k++) { var an = Math.PI / 180 * (60 * k - 30); s += (x + h * Math.cos(an)).toFixed(1) + ',' + (y + h * Math.sin(an)).toFixed(1) + ' '; }
    return s;
  }
  /* 작은 그림: 빛 무늬 하나(색), 타일 한 장(두 칸) */
  function symIcon(c, cls) {
    return '<svg class="ix-sym ' + (cls || '') + '" viewBox="-10 -10 20 20" aria-hidden="true">' + symAt(c, 0, 0, 1, COL[c].hex) + '</svg>';
  }
  function tileSVG(t, cls) {
    var dx = H * SQ3 / 2, w = H * SQ3 * 2 + 4, h = H * 2 + 4, s = '';
    for (var i = 0; i < 2; i++) {
      var x = i ? dx : -dx;
      s += '<polygon points="' + hexPts(x, 0, H - 1) + '" fill="' + COL[t[i]].hex + '" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>' + symAt(t[i], x, 0, H / 13, inkOn(t[i]));
    }
    return '<svg class="ix-tile ' + (cls || '') + '" viewBox="' + (-w / 2) + ' ' + (-h / 2) + ' ' + w + ' ' + h + '" aria-hidden="true">' + s + '</svg>';
  }

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var G = null, timers = [], offs = [], ro = null;
    var sel = null, A = null, B = null, flip = false, kc = null, cpuShow = null;
    var help = ctx.load('glow_help', true), setup = ctx.load('glow_setup', null);

    function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save('glow_game', G && !G.over ? G : null); }

    host.innerHTML = '<div class="ix board"><div class="ix-body" id="ixBody"></div><div class="ix-toast" id="ixToast" hidden></div></div>';
    var body = host.querySelector('#ixBody'), toastEl = host.querySelector('#ixToast'), toastT = null;
    function toast(msg, ms) {
      toastEl.innerHTML = msg; toastEl.hidden = false;
      if (toastT) clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1700);
    }

    /* ----- 자리 고르기 (조각 땅따먹기와 같은 방식) ----- */
    /* 함께하기(2026-11-28, js/netplay.js) — 다른 기기 사람과 같은 판 */
    var np = PG_NETPLAY(ctx, {
      game: 'glow', title: '여섯 빛 모으기', startText: '시작하기', el: body, box: host.firstChild, toast: toast,
      face: function (p) { return p.kind === 'p' ? ctx.avatar(p.avatar, 'mini') : '<span class="pgn-bot">🤖</span>'; },
      newGame: function (seats) { return newGame(seats); }, cur: function (g) { return g.turn; }, turnKey: function (g) { return (g.moves || 0) + ':' + g.turn; },
      state: function () { return G; },
      onGame: function (g, fresh) {
        clearTimers();
        var ov = body.querySelector('.ix-over'); if (ov) ov.parentNode.removeChild(ov);
        if (fresh || !G) startGame(g, true); else { G = g; sel = null; A = B = null; flip = false; cpuShow = null; }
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
    var draft = setup && setup.seats ? freshSeats(setup.seats.length, setup.seats) : freshSeats(2);
    var pickOpen = null, focusSeat = null; /* 목록이 열린 자리, 목록을 닫은 뒤 초점을 돌려줄 자리 */
    function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="ix-bot">' + (p.lv === 'easy' ? '🙂' : '🤖') + '</span>'; }

    function showSetup() {
      clearTimers(); G = null;
      var saved = ctx.load('glow_game', null), n = draft.length, i;
      var h = '<div class="ix-setup"><h1>여섯 빛 <em>모으기</em></h1><div class="ix-lights">';
      for (i = 0; i < 6; i++) h += '<span>' + symIcon(i) + COL[i].name + '</span>';
      h += '</div><ol class="ix-rules">' +
        '<li>타일 한 장 = <b>빛 두 칸</b>. 판의 빈 칸 두 곳에 이어 놓아요.</li>' +
        '<li>놓은 칸에서 <b>곧게 이어진 같은 빛</b>을 세어, 그 빛 점수를 받아요.</li>' +
        '<li>한 빛이 <b>18점</b>이 되면 한 번 더! 처음 한 장은 판에 그려진 <b>빛 무늬 옆</b>에.</li>' +
        '<li>끝나면 <b>가장 약한 빛</b>의 점수가 높은 사람이 이겨요 — 골고루 모아요!</li></ol>' +
        '<div class="ix-row"><span class="ix-lbl">몇 명?</span>';
      for (var k = 2; k <= 4; k++) h += '<button class="ix-opt' + (n === k ? ' on' : '') + '" type="button" data-n="' + k + '">' + k + '명</button>';
      h += '<span class="ix-note">' + geo(radiusFor(n)).cells.length + '칸 판</span></div><div class="ix-seats">';
      var opts = seatOptions();
      for (i = 0; i < n; i++) {
        var open = pickOpen === i;
        h += '<div class="ix-seat' + (open ? ' open' : '') + '"><span class="ix-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          '<div class="ix-seat-w"><button class="ix-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(draft[i].name) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
        if (open) {
          h += '<div class="ix-pick" role="listbox">';
          for (var j = 0; j < opts.length; j++) {
            var cur = sameSeat(opts[j], draft[i]), other = -1;
            if (opts[j].kind !== 'cpu') for (var m = 0; m < n; m++) if (m !== i && sameSeat(opts[j], draft[m])) other = m;
            h += '<button class="ix-pick-o' + (cur ? ' on' : '') + '" type="button" role="option" aria-selected="' + cur + '" data-sp="' + i + ',' + j + '">' + /* data-pick 은 공통 틀(누가 할까요?)이 쓰는 이름이라 피함 */
              face(opts[j]) + '<span>' + esc(opts[j].name) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' +
              (cur ? '<i>✓</i>' : other >= 0 ? '<i>' + (other + 1) + '번 자리와 바꿈</i>' : '') + '</button>';
          }
          h += '</div>';
        }
        h += '</div></div>';
      }
      h += '</div><div class="ix-go-row">' +
        (saved && saved.seats ? '<button class="ix-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') +
        np.rejoinBtn('ix-btn') +
        '<button class="ix-btn go" type="button" data-act="start">' + (np.hasRemote(draft) ? '초대하고 대기실로 ▶' : '시작하기') + '</button></div>' +
        (np.hasRemote(draft) ? '<p class="pgn-note">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 모두 들어오면 시작해요.</p>' : '') + '</div>';
      body.className = 'ix-body at-setup';
      body.innerHTML = h;
      var b = pickOpen != null ? body.querySelector('.ix-pick-o.on') || body.querySelector('.ix-pick-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.ix-btn.go');
      focusSeat = null;
      if (b) b.focus();
    }

    /* ----- 놀이 화면 ----- */
    function startGame(g, fromNet) {
      G = g; sel = null; A = B = null; flip = false; kc = null; cpuShow = null;
      body.className = 'ix-body at-game';
      body.innerHTML = '<div class="ix-left" id="ixLeft"><svg class="ix-board" id="ixBoard" tabindex="0" aria-label="놀이판"></svg></div><div class="ix-side" id="ixSide"></div>';
      fit();
      if (!fromNet) saveGame();
      beginTurn();
    }
    function bounds() {
      var R = G.R, w = SQ3 * H * (2 * R + 1) + 8, h = H * (3 * R + 2) + 8;
      return { x: -w / 2, y: -h / 2, w: w, h: h };
    }
    function fit() {
      var left = body.querySelector('#ixLeft'), svg = body.querySelector('#ixBoard');
      if (!left || !svg || !G) return;
      var bb = bounds(), k = Math.min(left.clientWidth / bb.w, left.clientHeight / bb.h);
      if (!(k > 0)) return;
      svg.setAttribute('viewBox', bb.x.toFixed(1) + ' ' + bb.y.toFixed(1) + ' ' + bb.w.toFixed(1) + ' ' + bb.h.toFixed(1));
      svg.setAttribute('width', Math.floor(bb.w * k));
      svg.setAttribute('height', Math.floor(bb.h * k));
    }
    function seat() { return G.seats[G.turn]; }
    function humanTurn() { return G && !G.over && seat().kind === 'p' && np.mine(seat()) && !G.ask; }
    function tileNow() {
      if (sel == null || !G.hands[G.turn][sel]) return null;
      var t = G.hands[G.turn][sel];
      return flip ? [t[1], t[0]] : [t[0], t[1]];
    }
    /* 지금 보이는 미리 보기: 사람 = 고른 칸, 컴퓨터 = 놓을 자리 */
    function preview() {
      if (cpuShow) return { a: cpuShow.a, b: cpuShow.b, ca: cpuShow.ca, cb: cpuShow.cb, ok: true };
      var t = tileNow();
      if (!t || A == null || B == null) return null;
      return { a: A, b: B, ca: t[0], cb: t[1], ok: canPlace(G, G.turn, A, B) };
    }
    function drawBoard() {
      var svg = body.querySelector('#ixBoard');
      if (!G || !svg) return;
      var g = geo(G.R), pv = preview(), cnt = {}, hint = {}, i, s = '';
      if (pv && pv.ok && help) { var gg = gain(G, pv.a, pv.b, pv.ca, pv.cb, true); for (i = 0; i < gg.cells.length; i++) cnt[gg.cells[i]] = 1; }
      if (humanTurn() && help && needStart(G, G.turn)) for (i = 0; i < g.cells.length; i++) if (G.board[i] === -1 && startFree(G, i) >= 0) hint[i] = 1;
      var last = G.last || [];
      for (i = 0; i < g.cells.length; i++) {
        var x = g.pos[i][0], y = g.pos[i][1], v = G.board[i], cls = 'ix-h', inner = '';
        var isPv = pv && (i === pv.a || i === pv.b), c = isPv ? (i === pv.a ? pv.ca : pv.cb) : v;
        if (c >= 0) {
          cls += isPv ? ' pv' + (pv.ok ? '' : ' bad') : ' f';
          if (G.starts.indexOf(i) >= 0) cls += ' st' + (G.used.indexOf(i) >= 0 ? ' used' : '');
          if (!isPv && (i === last[0] || i === last[1])) cls += ' last';
          if (cnt[i]) cls += ' cnt';
          inner = '<polygon points="' + hexPts(x, y, H - 1.2) + '" fill="' + COL[c].hex + '"/>' + symAt(c, x, y, H / 13, inkOn(c));
          if (cnt[i]) inner += '<circle class="ix-ring" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (H * .66).toFixed(1) + '"/>';
        } else {
          cls += ' e' + (i === A && B == null ? ' a' : '');
          inner = '<polygon points="' + hexPts(x, y, H - 1.2) + '"/>';
          if (hint[i]) inner += '<circle class="ix-dot" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.4"/>';
        }
        if (i === kc) cls += ' cur';
        s += '<g class="' + cls + '" data-c="' + i + '">' + inner + '</g>';
      }
      svg.innerHTML = s;
    }
    function chipsHTML(sc, big) {
      var low = lowOf(sc), h = '<div class="ix-chips' + (big ? ' big' : '') + '">';
      for (var c = 0; c < 6; c++) {
        var isLow = low.length < 6 && low.indexOf(c) >= 0 && sc[c] < MAX;
        h += '<span class="ix-ch' + (isLow ? ' low' : '') + (sc[c] >= MAX ? ' full' : '') + '" title="' + COL[c].name + ' ' + sc[c] + '점">' +
          '<i style="width:' + Math.round(sc[c] / MAX * 100) + '%;background:' + COL[c].hex + '"></i>' + symIcon(c) + '<b>' + sc[c] + '</b></span>';
      }
      return h + '</div>';
    }
    function gainChips(pts, sc) {
      var h = '', any = false;
      for (var c = 0; c < 6; c++) if (pts[c]) {
        any = true;
        var add = Math.min(MAX, sc[c] + pts[c]) - sc[c];
        h += '<span class="ix-gn">' + symIcon(c) + '+' + add + (add < pts[c] ? '<small>(18점 끝)</small>' : '') + '</span>';
      }
      return any ? h : '<span class="ix-gn zero">점수 없음</span>';
    }
    function drawSide() {
      if (!G) return;
      if (ctx.turn && !G.over) ctx.turn(seat());
      var side = body.querySelector('#ixSide'), s = seat(), i, h = '<div class="ix-players">';
      for (i = 0; i < G.seats.length; i++) {
        var p = G.seats[i];
        h += '<div class="ix-pl' + (i === G.turn && !G.over ? ' now' : '') + '"><div class="ix-pl-h"><span class="ix-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          face(p) + '<span class="ix-pl-n">' + esc(p.name) + '</span>' + (i === G.turn && !G.over ? '<span class="ix-pl-t">차례</span>' : '') + '</div>' +
          chipsHTML(G.sc[i]) + '</div>';
      }
      h += '</div>';
      if (G.over) {
        side.innerHTML = h + '<div class="ix-turn done">끝났어요</div><div class="ix-go-row"><button class="ix-btn" type="button" data-act="setup">처음 화면</button>' +
          (!np.active() || np.host() ? '<button class="ix-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
        return;
      }
      var low = lowOf(G.sc[G.turn]);
      h += '<div class="ix-turn" style="background:' + SEATC[G.turn] + '">' + esc(s.name) + (s.kind === 'cpu' ? ' 생각 중…' : ' 차례') +
        (G.extra ? ' <small>(한 번 더!)</small>' : '') + '</div>';
      if ((s.kind === 'p' && np.mine(s))) {
        if (G.ask) {
          h += '<div class="ix-ask"><p>손에 가장 약한 빛 ' + low.map(function (c) { return symIcon(c) + COL[c].name; }).join(' · ') +
            ' 타일이 없어요.<br>타일 6장을 <b>모두 새로 바꿀까요?</b></p><div class="ix-go-row"><button class="ix-btn" type="button" data-act="keep">그대로</button>' +
            '<button class="ix-btn go" type="button" data-act="swap">모두 바꾸기</button></div></div>';
        } else {
          var pv = preview();
          h += '<div class="ix-say">' + sayText(pv) + '</div>';
          if (pv && pv.ok && help) h += '<div class="ix-gains">' + gainChips(gain(G, pv.a, pv.b, pv.ca, pv.cb).pts, G.sc[G.turn]) + '</div>';
        }
      } else if (cpuShow) {
        h += '<div class="ix-gains">' + gainChips(gain(G, cpuShow.a, cpuShow.b, cpuShow.ca, cpuShow.cb).pts, G.sc[G.turn]) + '</div>';
      }
      /* 손 타일: 지금 차례 사람 것만 보임(컴퓨터 차례엔 장 수만) */
      var hand = G.hands[G.turn];
      if ((s.kind === 'p' && np.mine(s))) {
        h += '<div class="ix-tray">';
        for (i = 0; i < hand.length; i++) {
          var hasLow = low.length < 6 && (low.indexOf(hand[i][0]) >= 0 || low.indexOf(hand[i][1]) >= 0);
          h += '<button class="ix-pc' + (i === sel ? ' on' : '') + '" type="button" data-pc="' + i + '"' + (G.ask ? ' disabled' : '') + '>' +
            tileSVG(i === sel && flip ? [hand[i][1], hand[i][0]] : hand[i]) + (help && hasLow ? '<em title="가장 약한 빛">약</em>' : '') + '</button>';
        }
        h += '</div>';
        if (!G.ask) {
          var t = tileNow(), pv2 = preview();
          h += '<div class="ix-ctl"><button class="ix-btn" type="button" data-act="flip"' + (!t || t[0] === t[1] ? ' disabled' : '') + '>⇆ 두 빛 자리 바꾸기</button>' +
            '<button class="ix-btn go" type="button" data-act="put"' + (pv2 && pv2.ok ? '' : ' disabled') + '>놓기</button></div>';
        }
      } else {
        h += '<div class="ix-say">손 타일 ' + hand.length + '장</div>';
      }
      h += '<div class="ix-sys"><span class="ix-bag">주머니 ' + G.bag.length + '장</span><label class="ix-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> 점수 · 놓을 곳 보기</label>' +
        '<button class="ix-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>' +
        (np.active() && !G.over && !np.mine(seat()) ? '<p class="pgn-wait">' + np.waitText(G) + '</p>' : '') + np.tag();
      side.innerHTML = h;
    }
    function draw() { drawBoard(); drawSide(); }
    function sayText(pv) {
      if (sel == null) return '아래에서 타일을 고르세요.';
      if (A == null) return needStart(G, G.turn) ? '처음 한 장은 <b>빛 무늬 옆</b>(점 칸)에 놓아요. 빈 칸을 누르세요.' : '놓을 빈 칸을 누르세요.';
      if (!pv) return '옆의 빈 칸을 하나 더 누르세요.';
      if (!pv.ok) return needStart(G, G.turn) ? '처음 한 장은 빛 무늬 옆에 놓아야 해요.' : '여기는 놓을 수 없어요.';
      var pts = gain(G, pv.a, pv.b, pv.ca, pv.cb).pts, any = false;
      for (var c = 0; c < 6; c++) if (pts[c]) any = true;
      return (any ? '동그라미 친 빛을 세었어요.' : '여기는 이어지는 같은 빛이 없어요.') + ' 다른 옆 칸을 눌러 바꾸거나, 한 번 더 누르면 놓아요.';
    }
    /* 누른 칸에 첫 빛 → 옆 칸 중 점수가 가장 큰 곳을 저절로 짝으로(아이가 바꿀 수 있음) */
    function bestNeighbor(i) {
      var g = geo(G.R), t = G.hands[G.turn][sel], best = null, bs = -1;
      var ors = t[0] === t[1] ? [false] : [false, true];
      for (var d = 0; d < 6; d++) {
        var j = g.nb[i][d];
        if (j < 0 || !canPlace(G, G.turn, i, j)) continue;
        for (var o = 0; o < ors.length; o++) {
          var ca = ors[o] ? t[1] : t[0], cb = ors[o] ? t[0] : t[1], pts = gain(G, i, j, ca, cb).pts, v = 0;
          for (var c = 0; c < 6; c++) v += Math.min(MAX, G.sc[G.turn][c] + pts[c]) - G.sc[G.turn][c];
          if (v > bs) { bs = v; best = { j: j, flip: ors[o] }; }
        }
      }
      return best;
    }
    function tapCell(i) {
      if (!humanTurn()) return;
      if (sel == null) { toast('먼저 아래에서 타일을 고르세요'); return; }
      var pv = preview();
      if (pv && pv.ok && (i === A || i === B)) return putHuman();
      if (G.board[i] !== -1) { toast('빈 칸을 누르세요'); return; }
      if (A != null && i !== A && adjacent(G, A, i)) { B = i; return draw(); }
      A = i; B = null;
      var bn = bestNeighbor(i);
      if (bn) { B = bn.j; flip = bn.flip; }
      else toast(needStart(G, G.turn) && startFree(G, i) < 0 ? '처음 한 장은 빛 무늬 옆(점 칸)에!' : '이 칸 옆에는 빈 칸이 없어요');
      draw();
    }
    function putHuman() {
      var pv = preview();
      if (!humanTurn() || !pv || !pv.ok) return;
      commit(sel, pv.a, pv.b, pv.ca, pv.cb);
    }
    function commit(ti, a, b, ca, cb) {
      var s = G.turn, r = apply(G, s, ti, a, b, ca, cb);
      sel = null; A = B = null; flip = false; cpuShow = null;
      if (r.hit.length) {
        G.extra += r.hit.length;
        toast(r.hit.map(function (c) { return symIcon(c) + COL[c].name; }).join(' ') + ' 18점! 한 번 더!', 2000);
      }
      if (allMax(G.sc[s])) { G.win18 = s; return finish(); }
      refill(G, s);
      if (canSwap(G, s)) {
        if (G.seats[s].kind === 'cpu') { swapHand(G, s); toast(esc(G.seats[s].name) + ' 타일을 모두 바꿨어요'); }
        else { G.ask = true; saveGame(); return draw(); }
      }
      endTurn();
    }
    function endTurn() {
      G.ask = false;
      if (G.extra > 0) { G.extra--; saveGame(); return beginTurn(); }
      var n = G.seats.length, t = G.turn;
      for (var k = 1; k <= n; k++) { t = (G.turn + k) % n; if (G.hands[t].length) break; }
      G.turn = t;
      saveGame();
      beginTurn();
    }
    function beginTurn() {
      if (!G || G.over) return;
      var s = G.turn, p = G.seats[s];
      if (G.ask) { if (p.kind === 'cpu' && np.mine(p)) { swapHand(G, s); return endTurn(); } return draw(); }
      if (!G.hands[s].length || !pairs(G, s).length) return finish();
      sel = 0; A = B = null; flip = false; cpuShow = null;
      draw();
      if (p.kind === 'cpu' && np.mine(p)) later(function () {
        var m = cpuPick(G, s, p.lv);
        if (!m) return finish();
        cpuShow = m; draw();
        later(function () { commit(m.ti, m.a, m.b, m.ca, m.cb); }, 900);
      }, 600);
    }
    function finish(remote) {
      G.over = true; sel = null; A = B = null; cpuShow = null; G.extra = 0; G.ask = false;
      var rank = [], i, hasHuman = false;
      for (i = 0; i < G.seats.length; i++) { rank.push(i); if (G.seats[i].kind === 'p' && np.mine(G.seats[i])) hasHuman = true; }
      rank.sort(function (x, y) { return x === G.win18 ? -1 : y === G.win18 ? 1 : cmp(G.sc[x], G.sc[y]); });
      var star = false;
      if (np.active()) { if (!remote && np.mine(G.seats[G.turn])) saveGame(); if (hasHuman && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
      else if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; }
      if (!np.active()) ctx.save('glow_game', null);
      draw();
      var winners = [rank[0]];
      if (G.win18 < 0) for (i = 1; i < rank.length; i++) if (cmp(G.sc[rank[i]], G.sc[rank[0]]) === 0) winners.push(rank[i]);
      var h = '<div class="ix-over"><div class="ix-over-b"><h2>' + (winners.length > 1 ? '비겼어요!' : esc(G.seats[winners[0]].name) + ' 승리!') + '</h2>' + (ctx.cheer ? ctx.cheer(winners.map(function (k) { return G.seats[k]; }), G.seats) : '') +
        '<p class="ix-why">' + (G.win18 >= 0 ? '여섯 빛을 모두 18점까지 채웠어요!' : '가장 약한 빛 점수를 견줘요 (같으면 그다음 약한 빛).') + '</p><ol>';
      for (i = 0; i < rank.length; i++) {
        var si = rank[i], low = Math.min.apply(null, G.sc[si]);
        h += '<li><div class="ix-pl-h"><span class="ix-no" style="background:' + SEATC[si] + '">' + (i + 1) + '등</span>' + face(G.seats[si]) +
          '<span class="ix-pl-n">' + esc(G.seats[si].name) + '</span><b>가장 약한 빛 ' + low + '점</b></div>' + chipsHTML(G.sc[si]) + '</li>';
      }
      h += '</ol>' + (star ? '<p class="ix-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
        '<div class="ix-go-row"><button class="ix-btn" type="button" data-act="look">판 보기</button><button class="ix-btn" type="button" data-act="setup">처음 화면</button>' +
        (!np.active() || np.host() ? '<button class="ix-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
      var ov = document.createElement('div'); ov.innerHTML = h;
      body.appendChild(ov.firstChild);
      var gbtn = body.querySelector('.ix-over .go'); if (gbtn) gbtn.focus();
    }

    /* ----- 누르기 ----- */
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-n],[data-seat],[data-sp],[data-act],[data-pc],[data-c]');
      /* 목록이 열린 채 다른 곳을 누르면 목록을 닫음(누른 것이 버튼이면 그 일도 이어서 함) */
      if (!G && pickOpen != null && !e.target.closest('.ix-seat.open')) {
        var was = pickOpen; pickOpen = null;
        if (!b) { focusSeat = was; return showSetup(); }
      }
      if (!b || b.disabled) return;
      var d = b.dataset || {}, ds = b.getAttribute('data-c');
      if (d.n) { pickOpen = null; draft = freshSeats(+d.n, draft); return showSetup(); }
      if (d.seat) {
        var si = +d.seat;
        if (pickOpen === si) { pickOpen = null; focusSeat = si; } else pickOpen = si;
        return showSetup();
      }
      if (d.sp) {
        var pk = d.sp.split(','), pi = +pk[0], opt = seatOptions()[+pk[1]];
        /* 같은 식구가 다른 자리에 있으면 두 자리를 맞바꿈 */
        if (opt.kind !== 'cpu') for (var m = 0; m < draft.length; m++) if (m !== pi && sameSeat(opt, draft[m])) draft[m] = draft[pi];
        draft[pi] = opt; pickOpen = null; focusSeat = pi;
        return showSetup();
      }
      if (d.act === 'again' && np.active()) { if (np.host()) np.again(); return; }
      if (d.act === 'start' && np.hasRemote(draft)) return np.start(draft);
      if (d.act === 'start' || d.act === 'again') {
        if (d.act === 'start') ctx.save('glow_setup', { seats: draft });
        var seats = d.act === 'again' && G ? G.seats : draft;
        return startGame(newGame(seats.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; })));
      }
      if (d.act === 'resume') { var sv = ctx.load('glow_game', null); if (sv) startGame(sv); return; }
      if (d.act === 'setup') {
        if (np.active()) { np.leave(G); return; }
        if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
        return showSetup();
      }
      if (d.act === 'look') { var ov = body.querySelector('.ix-over'); if (ov) ov.parentNode.removeChild(ov); return; }
      if (d.act === 'help') return;
      if (!G || G.over || seat().kind !== 'p') return;
      if (d.act === 'swap' && G.ask && np.mine(seat())) { swapHand(G, G.turn); toast('새 타일 6장!'); return endTurn(); }
      if (d.act === 'keep' && G.ask && np.mine(seat())) return endTurn();
      if (G.ask) return;
      if (d.pc != null) {
        var pi = +d.pc;
        if (sel === pi) { var t = G.hands[G.turn][pi]; if (t[0] !== t[1]) flip = !flip; }
        else { sel = pi; flip = false; if (A != null) { var bn = bestNeighbor(A); if (bn && B == null) B = bn.j; } }
        return draw();
      }
      if (d.act === 'flip') { flip = !flip; return draw(); }
      if (d.act === 'put') return putHuman();
      if (ds != null) tapCell(+ds);
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save('glow_help', help); draw(); }
    });
    /* 리모컨 · 자판: 판에 초점이 있을 때 화살표로 칸 옮기기, 확인(Enter) = 그 칸 누르기, F = 두 빛 자리 바꾸기 */
    on(document, 'keydown', function (e) {
      if (!G && pickOpen != null) { /* 자리 목록: 위 · 아래로 옮기기, Esc 닫기 */
        var os = [].slice.call(body.querySelectorAll('.ix-pick-o')), at = os.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
        return;
      }
      if (!humanTurn()) return;
      var k = e.key;
      if ((k === 'f' || k === 'F') && tileNow()) { flip = !flip; draw(); return; }
      var svg = body.querySelector('#ixBoard');
      if (document.activeElement !== svg) return;
      var g = geo(G.R), tries = { ArrowLeft: [3], ArrowRight: [0], ArrowUp: [2, 1], ArrowDown: [5, 4] }[k];
      if (tries) {
        e.preventDefault();
        if (kc == null) { kc = g.idx['0,0']; return drawBoard(); }
        for (var i = 0; i < tries.length; i++) { var j = g.nb[kc][tries[i]]; if (j >= 0) { kc = j; break; } }
        drawBoard();
      } else if ((k === 'Enter' || k === ' ') && kc != null) { e.preventDefault(); tapCell(kc); }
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

  return { mount: mount, _rules: { COL: COL, geo: geo, newGame: newGame, pairs: pairs, canPlace: canPlace, gain: gain, apply: apply, refill: refill, canSwap: canSwap, swapHand: swapHand, cpuPick: cpuPick, cmp: cmp, needStart: needStart, allMax: allMax } };
})();
