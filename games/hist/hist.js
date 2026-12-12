/* 역사공부 틀(과학 sci.js 를 옮겨 고침): 두 줄 연대표 지도(우리 역사 · 세계 역사, 시대 칸 11개를 같은 높이로)
   → 단계(① 그림 이야기 → ② 해 보기 → ③ 확인 · 생각) → 결과(별 1~3) + '그때 세계에서는?' 쪽지(meet).
   내용 window.HistEras = [{ name, when }] · window.HistTracks.kr / .world = { name, eras:[ [단계…] (시대 칸마다) ] }.
   단계 = { title, concept(R)|[], exp(R)|[], quiz:[], think:[], nq, nt, meet:{ say, to } } — quiz 가 없으면 '만드는 중'.
   해 보기 종류: put · sort · time · slide · look · order (과학과 같음). 끌어 놓기와 '눌러 고르고 → 눌러 놓기' 둘 다 됨.
   기록: 사람마다 hist_kr · hist_world = { best:{단계:별}, last }, hist_track(마지막 줄), hist_sound. mount(host, ctx) → 정리 함수. */
window.HistRoom = (function () {
  var A = window.HistArt;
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

  var PRAISE = ['맞았어요!', '정답이에요!', '최고예요!', '꼬마 역사학자예요!', '멋져요!', '잘 알고 있네요!'];
  var CHEER = ['다시 생각해 봐요', '아깝다! 한 번 더', '그림을 잘 살펴봐요'];
  var OTHER = { kr: 'world', world: 'kr' }, MEET_H = { kr: '🌏 그때 세계에서는?', world: '🇰🇷 그때 우리나라는?' };

  function mount(host, ctx) {
    var T = window.HistTracks || {}, ERAS = window.HistEras || [], offs = [], timers = [];
    var IDS = ['kr', 'world'].filter(function (k) { return T[k]; });
    /* 줄마다 시대 칸을 이어 1~100 번호 */
    function stagesOf(k) {
      var out = [], tr = T[k];
      for (var e = 0; e < tr.eras.length; e++) for (var s = 0; s < tr.eras[e].length; s++) out.push({ st: tr.eras[e][s], unit: { name: (ERAS[e] || {}).name || '' }, ui: e });
      return out;
    }
    var ALL = {}; IDS.forEach(function (k) { ALL[k] = stagesOf(k); });
    var book = null;
    function setBook(k) { if (!T[k]) k = IDS[0]; book = { id: k, name: T[k].name }; }
    setBook(ctx.load('hist_track', 'kr'));
    function recKey(b) { return 'hist_' + (b.id || b); }
    var S = null, E = null, Q = null, R = makeR(ctx.name);
    var sound = ctx.load('hist_sound', true), ac = null, drag = null, noClickUntil = 0;

    function on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); offs.push(function () { el.removeEventListener(ev, fn, opt); }); }
    function later(fn, ms) { var t = setTimeout(function () { var i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function beep(kind) {
      if (!sound) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        var notes = kind === 'ok' ? [523, 659, 784] : kind === 'put' ? [440, 587] : kind === 'tick' ? [392] : [330, 262];
        for (var k = 0; k < notes.length; k++) {
          var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * 0.1;
          o.type = kind === 'no' ? 'sine' : 'triangle'; o.frequency.value = notes[k];
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
          o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.22);
        }
      } catch (e) {}
    }

    function recOf(k) { return ctx.load(recKey(k), { best: {}, last: 1 }); }
    function rec() { return recOf(book.id); }
    function saveRec(r) { ctx.save(recKey(book), r); }
    function stageAt(n, k) { return ALL[k || book.id][n - 1]; }
    function opened(r) { var n = 1; while (r.best[n]) n++; return n; }
    function canOpen(k, n) { var it = stageAt(n, k), r = recOf(k); return !!(it && it.st.quiz && (n <= opened(r) || r.best[n])); }

    host.innerHTML = '<div class="hx hanji"><div class="hx-body" id="hxBody"></div><div class="hx-toast" id="hxToast" hidden></div></div>';
    var body = host.querySelector('#hxBody'), toastEl = host.querySelector('#hxToast'), toastT = null;
    function toast(m) { toastEl.textContent = m; toastEl.hidden = false; if (toastT) clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 1600); }
    function $(s) { return body.querySelector(s); }
    function say(html, mood) {
      var s = $('#hxSay'); if (s) { s.innerHTML = html; s.classList.remove('hx-in'); void s.offsetWidth; s.classList.add('hx-in'); }
      if (mood != null) { var o = body.querySelector('.hx-guide .tg'); if (o) o.outerHTML = A.guide(mood); }
    }
    function shake(el) { if (!el) return; el.classList.remove('hx-shake'); void el.offsetWidth; el.classList.add('hx-shake'); }

    /* ---------- 연대표 지도: 시대 칸마다 두 줄 ---------- */
    function stoneHTML(k, n, st, r, open) {
      var ready = !!st.quiz, stars = r.best[n] || 0, state = !ready ? 'soon' : stars ? 'done' : n === open ? 'open' : n < open ? 'done' : 'lock';
      return '<button class="hx-stone ' + state + '" type="button" data-st="' + k + ':' + n + '" title="' + esc(st.title) + '"><b>' + n + '</b>' +
        '<span class="hx-st-t">' + esc(st.title) + '</span>' +
        '<span class="hx-st-s">' + (state === 'soon' ? '만드는 중' : state === 'lock' ? '🔒' : stars ? '★★★'.slice(0, stars) + '<i>' + '★★★'.slice(stars) + '</i>' : '시작!') + '</span></button>';
    }
    function map(scrollTo) {
      clearTimers(); S = null; E = null; Q = null;
      var RS = {}, OP = {}, h = '';
      IDS.forEach(function (k) { RS[k] = recOf(k); OP[k] = opened(RS[k]); });
      h += '<div class="hx-head">' + (ctx.hub ? '<button class="hx-snd hx-hub" type="button" data-act="hub">← 역사공부</button>' : '') + A.guide('happy') + '<h1>시간순으로 <em>공부</em></h1><div class="hx-grades">';
      IDS.forEach(function (k) {
        var built = 0, done = 0;
        ALL[k].forEach(function (it) { if (it.st.quiz) built++; });
        for (var sk in RS[k].best) if (RS[k].best[sk]) done++;
        h += '<button class="hx-gb ' + k + (k === book.id ? ' on' : '') + '" type="button" data-book="' + k + '">' + esc(T[k].name) + '<i>' + (built ? done + '/' + built : '준비 중') + '</i></button>';
      });
      h += '</div><button class="hx-snd" type="button" data-act="sound">' + (sound ? '🔔 소리 켬' : '🔕 소리 끔') + '</button></div>';
      h += '<div class="hx-lanes-h">' + IDS.map(function (k) { return '<span class="' + k + (k === book.id ? ' on' : '') + '">' + esc(T[k].name) + '</span>'; }).join('') + '</div>';
      h += '<div class="hx-map" id="hxMap">';
      var nn = {}; IDS.forEach(function (k) { nn[k] = 1; });
      for (var e = 0; e < ERAS.length; e++) {
        h += '<section class="hx-era u' + (e % 6) + '"><div class="hx-era-h"><em>' + (e + 1) + '</em><b>' + esc(ERAS[e].name) + '</b><span>' + esc(ERAS[e].when || '') + '</span></div><div class="hx-lanes">';
        IDS.forEach(function (k) {
          var list = T[k].eras[e] || [], from = nn[k];
          h += '<div class="hx-lane ' + k + (k === book.id ? ' on' : '') + '"><div class="hx-lane-h">' + esc(T[k].name) + (list.length ? ' · ' + from + '~' + (from + list.length - 1) + '단계' : '') + '</div><div class="hx-stones">';
          for (var s = 0; s < list.length; s++, nn[k]++) h += stoneHTML(k, nn[k], list[s], RS[k], OP[k]);
          h += '</div></div>';
        });
        h += '</div></section>';
      }
      h += '</div>';
      body.className = 'hx-body at-map';
      body.innerHTML = h;
      var target = body.querySelector('.hx-stone[data-st="' + book.id + ':' + (scrollTo || OP[book.id]) + '"]');
      if (target) {
        var m = $('#hxMap'), sec = target.closest('.hx-era') || target;
        m.scrollTop = Math.max(0, sec.offsetTop - m.offsetTop - 8);
        if (target.offsetTop - m.scrollTop > m.clientHeight * 0.7) m.scrollTop = Math.max(0, target.offsetTop - m.offsetTop - m.clientHeight / 3);
        if (!scrollTo) try { target.focus({ preventScroll: true }); } catch (er) {}
      }
    }

    /* ---------- 단계 ---------- */
    function startStage(n) {
      var it = stageAt(n);
      if (!it || !it.st.quiz) return;
      var r = rec(); r.last = n; saveRec(r);
      S = { n: n, st: it.st, unit: it.unit, slides: val(it.st.concept, R), exps: val(it.st.exp, R), si: 0 };
      body.className = 'hx-body at-stage';
      if (!S.slides.length) return startExp();
      concept();
    }
    function stageHead(right) {
      return '<div class="hx-top"><div class="hx-where"><b>' + S.n + '단계</b><span>' + esc(book.name) + ' · ' + esc(S.unit.name) + ' · ' + esc(S.st.title) + '</span></div>' + (right || '') +
        '<button class="hx-x" type="button" data-act="map">지도</button></div>';
    }
    function guideHTML(mood, text, small) { return '<div class="hx-guide' + (small ? ' small' : '') + '">' + A.guide(mood) + '<div class="hx-bubble hx-in" id="hxSay">' + text + '</div></div>'; }
    function concept() {
      var sl = S.slides[S.si], last = S.si === S.slides.length - 1;
      body.innerHTML = stageHead('<div class="hx-phase c">① 그림 이야기</div>') +
        '<div class="hx-stagebox concept">' + guideHTML(S.si === 0 ? 'happy' : '', sl.say) +
        '<div class="hx-art">' + (sl.art || '') + '</div>' +
        '<div class="hx-cnav"><span class="hx-dots">' + S.slides.map(function (_, i) { return '<i class="' + (i === S.si ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        (S.si ? '<button class="hx-btn" type="button" data-act="prev">◀ 앞으로</button>' : '') +
        '<button class="hx-btn go" type="button" data-act="' + (last ? 'toexp' : 'next') + '">' + (last ? (S.exps.length ? '해 보러 가기 ▶' : '문제 풀기 ▶') : '다음 ▶') + '</button></div></div>';
      var b = $('.hx-btn.go'); if (b) b.focus();
    }

    /* ---------- 해 보기 ---------- */
    function startExp() { if (!S.exps.length) return startQuiz(); E = { i: 0 }; initExp(); }
    function initExp() {
      var sp = S.exps[E.i];
      E = { i: E.i, sp: sp, stage: sp.predict ? 'pre' : 'do', pred: null, sel: null, placed: [], f: 0, found: {}, k: 0, ended: false, miss: 0 };
      if (sp.type === 'slide') { E.v = sp.v0 != null ? sp.v0 : sp.min; E.goals = {}; }
      if (sp.type === 'look' && sp.mode === 'find') E.ask = shuffle(Object.keys(sp.parts));
      if (sp.type === 'order') E.tray = shuffle(sp.items.map(function (_, i) { return i; }));
      if (sp.type === 'sort' || sp.type === 'put') E.tray = shuffle(sp.items.map(function (_, i) { return i; }));
      expScreen();
    }
    function expHead() { return stageHead('<div class="hx-phase e">② 해 봐요 ' + (E.i + 1) + ' / ' + S.exps.length + '</div>'); }
    function itemHTML(it, i, cls) {
      return '<button class="hx-item' + (cls || '') + '" type="button" data-it="' + i + '">' + (it.k ? A.icon(it.k, 1.25) : it.html || '') + '<span>' + it.name + '</span></button>';
    }
    function expScreen() {
      var sp = E.sp, h = expHead();
      if (E.stage === 'pre') {
        h += '<div class="hx-stagebox exp">' + guideHTML('think', '<b>먼저 생각해 봐요!</b> ' + sp.predict.q, true) +
          (sp.predict.art ? '<div class="hx-scene">' + sp.predict.art + '</div>' : '') +
          '<div class="hx-choices' + (sp.predict.wide ? ' wide' : '') + '">' + sp.predict.c.map(function (c, i) { return '<button class="hx-ch" type="button" data-pred="' + i + '">' + c + '</button>'; }).join('') + '</div>' +
          '<p class="hx-note">먼저 생각해서 골라 보고, 해 보면서 확인해요.</p></div>';
        body.innerHTML = h;
        return;
      }
      var t = sp.type, work = '', ctl = '';
      if (t === 'put') {
        work = '<div class="hx-scene drop" data-drop="scene">' + sp.scene(E.placed) + '</div>';
        ctl = '<div class="hx-tray">' + E.tray.map(function (i) { return E.placed.some(function (p) { return p.i === i; }) ? '' : itemHTML(sp.items[i], i); }).join('') + '</div>';
      } else if (t === 'sort') {
        work = '<div class="hx-bins n' + sp.bins.length + '">' + sp.bins.map(function (b) {
          return '<button class="hx-bin" type="button" data-drop="' + b.id + '"><span class="hx-bin-h">' + (b.k ? A.icon(b.k, 1) : '') + '<b>' + b.label + '</b></span><span class="hx-bin-in">' +
            E.placed.filter(function (p) { return p.bin === b.id; }).map(function (p) { var it = sp.items[p.i]; return '<i>' + (it.k ? A.icon(it.k, 0.7) : '') + it.name + '</i>'; }).join('') + '</span></button>';
        }).join('') + '</div>';
        ctl = '<div class="hx-tray">' + E.tray.map(function (i) { return E.placed.some(function (p) { return p.i === i; }) ? '' : itemHTML(sp.items[i], i, E.sel === i ? ' sel' : ''); }).join('') + '</div>';
      } else if (t === 'time') {
        var fr = sp.frames[E.f];
        work = '<div class="hx-scene" id="hxArt">' + fr.art + '</div>';
        ctl = E.f < sp.frames.length - 1 ? '<div class="hx-ctl"><span class="hx-step">' + (E.f + 1) + ' / ' + sp.frames.length + '</span><button class="hx-btn go" type="button" data-act="tick">' + (sp.btn || '다음') + ' ▶</button></div>' : '';
      } else if (t === 'slide') {
        work = '<div class="hx-scene" id="hxArt">' + sp.art(E.v) + '</div>';
        ctl = '<div class="hx-slide"><span class="hx-sl-l">' + sp.label + '</span><button class="hx-pm" type="button" data-act="minus">−</button>' +
          '<input type="range" id="hxRange" min="' + sp.min + '" max="' + sp.max + '" step="' + (sp.step || 1) + '" value="' + E.v + '">' +
          '<button class="hx-pm" type="button" data-act="plus">＋</button><b id="hxVal">' + fmtV(E.v) + '</b></div>' +
          '<div class="hx-goals" id="hxGoals">' + goalsHTML() + '</div>';
      } else if (t === 'look') {
        work = '<div class="hx-scene look' + (sp.mode === 'find' ? ' find' : '') + '" id="hxArt">' + sp.art + '</div>';
        ctl = '<div class="hx-goals" id="hxGoals">' + lookChips() + '</div>';
      } else if (t === 'order') {
        work = '<div class="hx-slots" data-drop="slots">' + sp.items.map(function (it, i) {
          return '<span class="hx-slot' + (i < E.k ? ' got' : i === E.k ? ' now' : '') + '"><em>' + (i + 1) + '</em>' + (i < E.k ? (it.k ? A.icon(it.k, 1) : it.html || '') + '<span>' + it.name + '</span>' : '') + '</span>';
        }).join('') + '</div>';
        ctl = '<div class="hx-tray">' + E.tray.map(function (i) { return i < E.k ? '' : itemHTML(sp.items[i], i); }).join('') + '</div>';
      }
      var first = t === 'time' ? sp.frames[E.f].say : t === 'slide' ? sp.say(E.v) : t === 'look' && sp.mode === 'find' ? findAsk() : sp.say;
      h += '<div class="hx-stagebox exp ' + t + '">' + guideHTML('', first, true) + work + ctl + '<div id="hxEnd"></div></div>';
      body.innerHTML = h;
      if (E.ended) showEnd(true);
      else if (t === 'time' && E.f === sp.frames.length - 1) finish();
      else { var g = $('.hx-btn.go'); if (g) g.focus(); }
    }
    function fmtV(v) { var sp = E.sp; return sp.fmt ? sp.fmt(v) : v + (sp.unit || ''); }
    function goalsHTML() { return (E.sp.goals || []).map(function (g, i) { return '<span class="hx-goal' + (E.goals[i] ? ' got' : '') + '">' + (E.goals[i] ? '✓ ' : '○ ') + g.name + '</span>'; }).join(''); }
    function lookChips() {
      var sp = E.sp, ks = Object.keys(sp.parts);
      return ks.map(function (k) { return '<span class="hx-goal' + (E.found[k] ? ' got' : '') + '">' + (E.found[k] ? '✓ ' + sp.parts[k].name : '?') + '</span>'; }).join('');
    }
    function findAsk() { return '<b>' + eul(E.sp.parts[E.ask[0]].name) + '</b> 찾아 눌러 봐요'; }
    function finish() { if (E.ended) return; E.ended = true; showEnd(); }
    function showEnd(quiet) {
      var sp = E.sp, h = '<div class="hx-end">';
      if (E.pred != null && sp.predict) {
        var ok = E.pred === sp.predict.a;
        h += '<div class="hx-pred ' + (ok ? 'ok' : 'no') + '">내 생각: ' + sp.predict.c[E.pred] + ' — ' + (ok ? '<b>생각이 맞았어요!</b>' : '<b>생각과 달랐어요.</b> 이제 알았으니 됐어요!') + '</div>';
      }
      if (sp.after) h += '<div class="hx-after">🐢 ' + sp.after + '</div>';
      var last = E.i === S.exps.length - 1;
      h += '<button class="hx-btn go" type="button" data-act="expnext">' + (last ? '문제 풀기 ▶' : '다음 해 보기 ▶') + '</button></div>';
      var el = $('#hxEnd'); if (el) el.innerHTML = h;
      if (!quiet) { beep('ok'); var o = body.querySelector('.hx-guide .tg'); if (o) o.outerHTML = A.guide('happy'); }
      var b = el && el.querySelector('.hx-btn'); if (b) { b.focus(); try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    }
    /* 넣어 보기 · 나누기 · 순서: i 번 카드를 target 에 */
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
      var art = $('#hxArt'); if (art) art.innerHTML = sp.frames[E.f].art;
      say(sp.frames[E.f].say);
      if (E.f === sp.frames.length - 1) { var c = body.querySelector('.hx-ctl'); if (c) c.innerHTML = ''; finish(); }
      else { var st = body.querySelector('.hx-step'); if (st) st.textContent = (E.f + 1) + ' / ' + sp.frames.length; }
    }
    function setV(v) {
      var sp = E.sp; v = Math.max(sp.min, Math.min(sp.max, v)); E.v = v;
      var art = $('#hxArt'); if (art) art.innerHTML = sp.art(v);
      var vl = $('#hxVal'); if (vl) vl.textContent = fmtV(v);
      var rg = $('#hxRange'); if (rg && +rg.value !== v) rg.value = v;
      say(sp.say(v));
      var all = true;
      (sp.goals || []).forEach(function (g, i) { if (g.test(v) && !E.goals[i]) { E.goals[i] = 1; beep('put'); } if (!E.goals[i]) all = false; });
      var gl = $('#hxGoals'); if (gl) gl.innerHTML = goalsHTML();
      if (all) finish();
    }
    function lookTap(id) {
      var sp = E.sp, pt = sp.parts[id]; if (!pt) return;
      function mark(k) { var gs = body.querySelectorAll('#hxArt [data-part="' + k + '"]'); for (var j = 0; j < gs.length; j++) { gs[j].classList.remove('got'); void gs[j].getBoundingClientRect(); gs[j].classList.add('got'); } }
      if (sp.mode === 'find') {
        if (E.ended) return;
        if (id !== E.ask[0]) { E.miss++; beep('no'); shake($('#hxArt')); return say('그건 <b>' + pt.name + '</b>예요. ' + findAsk(), 'think'); }
        E.found[id] = 1; mark(id); beep('ok'); E.ask.shift();
        var gl = $('#hxGoals'); if (gl) gl.innerHTML = lookChips();
        if (!E.ask.length) { say('다 찾았어요! <b>' + pt.name + '</b> — ' + pt.say, 'happy'); return finish(); }
        return say('맞아요, <b>' + pt.name + '</b>! 이번에는 ' + findAsk(), 'happy');
      }
      E.found[id] = 1; mark(id); beep('put');
      say('<b>' + pt.name + '</b> — ' + pt.say, '');
      var g2 = $('#hxGoals'); if (g2) g2.innerHTML = lookChips();
      if (Object.keys(sp.parts).every(function (k) { return E.found[k]; })) finish();
    }
    function nextExp() { if (E.i + 1 >= S.exps.length) return startQuiz(); E.i++; initExp(); }

    /* ---------- 문제 ---------- */
    function startQuiz() { E = null; Q = { list: buildQuiz(S.st, R), i: 0, tries: 0, first: 0, locked: false, shown: false }; question(); }
    function cur() { return Q.list[Q.i]; }
    function phaseInfo() {
      var p = cur(), np = 0, nt = 0, ip = 0, it = 0;
      for (var i = 0; i < Q.list.length; i++) { if (Q.list[i].kind === 'practice') { np++; if (i <= Q.i) ip++; } else { nt++; if (i <= Q.i) it++; } }
      return p.kind === 'practice' ? '<div class="hx-phase p">③ 확인 ' + ip + ' / ' + np + '</div>' : '<div class="hx-phase t">③ 생각 ' + it + ' / ' + nt + '</div>';
    }
    function dotsHTML() {
      var h = '<div class="hx-qdots">';
      for (var i = 0; i < Q.list.length; i++) { var p = Q.list[i]; h += '<i class="' + p.kind + (i === Q.i ? ' now' : '') + (p.res === 1 ? ' ok' : p.res === 2 ? ' half' : p.res === 0 ? ' no' : '') + '"></i>'; }
      return h + '</div>';
    }
    function question() {
      var p = cur(), firstThink = p.kind === 'think' && (Q.i === 0 || Q.list[Q.i - 1].kind === 'practice');
      Q.tries = 0; Q.locked = false; Q.shown = false;
      var ans = p.type === 'pick' ? '<div class="hx-pickhelp">👆 그림에서 찾아 눌러요</div>' :
        '<div class="hx-choices' + (p.wide ? ' wide' : '') + '">' + p.choices.map(function (c, i) { return '<button class="hx-ch" type="button" data-ch="' + i + '">' + c + '</button>'; }).join('') + '</div>';
      body.innerHTML = stageHead(phaseInfo()) + dotsHTML() +
        '<div class="hx-stagebox quiz ' + p.kind + '"><div class="hx-qcol">' +
        guideHTML(p.kind === 'think' ? 'think' : '', firstThink ? '이제 생각 문제예요. 천천히!' : p.kind === 'think' ? '잘 읽고 생각해 봐요' : '알아맞혀 볼까요?', true) +
        '<div class="hx-q" id="hxQ">' + (p.vis ? '<div class="hx-vis' + (p.type === 'pick' ? ' look' : '') + '">' + p.vis + '</div>' : '') + '<div class="hx-qt">' + p.q + '</div>' +
        '<div class="hx-hint" id="hxHint" hidden></div></div></div>' +
        '<div class="hx-acol">' + ans + '<div class="hx-afterq" id="hxAfter"></div></div></div>';
    }
    function answer(v) {
      var p = cur();
      if (Q.locked || Q.shown) return;
      var ok = p.type === 'pick' ? v === p.a : +v === p.a;
      if (ok) {
        Q.locked = true; p.res = Q.tries === 0 ? 1 : 2; if (Q.tries === 0) Q.first++;
        beep('ok'); if (ctx.buddy) ctx.buddy('right'); say(pick(PRAISE), 'happy');
        var qel = $('#hxQ'); if (qel) qel.classList.add('right');
        if (p.type === 'pick') markPart(p.a); else { var b = body.querySelector('[data-ch="' + v + '"]'); if (b) b.classList.add('right'); }
        if (p.exp && Q.tries === 0 && p.kind === 'think') { var af = $('#hxAfter'); af.innerHTML = '<div class="hx-show">' + p.exp + '<button class="hx-btn go" type="button" data-act="nextq">다음 ▶</button></div>'; af.querySelector('.hx-btn').focus(); return; }
        later(nextQ, p.kind === 'think' ? 1100 : 850);
        return;
      }
      Q.tries++; beep('no'); if (ctx.buddy) ctx.buddy('wrong'); shake($('#hxQ'));
      if (p.type !== 'pick') { var wb = body.querySelector('[data-ch="' + v + '"]'); if (wb) { wb.classList.add('wrong'); wb.disabled = true; } }
      if (Q.tries === 1) {
        say(pick(CHEER), 'think');
        if (p.hint) { var h = $('#hxHint'); h.innerHTML = '💡 ' + p.hint; h.hidden = false; }
        return;
      }
      Q.shown = true; p.res = 0;
      say('괜찮아요. 같이 볼까요?', '');
      var ansText = p.type === 'pick' ? (p.an || '') : p.choices[p.a];
      var after = $('#hxAfter');
      after.innerHTML = '<div class="hx-show"><div>답: <b>' + ansText + '</b></div>' + (p.exp ? '<div class="hx-exp">' + p.exp + '</div>' : '') +
        '<button class="hx-btn go" type="button" data-act="nextq">다음 ▶</button></div>';
      if (p.type === 'pick') markPart(p.a, true); else { var rb = body.querySelector('[data-ch="' + p.a + '"]'); if (rb) rb.classList.add('right'); }
      var nb = after.querySelector('.hx-btn'); if (nb) nb.focus();
    }
    function markPart(id, ans) { var gs = body.querySelectorAll('#hxQ [data-part="' + id + '"]'); for (var j = 0; j < gs.length; j++) gs[j].classList.add(ans ? 'ans' : 'got'); }
    function nextQ() { Q.i++; if (Q.i >= Q.list.length) return result(); question(); }

    /* ---------- 결과 + 그때 세계에서는? ---------- */
    function result() {
      var total = Q.list.length, rate = Q.first / total, stars = rate >= 0.9 ? 3 : rate >= 0.7 ? 2 : 1;
      var r = rec(), old = r.best[S.n] || 0, gain = Math.max(0, stars - old);
      if (stars > old) r.best[S.n] = stars;
      saveRec(r);
      if (ctx.log) ctx.log(book.name + ' ' + S.n + '단계 · ' + S.st.title + ' — ' + Math.round(rate * total) + '/' + total + ' 맞힘', stars, 'study');
      if (gain) ctx.addStars('study', gain);
      var nx = stageAt(S.n + 1), nextReady = nx && nx.st.quiz;
      var msg = stars === 3 ? '완벽해요! 꼬마 역사학자 탄생!' : stars === 2 ? '아주 잘했어요!' : '끝까지 해냈어요! 한 번 더 하면 별이 늘어요.';
      var mt = S.st.meet, meet = '';
      if (mt) {
        var ok = OTHER[book.id], to = mt.to, ot = to && T[ok] ? stageAt(to, ok) : null, go = ot && canOpen(ok, to);
        meet = '<div class="hx-meet ' + ok + '"><b>' + MEET_H[book.id] + '</b><p>' + mt.say + '</p>' +
          (go ? '<button class="hx-btn" type="button" data-meet="' + ok + ':' + to + '">' + esc(T[ok].name) + ' ' + to + '단계 · ' + esc(ot.st.title) + ' ▶</button>' :
            ot ? '<span class="hx-note">' + esc(T[ok].name) + ' ' + to + '단계 · ' + esc(ot.st.title) + (ot.st.quiz ? ' — 앞 단계를 하면 열려요' : ' — 만드는 중') + '</span>' : '') + '</div>';
      }
      Q = null;
      body.innerHTML = stageHead('') + '<div class="hx-stagebox result">' + guideHTML('happy', msg) +
        '<div class="hx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"></i>'; }).join('') + '</div>' +
        '<p class="hx-score">한 번에 맞힌 문제 <b>' + Math.round(rate * total) + '</b> / ' + total + '</p>' +
        (gain ? '<p class="hx-gain"><i class="pg-star study"></i>공부 별 ' + gain + '개를 받았어요</p>' : old ? '<p class="hx-note">지난번 기록 ★' + old + ' 은 그대로예요</p>' : '') +
        meet +
        '<div class="hx-go-row"><button class="hx-btn" type="button" data-act="map">지도</button><button class="hx-btn" type="button" data-act="again">다시 하기</button>' +
        (nextReady ? '<button class="hx-btn go" type="button" data-act="nextst">다음 단계 ▶</button>' : '') + '</div></div>';
      var g = $('.hx-btn.go'); if (g) g.focus();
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
        g.className += ' hx-ghost'; g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
        drag.ox = e.clientX - r.left; drag.oy = e.clientY - r.top;
        host.querySelector('.hx').appendChild(g); drag.ghost = g; drag.el.classList.add('lift');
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
    function goStage(key) {
      var kp = key.split(':'), k = kp[0], n = +kp[1], it = stageAt(n, k), r = recOf(k);
      if (!it) return;
      if (!it.st.quiz) return toast('이 단계는 지금 만드는 중이에요');
      if (n > opened(r) && !r.best[n]) return toast('앞 단계를 먼저 해요');
      if (k !== book.id) { setBook(k); ctx.save('hist_track', k); }
      return startStage(n);
    }
    on(host, 'click', function (e) {
      if (Date.now() < noClickUntil) return;
      var pt = e.target.closest('[data-part]');
      if (pt) {
        var id = pt.getAttribute('data-part');
        if (E && E.stage === 'do' && E.sp.type === 'look' && pt.closest('#hxArt')) return lookTap(id);
        if (Q && cur() && cur().type === 'pick' && pt.closest('#hxQ')) return answer(id);
      }
      var b = e.target.closest('[data-act],[data-st],[data-ch],[data-book],[data-pred],[data-it],[data-drop],[data-meet]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.book) { setBook(d.book); ctx.save('hist_track', book.id); return map(); }
      if (d.st) return goStage(d.st);
      if (d.meet) return goStage(d.meet);
      if (d.pred != null && E) { E.pred = +d.pred; E.stage = 'do'; beep('put'); return expScreen(); }
      if (d.it != null && E && E.stage === 'do') {
        var i = +d.it, ty = E.sp.type;
        if (ty === 'sort') { E.sel = E.sel === i ? null : i; expScreen(); if (E.sel != null) say('<b>' + E.sp.items[i].name + '</b> — 어디에 넣을까요? 칸을 눌러요'); return; }
        return drop(i, ty === 'put' ? 'scene' : 'slots');
      }
      if (d.drop && E && E.stage === 'do') {
        if (E.sp.type === 'sort') { if (E.sel == null) return say('먼저 아래에서 넣을 것을 눌러 골라요', 'think'); return drop(E.sel, d.drop); }
        return;
      }
      if (d.act === 'hub' && ctx.hub) return ctx.hub();
      if (d.act === 'sound') { sound = !sound; ctx.save('hist_sound', sound); return map(); }
      if (d.act === 'map') { var back = S ? S.n : null; return map(back); }
      if (d.act === 'next') { S.si++; return concept(); }
      if (d.act === 'prev') { S.si--; return concept(); }
      if (d.act === 'toexp') return startExp();
      if (d.act === 'tick') return tick();
      if (d.act === 'minus') return setV(E.v - (E.sp.step || 1));
      if (d.act === 'plus') return setV(E.v + (E.sp.step || 1));
      if (d.act === 'expnext') return nextExp();
      if (d.act === 'nextq') return nextQ();
      if (d.act === 'again') return startStage(S.n);
      if (d.act === 'nextst') return startStage(S.n + 1);
      if (d.ch != null && Q) return answer(d.ch);
    });
    on(host, 'input', function (e) { if (e.target.id === 'hxRange' && E) setV(+e.target.value); });

    map();
    if (ctx.open) goStage(ctx.open);   /* 이야기 방에서 '시간순 공부에서 더 알아보기' 로 들어올 때 */
    return function () {
      clearTimers(); if (toastT) clearTimeout(toastT);
      if (drag && drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }
  return { mount: mount, _t: { makeR: makeR, buildQuiz: buildQuiz, norm: norm }, josa: { has: has, eul: eul, iga: iga, eunNeun: eunNeun } };
})();
