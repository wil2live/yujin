/* 국어공부(2026-12-30): 처음이면 수준 진단(js/level.js) → 단계 고르기 → 하루 임무 하나(배우기 → 놀이 → 짧은 확인 → 별).
   놀이 4가지 = 나누기(sort) · 짝짓기(pair) · 차례로 누르기(build) · 글에서 문장 찾기(find). 자료는 data1.js · data2.js, 진단은 level.js(KorData).
   모양은 영어공부의 en- 와 진단 틀의 ex- 를 같이 쓰고, 국어에만 있는 것은 ko-.
   기록: kor_prog {best:{임무: 별}} · kor_miss {'임무:문제 번호': 1} · kor_hist 최근 임무 6개 · kor_day 마지막으로 한 날 · lv_korean(level.js) */
window.KorRoom = (function () {
  var K = window.KorData, LV = window.PG_LEVEL, shuffle = LV.shuffle;
  function mission(id) { return K.MISSIONS.filter(function (m) { return m.id === id; })[0]; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function attr(t) { return String(t).replace(/<[^>]*>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }

  /* 확인 문제: 이번 임무에서 4개(글이 같은 문제끼리 붙게 차례는 그대로) + 다른 임무에서 틀린 것 2개까지 */
  function makeCheck(m, miss) {
    var ids = shuffle(m.quiz.map(function (_, n) { return n; })).slice(0, 4).sort(function (a, b) { return a - b; });
    var old = shuffle(Object.keys(miss).filter(function (k) { var a = k.split(':'), x = mission(a[0]); return x && x.id !== m.id && x.quiz[a[1]]; })).slice(0, 2);
    return ids.map(function (n) { return { k: m.id + ':' + n, q: m.quiz[n] }; }).concat(old.map(function (k) { var a = k.split(':'); return { k: k, q: mission(a[0]).quiz[a[1]], old: true }; }));
  }
  /* 최근 임무로 단계 바꾸기 권하기(저절로 바꾸지 않음): 서로 다른 두 임무가 모두 별 3 → 위, 모두 별 1 → 아래 */
  function advise(hist, lv) {
    var a = hist[hist.length - 1], b = hist[hist.length - 2];
    if (!a || !b || a.m === b.m || a.lv !== lv || b.lv !== lv) return 0;
    if (a.s === 3 && b.s === 3 && K.LEVELS[lv]) return lv + 1;
    if (a.s === 1 && b.s === 1 && lv > 1) return lv - 1;
    return 0;
  }
  /* 오늘의 임무: 안 한 것 가운데 진단에서 낮았던 갈래 먼저, 다 했으면 별이 가장 적은 것 */
  function pickNext(list, best, weak) {
    var todo = list.filter(function (m) { return !best[m.id]; });
    return todo.filter(function (m) { return m.area === weak; })[0] || todo[0] || list.slice().sort(function (a, b) { return best[a.id] - best[b.id]; })[0];
  }

  function mount(host, ctx) {
    var off = null, timers = [], body = null, lv = 1, M = null, G = null, Q = null, i = 0;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function prog() { var r = ctx.load('kor_prog', null); return r && r.best ? r : { best: {} }; }
    function show(h) { body.innerHTML = h; body.scrollTop = 0; }
    function $(s) { return body.querySelector(s); }
    function hint(h) { $('#koHint').innerHTML = h; }
    function buddy(k) { if (ctx.buddy) ctx.buddy(k); }
    function shake(b) { ctx.fx('miss'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }
    function head(t) { return '<div class="ex-top"><b>임무</b><span>' + M.name + ' · ' + t + '</span><button class="ex-btn en-x" type="button" data-ko="home">그만하기</button></div>'; }
    function dots(n, at) { var h = ''; for (var k = 0; k < n; k++) h += '<i class="' + (k === at ? 'on' : k < at ? 'in' : '') + '"></i>'; return '<div class="ex-dots">' + h + '</div>'; }
    function guide(mood, h) { return '<div class="ex-guide">' + K.magpie(mood) + '<div class="ex-bubble">' + h + '</div></div>'; }
    function word(t) { return '<div class="ex-word' + (t.replace(/<[^>]*>/g, '').length > 9 ? ' small' : '') + (t.length > 60 ? ' ko-text' : '') + '">' + t + '</div>'; }
    function hearBtn(t) { return '<button class="ex-hear" type="button" data-say="' + attr(t) + '">🔊 다시 듣기</button>'; }
    function stamp(m) { return '<span class="ko-mark ' + m.area + (m.mark.length > 2 ? ' long' : '') + '">' + m.mark + '</span>'; }

    function seeLevel() {
      clear(); if (off) off();
      off = LV.view(host, ctx, K.level, function (a, n) { if (a === 'again') return level(); lv = n; room(); });
    }
    function level() {
      clear(); if (off) off();
      off = LV.run(host, ctx, K.level, function (n) { if (n) lv = n; room(); });
    }
    function room() {
      if (off) off();
      host.innerHTML = '<div class="ex ko"><div class="ex-body" id="koBody"></div></div>';
      body = host.querySelector('#koBody');
      host.addEventListener('click', click);
      off = function () { clear(); host.removeEventListener('click', click); host.innerHTML = ''; off = null; };
      home();
    }

    /* ---------- 첫 화면 ---------- */
    function home() {
      clear(); M = G = Q = null;
      var best = prog().best, r = LV.get(ctx, 'korean'), list = K.MISSIONS.filter(function (m) { return m.lv === lv; }), did = ctx.load('kor_day', '') === today(), next = pickNext(list, best, r && K.weak(r.got));
      show('<div class="ex-top en-head">' + K.magpie('happy') + '<h1>까미와 글 나라 여행</h1>' + LV.buttons(r, 'data-ko') + '</div>' +
        '<div class="en-tabs">' + K.LEVELS.map(function (l, k) {
          return '<button type="button" class="' + (k + 1 === lv ? 'on' : '') + '" data-tab="' + (k + 1) + '"><b>' + (k + 1) + '단계 ' + l.name + '</b><small>' + l.desc + '</small>' + (r && r.rec === k + 1 ? '<em>추천</em>' : '') + '</button>';
        }).join('') + '</div>' +
        '<p class="ex-note">' + (did ? '오늘 임무를 했어요! 더 해도 좋고, 내일 또 만나도 좋아요.' : '하루에 임무 하나면 충분해요. 노란 카드가 오늘의 임무예요.') + '</p>' +
        '<div class="en-cards">' + list.map(function (m) {
          var s = best[m.id] || 0, now = m === next && !did;
          return '<button type="button" class="en-card' + (now ? ' now' : '') + '" data-m="' + m.id + '">' + stamp(m) + '<small class="ko-area">' + K.AREA[m.area] + '</small><b>' + m.name + '</b><span class="en-st">' + (s ? '★★★'.slice(0, s) + '<i>' + '★★★'.slice(s) + '</i>' : now ? '오늘의 임무 ▶' : '해 보기 ▶') + '</span></button>';
        }).join('') + '</div>');
    }

    /* ---------- ① 배우기 ---------- */
    function start(id) { clear(); M = mission(id); i = 0; card(); }
    function card() {
      var c = M.learn[i], last = i === M.learn.length - 1;
      show(head('배우기') + dots(M.learn.length, i) + '<div class="ex-stagebox concept">' + guide(i ? '' : 'happy', c[0]) +
        '<div class="ko-ex">' + c[1].map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>' +
        '<div class="ex-row">' + (i ? '<button class="ex-btn" type="button" data-ko="prev">◀ 앞</button>' : '') + '<button class="ex-btn go" type="button" data-ko="next">' + (last ? '놀이하러 가기 ▶' : '알겠어요 ▶') + '</button></div></div>');
    }

    /* ---------- ② 놀이 ---------- */
    var NAME = { sort: '나누기 놀이', pair: '짝짓기 놀이', build: '차례 놀이', find: '문장 탐정' };
    function play() {
      var p = M.play;
      G = { p: p, n: 0, at: 0, lock: false, list: p.t === 'sort' ? shuffle(p.items) : p.t === 'pair' ? [p.pairs] : p.rounds };
      draw();
    }
    function draw() {
      var p = G.p, x = G.list[G.n], h;
      G.lock = false; G.at = 0;
      if (p.t === 'sort') h = word(x[0]) + '<div class="ko-bins">' + p.bins.map(function (b, k) { return '<button type="button" data-bin="' + k + '">' + b + '</button>'; }).join('') + '</div>';
      if (p.t === 'pair') {
        G.sel = null; G.left = x.length;
        h = '<div class="ko-pairs">' + [0, 1].map(function (side) {
          return '<div>' + shuffle(x.map(function (_, k) { return k; })).map(function (k) { return '<button type="button" data-pair="' + side + ':' + k + '">' + x[k][side] + '</button>'; }).join('') + '</div>';
        }).join('') + '</div>';
      }
      if (p.t === 'build') h = '<div class="ko-cue">' + x[0] + '</div>' + (x[3] ? hearBtn(x[3]) : '') + '<div class="ko-two' + (p.long ? ' long' : '') + '"><div class="ko-line' + (p.long ? ' long' : '') + '">' + x[1].map(function (_, k) { return '<span>' + (k + 1) + '</span>'; }).join('') + '</div>' +
        '<div class="ko-tiles' + (p.long ? ' long' : '') + '">' + shuffle(x[1].concat(x[2])).map(function (t) { return '<button type="button" data-tile="' + attr(t) + '">' + t + '</button>'; }).join('') + '</div></div>';
      if (p.t === 'find') h = '<div class="ex-qt">' + x[1] + '</div><div class="ko-find">' + x[0].map(function (s, k) { return '<button type="button" data-line="' + k + '">' + s + '</button>'; }).join('') + '</div>';
      show(head(NAME[p.t]) + dots(G.list.length, G.n) + '<div class="ex-stagebox concept ko-game">' + guide('', p.ask) + h + '<div class="ex-hint" id="koHint"></div></div>');
    }
    function good(h) { G.lock = true; ctx.fx('ok'); buddy('right'); hint(h); later(function () { G.n++; if (G.n < G.list.length) draw(); else check(); }, 2200); }
    function bin(b, k) {
      if (G.lock) return;
      var x = G.list[G.n];
      if (k !== x[1]) { shake(b); hint('💡 다시 생각해 봐요. ' + x[2]); return; }
      b.classList.add('got'); good('맞아요! ' + x[2]);
    }
    function pair(b, v) {
      if (G.lock) return;
      var side = v.charAt(0), k = v.slice(2), s = G.sel;
      if (!s || s.side === side) { if (s) s.b.classList.remove('sel'); G.sel = { side: side, k: k, b: b }; b.classList.add('sel'); ctx.fx('put'); return; }
      if (s.k !== k) { shake(b); hint('음, 다른 짝을 찾아봐요.'); return; }
      s.b.classList.remove('sel'); G.sel = null; G.left--;
      [s.b, b].forEach(function (e) { e.classList.add('got'); e.disabled = true; e.style.order = G.list[0].length - G.left - 20; });      /* 맞춘 짝은 위에 나란히 */
      if (G.left) { ctx.fx('ok'); hint('맞아요!'); } else good('모두 짝을 찾았어요!');
    }
    function tile(b, t) {
      if (G.lock) return;
      var x = G.list[G.n], s = body.querySelectorAll('.ko-line span')[G.at];
      if (t !== x[1][G.at]) { shake(b); hint(G.p.long ? '그보다 먼저 일어난 일이 있어요.' : '다시 읽고 골라 봐요.'); return; }
      ctx.fx('put'); s.innerHTML = b.innerHTML; s.className = 'got'; b.disabled = true; G.at++; hint('');
      if (G.at === x[1].length) good('차례대로 잘했어요!');
    }
    function line(b, k) {
      if (G.lock) return;
      if (k !== G.list[G.n][2]) { shake(b); hint('💡 물음을 다시 읽고, 문장을 하나씩 살펴봐요.'); return; }
      b.classList.add('got'); good('맞아요! 바로 그 문장이에요.');
    }

    /* ---------- ③ 짧은 확인 ---------- */
    function check() { Q = { list: makeCheck(M, ctx.load('kor_miss', {})), n: 0, first: 0 }; ask(); }
    function ask() {
      var it = Q.list[Q.n], q = it.q; Q.tries = 0; Q.lock = false; Q.c = shuffle(q.c.map(function (h, n) { return { h: h, ok: !n }; }));
      show(head('짧은 확인') + dots(Q.list.length, Q.n) + '<div class="ex-stagebox quiz">' + (it.old ? '<span class="en-old">지난번에 헷갈린 것이에요</span>' : '') + (q.show && q.show.length > 60 ? word(q.show) : '') + '<div class="ex-qt">' + q.ask + '</div>' + (q.show && q.show.length <= 60 ? word(q.show) : '') + (q.say ? hearBtn(q.say) : '') +
        '<div class="ex-ops">' + Q.c.map(function (o, n) { return '<button class="ex-op" type="button" data-c="' + n + '">' + o.h + '</button>'; }).join('') + '</div><div class="ex-hint" id="koHint"></div></div>');
    }
    function reply(b, n) {
      if (Q.lock) return;
      var it = Q.list[Q.n], q = it.q, ok = Q.c[n].ok, r = ctx.load('kor_miss', {});
      if (!ok) {
        ctx.fx('no'); buddy('wrong'); b.disabled = true; b.classList.add('wrong'); Q.tries++;
        if (!r[it.k]) { r[it.k] = 1; ctx.save('kor_miss', r); }
        if (Q.tries < 2) { hint('💡 ' + q.hint); return; }
      } else {
        ctx.fx('ok'); buddy('right');
        if (!Q.tries) { Q.first++; if (r[it.k]) { delete r[it.k]; ctx.save('kor_miss', r); } }
      }
      Q.lock = true;
      Q.c.forEach(function (o, k) { if (o.ok) $('[data-c="' + k + '"]').classList.add('right'); });
      hint('<span>' + (ok ? '맞아요! ' : '괜찮아요. 같이 볼까요? ') + q.why + '</span><button class="ex-btn go" type="button" data-ko="nextq">다음 ▶</button>');
      var nb = $('[data-ko=nextq]'); nb.focus(); try { nb.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }

    /* ---------- ④ 별 ---------- */
    function result() {
      var n = Q.list.length, stars = Q.first === n ? 3 : Q.first * 2 >= n ? 2 : 1, r = prog(), gain = Math.max(0, stars - (r.best[M.id] || 0)), hist = ctx.load('kor_hist', []);
      if (gain) { r.best[M.id] = stars; ctx.save('kor_prog', r); }
      hist = hist.concat([{ m: M.id, lv: M.lv, s: stars }]).slice(-6); ctx.save('kor_hist', hist); ctx.save('kor_day', today());
      if (ctx.log) ctx.log('국어 임무 · ' + M.name, stars, 'study');
      if (gain) ctx.addStars('study', gain);
      var to = advise(hist, M.lv), list = K.MISSIONS.filter(function (m) { return m.lv === M.lv; }), nx = list[list.indexOf(M) + 1];
      show(head('임무 끝!') + '<div class="ex-stagebox result">' + guide('happy', '임무 완료! 이제 공책에 <b>한 줄만</b> 써 볼까요?') +
        '<div class="ko-write"><b>✏️ 오늘의 한 줄</b>' + M.write + '</div>' +
        '<div class="en-stars">' + [1, 2, 3].map(function (k) { return '<i class="' + (k <= stars ? 'on' : '') + '" style="animation-delay:' + k * .25 + 's"></i>'; }).join('') + '</div>' + (gain ? '<p class="ex-gain">공부 별 ' + gain + '개를 받았어요</p>' : '') +
        (to ? '<p class="ex-note en-adv">' + (to > M.lv ? '아주 잘하고 있어요! <b>' + to + '단계</b>도 해 볼까요?' : '<b>' + to + '단계</b>를 먼저 하면 더 쉬워져요.') + ' <button class="ex-btn" type="button" data-to="' + to + '">' + to + '단계 보기</button></p>' : '') +
        '<div class="ex-row"><button class="ex-btn" type="button" data-ko="again">다시 하기</button>' + (nx ? '<button class="ex-btn" type="button" data-m="' + nx.id + '">다음 임무</button>' : '') + '<button class="ex-btn go" type="button" data-ko="home">처음으로 ▶</button></div></div>');
    }

    function setLv(n) { lv = n; var r = LV.get(ctx, 'korean'); if (r) { r.pick = n; ctx.save('lv_korean', r); } home(); }
    function click(e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.say) return window.PG_VOICE.say([d.say], true);
      if (d.tab || d.to) return setLv(+(d.tab || d.to));
      if (d.m) return start(d.m);
      if (d.bin) return bin(b, +d.bin);
      if (d.pair) return pair(b, d.pair);
      if (d.tile) return tile(b, d.tile);
      if (d.line) return line(b, +d.line);
      if (d.c != null) return reply(b, +d.c);
      if (d.ko === 'home') return home();
      if (d.ko === 'level') return level();
      if (d.ko === 'see') return seeLevel();
      if (d.ko === 'prev') { i--; return card(); }
      if (d.ko === 'next') { i++; return i < M.learn.length ? card() : play(); }
      if (d.ko === 'nextq') { Q.n++; return Q.n < Q.list.length ? ask() : result(); }
      if (d.ko === 'again') return start(M.id);
    }

    var r0 = LV.get(ctx, 'korean');
    if (r0) { lv = r0.pick || 1; room(); } else level();
    return function () { clear(); if (off) off(); };
  }
  return { mount: mount, _t: { makeCheck: makeCheck, advise: advise, pickNext: pickNext } };
})();
