/* 과학공부 3~4학년 과정의 기록과 규칙(2027-01-01) — 화면과 따로. window.SciProg (수학 mprog.js 와 같은 규칙)
   책 = 학년 · 학기('3-1') = window.SciBooks 한 칸. 단계 번호는 학기 안에서 1부터. 열린 학기 안에서는 단원을 마음대로 고름.
   기록(사람마다): sv_31 · sv_32 · sv_41 · sv_42 {best:{단계: 별}, last} · sv_unit {best:{'3-1:0': 단원 평가 점수}} · sv_weak {w:{'3-1:0':[약한 단계]}}
     sv_rev {q:{문제 열쇠:{b 상자, d 날}}} 다시 풀 문제 · sv_miss {best:{열쇠: 틀린 횟수}} · sv_day {best:{날짜: 푼 문제}}
     sv_open {best:{책: 1}} 부모님과 함께 연 학기 · sv_note {best:{'3-1:0': 1}} 부모님 확인 · sv_cert {best:{책: 날}} · sv_today 오늘 한 일
     lv_science {v:2, at, rec, pick, name, got, know, weak, hist} 진단(sdiag.js). 사건 별은 예전 그대로 sci_lab(lab.js)
   예전 단계 기록 sci_g2 · sci_g3 · sci_g3_2 는 건드리지 않음. {best:{…}} 모양은 두 기기의 기록을 합칠 때 큰 쪽이 남음(js\store.js). */
window.SciProg = (function () {
  var PASS = 80, GAP = [1, 3, 7, 16];
  var BOOKS = window.SciBooks.map(function (b, i) {
    var n = 1;
    return { id: b.id, g: b.g, t: b.t, i: i, name: b.name, key: 'sv_' + b.g + b.t,
      units: b.units.map(function (u, k) { var x = { i: k, name: u.name, area: u.area, room: u.room, c: u.c, note: u.note, stages: u.stages, from: n, n: u.stages.length }; n += x.n; return x; }), n: n - 1 };
  });
  function book(id) { return BOOKS.filter(function (b) { return b.id === id; })[0] || null; }
  function unitOf(b, n) { return b.units.filter(function (u) { return n >= u.from && n < u.from + u.n; })[0]; }
  function stage(b, n) { var u = b && unitOf(b, n); return u ? u.stages[n - u.from] : null; }
  function best(ctx, k) { return (ctx.load(k, null) || {}).best || {}; }
  function put(ctx, k, id, v) { var r = ctx.load(k, null) || {}; r.best = r.best || {}; r.best[id] = v; ctx.save(k, r); }
  function unitByCase(id) { var o = null; BOOKS.forEach(function (b) { b.units.forEach(function (u) { if (u.c === id) o = { b: b, u: u }; }); }); return o; }

  /* ---------- 진단 · 열림 ---------- */
  function level(ctx) { var r = ctx.load('lv_science', null); return r && r.v === 2 && book(r.rec) ? r : null; }
  function place(ctx) { var r = level(ctx); return r ? book(r.rec).i : 0; }
  function unitBest(ctx, b, i) { return best(ctx, 'sv_unit')[b.id + ':' + i] || 0; }
  function passed(ctx, b, i) { return unitBest(ctx, b, i) >= PASS; }
  function cleared(ctx, b) { return b.units.every(function (u) { return passed(ctx, b, u.i); }); }
  function opened(ctx, b) {
    if (b.i <= place(ctx) || best(ctx, 'sv_open')[b.id] || cleared(ctx, BOOKS[b.i - 1])) return true;
    var r = best(ctx, b.key); for (var k in r) if (r[k]) return true;
    return false;
  }
  function stageOpen(ctx, b, n) {
    var r = best(ctx, b.key), u = unitOf(b, n);
    return b.i < place(ctx) || n === u.from || !!r[n] || !!r[n - 1] || passed(ctx, b, u.i);
  }
  function caseDone(ctx, id) { return best(ctx, 'sci_lab')[id] || 0; }
  /* 단원 형편: good 잘함 · weak 약함 · mid 연습 중 · none 아직. grow 0~4 = 방이 환해진 정도 */
  function unit(ctx, b, i) {
    var u = b.units[i], r = best(ctx, b.key), done = 0, stars = 0, sc = unitBest(ctx, b, i), lv = level(ctx), id = b.id + ':' + i, weak = (ctx.load('sv_weak', null) || { w: {} }).w[id] || [], cs = caseDone(ctx, u.c);
    for (var n = u.from; n < u.from + u.n; n++) if (r[n]) { done++; stars += r[n]; }
    var bad = weak.length || (lv && lv.weak || []).indexOf(id) >= 0 && done < u.n;
    return { done: done, n: u.n, stars: stars, score: sc, pass: sc >= PASS, weak: weak, cs: cs, grow: sc >= PASS ? 4 : done || cs ? Math.max(1, Math.min(3, Math.ceil(done / u.n * 3))) : 0,
      state: sc >= PASS ? 'good' : bad ? 'weak' : done === u.n && stars >= u.n * 2.6 ? 'good' : done || sc || cs ? 'mid' : 'none' };
  }
  /* 지금 하던 단원 */
  function cur(ctx, b) { var l = (ctx.load(b.key, null) || {}).last || 1; return unitOf(b, Math.min(l, b.n)); }
  /* 오늘의 단계: 약한 단계 → 지금 단원의 다음 단계 → 첫 빈 단계 */
  function nextStage(ctx, b) {
    var r = best(ctx, b.key), i, n, f;
    for (i = 0; i < b.units.length; i++) { var w = unit(ctx, b, i).weak; if (w.length) return w[0]; }
    function gap(u) { if (!passed(ctx, b, u.i)) for (n = u.from; n < u.from + u.n; n++) if (!r[n]) return n; return 0; }
    if (f = gap(cur(ctx, b))) return f;
    for (i = 0; i < b.units.length; i++) if (f = gap(b.units[i])) return f;
    return 0;
  }
  function bossReady(ctx, b) { return b.units.filter(function (u) { var x = unit(ctx, b, u.i); return !x.pass && x.done === x.n && !x.weak.length; })[0] || null; }

  /* ---------- 날 · 오늘 한 일 ---------- */
  function dayNo() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
  function dayStr(back) { var d = new Date(); d.setDate(d.getDate() - (back || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today(ctx) { var t = ctx.load('sv_today', null); return t && t.d === dayStr() ? t : { d: dayStr() }; }
  function did(ctx, k) { var t = today(ctx); t[k] = 1; ctx.save('sv_today', t); return t; }
  function count(ctx) { put(ctx, 'sv_day', dayStr(), (best(ctx, 'sv_day')[dayStr()] || 0) + 1); }

  /* ---------- 다시 풀 문제(1 · 3 · 7 · 16일) ---------- */
  function resolve(key) {
    var a = String(key).split(':'), b = book(a[0]), s = stage(b, +a[1]), p = s && s[a[2] === 't' ? 'think' : 'quiz'][+a[3]];
    return p ? { b: b, n: +a[1], st: s, p: p } : null;
  }
  function rev(ctx) { var r = ctx.load('sv_rev', null); return r && r.q ? r : { q: {} }; }
  function missUp(ctx, key) { put(ctx, 'sv_miss', key, (best(ctx, 'sv_miss')[key] || 0) + 1); }
  function miss(ctx, key) { var r = rev(ctx); r.q[key] = { b: 0, d: dayNo() + GAP[0] }; ctx.save('sv_rev', r); missUp(ctx, key); }
  function review(ctx, key, ok) {
    var r = rev(ctx), e = r.q[key] || { b: 0 };
    if (!ok) { r.q[key] = { b: 0, d: dayNo() + GAP[0] }; missUp(ctx, key); }
    else if (e.b + 1 >= GAP.length) delete r.q[key];
    else r.q[key] = { b: e.b + 1, d: dayNo() + GAP[e.b + 1] };
    ctx.save('sv_rev', r);
  }
  function due(ctx) { var q = rev(ctx).q, t = dayNo(); return Object.keys(q).filter(function (k) { return q[k].d <= t && resolve(k); }).sort(function (x, y) { return q[x].b - q[y].b || q[x].d - q[y].d; }); }
  function often(ctx) {
    var m = best(ctx, 'sv_miss'), q = rev(ctx).q, o = {}, l = [];
    for (var k in m) { var x = q[k] && resolve(k); if (x) { var id = x.b.id + ':' + x.n; if (!o[id]) l.push(o[id] = { b: x.b, n: x.n, t: x.st.title, c: 0 }); o[id].c += m[k]; } }
    return l.sort(function (a, b) { return b.c - a.c; }).slice(0, 5);
  }

  /* ---------- 문제 묶음 ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function copy(key, from) { var x = resolve(key), o = {}; for (var k in x.p) o[k] = x.p[k]; o.key = key; o.n = x.n; o.kind = key.split(':')[2] === 't' ? 'think' : 'practice'; if (from) o.from = x.b.name + ' · ' + x.st.title; return o; }
  function keys(b, n, k) { return stage(b, n)[k === 't' ? 'think' : 'quiz'].map(function (_, i) { return b.id + ':' + n + ':' + k + ':' + i; }); }
  /* 단계 문제: 확인 3 + 생각 1. 다시 하면 다른 문제도 나옴 */
  function stageQuiz(b, n) { return shuffle(keys(b, n, 'p')).slice(0, 3).concat(shuffle(keys(b, n, 't')).slice(0, 1)).map(function (k) { return copy(k); }); }
  /* 단원 평가 10문제: 단계마다 하나씩 먼저, 나머지는 생각 문제로 */
  function bossQuiz(b, i) {
    var u = b.units[i], ns = [], out, more = [];
    for (var n = u.from; n < u.from + u.n; n++) ns.push(n);
    out = ns.map(function (n) { return shuffle(keys(b, n, 'p'))[0]; });
    shuffle(ns).forEach(function (n) { more.push(shuffle(keys(b, n, 't'))[0]); });
    return shuffle(out).concat(more.slice(0, Math.max(0, 10 - out.length))).slice(0, 10).map(function (k) { return copy(k); });
  }
  function reviewQuiz(ctx) { return due(ctx).slice(0, 10).map(function (k) { return copy(k, true); }); }
  /* 섞어 풀기 5문제: 이 학기에서 이미 한 단계에서(없으면 앞 학기) */
  function mixQuiz(ctx, b) {
    var r = best(ctx, b.key), ks = [], n;
    for (n = 1; n <= b.n; n++) if (r[n]) ks = ks.concat(keys(b, n, 'p'), keys(b, n, 't'));
    if (ks.length < 5) { var u = cur(ctx, b); ks = ks.concat(keys(b, u.from, 'p'), keys(b, u.from, 't')); }
    return shuffle(ks).slice(0, 5).map(function (k) { return copy(k, true); });
  }

  /* ---------- 배지: 기록에서 그때그때 셈 ---------- */
  function badges(ctx) {
    var st = 0, three = 0, boss = 0, solved = 0, days = 0, k, d = best(ctx, 'sv_day'), nt = Object.keys(best(ctx, 'sv_note')).filter(function (x) { return best(ctx, 'sv_note')[x]; }).length, cs = Object.keys(best(ctx, 'sci_lab')).length, it = Object.keys(best(ctx, 'sci_lab_items')).length, cert = BOOKS.filter(function (b) { return cleared(ctx, b); }).length;
    BOOKS.forEach(function (b) { var r = best(ctx, b.key); for (k in r) if (r[k]) { st++; if (r[k] > 2) three++; } });
    var u = best(ctx, 'sv_unit'); for (k in u) if (u[k] >= PASS) boss++;
    for (k in d) { solved += d[k]; days++; }
    function B(i, name, how, v, goal) { return { i: i, name: name, how: how, v: Math.min(v, goal), goal: goal, on: v >= goal }; }
    return [B('🔬', '첫 실험', '실험 단계 1개 마치기', st, 1), B('🧪', '꾸준한 실험가', '실험 단계 10개 마치기', st, 10), B('⚗️', '실험 왕', '실험 단계 50개 마치기', st, 50), B('🏛️', '연구소장', '실험 단계 100개 마치기', st, 100),
      B('⭐', '별 사냥꾼', '별 3개 단계 10개', three, 10), B('🌟', '별 박사', '별 3개 단계 50개', three, 50), B('🕵️', '첫 사건 해결', '사건 1개 풀기', cs, 1), B('🔎', '명탐정', '사건 10개 풀기', cs, 10),
      B('🤣', '실패는 즐거워', '발명품 · 실패 20개 모으기', it, 20), B('🚪', '첫 번째 방', '단원 평가 1개 통과', boss, 1), B('🏰', '방이 열 개', '단원 평가 10개 통과', boss, 10), B('✏️', '백 문제', '문제 100개 풀기', solved, 100),
      B('📅', '열흘의 힘', '10일 공부하기', days, 10), B('🏠', '집에서도 과학', '집에서 해 보기 5번', nt, 5), B('🎓', '첫 수료', '한 학기 수료하기', cert, 1)];
  }

  return { PASS: PASS, GAP: GAP, BOOKS: BOOKS, book: book, unitOf: unitOf, stage: stage, best: best, put: put, unitByCase: unitByCase, level: level, place: place, passed: passed, unitBest: unitBest, cleared: cleared, opened: opened, stageOpen: stageOpen, caseDone: caseDone, unit: unit, cur: cur,
    nextStage: nextStage, bossReady: bossReady, dayNo: dayNo, dayStr: dayStr, today: today, did: did, count: count, resolve: resolve, rev: rev, miss: miss, review: review, due: due, often: often, keys: keys, copy: copy, shuffle: shuffle,
    stageQuiz: stageQuiz, bossQuiz: bossQuiz, reviewQuiz: reviewQuiz, mixQuiz: mixQuiz, badges: badges };
})();
