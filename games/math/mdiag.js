/* 수학 수준 진단(2027-01-01): 갈래 셋(셈 · 수 · 도형과 재기)을 학기 칸으로 오르내림.
   맞히면 한 칸 위, 틀리면 아래를 보고 다시. 추천을 가르는 칸은 두 번 맞혀야 통과, 두 번 틀려야 막힘. 뒤 갈래는 셈의 결과 둘레에서 시작.
   문제는 교과서 단계의 틀 가운데 숫자를 직접 쓰는 것만(찍어서 맞히기 어렵게). 학년을 먼저 골라 그 둘레에서 시작.
   추천 = 세 갈래의 가운데, 셈보다 한 학기 넘게 높이지 않음. 결과는 lv_math {v:2, rec:'3-1' …} (예전 5단계 결과는 old 로 남김). */
window.MathDiag = (function () {
  var P = window.MathProg, U = window.MU, A = window.MathArt, MAX = 20, CAP = [8, 6, 6];
  var STEP = ['1'].concat(P.BOOKS.map(function (b) { return b.id; }));
  function name(i) { return i <= 0 ? '1학년' : i > P.BOOKS.length ? '4학년 과정 끝' : P.BOOKS[i - 1].name; }
  /* [단원, 단계] — 그 학기를 알면 풀 수 있는 대표 단계 */
  var POOL = {
    calc: { '2-1': [[2, 3], [2, 6], [2, 9], [5, 3]], '2-2': [[1, 10], [1, 12], [1, 11]], '3-1': [[0, 5], [2, 4], [3, 4], [2, 6]], '3-2': [[0, 5], [1, 4], [1, 6]], '4-1': [[2, 1], [2, 6], [2, 7]], '4-2': [[0, 4], [2, 7], [0, 6]] },
    num: { '2-1': [[0, 2], [0, 3], [0, 6]], '2-2': [[0, 3], [0, 4], [0, 2]], '3-1': [[5, 1], [5, 4], [5, 5]], '3-2': [[3, 1], [3, 4], [3, 3]], '4-1': [[0, 3], [0, 5], [0, 2]], '4-2': [[2, 0], [2, 1], [2, 3]] },
    shape: { '2-1': [[1, 3], [3, 2], [1, 5]], '2-2': [[2, 2], [3, 1], [3, 4]], '3-1': [[4, 3], [4, 1], [1, 4]], '3-2': [[2, 1], [4, 2], [5, 2]], '4-1': [[1, 5], [1, 4], [1, 6]], '4-2': [[1, 2], [3, 4], [5, 2]] }
  };
  /* 1학년 칸 */
  var ONE = {
    calc: [function (R) { var a = R.ri(4, 9), c = R.ri(11 - a, 9); return U.N(U.b(a + ' + ' + c), a + c, { exp: U.ex(a, '+', c) }); }, function (R) { var c = R.ri(4, 9), a = c + R.ri(11 - c, 9); return U.N(U.b(a + ' − ' + c), a - c, { exp: U.ex(a, '-', c) }); }, function (R) { var a = R.ri(2, 8); return U.N(U.b(a + ' + □ = 10') + '<br>□ 안에 알맞은 수는?', 10 - a, { exp: U.ex(10, '-', a) }); }],
    num: [function (R) { var a = R.ri(2, 9), c = R.ri(1, 9); return U.N('10이 ' + U.b(a + '개') + ', 1이 ' + U.b(c + '개') + '인 수는?', a * 10 + c, { exp: a * 10 + ' + ' + c + ' = ' + (a * 10 + c) }); }, function (R) { var a = R.ri(3, 8) * 10 + 9; return U.N(U.b(a) + ' 바로 다음 수는?', a + 1, { exp: U.ex(a, '+', 1) }); }, function (R) { var a = R.ri(4, 9) * 10; return U.N(U.b(a) + ' 바로 앞의 수는?', a - 1, { exp: U.ex(a, '-', 1) }); }],
    shape: [function (R) { var h = R.ri(1, 12); return U.N('시계는 몇 시일까요?', h, { u: '시', vis: window.MathKit.clock(h, 0, 150), exp: h + '시' }); }, function (R) { var h = R.ri(1, 12); return U.M('시계는 몇 시 몇 분일까요?', [h, 30], ['시', '분'], { vis: window.MathKit.clock(h, 30, 150), exp: h + '시 30분' }); }, function (R) { var h = R.ri(1, 10); return U.N(U.b(h + '시') + '에서 1시간 뒤는 몇 시일까요?', h + 1, { u: '시', exp: U.ex(h, '+', 1) }); }]
  };
  var TR = [['calc', '셈'], ['num', '수'], ['shape', '도형과 재기']];
  function spec(start) {
    return { start: start, tracks: TR.map(function (t) { return { id: t[0], name: t[1], rungs: STEP.map(function (id) { return id === '1' ? ONE[t[0]].map(function (g) { return { g: g }; }) : POOL[t[0]][id].map(function (x) { return { b: id, u: x[0], s: x[1] }; }); }) }; }),
      /* 셈과 수가 모두 첫 칸에서 막히면 도형은 묻지 않음 */
      skip: function (id, g) { return id === 'shape' && !g.calc && !g.num; } };
  }
  /* ---------- 다음에 낼 것 고르기(화면과 따로) ---------- */
  function begin(sp) {
    var R = window.MathRoom._t.makeR('도토리');
    return { spec: sp, t: 0, cur: sp.start, n: 0, k: 0, over: false, r: sp.tracks.map(function (t) { return t.rungs.map(function (pool) { return { ok: 0, no: 0, end: false, pool: R.shuffle(pool) }; }); }) };
  }
  function fail(x) { return x.end || x.no >= 2 && x.no >= x.ok; }
  function track(S, i) { var g = 0; S.r[i].forEach(function (x, k) { if (x.ok > x.no && !x.end) g = k + 1; }); return g; }
  function got(S) { var o = {}; S.spec.tracks.forEach(function (t, i) { o[t.id] = track(S, i); }); return o; }
  function question(S) { var x = S.r[S.t][S.cur]; return x.pool[(x.ok + x.no) % x.pool.length]; }
  function answer(S, ok, dunno) {
    var L = S.r[S.t], i = S.cur, x = L[i], low = L[i - 1], up = L[i + 1], fin = false;
    S.n++; S.k++;
    if (ok) { x.ok++; if (up && !fail(up)) S.cur++; else fin = x.ok >= 2 && x.ok > x.no; }
    else {
      x.no++; if (dunno) x.end = true;
      if (fail(x)) { if (!low || low.ok >= 2 && low.ok > low.no) fin = true; else S.cur--; }
      else if (low && !low.ok && !low.no) S.cur--;
    }
    if (fin || S.k >= CAP[S.t]) {
      S.t++; S.k = 0;
      var g = got(S);
      if (S.t >= S.spec.tracks.length || S.spec.skip(S.spec.tracks[S.t].id, g)) S.over = true; else S.cur = Math.max(0, Math.min(STEP.length - 1, g.calc - 1));
    }
    return S;
  }

  /* 문제 만들기: 그 단계의 연습 틀 가운데 보기 고르기가 아닌 것 */
  function make(d, R) {
    if (d.g) return d.g(R);
    var b = P.book(d.b), s = b.units[d.u].u.stages[d.s];
    for (var i = 0; i < 200; i++) { var p = R.pick(s.practice)(R); if (p && p.type !== 'choice') return p; }
    return null;
  }
  function judge(g, wrong) {
    var v = [g.calc, g.num, g.shape].sort(function (a, b) { return a - b; }), top = P.BOOKS.length, rec = Math.min(v[1], g.calc + 1, top), weak = [];
    wrong.forEach(function (d) { if (d.b && STEP.indexOf(d.b) < rec) { var k = d.b + ':' + d.u; if (weak.indexOf(k) < 0) weak.push(k); } });
    return { rec: rec, weak: weak };
  }
  var GRADE = [['1학년', 0], ['2학년', 1], ['3학년', 2], ['4학년', 4], ['5학년 위', 6]];
  function rowSay(n) { return n > P.BOOKS.length ? '4학년 과정까지 잘해요' : n <= 0 ? '1학년 공부를 할 차례' : name(n) + ' 차례'; }
  function weakName(k) { var a = k.split(':'), b = P.book(a[0]); return b.units[+a[1]].name; }
  function say(r) {
    var rec = STEP.indexOf(r.rec), h = r.got.calc > P.BOOKS.length && r.got.num > P.BOOKS.length && r.got.shape > P.BOOKS.length ? '대단해요! <b>4학년</b> 과정까지 아주 잘해요. <b>4학년 2학기</b>로 더 단단하게 다져 봐요!' : '지금 <b>' + name(rec) + '</b>를 공부할 차례예요!'.replace('를', rec ? '를' : '을'), up = TR.filter(function (t) { return r.got[t[0]] > rec; });
    if (up.length && up.length < 3) h += ' ' + up.map(function (t) { return t[1]; }).join(', ') + U.jo(up[up.length - 1][1], '은').slice(-1) + ' 아주 잘해요.';
    if (r.weak.length) { var w = r.weak.slice(0, 2).map(weakName); h += ' ' + w.join(', ') + U.jo(w[w.length - 1], '은').slice(-1) + ' 한 번 더 해 봐요.'; }
    return h;
  }
  function rows(r) { return '<div class="mh-rows">' + TR.map(function (t) { var n = Math.min(r.got[t[0]], STEP.length); return '<div><b>' + t[1] + '</b><span class="mh-lad">' + STEP.map(function (_, i) { return '<i class="' + (i < n ? 'on' : i === n ? 'now' : '') + '"></i>'; }).join('') + '</span><em>' + rowSay(n) + '</em></div>'; }).join('') + '</div>'; }

  /* done(true 끝냄 | false 나중에) */
  function run(host, ctx, done) {
    var R = window.MathRoom._t.makeR(ctx.name), S = null, d = null, p = null, ans = null, lock = false, timer = 0, wrong = [], log = [], old = ctx.load('lv_math', null);
    host.innerHTML = '<div class="mx board"><div class="mx-body" id="mxBody"></div></div>';
    var body = host.querySelector('#mxBody');
    function top(t) { return '<div class="mx-top"><div class="mx-where"><b>수준 진단</b><span>' + t + '</span></div><button class="mx-x" type="button" data-d="later">' + (old ? '그만두기' : '나중에 할래요') + '</button></div>'; }
    function hello() {
      body.innerHTML = top('어느 학기를 공부하면 좋을지 알아봐요') + '<div class="mx-stagebox concept"><div class="mx-guide">' + A.squirrel('happy') + '<div class="mx-bubble">안녕! 나는 다람쥐 <b>도토리</b>예요. 나와 딱 맞는 공부를 찾아볼까요? 지금 몇 학년인가요?</div></div><div class="mx-go-row">' +
        GRADE.map(function (g, i) { return '<button class="mx-btn go" type="button" data-g="' + i + '">' + g[0] + '</button>'; }).join('') + '</div><p class="mx-note">5~10분 · 많아야 ' + MAX + '문제예요. 모르면 [잘 모르겠어요]를 눌러도 괜찮아요.</p></div>';
    }
    function ask() {
      d = question(S); p = make(d, R); ans = new window.MathRoom.Ans(p); lock = false;
      var bag = ''; for (var i = 0; i <= S.n; i++) bag += '<i class="' + (i === S.n ? 'now' : 'half') + '"></i>';
      body.innerHTML = top('도토리 배낭 채우기') + '<div class="mx-qdots">' + bag + '</div><div class="mx-stagebox quiz"><div class="mx-qcol"><div class="mx-q">' + (p.vis ? '<div class="mx-vis">' + p.vis + '</div>' : '') + window.MathRoom.ask(p) + '</div><p class="mx-note mx-c">맞았는지는 알려 주지 않아요. 아는 만큼만 써요.</p></div><div class="mx-acol">' + ans.html() + '<button class="mx-btn mx-dunno" type="button" data-d="dunno">잘 모르겠어요</button></div></div>';
    }
    function reply(ok, dunno) {
      if (lock) return; lock = true; ctx.fx('put');
      if (!ok) wrong.push(d);
      answer(S, ok, dunno);
      timer = setTimeout(S.over ? finish : ask, 350);
    }
    function finish() {
      var g = got(S), j = judge(g, wrong), now = Date.now(), id = STEP[j.rec], hist = (old && old.v === 2 && old.hist || []).concat([{ at: now, rec: id }]).slice(-6);
      var r = { v: 2, at: now, rec: id, pick: id, name: name(j.rec), got: g, weak: j.weak, hist: hist }; if (old) r.old = old.v === 2 ? old.old : { at: old.at, rec: old.rec };
      ctx.save('lv_math', r);
      if (ctx.log) ctx.log('수학공부 · 수준 진단: ' + r.name, 0, 'study');
      lock = true; S = null;
      body.innerHTML = '<div class="mx-top"><div class="mx-where"><b>진단 끝!</b><span>이제 공부할 곳을 찾았어요</span></div></div><div class="mx-stagebox result"><div class="mx-guide">' + A.squirrel('happy') + '<div class="mx-bubble">' + say(r) + '</div></div>' + rows(r) +
        '<p class="mx-note">' + (j.rec ? r.name + '가 열렸어요. 앞 학기도 모두 열려 있어요.' : '1학년 놀이 임무와 2학년 1학기부터 시작해요.') + '</p><div class="mx-go-row"><button class="mx-btn go" type="button" data-d="ok">' + r.name + ' 시작하기 ▶</button></div></div>';
      var b = body.querySelector('.go'); if (b) b.focus();
    }
    function press(k) { if (!lock && ans && ans.press(k, body)) reply(U.ok(p, ans.value())); }
    function click(e) {
      var b = e.target.closest('[data-d],[data-g],[data-k],[data-cell]'); if (!b) return; var x = b.dataset;
      if (x.g) { S = begin(spec(GRADE[+x.g][1])); return ask(); }
      if (x.k) return press(x.k);
      if (x.cell) return !lock && ans.v.length > 1 && ans.at(+x.cell, body);
      if (x.d === 'dunno') return reply(false, true);
      if (x.d === 'later') return done(false);
      if (x.d === 'ok') return done(true);
    }
    function key(e) { var k = window.MathRoom.keyOf(e); if (!S || !k || e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); press(k); }
    host.addEventListener('click', click); document.addEventListener('keydown', key);
    hello();
    return function () { clearTimeout(timer); host.removeEventListener('click', click); document.removeEventListener('keydown', key); host.innerHTML = ''; };
  }
  return { run: run, say: say, rows: rows, name: name, STEP: STEP, _t: { begin: begin, question: question, answer: answer, got: got, spec: spec, make: make, judge: judge, GRADE: GRADE } };
})();
