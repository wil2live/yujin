/* 과학 수준 진단(2027-01-01): 학년을 고르면 그 둘레 학기에서 시작해, 단원마다 한 문제씩(4문제) 풀어 봄.
   4개 가운데 3개 이상 맞으면 윗 학기, 아니면 아래 학기. 한 학기는 한 번만 물음 → 많아야 16문제.
   추천 = 아래에서부터 처음으로 2개 이상 틀린 학기(모두 통과하면 4학년 2학기). 결과는 lv_science {v:2, rec:'3-1' …}. */
window.SciDiag = (function () {
  var P = window.SciProg, A = window.SciArt, NEED = 3;
  var GRADE = [['2학년', 0], ['3학년', 0], ['4학년', 1], ['5학년 위', 3]];
  /* ---------- 규칙(화면과 따로) ---------- */
  function begin(i) { return { cur: i, res: {}, over: false }; }
  /* 한 학기 결과 [맞음 여부 × 4] 를 넣으면 다음 학기로 */
  function answer(S, oks) {
    S.res[S.cur] = oks; var n = oks.filter(Boolean).length, nx = S.cur + (n >= NEED ? 1 : -1);
    if (nx < 0 || nx >= P.BOOKS.length || S.res[nx]) S.over = true; else S.cur = nx;
    return S;
  }
  function judge(S) {
    var rec = -1, know = [], weak = [];
    P.BOOKS.forEach(function (b, i) { var r = S.res[i]; if (!r) return; if (rec < 0 && r.filter(Boolean).length < NEED) rec = i; r.forEach(function (ok, k) { (ok ? know : weak).push(b.id + ':' + k); }); });
    if (rec < 0) { var top = Math.max.apply(null, Object.keys(S.res).map(Number)); rec = Math.min(P.BOOKS.length - 1, top + (top < P.BOOKS.length - 1 ? 1 : 0)); }
    var low = S.res[0] && S.res[0].filter(Boolean).length === 0;
    return { rec: rec, know: know, weak: weak.filter(function (k) { return P.book(k.split(':')[0]).i <= rec; }), low: low, all: rec === P.BOOKS.length - 1 && S.res[rec] && S.res[rec].filter(Boolean).length >= NEED };
  }
  /* 단원의 * 문제 가운데 하나 */
  function pool(b, i) { var u = b.units[i], out = []; for (var n = u.from; n < u.from + u.n; n++) ['p', 't'].forEach(function (k) { P.keys(b, n, k).forEach(function (key) { if (P.resolve(key).p.dg) out.push(key); }); }); return out; }
  function uname(k) { var a = k.split(':'); return P.book(a[0]).units[+a[1]].name; }
  function say(r) {
    var b = P.book(r.rec), J = window.SciRoom.josa, mine = function (k) { return k.split(':')[0] === r.rec; }, kn = (r.know || []).filter(mine), wk = (r.weak || []).filter(mine), h;
    if (!kn.length) kn = (r.know || []).slice(-2);
    h = r.all ? '대단해요! <b>4학년</b> 과정까지 아주 잘 알아요. <b>4학년 2학기</b>로 더 깊이 알아봐요!' : '지금 <b>' + b.name + '</b>를 공부할 차례예요!';
    if (kn.length) { kn = kn.slice(0, 2).map(uname); h += ' <b>' + kn.join(', ') + '</b>' + J.eunNeun(kn[kn.length - 1]).slice(-1) + ' 잘 알아요.'; }
    if (wk.length) { wk = wk.slice(0, 2).map(uname); h += ' <b>' + wk.join(', ') + '</b>' + J.eunNeun(wk[wk.length - 1]).slice(-1) + ' 한 번 더 해 봐요.'; }
    return h;
  }
  /* 학기마다 단원 네 칸: 앎 · 다시 · 안 물음 */
  function rows(r) {
    return '<div class="sh-rows">' + P.BOOKS.map(function (b) {
      return '<div class="' + (b.id === r.rec ? 'now' : '') + '"><b>' + b.name + (b.id === r.rec ? ' <em>추천</em>' : '') + '</b><span>' + b.units.map(function (u) { var k = b.id + ':' + u.i, ok = (r.know || []).indexOf(k) >= 0, no = (r.weak || []).indexOf(k) >= 0; return '<i class="' + (ok ? 'on' : no ? 'no' : '') + '">' + (ok ? '✔ ' : no ? '↻ ' : '') + u.name + '</i>'; }).join('') + '</span></div>';
    }).join('') + '</div>';
  }

  /* done(true 끝냄 | false 나중에) */
  function run(host, ctx, done) {
    var S = null, q = [], i = 0, oks = [], n = 0, lock = false, timer = 0, old = P.level(ctx);
    host.innerHTML = '<div class="sx lab sh-diag"><div class="sx-body" id="sdBody"></div></div>';
    var body = host.querySelector('#sdBody');
    function top(t) { return '<div class="sx-top"><div class="sx-where"><b>과학 수준 진단</b><span>' + t + '</span></div><button class="sx-x" type="button" data-d="later">' + (old ? '그만두기' : '나중에 할래요') + '</button></div>'; }
    function guide(m, h) { return '<div class="sx-guide">' + A.owl(m) + '<div class="sx-bubble sx-in">' + h + '</div></div>'; }
    function hello() {
      body.innerHTML = top('어느 학기를 공부하면 좋을지 알아봐요') + '<div class="sx-stagebox concept">' + guide('happy', '안녕! 나는 <b>부엉 박사</b>예요. 연구소의 어느 방부터 열면 좋을지 알아볼까요? 지금 몇 학년인가요?') + '<div class="sx-go-row">' +
        GRADE.map(function (g, k) { return '<button class="sx-btn go" type="button" data-g="' + k + '">' + g[0] + '</button>'; }).join('') + '</div><p class="sx-note">5분쯤 · 많아야 16문제예요. 모르면 [잘 모르겠어요]를 눌러도 괜찮아요.</p></div>';
    }
    function load() { var b = P.BOOKS[S.cur]; q = b.units.map(function (u) { return window.SciRoom._t.norm(P.copy(P.shuffle(pool(b, u.i))[0])); }); i = 0; oks = []; ask(); }
    function ask() {
      var p = q[i]; lock = false; n++;
      body.innerHTML = top('부엉 박사의 깜짝 질문 ' + n) + '<div class="sx-stagebox quiz"><div class="sx-qcol"><div class="sx-q">' + (p.vis ? '<div class="sx-vis">' + p.vis + '</div>' : '') + '<div class="sx-qt">' + p.q + '</div></div><p class="sx-note">맞았는지는 알려 주지 않아요. 아는 만큼만 골라요.</p></div><div class="sx-acol"><div class="sx-choices' + (p.wide ? ' wide' : '') + '">' +
        p.choices.map(function (c, k) { return '<button class="sx-ch" type="button" data-ch="' + k + '">' + c + '</button>'; }).join('') + '</div><button class="sx-btn sh-dunno" type="button" data-ch="-1">잘 모르겠어요</button></div></div>';
    }
    function reply(k, el) {
      if (lock) return; lock = true; ctx.fx('put'); el.classList.add('pick'); oks.push(k === q[i].a);
      timer = setTimeout(function () {
        if (++i < q.length) return ask();
        answer(S, oks); if (S.over) finish(); else load();
      }, 350);
    }
    function finish() {
      var j = judge(S), b = P.BOOKS[j.rec], now = Date.now(), got = {};
      for (var k in S.res) got[P.BOOKS[k].id] = S.res[k].filter(Boolean).length;
      var r = { v: 2, at: now, rec: b.id, pick: b.id, name: b.name, got: got, know: j.know, weak: j.weak, all: j.all, low: j.low, hist: (old && old.hist || []).concat([{ at: now, rec: b.id }]).slice(-6) };
      ctx.save('lv_science', r);
      if (ctx.log) ctx.log('과학공부 · 수준 진단: ' + b.name, 0, 'study');
      S = null; ctx.fx('fan');
      body.innerHTML = '<div class="sx-top"><div class="sx-where"><b>진단 끝!</b><span>연구소의 방이 열렸어요</span></div></div><div class="sx-stagebox result">' + guide('happy', say(r)) + rows(r) +
        '<p class="sx-note">' + (j.low ? '어렵게 느껴지면 [준비 교실]의 2학년 단계부터 해도 좋아요.' : b.name + (j.rec ? '와 앞 학기가 모두 열렸어요.' : '가 열렸어요.')) + ' 열린 학기에서는 마음에 드는 방부터 골라요.</p><div class="sx-go-row"><button class="sx-btn go" type="button" data-d="ok">연구소로 가기 ▶</button></div></div>';
      var g = body.querySelector('.go'); if (g) g.focus();
    }
    function click(e) {
      var b = e.target.closest('[data-d],[data-g],[data-ch]'); if (!b) return; var x = b.dataset;
      if (x.g) { S = begin(GRADE[+x.g][1]); return load(); }
      if (x.ch != null) return reply(+x.ch, b);
      if (x.d === 'later') return done(false);
      if (x.d === 'ok') return done(true);
    }
    host.addEventListener('click', click); hello();
    return function () { clearTimeout(timer); host.removeEventListener('click', click); host.innerHTML = ''; };
  }
  return { run: run, say: say, rows: rows, _t: { begin: begin, answer: answer, judge: judge, pool: pool, GRADE: GRADE } };
})();
