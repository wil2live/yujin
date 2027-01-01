/* 2학년 2학기 50단계(2027-01-01). 틀은 mkit.js, 그림은 art.js · art2.js. 단원: 네 자리 수 · 곱셈구구 · 길이 재기 · 시각과 시간 · 표와 그래프 · 규칙 찾기 · 정리 */
(function () {
  var A = window.MathArt, U = window.MU, N = U.N, C = U.C, M = U.M, S = U.S, b = U.b, ex = U.ex, eq = U.eq;
  function dg(n) { return [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]; }
  var PL = ['천', '백', '십', '일'], PV = [1000, 100, 10, 1];
  function four(R) { var n = R.ri(1000, 9999); if (R.rnd() < .35) { var p = R.pick([100, 10, 1]); n -= Math.floor(n / p) % 10 * p; } return n; }
  function other(R, v, lo, hi, n) { var l = []; while (l.length < n) { var x = R.ri(lo, hi); if (x !== v && l.indexOf(x) < 0) l.push(x); } return l; }

  /* ---------- 1. 네 자리 수 ---------- */
  var u1 = [
    S('천 알아보기', [[A.chips([1, 0, 0, 0]), '100이 10개 모이면 ' + b('1000') + '이에요. 천이라고 읽어요.'], [A.hops([600, 700, 800, 900, 1000], 4), '900보다 100 큰 수가 1000이에요. 999보다 1 큰 수도 1000이지요.']], [
      function (R) { var k = R.ri(1, 9) * 100; return N(b(k + ' + □ = 1000') + '<br>□ 안에 알맞은 수는?', 1000 - k, { hint: '100이 10개가 되려면 몇 개가 더 있어야 할까요?', exp: ex(1000, '-', k) }); },
      function (R) { var k = R.pick([1, 10, 100]); return N(b(1000) + '보다 ' + b(k) + ' 작은 수는?', 1000 - k, { hint: '1000에서 ' + k + '만큼 거꾸로 가요.', exp: ex(1000, '-', k) }); },
      function (R) { var k = R.pick([1, 10, 100]); return N(b(1000 - k) + '보다 ' + b(k) + ' 큰 수는?', 1000, { exp: ex(1000 - k, '+', k) }); }], [
      function (R) { var k = R.ri(2, 8); return N('100원짜리 동전이 ' + b(k + '개') + ' 있어요. 1000원이 되려면 100원짜리가 몇 개 더 있어야 할까요?', 10 - k, { u: '개', vis: A.coins(k, 0, 0), hint: '1000원은 100원이 10개예요.', exp: ex(10, '-', k) }); },
      function (R) { var k = R.ri(1, 8) * 100 + 50; return N(b(k) + '에서 얼마를 더하면 1000이 될까요?', 1000 - k, { hint: '먼저 50을 더해 몇백을 만들어요.', exp: ex(1000, '-', k) }); },
      function (R) { var a = R.ri(2, 6), c = R.ri(1, 9 - a); return N('저금통에 어제 ' + b(a * 100 + '원') + ', 오늘 ' + b(c * 100 + '원') + '을 넣었어요. 1000원이 되려면 얼마가 더 필요할까요?', 1000 - (a + c) * 100, { u: '원', hint: '먼저 모은 돈이 얼마인지 구해요.', exp: ex(a * 100, '+', c * 100) + ', ' + ex(1000, '-', (a + c) * 100) }); }]),
    S('몇천 알아보기', [[A.chips([4, 0, 0, 0]), '1000이 4개면 ' + b('4000') + '이에요. 사천이라고 읽어요.'], [eq('1000이 7개 → 7000'), '천이 몇 개인지가 맨 앞 숫자가 돼요.']], [
      function (R) { var k = R.ri(2, 9); return N('1000이 ' + b(k + '개') + '인 수는?', k * 1000, { vis: A.chips([k, 0, 0, 0]), exp: ex(1000, '*', k) }); },
      function (R) { var k = R.ri(2, 9); return N(b(U.read(k * 1000)) + '을 수로 쓰면?', k * 1000, { hint: '천이 몇 개인지 먼저 생각해요.', exp: U.read(k * 1000) + ' → ' + k * 1000 }); },
      function (R) { var k = R.ri(2, 9); return N(b(k * 1000) + '은 1000이 몇 개인 수일까요?', k, { u: '개', exp: k * 1000 + '은 1000이 ' + k + '개' }); }], [
      function (R) { var k = R.ri(2, 9); return N(b(k * 1000) + '은 ' + b(100) + '이 몇 개인 수일까요?', k * 10, { u: '개', hint: '1000은 100이 10개예요.', exp: ex(k, '*', 10) }); },
      function (R) { var k = R.ri(2, 5), m = R.ri(1, 4); return N('1000원짜리 ' + b(k + '장') + '과 500원짜리 ' + b(m * 2 + '개') + '는 모두 얼마일까요?', (k + m) * 1000, { u: '원', hint: '500원 2개는 1000원이에요.', exp: k * 1000 + ' + ' + m * 1000 + ' = ' + (k + m) * 1000 }); },
      function (R) { var k = R.ri(3, 9); return N('100장씩 묶은 색종이가 ' + b(k * 10 + '묶음') + ' 있어요. 색종이는 모두 몇 장일까요?', k * 1000, { u: '장', hint: '10묶음이면 1000장이에요.', exp: '10묶음이 ' + k + '번 → ' + k * 1000 }); }]),
    S('네 자리 수', [[A.chips([2, 3, 4, 5]), '1000이 2개, 100이 3개, 10이 4개, 1이 5개면 ' + b('2345') + '예요.'], [eq('3078 → 삼천칠십팔'), '자리 숫자가 0이면 그 자리는 읽지 않아요. 그래도 쓸 때는 0을 꼭 써요.']], [
      function (R) { var d = [R.ri(1, 6), R.ri(0, 6), R.ri(0, 6), R.ri(0, 6)], n = +d.join(''); return N('그림이 나타내는 수는?', n, { vis: A.chips(d), hint: '없는 자리에는 0을 써요.', exp: d.map(function (x, i) { return x * PV[i]; }).join(' + ') + ' = ' + n }); },
      function (R) { var n = four(R); return N(b(U.read(n)) + '을 수로 쓰면?', n, { hint: '천, 백, 십, 일의 자리에 차례로 써요. 읽지 않은 자리는 0이에요.', exp: U.read(n) + ' → ' + n }); },
      function (R) { var n = four(R), d = dg(n), w = [d[0] * 1000 + d[2] * 100 + d[1] * 10 + d[3], d[0] * 1000 + d[1] * 100 + d[3] * 10 + d[2], n + 1000 > 9999 ? n - 1000 : n + 1000, n + 100 > 9999 ? n - 100 : n + 100].filter(function (x) { return x !== n && x > 999; }); w = w.filter(function (x, i) { return w.indexOf(x) === i; }); return C(R, b(n) + '을 바르게 읽은 것은?', [U.read(n), U.read(w[0]), U.read(w[1])], { exp: n + ' → ' + U.read(n) }); }], [
      function (R) { var a = R.ri(1, 7), h = R.ri(11, 19), o = R.ri(1, 9), n = a * 1000 + h * 100 + o; return N('1000이 ' + b(a + '개') + ', 100이 ' + b(h + '개') + ', 1이 ' + b(o + '개') + '인 수는?', n, { hint: '100이 10개면 1000이에요.', exp: a * 1000 + ' + ' + h * 100 + ' + ' + o + ' = ' + n }); },
      function (R) { var a = R.ri(1, 6), h = R.ri(1, 9), t = R.ri(1, 9), n = a * 1000 + h * 100 + t * 10; return N(R.nameI + '가 1000원짜리 ' + b(a + '장') + ', 100원짜리 ' + b(h + '개') + ', 10원짜리 ' + b(t + '개') + '를 냈어요. 모두 얼마일까요?', n, { u: '원', exp: a * 1000 + ' + ' + h * 100 + ' + ' + t * 10 + ' = ' + n }); },
      function (R) { var n = R.ri(1, 8) * 1000 + 999, k = R.pick([1, 2]); return N(b(n) + '보다 ' + b(k) + ' 큰 수는?', n + k, { hint: '999보다 1 큰 수가 1000인 것을 떠올려요.', exp: ex(n, '+', k) }); }]),
    S('자릿값', [[A.table(['', '천', '백', '십', '일'], [['숫자', 5, 2, 7, 3], ['값', 5000, 200, 70, 3]]), '5273에서 5는 천의 자리 숫자이고 ' + b('5000') + '을 나타내요.'], [eq('5273 = 5000 + 200 + 70 + 3'), '같은 숫자라도 어느 자리에 있는지에 따라 값이 달라요.']], [
      function (R) { var n = four(R), p = R.ri(0, 3), s = String(n); if (s[p] === '0') return null; return N(b(s.slice(0, p) + '<u>' + s[p] + '</u>' + s.slice(p + 1)) + '에서 밑줄 친 숫자가 나타내는 값은?', dg(n)[p] * PV[p], { hint: U.fix('밑줄 친 숫자는 ' + PL[p] + '의 자리에 있어요.'), exp: dg(n)[p] + ' × ' + PV[p] + ' = ' + dg(n)[p] * PV[p] }); },
      function (R) { var n = four(R), p = R.ri(0, 3); return N(b(n) + '에서 ' + b(PL[p] + '의 자리') + ' 숫자는?', dg(n)[p], { hint: '왼쪽부터 천, 백, 십, 일의 자리예요.', exp: n + '의 ' + PL[p] + '의 자리 → ' + dg(n)[p] }); },
      function (R) { var d = [R.ri(1, 9), R.ri(1, 9), R.ri(1, 9), R.ri(1, 9)], n = +d.join(''), p = R.ri(0, 3); return N(b(n + ' = ' + d.map(function (x, i) { return i === p ? '□' : x * PV[i]; }).join(' + ')) + '<br>□ 안에 알맞은 수는?', d[p] * PV[p], { hint: '빠진 자리가 어느 자리인지 찾아요.', exp: n + ' = ' + d.map(function (x, i) { return x * PV[i]; }).join(' + ') }); }], [
      function (R) { var k = R.ri(1, 9), o = other(R, k, 1, 9, 3), a = k * 1000 + o[0] * 100 + o[1] * 10 + o[2], c = o[0] * 1000 + k * 100 + o[1] * 10 + o[2], e = o[0] * 1000 + o[1] * 100 + k * 10 + o[2], t = R.ri(0, 2), l = [a, c, e]; return C(R, '숫자 ' + b(k) + '이 ' + b(k * PV[t]) + '을 나타내는 수를 고르세요.', [l[t], l[(t + 1) % 3], l[(t + 2) % 3]], { hint: U.fix(k * PV[t] + '을 나타내려면 ' + PL[t] + '의 자리에 있어야 해요.'), exp: l[t] + '의 ' + PL[t] + '의 자리 숫자가 ' + k }); },
      function (R) { var h = R.ri(1, 9), t = R.ri(0, 9); return N('천의 자리 숫자가 ' + b(h) + ', 십의 자리 숫자가 ' + b(t) + '인 네 자리 수 가운데 ' + b('가장 큰 수') + '는?', h * 1000 + 900 + t * 10 + 9, { hint: '남은 백의 자리와 일의 자리에 가장 큰 숫자를 넣어요.', exp: h * 1000 + ' + 900 + ' + t * 10 + ' + 9 = ' + (h * 1000 + 909 + t * 10) }); },
      function (R) { var k = R.ri(2, 9), n = k * 1000 + R.ri(0, 9) * 100 + k * 10 + R.ri(0, 9); return N(b(n) + '에서 천의 자리 ' + b(k) + '이 나타내는 값은 십의 자리 ' + b(k) + '이 나타내는 값의 몇 배일까요?', 100, { u: '배', hint: k * 1000 + '은 ' + k * 10 + '이 몇 개인지 생각해요.', exp: k * 10 + ' × 100 = ' + k * 1000 }); }]),
    S('뛰어 세기', [[A.hops([2300, 3300, 4300, 5300], -1), b('1000씩') + ' 뛰어 세면 천의 자리 숫자가 1씩 커져요.'], [A.hops([2380, 2390, 2400, 2410], -1), '10씩 뛰어 세다가 십의 자리가 9를 넘으면 백의 자리 숫자가 1 커져요.']], [
      function (R) { var s = R.pick([1, 10, 100, 1000]), a = R.ri(1000, 4900), l = [0, 1, 2, 3, 4].map(function (i) { return a + i * s; }), k = R.ri(1, 4); return N('규칙에 맞게 ' + b('?') + '에 알맞은 수는?', l[k], { vis: A.hops(l, k), hint: '바로 앞뒤 수가 얼마씩 커지는지 봐요.', exp: ex(l[k - 1], '+', s) }); },
      function (R) { var s = R.pick([100, 1000]), k = R.ri(2, 4), a = R.ri(1000, 4999); return N(b(a) + '에서 ' + b(s + '씩 ' + k + '번') + ' 뛰어 센 수는?', a + s * k, { hint: s + '씩 ' + k + '번이면 얼마가 커질까요?', exp: ex(a, '+', s * k) }); },
      function (R) { var s = R.pick([10, 100, 1000]), a = R.ri(5000, 9000), l = [0, 1, 2, 3].map(function (i) { return a - i * s; }); return N('거꾸로 뛰어 세었어요. ' + b('?') + '에 알맞은 수는?', l[3], { vis: A.hops(l, 3), hint: '얼마씩 작아지는지 먼저 찾아요.', exp: ex(l[2], '-', s) }); }], [
      function (R) { var s = R.pick([100, 1000]), k = R.ri(3, 5), a = R.ri(1000, 3999); return N('어떤 수에서 ' + b(s + '씩 ' + k + '번') + ' 뛰어 세었더니 ' + b(a + s * k) + '이 되었어요. 어떤 수는?', a, { hint: '거꾸로 뛰어 세면 처음 수가 나와요.', exp: ex(a + s * k, '-', s * k) }); },
      function (R) { var a = R.ri(1, 4) * 1000 + R.ri(0, 4) * 100, k = R.ri(3, 6); return N('통장에 ' + b(a + '원') + '이 있어요. 한 달에 ' + b('1000원') + '씩 ' + b(k + '달') + ' 동안 저금하면 얼마가 될까요?', a + k * 1000, { u: '원', hint: '1000씩 뛰어 세어요.', exp: ex(a, '+', k * 1000) }); },
      function (R) { var a = R.ri(1, 7) * 1000 + R.ri(1, 9) * 10, k = R.ri(3, 8); return N(b(a) + '에서 100씩 몇 번 뛰어 세면 ' + b(a + k * 100) + '이 될까요?', k, { u: '번', hint: '백의 자리 숫자가 얼마나 커졌는지 봐요.', exp: ex(a + k * 100, '-', a) + ' → 100이 ' + k + '번' }); }]),
    S('크기 비교', [[eq('4217 > 3985'), '네 자리 수는 ' + b('천의 자리') + '부터 비교해요.'], [eq('5263 < 5281'), '천의 자리와 백의 자리가 같으면 십의 자리를 비교해요.']], [
      function (R) { var a = four(R), m = R.ri(0, 2), c = m === 0 ? four(R) : m === 1 ? Math.floor(a / 1000) * 1000 + R.ri(0, 999) : Math.floor(a / 100) * 100 + R.ri(0, 99); if (a === c) return null; return C(R, b(a + ' ○ ' + c) + '<br>○ 안에 알맞은 것은?', ['&gt;', '&lt;'], { keep: 1, ans: a > c ? 0 : 1, hint: '높은 자리부터 차례로 비교해요.', exp: a + (a > c ? ' &gt; ' : ' &lt; ') + c }); },
      function (R) { var h = R.ri(1, 9) * 1000, l = [h + R.ri(0, 999), h + R.ri(0, 999), h + R.ri(0, 999)].sort(function (x, y) { return y - x; }); if (l[0] === l[1] || l[1] === l[2]) return null; return C(R, b('가장 큰 수') + '를 고르세요.', l, { hint: '천의 자리가 모두 같아요. 백의 자리를 봐요.', exp: l.join(' &gt; ') }); }], [
      function (R) { var a = R.ri(1, 9), c = R.ri(0, 9), e = R.ri(0, 9), k = R.ri(1, 8), f = R.ri(0, 9); var n = a * 1000 + k * 100 + e * 10 + f, cnt = 0; for (var i = 0; i < 10; i++) if (a * 1000 + i * 100 + c * 10 + 5 < n) cnt++; if (!cnt) return null; return N(b(a + '□' + c + '5 &lt; ' + n) + '<br>□ 안에 들어갈 수 있는 숫자는 모두 몇 개일까요?', cnt, { u: '개', hint: '0부터 넣어 보며 알아봐요.', exp: '0부터 ' + (cnt - 1) + '까지 ' + cnt + '개' }); },
      function (R) { var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), s = d.slice().sort(function (x, y) { return y - x; }); return N('수 카드를 한 번씩 모두 써서 만들 수 있는 ' + b('가장 큰') + ' 네 자리 수는?', +s.join(''), { vis: A.cards(d), hint: '큰 숫자부터 천의 자리에 놓아요.', exp: '큰 숫자부터 → ' + s.join('') }); },
      function (R) { var d = [0].concat(R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)), s = d.slice(1).sort(function (x, y) { return x - y; }), n = s[0] * 1000 + s[1] * 10 + s[2]; return N('수 카드를 한 번씩 모두 써서 만들 수 있는 ' + b('가장 작은') + ' 네 자리 수는?', n, { vis: A.cards(R.shuffle(d)), hint: '0은 천의 자리에 올 수 없어요.', exp: '0이 아닌 가장 작은 숫자를 맨 앞에 → ' + n }); }])
  ];
  u1.push(U.wrap('네 자리 수 마무리', u1, '네 자리 수에서 배운 것을 모두 해 봐요!'));

  /* ---------- 2. 곱셈구구 ---------- */
  function dan(ds, tip) {                          /* 한 단(또는 두 단) 단계의 문제 틀 */
    var f = function (R) { return [R.pick(ds), R.ri(2, 9)]; };
    return [[U.calc(f, '*', tip), U.blank(function (R) { return [R.pick(ds), R.ri(2, 9)]; }, '*'),
      function (R) { var d = R.pick(ds), k = R.ri(2, 8); return N(b(d + ' × ' + (k + 1)) + '은 ' + b(d + ' × ' + k) + '보다 얼마나 더 클까요?', d, { hint: d + '단은 ' + d + '씩 커져요.', exp: ex(d, '*', k + 1) + ', ' + ex(d, '*', k) }); }], null];
  }
  function danThink(d, obj, u) {
    return [function (R) { var k = R.ri(3, 9); return N(obj[0] + ' ' + b(d + u) + '씩 ' + b(k + obj[1]) + ' 있어요. 모두 몇 ' + u + '일까요?', d * k, { u: u, hint: '같은 수가 여러 번이면 곱해요.', exp: ex(d, '*', k) }); },
      function (R) { var k = R.ri(3, 8), e = R.ri(1, d); return N(b(d + ' × ' + k) + '에 ' + b(e) + '을 더하면 얼마일까요?', d * k + e, { hint: '곱을 먼저 구해요.', exp: ex(d, '*', k) + ', ' + ex(d * k, '+', e) }); },
      function (R) { var v = d * R.ri(2, 9), w = []; while (w.length < 2) { var x = R.ri(d, d * 9); if (x % d && w.indexOf(x) < 0) w.push(x); } return C(R, b(d + '단') + ' 곱셈구구의 값을 고르세요.', [v, w[0], w[1]], { hint: d + '씩 뛰어 세어 봐요.', exp: ex(d, '*', v / d) }); }];
  }
  function danS(d, c1, c2, obj, u) { return S(d + '단', [[A.timesBar(d, 3), c1], [eq(d + ' × 1 = ' + d, d + ' × 2 = ' + d * 2, d + ' × 3 = ' + d * 3), c2]], dan([d], d + '씩 늘려 가며 생각해요.')[0], danThink(d, obj, u)); }
  var D2 = function (R) { return [R.ri(2, 9), R.ri(2, 9)]; };
  var u2 = [
    danS(2, '2씩 3묶음은 2 곱하기 3이에요.', '2단은 곱하는 수가 1 커질 때마다 ' + b('2씩') + ' 커져요.', ['양말이', '켤레'], '짝'),
    danS(5, '5씩 묶어 세면 5, 10, 15예요.', '5단은 일의 자리가 ' + b('5와 0') + '으로 번갈아 나와요.', ['별 스티커가', '줄'], '개'),
    danS(3, '3씩 3묶음은 9예요.', '3단은 ' + b('3씩') + ' 커져요. 3, 6, 9, 12로 이어져요.', ['풍선이', '다발'], '개'),
    danS(6, '6씩 묶으면 6, 12, 18이에요.', '6단의 값은 3단의 값의 ' + b('두 배') + '예요.', ['달걀이', '줄'], '개'),
    danS(4, '4씩 묶으면 4, 8, 12예요.', '4단의 값은 2단의 값의 ' + b('두 배') + '예요.', ['딱지가', '묶음'], '장'),
    danS(8, '8씩 묶으면 8, 16, 24예요.', '8단의 값은 4단의 값의 ' + b('두 배') + '예요. 일의 자리가 2씩 작아져요.', ['크레파스가', '상자'], '개'),
    danS(7, '7씩 묶으면 7, 14, 21이에요.', '7단이 어려우면 순서를 바꾸어 생각해요. 7 곱하기 3은 3 곱하기 7과 같아요.', ['색연필이', '통'], '자루'),
    danS(9, '9씩 묶으면 9, 18, 27이에요.', '9단의 값은 십의 자리와 일의 자리 숫자를 더하면 늘 ' + b('9') + '가 돼요.', ['구슬이', '묶음'], '개'),
    S('1단과 0의 곱', [[eq('1 × 5 = 5', '1 × 8 = 8'), '1과 어떤 수를 곱하면 ' + b('어떤 수') + '가 그대로 나와요.'], [eq('0 × 7 = 0', '6 × 0 = 0'), '0과 어떤 수를 곱하면 언제나 ' + b('0') + '이에요. 빈 접시가 몇 개라도 사과는 없어요.']], [
      U.calc(function (R) { var z = R.ri(0, 1), k = R.ri(1, 9); return R.rnd() < .5 ? [z, k] : [k, z]; }, '*', '1을 곱하면 그대로, 0을 곱하면 0이에요.'),
      function (R) { var k = R.ri(2, 9), z = R.rnd() < .5; return N(b(k + ' × □ = ' + (z ? 0 : k)) + '<br>□ 안에 알맞은 수는?', z ? 0 : 1, { hint: '곱이 그대로인지 0이 되었는지 봐요.', exp: ex(k, '*', z ? 0 : 1) }); }], [
      function (R) { var a = R.ri(1, 4), c = R.ri(1, 4), e = R.ri(1, 4); return N('과녁 맞히기에서 0점에 ' + b(a + '번') + ', 1점에 ' + b(c + '번') + ', 3점에 ' + b(e + '번') + ' 맞혔어요. 모두 몇 점일까요?', c + 3 * e, { u: '점', hint: '0점은 몇 번 맞혀도 0점이에요.', exp: '0 × ' + a + ' = 0, ' + ex(1, '*', c) + ', ' + ex(3, '*', e) + ', ' + ex(c, '+', 3 * e) }); },
      function (R) { var a = R.ri(2, 9), c = R.ri(2, 9); return C(R, '곱이 다른 하나를 고르세요.', ['1 × ' + a, '0 × ' + a, c + ' × 0'], { hint: '0을 곱한 식을 찾아봐요.', exp: '1 × ' + a + ' = ' + a }); },
      function (R) { var a = R.ri(2, 9), c = R.ri(2, 9); return N(b('1 × ' + a + ' + 0 × ' + c) + '<br>계산한 값은?', a, { hint: '곱셈 두 개를 먼저 계산해요.', exp: '1 × ' + a + ' = ' + a + ', 0 × ' + c + ' = 0, ' + ex(a, '+', 0) }); }]),
    S('곱셈표 규칙', [[A.table(['×', 2, 3, 4], [[2, 4, 6, 8], [3, 6, 9, 12], [4, 8, 12, 16]]), '곱셈표에서 오른쪽으로 갈수록 그 단의 수만큼 커져요.'], [eq('3 × 4 = 12', '4 × 3 = 12'), '곱하는 두 수의 ' + b('순서를 바꾸어도') + ' 곱은 같아요.']], [
      function (R) { var p = D2(R); if (p[0] === p[1]) return null; return N(b(p[0] + ' × ' + p[1] + ' = ' + p[1] + ' × □') + '<br>□ 안에 알맞은 수는?', p[0], { hint: '순서를 바꾸어도 곱은 같아요.', exp: ex(p[0], '*', p[1]) + ', ' + ex(p[1], '*', p[0]) }); },
      function (R) { var r = R.ri(2, 7), c = R.ri(2, 7), i = R.ri(0, 2), j = R.ri(0, 2); return N('곱셈표의 ' + b('?') + '에 알맞은 수는?', (r + i) * (c + j), { vis: A.table(['×', c, c + 1, c + 2], [0, 1, 2].map(function (y) { return [r + y].concat([0, 1, 2].map(function (x) { return y === i && x === j ? '?' : (r + y) * (c + x); })); })), hint: '왼쪽 수와 위쪽 수를 곱해요.', exp: ex(r + i, '*', c + j) }); }], [
      function (R) { var v = R.pick([[12, 4], [18, 4], [24, 4], [16, 3], [36, 3], [6, 4], [8, 4]]), n = 0, l = []; for (var i = 1; i < 10; i++) if (v[0] % i === 0 && v[0] / i < 10) { n++; l.push(i + ' × ' + v[0] / i + ' = ' + v[0]); } return N('1단부터 9단까지의 곱셈구구에서 곱이 ' + b(v[0]) + '인 것은 모두 몇 개일까요?', n, { u: '개', hint: '순서를 바꾼 것도 따로 세어요.', exp: l.join(', ') + ' → ' + n + '개' }); },
      function (R) { var d = R.ri(3, 9), k = R.ri(3, 8); return N(b(d + ' × ' + k) + '은 ' + b(d + ' × ' + (k - 1)) + '에 얼마를 더한 것과 같을까요?', d, { hint: '한 묶음이 더 많아요.', exp: ex(d, '*', k - 1) + ', ' + ex(d, '*', k) }); },
      function (R) { var a = R.ri(2, 4), c = R.ri(2, 5), k = R.ri(2, 9); return N(b(a + ' × ' + k) + '과 ' + b(c + ' × ' + k) + '을 더하면 ' + b((a + c) + ' × □') + '와 같아요. □는 얼마일까요?', k, { hint: '두 곱을 더한 값을 구해 봐요.', exp: ex(a, '*', k) + ', ' + ex(c, '*', k) + ', ' + ex(a + c, '*', k) }); }]),
    S('섞어서 빨리', [[A.squirrel('happy'), '2단부터 9단까지 섞여 나와요. 떠오르는 대로 답해 봐요!'], [eq('6 × 7 = 42', '7 × 6 = 42'), '막히면 ' + b('순서를 바꾸어') + ' 생각해 봐요.']], [U.calc(D2, '*', '순서를 바꾸어 생각하면 쉬울 수 있어요.'), U.calc(function (R) { return [R.ri(6, 9), R.ri(6, 9)]; }, '*', '아는 곱에서 한 묶음씩 더해 가요.')], [U.cmp(D2, '*'), U.blank(function (R) { return [R.ri(3, 9), R.ri(3, 9)]; }, '*'),
      function (R) { var a = R.ri(2, 8), c = R.ri(3, 9), n = a * c, m = n + R.ri(1, a); var ok = 0; for (var i = 1; i < 10; i++) if (a * i < m) ok = i; return N(b(a + ' × □ &lt; ' + m) + '<br>1부터 9까지의 수 가운데 □ 안에 들어갈 수 있는 가장 큰 수는?', ok, { hint: a + '단을 차례로 떠올려 봐요.', exp: ex(a, '*', ok) }); }]),
    S('곱셈구구로 문제 해결', [[A.items('apple', 12, 4), '한 묶음에 4개씩 3묶음이면 4 곱하기 3이에요.'], [eq('5 × 3 = 15', '15 + 2 = 17'), '먼저 곱셈으로 구하고, 남은 것을 더하거나 빼요.']], [U.sMul(D2, '*'), U.mulThen(D2, 1, 9)], [
      function (R) { var a = R.ri(2, 6), c = R.ri(2, 6); return N('세발자전거 ' + b(a + '대') + '와 자동차 ' + b(c + '대') + '의 바퀴는 모두 몇 개일까요?', 3 * a + 4 * c, { u: '개', hint: '세발자전거는 바퀴 3개, 자동차는 4개예요.', exp: ex(3, '*', a) + ', ' + ex(4, '*', c) + ', ' + ex(3 * a, '+', 4 * c) }); },
      function (R) { var age = R.ri(6, 9), k = R.ri(4, 6), e = R.ri(1, 5); return N(R.nameI + '의 나이는 ' + b(age + '살') + '이에요. 이모의 나이는 ' + b(k + '배') + '보다 ' + b(e + '살') + ' 적어요. 이모는 몇 살일까요?', age * k - e, { u: '살', hint: '먼저 나이의 몇 배를 구해요.', exp: ex(age, '*', k) + ', ' + ex(age * k, '-', e) }); },
      function (R) { var a = R.ri(3, 7), c = R.ri(3, 7), e = R.ri(1, a - 2), f = R.ri(1, c - 2); return N('한 줄에 ' + b(a + '칸') + '씩 ' + b(c + '줄') + '인 사물함에서 ' + b(e * f + '칸') + '이 비어 있어요. 쓰고 있는 칸은 몇 칸일까요?', a * c - e * f, { u: '칸', hint: '모든 칸 수에서 빈 칸 수를 빼요.', exp: ex(a, '*', c) + ', ' + ex(a * c, '-', e * f) }); }]),
    S('□가 있는 곱셈', [[eq('4 × □ = 28'), '4단에서 28이 나오는 곱을 찾아요.'], [eq('4 × 7 = 28'), '그래서 네모는 ' + b('7') + '이에요. 곱셈구구를 거꾸로 떠올리는 연습이에요.']], [U.blank(D2, '*'), U.blank(function (R) { return [R.ri(6, 9), R.ri(3, 9)]; }, '*')], [
      function (R) { var p = D2(R), e = R.ri(1, 9); return N('어떤 수에 ' + b(p[1]) + '을 곱하고 ' + b(e) + '을 더했더니 ' + b(p[0] * p[1] + e) + '이 되었어요. 어떤 수는?', p[0], { hint: '더한 것을 먼저 빼고 생각해요.', exp: ex(p[0] * p[1] + e, '-', e) + ', ' + ex(p[0], '*', p[1]) }); },
      function (R) { var p = R.pick([[2, 6, 3, 4], [2, 9, 3, 6], [4, 6, 3, 8], [4, 9, 6, 6], [2, 8, 4, 4], [3, 8, 4, 6], [2, 4, 1, 8]]); return N(b(p[0] + ' × ' + p[1] + ' = ' + p[2] + ' × □') + '<br>□ 안에 알맞은 수는?', p[3], { hint: '왼쪽 곱을 먼저 구해요.', exp: ex(p[0], '*', p[1]) + ', ' + ex(p[2], '*', p[3]) }); },
      function (R) { var k = R.ri(2, 9), m = R.ri(3, 9); return N('구슬 ' + b(k * m + '개') + '를 한 사람에게 ' + b(k + '개') + '씩 주려고 해요. 몇 명에게 줄 수 있을까요?', m, { u: '명', hint: k + '단에서 ' + k * m + '이 나오는 곱을 찾아요.', exp: ex(k, '*', m) }); }])
  ];
  u2.push(U.wrap('곱셈구구 마무리', u2.slice(8).concat(u2.slice(3, 8)), '곱셈구구에서 배운 것을 모두 해 봐요!'));

  /* ---------- 3. 길이 재기 ---------- */
  function mc(R, lo, hi) { return [R.ri(lo || 1, hi || 9), R.ri(1, 99)]; }
  function L(c) { return Math.floor(c / 100) + 'm ' + c % 100 + 'cm'; }
  function lenAdd(carry) { return function (R) { var a = mc(R, 1, 5), c = [R.ri(1, 4), carry ? R.ri(100 - a[1], 99) : 0]; if (!carry) { if (a[1] > 88) return null; c[1] = R.ri(1, 99 - a[1]); } var t = a[0] * 100 + a[1] + c[0] * 100 + c[1]; return M(b(a[0] + 'm ' + a[1] + 'cm + ' + c[0] + 'm ' + c[1] + 'cm'), [Math.floor(t / 100), t % 100], ['m', 'cm'], { hint: 'm는 m끼리, cm는 cm끼리 더해요.' + (carry ? ' 100cm가 되면 1m로 올려요.' : ''), exp: a[1] + ' + ' + c[1] + ' = ' + (a[1] + c[1]) + ' → ' + L(t) }); }; }
  function lenSub(borrow) { return function (R) { var a = mc(R, 4, 9), c = [R.ri(1, 3), 0]; if (borrow) { if (a[1] > 90) return null; c[1] = R.ri(a[1] + 1, 99); } else { if (a[1] < 2) return null; c[1] = R.ri(1, a[1] - 1); } var t = a[0] * 100 + a[1] - c[0] * 100 - c[1]; return M(b(a[0] + 'm ' + a[1] + 'cm − ' + c[0] + 'm ' + c[1] + 'cm'), [Math.floor(t / 100), t % 100], ['m', 'cm'], { hint: 'm는 m끼리, cm는 cm끼리 빼요.' + (borrow ? ' 모자라면 1m를 100cm로 바꾸어요.' : ''), exp: ex(a[0] * 100 + a[1], '-', c[0] * 100 + c[1]) + ' → ' + L(t) }); }; }
  var u3 = [
    S('1m 알아보기', [[eq('100cm = 1m'), '100센티미터를 ' + b('1미터') + '라고 해요.'], [eq('문의 높이 → 약 2m'), '1미터는 어린이가 두 팔을 벌린 길이와 비슷해요. 긴 길이는 미터로 재면 편해요.']], [
      function (R) { var k = R.ri(2, 9); return N(b(k + 'm') + '는 몇 cm일까요?', k * 100, { u: 'cm', hint: '1m는 100cm예요.', exp: ex(100, '*', k) }); },
      function (R) { var k = R.ri(2, 9); return N(b(k * 100 + 'cm') + '는 몇 m일까요?', k, { u: 'm', hint: '100cm가 몇 번 들어 있는지 생각해요.', exp: ex(100, '*', k) }); },
      function (R) { var l = R.pick([['연필의 길이', 'cm'], ['운동장 한 바퀴', 'm'], ['색연필의 길이', 'cm'], ['버스의 길이', 'm'], ['숟가락의 길이', 'cm'], ['건물의 높이', 'm'], ['지우개의 길이', 'cm'], ['교실 긴 쪽의 길이', 'm']]); return C(R, b(l[0]) + '를 재기에 알맞은 단위는?', ['cm', 'm'], { keep: 1, ans: l[1] === 'cm' ? 0 : 1, hint: '1m보다 긴지 짧은지 생각해 봐요.', exp: l[0] + ' → ' + l[1] }); }], [
      function (R) { var k = R.ri(1, 9) * 10; return N('막대의 길이가 ' + b(k + 'cm') + '예요. 1m가 되려면 몇 cm가 더 길어야 할까요?', 100 - k, { u: 'cm', hint: '1m는 100cm예요.', exp: ex(100, '-', k) }); },
      function (R) { var k = R.pick([10, 20, 25, 50]); return N('길이가 ' + b(k + 'cm') + '인 막대를 몇 개 이으면 1m가 될까요?', 100 / k, { u: '개', hint: k + 'cm씩 더해 100cm를 만들어요.', exp: ex(k, '*', 100 / k) }); }]),
    S('m와 cm', [[eq('1m 30cm = 130cm'), '1미터 30센티미터는 ' + b('130센티미터') + '예요.'], [eq('245cm = 2m 45cm'), '백의 자리 숫자가 미터, 나머지가 센티미터예요.']], [
      function (R) { var p = mc(R); return N(b(p[0] + 'm ' + p[1] + 'cm') + '는 몇 cm일까요?', p[0] * 100 + p[1], { u: 'cm', hint: 'm를 먼저 cm로 바꾸어요.', exp: p[0] * 100 + ' + ' + p[1] + ' = ' + (p[0] * 100 + p[1]) }); },
      function (R) { var p = mc(R); return M(b(p[0] * 100 + p[1] + 'cm') + '는 몇 m 몇 cm일까요?', p, ['m', 'cm'], { hint: '100cm가 몇 번 들어 있는지 봐요.', exp: p[0] * 100 + ' + ' + p[1] + ' = ' + (p[0] * 100 + p[1]) }); }], [
      function (R) { var m = R.ri(1, 8), c = R.ri(1, 9), x = m * 100 + c, y = m * 100 + c * 10; return C(R, '더 긴 것을 고르세요.', [y + 'cm', m + 'm ' + c + 'cm'], { hint: '둘 다 cm로 바꾸어 견주어요.', exp: m + 'm ' + c + 'cm → ' + x + 'cm, ' + y + ' &gt; ' + x }); },
      function (R) { var m = R.ri(2, 9), c = R.ri(1, 9); return C(R, b(m + 'm ' + c + 'cm') + '와 같은 길이는?', [m * 100 + c + 'cm', m * 100 + c * 10 + 'cm', m * 10 + c + 'cm'], { hint: c + 'cm는 십의 자리에 쓰면 안 돼요.', exp: m * 100 + ' + ' + c + ' = ' + (m * 100 + c) }); }]),
    S('길이의 합', [[eq('1m 20cm + 2m 30cm', '= 3m 50cm'), b('미터는 미터끼리, 센티미터는 센티미터끼리') + ' 더해요.'], [eq('70cm + 50cm = 120cm', '= 1m 20cm'), '센티미터끼리 더해 100이 넘으면 1미터로 바꾸어 올려요.']], [lenAdd(0), lenAdd(1)], [
      function (R) { var a = R.ri(101, 380), c = R.ri(101, 380); return M('빨간 끈은 ' + b(L(a)) + ', 파란 끈은 ' + b(L(c)) + '예요. 겹치지 않게 이으면 모두 몇 m 몇 cm일까요?', [Math.floor((a + c) / 100), (a + c) % 100], ['m', 'cm'], { hint: '두 길이를 더해요.', exp: ex(a, '+', c) }); },
      function (R) { var a = R.ri(110, 250); return N(b(L(a)) + '인 리본 두 개를 이은 길이는 몇 cm일까요?', a * 2, { u: 'cm', hint: '먼저 cm로 바꾸어요.', exp: ex(a, '+', a) }); }]),
    S('길이의 차', [[eq('5m 60cm − 2m 20cm', '= 3m 40cm'), '미터는 미터끼리, 센티미터는 센티미터끼리 ' + b('빼요') + '.'], [eq('4m 20cm = 3m 120cm'), '센티미터끼리 뺄 수 없으면 1미터를 100센티미터로 바꾸어요.']], [lenSub(0), lenSub(1)], [
      function (R) { var a = R.ri(300, 900), c = R.ri(110, 290); return M(b(L(a)) + '인 철사에서 ' + b(L(c)) + '를 잘라 썼어요. 남은 철사는 몇 m 몇 cm일까요?', [Math.floor((a - c) / 100), (a - c) % 100], ['m', 'cm'], { hint: '전체 길이에서 쓴 길이를 빼요.', exp: ex(a, '-', c) }); },
      function (R) { var a = R.ri(105, 130), c = R.ri(4, 25); return N(R.nameI + '의 키는 ' + b(L(a + c)) + ', 동생의 키는 ' + b(L(a)) + '예요. ' + R.nameI + '가 몇 cm 더 클까요?', c, { u: 'cm', hint: '큰 키에서 작은 키를 빼요.', exp: ex(a + c, '-', a) }); }]),
    S('길이 어림하기', [[eq('두 걸음 → 약 1m'), '자가 없을 때는 내 몸을 이용해 길이를 ' + b('어림') + '할 수 있어요.'], [eq('1m가 5번쯤 → 약 5m'), '어림한 길이는 앞에 약을 붙여 말해요.']], [
      function (R) { var k = R.ri(3, 9); return N('두 걸음이 약 1m예요. 교실 긴 쪽을 재었더니 ' + b(k * 2 + '걸음') + '이었어요. 약 몇 m일까요?', k, { u: 'm', hint: '두 걸음씩 묶어요.', exp: ex(2, '*', k) }); },
      function (R) { var k = R.ri(3, 9); return N('한 뼘이 약 ' + b('10cm') + '예요. 책상을 재었더니 ' + b(k + '뼘') + '이었어요. 약 몇 cm일까요?', k * 10, { u: 'cm', hint: '10cm가 몇 번인지 생각해요.', exp: ex(10, '*', k) }); },
      function (R) { var l = R.pick([['방문의 높이', '2m', '20cm', '20m'], ['볼펜의 길이', '15cm', '15m', '1cm'], ['버스의 길이', '11m', '1m', '11cm'], ['어린이의 키', '120cm', '12cm', '12m'], ['우산의 길이', '80cm', '8m', '8cm']]); return C(R, b(l[0]) + '로 가장 알맞은 것은?', l.slice(1), { hint: '1m가 어느 정도인지 떠올려 봐요.', exp: l[0] + ' → 약 ' + l[1] }); }], [
      function (R) { var a = R.ri(2, 6) * 100, e = R.ri(3, 12), f = e + R.ri(2, 9); return C(R, '실제 길이는 ' + b(a + 'cm') + '예요. 더 가깝게 어림한 사람은?<br>민지: 약 ' + (a + e) + 'cm, 준우: 약 ' + (a - f) + 'cm', ['민지', '준우'], { keep: 1, hint: '실제 길이와 차이가 작을수록 가까워요.', exp: ex(a + e, '-', a) + ', ' + ex(a, '-', a - f) }); },
      function (R) { var k = R.ri(4, 9), m = R.ri(2, 3); return N('나무와 나무 사이를 양팔로 재면 ' + b(k + '번') + '이에요. 양팔을 벌린 길이가 약 1m라면, 이 거리의 ' + b(m + '배') + '는 약 몇 m일까요?', k * m, { u: 'm', hint: '먼저 나무 사이가 약 몇 m인지 구해요.', exp: ex(k, '*', m) }); }])
  ];
  u3.push(U.wrap('길이 재기 마무리', u3, '길이 재기에서 배운 것을 모두 해 봐요!'));

  /* ---------- 4. 시각과 시간 ---------- */
  function tm(h, m) { return h + '시' + (m ? ' ' + m + '분' : ''); }
  function addT(h, m, d) { var t = (h * 60 + m + d + 1440) % 720; return [Math.floor(t / 60) || 12, t % 60]; }
  function read(step) { return function (R) { var h = R.ri(1, 12), m = R.ri(1, 60 / step - 1) * step; if (step === 1 && m % 5 === 0) m++; return M('시계가 나타내는 시각은?', [h, m], ['시', '분'], { vis: A.clock(h, m), hint: '짧은바늘이 지나온 숫자가 몇 시, 긴바늘이 몇 분이에요.', exp: tm(h, m) }); }; }
  var HR = ['책 읽기를 ', '축구를 ', '박물관 구경을 ', '그림 그리기를 '];
  var u4 = [
    S('몇 시 몇 분 (5분)', [[A.clock(7, 15), '긴바늘이 숫자 1을 가리키면 5분, 2는 10분, 3은 ' + b('15분') + '이에요.'], [A.clock(4, 40), '짧은바늘이 4와 5 사이에 있으면 4시예요. 긴바늘이 8이니까 4시 40분이에요.']], [read(5), function (R) { var k = R.ri(1, 11); return N('긴바늘이 숫자 ' + b(k) + '을 가리키면 몇 분일까요?', k * 5, { u: '분', hint: '5단 곱셈구구를 떠올려요.', exp: ex(5, '*', k) }); }], [
      function (R) { var h = R.ri(1, 11), m = R.ri(2, 10) * 5; return C(R, '시계가 나타내는 시각은?', [tm(h, m), tm(h + 1, m), tm(h, m / 5)], { vis: A.clock(h, m), hint: '긴바늘이 가리키는 숫자에 5를 곱해요.', exp: ex(5, '*', m / 5) + ' → ' + tm(h, m) }); },
      function (R) { var m = R.ri(1, 11) * 5; return N(b(R.ri(1, 12) + '시 ' + m + '분') + '일 때 긴바늘이 가리키는 숫자는?', m / 5, { hint: '숫자 하나가 5분이에요.', exp: ex(5, '*', m / 5) }); }]),
    S('몇 시 몇 분 (1분)', [[A.clock(8, 12), '작은 눈금 한 칸은 ' + b('1분') + '이에요.'], [A.clock(8, 12), '긴바늘이 2에서 작은 눈금 두 칸을 더 갔어요. 10분에서 2분 더, 12분이에요.']], [read(1), function (R) { var k = R.ri(1, 10), j = R.ri(1, 4); return N('긴바늘이 숫자 ' + b(k) + '에서 작은 눈금 ' + b(j + '칸') + ' 더 간 곳을 가리켜요. 몇 분일까요?', k * 5 + j, { u: '분', hint: '숫자까지 5분씩 세고, 작은 눈금은 1분씩 세어요.', exp: k * 5 + ' + ' + j + ' = ' + (k * 5 + j) }); }], [
      function (R) { var h = R.ri(1, 11), m = R.ri(11, 54); if (m % 5 === 0) m++; return C(R, '시계가 나타내는 시각은?', [tm(h, m), tm(h, m + 5), tm(h + 1, m)], { vis: A.clock(h, m), hint: '짧은바늘이 아직 다음 숫자에 닿지 않았어요.', exp: tm(h, m) }); },
      function (R) { var h = R.ri(1, 12), m = R.ri(10, 50), d = R.ri(2, 9); var t = addT(h, m, d); return M('시계가 ' + b(d + '분') + ' 느려요. 지금 이 시계가 가리키는 때의 진짜 시각은?', t, ['시', '분'], { vis: A.clock(h, m), hint: '느린 시계는 진짜보다 덜 갔어요. 그만큼 더해요.', exp: ex(m, '+', d) + ' → ' + tm(t[0], t[1]) }); }]),
    S('몇 시 몇 분 전', [[A.clock(2, 55), '2시 55분은 3시가 되기 5분 전이에요. ' + b('3시 5분 전') + '이라고도 해요.'], [eq('60 − 10 = 50', '4시 10분 전 = 3시 50분'), '몇 분 전이면 앞 시각으로 돌아가요.']], [
      function (R) { var h = R.ri(2, 12), d = R.pick([5, 10, 15, 20]), t = addT(h, 0, -d); return M(b(h + '시 ' + d + '분 전') + '은 몇 시 몇 분일까요?', t, ['시', '분'], { hint: U.fix(h + '시가 되기 ' + d + '분 전이에요.'), exp: ex(60, '-', d) + ' → ' + tm(t[0], t[1]) }); },
      function (R) { var h = R.ri(1, 11), d = R.pick([5, 10, 15]); return M(b(tm(h, 60 - d)) + '은 몇 시 몇 분 전일까요?', [h + 1, d], ['시', '분 전'], { vis: A.clock(h, 60 - d), hint: '다음 시각까지 몇 분이 남았는지 세어요.', exp: ex(60, '-', 60 - d) }); }], [
      function (R) { var h = R.ri(2, 11), d = R.pick([5, 10]); return C(R, '같은 시각끼리 짝지은 것은?', [h + '시 ' + d + '분 전 = ' + tm(h - 1, 60 - d), h + '시 ' + d + '분 전 = ' + tm(h, d), h + '시 ' + d + '분 전 = ' + tm(h, 60 - d)], { hint: '몇 분 전이면 아직 그 시각이 되지 않았어요.', exp: ex(60, '-', d) }); },
      function (R) { var h = R.ri(2, 11), d = R.pick([5, 10, 15]), e = d + R.pick([5, 10]); return C(R, h + '시에 만나기로 했어요. 민지는 ' + b(h + '시 ' + d + '분 전') + ', 준우는 ' + b(tm(h - 1, 60 - e)) + '에 왔어요. 먼저 온 사람은?', ['준우', '민지'], { hint: '둘 다 몇 시 몇 분으로 바꾸어요.', exp: ex(60, '-', d) + ', ' + (60 - e) + ' &lt; ' + (60 - d) }); }]),
    S('1시간 = 60분', [[A.clock(3, 0), '긴바늘이 한 바퀴 도는 데 60분이 걸려요. 60분은 ' + b('1시간') + '이에요.'], [eq('1시간 20분 = 80분'), '1시간은 60분이니까 60에 20을 더해요.']], [
      function (R) { var h = R.ri(1, 3), m = R.ri(1, 11) * 5; return N(b(h + '시간 ' + m + '분') + '은 몇 분일까요?', h * 60 + m, { u: '분', hint: '1시간은 60분이에요.', exp: h * 60 + ' + ' + m + ' = ' + (h * 60 + m) }); },
      function (R) { var h = R.ri(1, 3), m = R.ri(1, 11) * 5; return M(b(h * 60 + m + '분') + '은 몇 시간 몇 분일까요?', [h, m], ['시간', '분'], { hint: '60분씩 묶어요.', exp: h * 60 + ' + ' + m + ' = ' + (h * 60 + m) }); }], [
      function (R) { var h = R.ri(1, 9), k = R.ri(1, 3); return N(b(h + '시') + '부터 ' + b((h + k) + '시') + '까지 긴바늘은 몇 바퀴 돌까요?', k, { u: '바퀴', hint: '한 바퀴에 1시간이에요.', exp: ex(h + k, '-', h) }); },
      function (R) { var a = R.ri(2, 5) * 10, c = R.ri(3, 6) * 10; if (a + c <= 60) c += 30; var t = a + c; return M(R.pick(HR) + b(a + '분') + ' 하고, 조금 쉰 뒤 ' + b(c + '분') + ' 더 했어요. 모두 몇 시간 몇 분 했을까요?', [Math.floor(t / 60), t % 60], ['시간', '분'], { hint: '두 시간을 더한 다음 60분을 1시간으로 바꾸어요.', exp: ex(a, '+', c) }); }]),
    S('걸린 시간', [[eq('2시 10분 → 2시 40분'), '시작한 시각부터 끝난 시각까지를 ' + b('걸린 시간') + '이라고 해요. 여기서는 30분이에요.'], [eq('2시 40분 → 3시 → 3시 20분', '20분 + 20분 = 40분'), '몇 시 정각에서 한 번 끊어 세면 쉬워요.']], [
      function (R) { var h = R.ri(1, 11), m = R.ri(0, 5) * 5, d = R.ri(2, 5) * 5; return N(b(tm(h, m)) + '에 시작해서 ' + b(tm(h, m + d)) + '에 끝났어요. 걸린 시간은 몇 분일까요?', d, { u: '분', hint: '분끼리 빼요.', exp: ex(m + d, '-', m) }); },
      function (R) { var h = R.ri(1, 10), m = R.ri(6, 11) * 5, d = R.ri(6, 11) * 5, t = addT(h, m, d); return N(b(tm(h, m)) + '부터 ' + b(tm(t[0], t[1])) + '까지 걸린 시간은 몇 분일까요?', d, { u: '분', hint: U.fix((h + 1) + '시까지 먼저 세고, 나머지를 더해요.'), exp: ex(60, '-', m) + ', ' + ex(60 - m, '+', t[1]) }); }], [
      function (R) { var h = R.ri(1, 10), m = R.ri(0, 10) * 5, d = R.ri(4, 10) * 5 + (R.rnd() < .5 ? 60 : 0), t = addT(h, m, d); return M('영화가 ' + b(tm(h, m)) + '에 시작해서 ' + b((d > 59 ? '1시간 ' : '') + (d % 60 ? d % 60 + '분' : '')) + ' 동안 해요. 끝나는 시각은?', t, ['시', '분'], { hint: '시작한 시각에 걸리는 시간을 더해요.', exp: ex(m, '+', d % 60) + ' → ' + tm(t[0], t[1]) }); },
      function (R) { var h = R.ri(3, 11), m = R.ri(0, 5) * 5, d = R.ri(6, 10) * 5, t = addT(h, m, -d); return M(b(d + '분') + ' 동안 공부하고 나니 ' + b(tm(h, m)) + '이에요. 공부를 시작한 시각은?', t, ['시', '분'], { hint: '끝난 시각에서 거꾸로 가요.', exp: ex(60 + m, '-', d) + ' → ' + tm(t[0], t[1]) }); }]),
    S('오전과 오후', [[eq('하루 = 24시간'), '밤 12시부터 낮 12시까지를 오전, 낮 12시부터 밤 12시까지를 ' + b('오후') + '라고 해요.'], [eq('오전 12시간 + 오후 12시간'), '오전 10시에서 2시간이 지나면 낮 12시예요. 그다음부터는 오후예요.']], [
      function (R) { var l = R.pick([['아침밥을 먹어요', 0], ['저녁노을을 봐요', 1], ['학교에 가요', 0], ['저녁밥을 먹어요', 1], ['학교가 끝나고 집에 와요', 1], ['새벽에 해가 떠요', 0]]); return C(R, b(l[0]) + '<br>오전일까요, 오후일까요?', ['오전', '오후'], { keep: 1, ans: l[1], hint: '낮 12시보다 앞인지 뒤인지 생각해요.', exp: l[0] + ' → ' + (l[1] ? '오후' : '오전') }); },
      function (R) { var a = R.ri(7, 11), p = R.ri(1, 6); return N('오전 ' + b(a + '시') + '부터 오후 ' + b(p + '시') + '까지는 몇 시간일까요?', 12 - a + p, { u: '시간', hint: '낮 12시까지 세고, 12시부터 다시 세어요.', exp: ex(12, '-', a) + ', ' + ex(12 - a, '+', p) }); },
      function (R) { var k = R.ri(1, 3); return N(b(k + '일') + '은 몇 시간일까요?', 24 * k, { u: '시간', hint: '하루는 24시간이에요.', exp: Array(k + 1).join('24 + ').slice(0, -3) + ' = ' + 24 * k }); }], [
      function (R) { var a = R.ri(8, 11), d = R.ri(3, 7), e = a + d - 12; if (e < 1) return null; return N('오전 ' + b(a + '시') + '에 출발해서 ' + b(d + '시간') + ' 뒤에 도착했어요. 오후 몇 시일까요?', e, { u: '시', hint: '낮 12시까지 몇 시간인지 먼저 세어요.', exp: ex(a, '+', d) + ', ' + ex(a + d, '-', 12) }); },
      function (R) { var h = R.ri(1, 2), e = R.ri(1, 10); return M(b(24 * h + e + '시간') + '은 며칠 몇 시간일까요?', [h, e], ['일', '시간'], { hint: '24시간이 하루예요.', exp: 24 * h + ' + ' + e + ' = ' + (24 * h + e) }); }]),
    S('달력 알아보기', [[A.calendar(3, 30), '같은 요일은 ' + b('7일마다') + ' 돌아와요. 1주일은 7일이에요.'], [eq('1년 = 12개월'), '1년은 열두 달이에요. 4월, 6월, 9월, 11월은 30일까지 있어요.']], [
      function (R) { var k = R.ri(2, 4); return N(b(k + '주일') + '은 며칠일까요?', 7 * k, { u: '일', hint: '1주일은 7일이에요.', exp: ex(7, '*', k) }); },
      function (R) { var y = R.ri(1, 2), e = R.ri(1, 11); return N(b(y + '년 ' + e + '개월') + '은 몇 개월일까요?', 12 * y + e, { u: '개월', hint: '1년은 12개월이에요.', exp: 12 * y + ' + ' + e + ' = ' + (12 * y + e) }); },
      function (R) { var f = R.ri(0, 6), d = R.ri(8, 24); return N('달력에서 가려진 날짜는 며칠일까요?', d, { u: '일', vis: A.calendar(f, 30, d), hint: '바로 앞날에 1을 더해요.', exp: ex(d - 1, '+', 1) }); }], [
      function (R) { var d = R.ri(1, 9), k = R.ri(2, 3); return N('이번 달 ' + b(d + '일') + '이 월요일이에요. ' + b(k + '주일 뒤') + ' 월요일은 며칠일까요?', d + 7 * k, { u: '일', hint: '1주일마다 7씩 커져요.', exp: ex(7, '*', k) + ', ' + ex(d, '+', 7 * k) }); },
      function (R) { var a = R.ri(20, 27), e = R.ri(3, 12), m = R.pick([4, 6, 9, 11]); return N(b(m + '월 ' + a + '일') + '부터 ' + b((m + 1) + '월 ' + e + '일') + '까지 전시회를 해요. 첫날과 마지막 날을 모두 세면 며칠 동안일까요?', 30 - a + 1 + e, { u: '일', hint: m + '월은 30일까지 있어요. 두 달을 나누어 세어요.', exp: '30 − ' + a + ' + 1 = ' + (31 - a) + ', ' + ex(31 - a, '+', e) }); }])
  ];
  u4.push(U.wrap('시각과 시간 마무리', u4, '시각과 시간에서 배운 것을 모두 해 봐요!'));

  /* ---------- 5. 표와 그래프 ---------- */
  var SET = [['과일', ['사과', '귤', '포도', '배']], ['운동', ['축구', '야구', '농구', '수영']], ['동물', ['개', '고양이', '토끼', '새']], ['계절', ['봄', '여름', '가을', '겨울']]];
  function data(R, hi) { var s = R.pick(SET), v = []; while (v.length < 4) { var x = R.ri(1, hi || 7); if (v.indexOf(x) < 0) v.push(x); } return { t: s[0], n: s[1], v: v, sum: v[0] + v[1] + v[2] + v[3] }; }
  function Title(d) { return '좋아하는 ' + d.t + '별 학생 수예요.<br>'; }
  function tb(d, hide) { return A.table([d.t].concat(d.n, '합계'), [['학생 수(명)'].concat(d.v.map(function (x, i) { return i === hide ? '?' : x; }), d.sum)]); }
  function most(d, sgn) { var i = 0; d.v.forEach(function (x, k) { if ((x - d.v[i]) * sgn > 0) i = k; }); return i; }
  var gSum = function (R) { var d = data(R); return N(Title(d) + '조사한 학생은 모두 몇 명일까요?', d.sum, { u: '명', vis: A.ox(d.n, d.v), hint: '종류마다 세어서 모두 더해요.', exp: d.v.join(' + ') + ' = ' + d.sum }); };
  var gOne = function (R) { var d = data(R), i = R.ri(0, 3); return N(Title(d) + b(d.n[i]) + U.jo(d.n[i], '을').slice(-1) + ' 좋아하는 학생은 몇 명일까요?', d.v[i], { u: '명', vis: A.ox(d.n, d.v, '×'), hint: '아래에서 이름을 찾고 위로 몇 개인지 세어요.', exp: d.n[i] + ' → ' + d.v[i] + '명' }); };
  var gDiff = function (R) { var d = data(R), a = most(d, 1), c = most(d, -1); return N(Title(d) + '가장 많은 것과 가장 적은 것의 차는 몇 명일까요?', d.v[a] - d.v[c], { u: '명', vis: A.ox(d.n, d.v), hint: '가장 높은 것과 가장 낮은 것을 찾아요.', exp: ex(d.v[a], '-', d.v[c]) }); };
  var tHide = function (R) { var d = data(R, 9), i = R.ri(0, 3), r = d.sum - d.v[i]; return N(Title(d) + b('?') + '에 알맞은 수는?', d.v[i], { u: '명', vis: tb(d, i), hint: '합계에서 나머지를 모두 빼요.', exp: d.v.filter(function (_, k) { return k !== i; }).join(' + ') + ' = ' + r + ', ' + ex(d.sum, '-', r) }); };
  var tMost = function (R) { var d = data(R, 9), i = most(d, 1), o = d.n.filter(function (_, k) { return k !== i; }); return C(R, Title(d) + '가장 많은 학생이 좋아하는 것은?', [d.n[i], o[0], o[1]], { vis: tb(d), hint: '표에서 가장 큰 수를 찾아요.', exp: d.n[i] + ' → ' + d.v[i] + '명' }); };
  var tCount = function (R) { var d = data(R, 4), l = [], i = R.ri(0, 3); d.v.forEach(function (x, k) { for (var j = 0; j < x; j++) l.push(d.n[k]); }); return N('좋아하는 ' + d.t + U.jo(d.t, '을').slice(-1) + ' 말한 대로 적었어요.<br>' + R.shuffle(l).join(', ') + '<br>표를 만들 때 ' + b(d.n[i]) + ' 칸에 쓸 수는?', d.v[i], { u: '명', hint: '하나씩 표시를 하면서 세어요.', exp: d.n[i] + ' → ' + d.v[i] + '명' }); };
  var u5 = [
    S('자료를 표로', [[A.table(['과일', '사과', '귤', '배', '합계'], [['학생 수(명)', 4, 6, 2, 12]]), '조사한 것을 ' + b('표') + '로 나타내면 종류마다 몇 명인지 한눈에 알 수 있어요.'], [eq('4 + 6 + 2 = 12'), '합계는 모두 더한 수예요. 빠뜨린 것이 없는지 확인할 때 써요.']], [tCount, function (R) { var d = data(R, 9); return N(Title(d) + '합계 칸에 들어갈 수는?', d.sum, { u: '명', vis: A.table([d.t].concat(d.n), [['학생 수(명)'].concat(d.v)]), hint: '모두 더해요.', exp: d.v.join(' + ') + ' = ' + d.sum }); }], [tHide, tMost]),
    S('그래프로 나타내기', [[A.ox(['사과', '귤', '배'], [4, 6, 2]), '학생 수만큼 동그라미를 아래에서 위로 그리면 ' + b('그래프') + '가 돼요.'], [A.ox(['사과', '귤', '배'], [4, 6, 2], '×'), '동그라미 대신 다른 표시를 써도 돼요. 한 칸에 하나씩 빈칸 없이 채워요.']], [gOne, function (R) { var d = data(R), i = most(d, 1); return N(A.table([d.t].concat(d.n), [['학생 수(명)'].concat(d.v)]) + '<br>이 표를 그래프로 그리려고 해요. 세로 칸은 적어도 몇 칸이 있어야 할까요?', d.v[i], { u: '칸', hint: '가장 많은 학생 수를 나타낼 수 있어야 해요.', exp: '가장 큰 수 → ' + d.v[i] }); }], [gDiff, gSum]),
    S('표와 그래프 읽기', [[A.ox(['봄', '여름', '가을'], [5, 3, 6]), '그래프는 ' + b('가장 많은 것과 가장 적은 것') + '을 한눈에 알아보기 좋아요.'], [A.table(['계절', '봄', '여름', '가을', '합계'], [['학생 수(명)', 5, 3, 6, 14]]), '표는 종류마다 정확한 수와 합계를 알기 좋아요.']], [gOne, tMost, gDiff], [
      function (R) { var d = data(R), k = R.ri(2, 5), n = d.v.filter(function (x) { return x > k; }).length; if (!n) return null; return N(Title(d) + b(k + '명보다 많은') + ' 것은 몇 가지일까요?', n, { u: '가지', vis: A.ox(d.n, d.v), hint: U.fix(k + '명을 넘는 것만 세어요. ' + k + '명은 들어가지 않아요.'), exp: d.v.filter(function (x) { return x > k; }).join(', ') + ' → ' + n + '가지' }); },
      function (R) { return C(R, '조사한 학생 수의 ' + b('합계') + '를 가장 쉽게 알 수 있는 것은?', ['표', '그래프'], { keep: 1, hint: '합계가 적혀 있는 것을 생각해요.', exp: '표에는 합계가 있어요.' }); }, tHide]),
    S('조사해서 정리하기', [[eq('정하기 → 조사하기 → 표 → 그래프'), '무엇을 조사할지 정하고, 조사한 것을 표와 그래프로 나타내요.'], [A.squirrel('think'), '정리한 다음에는 알 수 있는 점을 말해 봐요.']], [tCount, tHide, gSum], [
      function (R) { var d = data(R, 8), a = R.ri(0, 3), c = (a + R.ri(1, 3)) % 4; if (d.v[a] <= d.v[c]) return null; return N(Title(d) + b(d.n[a]) + U.jo(d.n[a], '은').slice(-1) + ' ' + b(d.n[c]) + '보다 몇 명 더 많을까요?', d.v[a] - d.v[c], { u: '명', vis: tb(d), hint: '두 칸의 수를 찾아 빼요.', exp: ex(d.v[a], '-', d.v[c]) }); },
      function (R) { var t = R.ri(20, 28), a = R.ri(4, 8), c = R.ri(3, 7), k = t - a - c, x = Math.floor(k / 2); if (k % 2) return null; return N('학생 ' + b(t + '명') + '을 조사했더니 봄 ' + a + '명, 여름 ' + c + '명이고, 가을과 겨울을 좋아하는 학생 수가 같아요. 가을을 좋아하는 학생은 몇 명일까요?', x, { u: '명', hint: '봄과 여름을 뺀 나머지를 똑같이 둘로 나누어요.', exp: a + ' + ' + c + ' = ' + (a + c) + ', ' + ex(t, '-', a + c) + ', ' + ex(x, '+', x) }); }])
  ];
  u5.push(U.wrap('표와 그래프 마무리', u5, '표와 그래프에서 배운 것을 모두 해 봐요!'));

  /* ---------- 6. 규칙 찾기 ---------- */
  var KO = { tri: '세모', quad: '네모', circ: '동그라미', star: '별' }, SH = ['tri', 'quad', 'circ', 'star'];
  function patt(R) { var s = R.shuffle(SH), u = R.pick([[0, 1], [0, 1, 2], [0, 0, 1], [0, 1, 1], [0, 1, 0, 2]]).map(function (i) { return s[i]; }); return u; }
  function one(k) { return A.pattern([k]); }
  var pNext = function (R) { var u = patt(R), l = [], n = u.length * 2 + R.ri(1, u.length); for (var i = 0; i < n; i++) l.push(u[i % u.length]); var a = l[n - 1], o = R.shuffle(SH.filter(function (k) { return k !== a; })); l[n - 1] = '?'; return C(R, b('?') + '에 알맞은 모양은?', [one(a), one(o[0]), one(o[1])], { wide: true, vis: A.pattern(l), hint: '어떤 모양들이 되풀이되는지 묶어 봐요.', exp: '되풀이되는 부분: ' + u.map(function (k) { return KO[k]; }).join(', ') }); };
  function stairs(n) { return n * (n + 1) / 2; }
  var pBlock = function (R) { var k = R.pick(['stair', 'L', 'row']), n = R.ri(3, 4), f = { stair: stairs, L: function (x) { return 2 * x - 1; }, row: function (x) { return 2 * x - 1; } }[k]; return N('규칙에 따라 쌓았어요. ' + b(U.TH[n + 1]) + '에는 쌓기나무가 몇 개일까요?', f(n + 1), { u: '개', vis: A.grow(k, n), hint: '한 번 커질 때 몇 개씩 늘어나는지 봐요.', exp: [1, 2, 3, 4, 5].slice(0, n + 1).map(f).join(', ') }); };
  function tab(op, R, hide) { var r = R.ri(2, 6), c = R.ri(2, 6), g = function (x, y) { return op === '+' ? x + y : x * y; }, i = R.ri(0, 2), j = R.ri(0, 2); return { r: r, c: c, i: i, j: j, v: g(r + i, c + j), vis: A.table([op === '+' ? '+' : '×', c, c + 1, c + 2], [0, 1, 2].map(function (y) { return [r + y].concat([0, 1, 2].map(function (x) { return hide && y === i && x === j ? '?' : g(r + y, c + x); })); })) }; }
  var u6 = [
    S('무늬 규칙', [[A.pattern(['circ', 'tri', 'circ', 'tri', 'circ', 'tri']), '동그라미와 세모가 번갈아 나와요. ' + b('되풀이되는 부분') + '을 찾으면 다음을 알 수 있어요.'], [A.pattern(['star', 'star', 'quad', 'star', 'star', 'quad']), '별, 별, 네모가 한 묶음으로 되풀이돼요.']], [pNext, function (R) { var s = R.ri(2, 5), a = R.ri(1, 9), l = [0, 1, 2, 3, 4].map(function (i) { return a + i * s; }), k = R.ri(2, 4); return N(b('?') + '에 알맞은 수는?', l[k], { vis: A.hops(l, k), hint: '몇씩 커지는지 봐요.', exp: ex(l[k - 1], '+', s) }); }], [
      function (R) { var u = patt(R), n = R.ri(10, 16), a = u[(n - 1) % u.length], o = R.shuffle(SH.filter(function (k) { return k !== a; })); return C(R, '같은 규칙으로 계속 그릴 때 ' + b(n + '번째') + ' 모양은?', [one(a), one(o[0]), one(o[1])], { wide: true, vis: A.pattern(u.concat(u, u).slice(0, 9)), hint: '되풀이되는 묶음이 몇 개씩인지 세고, 묶음씩 건너뛰어요.', exp: u.length + '개씩 되풀이 → ' + KO[a] }); },
      function (R) { var s = R.shuffle(SH), k = R.ri(3, 6); return N('세모 1개, 네모 2개가 차례로 되풀이돼요. 이 묶음이 ' + b(k + '번') + ' 되풀이되면 네모는 모두 몇 개일까요?', 2 * k, { u: '개', vis: A.pattern(['tri', 'quad', 'quad', 'tri', 'quad', 'quad']), hint: '한 묶음에 네모가 2개예요.', exp: ex(2, '*', k) }); }]),
    S('쌓은 모양 규칙', [[A.grow('stair', 4), '계단 모양이 커질 때마다 2개, 3개, 4개가 늘어나요.'], [A.grow('row', 4), '이 모양은 커질 때마다 ' + b('2개씩') + ' 늘어나요.']], [pBlock, function (R) { var k = R.pick(['stair', 'L', 'row']), n = 4; return N(b('셋째에서 넷째로') + ' 갈 때 쌓기나무는 몇 개 늘어났을까요?', k === 'stair' ? 4 : 2, { u: '개', vis: A.grow(k, n), hint: '셋째와 넷째의 개수를 세어 빼요.', exp: k === 'stair' ? '10 − 6 = 4' : '7 − 5 = 2' }); }], [
      function (R) { var n = R.ri(5, 6); return N('계단 모양으로 쌓는 규칙이에요. ' + b(U.TH[n]) + ' 모양의 쌓기나무는 몇 개일까요?', stairs(n), { u: '개', vis: A.grow('stair', 3), hint: '1 + 2 + 3처럼 차례로 더해요.', exp: [1, 2, 3, 4, 5, 6].slice(0, n).join(' + ') + ' = ' + stairs(n) }); },
      function (R) { var a = R.ri(1, 4), s = R.ri(2, 4), n = R.ri(5, 7); return N('첫째에 ' + b(a + '개') + ', 한 번 커질 때마다 ' + b(s + '개씩') + ' 늘어나요. ' + b(U.TH[n]) + '에는 몇 개일까요?', a + s * (n - 1), { u: '개', hint: U.TH[n] + '까지는 ' + (n - 1) + '번 늘어나요.', exp: ex(s, '*', n - 1) + ', ' + ex(a, '+', s * (n - 1)) }); }]),
    S('덧셈표 규칙', [[A.table(['+', 1, 2, 3], [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]]), '덧셈표는 오른쪽으로 갈수록, 아래로 갈수록 ' + b('1씩') + ' 커져요.'], [A.table(['+', 2, 4, 6], [[1, 3, 5, 7], [3, 5, 7, 9], [5, 7, 9, 11]]), '위쪽 수가 2씩 커지면 표의 수도 2씩 커져요.']], [
      function (R) { var t = tab('+', R, 1); return N('덧셈표의 ' + b('?') + '에 알맞은 수는?', t.v, { vis: t.vis, hint: '왼쪽 수와 위쪽 수를 더해요.', exp: ex(t.r + t.i, '+', t.c + t.j) }); }], [
      function (R) { var s = R.ri(2, 3), a = R.ri(1, 4); return N('오른쪽으로 갈수록 몇씩 커질까요?', s, { u: '씩', vis: A.table(['+', a, a + s, a + 2 * s], [1, 2].map(function (y) { return [y, y + a, y + a + s, y + a + 2 * s]; })), hint: '옆에 있는 두 수를 빼 봐요.', exp: ex(1 + a + s, '-', 1 + a) }); },
      function (R) { var r = R.ri(3, 9), c = R.ri(3, 9); return N('덧셈표에서 한 칸의 수가 ' + b(r + c) + '이에요. 오른쪽으로 2칸, 아래로 1칸 가면 얼마일까요? 한 칸에 1씩 커져요.', r + c + 3, { hint: '모두 3칸을 갔어요.', exp: ex(r + c, '+', 3) }); }]),
    S('곱셈표 규칙', [[A.table(['×', 3, 4, 5], [[3, 9, 12, 15], [4, 12, 16, 20], [5, 15, 20, 25]]), '4단 줄에서는 오른쪽으로 갈수록 ' + b('4씩') + ' 커져요.'], [eq('9, 16, 25'), '비스듬히 놓인 수는 같은 수를 두 번 곱한 값이에요.']], [
      function (R) { var t = tab('*', R, 1); return N('곱셈표의 ' + b('?') + '에 알맞은 수는?', t.v, { vis: t.vis, hint: '왼쪽 수와 위쪽 수를 곱해요.', exp: ex(t.r + t.i, '*', t.c + t.j) }); },
      function (R) { var d = R.ri(3, 9); return N('곱셈표의 ' + b(d + '단') + ' 줄은 오른쪽으로 한 칸 갈 때마다 얼마씩 커질까요?', d, { u: '씩', hint: '한 묶음씩 더 많아져요.', exp: ex(d, '*', 3) + ', ' + ex(d, '*', 4) }); }], [
      function (R) { var d = R.ri(3, 9), k = R.ri(3, 7), l = [k - 1, k, k + 1].map(function (x) { return d * x; }); return N('곱셈표의 한 줄에 ' + b(l.join(', ')) + '이 이어져 있어요. 몇 단일까요?', d, { u: '단', hint: '얼마씩 커지는지 봐요.', exp: ex(l[1], '-', l[0]) }); },
      function (R) { var v = R.pick([3, 5, 7, 9]); return C(R, b(v + '단') + '의 값에 대한 설명으로 맞는 것은?', ['홀수와 짝수가 번갈아 나와요', '모두 짝수예요', '모두 홀수예요'], { hint: U.fix(v + ', ' + v * 2 + ', ' + v * 3 + '을 살펴봐요.'), exp: ex(v, '*', 1) + ', ' + ex(v, '*', 2) }); }]),
    S('생활 속 규칙', [[A.calendar(2, 28), '달력에서 아래로 한 칸 내려가면 ' + b('7씩') + ' 커져요.'], [A.table(['무대', '첫째', '둘째', '셋째'], [['가', 1, 2, 3], ['나', 6, 7, 8], ['다', 11, 12, 13]]), '의자 번호, 사물함 번호, 시계에서도 규칙을 찾을 수 있어요.']], [
      function (R) { var d = R.ri(1, 14); return N('달력에서 ' + b(d + '일') + ' 바로 아래 칸은 며칠일까요?', d + 7, { u: '일', hint: '한 줄에 7일이 있어요.', exp: ex(d, '+', 7) }); },
      function (R) { var k = R.ri(4, 8), r = R.ri(2, 4), c = R.ri(1, 4); return N('사물함이 한 줄에 ' + b(k + '개') + '씩 있고 1번부터 차례로 번호가 있어요. ' + b(U.TH[r] + ' 줄 ' + c + '번째') + ' 사물함의 번호는?', k * (r - 1) + c, { u: '번', hint: '앞줄까지 몇 개인지 먼저 세어요.', exp: ex(k, '*', r - 1) + ', ' + ex(k * (r - 1), '+', c) }); }], [
      function (R) { var s = R.pick([10, 15, 20]), h = R.ri(7, 10), k = R.ri(2, 3), t = addT(h, 0, s * k); return M('버스가 ' + b(h + '시') + '부터 ' + b(s + '분마다') + ' 출발해요. ' + b((k + 1) + '번째') + ' 버스가 출발하는 시각은?', t, ['시', '분'], { hint: '첫 버스부터 ' + k + '번 더 기다려요.', exp: Array(k + 1).join(s + ' + ').slice(0, -3) + ' = ' + s * k }); },
      function (R) { var d = R.ri(1, 7), k = R.ri(2, 4); return N('어느 달의 첫째 토요일이 ' + b(d + '일') + '이에요. ' + b(['', '', '셋째', '넷째', '다섯째'][k]) + ' 토요일은 며칠일까요?', d + 7 * k, { u: '일', hint: '7일씩 ' + k + '번 더해요.', exp: ex(7, '*', k) + ', ' + ex(d, '+', 7 * k) }); }])
  ];
  u6.push(U.wrap('규칙 찾기 마무리', u6, '규칙 찾기에서 배운 것을 모두 해 봐요!'));

  var G = window.MathGrades[2], units = [
    U.unit('네 자리 수', 2, u1, { area: 'num', note: '가게 전단지에서 네 자리 수 가격 5개를 찾아 쓰고, 큰 수부터 차례로 적어 보세요.' }),
    U.unit('곱셈구구', 2, u2, { area: 'calc', note: '2단부터 9단까지 보지 않고 소리 내어 외운 다음, 가장 어려운 단을 공책에 세 번 써 보세요.' }),
    U.unit('길이 재기 (m)', 2, u3, { area: 'meas', note: '줄자로 방문의 높이와 내 키를 재어 몇 m 몇 cm로 적고, 차를 구하는 식을 써 보세요.' }),
    U.unit('시각과 시간', 2, u4, { area: 'meas', note: '오늘 한 일 세 가지의 시작 시각과 끝난 시각을 적고, 걸린 시간을 구해 보세요.' }),
    U.unit('표와 그래프', 2, u5, { area: 'data', note: '가족이 좋아하는 음식을 조사해서 표와 그래프로 그려 보세요.' }),
    U.unit('규칙 찾기', 2, u6, { area: 'data', note: '나만의 무늬 규칙을 만들어 공책에 그리고, 어떤 규칙인지 글로 써 보세요.' })];
  units.push(U.unit('2학기 정리', 2, U.term('2학년 2학기', units), { area: 'all' }));
  G.units = G.units.filter(function (u) { return u.sem === 1; }).concat(units);
  var AR = ['num', 'meas', 'calc', 'meas', 'data', 'calc', 'all'], NT = ['수 모형을 그려 세 자리 수 3개를 나타내 보세요.', '자를 대고 삼각형과 사각형을 하나씩 반듯하게 그려 보세요.', '세로셈으로 덧셈 3개, 뺄셈 3개를 풀이까지 써 보세요.', '자로 집에 있는 물건 5개의 길이를 재어 적어 보세요.', '서랍 속 물건을 기준을 정해 나누고, 기준과 개수를 적어 보세요.', '묶어 세기 그림을 그리고 곱셈식으로 써 보세요.', ''];
  G.units.forEach(function (u, i) { if (u.sem === 1) { u.area = AR[i]; u.note = NT[i]; } });
})();
