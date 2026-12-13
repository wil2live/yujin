/* 함께하기 공통 틀(2026-11-28) — 다른 기기 사람과 같은 판에서 차례를 주고받는 놀이가 같이 씀.
   판 전체(G)를 한 수마다 DB(pg_rooms.state)에 통째로 저장(ver 로 엇갈림 막기)하고, 2초마다 새 판이 있는지 봄.
   자리마다 ctrl = 그 자리를 두는 사람 uid(방장 기기의 식구 · 컴퓨터 자리는 방장). 내 ctrl 자리만 둘 수 있음.
   대기실 · 연결 끊긴 사람 안내 · 컴퓨터가 대신하기 · 별(기기마다 한 판에 한 번)은 여기서 함.

   놀이 쪽 사용법:
     var np = PG_NETPLAY(ctx, {
       game: 'chess', title: '체스', startText: '시작!', el: body(대기실을 그릴 곳), box: host 안의 판 감싸개(안내 띠를 붙일 곳),
       face(seat) → 캐릭터 html, label(i) → 자리 이름 html(선택), toast(msg, ms),
       newGame(seats) → G, cur(G) → 지금 차례 자리 번호, turnKey(G) → 차례가 바뀌면 달라지는 값,
       onGame(G, fresh) → 받은 판 보여 주기(fresh = 새 판 시작), onLobby() → 판 치우기, onExit() → 처음 화면 });
     np.ok · np.active() · np.host() · np.mine(seat) · np.options() · np.hasRemote(draft) · np.start(draft) · np.boot(meOpt)
     np.canRejoin() · np.push(G) · np.note(G, msg) · np.again() · np.leave() · np.starOnce(G) · np.tag() · np.destroy() */
window.PG_NETPLAY = function (ctx, o) {
  var ME = ctx.uid || null, ok = !!(ctx.net && ME), N = null, lobbyHTML = '', offs = [];
  var KEY = o.game + '_room', STAR = o.game + '_starred';
  var CPUN = '컴퓨터(보통)';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function iga(n) { var c = String(n).charCodeAt(String(n).length - 1); return n + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : c >= 0xAC00 && c <= 0xD7A3 ? '가' : '이(가)'); }
  function toast(m, ms) { if (o.toast) o.toast(m, ms); }
  function uidOf(id) { var m = /^u(\d+)$/.exec(id || ''); return m ? +m[1] : null; }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function netMsg(r) { return r.err === 'net' ? '저장소에 연결이 안 돼요. 잠시 뒤에 다시 해 보세요' : r.err === 'auth' ? '다시 로그인해 주세요' : '잘 안 됐어요 (' + esc(r.err || '') + ')'; }
  function uniqueNames(seats) {
    var cnt = {}, out = [];
    seats.forEach(function (s) { cnt[s.name] = (cnt[s.name] || 0) + 1; });
    seats.forEach(function (s, i) { var c = {}; for (var k in s) c[k] = s[k]; if (cnt[s.name] > 1) c.name = s.name + ' ' + (i + 1); out.push(c); });
    return out;
  }
  var ac = null;
  function beep() {
    if (ctx.fxOn && !ctx.fxOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      [660, 880].forEach(function (f, k) {
        var os = ac.createOscillator(), g = ac.createGain(); os.type = 'triangle'; os.frequency.value = f;
        var t = ac.currentTime + k * .12; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18);
        os.connect(g); g.connect(ac.destination); os.start(t); os.stop(t + .2);
      });
    } catch (e) {}
  }

  /* ----- 자리 ----- */
  function options() { return ok ? ctx.online().map(function (p) { return { kind: 'r', uid: p.uid, name: p.name, avatar: p.avatar, tag: '접속 중 · 초대' }; }) : []; }
  function hasRemote(draft) { for (var i = 0; i < draft.length; i++) if (draft[i] && draft[i].kind === 'r') return true; return false; }
  function netSeats(list) {
    return uniqueNames(list.map(function (s) {
      if (s.kind === 'cpu') return { kind: 'cpu', lv: s.lv, name: s.name, ctrl: ME };
      if (s.kind === 'r') return { kind: 'p', id: 'u' + s.uid, uid: s.uid, name: s.name, avatar: s.avatar, ctrl: s.uid };
      return { kind: 'p', id: s.id, uid: uidOf(s.id), name: s.name, avatar: s.avatar, ctrl: ME };
    }));
  }
  function mine(seat) { return !N || !seat || seat.ctrl === ME; }
  function hostName() {
    var nm = '방장';
    (N && N.seats || []).forEach(function (s) { if (s.kind === 'p' && s.uid === N.hostUid) nm = s.name; });
    return nm;
  }

  /* ----- 판 열기 · 들어가기 · 나가기 ----- */
  function wait(msg) {
    lobbyHTML = '';
    o.el.innerHTML = '<div class="pgn-lobby"><h1>' + esc(o.title) + '</h1><p class="pgn-note">' + msg + '</p></div>';
  }
  function start(draft) {
    var seats = netSeats(draft);
    if (o.onLobby) o.onLobby();
    wait('대기실을 여는 중…');
    ctx.net.create(o.game, seats).then(function (r) {
      if (!r.ok) { toast(netMsg(r), 2600); return o.onExit(); }
      N = { room: r.room.id, ver: 0, hostUid: ME, host: true, seats: seats, t0: Date.now() };
      ctx.save(KEY, N.room);
      var sent = {};
      seats.forEach(function (s) { if (s.ctrl !== ME && !sent[s.ctrl]) { sent[s.ctrl] = 1; ctx.net.invite(N.room, s.ctrl); } });
      startPoll();
    });
  }
  function join(room) {
    stopPoll();
    if (o.onLobby) o.onLobby();
    N = { room: room, ver: 0, hostUid: null, host: false, t0: Date.now() };
    ctx.save(KEY, room);
    wait('함께하는 판에 들어가는 중…');
    startPoll();
  }
  function leave(msg, forget) {
    stopPoll(); offBar('');
    if (forget) ctx.save(KEY, null);
    N = null; lobbyHTML = '';
    if (msg) toast(msg, 2600);
    o.onExit();
  }
  /* shell 에서 넘겨받은 명령: {join: 판} 또는 {invite: 사람} — 처리했으면 true */
  function boot(meOpt) {
    var cmd = ok ? ctx.room : null;
    if (cmd && cmd.join) { join(cmd.join); return true; }
    if (cmd && cmd.invite) { start([meOpt, { kind: 'r', uid: cmd.invite.uid, name: cmd.invite.name, avatar: cmd.invite.avatar }]); return true; }
    return false;
  }

  /* ----- 2초마다 보기 ----- */
  function startPoll() { stopPoll(); N.timer = setInterval(pollOnce, 2000); pollOnce(); }
  function stopPoll() { if (N && N.timer) { clearInterval(N.timer); N.timer = null; } }
  function pollOnce() {
    if (!N || N.getting || N.pushing || N.queue) return;
    var n = N; n.getting = true;
    ctx.net.get(n.room, n.ver).then(function (r) {
      n.getting = false;
      if (N !== n) return;
      if (!r.ok) { if (r.err === 'room') leave('이 함께하는 판은 없어졌어요', true); return; }
      onRoom(r.room);
    });
  }
  function onRoom(rm) {
    var changed = rm.ver !== N.ver;
    N.ver = rm.ver; N.hostUid = rm.host; N.host = rm.host === ME;
    N.online = rm.online || []; N.invites = rm.invites || []; N.seats = rm.seats; N.status = rm.status;
    if (rm.status === 'closed') return leave(N.host ? '' : '방장이 판을 접었어요', true);
    if (rm.status === 'lobby') { if (N.inGame) { N.inGame = false; N.gid = null; if (o.onLobby) o.onLobby(); } return showLobby(); }
    if (changed && rm.state) return applyRemote(rm.state);
    offCheck();
  }
  function applyRemote(G) {
    var fresh = N.gid !== G.gid || !N.inGame;
    N.gid = G.gid; N.inGame = true; lobbyHTML = '';
    if (G.msgId && G.msgId !== N.seenMsg) { N.seenMsg = G.msgId; if (G.msgBy !== ME && G.lastMsg) { toast(G.lastMsg, 2200); N.justMsg = G.lastMsg; } }
    o.onGame(G, fresh);
    myTurnCheck(G);
    offCheck();
  }
  /* 내 차례가 오면 소리 + 알림(방금 상대가 한 일과 함께) */
  function myTurnCheck(G) {
    if (!N || !G || G.over) return;
    var s = G.seats[o.cur(G)], k = o.turnKey(G);
    if (s && s.kind === 'p' && s.ctrl === ME && N.beeped !== k) {
      var first = N.beeped == null && !N.justMsg;
      N.beeped = k;
      if (!first) { beep(); toast((N.justMsg ? N.justMsg + '<br>' : '') + '<b>내 차례예요!</b>', 2400); }
    }
    N.justMsg = null;
  }

  /* ----- 저장: 하나씩 차례로 ----- */
  function note(G, msg) { if (!N || !G) return; G.lastMsg = msg; G.msgId = (G.msgId || 0) + 1; G.msgBy = ME; }
  function push(G) {
    if (!N || !G) return;
    N.queue = { state: copy(G), status: G.over ? 'over' : 'play' };
    N.seenMsg = G.msgId;
    flush();
    offCheck();
  }
  function flush() {
    var n = N;
    if (!n || n.pushing || !n.queue) return;
    var q = n.queue; n.queue = null; n.pushing = true;
    ctx.net.put(n.room, n.ver, q.state, null, q.status).then(function (r) {
      n.pushing = false;
      if (N !== n) return;
      if (r.ok) n.ver = r.ver;
      else if (r.err === 'conflict') { toast('판이 다른 기기와 엇갈려서 맞췄어요', 2200); n.ver = r.room.ver; n.queue = null; if (r.room.state) applyRemote(r.room.state); return; }
      else { if (!n.queue) n.queue = q; setTimeout(flush, 2500); return; }
      flush();
    });
  }
  function begin(G) {   /* 방장: 새 판을 저장하고 시작 */
    var n = N;
    G.gid = Date.now();
    ctx.net.put(n.room, n.ver, G, null, 'play').then(function (r) {
      if (N !== n) return;
      if (!r.ok) return toast(r.err === 'conflict' ? '대기실이 바뀌었어요. 다시 눌러 주세요' : netMsg(r), 2400);
      n.ver = r.ver; n.status = 'play'; n.gid = G.gid; n.inGame = true; n.beeped = null; lobbyHTML = '';
      o.onGame(G, true);
      myTurnCheck(G);
    });
  }
  function again() { if (N && N.host) begin(o.newGame(copy(N.seats))); }

  /* ----- 대기실 ----- */
  function seatState(s) {
    if (s.kind === 'cpu') return { t: '컴퓨터', c: 'ok' };
    if (s.ctrl === N.hostUid) return { t: '방장 기기', c: 'ok' };
    var inv = null; (N.invites || []).forEach(function (i) { if (i.to === s.ctrl) inv = i; });
    var on = (N.online || []).indexOf(s.ctrl) >= 0, st = inv ? inv.status : 'none';
    if (st === 'accepted') return on ? { t: '들어왔어요 ✓', c: 'ok', ready: true } : { t: '들어오는 중…', c: 'wait' };
    if (st === 'wait') return { t: '곧 와요 (대기 요청)', c: 'wait' };
    if (st === 'pending') return { t: '초대 보냄 — 기다리는 중', c: 'wait' };
    if (st === 'declined') return { t: '다음에 하재요', c: 'no', redo: true };
    if (!inv && Date.now() - (N.t0 || 0) < 15000) return { t: '초대 보내는 중…', c: 'wait' };
    return { t: '초대 시간이 지났어요', c: 'no', redo: true };
  }
  function showLobby() {
    var seats = N.seats || [], ready = true, h = '<div class="pgn-lobby"><h1>' + esc(o.title) + '</h1><p class="pgn-sub">🌐 함께하는 판 — 대기실</p><div class="pgn-seats">';
    seats.forEach(function (s, i) {
      var st = seatState(s);
      if (s.kind === 'p' && s.ctrl !== N.hostUid && !st.ready) ready = false;
      h += '<div class="pgn-seat">' + (o.label ? '<span class="pgn-lbl">' + o.label(i) + '</span>' : '<span class="pgn-no">' + (i + 1) + '</span>') +
        '<div class="pgn-seat-w"><div class="pgn-seat-b">' + o.face(s) + '<span>' + esc(s.name) + (s.ctrl === ME && s.kind === 'p' ? ' <small>(나)</small>' : '') + '</span><i class="pgn-st ' + st.c + '">' + st.t + '</i></div>' +
        (N.host && st.redo ? '<div class="pgn-row"><button class="pgn-btn small" type="button" data-np="reinv" data-i="' + i + '">다시 초대</button><button class="pgn-btn small" type="button" data-np="tocpu" data-i="' + i + '">컴퓨터로 바꾸기</button></div>' : '') +
        '</div></div>';
    });
    h += '</div>';
    if (N.host) h += '<p class="pgn-note">' + (ready ? '모두 들어왔어요! <b>' + esc(o.startText || '시작!') + '</b>을 누르세요.' : '초대한 사람이 들어오면 시작할 수 있어요.') + '</p>' +
      '<div class="pgn-row"><button class="pgn-btn" type="button" data-np="close">판 접기</button><button class="pgn-btn go" type="button" data-np="start"' + (ready ? '' : ' disabled') + '>' + esc(o.startText || '시작!') + '</button></div>';
    else h += '<p class="pgn-note"><b>' + esc(iga(hostName())) + '</b> 시작하기를 기다려요…</p><div class="pgn-row"><button class="pgn-btn" type="button" data-np="leave">나가기</button></div>';
    h += '</div>';
    if (h === lobbyHTML && o.el.querySelector('.pgn-lobby')) return;
    lobbyHTML = h;
    var a = document.activeElement, key = a && a.getAttribute && o.el.contains(a) ? a.getAttribute('data-np') + '|' + a.getAttribute('data-i') : null;
    o.el.innerHTML = h;
    var f = null;
    if (key) [].slice.call(o.el.querySelectorAll('[data-np]')).forEach(function (el) { if (el.getAttribute('data-np') + '|' + el.getAttribute('data-i') === key) f = el; });
    f = f && !f.disabled ? f : o.el.querySelector('.pgn-btn.go:not([disabled])') || o.el.querySelector('.pgn-btn');
    if (f) f.focus();
  }

  /* ----- 차례인 사람이 연결이 끊겼을 때 안내 띠 ----- */
  var bar = null;
  function offBar(h) {
    if (!h) { if (bar) { bar.parentNode && bar.parentNode.removeChild(bar); bar = null; } return; }
    if (!bar) { bar = document.createElement('div'); bar.className = 'pgn-off'; }
    if (bar.parentNode !== (o.box || o.el)) (o.box || o.el).appendChild(bar);
    if (bar.innerHTML !== h) bar.innerHTML = h;
  }
  function offCheck() {
    var G = N && N.inGame && o.state ? o.state() : null;
    if (!G || G.over) return offBar('');
    var s = G.seats[o.cur(G)];
    if (!s || s.kind !== 'p' || s.ctrl === ME || !N.online || N.online.indexOf(s.ctrl) >= 0 || Date.now() < (N.waitUntil || 0)) return offBar('');
    offBar('📵 <b>' + esc(iga(s.name)) + '</b> 연결이 끊겼어요' +
      (N.host ? '<div class="pgn-row"><button class="pgn-btn small" type="button" data-np="wait">기다리기</button><button class="pgn-btn small go" type="button" data-np="cpu">컴퓨터가 대신</button></div>' : ' — 기다려 볼게요'));
  }

  /* ----- 단추 ----- */
  function act(a, d) {
    if (a === 'rejoin') { var rid = ctx.load(KEY, null); if (rid) join(rid); return; }
    if (!N) return;
    if (a === 'start' && N.host) return begin(o.newGame(copy(N.seats)));
    if (a === 'close' && N.host) { ctx.net.put(N.room, N.ver, null, null, 'closed'); return leave('판을 접었어요', true); }
    if (a === 'leave') { (N.invites || []).forEach(function (i) { if (i.to === ME) ctx.net.answer(i.id, 'no'); }); return leave('', true); }
    if (a === 'reinv' && N.host) { var s = N.seats[+d.i]; if (s) ctx.net.invite(N.room, s.ctrl).then(function (r) { toast(r.ok ? esc(s.name) + '에게 다시 초대를 보냈어요' : netMsg(r), 2000); }); return; }
    if (a === 'tocpu' && N.host) {
      var ns = N.seats.slice(); ns[+d.i] = { kind: 'cpu', lv: 'normal', name: CPUN, ctrl: ME };
      ns = uniqueNames(ns.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; c.name = c.kind === 'cpu' ? CPUN : c.name.replace(/ \d$/, ''); return c; }));
      ctx.net.put(N.room, N.ver, null, ns, null).then(function (r) { if (r.ok) { N.ver = r.ver; N.seats = ns; showLobby(); } else toast(netMsg(r), 2000); });
      return;
    }
    if (a === 'wait') { N.waitUntil = Date.now() + 60000; return offCheck(); }
    if (a === 'cpu' && N.host) {
      var G = o.state && o.state(); if (!G || G.over) return;
      var i = o.cur(G), old = G.seats[i];
      if (!old || old.kind !== 'p' || old.ctrl === ME) return;
      G.seats[i] = { kind: 'cpu', lv: 'normal', name: old.name + '(컴퓨터)', ctrl: ME };
      note(G, esc(old.name) + ' 자리를 컴퓨터가 대신해요');
      toast(esc(old.name) + ' 자리를 컴퓨터가 대신해요', 2000);
      push(G); offBar('');
      o.onGame(G, false);
    }
  }
  function onClick(e) {
    var b = e.target.closest && e.target.closest('[data-np]');
    if (!b || b.disabled) return;
    e.stopPropagation();
    act(b.getAttribute('data-np'), b.dataset || {});
  }
  if (ok) {
    o.el.addEventListener('click', onClick);
    offs.push(function () { o.el.removeEventListener('click', onClick); });
    if (o.box && o.box !== o.el) { o.box.addEventListener('click', onClick); offs.push(function () { o.box.removeEventListener('click', onClick); }); }
  }

  return {
    ok: ok,
    active: function () { return !!N; },
    playing: function () { return !!(N && N.inGame); },
    host: function () { return !!(N && N.host); },
    mine: mine,
    options: options,
    hasRemote: hasRemote,
    start: start,
    boot: boot,
    canRejoin: function () { return ok && !N && !!ctx.load(KEY, null); },
    rejoinBtn: function (cls) { return ok && !N && ctx.load(KEY, null) ? '<button class="' + (cls || 'pgn-btn') + '" type="button" data-np="rejoin">함께하던 판 다시 들어가기</button>' : ''; },
    push: push,
    note: note,
    again: again,
    /* 판에서 나가기: 끝난 판이면 다시 들어갈 필요 없음 */
    leave: function (G) {
      if (!N) return true;
      if (G && !G.over && !confirm('함께하는 판에서 나갈까요? 처음 화면의 [함께하던 판 다시 들어가기]로 돌아올 수 있어요.')) return false;
      leave('', !G || G.over); return true;
    },
    starOnce: function (G) {
      var k = N.room + ':' + (G.gid || 0);
      if (ctx.load(STAR, null) === k) return false;
      ctx.save(STAR, k); return true;
    },
    tag: function () { return N ? '<p class="pgn-tag">🌐 함께하는 판 · ' + (N.host ? '내가 방장' : '방장 ' + esc(hostName())) + '</p>' : ''; },
    waitText: function (G) { var s = G && G.seats[o.cur(G)]; return s ? esc(s.name) + ' 차례 — 기다려요…' : ''; },
    destroy: function () {
      if (N) { stopPoll(); if (N.queue) flush(); }
      offBar(''); N = null;
      for (var i = 0; i < offs.length; i++) offs[i]();
    }
  };
};
