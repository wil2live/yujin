/* 자판 연습 — 한글(두벌식) · 영어 자판. 자리 연습 → 낱말 → 짧은 글 → 긴 글 + '글자 비' 놀이 + 역대 결과 보기. 단계 · 점수 셈은 typing-data.js.
   한/영 상태와 상관없이 눌린 글쇠 자리(e.code)로 글자를 정하므로 입력기(IME)를 바꾸지 않아도 됩니다.
   틀린 글쇠를 누르면 넘어가지 않고 빨갛게 알려 줌. 통과 정확도(자리 연습 80% · 나머지 90%)를 넘으면 다음 단계가 열리고, 처음 깬 단계는 공부 별 1개.
   화면 자판을 눌러도 칠 수 있음(Shift 는 한 번 누르면 다음 글쇠 하나에 걸림). 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.TypingRoom = (function () {
  /* ---------- 자판 ---------- */
  var ROWS = [
    ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'],
    ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
    ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash']
  ];
  var NUM = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'];
  var T = window.TypingData;
  var EN = { Semicolon: [';', ':'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], Space: [' ', ' '] };
  'qwertyuiopasdfghjklzxcvbnm'.split('').forEach(function (c) { EN['Key' + c.toUpperCase()] = [c, c.toUpperCase()]; });
  NUM.forEach(function (code, i) { EN[code] = ['1234567890'[i], '!@#$%^&*()'[i]]; });
  var KO = {}, koPlain = 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣ;ㅋㅌㅊㅍㅠㅜㅡ,./', koShift = 'ㅃㅉㄸㄲㅆㅛㅕㅑㅒㅖㅁㄴㅇㄹㅎㅗㅓㅏㅣ:ㅋㅌㅊㅍㅠㅜㅡ<>?';
  [].concat(ROWS[0], ROWS[1], ROWS[2]).forEach(function (code, i) { KO[code] = [koPlain[i], koShift[i]]; });
  KO.Space = [' ', ' '];
  var FINGER = {}, FROW = ['lp', 'lr', 'lm', 'li', 'li', 'ri', 'ri', 'rm', 'rr', 'rp'];
  ROWS.forEach(function (r) { r.forEach(function (code, i) { FINGER[code] = FROW[i]; }); });
  NUM.forEach(function (code, i) { FINGER[code] = FROW[i]; });
  FINGER.Space = 'th'; FINGER.ShiftLeft = 'lp'; FINGER.ShiftRight = 'rp';
  var FNAME = { lp: '왼손 새끼손가락', lr: '왼손 약손가락', lm: '왼손 가운뎃손가락', li: '왼손 검지', ri: '오른손 검지', rm: '오른손 가운뎃손가락', rr: '오른손 약손가락', rp: '오른손 새끼손가락', th: '엄지' };
  /* 글자 → 글쇠 (Shift 없는 쪽을 먼저) */
  var STROKE = { ko: {}, en: {} };
  [['ko', KO], ['en', EN]].forEach(function (x) {
    for (var code in x[1]) { var c = x[1][code]; if (!STROKE[x[0]][c[1]]) STROKE[x[0]][c[1]] = { code: code, shift: c[1] !== c[0] }; }
    for (code in x[1]) STROKE[x[0]][x[1][code][0]] = { code: code, shift: false };
  });

  /* ---------- 한글 나누기 · 모으기 ---------- */
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  var JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var SPLIT = { 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ', 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
  var JOIN = {}; for (var j in SPLIT) JOIN[SPLIT[j]] = j;
  function isKo(c) { return /[ㄱ-ㅣ가-힣]/.test(c); }
  function sp(x) { return x ? (SPLIT[x] || x).split('') : []; }
  function parts(ch) {
    var n = ch.charCodeAt(0) - 0xAC00;
    if (n < 0 || n > 11171) return null;
    return { cho: CHO[Math.floor(n / 588)], v: sp(JUNG[Math.floor(n % 588 / 28)]), f: sp(JONG[n % 28]) };
  }
  function keysOf(ch) { var p = parts(ch); return p ? [p.cho].concat(p.v, p.f) : SPLIT[ch] ? SPLIT[ch].split('') : [ch]; }
  function syl(cho, jung, jong) { return String.fromCharCode(0xAC00 + (CHO.indexOf(cho) * 21 + JUNG.indexOf(jung)) * 28 + JONG.indexOf(jong || '')); }
  function joined(list) { var s = list.join(''); return JOIN[s] || s; }
  /* ch 글자를 k 타까지 쳤을 때 보이는 모양 (예: '한' 2타 → '하') */
  function partial(ch, k) {
    var ks = keysOf(ch);
    if (k <= 0) return '';
    if (k >= ks.length) return ch;
    var p = parts(ch);
    if (!p) return ks[0];
    if (k === 1) return p.cho;
    var vk = Math.min(k - 1, p.v.length), fk = k - 1 - p.v.length;
    return syl(p.cho, joined(p.v.slice(0, vk)), fk > 0 ? joined(p.f.slice(0, fk)) : '');
  }
  function strokesOf(line) {
    var out = [];
    for (var i = 0; i < line.length; i++) {
      var ks = keysOf(line[i]);
      for (var k = 0; k < ks.length; k++) {
        var c = ks[k], info = STROKE[isKo(c) ? 'ko' : 'en'][c] || STROKE.en[c];
        if (info) out.push({ c: c, ci: i, code: info.code, shift: info.shift });
      }
    }
    return out;
  }

  var LANG = { ko: '한글', en: '영어' };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[k]; a[k] = t; } return a; }
  function genLines(st) {
    var lines = [], i, g, n;
    if (st.k === 'keys') {
      var set = st.set.split(''), len = set.length <= 4 ? 2 : 3;
      for (i = 0; i < 6; i++) {
        var gs = [];
        for (g = 0; g < 4; g++) { var w = ''; for (n = 0; n < len; n++) { var c; do c = pick(set); while (w && c === w[w.length - 1] && set.length > 1); w += c; } gs.push(w); }
        lines.push(gs.join(' '));
      }
    } else if (st.k === 'syl') {
      for (i = 0; i < 6; i++) {
        var ws = [];
        for (g = 0; g < 4; g++) ws.push(syl(pick(st.cho), pick(st.jung)) + syl(pick(st.cho), pick(st.jung)));
        lines.push(ws.join(' '));
      }
    } else if (st.k === 'words') {
      var bag = [];
      while (bag.length < 6 * st.per) bag = bag.concat(shuffle(st.list));
      for (i = 0; i < 6; i++) lines.push(bag.slice(i * st.per, i * st.per + st.per).join(' '));
    } else lines = st.k === 'long' ? st.list.slice() : shuffle(st.list).slice(0, 5);
    return lines;
  }
  function preview(st) {
    if (st.k === 'keys') return st.set.split('').join(' ');
    if (st.k === 'long') return st.list[0];
    if (st.k === 'syl') return syl(st.cho[0], st.jung[2] || st.jung[0]) + ' ' + syl(st.cho[1], st.jung[0]) + ' …';
    return st.list.slice(0, 2).join(' · ') + ' …';
  }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function show(t) { return t === ' ' ? '&nbsp;' : esc(t); }

  /* ---------- 화면 자판 (SVG — 폭에 맞춰 저절로 줄어듦) ---------- */
  var U = 60, GAP = 6;
  function keyboardSVG(lang, num) {
    var s = '', y, x, top = num ? 1 : 0;
    function key(code, w, cls, main, sub, small) {
      var px = x * U + GAP / 2, py = y * U + GAP / 2, pw = w * U - GAP, ph = U - GAP;
      var g = '<g class="tp-k ' + (cls || '') + (code && FINGER[code] ? ' f-' + FINGER[code] : '') + '"' + (code ? ' data-code="' + code + '"' : '') + '>' +
        '<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" rx="9"/>';
      if (main) g += '<text x="' + (px + pw / 2) + '" y="' + (py + ph / 2 + (main.length > 2 ? 6 : 9)) + '" class="tp-km' + (main.length > 2 ? ' wide' : '') + '">' + esc(main) + '</text>';
      if (sub) g += '<text x="' + (px + 9) + '" y="' + (py + 17) + '" class="tp-ks">' + esc(sub) + '</text>';
      if (small) g += '<text x="' + (px + pw - 8) + '" y="' + (py + ph - 7) + '" class="tp-ke">' + esc(small) + '</text>';
      if (code === 'KeyF' || code === 'KeyJ') g += '<rect x="' + (px + pw / 2 - 8) + '" y="' + (py + ph - 9) + '" width="16" height="3" rx="1.5" class="tp-bump"/>';
      s += g + '</g>';
      x += w;
    }
    function row(r, lead, tail, leadCode, tailCode, leadLbl, tailLbl) {
      x = 0;
      key(leadCode, lead, leadCode ? 'shift' : 'dim', leadLbl);
      for (var i = 0; i < ROWS[r].length; i++) {
        var code = ROWS[r][i], m, sb, sm;
        if (lang === 'ko' && /^Key/.test(code)) { m = KO[code][0]; sb = KO[code][1] !== m ? KO[code][1] : ''; sm = EN[code][1]; }
        else if (/^Key/.test(code)) { m = EN[code][1]; sb = ''; sm = ''; }
        else { m = EN[code][0]; sb = EN[code][1]; sm = ''; }
        key(code, 1, '', m, sb, sm);
      }
      key(tailCode, tail, tailCode ? 'shift' : 'dim', tailLbl);
    }
    if (num) { y = 0; x = 0; key(null, 1, 'dim'); NUM.forEach(function (code) { key(code, 1, '', EN[code][0], EN[code][1]); }); key(null, 4, 'dim'); }
    y = top; row(0, 1.5, 3.5);
    y = top + 1; row(1, 1.75, 3.25);
    y = top + 2; row(2, 2.25, 2.75, 'ShiftLeft', 'ShiftRight', '⇧ Shift', '⇧ Shift');
    y = top + 3; x = 3.75; key('Space', 6.5, 'space', lang === 'ko' ? '띄어쓰기' : 'space');
    return '<svg class="tp-kb" viewBox="0 0 ' + 15 * U + ' ' + (4 + top) * U + '" aria-hidden="true">' + s + '</svg>';
  }

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var lang = ctx.load('typing_lang', 'ko'), finger = ctx.load('typing_finger', true);
    var view = 'home', L = null, G = null, sticky = false, timers = [], offs = [], raf = 0;
    var big = !!ctx.load('typing_big', false), course = null, rk = null, dead = false, picking = false;
    function bag(key) { return (ctx.load(key, null) || {}).best || {}; }
    function mine() { return T.bests([{ best: bag('typing_best'), rec: ctx.load('typing_rec', null) }]); }
    function doneMap() { return T.dones(bag('typing_done'), ctx.load('typing_rec', null)); }
    function put(key, k, v) { var o = {}, b = bag(key), i; for (i in b) o[i] = b[i]; o[k] = v; ctx.save(key, { best: o }); }
    function startLv() { return (ctx.load('typing_start', null) || {})[lang]; }
    /* 여기까지 열림: 깬 단계 가운데 가장 뒤 + 1, 또는 고른 시작 위치 */
    function openTo() {
      var d = doneMap(), m = T.startIdx(lang, startLv());
      T.LIST[lang].forEach(function (s, i) { if (d[lang + ':' + s.id]) m = Math.max(m, i + 1); });
      return Math.min(m, T.LIST[lang].length - 1);
    }
    function later(fn, ms) { var t = setTimeout(function () { var i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(t); }
    function clearAll() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; if (raf) cancelAnimationFrame(raf); raf = 0; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }

    host.innerHTML = '<div class="tp' + (big ? ' big' : '') + '"><div class="tp-body" id="tpBody"></div></div>';
    var body = host.querySelector('#tpBody');

    /* ----- 처음 화면(차림표 · 단계 목록) ----- */
    function home() {
      clearAll(); view = 'home'; L = null; G = null; sticky = false;
      var d = doneMap(), b = mine(), list = T.LIST[lang], to = openTo(), nextI = to, i;
      if (d[lang + ':' + list[to].id]) { nextI = -1; for (i = 0; i <= to; i++) if (!d[lang + ':' + list[i].id]) { nextI = i; break; } }
      var none = !Object.keys(d).some(function (k) { return k.indexOf(lang + ':') === 0; });
      if (!course) course = nextI >= 0 ? list[nextI].c : 'seat';
      var h = '<div class="tp-home"><div class="tp-top"><h1>자판 연습</h1><div class="tp-tabs">';
      ['ko', 'en'].forEach(function (k) { h += '<button type="button" class="tp-tab' + (lang === k ? ' on' : '') + '" data-lang="' + k + '">' + LANG[k] + ' 자판</button>'; });
      h += '</div><button type="button" class="tp-btn" data-act="big" aria-pressed="' + big + '">' + (big ? '✓ ' : '') + '큰 글씨</button><button type="button" class="tp-btn gold" data-act="rank">🏆 역대 결과 보기</button></div>';
      if (none || picking) {
        h += '<div class="tp-start"><b>어디서부터 시작할까요?</b><div>' + [['처음이에요', '글쇠 두 개부터'], ['조금 쳐요', '낱말부터'], ['잘 쳐요', '긴 글까지 바로']].map(function (x, n) {
          return '<button type="button" class="tp-btn' + ((startLv() || 0) === n && startLv() != null ? ' go' : '') + '" data-start="' + n + '">' + x[0] + '<small>' + x[1] + '</small></button>'; }).join('') + '</div></div>';
      }
      h += '<div class="tp-courses">';
      T.COURSE[lang].forEach(function (c, n) {
        var k = c.st.filter(function (s) { return d[lang + ':' + s.id]; }).length;
        h += '<button type="button" class="tp-co' + (course === c.id ? ' on' : '') + '" data-course="' + c.id + '">' + (n + 1) + '. ' + c.t + '<small>' + k + ' / ' + c.st.length + ' 깼어요</small></button>';
      });
      h += '<button type="button" class="tp-co rain' + (course === 'rain' ? ' on' : '') + '" data-course="rain">글자 비 놀이<small>떨어지기 전에!</small></button></div>';
      if (course === 'rain') {
        h += '<div class="tp-game-card"><div><b>글자 비 놀이</b><small>떨어지는 ' + (lang === 'ko' ? '낱자 · 낱말' : '글자 · 낱말') + '을 쳐서 터뜨려요. 바닥에 닿으면 ♥가 줄어요.</small></div>' +
          '<button type="button" class="tp-btn go" data-game="jamo">' + (lang === 'ko' ? '낱자' : '글자') + '</button><button type="button" class="tp-btn go" data-game="word">낱말</button></div>';
      } else {
        h += '<div class="tp-stages">';
        list.forEach(function (st, i) {
          if (st.c !== course) return;
          var key = lang + ':' + st.id, done = d[key], open = i <= to, u = T.unpack(b[key]);
          h += '<button type="button" class="tp-st' + (done ? ' done' : '') + (i === nextI ? ' next' : '') + '"' + (open ? '' : ' disabled') + ' data-st="' + i + '">' +
            '<b>' + (i + 1) + '</b><span>' + esc(st.t) + '</span><small>' + esc(preview(st)) + '</small>' +
            '<em>' + (done ? '✓ ' : '') + (u ? u.score + '점' : open ? '' : '🔒') + '</em></button>';
        });
        h += '</div><p class="tp-note">정확도 <b>' + (course === 'seat' ? 80 : 90) + '%</b>를 넘으면 단계를 깨요. 시간제한은 없어요. 처음 깬 단계는 <i class="pg-star study"></i>공부 별을 받아요.</p>';
      }
      h += '<p class="tp-note">키보드가 있는 컴퓨터에서 해요. 한/영 키는 신경 쓰지 않아도 돼요.</p>' +
        '<label class="tp-opt"><input type="checkbox" data-act="finger"' + (finger ? ' checked' : '') + '> 자판에 손가락 색 보기</label>' + (none || picking ? '' : '<div><button type="button" class="tp-btn small" data-act="pick">시작 위치 바꾸기(쉬운 단계 건너뛰기)</button></div>') + '</div>';
      body.className = 'tp-body at-home';
      body.innerHTML = h;
      var f = body.querySelector(picking || (none && startLv() == null) ? '[data-start]' : '.tp-st.next') || body.querySelector('.tp-co.on');
      if (f) f.focus();
    }

    /* ----- 단계 연습 ----- */
    function legend() {
      return '<div class="tp-legend">' + [['lp', '새끼'], ['lr', '약지'], ['lm', '중지'], ['li', '검지'], ['th', '엄지']].map(function (x) { return '<span><i class="tp-fc f-' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') + '</div>';
    }
    function startLesson(i) {
      clearAll(); view = 'lesson'; sticky = false;
      var st = T.LIST[lang][i];
      course = st.c;
      L = { i: i, miss: {}, st: st, lines: genLines(st), li: 0, pos: 0, ok: 0, bad: 0, t0: 0 };
      L.strokes = strokesOf(L.lines[0]);
      body.className = 'tp-body at-lesson';
      body.innerHTML = '<div class="tp-head"><button type="button" class="tp-btn small" data-act="home">← 단계 목록</button><span class="tp-title">' + LANG[lang] + ' ' + (i + 1) + '단계 · ' + esc(st.t) + '</span>' +
        '<span class="tp-stat" id="tpStat"></span></div>' +
        '<div class="tp-paper' + (st.k === 'long' ? ' long' : '') + '"><div class="tp-line" id="tpLine"></div><div class="tp-typed" id="tpTyped"></div><div class="tp-nextline" id="tpNext"></div></div>' +
        '<div class="tp-hint" id="tpHint"></div><div class="tp-kbw' + (finger ? ' fing' : '') + '">' + keyboardSVG(lang, st.num) + legend() + '</div>';
      blurBtn();
      drawLesson();
    }
    function blurBtn() { var a = document.activeElement; if (a && a !== document.body && host.contains(a) && a.blur) a.blur(); }
    function firstOf(strokes, ci) { for (var k = 0; k < strokes.length; k++) if (strokes[k].ci === ci) return k; return strokes.length; }
    function lineHTML(line, strokes, pos) {
      var ci = pos < strokes.length ? strokes[pos].ci : line.length, t = '', ty = '';
      for (var i = 0; i < line.length; i++) t += '<span class="' + (i < ci ? 'd' : i === ci ? 'c' : '') + '">' + show(line[i]) + '</span>';
      for (i = 0; i < ci; i++) ty += show(line[i]);
      if (ci < line.length) { var pt = partial(line[ci], pos - firstOf(strokes, ci)); if (pt) ty += '<u>' + show(pt) + '</u>'; }
      return [t, ty + '<i class="tp-caret"></i>'];
    }
    function drawLesson() {
      var line = L.lines[L.li], hl = lineHTML(line, L.strokes, L.pos);
      body.querySelector('#tpLine').innerHTML = hl[0];
      body.querySelector('#tpTyped').innerHTML = hl[1];
      body.querySelector('#tpNext').innerHTML = L.lines.slice(L.li + 1, L.li + (L.st.k === 'long' ? 3 : 2)).map(esc).join('<br>');
      drawStat();
      guide(L.strokes[L.pos]);
    }
    function speed(ok, t0) { var m = t0 ? (Date.now() - t0) / 60000 : 0; return m > 0.03 ? Math.round(ok / m) : 0; }
    var acc = T.accOf;
    function drawStat() {
      var el = body.querySelector('#tpStat'); if (!el) return;
      el.innerHTML = '줄 <b>' + (L.li + 1) + '</b>/' + L.lines.length + '<span>정확도 <b>' + acc(L.ok, L.bad) + '%</b></span><span>타수 <b>' + speed(L.ok, L.t0) + '</b></span>';
    }
    /* 다음 칠 글쇠 · 손가락 안내 */
    var lastSig = '';
    function guide(ex) {
      var sig = view + (ex ? ex.code + ex.shift + ex.c : '-') + sticky;
      if (view === 'game' && sig === lastSig) return;
      lastSig = sig;
      var kb = body.querySelector('.tp-kb'), hint = body.querySelector('#tpHint');
      if (kb) {
        [].forEach.call(kb.querySelectorAll('.nx'), function (k) { k.classList.remove('nx'); });
        [].forEach.call(kb.querySelectorAll('.stk'), function (k) { k.classList.remove('stk'); });
        if (sticky) [].forEach.call(kb.querySelectorAll('.shift'), function (k) { k.classList.add('stk'); });
      }
      if (!ex) { if (hint) hint.innerHTML = ''; return; }
      var f = FINGER[ex.code], sh = ex.shift ? (f[0] === 'l' ? 'ShiftRight' : 'ShiftLeft') : null;
      if (kb) {
        var k = kb.querySelector('[data-code="' + ex.code + '"]'); if (k) k.classList.add('nx');
        if (sh) { var s2 = kb.querySelector('[data-code="' + sh + '"]'); if (s2) s2.classList.add('nx'); }
      }
      if (hint) hint.innerHTML = '다음: <b class="tp-big">' + (ex.c === ' ' ? '띄어쓰기' : esc(ex.c)) + '</b> <i class="tp-fc f-' + f + '"></i>' + FNAME[f] +
        (sh ? ' <span class="tp-sh">+ ' + (sh === 'ShiftRight' ? '오른손' : '왼손') + ' 새끼로 <b>Shift</b> 누른 채로</span>' : '');
    }
    function flashKey(code, cls) {
      var kb = body.querySelector('.tp-kb'), k = kb && kb.querySelector('[data-code="' + code + '"]');
      if (!k) return;
      k.classList.remove(cls); void k.getBBox(); k.classList.add(cls);
      later(function () { k.classList.remove(cls); }, 260);
    }
    function charOf(code, shift, want) {
      var m = isKo(want) ? KO : EN, c = m[code] || EN[code];
      return c ? c[shift ? 1 : 0] : null;
    }
    function lessonKey(code, shift) {
      var ex = L.strokes[L.pos];
      if (!ex) return;
      if (charOf(code, shift, ex.c) === ex.c) {
        L.ok++; L.pos++; if (!L.t0) L.t0 = Date.now();
        ctx.fx(L.pos >= L.strokes.length ? 'put' : 'key');
        flashKey(code, 'hit');
        if (L.pos >= L.strokes.length) {
          drawLesson();
          L.lock = true;
          if (ctx.buddy) ctx.buddy('right');      /* 한 줄을 다 침 */
          later(function () {
            L.lock = false; L.li++;
            if (L.li >= L.lines.length) return result();
            L.strokes = strokesOf(L.lines[L.li]); L.pos = 0; drawLesson();
          }, 280);
          return;
        }
        drawLesson();
      } else {
        L.bad++; L.miss[ex.c] = (L.miss[ex.c] || 0) + 1; ctx.fx('miss'); flashKey(code, 'miss'); drawStat();
        var c = body.querySelector('#tpLine .c'); if (c) { c.classList.remove('oops'); void c.offsetWidth; c.classList.add('oops'); }
      }
    }
    function result() {
      view = 'result';
      var st = L.st, key = lang + ':' + st.id, a = acc(L.ok, L.bad), s = speed(L.ok, L.t0), sc = T.scoreOf(st, a, s), g = T.gradeOf(sc);
      var pass = L.ok * 100 >= st.pass * (L.ok + L.bad), star = pass && !doneMap()[key], old = T.unpack(mine()[key]), prev = history(key)[0], n = T.pack(sc, a, s, T.today());
      if (!old || n > old.n) put('typing_best', key, n);
      if (star) put('typing_done', key, 1);
      saveHist(key, n);
      if (ctx.log) ctx.log(LANG[lang] + ' ' + (L.i + 1) + '단계 · ' + st.t + ' — ' + sc + '점 (정확도 ' + a + '% · ' + s + '타)', star ? 1 : 0, 'study');
      if (star) ctx.addStars('study', 1);
      var hasNext = L.i + 1 < T.LIST[lang].length && L.i + 1 <= openTo(), diff = prev ? sc - prev.score : 0;
      var msg = !pass ? '조금만 더! 정확도 ' + st.pass + '%를 넘으면 깰 수 있어요.' : a >= 98 ? '완벽해요! 손가락이 척척!' : '잘했어요! 단계를 깼어요!';
      var miss = Object.keys(L.miss).sort(function (x, y) { return L.miss[y] - L.miss[x]; }).slice(0, 3);
      function li(k, v) { return '<li><span>' + k + '</span><b>' + v + '</b></li>'; }
      body.className = 'tp-body at-result';
      body.innerHTML = '<div class="tp-result"><small class="tp-rt">' + LANG[lang] + ' ' + (L.i + 1) + '단계 · ' + esc(st.t) + '</small><h2>' + msg + '</h2>' +
        '<div class="tp-nums"><div class="tp-sc"><small>점수</small><b>' + sc + '점</b><small>' + g[0] + ' ' + g[1] + '</small></div><div><small>정확도</small><b>' + a + '%</b></div><div><small>1분 타수</small><b>' + s + '</b></div></div>' +
        '<ul class="tp-cmp">' + li('지난번과 비교', !prev ? '처음 기록이에요' : diff > 0 ? '▲ ' + diff + '점 올랐어요' : diff < 0 ? prev.score + '점 → ' + sc + '점' : '지난번과 같아요') +
        li('내 최고 점수', !old || sc > old.score ? '🎉 ' + sc + '점 (새 기록)' : old.score + '점') + '<li><span>이 단계 순위</span><b id="tpMyRank">…</b></li>' +
        (miss.length ? li('자주 틀린 글쇠', miss.map(function (c) { return '<i class="tp-mk">' + (c === ' ' ? '띄어쓰기' : esc(c)) + '</i>'; }).join(' ')) : '') + '</ul>' +
        (star ? '<p class="tp-star"><i class="pg-star study"></i>공부 별 1개를 받았어요</p>' : '') +
        '<div class="tp-ctl"><button type="button" class="tp-btn" data-act="home">단계 목록</button><button type="button" class="tp-btn" data-act="rank" data-what="' + st.id + '">🏆 순위 보기</button><button type="button" class="tp-btn' + (pass && hasNext ? '' : ' go') + '" data-act="again">다시 하기</button>' +
        (hasNext ? '<button type="button" class="tp-btn' + (pass ? ' go' : '') + '" data-st="' + (L.i + 1) + '">다음 단계 →</button>' : '') + '</div></div>';
      var f = body.querySelector('.tp-btn.go'); if (f) f.focus();
      var slot = body.querySelector('#tpMyRank'), lg = lang;
      ctx.typingRank().then(function (r) {
        if (dead || !slot.parentNode) return;
        var t = T.ranking(r.rows, lg, st.id), m = t.filter(function (x) { return x.me; })[0];
        slot.textContent = m ? t.length + '명 중 ' + m.rank + '등' : '-';
      });
    }

    /* ----- 성적 · 역대 결과 ----- */
    /* 최근 성적(새것부터). key 가 없으면 지금 자판 전체 */
    function history(key) {
      var h = bag('typing_hist'), out = [];
      for (var k in h) {
        var m = /^([0-9a-z]+):((ko|en):(\w+))$/.exec(k), u = m && T.unpack(h[k]);
        if (!u || (key ? m[2] !== key : m[3] !== lang) || !T.BY[m[3]][m[4]]) continue;
        u.at = parseInt(m[1], 36); u.st = T.BY[m[3]][m[4]]; u.key = m[2]; out.push(u);
      }
      return out.sort(function (a, b) { return b.at - a.at; });
    }
    function saveHist(key, n) {
      var h = bag('typing_hist'), o = {};
      Object.keys(h).sort(function (a, b) { return parseInt(b, 36) - parseInt(a, 36); }).slice(0, 199).forEach(function (k) { o[k] = h[k]; });      /* 최근 200번 */
      o[Date.now().toString(36) + ':' + key] = n;
      ctx.save('typing_hist', { best: o });
    }
    function rank(what) {
      clearAll(); view = 'rank'; L = null; G = null;
      rk = { what: what || 'all', data: null, course: null };
      rk.course = T.BY[lang][rk.what] ? T.BY[lang][rk.what].c : rk.what === 'all' ? 'all' : 'rain';
      drawRank();
      var me = rk;
      ctx.typingRank().then(function (r) { if (dead || view !== 'rank' || rk !== me) return; rk.data = r; drawRank(true); });
    }
    function drawRank(keep) {
      var cs = [['all', '종합']].concat(T.COURSE[lang].map(function (c) { return [c.id, c.t]; }), [['rain', '글자 비'], ['me', '내 성적 변화']]), w = rk.what, sub = [];
      if (rk.course === 'rain') sub = [['jamo', lang === 'ko' ? '낱자' : '글자'], ['word', '낱말']];
      else T.COURSE[lang].forEach(function (c) { if (c.id === rk.course) sub = c.st.map(function (s) { return [s.id, (s.i + 1) + '. ' + s.t]; }); });
      var h = '<div class="tp-home"><div class="tp-top"><button type="button" class="tp-btn small" data-act="home">← 단계 목록</button><h1>역대 결과</h1><div class="tp-tabs">';
      ['ko', 'en'].forEach(function (k) { h += '<button type="button" class="tp-tab' + (lang === k ? ' on' : '') + '" data-rlang="' + k + '">' + LANG[k] + ' 자판</button>'; });
      h += '</div></div><div class="tp-courses">' + cs.map(function (c) { return '<button type="button" class="tp-co' + (rk.course === c[0] ? ' on' : '') + '" data-rcourse="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
      if (sub.length) h += '<div class="tp-subs">' + sub.map(function (c) { return '<button type="button" class="tp-sub' + (w === c[0] ? ' on' : '') + '" data-rwhat="' + c[0] + '">' + esc(c[1]) + '</button>'; }).join('') + '</div>';
      h += rk.course === 'me' ? mineHTML() : rankHTML(w) + '';
      body.className = 'tp-body at-home at-rank';
      body.innerHTML = h + '</div>';
      if (!keep) { var f = body.querySelector('.tp-co.on'); if (f) f.focus(); }
    }
    function rankHTML(w) {
      if (!rk.data) return '<p class="tp-empty">성적을 불러오는 중이에요…</p>';
      var rows = T.ranking(rk.data.rows, lang, w), all = w === 'all', rain = rk.course === 'rain', h = '';
      if (rk.data.scope !== 'all') h += '<p class="tp-note tp-warn">' + (rk.data.err === 'nofn' ? '지금은 이 기기에 로그인한 사람만 보여요. 다른 기기 사람까지 보려면 관리자가 추가 SQL(update_03)을 실행해야 해요.' :
        rk.data.err ? '저장소에 연결이 안 돼서 이 기기에 로그인한 사람만 보여요.' : '이 기기에서 연습한 사람들의 성적이에요.') + '</p>';
      if (!rows.length) return h + '<p class="tp-empty">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!</p>';
      h += '<table class="tp-rank"><thead><tr><th>순위</th><th class="nm">이름</th><th>' + (all ? '점수 합계' : '점수') + '</th>' + (rain ? '' : (all ? '<th>해 본 단계</th>' : '<th>정확도</th>') + '<th>' + (all ? '최고 타수' : '타수') + '</th><th class="dt">날짜</th>') + '</tr></thead><tbody>';
      rows.forEach(function (r) {
        h += '<tr class="' + (r.me ? 'me' : '') + '"><td>' + (['', '🥇', '🥈', '🥉'][r.rank] || r.rank) + '</td><td class="nm">' + ctx.avatar(r.avatar, 'mini') + '<span>' + esc(r.name) + (r.me ? ' <small>나</small>' : '') + '</span></td><td><b>' + r.score + '</b></td>' +
          (rain ? '' : '<td>' + (all ? r.n + '개' : r.acc + '%') + '</td><td>' + r.spd + '</td><td class="dt">' + T.dayText(r.day) + '</td>') + '</tr>';
      });
      h += '</tbody></table>';
      if (all) h += '<p class="tp-note">단계마다 가장 잘한 점수를 모두 더한 순위예요. 여러 단계를 해 볼수록 올라가요.</p>';
      return h;
    }
    function mineHTML() {
      var list = history(), h = '';
      if (!list.length) return '<p class="tp-empty">아직 기록이 없어요. 한 단계를 끝내면 여기에 쌓여요.</p>';
      h = '<table class="tp-rank"><thead><tr><th class="dt">날짜</th><th class="nm">단계</th><th>점수</th><th>지난번보다</th><th>정확도</th><th>타수</th></tr></thead><tbody>';
      list.slice(0, 30).forEach(function (r, i) {
        var p = null; for (var j = i + 1; j < list.length && !p; j++) if (list[j].key === r.key) p = list[j];
        var d = p ? r.score - p.score : 0;
        h += '<tr><td class="dt">' + T.dayText(r.day) + '</td><td class="nm"><span>' + (r.st.i + 1) + '. ' + esc(r.st.t) + '</span></td><td><b>' + r.score + '</b></td><td class="' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') + '">' + (!p ? '처음' : d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + -d : '같음') + '</td><td>' + r.acc + '%</td><td>' + r.spd + '</td></tr>';
      });
      return h + '</tbody></table>';
    }

    /* ----- 글자 비 놀이 ----- */
    function gamePool(kind) {
      if (kind === 'word') return lang === 'ko' ? T.BY.ko.w2.list.concat(T.BY.ko.w4.list) : T.BY.en.w2.list;
      return lang === 'ko' ? 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ'.split('') : 'abcdefghijklmnopqrstuvwxyz'.split('');
    }
    function startGame(kind) {
      clearAll(); view = 'game'; sticky = false;
      var best = (ctx.load('typing_game', null) || {})[lang + '_' + kind] || 0;
      G = { kind: kind, pool: gamePool(kind), items: [], score: 0, hearts: 3, pops: 0, fall: kind === 'word' ? 1 / 13 : 1 / 10, gap: kind === 'word' ? 3.4 : 2.3, next: 0.3, last: 0, best: best, bad: 0 };
      body.className = 'tp-body at-game';
      body.innerHTML = '<div class="tp-head"><button type="button" class="tp-btn small" data-act="home">← 그만하기</button><span class="tp-title">글자 비 · ' + LANG[lang] + ' ' + (kind === 'word' ? '낱말' : '낱자') + '</span><span class="tp-stat" id="tpStat"></span></div>' +
        '<div class="tp-sky" id="tpSky"></div><div class="tp-hint" id="tpHint"></div><div class="tp-kbw' + (finger ? ' fing' : '') + '">' + keyboardSVG(lang) + '</div>';
      blurBtn();
      lastSig = '';
      gameStat();
      raf = requestAnimationFrame(tick);
    }
    function gameStat() {
      var el = body.querySelector('#tpStat'); if (!el || !G) return;
      el.innerHTML = '<span class="tp-hearts">' + '♥♥♥'.slice(0, G.hearts) + '<s>' + '♥♥♥'.slice(G.hearts) + '</s></span><span>점수 <b>' + G.score + '</b></span><span>최고 <b>' + G.best + '</b></span>';
    }
    function spawn() {
      var sky = body.querySelector('#tpSky'), text, tries = 0;
      do { text = pick(G.pool); tries++; } while (tries < 8 && G.items.some(function (it) { return it.text === text; }));
      var it = { text: text, strokes: strokesOf(text), pos: 0, y: 0, x: 8 + Math.random() * 74 };
      it.el = document.createElement('div'); it.el.className = 'tp-drop'; it.el.style.left = it.x + '%';
      sky.appendChild(it.el);
      G.items.push(it); drawDrop(it);
    }
    function drawDrop(it) {
      var hl = lineHTML(it.text, it.strokes, it.pos);
      it.el.innerHTML = '<span class="tp-dt">' + hl[0] + '</span>' + (it.pos ? '<span class="tp-dp">' + hl[1] + '</span>' : '');
      it.el.className = 'tp-drop' + (G.items[0] === it ? ' tg' : '');
    }
    function tick(now) {
      raf = 0;
      if (!G || view !== 'game') return;
      var dt = G.last ? Math.min(0.1, (now - G.last) / 1000) : 0; G.last = now;
      var sky = body.querySelector('#tpSky'); if (!sky) return;
      var H = sky.clientHeight;
      G.next -= dt;
      if (G.next <= 0 && G.items.length < 6) { spawn(); G.next = G.gap; }
      for (var i = 0; i < G.items.length; i++) {
        var it = G.items[i];
        it.y += G.fall * dt;
        it.el.style.top = Math.round(it.y * (H - 40)) + 'px';
        if (it.y >= 1) {
          it.el.parentNode.removeChild(it.el); G.items.splice(i, 1); i--;
          G.hearts--; gameStat();
          sky.classList.remove('hurt'); void sky.offsetWidth; sky.classList.add('hurt');
          if (G.items[0]) drawDrop(G.items[0]);
          if (G.hearts <= 0) return gameOver();
        }
      }
      guide(G.items[0] ? G.items[0].strokes[G.items[0].pos] : null);
      raf = requestAnimationFrame(tick);
    }
    function gameKey(code, shift) {
      var it = G.items[0];
      if (!it) return;
      var ex = it.strokes[it.pos];
      if (charOf(code, shift, ex.c) === ex.c) {
        it.pos++; ctx.fx(it.pos >= it.strokes.length ? 'put' : 'key'); flashKey(code, 'hit');
        if (it.pos >= it.strokes.length) {
          G.items.shift(); G.score += it.strokes.length; G.pops++;
          if (G.pops % 5 === 0) { G.fall *= 1.1; G.gap = Math.max(G.kind === 'word' ? 1.6 : 0.9, G.gap * 0.92); }
          var el = it.el; drawDrop(it); el.classList.add('pop');
          later(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
          if (G.items[0]) drawDrop(G.items[0]);
          gameStat();
        } else drawDrop(it);
      } else { G.bad++; ctx.fx('miss'); flashKey(code, 'miss'); }
    }
    function gameOver() {
      view = 'over';
      var all = ctx.load('typing_game', null) || {}, k = lang + '_' + G.kind, nb = G.score > (all[k] || 0);
      if (nb) { all[k] = G.score; ctx.save('typing_game', all); }
      if (ctx.log) ctx.log('글자 비 · ' + LANG[lang] + ' ' + (G.kind === 'word' ? '낱말' : '낱자') + ' — ' + G.score + '점', 0, 'study');
      var ov = document.createElement('div');
      ov.className = 'tp-over';
      ov.innerHTML = '<div class="tp-over-b"><h2>' + (nb ? '최고 점수!' : '끝!') + '</h2><p class="tp-big-n">' + G.score + '점</p><p class="tp-why">' + (nb ? '지금까지 가장 높은 점수예요.' : '최고 점수 ' + (all[k] || 0) + '점') + '</p>' +
        '<div class="tp-ctl"><button type="button" class="tp-btn" data-act="home">단계 목록</button><button type="button" class="tp-btn" data-act="rank" data-what="' + G.kind + '">🏆 순위 보기</button><button type="button" class="tp-btn go" data-game="' + G.kind + '">한 번 더</button></div></div>';
      body.appendChild(ov);
      var g = ov.querySelector('.go'); if (g) g.focus();
    }

    /* ----- 입력 ----- */
    function input(code, shift) {
      if (view === 'lesson' && L && !L.lock) lessonKey(code, shift);
      else if (view === 'game' && G) gameKey(code, shift);
    }
    on(document, 'keydown', function (e) {
      if (view !== 'lesson' && view !== 'game') return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      var code = e.code.replace(/^Numpad(?=\d$)/, 'Digit');      /* 오른쪽 숫자판도 */
      if (!(code in EN)) return;
      e.preventDefault();
      blurBtn();
      if (e.repeat) return;
      input(code, e.shiftKey || sticky);
      if (sticky) { sticky = false; if (view === 'lesson' && L) guide(L.strokes[L.pos]); }
    });
    on(host, 'click', function (e) {
      var k = e.target.closest('.tp-k[data-code]');
      if (k && (view === 'lesson' || view === 'game')) {
        var code = k.getAttribute('data-code');
        if (code === 'ShiftLeft' || code === 'ShiftRight') { sticky = !sticky; if (view === 'lesson') guide(L.strokes[L.pos]); return; }
        input(code, sticky); sticky = false;
        if (view === 'lesson' && L) guide(L.strokes[L.pos]);
        return;
      }
      var b = e.target.closest('[data-lang],[data-st],[data-act],[data-game],[data-start],[data-course],[data-rlang],[data-rcourse],[data-rwhat]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.lang) { lang = d.lang; course = null; ctx.save('typing_lang', lang); return home(); }
      if (d.course) { course = d.course; home(); var co = body.querySelector('.tp-co.on'); if (co) co.focus(); return; }
      if (d.start) { var sl = {}, o = ctx.load('typing_start', null) || {}; for (var q in o) sl[q] = o[q]; sl[lang] = +d.start; ctx.save('typing_start', sl); course = null; picking = false; return home(); }
      if (d.rlang) { lang = d.rlang; course = null; ctx.save('typing_lang', lang); if (!T.BY[lang][rk.what] && rk.course !== 'rain' && rk.course !== 'me') rk.what = rk.course = 'all'; return drawRank(); }
      if (d.rcourse) {
        rk.course = d.rcourse; rk.what = d.rcourse === 'all' || d.rcourse === 'me' ? 'all' : d.rcourse === 'rain' ? 'jamo' : '';
        if (!rk.what) T.COURSE[lang].forEach(function (c) { if (c.id === rk.course) rk.what = c.st[0].id; });
        return drawRank();
      }
      if (d.rwhat) { rk.what = d.rwhat; drawRank(true); var sb = body.querySelector('.tp-sub.on'); if (sb) sb.focus(); return; }
      if (d.act === 'pick') { picking = true; return home(); }
      if (d.act === 'rank') return rank(d.what);
      if (d.act === 'big') { big = !big; ctx.save('typing_big', big); host.querySelector('.tp').classList.toggle('big', big); home(); var bb = body.querySelector('[data-act="big"]'); if (bb) bb.focus(); return; }
      if (d.st != null) return startLesson(+d.st);
      if (d.game) return startGame(d.game);
      if (d.act === 'home') return home();
      if (d.act === 'again') return startLesson(L.i);
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'finger') { finger = e.target.checked; ctx.save('typing_finger', finger); }
    });

    home();
    return function () {
      dead = true; clearAll();
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }

  return { mount: mount, _t: { strokesOf: strokesOf, partial: partial, keysOf: keysOf, genLines: genLines, KO: KO, EN: EN, STROKE: STROKE } };
})();
