/* 저장은 이 파일 한 곳에서만 합니다. 앱으로 포장할 때도 이 파일의 '계정 저장' 부분만 바꿉니다.
   기록 모양: { v, at(마지막 변경 시각), profiles:[{id, name, avatar, at, study, play, spent:{study, play}, stk:{스티커 id: 시각}, data:{}}], log:[활동], last(이 기기에서 고른 사람) }

   두 군데에 저장합니다(2026-11-12 사용자 요청 "활동이력이 저장이 안 됨"):
   ① 이 기기 브라우저(localStorage) — 늘. 하지만 휴대폰 · TV 브라우저나 로그인 없이 링크로 볼 때는 비워지기 쉬움.
   ② claude.ai 계정(artifact db, 사람마다 비공개 칸 data/users/<id>/playground) — claude.ai 에 로그인해 열었을 때만.
      같은 계정으로 연 기기끼리 이어지고, 브라우저가 비워져도 남음. 개발 서버 · 설치 앱에서는 ①만(그때 이 부분을 바꿈).
   두 기록을 합칠 때는 잃는 것이 없게: 식구는 모두 모으고, 별 · 단계 기록은 큰 값, 활동은 모두 모음. */
window.PG_STORE = (function () {
  var KEY = 'pg_state_v1', LOG_MAX = 300;
  var mem = { v: 2, at: 0, profiles: [], log: [], last: null };
  var listeners = [];

  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var v = JSON.parse(raw);
      if (v && Array.isArray(v.profiles)) mem = v;
    }
  } catch (e) { /* 저장을 못 쓰는 환경이면 메모리로만 돕니다 */ }
  if (!Array.isArray(mem.log)) mem.log = [];
  if (mem.at == null) mem.at = mem.profiles.length ? 1 : 0;   // 예전 기록이 있으면 '쓴 적 있음'

  /* 처음 켜면 식구 넷을 미리 만들어 둡니다. 이름은 고칠 수 있는 임시 이름입니다(at 0 = 아직 아무것도 안 함). */
  var SEED = [['dad', '아빠'], ['mom', '엄마'], ['boy', '삼촌'], ['girl', '딸']];
  if (!mem.profiles.length) {
    for (var s = 0; s < SEED.length; s++) {
      mem.profiles.push({ id: 'p' + Date.now() + s, name: SEED[s][1], avatar: SEED[s][0], at: 0, study: 0, play: 0, data: {} });
    }
  }
  for (var k = 0; k < mem.profiles.length; k++) if (!mem.profiles[k].avatar) mem.profiles[k].avatar = 'boy';

  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function flush() { mem.at = Date.now(); saveLocal(); cloud.schedule(); }
  function find(id) {
    for (var i = 0; i < mem.profiles.length; i++) if (mem.profiles[i].id === id) return mem.profiles[i];
    return null;
  }
  function touch(p) { if (p) p.at = Date.now(); }
  /* 이름은 화면 곳곳의 HTML 에 들어가므로 특수문자를 뺍니다. */
  function clean(name) { return String(name).replace(/[<>"'&`\\]/g, '').trim().slice(0, 8); }
  function emit() { for (var i = 0; i < listeners.length; i++) try { listeners[i](); } catch (e) {} }

  /* ---------- 두 기록 합치기 ---------- */
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function mergeData(a, b, bNewer) {
    var out = {}, k;
    for (k in a) out[k] = a[k];
    for (k in b) {
      var x = a[k], y = b[k];
      if (x && y && typeof x === 'object' && typeof y === 'object' && x.best && y.best) {
        var best = {}, s;
        for (s in x.best) best[s] = x.best[s];
        for (s in y.best) best[s] = Math.max(best[s] || 0, y.best[s] || 0);
        var m = copy(bNewer ? y : x); m.best = best; out[k] = m;
      } else if (x === undefined || bNewer) out[k] = y;
    }
    return out;
  }
  function mergeState(local, remote) {
    var out = { v: 2, at: Math.max(local.at || 0, remote.at || 0), profiles: [], log: [], last: local.last };
    var byId = {}, order = [];
    (remote.profiles || []).concat(local.profiles || []).forEach(function (p) { if (!byId[p.id]) { byId[p.id] = []; order.push(p.id); } byId[p.id].push(p); });
    order.forEach(function (id) {
      var list = byId[id];
      if (list.length === 1) { out.profiles.push(copy(list[0])); return; }
      var r = list[0], l = list[1], lNewer = (l.at || 0) >= (r.at || 0), n = copy(lNewer ? l : r);
      n.study = Math.max(r.study || 0, l.study || 0); n.play = Math.max(r.play || 0, l.play || 0);
      /* 별 보상: 쓴 별은 큰 값, 스티커는 모두 모음(처음 얻은 때) */
      var rs = r.spent || {}, ls = l.spent || {}, st = {}, k2;
      n.spent = { study: Math.max(rs.study || 0, ls.study || 0), play: Math.max(rs.play || 0, ls.play || 0) };
      for (k2 in (r.stk || {})) st[k2] = r.stk[k2];
      for (k2 in (l.stk || {})) st[k2] = st[k2] ? Math.min(st[k2], l.stk[k2]) : l.stk[k2];
      n.stk = st;
      n.data = lNewer ? mergeData(r.data || {}, l.data || {}, true) : mergeData(l.data || {}, r.data || {}, true);
      out.profiles.push(n);
    });
    var seen = {};
    (remote.log || []).concat(local.log || []).forEach(function (e) { if (e && e.id && !seen[e.id]) { seen[e.id] = 1; out.log.push(e); } });
    out.log.sort(function (a, b) { return a.at - b.at; });
    if (out.log.length > LOG_MAX) out.log = out.log.slice(-LOG_MAX);
    return out;
  }

  /* ---------- ② claude.ai 계정 저장 ---------- */
  var cloud = {
    state: 'local', ref: null, timer: null, busy: false, dirty: false, savedAt: 0,
    pack: function () { return { v: 2, at: mem.at, profiles: copy(mem.profiles), log: copy(mem.log) }; },
    schedule: function () {
      if (!cloud.ref) return;
      cloud.dirty = true;
      if (cloud.timer) clearTimeout(cloud.timer);
      cloud.timer = setTimeout(cloud.push, 1500);
    },
    push: function () {
      if (cloud.timer) { clearTimeout(cloud.timer); cloud.timer = null; }
      if (!cloud.ref || cloud.busy || !cloud.dirty) return;
      cloud.busy = true; cloud.dirty = false;
      cloud.ref.set(cloud.pack()).then(function () {
        cloud.state = 'cloud'; cloud.savedAt = Date.now();
      }, function () {
        cloud.state = 'error'; cloud.dirty = true;     // 다음 변경 때 다시 보냄
      }).then(function () { cloud.busy = false; if (cloud.dirty && cloud.state !== 'error') cloud.schedule(); emit(); });
    },
    connect: function () {
      var C = window.claude;
      if (!C || typeof C.use !== 'function') return;     // 개발 서버 · 설치 앱: 이 기기에만
      cloud.state = 'connecting'; emit();
      var giveUp = setTimeout(function () { if (cloud.state === 'connecting') { cloud.state = 'local'; emit(); } }, 12000);
      var db = null;
      C.use('db').then(function (d) {
        db = d;
        return d ? C.use('user') : null;
      }).then(function (u) {
        return u ? u.id() : null;
      }).then(function (uid) {
        if (!db || !uid) throw new Error('no-account');
        cloud.ref = db.doc('data/users/' + uid + '/playground');
        return cloud.ref.get();
      }).then(function (snap) {
        clearTimeout(giveUp);
        var remote = snap && snap.exists ? snap.data() : null;
        if (remote && Array.isArray(remote.profiles)) {
          var last = mem.last;
          if (!mem.at) { mem = copy(remote); mem.log = mem.log || []; }   // 이 기기는 아직 아무것도 안 함 → 계정 기록 그대로
          else mem = mergeState(mem, remote);
          mem.last = find(last) ? last : null;
          saveLocal();
          if (JSON.stringify(cloud.pack()) !== JSON.stringify({ v: 2, at: remote.at, profiles: remote.profiles, log: remote.log || [] })) cloud.dirty = true;
        } else cloud.dirty = true;                                         // 계정에 처음 저장
        cloud.state = 'cloud'; cloud.savedAt = Date.now();
        if (cloud.dirty) cloud.schedule();
        emit();
      })['catch'](function () { clearTimeout(giveUp); cloud.ref = null; cloud.state = 'local'; emit(); });
    }
  };
  /* 창을 닫거나 숨길 때 밀린 저장을 바로 */
  try {
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') cloud.push(); });
    window.addEventListener('pagehide', function () { cloud.push(); });
  } catch (e) {}

  var api = {
    profiles: function () { return mem.profiles; },
    find: find,
    current: function () { return find(mem.last); },
    choose: function (id) { if (find(id)) { mem.last = id; saveLocal(); } },
    add: function (name, avatar) {
      var n = clean(name);
      if (!n) return null;
      var p = { id: 'p' + Date.now(), name: n, avatar: avatar || 'boy', at: Date.now(), study: 0, play: 0, data: {} };
      mem.profiles.push(p); flush();
      return p;
    },
    edit: function (id, name, avatar) {
      var p = find(id), n = clean(name);
      if (!p || !n) return null;
      p.name = n; if (avatar) p.avatar = avatar; touch(p); flush();
      return p;
    },
    /* kind: 'study' 공부 별, 'play' 놀이 별 */
    stars: function (kind) { var p = find(mem.last); return p ? (p[kind] || 0) : 0; },
    setStars: function (kind, n) { var p = find(mem.last); if (p) { p[kind] = n; touch(p); flush(); } },
    addStars: function (kind, n) { var p = find(mem.last); if (p) { p[kind] = (p[kind] || 0) + n; touch(p); flush(); } },
    /* 별 보상: study · play 는 '지금까지 모은 별'(줄지 않음), spent 는 뽑기에 쓴 별, stk 는 가진 스티커 {id: 얻은 시각} */
    left: function (kind) { var p = find(mem.last); return p ? Math.max(0, (p[kind] || 0) - ((p.spent && p.spent[kind]) || 0)) : 0; },
    total: function () { var p = find(mem.last); return p ? (p.study || 0) + (p.play || 0) : 0; },
    stickers: function () { var p = find(mem.last); return (p && p.stk) || {}; },
    /* 별을 cost 개 쓰고 스티커 id 를 붙임. 별이 모자라거나 이미 있으면 false */
    buySticker: function (kind, cost, id) {
      var p = find(mem.last);
      if (!p || !id || api.left(kind) < cost) return false;
      if (!p.spent) p.spent = { study: 0, play: 0 };
      if (!p.stk) p.stk = {};
      if (p.stk[id]) return false;
      p.spent[kind] = (p.spent[kind] || 0) + cost;
      p.stk[id] = Date.now();
      touch(p); flush();
      return true;
    },
    /* 놀이별 설정 · 진도 */
    load: function (key, def) { var p = find(mem.last); return p && p.data[key] !== undefined ? p.data[key] : def; },
    save: function (key, val) { var p = find(mem.last); if (p) { p.data[key] = val; touch(p); flush(); } },
    /* 활동 기록: {room, text, stars, kind} — 지금 고른 사람 이름으로 */
    log: function (e) {
      var p = find(mem.last); if (!p) return;
      mem.log.push({ id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), p: p.id,
        room: String(e.room || '').slice(0, 30), text: String(e.text || '').slice(0, 80), stars: e.stars || 0, kind: e.kind || '' });
      if (mem.log.length > LOG_MAX) mem.log = mem.log.slice(-LOG_MAX);
      touch(p); flush();
    },
    recent: function (pid, n) {
      var out = [];
      for (var i = mem.log.length - 1; i >= 0 && out.length < (n || 20); i--) if (!pid || mem.log[i].p === pid) out.push(mem.log[i]);
      return out;
    },
    /* 저장 상태: local(이 기기에만) · connecting · cloud(계정에도) · error */
    sync: function () { return { state: cloud.state, savedAt: cloud.savedAt, pending: cloud.dirty || cloud.busy }; },
    onChange: function (fn) { listeners.push(fn); },
    _merge: mergeState
  };
  cloud.connect();
  return api;
})();
