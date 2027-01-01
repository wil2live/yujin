/* 수학 교과서 단계를 만드는 공통 도구(2027-01-01). 2학년 2학기부터의 자료(g22.js · g31.js …)가 같이 씀. window.MU
   문제: N(물음, 답, {u 단위, vis 그림, hint, exp, dec 소수 입력}) · C(R, 물음, [정답, 오답…], {keep, ans, …}) · M(물음, [답…], [칸 이름…], …) 칸 여러 개
         F(물음, 위, 아래) 분수 · X(물음, 자연수, 위, 아래) 대분수. 답 맞추기는 MU.ok(문제, 쓴 값들)
   풀이(exp)에는 식을 그대로 적을 것 — tools\math_grade_test.js 가 식을 따로 다시 계산해 답과 견줌. */
window.MU = (function () {
  var A = window.MathArt;

  /* ---------- 조사 ---------- */
  var JO = { '을': 0, '를': 0, '이': 1, '가': 1, '은': 2, '는': 2, '과': 3, '와': 3, '으로': 4, '로': 4, '이에요': 5, '예요': 5, '이었어요': 6, '였어요': 6 }, PAIR = [['을', '를'], ['이', '가'], ['은', '는'], ['과', '와'], ['으로', '로'], ['이에요', '예요'], ['이었어요', '였어요']];
  function end(w) {                                   /* 0 받침 없음 · 1 있음 · 2 ㄹ 받침 */
    var c = w.charCodeAt(w.length - 1), k;
    if (c >= 0xAC00 && c <= 0xD7A3) { k = (c - 0xAC00) % 28; return !k ? 0 : k === 8 ? 2 : 1; }
    if (/(^|\d)(kg|g|t)$/.test(w)) return 1;
    if (/(cm|mm|km|m|mL|L)$/.test(w)) return 0;
    k = w[w.length - 1];
    return /[178]/.test(k) ? 2 : /[036]/.test(k) ? 1 : 0;
  }
  function pick(w, j) { var p = PAIR[JO[j]], e = end(w); return j === '로' || j === '으로' ? (e === 1 ? '으로' : '로') : e ? p[0] : p[1]; }
  function fix(t) {
    return typeof t !== 'string' ? t : t.replace(/(\d+(?:cm|mm|km|kg|mL|m|g|t|L)?)((?:<\/?[bu]>)*)(이에요|예요|이었어요|였어요|으로|을|를|이|가|은|는|과|와|로)(?=[\s<,.?!]|$)/g, function (_, w, tag, j) { return w + tag + pick(w, j); });
  }
  function jo(w, j) { return w + pick(w.replace(/<[^>]*>/g, ''), j); }
  function b(x) { return '<b>' + x + '</b>'; }

  /* ---------- 분수 · 큰 수 글자 ---------- */
  function vo(s) { return '<span class="mx-vo">' + s + '</span>'; }
  function fr(a, d) { return '<span class="mm-fr" data-mute><i>' + a + '</i><i>' + d + '</i></span>' + vo(d + '분의 ' + a); }
  function mx(w, a, d) { return w ? a ? '<span class="mx-mix">' + w + fr(a, d) + '</span>' : String(w) : fr(a, d); }
  function big(n) { return String(n).replace(/\B(?=(\d{4})+(?!\d))/g, '<i class="mx-gap"></i>'); }        /* 네 자리마다 살짝 띄움(글자는 이어져 있음) */
  function dec(n, k) { return String(+n.toFixed(k == null ? 3 : k)); }
  var DG = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  function read4(n) { var s = '', u = ['천', '백', '십', '']; [1000, 100, 10, 1].forEach(function (p, i) { var d = Math.floor(n / p) % 10; if (d) s += (d === 1 && p > 1 ? '' : DG[d]) + u[i]; }); return s; }
  function read(n) { if (!n) return '영'; var out = [], u = ['', '만', '억', '조'], i = 0; while (n > 0) { var p = n % 10000; if (p) out.unshift((i === 1 && p === 1 ? '' : read4(p)) + u[i]); n = Math.floor(n / 10000); i++; } return out.join(' '); }
  function readDec(s) { var p = String(s).split('.'); return read(+p[0]) + '점 ' + p[1].split('').map(function (c) { return c === '0' ? '영' : DG[+c]; }).join(''); }

  /* ---------- 문제 모양 ---------- */
  function base(type, q, o) { o = o || {}; return { type: type, q: fix(q), vis: o.vis, hint: fix(o.hint), exp: fix(o.exp), unit: o.u || '', wide: o.wide, dec: o.dec }; }
  function N(q, a, o) { var p = base('num', q, o); p.a = a; if (a % 1) p.dec = true; return p; }
  function C(R, q, list, o) {
    o = o || {}; var p = base('choice', q, o), idx = list.map(function (_, i) { return i; }), ord = o.keep ? idx : R.shuffle(idx);
    p.choices = ord.map(function (i) { return String(list[i]); }); p.a = ord.indexOf(o.ans || 0); return p;
  }
  function M(q, a, f, o) { var p = base('multi', q, o); p.a = a; p.f = f; return p; }
  function F(q, n, d, o) { var p = base('multi', q, o); p.a = [n, d]; p.f = ['', '']; p.shape = 'frac'; return p; }
  function X(q, w, n, d, o) { var p = base('multi', q, o); p.a = [w, n, d]; p.f = ['', '', '']; p.shape = 'mixed'; return p; }
  function ok(p, v) {
    if (p.type === 'choice') return +v === p.a;
    if (p.type === 'num') return v !== '' && Math.abs(+v - p.a) < 1e-9;
    if (v.some(function (x) { return x === ''; })) return false;
    v = v.map(Number);
    if (p.shape) { var k = v.length - 1, a = p.a; return v[k] > 0 && v[k - 1] * a[k] === a[k - 1] * v[k] && (k < 2 || v[0] === a[0]); }
    return v.every(function (x, i) { return Math.abs(x - p.a[i]) < 1e-9; });
  }
  function ansText(p) {
    if (p.type === 'choice') return p.choices[p.a];
    if (p.type === 'num') return p.a + (p.unit ? ' ' + p.unit : '');
    if (p.shape) return p.a.length > 2 ? mx(p.a[0], p.a[1], p.a[2]) : fr(p.a[0], p.a[1]);
    return p.a.map(function (x, i) { return /^(몫|나머지|약)/.test(p.f[i]) ? p.f[i] + ' ' + x : x + p.f[i]; }).join(' ');
  }

  /* ---------- 단계 · 단원 ---------- */
  /* S(제목, [[그림, 말]…], [연습 틀…], [생각 틀…]) */
  function S(title, con, practice, think, o) {
    return { title: title, concept: function () { return con.map(function (c) { return { art: typeof c[0] === 'function' ? c[0]() : c[0], say: c[1] }; }); }, practice: practice, think: think, mix: o && o.mix, np: o && o.np, nt: o && o.nt };
  }
  /* 앞 단계들의 문제를 골고루 섞은 마무리 */
  function wrap(title, list, say, o) {
    var P = [], T = [], i, k;
    for (k = 0; k < 2; k++) for (i = 0; i < list.length; i++) { if (list[i].practice[k]) P.push(list[i].practice[k]); if (list[i].think[k]) T.push(list[i].think[k]); }
    return S(title, [[function () { return A.squirrel('happy'); }, say]], P, T, { mix: true, np: o && o.np || 6, nt: o && o.nt || 6 });
  }
  function unit(name, sem, stages, o) {
    var k = stages.length;
    stages.forEach(function (st, i) { if (!st.practice) return; if (st.mix) { st.np = st.np || 6; st.nt = st.nt || 6; return; } var p = k > 2 ? i / (k - 2) : 0; st.np = Math.round(8 - 2 * p); st.nt = Math.round(4 + 2 * p); });
    return { name: name, sem: sem, stages: stages, area: o && o.area, note: o && o.note, home: o && o.home };
  }
  /* 학기 정리 4단계: 단원들을 섞음 */
  function term(name, units) {
    var all = [], calc = [], etc = [];
    units.forEach(function (u) { var l = u.stages.filter(function (s) { return !s.mix; }); all = all.concat(l); if (u.area === 'calc' || u.area === 'num') calc = calc.concat(l); else etc = etc.concat(l); });
    function mix(list, n, off) { var P = [], T = []; list.forEach(function (s, i) { if (i % 2 === off % 2 || list.length < 8) { P.push(s.practice[(i + off) % s.practice.length]); T.push(s.think[(i + off) % s.think.length]); } }); return { P: P, T: T }; }
    function st(t, list, off, say, np, nt) { var m = mix(list, 0, off); return S(t, [[function () { return A.squirrel('happy'); }, say]], m.P, m.T, { mix: true, np: np, nt: nt, any: 1 }); }
    return [st('섞어 풀기 (수 · 셈)', calc, 0, '이번 학기에 배운 수와 셈을 섞어서 풀어 봐요!', 6, 6), st('섞어 풀기 (도형 · 재기 · 자료)', etc, 1, '도형과 재기, 자료 문제를 섞어서 풀어 봐요!', 6, 6),
      st('생각 문제 모음', all, 1, '차근차근 생각하는 문제를 모았어요. 힌트를 잘 보면 풀 수 있어요!', 4, 8), st(name + ' 큰 마무리', all, 0, '마지막 단계예요! 지금까지 배운 것을 모두 보여 줘요.', 8, 8)];
  }

  /* ---------- 셈 틀: f(R) → [a, b] ---------- */
  var SIGN = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  function val(a, o, c) { return o === '+' ? a + c : o === '-' ? a - c : o === '*' ? a * c : a / c; }
  function ex(a, o, c) { return a + ' ' + SIGN[o] + ' ' + c + ' = ' + val(a, o, c); }
  function calc(f, o, hint, art) { return function (R) { var p = f(R); return N(b(p[0] + ' ' + SIGN[o] + ' ' + p[1]), val(p[0], o, p[1]), { hint: hint, vis: art && art(p[0], p[1]), exp: ex(p[0], o, p[1]) }); }; }
  /* 세로셈을 보여 주는 셈 */
  function vert(f, o, hint) { return function (R) { var p = f(R); return N('세로셈으로 계산해 보세요.', val(p[0], o, p[1]), { hint: hint, vis: col(p[0], p[1], o), exp: ex(p[0], o, p[1]) }); }; }
  function blank(f, o) {
    return function (R) {
      var p = f(R), v = val(p[0], o, p[1]), first = R.rnd() < 0.5, s = SIGN[o], a = first ? p[0] : p[1];
      var back = o === '+' ? v + ' − ' + (first ? p[1] : p[0]) : o === '-' ? (first ? v + ' + ' + p[1] : p[0] + ' − ' + v) : o === '*' ? v + ' ÷ ' + (first ? p[1] : p[0]) : first ? v + ' × ' + p[1] : p[0] + ' ÷ ' + v;
      return N(b((first ? '□' : p[0]) + ' ' + s + ' ' + (first ? p[1] : '□') + ' = ' + v) + '<br>□ 안에 알맞은 수는?', a, { hint: o === '+' || o === '-' ? '덧셈과 뺄셈의 관계를 이용해 거꾸로 생각해요.' : '곱셈과 나눗셈의 관계를 이용해 거꾸로 생각해요.', exp: back + ' = ' + a });
    };
  }
  /* 바르게 계산한 것 고르기: wrong(a, c) → 틀린 답 둘 */
  function right(f, o, wrong) {
    return function (R) { var p = f(R), v = val(p[0], o, p[1]), w = wrong(p[0], p[1], v).filter(function (x, i, l) { return x !== v && x > 0 && l.indexOf(x) === i; }); if (w.length < 2) return null;
      return C(R, b(p[0] + ' ' + SIGN[o] + ' ' + p[1]) + '<br>바르게 계산한 값을 고르세요.', [v, w[0], w[1]], { hint: '자리를 맞추어 차근차근 다시 계산해 봐요.', exp: ex(p[0], o, p[1]) }); };
  }
  /* 두 식의 크기 비교 */
  function cmp(f, o) {
    return function (R) { var p = f(R), q = f(R), x = val(p[0], o, p[1]), y = val(q[0], o, q[1]), s = SIGN[o]; if (x === y) return null;
      return C(R, '계산한 값이 더 큰 것을 고르세요.', x > y ? [p[0] + ' ' + s + ' ' + p[1], q[0] + ' ' + s + ' ' + q[1]] : [q[0] + ' ' + s + ' ' + q[1], p[0] + ' ' + s + ' ' + p[1]], { hint: '두 식을 모두 계산해서 견주어요.', exp: ex(p[0], o, p[1]) + ', ' + ex(q[0], o, q[1]) }); };
  }
  /* 잘못 계산한 어떤 수 */
  function wrongWay(f, o) {
    var inv = { '+': '-', '-': '+' }[o];
    return function (R) { var p = f(R), x = p[0], c = p[1]; if (inv === '-' && x <= c) return null;
      var w = val(x, inv, c);
      return N('어떤 수' + (o === '+' ? '에 ' + b(c) + '을 더해야 할 것을' : '에서 ' + b(c) + '를 빼야 할 것을') + ' 잘못하여 ' + (o === '+' ? '뺐더니 ' : '더했더니 ') + b(w) + '이 되었어요. 바르게 계산한 값은?', val(x, o, c), { hint: '먼저 어떤 수를 구해요. 잘못한 셈을 거꾸로 하면 돼요.', exp: '어떤 수: ' + ex(w, o, c) + ', 바른 계산: ' + ex(x, o, c) }); };
  }
  /* 숫자 카드로 만든 가장 큰 수와 가장 작은 수 */
  function cards(n, mode) {
    return function (R) { var d = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n), s = d.slice().sort(function (x, y) { return y - x; }), x = +s.join(''), y = +s.slice().reverse().join('');
      return N('수 카드를 한 번씩 모두 써서 만들 수 있는 ' + b('가장 큰 수') + '와 ' + b('가장 작은 수') + '의 ' + (mode === '+' ? '합은' : '차는') + ' 얼마일까요?', val(x, mode, y), { vis: A.cards(d), hint: '가장 큰 수는 큰 숫자부터, 가장 작은 수는 작은 숫자부터 놓아요.', exp: ex(x, mode, y) }); };
  }

  function till(f, ok) { return function (R) { for (var i = 0; i < 500; i++) { var p = f(R); if (ok(p[0], p[1])) return p; } return p; }; }
  function carries(a, c) { var n = 0, k = 0; while (a || c) { k = a % 10 + c % 10 + k > 9 ? 1 : 0; n += k; a = Math.floor(a / 10); c = Math.floor(c / 10); } return n; }
  function borrows(a, c) { var n = 0, k = 0; while (a || c) { k = a % 10 - c % 10 - k < 0 ? 1 : 0; n += k; a = Math.floor(a / 10); c = Math.floor(c / 10); } return n; }
  function mcar(a, c) { var n = 0, k = 0; while (a) { k = Math.floor((a % 10 * c + k) / 10); a = Math.floor(a / 10); if (k && a) n++; } return n; }      /* 곱셈에서 윗자리로 올리는 횟수(맨 앞 제외) */
  function rg(a, b2, c, d) { return function (R) { return [R.ri(a, b2), R.ri(c, d)]; }; }
  var TH = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째'];

  /* ---------- 문장제 ---------- */
  function st(list) { return function (f, o) { return function (R) { var p = f(R), s = R.pick(list.filter(function (x) { return !x[3] || p[0] <= x[3]; })), v = val(p[0], o, p[1]); return N(s[0].replace(/@(\S*)/, function (_, u) { return b(p[0] + u); }).replace(/#(\S*)/, function (_, u) { return b(p[1] + u); }), v, { u: s[1], hint: s[2], exp: ex(p[0], o, p[1]) }); }; }; }
  var ADD = [['도서관에 동화책이 @권, 위인전이 #권 있어요. 책은 모두 몇 권일까요?', '권'], ['과수원에서 사과를 어제 @개, 오늘 #개 땄어요. 모두 몇 개를 땄을까요?', '개'], ['우리 학교 남학생은 @명, 여학생은 #명이에요. 학생은 모두 몇 명일까요?', '명'], ['줄넘기를 지난주에 @번, 이번 주에 #번 했어요. 모두 몇 번 했을까요?', '번'], ['색종이를 어제 @장, 오늘 #장 썼어요. 모두 몇 장을 썼을까요?', '장']];
  var SUB = [['책이 @쪽인데 지금까지 #쪽을 읽었어요. 남은 쪽수는 몇 쪽일까요?', '쪽', '전체에서 읽은 만큼을 빼요.'], ['색종이 @장 가운데 #장을 썼어요. 남은 색종이는 몇 장일까요?', '장', '전체에서 쓴 만큼을 빼요.'], ['공연장에 @명이 있었는데 #명이 나갔어요. 남은 사람은 몇 명일까요?', '명', '처음 수에서 나간 수를 빼요.'], ['밤을 형은 @개, 동생은 #개 주웠어요. 형은 동생보다 몇 개 더 주웠을까요?', '개', '많은 수에서 적은 수를 빼요.']];
  var MUL = [['한 상자에 귤이 @개씩 들어 있어요. #상자에는 모두 몇 개일까요?', '개'], ['한 줄에 @명씩 #줄로 섰어요. 모두 몇 명일까요?', '명', 0, 60], ['하루에 수학 문제를 @개씩 #일 동안 풀었어요. 모두 몇 개를 풀었을까요?', '개', 0, 25], ['버스 한 대에 @명씩 탈 수 있어요. 버스 #대에는 모두 몇 명이 탈 수 있을까요?', '명', 0, 45], ['공장에서 장난감을 하루에 @개씩 만들어요. #일 동안 만든 장난감은 모두 몇 개일까요?', '개'], ['한 봉지에 구슬이 @개씩 들어 있어요. #봉지에는 모두 몇 개일까요?', '개']];
  var DIV = [['사탕 @개를 #명이 똑같이 나누어 가져요. 한 명이 몇 개씩 가질까요?', '개'], ['연필 @자루를 한 명에게 #자루씩 나누어 주면 몇 명에게 줄 수 있을까요?', '명'], ['학생 @명이 #명씩 한 모둠이 되면 모둠은 몇 개일까요?', '개'], ['쪽수가 @쪽인 책을 하루에 #쪽씩 읽으면 며칠 만에 다 읽을까요?', '일'], ['꽃 @송이를 꽃병 #개에 똑같이 나누어 꽂아요. 꽃병 하나에 몇 송이씩일까요?', '송이']];
  ADD.forEach(function (x) { x[2] = '모두 몇인지 물으니까 두 수를 더해요.'; }); MUL.forEach(function (x) { x[2] = '같은 수가 여러 번이니까 곱해요.'; }); DIV.forEach(function (x) { x[2] = '똑같이 나누는 것이니까 나눗셈이에요.'; });
  var sAdd = st(ADD), sSub = st(SUB), sMul = st(MUL), sDiv = st(DIV);
  /* 두 단계: a 씩 c 묶음에서 e 를 빼거나 더함 */
  function mulThen(f, lo, hi) {
    return function (R) { var p = f(R), t = p[0] * p[1], e = R.ri(lo, Math.min(hi, t - 1)), m = R.ri(0, p[0] > 60 ? 0 : p[0] > 30 ? 1 : 2);
      if (m === 0) return N('한 상자에 초콜릿이 ' + b(p[0] + '개') + '씩 ' + b(p[1] + '상자') + ' 있어요. 그중 ' + b(e + '개') + '를 먹었어요. 남은 초콜릿은 몇 개일까요?', t - e, { u: '개', hint: '먼저 모두 몇 개인지 곱셈으로 구한 다음 먹은 것을 빼요.', exp: ex(p[0], '*', p[1]) + ', ' + ex(t, '-', e) });
      if (m === 1) return N('의자를 한 줄에 ' + b(p[0] + '개') + '씩 ' + b(p[1] + '줄') + ' 놓고, ' + b(e + '개') + '를 더 가져왔어요. 의자는 모두 몇 개일까요?', t + e, { u: '개', hint: '먼저 줄로 놓은 의자가 몇 개인지 곱셈으로 구해요.', exp: ex(p[0], '*', p[1]) + ', ' + ex(t, '+', e) });
      return N(R.nameIs + ' 매일 종이학을 ' + b(p[0] + '개') + '씩 ' + b(p[1] + '일') + ' 동안 접었어요. 목표가 ' + b(t + e + '개') + '라면 몇 개를 더 접어야 할까요?', e, { u: '개', hint: '지금까지 접은 것을 먼저 구하고 목표에서 빼요.', exp: ex(p[0], '*', p[1]) + ', ' + ex(t + e, '-', t) }); };
  }

  /* ---------- 세로셈 그림 ---------- */
  function row(s, w, cls, pre) { s = String(s); var h = ''; for (var i = 0; i < w; i++) { var k = i - (w - s.length); h += '<span>' + (k >= 0 ? s[k] : i === 0 && pre ? pre : '') + '</span>'; } return '<div class="mx-col-r ' + (cls || '') + '">' + h + '</div>'; }
  /* res 를 주면 답까지(두 자리 곱은 가운데 줄도) */
  function col(a, c, o, res) {
    var v = val(a, o, c), w = Math.max(String(a).length, String(c).length, String(v).length) + 1, h = row(a, w) + row(c, w, 'op', SIGN[o]) + '<div class="mx-col-line"></div>';
    if (res) { if (o === '*' && c > 9 && c % 10) { var z = String(a * Math.floor(c / 10)); h += row(a * (c % 10), w, 'part') + row(z + ' ', w, 'part') + '<div class="mx-col-line"></div>'; } h += row(v, w, 'ans'); }
    return '<div class="mx-col">' + h + '</div>';
  }
  /* 나눗셈 세로셈: 한 줄씩 빼 내려가는 모습 */
  function divCol(a, d, res) {
    var s = String(a), q = String(Math.floor(a / d)), L = s.length, cur = 0, rows = [], started = false, i;
    function line(t, endAt, cls) { t = String(t); var h = ''; for (var k = 0; k < L; k++) { var j = k - (endAt + 1 - t.length); h += '<span>' + (j >= 0 && j < t.length ? t[j] : '') + '</span>'; } return '<div class="mx-col-r ' + (cls || '') + '">' + h + '</div>'; }
    if (res) for (i = 0; i < L; i++) { cur = cur * 10 + +s[i]; var k = Math.floor(cur / d); if (k || started) { started = true; if (k) { rows.push(line(k * d, i, 'part under')); cur -= k * d; rows.push(line(cur + (i < L - 1 ? s[i + 1] : ''), i < L - 1 ? i + 1 : i, i === L - 1 ? 'ans' : '')); } } }
    return '<div class="mx-col mx-div"><div class="mx-div-q">' + line(res ? q : '', L - 1, 'ans') + '</div><div class="mx-div-b"><b>' + d + '</b><div class="mx-div-n">' + line(s, L - 1) + rows.join('') + '</div></div></div>';
  }
  function eq() { return [].slice.call(arguments).map(function (t, i) { return '<div class="mx-eq pop" style="animation-delay:' + i * .35 + 's">' + t + '</div>'; }).join(''); }

  return { N: N, C: C, M: M, F: F, X: X, ok: ok, ansText: ansText, S: S, wrap: wrap, unit: unit, term: term, b: b, jo: jo, fix: fix, fr: fr, mx: mx, big: big, dec: dec, read: read, readDec: readDec,
    val: val, ex: ex, SIGN: SIGN, calc: calc, vert: vert, blank: blank, right: right, cmp: cmp, wrongWay: wrongWay, cards: cards, sAdd: sAdd, sSub: sSub, sMul: sMul, sDiv: sDiv, story: st, mulThen: mulThen, col: col, divCol: divCol, eq: eq, till: till, carries: carries, borrows: borrows, mcar: mcar, rg: rg, TH: TH };
})();
