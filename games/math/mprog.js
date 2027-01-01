/* 수학공부의 기록과 규칙(2027-01-01) — 화면과 따로. window.MathProg
   책 = 학년 · 학기('3-1'). 단계 번호는 학기 안에서 1부터.
   기록(사람마다): math_g3 · math_g3_2 {best:{단계: 별}, last} (예전 그대로) · mx_unit {best:{'3-1:0': 대장전 점수}} · mx_weak {w:{'3-1:0':[약한 단계]}}
     mx_rev {q:{문제 열쇠:{b 상자, d 날}}} 다시 풀 문제 · mx_miss {best:{열쇠: 틀린 횟수}} · mx_day {best:{날짜: 푼 문제}} · mx_drill {best:{책: 1000 − 초}}
     mx_open {best:{책: 1}} 부모님과 함께 연 학기 · mx_note {best:{'3-1:0': 1}} 공책 확인 · mx_cert {best:{책: 날}} · mx_today 오늘 한 일
     lv_math {v:2, at, rec, pick, name, got, weak, hist} 진단(mdiag.js). v 가 없는 것은 예전 5단계 진단
   {best:{…}} 모양은 두 기기의 기록을 합칠 때 큰 쪽이 남음(js\store.js). */
window.MathProg = (function () {
  var PASS = 80, GAP = [1, 3, 7, 16], BOOKS = [], G = window.MathGrades;
  Object.keys(G).sort().forEach(function (g) {
    [1, 2].forEach(function (t) {
      var us = G[g].units.filter(function (u) { return (u.sem || 1) === t; }), n = 1;
      if (!us.length || !us[0].stages[0].practice) return;
      BOOKS.push({ id: g + '-' + t, g: +g, t: t, i: BOOKS.length, name: g + '학년 ' + t + '학기', key: 'math_g' + g + (t > 1 ? '_' + t : ''),
        units: us.map(function (u, i) { var x = { u: u, i: i, name: u.name, area: u.area, note: u.note, from: n, n: u.stages.length, all: u.area === 'all' }; n += x.n; return x; }), n: n - 1 });
    });
  });
  function book(id) { return BOOKS.filter(function (b) { return b.id === id; })[0] || null; }
  function unitOf(b, n) { return b.units.filter(function (u) { return n >= u.from && n < u.from + u.n; })[0]; }
  function stage(b, n) { var u = b && unitOf(b, n); return u ? u.u.stages[n - u.from] : null; }
  function best(ctx, k) { return (ctx.load(k, null) || {}).best || {}; }
  function put(ctx, k, id, v) { var r = ctx.load(k, null) || {}; r.best = r.best || {}; r.best[id] = v; ctx.save(k, r); }

  /* ---------- 진단 · 열림 ---------- */
  function level(ctx) { var r = ctx.load('lv_math', null); return r && r.v === 2 ? r : null; }
  function place(ctx) { var r = level(ctx), b = r && book(r.rec); return b ? b.i : r ? -1 : 0; }
  function unitBest(ctx, b, i) { return best(ctx, 'mx_unit')[b.id + ':' + i] || 0; }
  function passed(ctx, b, i) { return unitBest(ctx, b, i) >= PASS; }
  /* 학기를 마침 = 단원(정리 빼고) 대장전을 모두 이김 · 수료 = 정리까지 */
  function cleared(ctx, b, all) { return b.units.every(function (u) { return u.all && !all || passed(ctx, b, u.i); }); }
  function opened(ctx, b) {
    if (b.i <= Math.max(0, place(ctx)) || best(ctx, 'mx_open')[b.id] || cleared(ctx, BOOKS[b.i - 1])) return true;
    var r = best(ctx, b.key); for (var k in r) if (r[k]) return true;      /* 예전에 공부하던 학기는 그대로 열림 */
    return false;
  }
  function stageOpen(ctx, b, n) {
    var r = best(ctx, b.key), u = unitOf(b, n);
    return b.i < place(ctx) || n === u.from || !!r[n] || !!r[n - 1] || passed(ctx, b, u.i);
  }
  /* 단원 형편: good 잘함 · weak 약함 · mid 연습 중 · none 아직 */
  function unit(ctx, b, i) {
    var u = b.units[i], r = best(ctx, b.key), done = 0, stars = 0, sc = unitBest(ctx, b, i), lv = level(ctx), weak = (ctx.load('mx_weak', null) || { w: {} }).w[b.id + ':' + i] || [];
    for (var n = u.from; n < u.from + u.n; n++) if (r[n]) { done++; stars += r[n]; }
    var bad = weak.length || (lv && lv.weak || []).indexOf(b.id + ':' + i) >= 0 && done < u.n;
    return { done: done, n: u.n, stars: stars, score: sc, pass: sc >= PASS, weak: weak, grow: sc >= PASS ? 4 : done ? Math.ceil(done / u.n * 4) : 0,
      state: sc >= PASS ? 'good' : bad ? 'weak' : done === u.n && stars >= u.n * 2.6 ? 'good' : done || sc ? 'mid' : 'none' };
  }
  /* 오늘의 단계: 약한 단원의 약한 단계 → 지금 단원의 다음 단계 → 첫 빈 단계 */
  function nextStage(ctx, b) {
    var r = best(ctx, b.key), i, n, last = (ctx.load(b.key, null) || {}).last || 1;
    for (i = 0; i < b.units.length; i++) { var w = unit(ctx, b, i).weak; if (w.length) return w[0]; }
    function gap(u) { if (!passed(ctx, b, u.i)) for (n = u.from; n < u.from + u.n; n++) if (!r[n]) return n; return 0; }
    var f = gap(unitOf(b, Math.min(last, b.n))); if (f) return f;
    for (i = 0; i < b.units.length; i++) if (f = gap(b.units[i])) return f;
    return 0;
  }
  /* 모든 단계를 했는데 아직 대장을 못 이긴 단원 */
  function bossReady(ctx, b) { return b.units.filter(function (u) { var x = unit(ctx, b, u.i); return !x.pass && x.done === x.n && !x.weak.length; })[0] || null; }

  /* ---------- 날 · 오늘 한 일 ---------- */
  function dayNo() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
  function dayStr(back) { var d = new Date(); d.setDate(d.getDate() - (back || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today(ctx) { var t = ctx.load('mx_today', null); return t && t.d === dayStr() ? t : { d: dayStr() }; }
  function did(ctx, k) { var t = today(ctx); t[k] = 1; ctx.save('mx_today', t); return t; }
  function count(ctx) { put(ctx, 'mx_day', dayStr(), (best(ctx, 'mx_day')[dayStr()] || 0) + 1); }

  /* ---------- 다시 풀 문제(1 · 3 · 7 · 16일) ---------- */
  function resolve(key) {
    var a = String(key).split(':'), b = book(a[0]), s = stage(b, +a[1]), k = a[2] === 't' ? 'think' : 'practice', g = s && s[k] && s[k][+a[3]];
    return g ? { b: b, n: +a[1], st: s, gen: g, kind: k } : null;
  }
  function rev(ctx) { var r = ctx.load('mx_rev', null); return r && r.q ? r : { q: {} }; }
  function miss(ctx, key) { var r = rev(ctx); r.q[key] = { b: 0, d: dayNo() }; ctx.save('mx_rev', r); put(ctx, 'mx_miss', key, (best(ctx, 'mx_miss')[key] || 0) + 1); }
  function review(ctx, key, ok) {
    var r = rev(ctx), e = r.q[key] || { b: 0 };
    if (!ok) { r.q[key] = { b: 0, d: dayNo() + 1 }; put(ctx, 'mx_miss', key, (best(ctx, 'mx_miss')[key] || 0) + 1); }
    else if (e.b >= GAP.length) delete r.q[key];
    else r.q[key] = { b: e.b + 1, d: dayNo() + GAP[e.b] };
    ctx.save('mx_rev', r);
  }
  function plan(ctx, key) { var r = rev(ctx); if (r.q[key] || Object.keys(r.q).length > 90) return; r.q[key] = { b: 2, d: dayNo() + GAP[1] }; ctx.save('mx_rev', r); }
  function due(ctx) { var q = rev(ctx).q, t = dayNo(); return Object.keys(q).filter(function (k) { return q[k].d <= t && resolve(k); }).sort(function (x, y) { return q[x].b - q[y].b || q[x].d - q[y].d; }); }
  /* 자주 틀리는 유형: 아직 다시 풀 문제에 남아 있는 것 가운데 많이 틀린 단계 */
  function often(ctx) {
    var m = best(ctx, 'mx_miss'), q = rev(ctx).q, o = {}, l = [];
    for (var k in m) { var x = q[k] && resolve(k); if (x) { var id = x.b.id + ':' + x.n; if (!o[id]) l.push(o[id] = { b: x.b, n: x.n, t: x.st.title, c: 0 }); o[id].c += m[k]; } }
    return l.sort(function (a, b) { return b.c - a.c; }).slice(0, 5);
  }

  /* ---------- 문제 묶음 ---------- */
  function tag(p, b, n, k, i) { p.key = b.id + ':' + n + ':' + k + ':' + i; p.n = n; return p; }
  function make(g, R) { for (var i = 0; i < 300; i++) { var p = g(R); if (p) return p; } return null; }
  /* 대장전: 단원의 단계마다 골고루. 정리 단원은 학기 전체에서 */
  function bossQuiz(b, i, R) {
    var L = [], out = [], u = b.units[i], N = u.all ? 12 : 10, seen = {};
    (u.all ? b.units.filter(function (x) { return !x.all; }) : [u]).forEach(function (x) { x.u.stages.forEach(function (s, k) { if (!s.mix) L.push(x.from + k); }); });
    var ord = R.shuffle(L), k = 0;
    while (out.length < N && k < 400) {
      var n = ord[k % ord.length], s = stage(b, n), th = (out.length % 5) > 2, list = th ? s.think : s.practice, j = R.ri(0, list.length - 1), p = make(list[j], R); k++;
      if (!p || seen[p.q]) continue;
      seen[p.q] = 1; p.kind = th ? 'think' : 'practice'; out.push(tag(p, b, n, th ? 't' : 'p', j));
    }
    return out;
  }
  function reviewQuiz(ctx, R) { return due(ctx).slice(0, 10).map(function (k) { var x = resolve(k), p = make(x.gen, R); if (!p) return null; p.key = k; p.n = x.n; p.kind = x.kind; p.from = x.b.name + ' · ' + x.st.title; return p; }).filter(Boolean); }

  /* 셈 연습: 머리로 바로 할 수 있는 셈만 */
  var DRILL = {
    '1': ['10이 넘는 덧셈과 뺄셈', function (R) { var a = R.ri(3, 9), c = R.ri(11 - a, 9); return R.rnd() < .5 ? [a, '+', c] : [a + c, '-', c]; }],
    '2-1': ['두 자리 수와 한 자리 수', function (R) { var a = R.ri(12, 79), c = R.ri(3, 9); return [a, R.rnd() < .5 ? '+' : '-', c]; }],
    '2-2': ['곱셈구구', function (R) { return [R.ri(2, 9), '*', R.ri(2, 9)]; }],
    '3-1': ['곱셈구구와 나눗셈', function (R) { var a = R.ri(2, 9), c = R.ri(2, 9); return R.rnd() < .4 ? [a, '*', c] : [a * c, '/', a]; }],
    '3-2': ['몇십몇 곱하기, 나누기', function (R) { var a = R.ri(2, 6), c = R.ri(11, 24); return R.rnd() < .5 ? [c, '*', a] : [c * a, '/', a]; }],
    '4-1': ['몇십 · 몇백의 곱셈과 나눗셈', function (R) { var a = R.ri(2, 9), c = R.ri(2, 9), m = R.ri(0, 2); return m === 0 ? [a * 10, '*', c * 10] : m === 1 ? [a * 100, '*', c] : [a * c * 10, '/', a * 10]; }],
    '4-2': ['소수 한 자리 셈', function (R) { var a = R.ri(2, 29), c = R.ri(2, 19); if (a < c) { var t = a; a = c; c = t; } if (a === c) c--; return R.rnd() < .5 ? [a / 10, '+', c / 10] : [a / 10, '-', c / 10]; }]
  };
  function drillQuiz(id, R) {
    var out = [], prev = '';
    while (out.length < 20) {
      var p = (DRILL[id] || DRILL['2-2'])[1](R), q = p[0] + ' ' + window.MU.SIGN[p[1]] + ' ' + p[2], v = +window.MU.val(p[0], p[1], p[2]).toFixed(4); if (q === prev) continue;
      prev = q; out.push({ type: 'num', q: '<b>' + q + '</b>', a: v, unit: '', dec: id === '4-2', exp: q + ' = ' + v, kind: 'practice' });
    }
    return out;
  }

  /* ---------- 배지 · 수료증: 기록에서 그때그때 셈 ---------- */
  function badges(ctx) {
    var st = 0, three = 0, boss = 0, solved = 0, days = 0, k, d = best(ctx, 'mx_day'), nt = Object.keys(best(ctx, 'mx_note')).length, dr = Object.keys(best(ctx, 'mx_drill')).length, cert = BOOKS.filter(function (b) { return cleared(ctx, b, true); }).length;
    BOOKS.forEach(function (b) { var r = best(ctx, b.key); for (k in r) if (r[k]) { st++; if (r[k] > 2) three++; } });
    var u = best(ctx, 'mx_unit'); for (k in u) if (u[k] >= PASS) boss++;
    for (k in d) { solved += d[k]; days++; }
    function B(i, name, how, v, goal) { return { i: i, name: name, how: how, v: Math.min(v, goal), goal: goal, on: v >= goal }; }
    return [B('🌱', '첫걸음', '단계 1개 마치기', st, 1), B('🌿', '꾸준한 도토리', '단계 10개 마치기', st, 10), B('🌳', '든든한 나무', '단계 50개 마치기', st, 50), B('🌲', '큰 숲', '단계 150개 마치기', st, 150),
      B('⭐', '별 사냥꾼', '별 3개 단계 10개', three, 10), B('🌟', '별 박사', '별 3개 단계 50개', three, 50), B('🛡️', '첫 대장전', '대장 1명 이기기', boss, 1), B('🏰', '대장의 친구', '대장 10명 이기기', boss, 10),
      B('✏️', '백 문제', '문제 100개 풀기', solved, 100), B('📚', '천 문제', '문제 1000개 풀기', solved, 1000), B('📅', '열흘의 힘', '10일 공부하기', days, 10), B('🗓️', '쉰 날의 힘', '50일 공부하기', days, 50),
      B('⚡', '셈 선수', '셈 연습 기록 세우기', dr, 1), B('📓', '공책 친구', '공책에 해 보기 5번', nt, 5), B('🎓', '첫 수료', '한 학기 수료하기', cert, 1)];
  }

  return { PASS: PASS, BOOKS: BOOKS, DRILL: DRILL, book: book, unitOf: unitOf, stage: stage, best: best, put: put, level: level, place: place, passed: passed, unitBest: unitBest, cleared: cleared, opened: opened, stageOpen: stageOpen, unit: unit,
    nextStage: nextStage, bossReady: bossReady, dayNo: dayNo, dayStr: dayStr, today: today, did: did, count: count, resolve: resolve, rev: rev, miss: miss, review: review, plan: plan, due: due, often: often, tag: tag, make: make,
    bossQuiz: bossQuiz, reviewQuiz: reviewQuiz, drillQuiz: drillQuiz, badges: badges };
})();
