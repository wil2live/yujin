/* 공통 틀: 첫 화면(공부방 · 놀이방), 맨 위 줄, 이름 고르기, '만드는 중' 안내, 놀이 띄우기.
   놀이마다 mount(host, ctx) 를 부르고, 나갈 때 돌려받은 함수를 불러 정리합니다. */
(function () {
  var C = window.PG_CONFIG, D = window.PG_STORE, ROOMS = window.PG_ROOMS, AV = window.PG_AVATARS, RW = window.PG_REWARD;
  var root = document.getElementById('pg');
  var unmount = null, overlay = null;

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
      (backTo ? '<button class="pg-back" data-go="home" type="button">◀ ' + esc(backTo) + '</button>' : '<div class="pg-name">' + esc(C.appName) + '</div>') +
      (place ? '<div class="pg-place">' + esc(place) + '</div>' : '') +
      '<div class="pg-chips">' +
      '<button class="pg-chip" data-do="reward" type="button" aria-label="별과 스티커"><i class="pg-star study"></i>공부 ' + D.left('study') + '<i class="pg-star play"></i>놀이 ' + D.left('play') + '</button>' +
      (canFs() ? '<button class="pg-chip pg-fs" data-do="fs" type="button" aria-label="' + (fsOn() ? '전체 화면 끄기' : '전체 화면') + '">' + (fsOn() ? '⤡<span> 작게</span>' : '⛶<span> 전체 화면</span>') + '</button>' : '') +
      '<button class="pg-chip pg-me" data-do="who" type="button">' + (p ? AV.html(p.avatar, 'mini') + esc(p.name) + '<small class="pg-lv">Lv.' + RW.levelOf(D.total()).lv + '</small>' : '누가 할까요?') + '</button>' +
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
    if (!D.current()) showWho();
  }

  function closeGame() {
    if (unmount) { try { unmount(); } catch (e) {} unmount = null; }
  }

  function playGame(id) {
    var found = itemOf(id);
    if (!found || !found.item.mount || !D.current()) { location.hash = '#home'; return; }
    closeGame();
    root.className = 'at-game';
    root.innerHTML = '<div id="pgBar">' + barHTML(found.item.name, found.room.name) + '</div><div class="pg-host" id="pgHost"></div>';
    var p = D.current(), lastLog = 0;
    var ctx = {
      name: p.name,
      me: p.id,
      /* 식구 목록 · 캐릭터 그림 — 여럿이 하는 놀이의 자리 고르기에 씀 */
      people: function () { return D.profiles().map(function (q) { return { id: q.id, name: q.name, avatar: q.avatar }; }); },
      avatar: function (id, cls) { return AV.html(id, cls); },
      stars: function (k) { return D.stars(k); },
      setStars: function (k, n) { D.setStars(k, n); refreshBar(found); },
      /* 별을 받으면 활동 기록에도 남김(놀이가 방금 ctx.log 로 자세히 남겼으면 겹치지 않게 건너뜀) */
      addStars: function (k, n) {
        D.addStars(k, n);
        if (Date.now() - lastLog > 1500) D.log({ room: found.item.name, text: (k === 'play' ? '놀이' : '공부') + ' 별을 받았어요', stars: n, kind: k });
        refreshBar(found);
      },
      /* 활동 기록: 놀이가 끝났을 때 무엇을 했는지(text)와 받은 별(stars) */
      log: function (text, stars, kind) { lastLog = Date.now(); D.log({ room: found.item.name, text: text, stars: stars || 0, kind: kind || '' }); },
      load: D.load, save: D.save,
      showBar: function (on) { var b = document.getElementById('pgBar'); if (b) b.hidden = !on; },
      exit: function () { location.hash = '#home'; }
    };
    unmount = found.item.mount(document.getElementById('pgHost'), ctx);
  }
  function refreshBar(found) {
    var b = document.getElementById('pgBar');
    if (b) b.innerHTML = barHTML(found.item.name, found.room.name);
  }

  /* ---------- 덧그림 ---------- */
  function showOverlay(html, cls) {
    closeOverlay();
    overlay = document.createElement('div');
    overlay.className = 'pg-ov';
    overlay.innerHTML = '<div class="pg-sheet ' + (cls || '') + '">' + html + '</div>';
    root.appendChild(overlay);
    var first = overlay.querySelector('input,button');
    if (first) first.focus();
  }
  function closeOverlay() { if (overlay) { overlay.parentNode.removeChild(overlay); overlay = null; } }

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
    var p = D.current(), tabs = [['draw', '스티커 뽑기'], ['dex', '스티커 도감'], ['log', '기록']], th = '<div class="pg-tabs" role="tablist">';
    tabs.forEach(function (t) { th += '<button class="pg-tab' + (rwTab === t[0] ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (rwTab === t[0]) + '" data-rtab="' + t[0] + '">' + t[1] + '</button>'; });
    showOverlay('<h3>' + (p ? esc(p.name) + '의 별과 스티커' : '별과 스티커') + '</h3>' + lvBox() +
      '<div class="pg-tally"><div><i class="pg-star study"></i><b>' + D.left('study') + '</b><span>쓸 수 있는 공부 별</span></div>' +
      '<div><i class="pg-star play"></i><b>' + D.left('play') + '</b><span>쓸 수 있는 놀이 별</span></div></div>' +
      th + '</div>' + (rwTab === 'dex' ? dexTab() : rwTab === 'log' ? logTab() : drawTab()) +
      '<button class="pg-btn" data-do="close" type="button">돌아가기</button>', 'wide reward');
    overlay.setAttribute('data-kind', 'reward');
    var f = overlay.querySelector(focusSel || '.pg-tab.on');
    if (f && !f.disabled) f.focus();
  }
  function refreshBarAny() {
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
      rwBusy = false; rwLast = id;
      var s = RW.byId(id);
      D.log({ room: '스티커 뽑기', text: s.name + ' 스티커를 뽑았어요' + (s.g ? ' (' + RW.GRADE[s.g] + ')' : ''), stars: 0, kind: kind });
      if (overlay && overlay.getAttribute('data-kind') === 'reward' && rwTab === 'draw') showReward('draw', '[data-buy="' + kind + '"]');
    }, 1100);
  }
  /* 계정 기록을 받아 합쳤거나 저장 상태가 바뀌면 화면을 맞춤(놀이 중에는 맨 위 줄만) */
  D.onChange(function () {
    if (overlay && overlay.getAttribute('data-kind') === 'reward') { if (!rwBusy) showReward(); refreshBarAny(); return; }
    if (overlay) return;
    if (root.className === 'at-home') return home();
    var b = document.getElementById('pgBar'), id = (location.hash || '').replace('#', ''), f = itemOf(id);
    if (b && f) b.innerHTML = barHTML(f.item.name, f.room.name);
  });
  /* 누가 할까요: 캐릭터를 누르면 그 사람으로 시작, 연필을 누르면 이름 · 캐릭터 고치기 */
  var PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 7l4 4" stroke="currentColor" stroke-width="2"/></svg>';
  function showWho() {
    var list = D.profiles(), cur = D.current(), h = '<h3>누가 할까요?</h3><div class="pg-who">';
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      h += '<div class="pg-who-c' + (cur && cur.id === p.id ? ' on' : '') + '">' +
        '<button class="pg-who-pick" data-pick="' + p.id + '" type="button">' + AV.html(p.avatar) + '<span>' + esc(p.name) + '</span></button>' +
        '<button class="pg-who-edit" data-edit="' + p.id + '" type="button" aria-label="' + esc(p.name) + ' 고치기">' + PENCIL + '</button></div>';
    }
    h += '<div class="pg-who-c"><button class="pg-who-pick add" data-do="add" type="button"><span class="pg-plus">+</span><span>추가하기</span></button></div></div>';
    if (cur) h += '<button class="pg-btn" data-do="close" type="button">닫기</button>';
    showOverlay(h, 'wide');
  }
  function showEdit(id) {
    var p = id ? D.find(id) : null, av = p ? p.avatar : 'boy', h = '<h3>' + (p ? '고치기' : '추가하기') + '</h3>';
    h += '<form class="pg-edit" id="pgEdit" data-id="' + (p ? p.id : '') + '" data-av="' + av + '"><div class="pg-avs">';
    for (var i = 0; i < AV.list.length; i++) {
      var a = AV.list[i];
      h += '<button type="button" class="pg-av-b" data-av="' + a.id + '" aria-pressed="' + (a.id === av) + '">' + AV.html(a.id) + '<span>' + a.label + '</span></button>';
    }
    h += '</div><label for="pgName">이름</label><div class="pg-add-row"><input id="pgName" maxlength="8" autocomplete="off" value="' + (p ? esc(p.name) : '') + '">' +
      '<button class="pg-btn go" type="submit">' + (p ? '저장' : '만들기') + '</button></div></form>' +
      '<button class="pg-btn" data-do="who" type="button">돌아가기</button>';
    showOverlay(h);
    var inp = document.getElementById('pgName');
    if (inp) { inp.focus(); try { inp.select(); } catch (e) {} }
  }

  /* ---------- 눌렀을 때 ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-item],[data-do],[data-go],[data-pick],[data-edit],[data-rtab],[data-buy],.pg-av-b');
    if (!b || b.disabled) return;
    var d = b.dataset;
    if (d.rtab) { rwLast = null; return showReward(d.rtab); }
    if (d.buy) return buy(d.buy);
    if (b.classList.contains('pg-av-b')) {
      var f = document.getElementById('pgEdit');
      f.dataset.av = d.av;
      var all = f.querySelectorAll('.pg-av-b');
      for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-pressed', all[i] === b ? 'true' : 'false');
      return;
    }
    if (d.go) { location.hash = '#' + d.go; return; }
    if (d.pick) { D.choose(d.pick); closeOverlay(); route(); return; }
    if (d.edit) return showEdit(d.edit);
    if (d.do === 'add') return showEdit(null);
    if (d.do === 'close') { var wasRw = overlay && overlay.getAttribute('data-kind') === 'reward'; closeOverlay(); if (wasRw) refreshBarAny(); return; }
    if (d.do === 'fs') return fsSet(!fsOn());
    if (d.do === 'reward') { rwLast = null; return showReward('draw'); }
    if (d.do === 'who') return showWho();
    if (d.item) {
      var it = itemOf(d.item).item;
      if (!D.current()) return showWho();
      if (it.mount) location.hash = '#' + it.id; else showSoon(it);
    }
  });
  root.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.id !== 'pgEdit') return;
    e.preventDefault();
    var name = document.getElementById('pgName').value;
    var p = f.dataset.id ? D.edit(f.dataset.id, name, f.dataset.av) : D.add(name, f.dataset.av);
    if (!p) { document.getElementById('pgName').focus(); return; }
    route();
    showWho();
  });

  function route() {
    closeOverlay();
    var id = (location.hash || '').replace('#', '');
    if (id && id !== 'home' && itemOf(id)) playGame(id); else home();
  }
  window.addEventListener('hashchange', route);
  route();
})();
