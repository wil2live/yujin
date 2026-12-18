/* 여럿이 하는 놀이 공통 틀(2026-12-18) — 윷놀이 · 펭귄 얼음탑이 같이 씀(두 사람 판놀이는 duel.js).
   처음 화면(몇 명 · 자리 고르기 · 놀이별 고르기 · 이어 하기 · 함께하던 판), 옆 칸(사람들 · 차례 · 안내 · 단추), 끝 화면(순위 · 별),
   리모컨 · 자판(화살표 = 가장 가까운 단추, 확인 = 누르기), 함께하기(js/netplay.js)까지 여기서 함.
   놀이마다 S 만 넘김:
     id, title, titleHTML, lineup(html), rules[], min, max, defN, helpText, startText
     opts[{key, label, choices[{v, t}], def, show(n)}], note(n, o) → 사람 수 옆 설명
     newGame(seats, o) → G {seats, turn, over, moves, …} — turn 이 -1 이면 쉬는 때(판과 판 사이)
     color(i, n, o) → 자리 색, tag(i, n, o) → 자리 이름표(선택)
     board(A) → 왼쪽 판 html, layout(A) → 크기 맞추기, info(A, i) → 사람 줄 아래 html, score(A, i) → 사람 줄 오른쪽 글
     extra(A) → 차례 띠 아래 늘 보이는 html, say(A) · ctl(A) → 내 차례 안내 · 단추, step(A) → 이 기기가 둘 차례(사람 · 컴퓨터) 시작
     rest(A) → turn 이 -1 일 때 띄울 창 html, tap(A, 이름, 값) → data-g 단추를 누름(내 차례가 아닐 때도 불림 — A.me() 로 확인)
     result(G) → {win[자리], why, rows[{i, val, html}]}
     live: true → 차례 없이 동시에 하는 놀이(짝꿍 그림 찾기) — 차례 띠 · 다른 기기 초대 없음, data-g="sym" 은 손가락이 닿는 순간 눌림(여럿이 동시에), nText(k) → 몇 명 단추 글
   놀이가 받는 A: G · ui(화면 상태, 차례마다 비움) · help · ctx · np · me() · seat() · locals()(이 기기 사람 자리들) ·
     draw() · later(fn, ms) · commit(알림) = 저장 · begin() = 다음 차례 · finish() · toast() · focus(선택자들) · esc · face · $ */
window.PG_PARTY = function (host, ctx, S) {
  var CPU = { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)' };
  var ID = S.id, G = null, timers = [], offs = [], ro = null;
  var help = ctx.load(ID + '_help', true), setup = ctx.load(ID + '_setup', null), opt = {};
  (S.opts || []).forEach(function (o) { opt[o.key] = setup && setup.o && setup.o[o.key] != null ? setup.o[o.key] : o.def; });

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
  function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
  function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save(ID + '_game', G && !G.over ? G : null); }
  function optsFor(n) { var o = {}; (S.opts || []).forEach(function (x) { o[x.key] = !x.show || x.show(n) ? opt[x.key] : x.off; }); return o; }

  host.innerHTML = '<div class="pty pty-' + ID + ' board"><div class="pty-body"></div><div class="pty-toast" hidden></div></div>';
  var body = host.querySelector('.pty-body'), toastEl = host.querySelector('.pty-toast'), toastT = null;
  function $(q) { return body.querySelector(q); }
  function toast(msg, ms) {
    toastEl.innerHTML = msg; toastEl.hidden = false;
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1700);
  }

  var np = PG_NETPLAY(ctx, {
    game: ID, title: S.title, startText: S.startText || '시작하기', el: body, box: host.firstChild, toast: toast,
    face: face,
    newGame: function (seats) { return S.newGame(seats, optsFor(seats.length)); }, cur: function (g) { return g.turn; }, turnKey: function (g) { return (g.moves || 0) + ':' + g.turn; },
    state: function () { return G; },
    onGame: function (g, fresh) {
      clearTimers(); closeOver();
      if (fresh || !G) startGame(g, true); else { G = g; if (!G.over) begin(); }
      if (G.over) finish(true);
    },
    onLobby: function () { clearTimers(); G = null; },
    onExit: function () { showSetup(); }
  });
  function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="pty-bot">' + (p.lv === 'easy' ? '🙂' : '🤖') + '</span>'; }
  function closeOver() { var ov = $('.pty-over'); if (ov) ov.parentNode.removeChild(ov); }

  /* ---------- 처음 화면 ---------- */
  function seatOptions() {
    var list = ctx.people().map(function (p) { return { kind: 'p', id: p.id, name: p.name, avatar: p.avatar }; }).concat(S.live ? [] : np.options());
    list.push({ kind: 'cpu', lv: 'easy', name: CPU.easy }, { kind: 'cpu', lv: 'normal', name: CPU.normal });
    return list;
  }
  function sameSeat(a, b) { return a.kind === b.kind && (a.kind === 'p' ? a.id === b.id : a.kind === 'r' ? a.uid === b.uid : a.lv === b.lv); }
  function freshSeats(n, old) {
    var opts = seatOptions(), out = [], me = null, i;
    opts.forEach(function (o) { if (o.kind === 'p' && o.id === ctx.me) me = o; });
    for (i = 0; i < n; i++) {
      var keep = null;
      if (old && old[i]) for (var j = 0; j < opts.length; j++) if (sameSeat(opts[j], old[i])) keep = opts[j];
      out.push(keep || (i === 0 ? me || opts[0] : opts[opts.length - 2]));
    }
    return out;
  }
  var draft = setup && setup.seats ? freshSeats(Math.max(S.min, Math.min(S.max, setup.seats.length)), setup.seats) : freshSeats(S.defN || S.min);
  var pickOpen = null, focusQ = null;

  function showSetup() {
    clearTimers(); G = null;
    var saved = ctx.load(ID + '_game', null), n = draft.length, o = optsFor(n), opts = seatOptions(), i, k;
    var h = '<div class="pty-setup"><h1>' + S.titleHTML + '</h1>' + S.lineup + '<ol class="pty-rules">' + S.rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>' +
      '<div class="pty-row"><span class="pty-lbl">몇 명?</span>';
    for (k = S.min; k <= S.max; k++) h += '<button class="pty-opt' + (n === k ? ' on' : '') + '" type="button" data-n="' + k + '">' + (S.nText ? S.nText(k) : k + '명') + '</button>';
    h += (S.note ? '<span class="pty-note">' + S.note(n, o) + '</span>' : '') + '</div>';
    (S.opts || []).forEach(function (x, xi) {
      if (x.show && !x.show(n)) return;
      h += '<div class="pty-row"><span class="pty-lbl">' + x.label + '</span>' + x.choices.map(function (c, ci) {
        return '<button class="pty-opt' + (opt[x.key] === c.v ? ' on' : '') + '" type="button" data-o="' + xi + ',' + ci + '">' + c.t + '</button>';
      }).join('') + '</div>';
    });
    h += '<div class="pty-seats">';
    for (i = 0; i < n; i++) {
      var open = pickOpen === i, tag = S.tag ? S.tag(i, n, o) : '';
      h += '<div class="pty-seat' + (open ? ' open' : '') + '"><span class="pty-no" style="background:' + S.color(i, n, o) + '">' + (tag || i + 1) + '</span>' +
        '<div class="pty-seat-w"><button class="pty-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(draft[i].name) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
      if (open) {
        h += '<div class="pty-pick" role="listbox">' + opts.map(function (p, j) {
          var cur = sameSeat(p, draft[i]), other = -1;
          if (p.kind !== 'cpu') for (var m = 0; m < n; m++) if (m !== i && sameSeat(p, draft[m])) other = m;
          return '<button class="pty-pick-o' + (cur ? ' on' : '') + '" type="button" role="option" aria-selected="' + cur + '" data-sp="' + i + ',' + j + '">' + face(p) +
            '<span>' + esc(p.name) + (p.tag ? ' <small>' + p.tag + '</small>' : '') + '</span>' + (cur ? '<i>✓</i>' : other >= 0 ? '<i>' + (other + 1) + '번 자리와 바꿈</i>' : '') + '</button>';
        }).join('') + '</div>';
      }
      h += '</div></div>';
    }
    h += '</div><div class="pty-go-row">' + (saved && saved.seats ? '<button class="pty-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') + np.rejoinBtn('pty-btn') +
      '<button class="pty-btn go" type="button" data-act="start">' + (np.hasRemote(draft) ? '초대하고 대기실로 ▶' : S.startText || '시작하기') + '</button></div>' +
      (np.hasRemote(draft) ? '<p class="pgn-note">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 모두 들어오면 시작해요.</p>' : '') + '</div>';
    body.className = 'pty-body at-setup';
    var top = body.scrollTop;
    body.innerHTML = h; body.scrollTop = top;
    var b = pickOpen != null ? $('.pty-pick-o.on') || $('.pty-pick-o') : focusQ ? $(focusQ) : $('.pty-btn.go');
    focusQ = null;
    if (b) b.focus();
  }

  /* ---------- 놀이 화면 ---------- */
  var A = {
    G: null, ui: {}, help: help, ctx: ctx, np: np, esc: esc, face: face, later: later, toast: toast, $: $,
    seat: function () { return G && G.turn >= 0 ? G.seats[G.turn] : null; },
    me: function () { var s = A.seat(); return !!s && !G.over && s.kind === 'p' && np.mine(s) && !A.ui.busy; },
    locals: function () { var r = []; G.seats.forEach(function (s, i) { if (s.kind === 'p' && np.mine(s)) r.push(i); }); return r; },
    draw: function () { draw(); }, begin: function () { begin(); }, finish: function () { finish(); },
    commit: function (msg) { G.moves = (G.moves || 0) + 1; if (msg) np.note(G, msg); saveGame(); },
    /* 초점이 놀이 안 단추에 없을 때만 옮김 */
    focus: function (list) { if (body.contains(document.activeElement)) return; for (var i = 0; i < list.length; i++) { var e = $(list[i]); if (e && !e.disabled) { e.focus(); return; } } }
  };
  function startGame(g, fromNet) {
    G = g;
    body.className = 'pty-body at-game';
    body.innerHTML = '<div class="pty-left"></div><div class="pty-side"></div>';
    if (ro) ro.disconnect();
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (G) layout(); }); ro.observe($('.pty-left')); }
    if (!fromNet) saveGame();
    if (!G.over) begin(); else { A.G = G; A.ui = {}; draw(); }
  }
  function layout() { A.G = G; if (S.layout && $('.pty-left')) S.layout(A); }
  function side() {
    var s = A.seat(), o = G.o || {}, n = G.seats.length, h = '<div class="pty-players">';
    if (ctx.turn && s && !G.over) ctx.turn(S.live ? G.seats.filter(function (p) { return p.kind === 'p'; })[0] || s : s);
    G.seats.forEach(function (p, i) {
      var now = !S.live && i === G.turn && !G.over, rest = S.resting && S.resting(G, i) && !G.over;
      h += '<div class="pty-pl' + (now ? ' now' : '') + (rest ? ' rest' : '') + '"><div class="pty-pl-h"><span class="pty-no" style="background:' + S.color(i, n, o) + '">' + (S.tag && S.tag(i, n, o) || i + 1) + '</span>' +
        face(p) + '<span class="pty-pl-n">' + esc(p.name) + '</span>' + (now ? '<span class="pty-pl-t">차례</span>' : '') + '<span class="pty-pl-s">' + S.score(A, i) + '</span></div>' + S.info(A, i) + '</div>';
    });
    h += '</div>';
    if (G.over) h += '<div class="pty-turn done">끝났어요</div><div class="pty-go-row">' + againBtns() + '</div>';
    else if (S.live) h += S.extra(A);
    else if (s) {
      h += '<div class="pty-turn" style="background:' + S.color(G.turn, n, o) + '">' + esc(s.name) + (s.kind === 'cpu' ? ' 생각 중…' : ' 차례') + '</div>' + (S.extra ? S.extra(A) : '');
      if (s.kind === 'p' && np.mine(s)) h += '<div class="pty-say">' + S.say(A) + '</div><div class="pty-ctl">' + (S.ctl ? S.ctl(A) : '') + '</div>';
      else if (np.active() && !np.mine(s)) h += '<p class="pgn-wait">' + np.waitText(G) + '</p>';
    }
    if (!G.over) h += '<div class="pty-sys"><label class="pty-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> ' + S.helpText + '</label>' +
      '<button class="pty-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>';
    $('.pty-side').innerHTML = h + np.tag();
  }
  function againBtns() {
    return '<button class="pty-btn" type="button" data-act="setup">처음 화면</button>' + (!np.active() || np.host() ? '<button class="pty-btn go" type="button" data-act="again">한 판 더</button>' : '');
  }
  function keyOf(a) {
    if (!a || !a.getAttribute || !body.contains(a)) return null;
    var g = a.getAttribute('data-g'), c = a.getAttribute('data-act');
    return g ? '[data-g="' + g + '"][data-v="' + a.getAttribute('data-v') + '"]' : c ? '[data-act="' + c + '"]' : null;
  }
  function draw() {
    if (!G || !$('.pty-left')) return;
    A.G = G; A.help = help;
    var key = keyOf(document.activeElement), top = $('.pty-side').scrollTop;
    $('.pty-left').innerHTML = S.board(A); side(); layout();
    $('.pty-side').scrollTop = top;
    if (key) { var el = $(key); if (el && !el.disabled) el.focus(); }
  }
  function begin() {
    A.G = G; A.ui = {}; closeOver(); draw();
    if (G.over) return finish();
    if (G.turn < 0) {
      overlay(S.rest(A) + '<div class="pty-go-row">' + (!np.active() || np.host() ? '<button class="pty-btn go" type="button" data-g="next" data-v="">다음 판 ▶</button>' : '<p class="pgn-wait">방장이 다음 판을 시작하기를 기다려요…</p>') + '</div>');
      if (!np.active() && !A.locals().length) later(function () { S.tap(A, 'next', ''); }, 2600);
      return;
    }
    if (np.mine(A.seat())) S.step(A);
  }
  function overlay(h) {
    toastEl.hidden = true;      /* 알림이 창 제목을 가리지 않게 */
    var ov = document.createElement('div'); ov.className = 'pty-over'; ov.innerHTML = '<div class="pty-over-b">' + h + '</div>';
    body.appendChild(ov);
    var b = ov.querySelector('.go'); if (b) b.focus();
  }
  function finish(remote) {
    clearTimers(); closeOver();
    G.over = true; A.ui = {};
    var R = S.result(G), star = false, mineHere = A.locals.call(A).length > 0;
    if (np.active()) { if (!remote) saveGame(); if (mineHere && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
    else { if (mineHere && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; } ctx.save(ID + '_game', null); }
    draw();
    var n = G.seats.length, o = G.o || {};
    overlay('<h2>' + R.title + '</h2>' + (ctx.cheer ? ctx.cheer(R.win.map(function (k) { return G.seats[k]; }), G.seats) : '') + '<p class="pty-why">' + R.why + '</p><ol>' +
      R.rows.map(function (r) {
        return '<li><div class="pty-pl-h"><span class="pty-no" style="background:' + S.color(r.i, n, o) + '">' + r.rank + '등</span>' + face(G.seats[r.i]) + '<span class="pty-pl-n">' + esc(G.seats[r.i].name) + '</span><b>' + r.val + '</b></div></li>';
      }).join('') + '</ol>' + (star ? '<p class="pty-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
      '<div class="pty-go-row"><button class="pty-btn" type="button" data-act="look">판 보기</button>' + againBtns() + '</div>');
  }

  /* ---------- 누르기 ---------- */
  on(host, 'click', function (e) {
    var b = e.target.closest('[data-n],[data-o],[data-seat],[data-sp],[data-act],[data-g]');
    if (!G && pickOpen != null && !e.target.closest('.pty-seat.open')) {
      var was = pickOpen; pickOpen = null;
      if (!b) { focusQ = '[data-seat="' + was + '"]'; return showSetup(); }
    }
    if (!b || b.disabled) return;
    var d = b.dataset;
    if (d.n) { draft = freshSeats(+d.n, draft); focusQ = '[data-n="' + d.n + '"]'; return showSetup(); }
    if (d.o) { var x = d.o.split(','), so = S.opts[+x[0]]; opt[so.key] = so.choices[+x[1]].v; focusQ = '[data-o="' + d.o + '"]'; return showSetup(); }
    if (d.seat) { var si = +d.seat; if (pickOpen === si) { pickOpen = null; focusQ = '[data-seat="' + si + '"]'; } else pickOpen = si; return showSetup(); }
    if (d.sp) {
      var pk = d.sp.split(','), pi = +pk[0], p = seatOptions()[+pk[1]];
      if (!p) return showSetup();
      if (p.kind !== 'cpu') for (var m = 0; m < draft.length; m++) if (m !== pi && sameSeat(p, draft[m])) draft[m] = draft[pi];
      draft[pi] = p; pickOpen = null; focusQ = '[data-seat="' + pi + '"]';
      return showSetup();
    }
    if (d.act === 'again' && np.active()) { if (np.host()) np.again(); return; }
    if (d.act === 'start') {
      ctx.save(ID + '_setup', { seats: draft, o: opt });
      if (np.hasRemote(draft)) return np.start(draft);
    }
    if (d.act === 'start' || d.act === 'again') {
      var seats = d.act === 'again' && G ? G.seats : draft, o = d.act === 'again' && G ? G.o : optsFor(seats.length);
      return startGame(S.newGame(seats.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; }), o));
    }
    if (d.act === 'resume') { var sv = ctx.load(ID + '_game', null); if (sv) startGame(sv); return; }
    if (d.act === 'setup') {
      if (np.active()) { np.leave(G); return; }
      if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
      return showSetup();
    }
    if (d.act === 'look') return closeOver();
    if (S.live && d.g === 'sym' && e.detail) return;      /* 손가락 · 마우스는 아래 pointerdown 에서 이미 처리(자판 · 리모컨 확인은 detail 0) */
    if (d.g && G && !G.over) { A.G = G; S.tap(A, d.g, d.v); }
  });
  if (S.live) on(host, 'pointerdown', function (e) {
    var b = e.target.closest('[data-g="sym"]');
    if (b && !b.disabled && G && !G.over) { A.G = G; S.tap(A, 'sym', b.dataset.v); }
  });
  on(host, 'change', function (e) {
    if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save(ID + '_help', help); draw(); }
  });
  /* 리모컨 · 자판: 화살표 쪽으로 가장 가까운 단추(창이 떠 있으면 창 안에서만), 확인 = 누르기 */
  on(document, 'keydown', function (e) {
    if (e.key === 'Escape' && !G && pickOpen != null) { e.preventDefault(); focusQ = '[data-seat="' + pickOpen + '"]'; pickOpen = null; return showSetup(); }
    var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!dir) return;
    var a = document.activeElement;
    if (a && a !== document.body && !body.contains(a)) return;
    var root = $('.pty-over') || (!G && $('.pty-pick')) || body;
    var list = [].slice.call(root.querySelectorAll('button:not([disabled]),input')).filter(function (b) { return b.offsetWidth > 0; });
    if (!list.length) return;
    e.preventDefault();
    if (list.indexOf(a) < 0) return list[0].focus();
    var r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, best = null, bd = 1e9;
    list.forEach(function (b) {
      if (b === a) return;
      var q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - x, dy = q.top + q.height / 2 - y;
      var f = dx * dir[0] + dy * dir[1], s = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
      if (f > 4 && f + s * 2 < bd) { bd = f + s * 2; best = b; }
    });
    if (best) best.focus();
  });
  if (!window.ResizeObserver) on(window, 'resize', function () { if (G) layout(); });

  var meOpt = null; seatOptions().forEach(function (o) { if (o.kind === 'p' && o.id === ctx.me) meOpt = o; });
  if (!np.boot(meOpt || seatOptions()[0])) showSetup();
  return function () {
    var wasNet = np.active();
    np.destroy(); clearTimers(); if (toastT) clearTimeout(toastT); if (ro) ro.disconnect();
    if (G && !G.over && !wasNet) saveGame();
    offs.forEach(function (f) { f(); });
    G = null; host.innerHTML = '';
  };
};
