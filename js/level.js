/* 수준 진단하기(2026-12-30) — 과목이 같이 쓰는 틀. 과목은 spec 만 넘김(영어 = games/eng/data.js 의 EngData.level).
   - 갈래(track)마다 쉬운 칸(rung)부터: 맞히면 한 칸 위, 틀리면 한 칸 아래를 보고 다시 그 칸. 한 칸은 한 번에 맞히거나 세 번 중 두 번 맞히면 통과.
     '잘 모르겠어요' 는 그 칸을 바로 끝냄. 앞 갈래에서 막히면 뒤 갈래는 건너뜀(spec.skip) → 처음 배우는 아이는 5문제쯤에서 끝남.
   - 점수 · 맞고 틀림 · 틀린 개수는 화면에 보여 주지 않음. 결과는 추천만 하고 고르는 것은 아이나 부모.
   spec = { id, name, guide(기분) 그림, hello, tracks:[{id, name, start, rungs:[[문제…]…]}], skip(갈래 번호, 통과한 칸들), place(통과한 칸들) → {rec, say, rows:[[이름, 말]]},
            levels:[{name, desc, open}], max }
   문제 = { ask 한국어 물음, say 들려줄 영어, show 보여 줄 것(html), c:[정답, 오답…](html), pic 그림 보기면 true }
   수준 확인(view, 2027-01-01): 저장된 결과를 다시 보여 줌 — 갈래별 결과 · 추천 단계 · 지금 단계 · 지난 진단들. 첫 화면 단추는 buttons().
   기록: lv_<과목> = { at, got:{갈래: 통과한 칸 수}, rec 추천 단계, pick 고른 단계, hist:[{at, rec}] 최근 진단 5번 } */
window.PG_LEVEL = (function () {
  function shuffle(a, rnd) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- 다음에 낼 것 고르기(화면과 따로) ---------- */
  function begin(spec, rnd) {
    return { spec: spec, t: 0, cur: spec.tracks[0].start || 0, n: 0, over: false,
      r: spec.tracks.map(function (t) { return t.rungs.map(function (pool) { return { ok: 0, no: 0, end: false, pool: shuffle(pool, rnd) }; }); }) };
  }
  function passed(x) { return (x.ok >= 1 && !x.no) || x.ok >= 2; }
  function failed(x) { return x.end || x.no >= 2; }
  function got(S) {
    var o = {};
    S.spec.tracks.forEach(function (t, i) { var hi = 0; S.r[i].forEach(function (x, k) { if (passed(x)) hi = k + 1; }); o[t.id] = hi; });
    return o;
  }
  function nextTrack(S) {
    S.t++;
    while (S.t < S.spec.tracks.length && S.spec.skip && S.spec.skip(S.spec.tracks[S.t].id, got(S))) S.t++;
    if (S.t >= S.spec.tracks.length) S.over = true; else S.cur = S.spec.tracks[S.t].start || 0;
  }
  function question(S) { var x = S.r[S.t][S.cur]; return x.pool[(x.ok + x.no) % x.pool.length]; }
  function answer(S, ok, dunno) {
    var L = S.r[S.t], x = L[S.cur], low = L[S.cur - 1];
    S.n++;
    if (ok) x.ok++; else { x.no++; if (dunno) x.end = true; }
    if (passed(x)) { S.cur++; if (S.cur >= L.length || failed(L[S.cur])) nextTrack(S); }
    else if (low && !low.ok && !low.no) S.cur--;
    else if (failed(x)) nextTrack(S);
    if (S.n >= (S.spec.max || 12)) S.over = true;
    return S;
  }

  /* ---------- 화면 ---------- */
  function get(ctx, id) { return ctx.load('lv_' + id, null); }
  function run(host, ctx, spec, done) {
    var S = null, q = null, lock = false, timer = 0, P = null, start = 1, top = 0;
    spec.levels.forEach(function (l, i) { if (l.open) top = i + 1; });
    host.innerHTML = '<div class="ex"><div class="ex-body" id="exBody"></div></div>';
    var body = host.querySelector('#exBody');
    function guide(mood, h) { return '<div class="ex-guide">' + spec.guide(mood) + '<div class="ex-bubble">' + h + '</div></div>'; }
    function head(t) { return '<div class="ex-top"><b>' + spec.name + '</b><span>' + t + '</span></div>'; }
    function show(h) { body.innerHTML = h; body.scrollTop = 0; }
    function hello() {
      var again = !!get(ctx, spec.id);
      show(head(again ? '수준 재진단' : '탐험 준비') + '<div class="ex-stagebox concept">' + guide('happy', spec.hello) +
        '<p class="ex-note">3~5분 · 점수는 없어요. 모르면 [잘 모르겠어요]를 눌러도 돼요.' + (again ? '<br>끝까지 하면 새 결과로 바뀌고, 그만두면 지난 결과가 그대로 남아요.' : '') + '</p>' +
        '<div class="ex-row"><button class="ex-btn go" type="button" data-lv="go">준비 시작! ▶</button><button class="ex-btn" type="button" data-lv="later">' + (again ? '그만두기' : '나중에 할래요') + '</button></div></div>');
    }
    function ask() {
      q = question(S); lock = false;
      var c = shuffle(q.c.map(function (h, i) { return { h: h, ok: !i }; })); q._c = c;
      var bag = '';
      for (var i = 0; i <= S.n; i++) bag += '<i class="' + (i === S.n ? 'on' : 'in') + '"></i>';
      show(head('탐험 준비 · 배낭 채우기') + '<div class="ex-dots ex-bag"><em>🎒</em>' + bag + '</div><div class="ex-stagebox quiz ex-lv"><div class="ex-qt">' + q.ask + '</div>' +
        (q.show ? '<div class="ex-word' + (q.small ? ' small' : '') + '">' + q.show + '</div>' : '') +
        (q.say ? '<button class="ex-hear" type="button" data-say="' + q.say + '">🔊 다시 듣기</button>' : '') +
        '<div class="ex-ops' + (q.pic ? ' pic' : '') + (q.abc ? ' abc' : '') + '">' + c.map(function (o, i) { return '<button class="ex-op" type="button" data-pick="' + i + '">' + o.h + '</button>'; }).join('').replace(/data-pick/g, 'data-lvc') + '</div>' +
        '<button class="ex-btn ex-dunno" type="button" data-lv="dunno">잘 모르겠어요</button></div>');
    }
    function reply(ok, dunno, btn) {
      if (lock) return;
      lock = true; if (btn) btn.classList.add('sel');
      ctx.fx('put');                                            /* 맞고 틀림을 알려 주지 않는 같은 소리 */
      answer(S, ok, dunno);
      timer = setTimeout(function () { if (S.over) finish(); else ask(); }, 450);
    }
    function finish() {
      var g = got(S); P = spec.place(g); start = Math.max(1, Math.min(P.rec, top));
      var old = get(ctx, spec.id);
      var now = Date.now(), hist = (old ? old.hist || [{ at: old.at, rec: old.rec }] : []).concat([{ at: now, rec: P.rec }]).slice(-5);
      ctx.save('lv_' + spec.id, { at: now, got: g, rec: P.rec, pick: old && old.pick || start, hist: hist });
      if (ctx.log) ctx.log(spec.name + ' · 수준 진단하기를 마쳤어요', 0, 'study');
      show(head('탐험 준비 끝!') + '<div class="ex-stagebox result ex-lvend">' + guide('happy', P.say + (P.rec > start ? ' ' + P.rec + '단계는 아직 만드는 중이라, 지금은 <b>' + start + '단계</b>부터 해 볼까요?' : ' <b>' + start + '단계</b>부터 해 볼까요?')) +
        '<div class="ex-rows">' + P.rows.map(function (r) { return '<p><b>' + r[0] + '</b><span>' + r[1] + '</span></p>'; }).join('') + '</div>' +
        '<div class="ex-steps">' + spec.levels.map(function (l, i) { return '<span class="' + (i + 1 === start ? 'on' : '') + '"><b>' + (i + 1) + '</b>' + l.name + (l.open ? '' : '<small>만드는 중</small>') + '</span>'; }).join('') + '</div>' +
        '<div class="ex-row"><button class="ex-btn" type="button" data-lv="easy"' + (start > 1 ? '' : ' disabled') + '>더 쉽게</button><button class="ex-btn go" type="button" data-lv="ok">추천대로 시작 ▶</button><button class="ex-btn" type="button" data-lv="hard"' + (start < top ? '' : ' disabled') + '>더 어렵게</button></div>' +
        '<p class="ex-note">추천일 뿐이에요. 언제든 단계를 바꾸고, 다시 알아볼 수 있어요.</p></div>');
    }
    function choose(n) { var r = get(ctx, spec.id) || {}; r.pick = n; ctx.save('lv_' + spec.id, r); done(n); }
    function click(e) {
      var b = e.target.closest('[data-lv],[data-lvc],[data-say]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.say) return window.PG_VOICE.say([d.say], true);
      if (d.lvc != null) return reply(q._c[+d.lvc].ok, false, b);
      if (d.lv === 'dunno') return reply(false, true, b);
      if (d.lv === 'go') { S = begin(spec); return ask(); }
      if (d.lv === 'later') return done(0);
      if (d.lv === 'ok') return choose(start);
      if (d.lv === 'easy') return choose(start - 1);
      if (d.lv === 'hard') return choose(start + 1);
    }
    host.addEventListener('click', click);
    hello();
    return function () { clearTimeout(timer); host.removeEventListener('click', click); host.innerHTML = ''; };
  }
  /* ---------- 수준 확인 ---------- */
  function day(t) { var d = new Date(t); return (d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + '년 ') + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  /* 과목 첫 화면의 단추: 진단 전 = 수준 진단 / 진단 뒤 = 수준 확인 + 수준 재진단. attr = 그 과목의 누름 이름(data-en …) */
  function buttons(r, attr) {
    function b(act, t) { return '<button class="ex-btn en-x" type="button" ' + attr + '="' + act + '">' + t + '</button>'; }
    return r ? b('see', '📋 수준 확인') + b('level', '🧭 수준 재진단') : b('level', '🧭 수준 진단');
  }
  /* done('again') 다시 진단 · done('back', 단계) 돌아가기 */
  function view(host, ctx, spec, done) {
    var r = get(ctx, spec.id), P = spec.place(r.got), rec = Math.max(1, Math.min(r.rec, spec.levels.length)), pick = r.pick || rec, hist = r.hist || [];
    host.innerHTML = '<div class="ex"><div class="ex-body"><div class="ex-top"><b>' + spec.name + '</b><span>수준 확인</span><button class="ex-btn en-x" type="button" data-lv="back">돌아가기</button></div>' +
      '<div class="ex-stagebox ex-lvend"><div class="ex-guide">' + spec.guide('happy') + '<div class="ex-bubble">' + P.say + '</div></div>' +
      '<p class="ex-note">' + day(r.at) + '에 진단했어요 · 추천은 <b>' + rec + '단계</b> · 지금은 <b>' + pick + '단계</b>로 공부하고 있어요</p>' +
      '<div class="ex-rows">' + P.rows.map(function (x) { return '<p><b>' + x[0] + '</b><span>' + x[1] + '</span></p>'; }).join('') + '</div>' +
      '<div class="ex-steps">' + spec.levels.map(function (l, i) { var n = i + 1; return '<span class="' + (n === pick ? 'on' : '') + '"><b>' + n + '</b>' + l.name + '<small>' + (n === pick && n === rec ? '지금 · 추천' : n === pick ? '지금' : n === rec ? '추천' : '&nbsp;') + '</small></span>'; }).join('') + '</div>' +
      (hist.length > 1 ? '<p class="ex-note ex-hist">지난 진단: ' + hist.map(function (h) { return day(h.at) + ' <b>' + h.rec + '단계</b>'; }).join(' → ') + '</p>' : '') +
      '<div class="ex-row"><button class="ex-btn" type="button" data-lv="again">🧭 수준 재진단</button>' + (rec !== pick ? '<button class="ex-btn" type="button" data-lv="rec">추천 ' + rec + '단계로 바꾸기</button>' : '') +
      '<button class="ex-btn go" type="button" data-lv="back">' + pick + '단계 공부하러 가기 ▶</button></div></div></div></div>';
    function click(e) {
      var b = e.target.closest('[data-lv]'); if (!b) return;
      if (b.dataset.lv === 'again') return done('again');
      if (b.dataset.lv === 'rec') { r.pick = pick = rec; ctx.save('lv_' + spec.id, r); }
      done('back', pick);
    }
    host.addEventListener('click', click);
    return function () { host.removeEventListener('click', click); host.innerHTML = ''; };
  }
  return { run: run, view: view, buttons: buttons, day: day, get: get, shuffle: shuffle, _t: { begin: begin, question: question, answer: answer, got: got } };
})();
