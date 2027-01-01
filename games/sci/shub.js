/* 과학공부 첫 화면(2027-01-01): 수준 진단 → 내 학기 연구소(방 네 개) → 오늘 할 일(사건 · 오늘의 실험 · 다시 풀기) → 단원 화면(사건 · 단계 · 단원 평가 · 집에서 해 보기) · 배지와 수료증 · 부모님 보기.
   실험과 문제는 sci.js(작업 모드), 사건은 lab.js + scase.js, 진단은 sdiag.js, 기록과 열림 규칙은 sprog.js, 방 그림은 srooms.js.
   예전 단계 지도(2학년 · 3학년 1학기 기초)는 [준비 교실], 예전 사건 3개는 [사건 파일] 에 그대로 있음. */
window.SciHub = (function () {
  var P = window.SciProg, V = window.SciRooms, DG = window.SciDiag, A = window.SciArt, LAB = window.SciLab, K = window.SciKit;
  var STATE = { good: '잘함', weak: '약함', mid: '연습 중', none: '아직' }, FLOOR = ['첫째 층', '둘째 층', '셋째 층', '넷째 층'];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function mount(host, ctx) {
    var off = null, body = null, pick = '', at = { v: 'home' }, toastT = 0;
    function leave() { if (off) off(); off = null; }
    function book() { return P.book(pick); }
    function btn(a, t, c) { return '<button class="sh-btn' + (c ? ' ' + c : '') + '" type="button" data-h="' + a + '">' + t + '</button>'; }
    function guide(mood, h) { return '<div class="sh-guide">' + A.owl(mood) + '<div class="sx-bubble">' + h + '</div></div>'; }
    function bar(t, right) { return '<div class="sh-top"><button class="sh-btn" type="button" data-h="home">◀ 연구소</button><h1>' + t + '</h1>' + (right || '') + '</div>'; }
    function stars(n) { return '<span class="sh-st">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></span>'; }

    function room(v) {
      leave(); at = v || { v: 'home' };
      host.innerHTML = '<div class="sh"><div class="sh-body" id="shBody"></div><div class="sh-toast" id="shToast" hidden></div></div>';
      body = host.querySelector('#shBody');
      host.addEventListener('click', click);
      off = function () { clearTimeout(toastT); host.removeEventListener('click', click); host.innerHTML = ''; };
      draw();
    }
    function draw() { body.innerHTML = at.v === 'unit' ? unitView() : at.v === 'badge' ? badgeView() : at.v === 'parent' ? parentView() : at.v === 'see' ? seeView() : at.v === 'cert' ? certView() : home(); body.scrollTop = 0; }
    function go(v, x) { at = { v: v, x: x }; draw(); }
    function toast(m) { var e = host.querySelector('#shToast'); e.textContent = m; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { e.hidden = true; }, 2400); }
    function setPick(id) { pick = id; var r = ctx.load('lv_science', null); if (r && r.v === 2) { r.pick = id; r.name = P.book(id).name; ctx.save('lv_science', r); } }
    function start() { var r = P.level(ctx); pick = r ? r.pick || r.rec : '3-1'; if (!book() || !P.opened(ctx, book())) pick = r ? r.rec : '3-1'; room(); }

    /* ---------- 다른 화면으로 ---------- */
    function diag() { leave(); off = DG.run(host, ctx, start); }
    function old(open) { leave(); var c = Object.create(ctx); c.back = function () { room(); }; c.open = open || null; off = window.SciRoom.mount(host, c); }
    function toCase(id, v) {
      leave();
      off = LAB.lab(host, ctx, old, { start: id, back: function () { room(v); }, show: function (c) { var x = P.unitByCase(c.id); return !x || P.opened(ctx, x.b); },
        more: function (c) { var x = P.unitByCase(c.id); if (!P.opened(ctx, x.b)) return room(v); setPick(x.b.id); room({ v: 'unit', x: x.u.i }); }, done: function () { P.did(ctx, 'case'); } });
    }
    function run(job) { leave(); var c = Object.create(ctx); c.job = job; off = window.SciRoom.mount(host, c); }

    /* ---------- 작업: 단계 · 단원 평가 · 다시 풀기 · 섞어 풀기 ---------- */
    function first(p, ok) { P.count(ctx); if (!ok) P.miss(ctx, p.key); }
    function weakSet(id, list) { var r = ctx.load('sv_weak', null) || { w: {} }; if (list.length) r.w[id] = list; else delete r.w[id]; ctx.save('sv_weak', r); }
    function roomPic(b, i, was, msg) { var x = P.unit(ctx, b, i); return '<div class="sh-grow">' + V.one(b.i, i, x.grow, x.grow > was) + '<p>' + (x.grow > was ? '<b>' + b.units[i].room + '</b>에 새 물건이 생겼어요!' : msg) + '</p></div>'; }
    function stageJob(b, n) {
      var u = P.unitOf(b, n), s = P.stage(b, n), id = b.id + ':' + u.i, next = 0;
      run({ where: b.name + ' · ' + esc(u.name), title: esc(s.title), st: s, quiz: function () { return P.stageQuiz(b, n); }, first: first, back: function () { room({ v: 'unit', x: u.i }); }, next: function () { if (next > 0) stageJob(b, next); else bossJob(b, u.i); },
        finish: function (ok, all) {
          var was = P.unit(ctx, b, u.i), st = ok === all ? 3 : ok >= all - 1 ? 2 : 1, r = ctx.load(b.key, null) || {}, o, gain, x;
          r.best = r.best || {}; o = r.best[n] || 0; gain = Math.max(0, st - o); r.best[n] = Math.max(o, st); r.last = n; ctx.save(b.key, r);
          if (st > 1 && was.weak.indexOf(n) >= 0) weakSet(id, was.weak.filter(function (k) { return k !== n; }));
          P.did(ctx, 'stage'); if (gain) ctx.addStars('study', gain);
          ctx.log('과학공부 ' + b.name + ' · ' + s.title, st, 'study');
          x = P.unit(ctx, b, u.i); next = x.weak.length ? x.weak[0] : n + 1 < u.from + u.n ? n + 1 : x.pass ? 0 : -1;
          return { stars: st, gain: gain, score: all + '문제 가운데 ' + ok + '문제를 한 번에 맞혔어요', again: '다시 하기', next: next > 0 ? '다음 단계' : next < 0 ? '단원 평가' : '',
            msg: st === 3 ? '완벽해요! 진짜 과학자 같아요.' : st === 2 ? '아주 잘했어요!' : '끝까지 해냈어요! 헷갈린 문제는 내일 다시 만나요.', html: roomPic(b, u.i, was.grow, '단계를 마칠 때마다 <b>' + u.room + '</b>' + window.SciRoom.josa.iga(u.room).slice(-1) + ' 채워져요.') };
        } });
    }
    function bossJob(b, i) {
      var u = b.units[i], id = b.id + ':' + i, bad = {}, next = 0;
      run({ where: b.name, title: esc(u.name) + ' 단원 평가', quiz: function () { bad = {}; return P.bossQuiz(b, i); }, first: function (p, ok) { first(p, ok); if (!ok) bad[p.n] = 1; }, back: function () { room({ v: 'unit', x: i }); }, next: function () { if (next) stageJob(b, next); else room(); }, weak: function (n) { stageJob(b, n); },
        finish: function (ok, all) {
          var was = P.unit(ctx, b, i), sc = Math.round(ok / all * 100), pass = sc >= P.PASS, gain = pass && !was.pass ? 3 : 0, list = Object.keys(bad).map(Number).sort(function (x, y) { return x - y; }), h, cert = false;
          if (sc > was.score) P.put(ctx, 'sv_unit', id, sc);
          weakSet(id, pass || was.pass ? [] : list); P.did(ctx, 'stage'); if (gain) ctx.addStars('study', gain);
          ctx.log('과학공부 ' + b.name + ' · ' + u.name + ' 단원 평가 ' + sc + '점', pass ? 3 : 1, 'study');
          if (P.cleared(ctx, b) && !P.best(ctx, 'sv_cert')[b.id]) { P.put(ctx, 'sv_cert', b.id, P.dayNo()); cert = true; }
          next = pass ? 0 : list[0];
          h = roomPic(b, i, was.grow, pass ? '<b>' + u.room + '</b>에 불이 켜져 있어요.' : '80점이 넘으면 <b>' + u.room + '</b>에 불이 켜져요.');
          if (!pass && list.length) h += '<p class="sx-note">다시 볼 단계를 골라요</p><div class="sx-go-row">' + list.map(function (n) { return '<button type="button" class="sx-btn sh-wk" data-act="jweak" data-n="' + n + '">' + esc(P.stage(b, n).title) + '</button>'; }).join('') + '</div>';
          if (cert) h += '<p class="sh-certmsg">🎓 ' + b.name + '를 모두 마쳤어요! [배지]에서 수료증을 봐요.' + (P.BOOKS[b.i + 1] ? ' ' + P.BOOKS[b.i + 1].name + '도 열렸어요!' : '') + '</p>';
          return { stars: pass ? 3 : sc >= 60 ? 2 : 1, gain: gain, score: '<b>' + sc + '점</b> · ' + all + '문제 가운데 ' + ok + '문제', again: pass ? '' : '다시 풀기', next: pass ? '' : '약한 단계 다시', msg: pass ? '통과! <b>' + u.room + '</b>' + window.SciRoom.josa.iga(u.room).slice(-1) + ' 환하게 완성됐어요!' : '아깝다! 헷갈린 단계만 다시 해 보고 또 도전해요.', html: h };
        } });
    }
    function reviewJob() {
      run({ where: '헷갈린 문제만 모았어요', title: '다시 풀기', quiz: function () { return P.reviewQuiz(ctx); }, first: function (p, ok) { P.count(ctx); P.review(ctx, p.key, ok); }, back: function () { room(); }, next: function () { room(); },
        finish: function (ok, all) { var g = P.today(ctx).rev ? 0 : 1; P.did(ctx, 'rev'); if (g) ctx.addStars('study', 1); ctx.log('과학공부 · 다시 풀기 ' + ok + '/' + all, 0, 'study'); return { stars: 0, gain: g, score: all + '문제 가운데 ' + ok + '문제를 맞혔어요', msg: '맞힌 문제는 <b>며칠 뒤</b>에 한 번 더 나와요. 그때도 맞히면 진짜 내 것이에요!' }; } });
    }
    function mixJob(b) {
      run({ where: b.name, title: '섞어 풀기', quiz: function () { return P.mixQuiz(ctx, b); }, first: first, back: function () { room(); }, next: function () { room(); },
        finish: function (ok, all) { var g = P.today(ctx).mix ? 0 : 1; P.did(ctx, 'mix'); if (g) ctx.addStars('study', 1); ctx.log('과학공부 ' + b.name + ' · 섞어 풀기 ' + ok + '/' + all, 0, 'study'); return { stars: 0, gain: g, score: all + '문제 가운데 ' + ok + '문제를 한 번에 맞혔어요', msg: '배운 것을 섞어 풀면 더 오래 기억나요!', again: '한 번 더' }; } });
    }

    /* ---------- 첫 화면 ---------- */
    function tabs() {
      var r = P.level(ctx), rec = r ? r.rec : '';
      return '<div class="sh-tabs">' + P.BOOKS.map(function (b) { var lock = !P.opened(ctx, b); return '<button type="button" class="' + (b.id === pick ? 'on' : '') + (lock ? ' lock' : '') + '" data-term="' + b.id + '">' + (lock ? '🔒 ' : '') + b.name + (b.id === rec ? '<em>추천</em>' : '') + '</button>'; }).join('') +
        '<button type="button" class="sh-xt" data-h="old">🎒 준비 교실</button><button type="button" class="sh-xt" data-h="cases">🗂️ 사건 파일</button></div>';
    }
    function home() {
      var r = P.level(ctx), b = book(), day = P.best(ctx, 'sv_day'), now = day[P.dayStr()] || 0, yes = day[P.dayStr(1)] || 0, days = Object.keys(day).length;
      var us = b.units.map(function (u) { var x = P.unit(ctx, b, u.i); x.room = u.room; return x; });
      return '<div class="sh-top"><h1>부엉 박사 연구소 <small>' + FLOOR[b.i] + '</small></h1>' + (r ? btn('see', '📋 내 수준') : '') + btn('diag', r ? '🧭 다시 진단' : '🧭 수준 진단', r ? '' : 'go') + btn('badge', '🏅 배지') + btn('parent', '👪 부모님') + '</div>' + tabs() +
        '<div class="sh-main"><div class="sh-town">' + V.scene(b.i, us) + '</div><div class="sh-side">' + todo(b) +
        '<p class="sh-count">' + (now ? '오늘 <b>' + now + '문제</b> 풀었어요' + (yes ? ' · 어제는 ' + yes + '문제' : '') : '하루에 실험 하나면 충분해요') + (days > 1 ? ' · 모두 ' + days + '일 공부했어요' : '') + '</p></div></div>' +
        '<div class="sh-units">' + b.units.map(function (u, i) { var x = us[i]; return '<button type="button" class="sh-unit ' + x.state + '" data-unit="' + i + '"><b>' + esc(u.name) + '</b><span class="sh-bar"><i style="width:' + Math.round(x.done / x.n * 100) + '%"></i></span><small>' + (x.pass ? '💡 완성 ' + x.score + '점' : x.done + ' / ' + x.n + '단계') + (x.state === 'weak' ? ' · <em>다시 보기</em>' : '') + '</small></button>'; }).join('') + '</div>';
    }
    /* 오늘의 사건: 지금 할 단원의 사건을 아직 안 풀었으면 그것, 풀었으면 섞어 풀기 */
    function todayCase(b) { var n = P.nextStage(ctx, b), u = n ? P.unitOf(b, n) : P.cur(ctx, b); return P.caseDone(ctx, u.c) ? null : u.c; }
    function todo(b) {
      var td = P.today(ctx), due = P.due(ctx), n = P.nextStage(ctx, b), bo = P.bossReady(ctx, b), s = n && P.stage(b, n), cs = todayCase(b), d1 = td.case || td.mix;
      function row(k, i, t, sub, done, dis) { return '<button type="button" class="sh-do' + (done ? ' did' : '') + '" data-h="' + k + '"' + (dis ? ' disabled' : '') + '><i>' + (done ? '✔' : i) + '</i><span><b>' + t + '</b><small>' + sub + '</small></span></button>'; }
      var h = '<div class="sh-todo"><h2>오늘 할 일</h2>' + (cs && !td.mix ? row('case', 1, '사건: ' + LAB.caseOf(cs).name, '마음대로 실험해서 해결해요', d1) : row('mix', 1, '섞어 풀기 5문제', '지금까지 배운 것을 떠올려요', d1));
      h += bo && !(n && td.stage) ? row('boss', 2, esc(bo.name) + ' 단원 평가', '단계를 모두 했어요. 방에 불을 켜러 가요!', 0) : n ? row('stage', 2, '실험: ' + esc(s.title), esc(P.unitOf(b, n).name), td.stage) : row('badge', 2, '이 학기를 모두 마쳤어요!', '배지와 수료증을 보러 가요', 1);
      h += row('review', 3, '다시 풀기', due.length ? '헷갈린 문제 ' + Math.min(10, due.length) + '개가 기다려요' : td.rev ? '오늘은 다 풀었어요' : '오늘은 다시 풀 문제가 없어요', td.rev && !due.length, !due.length);
      return h + (d1 && td.stage && !due.length ? '<button type="button" class="sh-gift" data-h="gift"' + (td.gift ? ' disabled' : '') + '>' + (td.gift ? '🎁 오늘의 보물을 받았어요' : '🎁 다 했어요! 보물 받기') + '</button>' : '') + '</div>';
    }

    /* ---------- 단원 ---------- */
    function unitView() {
      var b = book(), u = b.units[at.x], x = P.unit(ctx, b, at.x), r = P.best(ctx, b.key), c = LAB.caseOf(u.c), note = P.best(ctx, 'sv_note')[b.id + ':' + at.x], h = bar(esc(u.name), '<span class="sh-tag">' + b.name + ' · ' + u.room + '</span>');
      h += '<div class="sh-uhead">' + V.one(b.i, at.x, x.grow) + guide('happy', x.pass ? '<b>' + u.room + '</b>에 불이 환하게 켜졌어요!' : x.weak.length ? '빨간 단계를 다시 하고 단원 평가에 도전해요!' : x.cs || x.done ? '실험할 때마다 방이 채워져요.' : '먼저 <b>사건</b>을 해결해 볼까요? 바로 실험을 골라도 좋아요.') + '<div class="sh-two">' +
        '<button type="button" class="sh-case" data-case="' + u.c + '"><span class="sh-cv">' + c.cover() + '</span><b>' + c.name + '</b>' + (x.cs ? stars(x.cs) : '<small>사건 맡기 ▶</small>') + '</button>' +
        '<button type="button" class="sh-boss' + (x.pass ? ' ok' : '') + '" data-h="boss">' + K.emo(x.pass ? '💡' : '📝', 54) + '<b>단원 평가</b><small>' + (x.score ? '최고 ' + x.score + '점' : '10문제 · 80점이면 통과') + '</small></button></div></div><div class="sh-stones">';
      for (var n = u.from; n < u.from + u.n; n++) {
        var open = P.stageOpen(ctx, b, n), s = r[n] || 0;
        h += '<button type="button" class="sh-stone' + (x.weak.indexOf(n) >= 0 ? ' weak' : s ? ' done' : open ? ' open' : ' lock') + '" data-st="' + n + '"><b>' + (n - u.from + 1) + '</b><span>' + esc(P.stage(b, n).title) + '</span>' + (s ? stars(s) : '<small>' + (open ? '실험!' : '🔒') + '</small>') + '</button>';
      }
      return h + '</div>' + (u.note ? '<div class="sh-note"><b>🏠 집에서 해 보기</b><p>' + u.note + '</p>' + btn('note', note ? '✔ 부모님이 확인했어요' : '부모님 확인', note ? 'ok' : '') + '</div>' : '');
    }

    /* ---------- 내 수준 ---------- */
    function seeView() {
      var r = P.level(ctx); if (!r) return home();
      return bar('내 수준', btn('diag', '🧭 다시 진단')) + '<div class="sh-mid">' + guide('happy', DG.say(r)) + DG.rows(r) + '<p class="sh-p">' + window.PG_LEVEL.day(r.at) + '에 진단했어요 · 지금은 <b>' + r.name + '</b>를 공부하고 있어요</p>' +
        (r.hist.length > 1 ? '<p class="sh-p">지난 진단: ' + r.hist.map(function (x) { return window.PG_LEVEL.day(x.at) + ' <b>' + P.book(x.rec).name + '</b>'; }).join(' → ') + '</p>' : '') + (r.pick !== r.rec ? btn('rec', '추천 학기로 가기', 'go') : btn('home', '공부하러 가기 ▶', 'go')) + '</div>';
    }

    /* ---------- 배지 · 수료증 ---------- */
    function badgeView() {
      var ce = P.best(ctx, 'sv_cert');
      return bar('배지와 수료증') + '<h2 class="sh-h">수료증</h2><div class="sh-certs">' + P.BOOKS.map(function (b) {
        var n = b.units.filter(function (u) { return P.passed(ctx, b, u.i); }).length;
        return '<button type="button" class="sh-certb' + (ce[b.id] ? ' on' : '') + '" data-cert="' + b.id + '"><b>' + b.name + '</b><small>' + (ce[b.id] ? '🎓 수료증 보기' : '방 ' + n + ' / ' + b.units.length) + '</small></button>';
      }).join('') + '</div><h2 class="sh-h">배지</h2><div class="sh-badges">' + P.badges(ctx).map(function (x) { return '<div class="' + (x.on ? 'on' : '') + '"><i>' + x.i + '</i><b>' + x.name + '</b><small>' + x.how + '</small><em>' + (x.on ? '받았어요!' : x.v + ' / ' + x.goal) + '</em></div>'; }).join('') + '</div>';
    }
    function certView() {
      var b = P.book(at.x), d = new Date((P.best(ctx, 'sv_cert')[b.id] + .5) * 864e5);
      return bar('수료증') + '<div class="sh-mid"><div class="sh-cert"><small>부엉 박사 연구소</small><h2>수 료 증</h2><p class="nm">' + esc(ctx.name) + '</p><p>위 어린이는 <b>' + b.name + '</b> 과학의<br>모든 단원 평가를 통과하고<br>연구소 ' + FLOOR[b.i] + '을 완성하였기에 이 수료증을 드립니다.</p><p>' + d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일</p>' + A.owl('happy') + '<p class="by">연구소장 부엉 박사</p></div></div>';
    }

    /* ---------- 부모님 보기 ---------- */
    function parentView() {
      var r = P.level(ctx), d = P.best(ctx, 'sv_day'), of = P.often(ctx), b = book(), week = 0, days = 0, i, note = P.best(ctx, 'sv_note');
      for (i = 0; i < 7; i++) if (d[P.dayStr(i)]) { week += d[P.dayStr(i)]; days++; }
      var h = bar('부모님 보기', '<span class="sh-tag">' + esc(ctx.name) + '</span>') + '<div class="sh-par"><section><h2>한눈에</h2><p>' + (r ? '진단: <b>' + P.book(r.rec).name + '</b> · ' + window.PG_LEVEL.day(r.at) : '아직 수준 진단을 하지 않았어요.') + '</p><p>최근 7일: <b>' + days + '일</b> 공부 · <b>' + week + '문제</b></p><p>지금 다시 풀 문제: <b>' + P.due(ctx).length + '개</b> <small>(틀린 문제는 1, 3, 7, 16일 뒤에 다시 나와요)</small></p><h2>자주 틀리는 것</h2>' +
        (of.length ? '<ul>' + of.map(function (x) { return '<li>' + x.b.name + ' <b>' + esc(x.t) + '</b> <small>' + x.c + '번</small> <button type="button" class="sh-mini" data-to="' + x.b.id + ':' + x.n + '">다시 하기</button></li>'; }).join('') + '</ul>' : '<p>아직 모인 것이 없어요.</p>') + '</section>';
      h += '<section><h2>학기마다 형편</h2>' + P.BOOKS.filter(function (x) { return P.opened(ctx, x); }).map(function (b2) {
        return '<h3>' + b2.name + '</h3><table><tr><th>단원</th><th>형편</th><th>단계</th><th>평가</th><th>사건</th><th>집에서</th></tr>' + b2.units.map(function (u) { var x = P.unit(ctx, b2, u.i); return '<tr><td>' + esc(u.name) + '</td><td><em class="' + x.state + '">' + STATE[x.state] + '</em></td><td>' + x.done + '/' + x.n + '</td><td>' + (x.score ? x.score + '점' : '-') + '</td><td>' + (x.cs ? '✔' : '-') + '</td><td>' + (note[b2.id + ':' + u.i] ? '✔' : '-') + '</td></tr>'; }).join('') + '</table>';
      }).join('') + '</section>';
      h += '<section><h2>학기 열기</h2><p><small>추천 학기까지는 저절로 열려 있고, 다음 학기는 앞 학기의 단원 평가를 모두 통과하면 열려요. 학교 진도에 맞춰 미리 열 수도 있어요.</small></p><div class="sh-opens">' + P.BOOKS.map(function (x) { return P.opened(ctx, x) ? '<span>✔ ' + x.name + '</span>' : '<button type="button" class="sh-btn" data-open="' + x.id + '">🔓 ' + x.name + ' 열기</button>'; }).join('') + '</div></section>';
      return h + '<section><h2>공부 방법</h2><p>하루 15분쯤: 사건이나 섞어 풀기 → 오늘의 실험 하나 → 다시 풀기. 학교에서 지금 배우는 단원을 먼저 골라도 좋아요. 과학은 직접 해 볼 때 가장 오래 남으니 단원마다 있는 <b>[집에서 해 보기]</b>를 함께 해 주세요. 단원은 2022 개정 교육과정을 참고했고, 차례는 학교 교과서에 따라 다를 수 있어요.</p></section></div>';
    }

    function click(e) {
      var b = e.target.closest('[data-h],[data-term],[data-unit],[data-st],[data-case],[data-open],[data-cert],[data-to]');
      if (!b || b.disabled) return;
      var d = { h: b.getAttribute('data-h'), term: b.getAttribute('data-term'), unit: b.getAttribute('data-unit'), st: b.getAttribute('data-st'), cs: b.getAttribute('data-case'), open: b.getAttribute('data-open'), cert: b.getAttribute('data-cert'), to: b.getAttribute('data-to') }, a = d.h, B = book(), x;
      if (d.term) { x = P.book(d.term); if (!P.opened(ctx, x)) return toast(P.BOOKS[x.i - 1].name + '의 단원 평가를 모두 통과하면 열려요. [부모님]에서 미리 열 수도 있어요.'); setPick(d.term); return go('home'); }
      if (d.unit != null) return go('unit', +d.unit);
      if (d.st) { if (!P.stageOpen(ctx, B, +d.st)) return toast('앞 단계를 먼저 해요'); return stageJob(B, +d.st); }
      if (d.cs) return toCase(d.cs, { v: 'unit', x: at.x });
      if (d.open) { P.put(ctx, 'sv_open', d.open, 1); draw(); return toast(P.book(d.open).name + '를 열었어요'); }
      if (d.cert) { if (P.best(ctx, 'sv_cert')[d.cert]) return go('cert', d.cert); return toast('모든 단원 평가를 통과하면 받을 수 있어요'); }
      if (d.to) { x = d.to.split(':'); setPick(x[0]); return stageJob(P.book(x[0]), +x[1]); }
      if (a === 'home' || a === 'badge' || a === 'parent' || a === 'see') return go(a);
      if (a === 'diag') return diag();
      if (a === 'old') return old();
      if (a === 'cases') return toCase(null);
      if (a === 'rec') { setPick(P.level(ctx).rec); return go('home'); }
      if (a === 'case') return toCase(todayCase(B) || P.cur(ctx, B).c);
      if (a === 'mix') return mixJob(B);
      if (a === 'review') return reviewJob();
      if (a === 'stage') return stageJob(B, P.nextStage(ctx, B));
      if (a === 'boss') return bossJob(B, at.v === 'unit' ? at.x : P.bossReady(ctx, B).i);
      if (a === 'gift') { P.did(ctx, 'gift'); ctx.addStars('study', 1); ctx.fx('star'); draw(); return toast('공부 별 1개를 받았어요!'); }
      if (a === 'note') { x = B.id + ':' + at.x; P.put(ctx, 'sv_note', x, P.best(ctx, 'sv_note')[x] ? 0 : 1); return draw(); }
    }
    if (P.level(ctx)) start(); else diag();
    return function () { leave(); };
  }
  return { mount: mount };
})();
