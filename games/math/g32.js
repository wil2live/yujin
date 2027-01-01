/* 3학년 2학기 50단계(2027-01-01). 단원: 곱셈 · 나눗셈 · 원 · 분수 · 들이와 무게 · 자료의 정리 · 정리 */
(function () {
  var A = window.MathArt, U = window.MU, N = U.N, C = U.C, M = U.M, F = U.F, X = U.X, S = U.S, b = U.b, ex = U.ex, eq = U.eq, fr = U.fr, mx = U.mx, rg = U.rg, till = U.till;
  function H(a, c, o) { return U.col(a, c, o, true); }
  function R10(f) { return function (R) { var p; do { p = f(R); } while (p[0] % 10 === 0 || p[1] % 10 === 0); return p; }; }
  var YN = ['맞아요', '아니에요'];
  function tf(list, hint) { return function (R) { var l = R.pick(list); return C(R, l[0] + '.<br>맞는 말일까요?', YN, { keep: 1, ans: l[1] ? 0 : 1, hint: hint, exp: l[1] ? '맞는 말이에요.' : l[2] }); }; }

  /* ---------- 1. 곱셈 ---------- */
  var HM = '일의 자리부터 차례로 곱하고, 올린 수를 잊지 않고 더해요.';
  function t1(k) { return till(rg(112, 980, 2, 9), function (a, c) { return a % 10 && U.mcar(a, c) === k && (k || a * c < 1000); }); }
  var t2 = till(rg(123, 980, 3, 9), function (a, c) { return a % 10 && U.mcar(a, c) === 2; });
  var tens = function (R) { return [R.ri(2, 9) * 10, R.ri(2, 9) * 10]; }, tw = function (R) { var a = R.ri(12, 98); if (a % 10 === 0) a++; return [a, R.ri(2, 9) * 10]; };
  var one2 = R10(rg(3, 9, 12, 89)), two0 = R10(till(rg(12, 48, 11, 29), function (a, c) { return U.mcar(a, c % 10) + U.mcar(a, Math.floor(c / 10)) <= 1; })), two2 = R10(till(rg(24, 98, 24, 98), function (a, c) { return U.mcar(a, c % 10) + U.mcar(a, Math.floor(c / 10)) > 1; }));
  function wT(a, c, v) { return [a * (c % 10) + a * Math.floor(c / 10), v + 100, v - 10]; }
  var u1 = [
    S('(세 자리)×(한 자리) 기초', [[H(213, 3, '*'), '일의 자리, 십의 자리, 백의 자리를 차례로 3과 곱해요.'], [eq('200 × 3 = 600', '10 × 3 = 30', '3 × 3 = 9'), '213을 200과 10과 3으로 ' + b('나누어 곱한 다음') + ' 모두 더하면 639예요.']], [U.calc(t1(0), '*', HM), U.vert(t1(0), '*', HM)], [U.sMul(t1(0), '*'), U.cmp(t1(0), '*')]),
    S('올림이 한 번 있는 곱셈', [[H(126, 3, '*'), '6 곱하기 3은 18이에요. 8을 쓰고 ' + b('1을 십의 자리로 올려요') + '.'], [eq('2 × 3 = 6', '6 + 1 = 7'), '십의 자리를 곱한 값에 올린 수 1을 더해요.']], [U.calc(t1(1), '*', HM), U.vert(t1(1), '*', HM)], [U.sMul(t1(1), '*'), U.mulThen(t1(1), 20, 90), U.cmp(t1(1), '*')]),
    S('올림이 여러 번 있는 곱셈', [[H(467, 4, '*'), '올림이 여러 번 있어도 일의 자리부터 차례로 하면 돼요.'], [A.squirrel('think'), '467은 500에 가까우니까 답은 2000보다 조금 작을 거예요. ' + b('어림') + '해 보면 실수를 찾을 수 있어요.']], [U.calc(t2, '*', HM), U.vert(t2, '*', HM)], [U.sMul(t2, '*'), U.right(t2, '*', function (a, c, v) { return [v - Math.floor(a % 10 * c / 10) * 10, v + 100, v - 100]; }), U.mulThen(t2, 50, 300)]),
    S('(몇십)×(몇십)', [[eq('3 × 4 = 12', '30 × 40 = 1200'), '3 곱하기 4를 구하고 ' + b('0을 두 개') + ' 붙이면 돼요.'], [eq('24 × 3 = 72', '24 × 30 = 720'), '곱하는 수가 몇십이면, 몇을 곱한 다음 0을 하나 붙여요.']], [U.calc(tens, '*', '0을 빼고 곱한 다음, 뺀 0의 수만큼 붙여요.'), U.calc(tw, '*', '몇을 먼저 곱하고 0을 하나 붙여요.')], [U.sMul(tw, '*'), U.blank(tens, '*'), U.cmp(tw, '*')]),
    S('(한 자리)×(두 자리)', [[H(7, 24, '*'), '7 곱하기 24는 7 곱하기 20과 7 곱하기 4를 더한 것과 같아요.'], [eq('7 × 24 = 168', '24 × 7 = 168'), b('순서를 바꾸어') + ' 24 곱하기 7로 계산해도 값이 같아요.']], [U.calc(one2, '*', '순서를 바꾸어 계산해도 돼요.'), U.vert(one2, '*', '순서를 바꾸어 계산해도 돼요.')], [U.sMul(one2, '*'),
      function (R) { var p = one2(R), t = Math.floor(p[1] / 10) * 10, e = p[1] % 10; return N(b(p[0] + ' × ' + p[1]) + '은 ' + b(p[0] + ' × ' + t) + '과 ' + b(p[0] + ' × ' + e) + '의 합이에요. 얼마일까요?', p[0] * p[1], { hint: '두 곱을 각각 구해서 더해요.', exp: ex(p[0], '*', t) + ', ' + ex(p[0], '*', e) + ', ' + ex(p[0] * t, '+', p[0] * e) }); }]),
    S('(두 자리)×(두 자리)', [[H(23, 12, '*'), '먼저 23 곱하기 2, 그다음 23 곱하기 10을 구해서 ' + b('더해요') + '.'], [eq('23 × 2 = 46', '23 × 10 = 230', '46 + 230 = 276'), '두 번째 줄은 십의 자리를 곱한 것이라서 한 칸 왼쪽에서 시작해요.']], [U.calc(two0, '*', '일의 자리와 십의 자리를 나누어 곱한 다음 더해요.'), U.vert(two0, '*', '십의 자리를 곱한 줄은 한 칸 왼쪽에 써요.')], [U.sMul(two0, '*'), U.right(two0, '*', wT),
      function (R) { var p = two0(R), t = Math.floor(p[1] / 10) * 10, e = p[1] % 10; return N(b(p[0] + ' × ' + e + ' = ' + p[0] * e) + ', ' + b(p[0] + ' × ' + t + ' = ' + p[0] * t) + '이에요.<br>' + b(p[0] + ' × ' + p[1]) + '은 얼마일까요?', p[0] * p[1], { hint: '두 곱을 더해요.', exp: ex(p[0] * e, '+', p[0] * t) }); }]),
    S('올림이 많은 두 자리 곱셈', [[H(47, 36, '*'), '47 곱하기 6은 282, 47 곱하기 30은 1410이에요. 더하면 1692예요.'], [A.squirrel('think'), '약 50 곱하기 40, 2000보다 작겠지요? ' + b('어림') + '으로 답을 확인해요.']], [U.calc(two2, '*', '일의 자리와 십의 자리를 나누어 곱한 다음 더해요.'), U.vert(two2, '*', '올린 수를 작게 적어 가며 곱해요.')], [U.sMul(two2, '*'), U.right(two2, '*', wT), U.cmp(two2, '*')]),
    S('곱셈의 활용', [[eq('25 × 14 = 350', '350 + 30 = 380'), '무엇이 몇 번 되풀이되는지 찾으면 ' + b('곱셈식') + '을 세울 수 있어요.'], [A.squirrel('think'), '구하려는 것에 밑줄을 긋고, 알고 있는 수를 적어 봐요.']], [U.sMul(two2, '*'), U.mulThen(two2, 30, 200)], [
      function (R) { var a = R.ri(12, 24), c = R.ri(14, 30), e = R.ri(2, 9); return N('하루에 윗몸 일으키기를 ' + b(a + '번') + '씩 ' + b(c + '일') + ' 하고, 마지막 날에는 ' + b(e + '번') + '을 더 했어요. 모두 몇 번 했을까요?', a * c + e, { u: '번', hint: '날마다 한 횟수를 곱셈으로 구해요.', exp: ex(a, '*', c) + ', ' + ex(a * c, '+', e) }); },
      function (R) { var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (x, y) { return y - x; }), k = R.ri(3, 8); var n = +d.join(''); return N('수 카드를 한 번씩 써서 만든 가장 큰 세 자리 수와 ' + b(k) + '의 곱은?', n * k, { vis: A.cards(R.shuffle(d)), hint: '큰 숫자부터 백의 자리에 놓아요.', exp: ex(n, '*', k) }); },
      function (R) { var x = R.ri(14, 48), k = R.ri(12, 29), s = x + k; return N('어떤 수에 ' + b(k) + '를 곱해야 할 것을 잘못하여 더했더니 ' + b(s) + '가 되었어요. 바르게 계산한 값은?', x * k, { hint: '잘못한 식에서 어떤 수를 먼저 구해요.', exp: ex(s, '-', k) + ', ' + ex(x, '*', k) }); }])
  ];
  u1.push(U.wrap('곱셈 마무리', u1, '곱셈에서 배운 것을 모두 해 봐요!'));

  /* ---------- 2. 나눗셈 ---------- */
  function dv(ok, lo, hi) { return function (R) { for (;;) { var d = R.ri(2, 9), a = R.ri(lo, hi); if (Math.floor(a / d) > 9 && ok(a, d)) return [a, d]; } }; }
  var n10 = dv(function (a, d) { return a % 10 === 0 && a % d === 0; }, 20, 99), n0 = dv(function (a, d) { return a % d === 0 && a % 10 && Math.floor(a / 10) % d === 0; }, 20, 99), n1 = dv(function (a, d) { return a % d === 0 && a % 10 && Math.floor(a / 10) % d > 0; }, 20, 99),
    r1 = function (R) { var d = R.ri(3, 9), q = R.ri(2, 9), r = R.ri(1, d - 1); return [d * q + r, d]; }, r2 = dv(function (a, d) { return a % d > 0; }, 25, 99), h0 = dv(function (a, d) { return a % d === 0 && a >= d * 100; }, 200, 980), h1 = dv(function (a, d) { return a % d === 0 && a < d * 100; }, 110, 890), h2 = dv(function (a, d) { return a % d > 0; }, 130, 980);
  var HD = '높은 자리부터 차례로 나누어요.';
  function q(a, d) { return Math.floor(a / d); }
  function rx(a, d) { return a + ' ÷ ' + d + ' = ' + q(a, d) + (a % d ? ' … ' + a % d : ''); }
  function rem(f, vis) { return function (R) { var p = f(R); return M(vis ? '나눗셈을 하여 몫과 나머지를 구하세요.' : b(p[0] + ' ÷ ' + p[1]) + '의 몫과 나머지는?', [q(p[0], p[1]), p[0] % p[1]], ['몫', '나머지'], { vis: vis && U.divCol(p[0], p[1]), hint: '나머지는 나누는 수보다 늘 작아요.', exp: rx(p[0], p[1]) }); }; }
  function dvis(f) { return function (R) { var p = f(R); return N('나눗셈의 몫을 구하세요.', p[0] / p[1], { vis: U.divCol(p[0], p[1]), hint: HD, exp: ex(p[0], '/', p[1]) }); }; }
  var RW = [['사탕 @개를 한 봉지에 #개씩 담으면 몇 봉지가 되고 몇 개가 남을까요?', '봉지', '개'], ['끈 @cm를 #cm씩 자르면 몇 도막이 되고 몇 cm가 남을까요?', '도막', 'cm'], ['학생 @명이 한 줄에 #명씩 서면 몇 줄이 되고 몇 명이 남을까요?', '줄', '명']];
  function rw(f) { return function (R) { var p = f(R), s = R.pick(RW); return M(s[0].replace(/@(\S*?)(를|이)/, function (_, u, j) { return b(p[0] + u) + j; }).replace(/#(cm|개|명)/, function (_, u) { return b(p[1] + u); }), [q(p[0], p[1]), p[0] % p[1]], [s[1], s[2]], { hint: '몫과 나머지를 구해요.', exp: rx(p[0], p[1]) }); }; }
  function need(f) { return function (R) { var p = f(R), v = q(p[0], p[1]) + 1; return N('귤 ' + b(p[0] + '개') + '를 한 상자에 ' + b(p[1] + '개') + '까지 담을 수 있어요. 모두 담으려면 상자는 적어도 몇 개 필요할까요?', v, { u: '개', hint: '남은 귤을 담을 상자도 하나 더 있어야 해요.', exp: rx(p[0], p[1]) + ', ' + ex(v - 1, '+', 1) }); }; }
  var u2 = [
    S('(몇십)÷(몇)', [[A.blocks(0, 6, 0), '십 모형 6개를 3묶음으로 나누면 한 묶음에 2개, 그래서 60 나누기 3은 ' + b('20') + '이에요.'], [U.divCol(70, 5, true), '70 나누기 5는 십의 자리에서 1, 남은 20을 5로 나누어 4. 몫은 14예요.']], [U.calc(n10, '/', '십의 자리부터 나누어요.'), dvis(n10)], [U.sDiv(n10, '/'), U.blank(n10, '/')]),
    S('내림이 없는 나눗셈', [[U.divCol(69, 3, true), '십의 자리 6을 3으로 나누면 2, 일의 자리 9를 3으로 나누면 3이에요.'], [eq('60 ÷ 3 = 20', '9 ÷ 3 = 3', '69 ÷ 3 = 23'), b('십의 자리부터') + ' 차례로 나누면 돼요.']], [U.calc(n0, '/', HD), dvis(n0)], [U.sDiv(n0, '/'), U.cmp(n0, '/')]),
    S('내림이 있는 나눗셈', [[U.divCol(52, 4, true), '5를 4로 나누면 1이 남아요. 남은 1은 10이니까 ' + b('2와 합쳐 12') + '를 다시 나누어요.'], [eq('40 ÷ 4 = 10', '12 ÷ 4 = 3', '52 ÷ 4 = 13'), '52를 40과 12로 나누어 생각해도 돼요.']], [U.calc(n1, '/', HD), dvis(n1)], [U.sDiv(n1, '/'), U.blank(n1, '/'), U.cmp(n1, '/')]),
    S('나머지 알아보기', [[A.items('acorn', 17, 5), '17개를 5개씩 묶으면 3묶음이 되고 2개가 남아요.'], [eq('17 ÷ 5 = 3 … 2'), '남은 2를 ' + b('나머지') + '라고 해요. 나머지가 0이면 나누어떨어진다고 해요.']], [rem(r1), function (R) { var d = R.ri(3, 9); return N('어떤 수를 ' + b(d) + '로 나눌 때 나올 수 있는 나머지 가운데 가장 큰 수는?', d - 1, { hint: '나머지는 나누는 수보다 작아야 해요.', exp: ex(d, '-', 1) }); }], [
      rw(r1), function (R) { var d = R.ri(3, 9), o = [], k = R.ri(3, 9) * d; while (o.length < 2) { var x = R.ri(20, 80); if (x % d && o.indexOf(x) < 0) o.push(x); } return C(R, b(d) + '로 나누어떨어지는 수를 고르세요.', [k, o[0], o[1]], { hint: d + '단 곱셈구구에 나오는 수를 찾아요.', exp: ex(k, '/', d) }); }]),
    S('나머지가 있는 두 자리 나눗셈', [[U.divCol(47, 3, true), '십의 자리부터 나누고 마지막에 남은 수가 나머지예요.'], [eq('47 ÷ 3 = 15 … 2'), '몫은 15, 나머지는 2예요. 나머지 2는 나누는 수 3보다 ' + b('작아요') + '.']], [rem(r2), rem(r2, 1)], [rw(r2), need(r2)]),
    S('(세 자리)÷(한 자리)', [[U.divCol(645, 3, true), '백의 자리, 십의 자리, 일의 자리 순서로 나누어요.'], [U.divCol(256, 4, true), '백의 자리 2는 4로 나눌 수 없어요. 그러면 ' + b('25부터') + ' 나누어요.']], [dvis(h0), dvis(h1)], [U.sDiv(h1, '/'), U.cmp(h1, '/'), U.blank(h0, '/')]),
    S('나머지가 있는 세 자리 나눗셈', [[U.divCol(437, 5, true), '43을 5로 나누면 8, 37을 5로 나누면 7이고 2가 남아요.'], [eq('437 ÷ 5 = 87 … 2'), '자리가 많아져도 ' + b('나누고, 곱하고, 빼고, 내려쓰기') + '를 되풀이하면 돼요.']], [rem(h2), rem(h2, 1)], [rw(h2), need(h2)]),
    S('맞게 계산했는지 확인', [[eq('17 ÷ 5 = 3 … 2', '5 × 3 = 15', '15 + 2 = 17'), '나누는 수와 몫을 곱하고 ' + b('나머지를 더하면') + ' 처음 수가 나와야 해요.'], [A.squirrel('happy'), '이렇게 확인하면 틀린 나눗셈을 스스로 찾을 수 있어요.']], [
      function (R) { var p = r2(R), k = q(p[0], p[1]); return N(b('□ ÷ ' + p[1] + ' = ' + k + ' … ' + p[0] % p[1]) + '<br>□ 안에 알맞은 수는?', p[0], { hint: '나누는 수와 몫을 곱하고 나머지를 더해요.', exp: ex(p[1], '*', k) + ', ' + ex(p[1] * k, '+', p[0] % p[1]) }); },
      function (R) { var p = r2(R), k = q(p[0], p[1]), r = p[0] % p[1]; if (k === p[1]) return null; return C(R, b(rx(p[0], p[1])) + '가 맞는지 확인하는 식은?', [p[1] + ' × ' + k + ' + ' + r, p[1] + ' × ' + r + ' + ' + k, p[1] + ' × ' + k + ' − ' + r], { hint: '나누는 수와 몫을 곱한 다음 나머지를 더해요.', exp: ex(p[1], '*', k) + ', ' + ex(p[1] * k, '+', r) }); }], [
      function (R) { var d = R.ri(4, 9), k = R.ri(11, 19), r = R.ri(1, d - 1), e = R.ri(2, 3); var n = d * k + r; return M('어떤 수를 ' + b(d) + '로 나누었더니 몫이 ' + b(k) + ', 나머지가 ' + b(r) + '이었어요. 어떤 수를 ' + b(e) + '로 나눈 몫과 나머지는?', [q(n, e), n % e], ['몫', '나머지'], { hint: '어떤 수를 먼저 구해요.', exp: ex(d, '*', k) + ', ' + ex(d * k, '+', r) + ', ' + rx(n, e) + (n % e ? '' : ' → 나머지 0') }); },
      function (R) { var d = R.ri(4, 8), k = R.ri(12, 20), m = d * k - R.ri(1, d - 1); return N('구슬 ' + b(m + '개') + '를 ' + b(d + '명') + '이 남김없이 똑같이 나누려면 적어도 몇 개가 더 있어야 할까요?', d * k - m, { u: '개', hint: '나머지가 나누는 수가 되려면 몇 개가 모자라는지 봐요.', exp: rx(m, d) + ', ' + ex(d, '-', m % d) }); }]),
    S('나눗셈의 활용', [[eq('84 ÷ 6 = 14'), '몇 개씩인지, 몇 묶음인지, ' + b('남는 것을 어떻게 할지') + ' 생각해요.'], [A.squirrel('think'), '남은 사람도 모두 타야 한다면 몫에 1을 더해요.']], [U.sDiv(h1, '/'), rw(h2)], [need(h2),
      function (R) { var d = R.ri(3, 8), k = R.ri(12, 25); return N('길이가 ' + b(d * k + 'm') + '인 길 한쪽에 처음부터 끝까지 ' + b(d + 'm') + ' 간격으로 가로등을 세워요. 가로등은 몇 개 필요할까요?', k + 1, { u: '개', hint: '간격의 수보다 하나 더 많아요.', exp: ex(d * k, '/', d) + ', ' + ex(k, '+', 1) }); },
      function (R) { var d = R.ri(3, 6), k = R.ri(12, 20), m = R.ri(2, 4), t = d * k; if (t % m) return null; return N('연필이 한 묶음에 ' + b(t / m + '자루') + '씩 ' + b(m + '묶음') + ' 있어요. ' + b(d + '명') + '이 똑같이 나누면 한 명이 몇 자루씩 가질까요?', k, { u: '자루', hint: '연필이 모두 몇 자루인지 먼저 구해요.', exp: ex(t / m, '*', m) + ', ' + ex(t, '/', d) }); }])
  ];
  u2.push(U.wrap('나눗셈 마무리', u2, '나눗셈에서 배운 것을 모두 해 봐요!'));

  /* ---------- 3. 원 ---------- */
  var toD = function (R) { var r = R.ri(3, 25); return N('반지름이 ' + b(r + 'cm') + '인 원의 지름은 몇 cm일까요?', 2 * r, { u: 'cm', vis: A.circle('r', r + 'cm'), hint: '지름은 반지름의 2배예요.', exp: ex(r, '*', 2) }); };
  var toR = function (R) { var r = R.ri(3, 25); return N('지름이 ' + b(2 * r + 'cm') + '인 원의 반지름은 몇 cm일까요?', r, { u: 'cm', vis: A.circle('d', 2 * r + 'cm'), hint: '반지름은 지름의 반이에요.', exp: ex(2 * r, '/', 2) }); };
  var u3 = [
    S('원의 중심과 반지름', [[A.circle('r', '반지름'), '원의 한가운데 점을 ' + b('원의 중심') + ', 중심과 원 위의 한 점을 이은 선분을 반지름이라고 해요.'], [A.circle('r', '5cm'), '한 원에서 반지름은 끝없이 많이 그을 수 있고, 길이는 ' + b('모두 같아요') + '.']], [
      function (R) { var k = R.ri(0, 1); return C(R, '노란 선분의 이름은?', ['반지름', '지름', '원의 중심'], { ans: k, vis: A.circle(k ? 'd' : 'r', ''), hint: '중심에서 끝나는지, 중심을 지나 끝까지 가는지 봐요.', exp: k ? '중심을 지나 원 위의 두 점을 이었어요 → 지름' : '중심과 원 위의 한 점을 이었어요 → 반지름' }); },
      function (R) { var r = R.ri(3, 15); return N('한 반지름이 ' + b(r + 'cm') + '인 원이 있어요. 같은 원에 그은 다른 반지름의 길이는?', r, { u: 'cm', hint: '한 원에서 반지름의 길이는 모두 같아요.', exp: '모두 같아요 → ' + r + 'cm' }); }], [
      tf([['한 원에 반지름은 1개만 그을 수 있어요', 0, '반지름은 끝없이 많이 그을 수 있어요.'], ['한 원의 중심은 1개예요', 1], ['한 원에서 반지름의 길이는 모두 같아요', 1], ['원의 중심은 여러 개 있을 수 있어요', 0, '한 원의 중심은 1개예요.']], '원을 머릿속으로 그려 봐요.'),
      function (R) { var r = R.ri(3, 9), k = R.ri(2, 4); return N('띠 종이로 반지름이 ' + b(r + 'cm') + '인 원을 그리고, 반지름을 ' + b(k + 'cm') + ' 늘여 더 큰 원을 그렸어요. 큰 원의 반지름은?', r + k, { u: 'cm', hint: '늘인 만큼 더해요.', exp: ex(r, '+', k) }); }]),
    S('원의 지름', [[A.circle('d', '지름'), '원의 중심을 지나 원 위의 두 점을 이은 선분을 ' + b('지름') + '이라고 해요.'], [eq('지름 = 반지름 × 2', '반지름 = 지름 ÷ 2'), '지름은 원 안에 그을 수 있는 선분 가운데 가장 길어요.']], [toD, toR], [
      function (R) { var r = R.ri(5, 15), d = 2 * r - R.pick([2, 4]); return C(R, '더 큰 원을 고르세요.', ['반지름이 ' + r + 'cm인 원', '지름이 ' + d + 'cm인 원'], { hint: '둘 다 지름으로 바꾸어 견주어요.', exp: ex(r, '*', 2) + ', ' + 2 * r + ' &gt; ' + d }); },
      tf([['지름은 반지름의 2배예요', 1], ['지름은 원의 중심을 지나요', 1], ['지름은 원을 똑같이 둘로 나누어요', 1], ['반지름은 지름의 2배예요', 0, '지름이 반지름의 2배예요.'], ['원 위의 두 점을 이으면 모두 지름이에요', 0, '원의 중심을 지나야 지름이에요.']], '원을 접었을 때를 떠올려 봐요.')]),
    S('컴퍼스로 원 그리기', [[A.circle('r', '3cm'), '컴퍼스를 반지름만큼 벌리고, 침을 중심에 꽂아 한 바퀴 돌리면 원이 돼요.'], [eq('컴퍼스를 벌린 길이 = 반지름'), '지름이 6센티미터인 원을 그리려면 컴퍼스를 ' + b('3센티미터') + '만큼 벌려요.']], [
      function (R) { var r = R.ri(2, 12); return N('컴퍼스를 ' + b(r + 'cm') + ' 벌려 원을 그렸어요. 이 원의 지름은?', 2 * r, { u: 'cm', hint: '벌린 길이가 반지름이에요.', exp: ex(r, '*', 2) }); },
      function (R) { var r = R.ri(2, 12); return N('지름이 ' + b(2 * r + 'cm') + '인 원을 그리려면 컴퍼스를 몇 cm 벌려야 할까요?', r, { u: 'cm', hint: '반지름만큼 벌려요.', exp: ex(2 * r, '/', 2) }); }], [
      function (R) { return C(R, '컴퍼스로 원을 그리는 차례에서 가장 먼저 할 일은?', ['원의 중심이 되는 점을 정하기', '컴퍼스를 돌려 원 그리기', '그린 원을 색칠하기'], { hint: '어디를 중심으로 그릴지 정해야 해요.', exp: '중심 정하기 → 반지름만큼 벌리기 → 돌려서 그리기' }); },
      function (R) { var r = R.ri(3, 9), s = 2 * r + R.ri(0, 1) * 2; return N('한 변이 ' + b(2 * r + 'cm') + '인 정사각형 안에 꼭 맞는 가장 큰 원을 그리려고 해요. 컴퍼스를 몇 cm 벌려야 할까요?', r, { u: 'cm', hint: '원의 지름이 정사각형의 한 변과 같아요.', exp: ex(2 * r, '/', 2) }); }]),
    S('원을 이용한 모양', [[A.circles(3, 0, '지름 3개'), '크기가 같은 원을 맞닿게 놓으면 전체 길이는 ' + b('지름의 몇 배') + '인지로 구해요.'], [A.circles(3, 1, '반지름 4개'), '서로 중심을 지나게 겹치면 반지름이 몇 개 들어 있는지 세어요.']], [
      function (R) { var n = R.ri(2, 4), r = R.ri(2, 8); return N('반지름이 ' + b(r + 'cm') + '인 원을 맞닿게 놓았어요. 노란 선의 길이는?', 2 * r * n, { u: 'cm', vis: A.circles(n, 0, '?'), hint: '지름이 몇 개 있는지 세어요.', exp: ex(r, '*', 2) + ', ' + ex(2 * r, '*', n) }); },
      function (R) { var n = R.ri(2, 5), r = R.ri(2, 9); return N('반지름이 ' + b(r + 'cm') + '인 원을 서로 중심을 지나게 겹쳤어요. 노란 선의 길이는?', r * (n + 1), { u: 'cm', vis: A.circles(n, 1, '?'), hint: '노란 선에 반지름이 몇 개 있는지 세어요.', exp: ex(r, '*', n + 1) }); }], [
      function (R) { var n = R.ri(2, 4), r = R.ri(2, 8); return N('크기가 같은 원 ' + b(n + '개') + '를 맞닿게 놓았더니 노란 선의 길이가 ' + b(2 * r * n + 'cm') + '예요. 원의 반지름은?', r, { u: 'cm', vis: A.circles(n, 0, 2 * r * n + 'cm'), hint: '먼저 지름을 구하고, 지름의 반을 구해요.', exp: ex(2 * r * n, '/', n) + ', ' + ex(2 * r, '/', 2) }); },
      function (R) { var r = R.ri(3, 9); return N('지름이 ' + b(2 * r + 'cm') + '인 원 세 개를 서로 맞닿게 놓고 세 중심을 이어 삼각형을 만들었어요. 삼각형의 세 변의 길이의 합은?', 6 * r, { u: 'cm', hint: '한 변의 길이는 반지름 2개, 곧 지름과 같아요.', exp: ex(2 * r, '*', 3) }); }]),
    S('원의 활용', [[A.circle('r', '4cm'), '반지름과 지름 가운데 ' + b('무엇을 알려 주었는지') + ' 먼저 확인해요.'], [A.squirrel('think'), '그림을 직접 그려 보면 훨씬 쉬워져요.']], [toD, toR], [
      function (R) { var a = R.ri(3, 9), c = a + R.ri(2, 6); return N('큰 원의 지름은 ' + b(2 * c + 'cm') + ', 작은 원의 반지름은 ' + b(a + 'cm') + '예요. 두 원의 반지름의 차는?', c - a, { u: 'cm', hint: '큰 원의 반지름을 먼저 구해요.', exp: ex(2 * c, '/', 2) + ', ' + ex(c, '-', a) }); },
      function (R) { var r = R.ri(2, 6), w = R.ri(2, 5); return N('가로가 ' + b(2 * r * w + 'cm') + ', 세로가 ' + b(2 * r + 'cm') + '인 직사각형 안에 반지름이 ' + b(r + 'cm') + '인 원을 겹치지 않게 한 줄로 몇 개 그릴 수 있을까요?', w, { u: '개', hint: '가로에 지름이 몇 번 들어가는지 생각해요.', exp: ex(r, '*', 2) + ', ' + ex(2 * r * w, '/', 2 * r) }); },
      function (R) { var a = R.ri(4, 9), c = R.ri(4, 9); if (a === c) return null; return N('반지름이 ' + b(a + 'cm') + '인 원과 ' + b(c + 'cm') + '인 원이 맞닿아 있어요. 두 원의 중심 사이의 거리는?', a + c, { u: 'cm', hint: '중심에서 맞닿은 점까지의 거리가 반지름이에요.', exp: ex(a, '+', c) }); }])
  ];
  u3.push(U.wrap('원 마무리', u3, '원에서 배운 것을 모두 해 봐요!'));

  /* ---------- 4. 분수 ---------- */
  function part(R) { var d = R.ri(2, 8), g = R.ri(2, 6), n = R.ri(1, d - 1); return { d: d, g: g, n: n, t: d * g }; }
  function imp(R) { var d = R.ri(3, 9), w = R.ri(1, 4), n = R.ri(1, d - 1); return { d: d, w: w, n: n, i: w * d + n }; }
  function toImp(p) { return p.w + ' × ' + p.d + ' + ' + p.n + ' = ' + p.i; }
  var u4 = [
    S('분수로 나타내기', [[A.items('apple', 12, 3), '12개를 3개씩 묶으면 4묶음이에요. 3개는 4묶음 가운데 1묶음, ' + b('4분의 1') + '이에요.'], [eq('9 → 4묶음 가운데 3묶음'), '9개는 12개의 4분의 3이에요.']], [
      function (R) { var p = part(R); return F(b(p.t) + '를 ' + b(p.g) + '씩 묶으면 ' + b(p.n * p.g) + '는 전체의 얼마일까요?', p.n, p.d, { vis: A.items('marble', p.t, 0, 12), hint: '전체가 몇 묶음인지, ' + p.n * p.g + '이 몇 묶음인지 세어요.', exp: ex(p.t, '/', p.g) + ', ' + ex(p.n * p.g, '/', p.g) }); },
      function (R) { var p = part(R); return N(b(p.t) + '를 ' + b(p.g) + '씩 묶으면 모두 몇 묶음일까요?', p.d, { u: '묶음', hint: '나눗셈으로 구해요.', exp: ex(p.t, '/', p.g) }); }], [
      function (R) { var p = part(R); return F('색종이 ' + b(p.t + '장') + '을 한 봉투에 ' + b(p.g + '장') + '씩 나누어 담았어요. 그중 ' + b(p.n + '봉투') + '를 썼다면 쓴 색종이는 전체의 얼마일까요?', p.n, p.d, { hint: '봉투가 모두 몇 개인지 먼저 구해요.', exp: ex(p.t, '/', p.g) + ', 전체 ' + p.d + '봉투 가운데 ' + p.n + '봉투' }); }]),
    S('전체의 분수만큼은', [[A.items('star', 12, 4), '12의 3분의 1은 12를 똑같이 3묶음으로 나눈 것 가운데 1묶음, 4예요.'], [eq('12 ÷ 3 = 4', '4 × 2 = 8'), '12의 3분의 2는 한 묶음 4가 2번이니까 ' + b('8') + '이에요.']], [
      function (R) { var p = part(R); return N(b(p.t) + '의 ' + b(fr(1, p.d)) + '은 얼마일까요?', p.g, { hint: p.d + '묶음으로 똑같이 나누어요.', exp: ex(p.t, '/', p.d) }); },
      function (R) { var p = part(R); if (p.n < 2) return null; return N(b(p.t) + '의 ' + b(fr(p.n, p.d)) + U.jo(String(p.n), '은').slice(1) + ' 얼마일까요?', p.n * p.g, { hint: '먼저 1묶음이 얼마인지 구하고, 묶음 수를 곱해요.', exp: ex(p.t, '/', p.d) + ', ' + ex(p.g, '*', p.n) }); }], [
      function (R) { var p = part(R); return N('사탕 ' + b(p.t + '개') + '의 ' + b(fr(p.n, p.d)) + '을 먹었어요. 남은 사탕은 몇 개일까요?'.replace('을 먹', U.jo(String(p.n), '을').slice(1) + ' 먹'), p.t - p.n * p.g, { u: '개', hint: '먹은 사탕의 수를 먼저 구해요.', exp: ex(p.t, '/', p.d) + ', ' + ex(p.g, '*', p.n) + ', ' + ex(p.t, '-', p.n * p.g) }); },
      function (R) { var d = R.pick([2, 3, 4, 5, 6]), n = R.ri(1, d - 1); return N(b('1시간') + '의 ' + b(fr(n, d)) + U.jo(String(n), '은').slice(1) + ' 몇 분일까요?', 60 / d * n, { u: '분', hint: '1시간은 60분이에요.', exp: ex(60, '/', d) + ', ' + ex(60 / d, '*', n) }); },
      function (R) { var p = part(R); return N('어떤 수의 ' + b(fr(1, p.d)) + '이 ' + b(p.g) + '예요. 어떤 수는 얼마일까요?', p.t, { hint: '1묶음이 ' + p.g + '인 묶음이 ' + p.d + '개 있어요.', exp: ex(p.g, '*', p.d) }); }]),
    S('진분수와 가분수', [[A.fbar([[4, 3]]), '4분의 3처럼 분자가 분모보다 작은 분수를 ' + b('진분수') + '라고 해요.'], [A.fbar([[4, 4], [4, 1]]), '4분의 5처럼 분자가 분모와 같거나 더 큰 분수는 ' + b('가분수') + '예요.']], [
      function (R) { var d = R.ri(3, 9), t = R.rnd() < .5, a = R.ri(1, d - 1), c = d + R.ri(0, 5), e = d + R.ri(1, 6), g = R.ri(1, d - 1), d2 = R.ri(3, 9); if (d2 === d) return null; return C(R, b(t ? '진분수' : '가분수') + '를 고르세요.', t ? [fr(a, d), fr(c, d), fr(d2 + 1, d2)] : [fr(c, d), fr(a, d), fr(1, d2)], { hint: '분자와 분모를 견주어요.', exp: t ? '분자가 분모보다 작아요 → 진분수' : '분자가 분모와 같거나 커요 → 가분수' }); },
      function (R) { var d = R.ri(3, 8), k = d + R.ri(1, d - 1); return F('색칠한 부분을 가분수로 나타내세요. 한 막대가 1이에요.', k, d, { vis: A.fbar([[d, d], [d, k - d]]), hint: '한 칸은 ' + d + '분의 1이에요. 색칠한 칸을 모두 세어요.', exp: ex(d, '+', k - d) + ', 분모 ' + d }); }], [
      function (R) { var d = R.ri(3, 9); return N('분모가 ' + b(d) + '인 진분수는 모두 몇 개일까요?', d - 1, { u: '개', hint: '분자는 1부터 분모보다 작은 수까지예요.', exp: ex(d, '-', 1) }); },
      function (R) { var d = R.ri(4, 9); return N(b(fr('□', d)) + '가 가분수일 때 □ 안에 들어갈 수 있는 가장 작은 수는?', d, { hint: '분자가 분모와 같아도 가분수예요.', exp: '분자가 분모와 같을 때 → ' + d }); }]),
    S('대분수', [[A.fbar([[3, 3], [3, 2]]), '1과 3분의 2를 합친 수를 ' + b('1과 3분의 2') + '라고 읽어요. 이런 분수를 대분수라고 해요.'], [eq(mx(2, 1, 4) + ' = 2 + ' + fr(1, 4)), '대분수는 ' + b('자연수와 진분수') + '로 이루어져 있어요.']], [
      function (R) { var p = imp(R); p.w = Math.min(p.w, 3); var l = []; for (var i = 0; i < p.w; i++) l.push([p.d, p.d]); l.push([p.d, p.n]); return X('색칠한 부분을 대분수로 나타내세요. 한 막대가 1이에요.', p.w, p.n, p.d, { vis: A.fbar(l, 170), hint: '꽉 찬 막대의 수가 자연수예요.', exp: '꽉 찬 막대 ' + p.w + '개, 남은 것 ' + p.d + '칸 가운데 ' + p.n + '칸' }); },
      function (R) { var p = imp(R); return C(R, b('대분수') + '를 고르세요.', [mx(p.w, p.n, p.d), fr(p.i, p.d), fr(p.n, p.d)], { hint: '자연수와 진분수가 함께 있는 것을 찾아요.', exp: '자연수와 진분수로 이루어진 분수 → 대분수' }); }], [
      function (R) { var p = imp(R), a = p.w + R.ri(1, 3); return N(b(mx(p.w, p.n, p.d)) + '보다 크고 ' + b(mx(a, p.n, p.d)) + '보다 작은 자연수는 모두 몇 개일까요?', a - p.w, { u: '개', hint: '두 수 사이에 있는 자연수를 차례로 써 봐요.', exp: (p.w + 1) + '부터 ' + a + '까지 → ' + (a - p.w) + '개' }); },
      function (R) { var d = R.ri(3, 7), w = R.ri(2, 9); return N('자연수 부분이 ' + b(w) + '이고 분모가 ' + b(d) + '인 대분수는 모두 몇 개일까요?', d - 1, { u: '개', hint: '분수 부분은 진분수여야 해요.', exp: ex(d, '-', 1) }); }]),
    S('가분수와 대분수 바꾸기', [[eq(mx(2, 1, 3) + ' = ' + fr(7, 3), '2 × 3 + 1 = 7'), '대분수를 가분수로 바꿀 때는 자연수와 분모를 곱하고 ' + b('분자를 더해요') + '.'], [eq(fr(11, 4) + ' = ' + mx(2, 3, 4), '11 ÷ 4 = 2 … 3'), '가분수를 대분수로 바꿀 때는 나눗셈을 해요. 몫이 자연수, 나머지가 분자가 돼요.']], [
      function (R) { var p = imp(R); return F(b(mx(p.w, p.n, p.d)) + '을 가분수로 나타내세요.'.replace('을', U.jo(String(p.n), '을').slice(1)), p.i, p.d, { hint: '자연수와 분모를 곱하고 분자를 더해요.', exp: toImp(p) + ', 분모 ' + p.d }); },
      function (R) { var p = imp(R); return X(b(fr(p.i, p.d)) + '을 대분수로 나타내세요.'.replace('을', U.jo(String(p.i), '을').slice(String(p.i).length)), p.w, p.n, p.d, { hint: '분자를 분모로 나누어요. 몫이 자연수가 돼요.', exp: p.i + ' ÷ ' + p.d + ' = ' + p.w + ' … ' + p.n }); }], [
      function (R) { var p = imp(R); return N(b(mx(p.w, p.n, p.d)) + U.jo(String(p.n), '은').slice(1) + ' ' + b(fr(1, p.d)) + '이 몇 개인 수일까요?', p.i, { u: '개', hint: '가분수로 바꾸면 분자가 알려 줘요.', exp: toImp(p) }); },
      function (R) { var d = R.ri(3, 8), w = R.ri(2, 5); return N(b(fr('□', d) + ' = ' + w) + '<br>□ 안에 알맞은 수는?', d * w, { hint: '1은 분자와 분모가 같은 분수예요.', exp: ex(d, '*', w) }); }]),
    S('분수의 크기 비교', [[eq(fr(9, 5) + ' > ' + fr(7, 5)), '분모가 같은 가분수는 분자를 견주어요.'], [eq(mx(2, 1, 5) + ' > ' + mx(1, 4, 5)), '대분수는 ' + b('자연수 부분부터') + ' 견주어요. 가분수와 대분수는 같은 모양으로 바꾸어 견주어요.']], [
      function (R) { var p = imp(R), c = { w: R.ri(1, 4), n: R.ri(1, p.d - 1) }, x = p.i, y = c.w * p.d + c.n; if (x === y) return null; return C(R, b(mx(p.w, p.n, p.d) + ' ○ ' + mx(c.w, c.n, p.d)) + '<br>○ 안에 알맞은 것은?', ['&gt;', '&lt;'], { keep: 1, ans: x > y ? 0 : 1, hint: '자연수 부분을 먼저 견주어요.', exp: '가분수로 바꾸면 분자는 ' + x + (x > y ? ' &gt; ' : ' &lt; ') + y }); },
      function (R) { var p = imp(R), y = p.i + R.pick([-3, -2, -1, 1, 2, 3]); if (y <= p.d) return null; return C(R, b(mx(p.w, p.n, p.d) + ' ○ ' + fr(y, p.d)) + '<br>○ 안에 알맞은 것은?', ['&gt;', '&lt;'], { keep: 1, ans: p.i > y ? 0 : 1, hint: '대분수를 가분수로 바꾸어 견주어요.', exp: toImp(p) + ', ' + p.i + (p.i > y ? ' &gt; ' : ' &lt; ') + y }); }], [
      function (R) { var d = R.ri(4, 8), w = R.ri(1, 3), n = R.ri(1, d - 1), k = w * d + n, l = [k + R.ri(1, 3), k, k - R.ri(1, 2)]; if (l[2] <= d) return null; return C(R, '가장 큰 분수를 고르세요.', [fr(l[0], d), mx(w, n, d), fr(l[2], d)], { hint: '모두 가분수로 바꾸어 견주어요.', exp: '분자를 견주면 ' + l.join(' &gt; ') }); },
      function (R) { var d = R.ri(5, 9), w = R.ri(1, 3), n = R.ri(2, d - 1), a = w * d + R.ri(0, 1), cnt = w * d + n - a - 1; if (cnt < 1) return null; return N(b(fr(a, d) + ' &lt; ' + fr('□', d) + ' &lt; ' + mx(w, n, d)) + '<br>□ 안에 들어갈 수 있는 자연수는 모두 몇 개일까요?', cnt, { u: '개', hint: '대분수를 가분수로 바꾸고 분자끼리 견주어요.', exp: w + ' × ' + d + ' + ' + n + ' = ' + (w * d + n) + ', ' + (w * d + n) + ' − ' + a + ' − 1 = ' + cnt }); }]),
    S('분수의 활용', [[eq('20 ÷ 5 = 4', '4 × 3 = 12'), '전체를 분모만큼 나누고, 분자만큼 모으면 돼요.'], [A.squirrel('think'), '남은 것을 묻는지, 쓴 것을 묻는지 ' + b('끝까지 읽어요') + '.']], [
      function (R) { var p = part(R); return N('길이가 ' + b(p.t + 'cm') + '인 리본의 ' + b(fr(p.n, p.d)) + '만큼을 잘랐어요. 자른 길이는?', p.n * p.g, { u: 'cm', hint: p.d + '묶음으로 나눈 1묶음을 먼저 구해요.', exp: ex(p.t, '/', p.d) + ', ' + ex(p.g, '*', p.n) }); },
      function (R) { var p = imp(R); return X('컵에 물을 ' + b(fr(1, p.d)) + '컵씩 ' + b(p.i + '번') + ' 부었어요. 부은 물은 모두 몇 컵일까요? 대분수로 쓰세요.', p.w, p.n, p.d, { hint: '먼저 가분수로 나타낸 다음 바꾸어요.', exp: p.i + ' ÷ ' + p.d + ' = ' + p.w + ' … ' + p.n + ', 분모 ' + p.d }); }], [
      function (R) { var d = R.ri(3, 5), e = R.ri(2, 4), g = R.ri(1, 3), t = d * e * g; if (d === e) return null; var x = t / d, y = t / e; return N('구슬 ' + b(t + '개') + '가 있어요. 민지가 ' + b(fr(1, d)) + ', 준우가 ' + b(fr(1, e)) + '을 가졌어요. 두 사람이 가진 구슬은 모두 몇 개일까요?', x + y, { u: '개', hint: '두 사람이 가진 수를 따로 구해요.', exp: ex(t, '/', d) + ', ' + ex(t, '/', e) + ', ' + ex(x, '+', y) }); },
      function (R) { var d = R.ri(3, 6), g = R.ri(2, 6) * 10, n = R.ri(2, d - 1); return N('책의 ' + b(fr(n, d)) + '만큼 읽었더니 ' + b(n * g + '쪽') + '을 읽은 것이에요. 책은 모두 몇 쪽일까요?', d * g, { u: '쪽', hint: '분자만큼이 ' + n * g + '쪽이에요. 1묶음을 먼저 구해요.', exp: ex(n * g, '/', n) + ', ' + ex(g, '*', d) }); }])
  ];
  u4.push(U.wrap('분수 마무리', u4, '분수에서 배운 것을 모두 해 봐요!'));

  /* ---------- 5. 들이와 무게 ---------- */
  function pr(v) { return [Math.floor(v / 1000), v % 1000]; }
  function L2(v, a, c) { var p = pr(v); return (p[0] ? p[0] + a : '') + (p[0] && p[1] ? ' ' : '') + (p[1] || !p[0] ? p[1] + c : ''); }
  function add2(a, c, up) { return function (R) { var x, y; do { x = R.ri(11, 55) * 100 + R.pick([0, 50]); y = R.ri(11, 39) * 100; } while (up !== (x % 1000 + y % 1000 >= 1000) || x % 1000 === 0 || y % 1000 === 0); return M(b(L2(x, a, c) + ' + ' + L2(y, a, c)), pr(x + y), [a, c], { hint: a + '는 ' + a + '끼리, ' + c + '는 ' + c + '끼리 더해요.' + (up ? ' 1000' + c + '는 1' + a + '로 올려요.' : ''), exp: x % 1000 + ' + ' + y % 1000 + ' = ' + (x % 1000 + y % 1000) + ' → ' + L2(x + y, a, c) }); }; }
  function sub2(a, c, dn) { return function (R) { var x, y; do { x = R.ri(41, 95) * 100; y = R.ri(11, 38) * 100; } while (dn !== (x % 1000 < y % 1000) || x % 1000 === 0 || y % 1000 === 0); return M(b(L2(x, a, c) + ' − ' + L2(y, a, c)), pr(x - y), [a, c], { hint: a + '는 ' + a + '끼리, ' + c + '는 ' + c + '끼리 빼요.' + (dn ? ' 모자라면 1' + a + '를 1000' + c + '로 바꾸어요.' : ''), exp: ex(x, '-', y) + ' → ' + L2(x - y, a, c) }); }; }
  function conv(a, c) { return [function (R) { var k = R.ri(1, 9), m = R.pick([R.ri(1, 9) * 100, R.ri(1, 9) * 50, R.ri(1, 9) * 10]); return N(b(k + a + ' ' + m + c) + '은 몇 ' + c + '일까요?', k * 1000 + m, { u: c, hint: '1' + a + '는 1000' + c + '이에요.', exp: k * 1000 + ' + ' + m + ' = ' + (k * 1000 + m) }); },
    function (R) { var k = R.ri(1, 9), m = R.pick([R.ri(1, 9) * 100, R.ri(1, 9) * 50, R.ri(1, 9) * 10]); return M(b(k * 1000 + m + c) + '은 몇 ' + a + ' 몇 ' + c + '일까요?', [k, m], [a, c], { hint: '천의 자리 숫자가 ' + a + '예요.', exp: k * 1000 + ' + ' + m + ' = ' + (k * 1000 + m) }); }]; }
  var cv = conv('L', 'mL'), cw = conv('kg', 'g');
  function best(list, hint) { return function (R) { var l = R.pick(list); return C(R, b(l[0]) + '의 ' + l[1] + '로 가장 알맞은 것은?', l.slice(2), { hint: hint, exp: l[0] + ' → 약 ' + l[2] }); }; }
  var u5 = [
    S('들이의 단위', [[A.beaker(1000, 1000, 100, function (k) { return k + 'mL'; }), '그릇에 담을 수 있는 양을 들이라고 해요. 단위는 ' + b('리터와 밀리리터') + '예요.'], [eq('1L = 1000mL', '1L 300mL = 1300mL'), '1리터는 1000밀리리터와 같아요.']], cv.concat([function (R) { var v = R.ri(1, 9) * 100; return N('물의 양은 몇 mL일까요?', v, { u: 'mL', vis: A.beaker(v, 1000, 100), hint: '작은 눈금 한 칸은 100mL예요.', exp: ex(100, '*', v / 100) }); }]), [
      function (R) { var k = R.ri(1, 8), m = R.ri(1, 9) * 10; return C(R, '들이가 더 많은 것을 고르세요.', [k * 1000 + m * 10 + 'mL', k + 'L ' + m + 'mL'], { hint: '모두 mL로 바꾸어 견주어요.', exp: k + 'L ' + m + 'mL → ' + (k * 1000 + m) + 'mL, ' + (k * 1000 + m * 10) + ' &gt; ' + (k * 1000 + m) }); },
      function (R) { var c = R.pick([100, 200, 250, 500]); return N('들이가 ' + b(c + 'mL') + '인 컵으로 ' + b('1L') + '들이 통을 가득 채우려면 몇 번 부어야 할까요?', 1000 / c, { u: '번', hint: '1L는 1000mL예요.', exp: ex(c, '*', 1000 / c) }); }]),
    S('들이 어림하기', [[eq('우유갑 → 약 200mL', '큰 물병 → 약 2L'), '자주 보는 물건의 들이를 알아 두면 ' + b('어림') + '하기 쉬워요.'], [A.squirrel('think'), '욕조나 양동이처럼 큰 것은 리터로, 컵처럼 작은 것은 밀리리터로 나타내요.']], [
      best([['컵', '들이', '200mL', '200L', '2mL'], ['욕조', '들이', '200L', '200mL', '2L'], ['큰 물병', '들이', '2L', '2mL', '200L'], ['요구르트병', '들이', '80mL', '8L', '80L'], ['양동이', '들이', '5L', '5mL', '500L']], '200mL 우유갑의 몇 배쯤인지 떠올려 봐요.'),
      function (R) { var l = R.pick([['숟가락', 'mL'], ['수영장', 'L'], ['종이컵', 'mL'], ['세탁기', 'L'], ['주사기', 'mL'], ['물탱크', 'L']]); return C(R, b(l[0]) + '의 들이를 나타내기에 알맞은 단위는?', ['L', 'mL'], { keep: 1, ans: l[1] === 'L' ? 0 : 1, hint: '1L보다 많이 들어가는지 생각해요.', exp: l[0] + ' → ' + l[1] }); }], [
      function (R) { var k = R.ri(3, 8); return N('들이가 ' + b('200mL') + '인 컵으로 ' + b(k * 5 + '번') + ' 부었더니 통이 가득 찼어요. 통의 들이는 몇 L일까요?', k, { u: 'L', hint: '200mL가 5번이면 1L예요.', exp: '200 × ' + k * 5 + ' = ' + k * 1000 + ', ' + k * 1000 + ' ÷ 1000 = ' + k }); },
      function (R) { var v = R.ri(2, 5) * 1000, a = R.ri(1, 3) * 100, c = a + R.ri(1, 3) * 100; return C(R, '들이가 ' + b(v / 1000 + 'L') + '인 통을 민지는 약 ' + b(L2(v + a, 'L', 'mL')) + ', 준우는 약 ' + b(L2(v - c, 'L', 'mL')) + '로 어림했어요. 더 가깝게 어림한 사람은?', ['민지', '준우'], { keep: 1, hint: '실제 들이와 차이를 구해요.', exp: ex(v + a, '-', v) + ', ' + ex(v, '-', v - c) }); }]),
    S('들이의 덧셈과 뺄셈', [[eq('1L 400mL + 2L 300mL', '= 3L 700mL'), b('리터는 리터끼리, 밀리리터는 밀리리터끼리') + ' 계산해요.'], [eq('3L 200mL − 1L 500mL', '= 1L 700mL'), '밀리리터끼리 뺄 수 없으면 1리터를 1000밀리리터로 바꾸어요.']], [add2('L', 'mL', false), sub2('L', 'mL', false)], [add2('L', 'mL', true), sub2('L', 'mL', true),
      function (R) { var x = R.ri(21, 48) * 100, y = R.ri(3, 9) * 100; return M('물이 ' + b(L2(x, 'L', 'mL')) + ' 있었는데 ' + b(y + 'mL') + '를 마셨어요. 남은 물은?', pr(x - y), ['L', 'mL'], { hint: '처음 양에서 마신 양을 빼요.', exp: ex(x, '-', y) + ' → ' + L2(x - y, 'L', 'mL') }); }]),
    S('무게의 단위', [[A.scale(1400, 2, 20), '무게의 단위에는 ' + b('킬로그램과 그램') + '이 있어요. 1킬로그램은 1000그램이에요.'], [eq('1000kg = 1t'), '아주 무거운 것은 톤으로 나타내요. 1톤은 1000킬로그램이에요.']], cw.concat([function (R) { var g = R.ri(1, 19) * 100; if (g % 1000 === 0) g += 100; return N('저울이 가리키는 무게는 몇 g일까요?', g, { u: 'g', vis: A.scale(g, 2, 20), hint: '1kg까지 10칸이니까 작은 눈금 한 칸은 100g이에요.', exp: ex(100, '*', g / 100) }); }]), [
      function (R) { var k = R.ri(2, 9); return N(b(k + 't') + '은 몇 kg일까요?', k * 1000, { u: 'kg', hint: '1t은 1000kg이에요.', exp: ex(1000, '*', k) }); },
      function (R) { var k = R.ri(1, 8), m = R.ri(1, 9) * 10; return C(R, '더 무거운 것을 고르세요.', [k * 1000 + m * 10 + 'g', k + 'kg ' + m + 'g'], { hint: '모두 g으로 바꾸어 견주어요.', exp: k + 'kg ' + m + 'g → ' + (k * 1000 + m) + 'g, ' + (k * 1000 + m * 10) + ' &gt; ' + (k * 1000 + m) }); }]),
    S('무게 어림하기', [[eq('연필 한 자루 → 약 5g', '큰 물병 → 약 2kg'), '1킬로그램은 물 1리터의 무게와 비슷해요.'], [A.squirrel('think'), '크기가 크다고 꼭 무거운 것은 아니에요. 풍선과 ' + b('돌멩이') + '를 떠올려 봐요.']], [
      best([['달걀 한 개', '무게', '60g', '60kg', '6t'], ['수박 한 통', '무게', '8kg', '8g', '8t'], ['어린이', '무게', '30kg', '30g', '30t'], ['코끼리', '무게', '5t', '5kg', '500g'], ['휴대 전화', '무게', '200g', '200kg', '2g']], '1kg은 큰 우유 한 통쯤이에요.'),
      function (R) { var l = R.pick([['버스', 't'], ['강아지', 'kg'], ['지우개', 'g'], ['책상', 'kg'], ['비행기', 't'], ['탁구공', 'g'], ['쌀 한 포대', 'kg'], ['동전 한 개', 'g']]); return C(R, b(l[0]) + '의 무게를 나타내기에 알맞은 단위는?', ['g', 'kg', 't'], { keep: 1, ans: ['g', 'kg', 't'].indexOf(l[1]), hint: '들어 올릴 수 있는지 떠올려 봐요.', exp: l[0] + ' → ' + l[1] }); }], [
      function (R) { var g = R.ri(2, 9) * 100, k = R.ri(2, 4); return N('사과 한 개의 무게가 약 ' + b('300g') + '이에요. 사과 ' + b(k * 2 + '개') + '의 무게는 약 몇 g일까요?', 600 * k, { u: 'g', hint: '같은 무게가 여러 번이에요.', exp: ex(300, '*', k * 2) }); },
      function (R) { var a = R.ri(3, 9), k = R.ri(2, 5); return N('귤 1개의 무게는 바둑돌 ' + b(a * k + '개') + '의 무게와 같고, 딸기 1개의 무게는 바둑돌 ' + b(a + '개') + '의 무게와 같아요. 귤 1개의 무게는 딸기 몇 개의 무게와 같을까요?', k, { u: '개', hint: '바둑돌의 수를 견주어요.', exp: ex(a * k, '/', a) }); }]),
    S('무게의 덧셈과 뺄셈', [[eq('2kg 300g + 1kg 500g', '= 3kg 800g'), '무게도 ' + b('같은 단위끼리') + ' 더하고 빼요.'], [eq('700g + 600g = 1300g', '= 1kg 300g'), '1000그램이 되면 1킬로그램으로 올려요.']], [add2('kg', 'g', false), sub2('kg', 'g', false)], [add2('kg', 'g', true), sub2('kg', 'g', true),
      function (R) { var y = R.ri(2, 9) * 100, x = R.ri(11, 48) * 100; return M('빈 상자의 무게는 ' + b(y + 'g') + ', 책을 담은 상자의 무게는 ' + b(L2(x + y, 'kg', 'g')) + '이에요. 책의 무게는?', pr(x), ['kg', 'g'], { hint: '전체 무게에서 빈 상자의 무게를 빼요.', exp: ex(x + y, '-', y) + ' → ' + L2(x, 'kg', 'g') }); }]),
    S('들이와 무게의 활용', [[eq('1L = 1000mL', '1kg = 1000g', '1t = 1000kg'), '모두 1000이 모여 더 큰 단위가 돼요.'], [A.squirrel('think'), '단위를 ' + b('하나로 맞춘 다음') + ' 식을 세우면 실수가 줄어요.']], [
      function (R) { var a = R.pick([150, 200, 250, 300]), k = R.ri(5, 8); return M('주스가 한 병에 ' + b(a + 'mL') + '씩 들어 있어요. ' + b(k + '병') + '에는 모두 얼마나 들어 있을까요?', pr(a * k), ['L', 'mL'], { hint: '모두 몇 mL인지 구한 다음 바꾸어요.', exp: ex(a, '*', k) + ' → ' + L2(a * k, 'L', 'mL') + (a * k % 1000 ? '' : ', 나머지 0mL') }); },
      function (R) { var x = R.ri(11, 39) * 100, y = R.ri(11, 39) * 100; return M('밀가루를 ' + b(L2(x, 'kg', 'g')) + ', 설탕을 ' + b(L2(y, 'kg', 'g')) + ' 샀어요. 모두 얼마일까요?', pr(x + y), ['kg', 'g'], { hint: '두 무게를 더해요.', exp: ex(x, '+', y) + ' → ' + L2(x + y, 'kg', 'g') }); }], [
      function (R) { var k = R.ri(3, 6), a = R.ri(2, 6) * 100, e = R.ri(2, 6) * 100; return N('같은 통조림 ' + b(k + '개') + '가 든 바구니의 무게가 ' + b(a * k + e + 'g') + '이에요. 빈 바구니가 ' + b(e + 'g') + '이면 통조림 1개의 무게는?', a, { u: 'g', hint: '바구니의 무게를 먼저 빼요.', exp: ex(a * k + e, '-', e) + ', ' + ex(a * k, '/', k) }); },
      function (R) { var a = R.ri(2, 5) * 100, k = R.ri(3, 7), t = Math.ceil(a * k / 1000) * 1000; if (t === a * k) return null; return N('물 ' + b(t / 1000 + 'L') + '가 있어요. 한 컵에 ' + b(a + 'mL') + '씩 ' + b(k + '컵') + '을 따르면 몇 mL가 남을까요?', t - a * k, { u: 'mL', hint: '따른 물이 모두 몇 mL인지 먼저 구해요.', exp: ex(a, '*', k) + ', ' + ex(t, '-', a * k) }); }])
  ];
  u5.push(U.wrap('들이와 무게 마무리', u5, '들이와 무게에서 배운 것을 모두 해 봐요!'));

  /* ---------- 6. 자료의 정리 ---------- */
  var P = [['마을별 사과나무 수', ['햇살', '달빛', '별빛'], '그루', 'apple'], ['반별 모은 도토리 수', ['1반', '2반', '3반'], '개', 'acorn'], ['모둠별 모은 별 수', ['가', '나', '다'], '개', 'star']];
  function da(R) { var p = R.pick(P), v = []; while (v.length < 3) { var x = R.ri(1, 4) * 10 + R.ri(0, 5); if (v.indexOf(x) < 0) v.push(x); } return { t: p[0], n: p[1], u: p[2], k: p[3], v: v, sum: v[0] + v[1] + v[2] }; }
  function pic(d) { return A.picto(d.n, d.v, d.k, 10, 1, d.u); }
  function at(v, s) { var i = 0; v.forEach(function (x, k) { if ((x - v[i]) * s > 0) i = k; }); return i; }
  function tab(d, i) { return A.table(['이름'].concat(d.n, '합계'), [['수(' + d.u + ')'].concat(d.v.map(function (x, k) { return k === i ? '?' : x; }), d.sum)]); }
  var pRead = function (R) { var d = da(R), i = R.ri(0, 2), n = Math.floor(d.v[i] / 10), m = d.v[i] % 10; return N(d.t + '예요.<br>' + b(d.n[i]) + '의 수는 몇 ' + d.u + '일까요?', d.v[i], { u: d.u, vis: pic(d), hint: '큰 그림과 작은 그림이 몇을 나타내는지 먼저 봐요.', exp: '10이 ' + n + '개, 1이 ' + m + '개 → ' + d.v[i] }); };
  var pDiff = function (R) { var d = da(R), a = at(d.v, 1), c = at(d.v, -1); return N(d.t + '예요.<br>가장 많은 것과 가장 적은 것의 차는?', d.v[a] - d.v[c], { u: d.u, vis: pic(d), hint: '큰 그림의 수부터 견주어요.', exp: ex(d.v[a], '-', d.v[c]) }); };
  var pSum = function (R) { var d = da(R); return N(d.t + '예요.<br>모두 몇 ' + d.u + '일까요?', d.sum, { u: d.u, vis: pic(d), hint: '하나씩 읽어서 더해요.', exp: d.v.join(' + ') + ' = ' + d.sum }); };
  var pMost = function (R) { var d = da(R), i = at(d.v, 1), o = [0, 1, 2].filter(function (k) { return k !== i; }); return C(R, d.t + '예요.<br>가장 많은 것은?', [d.n[i], d.n[o[0]], d.n[o[1]]], { vis: pic(d), hint: '큰 그림이 많은 것을 먼저 찾아요.', exp: d.n[i] + ' → ' + d.v[i] + d.u }); };
  var tHide = function (R) { var d = da(R), i = R.ri(0, 2), r = d.sum - d.v[i], o = d.v.filter(function (_, k) { return k !== i; }); return N(d.t + '예요.<br>' + b('?') + '에 알맞은 수는?', d.v[i], { u: d.u, vis: tab(d, i), hint: '합계에서 나머지를 빼요.', exp: ex(o[0], '+', o[1]) + ', ' + ex(d.sum, '-', r) }); };
  var pDraw = function (R) { var v = R.ri(2, 8) * 10 + R.ri(1, 9), q1 = R.rnd() < .5; return N('10개는 큰 그림, 1개는 작은 그림으로 나타내요. ' + b(v + '개') + '를 그리려면 ' + b(q1 ? '큰 그림' : '작은 그림') + '은 몇 개일까요?', q1 ? Math.floor(v / 10) : v % 10, { u: '개', hint: '십의 자리와 일의 자리로 나누어 생각해요.', exp: v + ' ÷ 10 = ' + Math.floor(v / 10) + ' … ' + v % 10 }); };
  var u6 = [
    S('표에서 알아보기', [[A.table(['반', '1반', '2반', '3반', '합계'], [['학생 수(명)', 24, 26, 25, 75]]), '표를 보면 반마다 몇 명인지, 모두 몇 명인지 알 수 있어요.'], [eq('75 − 24 − 26 = 25'), '한 칸을 모를 때는 ' + b('합계에서 나머지를 빼면') + ' 돼요.']], [tHide, function (R) { var d = da(R), i = R.ri(0, 2), j = (i + 1) % 3; if (d.v[i] < d.v[j]) return null; return N(d.t + '예요.<br>' + b(d.n[i]) + '의 수는 ' + b(d.n[j]) + '의 수보다 몇 ' + d.u + ' 더 많을까요?', d.v[i] - d.v[j], { u: d.u, vis: tab(d), hint: '두 칸의 수를 찾아 빼요.', exp: ex(d.v[i], '-', d.v[j]) }); }], [
      function (R) { var a = R.ri(12, 30), k = R.ri(2, 3), e = R.ri(10, 25); return N('표를 만들려고 해요. 가 마을은 ' + b(a + '명') + ', 나 마을은 가 마을의 ' + b(k + '배') + ', 다 마을은 ' + b(e + '명') + '이에요. 합계는 몇 명일까요?', a + a * k + e, { u: '명', hint: '나 마을의 수를 먼저 구해요.', exp: ex(a, '*', k) + ', ' + a + ' + ' + a * k + ' + ' + e + ' = ' + (a + a * k + e) }); },
      function (R) { var x = R.ri(11, 24), a = R.ri(12, 30), t = a + 2 * x; return N('합계가 ' + b(t + '명') + '인 표에서 1반은 ' + b(a + '명') + '이고, 2반과 3반의 수가 같아요. 2반은 몇 명일까요?', x, { u: '명', hint: '1반을 뺀 나머지를 똑같이 둘로 나누어요.', exp: ex(t, '-', a) + ', ' + ex(2 * x, '/', 2) }); }]),
    S('그림그래프 읽기', [[A.picto(['1반', '2반', '3반'], [23, 31, 15], 'acorn', 10, 1, '개'), '알려고 하는 수를 그림으로 나타낸 그래프를 ' + b('그림그래프') + '라고 해요.'], [eq('큰 그림 2개 + 작은 그림 3개', '20 + 3 = 23'), '큰 그림과 작은 그림이 각각 몇을 나타내는지 먼저 확인해요.']], [pRead, pMost], [pDiff, pSum]),
    S('그림그래프로 나타내기', [[eq('34 → 큰 그림 3개, 작은 그림 4개'), '십의 자리 수만큼 큰 그림, 일의 자리 수만큼 ' + b('작은 그림') + '을 그려요.'], [A.picto(['가', '나'], [34, 12], 'star', 10, 1, '개'), '그림으로 나타낸 다음에는 제목을 꼭 써요.']], [pDraw, pRead], [
      function (R) { var v = R.ri(2, 6) * 100 + R.ri(1, 9) * 10; return N('100kg은 큰 그림, 10kg은 작은 그림으로 나타내요. ' + b(v + 'kg') + '을 나타내려면 그림은 모두 몇 개 그려야 할까요?', v / 100 - v % 100 / 100 + v % 100 / 10, { u: '개', hint: '백의 자리와 십의 자리 숫자를 봐요.', exp: '큰 그림 ' + Math.floor(v / 100) + '개, 작은 그림 ' + v % 100 / 10 + '개, ' + ex(Math.floor(v / 100), '+', v % 100 / 10) }); },
      function (R) { var a = R.ri(2, 5), c = R.ri(1, 4); return N('큰 그림은 10명, ' + b('중간 그림은 5명') + ', 작은 그림은 1명이에요. 큰 그림 ' + b(a + '개') + ', 중간 그림 ' + b('1개') + ', 작은 그림 ' + b(c + '개') + '는 몇 명일까요?', 10 * a + 5 + c, { u: '명', hint: '그림마다 나타내는 수를 구해서 더해요.', exp: 10 * a + ' + 5 + ' + c + ' = ' + (10 * a + 5 + c) }); }, pDiff]),
    S('자료의 활용', [[A.picto(['월', '화', '수'], [21, 14, 32], 'apple', 10, 1, '개'), '그래프를 보고 앞으로 어떻게 하면 좋을지 ' + b('생각해') + ' 볼 수 있어요.'], [A.squirrel('think'), '가장 많이 팔린 것을 더 준비하면 좋겠지요?']], [pSum, pDiff], [
      function (R) { var d = da(R), c = R.ri(2, 5) * 100; return N(d.t + '예요. ' + b(d.n[0]) + '의 수만큼 ' + b(c + '원') + '짜리 스티커를 사려면 모두 얼마일까요?', d.v[0] * c, { u: '원', vis: pic(d), hint: '먼저 그래프에서 수를 읽어요.', exp: ex(d.v[0], '*', c) }); },
      function (R) { var d = da(R), i = at(d.v, 1), o = [0, 1, 2].filter(function (k) { return k !== i; }); return C(R, '가게에서 요일별로 팔린 빵의 수예요. 빵을 가장 많이 준비하면 좋은 요일은?', ['월', '화', '수'].filter(function (_, k) { return k === i; }).concat(['월', '화', '수'].filter(function (_, k) { return k !== i; })), { vis: A.picto(['월', '화', '수'], d.v, 'candy', 10, 1, '개'), hint: '가장 많이 팔린 요일을 찾아요.', exp: ['월', '화', '수'][i] + ' → ' + d.v[i] + '개' }); }, tHide])
  ];
  u6.push(U.wrap('자료의 정리 마무리', u6, '자료의 정리에서 배운 것을 모두 해 봐요!'));

  var G = window.MathGrades[3], units = [
    U.unit('곱셈', 2, u1, { area: 'calc', note: '(두 자리 수) × (두 자리 수)를 세로셈으로 4개 풀고, 어림한 값과 견주어 보세요.' }),
    U.unit('나눗셈', 2, u2, { area: 'calc', note: '나머지가 있는 나눗셈 4개를 세로셈으로 풀고, 곱셈과 덧셈으로 맞는지 확인해 보세요.' }),
    U.unit('원', 2, u3, { area: 'shape', note: '컴퍼스로 반지름이 2cm, 3cm, 4cm인 원을 그리고, 원을 이용해 예쁜 무늬를 만들어 보세요.' }),
    U.unit('분수', 2, u4, { area: 'num', note: '바둑돌이나 콩 12개의 2분의 1, 3분의 1, 4분의 3이 몇 개인지 놓아 보고 적어 보세요.' }),
    U.unit('들이와 무게', 2, u5, { area: 'meas', note: '부엌에서 그릇 3개의 들이와 물건 3개의 무게를 어림한 다음 직접 재어 보세요.' }),
    U.unit('자료의 정리', 2, u6, { area: 'data', note: '가족이 일주일 동안 한 일의 횟수를 조사해서 표와 그림그래프로 나타내 보세요.' })];
  units.push(U.unit('2학기 정리', 2, U.term('3학년 2학기', units), { area: 'all' }));
  G.units = G.units.concat(units);
})();
