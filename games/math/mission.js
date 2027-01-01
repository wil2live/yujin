/* 수학공부의 놀이 임무 하나(2026-12-31, 2027-01-01 에 첫 화면을 mhub.js 로 옮김): 배우기 → 놀이 → 짧은 확인 → 별. 임무 내용은 mdata.js.
   MathPlay.mount(host, ctx, 임무 id, 끝나면()) · 모양은 진단 틀의 ex- · 영어 en- · 국어 ko- 를 같이 쓰고, 수학에만 있는 것은 mm-.
   기록: mm_prog {best:{임무: 별}} · mm_miss {'임무:문제 번호': 1} */
window.MathPlay = (function () {
  var D = window.MathData, KIT = window.MathKit, A = window.MathArt, shuffle = window.PG_LEVEL.shuffle, RT = window.MathRoom._t;
  function mission(id) { return D.MISSIONS.filter(function (m) { return m.id === id; })[0]; }

  /* 확인 문제: 이번 임무의 서로 다른 틀 4개 + 다른 임무(지금 단계까지)에서 틀린 것 2개까지. 숫자는 그때그때 새로 */
  function makeCheck(m, miss, R) {
    var ids = shuffle(m.quiz.map(function (_, n) { return n; })).slice(0, 4).sort(function (a, b) { return a - b; });
    var old = shuffle(Object.keys(miss).filter(function (k) { var a = k.split(':'), x = mission(a[0]); return x && x.id !== m.id && x.lv <= m.lv && x.quiz[a[1]]; })).slice(0, 2);
    return ids.map(function (n) { return { k: m.id + ':' + n, q: m.quiz[n](R) }; }).concat(old.map(function (k) { var a = k.split(':'); return { k: k, q: mission(a[0]).quiz[a[1]](R), old: true }; }));
  }
  /* 두 장을 더하면 목표가 되는지: 수 또는 분수 [위, 아래] */
  function sums(a, b, goal) { return a.length ? a[0] * b[1] + b[0] * a[1] === goal * a[1] * b[1] : a + b === goal; }

  function mount(host, ctx, id, done0) {
    var off = null, timers = [], body = null, M = null, G = null, Q = null, i = 0, R = RT.makeR('친구');
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function prog() { var r = ctx.load('mm_prog', null); return r && r.best ? r : { best: {} }; }
    function show(h) { body.innerHTML = h; body.scrollTop = 0; }
    function $(s) { return body.querySelector(s); }
    function hint(h) { $('#mmHint').innerHTML = h; }
    function buddy(k) { if (ctx.buddy) ctx.buddy(k); }
    function shake(b) { ctx.fx('miss'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }
    function head(t) { return '<div class="ex-top"><b>임무</b><span>' + M.name + ' · ' + t + '</span><button class="ex-btn en-x" type="button" data-mm="home">그만하기</button></div>'; }
    function dots(n, at) { var h = ''; for (var k = 0; k < n; k++) h += '<i class="' + (k === at ? 'on' : k < at ? 'in' : '') + '"></i>'; return '<div class="ex-dots">' + h + '</div>'; }
    function guide(mood, h) { return '<div class="ex-guide">' + D.guide(mood) + '<div class="ex-bubble">' + h + '</div></div>'; }
    function word(t) { return '<div class="ex-word' + (t.replace(/<[^>]*>/g, '').length > 12 ? ' small' : '') + '">' + t.replace(/□/g, '<span class="mm-box">□</span>') + '</div>'; }
    function face(v) { return v.length ? KIT.fr(v[0], v[1]) : v; }

    function leave() { if (off) off(); off = null; }
    function room() {
      host.innerHTML = '<div class="ex ko mm"><div class="ex-body" id="mmBody"></div></div>';
      body = host.querySelector('#mmBody');
      host.addEventListener('click', click); document.addEventListener('keydown', key);
      off = function () { clear(); host.removeEventListener('click', click); document.removeEventListener('keydown', key); host.innerHTML = ''; };
      start(id);
    }

    function home() { clear(); done0(); }

    /* ---------- ① 배우기 ---------- */
    function start(id) { clear(); M = mission(id); i = 0; card(); }
    function card() {
      var c = M.learn[i], last = i === M.learn.length - 1;
      show(head('배우기') + dots(M.learn.length, i) + '<div class="ex-stagebox concept mm-learn">' + guide(i ? '' : 'happy', c[0]) + '<div class="ko-ex mm-ex">' + c[1] + '</div>' +
        '<div class="ex-row">' + (i ? '<button class="ex-btn" type="button" data-mm="prev">◀ 앞</button>' : '') + '<button class="ex-btn go" type="button" data-mm="next">' + (last ? '놀이하러 가기 ▶' : '알겠어요 ▶') + '</button></div></div>');
    }

    /* ---------- ② 놀이 ---------- */
    var NAME = { hunt: '찾기 놀이', two: '짝꿍 놀이', pair: '짝짓기 놀이', sort: '나누기 놀이', order: '차례 놀이', make: '수 만들기', clock: '시계 놀이', share: '나누어 담기', frac: '색칠 놀이' };
    function play() {
      var p = M.play, d = p.make && p.make(R);
      G = { p: p, n: 0, lock: false, list: p.t === 'sort' ? shuffle(d || p.items) : p.rounds ? p.rounds(R) : [d] };
      draw();
    }
    function btns(list, attr) { return list.map(function (h, k) { return '<button type="button" data-' + attr + '="' + k + '">' + h + '</button>'; }).join(''); }
    var DONE = '<button class="ex-btn go" type="button" data-mm="done">다 됐어요</button>';
    function draw() {
      var p = G.p, x = G.list[G.n], h = '';
      G.lock = false; G.sel = null; G.at = 0;
      if (p.t === 'hunt') { G.left = x.ok.length; G.nums = shuffle(x.ok.concat(x.bad)); h = '<div class="mm-grid">' + btns(G.nums, 'hunt') + '</div>'; }
      if (p.t === 'two') { G.left = x.pairs.length; G.nums = shuffle([].concat.apply([], x.pairs)); h = '<div class="mm-grid four">' + btns(G.nums.map(face), 'two') + '</div>'; }
      if (p.t === 'pair') {
        G.left = x.length;
        h = '<div class="ko-pairs">' + [0, 1].map(function (side) {
          return '<div>' + shuffle(x.map(function (_, k) { return k; })).map(function (k) { return '<button type="button" data-pair="' + side + ':' + k + '">' + x[k][side] + '</button>'; }).join('') + '</div>';
        }).join('') + '</div>';
      }
      if (p.t === 'sort') h = word(x[0]) + '<div class="ko-bins">' + btns(p.bins, 'bin') + '</div>';
      if (p.t === 'order') { G.nums = shuffle(x); h = '<div class="mm-order">' + btns(G.nums.map(function (o) { return o[1] + '<i></i>'; }), 'ord') + '</div>'; }
      if (p.t === 'make') { G.cnt = p.units.map(function () { return 0; }); h = '<div class="mm-goal">' + x + '</div><div id="mmPad"></div>'; }
      if (p.t === 'clock') { G.min = 0; h = '<div class="mm-goal">' + x[0] + '시' + (x[1] ? ' ' + x[1] + '분' : '') + '</div><div class="mm-clock"><div id="mmClock"></div><div class="mm-turn"><button type="button" data-turn="60">1시간 ▶</button><button type="button" data-turn="-60">◀ 1시간</button><button type="button" data-turn="' + p.step + '">' + p.step + '분 ▶</button><button type="button" data-turn="-' + p.step + '">◀ ' + p.step + '분</button>' + DONE + '</div></div>'; }
      if (p.t === 'share') { G.pl = []; for (var k = 0; k < x[0]; k++) G.pl.push(0); h = '<div id="mmShare"></div>'; }
      if (p.t === 'frac') { G.on = {}; var cells = []; for (var c = 0; c < x[1]; c++) cells.push(''); h = '<div class="mm-goal">' + KIT.fr(x[0], x[1]) + '</div><div class="mm-bar">' + btns(cells, 'cell') + '</div>' + DONE; }
      show(head(NAME[p.t]) + (G.list.length > 1 ? dots(G.list.length, G.n) : '') + '<div class="ex-stagebox concept ko-game mm-game">' + guide('', p.ask) + h + '<div class="ex-hint" id="mmHint"></div></div>');
      if (p.t === 'make') pad(); if (p.t === 'clock') tick(); if (p.t === 'share') plates();
    }
    function good(h, exp) { G.lock = true; ctx.fx('ok'); buddy('right'); hint(h + (exp ? ' <b data-mute>' + exp + '</b>' : '')); later(function () { G.n++; if (G.n < G.list.length) draw(); else check(); }, exp ? 2600 : 1900); }
    function nope(b, h) { shake(b); hint('💡 ' + h); }
    function got(b) { b.classList.remove('sel'); b.classList.add('got'); b.disabled = true; }
    function hunt(b, k) {
      if (G.list[0].ok.indexOf(G.nums[k]) < 0) return nope(b, G.p.no);
      got(b); if (--G.left) { ctx.fx('ok'); hint('맞아요!'); } else good('모두 찾았어요!');
    }
    function choose(b, k, ok, no, end) {          /* 두 장 고르기: 첫 장은 표시, 둘째 장에서 견줌 */
      var s = G.sel;
      if (!s) { G.sel = { b: b, k: k }; b.classList.add('sel'); ctx.fx('put'); return; }
      G.sel = null; s.b.classList.remove('sel');
      if (s.b === b) return;
      if (!ok(s.k, k)) return nope(b, no);
      got(s.b); got(b); if (--G.left) { ctx.fx('ok'); hint('맞아요!'); } else good(end);
    }
    function two(b, k) { choose(b, k, function (x, y) { return sums(G.nums[x], G.nums[y], G.list[0].goal); }, G.p.no, '모두 짝을 찾았어요!'); }
    function pair(b, v) {
      if (G.sel && G.sel.k !== v && G.sel.k.charAt(0) === v.charAt(0)) { G.sel.b.classList.remove('sel'); G.sel = null; }      /* 같은 쪽을 다시 고르면 바꿈 */
      choose(b, v, function (x, y) { return x.slice(2) === y.slice(2); }, '다시 셈해 보고 다른 짝을 찾아봐요.', '모두 짝을 찾았어요!');
    }
    function bin(b, k) { if (k !== G.list[G.n][1]) return nope(b, G.p.no); b.classList.add('got'); good('맞아요!'); }
    function ord(b, k) {
      var x = G.list[0];
      if (G.nums[k] !== x[G.at]) return nope(b, G.p.no);
      got(b); b.querySelector('i').textContent = ++G.at; if (G.at < x.length) { ctx.fx('put'); hint(''); } else good('차례대로 잘했어요!');
    }
    function total() { return G.p.units.reduce(function (s, u, k) { return s + u * G.cnt[k]; }, 0); }
    function pad() {
      var u = G.p.units, c = G.cnt, art = u.length === 2 ? A.blocks(0, c[0], c[1]) : u.length === 3 ? A.blocks(c[0], c[1], c[2]) : '';
      $('#mmPad').innerHTML = (art ? '<div class="mm-still">' + (total() ? KIT.board(art) : KIT.board('<span class="mm-empty">아직 비어 있어요</span>')) + '</div>' : '') +
        '<div class="mm-units">' + u.map(function (v, k) { return '<div><button type="button" data-add="' + k + '">+ ' + v + '</button><span>' + c[k] + '개</span><button type="button" class="less" data-less="' + k + '"' + (c[k] ? '' : ' disabled') + '>−</button></div>'; }).join('') + '</div><div class="mm-now">지금은 <b>' + total() + '</b></div>';
    }
    function add(k, by) {
      if (G.cnt[k] + by > 9) return hint('💡 한 자리에는 9개까지만 넣을 수 있어요.');
      G.cnt[k] += by; ctx.fx('put'); pad();
      var x = G.list[G.n], t = total();
      hint(t > x ? '💡 너무 커졌어요. 빼기 단추로 줄여 봐요.' : '');
      if (t === x) good('똑같은 수를 만들었어요!');
    }
    function tick() { $('#mmClock').innerHTML = KIT.clock(Math.floor(G.min / 60) || 12, G.min % 60, 200); }
    function turn(v) { G.min = (G.min + v + 720) % 720; ctx.fx('tick'); hint(''); tick(); }
    function plates() {
      var x = G.list[G.n], used = G.pl.reduce(function (a, b) { return a + b; }, 0), left = x[0] * x[1] - used;
      function pics(n) { return n ? KIT.board(A.items('candy', n, 0, n > 4 && left !== n ? 3 : 10)) : ''; }
      $('#mmShare').innerHTML = '<div class="mm-pool mm-still"><small>남은 사탕 ' + left + '개</small>' + pics(left) + '</div><div class="mm-plates mm-still">' + G.pl.map(function (n, k) { return '<button type="button" data-plate="' + k + '">' + pics(n) + '<small>' + n + '개</small></button>'; }).join('') + '</div><button class="ex-btn" type="button" data-mm="reset"' + (used ? '' : ' disabled') + '>다시 담기</button>';
      return left;
    }
    function plate(k) {
      G.pl[k]++; ctx.fx('put'); hint('');
      if (plates()) return;
      var x = G.list[G.n];
      if (G.pl.every(function (n) { return n === x[1]; })) return good('똑같이 나누었어요!', x[0] * x[1] + ' ÷ ' + x[0] + ' = ' + x[1]);
      G.full = true; ctx.fx('miss'); hint('💡 접시마다 수가 달라요. 다시 담아 봐요.');
    }
    function done(b) {
      var x = G.list[G.n];
      if (G.p.t === 'clock') return G.min === (x[0] % 12) * 60 + x[1] ? good('시각을 딱 맞췄어요!') : nope(b, '짧은바늘과 긴바늘을 하나씩 다시 살펴봐요.');
      return Object.keys(G.on).length === x[0] ? good('분수만큼 색칠했어요!') : nope(b, '위의 수만큼만 색칠해요.');
    }

    /* ---------- ③ 짧은 확인 ---------- */
    function check() { Q = { list: makeCheck(M, ctx.load('mm_miss', {}), R), n: 0, first: 0 }; ask(); }
    function ask() {
      var it = Q.list[Q.n], q = it.q; Q.tries = 0; Q.lock = false; Q.val = '';
      if (q.c) Q.c = shuffle(q.c.map(function (h, n) { return { h: h, ok: !n }; }));
      show(head('짧은 확인') + dots(Q.list.length, Q.n) + '<div class="ex-stagebox quiz mm-quiz"><div class="mm-l">' + (it.old ? '<span class="en-old">지난번에 헷갈린 것이에요</span>' : '') + '<div class="ex-qt">' + q.ask + '</div>' + (q.show ? word(q.show) : '') + '<div class="ex-hint" id="mmHint"></div></div><div class="mm-r" id="mmR">' +
        (q.c ? '<div class="ex-ops mm-ops">' + Q.c.map(function (o, n) { return '<button class="ex-op" type="button" data-c="' + n + '">' + o.h + '</button>'; }).join('') + '</div>' :
          '<div class="mm-ans"><b id="mmIn" class="empty">?</b>' + (q.u ? '<span>' + q.u + '</span>' : '') + '</div><div class="mm-pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join('') + '<button type="button" class="del" data-k="del">지움</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">확인</button></div>') + '</div></div>');
    }
    function type(k) {
      if (!Q || Q.lock || Q.list[Q.n].q.c) return;
      if (k === 'ok') return Q.val === '' ? null : reply(null, +Q.val === Q.list[Q.n].q.a);
      Q.val = k === 'del' ? Q.val.slice(0, -1) : Q.val.length < 7 ? (Q.val === '0' ? '' : Q.val) + k : Q.val;
      var e = $('#mmIn'); e.textContent = Q.val || '?'; e.className = Q.val ? '' : 'empty'; ctx.fx('key');
    }
    function reply(b, ok) {
      if (Q.lock) return;
      var it = Q.list[Q.n], q = it.q, r = ctx.load('mm_miss', {});
      if (!ok) {
        ctx.fx('no'); buddy('wrong'); Q.tries++;
        if (b) { b.disabled = true; b.classList.add('wrong'); }
        if (!r[it.k]) { r[it.k] = 1; ctx.save('mm_miss', r); }
        if (Q.tries < 2) { hint('💡 ' + q.hint); if (!q.c) { Q.val = ''; var e = $('#mmIn'); e.textContent = '?'; e.className = 'empty'; } return; }
      } else {
        ctx.fx('ok'); buddy('right');
        if (!Q.tries) { Q.first++; if (r[it.k]) { delete r[it.k]; ctx.save('mm_miss', r); } }
      }
      Q.lock = true; hint('');
      $('#mmR').innerHTML = '<div class="mm-done' + (ok ? ' ok' : '') + '"><div class="mm-right" data-mute>' + (q.c ? q.c[0] : q.a + (q.u ? ' ' + q.u : '')) + '</div>' + (q.exp ? '<p data-mute>' + q.exp + '</p>' : '') +
        '<div class="ex-hint">' + (ok ? '맞아요! ' : '괜찮아요. 같이 볼까요? ') + q.why + '</div><button class="ex-btn go" type="button" data-mm="nextq">다음 ▶</button></div>';
      var nb = $('[data-mm=nextq]'); nb.focus(); try { nb.scrollIntoView({ block: 'nearest' }); } catch (e2) {}
    }

    /* ---------- ④ 별 ---------- */
    function result() {
      var n = Q.list.length, stars = Q.first === n ? 3 : Q.first * 2 >= n ? 2 : 1, r = prog(), gain = Math.max(0, stars - (r.best[M.id] || 0));
      if (gain) { r.best[M.id] = stars; ctx.save('mm_prog', r); }
      if (ctx.log) ctx.log('수학 임무 · ' + M.name, stars, 'study');
      if (gain) ctx.addStars('study', gain);
      Q = null;
      show(head('임무 끝!') + '<div class="ex-stagebox result">' + guide('happy', '임무 완료! 오늘 배운 것을 <b>집에서도</b> 찾아볼까요?') +
        '<div class="ko-write"><b>🏠 집에서 해 보기</b>' + M.home + '</div>' +
        '<div class="en-stars">' + [1, 2, 3].map(function (k) { return '<i class="' + (k <= stars ? 'on' : '') + '" style="animation-delay:' + k * .25 + 's"></i>'; }).join('') + '</div>' + (gain ? '<p class="ex-gain">공부 별 ' + gain + '개를 받았어요</p>' : '') +
        '<div class="ex-row"><button class="ex-btn" type="button" data-mm="again">다시 하기</button>' + '<button class="ex-btn go" type="button" data-mm="home">마을로 ▶</button></div></div>');
    }

    function click(e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var d = b.dataset, a = d.mm;
      if (d.k) return type(d.k);
      if (d.c != null) return reply(b, Q.c[+d.c].ok);
      if (a === 'home') return home();
      if (a === 'prev') { i--; return card(); }
      if (a === 'next') { i++; return i < M.learn.length ? card() : play(); }
      if (a === 'nextq') { Q.n++; return Q.n < Q.list.length ? ask() : result(); }
      if (a === 'again') return start(M.id);
      if (!G || G.lock) return;
      if (d.hunt) return hunt(b, +d.hunt);
      if (d.two) return two(b, +d.two);
      if (d.pair) return pair(b, d.pair);
      if (d.bin) return bin(b, +d.bin);
      if (d.ord) return ord(b, +d.ord);
      if (d.add) return add(+d.add, 1);
      if (d.less) return add(+d.less, -1);
      if (d.turn) return turn(+d.turn);
      if (d.plate) return G.full ? hint('💡 [다시 담기]를 눌러 처음부터 나누어 봐요.') : plate(+d.plate);
      if (d.cell) { if (G.on[d.cell]) delete G.on[d.cell]; else G.on[d.cell] = 1; b.classList.toggle('fill'); ctx.fx('put'); return; }
      if (a === 'reset') { G.full = false; G.pl = G.pl.map(function () { return 0; }); hint(''); return plates(); }
      if (a === 'done') return done(b);
    }
    function key(e) {
      if (!Q || Q.lock || Q.list[Q.n].q.c || e.ctrlKey || e.altKey || e.metaKey) return;
      if (/^[0-9]$/.test(e.key)) type(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); type('del'); }
      else if (e.key === 'Enter') { e.preventDefault(); type('ok'); }
    }

    room();
    return function () { clear(); leave(); };
  }
  return { mount: mount, _t: { makeCheck: makeCheck, sums: sums } };
})();
