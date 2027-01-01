/* 수학공부의 문제 풀이 칠판(2027-01-01 다시 씀). 첫 화면 · 단원 화면은 mhub.js, 기록과 규칙은 mprog.js.
   MathRoom.mount(host, ctx, 할 일, 끝나면(어디로)) → 정리 함수. 할 일:
     {t:'stage', b:'3-1', n:5}  그림 설명 → 같이 풀기 → 연습 → 생각 → 별
     {t:'boss', b:'3-1', u:0}   단원 대장전(힌트 없이 한 번에, 80점이면 통과)
     {t:'review'}               다시 풀 문제 · {t:'drill', b:'3-1'} 셈 연습 20문제
   문제 모양은 mkit.js(MU). 답 쓰는 칸은 Ans(진단 mdiag.js 도 같이 씀). */
window.MathRoom = (function () {
  var A = window.MathArt;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* 문제 만들 때 쓰는 도구 */
  function makeR(name) {
    var r = Math.random, last = name.charCodeAt(name.length - 1) - 0xAC00, batchim = last >= 0 && last <= 11171 && last % 28;
    return {
      rnd: r,
      ri: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(r() * arr.length)]; },
      shuffle: function (arr) { arr = arr.slice(); for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; },
      name: name,
      nameI: name + (batchim ? '이' : ''),           // 유진이 · 민서
      nameIs: name + (batchim ? '이는' : '는'),      // 유진이는 · 민서는
      art: A
    };
  }
  /* 한 단계의 문제 목록: 연습 np 개, 생각 nt 개. 같은 문제가 겹치지 않게. p.gi = 틀 번호 */
  function buildQuiz(st, R) {
    var list = [];
    function fill(gens, n, kind) {
      var seen = {}, tries = 0, order = [];
      while (order.length < n && tries++ < n * 30) {
        var gi = order.length % gens.length;
        if (gens.length > 1 && tries > n) gi = R.ri(0, gens.length - 1);
        var p = gens[gi](R);
        if (!p) continue;
        var key = p.q + '|' + p.a;
        if (seen[key] && tries < n * 25) continue;
        seen[key] = 1; p.kind = kind; p.gi = gi; order.push(p);
      }
      for (var i = 0; i < order.length; i++) list.push(order[i]);
    }
    fill(st.practice, st.np, 'practice');
    fill(st.think, st.nt, 'think');
    return list;
  }

  function isPic(c) { return /<svg/.test(c); }
  /* ---------- 답 쓰는 칸: 수 · 소수 · 여러 칸 · 분수 · 대분수 · 보기 ---------- */
  function Ans(p) { this.p = p; this.v = p.type === 'multi' ? p.a.map(function () { return ''; }) : ['']; this.i = 0; }
  Ans.prototype = {
    html: function () {
      var p = this.p, me = this;
      if (p.type === 'choice') return '<div class="mx-choices' + (p.wide ? ' wide' : '') + '">' + p.choices.map(function (c, i) { return '<button class="mx-ch' + (isPic(c) ? ' pic' : '') + '" type="button" data-ch="' + i + '">' + c + '</button>'; }).join('') + '</div>';
      return '<div class="mx-ansrow" id="mxAns">' + me.cells() + '</div>' + this.pad();
    },
    pad: function () {
      var d = this.p.dec, k = [1, 2, 3, 4, 5, 6, 7, 8, 9].concat(d ? ['.', 0, 'del', 'ok'] : ['del', 0, 'ok']);
      return '<div class="mx-pad' + (d ? ' dec' : '') + '">' + k.map(function (x) { return '<button class="mx-key' + (x === 'del' ? ' del' : x === 'ok' ? ' ok' : '') + '" type="button" data-k="' + x + '">' + (x === 'del' ? '지우기' : x === 'ok' ? '확인' : x === '.' ? '·' : x) + '</button>'; }).join('') + '</div>';
    },
    cells: function () {
      var p = this.p, me = this, many = this.v.length > 1;
      function cell(i) { var v = me.v[i]; return '<button type="button" class="mx-input' + (v === '' ? ' empty' : '') + (many && i === me.i ? ' on' : '') + (many ? ' sm' : '') + (v.length > 7 ? ' long' : '') + '" data-cell="' + i + '" data-mute>' + (v === '' ? '?' : v) + '</button>'; }
      if (!many) return cell(0) + (p.unit ? '<span class="mx-unit-l">' + esc(p.unit) + '</span>' : '');
      if (p.shape) { var k = this.v.length - 1; return (k > 1 ? cell(0) : '') + '<span class="mx-frin">' + cell(k - 1) + '<i></i>' + cell(k) + '</span>' + (p.unit ? '<span class="mx-unit-l">' + esc(p.unit) + '</span>' : ''); }
      return p.f.map(function (f, i) { var l = f ? '<span class="mx-unit-l">' + esc(f) + '</span>' : ''; return '<span class="mx-cellbox">' + (/^(몫|나머지|약)/.test(f) ? l + cell(i) : cell(i) + l) + '</span>'; }).join('');
    },
    draw: function (root, cls) { var e = root.querySelector('#mxAns'); if (e) { e.innerHTML = this.cells(); e.className = 'mx-ansrow' + (cls ? ' ' + cls : ''); } },
    /* 누른 글쇠 → 다 썼으면 true */
    press: function (k, root) {
      var v = this.v[this.i], j;
      if (k === 'ok') {
        for (j = 0; j < this.v.length; j++) if (this.v[j] === '') { if (this.v.length > 1) { this.i = j; this.draw(root); } return false; }
        return true;
      }
      if (k === 'del') { if (v === '' && this.i) this.i--; else this.v[this.i] = v.slice(0, -1); }
      else if (k === '.') { if (!this.p.dec || v.indexOf('.') >= 0) return false; this.v[this.i] = (v || '0') + '.'; }
      else if (v.length < 12) this.v[this.i] = (v === '0' ? '' : v) + k;
      this.draw(root); return false;
    },
    at: function (i, root) { this.i = i; this.draw(root); },
    clear: function (root) { this.v = this.v.map(function () { return ''; }); this.i = 0; this.draw(root); },
    fill: function (root) { this.v = [].concat(this.p.a).map(String); this.i = -1; this.draw(root, 'right'); },
    value: function () { return this.p.type === 'multi' ? this.v : this.v[0]; }
  };
  /* 문제 글: 식만 있는 짧은 문제는 크게 */
  function ask(p) { var t = p.q.split('<br>')[0].replace(/<span class="mx-vo">.*?<\/span>/g, '').replace(/<[^>]*>/g, ''); return '<div class="mx-qt' + (t.length < 16 && /[+−×÷=○]/.test(t) ? ' big' : '') + '">' + p.q + '</div>'; }
  function keyOf(e) { return /^[0-9]$/.test(e.key) ? e.key : e.key === '.' ? '.' : e.key === 'Backspace' ? 'del' : e.key === 'Enter' ? 'ok' : ''; }

  var PRAISE = ['맞았어요!', '정답이에요!', '최고예요!', '잘했어요!', '멋져요!', '대단해요!'];
  var CHEER = ['다시 생각해 봐요', '아깝다! 한 번 더', '천천히 다시 봐요'];
  function some(l) { return l[Math.floor(Math.random() * l.length)]; }
  function secs(s) { return s >= 60 ? Math.floor(s / 60) + '분 ' + s % 60 + '초' : s + '초'; }

  function mount(host, ctx, job, done) {
    var P = window.MathProg, U = window.MU, V = window.MathVillage, B = P.book(job.b), offs = [], timers = [], S = null, Q = null, R = makeR(ctx.name), over = false;
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function pet(k) { if (ctx.buddy) ctx.buddy(k); }
    host.innerHTML = '<div class="mx board"><div class="mx-body at-stage" id="mxBody"></div></div>';
    var body = host.querySelector('#mxBody');
    function $(s) { return body.querySelector(s); }
    function focus(s) { var b = $(s); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }
    function leave(to) { clearTimers(); done(to || {}); }

    function head(name, sub, right) {
      return '<div class="mx-top"><div class="mx-where"><b>' + name + '</b><span>' + sub + '</span></div>' + (right || '') + '<button class="mx-x" type="button" data-act="out">' + (over ? '돌아가기' : '그만하기') + '</button></div>';
    }
    function top(right) {
      if (S) return head(S.n + '단계', esc(B.name) + ' · ' + esc(S.u.name) + ' · ' + esc(S.st.title), right);
      if (job.t === 'boss') return head('단원 대장전', esc(B.name) + ' · ' + esc(B.units[job.u].name), right);
      if (job.t === 'drill') return head('셈 연습', esc((P.DRILL[job.b] || P.DRILL['2-2'])[0]), right);
      return head('다시 풀기', '지난번에 헷갈린 문제', right);
    }

    /* ---------- ① 그림 설명 ---------- */
    function stage(n) {
      var u = P.unitOf(B, n), r = ctx.load(B.key, null) || { best: {} }; r.last = n; ctx.save(B.key, r);
      over = false; Q = null; S = { n: n, u: u, st: P.stage(B, n), si: 0 }; S.slides = S.st.concept(R) || [];
      if (S.slides.length) concept(); else startQuiz();
    }
    function concept() {
      var sl = S.slides[S.si], last = S.si === S.slides.length - 1;
      body.innerHTML = top('<div class="mx-phase c">① 그림으로 알아봐요</div>') +
        '<div class="mx-stagebox concept"><div class="mx-guide">' + A.squirrel(S.si === 0 ? 'happy' : '') + '<div class="mx-bubble">' + sl.say + '</div></div><div class="mx-art">' + (sl.art || '') + '</div>' +
        '<div class="mx-cnav"><span class="mx-dots">' + S.slides.map(function (_, i) { return '<i class="' + (i === S.si ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        (S.si ? '<button class="mx-btn" type="button" data-act="prev">◀ 앞으로</button>' : '') + '<button class="mx-btn go" type="button" data-act="' + (last ? 'toquiz' : 'next') + '">' + (last ? '문제 풀기 ▶' : '다음 ▶') + '</button></div></div>';
      focus('.mx-btn.go');
    }

    /* ---------- 문제 ---------- */
    function start(list) { over = false; Q = { list: list, i: 0, first: 0, t0: Date.now() }; question(); }
    function startQuiz() {
      var l = buildQuiz(S.st, R); l.forEach(function (p) { P.tag(p, B, S.n, p.kind === 'think' ? 't' : 'p', p.gi); });
      if (!S.st.mix) { var w = P.make(S.st.practice[0], R); if (w) { w.kind = 'with'; l.unshift(w); } }     /* 같이 풀기: 도움말을 펼친 채 한 문제, 점수는 안 셈 */
      start(l);
    }
    function cur() { return Q.list[Q.i]; }
    function counted() { return Q.list.filter(function (p) { return p.kind !== 'with'; }); }
    function phase() {
      var p = cur();
      if (job.t === 'boss') return '<div class="mx-phase b">대장의 힘 ' + Q.list.filter(function (x) { return x.res !== 1; }).length + '</div>';
      if (job.t !== 'stage') return '<div class="mx-phase p">' + (Q.i + 1) + ' / ' + Q.list.length + '</div>';
      if (p.kind === 'with') return '<div class="mx-phase c">② 같이 풀어요</div>';
      var same = Q.list.filter(function (x) { return x.kind === p.kind; });
      return '<div class="mx-phase ' + (p.kind === 'think' ? 't">④ 생각 ' : 'p">③ 연습 ') + (same.indexOf(p) + 1) + ' / ' + same.length + '</div>';
    }
    function dots() { return '<div class="mx-qdots">' + Q.list.map(function (p, i) { return p.kind === 'with' ? '' : '<i class="' + p.kind + (i === Q.i ? ' now' : '') + (p.res === 1 ? ' ok' : p.res === 2 ? ' half' : p.res === 0 ? ' no' : '') + '"></i>'; }).join('') + '</div>'; }
    function question() {
      var p = cur(), prev = Q.list[Q.i - 1], w = p.kind === 'with', say = w ? '도움말을 보면서 같이 풀어 봐요.' : job.t === 'boss' ? (Q.i ? '자, 다음 문제다!' : '내 문제를 풀 수 있을까? 힌트는 없다!') : p.from ? '다시 만난 문제예요. 이번에는 할 수 있어요!' : p.kind === 'think' ? (prev && prev.kind === 'think' ? '잘 읽고 생각해 봐요' : '이제 생각 문제예요. 천천히!') : prev && prev.kind === 'with' ? '이제 혼자 풀어 볼까요?' : '풀어 볼까요?';
      Q.ans = new Ans(p); Q.tries = 0; Q.lock = false; Q.shown = false;
      body.innerHTML = top(phase()) + dots() + '<div class="mx-stagebox quiz ' + (job.t === 'drill' ? 'drill ' : '') + p.kind + '"><div class="mx-qcol">' +
        (job.t === 'drill' ? '' : '<div class="mx-guide small">' + (job.t === 'boss' ? V.boss(B.i, job.u) : A.squirrel(p.kind === 'think' ? 'think' : '')) + '<div class="mx-bubble" id="mxSay">' + say + '</div></div>') +
        '<div class="mx-q" id="mxQ">' + (p.from ? '<div class="mx-from">' + esc(p.from) + '</div>' : '') + (p.vis ? '<div class="mx-vis">' + p.vis + '</div>' : '') + ask(p) + '<div class="mx-hint" id="mxHint"' + (w && p.hint ? '>💡 ' + p.hint : ' hidden>') + '</div></div></div>' +
        '<div class="mx-acol">' + Q.ans.html() + '<div class="mx-after" id="mxAfter"></div></div></div>';
    }
    function guide(mood, say) { var g = $('.mx-guide'); if (!g) return; var o = g.querySelector('.dt'); if (o) o.outerHTML = A.squirrel(mood); var s = $('#mxSay'); if (s) s.innerHTML = say; }
    function solve(p) { return '<div class="mx-show"><div>' + (p.type === 'choice' && isPic(p.choices[p.a]) ? '답은 <b>초록 칸</b>이에요' : '답: <b>' + U.ansText(p) + '</b>') + '</div>' + (p.exp ? '<div class="mx-exp">' + p.exp + '</div>' : '') + '<button class="mx-btn go" type="button" data-act="nextq">다음 ▶</button></div>'; }
    function reveal(p, ok) {
      Q.shown = true; $('#mxAfter').innerHTML = solve(p); var cs = $('.mx-choices'); if (cs && cs.querySelector('.pic')) cs.classList.add('done');
      var pad = $('.mx-pad'); if (pad) pad.style.display = 'none';
      if (p.type === 'choice') { var rb = $('[data-ch="' + p.a + '"]'); if (rb) rb.classList.add('right'); } else if (!ok) Q.ans.fill(body);
      var nb = $('#mxAfter .mx-btn'); nb.focus(); try { nb.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
    function answer(val) {
      var p = cur(), q = $('#mxQ'), one = job.t === 'boss' || job.t === 'drill', w = p.kind === 'with';
      if (Q.lock || Q.shown) return;
      if (U.ok(p, val)) {
        Q.lock = true; p.res = Q.tries ? 2 : 1;
        if (!w) { P.count(ctx); if (!Q.tries) Q.first++; }
        if (job.t === 'review') P.review(ctx, p.key, !Q.tries);
        ctx.fx('ok'); pet('right'); q.classList.add('right');
        if (p.type === 'choice') $('[data-ch="' + val + '"]').classList.add('right'); else Q.ans.draw(body, 'right');
        if (w) { guide('happy', '잘했어요! 풀이도 한번 볼까요?'); Q.lock = false; return reveal(p, true); }
        if (job.t === 'boss') { guide('', some(['으악, 맞았다!', '제법인데?', '힘이 빠진다!'])); var bm = $('.mx-guide .mv-boss'); if (bm) bm.classList.add('hit'); } else guide('happy', some(PRAISE));
        return later(next, job.t === 'drill' ? 260 : p.kind === 'think' ? 1100 : 850);
      }
      Q.tries++; ctx.fx('no'); pet('wrong');
      q.classList.remove('shake'); void q.offsetWidth; q.classList.add('shake');
      if (p.type === 'choice') { var wb = $('[data-ch="' + val + '"]'); wb.classList.add('wrong'); wb.disabled = true; }
      if (Q.tries === 1 && !w) { if (job.t === 'stage' || job.t === 'boss') P.miss(ctx, p.key); }
      if (Q.tries === 1 && !one) {
        guide('think', some(CHEER));
        if (p.hint) { var h = $('#mxHint'); h.innerHTML = '💡 ' + p.hint; h.hidden = false; }
        if (p.type !== 'choice') Q.ans.clear(body);
        return;
      }
      p.res = 0; if (!w) P.count(ctx);
      if (job.t === 'review') P.review(ctx, p.key, false);
      guide('', job.t === 'boss' ? '하하, 이건 어려웠지? 풀이를 잘 보렴!' : '괜찮아요. 같이 볼까요?');
      reveal(p, false);
    }
    function next() {
      Q.i++;
      if (Q.i < Q.list.length) return question();
      over = true;
      if (job.t === 'stage') stageEnd(); else if (job.t === 'boss') bossEnd(); else if (job.t === 'drill') drillEnd(); else reviewEnd();
    }
    function press(k) {
      if (!Q || over || Q.lock || Q.shown || cur().type === 'choice') return;
      if (Q.ans.press(k, body)) return answer(Q.ans.value());
      if (job.t === 'drill' && U.ok(cur(), Q.ans.value()) && !/\.$/.test(Q.ans.v[0])) answer(Q.ans.value());        /* 셈 연습은 맞으면 바로 넘어감 */
    }

    /* ---------- 끝 ---------- */
    function stars(n) { return '<div class="mx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '" style="animation-delay:' + i * .25 + 's"></i>'; }).join('') + '</div>'; }
    function gainHTML(g) { return g ? '<p class="mx-gain"><i class="pg-star study"></i>공부 별 ' + g + '개를 받았어요</p>' : ''; }
    function btn(act, t, go) { return '<button class="mx-btn' + (go ? ' go' : '') + '" type="button" data-act="' + act + '">' + t + '</button>'; }
    function end(art, say, mid, btns) {
      body.innerHTML = top('') + '<div class="mx-stagebox result"><div class="mx-guide">' + art + '<div class="mx-bubble">' + say + '</div></div>' + mid + '<div class="mx-go-row">' + btns + '</div></div>';
      focus('.mx-btn.go');
    }
    function stageEnd() {
      var all = counted(), rate = Q.first / all.length, st = rate >= .9 ? 3 : rate >= .7 ? 2 : 1, r = ctx.load(B.key, null) || { best: {} }, old = r.best[S.n] || 0, gain = Math.max(0, st - old), before = P.unit(ctx, B, S.u.i).grow;
      if (gain) { r.best[S.n] = st; ctx.save(B.key, r); }
      if (st > 1) { var w = ctx.load('mx_weak', null), k = B.id + ':' + S.u.i; if (w && w.w[k]) { w.w[k] = w.w[k].filter(function (n) { return n !== S.n; }); ctx.save('mx_weak', w); } }
      var pr = R.ri(0, S.st.practice.length - 1); P.plan(ctx, B.id + ':' + S.n + ':p:' + pr);
      P.did(ctx, 'stage');
      if (ctx.log) ctx.log(B.name + ' ' + S.n + '단계 · ' + S.st.title + ' — ' + Q.first + '/' + all.length + ' 맞힘', st, 'study');
      if (gain) ctx.addStars('study', gain);
      var x = P.unit(ctx, B, S.u.i), miss = all.filter(function (p) { return p.res !== 1; }).length, nx = S.n + 1 < S.u.from + S.u.n;
      end(A.squirrel('happy'), st === 3 ? '완벽해요! 정말 잘했어요!' : st === 2 ? '아주 잘했어요!' : '끝까지 했어요! 한 번 더 하면 별이 늘어요.',
        stars(st) + '<p class="mx-score">한 번에 맞힌 문제 <b>' + Q.first + '</b> / ' + all.length + '</p>' + gainHTML(gain) +
        '<div class="mx-grow">' + V.building(S.u.i, x.grow, x.pass, B.i, x.grow > before) + '<p>' + (x.grow > before ? V.NAME[S.u.i % 7] + ' 짓기가 한 칸 올라갔어요!' : old ? '이 단원의 건물은 ' + x.grow + '칸까지 지었어요.' : '재료를 모았어요. 조금만 더 하면 건물이 자라요!') + (miss ? '<br><small>틀린 문제 ' + miss + '개는 [다시 풀기]에 담아 두었어요.</small>' : '') + '</p></div>',
        btn('again', '다시 하기') + btn('out', '마을로') + (nx ? btn('nextst', '다음 단계 ▶', 1) : btn('boss', '대장전 하러 가기 ▶', 1)));
    }
    function bossEnd() {
      var n = Q.list.length, sc = Math.round(Q.first / n * 100), id = B.id + ':' + job.u, old = P.unitBest(ctx, B, job.u), win = sc >= P.PASS, first = win && old < P.PASS, weak = [], w = ctx.load('mx_weak', null) || { w: {} }, u = B.units[job.u];
      if (sc > old) P.put(ctx, 'mx_unit', id, sc);
      Q.list.forEach(function (p) { if (p.res !== 1 && weak.indexOf(p.n) < 0) weak.push(p.n); });
      weak.sort(function (a, b) { return a - b; });
      if (win) delete w.w[id];
      else weak.forEach(function (k) { var d = B.id + ':' + P.unitOf(B, k).i; w.w[d] = (w.w[d] || []).filter(function (z) { return z !== k; }).concat(k).sort(function (a, b) { return a - b; }); });
      ctx.save('mx_weak', w);
      if (ctx.log) ctx.log(B.name + ' · ' + u.name + ' 대장전 — ' + sc + '점', win ? 3 : 1, 'study');
      if (first) ctx.addStars('study', 3);
      if (P.cleared(ctx, B, true) && !P.best(ctx, 'mx_cert')[B.id]) P.put(ctx, 'mx_cert', B.id, P.dayNo());
      var nb = P.BOOKS[B.i + 1], open = first && nb && P.cleared(ctx, B);
      end(V.boss(B.i, job.u, win), win ? '졌다! 너 정말 대단하구나. 나도 마을에서 같이 살아도 될까?' : '오늘은 내가 이겼다! 약한 곳을 연습하고 다시 오렴. 기다릴게!',
        '<p class="mx-score"><b>' + Q.first + '</b> / ' + n + '문제 · <b>' + sc + '점</b>' + (win ? ' 통과!' : ' (80점이면 통과)') + '</p>' + gainHTML(first ? 3 : 0) +
        (win ? '<div class="mx-grow">' + V.building(u.i, 4, true, B.i, first) + '<p>' + V.NAME[u.i % 7] + U.jo(V.NAME[u.i % 7], '이').slice(-1) + ' 완성되고 깃발이 올라갔어요!' + (open ? '<br><b>' + nb.name + '</b>가 열렸어요!' : '') + '</p></div>' :
          '<p class="mx-note">이 단계만 다시 하면 돼요</p><div class="mx-weaks">' + weak.slice(0, 6).map(function (k) { return '<button class="mx-btn" type="button" data-weak="' + k + '">' + k + '단계 ' + esc(P.stage(B, k).title) + '</button>'; }).join('') + '</div>'),
        btn('again', '한 번 더 겨루기') + btn('out', win ? '마을로 ▶' : '돌아가기', win));
    }
    function reviewEnd() {
      P.did(ctx, 'rev');
      var n = Q.list.length, left = P.due(ctx).length;
      if (ctx.log) ctx.log('수학 다시 풀기 — ' + Q.first + '/' + n + ' 맞힘', Q.first === n ? 3 : 2, 'study');
      end(A.squirrel('happy'), Q.first === n ? '헷갈리던 문제를 모두 이겼어요!' : '잘했어요! 틀린 것은 내일 다시 만나요.', '<p class="mx-score">한 번에 맞힌 문제 <b>' + Q.first + '</b> / ' + n + '</p><p class="mx-note">맞힌 문제는 며칠 뒤에 잊지 않았는지 다시 물어볼게요.</p>', (left ? btn('again', '더 풀기 (' + left + ')') : '') + btn('out', '마을로 ▶', 1));
    }
    function drillEnd() {
      var s = Math.max(1, Math.round((Date.now() - Q.t0) / 1000)), old = P.best(ctx, 'mx_drill')[job.b] || 0, good = Q.first >= 18, sc = Math.max(1, 1000 - s), rec = good && sc > old;
      if (rec) P.put(ctx, 'mx_drill', job.b, sc);
      P.did(ctx, 'drill');
      if (ctx.log) ctx.log('수학 셈 연습 — ' + Q.first + '/20, ' + secs(s), good ? 3 : 2, 'study');
      end(A.squirrel('happy'), rec ? (old ? '와! 내 기록을 깼어요!' : '첫 기록을 세웠어요!') : good ? '아주 정확해요! 기록까지 조금만 더!' : '잘했어요! 빠르기보다 정확하게 하는 것이 먼저예요.',
        '<p class="mx-score">맞힌 문제 <b>' + Q.first + '</b> / 20 · 걸린 시간 <b>' + secs(s) + '</b></p><p class="mx-note">' + (old ? '지난 최고 기록 ' + secs(1000 - old) : '18개 넘게 맞히면 기록이 남아요') + '</p>', btn('again', '한 번 더') + btn('out', '마을로 ▶', 1));
    }

    function begin() {
      if (job.t === 'stage') return stage(job.n);
      S = null;
      if (job.t === 'boss') return start(P.bossQuiz(B, job.u, R));
      if (job.t === 'drill') return start(P.drillQuiz(job.b, R));
      var l = P.reviewQuiz(ctx, R); if (l.length) start(l); else leave();
    }
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-act],[data-k],[data-ch],[data-cell],[data-weak]');
      if (!b || b.disabled) return;
      var d = b.dataset, a = d.act;
      if (d.k) { ctx.fx('key'); return press(d.k); }
      if (d.ch != null) return answer(d.ch);
      if (d.cell) { if (Q && !Q.lock && !Q.shown && Q.ans.v.length > 1) Q.ans.at(+d.cell, body); return; }
      if (d.weak) { job = { t: 'stage', b: B.id, n: +d.weak }; return begin(); }
      if (a === 'out') return leave(S ? { unit: S.u.i } : job.t === 'boss' ? { unit: job.u } : {});
      if (a === 'next') { S.si++; return concept(); }
      if (a === 'prev') { S.si--; return concept(); }
      if (a === 'toquiz') return startQuiz();
      if (a === 'nextq') return next();
      if (a === 'again') return begin();
      if (a === 'nextst') { job = { t: 'stage', b: B.id, n: S.n + 1 }; return begin(); }
      if (a === 'boss') { job = { t: 'boss', b: B.id, u: S.u.i }; return begin(); }
    });
    on(document, 'keydown', function (e) {
      if (!Q || over || Q.shown || e.ctrlKey || e.altKey || e.metaKey) return;
      var k = keyOf(e); if (!k || cur().type === 'choice') return;
      e.preventDefault(); press(k);
    });
    begin();
    return function () { clearTimers(); offs.forEach(function (f) { f(); }); host.innerHTML = ''; };
  }
  return { mount: mount, Ans: Ans, keyOf: keyOf, ask: ask, secs: secs, esc: esc, _t: { makeR: makeR, buildQuiz: buildQuiz } };
})();
