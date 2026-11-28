/* 두 사람 판놀이 공통 틀(2026-11-28) — 오목 · 바둑 · 장기가 같이 씀.
   처음 화면(자리 고르기 · 판 고르기 · 이어 하기 · 함께하던 판), 옆 칸(두 사람 · 차례 · 무르기 · 쉬기 · 판 돌리기),
   끝 화면(별), 컴퓨터 차례, 리모컨 · 자판(화살표 · 확인 · Esc), 함께하기(js/netplay.js)까지 여기서 함.
   놀이마다 규칙 S 만 넘김:
     id, title, titleHTML, lineup, rules[], side[{name, short, icon}], opts[{key, label, choices[{v, t}], def}]
     init(o) → s, turn(s) → 0|1, apply(s, m) → {s, msg, cap}, end(s, G) → null | {win: 0|1|null, why}
     mode 'place'(누르면 놓기: can(s, q) → true | 안 되는 까닭) | 'move'(말 고르고 옮기기: own(s, q), targets(s, q) → [m])
     cpu(s, lv, G) → m, render(s, ui) → svg 속, view(s) → [w, h], grid(s) → {cols, rows}, card(s, i, G) → html,
     say(s, ui) → 안내, pass(쉬기 단추), passMsg, flip(판 돌리기), first(s) → 처음 커서 칸, cpuName{} */
window.PG_DUEL = function (host, ctx, S) {
  var CPU = S.cpuName || { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)', hard: '컴퓨터(어려움)' };
  var BOT = { easy: '🙂', normal: '🤖', hard: '🦉' };
  var ID = S.id, G = null, timers = [], offs = [], ro = null, sel = null, tg = null, cur = null, cpuShow = null, busy = false;
  var help = ctx.load(ID + '_help', true), setup = ctx.load(ID + '_setup', null), localFlip = false, netRot = false;
  var opt = {};
  (S.opts || []).forEach(function (o) { opt[o.key] = setup && setup.o && setup.o[o.key] != null ? setup.o[o.key] : o.def; });

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function iga(n) { var c = String(n).charCodeAt(String(n).length - 1); return n + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : c >= 0xAC00 && c <= 0xD7A3 ? '가' : '이(가)'); }
  function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; busy = false; }
  function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
  function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save(ID + '_game', G && !G.over ? G : null); }

  host.innerHTML = '<div class="du du-' + ID + '"><div class="du-body" id="duBody"></div><div class="du-toast" id="duToast" hidden></div></div>';
  var box = host.firstChild, body = host.querySelector('#duBody'), toastEl = host.querySelector('#duToast'), toastT = null;
  function toast(msg, ms) {
    toastEl.innerHTML = msg; toastEl.hidden = false;
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1800);
  }
  var beepAc = null;
  function beep(hi) {
    try {
      beepAc = beepAc || new (window.AudioContext || window.webkitAudioContext)();
      var o = beepAc.createOscillator(), g = beepAc.createGain(), t = beepAc.currentTime;
      o.type = 'triangle'; o.frequency.value = hi ? 880 : 520;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.15, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
      o.connect(g); g.connect(beepAc.destination); o.start(t); o.stop(t + .14);
    } catch (e) {}
  }

  function newGame(seats, o) {
    var oo = o || opt, s = S.init(oo);
    return { seats: seats.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; return c; }), o: oo, s: s, moves: 0, hist: [], last: null, over: false, result: null, starGiven: false };
  }
  var np = PG_NETPLAY(ctx, {
    game: ID, title: S.title, startText: '시작하기', el: body, box: box, toast: toast,
    face: function (p) { return face(p); }, label: function (i) { return S.side[i].icon + '<br>' + S.side[i].name; },
    newGame: function (seats) { return newGame(seats, G ? G.o : opt); }, cur: function (g) { return S.turn(g.s); }, turnKey: function (g) { return g.moves; },
    state: function () { return G; },
    onGame: function (g, fresh) {
      clearTimers(); closeOver();
      if (fresh || !G) startGame(g, true);
      else { G = g; sel = null; tg = null; cpuShow = null; }
      if (G.over) return finish(G.result, true);
      if (!fresh) beginTurn();
    },
    onLobby: function () { clearTimers(); G = null; sel = null; },
    onExit: function () { showSetup(); }
  });

  /* ----- 자리 고르기 ----- */
  function seatOptions() {
    var list = [], ppl = ctx.people();
    for (var i = 0; i < ppl.length; i++) list.push({ kind: 'p', id: ppl[i].id, name: ppl[i].name, avatar: ppl[i].avatar });
    np.options().forEach(function (o) { list.push(o); });
    ['easy', 'normal', 'hard'].forEach(function (lv) { list.push({ kind: 'cpu', lv: lv, name: CPU[lv] }); });
    return list;
  }
  function sameSeat(a, b) { return a.kind === b.kind && (a.kind === 'p' ? a.id === b.id : a.kind === 'r' ? a.uid === b.uid : a.lv === b.lv); }
  function freshSeats(old) {
    var opts = seatOptions(), out = [], me = null, easy = null, i;
    for (i = 0; i < opts.length; i++) { if (opts[i].kind === 'p' && opts[i].id === ctx.me) me = opts[i]; if (opts[i].kind === 'cpu' && opts[i].lv === 'easy') easy = opts[i]; }
    for (i = 0; i < 2; i++) {
      var keep = null;
      if (old && old[i]) for (var j = 0; j < opts.length; j++) if (sameSeat(opts[j], old[i])) keep = opts[j];
      out.push(keep || (i === 0 ? me || opts[0] : easy));
    }
    return out;
  }
  var draft = freshSeats(setup && setup.seats), pickOpen = null, focusSeat = null;
  function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="du-bot">' + BOT[p.lv] + '</span>'; }

  function showSetup() {
    clearTimers(); G = null; sel = null; tg = null; cpuShow = null; closeOver();
    if (ro) { ro.disconnect(); ro = null; }
    var saved = ctx.load(ID + '_game', null), i;
    var h = '<div class="du-setup"><h1>' + (S.titleHTML || esc(S.title)) + '</h1>' + (S.lineup ? '<div class="du-lineup">' + S.lineup + '</div>' : '') +
      '<ol class="du-rules">' + S.rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>';
    (S.opts || []).forEach(function (o) {
      h += '<div class="du-row"><span class="du-lbl">' + o.label + '</span>';
      o.choices.forEach(function (c) { h += '<button class="du-opt' + (opt[o.key] === c.v ? ' on' : '') + '" type="button" data-opt="' + o.key + '" data-v="' + c.v + '">' + c.t + '</button>'; });
      h += '</div>';
    });
    h += '<div class="du-seats">';
    for (i = 0; i < 2; i++) {
      var open = pickOpen === i;
      h += '<div class="du-seat' + (open ? ' open' : '') + '"><span class="du-col">' + S.side[i].icon + '<em>' + S.side[i].name + (i ? '' : '<small>먼저</small>') + '</em></span>' +
        '<div class="du-seat-w"><button class="du-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(draft[i].name) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
      if (open) {
        var opts = seatOptions();
        h += '<div class="du-who" role="listbox">';
        for (var j = 0; j < opts.length; j++) {
          var on1 = sameSeat(opts[j], draft[i]), oth = opts[j].kind !== 'cpu' && sameSeat(opts[j], draft[1 - i]);
          h += '<button class="du-who-o' + (on1 ? ' on' : '') + '" type="button" role="option" aria-selected="' + on1 + '" data-sp="' + i + ',' + j + '">' +
            face(opts[j]) + '<span>' + esc(opts[j].name) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' + (on1 ? '<i>✓</i>' : oth ? '<i>' + S.side[1 - i].name + '과 바꿈</i>' : '') + '</button>';
        }
        h += '</div>';
      }
      h += '</div></div>';
    }
    var remote = np.hasRemote(draft);
    h += '</div><div class="du-go-row"><button class="du-btn" type="button" data-act="swapc">⇅ ' + S.side[0].short + ' · ' + S.side[1].short + ' 바꾸기</button><span class="du-sp"></span>' +
      (saved && saved.seats && !remote ? '<button class="du-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') + np.rejoinBtn('du-btn') +
      '<button class="du-btn go" type="button" data-act="start">' + (remote ? '초대하고 대기실로 ▶' : '시작하기') + '</button></div>' +
      (remote ? '<p class="du-why">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 들어오면 시작해요.</p>' : '') + '</div>';
    body.className = 'du-body at-setup';
    body.innerHTML = h;
    var b = pickOpen != null ? body.querySelector('.du-who-o.on') || body.querySelector('.du-who-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.du-btn.go');
    focusSeat = null;
    if (b) b.focus();
  }

  /* ----- 놀이 화면 ----- */
  function turn() { return S.turn(G.s); }
  function seat() { return G.seats[turn()]; }
  function humanTurn() { return G && !G.over && !busy && seat().kind === 'p' && np.mine(seat()); }
  function flipped() {
    if (!S.flip) return false;
    if (np.active()) { var me1 = G.seats[1].ctrl === ctx.uid && G.seats[0].ctrl !== ctx.uid; return me1 !== netRot; }
    return localFlip;
  }
  function startGame(g, fromNet) {
    clearTimers(); closeOver();
    G = g; sel = null; tg = null; cpuShow = null; cur = null;
    var v = S.view(G.s);
    body.className = 'du-body at-game';
    body.innerHTML = '<div class="du-left" id="duLeft"><svg class="du-board" id="duBoard" tabindex="0" aria-label="' + esc(S.title) + ' 판" viewBox="0 0 ' + v[0] + ' ' + v[1] + '"></svg></div><div class="du-side" id="duSide"></div>';
    if (ro) ro.disconnect();
    if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(body.querySelector('#duLeft')); }
    fit();
    if (!fromNet) saveGame();
    beginTurn();
  }
  function fit() {
    var left = body.querySelector('#duLeft'), svg = body.querySelector('#duBoard');
    if (!left || !svg || !G) return;
    var v = S.view(G.s), k = Math.min(left.clientWidth / v[0], left.clientHeight / v[1]);
    if (!(k > 0)) return;
    svg.setAttribute('width', Math.floor(v[0] * k));
    svg.setAttribute('height', Math.floor(v[1] * k));
  }
  function ui() { return { sel: sel, tg: tg, cur: cur, last: cpuShow || G.last, help: help, flip: flipped(), mine: humanTurn(), over: G.over }; }
  function drawBoard() { var svg = body.querySelector('#duBoard'); if (svg && G) svg.innerHTML = S.render(G.s, ui()); }
  function playerCard(i) {
    var p = G.seats[i], now = !G.over && turn() === i;
    return '<div class="du-pl' + (now ? ' now' : '') + '"><div class="du-pl-h">' + S.side[i].icon + face(p) + '<span class="du-pl-n">' + esc(p.name) + '</span>' +
      (now ? '<span class="du-pl-t">차례</span>' : '') + '</div><div class="du-pl-m">' + (S.card ? S.card(G.s, i, G) : '') + '</div></div>';
  }
  function drawSide() {
    var side = body.querySelector('#duSide');
    if (!G || !side) return;
    var t = turn(), sp = seat(), top = flipped() ? 0 : 1, h = '<div class="du-players">' + playerCard(top) + playerCard(1 - top) + '</div>';
    if (G.over) {
      h += '<div class="du-turn done">끝났어요</div><div class="du-ctl"><button class="du-btn" type="button" data-act="setup">처음 화면</button>' +
        (!np.active() || np.host() ? '<button class="du-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
    } else {
      var away = np.active() && !np.mine(sp), warn = S.warn ? S.warn(G.s) : '';
      h += '<div class="du-turn s' + t + (warn ? ' warn' : '') + '">' + (warn ? warn + ' ' : '') + esc(sp.name) + (sp.kind === 'cpu' ? ' 생각 중…' : away ? ' 차례 — 기다려요' : ' 차례') + '<small>' + S.side[t].name + '</small></div>';
      h += '<div class="du-say">' + (away ? (G.lastMsg ? '방금: ' + G.lastMsg : '상대가 두면 여기에 바로 보여요.') : humanTurn() ? S.say(G.s, ui()) : '') + '</div>';
      h += '<div class="du-ctl">' + (S.pass ? '<button class="du-btn" type="button" data-act="pass"' + (humanTurn() ? '' : ' disabled') + '>' + (S.passLabel || '쉬기(한 수 넘김)') + '</button>' : '') +
        (np.active() ? '' : '<button class="du-btn" type="button" data-act="undo"' + (canUndo() ? '' : ' disabled') + '>↶ 무르기</button>') +
        (S.flip ? '<button class="du-btn" type="button" data-act="rot">⟲ 판 돌리기</button>' : '') + '</div>';
    }
    h += '<div class="du-sys"><label class="du-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> ' + (S.helpLabel || '도움 표시') + '</label>' +
      '<button class="du-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>' + np.tag();
    var a = document.activeElement, key = a && side.contains(a) ? a.getAttribute('data-act') : null;
    side.innerHTML = h;
    if (key) { var f = side.querySelector('[data-act="' + key + '"]'); if (f && !f.disabled) f.focus(); }
  }
  function draw() { drawBoard(); drawSide(); }
  function canUndo() {
    if (!G || G.over || !humanTurn() || !G.hist.length || np.active()) return false;
    for (var i = G.hist.length - 1; i >= 0; i--) if (G.seats[S.turn(G.hist[i].s)].kind === 'p') return true;
    return false;
  }
  function undo() {
    if (!canUndo()) return;
    do { var e = G.hist.pop(); G.s = e.s; G.last = e.last; G.moves--; } while (G.hist.length && G.seats[S.turn(G.s)].kind !== 'p');
    sel = null; tg = null;
    saveGame(); toast('한 수 물렀어요'); draw();
  }
  function commit(m) {
    var who = seat(), r = S.apply(G.s, m);
    if (!r) return;
    if (!np.active()) { G.hist.push({ s: G.s, last: G.last }); if (G.hist.length > 120) G.hist.shift(); }   /* 무르기용(함께하는 판은 무르기 없음 · 저장 크기 줄임) */
    G.s = r.s; G.last = r.last || m; G.moves++;
    sel = null; tg = null; cpuShow = null;
    beep(!!r.cap);
    if (r.msg) toast(esc(who.name) + ' · ' + r.msg, 1700);
    var v = S.end(G.s, G);
    if (np.active()) {
      np.note(G, esc(who.name) + (r.note ? ': ' + r.note : ''));
      if (v) { G.over = true; G.result = v; saveGame(); return finish(v, true); }
    }
    saveGame();
    if (v) return finish(v);
    beginTurn();
  }
  function beginTurn() {
    if (!G || G.over) return;
    busy = false;
    var p = seat();
    if (p.kind === 'cpu' && np.mine(p)) {
      busy = true; draw();
      later(function () {
        var t0 = Date.now(), m = S.cpu(G.s, p.lv, G);
        if (!m) { busy = false; return finish(S.end(G.s, G) || { win: 1 - turn(), why: '둘 곳이 없어요.' }); }
        cpuShow = m.show || m; drawBoard();
        later(function () { busy = false; commit(m); }, Math.max(250, 650 - (Date.now() - t0)));
      }, 400);
      return;
    }
    draw();
    if (humanTurn() && document.activeElement === document.body) { var svg = body.querySelector('#duBoard'); if (svg) svg.focus(); }
  }
  function closeOver() { var ov = body.querySelector('.du-over'); if (ov) ov.parentNode.removeChild(ov); }
  function finish(v, remote) {
    G.over = true; G.result = v; sel = null; tg = null; cpuShow = null; busy = false; closeOver();
    var star = false, hasHuman = (G.seats[0].kind === 'p' && np.mine(G.seats[0])) || (G.seats[1].kind === 'p' && np.mine(G.seats[1]));
    if (np.active()) { if (!remote) saveGame(); if (hasHuman && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
    else { if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; } ctx.save(ID + '_game', null); }
    draw();
    var title = v.win != null ? esc(G.seats[v.win].name) + ' 승리!' : '비겼어요!';
    var h = '<div class="du-over"><div class="du-over-b"><h2>' + title + '</h2>' + (v.win != null ? '<div class="du-winp">' + S.side[v.win].icon + face(G.seats[v.win]) + '</div>' : '') +
      '<p class="du-why">' + v.why + '</p>' + (star ? '<p class="du-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
      (np.active() && !np.host() ? '<p class="du-why">방장이 [한 판 더]를 누르면 바로 시작해요</p>' : '') +
      '<div class="du-ctl"><button class="du-btn" type="button" data-act="look">판 보기</button><button class="du-btn" type="button" data-act="setup">처음 화면</button>' +
      (!np.active() || np.host() ? '<button class="du-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
    var ov = document.createElement('div'); ov.innerHTML = h; body.appendChild(ov.firstChild);
    var gb = body.querySelector('.du-over .go') || body.querySelector('.du-over .du-btn'); if (gb) gb.focus();
  }

  /* 칸 누르기 */
  function tap(q) {
    if (!humanTurn()) { if (G && !G.over && np.active() && !np.mine(seat())) toast('상대 차례예요. 기다려요'); return; }
    cur = q;
    if (S.mode === 'place') {
      var ok = S.can(G.s, q);
      if (ok === true) return commit({ q: q });
      toast(ok || '거기에는 놓을 수 없어요');
      return drawBoard();
    }
    if (sel != null && tg) for (var i = 0; i < tg.length; i++) if (tg[i].to === q) return commit(tg[i]);
    if (S.own(G.s, q)) {
      if (sel === q) { sel = null; tg = null; } else { sel = q; tg = S.targets(G.s, q); }
      return draw();
    }
    if (sel != null) toast(S.noMove ? S.noMove(G.s, q) : '거기로는 갈 수 없어요');
    else toast(S.pickFirst || '먼저 움직일 말을 누르세요');
  }

  /* ----- 누르기 ----- */
  on(host, 'click', function (e) {
    var b = e.target.closest('[data-seat],[data-sp],[data-act],[data-opt],[data-q]');
    if (!G && pickOpen != null && !e.target.closest('.du-seat.open')) {
      var was = pickOpen; pickOpen = null;
      if (!b) { focusSeat = was; return showSetup(); }
    }
    if (!b || b.disabled) return;
    var d = b.dataset || {};
    if (d.opt) { var o0 = null; (S.opts || []).forEach(function (o) { if (o.key === d.opt) o0 = o; }); o0.choices.forEach(function (c) { if (String(c.v) === d.v) opt[d.opt] = c.v; }); return showSetup(); }
    if (d.seat) {
      var si = +d.seat;
      if (pickOpen === si) { pickOpen = null; focusSeat = si; } else pickOpen = si;
      return showSetup();
    }
    if (d.sp) {
      var pk = d.sp.split(','), pi = +pk[0], op = seatOptions()[+pk[1]];
      if (op.kind !== 'cpu' && sameSeat(op, draft[1 - pi])) draft[1 - pi] = draft[pi];
      draft[pi] = op; pickOpen = null; focusSeat = pi;
      return showSetup();
    }
    if (d.act === 'swapc') { draft = [draft[1], draft[0]]; pickOpen = null; return showSetup(); }
    if (d.act === 'again' && np.active()) { if (np.host()) np.again(); return; }
    if (d.act === 'start') {
      ctx.save(ID + '_setup', { seats: draft.map(function (s) { return s.kind === 'r' ? null : s; }), o: opt });
      if (np.hasRemote(draft)) return np.start(draft);
      return startGame(newGame(draft.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; })));
    }
    if (d.act === 'again') return startGame(newGame(G.seats, G.o));
    if (d.act === 'resume') { var sv = ctx.load(ID + '_game', null); if (sv) startGame(sv); return; }
    if (d.act === 'setup') {
      if (np.active()) { np.leave(G); return; }
      if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
      return showSetup();
    }
    if (d.act === 'look') return closeOver();
    if (d.act === 'help' || !G) return;
    if (d.act === 'rot') { if (np.active()) netRot = !netRot; else localFlip = !localFlip; return draw(); }
    if (d.act === 'undo') return undo();
    if (d.act === 'pass') {
      if (!humanTurn()) return;
      if (S.passAsk && !confirm(S.passAsk)) return;
      return commit({ pass: true });
    }
    if (d.q != null) tap(+d.q);
  });
  on(host, 'change', function (e) {
    if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save(ID + '_help', help); if (G) draw(); }
  });
  /* 리모컨 · 자판: 판에 초점이 있을 때 화살표로 칸 옮기기, 확인 = 그 칸 누르기, Esc = 고른 말 놓기 */
  on(document, 'keydown', function (e) {
    if (!G && pickOpen != null) {
      var os = [].slice.call(body.querySelectorAll('.du-who-o')), at = os.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
      return;
    }
    if (!G || G.over) return;
    var svg = body.querySelector('#duBoard'), k = e.key;
    if (document.activeElement !== svg) return;
    var gd = S.grid(G.s), fl = flipped(), dv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k];
    if (dv) {
      e.preventDefault();
      if (cur == null) cur = sel != null ? sel : S.first ? S.first(G.s) : Math.floor(gd.rows / 2) * gd.cols + Math.floor(gd.cols / 2);
      else {
        var r = Math.floor(cur / gd.cols), c = cur % gd.cols, sr = fl ? -1 : 1;
        r = Math.max(0, Math.min(gd.rows - 1, r + dv[0] * sr)); c = Math.max(0, Math.min(gd.cols - 1, c + dv[1] * sr));
        cur = r * gd.cols + c;
      }
      drawBoard();
    } else if ((k === 'Enter' || k === ' ') && cur != null) { e.preventDefault(); tap(cur); }
    else if (k === 'Escape' && sel != null) { e.preventDefault(); sel = null; tg = null; draw(); }
  });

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
};
/* 나무 결(입체 판, 2026-11-28): 엷은 물결 줄 몇 개 — 판마다 같은 모양이 되게 고정 값 */
window.PG_DUEL.grain = function (w, h) {
  var s = '', n = 9;
  for (var i = 0; i < n; i++) {
    var y = h * (i + .5) / n, a = 4 + (i * 7) % 9, b = 3 + (i * 5) % 7;
    s += '<path d="M8 ' + y.toFixed(1) + ' C' + (w * .25).toFixed(0) + ' ' + (y - a).toFixed(1) + ' ' + (w * .45).toFixed(0) + ' ' + (y + b).toFixed(1) + ' ' + (w * .62).toFixed(0) + ' ' + (y - 1).toFixed(1) +
      ' S' + (w * .9).toFixed(0) + ' ' + (y + a * .6).toFixed(1) + ' ' + (w - 8) + ' ' + (y - 2).toFixed(1) + '" class="om-grain"/>';
  }
  return s;
};
