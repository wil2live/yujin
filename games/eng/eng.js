/* 영어공부(2026-12-30): 처음이면 수준 진단(js/level.js) → 단계 고르기 → 하루 임무 하나(듣고 따라 하기 → 놀이 → 짧은 확인 → 별).
   놀이: 1단계 글자 풍선 · 2단계 낱말 만들기 · 3단계 카드 짝 찾기 · 4단계 문장 만들기 · 5단계 이야기 차례. 자료는 data.js(1 · 2단계) · more.js(3~5단계).
   기록: eng_prog {best:{임무: 별}} · eng_miss {틀린 글자나 낱말: 임무} · eng_hist 최근 임무 6개 · eng_day 마지막으로 한 날 · lv_english(level.js) */
window.EngRoom = (function () {
  var E = window.EngData, LV = window.PG_LEVEL, shuffle = LV.shuffle;
  function mission(id) { return E.MISSIONS.filter(function (m) { return m.id === id; })[0]; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function others(list, k, n) { return shuffle(list.filter(function (x) { return x !== k; })).slice(0, n); }
  function pool(k) { var o = []; E.MISSIONS.forEach(function (m) { if (m.lv === (E.isLetter(k) ? 1 : 2)) o = o.concat(m.items); }); return o; }

  function ens(l) { return l.map(function (x) { return E.info(x).en; }); }
  function kos(l) { return l.map(function (x) { return E.info(x).ko; }); }
  /* 3~5단계 확인 문제. 오답은 늘 그 말이 든 임무 안에서 고름 */
  function build2(k, turn) {
    var x = E.info(k), all = x.q ? [] : [k].concat(others(mission(x.m).items, k, 3)), t = turn % 3;
    if (x.q) return turn % 2 ? { k: k, ask: '이야기를 듣고 답해요. ' + x.ask, say: x.say, c: x.c, hint: '이야기를 한 번 더 들어 봐요.' } : { k: k, ask: '글을 읽고 답해요. ' + x.ask, show: x.en, small: true, c: x.c, hint: '글을 천천히 다시 읽어 봐요.' };
    if (x.talk) return turn % 2 ? { k: k, ask: x.sit + ' 뭐라고 말할까요?', c: ens(all), hint: '보기를 하나씩 소리 내어 읽어 봐요.' } : { k: k, ask: '잘 듣고 무슨 뜻인지 골라요', say: x.say, c: kos(all), hint: '소리를 한 번 더 들어 봐요.' };
    if (!t) return { k: k, ask: '잘 듣고 알맞은 그림을 골라요', say: x.say, pic: true, c: all.map(E.pic), hint: '소리를 한 번 더 들어 봐요.' };
    if (x.lv === 3) return t === 1 ? { k: k, ask: '이 낱말을 읽고 그림을 골라요', show: x.en, pic: true, c: all.map(E.pic), hint: '첫 글자의 소리부터 읽어 봐요.' } : { k: k, ask: '그림에 맞는 낱말을 골라요', show: E.pic(k), c: ens(all), hint: '낱말의 첫소리를 떠올려 봐요.' };
    if (t === 1) return { k: k, ask: '이 문장은 무슨 뜻일까요?', show: x.en, small: true, c: kos(all), hint: '아는 낱말부터 찾아봐요.' };
    return { k: k, ask: '빈칸에 알맞은 말을 골라요', show: E.pic(k) + x.en.replace(new RegExp('\\b' + x.gap[0] + '\\b'), '<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>') + '<small>' + x.ko + '</small>', small: true, c: x.gap, hint: '우리말 뜻과 그림을 다시 봐요.' };
  }
  /* 확인 문제: 이번 임무에서 4개 + 예전 임무에서 틀린 것 2개까지(더 높은 단계의 것은 내지 않음) */
  function build(k, turn, near) {
    if (E.info(k).lv > 2) return build2(k, turn);
    var from = near.length > 3 && near.indexOf(k) >= 0 ? near : pool(k), o = others(from, k, 3), all = [k].concat(o);
    if (E.isLetter(k)) {
      if (k === 'x' || turn % 2) return { k: k, ask: '같은 글자의 <b>작은 글자</b>를 골라요', show: k.toUpperCase(), abc: true, c: all, hint: '소리는 같고 모양만 작은 글자예요.' };
      all = [k].concat(others(from.filter(function (x) { return x !== 'x'; }), k, 3));
      return { k: k, ask: '이 낱말은 어떤 글자로 <b>시작</b>할까요?', show: E.pic(E.ABC[k]), say: E.sayWord(k), abc: true, c: all.map(function (x) { return x.toUpperCase(); }), hint: '낱말의 맨 앞소리를 다시 들어 봐요.' };
    }
    if (turn % 2) return { k: k, ask: '들려주는 낱말을 찾아요', say: E.sayWord(k), abc: true, c: all, hint: '첫소리와 가운뎃소리를 잘 들어 봐요.' };
    return { k: k, ask: '이 낱말을 읽고 그림을 골라요', show: k, pic: true, c: all.map(E.pic), hint: '글자를 하나씩 소리 내어 이어 봐요.' };
  }
  function makeCheck(m, miss) {
    var old = shuffle(Object.keys(miss).filter(function (k) { var x = E.info(k); return x && x.lv <= m.lv && (m.quiz || m.items).indexOf(k) < 0; })).slice(0, 2);
    return shuffle(m.quiz || m.items).slice(0, 4).map(function (k, i) { return build(k, i, m.items); }).concat(old.map(function (k, i) { var q = build(k, i, []); q.old = true; return q; }));
  }
  /* 최근 임무로 단계 바꾸기 권하기(저절로 바꾸지 않음): 서로 다른 두 임무가 모두 별 3 → 위, 모두 별 1 → 아래 */
  function advise(hist, lv) {
    var a = hist[hist.length - 1], b = hist[hist.length - 2];
    if (!a || !b || a.m === b.m || a.lv !== lv || b.lv !== lv) return 0;
    if (a.s === 3 && b.s === 3 && E.LEVELS[lv] && E.LEVELS[lv].open) return lv + 1;
    if (a.s === 1 && b.s === 1 && lv > 1) return lv - 1;
    return 0;
  }

  function mount(host, ctx) {
    var off = null, timers = [], body = null, lv = 1, M = null, G = null, Q = null, i = 0;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function say(t, force) { window.PG_VOICE.say([t], force); }
    function prog() { var r = ctx.load('eng_prog', null); return r && r.best ? r : { best: {} }; }
    function miss(k) { var r = ctx.load('eng_miss', {}); if (!r[k]) { r[k] = M.id; ctx.save('eng_miss', r); } }
    function show(h) { body.innerHTML = h; body.scrollTop = 0; }
    function head(t) { return '<div class="ex-top"><b>임무</b><span>' + M.name + ' · ' + t + '</span><button class="ex-btn en-x" type="button" data-en="home">그만하기</button></div>'; }
    function dots(n, at) { var h = ''; for (var k = 0; k < n; k++) h += '<i class="' + (k === at ? 'on' : k < at ? 'in' : '') + '"></i>'; return '<div class="ex-dots">' + h + '</div>'; }
    function guide(mood, h) { return '<div class="ex-guide">' + E.parrot(mood) + '<div class="ex-bubble">' + h + '</div></div>'; }
    function hearBtn(t) { return '<button class="ex-hear" type="button" data-say="' + t + '">🔊 다시 듣기</button>'; }

    function seeLevel() {
      clear(); if (off) off();
      off = LV.view(host, ctx, E.level, function (a, n) { if (a === 'again') return level(); lv = n; room(); });
    }
    function level() {
      clear(); if (off) off();
      off = LV.run(host, ctx, E.level, function (n) { if (n) lv = n; room(); });
    }
    function room() {
      if (off) off();
      host.innerHTML = '<div class="ex en"><div class="ex-body" id="enBody"></div></div>';
      body = host.querySelector('#enBody');
      host.addEventListener('click', click);
      off = function () { clear(); host.removeEventListener('click', click); host.innerHTML = ''; off = null; };
      home();
    }

    /* ---------- 첫 화면 ---------- */
    function home() {
      clear(); M = G = Q = null;
      var best = prog().best, r = LV.get(ctx, 'english'), list = E.MISSIONS.filter(function (m) { return m.lv === lv; }), next = list.filter(function (m) { return !best[m.id]; })[0] || list.slice().sort(function (a, b) { return best[a.id] - best[b.id]; })[0];
      var did = ctx.load('eng_day', '') === today();
      show('<div class="ex-top en-head">' + E.parrot('happy') + '<h1>코코와 영어 탐험</h1>' + LV.buttons(r, 'data-en') + '</div>' +
        '<div class="en-tabs">' + E.LEVELS.map(function (l, k) {
          return '<button type="button" class="' + (k + 1 === lv ? 'on' : '') + '" data-tab="' + (k + 1) + '"' + (l.open ? '' : ' disabled') + '><b>' + (k + 1) + '단계 ' + l.name + '</b><small>' + (l.open ? l.desc : '만드는 중') + '</small>' + (r && r.rec === k + 1 ? '<em>추천</em>' : '') + '</button>';
        }).join('') + '</div>' +
        '<p class="ex-note">' + (did ? '오늘 임무를 했어요! 더 해도 좋고, 내일 또 만나도 좋아요.' : '하루에 임무 하나면 충분해요. 노란 카드가 오늘의 임무예요.') + '</p>' +
        '<div class="en-cards">' + list.map(function (m) {
          var s = best[m.id] || 0;
          return '<button type="button" class="en-card' + (m === next && !did ? ' now' : '') + '" data-m="' + m.id + '">' + E.pic(m.pic) + '<b>' + m.name + '</b><span class="en-st">' + (s ? '★★★'.slice(0, s) + '<i>' + '★★★'.slice(s) + '</i>' : m === next && !did ? '오늘의 임무 ▶' : '해 보기 ▶') + '</span></button>';
        }).join('') + '</div>');
    }

    /* ---------- ① 듣고 따라 하기 ---------- */
    function start(id) { clear(); M = mission(id); i = 0; card(); }
    function card() {
      var k = M.items[i], w = E.isLetter(k) ? E.ABC[k] : k, last = i === M.items.length - 1;
      if (M.lv > 2) return card2(k, last);
      show(head('듣고 따라 하기') + dots(M.items.length, i) + '<div class="ex-stagebox concept en-listen">' + (i ? '' : guide('', '잘 듣고 <b>큰 소리로 따라 말해</b> 봐요!')) +
        '<div class="en-big">' + (E.isLetter(k) ? '<span class="en-abc">' + k.toUpperCase() + ' ' + k + '</span>' : '') + E.pic(w) + '<span class="en-w">' + mark(k, w) + '</span><small>' + E.KO[w] + '</small></div>' + hearBtn(E.sayCard(k)) +
        '<div class="ex-row">' + (i ? '<button class="ex-btn" type="button" data-en="prev">◀ 앞</button>' : '') + '<button class="ex-btn go" type="button" data-en="next">' + (last ? '놀이하러 가기 ▶' : '따라 했어요 ▶') + '</button></div></div>');
    }
    /* 3 · 4단계 = 낱말이나 문장, 5단계 = 이야기 한 쪽(우리말 뜻은 눌러야 보임) */
    function card2(k, last) {
      var x = E.info(k), st = M.lv === 5;
      show(head(st ? '이야기 듣기' : '듣고 따라 하기') + dots(M.items.length, i) + '<div class="ex-stagebox concept en-listen">' + (i ? '' : guide('', st ? '이야기를 듣고 <b>따라 읽어</b> 봐요!' : '잘 듣고 <b>큰 소리로 따라 말해</b> 봐요!')) +
        '<div class="en-big' + (st ? ' en-page' : '') + '">' + E.pic(k) + '<span class="en-w' + (x.en.length > 9 ? ' en-s' : '') + '">' + x.en + '</span>' + (st ? '<button class="ex-btn en-ko" type="button" data-ko="' + x.ko + '">뜻 보기</button>' : '<small>' + x.ko + '</small>') + '</div>' + hearBtn(x.say) +
        '<div class="ex-row">' + (i ? '<button class="ex-btn" type="button" data-en="prev">◀ 앞</button>' : '') + '<button class="ex-btn go" type="button" data-en="next">' + (last ? '놀이하러 가기 ▶' : st ? '다음 장 ▶' : '따라 했어요 ▶') + '</button></div></div>');
    }
    function mark(k, w) {
      var t = E.en(w), at = E.isLetter(k) ? (k === 'x' ? t.length - 1 : 0) : 1;        /* 글자 단계 = 그 글자, 낱말 단계 = 가운데 모음 */
      return t.slice(0, at) + '<u>' + t.charAt(at) + '</u>' + t.slice(at + 1);
    }

    /* ---------- ② 놀이 ---------- */
    function play() { G = { list: shuffle(M.items), n: 0, lock: false }; round(); }
    function round() { [balloon, make, pairs, build4, order][M.lv - 1](); }
    function step() { G.n++; if (G.n < G.list.length) round(); else check(); }
    function shake(b) { ctx.fx('miss'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }
    /* 3단계: 카드 짝 찾기. 뒤집으면 소리가 남. 짝이 틀린 것은 기억 놀이라서 '헷갈린 것' 에 적지 않음 */
    function pairs() {
      G.cards = shuffle([].concat.apply([], M.items.map(function (k) { return [{ k: k, en: true }, { k: k }]; }))); G.open = []; G.got = 0;
      show(head('카드 짝 찾기') + '<div class="ex-stagebox concept en-game">' + guide('', '카드를 뒤집어 <b>같은 뜻</b>끼리 짝을 찾아요!') + '<div class="en-mem">' + G.cards.map(function (c, n) {
        var x = E.info(c.k); return '<button type="button" data-mem="' + n + '" aria-label="카드 ' + (n + 1) + '"><span class="en-back">?</span><span class="en-face' + (c.en || x.talk ? ' tx' : '') + '">' + (c.en ? x.en : x.talk ? x.ko : E.pic(c.k)) + '</span></button>';
      }).join('') + '</div></div>');
    }
    function flip(b, n) {
      if (G.lock || b.classList.contains('up')) return;
      var c = G.cards[n], o = G.open;
      b.classList.add('up'); o.push(b); say(E.sayWord(c.k));
      if (o.length < 2) { ctx.fx('put'); return; }
      var same = G.cards[+o[0].dataset.mem].k === c.k; G.open = [];
      if (same) { ctx.fx('ok'); o.forEach(function (x) { x.classList.add('ok'); }); if (++G.got === M.items.length) { G.lock = true; if (ctx.buddy) ctx.buddy('right'); later(check, 1900); } return; }
      ctx.fx('put'); G.lock = true; later(function () { G.lock = false; o.forEach(function (x) { x.classList.remove('up'); }); }, 1300);
    }
    /* 4단계: 낱말 조각을 차례로 눌러 문장 만들기 */
    function build4() {
      var k = G.list[G.n], w = E.info(k).en.split(' '), t = shuffle(w);
      while (t.join(' ') === w.join(' ')) t = shuffle(w);
      G.w = w; G.at = 0; G.lock = false;
      show(head('문장 만들기') + dots(G.list.length, G.n) + '<div class="ex-stagebox concept en-game">' + guide('', '소리를 듣고 낱말을 <b>차례로</b> 눌러 문장을 만들어요!') + '<div class="en-pic1">' + E.pic(k) + '</div>' + hearBtn(E.sayWord(k)) +
        '<div class="en-line">' + w.map(function () { return '<span></span>'; }).join('') + '</div><div class="en-tiles en-wt">' + t.map(function (x) { return '<button type="button" data-word="' + x + '">' + x + '</button>'; }).join('') + '</div></div>');
    }
    function wordTile(b, x) {
      if (G.lock) return;
      var k = G.list[G.n], s = body.querySelectorAll('.en-line span');
      if (x !== G.w[G.at]) { shake(b); miss(k); say(E.sayWord(k)); return; }
      ctx.fx('put'); s[G.at].textContent = x; s[G.at].className = 'got'; b.disabled = true; G.at++;
      if (G.at === G.w.length) { G.lock = true; ctx.fx('ok'); if (ctx.buddy) ctx.buddy('right'); say(E.sayWord(k)); later(step, 2600); }
    }
    /* 5단계: 그림 네 장을 이야기 차례대로 */
    function order() {
      G.at = 0;
      show(head('이야기 차례') + '<div class="ex-stagebox concept en-game">' + guide('', '그림을 이야기 <b>차례대로</b> 눌러요!') + '<div class="en-order">' + shuffle(M.order).map(function (k) { return '<button type="button" data-ord="' + k + '">' + E.pic(k) + '<i></i></button>'; }).join('') + '</div></div>');
    }
    function ord(b, k) {
      if (G.lock || b.classList.contains('ok')) return;
      if (k !== M.order[G.at]) return shake(b);
      G.at++; b.classList.add('ok'); b.querySelector('i').textContent = G.at; ctx.fx(G.at === M.order.length ? 'ok' : 'put'); say(E.sayWord(k));
      if (G.at === M.order.length) { G.lock = true; if (ctx.buddy) ctx.buddy('right'); later(check, 2800); }
    }
    function balloon() {
      var k = G.list[G.n], low = G.n % 2, c = shuffle([k].concat(others(M.items, k, 4))), col = ['#e0413a', '#2f76c4', '#3a9a4a', '#9356cc', '#d2701a'];
      G.lock = false;
      show(head('글자 풍선') + dots(G.list.length, G.n) + '<div class="ex-stagebox concept en-game">' + guide('', '들려주는 글자 풍선을 <b>터뜨려요!</b>') + hearBtn(E.sayFind(k)) +
        '<div class="en-sky">' + c.map(function (x, n) { return '<button type="button" class="en-bal" data-bal="' + x + '" style="background:' + col[n] + ';animation-delay:-' + (n * .7) + 's">' + (low ? x : x.toUpperCase()) + '</button>'; }).join('') + '</div></div>');
    }
    function hit(b, x) {
      if (G.lock) return;
      var k = G.list[G.n];
      if (x !== k) { ctx.fx('miss'); miss(k); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say(E.sayFind(k)); return; }
      G.lock = true; ctx.fx('ok'); if (ctx.buddy) ctx.buddy('right'); b.classList.add('pop'); say(E.sayCard(k)); later(step, 1900);
    }
    function make() {
      var k = G.list[G.n], extra = shuffle('aeioubdgmnpst'.split('').filter(function (x) { return k.indexOf(x) < 0; })).slice(0, 2);
      G.at = 0; G.lock = false;
      show(head('낱말 만들기') + dots(G.list.length, G.n) + '<div class="ex-stagebox concept en-game">' + guide('', '소리를 듣고 글자를 <b>차례로</b> 눌러 낱말을 만들어요!') + '<div class="en-pic1">' + E.pic(k) + '</div>' + hearBtn(E.sayWord(k)) +
        '<div class="en-slots">' + k.split('').map(function () { return '<span></span>'; }).join('') + '</div><div class="en-tiles">' + shuffle(k.split('').concat(extra)).map(function (x) { return '<button type="button" data-tile="' + x + '">' + x + '</button>'; }).join('') + '</div></div>');
    }
    function tile(b, x) {
      if (G.lock) return;
      var k = G.list[G.n], s = body.querySelectorAll('.en-slots span');
      if (x !== k.charAt(G.at)) { ctx.fx('miss'); miss(k); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say(E.sayWord(k)); return; }
      ctx.fx('put'); s[G.at].textContent = x; s[G.at].className = 'got'; b.disabled = true; G.at++;
      if (G.at === k.length) { G.lock = true; ctx.fx('ok'); if (ctx.buddy) ctx.buddy('right'); say(E.sayWord(k)); later(step, 1700); }
    }

    /* ---------- ③ 짧은 확인 ---------- */
    function check() { Q = { list: makeCheck(M, ctx.load('eng_miss', {})), n: 0, first: 0 }; ask(); }
    function ask() {
      var q = Q.list[Q.n]; Q.tries = 0; Q.lock = false; Q.c = shuffle(q.c.map(function (h, n) { return { h: h, ok: !n }; }));
      show(head('짧은 확인') + dots(Q.list.length, Q.n) + '<div class="ex-stagebox quiz">' + (q.old ? '<span class="en-old">지난번에 헷갈린 것이에요</span>' : '') + '<div class="ex-qt">' + q.ask + '</div>' + (q.show ? '<div class="ex-word' + (q.small ? ' small' : '') + '">' + q.show + '</div>' : '') + (q.say ? hearBtn(q.say) : '') +
        '<div class="ex-ops' + (q.pic ? ' pic' : '') + (q.abc ? ' abc' : '') + '">' + Q.c.map(function (o, n) { return '<button class="ex-op" type="button" data-c="' + n + '">' + o.h + '</button>'; }).join('') + '</div><div class="ex-hint" id="enHint"></div></div>');
    }
    function reply(b, n) {
      if (Q.lock) return;
      var q = Q.list[Q.n], ok = Q.c[n].ok, r;
      if (!ok) {
        ctx.fx('no'); if (ctx.buddy) ctx.buddy('wrong'); b.disabled = true; b.classList.add('wrong'); miss(q.k); Q.tries++;
        if (Q.tries < 2) { body.querySelector('#enHint').innerHTML = '💡 ' + q.hint; return; }
      } else {
        ctx.fx('ok'); if (ctx.buddy) ctx.buddy('right');
        if (!Q.tries) { Q.first++; r = ctx.load('eng_miss', {}); if (q.old && r[q.k]) { delete r[q.k]; ctx.save('eng_miss', r); } }
      }
      Q.lock = true;
      Q.c.forEach(function (o, k) { if (o.ok) body.querySelector('[data-c="' + k + '"]').classList.add('right'); });
      body.querySelector('#enHint').innerHTML = (ok ? '맞아요! ' : '괜찮아요. 다음에 또 만나요! ') + '<b class="en-ans" data-mute>' + (E.isLetter(q.k) ? q.k.toUpperCase() + ' ' + q.k + ' · ' : '') + E.info(q.k).en + ' = ' + E.info(q.k).ko + '</b><button class="ex-btn go" type="button" data-en="nextq">다음 ▶</button>';
      say(E.sayCard(q.k)); var nb = body.querySelector('[data-en=nextq]'); nb.focus(); try { nb.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }

    /* ---------- ④ 별 ---------- */
    function result() {
      var n = Q.list.length, stars = Q.first === n ? 3 : Q.first * 2 >= n ? 2 : 1, r = prog(), gain = Math.max(0, stars - (r.best[M.id] || 0)), hist = ctx.load('eng_hist', []);
      if (gain) { r.best[M.id] = stars; ctx.save('eng_prog', r); }
      hist = hist.concat([{ m: M.id, lv: M.lv, s: stars }]).slice(-6); ctx.save('eng_hist', hist); ctx.save('eng_day', today());
      if (ctx.log) ctx.log('영어 임무 · ' + M.name, stars, 'study');
      if (gain) ctx.addStars('study', gain);
      var to = advise(hist, M.lv), list = E.MISSIONS.filter(function (m) { return m.lv === M.lv; }), nx = list[list.indexOf(M) + 1];
      show(head('임무 끝!') + '<div class="ex-stagebox result">' + guide('happy', '임무 완료! 오늘 배운 말을 집에서도 <b>한 번씩 말해</b> 봐요.') +
        '<div class="en-stars">' + [1, 2, 3].map(function (k) { return '<i class="' + (k <= stars ? 'on' : '') + '" style="animation-delay:' + k * .25 + 's"></i>'; }).join('') + '</div>' + (gain ? '<p class="ex-gain">공부 별 ' + gain + '개를 받았어요</p>' : '') +
        '<div class="en-learned' + (M.lv > 3 ? ' long' : '') + '">' + M.items.map(function (k) { return '<button type="button" data-hear="' + E.sayCard(k) + '">' + E.pic(E.isLetter(k) ? E.ABC[k] : k) + '<span>' + (E.isLetter(k) ? k.toUpperCase() + ' ' + k : E.info(k).en) + '</span></button>'; }).join('') + '</div>' +
        (to ? '<p class="ex-note en-adv">' + (to > M.lv ? '아주 잘하고 있어요! <b>' + to + '단계</b>도 해 볼까요?' : '<b>' + to + '단계</b>를 먼저 하면 더 쉬워져요.') + ' <button class="ex-btn" type="button" data-to="' + to + '">' + to + '단계 보기</button></p>' : '') +
        '<div class="ex-row"><button class="ex-btn" type="button" data-en="again">다시 하기</button>' + (nx ? '<button class="ex-btn" type="button" data-m="' + nx.id + '">다음 임무</button>' : '') + '<button class="ex-btn go" type="button" data-en="home">처음으로 ▶</button></div></div>');
    }

    function setLv(n) { lv = n; var r = LV.get(ctx, 'english'); if (r) { r.pick = n; ctx.save('lv_english', r); } home(); }
    function click(e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.say || d.hear) return say(d.say || d.hear, true);
      if (d.tab || d.to) return setLv(+(d.tab || d.to));
      if (d.m) return start(d.m);
      if (d.bal) return hit(b, d.bal);
      if (d.tile) return tile(b, d.tile);
      if (d.mem) return flip(b, +d.mem);
      if (d.word) return wordTile(b, d.word);
      if (d.ord) return ord(b, d.ord);
      if (d.ko) { b.outerHTML = '<small>' + d.ko + '</small>'; return; }
      if (d.c != null) return reply(b, +d.c);
      if (d.en === 'home') return home();
      if (d.en === 'level') return level();
      if (d.en === 'see') return seeLevel();
      if (d.en === 'prev') { i--; return card(); }
      if (d.en === 'next') { i++; return i < M.items.length ? card() : play(); }
      if (d.en === 'nextq') { Q.n++; return Q.n < Q.list.length ? ask() : result(); }
      if (d.en === 'again') return start(M.id);
    }

    var r0 = LV.get(ctx, 'english');
    if (r0) { lv = r0.pick || 1; room(); } else level();
    return function () { clear(); if (off) off(); };
  }
  return { mount: mount, _t: { build: build, makeCheck: makeCheck, advise: advise } };
})();
