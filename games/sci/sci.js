/* 과학공부 틀: 학년 → 단원 지도 → 단계(① 그림 설명 → ② 실험 → ③ 확인 · 생각) → 결과(별 1~3).
   학년 내용 window.SciGrades[학년] = { name, units:[{ name, stages:[{ title, concept(R)|[], exp(R)|[], quiz:[], think:[], nq, nt }] }] }.
   실험 종류: put(넣어 보기) · sort(나누기 · 짝) · time(시간 흐르기) · slide(조절하기) · look(살펴보기 · 찾기) · order(순서).
   작업 모드(2027-01-01, 새 연구소 shub.js 가 씀): ctx.job = { where, title, st 단계|없음, quiz() 문제 목록, first(p, 맞음) 첫 답마다, finish(맞은 수, 모두) → {stars, gain, msg, html, next}, back(), again(), next() }.
     새 단계(learn 있음)는 궁금한 일 → 실험 → 알았어요 → 문제 차례. st 가 없으면 문제만(단원 평가 · 다시 풀기 · 섞어 풀기).
   끌어 놓기와 '눌러 고르고 → 눌러 놓기' 둘 다 됨(리모컨 · 터치). mount(host, ctx) → 정리 함수. */
window.SciRoom = (function () {
  var A = window.SciArt;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  /* 조사: 태그를 뺀 마지막 글자 받침 */
  function has(w) { w = String(w).replace(/<[^>]*>/g, '').replace(/[\s)\]]+$/, ''); var c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 !== 0; }
  function eul(w) { return w + (has(w) ? '을' : '를'); }
  function iga(w) { return w + (has(w) ? '이' : '가'); }
  function eunNeun(w) { return w + (has(w) ? '은' : '는'); }

  function makeR(name) {
    var last = name.charCodeAt(name.length - 1) - 0xAC00, b = last >= 0 && last <= 11171 && last % 28;
    return { ri: function (a, c) { return a + Math.floor(Math.random() * (c - a + 1)); }, pick: pick, shuffle: shuffle, name: name, nameI: name + (b ? '이' : ''), nameIs: name + (b ? '이는' : '는'), art: A };
  }
  /* 문제 하나를 화면용으로: {q, c:[정답, 오답…]} → 보기 섞기 / {q, ox:true|false} / {type:'pick', q, vis, a:부분, an:이름} */
  function norm(p) {
    var o = {}; for (var k in p) o[k] = p[k];
    if (p.type === 'pick') return o;
    o.type = 'choice';
    if (p.ox != null) { o.choices = ['⭕ 맞아요', '❌ 아니에요']; o.a = p.ox ? 0 : 1; o.wide = true; return o; }
    var idx = shuffle(p.c.map(function (_, i) { return i; }));
    o.choices = idx.map(function (i) { return p.c[i]; }); o.a = idx.indexOf(0);
    return o;
  }
  function take(pool, n, kind, R, out) {
    var seen = {}, got = 0, list = shuffle(pool || []);
    for (var i = 0; i < list.length && got < n; i++) {
      var p = typeof list[i] === 'function' ? list[i](R) : list[i];
      if (!p) continue;
      var key = p.q + '|' + (p.vis || '');
      if (seen[key]) continue;
      seen[key] = 1; p = norm(p); p.kind = kind; out.push(p); got++;
    }
  }
  function buildQuiz(st, R) { var out = []; take(st.quiz, st.nq || 6, 'practice', R, out); take(st.think, st.nt || 3, 'think', R, out); return out; }
  function val(x, R) { return typeof x === 'function' ? x(R) : (x || []); }

  var PRAISE = ['맞았어요!', '정답이에요!', '최고예요!', '훌륭한 과학자예요!', '멋져요!', '잘 알고 있네요!'];
  var CHEER = ['다시 생각해 봐요', '아깝다! 한 번 더', '그림을 잘 살펴봐요'];

  function mount(host, ctx) {
    var G = window.SciGrades || {}, offs = [], timers = [];
    /* 책 = 학년 · 학기(2026-11-12 사용자 요청: 학기별로 나누고 학년 · 학기를 건너뛰며 공부). 기본은 3학년 1학기.
       학년 내용에 terms 가 없으면 한 학기로 봄. 기록: 1학기 sci_g학년(예전 칸 그대로) · 2학기 sci_g학년_2 */
    var BOOKS = [];
    for (var gk in G) {
      var gr = G[gk], ts = gr.terms || [{ name: '', units: gr.units }];
      for (var ti = 0; ti < ts.length; ti++) BOOKS.push({ g: +gk, t: ti + 1, name: gr.name + (ts[ti].name ? ' ' + ts[ti].name : ''), short: ts[ti].name || gr.name, units: ts[ti].units });
    }
    var book = null;
    function setBook(g, t) {
      book = null;
      for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].g === g && BOOKS[i].t === t) book = BOOKS[i];
      if (!book) for (var j = 0; j < BOOKS.length; j++) if (BOOKS[j].g === g) { book = BOOKS[j]; break; }
      if (!book) book = BOOKS[0];
    }
    var pos = ctx.load('sci_book', null);
    setBook(pos ? pos.g : 3, pos ? pos.t : 1);
    function recKey(b) { return 'sci_g' + b.g + (b.t > 1 ? '_' + b.t : ''); }
    var S = null, E = null, Q = null, R = makeR(ctx.name);
    var drag = null, noClickUntil = 0;

    function on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); offs.push(function () { el.removeEventListener(ev, fn, opt); }); }
    function later(fn, ms) { var t = setTimeout(function () { var i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function beep(kind) { ctx.fx(kind); }

    function rec() { return ctx.load(recKey(book), { best: {}, last: 1 }); }
    function saveRec(r) { ctx.save(recKey(book), r); }
    function allStages() { var out = [], U = book.units; for (var u = 0; u < U.length; u++) for (var s = 0; s < U[u].stages.length; s++) out.push({ st: U[u].stages[s], unit: U[u], ui: u }); return out; }
    function stageAt(n) { return allStages()[n - 1]; }
    function opened(r) { var n = 1; while (r.best[n]) n++; return n; }

    /* 연구소(lab.js)에서 들어오면 ctx.back 이 있음 → [연구소] 단추 */
    var J = ctx.job || null;
    var BACK = ctx.back || J ? '<button class="sx-x" type="button" data-act="lab">연구소</button>' : '';
    host.innerHTML = '<div class="sx lab"><div class="sx-body" id="sxBody"></div><div class="sx-toast" id="sxToast" hidden></div></div>';
    var body = host.querySelector('#sxBody'), toastEl = host.querySelector('#sxToast'), toastT = null;
    function toast(m) { toastEl.textContent = m; toastEl.hidden = false; if (toastT) clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 1600); }
    function $(s) { return body.querySelector(s); }
    function say(html, mood) {
      var s = $('#sxSay'); if (s) { s.innerHTML = html; s.classList.remove('sx-in'); void s.offsetWidth; s.classList.add('sx-in'); }
      if (mood != null) { var o = body.querySelector('.sx-guide .ow'); if (o) o.outerHTML = A.owl(mood); }
    }
    function shake(el) { if (!el) return; el.classList.remove('sx-shake'); void el.offsetWidth; el.classList.add('sx-shake'); }

    /* ---------- 지도 ---------- */
    function map(scrollTo) {
      clearTimers(); S = null; E = null; Q = null;
      var r = rec(), open = opened(r), U = book.units, n = 1, h = '';
      h += '<div class="sx-head">' + A.owl('happy') + '<h1>' + esc(book.name) + ' <em>과학</em></h1><div class="sx-grades">';
      var lastG = null;
      for (var bi = 0; bi < BOOKS.length; bi++) {
        var b = BOOKS[bi], br = ctx.load(recKey(b), { best: {} }), built = 0, done = 0;
        b.units.forEach(function (u) { u.stages.forEach(function (st) { if (st.quiz) built++; }); });
        for (var sk in br.best) if (br.best[sk]) done++;
        if (b.g !== lastG) { h += (lastG != null ? '</span>' : '') + '<span class="sx-gg"><b>' + b.g + '학년</b>'; lastG = b.g; }
        h += '<button class="sx-gb' + (b === book ? ' on' : '') + '" type="button" data-book="' + b.g + '-' + b.t + '" title="' + esc(b.name) + '">' + esc(b.short) +
          '<i>' + (built ? done + '/' + built : '준비 중') + '</i></button>';
      }
      h += (lastG != null ? '</span>' : '') + '</div>' + BACK + '<button class="sx-snd" type="button" data-act="sound">' + (ctx.fxOn() ? '🔔 효과음 켬' : '🔕 효과음 끔') + '</button></div><div class="sx-map" id="sxMap">';
      for (var u = 0; u < U.length; u++) {
        var unit = U[u];
        h += '<section class="sx-unit u' + (u % 6) + '"><div class="sx-unit-h"><b>' + esc(unit.name) + '</b><span>' + n + '~' + (n + unit.stages.length - 1) + '단계</span></div><div class="sx-stones">';
        for (var s = 0; s < unit.stages.length; s++, n++) {
          var st = unit.stages[s], ready = !!st.quiz, stars = r.best[n] || 0, state = !ready ? 'soon' : stars ? 'done' : n === open ? 'open' : n < open ? 'done' : 'lock';
          h += '<button class="sx-stone ' + state + '" type="button" data-st="' + n + '" title="' + esc(st.title) + '"><b>' + n + '</b>' +
            '<span class="sx-st-t">' + esc(st.title) + '</span>' +
            '<span class="sx-st-s">' + (state === 'soon' ? '만드는 중' : state === 'lock' ? '🔒' : stars ? '★★★'.slice(0, stars) + '<i>' + '★★★'.slice(stars) + '</i>' : '시작!') + '</span></button>';
        }
        h += '</div></section>';
      }
      h += '</div>';
      body.className = 'sx-body at-map';
      body.innerHTML = h;
      var target = body.querySelector('.sx-stone[data-st="' + (scrollTo || open) + '"]');
      if (target) {
        var m = $('#sxMap');
        m.scrollTop = Math.max(0, target.offsetTop - m.offsetTop - m.clientHeight / 3);
        if (!scrollTo) try { target.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    /* ---------- 단계 ---------- */
    function startStage(n) {
      var it = stageAt(n);
      if (!it || !it.st.quiz) return;
      var r = rec(); r.last = n; saveRec(r);
      S = { n: n, st: it.st, unit: it.unit, slides: val(it.st.concept, R), exps: val(it.st.exp, R), si: 0 };
      body.className = 'sx-body at-stage';
      if (!S.slides.length) return startExp();
      concept();
    }
    function startJob() {
      S = { n: 0, st: J.st || {}, unit: { name: '' }, slides: J.st ? val(J.st.concept, R) : [], exps: J.st ? val(J.st.exp, R) : [], learn: J.st ? J.st.learn || [] : [], si: 0, li: 0 };
      body.className = 'sx-body at-stage job';
      if (!J.st) return startQuiz();
      if (!S.slides.length) return startExp();
      concept();
    }
    function stageHead(right) {
      if (J) return '<div class="sx-top"><div class="sx-where"><b>' + J.title + '</b><span>' + J.where + '</span></div>' + (right || '') + BACK + '</div>';
      return '<div class="sx-top"><div class="sx-where"><b>' + S.n + '단계</b><span>' + esc(book.name) + ' · ' + esc(S.unit.name) + ' · ' + esc(S.st.title) + '</span></div>' + (right || '') + BACK +
        '<button class="sx-x" type="button" data-act="map">지도</button></div>';
    }
    function guideHTML(mood, text, small) { return '<div class="sx-guide' + (small ? ' small' : '') + '">' + A.owl(mood) + '<div class="sx-bubble sx-in" id="sxSay">' + text + '</div></div>'; }
    function concept() {
      var sl = S.slides[S.si], last = S.si === S.slides.length - 1;
      body.innerHTML = stageHead('<div class="sx-phase c">① ' + (J ? '궁금해요' : '그림으로 알아봐요') + '</div>') +
        '<div class="sx-stagebox concept">' + guideHTML(S.si === 0 ? 'happy' : '', sl.say) +
        '<div class="sx-art">' + (sl.art || '') + '</div>' +
        '<div class="sx-cnav"><span class="sx-dots">' + S.slides.map(function (_, i) { return '<i class="' + (i === S.si ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        (S.si ? '<button class="sx-btn" type="button" data-act="prev">◀ 앞으로</button>' : '') +
        '<button class="sx-btn go" type="button" data-act="' + (last ? 'toexp' : 'next') + '">' + (last ? (S.exps.length ? '실험하러 가기 ▶' : '문제 풀기 ▶') : '다음 ▶') + '</button></div></div>';
      var b = $('.sx-btn.go'); if (b) b.focus();
    }

    /* 실험 뒤 짧은 정리(새 단계만) */
    function learn() {
      E = null;
      var sl = S.learn[S.li], last = S.li === S.learn.length - 1;
      body.innerHTML = stageHead('<div class="sx-phase c">③ 알았어요!</div>') + '<div class="sx-stagebox concept">' + guideHTML('happy', sl.say) + '<div class="sx-art">' + sl.art + '</div>' +
        '<div class="sx-cnav"><span class="sx-dots">' + S.learn.map(function (_, i) { return '<i class="' + (i === S.li ? 'on' : '') + '"></i>'; }).join('') + '</span>' + (S.li ? '<button class="sx-btn" type="button" data-act="lprev">◀ 앞으로</button>' : '') +
        '<button class="sx-btn go" type="button" data-act="' + (last ? 'toquiz' : 'lnext') + '">' + (last ? '문제 풀기 ▶' : '다음 ▶') + '</button></div></div>';
      var b = $('.sx-btn.go'); if (b) b.focus();
    }
    function afterExp() { return S.learn && S.learn.length ? learn() : startQuiz(); }

    /* ---------- 실험 ---------- */
    function startExp() { if (!S.exps.length) return afterExp(); E = { i: 0 }; initExp(); }
    function initExp() {
      var sp = E.list = S.exps[E.i];
      E = { i: E.i, sp: sp, stage: sp.predict ? 'pre' : 'do', pred: null, sel: null, placed: [], f: 0, found: {}, k: 0, ended: false, miss: 0 };
      if (sp.type === 'slide') { E.v = sp.v0 != null ? sp.v0 : sp.min; E.goals = {}; }
      if (sp.type === 'look' && sp.mode === 'find') E.ask = shuffle(Object.keys(sp.parts));
      if (sp.type === 'order') E.tray = shuffle(sp.items.map(function (_, i) { return i; }));
      if (sp.type === 'sort' || sp.type === 'put') E.tray = shuffle(sp.items.map(function (_, i) { return i; }));
      expScreen();
    }
    function expHead() { return stageHead('<div class="sx-phase e">② 실험해 봐요 ' + (E.i + 1) + ' / ' + S.exps.length + '</div>'); }
    function itemHTML(it, i, cls) {
      return '<button class="sx-item' + (cls || '') + '" type="button" data-it="' + i + '">' + (it.k ? A.icon(it.k, 1.25) : it.html || '') + '<span>' + it.name + '</span></button>';
    }
    function expScreen() {
      var sp = E.sp, h = expHead();
      if (E.stage === 'pre') {
        h += '<div class="sx-stagebox exp">' + guideHTML('think', '<b>예상해 봐요!</b> ' + sp.predict.q, true) +
          (sp.predict.art ? '<div class="sx-scene">' + sp.predict.art + '</div>' : '') +
          '<div class="sx-choices' + (sp.predict.wide ? ' wide' : '') + '">' + sp.predict.c.map(function (c, i) { return '<button class="sx-ch" type="button" data-pred="' + i + '">' + c + '</button>'; }).join('') + '</div>' +
          '<p class="sx-note">먼저 생각해서 골라 보고, 실험으로 확인해요.</p></div>';
        body.innerHTML = h;
        return;
      }
      var t = sp.type, work = '', ctl = '';
      if (t === 'put') {
        work = '<div class="sx-scene drop" data-drop="scene">' + sp.scene(E.placed) + '</div>';
        ctl = '<div class="sx-tray">' + E.tray.map(function (i) { return E.placed.some(function (p) { return p.i === i; }) ? '' : itemHTML(sp.items[i], i); }).join('') + '</div>';
      } else if (t === 'sort') {
        work = '<div class="sx-bins n' + sp.bins.length + '">' + sp.bins.map(function (b) {
          return '<button class="sx-bin" type="button" data-drop="' + b.id + '"><span class="sx-bin-h">' + (b.k ? A.icon(b.k, 1) : '') + '<b>' + b.label + '</b></span><span class="sx-bin-in">' +
            E.placed.filter(function (p) { return p.bin === b.id; }).map(function (p) { var it = sp.items[p.i]; return '<i>' + (it.k ? A.icon(it.k, 0.7) : '') + it.name + '</i>'; }).join('') + '</span></button>';
        }).join('') + '</div>';
        ctl = '<div class="sx-tray">' + E.tray.map(function (i) { return E.placed.some(function (p) { return p.i === i; }) ? '' : itemHTML(sp.items[i], i, E.sel === i ? ' sel' : ''); }).join('') + '</div>';
      } else if (t === 'time') {
        var fr = sp.frames[E.f];
        work = '<div class="sx-scene" id="sxArt">' + fr.art + '</div>';
        ctl = E.f < sp.frames.length - 1 ? '<div class="sx-ctl"><span class="sx-step">' + (E.f + 1) + ' / ' + sp.frames.length + '</span><button class="sx-btn go" type="button" data-act="tick">' + (sp.btn || '하루 지나기') + ' ▶</button></div>' : '';
      } else if (t === 'slide') {
        work = '<div class="sx-scene" id="sxArt">' + sp.art(E.v) + '</div>';
        ctl = '<div class="sx-slide"><span class="sx-sl-l">' + sp.label + '</span><button class="sx-pm" type="button" data-act="minus">−</button>' +
          '<input type="range" id="sxRange" min="' + sp.min + '" max="' + sp.max + '" step="' + (sp.step || 1) + '" value="' + E.v + '">' +
          '<button class="sx-pm" type="button" data-act="plus">＋</button><b id="sxVal">' + fmtV(E.v) + '</b></div>' +
          '<div class="sx-goals" id="sxGoals">' + goalsHTML() + '</div>';
      } else if (t === 'look') {
        work = '<div class="sx-scene look' + (sp.mode === 'find' ? ' find' : '') + '" id="sxArt">' + sp.art + '</div>';
        ctl = '<div class="sx-goals" id="sxGoals">' + lookChips() + '</div>';
      } else if (t === 'order') {
        work = '<div class="sx-slots" data-drop="slots">' + sp.items.map(function (it, i) {
          return '<span class="sx-slot' + (i < E.k ? ' got' : i === E.k ? ' now' : '') + '"><em>' + (i + 1) + '</em>' + (i < E.k ? (it.k ? A.icon(it.k, 1) : it.html || '') + '<span>' + it.name + '</span>' : '') + '</span>';
        }).join('') + '</div>';
        ctl = '<div class="sx-tray">' + E.tray.map(function (i) { return i < E.k ? '' : itemHTML(sp.items[i], i); }).join('') + '</div>';
      }
      var first = t === 'time' ? sp.frames[E.f].say : t === 'slide' ? sp.say(E.v) : t === 'look' && sp.mode === 'find' ? findAsk() : sp.say;
      h += '<div class="sx-stagebox exp ' + t + '">' + guideHTML('', first, true) + work + ctl + '<div id="sxEnd"></div></div>';
      body.innerHTML = h;
      if (E.ended) showEnd(true);
      else if (t === 'time' && E.f === sp.frames.length - 1) finish();
      else { var g = $('.sx-btn.go'); if (g) g.focus(); }
    }
    function fmtV(v) { var sp = E.sp; return sp.fmt ? sp.fmt(v) : v + (sp.unit || ''); }
    function goalsHTML() { return (E.sp.goals || []).map(function (g, i) { return '<span class="sx-goal' + (E.goals[i] ? ' got' : '') + '">' + (E.goals[i] ? '✓ ' : '○ ') + g.name + '</span>'; }).join(''); }
    function lookChips() {
      var sp = E.sp, ks = Object.keys(sp.parts);
      return ks.map(function (k) { return '<span class="sx-goal' + (E.found[k] ? ' got' : '') + '">' + (E.found[k] ? '✓ ' + sp.parts[k].name : '?') + '</span>'; }).join('');
    }
    function findAsk() { return '<b>' + eul(E.sp.parts[E.ask[0]].name) + '</b> 찾아 눌러 봐요'; }
    function finish() { if (E.ended) return; E.ended = true; showEnd(); }
    function showEnd(quiet) {
      var sp = E.sp, h = '<div class="sx-end">';
      if (E.pred != null && sp.predict) {
        var ok = E.pred === sp.predict.a;
        h += '<div class="sx-pred ' + (ok ? 'ok' : 'no') + '">내 예상: ' + sp.predict.c[E.pred] + ' — ' + (ok ? '<b>예상이 맞았어요!</b>' : '<b>예상과 달랐어요.</b> 과학자도 실험으로 확인해요!') + '</div>';
      }
      if (sp.after) h += '<div class="sx-after">🦉 ' + sp.after + '</div>';
      var last = E.i === S.exps.length - 1;
      h += '<button class="sx-btn go" type="button" data-act="expnext">' + (last ? (S.learn && S.learn.length ? '무엇을 알았을까? ▶' : '문제 풀기 ▶') : '다음 실험 ▶') + '</button></div>';
      var el = $('#sxEnd'); if (el) el.innerHTML = h;
      if (!quiet) { beep('ok'); var o = body.querySelector('.sx-guide .ow'); if (o) o.outerHTML = A.owl('happy'); }
      var b = el && el.querySelector('.sx-btn'); if (b) { b.focus(); try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    }
    /* 넣어 보기 · 나누기 · 순서: i 번 물건을 target 에 */
    function drop(i, target) {
      if (!E || E.stage !== 'do' || E.ended) return;
      var sp = E.sp, it = sp.items[i];
      if (sp.type === 'put') {
        if (E.placed.some(function (p) { return p.i === i; })) return;
        E.placed.push({ i: i, k: it.k, res: it.res }); beep('put');
        var msg = it.msg || '';
        expScreen(); say(msg);
        if (E.placed.length === sp.items.length) finish();
      } else if (sp.type === 'sort') {
        if (!target || target === 'tray') { E.sel = E.sel === i ? null : i; return expScreen(); }
        if (it.bin !== target) {
          E.miss++; beep('no'); E.sel = i;
          var bt = body.querySelector('[data-drop="' + target + '"]'); shake(bt);
          return say('<b>' + it.name + '</b> — 여기가 아니에요. ' + (it.why || '다시 생각해 봐요'), 'think');
        }
        E.placed.push({ i: i, bin: target }); E.sel = null; beep('put');
        expScreen(); say(it.msg || ('맞아요! <b>' + it.name + '</b>'), 'happy');
        if (E.placed.length === sp.items.length) finish();
      } else if (sp.type === 'order') {
        if (i !== E.k) {
          E.miss++; beep('no');
          shake(body.querySelector('[data-it="' + i + '"]'));
          return say('<b>' + iga(it.name) + '</b> ' + (E.k + 1) + '번째가 아니에요. 다시 생각해 봐요', 'think');
        }
        E.k++; beep('put');
        expScreen(); say(it.msg || ((E.k) + '번째는 <b>' + it.name + '</b>!'), 'happy');
        if (E.k === sp.items.length) finish();
      }
    }
    function tick() {
      var sp = E.sp; if (E.f >= sp.frames.length - 1) return;
      E.f++; beep('tick');
      var art = $('#sxArt'); if (art) art.innerHTML = sp.frames[E.f].art;
      say(sp.frames[E.f].say);
      if (E.f === sp.frames.length - 1) { var c = body.querySelector('.sx-ctl'); if (c) c.innerHTML = ''; finish(); }
      else { var st = body.querySelector('.sx-step'); if (st) st.textContent = (E.f + 1) + ' / ' + sp.frames.length; }
    }
    function setV(v) {
      var sp = E.sp; v = Math.max(sp.min, Math.min(sp.max, v)); E.v = v;
      var art = $('#sxArt'); if (art) art.innerHTML = sp.art(v);
      var vl = $('#sxVal'); if (vl) vl.textContent = fmtV(v);
      var rg = $('#sxRange'); if (rg && +rg.value !== v) rg.value = v;
      say(sp.say(v));
      var all = true;
      (sp.goals || []).forEach(function (g, i) { if (g.test(v) && !E.goals[i]) { E.goals[i] = 1; beep('put'); } if (!E.goals[i]) all = false; });
      var gl = $('#sxGoals'); if (gl) gl.innerHTML = goalsHTML();
      if (all) finish();
    }
    function lookTap(id, el) {
      var sp = E.sp, pt = sp.parts[id]; if (!pt) return;
      function mark(k) { var gs = body.querySelectorAll('#sxArt [data-part="' + k + '"]'); for (var j = 0; j < gs.length; j++) { gs[j].classList.remove('got'); void gs[j].getBoundingClientRect(); gs[j].classList.add('got'); } }
      if (sp.mode === 'find') {
        if (E.ended) return;
        if (id !== E.ask[0]) { E.miss++; beep('no'); shake($('#sxArt')); return say('그건 <b>' + pt.name + '</b>예요. ' + findAsk(), 'think'); }
        E.found[id] = 1; mark(id); beep('ok'); E.ask.shift();
        var gl = $('#sxGoals'); if (gl) gl.innerHTML = lookChips();
        if (!E.ask.length) { say('다 찾았어요! <b>' + pt.name + '</b> — ' + pt.say, 'happy'); return finish(); }
        return say('맞아요, <b>' + pt.name + '</b>! 이번에는 ' + findAsk(), 'happy');
      }
      E.found[id] = 1; mark(id); beep('put');
      say('<b>' + pt.name + '</b> — ' + pt.say, '');
      var g2 = $('#sxGoals'); if (g2) g2.innerHTML = lookChips();
      if (Object.keys(sp.parts).every(function (k) { return E.found[k]; })) finish();
    }
    function nextExp() { if (E.i + 1 >= S.exps.length) return afterExp(); E.i++; initExp(); }

    /* ---------- 문제 ---------- */
    function startQuiz() { E = null; Q = { list: J ? J.quiz().map(norm) : buildQuiz(S.st, R), i: 0, tries: 0, first: 0, locked: false, shown: false }; question(); }
    function cur() { return Q.list[Q.i]; }
    function phaseInfo() {
      if (J) return '<div class="sx-phase ' + (J.st ? 'p' : 't') + '">' + (J.st ? '④ ' : '') + '문제 ' + (Q.i + 1) + ' / ' + Q.list.length + '</div>';
      var p = cur(), np = 0, nt = 0, ip = 0, it = 0;
      for (var i = 0; i < Q.list.length; i++) { if (Q.list[i].kind === 'practice') { np++; if (i <= Q.i) ip++; } else { nt++; if (i <= Q.i) it++; } }
      return p.kind === 'practice' ? '<div class="sx-phase p">③ 확인 ' + ip + ' / ' + np + '</div>' : '<div class="sx-phase t">③ 생각 ' + it + ' / ' + nt + '</div>';
    }
    function dotsHTML() {
      var h = '<div class="sx-qdots">';
      for (var i = 0; i < Q.list.length; i++) { var p = Q.list[i]; h += '<i class="' + p.kind + (i === Q.i ? ' now' : '') + (p.res === 1 ? ' ok' : p.res === 2 ? ' half' : p.res === 0 ? ' no' : '') + '"></i>'; }
      return h + '</div>';
    }
    function question() {
      var p = cur(), firstThink = p.kind === 'think' && (Q.i === 0 || Q.list[Q.i - 1].kind === 'practice');
      Q.tries = 0; Q.locked = false; Q.shown = false;
      var ans = p.type === 'pick' ? '<div class="sx-pickhelp">👆 그림에서 찾아 눌러요</div>' :
        '<div class="sx-choices' + (p.wide ? ' wide' : '') + '">' + p.choices.map(function (c, i) { return '<button class="sx-ch" type="button" data-ch="' + i + '">' + c + '</button>'; }).join('') + '</div>';
      body.innerHTML = stageHead(phaseInfo()) + dotsHTML() +
        '<div class="sx-stagebox quiz ' + p.kind + '"><div class="sx-qcol">' +
        guideHTML(p.kind === 'think' ? 'think' : '', firstThink ? '이제 생각 문제예요. 천천히!' : p.kind === 'think' ? '잘 읽고 생각해 봐요' : '알아맞혀 볼까요?', true) +
        '<div class="sx-q" id="sxQ">' + (p.vis ? '<div class="sx-vis' + (p.type === 'pick' ? ' look' : '') + '">' + p.vis + '</div>' : '') + '<div class="sx-qt">' + (p.from ? '<small class="sx-from">' + p.from + '</small>' : '') + p.q + '</div>' +
        '<div class="sx-hint" id="sxHint" hidden></div></div></div>' +
        '<div class="sx-acol">' + ans + '<div class="sx-afterq" id="sxAfter"></div></div></div>';
    }
    function answer(v) {
      var p = cur();
      if (Q.locked || Q.shown) return;
      var ok = p.type === 'pick' ? v === p.a : +v === p.a;
      if (J && !Q.tries) J.first(p, ok);
      if (ok) {
        Q.locked = true; p.res = Q.tries === 0 ? 1 : 2; if (Q.tries === 0) Q.first++;
        beep('ok'); if (ctx.buddy) ctx.buddy('right'); say(pick(PRAISE), 'happy');
        var qel = $('#sxQ'); if (qel) qel.classList.add('right');
        if (p.type === 'pick') markPart(p.a); else { var b = body.querySelector('[data-ch="' + v + '"]'); if (b) b.classList.add('right'); }
        if (p.exp && (J || Q.tries === 0 && p.kind === 'think')) { var af = $('#sxAfter'); af.innerHTML = '<div class="sx-show">' + p.exp + '<button class="sx-btn go" type="button" data-act="nextq">다음 ▶</button></div>'; af.querySelector('.sx-btn').focus(); return; }
        later(nextQ, p.kind === 'think' ? 1100 : 850);
        return;
      }
      Q.tries++; beep('no'); if (ctx.buddy) ctx.buddy('wrong'); shake($('#sxQ'));
      if (p.type !== 'pick') { var wb = body.querySelector('[data-ch="' + v + '"]'); if (wb) { wb.classList.add('wrong'); wb.disabled = true; } }
      if (Q.tries === 1) {
        say(pick(CHEER), 'think');
        if (p.hint) { var h = $('#sxHint'); h.innerHTML = '💡 ' + p.hint; h.hidden = false; }
        return;
      }
      Q.shown = true; p.res = 0;
      say('괜찮아요. 같이 볼까요?', '');
      var ansText = p.type === 'pick' ? (p.an || '') : p.choices[p.a];
      var after = $('#sxAfter');
      after.innerHTML = '<div class="sx-show"><div>답: <b>' + ansText + '</b></div>' + (p.exp ? '<div class="sx-exp">' + p.exp + '</div>' : '') +
        '<button class="sx-btn go" type="button" data-act="nextq">다음 ▶</button></div>';
      if (p.type === 'pick') markPart(p.a, true); else { var rb = body.querySelector('[data-ch="' + p.a + '"]'); if (rb) rb.classList.add('right'); }
      var nb = after.querySelector('.sx-btn'); if (nb) nb.focus();
    }
    function markPart(id, ans) { var gs = body.querySelectorAll('#sxQ [data-part="' + id + '"]'); for (var j = 0; j < gs.length; j++) gs[j].classList.add(ans ? 'ans' : 'got'); }
    function nextQ() { Q.i++; if (Q.i >= Q.list.length) return result(); question(); }

    /* ---------- 결과 ---------- */
    function jobResult() {
      var r = J.finish(Q.first, Q.list.length); Q = null;
      body.innerHTML = stageHead('') + '<div class="sx-stagebox result">' + guideHTML('happy', r.msg) +
        (r.stars ? '<div class="sx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= r.stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"></i>'; }).join('') + '</div>' : '') +
        '<p class="sx-score">' + r.score + '</p>' + (r.gain ? '<p class="sx-gain"><i class="pg-star study"></i>공부 별 ' + r.gain + '개를 받았어요</p>' : '') + (r.html || '') +
        '<div class="sx-go-row"><button class="sx-btn' + (r.next ? '' : ' go') + '" type="button" data-act="lab">연구소로</button>' + (r.again ? '<button class="sx-btn" type="button" data-act="again">' + r.again + '</button>' : '') + (r.next ? '<button class="sx-btn go" type="button" data-act="jnext">' + r.next + ' ▶</button>' : '') + '</div></div>';
      var g = $('.sx-btn.go'); if (g) g.focus();
    }
    function result() {
      if (J) return jobResult();
      var total = Q.list.length, rate = Q.first / total, stars = rate >= 0.9 ? 3 : rate >= 0.7 ? 2 : 1;
      var r = rec(), old = r.best[S.n] || 0, gain = Math.max(0, stars - old);
      if (stars > old) r.best[S.n] = stars;
      saveRec(r);
      if (ctx.log) ctx.log(book.name + ' ' + S.n + '단계 · ' + S.st.title + ' — ' + Math.round(rate * total) + '/' + total + ' 맞힘', stars, 'study');
      if (gain) ctx.addStars('study', gain);
      var nx = stageAt(S.n + 1), nextReady = nx && nx.st.quiz;
      var msg = stars === 3 ? '완벽해요! 꼬마 과학자 탄생!' : stars === 2 ? '아주 잘했어요!' : '실험까지 끝까지 했어요! 한 번 더 하면 별이 늘어요.';
      Q = null;
      body.innerHTML = stageHead('') + '<div class="sx-stagebox result">' + guideHTML('happy', msg) +
        '<div class="sx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"></i>'; }).join('') + '</div>' +
        '<p class="sx-score">한 번에 맞힌 문제 <b>' + Math.round(rate * total) + '</b> / ' + total + '</p>' +
        (gain ? '<p class="sx-gain"><i class="pg-star study"></i>공부 별 ' + gain + '개를 받았어요</p>' : old ? '<p class="sx-note">지난번 기록 ★' + old + ' 은 그대로예요</p>' : '') +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="map">지도</button><button class="sx-btn" type="button" data-act="again">다시 하기</button>' +
        (nextReady ? '<button class="sx-btn go" type="button" data-act="nextst">다음 단계 ▶</button>' : '') + '</div></div>';
      var g = $('.sx-btn.go'); if (g) g.focus();
    }

    /* ---------- 끌어 놓기 ---------- */
    on(body, 'pointerdown', function (e) {
      if (!E || E.stage !== 'do' || E.ended || (e.button != null && e.button > 0)) return;
      var it = e.target.closest('[data-it]'); if (!it) return;
      drag = { el: it, i: +it.getAttribute('data-it'), x: e.clientX, y: e.clientY, on: false, ghost: null };
    });
    on(document, 'pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (dx * dx + dy * dy < 100) return;
        drag.on = true;
        var r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true);
        g.className += ' sx-ghost'; g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
        drag.ox = e.clientX - r.left; drag.oy = e.clientY - r.top;
        host.querySelector('.sx').appendChild(g); drag.ghost = g; drag.el.classList.add('lift');
      }
      drag.ghost.style.left = (e.clientX - drag.ox) + 'px'; drag.ghost.style.top = (e.clientY - drag.oy) + 'px';
      var hov = document.elementFromPoint(e.clientX, e.clientY), t = hov && hov.closest ? hov.closest('[data-drop]') : null, olds = body.querySelectorAll('.hov');
      for (var k = 0; k < olds.length; k++) if (olds[k] !== t) olds[k].classList.remove('hov');
      if (t) t.classList.add('hov');
    });
    function endDrag(e, cancel) {
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.on) return;
      noClickUntil = Date.now() + 350;
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      d.el.classList.remove('lift');
      var hv = body.querySelectorAll('.hov'); for (var k = 0; k < hv.length; k++) hv[k].classList.remove('hov');
      if (cancel) return;
      var under = document.elementFromPoint(e.clientX, e.clientY), t = under && under.closest ? under.closest('[data-drop]') : null;
      if (t) drop(d.i, t.getAttribute('data-drop'));
      else if (E && E.sp.type === 'sort') { E.sel = d.i; expScreen(); }
    }
    on(document, 'pointerup', function (e) { endDrag(e); });
    on(document, 'pointercancel', function (e) { endDrag(e, true); });

    /* ---------- 누르기 ---------- */
    on(host, 'click', function (e) {
      if (Date.now() < noClickUntil) return;
      var pt = e.target.closest('[data-part]');
      if (pt) {
        var id = pt.getAttribute('data-part');
        if (E && E.stage === 'do' && E.sp.type === 'look' && pt.closest('#sxArt')) return lookTap(id, pt);
        if (Q && cur() && cur().type === 'pick' && pt.closest('#sxQ')) return answer(id);
      }
      var b = e.target.closest('[data-act],[data-st],[data-ch],[data-book],[data-pred],[data-it],[data-drop]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.book) { var bp = d.book.split('-'); setBook(+bp[0], +bp[1]); ctx.save('sci_book', { g: book.g, t: book.t }); return map(); }
      if (d.st) {
        var n = +d.st, it = stageAt(n), r = rec();
        if (!it.st.quiz) return toast('이 단계는 지금 만드는 중이에요');
        if (n > opened(r) && !r.best[n]) return toast('앞 단계를 먼저 해요');
        return startStage(n);
      }
      if (d.pred != null && E) { E.pred = +d.pred; E.stage = 'do'; beep('put'); return expScreen(); }
      if (d.it != null && E && E.stage === 'do') {
        var i = +d.it, ty = E.sp.type;
        if (ty === 'sort') { E.sel = E.sel === i ? null : i; expScreen(); if (E.sel != null) say('<b>' + E.sp.items[i].name + '</b><span data-mute> — 어디에 넣을까요? 칸을 눌러요</span>'); return; }
        return drop(i, ty === 'put' ? 'scene' : 'slots');
      }
      if (d.drop && E && E.stage === 'do') {
        if (E.sp.type === 'sort') { if (E.sel == null) return say('먼저 아래에서 넣을 것을 눌러 골라요', 'think'); return drop(E.sel, d.drop); }
        return;
      }
      if (d.act === 'lab') return J ? J.back() : ctx.back();
      if (d.act === 'jnext') return J.next();
      if (d.act === 'jweak') return J.weak(+d.n);
      if (d.act === 'lnext') { S.li++; return learn(); }
      if (d.act === 'lprev') { S.li--; return learn(); }
      if (d.act === 'toquiz') return startQuiz();
      if (d.act === 'sound') { ctx.fxSet(!ctx.fxOn()); return map(); }
      if (d.act === 'map') { var back = S ? S.n : null; return map(back); }
      if (d.act === 'next') { S.si++; return concept(); }
      if (d.act === 'prev') { S.si--; return concept(); }
      if (d.act === 'toexp') return startExp();
      if (d.act === 'tick') return tick();
      if (d.act === 'minus') return setV(E.v - (E.sp.step || 1));
      if (d.act === 'plus') return setV(E.v + (E.sp.step || 1));
      if (d.act === 'expnext') return nextExp();
      if (d.act === 'nextq') return nextQ();
      if (d.act === 'again') return J ? startJob() : startStage(S.n);
      if (d.act === 'nextst') return startStage(S.n + 1);
      if (d.ch != null && Q) return answer(d.ch);
    });
    on(host, 'input', function (e) { if (e.target.id === 'sxRange' && E) setV(+e.target.value); });

    /* 사건 끝의 '더 알아보기': 그 단계로 바로(잠금 없이) */
    if (J) startJob();
    else if (ctx.open) { setBook(ctx.open.g, ctx.open.t); startStage(ctx.open.n); } else map();
    return function () {
      clearTimers(); if (toastT) clearTimeout(toastT);
      if (drag && drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }
  return { mount: mount, _t: { makeR: makeR, buildQuiz: buildQuiz, norm: norm }, josa: { has: has, eul: eul, iga: iga, eunNeun: eunNeun } };
})();
