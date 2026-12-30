/* 저장은 이 파일 한 곳에서만 합니다. 앱으로 포장할 때도 이 파일만 바꿉니다.
   기록 모양: { v, at(마지막 변경 시각), profiles:[{id, name, avatar, at, study, play, spent:{study, play}, stk:{스티커 id: 시각}, deco:{own:{아이템 id: 시각}, used}, data:{}}], log:[활동], last(이 기기에서 고른 사람) }

   두 가지 방식:
   ■ 계정 방식(2026-11-28 사용자 요청 — config.js 에 supabase 주소 · 공개 키가 있을 때)
     사람마다 아이디 · 비밀번호 · 이름 · 생년월일로 계정을 만들고, 기록은 Supabase DB(pg_users.doc)에 저장.
     이 기기에는 로그인한 계정들과 '기기 열쇠'(token)를 남겨 다음부터 카드만 누르면 들어감(localStorage 'pg_acct_v1').
     기기 안에 먼저 저장하고 1.5초 뒤 DB 로 보냄. 다른 기기가 먼저 저장했으면(rev 다름) 둘을 합쳐 다시 보냄.
     인터넷이 끊기면 기기에만 두었다가 연결되면 보냄. 30초마다 접속 알림(ping) → 지금 접속한 사람 목록.
   ■ 이 기기 방식(supabase 설정이 비었을 때 — 예전 그대로)
     ① 이 기기 브라우저(localStorage 'pg_state_v1') ② claude.ai 시험 주소에서는 계정 저장(artifact db).
   기록을 합칠 때는 잃는 것이 없게: 별 · 단계 기록은 큰 값, 스티커 · 꾸미기는 모두 모음, 활동은 모두 모음. */
window.PG_STORE = (function () {
  var CFG = window.PG_CONFIG || {}, SB = CFG.supabase || {};
  var ACCT = !!(SB.url && SB.key);
  var KEY = 'pg_state_v1', KEY_A = 'pg_acct_v1', LOG_MAX = 300;
  var mem = { v: 2, at: 0, profiles: [], log: [], last: null };
  var listeners = [];

  function readKey(k) { try { var raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  var old = readKey(KEY);                     // 이 기기 방식 기록(계정 방식에서는 '예전 기록 가져오기'에 씀)
  if (ACCT) {
    var a = readKey(KEY_A);
    mem = a && Array.isArray(a.profiles) ? a : { v: 3, at: 0, profiles: [], log: [], last: null };
  } else if (old && Array.isArray(old.profiles)) mem = old;
  if (!Array.isArray(mem.log)) mem.log = [];
  if (mem.at == null) mem.at = mem.profiles.length ? 1 : 0;   // 예전 기록이 있으면 '쓴 적 있음'

  /* 이 기기 방식: 처음 켜면 식구 넷을 미리 만들어 둡니다(at 0 = 아직 아무것도 안 함). */
  var SEED = [['dad', '아빠'], ['mom', '엄마'], ['boy', '삼촌'], ['girl', '딸']];
  if (!ACCT && !mem.profiles.length) {
    for (var s = 0; s < SEED.length; s++) {
      mem.profiles.push({ id: 'p' + Date.now() + s, name: SEED[s][1], avatar: SEED[s][0], at: 0, study: 0, play: 0, data: {} });
    }
  }
  for (var k = 0; k < mem.profiles.length; k++) { if (!mem.profiles[k].avatar) mem.profiles[k].avatar = 'boy'; if (!mem.profiles[k].data) mem.profiles[k].data = {}; }

  function saveLocal() { try { localStorage.setItem(ACCT ? KEY_A : KEY, JSON.stringify(mem)); } catch (e) {} }
  function flush() { mem.at = Date.now(); saveLocal(); if (ACCT) acct.schedule(); else cloud.schedule(); }
  function find(id) {
    for (var i = 0; i < mem.profiles.length; i++) if (mem.profiles[i].id === id) return mem.profiles[i];
    return null;
  }
  function cur() { return find(mem.last); }
  function touch(p) { if (p) { p.at = Date.now(); p.dirty = true; p._v = (p._v || 0) + 1; } }
  /* 이름은 화면 곳곳의 HTML 에 들어가므로 특수문자를 뺍니다. */
  function clean(name) { return String(name).replace(/[<>"'&`\\]/g, '').trim().slice(0, 8); }
  function emit() { for (var i = 0; i < listeners.length; i++) try { listeners[i](); } catch (e) {} }
  function AV() { return window.PG_AVATARS; }
  function decoOf(p) { if (!p.deco) p.deco = { own: {}, used: 0 }; if (!p.deco.own) p.deco.own = {}; return p.deco; }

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
  function unionTimes(a, b) {
    var o = {}, k;
    for (k in (a || {})) o[k] = a[k];
    for (k in (b || {})) o[k] = o[k] ? Math.min(o[k], b[k]) : b[k];
    return o;
  }
  /* 사람마다 최근 LOG_MAX 개만 */
  function capLog(list) {
    list.sort(function (a, b) { return a.at - b.at; });
    var per = {}, out = [];
    for (var i = list.length - 1; i >= 0; i--) { var e = list[i]; per[e.p] = (per[e.p] || 0) + 1; if (per[e.p] <= LOG_MAX) out.push(e); }
    return out.reverse();
  }
  function mergeState(local, remote) {
    var out = { v: local.v || 2, at: Math.max(local.at || 0, remote.at || 0), profiles: [], log: [], last: local.last };
    var byId = {}, order = [];
    (remote.profiles || []).concat(local.profiles || []).forEach(function (p) { if (!byId[p.id]) { byId[p.id] = []; order.push(p.id); } byId[p.id].push(p); });
    order.forEach(function (id) {
      var list = byId[id];
      if (list.length === 1) { out.profiles.push(copy(list[0])); return; }
      var r = list[0], l = list[1], lNewer = (l.at || 0) >= (r.at || 0), n = copy(lNewer ? l : r);
      n.study = Math.max(r.study || 0, l.study || 0); n.play = Math.max(r.play || 0, l.play || 0);
      /* 별 보상: 쓴 별은 큰 값, 스티커는 모두 모음(처음 얻은 때) */
      var rs = r.spent || {}, ls = l.spent || {};
      n.spent = { study: Math.max(rs.study || 0, ls.study || 0), play: Math.max(rs.play || 0, ls.play || 0) };
      n.stk = unionTimes(r.stk, l.stk);
      /* 꾸미기: 가진 것은 모두 모음, 연 선물 수는 큰 값(입은 것은 avatar 값 — 나중에 바꾼 쪽) */
      var rd = r.deco || {}, ld = l.deco || {};
      n.deco = { own: unionTimes(rd.own, ld.own), used: Math.max(rd.used || 0, ld.used || 0) };
      n.data = lNewer ? mergeData(r.data || {}, l.data || {}, true) : mergeData(l.data || {}, r.data || {}, true);
      out.profiles.push(n);
    });
    var seen = {};
    (remote.log || []).concat(local.log || []).forEach(function (e) { if (e && e.id && !seen[e.id]) { seen[e.id] = 1; out.log.push(e); } });
    out.log = capLog(out.log);
    return out;
  }

  /* ---------- 계정 방식: Supabase (docs\supabase\setup.sql 의 pg_ 함수만 부름) ---------- */
  function devName() {
    var u = navigator.userAgent || '';
    return /Web0S|webOS|SmartTV|NetCast/i.test(u) ? 'TV' : /iPhone|iPad|Android|Mobile/i.test(u) ? '휴대폰' : 'PC';
  }
  function rpc(fn, args, keep) {
    var h = { 'Content-Type': 'application/json', apikey: SB.key };
    if (/^eyJ/.test(SB.key)) h.Authorization = 'Bearer ' + SB.key;   // 예전 anon 키(JWT)일 때만
    var body = JSON.stringify(args || {});
    return fetch(String(SB.url).replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: body, keepalive: !!keep && body.length < 60000 })
      .then(function (r) {
        if (r.status === 404) return { ok: false, err: 'nofn' };   // DB 에 그 함수가 없음(추가 SQL 을 아직 안 돌림)
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
  }
  function netErr() { acct.state = 'offline'; emit(); return { ok: false, err: 'net' }; }
  function logsOf(id) { return mem.log.filter(function (e) { return e.p === id; }); }
  function packDoc(p, logs) {
    return { at: p.at || 0, study: p.study || 0, play: p.play || 0, spent: p.spent || { study: 0, play: 0 }, stk: p.stk || {},
      deco: p.deco || { own: {}, used: 0 }, data: p.data || {}, log: logs };
  }
  function fromUser(u) {
    var d = u.doc || {};
    return { id: 'u' + u.id, uid: u.id, login: u.login, name: u.name, avatar: u.avatar || 'k1', rev: u.rev || 1,
      at: d.at || 0, study: d.study || 0, play: d.play || 0, spent: d.spent || { study: 0, play: 0 }, stk: d.stk || {},
      deco: d.deco || { own: {}, used: 0 }, data: d.data || {} };
  }
  /* DB 에서 받은 계정을 이 기기 기록과 합침 → 합친 사람(달라졌으면 dirty) */
  function absorb(user, token) {
    var rp = fromUser(user), rlog = ((user.doc && user.doc.log) || []).map(function (e) { var c = copy(e); c.p = rp.id; return c; });
    var lp = find(rp.id), remStr = JSON.stringify(packDoc(rp, rlog)) + rp.avatar;
    if (!lp) {
      rp.token = token; rp.dirty = false; rp._v = 0;
      mem.profiles.push(rp);
      mem.log = capLog(mem.log.concat(rlog));
      return rp;
    }
    var m = mergeState({ profiles: [lp], log: logsOf(lp.id) }, { profiles: [rp], log: rlog }), n = m.profiles[0];
    n.uid = rp.uid; n.login = rp.login; n.name = rp.name; n.rev = rp.rev;
    n.token = token || lp.token; n.needPw = false; n._v = (lp._v || 0) + 1;
    n.dirty = JSON.stringify(packDoc(n, m.log)) + n.avatar !== remStr;
    mem.profiles[mem.profiles.indexOf(lp)] = n;
    mem.log = capLog(mem.log.filter(function (e) { return e.p !== n.id; }).concat(m.log));
    return n;
  }
  var acct = {
    state: 'cloud', timer: null, busy: false, again: false, retry: null, savedAt: 0,
    schedule: function () {
      if (acct.timer) clearTimeout(acct.timer);
      acct.timer = setTimeout(function () { acct.push(); }, 1500);
    },
    push: function (keep) {
      if (acct.timer) { clearTimeout(acct.timer); acct.timer = null; }
      if (acct.busy) { acct.again = true; return; }
      var ids = mem.profiles.filter(function (p) { return p.dirty && p.token && !p.needPw; }).map(function (p) { return p.id; });
      if (!ids.length) return;
      acct.busy = true; emit();
      var i = 0;
      function done() {
        acct.busy = false; saveLocal(); emit();
        if (acct.again) { acct.again = false; acct.schedule(); }
      }
      function next(tries) {
        if (i >= ids.length) return done();
        var p = find(ids[i]);
        if (!p) { i++; return next(0); }
        var v = p._v;
        rpc('pg_save', { p_token: p.token, p_doc: packDoc(p, logsOf(p.id)), p_avatar: p.avatar, p_rev: p.rev || 1 }, keep).then(function (r) {
          if (r && r.ok) { p.rev = r.rev; if (p._v === v) p.dirty = false; acct.state = 'cloud'; acct.savedAt = Date.now(); i++; return next(0); }
          if (r && r.err === 'conflict' && tries < 3) { absorb(r.user, p.token); var q = find(ids[i]); if (q) q.dirty = true; return next(tries + 1); }
          if (r && r.err === 'auth') p.needPw = true; else acct.state = 'error';
          i++; next(0);
        }, function () {
          acct.state = 'offline'; done();
          if (!acct.retry) acct.retry = setTimeout(function () { acct.retry = null; acct.push(); }, 20000);
        });
      }
      next(0);
    },
    /* 기기 열쇠로 DB 기록을 받아 합침(켤 때 · 사람을 고를 때 · 창으로 돌아올 때) */
    resume: function (id) {
      var p = find(id);
      if (!p || !p.token) { if (p) { p.needPw = true; emit(); } return; }
      rpc('pg_resume', { p_token: p.token }).then(function (r) {
        if (r && r.ok) { var n = absorb(r.user, p.token); acct.state = 'cloud'; saveLocal(); if (n.dirty) acct.push(); }
        else if (r && r.err === 'auth') { var q = find(id); if (q) q.needPw = true; saveLocal(); }
        emit();
      }, function () { acct.state = 'offline'; emit(); });
    }
  };
  function enter(r) {
    if (!r || !r.ok) return r || { ok: false, err: 'net' };
    var p = absorb(r.user, r.token);
    mem.last = p.id; saveLocal();
    if (p.dirty) acct.push();
    emit();
    return { ok: true, p: p };
  }

  /* ---------- 이 기기 방식 ②: claude.ai 계정 저장 ---------- */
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
  /* 창을 닫거나 숨길 때 밀린 저장을 바로, 돌아오면 다른 기기 기록을 받아 옴 */
  try {
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { if (ACCT) acct.push(true); else cloud.push(); }
      else if (ACCT && mem.last) acct.resume(mem.last);
    });
    window.addEventListener('pagehide', function () {
      if (!ACCT) return cloud.push();
      acct.push(true);
      var p = cur();
      if (p && p.token) rpc('pg_leave', { p_token: p.token }, true)['catch'](function () {});
    });
  } catch (e) {}

  var api = {
    /* 'account'(Supabase 계정) 또는 'local'(이 기기 식구 카드) */
    mode: function () { return ACCT ? 'account' : 'local'; },
    profiles: function () { return mem.profiles; },
    find: find,
    current: cur,
    choose: function (id) { var p = find(id); if (p) { mem.last = id; saveLocal(); if (ACCT) acct.resume(id); } },
    add: function (name, avatar) {
      var n = clean(name);
      if (!n || ACCT) return null;
      var p = { id: 'p' + Date.now(), name: n, avatar: avatar || 'k1', at: Date.now(), study: 0, play: 0, data: {} };
      mem.profiles.push(p); flush();
      return p;
    },
    /* 이 기기 방식: 이름 · 캐릭터 고치기(입은 꾸미기는 그대로) */
    edit: function (id, name, avatar) {
      var p = find(id), n = clean(name);
      if (!p || !n || ACCT) return null;
      p.name = n; if (avatar) p.avatar = AV().swap(p.avatar, avatar); touch(p); flush();
      return p;
    },
    /* kind: 'study' 공부 별, 'play' 놀이 별 */
    stars: function (kind) { var p = cur(); return p ? (p[kind] || 0) : 0; },
    setStars: function (kind, n) { var p = cur(); if (p) { p[kind] = n; touch(p); flush(); } },
    addStars: function (kind, n) { var p = cur(); if (p) { p[kind] = (p[kind] || 0) + n; touch(p); flush(); } },
    /* 별 보상: study · play 는 '지금까지 모은 별'(줄지 않음), spent 는 뽑기에 쓴 별, stk 는 가진 스티커 {id: 얻은 시각} */
    left: function (kind) { var p = cur(); return p ? Math.max(0, (p[kind] || 0) - ((p.spent && p.spent[kind]) || 0)) : 0; },
    total: function () { var p = cur(); return p ? (p.study || 0) + (p.play || 0) : 0; },
    stickers: function () { var p = cur(); return (p && p.stk) || {}; },
    /* 별을 cost 개 쓰고 스티커 id 를 붙임. 별이 모자라거나 이미 있으면 false */
    buySticker: function (kind, cost, id) {
      var p = cur();
      if (!p || !id || api.left(kind) < cost) return false;
      if (!p.spent) p.spent = { study: 0, play: 0 };
      if (!p.stk) p.stk = {};
      if (p.stk[id]) return false;
      p.spent[kind] = (p.spent[kind] || 0) + cost;
      p.stk[id] = Date.now();
      touch(p); flush();
      return true;
    },
    /* 꾸미기: own = 가진 아이템 {id: 얻은 시각}, used = 연 선물 상자 수. 입은 것은 avatar 값('g2+hat_crown') 안에 */
    deco: function () { var p = cur(); return p ? decoOf(p) : { own: {}, used: 0 }; },
    /* slot 에 id 를 입힘(id 가 없으면 벗음). 기본 캐릭터 바꾸기는 slot 'base' */
    wear: function (slot, id) {
      var p = cur(); if (!p) return false;
      var A = AV(), a = A.parse(p.avatar);
      if (slot === 'base') { if (!id) return false; a = A.parse(A.swap(p.avatar, id)); }       /* 얼굴만 바뀜 */
      else if (id) { if (!decoOf(p).own[id] && !A.free(id)) return false; a.wear[slot] = id; }
      else delete a.wear[slot];
      p.avatar = A.compose(a.base, a.wear); touch(p); flush();
      return true;
    },
    /* 선물 상자 하나를 열어 아이템 id 를 받고 바로 입힘 */
    openGift: function (id) {
      var p = cur(), A = AV(), it = A.item(id);
      if (!p || !it) return false;
      var d = decoOf(p);
      if (d.own[id]) return false;
      d.used = (d.used || 0) + 1; d.own[id] = Date.now();
      var a = A.parse(p.avatar); a.wear[it.slot] = id; p.avatar = A.compose(a.base, a.wear);
      touch(p); flush();
      return true;
    },
    /* 놀이별 설정 · 진도 */
    load: function (key, def) { var p = cur(); return p && p.data[key] !== undefined ? p.data[key] : def; },
    save: function (key, val) { var p = cur(); if (p) { p.data[key] = val; touch(p); flush(); } },
    /* 활동 기록: {room, text, stars, kind} — 지금 고른 사람 이름으로 */
    log: function (e) {
      var p = cur(); if (!p) return;
      mem.log.push({ id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), p: p.id,
        room: String(e.room || '').slice(0, 30), text: String(e.text || '').slice(0, 80), stars: e.stars || 0, kind: e.kind || '' });
      mem.log = capLog(mem.log);
      touch(p); flush();
    },
    recent: function (pid, n) {
      var out = [];
      for (var i = mem.log.length - 1; i >= 0 && out.length < (n || 20); i--) if (!pid || mem.log[i].p === pid) out.push(mem.log[i]);
      return out;
    },
    /* 저장 상태 — 이 기기 방식: local · connecting · cloud · error / 계정 방식(acct: true): cloud · offline · error */
    sync: function () {
      if (ACCT) {
        var p = cur();
        return { acct: true, state: acct.state, savedAt: acct.savedAt, pending: !!(acct.busy || (p && p.dirty)), needPw: !!(p && p.needPw) };
      }
      return { state: cloud.state, savedAt: cloud.savedAt, pending: cloud.dirty || cloud.busy };
    },
    onChange: function (fn) { listeners.push(fn); },

    /* ---------- 계정 방식: 만들기 · 로그인 · 찾기 (모두 Promise → {ok, err, wait}) ---------- */
    /* o = {login, pw, name, birth:'YYYY-MM-DD', avatar, importId(예전 이 기기 식구 id, 없으면 '')} */
    signup: function (o) {
      var doc = { at: Date.now(), study: 0, play: 0, spent: { study: 0, play: 0 }, stk: {}, deco: { own: {}, used: 0 }, data: {}, log: [] };
      var op = null;
      if (o.importId && old && Array.isArray(old.profiles)) {
        for (var i = 0; i < old.profiles.length; i++) if (old.profiles[i].id === o.importId) op = old.profiles[i];
        if (op) {
          doc = packDoc({ at: Date.now(), study: op.study, play: op.play, spent: op.spent, stk: op.stk, deco: op.deco, data: op.data },
            (old.log || []).filter(function (e) { return e.p === op.id; }));
        }
      }
      return rpc('pg_signup', { p_login: o.login, p_pw: o.pw, p_name: o.name, p_birth: o.birth, p_avatar: o.avatar || 'k1', p_doc: doc, p_device: devName() })
        .then(function (r) {
          if (r && r.ok && op) { old.imported = old.imported || {}; old.imported[op.id] = r.user.login; try { localStorage.setItem(KEY, JSON.stringify(old)); } catch (e) {} }
          return enter(r);
        }, netErr);
    },
    login: function (login, pw) { return rpc('pg_login', { p_login: login, p_pw: pw, p_device: devName() }).then(enter, netErr); },
    findIds: function (name, birth) { return rpc('pg_find', { p_name: name, p_birth: birth }).then(function (r) { return r; }, netErr); },
    reset: function (login, name, birth, pw) { return rpc('pg_reset', { p_login: login, p_name: name, p_birth: birth, p_pw: pw, p_device: devName() }).then(enter, netErr); },
    /* 내 정보 보기 · 고치기(지금 고른 사람). o = {pw(지금 비밀번호), login, name, birth, newpw(비우면 그대로)} */
    profileInfo: function () {
      var p = cur();
      if (!p || !p.token) return Promise.resolve({ ok: false, err: 'auth' });
      return rpc('pg_profile', { p_token: p.token }).then(function (r) { return r; }, netErr);
    },
    updateAccount: function (o) {
      var p = cur();
      if (!p || !p.token) return Promise.resolve({ ok: false, err: 'auth' });
      return rpc('pg_update', { p_token: p.token, p_pw: o.pw, p_login: o.login, p_name: o.name, p_birth: o.birth, p_newpw: o.newpw || '' }).then(function (r) {
        if (r && r.ok) { var q = find(p.id); if (q) { q.login = r.login; q.name = r.name; } saveLocal(); emit(); }
        else if (r && r.err === 'auth') { p.needPw = true; saveLocal(); emit(); }
        return r;
      }, netErr);
    },
    /* 이 기기에서 빼기(기기 열쇠를 지우고 이 기기 기록에서도 뺌 — DB 기록은 그대로) */
    unlink: function (id) {
      var p = find(id); if (!p) return;
      if (p.dirty && p.token && !p.needPw) acct.push(true);
      var t = p.token;
      setTimeout(function () { if (t) rpc('pg_logout', { p_token: t }, true)['catch'](function () {}); }, 400);
      mem.profiles = mem.profiles.filter(function (q) { return q.id !== id; });
      mem.log = mem.log.filter(function (e) { return e.p !== id; });
      if (mem.last === id) mem.last = null;
      saveLocal(); emit();
    },
    /* 지금 고른 사람의 DB 번호(계정 방식) */
    uid: function () { var p = cur(); return p && !p.needPw ? p.uid || null : null; },
    /* 함께하기(다른 기기 사람과 같은 판) — 모두 Promise → {ok, err, …}. 연결이 안 되면 {ok:false, err:'net'}(저장 상태는 안 바꿈) */
    net: (function () {
      function call(fn, args) {
        var p = cur();
        if (!ACCT || !p || !p.token || p.needPw) return Promise.resolve({ ok: false, err: 'auth' });
        args.p_token = p.token;
        return rpc(fn, args).then(function (r) { return r || { ok: false, err: 'net' }; }, function () { return { ok: false, err: 'net' }; });
      }
      return {
        create: function (game, seats) { return call('pg_room_create', { p_game: game, p_seats: seats }); },
        invite: function (room, to) { return call('pg_invite', { p_room: room, p_to: to }); },
        answer: function (inv, ans) { return call('pg_invite_answer', { p_invite: inv, p_answer: ans }); },
        get: function (room, ver) { return call('pg_room_get', { p_room: room, p_ver: ver || 0 }); },
        put: function (room, ver, state, seats, status) { return call('pg_room_put', { p_room: room, p_ver: ver, p_state: state, p_seats: seats || null, p_status: status || null }); }
      };
    })(),
    /* 자판 연습 역대 결과(2026-12-30) → {scope:'all'(계정 모두) | 'device'(이 기기 사람만), err, rows:[{id, name, avatar, me, docs:[{best, rec, game}]}]}
       이 기기 기록은 아직 안 보낸 것이 있을 수 있어 DB 기록과 함께 docs 에 넣음(큰 값을 씀) */
    typingRank: function () {
      var c = cur(), by = {}, rows = [];
      function add(id, name, avatar, doc) {
        if (!by[id]) { by[id] = { id: id, name: name, avatar: avatar, me: !!c && c.id === id, docs: [] }; rows.push(by[id]); }
        by[id].docs.push(doc);
      }
      function out(scope, err) {
        mem.profiles.forEach(function (p) { var d = p.data || {}; add(p.id, p.name, p.avatar, { best: (d.typing_best || {}).best, rec: d.typing_rec, game: d.typing_game }); });
        return { scope: scope, err: err || '', rows: rows };
      }
      if (!ACCT) return Promise.resolve(out('device'));
      if (!c || !c.token || c.needPw) return Promise.resolve(out('device', 'auth'));
      return rpc('pg_typing_rank', { p_token: c.token }).then(function (r) {
        if (!r || !r.ok) return out('device', (r && r.err) || 'net');
        (r.rows || []).forEach(function (u) { add('u' + u.id, String(u.name || ''), u.avatar || 'k1', { best: u.best, rec: u.rec, game: u.game }); });
        return out('all');
      }, function () { return out('device', 'net'); });
    },
    /* 접속 알림 → {online:[…], invites:[나에게 온 초대], answers:[내가 보낸 초대의 답]} 또는 null */
    ping: function (place) {
      var p = cur();
      if (!ACCT || !p || !p.token || p.needPw) return Promise.resolve(null);
      return rpc('pg_ping', { p_token: p.token, p_place: place || '' }).then(function (r) {
        if (r && r.ok) { if (acct.state === 'offline') { acct.state = 'cloud'; if (p.dirty) acct.push(); } return { online: r.online || [], invites: r.invites || [], answers: r.answers || [] }; }
        if (r && r.err === 'auth') { p.needPw = true; saveLocal(); emit(); }
        return null;
      }, function () { if (acct.state !== 'offline') { acct.state = 'offline'; emit(); } return null; });
    },
    /* 예전 이 기기 식구(가져오기용) — 무언가 한 사람만 */
    oldProfiles: function () {
      if (!ACCT || !old || !Array.isArray(old.profiles)) return [];
      var imp = old.imported || {};
      return old.profiles.filter(function (p) { return p.at > 0 || p.study || p.play; })
        .map(function (p) { return { id: p.id, name: p.name, avatar: p.avatar, study: p.study || 0, play: p.play || 0, imported: imp[p.id] || '' }; });
    },
    _merge: mergeState
  };
  if (ACCT) { if (mem.last) { if (cur()) acct.resume(mem.last); else mem.last = null; } }
  else cloud.connect();
  return api;
})();
