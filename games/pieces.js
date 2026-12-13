/* 조각 땅따먹기 — 조각 21개를 내 색끼리 꼭짓점만 닿게 이어 놓아 땅을 넓히는 놀이.
   2명은 14칸 판, 3~4명은 20칸 판. 자리마다 식구 또는 컴퓨터(쉬움 · 보통).
   mount(host, ctx) → 정리 함수. 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.PiecesGame = (function () {
  /* ---------- 조각 ---------- */
  var BASE = [
    [[0, 0]],
    [[0, 0], [1, 0]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [1, 0], [0, 1]],
    [[0, 0], [1, 0], [2, 0], [3, 0]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2]],
    [[1, 0], [2, 0], [0, 1], [1, 1]],
    [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]],
    [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]],
    [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]],
    [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
    [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
    [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]]
  ];
  function norm(cells) {
    var mx = 99, my = 99, i, out = [];
    for (i = 0; i < cells.length; i++) { if (cells[i][0] < mx) mx = cells[i][0]; if (cells[i][1] < my) my = cells[i][1]; }
    for (i = 0; i < cells.length; i++) out.push([cells[i][0] - mx, cells[i][1] - my]);
    out.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    return out;
  }
  function keyOf(cells) { var s = ''; for (var i = 0; i < cells.length; i++) s += cells[i][0] + ',' + cells[i][1] + ';'; return s; }
  /* 화면 기준: 돌리기 = 시계 방향, 뒤집기 = 먼저 좌우로 뒤집음 */
  function turnShape(cells, rot, flip) {
    var out = [];
    for (var i = 0; i < cells.length; i++) {
      var x = cells[i][0], y = cells[i][1];
      if (flip) x = -x;
      for (var r = 0; r < rot; r++) { var t = x; x = -y; y = t; }
      out.push([x, y]);
    }
    return norm(out);
  }
  var PIECES = BASE.map(function (b) {
    var seen = {}, or = [];
    for (var f = 0; f < 2; f++) for (var r = 0; r < 4; r++) {
      var c = turnShape(b, r, !!f), k = keyOf(c);
      if (!seen[k]) { seen[k] = 1; or.push(c); }
    }
    return { size: b.length, base: norm(b), or: or };
  });
  function anchorOf(cells) {
    var cx = 0, cy = 0, i, best = 0, bd = 1e9;
    for (i = 0; i < cells.length; i++) { cx += cells[i][0]; cy += cells[i][1]; }
    cx /= cells.length; cy /= cells.length;
    for (i = 0; i < cells.length; i++) {
      var d = (cells[i][0] - cx) * (cells[i][0] - cx) + (cells[i][1] - cy) * (cells[i][1] - cy);
      if (d < bd - 1e-9) { bd = d; best = i; }
    }
    return best;
  }
  var COLORS = [{ k: 'blue', name: '파랑' }, { k: 'red', name: '빨강' }, { k: 'yellow', name: '노랑' }, { k: 'green', name: '초록' }];
  var CPU = { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)' };
  var ALL_BONUS = 15;

  /* ---------- 규칙 ---------- */
  function newGame(seats) {
    var n = seats.length, size = n === 2 ? 14 : 20, board = [], i;
    for (i = 0; i < size * size; i++) board.push(-1);
    var G = { size: size, seats: seats, board: board, hands: [], turn: 0, passed: [], placed: [], last: [], sc: [], over: false, starGiven: false, moves: 0 };
    for (i = 0; i < n; i++) {
      var h = []; for (var p = 0; p < PIECES.length; p++) h.push(p);
      G.hands.push(h); G.passed.push(false); G.placed.push(false); G.last.push(-1); G.sc.push(0);
    }
    return G;
  }
  function startOf(G, s) {
    var m = G.size - 1;
    return (G.seats.length === 2 ? [[0, 0], [m, m]] : [[0, 0], [m, 0], [m, m], [0, m]])[s];
  }
  function inside(G, x, y) { return x >= 0 && y >= 0 && x < G.size && y < G.size; }
  function at(G, x, y) { return G.board[y * G.size + x]; }
  var EDGE = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function canPlace(G, s, cells) {
    var start = G.placed[s] ? null : startOf(G, s), hit = false, touch = false;
    for (var i = 0; i < cells.length; i++) {
      var x = cells[i][0], y = cells[i][1], k;
      if (!inside(G, x, y) || at(G, x, y) !== -1) return false;
      for (k = 0; k < 4; k++) {
        var ex = x + EDGE[k][0], ey = y + EDGE[k][1];
        if (inside(G, ex, ey) && at(G, ex, ey) === s) return false;
      }
      if (start) { if (x === start[0] && y === start[1]) hit = true; }
      else if (!touch) for (k = 0; k < 4; k++) {
        var dx = x + DIAG[k][0], dy = y + DIAG[k][1];
        if (inside(G, dx, dy) && at(G, dx, dy) === s) { touch = true; break; }
      }
    }
    return start ? hit : touch;
  }
  /* 내 색 꼭짓점에 닿고 변은 안 닿는 빈칸 = 다음 조각을 이을 수 있는 자리 */
  function corners(G, s) {
    if (!G.placed[s]) { var st = startOf(G, s); return at(G, st[0], st[1]) === -1 ? [st] : []; }
    var out = [], seen = {}, n = G.size;
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (at(G, x, y) !== s) continue;
      for (var k = 0; k < 4; k++) {
        var cx = x + DIAG[k][0], cy = y + DIAG[k][1], id = cy * n + cx;
        if (!inside(G, cx, cy) || seen[id] || at(G, cx, cy) !== -1) continue;
        var bad = false;
        for (var e = 0; e < 4; e++) {
          var ex = cx + EDGE[e][0], ey = cy + EDGE[e][1];
          if (inside(G, ex, ey) && at(G, ex, ey) === s) { bad = true; break; }
        }
        seen[id] = 1;
        if (!bad) out.push([cx, cy]);
      }
    }
    return out;
  }
  function moves(G, s, onlyPiece, firstOnly) {
    var cands = corners(G, s), out = [], seen = {}, hand = G.hands[s];
    for (var h = 0; h < hand.length; h++) {
      var pid = hand[h];
      if (onlyPiece != null && pid !== onlyPiece) continue;
      var P = PIECES[pid];
      for (var oi = 0; oi < P.or.length; oi++) {
        var cells = P.or[oi];
        for (var c = 0; c < cands.length; c++) for (var i = 0; i < cells.length; i++) {
          var ox = cands[c][0] - cells[i][0], oy = cands[c][1] - cells[i][1], key = pid + ':' + oi + ':' + ox + ':' + oy;
          if (seen[key]) continue;
          seen[key] = 1;
          var abs = [];
          for (var j = 0; j < cells.length; j++) abs.push([cells[j][0] + ox, cells[j][1] + oy]);
          if (canPlace(G, s, abs)) { out.push({ pid: pid, cells: abs }); if (firstOnly) return out; }
        }
      }
    }
    return out;
  }
  function place(G, s, pid, cells) {
    for (var i = 0; i < cells.length; i++) G.board[cells[i][1] * G.size + cells[i][0]] = s;
    var h = G.hands[s], k = h.indexOf(pid);
    if (k >= 0) h.splice(k, 1);
    G.placed[s] = true; G.last[s] = pid; G.sc[s] += PIECES[pid].size; G.moves++;
  }
  function finalScore(G, s) { return G.sc[s] + (G.hands[s].length ? 0 : ALL_BONUS); }

  /* 컴퓨터: 쉬움 = 큰 조각을 대충, 보통 = 큰 조각 + 내 자리 늘리기 + 남의 자리 막기 + 초반엔 가운데로 */
  function cpuPick(G, s, lv) {
    var ms = moves(G, s);
    if (!ms.length) return null;
    var best = null, bs = -1e9, i, j, k;
    if (lv === 'easy') {
      for (i = 0; i < ms.length; i++) {
        var e = PIECES[ms[i].pid].size * 3 + Math.random() * 12;
        if (e > bs) { bs = e; best = ms[i]; }
      }
      return best;
    }
    var opp = {}, n = G.size, mid = (n - 1) / 2, early = G.hands[s].length > PIECES.length - 5;
    for (j = 0; j < G.seats.length; j++) if (j !== s) {
      var oc = corners(G, j);
      for (k = 0; k < oc.length; k++) opp[oc[k][1] * n + oc[k][0]] = (opp[oc[k][1] * n + oc[k][0]] || 0) + 1;
    }
    for (i = 0; i < ms.length; i++) {
      var m = ms[i], cells = m.cells, own = {}, blocked = 0, near = 1e9, made = 0, seen = {};
      for (j = 0; j < cells.length; j++) {
        var id = cells[j][1] * n + cells[j][0];
        own[id] = 1; blocked += opp[id] || 0;
        var dc = Math.abs(cells[j][0] - mid) + Math.abs(cells[j][1] - mid);
        if (dc < near) near = dc;
      }
      for (j = 0; j < cells.length; j++) for (k = 0; k < 4; k++) {
        var cx = cells[j][0] + DIAG[k][0], cy = cells[j][1] + DIAG[k][1], cid = cy * n + cx;
        if (!inside(G, cx, cy) || own[cid] || seen[cid] || at(G, cx, cy) !== -1) continue;
        seen[cid] = 1;
        var ok = true;
        for (var e2 = 0; e2 < 4 && ok; e2++) {
          var ex = cx + EDGE[e2][0], ey = cy + EDGE[e2][1];
          if (inside(G, ex, ey) && (at(G, ex, ey) === s || own[ey * n + ex])) ok = false;
        }
        if (ok) made++;
      }
      var sc = PIECES[m.pid].size * 10 + made * 2.5 + blocked * 3 + Math.random() * 2 - (early ? near * 1.5 : 0);
      if (sc > bs) { bs = sc; best = m; }
    }
    return best;
  }

  /* ---------- 그림 ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shapeSVG(cells, color) {
    var w = 0, h = 0, r = '', i;
    for (i = 0; i < cells.length; i++) { if (cells[i][0] + 1 > w) w = cells[i][0] + 1; if (cells[i][1] + 1 > h) h = cells[i][1] + 1; }
    for (i = 0; i < cells.length; i++) r += '<rect x="' + (cells[i][0] * 10 + .6) + '" y="' + (cells[i][1] * 10 + .6) + '" width="8.8" height="8.8" rx="1.6"/>';
    return '<svg class="pz-svg ' + color + '" viewBox="0 0 ' + (w * 10) + ' ' + (h * 10) + '" style="width:' + (w * .62) + 'em;height:' + (h * .62) + 'em" aria-hidden="true">' + r + '</svg>';
  }

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var G = null, timers = [], offs = [], ro = null, cellEls = [];
    var sel = null, rot = 0, flip = false, cur = null, ghost = null, help = ctx.load('pieces_help', true);
    var setup = ctx.load('pieces_setup', null);

    function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save('pieces_game', G && !G.over ? G : null); }

    host.innerHTML = '<div class="pz board"><div class="pz-body" id="pzBody"></div><div class="pz-toast" id="pzToast" hidden></div></div>';
    var body = host.querySelector('#pzBody'), toastEl = host.querySelector('#pzToast'), toastT = null;
    function toast(msg) {
      toastEl.textContent = msg; toastEl.hidden = false;
      if (toastT) clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.hidden = true; }, 1600);
    }

    /* ----- 자리 고르기 ----- */
    /* 함께하기(2026-11-28, js/netplay.js) — 다른 기기 사람과 같은 판 */
    var np = PG_NETPLAY(ctx, {
      game: 'blokus', title: '조각 땅따먹기', startText: '시작하기', el: body, box: host.firstChild, toast: toast,
      face: function (p) { return p.kind === 'p' ? ctx.avatar(p.avatar, 'mini') : '<span class="pgn-bot">🤖</span>'; },
      newGame: function (seats) { return newGame(seats); }, cur: function (g) { return g.turn; }, turnKey: function (g) { return (g.moves || 0) + ':' + g.turn; },
      state: function () { return G; },
      onGame: function (g, fresh) {
        clearTimers();
        var ov = body.querySelector('.pz-over'); if (ov) ov.parentNode.removeChild(ov);
        if (fresh || !G) startGame(g, true); else { G = g; sel = null; ghost = null; }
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
    function faceOf(s) { return s.kind !== 'cpu' ? ctx.avatar(s.avatar, 'mini') : '<span class="pz-bot">' + (s.lv === 'easy' ? '🙂' : '🤖') + '</span>'; }
    /* 자리 칸을 누르면 바로 아래에 목록이 펼쳐짐(여섯 빛 모으기와 같은 방식). data-pick 은 공통 틀이 쓰는 이름이라 data-sp */
    function seatHTML(s, i) {
      var open = pickOpen === i, h = '<div class="pz-seat' + (open ? ' open' : '') + '"><span class="pz-sw ' + COLORS[i].k + '"></span><span class="pz-seat-c">' + COLORS[i].name + '</span>' +
        '<div class="pz-seat-w"><button class="pz-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + faceOf(s) + '<span>' + esc(s.name) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
      if (open) {
        var opts = seatOptions();
        h += '<div class="pz-who" role="listbox">';
        for (var j = 0; j < opts.length; j++) {
          var cur = sameSeat(opts[j], s), other = -1;
          if (opts[j].kind !== 'cpu') for (var m = 0; m < draft.length; m++) if (m !== i && sameSeat(opts[j], draft[m])) other = m;
          h += '<button class="pz-who-o' + (cur ? ' on' : '') + '" type="button" role="option" aria-selected="' + cur + '" data-sp="' + i + ',' + j + '">' +
            faceOf(opts[j]) + '<span>' + esc(opts[j].name) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' +
            (cur ? '<i>✓</i>' : other >= 0 ? '<i>' + COLORS[other].name + ' 자리와 바꿈</i>' : '') + '</button>';
        }
        h += '</div>';
      }
      return h + '</div></div>';
    }
    function showSetup() {
      clearTimers(); G = null; cellEls = [];
      var saved = ctx.load('pieces_game', null), n = draft.length;
      var h = '<div class="pz-setup"><h1>조각 <em>땅따먹기</em></h1>' +
        '<ol class="pz-rules"><li>첫 조각은 내 색 <b>모서리 칸</b>을 덮어요.</li>' +
        '<li>그다음부터 내 조각끼리는 <b>꼭짓점만</b> 닿게! 변이 닿으면 안 돼요. (다른 색과는 닿아도 돼요)</li>' +
        '<li>더 놓을 곳이 없으면 쉬어요. 모두 쉬면 끝 — <b>많이 놓은 사람</b>이 이겨요.</li></ol>' +
        '<div class="pz-row"><span class="pz-lbl">몇 명?</span>';
      for (var k = 2; k <= 4; k++) h += '<button class="pz-opt' + (n === k ? ' on' : '') + '" type="button" data-n="' + k + '">' + k + '명</button>';
      h += '<span class="pz-note">' + (n === 2 ? '14칸 판' : '20칸 판') + '</span></div><div class="pz-seats">';
      for (var i = 0; i < n; i++) h += seatHTML(draft[i], i);
      h += '</div><div class="pz-go-row">' +
        (saved && saved.seats ? '<button class="pz-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') +
        np.rejoinBtn('pz-btn') +
        '<button class="pz-btn go" type="button" data-act="start">' + (np.hasRemote(draft) ? '초대하고 대기실로 ▶' : '시작하기') + '</button></div>' +
        (np.hasRemote(draft) ? '<p class="pgn-note">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 모두 들어오면 시작해요.</p>' : '') + '</div>';
      body.className = 'pz-body at-setup';
      body.innerHTML = h;
      var b = pickOpen != null ? body.querySelector('.pz-who-o.on') || body.querySelector('.pz-who-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.pz-btn.go');
      focusSeat = null;
      if (b) b.focus();
    }

    /* ----- 놀이 화면 ----- */
    function startGame(g, fromNet) {
      G = g; sel = null; rot = 0; flip = false; cur = null; ghost = null;
      body.className = 'pz-body at-game';
      body.innerHTML = '<div class="pz-left" id="pzLeft"><div class="pz-grid" id="pzGrid" tabindex="0" aria-label="놀이판"></div></div><div class="pz-side" id="pzSide"></div>';
      var grid = body.querySelector('#pzGrid'), h = '';
      for (var i = 0; i < G.size * G.size; i++) h += '<div class="pz-c" data-i="' + i + '"></div>';
      grid.innerHTML = h;
      cellEls = grid.children;
      fit();
      if (!fromNet) saveGame();
      beginTurn();
    }
    function fit() {
      var left = body.querySelector('#pzLeft'), grid = body.querySelector('#pzGrid');
      if (!left || !grid || !G) return;
      /* 테두리 5px × 2 와 칸 사이 1px 을 빼고 나눔 */
      var room = Math.min(left.clientWidth, left.clientHeight) - 10 - (G.size - 1);
      var cs = Math.max(8, Math.floor(room / G.size));
      grid.style.gridTemplateColumns = 'repeat(' + G.size + ',' + cs + 'px)';
      grid.style.gridAutoRows = cs + 'px';
      grid.style.width = grid.style.height = (cs * G.size + G.size - 1) + 'px';
    }
    function seat() { return G.seats[G.turn]; }
    function humanTurn() { return G && !G.over && seat().kind === 'p' && np.mine(seat()); }
    function hintSet() {
      var set = {};
      if (!humanTurn() || !help) return set;
      var cs = corners(G, G.turn);
      for (var i = 0; i < cs.length; i++) set[cs[i][1] * G.size + cs[i][0]] = 1;
      return set;
    }
    function drawBoard() {
      if (!G || !cellEls.length) return;
      var n = G.size, hs = hintSet(), gh = {}, i, starts = {};
      if (ghost) for (i = 0; i < ghost.cells.length; i++) if (inside(G, ghost.cells[i][0], ghost.cells[i][1])) gh[ghost.cells[i][1] * n + ghost.cells[i][0]] = 1;
      for (i = 0; i < G.seats.length; i++) { var st = startOf(G, i); if (!G.placed[i]) starts[st[1] * n + st[0]] = COLORS[i].k; }
      for (i = 0; i < n * n; i++) {
        var v = G.board[i], c = 'pz-c';
        if (v >= 0) c += ' f ' + COLORS[v].k + (G.lastCells && G.lastCells[i] ? ' new' : '');
        else {
          if (starts[i]) c += ' st ' + starts[i];
          if (hs[i]) c += ' hint';
        }
        if (gh[i]) c += ' gh ' + COLORS[G.turn].k + (ghost.ok ? ' ok' : ' bad');
        if (cellEls[i].className !== c) cellEls[i].className = c;
      }
    }
    function drawSide() {
      if (!G) return;
      if (ctx.turn && !G.over) ctx.turn(seat());
      var side = body.querySelector('#pzSide'), s = seat(), h = '<div class="pz-players">', i;
      for (i = 0; i < G.seats.length; i++) {
        var p = G.seats[i];
        h += '<div class="pz-pl ' + COLORS[i].k + (i === G.turn && !G.over ? ' now' : '') + (G.passed[i] ? ' out' : '') + '">' +
          '<span class="pz-sw ' + COLORS[i].k + '"></span>' +
          (p.kind === 'p' ? ctx.avatar(p.avatar, 'mini') : '<span class="pz-bot">' + (p.lv === 'easy' ? '🙂' : '🤖') + '</span>') +
          '<span class="pz-pl-n">' + esc(p.name) + '</span>' +
          '<span class="pz-pl-s"><b>' + G.sc[i] + '</b>칸 · 조각 ' + G.hands[i].length + (G.passed[i] ? ' · 쉼' : '') + '</span></div>';
      }
      h += '</div>';
      var col = COLORS[G.turn];
      if (G.over) {
        side.innerHTML = h + '<div class="pz-turn done">끝났어요</div><div class="pz-go-row"><button class="pz-btn" type="button" data-act="setup">처음 화면</button>' +
          (!np.active() || np.host() ? '<button class="pz-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
        return;
      }
      if (s.kind === 'cpu') {
        h += '<div class="pz-turn ' + col.k + '">' + col.name + ' · ' + esc(s.name) + ' 생각 중…</div>';
      } else {
        h += '<div class="pz-turn ' + col.k + '">' + col.name + ' · ' + esc(s.name) + ' 차례</div>' +
          '<div class="pz-say">' + sayText() + '</div>';
      }
      /* 조각 상자: 지금 차례 사람의 조각 */
      var hand = G.hands[G.turn], canSet = {};
      if ((s.kind === 'p' && np.mine(s))) for (i = 0; i < hand.length; i++) if (moves(G, G.turn, hand[i], true).length) canSet[hand[i]] = 1;
      h += '<div class="pz-tray">';
      for (i = 0; i < hand.length; i++) {
        var pid = hand[i];
        h += '<button class="pz-pc' + (pid === sel ? ' on' : '') + ((s.kind === 'p' && np.mine(s)) && !canSet[pid] ? ' no' : '') + '" type="button" data-pc="' + pid + '"' + ((s.kind === 'p' && np.mine(s)) ? '' : ' disabled') + '>' +
          shapeSVG(PIECES[pid].base, col.k) + '</button>';
      }
      h += '</div>';
      if ((s.kind === 'p' && np.mine(s))) {
        h += '<div class="pz-ctl"><div class="pz-pick">' + (sel == null ? '<span>고른 조각</span>' : shapeSVG(turnShape(PIECES[sel].base, rot, flip), col.k)) + '</div>' +
          '<button class="pz-btn" type="button" data-act="rot"' + (sel == null ? ' disabled' : '') + '>↻ 돌리기</button>' +
          '<button class="pz-btn" type="button" data-act="flip"' + (sel == null ? ' disabled' : '') + '>⇆ 뒤집기</button>' +
          '<button class="pz-btn go" type="button" data-act="put"' + (ghost && ghost.ok ? '' : ' disabled') + '>놓기</button></div>';
      }
      h += '<div class="pz-sys"><label class="pz-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> 놓을 곳 점 보기</label>' +
        '<button class="pz-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>' +
        (np.active() && !G.over && !np.mine(seat()) ? '<p class="pgn-wait">' + np.waitText(G) + '</p>' : '') + np.tag();
      side.innerHTML = h;
    }
    function draw() { drawBoard(); drawSide(); }

    function shapeNow() { return turnShape(PIECES[sel].base, rot, flip); }
    /* 누른 칸에 조각을 대어 봄: 가운데 칸을 먼저, 안 맞으면 그 칸을 덮는 다른 놓기 중 맞는 것 */
    function ghostAt(x, y) {
      var cells = shapeNow(), a = anchorOf(cells), order = [a], i;
      for (i = 0; i < cells.length; i++) if (i !== a) order.push(i);
      var first = null;
      for (i = 0; i < order.length; i++) {
        var o = cells[order[i]], abs = [];
        for (var j = 0; j < cells.length; j++) abs.push([cells[j][0] - o[0] + x, cells[j][1] - o[1] + y]);
        var ok = canPlace(G, G.turn, abs);
        if (!first) first = { cells: abs, ok: ok };
        if (ok) return { cells: abs, ok: true };
      }
      return first;
    }
    function inGhost(x, y) {
      if (!ghost) return false;
      for (var i = 0; i < ghost.cells.length; i++) if (ghost.cells[i][0] === x && ghost.cells[i][1] === y) return true;
      return false;
    }
    function sayText() {
      return sel == null ? '아래에서 조각을 고르세요.' : (ghost && ghost.ok ? '좋아요! 한 번 더 누르거나 [놓기]' : (help ? '점(•) 칸을 눌러 보세요.' : '놓을 칸을 누르세요.'));
    }
    /* 판만 다시 그림 — 마우스를 움직일 때마다 옆 칸까지 새로 그리지 않게 */
    function aim(x, y) {
      cur = [x, y];
      ghost = sel == null ? null : ghostAt(x, y);
      drawBoard();
      var put = body.querySelector('[data-act="put"]'), say = body.querySelector('.pz-say');
      if (put) put.disabled = !(ghost && ghost.ok);
      if (say) say.textContent = sayText();
    }
    function putHuman() {
      if (!humanTurn() || !ghost || !ghost.ok) return;
      commit(sel, ghost.cells);
    }
    function commit(pid, cells) {
      var s = G.turn;
      place(G, s, pid, cells);
      G.lastCells = {};
      for (var i = 0; i < cells.length; i++) G.lastCells[cells[i][1] * G.size + cells[i][0]] = 1;
      sel = null; ghost = null;
      if (!G.hands[s].length) { G.passed[s] = true; toast(G.seats[s].name + ' 조각을 다 놓았어요! +' + ALL_BONUS); }
      nextTurn();
    }
    function allOut() { for (var i = 0; i < G.passed.length; i++) if (!G.passed[i]) return false; return true; }
    function nextTurn() {
      if (allOut()) return finish();
      var n = G.seats.length, t = G.turn;
      for (var k = 1; k <= n; k++) { t = (G.turn + k) % n; if (!G.passed[t]) break; }
      G.turn = t;
      saveGame();
      beginTurn();
    }
    function beginTurn() {
      if (!G || G.over) return;
      var s = G.turn, p = G.seats[s];
      if (!moves(G, s, null, true).length && np.mine(p)) {
        G.passed[s] = true;
        toast(COLORS[s].name + ' · ' + p.name + ' 놓을 곳이 없어 쉬어요');
        draw();
        later(nextTurn, 900);
        return;
      }
      sel = null; ghost = null;
      draw();
      if (p.kind === 'cpu' && np.mine(p)) later(function () {
        var m = cpuPick(G, s, p.lv);
        if (!m) { G.passed[s] = true; return nextTurn(); }
        ghost = { cells: m.cells, ok: true }; drawBoard();
        later(function () { commit(m.pid, m.cells); }, 550);
      }, 650);
    }
    function finish(remote) {
      G.over = true; ghost = null; sel = null;
      var rank = [], i, hasHuman = false;
      for (i = 0; i < G.seats.length; i++) { rank.push({ i: i, sc: finalScore(G, i), left: G.hands[i].length }); if (G.seats[i].kind === 'p' && np.mine(G.seats[i])) hasHuman = true; }
      rank.sort(function (a, b) { return b.sc - a.sc; });
      var star = false;
      if (np.active()) { if (!remote && np.mine(G.seats[G.turn])) saveGame(); if (hasHuman && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
      else if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; }
      if (!np.active()) ctx.save('pieces_game', null);
      draw();
      var top = rank[0].sc, winners = [];
      for (i = 0; i < rank.length; i++) if (rank[i].sc === top) winners.push(G.seats[rank[i].i].name);
      var h = '<div class="pz-over"><div class="pz-over-b"><h2>' + (winners.length > 1 ? '비겼어요!' : esc(winners[0]) + ' 승리!') + '</h2>' + (ctx.cheer ? ctx.cheer(rank.filter(function (r) { return r.sc === top; }).map(function (r) { return G.seats[r.i]; }), G.seats) : '') + '<ol>';
      for (i = 0; i < rank.length; i++) {
        var r = rank[i], p = G.seats[r.i];
        h += '<li><span class="pz-sw ' + COLORS[r.i].k + '"></span><span class="pz-pl-n">' + esc(p.name) + '</span><b>' + r.sc + '점</b><small>' +
          (r.left ? '남은 조각 ' + r.left : '다 놓음 +' + ALL_BONUS) + '</small></li>';
      }
      h += '</ol>' + (star ? '<p class="pz-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
        '<div class="pz-go-row"><button class="pz-btn" type="button" data-act="look">판 보기</button><button class="pz-btn" type="button" data-act="setup">처음 화면</button>' +
        (!np.active() || np.host() ? '<button class="pz-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
      var ov = document.createElement('div'); ov.innerHTML = h;
      body.appendChild(ov.firstChild);
      var g = body.querySelector('.pz-over .go'); if (g) g.focus();
    }

    /* ----- 누르기 ----- */
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-n],[data-seat],[data-sp],[data-act],[data-pc],.pz-c');
      /* 목록이 열린 채 다른 곳을 누르면 목록을 닫음(누른 것이 버튼이면 그 일도 이어서 함) */
      if (!G && pickOpen != null && !e.target.closest('.pz-seat.open')) {
        var was = pickOpen; pickOpen = null;
        if (!b) { focusSeat = was; return showSetup(); }
      }
      if (!b || b.disabled) return;
      var d = b.dataset;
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
        if (d.act === 'start') ctx.save('pieces_setup', { seats: draft });
        var seats = d.act === 'again' && G ? G.seats : draft;
        return startGame(newGame(seats.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; })));
      }
      if (d.act === 'resume') { var sv = ctx.load('pieces_game', null); if (sv) startGame(sv); return; }
      if (d.act === 'setup') {
        if (np.active()) { np.leave(G); return; }
        if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
        return showSetup();
      }
      if (d.act === 'look') { var ov = body.querySelector('.pz-over'); if (ov) ov.parentNode.removeChild(ov); return; }
      if (d.act === 'help') return;
      if (!humanTurn()) return;
      if (d.pc != null) {
        var pid = +d.pc;
        sel = sel === pid ? null : pid;
        ghost = sel != null && cur ? ghostAt(cur[0], cur[1]) : null;
        return draw();
      }
      if (d.act === 'rot' && sel != null) { rot = (rot + 1) % 4; ghost = cur ? ghostAt(cur[0], cur[1]) : null; return draw(); }
      if (d.act === 'flip' && sel != null) { flip = !flip; rot = (4 - rot) % 4; ghost = cur ? ghostAt(cur[0], cur[1]) : null; return draw(); }
      if (d.act === 'put') return putHuman();
      if (b.classList.contains('pz-c')) {
        var idx = +d.i, x = idx % G.size, y = Math.floor(idx / G.size);
        if (sel == null) { toast('먼저 조각을 고르세요'); return; }
        if (ghost && ghost.ok && inGhost(x, y)) return putHuman();
        aim(x, y);
      }
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save('pieces_help', help); draw(); }
    });
    /* 마우스는 올리기만 해도 미리 보기 (터치는 누를 때) */
    on(host, 'mousemove', function (e) {
      if (!humanTurn() || sel == null) return;
      var c = e.target.closest && e.target.closest('.pz-c');
      if (!c) return;
      var idx = +c.dataset.i, x = idx % G.size, y = Math.floor(idx / G.size);
      if (cur && cur[0] === x && cur[1] === y) return;
      aim(x, y);
    });
    /* 리모컨 · 자판: 화살표 이동, 확인(Enter) 놓기, R 돌리기, F 뒤집기 */
    on(document, 'keydown', function (e) {
      if (!G && pickOpen != null) { /* 자리 목록: 위 · 아래로 옮기기, Esc 닫기 */
        var os = [].slice.call(body.querySelectorAll('.pz-who-o')), at = os.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
        return;
      }
      if (!humanTurn()) return;
      var k = e.key;
      if (k === 'r' || k === 'R') { if (sel != null) { rot = (rot + 1) % 4; ghost = cur ? ghostAt(cur[0], cur[1]) : null; draw(); } return; }
      if (k === 'f' || k === 'F') { if (sel != null) { flip = !flip; rot = (4 - rot) % 4; ghost = cur ? ghostAt(cur[0], cur[1]) : null; draw(); } return; }
      var grid = body.querySelector('#pzGrid');
      if (document.activeElement !== grid || sel == null) return;
      var dx = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, dy = k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0;
      if (dx || dy) {
        e.preventDefault();
        var c = cur || corners(G, G.turn)[0] || [0, 0];
        aim(Math.max(0, Math.min(G.size - 1, c[0] + dx)), Math.max(0, Math.min(G.size - 1, c[1] + dy)));
      } else if (k === 'Enter' || k === ' ') { e.preventDefault(); putHuman(); }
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

  return { mount: mount, _rules: { PIECES: PIECES, newGame: newGame, canPlace: canPlace, moves: moves, place: place, cpuPick: cpuPick, corners: corners } };
})();
