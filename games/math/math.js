/* 수학공부 틀: 학년 고르기 → 단원 지도 → 단계(① 그림 설명 → ② 연습 → ③ 생각) → 결과(별 1~3).
   학년 내용은 window.MathGrades[학년] = { name, units:[{name, sem, stages:[{title, concept(R), practice:[gen], think:[gen], np, nt}]}] }.
   gen(R) → 문제 {q, a, type:'num'|'choice', choices, unit, vis, hint, exp}.  mount(host, ctx) → 정리 함수. */
window.MathRoom = (function () {
  var A = window.MathArt;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* 문제 만들 때 쓰는 도구 */
  function makeR(name) {
    var r = Math.random;
    var last = name.charCodeAt(name.length - 1) - 0xAC00, batchim = last >= 0 && last <= 11171 && last % 28;
    var R = {
      rnd: r,
      ri: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(r() * arr.length)]; },
      shuffle: function (arr) { arr = arr.slice(); for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; },
      name: name,
      nameI: name + (batchim ? '이' : ''),           // 유진이 · 민서
      nameIs: name + (batchim ? '이는' : '는'),      // 유진이는 · 민서는
      art: A
    };
    return R;
  }
  /* 한 단계의 문제 목록: 연습 np 개, 생각 nt 개. 같은 문제가 겹치지 않게. */
  function buildQuiz(st, R) {
    var list = [];
    function fill(gens, n, kind) {
      var seen = {}, tries = 0, order = [];
      while (order.length < n && tries++ < n * 30) {
        var g = gens[order.length % gens.length];
        if (gens.length > 1 && tries > n) g = R.pick(gens);
        var p = g(R);
        if (!p) continue;
        var key = p.q + '|' + p.a;
        if (seen[key] && tries < n * 25) continue;
        seen[key] = 1; p.kind = kind; order.push(p);
      }
      for (var i = 0; i < order.length; i++) list.push(order[i]);
    }
    fill(st.practice, st.np, 'practice');
    fill(st.think, st.nt, 'think');
    return list;
  }

  var PRAISE = ['맞았어요!', '정답이에요!', '최고예요!', '잘했어요!', '멋져요!', '대단해요!'];
  var CHEER = ['다시 생각해 봐요', '아깝다! 한 번 더', '천천히 다시 봐요'];

  function mount(host, ctx) {
    var G = window.MathGrades || {}, offs = [], timers = [];
    /* 책 = 학년 · 학기(2026-11-12 사용자 요청: 학기별로 나누고 학년 · 학기를 건너뛰며 공부). 단원의 sem 으로 나눔.
       단계 번호는 학기 안에서 1부터. 기록: 1학기 math_g학년(예전 칸 그대로 — 1~50단계 번호가 같음) · 2학기 math_g학년_2 */
    var BOOKS = [];
    for (var gk in G) {
      var bySem = {}, sems = [];
      G[gk].units.forEach(function (u) { var s = u.sem || 1; if (!bySem[s]) { bySem[s] = []; sems.push(s); } bySem[s].push(u); });
      sems.sort();
      for (var si = 0; si < sems.length; si++) BOOKS.push({ g: +gk, t: sems[si], name: G[gk].name + ' ' + sems[si] + '학기', short: sems[si] + '학기', units: bySem[sems[si]] });
    }
    var book = null;
    function setBook(g, t) {
      book = null;
      for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].g === g && BOOKS[i].t === t) book = BOOKS[i];
      if (!book) for (var j = 0; j < BOOKS.length; j++) if (BOOKS[j].g === g) { book = BOOKS[j]; break; }
      if (!book) book = BOOKS[0];
    }
    var pos = ctx.load('math_book', null);
    setBook(pos ? pos.g : ctx.load('math_grade', 2), pos ? pos.t : 1);
    function recKey(b) { return 'math_g' + b.g + (b.t > 1 ? '_' + b.t : ''); }
    var S = null, Q = null, R = makeR(ctx.name);
    var sound = ctx.load('math_sound', true), ac = null;

    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function later(fn, ms) { var t = setTimeout(function () { var i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function beep(ok) {
      if (!sound) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        var notes = ok ? [523, 659, 784] : [330, 262];
        for (var k = 0; k < notes.length; k++) {
          var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * 0.1;
          o.type = ok ? 'triangle' : 'sine'; o.frequency.value = notes[k];
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
          o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.22);
        }
      } catch (e) {}
    }

    /* 기록: math_g<학년> = { best: {단계번호: 별}, last } */
    function rec() { return ctx.load(recKey(book), { best: {}, last: 1 }); }
    function saveRec(r) { ctx.save(recKey(book), r); }
    function allStages() {
      var out = [], U = book.units;
      for (var u = 0; u < U.length; u++) for (var s = 0; s < U[u].stages.length; s++) out.push({ st: U[u].stages[s], unit: U[u], ui: u });
      return out;
    }
    function stageAt(n) { return allStages()[n - 1]; }
    function opened(r) { var n = 1; while (r.best[n]) n++; return n; }   // 깬 단계 다음까지 열림

    host.innerHTML = '<div class="mx board"><div class="mx-body" id="mxBody"></div><div class="mx-toast" id="mxToast" hidden></div></div>';
    var body = host.querySelector('#mxBody'), toastEl = host.querySelector('#mxToast'), toastT = null;
    function toast(m) { toastEl.textContent = m; toastEl.hidden = false; if (toastT) clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 1600); }

    /* ---------- 단원 지도 ---------- */
    function map(scrollTo) {
      clearTimers(); S = null; Q = null;
      var r = rec(), open = opened(r), U = book.units, n = 1, h = '';
      h += '<div class="mx-head"><h1>' + esc(book.name) + ' <em>수학</em></h1>' +
        '<div class="mx-grades">';
      var lastG = null;
      for (var bi = 0; bi < BOOKS.length; bi++) {
        var b = BOOKS[bi], br = ctx.load(recKey(b), { best: {} }), built = 0, done = 0;
        b.units.forEach(function (un) { un.stages.forEach(function (st) { if (st.practice) built++; }); });
        for (var sk in br.best) if (br.best[sk]) done++;
        if (b.g !== lastG) { h += (lastG != null ? '</span>' : '') + '<span class="mx-gg"><b>' + b.g + '학년</b>'; lastG = b.g; }
        h += '<button class="mx-gb' + (b === book ? ' on' : '') + '" type="button" data-book="' + b.g + '-' + b.t + '" title="' + esc(b.name) + '">' + esc(b.short) +
          '<i>' + (built ? done + '/' + built : '준비 중') + '</i></button>';
      }
      h += (lastG != null ? '</span>' : '') + '</div><button class="mx-snd" type="button" data-act="sound">' + (sound ? '🔔 소리 켬' : '🔕 소리 끔') + '</button></div><div class="mx-map" id="mxMap">';
      for (var u = 0; u < U.length; u++) {
        var unit = U[u];
        h += '<section class="mx-unit u' + (u % 6) + '"><div class="mx-unit-h"><b>' + esc(unit.name) + '</b><span>' + n + '~' + (n + unit.stages.length - 1) + '단계</span></div><div class="mx-stones">';
        for (var s = 0; s < unit.stages.length; s++, n++) {
          var st = unit.stages[s], ready = !!st.practice, stars = r.best[n] || 0, state = !ready ? 'soon' : stars ? 'done' : n === open ? 'open' : n < open ? 'done' : 'lock';
          h += '<button class="mx-stone ' + state + '" type="button" data-st="' + n + '" title="' + esc(st.title) + '"><b>' + n + '</b>' +
            '<span class="mx-st-t">' + esc(st.title) + '</span>' +
            '<span class="mx-st-s">' + (state === 'soon' ? '만드는 중' : state === 'lock' ? '🔒' : stars ? '★★★'.slice(0, stars) + '<i>' + '★★★'.slice(stars) + '</i>' : '시작!') + '</span></button>';
        }
        h += '</div></section>';
      }
      h += '</div>';
      body.className = 'mx-body at-map';
      body.innerHTML = h;
      var target = body.querySelector('.mx-stone[data-st="' + (scrollTo || open) + '"]');
      if (target) {
        var m = body.querySelector('#mxMap');
        m.scrollTop = Math.max(0, target.offsetTop - m.offsetTop - m.clientHeight / 3);
        if (!scrollTo) try { target.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    /* ---------- 단계 시작: 그림 설명 ---------- */
    function startStage(n) {
      var it = stageAt(n);
      if (!it || !it.st.practice) return;
      var r = rec(); r.last = n; saveRec(r);
      S = { n: n, st: it.st, unit: it.unit, slides: it.st.concept(R) || [], si: 0 };
      body.className = 'mx-body at-stage';
      if (!S.slides.length) return startQuiz();
      concept();
    }
    function stageHead(right) {
      return '<div class="mx-top"><div class="mx-where"><b>' + S.n + '단계</b><span>' + esc(book.name) + ' · ' + esc(S.unit.name) + ' · ' + esc(S.st.title) + '</span></div>' + (right || '') +
        '<button class="mx-x" type="button" data-act="map">지도</button></div>';
    }
    function concept() {
      var sl = S.slides[S.si], last = S.si === S.slides.length - 1;
      body.innerHTML = stageHead('<div class="mx-phase c">① 그림으로 알아봐요</div>') +
        '<div class="mx-stagebox concept"><div class="mx-guide">' + A.squirrel(S.si === 0 ? 'happy' : '') + '<div class="mx-bubble">' + sl.say + '</div></div>' +
        '<div class="mx-art">' + (sl.art || '') + '</div>' +
        '<div class="mx-cnav"><span class="mx-dots">' + S.slides.map(function (_, i) { return '<i class="' + (i === S.si ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        (S.si ? '<button class="mx-btn" type="button" data-act="prev">◀ 앞으로</button>' : '') +
        '<button class="mx-btn go" type="button" data-act="' + (last ? 'toquiz' : 'next') + '">' + (last ? '문제 풀기 ▶' : '다음 ▶') + '</button></div></div>';
      var b = body.querySelector('.mx-btn.go'); if (b) b.focus();
    }

    /* ---------- 문제 ---------- */
    function startQuiz() {
      Q = { list: buildQuiz(S.st, R), i: 0, input: '', tries: 0, first: 0, locked: false, wrongChoice: {}, hintOn: false, shown: false };
      question();
    }
    function cur() { return Q.list[Q.i]; }
    function phaseInfo() {
      var p = cur(), np = 0, nt = 0, ip = 0, it = 0;
      for (var i = 0; i < Q.list.length; i++) { if (Q.list[i].kind === 'practice') { np++; if (i <= Q.i) ip++; } else { nt++; if (i <= Q.i) it++; } }
      return p.kind === 'practice' ? '<div class="mx-phase p">② 연습 ' + ip + ' / ' + np + '</div>' : '<div class="mx-phase t">③ 생각 ' + it + ' / ' + nt + '</div>';
    }
    function dotsHTML() {
      var h = '<div class="mx-qdots">';
      for (var i = 0; i < Q.list.length; i++) {
        var p = Q.list[i];
        h += '<i class="' + p.kind + (i === Q.i ? ' now' : '') + (p.res === 1 ? ' ok' : p.res === 2 ? ' half' : p.res === 0 ? ' no' : '') + '"></i>';
      }
      return h + '</div>';
    }
    function question() {
      var p = cur(), firstThink = p.kind === 'think' && (Q.i === 0 || Q.list[Q.i - 1].kind === 'practice');
      Q.input = ''; Q.tries = 0; Q.locked = false; Q.wrongChoice = {}; Q.hintOn = false; Q.shown = false;
      var ans = p.type === 'choice' ? '<div class="mx-choices' + (p.wide ? ' wide' : '') + '">' + p.choices.map(function (c, i) {
        return '<button class="mx-ch" type="button" data-ch="' + i + '">' + c + '</button>';
      }).join('') + '</div>' :
        '<div class="mx-ansrow"><div class="mx-input empty" id="mxInput">?</div>' + (p.unit ? '<span class="mx-unit-l">' + esc(p.unit) + '</span>' : '') + '</div>' +
        '<div class="mx-pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<button class="mx-key" type="button" data-k="' + k + '">' + k + '</button>'; }).join('') +
        '<button class="mx-key del" type="button" data-k="del">지우기</button><button class="mx-key" type="button" data-k="0">0</button><button class="mx-key ok" type="button" data-k="ok">확인</button></div>';
      body.innerHTML = stageHead(phaseInfo()) + dotsHTML() +
        '<div class="mx-stagebox quiz ' + p.kind + '"><div class="mx-qcol">' +
        '<div class="mx-guide small">' + A.squirrel(p.kind === 'think' ? 'think' : '') + '<div class="mx-bubble" id="mxSay">' + (firstThink ? '이제 생각 문제예요. 천천히!' : p.kind === 'think' ? '잘 읽고 생각해 봐요' : '풀어 볼까요?') + '</div></div>' +
        '<div class="mx-q" id="mxQ">' + (p.vis ? '<div class="mx-vis">' + p.vis + '</div>' : '') + '<div class="mx-qt">' + p.q + '</div>' +
        '<div class="mx-hint" id="mxHint" hidden></div></div></div>' +
        '<div class="mx-acol">' + ans + '<div class="mx-after" id="mxAfter"></div></div></div>';
    }
    function setInput(v) {
      var el = body.querySelector('#mxInput'); if (!el) return;
      el.textContent = v === '' ? '?' : v; el.className = 'mx-input' + (v === '' ? ' empty' : '');
    }
    function guide(mood, say) {
      var g = body.querySelector('.mx-guide'); if (!g) return;
      var old = g.querySelector('.dt'); if (old) old.outerHTML = A.squirrel(mood);
      var s = body.querySelector('#mxSay'); if (s) s.innerHTML = say;
    }
    function answer(val) {
      var p = cur();
      if (Q.locked || Q.shown) return;
      var ok = p.type === 'choice' ? +val === p.a : val !== '' && +val === p.a;
      if (p.type !== 'choice' && val === '') return;
      if (ok) {
        Q.locked = true;
        p.res = Q.tries === 0 ? 1 : 2;
        if (Q.tries === 0) Q.first++;
        beep(true);
        if (ctx.buddy) ctx.buddy('right');
        guide('happy', PRAISE[Math.floor(Math.random() * PRAISE.length)]);
        var qel = body.querySelector('#mxQ'); if (qel) qel.classList.add('right');
        if (p.type === 'choice') { var b = body.querySelector('[data-ch="' + val + '"]'); if (b) b.classList.add('right'); }
        else { var inp = body.querySelector('#mxInput'); if (inp) inp.classList.add('right'); }
        later(nextQ, p.kind === 'think' ? 1100 : 850);
        return;
      }
      Q.tries++;
      beep(false);
      if (ctx.buddy) ctx.buddy('wrong');
      var q2 = body.querySelector('#mxQ'); if (q2) { q2.classList.remove('shake'); void q2.offsetWidth; q2.classList.add('shake'); }
      if (p.type === 'choice') { Q.wrongChoice[val] = 1; var wb = body.querySelector('[data-ch="' + val + '"]'); if (wb) { wb.classList.add('wrong'); wb.disabled = true; } }
      if (Q.tries === 1) {
        guide('think', CHEER[Math.floor(Math.random() * CHEER.length)]);
        if (p.hint) { var h = body.querySelector('#mxHint'); h.innerHTML = '💡 ' + p.hint; h.hidden = false; }
        Q.input = ''; setInput('');
        return;
      }
      /* 두 번 틀림 → 답과 풀이 */
      Q.shown = true; p.res = 0;
      guide('', '괜찮아요. 같이 볼까요?');
      var ansText = p.type === 'choice' ? p.choices[p.a] : p.a + (p.unit ? ' ' + esc(p.unit) : '');
      var after = body.querySelector('#mxAfter');
      after.innerHTML = '<div class="mx-show"><div>답: <b>' + ansText + '</b></div>' + (p.exp ? '<div class="mx-exp">' + p.exp + '</div>' : '') +
        '<button class="mx-btn go" type="button" data-act="nextq">다음 ▶</button></div>';
      if (p.type === 'choice') { var rb = body.querySelector('[data-ch="' + p.a + '"]'); if (rb) rb.classList.add('right'); }
      else setInput(String(p.a));
      var nb = after.querySelector('.mx-btn'); if (nb) nb.focus();
    }
    function nextQ() {
      Q.i++;
      if (Q.i >= Q.list.length) return result();
      question();
    }
    function press(k) {
      if (!Q || Q.locked || Q.shown || cur().type === 'choice') return;
      if (k === 'del') Q.input = Q.input.slice(0, -1);
      else if (k === 'ok') return answer(Q.input);
      else if (Q.input.length < 5) Q.input = (Q.input === '0' ? '' : Q.input) + k;
      setInput(Q.input);
    }

    /* ---------- 결과 ---------- */
    function result() {
      var total = Q.list.length, rate = Q.first / total, stars = rate >= 0.9 ? 3 : rate >= 0.7 ? 2 : 1;
      var r = rec(), old = r.best[S.n] || 0, gain = Math.max(0, stars - old);
      if (stars > old) r.best[S.n] = stars;
      saveRec(r);
      if (ctx.log) ctx.log(book.name + ' ' + S.n + '단계 · ' + S.st.title + ' — ' + Q.first + '/' + total + ' 맞힘', stars, 'study');
      if (gain) ctx.addStars('study', gain);
      var nextReady = stageAt(S.n + 1) && stageAt(S.n + 1).st.practice;
      var msg = stars === 3 ? '완벽해요! 정말 잘했어요!' : stars === 2 ? '아주 잘했어요!' : '끝까지 했어요! 한 번 더 하면 별이 늘어요.';
      body.innerHTML = stageHead('') + '<div class="mx-stagebox result"><div class="mx-guide">' + A.squirrel('happy') + '<div class="mx-bubble">' + msg + '</div></div>' +
        '<div class="mx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"></i>'; }).join('') + '</div>' +
        '<p class="mx-score">한 번에 맞힌 문제 <b>' + Q.first + '</b> / ' + total + '</p>' +
        (gain ? '<p class="mx-gain"><i class="pg-star study"></i>공부 별 ' + gain + '개를 받았어요</p>' : old ? '<p class="mx-note">지난번 기록 ★' + old + ' 은 그대로예요</p>' : '') +
        '<div class="mx-go-row"><button class="mx-btn" type="button" data-act="map">지도</button><button class="mx-btn" type="button" data-act="again">다시 하기</button>' +
        (nextReady ? '<button class="mx-btn go" type="button" data-act="nextst">다음 단계 ▶</button>' : '') + '</div></div>';
      var g = body.querySelector('.mx-btn.go'); if (g) g.focus();
    }

    /* ---------- 누르기 ---------- */
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-act],[data-st],[data-k],[data-ch],[data-book]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.book) { var bp = d.book.split('-'); setBook(+bp[0], +bp[1]); ctx.save('math_book', { g: book.g, t: book.t }); return map(); }
      if (d.st) {
        var n = +d.st, it = stageAt(n), r = rec();
        if (!it.st.practice) return toast('이 단계는 지금 만드는 중이에요');
        if (n > opened(r) && !r.best[n]) return toast('앞 단계를 먼저 해요');
        return startStage(n);
      }
      if (d.act === 'sound') { sound = !sound; ctx.save('math_sound', sound); return map(); }
      if (d.act === 'map') { var back = S ? S.n : null; return map(back); }
      if (d.act === 'next') { S.si++; return concept(); }
      if (d.act === 'prev') { S.si--; return concept(); }
      if (d.act === 'toquiz') return startQuiz();
      if (d.act === 'nextq') return nextQ();
      if (d.act === 'again') return startStage(S.n);
      if (d.act === 'nextst') return startStage(S.n + 1);
      if (d.k) return press(d.k);
      if (d.ch != null) return answer(d.ch);
    });
    on(document, 'keydown', function (e) {
      if (!Q || !S) return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter' && cur() && cur().type !== 'choice' && !Q.shown) { e.preventDefault(); press('ok'); }
    });

    map();
    return function () {
      clearTimers(); if (toastT) clearTimeout(toastT);
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }
  return { mount: mount, _t: { makeR: makeR, buildQuiz: buildQuiz } };
})();
