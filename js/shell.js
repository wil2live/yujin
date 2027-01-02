/* 공통 틀: 첫 화면(공부방 · 놀이방), 맨 위 줄, 이름 고르기, '만드는 중' 안내, 놀이 띄우기.
   놀이마다 mount(host, ctx) 를 부르고, 나갈 때 돌려받은 함수를 불러 정리합니다. */
(function () {
  var VO = window.PG_VOICE, SND = window.PG_SOUND;
  var C = window.PG_CONFIG, D = window.PG_STORE, ROOMS = window.PG_ROOMS, AV = window.PG_AVATARS, RW = window.PG_REWARD;
  var root = document.getElementById('pg');
  var unmount = null, overlay = null;
  var ACCT = D.mode() === 'account', online = null;   // online: 지금 접속한 사람 목록(계정 방식, 10초마다)
  var inbox = [];        // 나에게 온 초대(기다림 · 대기 요청)
  var joinCmd = null;    // 놀이를 열 때 넘길 함께하기 명령 {join: 판 번호} 또는 {invite: {uid, name, avatar}}
  /* 함께하기를 지원하는 놀이(mount 가 ctx.room 을 받음) */
  var NET_GAMES = { chess: '체스', janggi: '장기', baduk: '바둑', omok: '오목', hanyang: '한양 거상', blokus: '조각 땅따먹기', glow: '여섯 빛 모으기', basket: '열매 바구니', maze: '움직이는 미로', yut: '윷놀이', penguin: '펭귄 얼음탑', quoridor: '울타리 길막기' };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function itemOf(id) {
    for (var r = 0; r < ROOMS.length; r++) for (var i = 0; i < ROOMS[r].items.length; i++) {
      if (ROOMS[r].items[i].id === id) return { room: ROOMS[r], item: ROOMS[r].items[i] };
    }
    return null;
  }

  /* 전체 화면(2026-11-28 사용자 요청 — 공유 링크로 볼 때 아래쪽 로그인 안내를 가림). 처음 누를 때 한 번 저절로 켜고, 맨 위 단추로 켜고 끔.
     iPhone 사파리처럼 못 쓰는 곳에서는 단추가 안 보임. */
  function canFs() {
    var d = document.documentElement;
    return !!(d.requestFullscreen || d.webkitRequestFullscreen) && document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false;
  }
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function fsSet(on) {
    try {
      var d = document.documentElement, r;
      if (on && !fsOn()) r = d.requestFullscreen ? d.requestFullscreen() : d.webkitRequestFullscreen();
      else if (!on && fsOn()) r = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen();
      if (r && r['catch']) r['catch'](function () {});
    } catch (e) {}
  }
  var fsAuto = false;
  function fsFirst(e) {
    if (fsAuto) return;
    fsAuto = true;
    var t = e.target && e.target.closest && e.target.closest('[data-do="fs"]');
    if (!t && canFs()) fsSet(true);
  }
  document.addEventListener('pointerdown', fsFirst, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') fsFirst(e); }, true);
  function fsChanged() { if (typeof refreshBarAny === 'function') refreshBarAny(); }
  document.addEventListener('fullscreenchange', fsChanged);
  document.addEventListener('webkitfullscreenchange', fsChanged);

  function barHTML(place, backTo) {
    var p = D.current();
    return '<header class="pg-bar">' +
      (backTo ? '<button class="pg-back" data-go="home" type="button" aria-label="' + esc(backTo) + '으로">◀<span class="pg-w"> ' + esc(backTo) + '</span></button>' : '<div class="pg-name">' + esc(C.appName) + '</div>') +
      (place ? '<div class="pg-place">' + esc(place) + '</div>' : '') +
      '<div class="pg-chips">' +
      '<button class="pg-chip" data-do="reward" type="button" aria-label="별과 스티커"><i class="pg-star study"></i><span class="pg-w">공부 </span>' + D.left('study') + '<i class="pg-star play"></i><span class="pg-w">놀이 </span>' + D.left('play') + '</button>' +
      (VO.can ? '<button class="pg-chip pg-vo' + (VO.on() ? '' : ' off') + '" data-do="voice" type="button" aria-pressed="' + VO.on() + '" aria-label="읽어 주기 ' + (VO.on() ? '끄기' : '켜기') + '">' + (VO.on() ? '🔊<span> 음성 켬</span>' : '🔇<span> 음성 끔</span>') + '</button>' : '') +
      (canFs() ? '<button class="pg-chip pg-fs" data-do="fs" type="button" aria-label="' + (fsOn() ? '전체 화면 끄기' : '전체 화면') + '">' + (fsOn() ? '⤡<span> 작게</span>' : '⛶<span> 전체 화면</span>') + '</button>' : '') +
      (ACCT && inbox.length ? '<button class="pg-chip pg-inv" data-do="inbox" type="button">📨<span> 초대</span> ' + inbox.length + '</button>' : '') +
      (ACCT && online ? '<button class="pg-chip pg-on" data-do="online" type="button" aria-label="지금 접속한 사람 ' + online.length + '명"><i class="pg-dot"></i>' + online.length + '<span>명</span></button>' : '') +
      '<button class="pg-chip pg-me" data-do="' + (p ? 'me' : 'who') + '" type="button">' + (p ? AV.html(p.avatar, 'mini clear') + '<span class="pg-w">' + esc(p.name) + '<small class="pg-lv">Lv.' + RW.levelOf(D.total()).lv + '</small></span>' : '누가 할까요?') + '</button>' +
      '</div></header>';
  }

  function cardHTML(it) {
    var ready = !!it.mount;
    return '<button class="pg-card ' + (ready ? 'ready' : 'soon') + '" data-item="' + it.id + '" type="button">' +
      '<span class="pg-mark">' + it.mark + '</span>' +
      '<span class="pg-card-t">' + esc(it.name) + '</span>' +
      (it.orig ? '<span class="pg-card-o">(' + esc(it.orig) + ')</span>' : '') +
      '<span class="pg-card-s">' + (ready ? esc(it.sub || '') : '만드는 중') + '</span>' +
      '</button>';
  }

  function home() {
    closeGame();
    var h = barHTML() + '<main class="pg-rooms">';
    for (var r = 0; r < ROOMS.length; r++) {
      var R = ROOMS[r], ready = 0, cards = '';
      for (var i = 0; i < R.items.length; i++) { if (R.items[i].mount) ready++; cards += cardHTML(R.items[i]); }
      h += '<section class="pg-room ' + R.id + '"><div class="pg-room-h"><h2>' + R.name + '</h2><span>' + R.hint + ' · ' + R.items.length + '개 중 ' + ready + '개 열림</span></div>' +
        '<div class="pg-grid">' + cards + '</div></section>';
    }
    root.className = 'at-home';
    root.innerHTML = h + '</main>';
    var c = D.current();
    if (!c) showWho();
    else if (c.needPw) showLogin(c.login, '이 기기 열쇠가 풀렸어요. 비밀번호를 한 번 더 넣어 주세요.');
    else if (!overlay && !attend()[dayKey()]) showAttend();
  }

  /* ---------- 출석 도장(2026-12-25, 앱 전체) ----------
     하루에 한 번, 첫 화면에서 도장을 찍으면 놀이 별 1개. 도장 7개마다 꾸미기 선물 상자 1개(gifts() 가 셈).
     연속이 아니라 모은 개수로 셈 — 빠진 날이 있어도 처음으로 돌아가지 않음. 기록 attend = { best:{'2026-12-25':1} }(두 기기 기록이 저절로 합쳐짐). */
  var ATT_N = 7;
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function attend() { return (D.load('attend', null) || {}).best || {}; }
  function attendN() { return Object.keys(attend()).length; }
  function stampRow(hot) {
    var n = attendN(), at = n % ATT_N || (n ? ATT_N : 0), h = '<div class="pg-stamps">';
    if (!hot && at === ATT_N && !attend()[dayKey()]) at = 0;      /* 다 채운 다음 날은 새 도장판 */
    for (var i = 1; i <= ATT_N; i++) h += '<div class="pg-stp' + (i <= at ? ' on' : '') + (hot && i === at ? ' hot' : '') + '"><b>' + (i <= at ? '참!' : i === ATT_N ? '🎁' : i) + '</b></div>';
    return h + '</div>';
  }
  function showAttend(done) {
    var p = D.current(), n = attendN(), left = ATT_N - n % ATT_N, box = done && n % ATT_N === 0, d = new Date();
    showOverlay('<h3>' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 출석 도장</h3><div class="pg-who-one">' + AV.html(p.avatar) + '</div>' + stampRow(done) +
      (done ? '<p><i class="pg-star play"></i><b>놀이 별 1개</b>를 받았어요!' + (box ? '<br>🎁 도장 7개를 모아 <b>선물 상자</b>도 받았어요!' : '<br>도장 ' + left + '개를 더 모으면 선물 상자가 와요') + '</p>' +
        (box ? '<button class="pg-btn go" data-do="me" type="button">🎁 선물 상자 보러 가기</button><button class="pg-btn" data-do="close" type="button">나중에 볼래요</button>' : '<button class="pg-btn go" data-do="close" type="button">오늘도 신나게 시작!</button>')
        : '<p>' + esc(p.name) + ', 어서 와요! 오늘의 도장을 찍어요.</p><button class="pg-btn go" data-do="stamp" type="button">🔴 도장 찍기</button>'), 'attend');
    overlay.setAttribute('data-kind', 'attend');
    var b = overlay.querySelector('.pg-btn.go'); if (b) b.focus();
  }
  function stampToday() {
    var r = D.load('attend', null) || {}, k = dayKey(); if (!r.best) r.best = {};
    if (r.best[k]) { closeOverlay(); return; }
    r.best[k] = 1; D.save('attend', r); D.addStars('play', 1);
    D.log({ room: '출석', text: '출석 도장 ' + attendN() + '번째', stars: 1, kind: 'play' });
    SND.fx(attendN() % ATT_N ? 'star' : 'fan'); refreshBarAny(); showAttend(true);
  }
  function attTab() { var n = attendN(); return '<div class="pg-draw">' + stampRow() + '<p class="pg-draw-n">지금까지 모은 도장 ' + n + '개</p><p class="pg-draw-hint">하루에 한 번 도장을 찍으면 놀이 별 1개, 도장 7개마다 선물 상자가 와요. 빠진 날이 있어도 도장은 그대로예요!</p></div>'; }

  /* 공부 친구: 공부방에서 문제 풀 때 함께 있는 내 캐릭터(js/buddy.js). 끄고 켜기는 사람마다 저장(buddy) */
  var bud = null;
  /* 놀이 친구: 놀이방 옆 칸의 차례인 사람 캐릭터(pal). 끄고 켜기는 buddy_play, palSeat = 마지막으로 차례였던 사람 */
  var pal = null, palSeat = null, palCpu = false;
  function palOn() { return !!D.load('buddy_play', true); }
  function seatAv(s) { var p = D.current(); return s && p && s.id !== p.id ? s.avatar : p.avatar; }       /* 나는 놀이 중에 갈아입어도 바로 */
  function budStop() { if (bud) { bud.stop(); bud = null; } if (pal) { pal.stop(); pal = null; } }
  function budStart() {
    budStop();
    var f = itemOf((location.hash || '').replace('#', '')), host = document.getElementById('pgHost');
    if (host && f && f.item.mount && f.room.id === 'play' && palOn()) {
      pal = window.PG_BUDDY.play(host, {
        seat: function () { return { key: palSeat ? palSeat.id : 'me', avatar: seatAv(palSeat), cpu: palCpu }; },
        off: function () { D.save('buddy_play', false); budStop(); toast('쉬러 갔어요. 내 캐릭터 창에서 다시 부를 수 있어요'); }
      });
      return;
    }
    if (!host || !f || f.room.id !== 'study' || !D.load('buddy', true)) return;
    bud = window.PG_BUDDY.start(host, { avatar: function () { return D.current().avatar; }, off: function () { D.save('buddy', false); budStop(); toast('쉬러 갔어요. 내 캐릭터 창에서 다시 부를 수 있어요'); } });
  }
  function closeGame() {
    tmTick(); tmSave(); tmItem = null;
    budStop(); VO.detach();
    if (unmount) { try { unmount(); } catch (e) {} unmount = null; }
  }

  function playGame(id) {
    var found = itemOf(id);
    if (!found || !found.item.mount || !D.current()) { location.hash = '#home'; return; }
    closeGame(); palSeat = null; palCpu = false; tmLast = tmInput = Date.now(); tmItem = id;
    var turnKey = null;
    root.className = 'at-game';
    root.innerHTML = '<div id="pgBar">' + barHTML(found.item.name, found.room.name) + '</div><div class="pg-host" id="pgHost"></div>';
    var p = D.current(), lastLog = 0;
    var ctx = {
      name: p.name,
      me: p.id,
      /* 식구 목록 · 캐릭터 그림 — 여럿이 하는 놀이의 자리 고르기에 씀 */
      people: function () { return D.profiles().map(function (q) { return { id: q.id, name: q.name, avatar: q.avatar }; }); },
      avatar: function (id, cls) { return AV.html(id, (cls ? cls + ' ' : '') + 'clear'); },
      stars: function (k) { return D.stars(k); },
      setStars: function (k, n) { D.setStars(k, n); refreshBar(found); },
      /* 별을 받으면 활동 기록에도 남김(놀이가 방금 ctx.log 로 자세히 남겼으면 겹치지 않게 건너뜀) */
      addStars: function (k, n) {
        D.addStars(k, n);
        SND.fx('star');
        if (bud) bud.on('star');
        if (Date.now() - lastLog > 1500) D.log({ room: found.item.name, text: (k === 'play' ? '놀이' : '공부') + ' 별을 받았어요', stars: n, kind: k });
        refreshBar(found);
      },
      /* 활동 기록: 놀이가 끝났을 때 무엇을 했는지(text)와 받은 별(stars) */
      log: function (text, stars, kind) { lastLog = Date.now(); D.log({ room: found.item.name, text: text, stars: stars || 0, kind: kind || '' }); },
      load: D.load, save: D.save, typingRank: D.typingRank,
      /* 공부 친구에게 알림: 'right' 맞힘 · 'wrong' 틀림 (별은 addStars 가 알아서) */
      buddy: function (kind) { if (bud) bud.on(kind); },
      /* 놀이 친구: 차례가 바뀌면 turn(자리). 결과 창에는 cheer(이긴 자리들, 모든 자리) — 사람이 이기면 이긴 사람이 기뻐하고, 컴퓨터가 이기면 함께한 사람이 인사.
         자리 없이 혼자 하는 놀이는 cheer(null, null, 'happy' | 'think') */
      turn: function (s) {
        var tk = s ? s.id + '|' + s.name + '|' + s.kind : '';
        if (turnKey && tk && tk !== turnKey && !/^(janggi|baduk|omok)$/.test(id)) SND.fx('put');      /* 그 셋은 놓는 소리가 따로 있음(duel.js) */
        turnKey = tk;
        palCpu = !!s && s.kind === 'cpu'; if (!s || !palCpu) palSeat = s || null; if (pal) pal.refresh(); },
      cheer: function (win, all, act) {
        if (!palOn()) return '';
        function men(l) { return (l || []).filter(function (s) { return s && s.kind !== 'cpu'; }).map(seatAv); }
        if (!win) return window.PG_BUDDY.cheer([D.current().avatar], act || 'happy');
        var w = men(win);
        return w.length ? window.PG_BUDDY.cheer(w, 'happy') : window.PG_BUDDY.cheer(men(all), 'wave');
      },
      /* 함께하기(계정 방식에서만): uid = 내 DB 번호, online() = 지금 접속한 다른 사람, net = 판 · 초대 저장, room = 이번에 넘겨받은 명령 */
      uid: ACCT ? D.uid() : null,
      online: function () { return ACCT && online ? online.filter(function (o) { return !o.me; }).map(function (o) { return { uid: o.id, name: o.name, avatar: o.avatar, place: o.place }; }) : []; },
      net: ACCT ? D.net : null,
      room: NET_GAMES[id] ? joinCmd : null,
      /* 소리(js/voice.js): fx('ok' 맞힘 · 'no' 틀림 · 'put' 놓기 · 'tick' · 'fan' 끝). 읽어 주기는 틀이 화면을 보고 알아서 함 */
      fx: SND.fx, fxOn: SND.on, fxSet: SND.set,
      toast: function (msg) { toast(msg); },
      showBar: function (on) { var b = document.getElementById('pgBar'); if (b) b.hidden = !on; },
      exit: function () { location.hash = '#home'; }
    };
    unmount = found.item.mount(document.getElementById('pgHost'), ctx);
    budStart();
    VO.attach(document.getElementById('pgHost'), found.item.id);
    joinCmd = null;
  }
  function refreshBar(found) {
    var b = document.getElementById('pgBar');
    if (b) b.innerHTML = barHTML(found.item.name, found.room.name);
  }

  /* ---------- 공부 · 놀이한 시간(2027-01-01) ----------
     5초마다 봄: 놀이 화면이 보이고, 창이 안 떠 있고, 3분 안에 무언가 눌렀을 때만 더함. 1분마다 · 나갈 때 · 창이 뜰 때 · 화면을 숨길 때 저장.
     기록 act_time = { best:{'날짜|과목 id|기기': 초} } — 기기마다 따로 적어 두 기기 기록을 합쳐도(큰 값) 시간이 모두 더해짐. 최근 92일만 둠.
     사람을 바꾸는 길은 모두 창을 거치므로(showOverlay 에서 저장) 앞사람 시간이 뒷사람에게 가지 않음 */
  var TM_IDLE = 180000, TM_KEEP = 92, tmLast = Date.now(), tmInput = Date.now(), tmWait = {}, tmSum = 0, tmItem = null;      /* tmItem: 지금 연 과목 · 놀이 */
  var tmDev = (function () { var v = ''; try { v = localStorage.getItem('pg_dev') || ''; } catch (e) {} if (!v) { v = Math.random().toString(36).slice(2, 7); try { localStorage.setItem('pg_dev', v); } catch (e) {} } return v; })();
  function dayStr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tmTick() {
    var now = Date.now(), ms = Math.max(0, Math.min(10000, now - tmLast)); tmLast = now;
    if (!tmItem || overlay || document.visibilityState === 'hidden' || now - tmInput > TM_IDLE || !D.current()) return;
    var k = dayStr(new Date()) + '|' + tmItem + '|' + tmDev;
    tmWait[k] = (tmWait[k] || 0) + ms; tmSum += ms;
    if (tmSum >= 60000) tmSave();
  }
  function tmSave() {
    if (tmSum < 1000 || !D.current()) return;
    var old = (D.load('act_time', null) || {}).best || {}, b = {}, d = new Date(), k;
    var cut = dayStr(new Date(d.getFullYear(), d.getMonth(), d.getDate() - TM_KEEP));
    for (k in old) if (k.slice(0, 10) >= cut) b[k] = old[k];
    for (k in tmWait) b[k] = (b[k] || 0) + Math.round(tmWait[k] / 1000);
    tmWait = {}; tmSum = 0;
    D.save('act_time', { best: b });
  }
  ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'].forEach(function (n) { window.addEventListener(n, function () { tmInput = Date.now(); }, true); });
  window.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') tmSave(); else tmLast = tmInput = Date.now(); }, true);
  window.addEventListener('pagehide', tmSave, true);
  setInterval(tmTick, 5000);

  /* ---------- 덧그림 ---------- */
  function showOverlay(html, cls) {
    if (!overlay) { tmTick(); tmSave(); }
    closeOverlay();
    overlay = document.createElement('div');
    overlay.className = 'pg-ov';
    overlay.innerHTML = '<div class="pg-sheet ' + (cls || '') + '">' + html + '</div>';
    root.appendChild(overlay);
    var first = overlay.querySelector('input,button');
    if (first) first.focus();
  }
  function closeOverlay() { if (overlay) { overlay.parentNode.removeChild(overlay); overlay = null; tmLast = Date.now(); } }

  function showSoon(it) {
    showOverlay('<div class="pg-mark big">' + it.mark + '</div><h3>' + esc(it.name) + '</h3>' +
      '<p>지금 만드는 중이에요. 다 만들면 여기서 바로 시작할 수 있어요.</p>' +
      '<button class="pg-btn go" data-do="close" type="button">돌아가기</button>');
  }
  function when(t) {
    var d = new Date(t), now = new Date(), hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (d.toDateString() === now.toDateString()) return '오늘 ' + hm;
    var y = new Date(now.getTime() - 864e5);
    if (d.toDateString() === y.toDateString()) return '어제 ' + hm;
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hm;
  }
  function syncLine() {
    var s = D.sync();
    if (s.acct) {
      if (s.needPw) return '<p class="pg-sync warn">다시 로그인해야 계정에 저장돼요. 그동안은 이 기기에 저장해요.</p>';
      if (s.state === 'offline') return '<p class="pg-sync warn">인터넷(저장소)에 연결이 안 돼서 이 기기에 먼저 저장하고 있어요. 연결되면 계정에 저장해요.</p>';
      if (s.state === 'error') return '<p class="pg-sync warn">계정에 저장하지 못했어요. 이 기기에는 저장돼 있어요.</p>';
      return '<p class="pg-sync ok">☁ 계정에 저장돼요 — 어느 기기에서든 로그인하면 이어져요' + (s.pending ? ' (저장하는 중…)' : '') + '</p>';
    }
    if (s.state === 'cloud') return '<p class="pg-sync ok">☁ claude.ai 계정에도 저장돼요 — 같은 계정으로 연 기기끼리 이어져요' + (s.pending ? ' (저장하는 중…)' : '') + '</p>';
    if (s.state === 'connecting') return '<p class="pg-sync">계정 저장을 연결하는 중…</p>';
    if (s.state === 'error') return '<p class="pg-sync warn">계정에 저장하지 못했어요. 이 기기에는 저장돼 있고, 다음에 다시 저장해요.</p>';
    return '<p class="pg-sync warn">이 기기 브라우저에만 저장돼요. 기기끼리 이으려면 claude.ai 에 로그인해서 열어 주세요.</p>';
  }
  /* ---------- 별 창: 뽑기 · 도감 · 기록 (그림 · 규칙은 reward.js, 저장은 store.js) ---------- */
  var rwTab = 'draw', rwBusy = false, rwLast = null;
  var MACHINE = '<svg class="pg-mach-s" viewBox="0 0 60 70" aria-hidden="true"><circle cx="30" cy="24" r="21" fill="#dff3fb" stroke="#5b9bd5" stroke-width="2.5"/>' +
    '<g stroke="rgba(0,0,0,.15)" stroke-width=".8"><circle cx="21" cy="30" r="6" fill="#f59ab0"/><circle cx="33" cy="33" r="6" fill="#ffd84a"/><circle cx="40" cy="24" r="6" fill="#7fd36b"/><circle cx="25" cy="18" r="6" fill="#7fc6e8"/><circle cx="35" cy="13" r="5" fill="#c39ae8"/><circle cx="18" cy="25" r="4" fill="#f28a1f"/></g>' +
    '<ellipse cx="22" cy="12" rx="4" ry="6" fill="#fff" opacity=".6"/><path d="M10,42 H50 L54,68 H6Z" fill="#d0412f"/><rect x="23" y="52" width="14" height="9" rx="2" fill="#7a1f1a"/>' +
    '<circle cx="30" cy="47" r="3.4" fill="#f2c51f" stroke="#b58a00"/></svg>';
  function lvBox() {
    var t = D.total(), L = RW.levelOf(t), pct = L.at ? Math.round((t - L.from) / (L.at - L.from) * 100) : 100;
    return '<div class="pg-lvbox"><b>Lv.' + L.lv + ' ' + L.name + '</b><div class="pg-lvbar"><i style="width:' + pct + '%"></i></div>' +
      '<small>' + (L.next ? '다음 \'' + L.next + '\'까지 별 ' + L.need + '개' : '가장 높은 레벨이에요!') + ' · 지금까지 모은 별 ' + t + '개</small></div>';
  }
  function drawTab() {
    var own = D.stickers(), n = 0, i;
    for (i in own) if (RW.byId(i)) n++;
    var all = n >= RW.LIST.length, h = '<div class="pg-draw">';
    if (rwLast && RW.byId(rwLast)) {
      var s = RW.byId(rwLast);
      h += '<div class="pg-got g' + s.g + '">' + RW.art(s.id, 'pg-st-big') + '<b>' + esc(s.name) + '</b><span>' + (s.g ? RW.GRADE[s.g] + ' 스티커!' : '새 스티커!') + '</span></div>';
    } else h += '<div class="pg-mach' + (rwBusy ? ' pg-shake' : '') + '">' + MACHINE + '</div>';
    h += '<p class="pg-draw-n">도감 ' + n + ' / ' + RW.LIST.length + '</p>';
    if (all) h += '<p class="pg-draw-hint">스티커를 모두 모았어요! 대단해요!</p>';
    else {
      h += '<div class="pg-buy">';
      ['study', 'play'].forEach(function (k) {
        var c = RW.COST[k], ok = D.left(k) >= c && !rwBusy;
        h += '<button class="pg-btn' + (ok ? ' go' : '') + '" type="button" data-buy="' + k + '"' + (ok ? '' : ' disabled') + '><i class="pg-star ' + k + '"></i>' + (k === 'study' ? '공부' : '놀이') + ' 별 ' + c + '개로 뽑기</button>';
      });
      h += '</div><p class="pg-draw-hint">아직 없는 스티커만 나와요. 반짝 · 전설 스티커도 있어요!</p>';
    }
    return h + '</div>';
  }
  function dexTab() {
    var own = D.stickers(), h = '<div class="pg-dex">';
    RW.SETS.forEach(function (S) {
      var n = 0, cells = '';
      S.items.forEach(function (it) {
        var s = RW.byId(it[0]), has = !!own[s.id];
        if (has) n++;
        cells += '<div class="pg-st g' + s.g + (has ? '' : ' no') + '" title="' + (has ? esc(s.name) : '아직 없어요') + '">' + RW.art(s.id) + '<span>' + (has ? esc(s.name) : '?') + '</span></div>';
      });
      h += '<section><h4>' + esc(S.name) + ' <small>' + n + '/' + S.items.length + '</small>' + (n === S.items.length ? '<em class="pg-badge">🏅 완성</em>' : '') + '</h4><div class="pg-st-grid">' + cells + '</div></section>';
    });
    return h + '</div>';
  }
  function logTab() {
    var p = D.current(), list = p ? D.recent(p.id, 15) : [], h = '';
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      h += '<li><span class="pg-log-t">' + when(e.at) + '</span><b>' + esc(e.room) + '</b><span class="pg-log-x">' + esc(e.text) + '</span>' +
        (e.stars ? '<span class="pg-log-s">★' + e.stars + '</span>' : '') + '</li>';
    }
    return '<div class="pg-log"><h4>최근 활동</h4>' + (h ? '<ul>' + h + '</ul>' : '<p class="pg-log-empty">아직 기록이 없어요. 공부나 놀이를 끝내면 여기에 남아요.</p>') + '</div>' + syncLine();
  }
  function showReward(tab, focusSel) {
    if (tab) rwTab = tab;
    var p = D.current(), tabs = [['draw', '스티커 뽑기'], ['dex', '스티커 도감'], ['att', '출석'], ['log', '기록']], th = '<div class="pg-tabs" role="tablist">';
    tabs.forEach(function (t) { th += '<button class="pg-tab' + (rwTab === t[0] ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (rwTab === t[0]) + '" data-rtab="' + t[0] + '">' + t[1] + '</button>'; });
    showOverlay('<h3>' + (p ? esc(p.name) + '의 별과 스티커' : '별과 스티커') + '</h3>' + lvBox() +
      '<div class="pg-tally"><div><i class="pg-star study"></i><b>' + D.left('study') + '</b><span>쓸 수 있는 공부 별</span></div>' +
      '<div><i class="pg-star play"></i><b>' + D.left('play') + '</b><span>쓸 수 있는 놀이 별</span></div></div>' +
      th + '</div>' + (rwTab === 'dex' ? dexTab() : rwTab === 'att' ? attTab() : rwTab === 'log' ? logTab() : drawTab()) +
      '<button class="pg-btn" data-do="close" type="button">돌아가기</button>', 'wide reward');
    overlay.setAttribute('data-kind', 'reward');
    var f = overlay.querySelector(focusSel || '.pg-tab.on');
    if (f && !f.disabled) f.focus();
  }
  function refreshBarAny() {
    if (bud) bud.refresh();
    if (pal) pal.refresh();
    var id = (location.hash || '').replace('#', ''), f = itemOf(id), b = document.getElementById('pgBar');
    if (b && f) { b.innerHTML = barHTML(f.item.name, f.room.name); return; }
    var hb = root.querySelector('.pg-bar');
    if (hb && root.className === 'at-home') hb.outerHTML = barHTML();
  }
  function buy(kind) {
    if (rwBusy || !D.current()) return;
    var id = RW.roll(D.stickers());
    if (!id || !D.buySticker(kind, RW.COST[kind], id)) return;
    rwBusy = true; rwLast = null;
    showReward('draw');
    refreshBarAny();
    setTimeout(function () {
      rwBusy = false; rwLast = id; SND.fx('fan');
      var s = RW.byId(id);
      D.log({ room: '스티커 뽑기', text: s.name + ' 스티커를 뽑았어요' + (s.g ? ' (' + RW.GRADE[s.g] + ')' : ''), stars: 0, kind: kind });
      if (overlay && overlay.getAttribute('data-kind') === 'reward' && rwTab === 'draw') showReward('draw', '[data-buy="' + kind + '"]');
    }, 1100);
  }
  /* 계정 기록을 받아 합쳤거나 저장 상태가 바뀌면 화면을 맞춤(놀이 중에는 맨 위 줄만) */
  D.onChange(function () {
    /* 다른 기기에서 오늘 도장을 이미 찍었으면 도장 창을 닫음 */
    if (overlay && overlay.getAttribute('data-kind') === 'attend' && overlay.querySelector('[data-do=stamp]') && attend()[dayKey()]) { closeOverlay(); return home(); }
    if (overlay && overlay.getAttribute('data-kind') === 'reward') { if (!rwBusy) showReward(); refreshBarAny(); return; }
    if (overlay) return;
    if (root.className === 'at-home') return home();
    var b = document.getElementById('pgBar'), id = (location.hash || '').replace('#', ''), f = itemOf(id);
    if (b && f) b.innerHTML = barHTML(f.item.name, f.room.name);
  });
  /* ---------- 누가 할까요 ----------
     이 기기 방식: 캐릭터를 누르면 그 사람으로 시작, 연필을 누르면 이름 · 캐릭터 고치기.
     계정 방식: 이 기기에서 로그인한 사람 카드(누르면 바로 들어감) + 새로 만들기 · 로그인 · 비밀번호 찾기. */
  var PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="2"/></svg>';
  function showWho() {
    var list = D.profiles(), cur = D.current(), h = '<h3>누가 할까요?</h3>';
    if (ACCT) h += '<p class="pg-who-sub">' + (list.length ? '이 기기에서 쓴 사람 — 누르면 바로 들어가요' : '처음이면 [새로 만들기], 계정이 있으면 [로그인]을 눌러요') + '</p>';
    h += '<div class="pg-who">';
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      h += '<div class="pg-who-c' + (cur && cur.id === p.id ? ' on' : '') + '">' +
        '<button class="pg-who-pick" data-pick="' + p.id + '" type="button">' + AV.html(p.avatar, cur && cur.id === p.id ? '' : 'still') + '<span>' + esc(p.name) + (p.needPw ? ' 🔒' : '') + '</span>' +
        (ACCT ? '<small class="pg-who-id">' + esc(p.login || '') + '</small>' : '') + '</button>' +
        (ACCT ? '<button class="pg-who-edit pg-who-x" data-unlink="' + p.id + '" type="button" aria-label="' + esc(p.name) + ' 이 기기에서 빼기">✕</button>'
          : '<button class="pg-who-edit" data-edit="' + p.id + '" type="button" aria-label="' + esc(p.name) + ' 고치기">' + PENCIL + '</button>') + '</div>';
    }
    if (ACCT) {
      h += '<div class="pg-who-c"><button class="pg-who-pick add" data-do="signup" type="button"><span class="pg-plus">+</span><span>새로 만들기</span></button></div>' +
        '<div class="pg-who-c"><button class="pg-who-pick add" data-do="login" type="button"><span class="pg-plus">🔑</span><span>로그인</span></button></div></div>' +
        '<button class="pg-link" data-do="forgot" type="button">비밀번호를 잊었어요</button>';
      var s = D.sync();
      if (s.state === 'offline') h += '<p class="pg-sync warn">저장소에 연결이 안 돼요. 이 기기에서 쓴 사람은 그대로 들어갈 수 있어요. 새로 만들기 · 로그인은 연결된 뒤에 돼요.</p>';
    } else h += '<div class="pg-who-c"><button class="pg-who-pick add" data-do="add" type="button"><span class="pg-plus">+</span><span>추가하기</span></button></div></div>';
    if (cur && !cur.needPw) h += '<button class="pg-btn" data-do="close" type="button">닫기</button>';
    showOverlay(h, 'wide');
    overlay.setAttribute('data-kind', 'who');
  }
  function showEdit(id) {
    var p = id ? D.find(id) : null, av = p ? AV.parse(p.avatar).base : 'k1', h = '<h3>' + (p ? '고치기' : '추가하기') + '</h3>';
    h += '<form class="pg-edit" id="pgEdit" data-id="' + (p ? p.id : '') + '" data-av="' + av + '">' + avGrid(av) +
      '<label for="pgName">이름</label><div class="pg-add-row"><input id="pgName" maxlength="8" autocomplete="off" value="' + (p ? esc(p.name) : '') + '">' +
      '<button class="pg-btn go" type="submit">' + (p ? '저장' : '만들기') + '</button></div></form>' +
      '<button class="pg-btn" data-do="who" type="button">돌아가기</button>';
    showOverlay(h);
    var inp = document.getElementById('pgName');
    if (inp) { inp.focus(); try { inp.select(); } catch (e) {} }
  }
  /* 기본 캐릭터 12종 고르기 칸(남자아이 · 여자아이 · 어른) */
  function avGrid(sel) {
    var h = '';
    AV.GROUPS.forEach(function (g) {
      h += '<p class="pg-avs-h">' + g[1] + '</p><div class="pg-avs">';
      AV.list.forEach(function (a) {
        if (a.group !== g[0]) return;
        h += '<button type="button" class="pg-av-b" data-av="' + a.id + '" aria-pressed="' + (a.id === sel) + '">' + AV.html(a.id, 'face') + '<span>' + a.label + '</span></button>';
      });
      h += '</div>';
    });
    return '<div class="pg-avg">' + h + '</div>';
  }

  /* ---------- 계정: 새로 만들기 · 로그인 · 비밀번호 찾기 ---------- */
  var ERR = {
    login: '아이디는 한글 · 영어 · 숫자로 2~12자예요(띄어쓰기 · 기호 없이).',
    pw: '비밀번호는 4자 이상이에요.',
    name: '이름은 1~8자예요(기호는 빼 주세요).',
    birth: '생년월일을 골라 주세요.',
    taken: '이미 있는 아이디예요. 다른 아이디를 써 주세요.',
    nouser: '그런 아이디가 없어요. 아이디를 다시 확인해 주세요.',
    badpw: '비밀번호가 달라요. 다시 해 보세요.',
    match: '이름이나 생년월일이 달라요.',
    big: '기록이 너무 커서 저장하지 못했어요.',
    auth: '다시 로그인해 주세요.',
    nofn: '이 기능은 관리자가 Supabase 에 추가 SQL(update_01_계정수정.sql)을 실행해야 쓸 수 있어요.',
    net: '저장소에 연결이 안 돼요. 인터넷을 확인해 주세요. (저장소가 쉬는 중일 수도 있어요 — 어른에게 알려 주세요)'
  };
  function errText(r) { return r && r.err === 'lock' ? '여러 번 틀려서 잠깐 쉬어요. ' + (r.wait || 60) + '초 뒤에 다시 해 보세요.' : (ERR[r && r.err] || '잘 안 됐어요. 다시 해 보세요.'); }
  function setErr(t) { var e = document.getElementById('pgErr'); if (e) e.textContent = t || ''; }
  function busy(form, on) {
    var b = form && form.querySelector('button[type="submit"]');
    if (!b) return;
    if (on) { b.dataset.t = b.textContent; b.textContent = '잠깐만요…'; b.disabled = true; }
    else { b.textContent = b.dataset.t || b.textContent; b.disabled = false; }
  }
  function pwField(id, label, hint) {
    return '<label for="' + id + '">' + label + (hint ? ' <small>' + hint + '</small>' : '') + '</label>' +
      '<input id="' + id + '" type="password" maxlength="30" autocomplete="off">' +
      '<label class="pg-chk"><input type="checkbox" data-showpw="' + id + '"> 비밀번호 보이기</label>';
  }
  function birthField(pre, val) {
    var v = (val || '').split('-'), y = new Date().getFullYear(), h = '<label>생년월일</label><div class="pg-birth">', i;
    h += '<select id="' + pre + 'Y" aria-label="태어난 해"><option value="">년</option>';
    for (i = y; i >= 1930; i--) h += '<option' + (String(i) === v[0] ? ' selected' : '') + '>' + i + '</option>';
    h += '</select><select id="' + pre + 'M" aria-label="태어난 달"><option value="">월</option>';
    for (i = 1; i <= 12; i++) h += '<option value="' + i + '"' + (+v[1] === i ? ' selected' : '') + '>' + i + '월</option>';
    h += '</select><select id="' + pre + 'D" aria-label="태어난 날"><option value="">일</option>';
    for (i = 1; i <= 31; i++) h += '<option value="' + i + '"' + (+v[2] === i ? ' selected' : '') + '>' + i + '일</option>';
    return h + '</select></div>';
  }
  function readBirth(pre) {
    var y = val(pre + 'Y'), m = +val(pre + 'M'), d = +val(pre + 'D');
    if (!y || !m || !d) return '';
    var t = new Date(+y, m - 1, d);
    if (t.getMonth() !== m - 1 || t > new Date()) return '';
    return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
  }
  function val(id) { var e = document.getElementById(id); return e ? e.value : ''; }
  function checkLogin(l) { return /^[a-z0-9가-힣]{2,12}$/.test(String(l).trim().toLowerCase()); }
  function checkName(n) { n = String(n).trim(); return n.length >= 1 && n.length <= 8 && !/[<>"'&`\\]/.test(n); }

  var su = null;   // 새로 만들기에서 넣은 값(캐릭터 고르기로 넘어갈 때 보관)
  function showSignup() {
    var o = su || {}, olds = D.oldProfiles(), h = '<h3>새로 만들기</h3><form class="pg-edit pg-form" id="pgSignup">' +
      '<label for="suLogin">아이디 <small>한글 · 영어 · 숫자 2~12자</small></label><input id="suLogin" maxlength="12" autocomplete="off" autocapitalize="off" value="' + esc(o.login || '') + '">' +
      pwField('suPw', '비밀번호', '4자 이상 — 숫자만 써도 돼요') +
      '<label for="suName">이름 <small>비밀번호를 찾을 때 써요</small></label><input id="suName" maxlength="8" autocomplete="off" value="' + esc(o.name || '') + '">' +
      birthField('suB', o.birth);
    if (olds.length) {
      h += '<label for="suImport">이 기기 예전 기록 가져오기 <small>별 · 스티커 · 진도</small></label><select id="suImport"><option value="">가져오지 않음</option>';
      olds.forEach(function (q) { h += '<option value="' + q.id + '"' + (o.importId === q.id ? ' selected' : '') + '>' + esc(q.name) + ' (공부 별 ' + q.study + ' · 놀이 별 ' + q.play + ')' + (q.imported ? ' — 이미 ' + esc(q.imported) + '(으)로 가져감' : '') + '</option>'; });
      h += '</select>';
    }
    h += '<p class="pg-err" id="pgErr" role="alert"></p><button class="pg-btn go" type="submit">다음: 캐릭터 고르기 ▶</button></form>' +
      '<button class="pg-btn" data-do="who" type="button">돌아가기</button>';
    showOverlay(h);
    if (o.pw) document.getElementById('suPw').value = o.pw;
  }
  function showSignupAv() {
    showOverlay('<h3>캐릭터 고르기</h3><p class="pg-who-sub">나중에 \'내 캐릭터\'에서 언제든 바꿀 수 있어요</p>' +
      '<form class="pg-edit pg-form" id="pgSignupAv" data-av="' + (su.avatar || 'k1') + '">' + avGrid(su.avatar || 'k1') +
      '<p class="pg-err" id="pgErr" role="alert"></p><button class="pg-btn go" type="submit">만들기</button></form>' +
      '<button class="pg-btn" data-do="signup-back" type="button">◀ 앞으로</button>', 'wide');
  }
  function showLogin(login, note) {
    showOverlay('<h3>로그인</h3>' + (note ? '<p class="pg-who-sub">' + esc(note) + '</p>' : '') +
      '<form class="pg-edit pg-form" id="pgLogin"><label for="liLogin">아이디</label><input id="liLogin" maxlength="12" autocomplete="off" autocapitalize="off" value="' + esc(login || '') + '">' +
      pwField('liPw', '비밀번호') + '<p class="pg-err" id="pgErr" role="alert"></p><button class="pg-btn go" type="submit">들어가기</button></form>' +
      '<button class="pg-link" data-do="forgot" type="button">비밀번호를 잊었어요</button>' +
      '<button class="pg-btn" data-do="who" type="button">돌아가기</button>');
    if (login) document.getElementById('liPw').focus();
  }
  var fp = null;   // 비밀번호 찾기에서 넣은 이름 · 생년월일
  function showForgot() {
    var o = fp || {};
    showOverlay('<h3>비밀번호 찾기</h3><p class="pg-who-sub">계정을 만들 때 넣은 이름과 생년월일을 넣어요</p>' +
      '<form class="pg-edit pg-form" id="pgFind"><label for="fpName">이름</label><input id="fpName" maxlength="8" autocomplete="off" value="' + esc(o.name || '') + '">' +
      birthField('fpB', o.birth) + '<p class="pg-err" id="pgErr" role="alert"></p><button class="pg-btn go" type="submit">찾기</button></form>' +
      '<button class="pg-btn" data-do="who" type="button">돌아가기</button>');
  }
  function showFound(logins) {
    var h = '<h3>내 아이디 고르기</h3><p class="pg-who-sub">' + esc(fp.name) + ' 이름으로 만든 아이디예요. 내 것을 눌러요</p><div class="pg-ids">';
    logins.forEach(function (l) { h += '<button class="pg-btn" data-rsid="' + esc(l) + '" type="button">' + esc(l) + '</button>'; });
    showOverlay(h + '</div><button class="pg-btn" data-do="forgot" type="button">◀ 앞으로</button>');
  }
  function showReset() {
    showOverlay('<h3>새 비밀번호 정하기</h3><p class="pg-who-sub">아이디: <b>' + esc(fp.login) + '</b></p>' +
      '<form class="pg-edit pg-form" id="pgReset">' + pwField('rsPw', '새 비밀번호', '4자 이상 — 숫자만 써도 돼요') +
      '<p class="pg-err" id="pgErr" role="alert"></p><button class="pg-btn go" type="submit">바꾸고 들어가기</button></form>' +
      '<button class="pg-btn" data-do="who" type="button">돌아가기</button>');
  }
  /* 내 정보 고치기(계정 방식): 아이디 · 이름 · 생년월일 · 비밀번호. 지금 비밀번호를 넣어야 저장됨 */
  function showMyInfo() {
    showOverlay('<h3>내 정보 고치기</h3><p class="pg-who-sub">불러오는 중…</p><button class="pg-btn" data-do="me" type="button">돌아가기</button>');
    overlay.setAttribute('data-kind', 'myinfo');
    D.profileInfo().then(function (r) {
      if (!overlay || overlay.getAttribute('data-kind') !== 'myinfo') return;
      if (!r.ok) {
        showOverlay('<h3>내 정보 고치기</h3><p class="pg-err">' + esc(errText(r)) + '</p><button class="pg-btn" data-do="me" type="button">돌아가기</button>');
        return;
      }
      showOverlay('<h3>내 정보 고치기</h3><form class="pg-edit pg-form" id="pgMyInfo">' +
        '<label for="miLogin">아이디 <small>한글 · 영어 · 숫자 2~12자</small></label><input id="miLogin" maxlength="12" autocomplete="off" autocapitalize="off" value="' + esc(r.login) + '">' +
        '<label for="miName">이름 <small>비밀번호를 찾을 때 써요</small></label><input id="miName" maxlength="8" autocomplete="off" value="' + esc(r.name) + '">' +
        birthField('miB', r.birth) +
        '<label for="miNew">새 비밀번호 <small>바꿀 때만 — 비워 두면 그대로</small></label><input id="miNew" type="password" maxlength="30" autocomplete="off">' +
        '<label class="pg-chk"><input type="checkbox" data-showpw="miNew"> 새 비밀번호 보이기</label>' +
        '<label for="miPw">지금 비밀번호 <small>꼭 넣어야 저장돼요</small></label><input id="miPw" type="password" maxlength="30" autocomplete="off">' +
        '<p class="pg-err" id="pgErr" role="alert"></p><button class="pg-btn go" type="submit">저장</button></form>' +
        '<button class="pg-btn" data-do="me" type="button">돌아가기</button>');
      overlay.setAttribute('data-kind', 'myinfo');
    });
  }
  function entered() { su = null; fp = null; closeOverlay(); route(); ping(); }
  function showUnlink(id) {
    var p = D.find(id); if (!p) return;
    showOverlay('<div class="pg-who-one">' + AV.html(p.avatar) + '</div><h3>' + esc(p.name) + ' 빼기</h3>' +
      '<p>이 기기에서만 빼요. 계정과 기록은 그대로 있고, 다시 로그인하면 돌아와요.</p>' +
      '<button class="pg-btn go" data-unlink-ok="' + p.id + '" type="button">이 기기에서 빼기</button>' +
      '<button class="pg-btn" data-do="who" type="button">돌아가기</button>');
  }

  /* ---------- 내 캐릭터: 캐릭터 바꾸기 · 꾸미기 · 선물 상자 ----------
     선물 상자 = 처음 1개 + 공부 별 5개마다 1개 + 레벨이 오를 때마다 1개 + 출석 도장 7개마다 1개. 열면 아직 없는 꾸미기 하나가 나오고 바로 입혀짐.
     헤어스타일(모양 · 색)과 피부색은 처음부터 모두 고를 수 있고(AV.free), 나머지(AV.GIFTS)만 선물 상자에서 나옴. 바지 · 신발을 안 고르면 옷에 맞는 것이 저절로. */
  var GIFT_STUDY = 5, meTab = 'base', meBusy = false, meGot = null, meAct = 0, NONE = { top: '원래 옷', bot: '옷에 맞게', shoe: '옷에 맞게' };
  function gifts() {
    var p = D.current(); if (!p) return { earned: 0, left: 0, need: 0 };
    var st = p.study || 0, earned = 1 + Math.floor(st / GIFT_STUDY) + (RW.levelOf(D.total()).lv - 1) + Math.floor(attendN() / ATT_N);
    return { earned: earned, left: Math.max(0, earned - (D.deco().used || 0)), need: GIFT_STUDY - st % GIFT_STUDY };
  }
  function giftBox() {
    var d = D.deco(), n = 0, i;
    for (i in d.own) if (AV.item(i) && !AV.free(i)) n++;
    if (meBusy) return '<div class="pg-gift"><div class="pg-giftbox pg-shake">🎁</div><p>두근두근…</p></div>';
    var g = gifts(), all = n >= AV.GIFTS.length, h = '<div class="pg-gift">';
    if (meGot) {
      var it = AV.item(meGot);
      h += '<div class="pg-got">' + AV.itemHtml(meGot, D.current().avatar) + '<b>' + esc(it.name) + '</b><span>새 꾸미기! 바로 입었어요</span></div>';
      if (g.left && !all) h += '<button class="pg-btn go" data-do="gift" type="button">🎁 다음 상자 열기 <b>' + g.left + '개</b></button>';
      return h + '</div>';
    }
    if (all) h += '<p>꾸미기를 모두 모았어요! 대단해요!</p>';
    else if (g.left) h += '<button class="pg-btn go" data-do="gift" type="button">🎁 선물 상자 열기 <b>' + g.left + '개</b></button>';
    else h += '<div class="pg-giftbox off">🎁</div><p>공부 별 <b>' + g.need + '개</b> 더 모으면 선물 상자가 와요</p>';
    return h + '<small>꾸미기 ' + n + ' / ' + AV.GIFTS.length + ' · 공부 별 ' + GIFT_STUDY + '개마다, 레벨이 오를 때마다, 출석 도장 ' + ATT_N + '개마다 선물이 와요</small></div>';
  }
  /* 색 고르기 줄(피부색 · 머리색) */
  function swatchRow(title, list, now) {
    return '<p class="pg-avs-h">' + title + '</p><div class="pg-sws">' + list.map(function (c) {
      return '<button type="button" class="pg-sw" data-wear="' + c.slot + ':' + c.id + '" aria-pressed="' + (c.id === now) + '" aria-label="' + c.name + '" title="' + c.name + '"><i style="background:linear-gradient(135deg,' + c.color + ' 62%,' + c.hi + ' 62%)"></i></button>';
    }).join('') + '</div>';
  }
  function showMe(tab) {
    var p = D.current(); if (!p) return showWho();
    if (tab) meTab = tab;
    var a = AV.parse(p.avatar), look = AV.look(p.avatar), own = D.deco().own, tabs = [['base', '캐릭터']].concat(AV.SLOTS), th = '<div class="pg-tabs" role="tablist">', grid = '';
    tabs.forEach(function (t) { th += '<button class="pg-tab' + (meTab === t[0] ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (meTab === t[0]) + '" data-metab="' + t[0] + '">' + t[1] + '</button>'; });
    if (meTab === 'base') {
      grid += swatchRow('피부색', AV.SKINS, look.skin);
      AV.GROUPS.forEach(function (g) {
        grid += '<p class="pg-avs-h">' + g[1] + '</p><div class="pg-avs pg-deco">';
        AV.list.forEach(function (b) {
          if (b.group === g[0]) grid += '<button type="button" class="pg-av-b" data-wear="base:' + b.id + '" aria-pressed="' + (a.base === b.id) + '">' + AV.faceHtml(p.avatar, b.id) + '<span>' + b.label + '</span></button>';
        });
        grid += '</div>';
      });
    } else {
      var hair = meTab === 'hair';       /* 머리는 늘 하나를 하고 있으므로 '안 하기' 가 없음 */
      grid += (hair ? swatchRow('머리색', AV.COLORS, look.hc) + '<p class="pg-avs-h">머리 모양</p>' : '') + '<div class="pg-avs pg-deco">';
      if (!hair) grid += '<button type="button" class="pg-av-b" data-wear="' + meTab + ':" aria-pressed="' + !a.wear[meTab] + '"><span class="pg-none">' + (NONE[meTab] ? '처음' : '없음') + '</span><span>' + (NONE[meTab] || '안 하기') + '</span></button>';
      AV.ITEMS.forEach(function (it) {
        if (it.slot !== meTab) return;
        if (own[it.id] || AV.free(it.id)) grid += '<button type="button" class="pg-av-b" data-wear="' + meTab + ':' + it.id + '" aria-pressed="' + ((hair ? look.hair : a.wear[meTab]) === it.id) + '">' + AV.itemHtml(it.id, p.avatar) + '<span>' + esc(it.name) + '</span></button>';
        else grid += '<div class="pg-av-b lock" title="선물 상자에서 나와요"><span class="pg-none">?</span><span>???</span></div>';
      });
      grid += '</div>';
    }
    showOverlay(meTop('me') +
      '<div class="pg-me-cols"><div class="pg-me"><button class="pg-me-av" data-do="meact" type="button" aria-label="캐릭터 움직이기">' + AV.html(p.avatar) + '</button>' + giftBox() + '</div>' +
      '<div class="pg-me-r">' + th + '</div><div class="pg-me-grid">' + grid + '</div></div></div>' +
      (ACCT ? '<p class="pg-who-sub">아이디 ' + esc(p.login || '') + '</p>' : '') +
      '<div class="pg-me-btns">' + (ACCT ? '<button class="pg-btn" data-do="myinfo" type="button">✏️ 내 정보 고치기</button>' : '') +
      '<button class="pg-btn" data-do="buddy" type="button" aria-pressed="' + !!D.load('buddy', true) + '">공부할 때 함께: <b>' + (D.load('buddy', true) ? '켬' : '끔') + '</b></button>' +
      '<button class="pg-btn" data-do="buddyp" type="button" aria-pressed="' + palOn() + '">놀이할 때 함께: <b>' + (palOn() ? '켬' : '끔') + '</b></button>' +
      '<button class="pg-btn" data-do="fx" type="button" aria-pressed="' + SND.on() + '">효과음: <b>' + (SND.on() ? '켬' : '끔') + '</b></button>' +
      '<button class="pg-btn" data-do="who" type="button">다른 사람으로 바꾸기</button><button class="pg-btn go" data-do="close" type="button">다 했어요</button></div>', 'wide me');
    overlay.setAttribute('data-kind', 'me');
  }
  /* 내 계정 창의 두 쪽: 내 캐릭터 · 나의 활동량 */
  function meTop(at) {
    return '<h3>' + esc(D.current().name) + (at === 'me' ? '의 캐릭터' : '의 활동량') + '</h3><div class="pg-tabs pg-metop" role="tablist">' + [['me', '🧒 내 캐릭터'], ['act', '📊 나의 활동량']].map(function (t) {
      return '<button class="pg-tab' + (t[0] === at ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (t[0] === at) + '" data-do="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
  }
  /* ---------- 나의 활동량(2027-01-01) ----------
     횟수는 활동 기록(D.log, 사람마다 최근 300개)을 방 · 놀이별로 셈, 시간은 act_time(위 tmTick). 출석 · 스티커 · 선물은 방의 놀이가 아니라 빠짐 */
  var actRoom = 'study', actBy = '', WD = ['일', '월', '화', '수', '목', '금', '토'];
  function mins(s) { var m = Math.round(s / 60); return !s ? '0분' : m < 1 ? '1분 미만' : m < 60 ? m + '분' : Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + m % 60 + '분' : ''); }
  function actData(R) {
    var by = {}, byId = {}, since = '', rows = [], days = [], now = new Date(), all = D.recent(D.current().id, 300), i;
    function back(n) { return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n); }
    var from7 = back(6).getTime(), from30 = back(29).getTime(), idx = {};
    for (i = 6; i >= 0; i--) { var d = back(i); idx[d.toDateString()] = days.length; days.push({ d: d, n: 0, t: 0 }); }
    R.items.forEach(function (it) { var r = { it: it, n7: 0, n30: 0, t7: 0, t30: 0, st: 0, last: 0 }; rows.push(r); byId[it.id] = r; by[it.name] = r; if (it.orig) by[it.orig] = r; });
    all.forEach(function (e) {
      var r = by[e.room]; if (!r) return;
      r.last = Math.max(r.last, e.at);
      if (e.at >= from30) { r.n30++; r.st += e.stars || 0; }
      if (e.at >= from7) { r.n7++; var k = idx[new Date(e.at).toDateString()]; if (k != null) days[k].n++; }
    });
    var tm = (D.load('act_time', null) || {}).best || {}, k30 = dayStr(back(29)), dk = {}, k;
    days.forEach(function (x, n) { dk[dayStr(x.d)] = n; });
    for (k in tm) {
      var a = k.split('|'), r = byId[a[1]]; if (!since || a[0] < since) since = a[0];
      if (!r || a[0] < k30) continue;
      r.t30 += tm[k]; if (dk[a[0]] != null) { r.t7 += tm[k]; days[dk[a[0]]].t += tm[k]; }
    }
    return { since: since > k30 ? since : '', rows: rows, days: days, cut: all.length >= 300 && all[all.length - 1].at > from30 };
  }
  function showAct(room, sel) {
    if (!D.current()) return showWho();
    if (room) actRoom = room;
    var R = ROOMS.filter(function (r) { return r.id === actRoom; })[0], A = actData(R), study = R.id === 'study', max = 1, n7 = 0, t7 = 0, on = 0, h = '';
    A.days.forEach(function (d) { n7 += d.n; t7 += d.t; if (d.n || d.t >= 60) on++; });
    var by = actBy || (t7 ? 't' : 'n'), timed = by === 't';      /* 고르기 전에는 시간이 있으면 시간, 없으면 횟수 */
    A.days.forEach(function (d) { max = Math.max(max, d[by]); });
    h += '<div class="pg-tabs" role="tablist">' + ROOMS.map(function (r) { return '<button class="pg-tab' + (r === R ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (r === R) + '" data-actroom="' + r.id + '"><i class="pg-star ' + r.id + '"></i>' + r.name + '</button>'; }).join('') + '</div>';
    h += '<div class="pg-act-k">' + [['오늘 · ' + A.days[6].n + '번 끝냄', mins(A.days[6].t)], ['최근 7일 · ' + n7 + '번 끝냄', mins(t7)], ['7일 가운데 한 날', on + '일'], ['지금까지 모은 ' + (study ? '공부' : '놀이') + ' 별', D.stars(R.id) + '개']].map(function (k) { return '<div><b>' + k[1] + '</b><span>' + k[0] + '</span></div>'; }).join('') + '</div>';
    h += '<section class="pg-act-box"><div class="pg-act-h"><h4>날마다 ' + (study ? '공부' : '놀이') + (timed ? '를 얼마나 했나요?' : '를 몇 번 끝냈나요?') + '</h4>' + [['t', '시간'], ['n', '횟수']].map(function (x) { return '<button class="pg-tab' + (x[0] === by ? ' on' : '') + '" type="button" aria-pressed="' + (x[0] === by) + '" data-actby="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="pg-act-c ' + R.id + '">' + A.days.map(function (d, i) {
      var t = (d.d.getMonth() + 1) + '/' + d.d.getDate();
      return '<div title="' + t + ' ' + WD[d.d.getDay()] + '요일 ' + mins(d.t) + ' · ' + d.n + '번"><b>' + (!d[by] ? '' : timed ? mins(d.t).replace('1분 미만', '<1분'.replace('<', '&lt;')) : d.n) + '</b><i style="height:' + (d[by] ? Math.max(6, Math.round(d[by] / max * 100)) : 0) + 'px"></i><span>' + (i === 6 ? '오늘' : WD[d.d.getDay()]) + '<small>' + t + '</small></span></div>';
    }).join('') + '</div></section>';
    var did = A.rows.filter(function (r) { return r.n30 || r.t30; }).sort(function (a, b) { return b.t30 - a.t30 || b.n30 - a.n30 || b.last - a.last; }), not = A.rows.filter(function (r) { return !r.n30 && !r.t30 && r.it.mount; });
    h += '<section class="pg-act-box"><h4>' + (study ? '과목' : '놀이') + '마다</h4>' + (did.length ? '<table class="pg-act-t"><thead><tr><th>' + (study ? '과목' : '놀이') + '</th><th>7일</th><th>30일</th><th>받은 별</th><th>마지막 끝냄</th></tr></thead><tbody>' + did.map(function (r) {
      var lv = study && D.load('lv_' + r.it.id, null);
      return '<tr><th>' + esc(r.it.name) + (lv && lv.pick ? ' <small>' + (lv.name || lv.pick + '단계') + '</small>' : '') + '</th><td>' + mins(r.t7) + '<small>' + r.n7 + '번</small></td><td>' + mins(r.t30) + '<small>' + r.n30 + '번</small></td><td>' + (r.st ? '★ ' + r.st : '-') + '</td><td>' + (r.last ? when(r.last) : '-') + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p class="pg-log-empty">최근 30일 기록이 없어요. ' + (study ? '공부를' : '놀이를') + ' 끝내면 여기에 나와요.</p>') +
      (did.length && not.length ? '<p class="pg-act-no">최근 30일에 안 한 것: ' + not.map(function (r) { return esc(r.it.name); }).join(' · ') + '</p>' : '') + '</section>';
    h += '<p class="pg-draw-hint">횟수는 끝까지 한 것만 세고, 시간은 화면을 켜고 하는 동안만 재요(3분 동안 안 누르면 멈춰요). 받은 별은 최근 30일 것이에요.' + (A.since ? ' 시간은 ' + (+A.since.slice(5, 7)) + '월 ' + (+A.since.slice(8)) + '일부터 재기 시작했어요.' : '') + (A.cut ? ' 활동 기록은 최근 300개까지만 남아서, 30일 숫자는 실제보다 적을 수 있어요.' : '') + '</p>';
    showOverlay(meTop('act') + h + '<button class="pg-btn go" data-do="close" type="button">다 봤어요</button>', 'wide act');
    overlay.setAttribute('data-kind', 'act');
    var f = overlay.querySelector(sel || '[data-actroom].on'); if (f) f.focus();
  }
  function meMove(name, ms) { AV.act(overlay && overlay.querySelector('.pg-me-av .pg-av'), name, ms); }
  function openGift() {
    if (meBusy || !gifts().left) return;
    var own = D.deco().own, pool = AV.GIFTS.filter(function (it) { return !own[it.id]; });
    if (!pool.length) return;
    var it = pool[Math.floor(Math.random() * pool.length)];
    if (!D.openGift(it.id)) return;
    meBusy = true; meGot = null; showMe();
    setTimeout(function () {
      SND.fx('fan');
      meBusy = false; meGot = it.id; meTab = it.slot;
      D.log({ room: '내 캐릭터', text: '선물 상자에서 ' + it.name + '을(를) 받았어요', stars: 0, kind: '' });
      refreshBarAny();
      if (overlay && overlay.getAttribute('data-kind') === 'me') { showMe(); meMove('happy', 1900); }
    }, 1000);
  }

  /* ---------- 지금 접속한 사람 · 초대 (계정 방식) ---------- */
  function placeName() {
    var f = itemOf((location.hash || '').replace('#', ''));
    return f && f.item.mount ? f.item.name : '첫 화면';
  }
  /* 이름 뒤 '이/가' (받침 있으면 이) */
  function iga(n) { var c = String(n).charCodeAt(String(n).length - 1); return n + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : c >= 0xAC00 && c <= 0xD7A3 ? '가' : '이(가)'); }
  var shownInv = {}, shownAns = {};
  function ping() {
    if (!ACCT) return;
    D.ping(placeName()).then(function (r) {
      if (!r) return;
      var was = JSON.stringify([online, inbox]);
      online = r.online;
      inbox = r.invites;
      /* 내가 보낸 초대의 답(한 번씩만 알림) */
      r.answers.forEach(function (a) {
        var k = a.id + a.status; if (shownAns[k]) return; shownAns[k] = 1;
        var nm = esc(iga(a.to)); toast(a.status === 'declined' ? nm + ' 다음에 하재요' : a.status === 'wait' ? nm + ' 조금 뒤에 온대요' : nm + ' 들어와요!');
      });
      /* 새로 온 초대 → 창(지금 보고 있는 창이 초대 창이 아니면) */
      var fresh = null;
      inbox.forEach(function (i) { if (i.status === 'pending' && !shownInv[i.id]) fresh = fresh || i; });
      if (fresh) { shownInv[fresh.id] = 1; showInvite(fresh); }
      if (JSON.stringify([online, inbox]) === was) return;
      refreshBarAny();
      if (overlay && overlay.getAttribute('data-kind') === 'online') showOnline();
      if (overlay && overlay.getAttribute('data-kind') === 'inbox') showInbox();
    });
  }
  function showOnline() {
    var list = online || [], me = D.current(), h = '<h3>지금 접속한 사람 ' + list.length + '명</h3><ul class="pg-online">';
    list.forEach(function (o) {
      h += '<li' + (o.me ? ' class="me"' : '') + '>' + AV.html(o.avatar, 'small') + '<b>' + esc(o.name) + (o.me ? ' <small>(나)</small>' : '') + '</b><span>' + esc(o.place || '') + '</span>' +
        (!o.me && me ? '<button class="pg-btn small" data-invite="' + o.id + '" type="button">함께하기 초대</button>' : '') + '</li>';
    });
    showOverlay(h + '</ul><p class="pg-who-sub">10초마다 새로 봐요 · 초대하면 그 사람 화면에 초대 창이 떠요</p><button class="pg-btn" data-do="close" type="button">닫기</button>');
    overlay.setAttribute('data-kind', 'online');
  }
  /* 초대하기: 어떤 놀이로 부를지 고르기 */
  var invWho = null;
  function showInvitePick(who) {
    invWho = who;
    var h = '<div class="pg-who-one">' + AV.html(who.avatar) + '</div><h3>' + esc(who.name) + ' 초대</h3><p>어떤 놀이를 함께할까요?</p><div class="pg-inv-games">';
    for (var g in NET_GAMES) { var it = itemOf(g); if (it && it.item.mount) h += '<button class="pg-btn" data-invgame="' + g + '" type="button">' + esc(NET_GAMES[g]) + '</button>'; }
    showOverlay(h + '</div><p class="pg-who-sub">고르면 그 놀이의 대기실이 열리고, ' + esc(who.name) + '의 화면에 초대 창이 떠요</p><button class="pg-btn" data-do="close" type="button">닫기</button>', 'wide');
    overlay.setAttribute('data-kind', 'invpick');
    var f = overlay.querySelector('[data-invgame]'); if (f) f.focus();
  }
  /* 초대 받기: [지금 이동] [대기 요청] [거절] */
  function showInvite(i) {
    var g = NET_GAMES[i.game] || '놀이';
    showOverlay('<div class="pg-who-one">' + AV.html(i.from.avatar) + '</div><h3>함께하기 초대</h3>' +
      '<p><b>' + esc(iga(i.from.name)) + '</b> <b>' + esc(g) + '</b>에 함께하자고 초대했어요</p>' +
      '<p class="pg-err" id="pgErr" role="alert"></p>' +
      '<div class="pg-inv-btns"><button class="pg-btn go" data-ans="go" data-inv="' + i.id + '" type="button">지금 이동</button>' +
      '<button class="pg-btn" data-ans="wait" data-inv="' + i.id + '" type="button">대기 요청</button>' +
      '<button class="pg-btn" data-ans="no" data-inv="' + i.id + '" type="button">거절</button></div>' +
      '<p class="pg-who-sub">대기 요청을 하면 맨 위 \'📨 초대\'에 남아요. 10분 안에 들어가면 돼요</p>', 'invite');
    overlay.setAttribute('data-kind', 'invite');
    if (SND.on()) beepIn();
  }
  function showInbox() {
    var h = '<h3>받은 초대</h3>';
    if (!inbox.length) h += '<p>지금 받은 초대가 없어요.</p>';
    inbox.forEach(function (i) {
      h += '<div class="pg-inv-row">' + AV.html(i.from.avatar, 'small') + '<span><b>' + esc(i.from.name) + '</b> · ' + esc(NET_GAMES[i.game] || '놀이') + (i.status === 'wait' ? ' <small>(대기 요청함)</small>' : '') + '</span>' +
        '<button class="pg-btn go small" data-ans="go" data-inv="' + i.id + '" type="button">지금 이동</button><button class="pg-btn small" data-ans="no" data-inv="' + i.id + '" type="button">거절</button></div>';
    });
    showOverlay(h + '<p class="pg-err" id="pgErr" role="alert"></p><button class="pg-btn" data-do="close" type="button">닫기</button>', 'wide');
    overlay.setAttribute('data-kind', 'inbox');
  }
  function answer(id, ans) {
    var inv = null; inbox.forEach(function (i) { if (String(i.id) === String(id)) inv = i; });
    D.net.answer(+id, ans).then(function (r) {
      if (!r.ok) {
        setErr(r.err === 'gone' ? '이 초대는 끝났어요(시간이 지났거나 판이 접혔어요).' : r.err === 'net' ? ERR.net : '잘 안 됐어요. 다시 해 보세요.');
        if (r.err === 'gone') { inbox = inbox.filter(function (x) { return x !== inv; }); refreshBarAny(); }
        return;
      }
      inbox = inbox.filter(function (x) { return x !== inv; });
      if (ans === 'go') return goPlay(r.game, { join: r.room });
      closeOverlay(); refreshBarAny();
      if (ans === 'wait') { inbox.push({ id: inv.id, room: inv.room, game: inv.game, status: 'wait', from: inv.from }); refreshBarAny(); toast('맨 위 📨 초대를 누르면 들어갈 수 있어요'); }
    });
  }
  /* 함께하기 놀이 열기(이미 그 놀이 안이면 다시 열기) */
  function goPlay(game, cmd) {
    joinCmd = cmd;
    closeOverlay();
    if ((location.hash || '').replace('#', '') === game) route(); else location.hash = '#' + game;
  }
  var toastT = null;
  function toast(msg) {
    var t = document.getElementById('pgToast');
    if (!t) { t = document.createElement('div'); t.id = 'pgToast'; t.className = 'pg-toast'; }
    if (t.parentNode !== root) root.appendChild(t);
    t.innerHTML = msg; t.hidden = false;
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { t.hidden = true; }, 3200);
  }
  var bac = null;
  function beepIn() {
    try {
      bac = bac || new (window.AudioContext || window.webkitAudioContext)();
      [523, 659, 784].forEach(function (f, k) {
        var o = bac.createOscillator(), g = bac.createGain(), t = bac.currentTime + k * .13;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
        o.connect(g); g.connect(bac.destination); o.start(t); o.stop(t + .22);
      });
    } catch (e) {}
  }
  if (ACCT) {
    setInterval(function () { if (document.visibilityState !== 'hidden') ping(); }, 10000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') ping(); });
  }

  /* ---------- 눌렀을 때 ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-item],[data-do],[data-go],[data-pick],[data-edit],[data-unlink],[data-unlink-ok],[data-rtab],[data-metab],[data-actroom],[data-actby],[data-wear],[data-rsid],[data-buy],[data-invite],[data-invgame],[data-ans],.pg-av-b');
    if (!b || b.disabled) return;
    var d = b.dataset;
    if (d.ans) { b.disabled = true; return answer(d.inv, d.ans); }
    if (d.invite) {
      var who = null; (online || []).forEach(function (o) { if (String(o.id) === d.invite) who = o; });
      if (who) showInvitePick(who);
      return;
    }
    if (d.invgame) {
      var w2 = invWho; invWho = null;
      if (w2) goPlay(d.invgame, { invite: { uid: w2.id, name: w2.name, avatar: w2.avatar } });
      return;
    }
    if (d.do === 'inbox') return showInbox();
    if (d.rtab) { rwLast = null; return showReward(d.rtab); }
    if (d.actroom) return showAct(d.actroom);
    if (d.actby) { actBy = d.actby; return showAct(null, '[data-actby].on'); }
    if (d.metab) { meGot = null; return showMe(d.metab); }
    if (d.wear !== undefined) {
      var w = d.wear.split(':');
      D.wear(w[0], w[1] || null); meGot = null;
      var g0 = overlay && overlay.querySelector('.pg-me-grid'), y0 = g0 ? g0.scrollTop : 0, s0 = overlay && overlay.querySelector('.pg-sheet'), y1 = s0 ? s0.scrollTop : 0;
      refreshBarAny(); showMe();
      g0 = overlay.querySelector('.pg-me-grid'); s0 = overlay.querySelector('.pg-sheet');
      if (w[1]) meMove('happy', 1300);
      var f0 = overlay && overlay.querySelector('[data-wear="' + d.wear + '"]'); if (f0) f0.focus({ preventScroll: true });
      g0.scrollTop = y0; s0.scrollTop = y1;      /* 고르던 자리 그대로 */
      return;
    }
    if (d.buy) return buy(d.buy);
    if (b.classList.contains('pg-av-b')) {
      var f = b.closest('form');
      if (!f) return;
      f.dataset.av = d.av;
      var all = f.querySelectorAll('.pg-av-b');
      for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-pressed', all[i] === b ? 'true' : 'false');
      return;
    }
    if (d.go) { location.hash = '#' + d.go; return; }
    if (d.pick) {
      var q = D.find(d.pick);
      if (q && q.needPw) return showLogin(q.login, '이 기기 열쇠가 풀렸어요. 비밀번호를 한 번 더 넣어 주세요.');
      D.choose(d.pick); closeOverlay(); route(); ping(); return;
    }
    if (d.edit) return showEdit(d.edit);
    if (d.unlink) return showUnlink(d.unlink);
    if (d.unlinkOk) { D.unlink(d.unlinkOk); online = null; route(); return showWho(); }
    if (d.rsid) { fp.login = d.rsid; return showReset(); }
    if (d.do === 'add') return showEdit(null);
    if (d.do === 'signup') { su = null; return showSignup(); }
    if (d.do === 'signup-back') return showSignup();
    if (d.do === 'login') return showLogin('');
    if (d.do === 'forgot') return showForgot();
    if (d.do === 'close') { var kind = overlay && overlay.getAttribute('data-kind'); closeOverlay(); meGot = null; if (kind === 'reward' || kind === 'me') refreshBarAny(); return; }
    if (d.do === 'fs') return fsSet(!fsOn());
    if (d.do === 'reward') { rwLast = null; return showReward('draw'); }
    if (d.do === 'me') { meGot = null; return showMe('base'); }
    if (d.do === 'act') { meGot = null; return showAct(); }
    if (d.do === 'meact') return meMove(['wave', 'happy', 'think'][meAct++ % 3], 2400);
    if (d.do === 'voice') { VO.toggle(function () { toast('이 기기에는 한국어 목소리가 없어서 읽어 줄 수 없어요'); }); refreshBarAny(); var vb = root.querySelector('[data-do=voice]'); if (vb) vb.focus(); return; }
    if (d.do === 'fx') { SND.set(!SND.on()); SND.fx('ok'); showMe(); var fb = overlay.querySelector('[data-do=fx]'); if (fb) fb.focus(); return; }
    if (d.do === 'buddyp') { D.save('buddy_play', !palOn()); budStart(); showMe(); var bp = overlay.querySelector('[data-do=buddyp]'); if (bp) bp.focus(); return; }
    if (d.do === 'buddy') { D.save('buddy', !D.load('buddy', true)); budStart(); showMe(); var bb = overlay.querySelector('[data-do=buddy]'); if (bb) bb.focus(); return; }
    if (d.do === 'gift') return openGift();
    if (d.do === 'stamp') return stampToday();
    if (d.do === 'myinfo') return showMyInfo();
    if (d.do === 'online') return showOnline();
    if (d.do === 'who') return showWho();
    if (d.item) {
      var it = itemOf(d.item).item, c = D.current();
      if (!c || c.needPw) return showWho();
      if (it.mount) location.hash = '#' + it.id; else showSoon(it);
    }
  });
  /* 비밀번호 보이기 */
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.showpw) { var inp = document.getElementById(t.dataset.showpw); if (inp) inp.type = t.checked ? 'text' : 'password'; }
  });
  root.addEventListener('submit', function (e) {
    var f = e.target;
    if (!/^pg(Edit|Signup|SignupAv|Login|Find|Reset|MyInfo)$/.test(f.id)) return;
    e.preventDefault();
    if (f.id === 'pgEdit') {
      var name = document.getElementById('pgName').value;
      var p = f.dataset.id ? D.edit(f.dataset.id, name, f.dataset.av) : D.add(name, f.dataset.av);
      if (!p) { document.getElementById('pgName').focus(); return; }
      route();
      return showWho();
    }
    if (f.id === 'pgSignup') {
      var imp = document.getElementById('suImport');
      su = { login: val('suLogin').trim().toLowerCase(), pw: val('suPw'), name: val('suName').trim(), birth: readBirth('suB'), importId: imp ? imp.value : '', avatar: (su && su.avatar) || 'k1' };
      if (!checkLogin(su.login)) return setErr(ERR.login);
      if (su.pw.length < 4) return setErr(ERR.pw);
      if (!checkName(su.name)) return setErr(ERR.name);
      if (!su.birth) return setErr(ERR.birth);
      return showSignupAv();
    }
    if (f.id === 'pgSignupAv') {
      su.avatar = f.dataset.av || 'k1';
      busy(f, true);
      return D.signup(su).then(function (r) {
        if (r.ok) return entered();
        busy(f, false);
        if (r.err === 'login' || r.err === 'taken' || r.err === 'pw' || r.err === 'name' || r.err === 'birth') { showSignup(); setErr(errText(r)); }
        else setErr(errText(r));
      });
    }
    if (f.id === 'pgLogin') {
      var l = val('liLogin').trim(), pw = val('liPw');
      if (!l) return setErr('아이디를 넣어 주세요.');
      if (!pw) return setErr('비밀번호를 넣어 주세요.');
      busy(f, true);
      return D.login(l, pw).then(function (r) { if (r.ok) return entered(); busy(f, false); setErr(errText(r)); });
    }
    if (f.id === 'pgFind') {
      fp = { name: val('fpName').trim(), birth: readBirth('fpB') };
      if (!checkName(fp.name)) return setErr(ERR.name);
      if (!fp.birth) return setErr(ERR.birth);
      busy(f, true);
      return D.findIds(fp.name, fp.birth).then(function (r) {
        busy(f, false);
        if (!r.ok) return setErr(errText(r));
        if (!r.logins.length) return setErr('맞는 계정이 없어요. 이름과 생년월일을 다시 확인해 주세요.');
        if (r.logins.length === 1) { fp.login = r.logins[0]; return showReset(); }
        showFound(r.logins);
      });
    }
    if (f.id === 'pgMyInfo') {
      var mi = { login: val('miLogin').trim().toLowerCase(), name: val('miName').trim(), birth: readBirth('miB'), newpw: val('miNew'), pw: val('miPw') };
      if (!checkLogin(mi.login)) return setErr(ERR.login);
      if (!checkName(mi.name)) return setErr(ERR.name);
      if (!mi.birth) return setErr(ERR.birth);
      if (mi.newpw && mi.newpw.length < 4) return setErr('새 비밀번호는 4자 이상이에요.');
      if (!mi.pw) return setErr('지금 비밀번호를 넣어 주세요.');
      busy(f, true);
      return D.updateAccount(mi).then(function (r) {
        if (!r.ok) { busy(f, false); return setErr(errText(r)); }
        refreshBarAny(); showMe();
        var sub = overlay && overlay.querySelector('.pg-me-btns');
        if (sub) sub.insertAdjacentHTML('beforebegin', '<p class="pg-sync ok">✔ 내 정보를 고쳤어요' + (mi.newpw ? ' (새 비밀번호로 바꿈)' : '') + '</p>');
      });
    }
    if (f.id === 'pgReset') {
      var np = val('rsPw');
      if (np.length < 4) return setErr(ERR.pw);
      busy(f, true);
      return D.reset(fp.login, fp.name, fp.birth, np).then(function (r) { if (r.ok) return entered(); busy(f, false); setErr(errText(r)); });
    }
  });

  function route() {
    closeOverlay();
    var id = (location.hash || '').replace('#', '');
    if (id && id !== 'home' && itemOf(id)) playGame(id); else home();
  }
  window.addEventListener('hashchange', function () { route(); ping(); });
  route();
  ping();
})();
