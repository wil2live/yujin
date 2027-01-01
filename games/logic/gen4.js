/* 논리공부 문제 만들기 4(2027-01-01 ③): 7~10단계 가운데 처음 일곱 가지 — rule · clue · truth · plan · space · strat · check. 새 다섯 가지는 gen5.js.
   gen3.js 다음에 불러옴. G.HP[생각법](단계, 배경, 난수, 본 문제) 퍼즐 · G.HA[생각법](…) 응용. 문제 모양은 gen.js 와 같음(모두 고르기 문제).
   raw = 검사(tools\logic_test5.js)가 답을 다른 방법으로 다시 셀 때 쓰는 자료. 단계 어림: 7~8 중학생 · 9~10 고등 입구 */
(function (G) {
  var H = G._h, K = G._k, J = G.josa, ri = H.ri, pick = G.pick, shuf = H.shuf, range = H.range, perms = H.perms, choice = H.choice, idaN = H.idaN, eulN = H.eulN, nums = K.nums, rows = K.rows, sum = K.sum, eun = J.eun, iga = J.iga, eul = J.eul, gwa = J.gwa, WHO = G.WHO;
  var FIVE = WHO.concat([['꾀돌이', '🦊']]);
  function iN(n) { return H.nb(n) ? '이' : '가'; }
  function eunN(n) { return H.nb(n) ? '은' : '는'; }
  function gwaN(n) { return H.nb(n) ? '과' : '와'; }
  function euroN(n) { return /[1245789]$/.test(String(n)) ? '로' : '으로'; }
  function q(sub, t, o, hints, exp, raw, vis) { return K.ch(sub, t, o, hints, exp, { raw: raw, vis: vis || '' }); }
  function pc(R, a) { return choice(R, a); }
  function tb(head, body) { return '<table class="lg-tb t"><tr>' + head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>' + body.map(function (r) { return '<tr>' + r.map(function (x, i) { return i ? '<td' + (x === '?' ? ' class="q"' : '') + '>' + x + '</td>' : '<th>' + x + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  /* 말로 된 문제 모음 [id, 물음, [정답, 오답…], 풀이, 둘째 힌트, 그림] : 안 본 것부터 */
  function bank(sub, B, R, seen, h1, h3) { var l = B.filter(function (b) { return !seen[b[0]]; }), b = pick(R, l.length ? l : B), p = q(sub, b[1], choice(R, b[2]), [h1, b[4], h3], b[3], 0, b[5] || ''); seen[b[0]] = 1; p.id = b[0]; p.wide = 0; return p; }
  function seqs(a) { return '<div class="lg-seq">' + a.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '<span>…</span></div>'; }
  function say(W, t) { return '<div class="lg-say">' + W.map(function (w, i) { return '<div><i>' + w[1] + '</i><b>' + w[0] + '</b><p>' + t[i] + '</p></div>'; }).join('') + '</div>'; }
  function bits(n) { return range(1 << n).map(function (m) { return range(n).map(function (i) { return m >> i & 1; }); }); }
  function fact(n) { return n < 2 ? 1 : n * fact(n - 1); }
  var HP = {}, HA = {}, NO = '①②③④⑤⑥⑦⑧';

  /* =================== 규칙 찾기 =================== */
  HP.rule = function (lv, T, R) {
    var a, b, c, n, k, x, ans, i;
    if (lv === 7) {
      a = ri(R, 1, 6); b = ri(R, 1, 5); c = ri(R, 1, 4); n = ri(R, 8, 10); x = function (m) { return a + b * (m - 1) + c * (m - 1) * (m - 2) / 2; }; ans = x(n); k = range(n - 1).map(function (i) { return b + c * i; });
      return q('quad', '같은 규칙으로 계속 가요. <b>' + n + '번째</b> 수는 얼마일까요?', nums(R, ans, [ans - k[n - 2], ans + b + c * (n - 1), x(5) + (x(5) - x(4)) * (n - 5)]), ['옆 수와의 차이를 적어요. 그리고 <b>차이의 차이</b>도 적어 봐요.', '차이는 ' + k.slice(0, 4).join(', ') + '. 차이가 ' + c + '씩 커져요.', n + '번째까지는 차이를 ' + (n - 1) + '번 더해요. 마지막 차이는 ' + k[n - 2] + idaN(k[n - 2])],
        '차이는 ' + k.join(', ') + '. 모두 더하면 ' + sum(k) + '. ' + a + ' + ' + sum(k) + ' = <b>' + ans + '</b>', { a: range(5).map(function (i) { return x(i + 1); }), n: n }, seqs(range(5).map(function (i) { return x(i + 1); })));
    }
    if (lv === 8) {
      a = pick(R, [2, 3, 7, 8]); n = ri(R, 18, 60); x = []; b = 1; for (i = 0; i < 4; i++) { b = b * a % 10; x.push(b); } ans = x[(n - 1) % 4]; k = n % 4;
      return q('lastd', eul(a + '').replace(/.$/, eulN(a)) + ' <b>' + n + '번</b> 곱한 수의 <b>끝자리(일의 자리)</b> 숫자는 무엇일까요?', pc(R, [ans].concat(x.filter(function (v) { return v !== ans; }))), ['끝자리는 끝자리끼리만 곱해도 알 수 있어요. 큰 수를 다 쓰지 않아도 돼요.', '끝자리를 차례로 쓰면 ' + x.join(', ') + ', 그리고 다시 ' + x[0] + '! 4번마다 되풀이돼요.', n + ' ÷ 4의 나머지는 ' + k + idaN(k) + (k ? ' 묶음의 ' + k + '번째를 봐요.' : ' 묶음의 맨 끝을 봐요.')],
        '끝자리는 ' + x.join(' → ') + '가 되풀이돼요. '.replace('가', iN(x[3])) + n + ' ÷ 4의 나머지가 ' + k + '이니까 '.replace('이니까', H.nb(k) ? '이니까' : '니까') + '<b>' + ans + '</b>', { b: a, n: n }, rows([range(4).map(function () { return a; }).join(' × ') + ' × …  (' + n + '번)']));
    }
    if (lv === 9) {
      b = pick(R, [2, 2, 3]); a = ri(R, 1, 3); n = b === 2 ? ri(R, 6, 9) : ri(R, 4, 6); x = range(n).map(function (i) { return a * Math.pow(b, i); }); ans = sum(x);
      return q('geo', '첫날 ' + a + '개, 다음 날은 전날의 <b>' + b + '배</b>를 모아요. <b>' + n + '일 동안 모두</b> 몇 개를 모을까요?', nums(R, ans, [x[n - 1], a * Math.pow(b, n), ans - x[n - 1], ans + a], '개'), ['모두 더한 것을 "전부"라고 불러요. 전부의 ' + b + '배는 어떤 수들의 합일까요?', '전부의 ' + b + '배에서 전부를 빼면 가운데 수들이 모두 사라져요!', '남는 것은 ' + a * Math.pow(b, n) + ' − ' + a + ' = ' + (a * Math.pow(b, n) - a) + '. ' + (b === 2 ? '이것이 바로 전부예요.' : '이것은 전부의 2배예요.')],
        '전부 × ' + b + ' − 전부 = ' + a * Math.pow(b, n) + ' − ' + a + '. 그래서 전부는 <b>' + ans + '개</b>', { a: a, r: b, n: n }, seqs(x.slice(0, 4)));
    }
    b = pick(R, [2, 2, 3]); c = b === 2 ? ri(R, 1, 5) : pick(R, [2, 4, 6]); a = ri(R, 1, 4); n = b === 2 ? ri(R, 7, 9) : ri(R, 5, 6); k = c / (b - 1); x = [a]; while (x.length < n) x.push(x[x.length - 1] * b + c); ans = x[n - 1];
    return q('rec', '앞의 수에 <b>' + b + eulN(b) + ' 곱하고 ' + c + eulN(c) + ' 더하면</b> 다음 수가 돼요. 첫 수가 ' + a + '일 때 <b>' + n + '번째</b> 수는?', nums(R, ans, [(a + k) * Math.pow(b, n - 1), a * Math.pow(b, n - 1) + c, ans - c, x[n - 2]]), ['곱하기와 더하기가 섞여 어려워요. 모든 수에 <b>똑같은 수를 더해</b> 곱하기만 남게 해 봐요.', '모든 수에 ' + k + eulN(k) + ' 더하면 ' + x.slice(0, 3).map(function (v) { return v + k; }).join(', ') + '. 이제 ' + b + '배씩만 커져요!', '더한 수의 ' + n + '번째는 ' + (a + k) + '에 ' + b + eulN(b) + ' ' + (n - 1) + '번 곱한 수예요. 마지막에 ' + k + eulN(k) + ' 빼요.'],
      '(' + a + ' + ' + k + ')에서 시작해 ' + b + '배를 ' + (n - 1) + '번 하면 ' + (ans + k) + '. 여기서 ' + k + eulN(k) + ' 빼면 <b>' + ans + '</b>', { a: a, k: b, c: c, n: n }, seqs(x.slice(0, 4)));
  };
  HA.rule = function (lv, T, R) {
    var a, b, n, k, ans, x;
    if (lv === 7) { a = ri(R, 1, 12); n = 2 * ri(R, 8, 25); b = a + n - 1; ans = (a + b) * n / 2; return q('sumto', '<b>' + a + '부터 ' + b + '까지</b> 수를 하나도 빠뜨리지 않고 모두 더하면 얼마일까요?', nums(R, ans, [(a + b) * n, (a + b) * (n - 1) / 2, ans + a + b, ans - b]), ['차례대로 더하지 말고, 맨 앞과 맨 뒤를 짝지어 봐요.', a + ' + ' + b + ' = ' + (a + b) + ', ' + (a + 1) + ' + ' + (b - 1) + ' = ' + (a + b) + '. 짝의 합이 모두 같아요!', '수는 모두 ' + n + '개이니 짝은 ' + n / 2 + '쌍이에요.'], '합이 ' + (a + b) + '인 짝이 ' + n / 2 + '쌍. ' + (a + b) + ' × ' + n / 2 + ' = <b>' + ans + '</b>', [a, b]); }
    if (lv === 8) { a = ri(R, 1, 12); n = ri(R, 50, 200); if (n % 12 === 0) n += 5; x = (a + n - 1) % 12 + 1; k = [x]; shuf(R, range(12)).forEach(function (v) { if (k.length < 4 && k.indexOf(v + 1) < 0) k.push(v + 1); }); return q('clockn', '시계가 지금 <b>' + a + '시</b>예요. <b>' + n + '시간 뒤</b> 시계의 짧은바늘은 몇 시를 가리킬까요?', pc(R, k.map(function (v) { return v + '시'; })), ['짧은바늘은 몇 시간마다 제자리로 돌아올까요?', '12시간은 없는 것과 같아요. ' + n + ' ÷ 12의 나머지만 봐요.', '나머지는 ' + n % 12 + idaN(n % 12) + ' ' + a + '시에서 그만큼만 더 가요.'], n + ' ÷ 12의 나머지는 ' + n % 12 + '. ' + a + '시에서 ' + n % 12 + '시간 뒤는 <b>' + x + '시</b>', [a, n]); }
    if (lv === 9) { n = ri(R, 12, 30); k = ri(R, 1, 4); ans = n - k; x = ['', '절반', '4분의 1', '8분의 1', '16분의 1'][k]; return q('pond', '연꽃이 날마다 <b>두 배</b>로 늘어 <b>' + n + '일째</b>에 연못을 꽉 채웠어요. 연못의 <b>' + x + '</b>이 찬 날은 며칠째였을까요?'.replace('</b>이 찬', '</b>' + (k === 1 || k > 2 || k === 2 ? '이' : '') + ' 찬'), nums(R, ans, [k === 1 ? Math.floor(n / 2) : Math.round(n / Math.pow(2, k)), ans - 1, ans + 1, n - 2 * k], '일째'), ['앞에서부터 세지 말고, 꽉 찬 날에서 거꾸로 가 봐요.', '하루 전에는 지금의 절반이었어요.', '절반을 몇 번 해야 ' + x + '이 될까요? 그만큼 날을 거꾸로 가요.'], '하루 거꾸로 갈 때마다 절반! ' + n + ' − ' + k + ' = <b>' + ans + '일째</b>', [n, k]); }
    n = ri(R, 5, 12); ans = n * (n + 1) / 2 + 1; return q('cuts', '둥근 피자를 <b>곧게 ' + n + '번</b> 잘라요. 조각의 크기는 달라도 돼요. 조각은 <b>가장 많으면</b> 몇 개일까요?', nums(R, ans, [2 * n, ans - 1, ans - n, n * n], '조각'), ['1번, 2번, 3번 자를 때를 직접 그려서 세어 봐요. 가운데로만 자르면 손해예요.', '1번에 2조각, 2번에 4조각, 3번에 7조각. 늘어나는 수를 봐요.', n + '번째 칼은 앞의 칼자국 ' + (n - 1) + '개를 모두 지나며 ' + n + '조각을 새로 만들어요.'], '처음 1조각에서 1, 2, 3, …, ' + n + '조각씩 늘어요. 1 + ' + n * (n + 1) / 2 + ' = <b>' + ans + '조각</b>', n);
  };

  /* =================== 단서로 추리 =================== */
  function rkOK(c, p) { var a = p.indexOf(c.x), b = p.indexOf(c.y); return c.t === 'bf' ? a < b : c.t === 'gap' ? Math.abs(a - b) === c.k + 1 : c.t === 'no' ? a !== c.k : b === a + 1; }
  function rdOK(c, p) { var n = p.length, a = p.indexOf(c.x), b = p.indexOf(c.y), d = (b - a + n) % n; return c.t === 'rt' ? d === 1 : c.t === 'nb' ? d === 1 || d === n - 1 : d !== 1 && d !== n - 1; }
  /* 두 친구가 반쪽씩 아는 카드: [물건, 색]. 토토는 물건, 뭉치는 색을 앎. 남는 카드들을 돌려줌 */
  function knows(C, deep) {
    function cnt(S, k, v) { return S.filter(function (c) { return c[k] === v; }).length; }
    var S = C.filter(function (c) { return cnt(C, 0, c[0]) > 1 && (!deep || C.every(function (d) { return d[0] !== c[0] || cnt(C, 1, d[1]) > 1; })); });
    var S2 = S.filter(function (c) { return cnt(C, 1, c[1]) > 1 && cnt(S, 1, c[1]) === 1; });
    return deep ? S2.filter(function (c) { return cnt(S2, 0, c[0]) === 1; }) : S2;
  }
  var COL4 = ['빨간', '파란', '노란', '초록'], DOT4 = ['#d8453b', '#3a80d6', '#f2b91f', '#4aa34a'];
  function gKnow(lv, T, R) {
    var C, r, all = [], deep = lv > 9, i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) all.push([i, j]);
    do { C = shuf(R, all).slice(0, deep ? ri(R, 7, 10) : ri(R, 6, 8)).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); r = knows(C, deep); } while (r.length !== 1);
    var A = r[0], nm = function (c) { return COL4[c[1]] + ' ' + T.items[c[0]][0]; }, o = [A].concat(shuf(R, C.filter(function (c) { return c !== A; })).slice(0, 3));
    return q(deep ? 'know3' : 'know2', '카드 한 장을 골라 <b>토토에게는 물건만, 뭉치에게는 색만</b> 몰래 알려 줬어요. 둘의 말을 듣고 카드를 맞혀 봐요!', pc(R, o.map(nm)),
      ['"모르겠어"도 단서예요! 바로 알 수 있는 카드였다면 모르겠다고 하지 않았을 거예요.', deep ? '토토는 뭉치가 모르는 것까지 확신해요. 그러니 토토의 물건에는 <b>한 장뿐인 색</b>이 하나도 없어요.' : '토토의 첫마디로, 카드가 한 장뿐인 물건을 지워요.', deep ? '그렇게 남은 물건만 놓고, 이번에는 한 장만 남은 색을 찾아요. 그다음 한 번 더!' : '남은 카드 가운데 색이 한 장뿐인 것을 찾아요. 그 색은 처음에는 여러 장이었어요.'],
      (deep ? '토토의 말로 물건이 줄고, 뭉치의 말로 색이 정해지고, 마지막 말로 하나가 남아요. ' : '한 장뿐인 물건을 지우면, 뭉치가 바로 알 수 있는 색은 하나예요. ') + '카드는 <b>' + nm(A) + '</b>!', { C: C, A: A, o: o, deep: deep },
      rows(range(4).filter(function (i) { return C.some(function (c) { return c[0] === i; }); }).map(function (i) { return T.items[i][1] + ' ' + T.items[i][0] + ': ' + C.filter(function (c) { return c[0] === i; }).map(function (c) { return '<span style="color:' + (c[1] === 2 ? '#b98500' : DOT4[c[1]]) + '">' + COL4[c[1]].replace(/간$/, '강').replace('파란', '파랑').replace('노란', '노랑') + '</span>'; }).join(' · '); })) +
      say([WHO[0], WHO[1]].concat(deep ? [WHO[0]] : []), deep ? ['나는 모르겠어. 그런데 뭉치도 모르는 게 확실해.', '처음에는 몰랐는데, 이제 알겠어!', '그럼 나도 알겠어!'] : ['나는 모르겠어.', '처음에는 나도 몰랐는데, 이제 알겠어!']));
  }
  HP.clue = function (lv, T, R) {
    var A, cl, c, W, k, i, j, all, solve, x;
    if (lv > 8) return gKnow(lv, T, R);
    if (lv === 7) {
      all = perms(5); W = shuf(R, FIVE); solve = function (cl) { return all.filter(function (p) { return cl.every(function (c) { return rkOK(c, p); }); }); };
      do { A = pick(R, all); c = []; for (i = 0; i < 5; i++) { c.push({ t: 'no', x: i, k: ri(R, 0, 4) }); for (j = 0; j < 5; j++) if (i !== j) { c.push({ t: 'bf', x: i, y: j }); if (i < j) c.push({ t: 'gap', x: i, y: j, k: Math.abs(A.indexOf(i) - A.indexOf(j)) - 1 }); } } c = shuf(R, c.filter(function (z) { return rkOK(z, A) && !(z.t === 'gap' && z.k > 2); })); cl = H.least(R, c, solve); } while (solve(cl).length !== 1 || cl.length > 5 || cl.length < 4 || !cl.some(function (z) { return z.t === 'gap'; }));
      k = ri(R, 1, 3); x = W[A[k]]; cl = shuf(R, cl); var p7 = q('rank', '다섯 친구가 달리기를 했어요(같은 등수는 없어요). <b>' + (k + 1) + '등</b>은 누구일까요?', pc(R, [x].concat(shuf(R, W.filter(function (w) { return w !== x; })).slice(0, 3)).map(function (w) { return w[1] + ' ' + w[0]; })), ['1등부터 5등까지 빈칸 다섯 개를 그려 놓고 시작해요.', '"사이에 몇 명" 단서가 놓일 수 있는 자리는 몇 군데뿐이에요. 그것부터 해 봐요.', '귀띔! 1등은 ' + H.ida(W[A[0]][0])], '등수는 <b>' + A.map(function (i) { return W[i][0]; }).join(' → ') + '</b>. 이때만 단서가 모두 맞아요.', { cl: cl, k: k, W: W.map(function (w) { return w[0]; }) });
      p7.clues = cl.map(function (z) { var a = W[z.x][0], b = z.y != null && W[z.y][0]; return z.t === 'bf' ? eun(a) + ' ' + b + '보다 먼저 들어왔어요.' : z.t === 'gap' ? gwa(a) + ' ' + b + (z.k ? ' 사이에 ' + z.k + '명이 있어요.' : '의 등수는 바로 붙어 있어요.') : eun(a) + ' ' + (z.k + 1) + '등이 아니에요.'; }); return p7;
    }
    all = perms(4).map(function (p) { return [0].concat(p.map(function (v) { return v + 1; })); }); W = [WHO[0]].concat(shuf(R, FIVE.slice(1))); solve = function (cl) { return all.filter(function (p) { return cl.every(function (c) { return rdOK(c, p); }); }); };
    do { A = pick(R, all); c = []; for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) if (i !== j) { if (R() < .3) c.push({ t: 'rt', x: i, y: j }); if (i < j) { c.push({ t: 'nb', x: i, y: j }); c.push({ t: 'far', x: i, y: j }); } } cl = H.least(R, shuf(R, c.filter(function (z) { return rdOK(z, A); })), solve); } while (solve(cl).length !== 1 || cl.length > 5 || cl.length < 3 || cl.filter(function (z) { return z.t === 'rt'; }).length !== 1 || cl.some(function (z) { return z.t === 'rt' && !z.x; }));
    k = pick(R, [1, 4]); x = W[A[k]]; var p8 = q('round', '다섯 친구가 <b>둥근 탁자</b>에 가운데를 보고 앉았어요. 토토의 바로 <b>' + (k === 1 ? '오른쪽' : '왼쪽') + '</b>에 앉은 친구는?', pc(R, [x].concat(W.slice(1).filter(function (w) { return w !== x; })).map(function (w) { return w[1] + ' ' + w[0]; })), ['둥근 탁자에는 처음과 끝이 없어요. 토토를 한 자리에 앉혀 놓고 시작해요.', '자리는 다섯이니 옆자리는 둘, 떨어진 자리도 둘이에요. "옆이 아니에요"는 곧 "떨어진 자리"예요.', '귀띔! 토토의 ' + (k === 1 ? '왼쪽' : '오른쪽') + '은 ' + H.ida(W[A[5 - k]][0])], '토토부터 오른쪽으로 돌면 <b>' + A.map(function (i) { return W[i][0]; }).join(' → ') + '</b>, 그리고 다시 토토예요.', { cl: cl, k: k, W: W.map(function (w) { return w[0]; }) });
    p8.clues = shuf(R, cl).map(function (z) { var a = W[z.x][0], b = W[z.y][0]; return z.t === 'rt' ? a + '의 바로 오른쪽은 ' + H.ida(b) : gwa(a) + ' ' + eun(b) + (z.t === 'nb' ? ' 바로 옆에 앉았어요.' : ' 옆자리가 아니에요.'); }); return p8;
  };
  function bulls(a, g) { var s = 0, b = 0; g.forEach(function (x, i) { if (a[i] === x) s++; else if (a.indexOf(x) >= 0) b++; }); return [s, b]; }
  function around(k, w) { var o = [], x = k % w, y = Math.floor(k / w), i, j; for (i = -1; i < 2; i++) for (j = -1; j < 2; j++) if ((i || j) && x + j >= 0 && x + j < w && y + i >= 0 && y + i < w) o.push((y + i) * w + x + j); return o; }
  HA.clue = function (lv, T, R) {
    var A, all, gs, S, o, i, a, b, N, f, k, t;
    if (lv === 7) {
      all = []; for (i = 0; i < 216; i++) { t = [Math.floor(i / 36) + 1, Math.floor(i / 6) % 6 + 1, i % 6 + 1]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) all.push(t); }
      do { A = pick(R, all); gs = shuf(R, all).slice(0, ri(R, 3, 4)); S = all.filter(function (x) { return gs.every(function (g) { return String(bulls(x, g)) === String(bulls(A, g)); }); }); } while (S.length !== 1 || gs.some(function (g) { return bulls(A, g)[0] > 1; }));
      o = all.filter(function (x) { return x !== A; }).map(function (x) { return [gs.filter(function (g) { return String(bulls(x, g)) !== String(bulls(A, g)); }).length + R() * .5, x]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 3).map(function (x) { return x[1]; });
      return q('bulls', '1부터 6까지의 <b>서로 다른 숫자 세 개</b>로 만든 비밀번호예요. 숫자와 자리가 모두 맞으면 ⭕, 숫자만 맞고 자리가 틀리면 🔺예요. 비밀번호는?', pc(R, [A].concat(o).map(function (x) { return x.join(' '); })), ['⭕와 🔺를 더한 수는 "들어 있는 숫자의 수"예요. 어떤 숫자가 들어가는지부터 찾아요.', '보기를 하나씩 비밀번호라고 생각하고, 줄마다 ⭕와 🔺가 똑같이 나오는지 맞춰 봐요.', '귀띔! 첫 숫자는 ' + A[0] + idaN(A[0])], '<b>' + A.join(' ') + '</b>일 때만 ' + gs.length + '줄이 모두 맞아요.', { g: gs.map(function (g) { return [g, bulls(A, g)]; }) }, rows(gs.map(function (g) { var r = bulls(A, g); return g.join(' ') + ' → ⭕ ' + r[0] + ' · 🔺 ' + r[1]; })));
    }
    if (lv === 8) {
      f = [['가나 + 가', function (a, b) { return 11 * a + b; }], ['가나 + 가가', function (a, b) { return 21 * a + b; }], ['가나 + 나나', function (a, b) { return 10 * a + 12 * b; }], ['가가 + 나나 + 가', function (a, b) { return 12 * a + 11 * b; }]];
      do { k = ri(R, 0, 3); a = ri(R, 1, 9); b = ri(R, 1, 9); N = f[k][1](a, b); S = 0; for (i = 1; i < 10; i++) for (t = 1; t < 10; t++) if (i !== t && f[k][1](i, t) === N) S++; } while (a === b || S !== 1);
      o = [a]; shuf(R, [b, a + 1, a - 1, a + 2, a - 2, 3, 7]).forEach(function (x) { if (o.length < 4 && x > 0 && x < 10 && o.indexOf(x) < 0) o.push(x); });
      return q('letters', '글자마다 1부터 9까지의 <b>서로 다른 숫자</b>가 숨어 있어요. 가나는 십의 자리가 가, 일의 자리가 나인 수예요. <b>가</b>는 얼마일까요?', pc(R, o), ['십의 자리는 10개씩, 일의 자리는 1개씩이에요. "가"가 모두 몇 번 더해졌는지 세어 봐요.', '식을 풀어 쓰면 가가 ' + [11, 21, 10, 12][k] + '번, 나가 ' + [1, 1, 12, 11][k] + '번 더해진 거예요.', '귀띔! 나는 ' + b + idaN(b)], '가 = <b>' + a + '</b>, 나 = ' + b + '. 넣어 보면 정확히 ' + N + iN(N) + ' 돼요.', { k: k, N: N }, rows([f[k][0] + ' = ' + N]));
    }
    if (lv === 9) {
      var w, s0, s1, kb, km, ws, fr; do {
        a = ri(R, 1, 3); b = ri(R, 1, 3); ws = bits(3).filter(function (v) { return sum(v) <= a && 3 - sum(v) <= b; }); if (a + b < 4) { ws = []; continue; }         /* v = [앞, 가운데, 뒤] 1 빨강 */
        w = pick(R, ws); kb = function (v) { return ws.filter(function (u) { return u[0] === v[0] && u[1] === v[1]; }).length === 1; }; s0 = kb(w); S = ws.filter(function (v) { return kb(v) === s0; }); km = function (v) { var l = S.filter(function (u) { return u[0] === v[0]; }); return l.every(function (u) { return u[1] === v[1]; }); }; s1 = km(w); S = S.filter(function (v) { return km(v) === s1; }); fr = S.every(function (v) { return v[0] === S[0][0]; }) ? S[0][0] : 2;
      } while (!ws.length || (fr === 2 && R() < .7));
      o = ['파란 모자', '빨간 모자', '알 수 없어요']; return q('hats', '상자에 <b>빨간 모자 ' + a + '개, 파란 모자 ' + b + '개</b>가 있었어요. 셋이 한 줄로 서서 하나씩 썼어요. 모두 <b>자기 앞의 모자만</b> 보여요. 차례로 말했다면, 아무것도 안 보이는 <b>맨 앞</b> 친구의 모자는?', pc(R, [o[fr]].concat(o.filter(function (_, i) { return i !== fr; }))), ['맨 뒤 친구는 모자 두 개를 봐요. 어떤 두 개를 봐야 자기 모자를 바로 알 수 있을까요?', s0 ? '맨 뒤가 알았다면, 앞의 둘이 한 가지 색을 모두 써 버린 거예요.' : '맨 뒤가 모른다면, 앞의 둘이 한 가지 색을 모두 써 버린 것은 아니에요.', '가운데 친구는 맨 뒤의 말과 맨 앞의 모자를 함께 생각해요. 맨 앞이 빨강일 때와 파랑일 때를 따로 해 봐요.'],
        fr === 2 ? '두 말을 모두 지키는 경우를 찾아보면 맨 앞이 빨강일 수도, 파랑일 수도 있어요. 그래서 <b>알 수 없어요</b>.' : '다른 색이었다면 둘이 그렇게 말할 수 없어요. 그래서 맨 앞은 <b>' + o[fr] + '</b>!', { r: a, b: b, s0: s0, s1: s1 }, say([['맨 뒤', '🐻'], ['가운데', '🐶']], [s0 ? '내 모자 색을 알겠어!' : '내 모자 색을 모르겠어.', s1 ? '나는 알겠어!' : '나도 모르겠어.'.replace('나도', s0 ? '나는' : '나도')]));
    }
    var hid, g, cer, ok, lab; do {
      hid = shuf(R, range(16)).slice(0, 7).sort(function (x, y) { return x - y; }); A = {}; shuf(R, hid).slice(0, 3).forEach(function (k) { A[k] = 1; }); g = range(16).map(function (k) { return hid.indexOf(k) >= 0 ? -1 : around(k, 4).filter(function (z) { return A[z]; }).length; });
      S = bits(7).filter(function (v) { return g.every(function (n, k) { return n < 0 || around(k, 4).filter(function (z) { var h = hid.indexOf(z); return h >= 0 && v[h]; }).length === n; }); });
      cer = range(7).filter(function (i) { return S.every(function (v) { return v[i]; }); }); ok = range(7).filter(function (i) { return cer.indexOf(i) < 0; });
    } while (!cer.length || ok.length < 3);
    o = [pick(R, cer)].concat(shuf(R, ok).slice(0, 3)); lab = o.slice().sort(function (x, y) { return x - y; }); k = o[0]; o = lab.map(function (i) { return '가나다라'[lab.indexOf(i)]; });
    return q('mine', '숫자는 <b>둘레 여덟 칸</b>에 숨은 보석의 수예요. 가~라 가운데 보석이 <b>꼭 있는</b> 칸은?', { c: o, a: lab.indexOf(k) }, ['0이 있으면 그 둘레에는 보석이 없어요. 거기부터 지워요.', '숫자와 둘레의 안 열린 칸 수가 같으면, 그 칸은 모두 보석이에요.', '보기 칸에 보석이 <b>없다고</b> 생각해 봐요. 숫자와 안 맞으면 꼭 있는 거예요.'], '<b>' + o[lab.indexOf(k)] + '</b>에 보석이 없다면 둘레의 숫자와 맞출 수 없어요. 나머지는 있을 수도 없을 수도 있거나, 아예 없어요.', { g: g, hid: hid, lab: lab }, '<table class="lg-tb lg-mine">' + range(4).map(function (y) { return '<tr>' + range(4).map(function (x) { var z = y * 4 + x, h = hid.indexOf(z), l = lab.indexOf(h); return h < 0 ? '<td>' + g[z] + '</td>' : '<td class="q">' + (l >= 0 ? '가나다라'[l] : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>');
  };

  /* =================== 참말 거짓말 =================== */
  var TY = ['참말쟁이', '거짓말쟁이', '변덕쟁이'];
  function cmpOK(s, v) { var a = v[s.a] === s.p, b = v[s.b] === s.q; return s.t === 'or' ? a || b : s.t === 'and' ? a && b : s.t === 'if' ? !a || b : s.t === 'same' ? v[s.a] === v[s.b] : v[s.a] !== v[s.b]; }      /* v 1 참말쟁이 0 거짓말쟁이 */
  function cmpText(s, i, W) { var n = function (k) { return k === i ? '내' : W[k][0]; }, ga = function (k) { return k === i ? '내가' : iga(W[k][0]); }, nn = function (k) { return k === i ? '나는' : eun(W[k][0]); }, w = function (p) { return p ? '참말쟁이' : '거짓말쟁이'; }; void n;
    return s.t === 'or' ? ga(s.a) + ' ' + w(s.p) + '이거나, ' + ga(s.b) + ' ' + w(s.q) + '야.' : s.t === 'and' ? nn(s.a) + ' ' + w(s.p) + '이고, ' + nn(s.b) + ' ' + w(s.q) + '야.' : s.t === 'if' ? '만약 ' + ga(s.a) + ' ' + w(s.p) + '라면, ' + nn(s.b) + ' ' + w(s.q) + '야.' : (s.a === i ? '나와' : gwa(W[s.a][0])) + ' ' + nn(s.b) + (s.t === 'same' ? ' 같은 편이야.' : ' 서로 다른 편이야.'); }
  function gComp(lv, R) {
    var n = lv === 8 ? 3 : 4, W = shuf(R, WHO).slice(0, n), st, S, v, i; do { st = range(n).map(function () { var x = shuf(R, range(n)), z = R(); return { t: z < .25 ? 'or' : z < .5 ? 'and' : z < .75 ? 'if' : z < .88 ? 'same' : 'diff', a: x[0], p: ri(R, 0, 1), b: x[1], q: ri(R, 0, 1) }; }); S = bits(n).filter(function (v) { return st.every(function (s, i) { return cmpOK(s, v) === !!v[i]; }); }); } while (S.length !== 1 || !sum(S[0]) || sum(S[0]) === n || st.filter(function (s) { return s.t === 'same' || s.t === 'diff'; }).length > 1 || (lv > 9 && !st.some(function (s) { return s.t === 'if'; })));
    v = S[0]; var nm = function (u) { return W.filter(function (_, i) { return u[i]; }).map(function (w) { return w[0]; }).join(', '); }; i = v.indexOf(0);
    return q('comp', '<b>참말쟁이</b>는 늘 참말만, <b>거짓말쟁이</b>는 늘 거짓말만 해요. 참말쟁이를 모두 고르면?', pc(R, [v].concat(shuf(R, bits(n).filter(function (u) { return sum(u) && String(u) !== String(v); })).slice(0, 3)).map(nm)), ['"이고"는 둘 다 맞아야 참말, "이거나"는 하나만 맞아도 참말이에요.', '"만약 ~라면" 말은 앞이 맞는데 뒤가 틀릴 때만 거짓말이에요.', '귀띔! ' + eun(W[i][0]) + ' 거짓말쟁이예요. 그 말을 통째로 뒤집어 봐요.'], '참말쟁이는 <b>' + nm(v) + '</b>. 참말쟁이의 말은 모두 맞고, 나머지의 말은 모두 틀려요. 다른 경우는 어딘가에서 어긋나요.', { st: st, W: W.map(function (w) { return w[0]; }) }, say(W, st.map(function (s, i) { return cmpText(s, i, W); })));
  }
  function srOK(s, v) { return s.t === 'cnt' ? sum(v) === s.k : s.t === 'F' ? !v[s.x] : s.t === 'T' ? !!v[s.x] : s.t === 'or' ? v[s.x] + v[s.y] > 0 : v[s.x] + v[s.y] < 2; }
  HP.truth = function (lv, T, R) {
    var W, st, S, A, all, x, n = 4;
    if (lv === 8 || lv === 10) return gComp(lv, R);
    if (lv === 7) {
      W = shuf(R, WHO).slice(0, 3); all = perms(3); do { st = range(3).map(function (i) { return { x: R() < .4 ? i : pick(R, range(3).filter(function (k) { return k !== i; })), t: ri(R, 0, 2), no: R() < .35 }; }); S = all.filter(function (p) { return st.every(function (s, i) { var ok = (p[s.x] === s.t) !== s.no; return p[i] === 2 || ok === (p[i] === 0); }); }); } while (S.length !== 1 || st.filter(function (s, i) { return s.x === i; }).length > 2);
      A = S[0]; x = A.indexOf(0);
      return q('three', '한 명은 늘 참말만 하는 <b>참말쟁이</b>, 한 명은 늘 거짓말만 하는 <b>거짓말쟁이</b>, 한 명은 마음대로 말하는 <b>변덕쟁이</b>예요. 참말쟁이는 누구일까요?', pc(R, [x].concat(range(3).filter(function (k) { return k !== x; })).map(function (k) { return W[k][1] + ' ' + W[k][0]; })), ['변덕쟁이의 말은 믿을 수도, 뒤집을 수도 없어요. 참말쟁이 자리부터 정해 봐요.', '한 명을 참말쟁이라고 해 보고, 그 말대로 나머지를 정해 봐요.', '귀띔! 변덕쟁이는 ' + H.ida(W[A.indexOf(2)][0])], W.map(function (w, i) { return w[0] + ' – <b>' + TY[A[i]] + '</b>'; }).join(', ') + '. 이때만 앞뒤가 맞아요.', { st: st, W: W.map(function (w) { return w[0]; }) }, say(W, st.map(function (s, i) { return (s.x === i ? '나는' : eun(W[s.x][0])) + ' ' + TY[s.t] + (s.no ? '가 아니야.' : '야.'); })));
    }
    do { st = range(n).map(function (i) { var o = shuf(R, range(n).filter(function (k) { return k !== i; })), z = R(); return z < .35 ? { t: 'cnt', k: ri(R, 1, 3) } : z < .6 ? { t: 'F', x: o[0] } : z < .75 ? { t: 'T', x: o[0] } : { t: z < .88 ? 'or' : 'nand', x: Math.min(o[0], o[1]), y: Math.max(o[0], o[1]) }; }); S = bits(n).filter(function (v) { return st.every(function (s, i) { return srOK(s, v) === !!v[i]; }); }); } while (S.length !== 1 || !sum(S[0]) || !st.some(function (s) { return s.t === 'cnt'; }) || st.some(function (s, i) { return st.some(function (t, j) { return j < i && JSON.stringify(s) === JSON.stringify(t); }); }));
    A = S[0]; var nm = function (u) { return range(n).filter(function (i) { return u[i]; }).map(function (i) { return NO[i]; }).join(' '); }; x = A.indexOf(0) < 0 ? 0 : A.indexOf(0);
    return q('selfref', '네 문장이 <b>서로에 대해</b> 말하고 있어요. 참인 문장을 모두 고르면?', pc(R, [A].concat(shuf(R, bits(n).filter(function (u) { return sum(u) && String(u) !== String(A); })).slice(0, 3)).map(nm)), ['한 문장을 참이라고 정하고 끝까지 따라가 봐요. 어긋나면 거짓이에요.', '"참인 문장은 딱 몇 개" 문장은, 다 정한 다음에 정말 그런지 세어 봐요.', '귀띔! ' + NO[x] + '번 문장은 ' + (A[x] ? '참' : '거짓') + '이에요.'], '참인 문장은 <b>' + nm(A) + '</b>. 이렇게 정할 때만 네 문장이 모두 앞뒤가 맞아요.', { st: st }, rows(st.map(function (s, i) { var a = s.x != null && NO[s.x] + '번', b = s.y != null && NO[s.y] + '번'; return NO[i] + ' ' + (s.t === 'cnt' ? '참인 문장은 딱 ' + s.k + '개다.' : s.t === 'F' ? a + '은 거짓이다.' : s.t === 'T' ? a + '은 참이다.' : s.t === 'or' ? a + '과 ' + b + ' 중 적어도 하나는 참이다.' : a + '과 ' + b + '이 둘 다 참인 것은 아니다.'); })));
  };
  HA.truth = function (lv, T, R) {
    var n, k, a, b, st, S, c, ans, o, v;
    if (lv === 7) {
      k = ri(R, 0, 1); n = k ? 2 * ri(R, 3, 10) : ri(R, 5, 20); ans = k ? n / 2 : 1;
      return q('selfn', n + '명이 한 줄로 섰어요. 모두 참말쟁이이거나 거짓말쟁이예요. <b>1번째</b>는 "거짓말쟁이는 ' + (k ? '적어도' : '딱') + ' 1명", <b>2번째</b>는 "' + (k ? '적어도' : '딱') + ' 2명", … <b>' + n + '번째</b>는 "' + (k ? '적어도' : '딱') + ' ' + n + '명"이라고 말해요. <b>참말쟁이</b>는 몇 명일까요?', nums(R, ans, k ? [1, n - 1, ans - 1, ans + 1] : [n - 1, 2, Math.floor(n / 2)], '명'), [k ? '몇 번째까지 참말이면, 그 뒤는 어떻게 될까요?' : '"딱 1명"과 "딱 2명"이 함께 참일 수 있을까요?', k ? '거짓말쟁이가 10명이라면 1번째부터 10번째까지의 말이 모두 참이에요.' : '서로 다른 말이라 참말은 많아야 한 명이에요. 그러면 거짓말쟁이는 몇 명일까요?', k ? '그래서 참말쟁이의 수와 거짓말쟁이의 수가 똑같아야 해요.' : '거짓말쟁이가 ' + (n - 1) + '명이면, 그렇게 말한 딱 한 친구의 말이 맞아요.'], k ? '거짓말쟁이 수만큼 앞에서부터 참말이 돼요. 둘이 같아야 하니 ' + n + '의 반, <b>' + ans + '명</b>' : '참말쟁이는 <b>1명</b>. ' + (n - 1) + '번째 친구만 맞는 말을 했어요.', [n, k]);
    }
    if (lv === 8) {
      var ok = function (s, c) { return s[0] ? c !== s[1] : c === s[1]; }; do { st = range(3).map(function () { return [[ri(R, 0, 1), ri(R, 0, 2)], [ri(R, 0, 1), ri(R, 0, 2)]]; }); S = range(3).filter(function (c) { return st.every(function (s) { return ok(s[0], c) !== ok(s[1], c); }); }); } while (S.length !== 1 || st.some(function (s) { return s[0][1] === s[1][1]; }) || String(st[0]) === String(st[1]) || String(st[1]) === String(st[2]) || String(st[0]) === String(st[2]));
      c = S[0]; var tx = function (s, i) { return '보물은 ' + (s[1] === i ? '여기' : s[1] + 1 + '번 상자에') + (s[0] ? ' 없다.' : ' 있다.'); }; a = (c + 1) % 3; b = range(3).filter(function (i) { return ok(st[i][0], a) === ok(st[i][1], a); })[0];
      return q('label2', '상자마다 쪽지가 두 줄이에요. 상자마다 <b>한 줄은 참말, 한 줄은 거짓말</b>이에요. 보물은 어느 상자에 있을까요?', pc(R, [c].concat(range(3).filter(function (k) { return k !== c; })).map(function (k) { return k + 1 + '번 상자'; })), ['보물이 1번에 있다고 해 보고, 상자마다 참말이 딱 한 줄인지 세어 봐요.', '두 줄이 모두 참이거나 모두 거짓이면, 거기에는 보물이 없어요.', a + 1 + '번에 있다고 하면 ' + (b + 1) + '번 상자의 두 줄이 모두 ' + (ok(st[b][0], a) ? '참' : '거짓') + '이 돼요. 그래서 아니에요.'], '<b>' + (c + 1) + '번</b>일 때만 상자마다 참말과 거짓말이 한 줄씩이에요.', { st: st }, rows(st.map(function (s, i) { return i + 1 + '번: ' + tx(s[0], i) + ' / ' + tx(s[1], i); })));
    }
    if (lv === 9) {
      v = ri(R, 0, 3); k = ri(R, 0, 1); a = pick(R, ['마을', '보물섬', '샘물', '도서관']); var LR = ['왼쪽', '오른쪽'], YN = ['예', '아니요'];
      ans = v === 0 ? k : v === 1 ? 1 - k : v === 2 ? 2 : k; o = LR.concat('알 수 없어요');
      var Q9 = ['"만약 내가 \'왼쪽 길이 ' + a + '로 가니?\' 하고 물으면, 너는 \'예\'라고 대답할 거니?"', '"저 친구에게 ' + a + ' 가는 길을 물으면 어느 쪽이라고 할까?"', '"왼쪽 길이 ' + a + '로 가니?"', '"만약 내가 \'' + a + ' 가는 길은 어느 쪽이니?\' 하고 물으면, 너는 어느 쪽이라고 할 거니?"'][v].replace('샘물로', '샘물로').replace('도서관로', '도서관으로').replace('보물섬로', '보물섬으로').replace('마을로', '마을로');
      return q('fork', (v === 1 ? '갈림길에 <b>늘 참말만 하는 친구와 늘 거짓말만 하는 친구가 한 명씩</b> 있는데, 누가 누구인지 몰라요. 한 명에게 물었어요.' : '갈림길에 친구 한 명이 있어요. <b>늘 참말만 하거나 늘 거짓말만</b> 하는데, 어느 쪽인지 몰라요.') + ' 대답이 <b>"' + (v % 2 ? LR[k] : YN[k]) + '"</b>' + (v % 2 || k === 0 ? '' : '') + '였다면, ' + a + ' 가는 길은?', pc(R, [o[ans]].concat(o.filter(function (_, i) { return i !== ans; }))), ['참말쟁이였을 때와 거짓말쟁이였을 때를 따로 해 봐요.', v === 1 ? '참말쟁이는 거짓말을 그대로 전하고, 거짓말쟁이는 참말을 뒤집어 전해요.' : v === 2 ? '거짓말쟁이라면 똑같은 대답이 무슨 뜻일까요?' : '거짓말쟁이는 "내가 할 대답"에 대해서도 거짓말을 해요. 두 번 뒤집으면?', v === 1 ? '둘을 거치면 거짓말이 꼭 한 번 섞여요. 그래서 대답은 늘 틀린 길이에요.' : v === 2 ? '두 경우의 길이 서로 다르면 아직 모르는 거예요.' : '두 번 뒤집으면 제자리! 그래서 대답을 그대로 믿으면 돼요.'],
        v === 1 ? '누구에게 물어도 틀린 길을 말해요. 그래서 반대쪽, <b>' + o[ans] + '</b>!' : v === 2 ? '참말쟁이라면 ' + LR[k] + ', 거짓말쟁이라면 ' + LR[1 - k] + '이에요. 그래서 <b>알 수 없어요</b>.' : '거짓말을 두 번 하면 참이 돼요. 누구에게 물어도 <b>' + o[ans] + '</b>이 맞아요.', { v: v, k: k }, rows([Q9]));
    }
    n = ri(R, 4, 8); k = ri(R, 2, n - 1); return q('muddy', n + '명이 둘러앉았고 그 가운데 <b>' + k + '명이 빨간 모자</b>예요. 모두 똑똑하고, <b>남의 모자만</b> 보여요. 선생님이 "빨간 모자가 적어도 한 명 있어요. 자기 모자가 빨간색인 것을 알면 손들어요!"를 <b>되풀이해</b> 물어요. 몇 번째 물음에 처음으로 손을 들까요?', nums(R, k, [1, k - 1, k + 1, n], '번째'), ['빨간 모자가 딱 1명이라면? 그 친구 눈에는 빨간 모자가 하나도 안 보여요.', '2명이라면 서로 하나씩 봐요. 첫 번째 물음에 아무도 손을 안 든 것이 단서가 돼요.', '1명이면 1번째, 2명이면 2번째. 한 명 늘 때마다 한 번씩 늦어져요.'], '빨간 모자 친구는 다른 빨간 모자를 ' + (k - 1) + '개 봐요. ' + (k - 1) + '번째까지 아무도 손을 안 들면 자기도 빨강인 것을 알아요. 그래서 <b>' + k + '번째</b>!', [n, k]);
  };

  /* =================== 차례와 계획 =================== */
  function john(o, j) { var a = 0, b = 0; o.forEach(function (i) { a += j[i][0]; b = Math.max(a, b) + j[i][1]; }); return b; }
  var P5 = [[100, 18], [182, 78], [150, 172], [50, 172], [18, 78]], E8 = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [1, 3], [0, 3]];
  function net(w) { var l = '가나다라마'; return '<svg class="lg-map" style="width:270px" viewBox="0 0 200 192" aria-hidden="true">' + E8.map(function (e) { return '<path d="M' + P5[e[0]] + 'L' + P5[e[1]] + '" stroke="#c99658" stroke-width="4"/>'; }).join('') + E8.map(function (e, i) { var t = i < 5 ? .5 : [0, 0, 0, 0, 0, .3, .42, .62][i], x = P5[e[0]][0] * (1 - t) + P5[e[1]][0] * t, y = P5[e[0]][1] * (1 - t) + P5[e[1]][1] * t; return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#fff" stroke="#d9722a" stroke-width="2"/><text x="' + x + '" y="' + (y + 5) + '" font-size="14" text-anchor="middle" font-family="Jua,sans-serif" fill="#a8551a">' + w[i] + '</text>'; }).join('') + P5.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="#bfe3f5" stroke="#4a90b8" stroke-width="2"/><text x="' + p[0] + '" y="' + (p[1] + 6) + '" font-size="16" text-anchor="middle" font-family="Jua,sans-serif" fill="#23485c">' + l[i] + '</text>'; }).join('') + '</svg>'; }
  function mst(w) { var g = range(5), s = 0, u = []; range(8).sort(function (a, b) { return w[a] - w[b]; }).forEach(function (i) { var a = g[E8[i][0]], b = g[E8[i][1]]; if (a !== b) { g = g.map(function (x) { return x === a ? b : x; }); s += w[i]; u.push(i); } }); return [s, u]; }
  function coinDP(C, n) { var d = [0], i; for (i = 1; i <= n; i++) d[i] = 1 + Math.min.apply(null, C.map(function (c) { return c <= i ? d[i - c] : 1e9; })); return d[n]; }
  function greedy(C, n) { var k = 0; C.slice().reverse().forEach(function (c) { k += Math.floor(n / c); n %= c; }); return k; }
  HP.plan = function (lv, T, R) {
    var j, o, best, w, r, C, n, a, d, l;
    if (lv === 7) {
      do { j = range(4).map(function () { return [ri(R, 1, 9), ri(R, 1, 9)]; }); a = perms(4).map(function (p) { return [john(p, j), p]; }).sort(function (x, y) { return x[0] - y[0]; }); best = a[0]; } while (john([0, 1, 2, 3], j) === best[0] || a[a.length - 1][0] - best[0] < 3);
      return q('johnson', '옷 네 벌을 <b>빨고 나서 말려요</b>. 세탁기도 건조기도 한 대라 한 번에 한 벌씩이에요. 차례를 잘 정하면 <b>가장 빨라도</b> 몇 분이 걸릴까요?', nums(R, best[0], [john([0, 1, 2, 3], j), a[a.length - 1][0], sum(j.map(function (x) { return x[0] + x[1]; })), best[0] - 1], '분'), ['건조기가 빈둥거리는 시간을 줄여야 해요. 처음에는 어떤 옷이 좋을까요?', '<b>빨기가 짧은 옷은 앞으로, 말리기가 짧은 옷은 뒤로</b> 보내요.', '이렇게 해 봐요: ' + best[1].map(function (i) { return '가나다라'[i]; }).join(' → ')], best[1].map(function (i) { return '가나다라'[i]; }).join(' → ') + ' 차례면 건조기가 가장 덜 쉬어요. 모두 <b>' + best[0] + '분</b>', { j: j }, tb(['', '빨기', '말리기'], j.map(function (x, i) { return ['가나다라'[i], x[0] + '분', x[1] + '분']; })));
    }
    if (lv === 8) {
      do { w = shuf(R, range(12)).slice(0, 8).map(function (x) { return x + 1; }); r = mst(w); } while (r[0] === sum(w.slice().sort(function (a, b) { return a - b; }).slice(0, 4)));
      return q('mst', '다섯 마을을 <b>모두 이어지게</b> 길을 놓아요. 수는 길을 놓는 값이에요. 돌아서 가도 되니, <b>가장 적게 들면</b> 얼마일까요?', nums(R, r[0], [sum(w.slice().sort(function (a, b) { return a - b; }).slice(0, 4)), sum(w.slice(0, 5)) - Math.max.apply(null, w.slice(0, 5)), r[0] + 2, sum(w)]), ['마을이 5개면 길은 4개만 있으면 돼요. 빙 도는 길은 하나를 빼도 이어져요.', '값이 싼 길부터 하나씩 골라요. 이미 이어진 마을끼리는 또 잇지 않아요.', '가장 싼 길은 ' + r[1].slice(0, 2).map(function (i) { return '가나다라마'[E8[i][0]] + '–' + '가나다라마'[E8[i][1]]; }).join(', ') + ' 쪽이에요. 여기서부터 이어 가요.'], r[1].map(function (i) { return '가나다라마'[E8[i][0]] + '–' + '가나다라마'[E8[i][1]] + '(' + w[i] + ')'; }).join(', ') + '. 모두 <b>' + r[0] + '</b>', { w: w }, net(w));
    }
    if (lv === 9) {
      do { C = pick(R, [[1, 4, 5], [1, 5, 8], [1, 6, 10], [1, 7, 10], [1, 3, 4], [1, 5, 7], [1, 6, 9]]); n = ri(R, 12, 45); a = coinDP(C, n); } while (greedy(C, n) === a || a > 8);
      o = []; d = n; while (d) { l = C.slice().reverse().filter(function (c) { return c <= d && coinDP(C, d - c) === coinDP(C, d) - 1; })[0]; o.push(l); d -= l; }
      return q('coins2', '요정 나라의 동전은 <b>' + C.join('닢, ') + '닢</b> 세 가지예요. <b>' + n + '닢</b>을 딱 맞게 낼 때 동전은 <b>가장 적으면</b> 몇 개일까요?', nums(R, a, [greedy(C, n), a - 1, a + 1, Math.ceil(n / C[2])], '개'), ['가장 큰 동전부터 쓰는 것이 늘 좋은 것은 아니에요!', '큰 동전부터 쓰면 ' + greedy(C, n) + '개예요. 큰 동전을 하나 덜 써 보면 어떨까요?', '작은 금액부터 "가장 적은 개수" 표를 만들어도 돼요. 마지막 동전이 ' + C.join(', ') + '닢일 때를 견주어요.'], o.join(' + ') + ' = ' + n + '. 그래서 <b>' + a + '개</b>. 큰 것부터 쓰면 ' + greedy(C, n) + '개나 들어요.', { C: C, n: n });
    }
    n = ri(R, 4, 5); a = range(n).map(function (i) { return range(i + 1).map(function () { return ri(R, 1, 9); }); }); d = a.map(function (r) { return r.slice(); }); for (j = n - 2; j >= 0; j--) for (o = 0; o <= j; o++) d[j][o] += Math.max(d[j + 1][o], d[j + 1][o + 1]);
    l = [a[0][0]]; o = 0; for (j = 1; j < n; j++) { if (d[j][o + 1] > d[j][o]) o++; l.push(a[j][o]); } var g = a[0][0]; w = 0; for (j = 1; j < n; j++) { if (a[j][w + 1] > a[j][w]) w++; g += a[j][w]; }
    return q('tri2', '맨 위에서 시작해 <b>바로 아래 왼쪽이나 오른쪽</b>으로 내려가며 수를 모아요. <b>가장 많이</b> 모으면 얼마일까요?', nums(R, d[0][0], [g, sum(a.map(function (r) { return Math.max.apply(null, r); })), d[0][0] - 1, d[0][0] + 2]), ['바로 앞의 큰 수만 따라가면 나중에 손해를 볼 수 있어요.', '거꾸로 생각해요. 맨 아랫줄 바로 위부터 "여기서 내려가면 가장 많이 얼마"를 적어 올라가요.', '아래에서 둘째 줄에 적을 수는 ' + d[n - 2].join(', ') + '. 이제 그 윗줄을 해 봐요.'], l.join(' + ') + ' = <b>' + d[0][0] + '</b>. 아래에서부터 좋은 쪽만 남기면 모든 길을 다 세지 않아도 돼요.', { a: a }, rows(a.map(function (r) { return r.join('&nbsp;&nbsp;&nbsp;'); })));
  };
  HA.plan = function (lv, T, R) {
    var a, b, W, n, S, k, best, g, d, i;
    if (lv === 7) {
      var IT = shuf(R, [['텐트', '⛺'], ['담요', '🧣'], ['손전등', '🔦'], ['책', '📖'], ['공', '⚽'], ['물통', '🍶'], ['사과', '🍎']]).slice(0, 5); IT = IT.map(function (x) { return x[0] === '담요' ? ['목도리', '🧣'] : x; }).map(function (x) { return x[0] === '목도리' ? ['모자', '🎩'] : x; });
      do { a = range(5).map(function () { return [ri(R, 1, 7), ri(R, 2, 12)]; }); W = ri(R, 8, 13); S = bits(5).filter(function (v) { return sum(v.map(function (x, i) { return x * a[i][0]; })) <= W; }).map(function (v) { return [sum(v.map(function (x, i) { return x * a[i][1]; })), v]; }).sort(function (x, y) { return y[0] - x[0]; }); best = S[0]; g = 0; k = W; range(5).sort(function (x, y) { return a[y][1] - a[x][1]; }).forEach(function (i) { if (a[i][0] <= k) { k -= a[i][0]; g += a[i][1]; } }); } while (g === best[0]);
      return q('bag', '가방에는 <b>' + W + 'kg</b>까지만 담을 수 있어요. 점수가 <b>가장 높게</b> 담으면 몇 점일까요?', nums(R, best[0], [g, S[1][0] === best[0] ? best[0] - 2 : S[1][0], sum(a.map(function (x) { return x[1]; })), best[0] + 1], '점'), ['점수가 높은 것부터 담으면 무거워서 다른 것을 못 담을 수 있어요.', '무게 1kg마다 몇 점인지 견주어 봐요. 그리고 가방이 꽉 차는지도 봐요.', '귀띔! ' + eun(IT[best[1].indexOf(1)][0]) + ' 꼭 들어가요.'], IT.filter(function (_, i) { return best[1][i]; }).map(function (x) { return x[0]; }).join(' + ') + '를 담으면 '.replace('를', H.bat(IT.filter(function (_, i) { return best[1][i]; }).slice(-1)[0][0]) ? '을' : '를') + '<b>' + best[0] + '점</b>. 점수만 보고 담으면 ' + g + '점이에요.', { a: a, W: W }, tb(['', '무게', '점수'], a.map(function (x, i) { return [IT[i][1] + ' ' + IT[i][0], x[0] + 'kg', x[1] + '점']; })));
    }
    if (lv === 8) {
      do { n = 6; a = range(n).map(function () { var s = ri(R, 9, 16); return [s, s + ri(R, 1, 4)]; }).sort(function (x, y) { return x[0] - y[0]; }); S = []; k = 0; a.slice().sort(function (x, y) { return x[1] - y[1]; }).forEach(function (x) { if (x[0] >= k) { S.push(x); k = x[1]; } }); g = 0; k = 0; a.forEach(function (x) { if (x[0] >= k) { g++; k = x[1]; } }); } while (g === S.length || new Set2(a).dup);
      return q('room', '놀이방은 하나, 하고 싶은 놀이는 여섯이에요. 시간이 <b>겹치지 않게</b> 고르면 <b>가장 많이</b> 몇 가지를 할 수 있을까요?', nums(R, S.length, [g, S.length + 1, S.length - 1, 6], '가지'), ['먼저 시작하는 것부터 고르면 긴 놀이에 걸릴 수 있어요.', '<b>가장 일찍 끝나는 놀이</b>부터 골라요. 그러면 남는 시간이 가장 많아요.', '첫째로 고를 것은 ' + S[0][0] + '시 ~ ' + S[0][1] + '시 놀이예요.'], S.map(function (x) { return x[0] + '~' + x[1] + '시'; }).join(', ') + '. 모두 <b>' + S.length + '가지</b>. 일찍 끝나는 것부터 고르면 늘 가장 많아요.', { a: a }, rows([a.slice(0, 3), a.slice(3)].map(function (r) { return r.map(function (x) { return x[0] + '~' + x[1] + '시'; }).join(' · '); })));
    }
    if (lv === 9) {
      var N = ['집', '공원', '가게', '서점', '강']; var len = function (o) { var s = 0, p = 0; o.forEach(function (x) { s += d[p][x + 1]; p = x + 1; }); return s + d[p][0]; };
      do { var xy = range(5).map(function () { return [ri(R, 0, 9), ri(R, 0, 9)]; }); d = xy.map(function (p) { return xy.map(function (r) { return Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]); }); }); S = perms(4).map(function (p) { return [len(p), p]; }).sort(function (x, y) { return x[0] - y[0]; }); k = 0; g = []; b = 0; while (g.length < 4) { i = range(5).filter(function (z) { return z && g.indexOf(z - 1) < 0; }).sort(function (x, y) { return d[k][x] - d[k][y]; })[0]; g.push(i - 1); k = i; } b = len(g); } while (b === S[0][0] || d.some(function (r, i) { return r.some(function (x, j) { return i !== j && !x; }); }));
      return q('tour', '집에서 나가 <b>네 곳을 모두 들르고 집으로</b> 돌아와요. 표는 걸리는 시간(분)이에요. 가장 빠르면 몇 분일까요?', nums(R, S[0][0], [b, S[S.length - 1][0], S[0][0] + 2, S[0][0] - 2], '분'), ['늘 가장 가까운 곳으로만 가면, 마지막에 멀리서 돌아와야 할 수 있어요.', '거꾸로 도는 길은 시간이 같아요. 그래서 스물네 가지가 아니라 열두 가지만 보면 돼요.', '첫째로 갈 곳은 ' + eul(N[S[0][1][0] + 1]).replace(/.$/, '') + ', 마지막에 들를 곳은 ' + H.ida(N[S[0][1][3] + 1])], '집 → ' + S[0][1].map(function (x) { return N[x + 1]; }).join(' → ') + ' → 집이 <b>' + S[0][0] + '분</b>. 가까운 곳만 따라가면 ' + b + '분이에요.', { d: d }, tb([''].concat(N), d.map(function (r, i) { return [N[i]].concat(r.map(function (x, j) { return i === j ? '·' : x; })); })));
    }
    n = ri(R, 10, 66); k = 1; while (k * (k + 1) / 2 < n) k++; g = Math.ceil(Math.log(n + 1) / Math.LN2 - 1e-9);
    return q('egg', '똑같은 유리 공이 <b>2개</b> 있고, 1층부터 <b>' + n + '층</b>까지 있어요. 몇 층부터 떨어뜨리면 깨지는지 꼭 알아내야 해요. <b>운이 가장 나빠도</b> 몇 번이면 될까요? (깨진 공은 다시 못 써요.)', nums(R, k, [g, Math.ceil(n / 2), k - 1, k + 1, n], '번'), ['공이 하나만 남으면 아래층부터 한 층씩 올라갈 수밖에 없어요.', '첫 공을 떨어뜨릴 때마다 다음에 올라가는 층수를 <b>하나씩 줄여요</b>. 그러면 늘 같은 횟수가 돼요.', k + '번이면 ' + range(k).map(function (i) { return k - i; }).slice(0, 3).join(' + ') + (k > 3 ? ' + … + 1' : '') + ' = ' + k * (k + 1) / 2 + '층까지 알 수 있어요.'], (k - 1) + '번이면 ' + k * (k - 1) / 2 + '층까지, ' + k + '번이면 ' + k * (k + 1) / 2 + '층까지 돼요. 그래서 <b>' + k + '번</b>', n);
  };
  function Set2(a) { var o = {}, t = this; a.forEach(function (x) { if (o[x]) t.dup = true; o[x] = 1; }); }

  /* =================== 모양과 공간 =================== */
  var OPS = [['시계 방향으로 90도 돌리기', function (p) { return [p[1], -p[0]]; }], ['시계 반대 방향으로 90도 돌리기', function (p) { return [-p[1], p[0]]; }], ['180도 돌리기', function (p) { return [-p[0], -p[1]]; }], ['가로줄에 비춰 뒤집기(위↔아래)', function (p) { return [p[0], -p[1]]; }], ['세로줄에 비춰 뒤집기(왼쪽↔오른쪽)', function (p) { return [-p[0], p[1]]; }]];
  function pt(p) { return '(' + String(p[0]).replace('-', '−') + ', ' + String(p[1]).replace('-', '−') + ')'; }
  function plane(p) { var s = '', i; for (i = -5; i <= 5; i++) s += '<path d="M' + (i * 16 + 88) + ' 8v160M8 ' + (i * 16 + 88) + 'h160" stroke="' + (i ? '#efdcb8' : '#8a6a3a') + '" stroke-width="' + (i ? 1 : 2.5) + '"/>'; return '<svg class="lg-map" style="width:230px" viewBox="0 0 176 176" aria-hidden="true">' + s + '<circle cx="' + (88 + p[0] * 16) + '" cy="' + (88 - p[1] * 16) + '" r="6.5" fill="#d8453b"/></svg>'; }
  function area2(P) { var s = 0; P.forEach(function (p, i) { var r = P[(i + 1) % P.length]; s += p[0] * r[1] - r[0] * p[1]; }); return Math.abs(s); }
  function prof(h, t) { return '<div><svg class="lg-poly" viewBox="-2 -2 84 84" aria-hidden="true">' + h.map(function (n, x) { return range(n).map(function (z) { return '<rect x="' + x * 27 + '" y="' + (53 - z * 27) + '" width="26" height="26" fill="#f0b45a" stroke="#8a5a1a" stroke-width="2"/>'; }).join(''); }).join('') + '</svg><small>' + t + '</small></div>'; }
  var SOL = [['축구공', [[5, 12], [6, 20]]], ['정이십면체', [[3, 20]]], ['정십이면체', [[5, 12]]], ['육팔면체', [[3, 8], [4, 6]]], ['깎은 정육면체', [[3, 8], [8, 6]]], ['깎은 정사면체', [[3, 4], [6, 4]]], ['깎은 정팔면체', [[4, 6], [6, 8]]], ['팔각기둥', [[8, 2], [4, 8]]], ['구각뿔', [[9, 1], [3, 9]]], ['칠각기둥', [[7, 2], [4, 7]]], ['마름모육팔면체', [[3, 8], [4, 18]]]];
  HP.space = function (lv, T, R) {
    var p, a, b, r, o, all, f, s, mx, mn, k, x, e, v, n;
    if (lv === 7) {
      do { p = [ri(R, 1, 5) * pick(R, [1, -1]), ri(R, 1, 5) * pick(R, [1, -1])]; } while (Math.abs(p[0]) === Math.abs(p[1])); a = ri(R, 0, 4); do b = ri(R, 0, 4); while (b === a || String(OPS[b][1](OPS[a][1](p))) === String(p)); r = OPS[b][1](OPS[a][1](p));
      all = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(function (s) { return [s[0] * p[0], s[1] * p[1]]; }); all = all.concat(all.map(function (z) { return [z[1], z[0]]; })); o = [r, OPS[a][1](OPS[b][1](p)), OPS[a][1](p)].concat(shuf(R, all)); x = []; o.forEach(function (z) { if (x.length < 4 && !x.some(function (y) { return String(y) === String(z); })) x.push(z); }); f = OPS[a][1](p);
      return q('rot', '빨간 점은 <b>' + pt(p) + '</b>에 있어요. 한가운데를 중심으로 차례대로 움직이면 어디로 갈까요?', pc(R, x.map(pt)), ['앞의 수는 오른쪽(왼쪽이면 −), 뒤의 수는 위쪽(아래쪽이면 −)으로 간 칸 수예요.', '90도를 돌리면 두 수의 자리가 바뀌고, 하나의 부호가 바뀌어요. 뒤집으면 부호 하나만 바뀌어요.', '첫째를 하면 ' + pt(f) + '에 와요. 거기서 둘째를 해요.'], pt(p) + ' → ' + pt(f) + ' → <b>' + pt(r) + '</b>', { p: p, a: a, b: b }, plane(p) + rows(['① ' + OPS[a][0], '② ' + OPS[b][0]]));
    }
    if (lv === 8) {
      do { f = range(3).map(function () { return ri(R, 1, 3); }); s = range(3).map(function () { return ri(R, 1, 3); }); } while (Math.max.apply(null, f) !== Math.max.apply(null, s) || Math.max.apply(null, f) < 2); mx = 0; f.forEach(function (x) { s.forEach(function (y) { mx += Math.min(x, y); }); }); mn = sum([1, 2, 3].map(function (h) { return Math.max(f.filter(function (x) { return x === h; }).length, s.filter(function (x) { return x === h; }).length) * h; })); k = ri(R, 0, 1); a = k ? mx : mn; if (mx === mn) { k = 1; a = mx; }
      return q('minmax', '가로 3칸, 세로 3칸 판에 블록을 쌓았어요. 앞과 옆에서 보면 이런 모양이에요. 블록은 <b>가장 ' + (k ? '많으면' : '적으면') + '</b> 몇 개일까요? (붙어 있지 않아도 돼요.)', nums(R, a, [k ? mn : mx, sum(f) + sum(s), sum(f), a + 1, a - 1], '개'), ['앞에서 본 높이는 그 세로줄에서 <b>가장 높은 기둥</b>의 높이예요. 나머지는 더 낮아도 안 보여요.', k ? '칸마다 앞에서 본 높이와 옆에서 본 높이 가운데 <b>작은 쪽</b>까지 쌓을 수 있어요.' : '기둥 하나가 앞과 옆의 높이를 <b>한꺼번에</b> 맞추면 블록을 아낄 수 있어요.', k ? '첫 세로줄은 높이가 ' + f[0] + idaN(f[0]) + ' 그 세 칸에는 ' + s.map(function (y) { return Math.min(f[0], y); }).join(', ') + '개까지 돼요.' : '높이가 같은 것끼리 짝지어요. 앞에는 ' + f.slice().sort().reverse().join(', ') + ', 옆에는 ' + s.slice().sort().reverse().join(', ') + '이 있어요.'.replace('이', iN(s.slice().sort()[0]))],
        k ? '아홉 칸마다 작은 쪽 높이까지 쌓으면 모두 <b>' + a + '개</b>' : '높이가 같은 것끼리 한 기둥으로 맞추고, 짝이 없는 것만 따로 세우면 <b>' + a + '개</b>', { f: f, s: s, k: k }, '<div class="lg-two">' + prof(f, '앞에서') + prof(s, '옆에서') + '</div>');
    }
    if (lv === 9) {
      x = pick(R, SOL); f = sum(x[1].map(function (z) { return z[1]; })); e = sum(x[1].map(function (z) { return z[0] * z[1]; })) / 2; v = e - f + 2; k = ri(R, 0, 1); a = k ? v : e; b = x[1].map(function (z) { return ['', '', '', '세모', '네모', '오각형', '육각형', '칠각형', '팔각형', '구각형'][z[0]] + ' ' + z[1] + '개'; }).join(', ');
      return q('edges', '<b>' + x[0] + '</b> 모양은 면이 <b>' + b + '</b>예요. <b>' + (k ? '꼭짓점' : '모서리') + '</b>는 모두 몇 개일까요?'.replace('는', k ? '은' : '는'), nums(R, a, [e * 2, k ? e : v, f, a + 2, a - 2], '개'), ['면을 모두 떼어 놓고 변의 수를 세면 쉬워요.', '떼어 놓은 변은 ' + e * 2 + '개. 모서리 하나는 <b>두 면이 함께</b> 써요.', k ? '모서리는 ' + e + '개, 면은 ' + f + '개. 꼭짓점 − 모서리 + 면은 늘 2예요(오일러).' : '그래서 반으로 나누어요. ' + e * 2 + ' ÷ 2, 얼마일까요?'], k ? '모서리 ' + e + '개, 면 ' + f + '개. 꼭짓점은 ' + e + ' − ' + f + ' + 2 = <b>' + v + '개</b>' : '변을 모두 세면 ' + e * 2 + '개. 둘씩 붙으니 ' + e * 2 + ' ÷ 2 = <b>' + e + '개</b>', { s: x[1], k: k });
    }
    n = ri(R, 4, 7); k = ri(R, 0, 1); a = k ? n * Math.pow(2, n - 1) : Math.pow(2, n);
    return q('ncube', '점을 쭉 밀면 선, 선을 밀면 네모, 네모를 밀면 상자(3차원)가 돼요. 이렇게 계속 밀면 <b>' + n + '차원 상자</b>의 <b>' + (k ? '모서리' : '꼭짓점') + '</b>는 몇 개일까요?'.replace('는', k ? '는' : '은'), nums(R, a, [k ? (n - 1) * Math.pow(2, n - 2) : Math.pow(2, n - 1), k ? Math.pow(2, n) : n * 4, n * n, a + 4], '개'), ['그릴 수 없어도 괜찮아요. 밀 때마다 수가 어떻게 바뀌는지 표에서 규칙을 찾아요.', '밀면 처음 것과 나중 것, 똑같은 것이 둘 생겨요. 그래서 꼭짓점은 늘 2배예요.', k ? '모서리는 2배가 되고, 꼭짓점이 지나간 자리마다 하나씩 더 생겨요. (모서리 × 2 + 꼭짓점)' : '2를 ' + n + '번 곱해요.'], k ? '모서리는 앞의 모서리 × 2 + 앞의 꼭짓점. 4차원 32, 5차원 80, … 그래서 <b>' + a + '개</b>' : '밀 때마다 2배. 2를 ' + n + '번 곱하면 <b>' + a + '개</b>', { n: n, k: k }, tb(['', '꼭짓점', '모서리'], [['점(0차원)', 1, 0], ['선(1차원)', 2, 1], ['네모(2차원)', 4, 4], ['상자(3차원)', 8, 12]]));
  };
  function orbits(n, k) { var seen = {}, c = 0, i, N = Math.pow(k, n); for (i = 0; i < N; i++) { var a = [], v = i, j; for (j = 0; j < n; j++) { a.push(v % k); v = Math.floor(v / k); } if (seen[a]) continue; c++; for (j = 0; j < n; j++) { seen[a] = 1; a = a.slice(1).concat(a[0]); } } return c; }
  HA.space = function (lv, T, R) {
    var P, a, b, c, n, k, x, A, t, f, s, l;
    if (lv === 7) {
      do { k = ri(R, 3, 4); P = k === 3 ? range(3).map(function () { return [ri(R, 0, 6), ri(R, 0, 5)]; }) : [[ri(R, 0, 2), ri(R, 0, 2)], [ri(R, 4, 6), ri(R, 0, 2)], [ri(R, 4, 6), ri(R, 3, 5)], [ri(R, 0, 2), ri(R, 3, 5)]]; a = area2(P); x = [Math.min.apply(null, P.map(function (p) { return p[0]; })), Math.max.apply(null, P.map(function (p) { return p[0]; })), Math.min.apply(null, P.map(function (p) { return p[1]; })), Math.max.apply(null, P.map(function (p) { return p[1]; }))]; b = (x[1] - x[0]) * (x[3] - x[2]); } while (a % 2 || a < 8 || b === a / 2 || (k === 4 && b - a / 2 < 3)); a /= 2; t = ''; for (c = 0; c < 42; c++) t += '<circle cx="' + (c % 7 * 24 + 10) + '" cy="' + (Math.floor(c / 7) * 24 + 10) + '" r="2" fill="#b99a66"/>';
      return q('area', '점과 점 사이는 1cm예요. 색칠한 모양의 넓이는 몇 cm²일까요?', nums(R, a, [b, a + 1, a - 1, Math.round(b / 2) + (b / 2 === a ? 3 : 0)], 'cm²'), ['비스듬한 모양은 바로 세기 어려워요. 모양을 꼭 맞게 둘러싸는 직사각형을 그려 봐요.', '둘러싼 직사각형은 ' + (x[1] - x[0]) + ' × ' + (x[3] - x[2]) + ' = ' + b + 'cm²예요.', '귀퉁이에 남는 세모(와 네모)를 모두 빼요. 빼야 할 넓이는 ' + (b - a) + 'cm²예요.'], '직사각형 ' + b + ' − 귀퉁이 ' + (b - a) + ' = <b>' + a + 'cm²</b>', { P: P }, '<svg class="lg-map" style="width:260px" viewBox="0 0 164 140" aria-hidden="true">' + t + '<path d="M' + P.map(function (p) { return (p[0] * 24 + 10) + ' ' + (p[1] * 24 + 10); }).join('L') + 'Z" fill="#f0b45a" fill-opacity=".75" stroke="#8a5a1a" stroke-width="2.5"/></svg>');
    }
    if (lv === 8) {
      l = []; for (a = 1; a < 13; a++) for (b = a; b < 13; b++) for (c = b; c < 17; c++) { x = Math.sqrt((a + b) * (a + b) + c * c); if (x === Math.floor(x) && x < 27) l.push([a, b, c, x]); } t = pick(R, l); x = t[3];
      return q('ant', '가로 <b>' + t[0] + '</b>, 세로 <b>' + t[1] + '</b>, 높이 <b>' + t[2] + '</b>인 상자예요. 개미가 <b>겉면으로만</b> 기어서 한 꼭짓점에서 정반대 꼭짓점까지 가요. 가장 짧은 길은 얼마일까요?', nums(R, x, [t[0] + t[1] + t[2], t[2] + t[1], x + 1, x + 2]), ['상자를 펼쳐서 두 면을 한 평면에 놓아 봐요. 가장 짧은 길은 곧은 선이에요.', '펼치면 가로 ' + (t[0] + t[1]) + ', 세로 ' + t[2] + '인 직사각형의 대각선이 돼요.', (t[0] + t[1]) + ' × ' + (t[0] + t[1]) + ' + ' + t[2] + ' × ' + t[2] + ' = ' + x * x + '. 어떤 수를 두 번 곱하면 이 수가 될까요?'], '직각삼각형은 짧은 두 변을 각각 두 번 곱해 더하면 긴 변을 두 번 곱한 것과 같아요. ' + x + ' × ' + x + ' = ' + x * x + '. 그래서 <b>' + x + '</b>', { b: t.slice(0, 3) });
    }
    if (lv === 9) {
      do { A = range(3).map(function () { return range(3).map(function () { return ri(R, 0, 3); }); }); for (k = 0; k < 3; k++) for (n = 0; n < 3; n++) A[k][n] = Math.min(A[k][n], k ? A[k - 1][n] : 3, n ? A[k][n - 1] : 3); t = sum(A.map(function (r) { return r.filter(Boolean).length; })); f = sum(range(3).map(function (x) { return Math.max(A[0][x], A[1][x], A[2][x]); })); s = sum(A.map(function (r) { return Math.max.apply(null, r); })); n = sum(A.map(sum)); } while (n < 5 || t < 3); a = 2 * (t + f + s);
      return q('surf', '한 변이 1cm인 블록을 쌓았어요. 바닥에 닿은 면까지 <b>겉면을 모두</b> 칠하면 넓이는 몇 cm²일까요?', nums(R, a, [n * 6, a - t, a + 2, a - 2], 'cm²'), ['블록마다 6면씩 세면 서로 붙은 면까지 세게 돼요.', '위 · 앞 · 옆에서 보이는 면만 세어 봐요. 반대쪽에서도 똑같이 보여요!', '위에서 ' + t + '개, 앞에서 ' + f + '개, 옆에서 ' + s + '개가 보여요. 모두 2배를 해요.'], '(' + t + ' + ' + f + ' + ' + s + ') × 2 = <b>' + a + 'cm²</b>. 움푹 숨은 면이 없어서 여섯 쪽에서 본 것이 전부예요.', { A: A }, H.cubes(A));
    }
    k = pick(R, [2, 2, 3]); n = k === 2 ? ri(R, 4, 8) : ri(R, 3, 6); a = orbits(n, k); b = Math.pow(k, n);
    return q('neck', '둥근 팔찌에 구슬 <b>' + n + '개</b>를 끼워요. 구슬 색은 <b>' + k + '가지</b>예요(한 가지만 써도 돼요). <b>돌려서 같아지면 한 가지</b>로 세요. 팔찌는 모두 몇 가지일까요? (뒤집지는 않아요.)', nums(R, a, [b, Math.round(b / n), a - 1, a + 1, a + 2], '가지'), ['돌리지 않는다면 ' + k + eulN(k) + ' ' + n + '번 곱한 ' + b + '가지예요.', '보통은 ' + n + '가지가 돌려서 한 가지로 묶여요. 그런데 모두 같은 색이면 돌려도 늘 하나예요.', '돌려도 안 바뀌는 것, 되풀이 무늬, 나머지를 따로 묶어서 세요.'], '돌려서 같은 것끼리 묶으면 <b>' + a + '가지</b>. 그냥 ' + b + ' ÷ ' + n + eulN(n) + ' 하면 한 가지 색 팔찌처럼 덜 묶이는 것을 잘못 세요.', [n, k]);
  };

  /* =================== 전략 =================== */
  function wyt(N) { var L = {}, i, j, k; for (i = 0; i <= N; i++) for (j = 0; j <= N; j++) { var w = false; for (k = 1; k <= Math.max(i, j); k++) if ((i >= k && L[[i - k, j]]) || (j >= k && L[[i, j - k]]) || (i >= k && j >= k && L[[i - k, j - k]])) w = true; L[[i, j]] = !w; } return L; }
  function pay(t, rn, cn) { return tb([''].concat(cn), t.map(function (r, i) { return [rn[i]].concat(r.map(function (c) { return '<span style="color:#a8551a">' + c[0] + '</span> / <span style="color:#2a6f9a">' + c[1] + '</span>'; })); })); }
  var CN = ['꾀돌이 1', '꾀돌이 2'];
  HP.strat = function (lv, T, R) {
    var a, b, L, mv, good, bad, k, x, o, p, n, C, t;
    if (lv === 7) {
      L = wyt(9); do { a = ri(R, 2, 8); b = ri(R, 2, 9); mv = []; for (k = 1; k < 10; k++) { if (a >= k) mv.push([a - k, b]); if (b >= k) mv.push([a, b - k]); if (a >= k && b >= k) mv.push([a - k, b - k]); } good = mv.filter(function (m) { return L[m]; }); bad = mv.filter(function (m) { return !L[m]; }); } while (L[[a, b]] || a === b || (good.length && !good[0][0] && !good[0][1])); x = pick(R, good);
      o = [x].concat(shuf(R, bad).slice(0, 3)).map(function (m) { return '왼쪽 ' + m[0] + '개 · 오른쪽 ' + m[1] + '개'; });
      return q('wyt', '왼쪽에 <b>' + a + '개</b>, 오른쪽에 <b>' + b + '개</b>가 있어요. <b>한쪽에서 몇 개든</b>, 또는 <b>양쪽에서 똑같은 수만큼</b> 가져가요. 마지막을 가져가면 이겨요. 네 차례! 어떻게 <b>남겨야</b> 꼭 이길까요?', pc(R, o), ['작은 것부터 "받으면 지는 모양"을 찾아요. 0과 0은 받으면 져요.', '1과 2를 받은 친구는 무엇을 해도 져요. 직접 해 봐요!', '지는 모양은 (1, 2), (3, 5), (4, 7)이에요. 차이가 1, 2, 3으로 커져요. 이 가운데 하나를 남겨요.'], '<b>' + o[0] + '</b>! 이 모양을 받으면 무엇을 해도 상대에게 이기는 길이 열려요.', { a: a, b: b, o: [x].concat(0) });
    }
    if (lv === 8) {
      do { p = range(3).map(function () { return ri(R, 2, 15); }); x = p[0] ^ p[1] ^ p[2]; mv = []; p.forEach(function (v, i) { for (k = 1; k <= v; k++) mv.push([i, k, ((v - k) ^ v ^ x) === 0]); }); good = mv.filter(function (m) { return m[2]; }); } while (!x || p[0] === p[1] || p[1] === p[2] || p[0] === p[2] || Math.max.apply(null, p) < 8); k = pick(R, good); t = function (m) { return ['첫째', '둘째', '셋째'][m[0]] + ' 줄에서 ' + m[1] + '개'; };
      return q('nim3', '구슬이 세 줄로 있어요. 한 번에 <b>한 줄에서만 몇 개든</b> 가져가고, 마지막을 가져가면 이겨요. 꼭 이기는 첫 수는?', pc(R, [k].concat(shuf(R, mv.filter(function (m) { return !m[2]; })).slice(0, 3)).map(t)), ['줄마다 수를 8, 4, 2, 1의 묶음으로 나누어 봐요. 예) 13 = 8 + 4 + 1', p.map(function (v) { return v + ' = ' + [8, 4, 2, 1].filter(function (b) { return v & b; }).join(' + '); }).join(', '), '가져간 뒤에 8, 4, 2, 1 묶음이 <b>모두 짝수 개</b>로 남으면 돼요.'], '<b>' + t(k) + '</b>를 가져가면 묶음이 모두 짝이 맞아요. 상대가 무엇을 해도 다시 짝을 맞출 수 있어요.', { p: p }, rows(p.map(function (v, i) { return ['첫째', '둘째', '셋째'][i] + ' 줄 <b>' + v + '개</b>'; })));
    }
    if (lv === 9) {
      n = ri(R, 3, 8); C = ri(R, 2, 10) * 10; a = C - Math.floor((n - 1) / 2);
      return q('pirate', '해적 <b>' + n + '명</b>이 금화 <b>' + C + '개</b>를 나눠요. 1번부터 차례로 나누는 법을 말하고, <b>자기까지 절반 이상</b>이 찬성하면 끝, 아니면 말한 해적은 빈손으로 빠지고 다음 번호가 말해요. 모두 똑똑하고, 금화를 <b>더 받을 때만</b> 찬성해요. 1번은 금화를 <b>가장 많이</b> 몇 개 가질까요?', nums(R, a, [Math.floor(C / n), Math.floor(C / 2), C, a - 1, a + 1], '개'), ['끝에서부터 거꾸로! 두 명만 남았다면, 말하는 해적은 자기 한 표로 절반이에요.', '두 명이면 말하는 해적이 모두 가져요. 그래서 세 명일 때, 빈손이 될 해적에게 1개만 줘도 찬성해요.', '다음 차례에 빈손이 될 해적들에게 1개씩만 줘요. ' + n + '명이면 ' + Math.floor((n - 1) / 2) + '명에게 주면 돼요.'], '찬성표는 자기 말고 ' + Math.floor((n - 1) / 2) + '표가 필요해요. 1개씩 주고 나머지 <b>' + a + '개</b>를 가져요.', [n, C]);
    }
    do { a = shuf(R, range(15)).slice(0, 8).map(function (v) { return v + 1; }); b = [0, 1].map(function (i) { return [0, 1].map(function (j) { return Math.max(a[i * 4 + j * 2], a[i * 4 + j * 2 + 1]); }); }); k = b.map(function (r) { return Math.min(r[0], r[1]); }); x = Math.max(k[0], k[1]); } while (Math.max.apply(null, a) === x);
    return q('mini', '<b>너 → 꾀돌이 → 너</b> 차례로 갈림길을 골라요. 마지막 수가 네가 받는 별이에요. 꾀돌이는 네 별이 <b>가장 적어지게</b> 골라요. 둘 다 잘 고르면 별은 몇 개일까요?', nums(R, x, [Math.max.apply(null, a), k[0] === x ? k[1] : k[0], Math.min.apply(null, a), Math.max.apply(null, b[0].concat(b[1]))], '개'), ['맨 끝에서부터 거꾸로 생각해요. 마지막은 네 차례이니 큰 쪽을 골라요.', '마지막 갈림길은 차례로 ' + b[0].concat(b[1]).join(', ') + '개가 돼요. 이제 꾀돌이는 둘 가운데 작은 쪽으로 보내요.', '가로 가면 ' + k[0] + '개, 나로 가면 ' + k[1] + '개예요. 이제 네가 골라요.'], '가로 가면 ' + k[0] + ', 나로 가면 ' + k[1] + '. 그래서 <b>' + x + '개</b>. 가장 큰 별만 보고 가면 꾀돌이가 막아요.', { a: a }, rows([0, 1].map(function (i) { return [0, 1].map(function (j) { return '가나'[i] + ' → 꾀돌이 ' + (j + 1) + ' → <b>' + a[i * 4 + j * 2] + '</b> 또는 <b>' + a[i * 4 + j * 2 + 1] + '</b>'; }); }).reduce(function (x, y) { return x.concat(y); })));
  };
  HA.strat = function (lv, T, R) {
    var t, a, b, x, k, o, m, n, e;
    function rt(mx) { return [0, 1].map(function () { return [0, 1].map(function () { return [ri(R, 1, mx), ri(R, 1, mx)]; }); }); }
    if (lv === 7) {
      do { t = rt(9); k = t[0][0][1] > t[0][1][1] && t[1][0][1] > t[1][1][1] ? 0 : t[0][0][1] < t[0][1][1] && t[1][0][1] < t[1][1][1] ? 1 : -1; if (k < 0) continue; a = [t[0][k][0], t[1][k][0]]; b = [t[0][1 - k][0], t[1][1 - k][0]]; } while (k < 0 || a[0] === a[1] || (a[0] > a[1]) === (b[0] > b[1]) || Math.max(b[0], b[1]) <= Math.max(a[0], a[1])); x = Math.max(a[0], a[1]);
      return q('dom', '너는 가 · 나, 꾀돌이는 1 · 2 가운데 하나를 <b>동시에</b> 골라요. 칸의 수는 <b>네 별 / 꾀돌이 별</b>이에요. 꾀돌이는 자기 별만 생각하는 똑똑이예요. 너도 잘 고르면 별을 몇 개 받을까요?', nums(R, x, [Math.max(b[0], b[1]), Math.min(a[0], a[1]), Math.min(b[0], b[1])], '개'), ['네 것부터 보지 말고, 꾀돌이가 무엇을 고를지 먼저 생각해요.', '네가 가를 고르든 나를 고르든, 꾀돌이에게 늘 더 좋은 쪽이 하나 있어요.', '꾀돌이는 꼭 ' + (k + 1) + eulN(k + 1) + ' 골라요. 그 세로줄에서 네 별이 많은 쪽을 골라요.'], '꾀돌이는 늘 ' + (k + 1) + iN(k + 1) + ' 더 좋아요. 그 줄에서 네 별은 ' + a[0] + '개와 ' + a[1] + '개. 그래서 <b>' + x + '개</b>', { t: t }, pay(t, ['가', '나'], CN));
    }
    if (lv === 8) {
      do { t = rt(9); e = []; [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { if (t[i][j][0] > t[1 - i][j][0] && t[i][j][1] > t[i][1 - j][1]) e.push([i, j]); }); }); } while (e.length !== 1 || [0, 1].some(function (i) { return t[i][0][1] === t[i][1][1] || t[0][i][0] === t[1][i][0]; })); o = [e[0]]; [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(function (z) { if (String(z) !== String(e[0])) o.push(z); });
      return q('nash', '칸의 수는 <b>네 별 / 꾀돌이 별</b>이에요. 둘 다 "<b>나 혼자만 바꾸면 손해</b>"라서 아무도 바꾸고 싶지 않은 칸은 어디일까요?', pc(R, o.map(function (z) { return '너 ' + '가나'[z[0]] + ' · 꾀돌이 ' + (z[1] + 1); })), ['칸 하나를 짚고 두 번 물어봐요. "너 혼자 바꾸면 늘어날까?" "꾀돌이 혼자 바꾸면 늘어날까?"', '너는 위아래로만, 꾀돌이는 옆으로만 바꿀 수 있어요.', '한 명이라도 바꾸고 싶으면 그 칸은 아니에요. 화살표로 바꾸고 싶은 쪽을 그려 봐요.'], '<b>너 ' + '가나'[e[0][0]] + ' · 꾀돌이 ' + (e[0][1] + 1) + '</b>. 혼자 바꾸면 둘 다 별이 줄어요. 이런 곳을 "균형"이라고 해요.', { t: t, o: o }, pay(t, ['너 가', '너 나'], CN));
    }
    if (lv === 9) {
      do { o = range(4).map(function () { var d = pick(R, [4, 5, 6, 8, 10]); return [ri(R, 1, d - 1), d, ri(R, 2, 20)]; }); a = o.map(function (z) { return z[0] * z[2] / z[1]; }); k = a.indexOf(Math.max.apply(null, a)); } while (a.some(function (v, i) { return i !== k && a[k] - v < .3; }) || o[k][2] === Math.max.apply(null, o.map(function (z) { return z[2]; })) || a.some(function (v) { return v * 10 !== Math.round(v * 10); }) || new Set2(o).dup);
      o = [o[k]].concat(o.filter(function (_, i) { return i !== k; })); return q('ev', '놀이를 <b>아주 여러 번</b> 해요. 사탕을 <b>가장 많이</b> 모을 수 있는 놀이는?', pc(R, o.map(function (z) { return z[1] + '번에 ' + z[0] + '번꼴로 사탕 ' + z[2] + '개'; })), ['사탕이 많은 것도, 자주 되는 것도 하나만 보면 안 돼요.', '<b>한 번에 평균 몇 개</b>인지 견주어 봐요. (되는 횟수 × 사탕) ÷ 모두 몇 번', '예를 들어 ' + o[1][1] + '번에 ' + o[1][0] + '번꼴로 ' + o[1][2] + '개면, 한 번에 평균 ' + o[1][0] * o[1][2] / o[1][1] + '개예요.'], o[0][0] + ' × ' + o[0][2] + ' ÷ ' + o[0][1] + ' = 한 번에 평균 <b>' + a[k] + '개</b>로 가장 많아요. 이런 평균을 "기댓값"이라고 해요.', { o: o });
    }
    m = ri(R, 2, 5); var z = function (p) { return p.reduce(function (s, v) { return s ^ (v % (m + 1)); }, 0); }; do { o = range(4).map(function () { return range(3).map(function () { return ri(R, 3, 15); }); }); } while (z(o[0]) || !z(o[1]) || !z(o[2]) || !z(o[3]) || (o[0][0] % (m + 1)) + (o[0][1] % (m + 1)) === 0 || new Set2(o.map(function (p) { return p.slice().sort(function (x, y) { return x - y; }); })).dup); o = o.map(function (p) { return p.sort(function (x, y) { return x - y; }); }); n = o[0];
    return q('multi', '구슬이 세 줄이에요. 한 번에 <b>한 줄에서 1개부터 ' + m + '개까지</b> 가져가고, 마지막을 가져가면 이겨요. 네가 <b>나중에</b> 하면 꼭 이기는 모양은?', pc(R, o.map(function (p) { return p.join('개 · ') + '개'; })), ['한 줄에서는 ' + (m + 1) + '개씩 묶음이 아무 일도 안 해요. 상대가 가져간 만큼 채워 ' + (m + 1) + eulN(m + 1) + ' 만들 수 있으니까요.', '줄마다 ' + (m + 1) + euroN(m + 1) + ' 나눈 <b>나머지</b>만 남기고 생각해요.', '나머지를 4, 2, 1 묶음으로 나누었을 때 묶음이 모두 짝수 개면, 먼저 하는 쪽이 져요.'], n.join(', ') + '의 나머지는 ' + n.map(function (v) { return v % (m + 1); }).join(', ') + '. 묶음의 짝이 모두 맞아서 먼저 하는 쪽이 져요. 그래서 <b>' + n.join('개 · ') + '개</b>', { m: m, o: o });
  };

  /* =================== 따져 보기 =================== */
  var NN = ['뽀리', '도롱', '까미'], RT = [['all', 0, 2], ['all', 2, 0], ['some', 0, 2], ['no', 0, 2], ['sn', 0, 2], ['sn', 2, 0]];
  function relOK(s, M) { var x = function (b) { return range(8).some(function (r) { return M >> r & 1 && b(r); }); }, a = s[1], c = s[2]; return s[0] === 'all' ? !x(function (r) { return r >> a & 1 && !(r >> c & 1); }) : s[0] === 'no' ? !x(function (r) { return r >> a & 1 && r >> c & 1; }) : s[0] === 'some' ? x(function (r) { return r >> a & 1 && r >> c & 1; }) : x(function (r) { return r >> a & 1 && !(r >> c & 1); }); }
  function relText(s) { var a = NN[s[1]], c = NN[s[2]]; return s[0] === 'all' ? '모든 ' + eun(a) + ' ' + H.ida(c) : s[0] === 'no' ? '어떤 ' + a + '도 ' + iga(c) + ' 아니에요.' : s[0] === 'some' ? '어떤 ' + eun(a) + ' ' + H.ida(c) : '어떤 ' + eun(a) + ' ' + iga(c) + ' 아니에요.'; }
  var X8 = [
    ['x8a', '새 비료를 준 화분이 잘 자랐어요. 비료 덕분인지 알려면 무엇이 더 필요할까요?', ['비료만 안 주고 나머지는 똑같은 화분', '비료를 두 배로 준 더 큰 화분', '비료를 만든 회사의 설명'], '다른 것은 똑같고 비료만 다른 화분과 견주어야 해요. 이것을 대조군이라고 해요.', '비료를 안 줬어도 잘 자랐을 수 있지 않을까요?'],
    ['x8b', '햇빛이 콩나물에 주는 영향을 알아보는 실험이에요. 가장 바른 방법은?', ['같은 콩에 물도 똑같이 주고 햇빛만 다르게 한다', '햇빛이 드는 곳에는 물을 더 많이 준다', '햇빛에는 큰 콩, 그늘에는 작은 콩을 둔다'], '알고 싶은 것 하나만 다르게 해야 무엇 때문인지 알 수 있어요.', '한꺼번에 두 가지를 바꾸면 무엇 때문인지 알 수 있을까요?'],
    ['x8c', '감기약을 먹은 10명이 모두 일주일 만에 나았어요. 약의 효과라고 말할 수 없는 까닭은?', ['감기는 약이 없어도 일주일이면 나을 수 있으니까', '10명이 모두 나은 것은 거짓말일 테니까', '약은 하루 만에 들어야 진짜 약이니까'], '약을 안 먹은 사람과 견주지 않았어요.', '약을 안 먹은 사람은 며칠 만에 나을까요?'],
    ['x8d', '새 공부법이 좋은지 알아보려고 하고 싶은 학생만 모아 시켰더니 점수가 올랐어요. 무엇이 문제일까요?', ['하고 싶어 한 학생은 원래 열심히 하는 학생일 수 있다', '점수는 숫자라서 공부법과 아무 상관이 없다', '하기 싫은 학생은 점수가 늘 더 높다'], '누가 할지는 제비뽑기처럼 우연으로 정해야 공평해요.', '스스로 하겠다고 나선 학생은 어떤 학생일까요?'],
    ['x8e', '같은 주스인데 "비싼 주스"라고 알려 준 컵이 더 맛있다는 사람이 많았어요. 이런 일을 막으려면?', ['무엇인지 알려 주지 않고 마시게 한다', '비싼 주스를 더 많이 마시게 한다', '주스를 좋아하는 사람에게만 묻는다'], '알고 마시면 기대가 맛을 바꿔요. 모르게 하고 견주는 것을 눈가림이라고 해요.', '맛이 아니라 무엇이 대답을 바꿨을까요?'],
    ['x8f', '동전을 던져 앞면이 3번 이어서 나왔어요. "이 동전은 이상하다"고 말하기 전에 할 일은?', ['훨씬 여러 번 더 던져 본다', '다음에는 뒷면일 테니 그만 던진다', '앞면이 나온 것만 다시 세어 본다'], '보통 동전도 8번 중 1번꼴로 앞면이 3번 이어져요. 적은 횟수로는 몰라요.', '보통 동전에서는 이런 일이 얼마나 자주 일어날까요?'],
    ['x8g', '"까마귀는 모두 검다"를 확인하려면 어떤 것을 찾아보는 것이 가장 도움이 될까요?', ['검지 않은 까마귀가 있는지', '검은 까마귀가 몇 마리인지', '까마귀가 무엇을 먹는지'], '맞는 예를 아무리 모아도 확실하지 않지만, 안 맞는 예는 하나면 충분해요.', '이 말이 틀렸다면 세상에 무엇이 있어야 할까요?'],
    ['x8h', '키를 재는 자가 처음부터 1cm 짧았어요. 100번 재서 평균을 내면 어떻게 될까요?', ['평균도 똑같이 틀린다', '100번이나 쟀으니 정확해진다', '틀린 것끼리 지워져 맞게 된다'], '한쪽으로 치우친 잘못은 여러 번 재도 사라지지 않아요.', '백 번 모두 같은 쪽으로 틀렸어요.']];
  var F9 = [
    ['f9a', '"네 말은 틀렸어. 너는 지난번에도 숙제를 안 했잖아." 무엇이 잘못일까요?', ['말이 아니라 사람을 공격했다', '너무 적은 것을 보고 정했다', '두 가지만 있는 것처럼 말했다'], '말한 사람이 어떤지와 말이 맞는지는 다른 이야기예요.', '숙제를 안 한 것과 그 말이 맞는 것은 상관이 있을까요?'],
    ['f9b', '"이 책은 참말만 적혀 있어. 이 책에 그렇게 적혀 있거든." 무엇이 잘못일까요?', ['밝혀야 할 것을 까닭으로 썼다', '상대의 말을 부풀려 바꿨다', '유명한 사람의 말만 믿었다'], '책이 참말인지 알려고 그 책을 믿어야 해요. 빙글빙글 도는 말이에요.', '까닭에서 결론으로, 다시 어디로 가나요?'],
    ['f9c', '"게임을 줄이자"는 말에 "그럼 평생 놀지 말라는 거야?"라고 했어요. 무엇이 잘못일까요?', ['상대의 말을 부풀려 바꿨다', '먼저 일어난 일을 까닭으로 봤다', '너무 적은 것을 보고 정했다'], '줄이자는 말을 아예 하지 말자는 말로 바꿔서 공격했어요.', '처음에 한 말과 똑같은 말인가요?'],
    ['f9d', '"나랑 같이 안 가면 너는 내 친구가 아니야." 무엇이 잘못일까요?', ['두 가지만 있는 것처럼 말했다', '밝혀야 할 것을 까닭으로 썼다', '말이 아니라 사람을 공격했다'], '같이 안 가도 친구일 수 있어요. 다른 길을 숨겼어요.', '다른 경우는 정말 없을까요?'],
    ['f9e', '"빨간 양말을 신은 날 이겼어. 그러니 양말 덕분이야." 무엇이 잘못일까요?', ['먼저 일어난 일을 까닭으로 봤다', '상대의 말을 부풀려 바꿨다', '두 가지만 있는 것처럼 말했다'], '먼저 일어났다고 해서 그것 때문인 것은 아니에요.', '양말을 안 신었다면 졌을까요?'],
    ['f9f', '"우리 동네 강아지 두 마리가 순해. 그러니 강아지는 다 순해." 무엇이 잘못일까요?', ['너무 적은 것을 보고 정했다', '유명한 사람의 말만 믿었다', '밝혀야 할 것을 까닭으로 썼다'], '두 마리로 세상의 모든 강아지를 말할 수 없어요.', '몇 마리를 보고 한 말인가요?'],
    ['f9g', '"유령이 없다고 아무도 밝히지 못했어. 그러니 유령은 있어." 무엇이 잘못일까요?', ['모르는 것을 맞는 것으로 여겼다', '말이 아니라 사람을 공격했다', '먼저 일어난 일을 까닭으로 봤다'], '없다고 못 밝힌 것과 있다고 밝힌 것은 달라요.', '"아직 모른다"와 "있다"는 같은 말일까요?'],
    ['f9h', '"유명한 축구 선수가 이 약이 좋대. 그러니 좋은 약이야." 무엇이 잘못일까요?', ['잘 모르는 분야의 유명인을 믿었다', '상대의 말을 부풀려 바꿨다', '모르는 것을 맞는 것으로 여겼다'], '축구를 잘하는 것과 약을 잘 아는 것은 달라요.', '그 선수는 무엇을 잘 아는 사람인가요?']];
  function pf(a) { return rows(a.map(function (x, i) { return NO[i] + ' ' + x; })); }
  var PF = [
    ['p10a', '"1 = 2"를 보였대요! <b>처음으로 틀린 줄</b>은?', ['④', '②', '③', '①'], '가와 나가 같으니 (가 − 나)는 0이에요. 0으로는 나눌 수 없어요.', '줄마다 실제 수를 넣어 봐요. 가 = 1, 나 = 1이면?', pf(['가 = 나 라고 해요.', '양쪽에 가를 곱해요: 가×가 = 가×나', '양쪽에서 나×나를 빼면: (가+나)×(가−나) = 나×(가−나)', '양쪽을 (가−나)로 나누면: 가+나 = 나'])],
    ['p10b', '"짝수와 짝수를 더하면 짝수"를 보였어요. 그런데 <b>모자란 줄</b>이 있대요. 어느 줄일까요?', ['②', '①', '③'], '서로 다른 두 짝수는 다른 글자로 써야 해요. 같은 수를 더할 때만 보인 셈이에요.', '4와 6을 더하는 경우도 이 글로 보인 것일까요?', pf(['짝수는 2 × 어떤 수 로 쓸 수 있어요.', '두 짝수를 모두 2 × 가 라고 해요.', '더하면 2 × (가 + 가)이니 짝수예요.'])],
    ['p10c', '"모든 홀수는 소수"라는 글이에요. <b>처음으로 틀린 줄</b>은?', ['③', '①', '②'], '몇 개가 맞는다고 모두 맞는 것은 아니에요. 9 = 3 × 3이 반례예요.', '7 다음 홀수를 직접 해 봐요.', pf(['3은 홀수이고 소수예요.', '5와 7도 홀수이고 소수예요.', '그러니 그다음 홀수도 모두 소수예요.'])],
    ['p10d', '"모든 말은 같은 색"이라는 글이에요. <b>처음으로 틀린 줄</b>은?', ['③', '①', '②'], '말이 두 마리일 때는 겹치는 말이 하나도 없어서 이어지지 않아요.', '말이 딱 두 마리일 때 ③번을 그대로 해 봐요.', pf(['말 1마리는 물론 한 가지 색이에요.', '몇 마리씩은 늘 같은 색이라고 해 봐요. 한 마리 더 데려와요.', '첫 말을 뺀 무리와 끝 말을 뺀 무리에는 늘 겹치는 말이 있어요. 그래서 모두 같은 색!'])],
    ['p10e', '"가장 큰 수는 1"이라는 글이에요. <b>처음으로 틀린 줄</b>은?', ['①', '②', '③'], '가장 큰 수는 없어요. 없는 것을 있다고 정하면 엉뚱한 결론이 나와요.', '아무 수나 골라 1을 더해 봐요. 가장 큰 수가 정말 있을까요?', pf(['1, 2, 3, … 가운데 가장 큰 수를 가 라고 해요.', '가×가 는 가보다 크지 않아요. 가가 가장 크니까요.', '두 번 곱해도 커지지 않는 수는 1뿐. 그래서 가 = 1'])],
    ['p10f', '"비가 오면 땅이 젖는다"로 이렇게 따졌어요. <b>처음으로 틀린 줄</b>은?', ['③', '①', '②'], '누가 물을 뿌렸을 수도 있어요. 거꾸로 한 말은 따로 따져야 해요.', '땅이 젖는 다른 까닭은 없을까요?', pf(['비가 오면 땅이 젖어요.', '지금 땅이 젖어 있어요.', '그러니 비가 온 거예요.'])],
    ['p10g', '"두 수를 곱하면 늘 커진다"는 글이에요. <b>처음으로 틀린 줄</b>은?', ['②', '①', '③'], '0이나 1, 절반을 곱하면 커지지 않아요. 2 이상일 때만 맞는 말이에요.', '0이나 1을 곱하면 어떻게 될까요?', pf(['곱하기는 똑같은 수를 여러 번 더하는 거예요.', '어떤 수를 곱해도 적어도 두 번은 더하게 돼요.', '더할수록 커지니까 곱하면 늘 커져요.'])],
    ['p10h', '"6으로 나누어떨어지면 4로도 나누어떨어진다"는 글이에요. <b>처음으로 틀린 줄</b>은?', ['③', '①', '②'], '12는 되지만 6은 안 돼요. 맞는 예 하나로는 "모두"를 말할 수 없어요.', '가장 작은 6부터 해 봐요.', pf(['6으로 나누어떨어지면 짝수예요.', '12는 6으로도, 4로도 나누어떨어져요.', '그러니 6으로 나누어떨어지는 수는 모두 4로도 나누어떨어져요.'])]];
  HP.check = function (lv, T, R, seen) {
    var s, M, e, x, o, a, b, c, d, k;
    if (lv === 8) return bank('x8', X8, R, seen, '이 말이 틀렸다면 무엇이 달라야 할지 생각해 봐요.', '보기마다 "이렇게 하면 다른 까닭을 지울 수 있나?" 하고 물어봐요.');
    if (lv === 10) return bank('proof', PF, R, seen, '한 줄씩 "앞줄이 맞으면 이 줄도 꼭 맞나?" 하고 물어봐요.', '안 맞는 예를 넣어 봐요. 앞줄까지는 맞는데 그 줄에서 틀어지면 거기가 잘못이에요.');
    if (lv === 7) {
      var ex = function (M) { return [0, 1, 2].every(function (a) { return range(8).some(function (r) { return M >> r & 1 && r >> a & 1; }); }); }, all = range(256).filter(ex);
      do { s = [[pick(R, ['all', 'all', 'no', 'some'])].concat(R() < .6 ? [0, 1] : [1, 0]), [pick(R, ['all', 'all', 'no', 'some'])].concat(R() < .6 ? [1, 2] : [2, 1])]; M = all.filter(function (m) { return relOK(s[0], m) && relOK(s[1], m); }); e = RT.filter(function (r) { return M.every(function (m) { return relOK(r, m); }); }); x = RT.filter(function (r) { return e.indexOf(r) < 0; }); } while (!M.length || (!e.length && R() < .75));
      k = '확실히 알 수 있는 것이 없어요.'; a = e.length ? pick(R, e) : null; x = shuf(R, x); o = a ? [relText(a), relText(x[0]), relText(x[1]), k] : [k].concat(x.slice(0, 3).map(relText));
      return q('syll', '두 말이 모두 맞아요. 여기서 <b>꼭 맞다고</b> 할 수 있는 것은? (뽀리 · 도롱 · 까미는 모두 한 마리 넘게 있어요. "어떤"은 "적어도 하나는"이라는 뜻이에요.)', pc(R, o), ['동그라미 셋을 그려 봐요. "모든"은 안에 쏙, "아니에요"는 떨어지게, "어떤"은 겹치게.', '그릴 수 있는 그림이 여러 가지면, <b>모든 그림에서</b> 맞는 것만 답이에요.', '보기마다 "안 그런 그림을 그릴 수 있나?" 하고 물어봐요.'], a ? '<b>' + relText(a) + '</b> 두 말을 지키면서 이것이 틀린 그림은 그릴 수 없어요.' : '보기마다 안 맞는 그림을 그릴 수 있어요. 그래서 <b>확실한 것이 없어요</b>.', { s: s, a: a, x: a ? [x[0], x[1]] : x.slice(0, 3) }, rows(s.map(function (r, i) { return NO[i] + ' ' + relText(r); })));
    }
    do { d = range(4).map(function () { var n = pick(R, [10, 20, 50, 80, 100]); return [0, n]; }); d.forEach(function (x) { x[0] = Math.round(x[1] * ri(R, 2, 9) / 10); }); a = [d[0][0] / d[0][1] - d[1][0] / d[1][1], d[2][0] / d[2][1] - d[3][0] / d[3][1], (d[0][0] + d[2][0]) / (d[0][1] + d[2][1]) - (d[1][0] + d[3][0]) / (d[1][1] + d[3][1])]; } while (a.some(function (v) { return Math.abs(v) < .04; }) || (a[0] > 0) !== (a[1] > 0) || ((a[2] > 0) === (a[0] > 0) && R() < .97));
    b = a[0] > 0 ? 0 : 1; c = a[2] > 0 ? 0 : 1; var nm = ['가 약', '나 약'], tt = function (x, y) { return '따로 보면 ' + nm[x] + ', 합치면 ' + nm[y]; }, f = function (x) { return x[0] + '/' + x[1] + '명'; };
    return q('simpson', '두 약을 먹고 나은 사람 수예요(나은 사람/먹은 사람). <b>가벼운 감기와 심한 감기를 따로</b> 볼 때와 <b>모두 합쳐</b> 볼 때, 더 잘 낫는 약은?', pc(R, [tt(b, c), tt(b, 1 - c), tt(1 - b, c), tt(1 - b, 1 - c)]), ['나은 사람 수가 아니라 <b>100명이라면 몇 명</b>인지로 견주어요.', '가벼운 감기는 ' + d.slice(0, 2).map(function (x, i) { return nm[i] + ' ' + Math.round(x[0] / x[1] * 100) + '%'; }).join(', ') + ', 심한 감기는 ' + d.slice(2).map(function (x, i) { return nm[i] + ' ' + Math.round(x[0] / x[1] * 100) + '%'; }).join(', ') + '예요.', '합칠 때는 비율끼리 더하지 말고, 사람 수를 먼저 더해요. ' + (d[0][0] + d[2][0]) + '/' + (d[0][1] + d[2][1]) + '명과 ' + (d[1][0] + d[3][0]) + '/' + (d[1][1] + d[3][1]) + '명'], '<b>' + tt(b, c) + '</b>. ' + (b !== c ? '심한 환자가 어느 쪽에 많았는지에 따라 합친 결과가 뒤집힐 수 있어요(심슨의 역설).' : '이번에는 따로 봐도 합쳐 봐도 같아요.'), { d: d }, tb(['', '가 약', '나 약'], [['가벼운 감기', f(d[0]), f(d[1])], ['심한 감기', f(d[2]), f(d[3])]]));
  };
  var QR = [['아이', '책', '읽었다', '읽지 않았다', '안 읽은', '권'], ['친구', '노래', '안다', '모른다', '모르는', '곡'], ['열쇠', '문', '연다', '열지 못한다', '못 여는', '개'], ['학생', '문제', '풀었다', '풀지 못했다', '못 푼', '개']];
  /* s = [앞 모두?, 뒤 모두?, 아니다?] : 모든/어떤 x 는 모든/어떤 y 를 (안) R */
  function qOK(s, M) { var f = function (x, y) { return !!(M >> (x * 2 + y) & 1) !== !!s[2]; }, g = function (x) { return s[1] ? f(x, 0) && f(x, 1) : f(x, 0) || f(x, 1); }; return s[0] ? g(0) && g(1) : g(0) || g(1); }
  function qText(s, w) { return (s[0] ? '모든 ' + iga(w[0]) : '어떤 ' + iga(w[0]) + ' 있어서, 그 ' + eun(w[0])).replace(/^모든 (.*)$/, '모든 $1 저마다') + ' ' + (s[2] ? (s[1] ? eul(w[1]) + ' 한 ' + w[5] + '도 ' + w[3] : w[4] + ' ' + iga(w[1]) + ' 적어도 한 ' + w[5] + ' 있다') : (s[1] ? '모든 ' + eul(w[1]) : '적어도 한 ' + w[5] + '의 ' + eul(w[1])) + ' ' + w[2]); }
  HA.check = function (lv, T, R, seen) {
    var a, b, x, n, d, r, f, k, s, o, w;
    if (lv === 9) return bank('fall', F9, R, seen, '까닭이 정말 결론을 받쳐 주는지 봐요. 둘 사이에 구멍이 있어요.', '보기마다 이 말에 꼭 맞는 이름인지 하나씩 대어 봐요.');
    if (lv === 7) { do { a = [ri(R, 2, 9) * 5, ri(R, 50, 95)]; b = [ri(R, 2, 9) * 5, ri(R, 50, 95)]; x = (a[0] * a[1] + b[0] * b[1]) / (a[0] + b[0]); } while (x !== Math.floor(x) || a[0] === b[0] || Math.abs(a[1] - b[1]) < 6 || Math.abs(x - (a[1] + b[1]) / 2) < 1); return q('wavg', '1반 <b>' + a[0] + '명</b>의 평균은 <b>' + a[1] + '점</b>, 2반 <b>' + b[0] + '명</b>의 평균은 <b>' + b[1] + '점</b>이에요. 두 반을 합친 평균은 몇 점일까요?', nums(R, x, [Math.floor((a[1] + b[1]) / 2), a[0] > b[0] ? b[1] : a[1], x + 2, x - 2], '점'), ['평균 두 개를 더해 반으로 나누면 사람이 많은 반이 손해예요.', '반마다 점수를 모두 더한 것을 먼저 구해요. ' + a[0] + ' × ' + a[1] + ' = ' + a[0] * a[1], '모두 ' + (a[0] * a[1] + b[0] * b[1]) + '점을 ' + (a[0] + b[0]) + '명이 나누어 가져요.'], '(' + a[0] * a[1] + ' + ' + b[0] * b[1] + ') ÷ ' + (a[0] + b[0]) + ' = <b>' + x + '점</b>. 사람이 많은 반 쪽으로 가까워요.', [a, b]); }
    if (lv === 8) {
      n = 1000; do { d = pick(R, [5, 10, 20, 40]); r = pick(R, [5, 10, 20]); f = (n - d) * r / 100; x = Math.round(100 * d / (d + f)); o = [x, 100 - r, r, 100]; } while (f !== Math.floor(f) || new Set2(o).dup);
      return q('bayes', '<b>1000명</b> 가운데 <b>' + d + '명</b>만 걸린 병이 있어요. 검사는 아픈 사람을 모두 찾아내지만, <b>안 아픈 사람의 ' + r + '%</b>에게도 잘못 빨간불을 켜요. 빨간불이 켜진 사람이 <b>진짜 아플</b> 가능성은 얼마쯤일까요?', pc(R, o.map(function (v) { return '약 ' + v + '%'; }).map(function (t, i) { return i === 3 ? '100%' : t; })), ['비율로 생각하면 헷갈려요. 1000명을 직접 나눠 봐요.', '아픈 사람 ' + d + '명은 모두 빨간불. 안 아픈 ' + (n - d) + '명 가운데 빨간불은 ' + f + '명이에요.', '빨간불은 모두 ' + (d + f) + '명. 그 가운데 진짜는 ' + d + '명뿐이에요.'], '빨간불 ' + (d + f) + '명 가운데 진짜는 ' + d + '명이니 <b>약 ' + x + '%</b>. 드문 병일수록 잘못 켜진 빨간불이 더 많아요.', { d: d, r: r });
    }
    w = pick(R, QR); s = [ri(R, 0, 1), ri(R, 0, 1), ri(R, 0, 1)]; var ng = [1 - s[0], 1 - s[1], 1 - s[2]]; x = shuf(R, range(8).map(function (i) { return [i & 1, i >> 1 & 1, i >> 2 & 1]; }).filter(function (z) { return String(z) !== String(ng) && String(z) !== String(s); })); o = [ng].concat(x.slice(0, 3)); k = function (v) { return v ? '모든' : '어떤'; };
    return q('neg', '이 말이 <b>틀렸다면</b>, 꼭 맞는 말은 어느 것일까요?', pc(R, o.map(function (z) { return qText(z, w) + '.'; })), ['"모든 ~"이 틀리려면 안 그런 것이 <b>하나만</b> 있으면 돼요.', '앞에서부터 차례로 뒤집어요. "모든"은 "어떤(적어도 하나)"으로, "어떤"은 "모든"으로.', '마지막 말도 뒤집어요. "' + w[2 + s[2]] + '"는 "' + w[3 - s[2]] + '"로! 그러면 한 ' + w[5] + '인지 모두인지도 바뀌어요.'], '<b>' + qText(ng, w) + '.</b> "' + k(s[0]) + ' ' + w[0] + '" → "' + k(1 - s[0]) + ' ' + w[0] + '", "' + (s[1] ? '모두' : '하나라도') + '" → "' + (s[1] ? '하나라도' : '모두') + '", 끝말까지 차례로 뒤집었어요.', { s: s, o: o }, rows([qText(s, w) + '.']));
  };

  G.HP = HP; G.HA = HA;
  G._h4 = { q: q, pc: pc, tb: tb, bank: bank, say: say, bits: bits, fact: fact, iN: iN, eunN: eunN, gwaN: gwaN, euroN: euroN, seqs: seqs, NO: NO };
  /* 7단계부터는 여기로. 진단(probe)도 모두 고르기 문제라 그대로 씀 */
  var make0 = G.make, apply0 = G.apply, probe0 = G.probe;
  G.make = function (m, lv, T, R, seen) { if (lv < 7) return make0(m, lv, T, R, seen); var p = HP[m](lv, T, R, seen || {}); p.m = m; p.lv = lv; return p; };
  G.apply = function (m, lv, T, R, seen) { if (lv < 7) return apply0(m, lv, T, R, seen); var p = HA[m](lv, T, R, seen || {}); p.m = m; p.lv = lv; p.apply = 1; return p; };
  G.probe = function (m, lv, T, R, seen) { if (lv < 7) return probe0(m, lv, T, R, seen); var p = G.make(m, lv, T, R, seen); return p.kind === 'choice' ? p : G.apply(m, lv, T, R, seen); };
})(window.LogicGen);
