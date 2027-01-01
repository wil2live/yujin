/* 수학공부 첫 화면(2027-01-01): 수준 진단 → 내 학기 마을 → 오늘 할 일(셈 연습 · 오늘의 단계 · 다시 풀기) → 단원 화면(단계 · 대장전 · 공책) · 배지와 수료증 · 부모님 보기.
   문제 풀이는 math.js, 놀이 임무는 mission.js, 진단은 mdiag.js, 기록과 열림 규칙은 mprog.js, 마을 그림은 mvillage.js. */
window.MathHub = (function () {
  var P = window.MathProg, V = window.MathVillage, DG = window.MathDiag, D = window.MathData, A = window.MathArt, RM = window.MathRoom, esc = RM.esc;
  var AREA = { num: '수', calc: '셈', shape: '도형', meas: '재기', data: '자료 · 규칙', all: '모두' }, STATE = { good: '잘함', weak: '약함', mid: '연습 중', none: '아직' };

  function mount(host, ctx) {
    var off = null, body = null, pick = '', at = { v: 'home' }, toastT = 0;
    function leave() { if (off) off(); off = null; }
    function $(s) { return body.querySelector(s); }
    function book() { return P.book(pick); }
    function btn(a, t, c) { return '<button class="mh-btn' + (c ? ' ' + c : '') + '" type="button" data-h="' + a + '">' + t + '</button>'; }
    function guide(mood, h) { return '<div class="mh-guide">' + A.squirrel(mood) + '<div class="mx-bubble">' + h + '</div></div>'; }
    function bar(t, right) { return '<div class="mh-top"><button class="mh-btn" type="button" data-h="home">◀ 마을</button><h1>' + t + '</h1>' + (right || '') + '</div>'; }
    function stars(n) { return '<span class="mh-st">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></span>'; }

    function room(v) {
      leave(); at = v || { v: 'home' };
      host.innerHTML = '<div class="mh"><div class="mh-body" id="mhBody"></div><div class="mh-toast" id="mhToast" hidden></div></div>';
      body = host.querySelector('#mhBody');
      host.addEventListener('click', click);
      off = function () { clearTimeout(toastT); host.removeEventListener('click', click); host.innerHTML = ''; };
      draw();
    }
    function draw() { body.innerHTML = at.v === 'unit' ? unitView() : at.v === 'badge' ? badgeView() : at.v === 'parent' ? parentView() : at.v === 'see' ? seeView() : at.v === 'cert' ? certView() : home(); body.scrollTop = 0; }
    function go(v, x) { at = { v: v, x: x }; draw(); }
    function toast(m) { var e = host.querySelector('#mhToast'); e.textContent = m; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { e.hidden = true; }, 2200); }
    function play(job) { leave(); off = RM.mount(host, ctx, job, function (to) { room(to.unit != null ? { v: 'unit', x: to.unit } : null); }); }
    function mission(id) { leave(); off = window.MathPlay.mount(host, ctx, id, function () { room(); }); }
    function diag() { leave(); off = DG.run(host, ctx, function () { start(); }); }
    function setPick(id) { pick = id; var r = ctx.load('lv_math', null); if (r && r.v === 2) { r.pick = id; r.name = id === '1' ? '1학년' : P.book(id).name; ctx.save('lv_math', r); } else ctx.save('math_book', { g: P.book(id) ? P.book(id).g : 2, t: P.book(id) ? P.book(id).t : 1 }); }
    function start() {
      var r = P.level(ctx), b = ctx.load('math_book', null);
      pick = r ? r.pick || r.rec : b ? b.g + '-' + (b.t || 1) : '2-1';
      if (pick !== '1' && (!book() || !P.opened(ctx, book()))) pick = r ? r.rec : '2-1';
      room();
    }

    /* ---------- 첫 화면 ---------- */
    function tabs() {
      var r = P.level(ctx), rec = r ? r.rec : '';
      function t(id, name, lock) { return '<button type="button" class="' + (id === pick ? 'on' : '') + (lock ? ' lock' : '') + '" data-term="' + id + '">' + (lock ? '🔒 ' : '') + name + (id === rec ? '<em>추천</em>' : '') + '</button>'; }
      return '<div class="mh-tabs">' + t('1', '1학년 준비') + P.BOOKS.map(function (b) { return t(b.id, b.name, !P.opened(ctx, b)); }).join('') + '</div>';
    }
    function games(id) {
      var best = (ctx.load('mm_prog', null) || {}).best || {};
      return (D.TERM[id] || []).map(function (k) { var m = D.MISSIONS.filter(function (x) { return x.id === k; })[0]; return '<button type="button" class="mh-game" data-m="' + k + '"><b>' + m.name + '</b>' + (best[k] ? stars(best[k]) : '<small>놀이로 배우기</small>') + '</button>'; }).join('');
    }
    function home() {
      var r = P.level(ctx), b = book(), td = P.today(ctx), due = P.due(ctx), day = P.best(ctx, 'mx_day'), now = day[P.dayStr()] || 0, yes = day[P.dayStr(1)] || 0, days = Object.keys(day).length, h;
      h = '<div class="mh-top"><h1>' + (b ? V.TOWN[b.i].n : '도토리 마을') + ' <small>' + (b ? b.name : '1학년 준비') + '</small></h1>' + (r ? btn('see', '📋 내 수준') : '') + btn('diag', r ? '🧭 다시 진단' : '🧭 수준 진단', r ? '' : 'go') + btn('badge', '🏅 배지') + btn('parent', '👪 부모님') + '</div>' + tabs();
      if (!b) return h + guide('happy', '놀이 임무로 1학년 수학을 다져 봐요. 다 하면 <b>2학년 1학기</b> 마을로 가요!') + todo(null, td, due) + '<div class="mh-games big">' + games('1') + '</div>';
      var us = b.units.map(function (u) { var x = P.unit(ctx, b, u.i); x.name = u.name; return x; });
      h += '<div class="mh-main"><div class="mh-town">' + V.scene(b.i, us) + '</div><div class="mh-side">' + todo(b, td, due) +
        '<p class="mh-count">' + (now ? '오늘 <b>' + now + '문제</b> 풀었어요' + (yes ? now > yes ? ' · 어제의 나(' + yes + ')를 이겼어요!' : ' · 어제는 ' + yes + '문제' : '') : yes ? '어제는 <b>' + yes + '문제</b>를 풀었어요. 오늘은 몇 문제 풀까요?' : '하루에 한 단계면 충분해요') + (days > 1 ? ' · 모두 ' + days + '일 공부했어요' : '') + '</p></div></div>';
      h += '<div class="mh-units">' + b.units.map(function (u, i) { var x = us[i]; return '<button type="button" class="mh-unit ' + x.state + '" data-unit="' + i + '"><b>' + esc(u.name) + '</b><span class="mh-bar"><i style="width:' + Math.round(x.done / x.n * 100) + '%"></i></span><small>' + (x.pass ? '🚩 대장 이김 ' + x.score + '점' : x.done + ' / ' + x.n + '단계') + (x.state === 'weak' ? ' · <em>다시 보기</em>' : '') + '</small></button>'; }).join('') + '</div>';
      var g = games(b.id); if (g) h += '<div class="mh-games"><span>놀이 임무</span>' + g + '</div>';
      return h;
    }
    function todo(b, td, due) {
      var n = b && P.nextStage(ctx, b), bo = b && P.bossReady(ctx, b), s = n && P.stage(b, n);
      function row(k, i, t, sub, done, off2) { return '<button type="button" class="mh-do' + (done ? ' did' : '') + '" data-h="' + k + '"' + (off2 ? ' disabled' : '') + '><i>' + (done ? '✔' : i) + '</i><span><b>' + t + '</b><small>' + sub + '</small></span></button>'; }
      var dr = P.best(ctx, 'mx_drill')[pick], h = '<div class="mh-todo"><h2>오늘 할 일</h2>' + row('drill', 1, '셈 연습', (P.DRILL[pick] || P.DRILL['2-2'])[0] + (dr ? ' · 내 기록 ' + RM.secs(1000 - dr) : ' · 2~3분'), td.drill);
      if (b) h += bo && !(n && td.stage) ? row('boss', 2, esc(bo.name) + ' 대장전', '단계를 모두 했어요. 대장을 만나러 가요!', 0) : n ? row('stage', 2, n + '단계 ' + esc(s.title), esc(P.unitOf(b, n).name), td.stage) : row('badge', 2, '이 학기를 모두 마쳤어요!', '배지와 수료증을 보러 가요', 1);
      h += row('review', b ? 3 : 2, '다시 풀기', due.length ? '헷갈린 문제 ' + Math.min(10, due.length) + '개가 기다려요' : td.rev ? '오늘은 다 풀었어요' : '오늘은 다시 풀 문제가 없어요', td.rev && !due.length, !due.length);
      var all = b && td.drill && td.stage && !due.length;
      return h + (all ? '<button type="button" class="mh-gift" data-h="gift"' + (td.gift ? ' disabled' : '') + '>' + (td.gift ? '🎁 오늘의 보물을 받았어요' : '🎁 다 했어요! 보물 받기') + '</button>' : '') + '</div>';
    }

    /* ---------- 단원 ---------- */
    function unitView() {
      var b = book(), u = b.units[at.x], x = P.unit(ctx, b, at.x), r = P.best(ctx, b.key), h = bar(esc(u.name), '<span class="mh-tag">' + b.name + ' · ' + (AREA[u.area] || '') + '</span>'), note = P.best(ctx, 'mx_note')[b.id + ':' + at.x];
      var nm = V.NAME[at.x % 7];
      h += '<div class="mh-uhead">' + V.building(at.x, x.grow, x.pass, b.i) + guide('happy', x.pass ? nm + window.MU.jo(nm, '을').slice(-1) + ' 다 지었어요! 대장도 친구가 되었어요.' : x.weak.length ? '빨간 단계를 다시 하고 대장을 만나러 가요!' : x.done ? '단계를 깰 때마다 ' + nm + window.MU.jo(nm, '이').slice(-1) + ' 자라요.' : '첫 단계부터 시작해요! 잘 아는 단원이면 대장전부터 해도 돼요.') +
        '<button type="button" class="mh-boss' + (x.pass ? ' ok' : '') + '" data-h="boss">' + V.boss(b.i, at.x, x.pass) + '<b>' + (x.pass ? '대장과 다시 겨루기' : '단원 대장전') + '</b><small>' + (x.score ? '최고 ' + x.score + '점' : (u.all ? 12 : 10) + '문제 · 80점이면 통과') + '</small></button></div><div class="mh-stones">';
      for (var n = u.from; n < u.from + u.n; n++) {
        var open = P.stageOpen(ctx, b, n), s = r[n] || 0;
        h += '<button type="button" class="mh-stone' + (x.weak.indexOf(n) >= 0 ? ' weak' : s ? ' done' : open ? ' open' : ' lock') + '" data-st="' + n + '"><b>' + n + '</b><span>' + esc(P.stage(b, n).title) + '</span>' + (s ? stars(s) : '<small>' + (open ? '시작!' : '🔒') + '</small>') + '</button>';
      }
      return h + '</div>' + (u.note ? '<div class="mh-note"><b>📓 공책에 해 보기</b><p>' + u.note + '</p>' + btn('note', note ? '✔ 부모님이 확인했어요' : '부모님 확인', note ? 'ok' : '') + '</div>' : '');
    }

    /* ---------- 내 수준 ---------- */
    function seeView() {
      var r = P.level(ctx); if (!r) return home();
      return bar('내 수준', btn('diag', '🧭 다시 진단')) + '<div class="mh-mid">' + guide('happy', DG.say(r)) + DG.rows(r) + '<p class="mh-p">' + window.PG_LEVEL.day(r.at) + '에 진단했어요 · 지금은 <b>' + r.name + '</b>를 공부하고 있어요</p>'.replace('를', r.name === '1학년' ? '을' : '를') +
        (r.hist.length > 1 ? '<p class="mh-p">지난 진단: ' + r.hist.map(function (x) { return window.PG_LEVEL.day(x.at) + ' <b>' + DG.name(DG.STEP.indexOf(x.rec)) + '</b>'; }).join(' → ') + '</p>' : '') + (r.pick !== r.rec ? btn('rec', '추천 학기로 가기', 'go') : btn('home', '공부하러 가기 ▶', 'go')) + '</div>';
    }

    /* ---------- 배지 · 수료증 ---------- */
    function badgeView() {
      var ce = P.best(ctx, 'mx_cert');
      return bar('배지와 수료증') + '<h2 class="mh-h">수료증</h2><div class="mh-certs">' + P.BOOKS.map(function (b) {
        var n = b.units.filter(function (u) { return P.passed(ctx, b, u.i); }).length;
        return '<button type="button" class="mh-certb' + (ce[b.id] ? ' on' : '') + '" data-cert="' + b.id + '"><b>' + b.name + '</b><small>' + (ce[b.id] ? '🎓 수료증 보기' : '대장 ' + n + ' / ' + b.units.length) + '</small></button>';
      }).join('') + '</div><h2 class="mh-h">배지</h2><div class="mh-badges">' + P.badges(ctx).map(function (x) { return '<div class="' + (x.on ? 'on' : '') + '"><i>' + x.i + '</i><b>' + x.name + '</b><small>' + x.how + '</small><em>' + (x.on ? '받았어요!' : x.v + ' / ' + x.goal) + '</em></div>'; }).join('') + '</div>';
    }
    function certView() {
      var b = P.book(at.x), d = new Date((P.best(ctx, 'mx_cert')[b.id] + .5) * 864e5);
      return bar('수료증') + '<div class="mh-mid"><div class="mh-cert"><small>도토리 수학 마을</small><h2>수 료 증</h2><p class="nm">' + esc(ctx.name) + '</p><p>위 어린이는 <b>' + b.name + '</b> 수학의<br>모든 단원 대장전을 이기고<br>' + V.TOWN[b.i].n + '을 완성하였기에 이 수료증을 드립니다.</p><p class="dt0">' + d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일</p>' + A.squirrel('happy') + '<p class="by">마을 지킴이 도토리</p></div></div>';
    }

    /* ---------- 부모님 보기 ---------- */
    function parentView() {
      var r = P.level(ctx), d = P.best(ctx, 'mx_day'), of = P.often(ctx), b = book() || P.BOOKS[0], week = 0, days = 0, i, note = P.best(ctx, 'mx_note');
      for (i = 0; i < 7; i++) if (d[P.dayStr(i)]) { week += d[P.dayStr(i)]; days++; }
      var h = bar('부모님 보기', '<span class="mh-tag">' + esc(ctx.name) + '</span>') + '<div class="mh-par"><section><h2>한눈에</h2><p>' + (r ? '진단: <b>' + DG.name(DG.STEP.indexOf(r.rec)) + '</b> · ' + window.PG_LEVEL.day(r.at) : '아직 수준 진단을 하지 않았어요.') + '</p><p>최근 7일: <b>' + days + '일</b> 공부 · <b>' + week + '문제</b></p><p>지금 다시 풀 문제: <b>' + P.due(ctx).length + '개</b> <small>(틀린 문제는 1, 3, 7, 16일 뒤에 다시 나와요)</small></p><h2>자주 틀리는 것</h2>' +
        (of.length ? '<ul>' + of.map(function (x) { return '<li>' + x.b.name + ' ' + x.n + '단계 <b>' + esc(x.t) + '</b> <small>' + x.c + '번</small> <button type="button" class="mh-mini" data-to="' + x.b.id + ':' + x.n + '">다시 하기</button></li>'; }).join('') + '</ul>' : '<p>아직 모인 것이 없어요.</p>') + '</section>';
      h += '<section><h2>' + b.name + ' 단원</h2><table><tr><th>단원</th><th>형편</th><th>단계</th><th>대장전</th><th>공책</th></tr>' + b.units.map(function (u) { var x = P.unit(ctx, b, u.i); return '<tr><td>' + esc(u.name) + '</td><td><em class="' + x.state + '">' + STATE[x.state] + '</em></td><td>' + x.done + '/' + x.n + '</td><td>' + (x.score ? x.score + '점' : '-') + '</td><td>' + (note[b.id + ':' + u.i] ? '✔' : u.note ? '-' : '') + '</td></tr>'; }).join('') + '</table></section>';
      h += '<section><h2>학기 열기</h2><p><small>추천 학기까지는 저절로 열려 있고, 다음 학기는 앞 학기의 단원 대장전을 모두 이기면 열려요. 학교 진도에 맞춰 미리 열 수도 있어요.</small></p><div class="mh-opens">' + P.BOOKS.map(function (x) { return P.opened(ctx, x) ? '<span>✔ ' + x.name + '</span>' : '<button type="button" class="mh-btn" data-open="' + x.id + '">🔓 ' + x.name + ' 열기</button>'; }).join('') + '</div></section>';
      return h + '<section><h2>공부 방법</h2><p>하루 15~20분: 셈 연습 → 오늘의 단계 → 다시 풀기. 화면으로만 하면 쓰는 힘이 부족하니, 단원마다 있는 <b>[공책에 해 보기]</b>를 함께 해 주세요. 단원 차례는 2022 개정 교육과정을 참고했고, 학교 교과서에 따라 조금 다를 수 있어요.</p></section></div>';
    }

    function click(e) {
      var b = e.target.closest('[data-h],[data-term],[data-unit],[data-st],[data-m],[data-open],[data-cert],[data-to]');
      if (!b || b.disabled) return;
      var d = b.dataset, a = d.h, B = book(), x;
      if (d.term) {
        x = P.book(d.term);
        if (x && !P.opened(ctx, x)) return toast(P.BOOKS[x.i - 1].name + '의 대장을 모두 이기면 열려요. [부모님]에서 미리 열 수도 있어요.');
        setPick(d.term); return go('home');
      }
      if (d.unit != null) return go('unit', +d.unit);
      if (d.st) { if (!P.stageOpen(ctx, B, +d.st)) return toast('앞 단계를 먼저 해요'); return play({ t: 'stage', b: B.id, n: +d.st }); }
      if (d.m) return mission(d.m);
      if (d.open) { P.put(ctx, 'mx_open', d.open, 1); draw(); return toast(P.book(d.open).name + '를 열었어요'); }
      if (d.cert) { if (P.best(ctx, 'mx_cert')[d.cert]) return go('cert', d.cert); return toast('모든 단원의 대장을 이기면 받을 수 있어요'); }
      if (d.to) { x = d.to.split(':'); setPick(x[0]); return play({ t: 'stage', b: x[0], n: +x[1] }); }
      if (a === 'home' || a === 'badge' || a === 'parent' || a === 'see') return go(a);
      if (a === 'diag') return diag();
      if (a === 'rec') { setPick(P.level(ctx).rec); return go('home'); }
      if (a === 'drill') return play({ t: 'drill', b: pick });
      if (a === 'review') return play({ t: 'review' });
      if (a === 'stage') return play({ t: 'stage', b: B.id, n: P.nextStage(ctx, B) });
      if (a === 'boss') return play({ t: 'boss', b: B.id, u: at.v === 'unit' ? at.x : P.bossReady(ctx, B).i });
      if (a === 'gift') { P.did(ctx, 'gift'); ctx.addStars('study', 1); ctx.fx('star'); draw(); return toast('공부 별 1개를 받았어요!'); }
      if (a === 'note') { x = B.id + ':' + at.x; P.put(ctx, 'mx_note', x, P.best(ctx, 'mx_note')[x] ? 0 : 1); return draw(); }
    }
    if (P.level(ctx)) start(); else diag();
    return function () { leave(); };
  }
  return { mount: mount };
})();
