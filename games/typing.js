/* 자판 연습 — 한글(두벌식) · 영어 자판. 단계 연습(자리 익히기 → 글자 → 낱말 → 짧은 글) + '글자 비' 놀이.
   한/영 상태와 상관없이 눌린 글쇠 자리(e.code)로 글자를 정하므로 입력기(IME)를 바꾸지 않아도 됩니다.
   틀린 글쇠를 누르면 넘어가지 않고 빨갛게 알려 줌. 정확도 90% 이상으로 한 단계를 끝내면 다음 단계가 열리고, 처음 깬 단계는 공부 별 1개.
   화면 자판을 눌러도 칠 수 있음(Shift 는 한 번 누르면 다음 글쇠 하나에 걸림). 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.TypingRoom = (function () {
  /* ---------- 자판 ---------- */
  var ROWS = [
    ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'],
    ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
    ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash']
  ];
  var EN = { Semicolon: [';', ':'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], Space: [' ', ' '] };
  'qwertyuiopasdfghjklzxcvbnm'.split('').forEach(function (c) { EN['Key' + c.toUpperCase()] = [c, c.toUpperCase()]; });
  var KO = {}, koPlain = 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣ;ㅋㅌㅊㅍㅠㅜㅡ,./', koShift = 'ㅃㅉㄸㄲㅆㅛㅕㅑㅒㅖㅁㄴㅇㄹㅎㅗㅓㅏㅣ:ㅋㅌㅊㅍㅠㅜㅡ<>?';
  [].concat(ROWS[0], ROWS[1], ROWS[2]).forEach(function (code, i) { KO[code] = [koPlain[i], koShift[i]]; });
  KO.Space = [' ', ' '];
  var FINGER = {}, FROW = ['lp', 'lr', 'lm', 'li', 'li', 'ri', 'ri', 'rm', 'rr', 'rp'];
  ROWS.forEach(function (r) { r.forEach(function (code, i) { FINGER[code] = FROW[i]; }); });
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

  /* ---------- 단계 ---------- */
  var W = {
    koEasy: '나무 오리 하마 고기 바다 다리 우유 아기 사자 여우 기차 포도 바나나 모자 치마 구두 나비 거미 오이 두부 라디오 피아노 노래 개미 배 소리 머리 어머니 아버지 누나 이모 고모 자두 호두 가지 무지개 요리 비누 휴지 의자 과자 사과 돼지 고래 하마 시소 그네 버스 우주'.split(' '),
    koShift: '아빠 오빠 토끼 꼬리 뿌리 찌개 얘기 예쁘다 시계 까치 쓰기 따로 짜요 쏘다 꼬마 아저씨 쓰레기 빠르다 뽀뽀 찌다 떠나다 깨다 또 싸다'.split(' '),
    koFinal: '사람 학교 친구 강아지 고양이 선생님 연필 동생 햇빛 책상 우산 바람 하늘 구름 눈사람 자동차 할머니 할아버지 공책 필통 운동장 놀이터 도서관 병원 시장 꽃 닭 읽기 앉다 많이 넓다 없다 밖 있다 별 달 산 물 불 숲 빵 돈 문'.split(' '),
    koSent: ['나는 학교에 가요.', '오늘은 날씨가 맑아요.', '강아지가 멍멍 짖어요.', '엄마와 함께 책을 읽어요.', '우리 가족은 모두 웃어요.', '친구와 놀이터에서 놀아요.', '하늘에 구름이 떠 있어요.', '사과는 빨갛고 맛있어요.', '꽃밭에 나비가 날아요.', '아빠가 맛있는 요리를 해요.', '동생과 블록을 쌓아요.', '밤하늘에 별이 반짝여요.'],
    koLong: ['가는 말이 고와야 오는 말이 곱다.', '티끌 모아 태산.', '세 살 버릇 여든까지 간다.', '낮말은 새가 듣고 밤말은 쥐가 듣는다.', '천 리 길도 한 걸음부터.', '백지장도 맞들면 낫다.', '돌다리도 두들겨 보고 건너라.', '원숭이도 나무에서 떨어진다.', '소 잃고 외양간 고친다.', '고래 싸움에 새우 등 터진다.'],
    enEasy: 'cat dog sun hat red bus pig cup map bed egg fox box run sit big hot ten yes zoo ant bee owl jam van wet leg mud nap'.split(' '),
    enLong: 'apple happy water house green school friend mother father sister brother yellow orange tiger rabbit flower window pencil family monkey garden purple banana rocket'.split(' '),
    enCap: 'Ant Bee Cat Dog Egg Fish Goat Hen Ink Jam Kite Lion Moon Nest Owl Pig Queen Rose Star Tree Van Wolf Box Yak Zebra'.split(' '),
    enSent: ['I like cats.', 'The sun is hot.', 'My dog can run.', 'I see a red bus.', 'We go to school.', 'The cat is on the bed.', 'I have a big apple.', 'Look at the blue sky.', 'She has a pink hat.', 'Let us play together.'],
    enLong2: ['The little fox jumps over the log.', 'I read a book with my mom.', 'We eat lunch at twelve.', 'Birds sing in the green tree.', 'My brother likes to draw cars.', 'Please close the door.', 'I can count to ten.', 'The moon is bright at night.']
  };
  var STAGES = {
    ko: [
      { t: '기본 자리 · 왼손', k: 'keys', set: 'ㅁㄴㅇㄹ' },
      { t: '기본 자리 · 오른손', k: 'keys', set: 'ㅓㅏㅣ' },
      { t: '기본 줄 · 검지 늘이기', k: 'keys', set: 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ' },
      { t: '기본 줄로 글자 만들기', k: 'syl', cho: 'ㅁㄴㅇㄹㅎ', jung: 'ㅗㅓㅏㅣ' },
      { t: '윗줄 · 왼손', k: 'keys', set: 'ㅂㅈㄷㄱㅅ' },
      { t: '윗줄 · 오른손', k: 'keys', set: 'ㅛㅕㅑㅐㅔ' },
      { t: '윗줄까지 글자 만들기', k: 'syl', cho: 'ㅁㄴㅇㄹㅎㅂㅈㄷㄱㅅ', jung: 'ㅗㅓㅏㅣㅛㅕㅑㅐㅔ' },
      { t: '아랫줄', k: 'keys', set: 'ㅋㅌㅊㅍㅠㅜㅡ' },
      { t: '받침 없는 낱말', k: 'words', list: W.koEasy, per: 3 },
      { t: '된소리 · Shift', k: 'words', list: W.koShift, per: 3 },
      { t: '받침 있는 낱말', k: 'words', list: W.koFinal, per: 3 },
      { t: '짧은 글', k: 'sent', list: W.koSent },
      { t: '속담', k: 'sent', list: W.koLong }
    ],
    en: [
      { t: '기본 자리 · 왼손', k: 'keys', set: 'asdf' },
      { t: '기본 자리 · 오른손', k: 'keys', set: 'jkl;' },
      { t: '기본 줄 · 검지 늘이기', k: 'keys', set: 'asdfghjkl' },
      { t: '윗줄 · 왼손', k: 'keys', set: 'qwert' },
      { t: '윗줄 · 오른손', k: 'keys', set: 'yuiop' },
      { t: '아랫줄 · 왼손', k: 'keys', set: 'zxcvb' },
      { t: '아랫줄 · 오른손', k: 'keys', set: 'nm,.' },
      { t: '짧은 낱말', k: 'words', list: W.enEasy, per: 3 },
      { t: '긴 낱말', k: 'words', list: W.enLong, per: 3 },
      { t: '대문자 · Shift', k: 'words', list: W.enCap, per: 3 },
      { t: '짧은 글', k: 'sent', list: W.enSent },
      { t: '긴 글', k: 'sent', list: W.enLong2 }
    ]
  };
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
    } else lines = shuffle(st.list).slice(0, 5);
    return lines;
  }
  function preview(st) {
    if (st.k === 'keys') return st.set.split('').join(' ');
    if (st.k === 'syl') return syl(st.cho[0], st.jung[2] || st.jung[0]) + ' ' + syl(st.cho[1], st.jung[0]) + ' …';
    return st.list.slice(0, 2).join(' · ') + ' …';
  }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function show(t) { return t === ' ' ? '&nbsp;' : esc(t); }

  /* ---------- 화면 자판 (SVG — 폭에 맞춰 저절로 줄어듦) ---------- */
  var U = 60, GAP = 6;
  function keyboardSVG(lang) {
    var s = '', y, x;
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
    y = 0; row(0, 1.5, 3.5);
    y = 1; row(1, 1.75, 3.25);
    y = 2; row(2, 2.25, 2.75, 'ShiftLeft', 'ShiftRight', '⇧ Shift', '⇧ Shift');
    y = 3; x = 3.75; key('Space', 6.5, 'space', lang === 'ko' ? '띄어쓰기' : 'space');
    return '<svg class="tp-kb" viewBox="0 0 ' + 15 * U + ' ' + 4 * U + '" aria-hidden="true">' + s + '</svg>';
  }

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var lang = ctx.load('typing_lang', 'ko'), finger = ctx.load('typing_finger', true);
    var view = 'home', L = null, G = null, sticky = false, timers = [], offs = [], raf = 0;
    function rec() { var r = ctx.load('typing_rec', null) || {}; ['ko', 'en'].forEach(function (k) { if (!r[k]) r[k] = { done: [], best: {} }; }); return r; }
    function later(fn, ms) { var t = setTimeout(function () { var i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(t); }
    function clearAll() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; if (raf) cancelAnimationFrame(raf); raf = 0; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }

    host.innerHTML = '<div class="tp"><div class="tp-body" id="tpBody"></div></div>';
    var body = host.querySelector('#tpBody');
    function unlocked(r, i) { return i === 0 || r[lang].done.indexOf(i - 1) >= 0; }

    /* ----- 단계 목록 ----- */
    function home() {
      clearAll(); view = 'home'; L = null; G = null; sticky = false;
      var r = rec(), list = STAGES[lang], nextI = -1, i;
      for (i = 0; i < list.length; i++) if (r[lang].done.indexOf(i) < 0 && unlocked(r, i)) { nextI = i; break; }
      var h = '<div class="tp-home"><div class="tp-top"><h1>자판 연습</h1><div class="tp-tabs">';
      ['ko', 'en'].forEach(function (k) { h += '<button type="button" class="tp-tab' + (lang === k ? ' on' : '') + '" data-lang="' + k + '">' + LANG[k] + ' 자판</button>'; });
      h += '</div></div><p class="tp-note">키보드가 있는 컴퓨터에서 해요. 한/영 키는 신경 쓰지 않아도 돼요. 화면 자판을 눌러도 칠 수 있어요. 정확도 <b>90%</b> 이상이면 다음 단계가 열리고, 처음 깬 단계는 <i class="pg-star study"></i>공부 별을 받아요.</p>';
      h += '<div class="tp-stages">';
      for (i = 0; i < list.length; i++) {
        var st = list[i], done = r[lang].done.indexOf(i) >= 0, open = unlocked(r, i), b = r[lang].best[i];
        h += '<button type="button" class="tp-st' + (done ? ' done' : '') + (i === nextI ? ' next' : '') + '"' + (open ? '' : ' disabled') + ' data-st="' + i + '">' +
          '<b>' + (i + 1) + '</b><span>' + esc(st.t) + '</span><small>' + esc(preview(st)) + '</small>' +
          '<em>' + (done ? '✓ ' + (b ? b.acc + '%' : '') : !open ? '🔒' : b ? b.acc + '%' : '') + '</em></button>';
      }
      h += '</div><div class="tp-game-card"><div><b>글자 비 놀이</b><small>떨어지는 ' + (lang === 'ko' ? '낱자 · 낱말' : '글자 · 낱말') + '을 쳐서 터뜨려요. 바닥에 닿으면 ♥가 줄어요.</small></div>' +
        '<button type="button" class="tp-btn" data-game="jamo">' + (lang === 'ko' ? '낱자' : '글자') + '</button><button type="button" class="tp-btn" data-game="word">낱말</button></div>' +
        '<label class="tp-opt"><input type="checkbox" data-act="finger"' + (finger ? ' checked' : '') + '> 자판에 손가락 색 보기</label></div>';
      body.className = 'tp-body at-home';
      body.innerHTML = h;
      var f = body.querySelector('.tp-st.next') || body.querySelector('.tp-tab.on');
      if (f) f.focus();
    }

    /* ----- 단계 연습 ----- */
    function legend() {
      return '<div class="tp-legend">' + [['lp', '새끼'], ['lr', '약지'], ['lm', '중지'], ['li', '검지'], ['th', '엄지']].map(function (x) { return '<span><i class="tp-fc f-' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') + '</div>';
    }
    function startLesson(i) {
      clearAll(); view = 'lesson'; sticky = false;
      var st = STAGES[lang][i];
      L = { i: i, st: st, lines: genLines(st), li: 0, pos: 0, ok: 0, bad: 0, t0: 0 };
      L.strokes = strokesOf(L.lines[0]);
      body.className = 'tp-body at-lesson';
      body.innerHTML = '<div class="tp-head"><button type="button" class="tp-btn small" data-act="home">← 단계 목록</button><span class="tp-title">' + LANG[lang] + ' ' + (i + 1) + '단계 · ' + esc(st.t) + '</span>' +
        '<span class="tp-stat" id="tpStat"></span></div>' +
        '<div class="tp-paper"><div class="tp-line" id="tpLine"></div><div class="tp-typed" id="tpTyped"></div><div class="tp-nextline" id="tpNext"></div></div>' +
        '<div class="tp-hint" id="tpHint"></div><div class="tp-kbw' + (finger ? ' fing' : '') + '">' + keyboardSVG(lang) + legend() + '</div>';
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
      body.querySelector('#tpNext').innerHTML = L.li + 1 < L.lines.length ? esc(L.lines[L.li + 1]) : '';
      drawStat();
      guide(L.strokes[L.pos]);
    }
    function speed(ok, t0) { var m = t0 ? (Date.now() - t0) / 60000 : 0; return m > 0.03 ? Math.round(ok / m) : 0; }
    function acc(ok, bad) { return ok + bad ? Math.round(ok * 100 / (ok + bad)) : 100; }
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
        L.bad++; ctx.fx('miss'); flashKey(code, 'miss'); drawStat();
        var c = body.querySelector('#tpLine .c'); if (c) { c.classList.remove('oops'); void c.offsetWidth; c.classList.add('oops'); }
      }
    }
    function result() {
      view = 'result';
      var a = acc(L.ok, L.bad), s = speed(L.ok, L.t0), pass = a >= 90, r = rec(), R = r[lang], star = false, b = R.best[L.i];
      if (!b || a > b.acc || (a === b.acc && s > b.spd)) R.best[L.i] = { acc: a, spd: s };
      if (pass && R.done.indexOf(L.i) < 0) { R.done.push(L.i); star = true; }
      ctx.save('typing_rec', r);
      if (ctx.log) ctx.log(LANG[lang] + ' 자판 ' + (L.i + 1) + '단계 · ' + L.st.t + ' — 정확도 ' + a + '% · 타수 ' + s, star ? 1 : 0, 'study');
      if (star) ctx.addStars('study', 1);
      var hasNext = pass && L.i + 1 < STAGES[lang].length;
      var msg = a >= 98 ? '완벽해요! 손가락이 척척!' : pass ? '잘했어요! 단계를 깼어요!' : '조금만 더! 정확도 90%를 넘으면 깰 수 있어요.';
      body.className = 'tp-body at-result';
      body.innerHTML = '<div class="tp-result"><h2>' + msg + '</h2><div class="tp-nums"><div><small>정확도</small><b>' + a + '%</b></div><div><small>타수(1분)</small><b>' + s + '</b></div><div><small>틀린 글쇠</small><b>' + L.bad + '</b></div></div>' +
        (star ? '<p class="tp-star"><i class="pg-star study"></i>공부 별 1개를 받았어요</p>' : '') +
        '<div class="tp-ctl"><button type="button" class="tp-btn" data-act="home">단계 목록</button><button type="button" class="tp-btn" data-act="again">다시 하기</button>' +
        (hasNext ? '<button type="button" class="tp-btn go" data-st="' + (L.i + 1) + '">다음 단계 →</button>' : '') + '</div></div>';
      var g = body.querySelector('.tp-btn.go') || body.querySelector('[data-act="again"]'); if (g) g.focus();
    }

    /* ----- 글자 비 놀이 ----- */
    function gamePool(kind) {
      if (kind === 'word') return lang === 'ko' ? W.koEasy.concat(W.koFinal) : W.enEasy;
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
        '<div class="tp-ctl"><button type="button" class="tp-btn" data-act="home">단계 목록</button><button type="button" class="tp-btn go" data-game="' + G.kind + '">한 번 더</button></div></div>';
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
      if (!(e.code in EN)) return;
      e.preventDefault();
      blurBtn();
      if (e.repeat) return;
      input(e.code, e.shiftKey || sticky);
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
      var b = e.target.closest('[data-lang],[data-st],[data-act],[data-game]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.lang) { lang = d.lang; ctx.save('typing_lang', lang); return home(); }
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
      clearAll();
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }

  return { mount: mount, _t: { strokesOf: strokesOf, partial: partial, keysOf: keysOf, genLines: genLines, STAGES: STAGES, KO: KO, EN: EN, STROKE: STROKE } };
})();
