/* 조각 맞추기 — 모양 판의 빈칸을 조각 3~4개로 빈틈없이 채우는 퍼즐.
   혼자 하기 = 단계를 깨며 올라감(1~12단계 3조각, 13단계부터 4조각) / 가족 대결 = 같은 문제를 차례로 풀어 빠른 사람이 보석을 더 받음.
   모래시계는 켜고 끌 수 있음(기본 끔). 문제는 조각을 이어 붙여 만들므로 항상 풀 수 있음.
   mount(host, ctx) → 정리 함수. 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.FitGame = (function () {
  var SH = {
    I3: [[0, 0], [1, 0], [2, 0]], V3: [[0, 0], [1, 0], [0, 1]],
    I4: [[0, 0], [1, 0], [2, 0], [3, 0]], O4: [[0, 0], [1, 0], [0, 1], [1, 1]], T4: [[0, 0], [1, 0], [2, 0], [1, 1]],
    L4: [[0, 0], [0, 1], [0, 2], [1, 2]], S4: [[1, 0], [2, 0], [0, 1], [1, 1]],
    L5: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], P5: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], T5: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]],
    U5: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], V5: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], Y5: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]]
  };
  /* 단계별 문제 모양: 조각 수 · 고를 조각 · 판 크기 한도(긴 변 × 짧은 변) */
  var SPECS = [
    { upTo: 6, n: 3, pool: ['I3', 'V3', 'O4', 'L4', 'T4'], maxL: 5, maxS: 4 },
    { upTo: 12, n: 3, pool: ['I3', 'V3', 'I4', 'O4', 'T4', 'L4', 'S4'], maxL: 5, maxS: 4 },
    { upTo: 20, n: 4, pool: ['I3', 'V3', 'I4', 'O4', 'T4', 'L4', 'S4'], maxL: 6, maxS: 5 },
    { upTo: 1e9, n: 4, pool: ['V3', 'I4', 'O4', 'T4', 'L4', 'S4'], pen: ['L5', 'P5', 'T5', 'U5', 'V5', 'Y5'], maxL: 6, maxS: 5 }
  ];
  function specOf(level) { for (var i = 0; i < SPECS.length; i++) if (level <= SPECS[i].upTo) return SPECS[i]; return SPECS[SPECS.length - 1]; }
  var DUEL_SPEC = { 3: SPECS[1], 4: SPECS[2] };
  var LIMIT = { 3: 60, 4: 90 };
  var STAR_EVERY = 5;

  /* ---------- 모양 ---------- */
  function norm(cells) {
    var mx = 99, my = 99, i, out = [];
    for (i = 0; i < cells.length; i++) { if (cells[i][0] < mx) mx = cells[i][0]; if (cells[i][1] < my) my = cells[i][1]; }
    for (i = 0; i < cells.length; i++) out.push([cells[i][0] - mx, cells[i][1] - my]);
    out.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    return out;
  }
  function keyOf(c) { var s = ''; for (var i = 0; i < c.length; i++) s += c[i][0] + ',' + c[i][1] + ';'; return s; }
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
  var ORS = {};
  for (var nm in SH) {
    var seen = {}, list = [];
    for (var f = 0; f < 2; f++) for (var r = 0; r < 4; r++) { var c = turnShape(SH[nm], r, !!f), k = keyOf(c); if (!seen[k]) { seen[k] = 1; list.push(c); } }
    ORS[nm] = list;
  }
  function anchorOf(cells) {
    var cx = 0, cy = 0, i, best = 0, bd = 1e9;
    for (i = 0; i < cells.length; i++) { cx += cells[i][0]; cy += cells[i][1]; }
    cx /= cells.length; cy /= cells.length;
    for (i = 0; i < cells.length; i++) { var d = (cells[i][0] - cx) * (cells[i][0] - cx) + (cells[i][1] - cy) * (cells[i][1] - cy); if (d < bd - 1e-9) { bd = d; best = i; } }
    return best;
  }

  /* ---------- 문제 만들기: 조각을 변끼리 이어 붙인 모양이 곧 판 ---------- */
  function rngOf(seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function makePuzzle(seed, spec) {
    var rng = rngOf(seed);
    for (var tries = 0; tries < 600; tries++) {
      var pool = spec.pool.slice(), names = [], i, j;
      var need = spec.n - (spec.pen ? 1 : 0);
      while (names.length < need) names.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
      if (spec.pen) names.unshift(spec.pen[Math.floor(rng() * spec.pen.length)]);
      names.sort(function (a, b) { return SH[b].length - SH[a].length; });
      var occ = {}, sol = [], ok = true, minX = 0, minY = 0, maxX = 0, maxY = 0;
      for (i = 0; i < names.length; i++) {
        var ors = ORS[names[i]], cands = [];
        if (i === 0) {
          var c0 = ors[Math.floor(rng() * ors.length)];
          cands.push({ cells: c0, s: 0 });
        } else {
          for (var o = 0; o < ors.length; o++) {
            var sh = ors[o];
            for (var oy = minY - 4; oy <= maxY + 1; oy++) for (var ox = minX - 4; ox <= maxX + 1; ox++) {
              var abs = [], bad = false, edges = 0, x0 = minX, y0 = minY, x1 = maxX, y1 = maxY;
              for (j = 0; j < sh.length; j++) {
                var x = sh[j][0] + ox, y = sh[j][1] + oy;
                if (occ[x + ',' + y]) { bad = true; break; }
                if (occ[(x + 1) + ',' + y]) edges++; if (occ[(x - 1) + ',' + y]) edges++;
                if (occ[x + ',' + (y + 1)]) edges++; if (occ[x + ',' + (y - 1)]) edges++;
                if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
                abs.push([x, y]);
              }
              if (bad || !edges) continue;
              var w = x1 - x0 + 1, h = y1 - y0 + 1;
              if (Math.max(w, h) > spec.maxL || Math.min(w, h) > spec.maxS) continue;
              cands.push({ cells: abs, s: edges + rng() * 2.5 });
            }
          }
        }
        if (!cands.length) { ok = false; break; }
        cands.sort(function (a, b) { return b.s - a.s; });
        var pick = cands[Math.floor(rng() * Math.min(4, cands.length))].cells;
        for (j = 0; j < pick.length; j++) {
          occ[pick[j][0] + ',' + pick[j][1]] = 1;
          if (pick[j][0] < minX) minX = pick[j][0]; if (pick[j][1] < minY) minY = pick[j][1];
          if (pick[j][0] > maxX) maxX = pick[j][0]; if (pick[j][1] > maxY) maxY = pick[j][1];
        }
        sol.push(pick);
      }
      if (!ok) continue;
      var W = maxX - minX + 1, H = maxY - minY + 1;
      /* 넓적하게 세워 보이도록 가로를 긴 변으로 */
      var swap = H > W;
      var shape = [], solN = [];
      for (i = 0; i < (swap ? W : H) * (swap ? H : W); i++) shape.push(0);
      var GW = swap ? H : W;
      for (i = 0; i < sol.length; i++) {
        var pc = [];
        for (j = 0; j < sol[i].length; j++) {
          var px = sol[i][j][0] - minX, py = sol[i][j][1] - minY;
          if (swap) { var tt = px; px = py; py = tt; }
          shape[py * GW + px] = 1; pc.push([px, py]);
        }
        solN.push(pc);
      }
      /* 꽉 찬 네모만 나오면 너무 쉬우니 다시 */
      var cnt = 0; for (i = 0; i < shape.length; i++) cnt += shape[i];
      if (cnt === shape.length && tries < 300) continue;
      return { w: GW, h: swap ? W : H, shape: shape, names: names, sol: solN };
    }
    return null;
  }

  /* 풀이(힌트용): 빈칸 중 맨 위 · 맨 왼쪽 칸을 덮는 조각부터 차례로 */
  function solve(pz, occ, left) {
    var first = -1;
    for (var i = 0; i < pz.shape.length; i++) if (pz.shape[i] && occ[i] < 0) { first = i; break; }
    if (first < 0) return [];
    if (!left.length) return null;
    var fx = first % pz.w, fy = Math.floor(first / pz.w);
    for (var li = 0; li < left.length; li++) {
      var k = left[li], ors = ORS[pz.names[k]];
      for (var o = 0; o < ors.length; o++) {
        var sh = ors[o], ox = fx - sh[0][0], oy = fy - sh[0][1], abs = [], good = true;
        for (var j = 0; j < sh.length; j++) {
          var x = sh[j][0] + ox, y = sh[j][1] + oy, id = y * pz.w + x;
          if (x < 0 || y < 0 || x >= pz.w || y >= pz.h || !pz.shape[id] || occ[id] >= 0) { good = false; break; }
          abs.push(id);
        }
        if (!good) continue;
        for (j = 0; j < abs.length; j++) occ[abs[j]] = k;
        var rest = solve(pz, occ, left.slice(0, li).concat(left.slice(li + 1)));
        for (j = 0; j < abs.length; j++) occ[abs[j]] = -1;
        if (rest) { rest.unshift({ k: k, ids: abs }); return rest; }
      }
    }
    return null;
  }

  /* ---------- 그림 ---------- */
  var COL = ['c0', 'c1', 'c2', 'c3'];
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shapeSVG(cells, col, unit) {
    var w = 0, h = 0, r = '', i;
    for (i = 0; i < cells.length; i++) { if (cells[i][0] + 1 > w) w = cells[i][0] + 1; if (cells[i][1] + 1 > h) h = cells[i][1] + 1; }
    for (i = 0; i < cells.length; i++) r += '<rect x="' + (cells[i][0] * 10 + .5) + '" y="' + (cells[i][1] * 10 + .5) + '" width="9" height="9" rx="1.8"/>';
    return '<svg class="fx-svg ' + col + '" viewBox="0 0 ' + (w * 10) + ' ' + (h * 10) + '" style="width:' + (w * unit) + 'em;height:' + (h * unit) + 'em" aria-hidden="true">' + r + '</svg>';
  }
  function secText(ms) { var s = Math.max(0, Math.round(ms / 100) / 10); return s < 60 ? s.toFixed(1) + '초' : Math.floor(s / 60) + '분 ' + Math.round(s % 60) + '초'; }

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var timers = [], offs = [], ro = null, tick = null;
    var glass = ctx.load('fit_glass', false);
    var level = ctx.load('fit_level', 1), best = ctx.load('fit_best', 1);
    var PZ = null, P = [], occ = [], sel = null, ghost = null, cur = null, cellEls = [], hint = null;
    var mode = null, t0 = 0, limit = 0, done = false, D = null, draft = null;

    function later(fn, ms) { var t = setTimeout(function () { var i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(t); }
    function stopClock() { if (tick) { clearInterval(tick); tick = null; } }
    function clearAll() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; stopClock(); }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }

    host.innerHTML = '<div class="fx board"><div class="fx-body" id="fxBody"></div><div class="fx-toast" id="fxToast" hidden></div></div>';
    var body = host.querySelector('#fxBody'), toastEl = host.querySelector('#fxToast'), toastT = null;
    function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; if (toastT) clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 1600); }
    function overlay(html) {
      closeOverlay();
      var d = document.createElement('div'); d.className = 'fx-over'; d.innerHTML = '<div class="fx-over-b">' + html + '</div>';
      body.appendChild(d);
      var g = d.querySelector('.fx-btn.go'); if (g) g.focus();
    }
    function closeOverlay() { var o = body.querySelector('.fx-over'); if (o) o.parentNode.removeChild(o); }

    /* ----- 처음 화면 ----- */
    function menu() {
      clearAll(); mode = null; PZ = null; cellEls = [];
      var h = '<div class="fx-menu"><h1>조각 <em>맞추기</em></h1>' +
        '<p class="fx-lead">모양 판의 빈칸을 조각으로 <b>빈틈없이</b> 채워요. 조각은 돌리고 뒤집을 수 있어요.</p>' +
        '<div class="fx-cards"><div class="fx-mode"><h2>혼자 하기</h2><p>단계를 깨며 올라가요. 12단계까지 조각 3개, 13단계부터 4개.</p>' +
        '<div class="fx-step"><button class="fx-btn" type="button" data-act="lv-">◀</button><b>' + level + '단계</b><button class="fx-btn" type="button" data-act="lv+"' + (level >= best ? ' disabled' : '') + '>▶</button></div>' +
        '<button class="fx-btn go" type="button" data-act="solo">시작하기</button></div>' +
        '<div class="fx-mode"><h2>가족 대결</h2><p>같은 문제를 차례로 풀어요. 가장 빨리 푼 사람은 보석 2개, 푼 사람은 1개.</p>' +
        '<button class="fx-btn go" type="button" data-act="duel">대결 준비</button></div></div>' +
        '<label class="fx-glass"><input type="checkbox" data-act="glass"' + (glass ? ' checked' : '') + '> 모래시계 켜기 <small>(조각 3개 60초 · 4개 90초)</small></label></div>';
      body.className = 'fx-body at-menu'; body.innerHTML = h;
    }

    /* ----- 가족 대결 준비 ----- */
    function people() { return ctx.people(); }
    function samePerson(a, b) { return a && b && a.id === b.id; }
    function duelSetup() {
      var ppl = people();
      if (!draft) {
        var saved = ctx.load('fit_duel', null), seats = [];
        if (saved && saved.ids) for (var i = 0; i < saved.ids.length; i++) for (var j = 0; j < ppl.length; j++) if (ppl[j].id === saved.ids[i]) seats.push(ppl[j]);
        if (seats.length < 2) { seats = []; for (var m = 0; m < ppl.length && seats.length < 2; m++) if (ppl[m].id === ctx.me) seats.push(ppl[m]); for (m = 0; m < ppl.length && seats.length < 2; m++) if (ppl[m].id !== ctx.me) seats.push(ppl[m]); }
        draft = { seats: seats, rounds: saved && saved.rounds || 5, n: saved && saved.n || 3 };
      }
      var h = '<div class="fx-menu"><h1>가족 <em>대결</em></h1><div class="fx-row"><span class="fx-lbl">몇 명?</span>';
      for (var k = 2; k <= 4; k++) h += '<button class="fx-opt' + (draft.seats.length === k ? ' on' : '') + '" type="button" data-pn="' + k + '">' + k + '명</button>';
      h += '</div><div class="fx-seats">';
      for (var s = 0; s < draft.seats.length; s++) {
        var p = draft.seats[s];
        h += '<button class="fx-seat" type="button" data-seat="' + s + '"><b>' + (s + 1) + '</b>' + ctx.avatar(p.avatar, 'mini') + '<span>' + esc(p.name) + '</span><i>바꾸기 ▸</i></button>';
      }
      h += '</div><div class="fx-row"><span class="fx-lbl">몇 판?</span>';
      [3, 5, 8].forEach(function (r) { h += '<button class="fx-opt' + (draft.rounds === r ? ' on' : '') + '" type="button" data-rounds="' + r + '">' + r + '판</button>'; });
      h += '</div><div class="fx-row"><span class="fx-lbl">조각</span>';
      [3, 4].forEach(function (n) { h += '<button class="fx-opt' + (draft.n === n ? ' on' : '') + '" type="button" data-pcs="' + n + '">' + n + '개</button>'; });
      h += '</div><div class="fx-go-row"><button class="fx-btn" type="button" data-act="menu">돌아가기</button><button class="fx-btn go" type="button" data-act="duel-go">시작하기</button></div></div>';
      body.className = 'fx-body at-menu'; body.innerHTML = h;
    }

    /* ----- 문제 화면 ----- */
    function loadPuzzle(pz) {
      PZ = pz; P = []; occ = []; sel = null; ghost = null; cur = null; hint = null; done = false;
      for (var i = 0; i < pz.names.length; i++) P.push({ name: pz.names[i], rot: 0, flip: false, at: null });
      for (i = 0; i < pz.shape.length; i++) occ.push(-1);
      body.className = 'fx-body at-game';
      body.innerHTML = '<div class="fx-top" id="fxTop"></div><div class="fx-main"><div class="fx-left" id="fxLeft"><div class="fx-grid" id="fxGrid"></div></div><div class="fx-side" id="fxSide"></div></div>';
      var grid = body.querySelector('#fxGrid'), h = '';
      for (i = 0; i < pz.shape.length; i++) h += '<div class="fx-c" data-i="' + i + '"></div>';
      grid.innerHTML = h; cellEls = grid.children;
      fit(); draw();
    }
    function startClock() {
      t0 = Date.now(); limit = glass ? LIMIT[PZ.names.length] * 1000 : 0;
      stopClock(); tick = setInterval(clockTick, 200); clockTick();
    }
    function clockTick() {
      var el = body.querySelector('#fxClock'); if (!el || done) return;
      var ms = Date.now() - t0;
      if (limit) {
        var left = limit - ms;
        el.innerHTML = '<span class="fx-sand"><i style="width:' + Math.max(0, left / limit * 100) + '%"></i></span>' + Math.ceil(Math.max(0, left) / 1000) + '초';
        el.className = 'fx-clock' + (left < 10000 ? ' hurry' : '');
        if (left <= 0) timeUp();
      } else el.textContent = '⏱ ' + secText(ms);
    }
    function fit() {
      var left = body.querySelector('#fxLeft'), grid = body.querySelector('#fxGrid');
      if (!left || !grid || !PZ) return;
      var cs = Math.floor(Math.min((left.clientWidth - 8) / PZ.w, (left.clientHeight - 8) / PZ.h, 110));
      cs = Math.max(18, cs);
      grid.style.gridTemplateColumns = 'repeat(' + PZ.w + ',' + cs + 'px)';
      grid.style.gridAutoRows = cs + 'px';
      grid.style.width = cs * PZ.w + 'px'; grid.style.height = cs * PZ.h + 'px';
    }
    function shapeOf(i) { return turnShape(SH[P[i].name], P[i].rot, P[i].flip); }
    function drawBoard() {
      if (!PZ) return;
      var gh = {}, hs = {}, i;
      if (ghost) for (i = 0; i < ghost.ids.length; i++) gh[ghost.ids[i]] = 1;
      if (hint) for (i = 0; i < hint.ids.length; i++) hs[hint.ids[i]] = 1;
      for (i = 0; i < PZ.shape.length; i++) {
        var c = 'fx-c';
        if (!PZ.shape[i]) c += ' out';
        else {
          c += ' in';
          if (occ[i] >= 0) c += ' f ' + COL[occ[i]];
          if (hs[i]) c += ' hint ' + COL[hint.k];
        }
        if (gh[i]) c += ' gh ' + COL[sel] + (ghost.ok ? ' ok' : ' bad');
        if (cellEls[i].className !== c) cellEls[i].className = c;
      }
    }
    function topHTML() {
      var h = '<div class="fx-where">';
      if (mode === 'solo') h += '<b>' + level + '단계</b><span>조각 ' + PZ.names.length + '개</span>';
      else {
        var p = D.seats[D.who];
        h += '<b>' + D.round + '/' + D.rounds + '판</b>' + ctx.avatar(p.avatar, 'mini') + '<span>' + esc(p.name) + ' 차례</span>';
      }
      h += '</div><div class="fx-clock" id="fxClock"></div>';
      return h;
    }
    function drawSide() {
      if (ctx.turn) ctx.turn(mode === 'solo' ? null : D.seats[D.who] || D.seats[D.seats.length - 1]);
      var side = body.querySelector('#fxSide'); if (!side) return;
      var h = '<div class="fx-say">' + (sel == null ? '조각을 고르고 판을 누르세요.' : (ghost && ghost.ok ? '좋아요! 한 번 더 누르면 놓여요.' : '놓을 칸을 누르세요.')) + '</div><div class="fx-tray">';
      for (var i = 0; i < P.length; i++) {
        h += '<button class="fx-pc' + (i === sel ? ' on' : '') + (P[i].at ? ' used' : '') + '" type="button" data-pc="' + i + '">' + shapeSVG(shapeOf(i), COL[i], .9) + '</button>';
      }
      h += '</div><div class="fx-ctl"><button class="fx-btn" type="button" data-act="rot"' + (sel == null ? ' disabled' : '') + '>↻ 돌리기</button>' +
        '<button class="fx-btn" type="button" data-act="flip"' + (sel == null ? ' disabled' : '') + '>⇆ 뒤집기</button>' +
        '<button class="fx-btn go" type="button" data-act="put"' + (ghost && ghost.ok ? '' : ' disabled') + '>놓기</button></div>' +
        '<div class="fx-sys">' + (mode === 'solo' ? '<button class="fx-btn small" type="button" data-act="hint">💡 힌트</button>' : '') +
        '<button class="fx-btn small" type="button" data-act="clear">조각 다 빼기</button>' +
        '<button class="fx-btn small" type="button" data-act="quit">그만하기</button></div>';
      side.innerHTML = h;
    }
    function draw() {
      var top = body.querySelector('#fxTop');
      if (top && !top.firstChild) top.innerHTML = topHTML();
      drawBoard(); drawSide();
    }

    function ghostAt(x, y) {
      var cells = shapeOf(sel), a = anchorOf(cells), order = [a], i, first = null;
      for (i = 0; i < cells.length; i++) if (i !== a) order.push(i);
      for (i = 0; i < order.length; i++) {
        var o = cells[order[i]], ids = [], ok = true;
        for (var j = 0; j < cells.length; j++) {
          var cx = cells[j][0] - o[0] + x, cy = cells[j][1] - o[1] + y, id = cy * PZ.w + cx;
          if (cx < 0 || cy < 0 || cx >= PZ.w || cy >= PZ.h) { ok = false; continue; }
          if (!PZ.shape[id] || occ[id] >= 0) ok = false;
          ids.push(id);
        }
        if (!first) first = { ids: ids, ok: ok };
        if (ok) return { ids: ids, ok: true };
      }
      return first;
    }
    function aim(x, y) {
      cur = [x, y]; ghost = sel == null ? null : ghostAt(x, y);
      drawBoard();
      var put = body.querySelector('[data-act="put"]'), say = body.querySelector('.fx-say');
      if (put) put.disabled = !(ghost && ghost.ok);
      if (say) say.textContent = sel == null ? '조각을 고르고 판을 누르세요.' : (ghost && ghost.ok ? '좋아요! 한 번 더 누르면 놓여요.' : '놓을 칸을 누르세요.');
    }
    function pickUp(k) {
      if (!P[k].at) return;
      for (var i = 0; i < P[k].at.length; i++) occ[P[k].at[i]] = -1;
      P[k].at = null;
    }
    function put() {
      if (done || sel == null || !ghost || !ghost.ok) return;
      P[sel].at = ghost.ids.slice();
      for (var i = 0; i < ghost.ids.length; i++) occ[ghost.ids[i]] = sel;
      hint = null;
      /* 다음으로 안 놓은 조각을 저절로 고름 */
      var next = null;
      for (i = 0; i < P.length; i++) if (!P[i].at) { next = i; break; }
      sel = next; ghost = sel != null && cur ? ghostAt(cur[0], cur[1]) : null;
      if (ghost && !ghost.ok) ghost = null;
      draw();
      for (i = 0; i < PZ.shape.length; i++) if (PZ.shape[i] && occ[i] < 0) return;
      solved();
    }
    function rotateSel(flipIt) {
      if (sel == null) return;
      if (flipIt) { P[sel].flip = !P[sel].flip; P[sel].rot = (4 - P[sel].rot) % 4; } else P[sel].rot = (P[sel].rot + 1) % 4;
      ghost = cur ? ghostAt(cur[0], cur[1]) : null;
      draw();
    }
    function showHint() {
      var left = [], i;
      for (i = 0; i < P.length; i++) if (!P[i].at) left.push(i);
      var o2 = occ.slice(), s = solve(PZ, o2, left);
      if (!s) { toast('놓은 조각 하나를 빼야 풀려요'); return; }
      if (!s.length) return;
      hint = { k: s[0].k, ids: s[0].ids };
      sel = s[0].k; ghost = null;
      draw();
      toast('색칠된 자리에 이 조각이 들어가요');
      later(function () { hint = null; drawBoard(); }, 2500);
    }

    /* ----- 혼자 하기 ----- */
    function soloStart() {
      mode = 'solo';
      var pz = makePuzzle(level * 7919 + 13, specOf(level));
      loadPuzzle(pz); startClock();
    }
    function solved() {
      done = true; stopClock();
      var ms = Date.now() - t0;
      if (mode === 'solo') {
        var clears = ctx.load('fit_clears', 0) + 1, star = clears % STAR_EVERY === 0;
        ctx.save('fit_clears', clears);
        if (ctx.log) ctx.log(level + '단계를 맞췄어요', star ? 1 : 0, 'play');
        if (star) ctx.addStars('play', 1);
        if (level >= best) { best = level + 1; ctx.save('fit_best', best); }
        overlay('<h2>다 맞췄어요!</h2>' + (ctx.cheer ? ctx.cheer(null, null, 'happy') : '') + '<p class="fx-big">' + secText(ms) + '</p>' +
          (star ? '<p class="fx-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '<p class="fx-note">' + (STAR_EVERY - clears % STAR_EVERY) + '문제 더 풀면 놀이 별</p>') +
          '<div class="fx-go-row"><button class="fx-btn" type="button" data-act="menu">처음 화면</button><button class="fx-btn" type="button" data-act="again">다시 하기</button><button class="fx-btn go" type="button" data-act="next">다음 단계</button></div>');
      } else duelDone(ms);
    }
    function timeUp() {
      if (done) return;
      done = true; stopClock(); sel = null; ghost = null; drawBoard();
      if (mode === 'solo') {
        overlay('<h2>시간이 다 됐어요</h2>' + (ctx.cheer ? ctx.cheer(null, null, 'think') : '') + '<p>다시 해 볼까요? 모래시계는 처음 화면에서 끌 수 있어요.</p>' +
          '<div class="fx-go-row"><button class="fx-btn" type="button" data-act="menu">처음 화면</button><button class="fx-btn go" type="button" data-act="again">다시 하기</button></div>');
      } else duelDone(null);
    }

    /* ----- 가족 대결 ----- */
    function duelBegin() {
      ctx.save('fit_duel', { ids: draft.seats.map(function (p) { return p.id; }), rounds: draft.rounds, n: draft.n });
      D = { seats: draft.seats.slice(), rounds: draft.rounds, n: draft.n, round: 0, who: 0, gems: [], total: [], times: [], seed: (Date.now() & 0xffffff) };
      for (var i = 0; i < D.seats.length; i++) { D.gems.push(0); D.total.push(0); }
      mode = 'duel';
      nextRound();
    }
    function nextRound() {
      D.round++; D.who = 0; D.times = [];
      D.pz = makePuzzle(D.seed + D.round * 104729, DUEL_SPEC[D.n]);
      readyFor();
    }
    function readyFor() {
      loadPuzzle(D.pz);
      var p = D.seats[D.who];
      overlay('<p class="fx-note">' + D.round + '/' + D.rounds + '판</p><div class="fx-who">' + ctx.avatar(p.avatar) + '</div><h2>' + esc(p.name) + ' 차례</h2><p>준비되면 시작을 누르세요. 시계가 바로 가요.</p>' +
        '<div class="fx-go-row"><button class="fx-btn" type="button" data-act="quit">그만하기</button><button class="fx-btn go" type="button" data-act="duel-play">시작</button></div>');
      body.querySelector('.fx-main').className = 'fx-main veil';
    }
    function duelDone(ms) {
      D.times[D.who] = ms;
      D.who++;
      if (D.who < D.seats.length) { later(readyFor, ms == null ? 300 : 900); if (ms != null) toast(secText(ms) + '!'); return; }
      /* 판 결과: 가장 빠른 사람 2개, 푼 사람 1개 */
      var bestMs = null, i;
      for (i = 0; i < D.times.length; i++) if (D.times[i] != null && (bestMs == null || D.times[i] < bestMs)) bestMs = D.times[i];
      var h = '<h2>' + D.round + '판 결과</h2><ol class="fx-res">';
      var order = D.seats.map(function (p, k) { return k; }).sort(function (a, b) { var x = D.times[a], y = D.times[b]; return (x == null ? 1e12 : x) - (y == null ? 1e12 : y); });
      for (i = 0; i < order.length; i++) {
        var k = order[i], t = D.times[k], g = t == null ? 0 : (t === bestMs ? 2 : 1);
        D.gems[k] += g; if (t != null) D.total[k] += t;
        h += '<li>' + ctx.avatar(D.seats[k].avatar, 'mini') + '<span>' + esc(D.seats[k].name) + '</span><small>' + (t == null ? '시간 초과' : secText(t)) + '</small><b>' + gemText(g) + '</b></li>';
      }
      h += '</ol>';
      if (D.round < D.rounds) {
        later(function () { overlay(h + '<div class="fx-go-row"><button class="fx-btn" type="button" data-act="quit">그만하기</button><button class="fx-btn go" type="button" data-act="duel-next">다음 판</button></div>'); }, 700);
      } else later(function () { duelEnd(h); }, 700);
    }
    function gemText(n) { var s = ''; for (var i = 0; i < n; i++) s += '💎'; return s || '-'; }
    function duelEnd(roundHTML) {
      var order = D.seats.map(function (p, k) { return k; }).sort(function (a, b) { return D.gems[b] - D.gems[a] || D.total[a] - D.total[b]; });
      var top = order[0], h = roundHTML + '<h2 class="fx-final">' + esc(D.seats[top].name) + ' 우승!</h2>' + (ctx.cheer ? ctx.cheer([D.seats[top]], D.seats) : '') + '<ol class="fx-res">';
      for (var i = 0; i < order.length; i++) {
        var k = order[i];
        h += '<li>' + ctx.avatar(D.seats[k].avatar, 'mini') + '<span>' + esc(D.seats[k].name) + '</span><small>모두 ' + secText(D.total[k]) + '</small><b>💎 ' + D.gems[k] + '</b></li>';
      }
      ctx.addStars('play', 1);
      overlay(h + '</ol><p class="fx-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' +
        '<div class="fx-go-row"><button class="fx-btn" type="button" data-act="menu">처음 화면</button><button class="fx-btn go" type="button" data-act="duel-go">한 번 더</button></div>');
    }

    /* ----- 누르기 ----- */
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-act],[data-pc],[data-pn],[data-seat],[data-rounds],[data-pcs],.fx-c');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.act === 'glass') return;
      if (d.act === 'lv-') { level = Math.max(1, level - 1); ctx.save('fit_level', level); return menu(); }
      if (d.act === 'lv+') { level = Math.min(best, level + 1); ctx.save('fit_level', level); return menu(); }
      if (d.act === 'solo') return soloStart();
      if (d.act === 'menu') { draft = null; return menu(); }
      if (d.act === 'duel') { draft = null; return duelSetup(); }
      if (d.pn) {
        var n = +d.pn, ppl = people();
        while (draft.seats.length > n) draft.seats.pop();
        while (draft.seats.length < n) {
          var add = null;
          for (var i = 0; i < ppl.length && !add; i++) { var used = false; for (var j = 0; j < draft.seats.length; j++) if (samePerson(draft.seats[j], ppl[i])) used = true; if (!used) add = ppl[i]; }
          draft.seats.push(add || ppl[0]);
        }
        return duelSetup();
      }
      if (d.seat) {
        var list = people(), s = +d.seat, at = 0;
        for (var q = 0; q < list.length; q++) if (samePerson(list[q], draft.seats[s])) at = q;
        draft.seats[s] = list[(at + 1) % list.length];
        return duelSetup();
      }
      if (d.rounds) { draft.rounds = +d.rounds; return duelSetup(); }
      if (d.pcs) { draft.n = +d.pcs; return duelSetup(); }
      if (d.act === 'duel-go') { if (!draft) draft = { seats: D.seats, rounds: D.rounds, n: D.n }; closeOverlay(); return duelBegin(); }
      if (d.act === 'duel-play') { closeOverlay(); body.querySelector('.fx-main').className = 'fx-main'; fit(); return startClock(); }
      if (d.act === 'duel-next') { closeOverlay(); return nextRound(); }
      if (d.act === 'next') { level++; ctx.save('fit_level', level); closeOverlay(); return soloStart(); }
      if (d.act === 'again') { closeOverlay(); return mode === 'solo' ? soloStart() : null; }
      if (d.act === 'quit') {
        if (mode === 'duel' && D && !confirm('대결을 그만할까요?')) return;
        D = null; draft = null; return menu();
      }
      if (!PZ || done) return;
      if (d.act === 'rot') return rotateSel(false);
      if (d.act === 'flip') return rotateSel(true);
      if (d.act === 'put') return put();
      if (d.act === 'hint') return showHint();
      if (d.act === 'clear') { for (var c = 0; c < P.length; c++) pickUp(c); sel = 0; ghost = null; return draw(); }
      if (d.pc != null) {
        var k = +d.pc;
        if (P[k].at) pickUp(k);
        sel = sel === k && !P[k].at ? null : k;
        ghost = sel != null && cur ? ghostAt(cur[0], cur[1]) : null;
        if (ghost && !ghost.ok) ghost = null;
        return draw();
      }
      if (b.classList.contains('fx-c')) {
        var idx = +d.i, x = idx % PZ.w, y = Math.floor(idx / PZ.w);
        if (occ[idx] >= 0 && !(ghost && ghost.ok && ghost.ids.indexOf(idx) >= 0)) {
          var who = occ[idx]; pickUp(who); sel = who; aim(x, y); return drawSide();
        }
        if (sel == null) { if (PZ.shape[idx]) toast('먼저 조각을 고르세요'); return; }
        if (ghost && ghost.ok && ghost.ids.indexOf(idx) >= 0) return put();
        aim(x, y);
      }
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'glass') { glass = e.target.checked; ctx.save('fit_glass', glass); }
    });
    on(host, 'mousemove', function (e) {
      if (!PZ || done || sel == null) return;
      var c = e.target.closest && e.target.closest('.fx-c');
      if (!c) return;
      var idx = +c.dataset.i, x = idx % PZ.w, y = Math.floor(idx / PZ.w);
      if (cur && cur[0] === x && cur[1] === y) return;
      aim(x, y);
    });
    on(document, 'keydown', function (e) {
      if (!PZ || done) return;
      if (e.key === 'r' || e.key === 'R') rotateSel(false);
      else if (e.key === 'f' || e.key === 'F') rotateSel(true);
    });
    if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(host); } else on(window, 'resize', fit);

    menu();
    return function () {
      clearAll(); if (toastT) clearTimeout(toastT);
      for (var i = 0; i < offs.length; i++) offs[i]();
      if (ro) ro.disconnect();
      host.innerHTML = '';
    };
  }

  return { mount: mount, _t: { makePuzzle: makePuzzle, solve: solve, specOf: specOf, SPECS: SPECS, SH: SH } };
})();
