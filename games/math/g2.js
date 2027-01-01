/* 2학년 수학 100단계 (2022 개정 교육과정 단원 순서). 지금은 1학기 전부(1~50단계)만 내용이 있고, 2학기(51~100)는 제목만('만드는 중').
   단계: { title, concept(R) → [{art, say}], practice:[gen], think:[gen] } — np · nt(문제 수)는 unit() 이 단원 안 위치로 정함. */
(function () {
  var A = window.MathArt;

  /* ---------- 숫자 · cm 뒤 조사 바로잡기 (16를 → 16을, 29이 → 29가) ---------- */
  var JOSA = { '을': ['을', '를'], '를': ['을', '를'], '이': ['이', '가'], '가': ['이', '가'], '은': ['은', '는'], '는': ['은', '는'], '과': ['과', '와'], '와': ['과', '와'] };
  function numBatchim(s) { if (s === 'cm') return false; var n = s.replace(/0+$/, ''); if (n !== s) return true; return '013678'.indexOf(s[s.length - 1]) >= 0; }
  function fixJ(t) {
    if (typeof t !== 'string') return t;
    return t.replace(/(\d+|cm)((?:<\/?[bu]>)*)(을|를|이|가|은|는|과|와)(?=[\s<,.?!]|$)/g, function (m, w, tag, j) { return w + tag + JOSA[j][numBatchim(w) ? 0 : 1]; });
  }

  /* ---------- 문제 모양 ---------- */
  function N(q, a, o) { o = o || {}; return { type: 'num', q: fixJ(q), a: a, unit: o.u || '', vis: o.vis, hint: fixJ(o.hint), exp: fixJ(o.exp) }; }
  /* list[0] 이 정답. keep 이면 순서 그대로 */
  function C(R, q, list, o) {
    o = o || {};
    var idx = list.map(function (_, i) { return i; }), order = o.keep ? idx : R.shuffle(idx);
    return { type: 'choice', q: fixJ(q), choices: order.map(function (i) { return list[i]; }), a: order.indexOf(o.ans || 0), vis: o.vis, hint: fixJ(o.hint), exp: fixJ(o.exp), wide: o.wide };
  }
  function b(x) { return '<b>' + x + '</b>'; }
  function has(word) { word = word.replace(/<[^>]*>/g, ''); var c = word.charCodeAt(word.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 !== 0; }
  function iga(w) { return w + (has(w) ? '이' : '가'); }
  function eul(w) { return w + (has(w) ? '을' : '를'); }
  function eunNeun(w) { return w + (has(w) ? '은' : '는'); }
  function wa(w) { return w + (has(w) ? '과' : '와'); }

  var DG = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  function readKo(n) {
    if (n === 0) return '영';
    var s = '', th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, o = n % 10;
    if (th) s += (th === 1 ? '' : DG[th]) + '천';
    if (h) s += (h === 1 ? '' : DG[h]) + '백';
    if (t) s += (t === 1 ? '' : DG[t]) + '십';
    if (o) s += DG[o];
    return s;
  }
  function digits(n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }
  function three(R, zeroChance) {
    var h = R.ri(1, 9), t = R.ri(0, 9), o = R.ri(0, 9);
    if (zeroChance && R.rnd() < zeroChance) { if (R.rnd() < 0.5) t = 0; else o = 0; }
    return h * 100 + t * 10 + o;
  }
  var PLACE = ['백', '십', '일'], PV = [100, 10, 1];

  /* 자리 표 */
  function placeTable(n) {
    var d = digits(n);
    return '<table class="mx-place"><tr><th>백의 자리</th><th>십의 자리</th><th>일의 자리</th></tr><tr>' +
      d.map(function (x, i) { return '<td class="pop" style="animation-delay:' + (i * 0.3) + 's">' + x + '</td>'; }).join('') + '</tr><tr>' +
      d.map(function (x, i) { return '<td class="small pop" style="animation-delay:' + (0.9 + i * 0.3) + 's">' + x * PV[i] + '</td>'; }).join('') + '</tr></table>';
  }
  /* 세로셈 (받아올림 · 받아내림 작은 숫자) */
  function colCalc(a, b2, op) {
    var res = op === '+' ? a + b2 : a - b2, w = String(Math.max(a, b2, res)).length + 1;
    function row(n, cls, pre) {
      var s = String(n), cells = '';
      for (var i = 0; i < w; i++) { var k = i - (w - s.length); cells += '<span>' + (k >= 0 ? s[k] : (i === 0 && pre ? pre : '')) + '</span>'; }
      return '<div class="mx-col-r ' + (cls || '') + '">' + cells + '</div>';
    }
    var carry = '';
    if (op === '+') {
      var c = '', a1 = a % 10 + b2 % 10 >= 10, a2 = Math.floor(a / 10) % 10 + Math.floor(b2 / 10) % 10 + (a1 ? 1 : 0) >= 10;
      for (var i = 0; i < w; i++) { var pos = w - 1 - i; c += '<span>' + ((pos === 1 && a1) || (pos === 2 && a2) ? '1' : '') + '</span>'; }
      carry = '<div class="mx-col-r carry pop" style="animation-delay:.8s">' + c + '</div>';
    } else if (a % 10 < b2 % 10) {
      var c2 = '';
      for (var j = 0; j < w; j++) { var p2 = w - 1 - j; c2 += '<span>' + (p2 === 1 ? (Math.floor(a / 10) % 10 - 1) : p2 === 0 ? '10' : '') + '</span>'; }
      carry = '<div class="mx-col-r carry pop" style="animation-delay:.8s">' + c2 + '</div>';
    }
    return '<div class="mx-col">' + carry + row(a) + row(b2, 'op', op === '+' ? '+' : '−') + '<div class="mx-col-line"></div>' + row(res, 'ans pop" style="animation-delay:1.4s') + '</div>';
  }
  /* 꼭짓점 · 변 이름 붙인 도형 */
  function labeled(n) {
    var pts = [], i, cx = 80, cy = 62, r = 46, out = '';
    for (i = 0; i < n; i++) { var a = -Math.PI / 2 + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    out += '<path d="M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z" fill="#7ec4e8" stroke="#2a241c" stroke-width="3" stroke-linejoin="round"/>';
    out += '<path class="draw" d="M' + pts[0][0] + ' ' + pts[0][1] + 'L' + pts[1][0] + ' ' + pts[1][1] + '" stroke="#f26d8f" stroke-width="6" stroke-linecap="round"/>';
    for (i = 0; i < n; i++) out += '<circle class="pop" style="animation-delay:' + (0.6 + i * 0.2) + 's" cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="6" fill="#f5d76e" stroke="#2a241c" stroke-width="2"/>';
    var mx = (pts[0][0] + pts[1][0]) / 2, my = (pts[0][1] + pts[1][1]) / 2;
    out += '<text x="' + (mx + 10) + '" y="' + (my - 4) + '" font-size="14" font-family="Jua,sans-serif" fill="#f26d8f">변</text>';
    out += '<text x="' + (pts[0][0] - 20) + '" y="' + (pts[0][1] - 10) + '" font-size="14" font-family="Jua,sans-serif" fill="#f5d76e">꼭짓점</text>';
    return A.svg(170, 125, out, 'labeled');
  }

  /* ---------- 문장제 재료 ---------- */
  var THINGS = [{ k: 'acorn', n: '도토리', eat: 1 }, { k: 'candy', n: '사탕', eat: 1 }, { k: 'marble', n: '구슬' }, { k: 'apple', n: '사과', eat: 1 }, { k: 'pencil', n: '연필', u: '자루' }];
  function thing(R, edible) { var list = THINGS.filter(function (t) { return !edible || t.eat; }); return R.pick(list); }
  function addStory(R, a, c) {
    var t = thing(R), u = t.u || '개', s = R.ri(0, 4);
    if (s === 0) return N(R.nameIs + ' ' + eul(t.n) + ' ' + b(a + u) + ' 가지고 있었는데, ' + b(c + u) + '를 더 받았어요. 모두 몇 ' + u + '일까요?', a + c, { u: u, exp: a + ' + ' + c + ' = ' + (a + c) });
    if (s === 1) return N('버스에 ' + b(a + '명') + '이 타고 있었어요. 다음 정류장에서 ' + b(c + '명') + '이 더 탔어요. 버스에 탄 사람은 모두 몇 명일까요?', a + c, { u: '명', exp: a + ' + ' + c + ' = ' + (a + c) });
    if (s === 2) return N('동화책을 어제 ' + b(a + '쪽') + ', 오늘 ' + b(c + '쪽') + ' 읽었어요. 모두 몇 쪽을 읽었을까요?', a + c, { u: '쪽', exp: a + ' + ' + c + ' = ' + (a + c) });
    if (s === 3) return N('줄넘기를 아침에 ' + b(a + '번') + ', 저녁에 ' + b(c + '번') + ' 했어요. 모두 몇 번 했을까요?', a + c, { u: '번', exp: a + ' + ' + c + ' = ' + (a + c) });
    return N('빨간 바구니에 ' + t.n + ' ' + b(a + u) + ', 파란 바구니에 ' + b(c + u) + '가 있어요. ' + eunNeun(t.n) + ' 모두 몇 ' + u + '일까요?', a + c, { u: u, exp: a + ' + ' + c + ' = ' + (a + c) });
  }
  function subStory(R, a, c) {
    var s = R.ri(0, 3);
    if (s === 0) { var t = thing(R, true); return N(iga(t.n) + ' ' + b(a + '개') + ' 있었는데 ' + b(c + '개') + '를 먹었어요. 남은 ' + eunNeun(t.n) + ' 몇 개일까요?', a - c, { u: '개', exp: a + ' − ' + c + ' = ' + (a - c) }); }
    if (s === 1) return N('색종이가 ' + b(a + '장') + ' 있어요. 그중 ' + b(c + '장') + '을 썼어요. 남은 색종이는 몇 장일까요?', a - c, { u: '장', exp: a + ' − ' + c + ' = ' + (a - c) });
    if (s === 2) return N('운동장에 ' + b(a + '명') + '이 있었는데 ' + b(c + '명') + '이 교실로 들어갔어요. 운동장에 남은 사람은 몇 명일까요?', a - c, { u: '명', exp: a + ' − ' + c + ' = ' + (a - c) });
    return N(R.nameIs + ' 구슬이 ' + b(a + '개') + ', 동생은 ' + b(c + '개') + ' 있어요. ' + R.nameI + '가 몇 개 더 많을까요?', a - c, { u: '개', exp: a + ' − ' + c + ' = ' + (a - c), hint: '더 많은 쪽에서 적은 쪽을 빼요.' });
  }

  /* ---------- 덧셈 · 뺄셈 수 고르기 ---------- */
  function addCarry1(R) { var a = R.ri(11, 89), a1 = a % 10; if (a1 < 2) a += 2 - a1, a1 = a % 10; var c = R.ri(10 - a1, 9); if (a + c >= 100) return addCarry1(R); return [a, c]; }
  function addOnes(R) { var a1 = R.ri(2, 9), b1 = R.ri(10 - a1, 9), at = R.ri(1, 7), bt = R.ri(1, 8 - at); return [at * 10 + a1, bt * 10 + b1]; }
  function addTens(R) { var at = R.ri(2, 9), bt = R.ri(10 - at, 9), a1 = R.ri(0, 8), b1 = R.ri(0, 9 - a1); return [at * 10 + a1, bt * 10 + b1]; }
  function addBoth(R) { var at = R.ri(2, 9), bt = R.ri(Math.max(1, 9 - at), 9), a1 = R.ri(2, 9), b1 = R.ri(10 - a1, 9); return [at * 10 + a1, bt * 10 + b1]; }
  function subOne(R) { var a = R.ri(20, 99), a1 = a % 10; if (a1 > 8) a -= 1, a1 = 8; var c = R.ri(a1 + 1, 9); return [a, c]; }
  function subTens(R) { var a = R.ri(3, 9) * 10, c = R.ri(11, a - 1); if (c % 10 === 0) c += R.ri(1, 9); if (c >= a) c = a - R.ri(1, 9); return [a, c]; }
  function subBoth(R) { var at = R.ri(3, 9), bt = R.ri(1, at - 1), a1 = R.ri(0, 8), b1 = R.ri(a1 + 1, 9); return [at * 10 + a1, bt * 10 + b1]; }
  function calc(pair, op, vis) {
    var a = pair[0], c = pair[1], r = op === '+' ? a + c : a - c;
    return N(a + ' ' + (op === '+' ? '+' : '−') + ' ' + c + ' = ?', r, {
      vis: vis ? A.twoNums(a, c, op === '+' ? '+' : '−') : null,
      hint: op === '+' ? '일의 자리부터 더해요. 10이 넘으면 십의 자리로 1을 올려요.' : '일의 자리끼리 뺄 수 없으면 십의 자리에서 10을 빌려 와요.',
      exp: colCalc(a, c, op)
    });
  }

  /* ---------- 단원 1. 세 자리 수 ---------- */
  var U1 = [
    { title: '백 알아보기',
      concept: function () { return [
        { art: A.blocks(0, 9, 0), say: '십 모형이 9개 있어요. 10, 20, 30 … ' + b('90') + '!' },
        { art: '<div class="ma-row">' + A.blocks(0, 10, 0) + '<span class="ma-op">→</span>' + A.blocks(1, 0, 0) + '</div>', say: '10이 ' + b('10개') + ' 모이면 ' + b('100(백)') + '이 돼요. 100은 99보다 1 큰 수예요.' }]; },
      practice: [
        function (R) { var n = R.ri(3, 10); return N('십 모형을 세어 보세요. 모두 얼마일까요?', 10 * n, { vis: A.blocks(0, n, 0), hint: '10, 20, 30 … 하고 10씩 세어 봐요.', exp: '10이 ' + n + '개 → ' + 10 * n }); },
        function (R) { var k = R.pick([1, 10, 20, 30]); return N(b(100 - k) + '보다 ' + b(k) + ' 큰 수는 얼마일까요?', 100, { hint: (100 - k) + '에서 ' + k + '만큼 세어 올라가요.', exp: (100 - k) + ' + ' + k + ' = 100' }); },
        function (R) { var m = R.ri(4, 9); return N('10이 ' + b(m + '개') + ' 있어요. 100이 되려면 10이 몇 개 더 있어야 할까요?', 10 - m, { u: '개', vis: A.blocks(0, m, 0), hint: '10이 10개면 100이에요.', exp: '10 − ' + m + ' = ' + (10 - m) }); },
        function (R) { var v = R.pick([[1, '99'], [10, '90']]); return N('100은 ' + b(v[1]) + '보다 얼마 더 큰 수일까요?', v[0], { exp: v[1] + ' + ' + v[0] + ' = 100' }); }
      ],
      think: [
        function (R) { var n = R.ri(3, 9); return N('10원짜리 동전이 ' + b(n + '개') + ' 있어요. 100원이 되려면 10원짜리가 몇 개 더 있어야 할까요?', 10 - n, { u: '개', vis: A.coins(0, n, 0), hint: '10원짜리 10개가 100원이에요.', exp: '10 − ' + n + ' = ' + (10 - n) }); },
        function (R) { var t = thing(R); return N(eul(t.n) + ' 10개씩 묶었어요. ' + t.n + ' ' + b('100개') + '는 몇 묶음일까요?', 10, { u: '묶음', vis: A.items(t.k, 20, 10), hint: '10이 몇 개면 100일까요?', exp: '10이 10개 → 100' }); },
        function (R) { var m = R.ri(2, 8); return N('공책 100권을 10권씩 묶었어요. 그중 ' + b(m + '묶음') + '을 나누어 주었어요. 남은 묶음은 몇 묶음일까요?', 10 - m, { u: '묶음', hint: '100권은 10권씩 10묶음이에요.', exp: '10 − ' + m + ' = ' + (10 - m) }); },
        function (R) { return N(R.nameIs + ' 하루에 줄넘기를 ' + b('10번') + '씩 해요. 며칠 동안 하면 모두 ' + b('100번') + '이 될까요?', 10, { u: '일', hint: '10씩 세어 100이 될 때까지 몇 번 세었나요?', exp: '10이 10번 → 100' }); }
      ] },
    { title: '몇백 알아보기',
      concept: function () { return [
        { art: A.blocks(3, 0, 0), say: '백 모형이 3개면 ' + b('300') + '이에요. ' + b('삼백') + '이라고 읽어요.' },
        { art: A.coins(5, 0, 0), say: '100원짜리 동전 5개는 ' + b('500원(오백 원)') + '!' }]; },
      practice: [
        function (R) { var k = R.ri(2, 9); return N('백 모형은 모두 얼마일까요?', 100 * k, { vis: A.blocks(k, 0, 0), hint: '100, 200, 300 … 하고 세어 봐요.', exp: '100이 ' + k + '개 → ' + 100 * k }); },
        function (R) { var k = R.ri(2, 9); return N('100이 ' + b(k + '개') + '인 수는 얼마일까요?', 100 * k, { exp: '100이 ' + k + '개 → ' + 100 * k }); },
        function (R) { var k = R.ri(2, 9); return N(b(k * 100) + '은 100이 몇 개인 수일까요?', k, { u: '개', exp: k * 100 + ' → 100이 ' + k + '개' }); },
        function (R) { var k = R.ri(2, 9); return C(R, b(k * 100) + '을 바르게 읽은 것은?', [DG[k] + '백', DG[k] + '십', DG[k] + '천'], { exp: k * 100 + ' → ' + DG[k] + '백' }); },
        function (R) { var k = R.ri(2, 9); return N(b(readKo(k * 100)) + '을 수로 쓰면?', k * 100, { exp: readKo(k * 100) + ' → ' + k * 100 }); }
      ],
      think: [
        function (R) { var k = R.ri(2, 9); return N('100원짜리 동전 ' + b(k + '개') + '는 모두 얼마일까요?', 100 * k, { u: '원', vis: A.coins(k, 0, 0), exp: '100원이 ' + k + '개 → ' + 100 * k + '원' }); },
        function (R) { var k = R.ri(2, 9); return N('한 상자에 사과가 ' + b('100개') + '씩 들어 있어요. ' + b(k + '상자') + '에는 사과가 모두 몇 개일까요?', 100 * k, { u: '개', exp: '100이 ' + k + '개 → ' + 100 * k }); },
        function (R) { var k = R.ri(2, 8), up = R.rnd() < 0.5; return N(b(k * 100) + '보다 100 ' + (up ? '큰' : '작은') + ' 수는 얼마일까요?', (up ? k + 1 : k - 1) * 100, { hint: '100이 하나 ' + (up ? '늘어나요' : '줄어들어요') + '.', exp: k * 100 + (up ? ' + ' : ' − ') + '100 = ' + (up ? k + 1 : k - 1) * 100 }); },
        function (R) { var k = R.ri(3, 9); return N('도토리 ' + b(k * 100 + '개') + '를 100개씩 봉지에 담으면 몇 봉지가 될까요?', k, { u: '봉지', exp: k * 100 + '은 100이 ' + k + '개' }); }
      ] },
    { title: '세 자리 수 읽고 쓰기',
      concept: function () { return [
        { art: A.blocks(2, 4, 3), say: '백 모형 2개, 십 모형 4개, 일 모형 3개 → ' + b('243') },
        { art: A.cards([3, 0, 5]), say: '243은 ' + b('이백사십삼') + '. 0이 있는 자리는 읽지 않아요. 305 → ' + b('삼백오') }]; },
      practice: [
        function (R) { var h = R.ri(1, 6), t = R.ri(0, 9), o = R.ri(0, 9); return N('수 모형이 나타내는 수는 얼마일까요?', h * 100 + t * 10 + o, { vis: A.blocks(h, t, o), hint: '백 모형, 십 모형, 일 모형을 따로 세어 봐요.', exp: '100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개' }); },
        function (R) {
          var n = three(R, 0.35), d = digits(n), w1 = d[0] * 100 + d[2] * 10 + d[1], w2 = d[1] ? d[1] * 100 + d[0] * 10 + d[2] : n + 10;
          if (w1 === n) w1 = n + 1; if (w2 === n || w2 === w1) w2 = n + 100 > 999 ? n - 100 : n + 100;
          return C(R, b(n) + '을 바르게 읽은 것은?', [readKo(n), readKo(w1), readKo(w2)], { exp: n + ' → ' + readKo(n) });
        },
        function (R) { var n = three(R, 0.4); return N(b(readKo(n)) + '을 수로 쓰면?', n, { hint: '백, 십, 일 앞의 숫자를 차례로 써요. 없는 자리는 0이에요.', exp: readKo(n) + ' → ' + n }); },
        function (R) { var h = R.ri(1, 9), t = R.ri(0, 9), o = R.ri(0, 9); return N('100이 ' + b(h + '개') + ', 10이 ' + b(t + '개') + ', 1이 ' + b(o + '개') + '인 수는?', h * 100 + t * 10 + o, { exp: h * 100 + ' + ' + t * 10 + ' + ' + o + ' = ' + (h * 100 + t * 10 + o) }); }
      ],
      think: [
        function (R) { var h = R.ri(1, 4), t = R.ri(1, 5), o = R.ri(0, 5); return N('동전은 모두 얼마일까요?', h * 100 + t * 10 + o, { u: '원', vis: A.coins(h, t, o), hint: '100원, 10원, 1원을 따로 세어요.', exp: h * 100 + ' + ' + t * 10 + ' + ' + o + ' = ' + (h * 100 + t * 10 + o) }); },
        function (R) { var h = R.ri(1, 7), t = R.ri(10, 15), o = R.ri(0, 9), v = h * 100 + t * 10 + o; return N('100이 ' + b(h + '개') + ', 10이 ' + b(t + '개') + ', 1이 ' + b(o + '개') + '인 수는?', v, { hint: '10이 10개면 100이에요. 10이 ' + t + '개는 ' + t * 10 + '이에요.', exp: h * 100 + ' + ' + t * 10 + ' + ' + o + ' = ' + v }); },
        function (R) { var h = R.ri(1, 6), t = R.ri(1, 9); return N(R.nameI + '가 가진 돈은 100원짜리 ' + b(h + '개') + ', 10원짜리 ' + b(t + '개') + '예요. 모두 얼마일까요?', h * 100 + t * 10, { u: '원', exp: h * 100 + ' + ' + t * 10 + ' = ' + (h * 100 + t * 10) }); },
        function (R) { var n = R.pick([200, 300, 400, 500, 600, 700, 800]) + R.pick([0, 10]); return N(b(readKo(n)) + '보다 1 작은 수를 수로 쓰면?', n - 1, { hint: n + '을 먼저 쓰고 1 작은 수를 생각해요.', exp: n + ' − 1 = ' + (n - 1) }); }
      ] },
    { title: '자릿값 알아보기',
      concept: function () { return [
        { art: placeTable(457), say: '457에서 4는 ' + b('백의 자리') + ' 숫자이고 ' + b('400') + '을 나타내요.' },
        { art: '<div class="mx-eq pop">457 = 400 + 50 + 7</div>', say: '자리마다 나타내는 값을 더하면 처음 수가 돼요.' }]; },
      practice: [
        function (R) { var n = three(R), p = R.ri(0, 2); return N(b(n) + '에서 ' + b(PLACE[p] + '의 자리') + ' 숫자는 무엇일까요?', digits(n)[p], { vis: placeTable(n).replace(/class="(small )?pop"/g, 'class="$1"').replace(/<tr><td class="small[\s\S]*?<\/tr>/, ''), exp: n + '의 ' + PLACE[p] + '의 자리 숫자는 ' + digits(n)[p] }); },
        function (R) {
          var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), n = d[0] * 100 + d[1] * 10 + d[2], p = R.ri(0, 2);
          return C(R, b(n) + '에서 숫자 ' + b(d[p]) + '는 어느 자리 숫자일까요?', ['백의 자리', '십의 자리', '일의 자리'], { keep: true, ans: p, exp: n + ' → ' + d[p] + '는 ' + PLACE[p] + '의 자리' });
        },
        function (R) {
          var n = three(R), d = digits(n), p = R.ri(0, 1); if (!d[p]) { d[p] = R.ri(1, 9); n = d[0] * 100 + d[1] * 10 + d[2]; }
          var s = String(n), shown = s.slice(0, p) + '<u>' + s[p] + '</u>' + s.slice(p + 1);
          return N(b(shown) + '에서 밑줄 친 숫자가 나타내는 값은 얼마일까요?', d[p] * PV[p], { hint: PLACE[p] + '의 자리 숫자는 ' + (p === 0 ? '100' : '10') + '이 몇 개인지 나타내요.', exp: d[p] + ' → ' + d[p] * PV[p] });
        },
        function (R) {
          var h = R.ri(1, 9), t = R.ri(1, 9), o = R.ri(1, 9), n = h * 100 + t * 10 + o;
          return R.rnd() < 0.5 ? N(b(n + ' = ' + h * 100 + ' + □ + ' + o) + '<br>□ 안에 알맞은 수는?', t * 10, { exp: n + ' = ' + h * 100 + ' + ' + t * 10 + ' + ' + o }) :
            N(b(n + ' = □ + ' + t * 10 + ' + ' + o) + '<br>□ 안에 알맞은 수는?', h * 100, { exp: n + ' = ' + h * 100 + ' + ' + t * 10 + ' + ' + o });
        }
      ],
      think: [
        function (R) { var h = R.ri(1, 9), t = R.ri(0, 9), o = R.ri(0, 9); return N('백의 자리 숫자가 ' + b(h) + ', 십의 자리 숫자가 ' + b(t) + ', 일의 자리 숫자가 ' + b(o) + '인 수는?', h * 100 + t * 10 + o, { exp: '' + h + t + o }); },
        function (R) {
          var k = R.ri(2, 9), x = R.ri(1, 9), y = R.ri(0, 9);
          var right = x * 100 + k * 10 + y, w1 = k * 100 + x * 10 + y, w2 = x * 100 + y * 10 + k;
          if (w2 === right || w2 === w1) w2 = k * 100 + y * 10 + (x === k ? 0 : x);
          if (w1 === right) return null;
          return C(R, '숫자 ' + b(k) + '가 ' + b(k * 10) + '을 나타내는 수를 고르세요.', [String(right), String(w1), String(w2)], { hint: k * 10 + '은 십의 자리에 ' + k + '가 있어야 해요.', exp: right + '의 십의 자리 숫자가 ' + k });
        },
        function (R) {
          var k = R.ri(1, 9);
          return R.rnd() < 0.5 ? N('십의 자리 숫자가 ' + b(k) + '인 세 자리 수 중에서 ' + b('가장 작은 수') + '는?', 100 + k * 10, { hint: '백의 자리는 가장 작게(1), 일의 자리도 가장 작게(0).', exp: '1' + k + '0' }) :
            N('백의 자리 숫자가 ' + b(k) + '인 세 자리 수 중에서 ' + b('가장 큰 수') + '는?', k * 100 + 99, { hint: '십의 자리와 일의 자리를 가장 크게(9) 해요.', exp: k + '99' });
        },
        function (R) {
          var o = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), ns = o.map(function (x) { return R.ri(1, 9) * 100 + R.ri(0, 9) * 10 + x; });
          var mi = ns.indexOf(ns.slice().sort(function (a, c) { return c % 10 - a % 10; })[0]), list = [String(ns[mi])];
          for (var i = 0; i < 3; i++) if (i !== mi) list.push(String(ns[i]));
          return C(R, b('일의 자리 숫자') + '가 가장 큰 수를 고르세요.', list, { exp: '일의 자리 숫자만 비교해요.' });
        }
      ] },
    { title: '뛰어 세기',
      concept: function () { return [
        { art: A.hops([100, 200, 300, 400, 500], -1), say: b('100씩') + ' 뛰어 세면 백의 자리 숫자가 1씩 커져요.' },
        { art: A.hops([340, 350, 360, 370, 380], -1), say: b('10씩') + ' 뛰어 세면 십의 자리 숫자가 1씩 커져요. ' + b('1씩') + '이면 일의 자리!' }]; },
      practice: [
        function (R) {
          var step = R.pick([1, 10, 100]), start = step === 100 ? R.ri(1, 5) * 100 + R.ri(0, 99) : step === 10 ? R.ri(100, 940) : R.ri(100, 990);
          var nums = [], i; for (i = 0; i < 5; i++) nums.push(start + i * step);
          if (nums[4] > 999) return null;
          var bl = R.ri(1, 4);
          return N('규칙에 맞게 뛰어 세었어요. ' + b('?') + '에 알맞은 수는?', nums[bl], { vis: A.hops(nums, bl), hint: '앞의 두 수가 얼마씩 커지는지 봐요.', exp: step + '씩 뛰어 세기 → ' + nums.join(', ') });
        }
      ],
      think: [
        function (R) {
          var step = R.pick([1, 10, 100]), start = R.ri(1, 4) * 100 + R.ri(0, 50), nums = [];
          for (var i = 0; i < 5; i++) nums.push(start + i * step);
          return N('몇씩 뛰어 세었을까요?', step, { u: '씩', vis: A.hops(nums, -1), exp: nums[1] + ' − ' + nums[0] + ' = ' + step });
        },
        function (R) {
          var step = R.pick([10, 100]), k = R.ri(2, 4), s = step === 100 ? R.ri(1, 5) * 100 + R.ri(0, 99) : R.ri(100, 900);
          if (s + step * k > 999) return null;
          return N(b(s) + '에서 ' + b(step + '씩 ' + k + '번') + ' 뛰어 센 수는?', s + step * k, { hint: step + '씩 ' + k + '번 더해요.', exp: s + ' → ' + [1, 2, 3, 4].slice(0, k).map(function (i) { return s + step * i; }).join(' → ') });
        },
        function (R) {
          var step = R.pick([10, 100]), k = R.ri(2, 3), s = step === 100 ? R.ri(5, 9) * 100 + R.ri(0, 99) : R.ri(300, 990);
          return N(b(s) + '에서 ' + b(step + '씩 거꾸로 ' + k + '번') + ' 뛰어 센 수는?', s - step * k, { hint: '거꾸로 뛰어 세면 ' + step + '씩 작아져요.', exp: s + ' → ' + [1, 2, 3].slice(0, k).map(function (i) { return s - step * i; }).join(' → ') });
        },
        function (R) {
          var h = R.ri(1, 8), s = h * 100 + 70 + R.ri(0, 9), nums = [];
          for (var i = 0; i < 5; i++) nums.push(s + i * 10);
          return N('10씩 뛰어 세었어요. ' + b('?') + '에 알맞은 수는?', nums[3], { vis: A.hops(nums, 3), hint: '십의 자리가 9를 넘으면 백의 자리 숫자가 1 커져요.', exp: nums.join(', ') });
        }
      ] },
    { title: '세 자리 수의 크기 비교',
      concept: function () { return [
        { art: '<div class="ma-row">' + A.blocks(3, 5, 2) + '<span class="ma-op">&gt;</span>' + A.blocks(3, 2, 7) + '</div>', say: '352와 327: 백의 자리가 같으면 ' + b('십의 자리') + '를 비교해요. 5가 2보다 커요!' },
        { art: '<div class="mx-eq pop">463 &lt; 512</div>', say: '먼저 ' + b('백의 자리') + '부터 비교해요. 4는 5보다 작아요.' }]; },
      practice: [
        function (R) {
          var a = three(R), c, m = R.ri(0, 2);
          if (m === 0) c = three(R); else if (m === 1) c = Math.floor(a / 100) * 100 + R.ri(0, 99); else c = Math.floor(a / 10) * 10 + R.ri(0, 9);
          if (c === a || c < 100) return null;
          return C(R, b(a + ' ○ ' + c) + '<br>○ 안에 알맞은 것은?', ['&gt;', '&lt;'], { keep: true, ans: a > c ? 0 : 1, hint: '백의 자리부터 차례로 비교해요.', exp: a + (a > c ? ' &gt; ' : ' &lt; ') + c });
        },
        function (R) { var a = three(R), c = Math.floor(a / 100) * 100 + R.ri(0, 99); if (a === c) return null; return C(R, '더 큰 수를 고르세요.', [String(Math.max(a, c)), String(Math.min(a, c))], { exp: Math.max(a, c) + ' &gt; ' + Math.min(a, c) }); }
      ],
      think: [
        function (R) {
          var h = R.ri(2, 9), ns = [], i; while (ns.length < 3) { var x = h * 100 + R.ri(0, 99); if (ns.indexOf(x) < 0) ns.push(x); }
          var mx = Math.max.apply(null, ns), list = [String(mx)]; for (i = 0; i < 3; i++) if (ns[i] !== mx) list.push(String(ns[i]));
          return C(R, b('가장 큰 수') + '를 고르세요.', list, { hint: '백의 자리가 모두 같아요. 십의 자리를 보세요.', exp: '가장 큰 수는 ' + mx });
        },
        function (R) {
          var h = R.ri(1, 9), o = R.ri(0, 9), target = h * 100 + R.ri(2, 8) * 10 + R.ri(0, 9), best = -1;
          for (var dd = 0; dd <= 9; dd++) if (h * 100 + dd * 10 + o < target) best = dd;
          if (best < 0 || best === 9) return null;
          return N(b(h + '□' + o + ' &lt; ' + target) + '<br>□ 안에 들어갈 수 있는 숫자 중에서 ' + b('가장 큰 숫자') + '는?', best, { hint: '□에 숫자를 하나씩 넣어 보며 비교해요.', exp: h + '' + best + o + ' &lt; ' + target + ', ' + h + (best + 1) + o + (+(h + '' + (best + 1) + o) === +target ? ' = ' : ' &gt; ') + target });
        },
        function (R) {
          var ns = []; while (ns.length < 3) { var x = three(R); if (ns.indexOf(x) < 0) ns.push(x); }
          var srt = ns.slice().sort(function (a, c) { return a - c; });
          return N(b(ns.join(', ')) + '<br>작은 수부터 차례로 늘어놓을 때 ' + b('가운데') + ' 오는 수는?', srt[1], { exp: srt.join(' &lt; ') });
        }
      ] },
    { title: '수 카드로 수 만들기',
      concept: function () { return [
        { art: A.cards([5, 2, 8]), say: '수 카드 5, 2, 8로 세 자리 수를 만들어요.' },
        { art: '<div class="ma-row">' + A.cards([8, 5, 2]) + '<span class="ma-op">·</span>' + A.cards([2, 5, 8]) + '</div>', say: b('가장 큰 수') + '는 큰 숫자부터 → 852, ' + b('가장 작은 수') + '는 작은 숫자부터 → 258' }]; },
      practice: [
        function (R) { var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), s = d.slice().sort(function (a, c) { return c - a; }); return N('수 카드 3장을 한 번씩 써서 만들 수 있는 ' + b('가장 큰') + ' 세 자리 수는?', s[0] * 100 + s[1] * 10 + s[2], { vis: A.cards(d), hint: '큰 숫자를 백의 자리부터 놓아요.', exp: '' + s[0] + s[1] + s[2] }); },
        function (R) { var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), s = d.slice().sort(function (a, c) { return a - c; }); return N('수 카드 3장을 한 번씩 써서 만들 수 있는 ' + b('가장 작은') + ' 세 자리 수는?', s[0] * 100 + s[1] * 10 + s[2], { vis: A.cards(d), hint: '작은 숫자를 백의 자리부터 놓아요.', exp: '' + s[0] + s[1] + s[2] }); }
      ],
      think: [
        function (R) { var p = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2).sort(function (a, c) { return a - c; }), d = R.shuffle([0, p[0], p[1]]); return N('수 카드로 만들 수 있는 ' + b('가장 작은') + ' 세 자리 수는?', p[0] * 100 + p[1], { vis: A.cards(d), hint: '0은 백의 자리에 올 수 없어요.', exp: p[0] + '0' + p[1] }); },
        function (R) { var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), s = d.slice().sort(function (a, c) { return c - a; }); return N('수 카드로 만들 수 있는 세 자리 수 중 ' + b('두 번째로 큰') + ' 수는?', s[0] * 100 + s[2] * 10 + s[1], { vis: A.cards(d), hint: '가장 큰 수를 먼저 만들고, 십의 자리와 일의 자리를 바꿔 봐요.', exp: '가장 큰 수 ' + s[0] + s[1] + s[2] + ' → 두 번째 ' + s[0] + s[2] + s[1] }); },
        function (R) { var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), k = d[R.ri(0, 2)], o = d.filter(function (x) { return x !== k; }).sort(function (a, c) { return c - a; }); return N('수 카드로 만든 세 자리 수 중 ' + b('십의 자리 숫자가 ' + k) + '인 가장 큰 수는?', o[0] * 100 + k * 10 + o[1], { vis: A.cards(d), hint: k + '를 십의 자리에 놓고, 남은 카드 중 큰 것을 백의 자리에.', exp: '' + o[0] + k + o[1] }); }
      ] }
  ];
  U1.push({ title: '세 자리 수 마무리', mix: true,
    concept: function () { return [{ art: A.blocks(1, 2, 3), say: '세 자리 수에서 배운 것을 모두 해 봐요!' }]; },
    practice: [U1[2].practice[0], U1[3].practice[0], U1[4].practice[0], U1[5].practice[0], U1[2].practice[2], U1[3].practice[2]],
    think: [U1[4].think[1], U1[5].think[1], U1[6].think[0], U1[3].think[2], U1[2].think[1], U1[6].think[1]] });

  /* ---------- 단원 2. 여러 가지 도형 ---------- */
  var OTHER = { tri: ['quad', 'rect', 'circ', 'pent'], quad: ['tri', 'circ', 'pent', 'hex'], circ: ['tri', 'quad', 'rect', 'hex'] };
  function countShapes(R, k, name) {
    var n = R.ri(2, 4), list = [], i; for (i = 0; i < n; i++) list.push(k === 'quad' && R.rnd() < 0.5 ? 'rect' : k);
    while (list.length < 6) list.push(R.pick(OTHER[k]));
    list = R.shuffle(list);
    return N(b(name) + '은 모두 몇 개일까요?', n, { u: '개', vis: A.shapes(list, R.rnd, 6), hint: name + '의 모양을 떠올리며 하나씩 세어 봐요.', exp: name + ' ' + n + '개' });
  }
  function pickShape(R, k, name) {
    var others = R.shuffle(OTHER[k]).slice(0, 2);
    return C(R, b(name) + '을 고르세요.', [A.oneShape(k, R.rnd, '#f5d76e'), A.oneShape(others[0], R.rnd, '#f5d76e'), A.oneShape(others[1], R.rnd, '#f5d76e')], { wide: true, exp: name + '은 ' + (k === 'tri' ? '곧은 선 3개' : k === 'quad' ? '곧은 선 4개' : '곧은 선 없이 동그란') + ' 도형이에요.' });
  }
  var SIDES = { tri: 3, quad: 4, pent: 5, hex: 6 }, SNAME = { tri: '삼각형', quad: '사각형', pent: '오각형', hex: '육각형' };
  function heights(R) { var n = R.ri(2, 4), h = []; for (var i = 0; i < n; i++) h.push(R.ri(1, 3)); return h; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  var U2 = [
    { title: '삼각형',
      concept: function (R) { return [
        { art: A.shapes(['tri', 'tri', 'tri'], R.rnd, 3), say: '곧은 선 ' + b('3개') + '로 둘러싸인 도형을 ' + b('삼각형') + '이라고 해요.' },
        { art: labeled(3), say: '곧은 선을 ' + b('변') + ', 두 변이 만나는 점을 ' + b('꼭짓점') + '이라고 해요. 삼각형은 변 3개, 꼭짓점 3개!' }]; },
      practice: [
        function (R) { return countShapes(R, 'tri', '삼각형'); },
        function (R) { return pickShape(R, 'tri', '삼각형'); },
        function (R) { var w = R.pick(['변', '꼭짓점']); return N('삼각형의 ' + b(w) + '은 몇 개일까요?', 3, { u: '개', vis: A.oneShape('tri', R.rnd), exp: '삼각형은 ' + w + '이 3개' }); }
      ],
      think: [
        function (R) { var k = R.ri(2, 5); return N('삼각형 ' + b(k + '개') + '의 변은 모두 몇 개일까요?', 3 * k, { u: '개', vis: A.shapes(Array(k).join('tri,').split(',').map(function () { return 'tri'; }), R.rnd, 5), hint: '삼각형 하나에 변이 3개예요. 3씩 ' + k + '번 세어요.', exp: [1, 2, 3, 4, 5].slice(0, k).map(function () { return 3; }).join(' + ') + ' = ' + 3 * k }); },
        function (R) { return C(R, '곧은 선 ' + b('3개') + '로 둘러싸인 도형의 이름은?', ['삼각형', '사각형', '원']); },
        function (R) { var two = R.rnd() < 0.5; return N('네모를 선을 따라 잘랐어요. ' + b('삼각형') + '이 몇 개 생길까요?', two ? 4 : 2, { u: '개', vis: A.cutSquare(two ? 'diag2' : 'diag1'), hint: '선으로 나뉜 조각을 하나씩 세어 봐요.', exp: '삼각형 ' + (two ? 4 : 2) + '개' }); }
      ] },
    { title: '사각형',
      concept: function (R) { return [
        { art: A.shapes(['quad', 'rect', 'quad'], R.rnd, 3), say: '곧은 선 ' + b('4개') + '로 둘러싸인 도형을 ' + b('사각형') + '이라고 해요.' },
        { art: labeled(4), say: '사각형은 변이 ' + b('4개') + ', 꼭짓점도 ' + b('4개') + '예요.' }]; },
      practice: [
        function (R) { return countShapes(R, 'quad', '사각형'); },
        function (R) { return pickShape(R, 'quad', '사각형'); },
        function (R) { var w = R.pick(['변', '꼭짓점']); return N('사각형의 ' + b(w) + '은 몇 개일까요?', 4, { u: '개', vis: A.oneShape('quad', R.rnd), exp: '사각형은 ' + w + '이 4개' }); }
      ],
      think: [
        function (R) { var k = R.ri(2, 5); return N('사각형 ' + b(k + '개') + '의 꼭짓점은 모두 몇 개일까요?', 4 * k, { u: '개', hint: '사각형 하나에 꼭짓점이 4개예요.', exp: '4씩 ' + k + '번 → ' + 4 * k }); },
        function (R) { var a = R.ri(1, 3), c = R.ri(1, 3); return N('삼각형 ' + b(a + '개') + '와 사각형 ' + b(c + '개') + '의 변은 모두 몇 개일까요?', 3 * a + 4 * c, { u: '개', hint: '삼각형은 변 3개, 사각형은 변 4개.', exp: '삼각형 ' + 3 * a + '개 + 사각형 ' + 4 * c + '개 = ' + (3 * a + 4 * c) }); },
        function (R) { var g = R.rnd() < 0.4, n = g ? 2 : R.ri(2, 4); return N('네모를 선을 따라 잘랐어요. 작은 ' + b('사각형') + '이 몇 개 생길까요?', g ? 4 : n, { u: '개', vis: A.cutSquare(g ? 'grid' : 'cols', n), exp: '사각형 ' + (g ? 4 : n) + '개' }); }
      ] },
    { title: '원',
      concept: function (R) { return [
        { art: A.shapes(['circ', 'circ', 'circ'], R.rnd, 3), say: '어느 쪽에서 보아도 똑같이 ' + b('동그란') + ' 모양을 ' + b('원') + '이라고 해요.' },
        { art: A.oneShape('circ', R.rnd, '#f5d76e'), say: '원에는 곧은 선(변)도, 뾰족한 꼭짓점도 ' + b('없어요') + '.' }]; },
      practice: [
        function (R) { return countShapes(R, 'circ', '원'); },
        function (R) { return pickShape(R, 'circ', '원'); },
        function (R) { return C(R, '원에 대해 바르게 말한 것은?', ['곧은 선이 없어요', '꼭짓점이 3개예요', '변이 4개예요'], { wide: true }); }
      ],
      think: [
        function (R) { return C(R, b('원') + ' 모양을 본뜰 수 있는 물건은?', R.pick([['동전', '공책', '삼각김밥'], ['접시', '책상', '지우개'], ['시계', '창문', '삼각자']])); },
        function (R) { return N('원의 꼭짓점은 몇 개일까요?', 0, { u: '개', hint: '원에 뾰족한 곳이 있나요?', exp: '원에는 꼭짓점이 없어요 → 0개' }); },
        function (R) { var list = [], c = R.ri(1, 3), i; for (i = 0; i < c; i++) list.push('circ'); while (list.length < 6) list.push(R.pick(['tri', 'quad', 'rect'])); list = R.shuffle(list); return N(b('원이 아닌') + ' 도형은 몇 개일까요?', 6 - c, { u: '개', vis: A.shapes(list, R.rnd, 6), hint: '모두 몇 개인지 세고, 원을 빼요.', exp: '6 − ' + c + ' = ' + (6 - c) }); }
      ] },
    { title: '꼭짓점과 변 세기',
      concept: function () { return [
        { art: '<div class="ma-row">' + labeled(5) + labeled(6) + '</div>', say: '변이 5개면 ' + b('오각형') + ', 6개면 ' + b('육각형') + '이에요. 변과 꼭짓점의 수는 같아요!' }]; },
      practice: [
        function (R) { var k = R.pick(['tri', 'quad', 'pent', 'hex']), w = R.pick(['변', '꼭짓점']); return N('이 도형의 ' + b(w) + '은 몇 개일까요?', SIDES[k], { u: '개', vis: A.oneShape(k, R.rnd, '#c9a6e8'), hint: '한 곳에 표시하고 돌아가며 세어 봐요.', exp: SNAME[k] + ' → ' + w + ' ' + SIDES[k] + '개' }); },
        function (R) { var k = R.pick(['pent', 'hex', 'tri', 'quad']), o = ['tri', 'quad', 'pent', 'hex'].filter(function (x) { return x !== k; }); o = R.shuffle(o).slice(0, 2); return C(R, '변이 ' + b(SIDES[k] + '개') + '인 도형의 이름은?', [SNAME[k], SNAME[o[0]], SNAME[o[1]]]); }
      ],
      think: [
        function (R) { var a = R.pick(['pent', 'hex']), c = R.pick(['tri', 'quad']), x = R.ri(1, 2), y = R.ri(1, 3); return N(SNAME[a] + ' ' + b(x + '개') + '와 ' + SNAME[c] + ' ' + b(y + '개') + '의 꼭짓점은 모두 몇 개일까요?', SIDES[a] * x + SIDES[c] * y, { u: '개', hint: '도형마다 꼭짓점 수를 먼저 떠올려요.', exp: SIDES[a] * x + ' + ' + SIDES[c] * y + ' = ' + (SIDES[a] * x + SIDES[c] * y) }); },
        function (R) { var ks = R.shuffle(['tri', 'quad', 'pent', 'hex']).slice(0, 3), mx = ks.slice().sort(function (a, c) { return SIDES[c] - SIDES[a]; })[0], list = [A.oneShape(mx, R.rnd, '#9fd49a')]; ks.forEach(function (k) { if (k !== mx) list.push(A.oneShape(k, R.rnd, '#9fd49a')); }); return C(R, b('변이 가장 많은') + ' 도형을 고르세요.', list, { wide: true, exp: SNAME[mx] + ' → 변 ' + SIDES[mx] + '개' }); },
        function (R) { var k = R.pick(['quad', 'pent', 'hex']); return N('변과 꼭짓점을 모두 더하면 ' + b(SIDES[k] * 2 + '개') + '인 도형이 있어요. 이 도형의 변은 몇 개일까요?', SIDES[k], { u: '개', hint: '변과 꼭짓점의 수는 같아요. 반으로 나눠 봐요.', exp: SIDES[k] + ' + ' + SIDES[k] + ' = ' + SIDES[k] * 2 + ' → ' + SNAME[k] }); }
      ] },
    { title: '칠교판 · 도형 나누기',
      concept: function () { return [
        { art: A.tangram(), say: '네모 하나를 일곱 조각으로 나눈 것을 ' + b('칠교판') + '이라고 해요. 삼각형 5개, 사각형 2개!' }]; },
      practice: [
        function (R) { var v = R.pick([['삼각형 조각', 5], ['사각형 조각', 2], ['조각', 7]]); return N('칠교판에서 ' + b(v[0]) + '은 모두 몇 개일까요?', v[1], { u: '개', vis: A.tangram(), hint: '색깔 조각을 하나씩 세어 봐요.', exp: v[0] + ' ' + v[1] + '개' }); },
        function (R) { var n = R.pick([2, 3]); return N('네모를 선으로 나누었어요. 작은 ' + b('사각형') + '은 몇 개일까요?', n * n, { u: '개', vis: A.cutSquare('grid', n), hint: '한 줄에 몇 개인지 세고, 줄 수만큼 더해요.', exp: n + '개씩 ' + n + '줄 → ' + n * n + '개' }); },
        function (R) { var two = R.rnd() < 0.5; return N('네모를 선으로 나누었어요. ' + b('삼각형') + '은 몇 개일까요?', two ? 4 : 2, { u: '개', vis: A.cutSquare(two ? 'diag2' : 'diag1'), exp: '삼각형 ' + (two ? 4 : 2) + '개' }); }
      ],
      think: [
        function (R) { return N('칠교판 조각(삼각형 5개, 사각형 2개)의 ' + b('꼭짓점') + '은 모두 몇 개일까요?', 23, { u: '개', vis: A.tangram(), hint: '삼각형 5개의 꼭짓점 + 사각형 2개의 꼭짓점', exp: '3 × 5 = 15, 4 × 2 = 8 → 15 + 8 = 23' }); },
        function (R) { return C(R, '작은 삼각형 조각 2개를 붙여서 ' + b('만들 수 없는') + ' 모양은?', ['원', '삼각형', '사각형'], { hint: '삼각형 2개를 붙이면 곧은 선만 생겨요.' }); },
        function (R) { return C(R, '네모를 곧은 선 1개로 잘라 ' + b('삼각형 2개') + '를 만들려면 어떻게 자를까요?', ['마주 보는 꼭짓점끼리 이어서', '가운데를 가로로', '가운데를 세로로'], { wide: true, vis: A.cutSquare('diag1'), exp: '꼭짓점끼리 이으면 삼각형 2개가 돼요.' }); }
      ] },
    { title: '쌓기나무 세기',
      concept: function () { return [
        { art: A.stack([1, 2, 3]), say: '쌓기나무를 층마다 세어 봐요. 1개, 2개, 3개 → 모두 ' + b('6개') + '!' }]; },
      practice: [
        function (R) { var h = heights(R); return N('쌓기나무는 모두 몇 개일까요?', sum(h), { u: '개', vis: A.stack(h), hint: '한 줄씩 위에서 아래로 세어 봐요.', exp: h.join(' + ') + ' = ' + sum(h) }); }
      ],
      think: [
        function (R) { var h = heights(R), have = sum(h) + R.ri(1, 5); return N('쌓기나무 ' + b(have + '개') + '로 그림과 똑같이 쌓았어요. 남은 쌓기나무는 몇 개일까요?', have - sum(h), { u: '개', vis: A.stack(h), hint: '먼저 그림의 쌓기나무를 세어요.', exp: have + ' − ' + sum(h) + ' = ' + (have - sum(h)) }); },
        function (R) { var h = heights(R); return N(b('1층') + '에 있는 쌓기나무는 몇 개일까요?', h.length, { u: '개', vis: A.stack(h), hint: '맨 아래 줄만 세어요.', exp: '맨 아래 ' + h.length + '개' }); },
        function (R) { var h = heights(R), add = R.ri(1, 3); return N('그림에 쌓기나무를 ' + b(add + '개') + ' 더 올리면 모두 몇 개가 될까요?', sum(h) + add, { u: '개', vis: A.stack(h), exp: sum(h) + ' + ' + add + ' = ' + (sum(h) + add) }); }
      ] },
    { title: '쌓기나무 위치',
      concept: function () { return [
        { art: A.stack([1, 1, 1, 1], [{ col: 1, lv: 0, c: 'red' }, { col: 3, lv: 0, c: 'blue' }]), say: '파란 쌓기나무는 빨간 쌓기나무의 ' + b('오른쪽') + '에 있어요.' },
        { art: A.stack([1, 3, 1], [{ col: 1, lv: 0, c: 'red' }]), say: '빨간 쌓기나무 ' + b('위') + '에는 쌓기나무가 2개 있어요.' }]; },
      practice: [
        function (R) { var n = R.ri(4, 6), r = R.ri(0, n - 1), c; do { c = R.ri(0, n - 1); } while (c === r); var h = []; for (var i = 0; i < n; i++) h.push(1); return C(R, b('파란') + ' 쌓기나무는 ' + b('빨간') + ' 쌓기나무의 어느 쪽에 있을까요?', ['왼쪽', '오른쪽'], { keep: true, ans: c < r ? 0 : 1, vis: A.stack(h, [{ col: r, lv: 0, c: 'red' }, { col: c, lv: 0, c: 'blue' }]) }); },
        function (R) { var n = R.ri(4, 6), r = R.ri(0, n - 1), right = R.rnd() < 0.5, h = []; for (var i = 0; i < n; i++) h.push(1); return N(b('빨간') + ' 쌓기나무의 ' + b(right ? '오른쪽' : '왼쪽') + '에 있는 쌓기나무는 몇 개일까요?', right ? n - 1 - r : r, { u: '개', vis: A.stack(h, [{ col: r, lv: 0, c: 'red' }]), exp: (right ? '오른쪽 ' + (n - 1 - r) : '왼쪽 ' + r) + '개' }); },
        function (R) { var t = R.ri(2, 4), lv = R.ri(0, t - 2), h = [1, t, 1]; return N(b('빨간') + ' 쌓기나무 ' + b('위') + '에 있는 쌓기나무는 몇 개일까요?', t - 1 - lv, { u: '개', vis: A.stack(h, [{ col: 1, lv: lv, c: 'red' }]), exp: '위에 ' + (t - 1 - lv) + '개' }); }
      ],
      think: [
        function (R) { var n = R.ri(4, 6), r = R.ri(1, n - 1), h = []; for (var i = 0; i < n; i++) h.push(1); return N(b('빨간') + ' 쌓기나무의 ' + b('왼쪽') + '에 있는 쌓기나무를 모두 빼면 몇 개가 남을까요?', n - r, { u: '개', vis: A.stack(h, [{ col: r, lv: 0, c: 'red' }]), hint: '왼쪽에 몇 개 있는지 먼저 세어요.', exp: n + ' − ' + r + ' = ' + (n - r) }); },
        function (R) { var h = heights(R); if (h.length < 2) return null; var r = R.ri(0, h.length - 2); return N(b('빨간') + ' 쌓기나무가 있는 줄의 ' + b('바로 오른쪽') + ' 줄 위에 1개를 더 올리면 모두 몇 개가 될까요?', sum(h) + 1, { u: '개', vis: A.stack(h, [{ col: r, lv: 0, c: 'red' }]), exp: sum(h) + ' + 1 = ' + (sum(h) + 1) }); },
        function (R) { var t = R.ri(3, 4), h = [t, 1, 2]; return C(R, b('파란') + ' 쌓기나무는 ' + b('빨간') + ' 쌓기나무의 어느 쪽에 있을까요?', ['위', '오른쪽', '왼쪽'], { keep: true, ans: 0, vis: A.stack(h, [{ col: 0, lv: 0, c: 'red' }, { col: 0, lv: t - 1, c: 'blue' }]) }); }
      ] }
  ];
  U2.push({ title: '도형 마무리', mix: true,
    concept: function (R) { return [{ art: A.shapes(['tri', 'quad', 'circ', 'pent', 'hex'], R.rnd, 5), say: '도형에서 배운 것을 모두 해 봐요!' }]; },
    practice: [U2[0].practice[0], U2[1].practice[0], U2[2].practice[0], U2[3].practice[0], U2[5].practice[0], U2[6].practice[1]],
    think: [U2[1].think[1], U2[3].think[0], U2[4].think[0], U2[5].think[0], U2[6].think[0], U2[2].think[2]] });

  /* ---------- 단원 3. 덧셈과 뺄셈 ---------- */
  function addT(R, gen) { var p = gen(R); return addStory(R, p[0], p[1]); }
  function subT(R, gen) { var p = gen(R); return subStory(R, p[0], p[1]); }
  var U3 = [
    { title: '(두 자리 수) + (한 자리 수)',
      concept: function () { return [
        { art: A.twoNums(27, 5, '+'), say: '27 + 5: 일 모형 7개와 5개를 합치면 12개. ' + b('10개는 십 모형 1개') + '로 바꿔요!' },
        { art: colCalc(27, 5, '+'), say: '일의 자리끼리 더해 10이 넘으면 십의 자리로 ' + b('1을 올려요') + '. 27 + 5 = 32' }]; },
      practice: [function (R) { return calc(addCarry1(R), '+', R.rnd() < 0.3); }],
      think: [function (R) { return addT(R, addCarry1); }, function (R) { var p = addCarry1(R); return N(b(p[0]) + '보다 ' + b(p[1]) + ' 큰 수는 얼마일까요?', p[0] + p[1], { exp: p[0] + ' + ' + p[1] + ' = ' + (p[0] + p[1]) }); }] },
    { title: '(두 자리 수) + (두 자리 수) ①',
      concept: function () { return [
        { art: A.twoNums(38, 25, '+'), say: '38 + 25: 일의 자리 8 + 5 = 13 → 10은 올리고 3. 십의 자리 3 + 2 + 1 = 6' },
        { art: colCalc(38, 25, '+'), say: '올린 ' + b('1') + '을 잊지 말고 십의 자리에 더해요. 38 + 25 = 63' }]; },
      practice: [function (R) { return calc(addOnes(R), '+', R.rnd() < 0.25); }],
      think: [function (R) { return addT(R, addOnes); },
        function (R) { var ns = R.shuffle([R.ri(11, 29), R.ri(30, 49), R.ri(50, 69)]), s = ns.slice().sort(function (a, c) { return a - c; }); if ((s[0] % 10) + (s[2] % 10) < 10) return null; return N(b(ns.join(', ')) + '<br>가장 큰 수와 가장 작은 수의 합은?', s[0] + s[2], { hint: '가장 큰 수와 가장 작은 수를 먼저 찾아요.', exp: s[2] + ' + ' + s[0] + ' = ' + (s[0] + s[2]) }); }] },
    { title: '(두 자리 수) + (두 자리 수) ②',
      concept: function () { return [
        { art: colCalc(52, 73, '+'), say: '52 + 73: 십의 자리 5 + 7 = 12 → ' + b('백의 자리로 1을 올려요') + '. 52 + 73 = 125' }]; },
      practice: [function (R) { return calc(addTens(R), '+'); }],
      think: [function (R) { return addT(R, addTens); },
        function (R) { var p = addTens(R); return N('어떤 수는 ' + b(p[0]) + '보다 ' + b(p[1]) + ' 커요. 어떤 수는 얼마일까요?', p[0] + p[1], { exp: p[0] + ' + ' + p[1] + ' = ' + (p[0] + p[1]) }); }] },
    { title: '받아올림이 두 번 있는 덧셈',
      concept: function () { return [
        { art: colCalc(68, 57, '+'), say: '68 + 57: 일의 자리에서 한 번, 십의 자리에서 또 한 번 ' + b('올려요') + '. 68 + 57 = 125' }]; },
      practice: [function (R) { return calc(addBoth(R), '+'); }],
      think: [function (R) { return addT(R, addBoth); },
        function (R) { var p = addBoth(R), q = R.ri(1, 9); return N(b(p[0] + ' + ' + p[1]) + '과 ' + b(p[0] + ' + ' + (p[1] + q)) + '의 차이는 얼마일까요?', q, { hint: '두 식에서 무엇이 다른지 보세요. 계산하지 않아도 알 수 있어요!', exp: p[1] + '과 ' + (p[1] + q) + '은 ' + q + ' 차이 → 합도 ' + q + ' 차이' }); }] },
    { title: '(두 자리 수) − (한 자리 수)',
      concept: function () { return [
        { art: A.twoNums(43, 7, '−'), say: '43 − 7: 일 모형 3개에서 7개를 뺄 수 없어요. ' + b('십 모형 1개를 일 모형 10개로') + ' 바꿔요!' },
        { art: colCalc(43, 7, '-'), say: '13 − 7 = 6, 십의 자리는 4 − 1 = 3 → 43 − 7 = ' + b('36') }]; },
      practice: [function (R) { return calc(subOne(R), '-', R.rnd() < 0.3); }],
      think: [function (R) { return subT(R, subOne); }, function (R) { var p = subOne(R); return N(b(p[0]) + '보다 ' + b(p[1]) + ' 작은 수는 얼마일까요?', p[0] - p[1], { exp: p[0] + ' − ' + p[1] + ' = ' + (p[0] - p[1]) }); }] },
    { title: '(몇십) − (두 자리 수)',
      concept: function () { return [
        { art: colCalc(60, 27, '-'), say: '60 − 27: 일의 자리 0에서 7을 뺄 수 없으니 ' + b('10을 빌려 와요') + '. 10 − 7 = 3, 5 − 2 = 3 → 33' }]; },
      practice: [function (R) { return calc(subTens(R), '-'); }],
      think: [function (R) { return subT(R, subTens); }, function (R) { var a = R.ri(3, 9) * 10, c = a - R.ri(11, a - 10); if (c % 10 === 0) return null; return N('구슬 ' + b(a + '개') + '를 형과 동생이 나누어 가졌어요. 형이 ' + b(c + '개') + '를 가졌다면 동생은 몇 개를 가졌을까요?', a - c, { u: '개', exp: a + ' − ' + c + ' = ' + (a - c) }); }] },
    { title: '(두 자리 수) − (두 자리 수)',
      concept: function () { return [
        { art: colCalc(72, 38, '-'), say: '72 − 38: 일의 자리 2에서 8을 못 빼요. 십의 자리에서 10을 빌려 12 − 8 = 4, 6 − 3 = 3 → ' + b('34') }]; },
      practice: [function (R) { return calc(subBoth(R), '-'); }],
      think: [function (R) { return subT(R, subBoth); },
        function (R) { var ns = R.shuffle([R.ri(20, 39), R.ri(40, 59), R.ri(60, 98)]), s = ns.slice().sort(function (a, c) { return a - c; }); return N(b(ns.join(', ')) + '<br>가장 큰 수와 가장 작은 수의 차는?', s[2] - s[0], { exp: s[2] + ' − ' + s[0] + ' = ' + (s[2] - s[0]) }); }] },
    { title: '여러 가지 방법으로 계산하기',
      concept: function () { return [
        { art: '<div class="mx-eq pop">29 + 34 = 30 + 33</div>', say: '29를 ' + b('30') + '으로 만들면 쉬워요. 29에 1을 더했으니 34에서 1을 빼요 → 63' },
        { art: '<div class="mx-eq pop">45 − 18 = 45 − 20 + 2</div>', say: '18 대신 ' + b('20') + '을 빼고, 더 뺀 2를 다시 더해요 → 27' }]; },
      practice: [
        function (R) { var a = R.ri(1, 7) * 10 + 9, c = R.ri(12, 59); if (a + c > 99) return null; return N(b(a + ' + ' + c + ' = ' + (a + 1) + ' + □') + '<br>□ 안에 알맞은 수는?', c - 1, { hint: a + '에 1을 더했으니 ' + c + '에서 1을 빼요.', exp: (a + 1) + ' + ' + (c - 1) + ' = ' + (a + c) }); },
        function (R) { var a = R.ri(30, 95), t = R.ri(1, 4), o = R.ri(7, 9), c = t * 10 + o; if (c >= a) return null; return N(b(a + ' − ' + c + ' = ' + a + ' − ' + (t + 1) * 10 + ' + □') + '<br>□ 안에 알맞은 수는?', 10 - o, { hint: (t + 1) * 10 + '은 ' + c + '보다 얼마 더 큰가요?', exp: a + ' − ' + (t + 1) * 10 + ' + ' + (10 - o) + ' = ' + (a - c) }); },
        function (R) { var a = R.ri(21, 69), t = R.ri(1, 2), o = R.ri(1, 9), c = t * 10 + o; return N(b(a + ' + ' + c + ' = ' + a + ' + ' + t * 10 + ' + □') + '<br>□ 안에 알맞은 수는?', o, { exp: c + ' = ' + t * 10 + ' + ' + o }); },
        function (R) { return calc(addOnes(R), '+'); }
      ],
      think: [
        function (R) { var a = R.ri(2, 6) * 10 + R.ri(1, 7), c = R.ri(1, 3) * 10 + 9; return C(R, b(a + ' + ' + c) + '을 계산하는 방법으로 알맞은 것은?', [a + ' + ' + (c + 1) + ' − 1', a + ' + ' + (c + 1) + ' + 1', a + ' + ' + (c - 9) + ' − 1'], { wide: true, hint: c + '을 ' + (c + 1) + '로 바꾸면 1을 더 더한 거예요.', exp: a + ' + ' + (c + 1) + ' − 1 = ' + (a + c) }); },
        function (R) { var a = R.ri(50, 95), c = R.ri(1, 3) * 10 + 8; return C(R, b(a + ' − ' + c) + '을 계산하는 방법으로 알맞은 것은?', [a + ' − ' + (c + 2) + ' + 2', a + ' − ' + (c + 2) + ' − 2', a + ' − ' + (c - 8) + ' + 8'], { wide: true, hint: c + ' 대신 ' + (c + 2) + '를 빼면 2를 더 뺀 거예요.', exp: a + ' − ' + (c + 2) + ' + 2 = ' + (a - c) }); },
        function (R) { var p = addBoth(R); return addStory(R, p[0], p[1]); }
      ] },
    { title: '덧셈과 뺄셈의 관계',
      concept: function () { return [
        { art: '<div class="mx-eq pop">27 + 15 = 42</div><div class="mx-eq pop" style="animation-delay:.6s">42 − 15 = 27</div><div class="mx-eq pop" style="animation-delay:1.2s">42 − 27 = 15</div>', say: '덧셈식 하나로 ' + b('뺄셈식 두 개') + '를 만들 수 있어요.' }]; },
      practice: [
        function (R) { var p = addOnes(R), s = p[0] + p[1], k = R.ri(0, 1); return N(b(p[0] + ' + ' + p[1] + ' = ' + s) + '<br>' + b(s + ' − ' + p[k] + ' = □') + '<br>□ 안에 알맞은 수는?', p[1 - k], { hint: '덧셈식의 세 수를 그대로 써요.', exp: s + ' − ' + p[k] + ' = ' + p[1 - k] }); },
        function (R) { var p = subBoth(R), d = p[0] - p[1]; return N(b(p[0] + ' − ' + p[1] + ' = ' + d) + '<br>' + b(d + ' + ' + p[1] + ' = □') + '<br>□ 안에 알맞은 수는?', p[0], { exp: d + ' + ' + p[1] + ' = ' + p[0] }); },
        function (R) { var p = addOnes(R), s = p[0] + p[1]; return N(b(p[0] + ' + □ = ' + s) + '<br>□ 안에 알맞은 수는?', p[1], { hint: s + ' − ' + p[0] + '을 계산해요.', exp: s + ' − ' + p[0] + ' = ' + p[1] }); }
      ],
      think: [
        function (R) { var p = addOnes(R), s = p[0] + p[1]; return N('어떤 수에 ' + b(p[1]) + '을 더했더니 ' + b(s) + '이 되었어요. 어떤 수는 얼마일까요?', p[0], { hint: '□ + ' + p[1] + ' = ' + s + ' 로 나타내 봐요.', exp: s + ' − ' + p[1] + ' = ' + p[0] }); },
        function (R) { var p = addOnes(R), s = p[0] + p[1], big = Math.max(p[0], p[1]), sm = Math.min(p[0], p[1]); return N('수 카드 ' + b(p[0]) + ', ' + b(p[1]) + ', ' + b(s) + '로 뺄셈식을 만들었어요.<br>' + b(s + ' − ' + big + ' = □') + '<br>□ 안에 알맞은 수는?', sm, { exp: s + ' − ' + big + ' = ' + sm }); },
        function (R) { var p = subBoth(R); return N(R.nameIs + ' 사탕을 ' + b(p[1] + '개') + ' 먹었더니 ' + b(p[0] - p[1] + '개') + '가 남았어요. 처음에 사탕은 몇 개였을까요?', p[0], { u: '개', hint: '남은 사탕과 먹은 사탕을 더하면 처음 사탕이에요.', exp: (p[0] - p[1]) + ' + ' + p[1] + ' = ' + p[0] }); }
      ] },
    { title: '□가 있는 덧셈과 뺄셈',
      concept: function () { return [
        { art: '<div class="mx-eq pop">□ + 15 = 42</div><div class="mx-eq pop" style="animation-delay:.7s">□ = 42 − 15 = 27</div>', say: '모르는 수는 ' + b('□') + '로 나타내요. 덧셈과 뺄셈의 관계로 □를 찾아요.' }]; },
      practice: [
        function (R) { var p = addOnes(R), s = p[0] + p[1]; return N(b('□ + ' + p[1] + ' = ' + s), p[0], { hint: s + ' − ' + p[1], exp: '□ = ' + s + ' − ' + p[1] + ' = ' + p[0] }); },
        function (R) { var p = addOnes(R), s = p[0] + p[1]; return N(b(p[0] + ' + □ = ' + s), p[1], { hint: s + ' − ' + p[0], exp: '□ = ' + s + ' − ' + p[0] + ' = ' + p[1] }); },
        function (R) { var p = subBoth(R), d = p[0] - p[1]; return N(b('□ − ' + p[1] + ' = ' + d), p[0], { hint: d + ' + ' + p[1], exp: '□ = ' + d + ' + ' + p[1] + ' = ' + p[0] }); },
        function (R) { var p = subBoth(R), d = p[0] - p[1]; return N(b(p[0] + ' − □ = ' + d), p[1], { hint: p[0] + ' − ' + d, exp: '□ = ' + p[0] + ' − ' + d + ' = ' + p[1] }); }
      ],
      think: [
        function (R) { var p = subBoth(R), d = p[0] - p[1]; return N('어떤 수에서 ' + b(p[1]) + '을 뺐더니 ' + b(d) + '이 되었어요. 어떤 수는 얼마일까요?', p[0], { exp: '□ − ' + p[1] + ' = ' + d + ' → □ = ' + p[0] }); },
        function (R) { var k = R.ri(11, 19), w = R.ri(20, 40), x = w + k; if (x + k > 99) return null; return N('어떤 수에 ' + b(k) + '를 더해야 할 것을 잘못하여 뺐더니 ' + b(w) + '이 되었어요. 바르게 계산하면 얼마일까요?', x + k, { hint: '먼저 어떤 수를 구해요: □ − ' + k + ' = ' + w, exp: '어떤 수 = ' + w + ' + ' + k + ' = ' + x + ' → ' + x + ' + ' + k + ' = ' + (x + k) }); },
        function (R) { var a = R.ri(15, 40), t = R.ri(a + 12, 90); return N('바구니에 귤이 ' + b(a + '개') + ' 있었어요. 몇 개를 더 넣었더니 ' + b(t + '개') + '가 되었어요. 더 넣은 귤은 몇 개일까요?', t - a, { u: '개', hint: a + ' + □ = ' + t, exp: t + ' − ' + a + ' = ' + (t - a) }); }
      ] },
    { title: '세 수의 계산',
      concept: function () { return [
        { art: '<div class="mx-eq pop">25 + 17 − 9</div><div class="mx-eq pop" style="animation-delay:.7s">= 42 − 9 = 33</div>', say: '세 수의 계산은 ' + b('앞에서부터 차례로') + ' 해요.' }]; },
      practice: [
        function (R) { var a = R.ri(15, 60), c = R.ri(8, 30), e = R.ri(5, 25); if (a + c > 99 || a + c - e < 0) return null; return N(b(a + ' + ' + c + ' − ' + e + ' = ?'), a + c - e, { hint: '앞의 두 수를 먼저 계산해요.', exp: a + ' + ' + c + ' = ' + (a + c) + ', ' + (a + c) + ' − ' + e + ' = ' + (a + c - e) }); },
        function (R) { var a = R.ri(40, 95), c = R.ri(8, 35), e = R.ri(5, 30); if (a - c + e > 99) return null; return N(b(a + ' − ' + c + ' + ' + e + ' = ?'), a - c + e, { hint: '앞의 두 수를 먼저 계산해요.', exp: a + ' − ' + c + ' = ' + (a - c) + ', ' + (a - c) + ' + ' + e + ' = ' + (a - c + e) }); },
        function (R) { var a = R.ri(10, 40), c = R.ri(10, 30), e = R.ri(5, 25); if (a + c + e > 99) return null; return N(b(a + ' + ' + c + ' + ' + e + ' = ?'), a + c + e, { exp: a + ' + ' + c + ' = ' + (a + c) + ', ' + (a + c) + ' + ' + e + ' = ' + (a + c + e) }); }
      ],
      think: [
        function (R) { var a = R.ri(20, 40), c = R.ri(5, 15), e = R.ri(5, 20); return N('버스에 ' + b(a + '명') + '이 타고 있었어요. 정류장에서 ' + b(c + '명') + '이 내리고 ' + b(e + '명') + '이 탔어요. 지금 버스에 탄 사람은 몇 명일까요?', a - c + e, { u: '명', hint: '내린 사람은 빼고, 탄 사람은 더해요.', exp: a + ' − ' + c + ' + ' + e + ' = ' + (a - c + e) }); },
        function (R) { var a = R.ri(20, 45), c = R.ri(10, 30), e = R.ri(5, 20); if (a + c - e < 0) return null; return N(R.nameIs + ' 붙임 딱지를 ' + b(a + '장') + ' 가지고 있었어요. 선생님께 ' + b(c + '장') + '을 받고, 친구에게 ' + b(e + '장') + '을 주었어요. 남은 붙임 딱지는 몇 장일까요?', a + c - e, { u: '장', exp: a + ' + ' + c + ' − ' + e + ' = ' + (a + c - e) }); },
        function (R) { var a = R.ri(45, 80), c = R.ri(10, 25), e = R.ri(5, 15); return N('색종이가 ' + b(a + '장') + ' 있었어요. 미술 시간에 ' + b(c + '장') + ', 수학 시간에 ' + b(e + '장') + '을 썼어요. 남은 색종이는 몇 장일까요?', a - c - e, { u: '장', hint: '쓴 색종이를 차례로 빼요.', exp: a + ' − ' + c + ' − ' + e + ' = ' + (a - c - e) }); }
      ] }
  ];
  U3.push({ title: '덧셈과 뺄셈 마무리', mix: true,
    concept: function () { return [{ art: colCalc(46, 38, '+'), say: '덧셈과 뺄셈에서 배운 것을 모두 해 봐요!' }]; },
    practice: [U3[1].practice[0], U3[3].practice[0], U3[6].practice[0], U3[5].practice[0], U3[9].practice[0], U3[10].practice[0]],
    think: [U3[2].think[0], U3[6].think[0], U3[8].think[0], U3[9].think[1], U3[10].think[0], U3[3].think[1]] });

  /* ---------- 단원 4. 길이 재기 ---------- */
  var EST = [['새 연필', 15], ['클립', 3], ['지우개', 5], ['숟가락', 20], ['크레파스', 8], ['공책의 긴 쪽', 25], ['색연필', 17], ['손가락 한 마디', 2]];
  function sticks(R, n) { var a = R.ri(4, 11), c; do { c = R.ri(2, 10); } while (c === a); return n === 1 ? [a] : [a, c]; }
  var U4 = [
    { title: '여러 가지 단위로 재기',
      concept: function () { return [
        { art: A.measure(5, 'clip', 'pencil'), say: '연필의 길이를 클립으로 재었어요. 클립 ' + b('5개') + '만큼이에요.' },
        { art: A.measure(2, 'span'), say: '뼘으로도 잴 수 있어요. 그런데 뼘은 ' + b('사람마다 길이가 달라요') + '.' }]; },
      practice: [
        function (R) { var n = R.ri(3, 9); return N('막대의 길이는 클립 몇 개만큼일까요?', n, { u: '개', vis: A.measure(n, 'clip'), hint: '클립을 하나씩 세어 봐요.', exp: '클립 ' + n + '개만큼' }); },
        function (R) { var n = R.ri(2, 5); return N('막대의 길이는 지우개 몇 개만큼일까요?', n, { u: '개', vis: A.measure(n, 'eraser'), exp: '지우개 ' + n + '개만큼' }); },
        function (R) { var n = R.ri(2, 4); return C(R, '같은 막대를 재었어요. 클립으로는 ' + b(2 * n + '번') + ', 지우개로는 ' + b(n + '번') + '이에요. 더 긴 것은?', ['지우개', '클립'], { hint: '적은 번 재었다면 한 번에 더 길게 잰 거예요.', exp: '지우개 1개 = 클립 2개만큼 → 지우개가 더 길어요.' }); }
      ],
      think: [
        function (R) { var a = R.ri(5, 9), c = R.ri(2, a - 1); return N('연필은 클립 ' + b(a + '개') + ', 크레파스는 클립 ' + b(c + '개') + '만큼이에요. 연필은 크레파스보다 클립 몇 개만큼 더 길까요?', a - c, { u: '개', exp: a + ' − ' + c + ' = ' + (a - c) }); },
        function (R) { var x = R.ri(4, 7), y = x + R.ri(2, 4), f = R.rnd() < 0.5; return C(R, '같은 책상을 뼘으로 재었어요. 형은 ' + b((f ? x : y) + '번') + ', 동생은 ' + b((f ? y : x) + '번') + '이에요. 뼘이 더 긴 사람은?', ['형', '동생'], { keep: true, ans: f ? 0 : 1, hint: '뼘이 길면 적은 번 재어도 끝까지 가요.', exp: '적은 번 잰 ' + (f ? '형' : '동생') + '의 뼘이 더 길어요.' }); },
        function (R) { return C(R, '같은 길이를 뼘으로 재었는데 사람마다 잰 횟수가 다른 까닭은?', ['사람마다 뼘의 길이가 달라서', '책상의 길이가 바뀌어서', '모두 똑같이 재어서'], { wide: true }); },
        function (R) { var n = R.ri(2, 5); return N('지우개 1개의 길이는 클립 2개만큼이에요. 지우개 ' + b(n + '개') + '만큼의 길이는 클립 몇 개만큼일까요?', 2 * n, { u: '개', vis: A.measure(n, 'eraser'), hint: '지우개 하나마다 클립 2개씩이에요.', exp: '2씩 ' + n + '번 → ' + 2 * n }); }
      ] },
    { title: '1cm 알아보기',
      concept: function () { return [
        { art: A.cmBar(1), say: '이만큼의 길이를 ' + b('1cm') + '라 쓰고 ' + b('1 센티미터') + '라고 읽어요.' },
        { art: A.cmBar(4), say: '1cm가 4번이면 ' + b('4cm') + '예요. 누가 재어도 똑같은 길이예요!' }]; },
      practice: [
        function (R) { var n = R.ri(2, 9); return N('막대의 길이는 몇 cm일까요?', n, { u: 'cm', vis: A.cmBar(n), hint: '1cm 칸이 몇 개인지 세어요.', exp: '1cm가 ' + n + '번 → ' + n + 'cm' }); },
        function (R) { var n = R.ri(2, 15); return N('1cm가 ' + b(n + '번') + '이면 몇 cm일까요?', n, { u: 'cm', exp: n + 'cm' }); },
        function (R) { var n = R.ri(2, 9); return C(R, b(n + 'cm') + '를 바르게 읽은 것은?', [readKo(n) + ' 센티미터', readKo(n) + ' 미터', readKo(n) + ' 킬로그램'], { exp: n + 'cm → ' + readKo(n) + ' 센티미터' }); },
        function (R) { var n = R.ri(10, 15); return N(b(n + 'cm') + '는 1cm가 몇 번일까요?', n, { u: '번', exp: n + '번' }); }
      ],
      think: [
        function (R) { var a = R.ri(2, 6), c = R.ri(2, 6); return N('1cm 막대 ' + b(a + '개') + '와 ' + b(c + '개') + '를 길게 이어 붙였어요. 모두 몇 cm일까요?', a + c, { u: 'cm', vis: A.cmBar(a + c), exp: a + ' + ' + c + ' = ' + (a + c) + 'cm' }); },
        function (R) { var a = R.ri(6, 14), c = R.ri(2, a - 1); return N('빨간 막대는 ' + b(a + 'cm') + ', 파란 막대는 ' + b(c + 'cm') + '예요. 빨간 막대가 몇 cm 더 길까요?', a - c, { u: 'cm', exp: a + ' − ' + c + ' = ' + (a - c) + 'cm' }); },
        function (R) { var a = R.ri(10, 30), c = R.ri(3, a - 2); return N('색 테이프 ' + b(a + 'cm') + '에서 ' + b(c + 'cm') + '를 잘라 썼어요. 남은 테이프는 몇 cm일까요?', a - c, { u: 'cm', exp: a + ' − ' + c + ' = ' + (a - c) + 'cm' }); }
      ] },
    { title: '자로 길이 재기',
      concept: function () { return [
        { art: A.ruler(8, [{ from: 0, len: 6, kind: 'pencil' }]), say: '물건의 한쪽 끝을 자의 ' + b('0') + '에 맞추고, 다른 쪽 끝의 눈금을 읽어요 → ' + b('6cm') },
        { art: A.ruler(9, [{ from: 2, len: 5 }]), say: '0에 맞추지 않아도 돼요. 2부터 7까지는 1cm가 ' + b('5번') + ' → 5cm' }]; },
      practice: [
        function (R) { var n = R.ri(3, 12); return N('연필의 길이는 몇 cm일까요?', n, { u: 'cm', vis: A.ruler(Math.max(6, n + 1), [{ from: 0, len: n, kind: 'pencil' }]), hint: '연필 끝이 닿은 눈금을 읽어요.', exp: '0부터 ' + n + '까지 → ' + n + 'cm' }); },
        function (R) { var s = R.ri(1, 4), n = R.ri(2, 8); return N('막대의 길이는 몇 cm일까요?', n, { u: 'cm', vis: A.ruler(s + n + 1, [{ from: s, len: n }]), hint: '끝 눈금에서 시작 눈금을 빼요.', exp: (s + n) + ' − ' + s + ' = ' + n + 'cm' }); }
      ],
      think: [
        function (R) { var p = sticks(R, 2); return N('두 막대를 길게 이어 붙이면 몇 cm가 될까요?', p[0] + p[1], { u: 'cm', vis: A.ruler(Math.max(p[0], p[1]) + 1, [{ from: 0, len: p[0], col: '#f2a0b5' }, { from: 0, len: p[1], col: '#7ec4e8' }]), hint: '두 막대의 길이를 먼저 읽어요.', exp: p[0] + ' + ' + p[1] + ' = ' + (p[0] + p[1]) + 'cm' }); },
        function (R) { var p = sticks(R, 2), big = Math.max(p[0], p[1]), sm = Math.min(p[0], p[1]); return N('두 막대의 길이는 몇 cm 차이가 날까요?', big - sm, { u: 'cm', vis: A.ruler(big + 1, [{ from: 0, len: p[0], col: '#f2a0b5' }, { from: 0, len: p[1], col: '#7ec4e8' }]), exp: big + ' − ' + sm + ' = ' + (big - sm) + 'cm' }); },
        function (R) { var s = R.ri(2, 5), n = R.ri(3, 7); return N('막대의 왼쪽 끝은 눈금 ' + b(s) + '에, 오른쪽 끝은 눈금 ' + b(s + n) + '에 있어요. 막대는 몇 cm일까요?', n, { u: 'cm', hint: '1cm가 몇 번인지 세거나, 큰 눈금에서 작은 눈금을 빼요.', exp: (s + n) + ' − ' + s + ' = ' + n + 'cm' }); },
        function (R) { return C(R, '자로 길이를 바르게 재는 방법은?', ['한쪽 끝을 0 눈금에 맞추고 재요', '자를 기울여서 재요', '끝 눈금만 읽고 시작은 안 봐요'], { wide: true }); }
      ] },
    { title: '약 몇 cm',
      concept: function () { return [
        { art: A.ruler(7, [{ from: 0, len: 5.2 }]), say: '막대 끝이 눈금 5에 더 가까워요. 이럴 때 ' + b('약 5cm') + '라고 해요.' },
        { art: A.ruler(7, [{ from: 0, len: 5.8 }]), say: '이번엔 6에 더 가까워요 → ' + b('약 6cm') }]; },
      practice: [
        function (R) { var n = R.ri(3, 10), f = R.pick([0.2, 0.3, 0.7, 0.8]), ans = f < 0.5 ? n : n + 1; return N('막대의 길이는 약 몇 cm일까요?', ans, { u: 'cm', vis: A.ruler(n + 2, [{ from: 0, len: n + f }]), hint: '막대 끝이 어느 큰 눈금에 더 가까운지 봐요.', exp: '끝이 ' + ans + '에 더 가까워요 → 약 ' + ans + 'cm' }); },
        function (R) { var n = R.ri(3, 10), f = R.pick([0.2, 0.3, 0.7, 0.8]); return C(R, '연필의 길이로 알맞은 것은?', ['약 ' + n + 'cm', '약 ' + (n + 1) + 'cm'], { keep: true, ans: f < 0.5 ? 0 : 1, vis: A.ruler(n + 2, [{ from: 0, len: n + f, kind: 'pencil' }]), exp: '끝이 ' + (f < 0.5 ? n : n + 1) + '에 더 가까워요.' }); }
      ],
      think: [
        function (R) { var s = R.ri(1, 3), n = R.ri(3, 7), f = R.pick([0.2, 0.3, 0.7, 0.8]), e = f < 0.5 ? s + n : s + n + 1; return N('막대의 길이는 약 몇 cm일까요?', e - s, { u: 'cm', vis: A.ruler(s + n + 2, [{ from: s, len: n + f }]), hint: '끝이 가까운 눈금을 찾고, 시작 눈금 ' + s + '을 빼요.', exp: '끝은 ' + e + '에 가까워요 → ' + e + ' − ' + s + ' = 약 ' + (e - s) + 'cm' }); },
        function (R) { var s = R.ri(2, 4), n = R.ri(3, 6), f = R.pick([0.2, 0.3, 0.7, 0.8]), e = f < 0.5 ? s + n : s + n + 1, x = e - s; return C(R, '연필의 길이로 알맞은 것은?', ['약 ' + x + 'cm', '약 ' + e + 'cm', '약 ' + (f < 0.5 ? x + 1 : x - 1) + 'cm'], { vis: A.ruler(s + n + 2, [{ from: s, len: n + f, kind: 'pencil' }]), hint: '연필이 0에서 시작하지 않았어요!', exp: '끝은 ' + e + '에 가까워요 → ' + e + ' − ' + s + ' = 약 ' + x + 'cm' }); },
        function (R) { var n = R.ri(3, 8); return N('막대 끝이 눈금 ' + b(n) + '과 ' + b(n + 1) + ' 사이에서 ' + b(n + 1) + '에 더 가까워요. 0부터 잰 막대의 길이는 약 몇 cm일까요?', n + 1, { u: 'cm', exp: '약 ' + (n + 1) + 'cm' }); }
      ] },
    { title: '길이 어림하기',
      concept: function () { return [
        { art: A.cmBar(1), say: '손가락 너비가 약 1cm예요. 1cm를 떠올리며 길이를 ' + b('어림') + '해 봐요.' },
        { art: A.ruler(15, [{ from: 0, len: 15, kind: 'pencil' }]), say: '새 연필은 약 15cm. 어림한 뒤 ' + b('자로 재어') + ' 확인해요!' }]; },
      practice: [
        function (R) { var o = R.pick(EST), n = o[1], w = Math.max(1, Math.round(n / 5)); if (w === n) w = n + 40; return C(R, b(o[0]) + '의 길이로 알맞은 것은?', ['약 ' + n + 'cm', '약 ' + n * 10 + 'cm', '약 ' + w + 'cm'], { exp: o[0] + ' → 약 ' + n + 'cm' }); },
        function (R) { var c = R.ri(6, 20), a = c + R.pick([-3, -2, -1, 1, 2, 3]); return N('어림한 길이는 약 ' + b(a + 'cm') + ', 자로 잰 길이는 ' + b(c + 'cm') + '예요. 몇 cm 차이가 날까요?', Math.abs(a - c), { u: 'cm', exp: Math.max(a, c) + ' − ' + Math.min(a, c) + ' = ' + Math.abs(a - c) + 'cm' }); },
        function (R) { return C(R, b('1cm') + '에 가장 가까운 것은?', ['손가락 너비', '연필의 길이', '공책의 긴 쪽']); }
      ],
      think: [
        function (R) { var n = R.ri(8, 20), x = R.ri(1, 4), y; do { y = R.ri(1, 5); } while (y === x); var a = n + (R.rnd() < 0.5 ? x : -x), c = n + (R.rnd() < 0.5 ? y : -y); return C(R, '끈의 실제 길이는 ' + b(n + 'cm') + '예요. 형은 약 ' + b(a + 'cm') + ', 동생은 약 ' + b(c + 'cm') + '로 어림했어요. 더 가깝게 어림한 사람은?', ['형', '동생'], { keep: true, ans: x < y ? 0 : 1, hint: '실제 길이와 몇 cm 차이인지 각각 구해 봐요.', exp: '형은 ' + x + 'cm, 동생은 ' + y + 'cm 차이' }); },
        function (R) { var u = R.pick([2, 3, 5]), k = R.ri(2, 5); return N('길이가 ' + b(u + 'cm') + '인 클립을 ' + b(k + '개') + ' 길게 이으면 몇 cm일까요?', u * k, { u: 'cm', hint: u + '씩 ' + k + '번 더해요.', exp: [1, 2, 3, 4, 5].slice(0, k).map(function () { return u; }).join(' + ') + ' = ' + u * k + 'cm' }); },
        function (R) { var o = R.shuffle(EST).slice(0, 3), mx = o.slice().sort(function (p, q) { return q[1] - p[1]; })[0], list = [mx[0]]; o.forEach(function (x) { if (x !== mx) list.push(x[0]); }); return C(R, b('가장 긴') + ' 것은?', list, { exp: o.map(function (x) { return x[0] + ' 약 ' + x[1] + 'cm'; }).join(', ') }); }
      ] }
  ];
  U4.push({ title: '길이 재기 마무리', mix: true,
    concept: function () { return [{ art: A.ruler(10, [{ from: 0, len: 7, kind: 'pencil' }]), say: '길이 재기에서 배운 것을 모두 해 봐요!' }]; },
    practice: [U4[0].practice[0], U4[1].practice[0], U4[2].practice[0], U4[2].practice[1], U4[3].practice[0], U4[4].practice[0]],
    think: [U4[0].think[1], U4[1].think[1], U4[2].think[0], U4[2].think[1], U4[3].think[0], U4[4].think[0]] });

  /* ---------- 단원 5. 분류하기 ---------- */
  var SH = ['tri', 'quad', 'circ'], SHN = { tri: '삼각형', quad: '사각형', circ: '원' }, COLS = ['빨강', '파랑', '노랑'], COLN = { 빨강: '빨간색', 파랑: '파란색', 노랑: '노란색' };
  function shapeSet(R, n, k, c) { var l = []; for (var i = 0; i < n; i++) l.push({ k: k || R.pick(SH), c: c || R.pick(COLS) }); return l; }
  function cnt(list, f) { return list.filter(f).length; }
  function counts(list, key, vals) { return vals.map(function (v) { return cnt(list, function (x) { return x[key] === v; }); }); }
  function uniqMax(a, low) { var m = low ? Math.min.apply(null, a) : Math.max.apply(null, a); return cnt(a, function (x) { return x === m; }) === 1 ? a.indexOf(m) : -1; }
  function tbl(heads, vals) { return '<table class="mx-place mx-tbl"><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr><tr>' + vals.map(function (v, i) { return '<td class="pop" style="animation-delay:' + (i * 0.15) + 's">' + v + '</td>'; }).join('') + '</tr></table>'; }
  function mixItems(list, perRow) { perRow = perRow || 8; var out = '', s = 22; list.forEach(function (k, i) { out += A.item(k, (i % perRow) * s, Math.floor(i / perRow) * s, 1, i); }); return A.svg(Math.min(list.length, perRow) * s, Math.ceil(list.length / perRow) * s, out); }
  var GOOD_K = ['색깔', '모양', '다리의 수', '사는 곳', '바퀴의 수'], BAD_K = ['예쁜 것과 예쁘지 않은 것', '좋아하는 것과 싫어하는 것', '멋진 것과 멋지지 않은 것', '재미있는 것과 재미없는 것'];
  var RIDE = [['자동차', 0], ['기차', 0], ['자전거', 0], ['버스', 0], ['트럭', 0], ['배', 1], ['잠수함', 1], ['요트', 1], ['비행기', 2], ['헬리콥터', 2], ['열기구', 2]], WHERE = ['땅', '물', '하늘'];
  var LEGS = [['강아지', 4], ['고양이', 4], ['토끼', 4], ['말', 4], ['소', 4], ['닭', 2], ['오리', 2], ['참새', 2], ['펭귄', 2], ['타조', 2]];
  var MIXK = ['apple', 'candy', 'marble', 'acorn'];
  var SURVEY = [
    { t: '좋아하는 과일', it: ['사과', '바나나', '포도', '딸기'], v: '좋아하는' },
    { t: '좋아하는 계절', it: ['봄', '여름', '가을', '겨울'], v: '좋아하는' },
    { t: '좋아하는 동물', it: ['강아지', '고양이', '토끼', '햄스터'], v: '좋아하는' },
    { t: '타고 싶은 놀이 기구', it: ['그네', '미끄럼틀', '시소', '정글짐'], v: '타고 싶은' }];
  function survey(R) { var s = R.pick(SURVEY), c = s.it.map(function () { return R.ri(2, 9); }); return { s: s, c: c, vis: tbl(s.it, c.map(function (x) { return x + '명'; })) }; }
  var U5 = [
    { title: '분류 기준 정하기',
      concept: function (R) { return [
        { art: A.shapesC(shapeSet(R, 6), R.rnd, 6), say: '도형들을 ' + b('모양') + '에 따라, 또는 ' + b('색깔') + '에 따라 나눌 수 있어요.' },
        { art: '<div class="mx-eq pop">예쁜 것 · 안 예쁜 것?</div>', say: '"예쁜 것"은 사람마다 생각이 달라요. 누가 나누어도 ' + b('결과가 같은 기준') + '을 정해요.' }]; },
      practice: [
        function (R) { return C(R, '분류 기준으로 ' + b('알맞은') + ' 것은?', [R.pick(GOOD_K)].concat(R.shuffle(BAD_K).slice(0, 2)), { wide: true, hint: '누가 나누어도 똑같이 나뉘는 것을 찾아요.' }); },
        function (R) { var byK = R.rnd() < 0.5, l = byK ? shapeSet(R, 6, null, R.pick(COLS)) : shapeSet(R, 6, R.pick(SH)); if (counts(l, byK ? 'k' : 'c', byK ? SH : COLS).filter(Boolean).length < 2) return null; return C(R, '이 도형들은 무엇에 따라 나눌 수 있을까요?', ['모양', '색깔'], { keep: true, ans: byK ? 0 : 1, vis: A.shapesC(l, R.rnd, 6), hint: '모두 같은 것은 기준이 될 수 없어요.', exp: byK ? '색깔은 모두 같고 모양이 달라요.' : '모양은 모두 같고 색깔이 달라요.' }); },
        function (R) { return C(R, '분류 기준으로 ' + b('알맞지 않은') + ' 것은?', [R.pick(BAD_K)].concat(R.shuffle(GOOD_K).slice(0, 2)), { wide: true, hint: '사람마다 다르게 나눌 수 있는 것을 찾아요.' }); }
      ],
      think: [
        function (R) { var l = R.shuffle(RIDE).slice(0, R.ri(4, 5)), w = {}; l.forEach(function (x) { w[x[1]] = 1; }); var n = Object.keys(w).length; return N(b(l.map(function (x) { return x[0]; }).join(', ')) + '<br>다니는 곳(땅 · 물 · 하늘)에 따라 나누면 몇 무리가 될까요?', n, { u: '무리', hint: '탈것마다 어디로 다니는지 생각해요.', exp: l.map(function (x) { return x[0] + '-' + WHERE[x[1]]; }).join(', ') }); },
        function (R) { var key = R.rnd() < 0.5 ? 'c' : 'k', l = shapeSet(R, 7), n = counts(l, key, key === 'c' ? COLS : SH).filter(Boolean).length; return N('도형을 ' + b(key === 'c' ? '색깔' : '모양') + '에 따라 나누면 몇 무리가 될까요?', n, { u: '무리', vis: A.shapesC(l, R.rnd, 7), exp: n + '무리' }); },
        function (R) { var p = R.ri(0, 2), same = R.shuffle(RIDE.filter(function (x) { return x[1] === p; })).slice(0, 3), odd = R.pick(RIDE.filter(function (x) { return x[1] !== p; })); return C(R, '다니는 곳이 ' + b('다른') + ' 하나는?', [odd[0]].concat(same.map(function (x) { return x[0]; })), { exp: eunNeun(odd[0]) + ' ' + WHERE[odd[1]] + ', 나머지는 ' + WHERE[p] }); },
        function (R) { var l = R.shuffle(LEGS).slice(0, 4); if (cnt(l, function (x) { return x[1] === 2; }) % 4 === 0) return null; var two = l.filter(function (x) { return x[1] === 2; }); return N(b(l.map(function (x) { return x[0]; }).join(', ')) + '<br>다리가 ' + b('2개') + '인 동물은 몇 마리일까요?', two.length, { u: '마리', exp: two.length ? two.map(function (x) { return x[0]; }).join(', ') : '없어요' }); }
      ] },
    { title: '기준에 따라 나누기',
      concept: function (R) { var l = shapeSet(R, 7); return [
        { art: A.shapesC(l, R.rnd, 7), say: '여러 색의 도형이 섞여 있어요. ' + b('색깔') + '에 따라 나누어 볼까요?' },
        { art: '<div class="ma-row">' + COLS.map(function (c) { var g = l.filter(function (x) { return x.c === c; }); return g.length ? A.shapesC(g, R.rnd, 4) : ''; }).join('<span class="ma-op">|</span>') + '</div>', say: '빨간색끼리, 파란색끼리, 노란색끼리 ' + b('모았어요') + '!' }]; },
      practice: [
        function (R) { var l = shapeSet(R, 8), c = R.pick(COLS), n = cnt(l, function (x) { return x.c === c; }); return N(b(COLN[c]) + ' 도형은 몇 개일까요?', n, { u: '개', vis: A.shapesC(l, R.rnd, 8), hint: COLN[c] + '만 찾아 하나씩 세어요.', exp: COLN[c] + ' ' + n + '개' }); },
        function (R) { var l = shapeSet(R, 8), k = R.pick(SH), n = cnt(l, function (x) { return x.k === k; }); return N(b(SHN[k]) + ' 모양은 몇 개일까요?', n, { u: '개', vis: A.shapesC(l, R.rnd, 8), exp: SHN[k] + ' ' + n + '개' }); },
        function (R) { var v = R.pick(RIDE); return C(R, eunNeun(b(v[0])) + ' 어디로 다니는 탈것일까요?', WHERE.slice(), { keep: true, ans: v[1] }); },
        function (R) { var a = R.pick(LEGS); return C(R, eunNeun(b(a[0])) + ' 어느 무리에 들어갈까요?', ['다리 2개', '다리 4개'], { keep: true, ans: a[1] === 2 ? 0 : 1 }); }
      ],
      think: [
        function (R) { var l = shapeSet(R, 9), c = R.pick(COLS), k = R.pick(SH), n = cnt(l, function (x) { return x.c === c && x.k === k; }); if (!n) return null; return N(b(COLN[c] + '이면서 ' + SHN[k]) + '인 도형은 몇 개일까요?', n, { u: '개', vis: A.shapesC(l, R.rnd, 9), hint: '두 가지를 모두 만족해야 해요.', exp: n + '개' }); },
        function (R) { var l = R.shuffle(RIDE).slice(0, 6), p = R.ri(0, 2), n = cnt(l, function (x) { return x[1] === p; }); return N(b(l.map(function (x) { return x[0]; }).join(', ')) + '<br>' + b(WHERE[p]) + (p === 0 ? ' 위로' : p === 1 ? ' 위나 속으로' : '로') + ' 다니는 탈것은 몇 개일까요?', n, { u: '개', exp: n + '개' }); },
        function (R) { var l = shapeSet(R, 8), c = R.pick(COLS), n = cnt(l, function (x) { return x.c !== c; }); return N(b(COLN[c] + '이 아닌') + ' 도형은 몇 개일까요?', n, { u: '개', vis: A.shapesC(l, R.rnd, 8), hint: '모두 몇 개인지 세고, ' + COLN[c] + '을 빼요.', exp: '8 − ' + (8 - n) + ' = ' + n }); }
      ] },
    { title: '나누어 세기',
      concept: function (R) { var l = shapeSet(R, 8), c = counts(l, 'k', SH); return [
        { art: A.shapesC(l, R.rnd, 8), say: '모양에 따라 나누어 ' + b('세어') + ' 봐요. 센 것은 표시하면 빠뜨리지 않아요.' },
        { art: tbl(SH.map(function (k) { return SHN[k]; }), c.map(function (x) { return x + '개'; })), say: '센 결과를 ' + b('표') + '로 나타내면 한눈에 보여요.' }]; },
      practice: [
        function (R) { var l = shapeSet(R, 9), k = R.pick(SH), n = cnt(l, function (x) { return x.k === k; }); return N(b(SHN[k]) + '은 몇 개일까요?', n, { u: '개', vis: A.shapesC(l, R.rnd, 9), exp: n + '개' }); },
        function (R) { var l = shapeSet(R, 9), c = counts(l, 'k', SH), i = uniqMax(c); if (i < 0) return null; return C(R, b('가장 많은') + ' 모양은?', SH.map(function (k) { return SHN[k]; }), { keep: true, ans: i, vis: A.shapesC(l, R.rnd, 9), exp: SH.map(function (k, j) { return SHN[k] + ' ' + c[j]; }).join(', ') }); },
        function (R) { var l = [], i; for (i = 0; i < 12; i++) l.push(R.pick(MIXK)); var k = R.pick(MIXK), n = cnt(l, function (x) { return x === k; }); if (!n) return null; return N(eunNeun(b(A.ITEM_NAME[k])) + ' 몇 개일까요?', n, { u: '개', vis: mixItems(R.shuffle(l), 6), exp: n + '개' }); }
      ],
      think: [
        function (R) { var l = shapeSet(R, 10), c = counts(l, 'k', SH), i = uniqMax(c), j = uniqMax(c, true); if (i < 0 || j < 0) return null; return N(b('가장 많은') + ' 모양은 ' + b('가장 적은') + ' 모양보다 몇 개 더 많을까요?', c[i] - c[j], { u: '개', vis: A.shapesC(l, R.rnd, 10), hint: '모양마다 몇 개인지 먼저 세어요.', exp: SHN[SH[i]] + ' ' + c[i] + ' − ' + SHN[SH[j]] + ' ' + c[j] + ' = ' + (c[i] - c[j]) }); },
        function (R) { var l = [], i; for (i = 0; i < 12; i++) l.push(R.pick(MIXK)); var two = R.shuffle(MIXK).slice(0, 2), n = cnt(l, function (x) { return two.indexOf(x) >= 0; }); return N(eunNeun(b(wa(A.ITEM_NAME[two[0]]) + ' ' + A.ITEM_NAME[two[1]])) + ' 모두 몇 개일까요?', n, { u: '개', vis: mixItems(l, 6), exp: n + '개' }); },
        function (R) { var l = shapeSet(R, 10), c = counts(l, 'c', COLS), j = uniqMax(c, true); if (j < 0) return null; return N('가장 ' + b('적은') + ' 색깔의 도형은 몇 개일까요?', c[j], { u: '개', vis: A.shapesC(l, R.rnd, 10), exp: COLS.map(function (x, k) { return COLN[x] + ' ' + c[k]; }).join(', ') }); }
      ] },
    { title: '분류한 결과 말하기',
      concept: function (R) { var s = SURVEY[0], c = [7, 4, 5, 2]; return [
        { art: tbl(s.it, c.map(function (x) { return x + '명'; })), say: '우리 반 친구들이 ' + s.t + '을 조사해 ' + b('표') + '로 나타냈어요.' },
        { art: tbl(s.it, c.map(function (x) { return x + '명'; })), say: '가장 많은 친구가 좋아하는 과일은 ' + b('사과') + '! 사과를 가장 많이 준비하면 좋겠어요.' }]; },
      practice: [
        function (R) { var S = survey(R), i = R.ri(0, 3); return N(eul(b(S.s.it[i])) + ' ' + S.s.v + ' 친구는 몇 명일까요?', S.c[i], { u: '명', vis: S.vis, exp: S.c[i] + '명' }); },
        function (R) { var S = survey(R), i = uniqMax(S.c); if (i < 0) return null; return C(R, b('가장 많은') + ' 친구가 ' + S.s.v + ' 것은?', S.s.it.slice(), { keep: true, ans: i, vis: S.vis, exp: S.s.it[i] + ' ' + S.c[i] + '명' }); },
        function (R) { var S = survey(R); return N('조사한 친구는 모두 몇 명일까요?', sum(S.c), { u: '명', vis: S.vis, hint: '표의 수를 모두 더해요.', exp: S.c.join(' + ') + ' = ' + sum(S.c) }); }
      ],
      think: [
        function (R) { var S = survey(R), p = R.shuffle([0, 1, 2, 3]).slice(0, 2); if (S.c[p[0]] === S.c[p[1]]) return null; var hi = S.c[p[0]] > S.c[p[1]] ? p[0] : p[1], lo = hi === p[0] ? p[1] : p[0]; return N(eul(b(S.s.it[hi])) + ' ' + S.s.v + ' 친구는 ' + eul(S.s.it[lo]) + ' ' + S.s.v + ' 친구보다 몇 명 더 많을까요?', S.c[hi] - S.c[lo], { u: '명', vis: S.vis, exp: S.c[hi] + ' − ' + S.c[lo] + ' = ' + (S.c[hi] - S.c[lo]) }); },
        function (R) { var S = survey(R), j = uniqMax(S.c, true); if (j < 0) return null; return C(R, b('가장 적은') + ' 친구가 ' + S.s.v + ' 것은?', S.s.it.slice(), { keep: true, ans: j, vis: S.vis, exp: S.s.it[j] + ' ' + S.c[j] + '명' }); },
        function (R) { var S = survey(R), i = uniqMax(S.c), j = uniqMax(S.c, true); if (i < 0 || j < 0) return null; return N(b('가장 많은') + ' 것과 ' + b('가장 적은') + ' 것은 몇 명 차이일까요?', S.c[i] - S.c[j], { u: '명', vis: S.vis, exp: S.c[i] + ' − ' + S.c[j] + ' = ' + (S.c[i] - S.c[j]) }); },
        function (R) { var S = survey(R), i = R.ri(0, 3), add = R.ri(1, 3); return N(b(add + '명') + '이 더 와서 모두 ' + eul(S.s.it[i]) + ' 골랐어요. ' + eul(b(S.s.it[i])) + ' ' + S.s.v + ' 친구는 모두 몇 명이 될까요?', S.c[i] + add, { u: '명', vis: S.vis, exp: S.c[i] + ' + ' + add + ' = ' + (S.c[i] + add) }); }
      ] }
  ];
  U5.push({ title: '분류하기 마무리', mix: true,
    concept: function (R) { return [{ art: A.shapesC(shapeSet(R, 6), R.rnd, 6), say: '분류하기에서 배운 것을 모두 해 봐요!' }]; },
    practice: [U5[0].practice[0], U5[1].practice[0], U5[1].practice[2], U5[2].practice[1], U5[3].practice[0], U5[3].practice[2]],
    think: [U5[0].think[0], U5[0].think[2], U5[1].think[0], U5[2].think[0], U5[3].think[0], U5[3].think[2]] });

  /* ---------- 단원 6. 곱셈 ---------- */
  function rep(a, k) { var s = []; for (var i = 0; i < k; i++) s.push(a); return s.join(' + '); }
  var KN = ['apple', 'candy', 'star', 'acorn', 'marble'];
  function nameOf(k) { return A.ITEM_NAME[k]; }
  function ak(R, amax, kmax) { return [R.ri(2, amax || 5), R.ri(2, kmax || 5)]; }
  var U6 = [
    { title: '여러 가지 방법으로 세기',
      concept: function () { return [
        { art: A.items('apple', 12, 0, 6), say: '사과를 하나씩 세면 1, 2, 3 … 12. 시간이 오래 걸려요.' },
        { art: A.items('apple', 12, 2), say: b('2씩') + ' 세면 2, 4, 6, 8, 10, 12! 훨씬 빨라요.' }]; },
      practice: [
        function (R) { var k = R.pick(KN), n = R.ri(6, 20); return N(eunNeun(b(nameOf(k))) + ' 모두 몇 개일까요?', n, { u: '개', vis: A.items(k, n, 0, 5), hint: '5개씩 한 줄이에요. 줄마다 5씩 세어 봐요.', exp: n + '개' }); },
        function (R) { var s = R.pick([2, 3, 5]), nums = [1, 2, 3, 4, 5].map(function (i) { return s * i; }), bl = R.ri(1, 4); return N('규칙에 맞게 뛰어 세었어요. ' + b('?') + '에 알맞은 수는?', nums[bl], { vis: A.hops(nums, bl), exp: s + '씩 뛰어 세기 → ' + nums.join(', ') }); },
        function (R) { var s = R.pick([2, 5]), g = R.ri(2, 5), k = R.pick(KN); return N(b(s + '씩') + ' 세어 보세요. ' + eunNeun(nameOf(k)) + ' 모두 몇 개일까요?', s * g, { u: '개', vis: A.items(k, s * g, s), hint: '묶음 하나에 ' + s + '개씩이에요.', exp: [1, 2, 3, 4, 5].slice(0, g).map(function (i) { return s * i; }).join(', ') }); }
      ],
      think: [
        function (R) { var s = R.pick([2, 3, 4, 5]), g = R.ri(3, 6); return N('구슬을 ' + b(s + '씩') + ' 세었더니 ' + b(g + '번') + ' 만에 다 세었어요. 구슬은 모두 몇 개일까요?', s * g, { u: '개', hint: s + '씩 ' + g + '번 뛰어 세어 봐요.', exp: [1, 2, 3, 4, 5, 6].slice(0, g).map(function (i) { return s * i; }).join(', ') }); },
        function (R) { var g = R.ri(3, 9); return N('사탕 ' + b(2 * g + '개') + '를 2씩 세면 몇 번 세어야 할까요?', g, { u: '번', vis: A.items('candy', 2 * g, 2), exp: '2씩 ' + g + '번 → ' + 2 * g }); },
        function (R) { var s = R.pick([2, 3, 5]), m = R.shuffle([2, 3, 4, 5, 6, 7]).slice(0, 2).map(function (i) { return s * i; }), w; do { w = R.ri(7, 30); } while (w % s === 0); return C(R, b(s + '씩') + ' 뛰어 세었을 때 나오지 ' + b('않는') + ' 수는?', [String(w), String(m[0]), String(m[1])], { hint: s + ', ' + 2 * s + ', ' + 3 * s + ' … 하고 세어 봐요.', exp: s + '씩: ' + [1, 2, 3, 4, 5, 6, 7].map(function (i) { return s * i; }).join(', ') }); }
      ] },
    { title: '묶어 세기',
      concept: function () { return [
        { art: A.items('candy', 15, 5), say: '사탕을 ' + b('5개씩') + ' 묶었어요. 5개씩 3묶음 → 15개!' },
        { art: A.items('candy', 15, 3), say: '3개씩 묶으면 ' + b('5묶음') + '이에요. 묶는 수가 달라도 모두 15개예요.' }]; },
      practice: [
        function (R) { var p = ak(R, 6), k = R.pick(KN); return N(eul(nameOf(k)) + ' ' + p[0] + '개씩 묶었어요. 몇 묶음일까요?', p[1], { u: '묶음', vis: A.items(k, p[0] * p[1], p[0]), exp: p[0] + '개씩 ' + p[1] + '묶음' }); },
        function (R) { var p = ak(R, 6), k = R.pick(KN); return N(b(p[0] + '개씩 ' + p[1] + '묶음') + '은 모두 몇 개일까요?', p[0] * p[1], { u: '개', vis: A.items(k, p[0] * p[1], p[0]), hint: p[0] + '씩 ' + p[1] + '번 세어요.', exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); },
        function (R) { var p = ak(R, 5), k = R.pick(KN); return N(b(p[0] * p[1] + '개') + '를 ' + p[0] + '개씩 묶으면 몇 묶음일까요?', p[1], { u: '묶음', vis: A.items(k, p[0] * p[1], 0, p[0]), hint: '한 줄에 ' + p[0] + '개씩이에요. 줄을 세어 봐요.', exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); }
      ],
      think: [
        function (R) { var n = R.pick([12, 16, 18, 20, 24]), dv = [2, 3, 4, 5, 6].filter(function (x) { return n % x === 0; }), p = R.shuffle(dv).slice(0, 2); if (p.length < 2) return null; return N('도토리 ' + b(n + '개') + '를 ' + p[0] + '개씩 묶으면 ' + b(n / p[0] + '묶음') + '이에요. ' + b(p[1] + '개씩') + ' 묶으면 몇 묶음일까요?', n / p[1], { u: '묶음', hint: p[1] + '씩 세어 ' + n + '이 될 때까지 몇 번인지 세어요.', exp: rep(p[1], n / p[1]) + ' = ' + n }); },
        function (R) { var p = ak(R, 6); return N('한 봉지에 귤이 ' + b(p[0] + '개') + '씩 ' + b(p[1] + '봉지') + ' 있어요. 귤은 모두 몇 개일까요?', p[0] * p[1], { u: '개', exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); },
        function (R) { var n = R.pick([12, 16, 20, 24]); return C(R, '사탕 ' + b(n + '개') + '를 묶을 때, 묶음이 ' + b('더 많은') + ' 것은?', ['2개씩 묶기', '4개씩 묶기'], { hint: '조금씩 묶으면 묶음 수가 많아져요.', exp: '2개씩 ' + n / 2 + '묶음, 4개씩 ' + n / 4 + '묶음' }); }
      ] },
    { title: '몇의 몇 배',
      concept: function () { return [
        { art: A.timesBar(3, 4), say: '빨간 칸 3개. 파란 칸은 3개씩 4묶음 → 파란 칸은 3의 ' + b('4배') + '예요.' },
        { art: '<div class="mx-eq pop">3의 4배 = 3 + 3 + 3 + 3 = 12</div>', say: '몇 배인지 알면 ' + b('같은 수를 여러 번 더해서') + ' 구할 수 있어요.' }]; },
      practice: [
        function (R) { var p = ak(R, 4, 5); return N('파란 칸은 빨간 칸의 몇 배일까요?', p[1], { u: '배', vis: A.timesBar(p[0], p[1]), hint: '빨간 칸만큼씩 몇 묶음인지 세어요.', exp: p[0] + '씩 ' + p[1] + '묶음 → ' + p[1] + '배' }); },
        function (R) { var p = ak(R, 6); return N(b(p[0] + '씩 ' + p[1] + '묶음') + '은 ' + p[0] + '의 몇 배일까요?', p[1], { u: '배', exp: p[1] + '배' }); },
        function (R) { var p = ak(R, 5); return N(b(p[0] + '의 ' + p[1] + '배') + '는 얼마일까요?', p[0] * p[1], { hint: p[0] + '을 ' + p[1] + '번 더해요.', exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); }
      ],
      think: [
        function (R) { var p = ak(R, 5); return N('연필이 ' + b(p[0] + '자루') + ' 있어요. 색연필은 연필의 ' + b(p[1] + '배') + '만큼 있어요. 색연필은 몇 자루일까요?', p[0] * p[1], { u: '자루', exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); },
        function (R) { var p = ak(R, 4, 5); return N(b(p[0] * p[1]) + '은 ' + b(p[0]) + '의 몇 배일까요?', p[1], { u: '배', vis: A.timesBar(p[0], p[1]), hint: p[0] + '씩 몇 번 세면 ' + p[0] * p[1] + '이 될까요?', exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); },
        function (R) { var p = ak(R, 4, 4); return N('동생은 사탕이 ' + b(p[0] + '개') + ' 있어요. ' + R.nameIs + ' 동생의 ' + b(p[1] + '배') + '만큼 있어요. 두 사람의 사탕은 모두 몇 개일까요?', p[0] + p[0] * p[1], { u: '개', hint: '먼저 ' + R.nameI + '가 가진 사탕을 구해요.', exp: p[0] + '의 ' + p[1] + '배 = ' + p[0] * p[1] + ' → ' + p[0] + ' + ' + p[0] * p[1] + ' = ' + (p[0] + p[0] * p[1]) }); }
      ] },
    { title: '곱셈식 알아보기',
      concept: function () { return [
        { art: A.items('star', 12, 4), say: '4씩 3묶음 = 4의 3배. 이것을 ' + b('4 × 3 = 12') + '로 써요.' },
        { art: '<div class="mx-eq pop">4 × 3 = 12</div><div class="mx-eq pop" style="animation-delay:.6s">4 + 4 + 4 = 12</div>', say: '"4 곱하기 3은 12와 같습니다"라고 읽어요. 4를 3번 더한 것과 같아요.' }]; },
      practice: [
        function (R) { var p = ak(R, 5), k = R.pick(KN); return N(b(p[0] + ' × ' + p[1] + ' = ?'), p[0] * p[1], { vis: A.items(k, p[0] * p[1], p[0]), hint: p[0] + '을 ' + p[1] + '번 더해요.', exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); },
        function (R) { var p = ak(R, 6); return N(b(rep(p[0], p[1]) + ' = ' + p[0] + ' × □') + '<br>□ 안에 알맞은 수는?', p[1], { hint: p[0] + '을 몇 번 더했는지 세어요.', exp: p[0] + '을 ' + p[1] + '번 → ' + p[0] + ' × ' + p[1] }); },
        function (R) { var p = ak(R, 9, 9); return C(R, b(p[0] + ' × ' + p[1]) + '을 바르게 읽은 것은?', [readKo(p[0]) + ' 곱하기 ' + readKo(p[1]), readKo(p[0]) + ' 더하기 ' + readKo(p[1]), readKo(p[0]) + ' 빼기 ' + readKo(p[1])], { exp: readKo(p[0]) + ' 곱하기 ' + readKo(p[1]) }); }
      ],
      think: [
        function (R) { var p = ak(R, 6), w = p[0] === p[1] ? (p[0] + 1) + ' × ' + p[1] : p[1] + ' × ' + p[1]; return C(R, b(p[0] + '의 ' + p[1] + '배') + '를 곱셈식으로 바르게 나타낸 것은?', [p[0] + ' × ' + p[1], p[0] + ' + ' + p[1], w], { exp: p[0] + '의 ' + p[1] + '배 → ' + p[0] + ' × ' + p[1] }); },
        function (R) { var p = ak(R, 5, 6); if (p[1] < 3) return null; return N(b(p[0] + ' × ' + p[1] + ' = ' + p[0] + ' × ' + (p[1] - 1) + ' + □') + '<br>□ 안에 알맞은 수는?', p[0], { hint: p[0] + '씩 ' + (p[1] - 1) + '묶음에 한 묶음을 더 놓으면 ' + p[1] + '묶음이에요.', exp: p[0] + ' × ' + (p[1] - 1) + ' = ' + p[0] * (p[1] - 1) + ', ' + p[0] * (p[1] - 1) + ' + ' + p[0] + ' = ' + p[0] * p[1] }); },
        function (R) { var p = ak(R, 6); return N(b(p[0] + ' × ' + (p[1] + 1)) + '은 ' + b(p[0] + ' × ' + p[1]) + '보다 얼마 더 클까요?', p[0], { hint: '계산하지 않아도 돼요. 묶음이 하나 더 있어요!', exp: p[0] + '씩 한 묶음 더 → ' + p[0] + ' 더 커요' }); }
      ] },
    { title: '곱셈식으로 나타내기',
      concept: function () { return [
        { art: A.items('acorn', 15, 0, 5), say: '도토리가 한 줄에 5개씩 3줄 → ' + b('5 × 3 = 15') },
        { art: '<div class="mx-eq pop">12 = 2 × 6</div><div class="mx-eq pop" style="animation-delay:.6s">12 = 3 × 4</div>', say: '같은 수도 ' + b('여러 가지 곱셈식') + '으로 나타낼 수 있어요.' }]; },
      practice: [
        function (R) { var p = ak(R, 6), k = R.pick(KN); return N('한 줄에 ' + p[0] + '개씩 ' + p[1] + '줄이에요. ' + b(p[0] + ' × ' + p[1] + ' = □'), p[0] * p[1], { vis: A.items(k, p[0] * p[1], 0, p[0]), exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); },
        function (R) { var p = ak(R, 5), k = R.pick(KN), m = p[0] * p[1]; return C(R, '그림을 곱셈식으로 나타낸 것은?', [p[0] + ' × ' + p[1] + ' = ' + m, p[0] + ' + ' + p[1] + ' = ' + (p[0] + p[1]), p[0] + ' × ' + (p[1] + 1) + ' = ' + p[0] * (p[1] + 1)], { wide: true, vis: A.items(k, m, p[0]), hint: '한 묶음에 몇 개, 몇 묶음인지 세어요.' }); },
        function (R) { var p = ak(R, 5), k = R.pick(KN); return N(b(p[0] + ' × □ = ' + p[0] * p[1]) + '<br>□ 안에 알맞은 수는?', p[1], { vis: A.items(k, p[0] * p[1], p[0]), exp: p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] }); }
      ],
      think: [
        function (R) { var n = R.pick([12, 16, 18, 20, 24]), dv = [2, 3, 4, 5, 6].filter(function (x) { return n % x === 0 && n / x <= 9; }), c = R.pick(dv); return N(b(n + ' = ' + c + ' × □') + '<br>□ 안에 알맞은 수는?', n / c, { hint: c + '씩 몇 번 세면 ' + n + '이 될까요?', exp: c + ' × ' + n / c + ' = ' + n }); },
        function (R) { var n = R.pick([12, 18, 20, 24]), dv = [2, 3, 4, 5, 6].filter(function (x) { return n % x === 0 && n / x <= 9; }), r = R.shuffle(dv).slice(0, 2), a = R.pick([2, 3, 4, 5]), w; do { w = R.ri(2, 9); } while (a * w === n); return C(R, '곱이 ' + b(n) + '이 ' + b('아닌') + ' 것은?', [a + ' × ' + w, r[0] + ' × ' + n / r[0], r[1] + ' × ' + n / r[1]], { exp: r[0] + ' × ' + n / r[0] + ' = ' + n + ', ' + a + ' × ' + w + ' = ' + a * w }); },
        function (R) { var k = R.ri(2, 8); return N('자전거 한 대에 바퀴가 2개예요. 바퀴가 모두 ' + b(2 * k + '개') + '라면 자전거는 몇 대일까요?', k, { u: '대', hint: '2 × □ = ' + 2 * k, exp: '2 × ' + k + ' = ' + 2 * k }); }
      ] },
    { title: '곱셈 문장제',
      concept: function () { return [
        { art: A.items('apple', 8, 4), say: '한 접시에 사과가 4개씩 2접시 → ' + b('4 × 2 = 8') + '개' },
        { art: '<div class="mx-eq pop">4 × 2 = 8</div><div class="mx-eq pop" style="animation-delay:.6s">8 − 3 = 5</div>', say: '그중 3개를 먹으면? 곱셈을 먼저 하고 ' + b('차례로') + ' 계산해요.' }]; },
      practice: [
        function (R) { var p = ak(R, 6); return N('한 접시에 사과가 ' + b(p[0] + '개') + '씩 ' + b(p[1] + '접시') + ' 있어요. 사과는 모두 몇 개일까요?', p[0] * p[1], { u: '개', exp: p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] }); },
        function (R) { var v = R.pick([['자전거', 2], ['세발자전거', 3], ['자동차', 4]]), k = R.ri(2, 6); return N(b(v[0] + ' ' + k + '대') + '의 바퀴는 모두 몇 개일까요? (' + v[0] + ' 한 대에 바퀴 ' + v[1] + '개)', v[1] * k, { u: '개', exp: v[1] + ' × ' + k + ' = ' + v[1] * k }); },
        function (R) { var v = R.pick([['오리', 2], ['강아지', 4], ['문어', 8]]), k = R.ri(2, v[1] === 8 ? 3 : 6); return N(b(v[0] + ' ' + k + '마리') + '의 다리는 모두 몇 개일까요? (' + v[0] + ' 한 마리에 다리 ' + v[1] + '개)', v[1] * k, { u: '개', exp: v[1] + ' × ' + k + ' = ' + v[1] * k }); },
        function (R) { var p = ak(R, 5), k = R.pick(KN); return N(b(p[0] + ' × ' + p[1] + ' = ?'), p[0] * p[1], { vis: A.items(k, p[0] * p[1], p[0]), exp: rep(p[0], p[1]) + ' = ' + p[0] * p[1] }); }
      ],
      think: [
        function (R) { var p = ak(R, 6), e = R.ri(1, p[0] * p[1] - 1); return N('한 봉지에 사탕이 ' + b(p[0] + '개') + '씩 ' + b(p[1] + '봉지') + ' 있어요. 그중 ' + b(e + '개') + '를 먹었어요. 남은 사탕은 몇 개일까요?', p[0] * p[1] - e, { u: '개', hint: '먼저 사탕이 모두 몇 개인지 구해요.', exp: p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + ', ' + p[0] * p[1] + ' − ' + e + ' = ' + (p[0] * p[1] - e) }); },
        function (R) { var a = R.ri(2, 5), c = R.ri(2, 5); return N('강아지 ' + b(a + '마리') + '와 닭 ' + b(c + '마리') + '의 다리는 모두 몇 개일까요?', 4 * a + 2 * c, { u: '개', hint: '강아지는 다리 4개, 닭은 다리 2개예요.', exp: '4 × ' + a + ' = ' + 4 * a + ', 2 × ' + c + ' = ' + 2 * c + ' → ' + (4 * a + 2 * c) }); },
        function (R) { var p = ak(R, 5), q = R.ri(2, 5); return N('빨간 상자에는 구슬이 ' + b(p[0] + '개') + '씩 ' + b(p[1] + '줄') + ', 파란 상자에는 ' + b(p[0] + '개') + '씩 ' + b(q + '줄') + ' 있어요. 구슬은 모두 몇 개일까요?', p[0] * (p[1] + q), { u: '개', hint: '두 상자를 따로 구해서 더해요.', exp: p[0] * p[1] + ' + ' + p[0] * q + ' = ' + p[0] * (p[1] + q) }); },
        function (R) { var p = ak(R, 5), add = R.ri(1, 5); return N('한 모둠에 ' + b(p[0] + '명') + '씩 ' + b(p[1] + '모둠') + '이 있어요. 선생님 ' + b(add + '명') + '도 함께 가요. 모두 몇 명일까요?', p[0] * p[1] + add, { u: '명', exp: p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + ', ' + p[0] * p[1] + ' + ' + add + ' = ' + (p[0] * p[1] + add) }); }
      ] }
  ];
  U6.push({ title: '곱셈 마무리', mix: true,
    concept: function () { return [{ art: A.items('star', 10, 5), say: '곱셈에서 배운 것을 모두 해 봐요!' }]; },
    practice: [U6[0].practice[2], U6[1].practice[1], U6[2].practice[2], U6[3].practice[0], U6[4].practice[2], U6[5].practice[1]],
    think: [U6[1].think[0], U6[2].think[0], U6[2].think[2], U6[3].think[1], U6[4].think[0], U6[5].think[0]] });

  /* ---------- 1학기 정리 ---------- */
  function P(u, s, i) { return u[s].practice[i]; }
  function T(u, s, i) { return u[s].think[i]; }
  var U7 = [
    { title: '섞어 풀기 (수 · 계산)', mix: true,
      concept: function () { return [{ art: A.blocks(2, 4, 3), say: '세 자리 수와 덧셈 · 뺄셈을 섞어서 풀어 봐요!' }]; },
      practice: [P(U1, 2, 0), P(U1, 5, 0), P(U3, 1, 0), P(U3, 3, 0), P(U3, 6, 0), P(U3, 10, 0)],
      think: [T(U1, 6, 1), T(U1, 5, 1), T(U3, 2, 0), T(U3, 6, 0), T(U3, 9, 1), T(U3, 10, 0)] },
    { title: '섞어 풀기 (도형 · 길이 · 분류)', mix: true,
      concept: function () { return [{ art: A.ruler(8, [{ from: 0, len: 5, kind: 'pencil' }]), say: '도형, 길이, 분류를 섞어서 풀어 봐요!' }]; },
      practice: [P(U2, 3, 0), P(U2, 6, 0), P(U4, 2, 1), P(U4, 3, 0), P(U5, 1, 0), P(U5, 3, 1)],
      think: [T(U2, 3, 0), T(U2, 7, 0), T(U4, 2, 1), T(U4, 4, 0), T(U5, 2, 0), T(U5, 3, 0)] },
    { title: '생각 문제 모음', mix: true, np: 4, nt: 8,
      concept: function () { return [{ art: A.squirrel('think'), say: '차근차근 생각하는 문제를 모았어요. 힌트를 잘 보면 풀 수 있어요!' }]; },
      practice: [P(U3, 9, 0), P(U6, 3, 0), P(U1, 3, 2), P(U4, 2, 1)],
      think: [T(U1, 6, 1), T(U3, 9, 1), T(U3, 10, 2), T(U4, 4, 0), T(U5, 3, 0), T(U6, 2, 2), T(U6, 5, 0), T(U6, 5, 2), T(U2, 4, 0), T(U1, 5, 1)] },
    { title: '1학기 큰 마무리', mix: true, np: 8, nt: 8,
      concept: function () { return [{ art: A.squirrel('happy'), say: '1학기 마지막 단계예요! 지금까지 배운 것을 모두 보여 줘요.' }]; },
      practice: [P(U1, 3, 2), P(U1, 5, 0), P(U2, 3, 0), P(U3, 3, 0), P(U3, 6, 0), P(U4, 3, 0), P(U5, 3, 0), P(U6, 3, 0)],
      think: [T(U1, 6, 2), T(U2, 6, 0), T(U3, 8, 0), T(U3, 10, 1), T(U4, 2, 0), T(U5, 3, 1), T(U6, 1, 0), T(U6, 5, 1)] }
  ];

  /* ---------- 아직 만드는 중인 단원(제목만) ---------- */
  function soon(titles) { return titles.map(function (t) { return { title: t }; }); }
  function unit(name, sem, stages) {
    var k = stages.length;
    stages.forEach(function (st, i) {
      if (!st.practice) return;
      if (st.mix) { st.np = st.np || 6; st.nt = st.nt || 6; return; }
      var p = k > 2 ? i / (k - 2) : 0;
      st.np = Math.round(10 - 4 * p); st.nt = Math.round(3 + 3 * p);
    });
    return { name: name, sem: sem, stages: stages };
  }
  window.MathGrades = window.MathGrades || {};
  window.MathGrades[2] = { name: '2학년', units: [
    unit('세 자리 수', 1, U1),
    unit('여러 가지 도형', 1, U2),
    unit('덧셈과 뺄셈', 1, U3),
    unit('길이 재기', 1, U4),
    unit('분류하기', 1, U5),
    unit('곱셈', 1, U6),
    unit('1학기 정리', 1, U7),
    unit('네 자리 수', 2, soon(['천 알아보기', '몇천 알아보기', '네 자리 수', '자릿값', '뛰어 세기', '크기 비교', '네 자리 수 마무리'])),
    unit('곱셈구구', 2, soon(['2단', '5단', '3단', '6단', '4단', '8단', '7단', '9단', '1단과 0의 곱', '곱셈표 규칙', '섞어서 빨리', '곱셈구구로 문제 해결', '□가 있는 곱셈', '곱셈구구 마무리'])),
    unit('길이 재기 (m)', 2, soon(['1m 알아보기', 'm와 cm', '길이의 합', '길이의 차', '길이 어림하기', '길이 재기 마무리'])),
    unit('시각과 시간', 2, soon(['몇 시 몇 분 (5분)', '몇 시 몇 분 (1분)', '몇 시 몇 분 전', '1시간 = 60분', '걸린 시간', '오전과 오후', '달력 알아보기', '시각과 시간 마무리'])),
    unit('표와 그래프', 2, soon(['자료를 표로', '그래프로 나타내기', '표와 그래프 읽기', '조사해서 정리하기', '표와 그래프 마무리'])),
    unit('규칙 찾기', 2, soon(['무늬 규칙', '쌓은 모양 규칙', '덧셈표 규칙', '곱셈표 규칙', '생활 속 규칙', '규칙 찾기 마무리'])),
    unit('2학년 정리', 2, soon(['섞어 풀기 (수 · 계산)', '섞어 풀기 (길이 · 시간 · 그래프)', '생각 문제 모음', '2학년 졸업 시험']))
  ], _t: { readKo: readKo } };
})();
