/* 논리공부 문제 만들기 2(2027-01-01): 4~6단계 문제 high() · 응용 문제 apply()(1~6단계, 배운 원리를 다른 모양에 쓰는 고르기 문제) · 수준 진단 차례 dNext().
   gen.js 다음에 불러옴. 문제 모양과 규칙은 gen.js 와 같음. raw = 검사(tools\logic_test.js)가 답을 다시 셀 때 쓰는 자료. */
(function (G) {
  var H = G._h, J = G.josa, ri = H.ri, pick = G.pick, shuf = H.shuf, range = H.range, perms = H.perms, choice = H.choice, mk = H.mk, ida = H.ida, idaN = H.idaN, eulN = H.eulN, iga = J.iga, eun = J.eun, eul = J.eul, gwa = J.gwa, WHO = G.WHO;
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function eunN(n) { return H.nb(n) ? '은' : '는'; }
  /* 수를 고르는 보기: 답 · 헷갈리는 수 · 가까운 수. u 단위 */
  function nums(R, ans, near, u) { var o = H.numChoices(R, ans, near.filter(function (x) { return x !== ans && x === Math.floor(x); })); return { c: o.c.map(function (x) { return x + (u || ''); }), a: o.a }; }
  function ch(sub, q, o, hints, exp, more) { return mk({ kind: 'choice', sub: sub, q: q, vis: '', c: o.c, a: o.a, wide: 1, hints: hints, exp: exp }, more || {}); }
  function rows(a) { return '<div class="lg-rows">' + a.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>'; }

  /* =================== 규칙 찾기 4~6 =================== */
  function dots(k, n) {                                                 /* k 0 세모 수 · 1 네모 수 · 2 성냥개비 네모 */
    var s = '', i, j, w = k === 2 ? n * 18 + 6 : n * 14 + 2, h = k === 2 ? 24 : n * 14 + 2;
    if (k === 2) for (i = 0; i <= n; i++) s += '<path d="M' + (3 + i * 18) + ' 3v18' + (i < n ? 'M' + (3 + i * 18) + ' 3h18M' + (3 + i * 18) + ' 21h18' : '') + '" stroke="#b5651d" stroke-width="3" stroke-linecap="round"/>';
    else for (i = 0; i < n; i++) for (j = 0; j < (k ? n : i + 1); j++) s += '<circle cx="' + (8 + j * 14) + '" cy="' + (8 + i * 14) + '" r="5" fill="#d9722a"/>';
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w * 1.25 + '" height="' + h * 1.25 + '" aria-hidden="true">' + s + '</svg>';
  }
  function grow(k, n) { return k === 2 ? 3 * n + 1 : k ? n * n : n * (n + 1) / 2; }
  function hRule(lv, T, R) {
    var a, b, x, n, ans, o, d, s;
    if (lv === 4) {
      a = ri(R, 2, 4); b = pick(R, [-1, 1, 2, 3]); x = shuf(R, range(8)).slice(0, 4).map(function (v) { return v + 2; }); ans = a * x[3] + b;
      return ch('box', '규칙 상자에 수를 넣으면 다른 수가 나와요. <b>' + x[3] + eulN(x[3]) + ' 넣으면</b> 얼마가 나올까요?', nums(R, ans, [a * x[3], x[3] + (a * x[0] + b - x[0]), ans + a]),
        ['더하기 하나로는 셋이 모두 맞지 않아요. 몇 배를 한 다음, 더하거나 빼 봐요.', '넣은 수를 ' + a + '배 해 봐요. 나온 수와 얼마나 다를까요?', x[0] + ' × ' + a + ' = ' + a * x[0] + '. 여기에 ' + Math.abs(b) + eulN(Math.abs(b)) + ' ' + (b > 0 ? '더하면' : '빼면') + ' ' + (a * x[0] + b) + idaN(a * x[0] + b)],
        '규칙은 <b>× ' + a + ' 한 다음 ' + (b > 0 ? '+ ' : '− ') + Math.abs(b) + '</b>. ' + x[3] + ' × ' + a + (b > 0 ? ' + ' : ' − ') + Math.abs(b) + ' = <b>' + ans + '</b>',
        { raw: { x: x, y: x.slice(0, 3).map(function (v) { return a * v + b; }) }, vis: rows(x.slice(0, 3).map(function (v) { return v + ' → 📦 → <b>' + (a * v + b) + '</b>'; }).concat([x[3] + ' → 📦 → <b>?</b>'])) });
    }
    if (lv === 5 && R() < .5) {
      s = ri(R, 2, 12); d = ri(R, 3, 9); n = pick(R, [10, 15, 20]); ans = s + d * (n - 1); a = range(4).map(function (k) { return s + d * k; });
      return ch('nth', '같은 규칙으로 계속 가요. <b>' + n + '번째</b> 수는 얼마일까요?', nums(R, ans, [s + d * n, d * n, ans - d]),
        ['하나씩 다 쓰지 않아도 돼요. 첫 수에서 몇 번 커지는지 세어 봐요.', '2번째 수는 1번 커졌고, 3번째 수는 2번 커졌어요. ' + n + '번째 수는 몇 번 커졌을까요?', d + '씩 ' + (n - 1) + '번 커져요. 첫 수 ' + s + '에 더해 봐요.'],
        n + '번째까지는 <b>' + (n - 1) + '번</b> 커져요. ' + s + ' + ' + d + ' × ' + (n - 1) + ' = <b>' + ans + '</b>', { raw: { s: s, d: d, n: n }, vis: H.seqVis(a).replace('<span class="q">?</span>', '<span>…</span>') });
    }
    if (lv === 5) {
      var pat = pick(R, [[0, 1, 2], [0, 1, 2, 3], [0, 0, 1, 2, 3], [0, 1, 1, 2, 3]]), it = shuf(R, T.items), L = pat.length; n = ri(R, 20, 60); ans = pat[(n - 1) % L];
      o = choice(R, [it[ans]].concat(it.filter(function (x) { return x !== it[ans]; }))); var r = n % L;
      return ch('mod', '이 차례가 끝없이 되풀이돼요. <b>' + n + '번째</b>는 무엇일까요?', { c: o.c.map(function (x) { return x[1]; }), a: o.a },
        ['한 묶음이 몇 개인지 먼저 세어요.', '한 묶음은 ' + L + '개예요. ' + n + '개 안에 묶음이 몇 번 들어가고 몇 개가 남을까요?', r ? n + ' ÷ ' + L + '의 나머지는 ' + r + idaN(r) + ' 묶음의 ' + r + '번째를 봐요.' : n + eunN(n) + ' ' + L + '로 딱 나누어떨어져요. 묶음의 맨 끝을 봐요.'],
        n + ' ÷ ' + L + ' = ' + Math.floor(n / L) + (r ? ' … <b>나머지 ' + r + '</b>. 묶음의 ' + r + '번째와 같아요.' : ', <b>나머지가 없으니</b> 묶음의 마지막과 같아요.'),
        { raw: { pat: pat.map(function (k) { return it[k][1]; }), n: n }, vis: '<div class="lg-seq big">' + pat.concat(pat).map(function (k) { return '<span>' + it[k][1] + '</span>'; }).join('') + '<span>…</span></div>' });
    }
    var k = ri(R, 0, 2); n = k === 2 ? ri(R, 8, 20) : ri(R, 7, 12); ans = grow(k, n);
    return ch('grow', '그림이 규칙대로 커져요. <b>' + n + '번째</b> 그림에는 ' + (k === 2 ? '막대가' : '점이') + ' 몇 개일까요?', nums(R, ans, k === 2 ? [n * 4, n * 3, ans + 3] : k ? [n * 2, n * 4, n * (n - 1)] : [n * n, ans - n, n * 2], '개'),
      [['줄마다 몇 개인지 봐요. 아래로 갈수록 하나씩 늘어요.', '가로와 세로에 점이 몇 개씩 있는지 봐요.', '네모가 하나 늘 때 막대는 몇 개 더 필요할까요?'][k],
        ['똑같은 그림을 하나 더 뒤집어 붙이면 네모꼴이 돼요.', '3번째 그림은 3개씩 3줄이에요.', '첫 네모는 막대 4개, 그다음부터는 3개씩 더 필요해요.'][k],
        [n + '번째를 두 개 붙이면 한 줄에 ' + (n + 1) + '개씩 ' + n + '줄이에요. 그것의 반이에요.', n + '번째 그림은 ' + n + '개씩 ' + n + '줄이에요.', '3개씩 ' + n + '번, 그리고 맨 처음 막대 1개를 더해요.'][k]],
      [n + ' × ' + (n + 1) + ' ÷ 2', n + ' × ' + n, '3 × ' + n + ' + 1'][k] + ' = <b>' + ans + '개</b>예요. 그림을 다 그리지 않아도 <b>식</b>으로 알 수 있어요.',
      { raw: { k: k, n: n }, vis: '<div class="lg-grow">' + [1, 2, 3, 4].map(function (i) { return '<div>' + dots(k, i) + '<small>' + i + '번째</small></div>'; }).join('') + '</div>' });
  }

  /* =================== 단서로 추리 4~6 =================== */
  function solve4(cl) { return perms(4).filter(function (a) { return cl.every(function (c) { return H.clueOK(c, [a, null]); }); }); }
  function hClue(lv, T, R) {
    var two = lv > 4, n = two ? 3 : 4, W = shuf(R, WHO).slice(0, n), IT = shuf(R, T.items).slice(0, n), A, cl, bad, solve = two ? function (c) { return H.solveGrid(c, true); } : solve4;
    do {
      A = two ? pick(R, H.allGrid(true)) : [pick(R, perms(4)), null]; var cand = [], p, q, i, h;
      for (p = 0; p < n; p++) for (i = 0; i < n; i++) {
        cand.push({ t: 'no', p: p, i: i }); for (q = p + 1; q < n; q++) cand.push({ t: 'or', p: p, r: q, i: i });
        if (two) { cand.push({ t: 'nohat', p: p, h: i }, { t: 'link', i: p, h: i }, { t: 'nolink', i: p, h: i }); if (lv === 6) for (q = 0; q < n; q++) if (q !== p) for (h = 0; h < 3; h++) cand.push({ t: 'if', p: p, i: i, r: q, h: h }); }
      }
      cand = cand.filter(function (c) { return H.clueOK(c, A) && !(c.t === 'if' && R() < .6); });
      cl = H.least(R, cand, solve); var cnt = function (t) { return cl.filter(function (c) { return c.t === t; }).length; };
      bad = solve(cl).length !== 1 || cl.length > 6 || (lv === 4 && !cnt('or')) || (lv === 5 && (cnt('link') + cnt('nolink') < 2 || cnt('link') > 1)) || (lv === 6 && (cnt('if') < 1 || cnt('if') > 2 || cnt('link') > 1));
    } while (bad);
    cl = shuf(R, cl);
    var txt = W.map(function (w, k) { return w[0] + ' – ' + IT[A[0][k]][0] + (two ? ' · ' + G.HATS[A[1][k]][0] + ' 모자' : ''); }).join(', '), k0 = ri(R, 0, n - 1);
    return { kind: 'grid', two: two, who: W, items: IT, ans: A, raw: cl, clues: cl.map(function (c) { return H.clueText(c, W, IT); }), q: '바로 알려 주는 단서가 없어요. <b>단서를 이어서</b> 표를 채워요.',
      hints: [lv === 6 ? '"만약" 단서는 거꾸로도 써요. 뒷말이 틀리면 앞말도 틀려요.' : '"고르지 않았어요"를 모두 ✕로 적은 다음, 한 줄에 빈칸이 몇 개 남는지 봐요.',
        two ? '물건과 모자를 이어 봐요. 어떤 물건의 모자 색을 알면, 그 색이 아닌 친구는 그 물건도 아니에요.' : '"둘 중 하나"라면 나머지 친구는 모두 ✕예요. 한 줄에 칸이 하나만 남으면 ○!',
        '귀띔! ' + eun(W[k0][0]) + ' ' + eul(IT[A[0][k0]][0]) + ' 골랐어요. 여기서부터 이어 가 봐요.'], exp: '정답은 <b>' + txt + '</b>' };
  }

  /* =================== 참말 거짓말 5~6: 늘 참말만 하는 친구 · 늘 거짓말만 하는 친구 =================== */
  /* v[i] 참말쟁이인지 */
  function sayOK(s, v) { var l = v.filter(function (x) { return !x; }).length; return s.t === 'L' ? !v[s.x] : s.t === 'T' ? v[s.x] : s.t === 'S' ? v[s.x] === v[s.y] : s.t === 'N' ? l === s.k : l >= s.k; }
  function sayText(s, W) { var x = W[s.x] && W[s.x][0], y = W[s.y] && W[s.y][0]; return s.t === 'L' ? eun(x) + ' 거짓말쟁이야.' : s.t === 'T' ? eun(x) + ' 참말쟁이야.' : s.t === 'S' ? gwa(x) + ' ' + eun(y) + ' 같은 편이야.' : s.t === 'N' ? '우리 중 거짓말쟁이는 딱 ' + s.k + '명이야.' : '우리 중 거짓말쟁이는 ' + s.k + '명이 넘거나 같아.'; }
  function all2(n) { return range(1 << n).map(function (m) { return range(n).map(function (i) { return !!(m >> i & 1); }); }); }
  function roles(st) { return all2(st.length).filter(function (v) { return st.every(function (s, i) { return sayOK(s, v) === v[i]; }); }); }
  function hTruth(lv, T, R) {
    if (lv === 4) return H.gTruth(4, T, R);
    var n = lv === 5 ? 3 : 4, W = shuf(R, WHO).slice(0, n), st, r, key;
    for (;;) {
      st = range(n).map(function (i) { var o = shuf(R, range(n).filter(function (x) { return x !== i; })), z = R(); return z < .4 ? { t: 'L', x: o[0] } : z < .55 ? { t: 'T', x: o[0] } : z < .7 && n > 2 ? { t: 'S', x: Math.min(o[0], o[1]), y: Math.max(o[0], o[1]) } : z < .9 || lv === 5 ? { t: 'N', k: ri(R, 1, n - 1) } : { t: 'A', k: 2 }; });
      key = {}; if (st.some(function (s) { var q = JSON.stringify(s); if (key[q]) return true; key[q] = 1; return false; })) continue;
      if (st.filter(function (s) { return s.t === 'N' || s.t === 'A'; }).length > 1 + (n > 3 ? 1 : 0)) continue;
      r = roles(st); if (r.length === 1 && r[0].some(Boolean) && r[0].some(function (x) { return !x; })) break;
    }
    var v = r[0], nm = function (u) { return W.filter(function (_, i) { return u[i]; }).map(function (w) { return w[0]; }).join(', '); };
    var o = choice(R, [v].concat(shuf(R, all2(n).filter(function (u) { return String(u) !== String(v) && u.some(Boolean); })).slice(0, 3)).map(nm)), L = range(n).filter(function (i) { return !v[i]; }), k = pick(R, L), t0 = v.indexOf(true);
    return ch('role', '<b>참말쟁이</b>는 늘 참말만, <b>거짓말쟁이</b>는 늘 거짓말만 해요. 참말쟁이를 모두 고르면?', o,
      ['한 명을 골라 "이 친구가 참말쟁이라면?" 하고 끝까지 따라가 봐요.', '따라가다가 말이 서로 안 맞으면, 처음에 한 생각이 틀린 거예요. 그러면 그 친구는 반대쪽이에요.', '귀띔! ' + eun(W[k][0]) + ' 거짓말쟁이예요. 그러니 ' + W[k][0] + '의 말은 거꾸로 들어요.'],
      '참말쟁이는 <b>' + nm(v) + '</b>. ' + W[t0][0] + '의 말은 그대로 맞고, ' + L.map(function (i) { return W[i][0]; }).join(', ') + '의 말은 모두 틀려요. 다른 경우는 어딘가에서 말이 안 맞아요.',
      { raw: st, v: v, who: W, vis: '<div class="lg-say">' + W.map(function (w, i) { return '<div><i>' + w[1] + '</i><b>' + w[0] + '</b><p>' + sayText(st[i], W) + '</p></div>'; }).join('') + '</div>' });
  }

  /* =================== 차례와 계획 4~6 =================== */
  function jugNext(s, cap, m) {                                         /* m: f0 채우기 · e0 비우기 · p0 부어 옮기기(0→1) */
    var i = +m[1], j = 1 - i, t = s.slice(), k; if (m[0] === 'f') t[i] = cap[i]; else if (m[0] === 'e') t[i] = 0; else { k = Math.min(t[i], cap[j] - t[j]); t[i] -= k; t[j] += k; } return t;
  }
  var JM = ['f0', 'f1', 'e0', 'e1', 'p0', 'p1'];
  function jugPath(cap, goal) {
    var q = [[[0, 0], []]], seen = { '0,0': 1 }; while (q.length) { var c = q.shift(); if (c[0][0] === goal || c[0][1] === goal) return c[1]; JM.forEach(function (m) { var t = jugNext(c[0], cap, m); if (!seen[t]) { seen[t] = 1; q.push([t, c[1].concat(m)]); } }); } return null;
  }
  function gJug(lv, R) {
    var c, g, path; do { c = [ri(R, 3, 7), ri(R, 4, 9)]; g = ri(R, 1, 8); path = c[0] < c[1] ? jugPath(c, g) : null; } while (!path || (lv === 4 ? path.length < 3 || path.length > 4 : path.length < 6 || path.length > 8));
    var s = [0, 0], step = path.map(function (m) { s = jugNext(s, c, m); return (m[0] === 'f' ? c[+m[1]] + 'L 통 채우기' : m[0] === 'e' ? c[+m[1]] + 'L 통 비우기' : c[+m[1]] + 'L 통에서 ' + c[1 - m[1]] + 'L 통으로 붓기') + ' (' + s[0] + ', ' + s[1] + ')'; });
    return { kind: 'jug', cap: c, goal: g, min: path.length, max: path.length + 4, q: c[0] + 'L 통과 ' + c[1] + 'L 통만 있어요. 눈금은 없어요. <b>물 ' + g + 'L</b>를 만들어 봐요.', note: path.length + '번이면 할 수 있어요. ' + (path.length + 4) + '번 안에 만들어요.',
      hints: ['한쪽을 가득 채워 다른 쪽에 부으면, 남는 물이나 빈 자리가 생겨요. 그것이 열쇠예요.', '첫 두 번은 이렇게 해 봐요. ' + step.slice(0, 2).join(' → '), '거기서 이어 가면 ' + step[2] + '. 이제 몇 번 안 남았어요!'], exp: step.map(function (x, i) { return '①②③④⑤⑥⑦⑧'[i] + ' ' + x; }).join(' → ') };
  }
  var JOB = [
    ['떡볶이 만들기', [['물 끓이기', []], ['떡 씻기', []], ['떡 넣고 끓이기', [0, 1]], ['달걀 삶기', []], ['그릇에 담기', [2, 3]]]],
    ['캠핑 준비', [['텐트 치기', []], ['장작 모으기', []], ['불 피우기', [1]], ['이불 깔기', [0]], ['고기 굽기', [2]]]],
    ['생일잔치 준비', [['빵 굽기', []], ['크림 만들기', []], ['빵에 크림 바르기', [0, 1]], ['풍선 불기', []], ['풍선 달기', [3]]]]];
  function crit(d, dep) { var e = []; d.forEach(function (x, i) { e[i] = x + Math.max.apply(null, [0].concat(dep[i].map(function (j) { return e[j]; }))); }); return e; }
  function gCrit(R) {
    var j, d, dep, e, ans, tot; do { j = pick(R, JOB); dep = j[1].map(function (x) { return x[1]; }); d = j[1].map(function () { return ri(R, 2, 12); }); e = crit(d, dep); ans = Math.max.apply(null, e); tot = sum(d); } while (ans === Math.max.apply(null, d) || tot - ans < 4);
    var last = e.indexOf(ans), way = [last]; while (dep[way[0]].length) way.unshift(dep[way[0]].slice().sort(function (a, b) { return e[b] - e[a]; })[0]);
    return ch('crit', '<b>' + j[0] + '</b>! 친구가 많아서 따로 할 수 있는 일은 <b>한꺼번에</b> 해요. 가장 빨리 끝내면 몇 분일까요?', nums(R, ans, [tot, Math.max.apply(null, d), ans + Math.min.apply(null, d)], '분'),
      ['모두 더하면 안 돼요. 한꺼번에 할 수 있는 일이 있어요.', '꼭 기다려야 하는 일끼리 줄을 이어 봐요. 줄이 몇 개 생길까요?', '가장 오래 걸리는 줄은 ' + way.map(function (i) { return j[1][i][0]; }).join(' → ') + ' 차례예요. 그 줄만 더해요.'],
      '가장 긴 줄 <b>' + way.map(function (i) { return j[1][i][0] + ' ' + d[i] + '분'; }).join(' → ') + '</b> = <b>' + ans + '분</b>. 다른 일은 그동안 끝나요.',
      { raw: { d: d, dep: dep }, vis: rows(j[1].map(function (x, i) { return '①②③④⑤'[i] + ' ' + x[0] + ' <b>' + d[i] + '분</b>' + (x[1].length ? ' <small>' + x[1].map(function (k) { return '①②③④⑤'[k]; }).join('') + ' 끝난 뒤</small>' : ''); })) });
  }
  function gHanoi4(R) {
    var to = pick(R, [1, 2]);
    return { kind: 'hanoi', n: 4, to: to, min: 15, max: 22, q: '이번에는 <b>네 개</b>예요! 탑을 <b>별 표시 기둥</b>으로 옮겨요. 작은 것 위에 큰 것은 못 놓아요.', note: '15번이면 할 수 있어요. 22번 안에 옮겨요.',
      hints: ['가장 큰 것을 옮기려면 위의 세 개가 모두 쉬는 기둥에 가 있어야 해요.', '세 개짜리 탑을 옮기는 방법을 먼저 떠올려요. 그것을 두 번 쓰면 돼요.', '가장 작은 것을 맨 처음 별이 없는 쉬는 기둥에 놓으면 잘 풀려요.'], exp: '<b>세 개 옮기기(7번) → 가장 큰 것(1번) → 세 개 옮기기(7번)</b> = 15번. 큰 문제를 작은 문제로 나눈 거예요.' };
  }

  /* =================== 모양과 공간 4~6 =================== */
  function profile(h) { return '<svg class="lg-poly" viewBox="-2 -2 84 84" aria-hidden="true">' + h.map(function (n, x) { return range(n).map(function (z) { return '<rect x="' + (10 + x * 20) + '" y="' + (60 - z * 20) + '" width="20" height="20" fill="#ffe3a8" stroke="#3a3024" stroke-width="2"/>'; }).join(''); }).join('') + '</svg>'; }
  function seenAll(A) {                                                 /* 기둥마다 꼭대기(빈칸은 바닥)가 반은 보이는지 */
    for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) { var h = A[y][x], g = function (a, b) { return A[a] && A[a][b] || 0; }; if (g(y + 1, x + 1) > h || g(y + 2, x + 2) > h + 1 || (g(y, x + 1) > h && g(y + 1, x) > h)) return false; if (g(y + 1, x + 2) > h + 1 || g(y + 2, x + 1) > h + 1) return false; } return true;
  }
  function front(A) { return range(3).map(function (x) { return Math.max(A[0][x], A[1][x], A[2][x]); }); }
  function side(A) { return [2, 1, 0].map(function (y) { return Math.max.apply(null, A[y]); }); }
  function gView(R) {
    var A, f, s, ok; do { A = range(3).map(function () { return range(3).map(function () { return pick(R, [0, 1, 1, 2, 2, 3]); }); }); f = front(A); s = side(A); ok = seenAll(A) && f.every(Boolean) && s.every(Boolean) && String(f) !== String(s) && String(f) !== String(f.slice().reverse()); } while (!ok);
    var isF = R() < .5, ans = isF ? f : s, list = [ans], add = function (a) { if (list.length < 4 && a.every(function (v) { return v > 0 && v < 4; }) && !list.some(function (b) { return String(a) === String(b); })) list.push(a); };
    add(isF ? s : f); add(ans.slice().reverse()); while (list.length < 4) { var z = ans.slice(), i = ri(R, 0, 2); z[i] += pick(R, [-1, 1]); add(z); }
    var o = choice(R, list), S3 = 24, pt = function (a, b) { return ((a - b) * S3 * .87).toFixed(1) + ',' + ((a + b) * S3 * .5).toFixed(1); }, fl = '';
    for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) fl += '<polygon points="' + [pt(x, y), pt(x + 1, y), pt(x + 1, y + 1), pt(x, y + 1)].join(' ') + '" fill="#f4ead6" stroke="#cdbb95" stroke-width="1"/>';
    var svg = H.cubes(A).replace(/viewBox="(\S+) (\S+) (\S+) ([^"]+)"/, function (_, a, b, c, d) { return 'viewBox="' + a + ' ' + b + ' ' + c + ' ' + (+d + 8) + '"'; }).replace('>', '>' + fl).replace('</svg>', '<g stroke="none" fill="#a8322d" font-size="15" font-family="Jua,sans-serif" text-anchor="middle"><text x="-45" y="68">앞 ↗</text><text x="45" y="68">↖ 옆</text></g></svg>');
    return ch('view', '쌓기나무를 <b>' + (isF ? '앞' : '옆') + '</b>에서 똑바로 보면 어떤 모양일까요?', { c: o.c.map(profile), a: o.a },
      ['똑바로 보면 앞뒤는 안 보이고, 줄마다 가장 높은 것만 보여요.', (isF ? '앞' : '옆') + ' 화살표 쪽에 서 있다고 생각해요. 왼쪽 줄부터 가장 높은 기둥을 세어 봐요.', '맨 왼쪽 줄은 ' + ans[0] + '층으로 보여요.'], '줄마다 <b>가장 높은 기둥</b>만 보여요. 왼쪽부터 <b>' + ans.join(', ') + '층</b>이에요.',
      { raw: { A: A, f: isF }, rawC: o.c, vis: svg, pics: 1 });
  }
  var NETS = [[[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]]];
  /* 전개도를 바닥에 굴려 보며 칸마다 어느 면인지: 면 번호 0~5, 마주 보는 면은 합이 5 */
  function foldNet(cells) {
    var at = {}, face = [], k = function (c) { return c[0] + ',' + c[1]; }; cells.forEach(function (c, i) { at[k(c)] = i; });
    (function go(c, o) { var i = at[k(c)]; if (i == null || face[i] != null) return; face[i] = o[0];                 /* o [바닥, 오른쪽, 앞] */
      go([c[0] + 1, c[1]], [o[1], 5 - o[0], o[2]]); go([c[0] - 1, c[1]], [5 - o[1], o[0], o[2]]); go([c[0], c[1] + 1], [o[2], o[1], 5 - o[0]]); go([c[0], c[1] - 1], [5 - o[2], o[1], o[0]]); })(cells[0], [0, 1, 2]);
    return face;
  }
  var FR = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍉'];
  function gNet(R) {
    var c = pick(R, NETS).map(function (p) { return p.slice(); }), t = ri(R, 0, 3), f = R() < .5, W, h;
    c = c.map(function (p) { p = f ? [-p[0], p[1]] : p; for (var i = 0; i < t; i++) p = [-p[1], p[0]]; return p; }); var mx = Math.min.apply(null, c.map(function (p) { return p[0]; })), my = Math.min.apply(null, c.map(function (p) { return p[1]; })); c = c.map(function (p) { return [p[0] - mx, p[1] - my]; });
    W = 1 + Math.max.apply(null, c.map(function (p) { return p[0]; })); h = 1 + Math.max.apply(null, c.map(function (p) { return p[1]; }));
    var fr = shuf(R, FR), fc = foldNet(c), i = ri(R, 0, 5), j = fc.indexOf(5 - fc[i]), near = range(6).filter(function (k) { return k !== i && k !== j; }), o = choice(R, [fr[j]].concat(shuf(R, near).slice(0, 3).map(function (k) { return fr[k]; }))), nx = near.filter(function (k) { return Math.abs(c[k][0] - c[i][0]) + Math.abs(c[k][1] - c[i][1]) === 1; })[0];
    return ch('net', '이 전개도를 접어 상자를 만들어요. <b>' + fr[i] + '</b> 그림과 <b>마주 보는</b> 면은 무엇일까요?', o,
      ['서로 붙어 있는 두 칸은 접으면 이웃이 돼요. 마주 볼 수 없어요.', '한 줄로 늘어선 칸에서는 <b>한 칸 건너</b>가 마주 보는 면이에요.', fr[i] + ' 바로 옆의 ' + fr[nx] + ' 그림은 답이 아니에요. ' + fr[i] + ' 그림을 바닥에 놓고 하나씩 세워 봐요.'], fr[i] + ' 그림을 바닥에 놓고 접으면 <b>' + fr[j] + '</b> 그림이 뚜껑이 돼요. 한 줄에서는 한 칸 건너가 마주 봐요.',
      { raw: { c: c, i: i, fr: fr }, big: 1, vis: '<svg class="lg-net" viewBox="-2 -2 ' + (W * 40 + 4) + ' ' + (h * 40 + 4) + '" style="width:' + W * 54 + 'px" aria-hidden="true">' + c.map(function (p, k) { return '<rect x="' + p[0] * 40 + '" y="' + p[1] * 40 + '" width="40" height="40" fill="' + (k === i ? '#ffe08a' : '#fffdf6') + '" stroke="#3a3024" stroke-width="2"/><text x="' + (p[0] * 40 + 20) + '" y="' + (p[1] * 40 + 28) + '" font-size="22" text-anchor="middle">' + fr[k] + '</text>'; }).join('') + '</svg>' });
  }
  var DIR = [['오른쪽', '➡'], ['왼쪽', '⬅'], ['앞', '⬇'], ['뒤', '⬆']];
  function roll(d, k) { var t = d[0], f = d[1], r = d[2]; return k === 0 ? [7 - r, f, t] : k === 1 ? [r, f, 7 - t] : k === 2 ? [7 - f, t, r] : [f, 7 - t, r]; }      /* d [위, 앞, 오른쪽] */
  function die(d) {
    return '<svg class="lg-die" viewBox="-50 -50 100 104" aria-hidden="true" stroke="#3a3024" stroke-width="2" stroke-linejoin="round"><polygon points="0,-46 42,-23 0,0 -42,-23" fill="#fff"/><polygon points="-42,-23 0,0 0,48 -42,25" fill="#f4ead6"/><polygon points="42,-23 0,0 0,48 42,25" fill="#e5d3ac"/><g stroke="none" fill="#a8322d" font-size="24" font-family="Jua,sans-serif" text-anchor="middle"><text x="0" y="-15">' + d[0] + '</text><text x="-21" y="21">' + d[1] + '</text><text x="21" y="21">' + d[2] + '</text></g></svg>';
  }
  function gRoll(R) {
    var t = ri(R, 1, 6), o = shuf(R, range(6).map(function (x) { return x + 1; }).filter(function (x) { return x !== t && x !== 7 - t; })), f = o[0], r = o.filter(function (x) { return x !== f && x !== 7 - f; })[0], d0 = [t, f, r], n = ri(R, 2, 3), mv = [], d = d0, st = [], back = [1, 0, 3, 2];
    while (mv.length < n) { var k = ri(R, 0, 3); if (mv.length && (k === back[mv[mv.length - 1]] || (n === 2 && k === mv[0]) || (mv.length === 2 && mv[0] === mv[1] && k === mv[0]))) continue; mv.push(k); d = roll(d, k); st.push(d[0]); }
    return ch('roll', '주사위는 <b>마주 보는 면의 합이 7</b>이에요. 화살표대로 한 칸씩 굴리면 <b>윗면</b>은 얼마가 될까요?', nums(R, d[0], [7 - d[0], t, st[st.length - 2]].filter(function (x) { return x > 0 && x < 7; }).concat(shuf(R, [1, 2, 3, 4, 5, 6]))),
      ['한 번에 다 하지 말고, 한 번 굴릴 때마다 윗면을 적어요.', '오른쪽으로 굴리면 왼쪽 면이 위로 올라와요. 앞으로 굴리면 뒷면이 위로 올라와요.', '첫 번째로 ' + DIR[mv[0]][0] + (mv[0] === 1 || mv[0] === 0 ? '으로' : mv[0] === 2 ? '으로' : '로') + ' 굴리면 윗면은 ' + st[0] + idaN(st[0])], '윗면이 ' + [t].concat(st).join(' → ') + ' 차례로 바뀌어요. 답은 <b>' + d[0] + '</b>!',
      { raw: { d: d0, mv: mv }, vis: '<div class="lg-rollv">' + die(d0) + '<div><p>' + mv.map(function (k) { return '<b>' + DIR[k][1] + '</b>'; }).join(' ') + '</p><small>' + mv.map(function (k) { return DIR[k][0]; }).join(' → ') + '</small></div></div><p class="lg-tip">왼쪽에 보이는 면이 앞, 오른쪽에 보이는 면이 오른쪽이에요.</p>' });
  }

  /* =================== 전략 4~6 =================== */
  function hNim(lv, T, R) {
    var s = T.stone, p, good, n;
    if (lv === 6) {
      var a, b, c; do { a = ri(R, 1, 3); b = ri(R, 1, 5); c = ri(R, 2, 6); } while ((a ^ b ^ c) === 0 || a === b && b === c || c <= b);
      p = { two: true, last: 'win', piles: shuf(R, [a, b, c]) }; var win = null; p.piles.forEach(function (x, i) { var y = p.piles.reduce(function (u, v, j) { return j === i ? u : u ^ v; }, 0); if (y < x) win = win || [i, x - y, p.piles.map(function (v, j) { return j === i ? y : v; })]; });
      return mk(p, { kind: 'nim', stone: s, max: 6, q: '세 줄이에요. 한 번에 <b>한 줄에서만, 몇 개든</b> 가져가요. <b>마지막 것을 가져가면 이겨요!</b> 네가 먼저!',
        hints: ['두 줄이 똑같고 한 줄이 비었다면 따라 하기로 이겨요. 그런 모양을 만들 수 있을까요?', '1개 · 2개 · 3개가 남은 모양은, 그때 가져가야 하는 사람이 져요. 직접 해 보면 알 수 있어요.', '처음에 ' + ['첫', '둘', '셋'][win[0]] + '째 줄에서 ' + win[1] + '개를 가져가 봐요. 남는 모양은 ' + win[2].join(' · ') + idaN(win[2][2])], exp: '처음에 <b>' + win[2].join(' · ') + '</b> 모양을 남기면 이겨요. <b>상대가 지는 모양</b>을 모아 두고 그곳으로 데려가는 거예요.' });
    }
    if (lv === 4) { do p = { max: 4, last: pick(R, ['win', 'lose']), piles: [ri(R, 11, 18)] }; while (!G.nimWin(p, p.piles)); }
    else do p = { take: pick(R, [[1, 3, 4], [1, 4], [1, 2, 4]]), last: 'win', piles: [ri(R, 8, 15)] }; while (!G.nimWin(p, p.piles));
    n = p.piles[0]; good = range(n).filter(function (k) { return k > 0 && !G.nimWin(p, [k]); }).reverse(); var tk = p.take ? p.take.join('개, ') + '개' : '1개에서 4개까지';
    return mk(p, { kind: 'nim', two: false, stone: s, q: '번갈아 ' + eul(s[0]) + ' <b>' + tk + (p.take ? ' 가운데 하나로만' : '') + '</b> 가져가요. <b>마지막 것을 가져가면 ' + (p.last === 'win' ? '이겨요!' : '져요!') + '</b> 네가 먼저!',
      hints: ['적게 남은 때부터 표를 만들어요. "이 수가 남았을 때 가져갈 사람이 질까?"', '꾀돌이 차례에 ' + good[good.length - 1] + '개가 남으면 꾀돌이가 져요. ' + (good.length > 1 ? '그다음으로 지는 수는 ' + good[good.length - 2] + '개예요.' : ''), '꾀돌이에게 남길 수는 ' + good.join('개, ') + '개예요!'], exp: '꾀돌이에게 <b>' + good.join('개, ') + '개</b>를 남기면 이겨요. 작은 수부터 <b>지는 자리</b>를 찾아 표로 만들면 큰 수도 알 수 있어요.' });
  }

  /* =================== 따져 보기 4~6 =================== */
  var OPT = ['꼭 그래요', '꼭 아니에요', '알 수 없어요'];
  var B5 = [
    ['m5avg', '다섯 친구가 사탕을 1, 1, 1, 1, 16개 가졌어요. 평균은 4개예요. 이 모둠을 가장 잘 설명한 말은?', ['대부분은 1개이고 한 명이 아주 많다', '친구들은 보통 4개쯤 가졌다', '모두 비슷하게 가졌다', '평균이 4개니까 모자란 친구가 없다'], '한 명이 아주 많으면 평균이 끌려 올라가요. 평균만 보면 속을 수 있어요.', '4개를 가진 친구가 정말 있나요?'],
    ['m5back', '병원에 온 사람 100명에게 물으니 모두 아팠어요. "우리 동네 사람은 다 아프다"가 틀린 까닭은?', ['아픈 사람이 모인 곳에서만 물었다', '100명은 너무 많다', '병원이 작다', '질문이 짧았다'], '병원에는 아픈 사람이 모여요. 물어본 곳이 한쪽으로 치우쳤어요.', '어디에서 물어보았는지 봐요.'],
    ['m5heli', '전쟁에서 돌아온 비행기를 보니 날개에만 구멍이 많았어요. 어디를 더 튼튼하게 해야 할까요?', ['구멍이 없는 엔진 쪽', '구멍이 많은 날개', '아무 데도 안 해도 된다', '비행기 색깔'], '엔진에 맞은 비행기는 돌아오지 못했어요. 그래서 안 보인 거예요. 보이지 않는 자료도 생각해야 해요.', '돌아오지 못한 비행기는 어디를 맞았을까요?'],
    ['m5pct', '"작년보다 두 배로 안전해졌어요!" 사고가 2번에서 1번이 되었대요. 어떻게 생각하는 것이 좋을까요?', ['수가 너무 작아 우연일 수도 있다', '이제 사고가 절대 없다', '내년에는 꼭 0번이다', '작년 수가 잘못되었다'], '2번과 1번은 우연히도 바뀔 수 있어요. 몇 배인지와 함께 실제 수도 봐야 해요.', '실제로 줄어든 것은 몇 번일까요?'],
    ['m5shoe', '발이 큰 어린이일수록 책을 더 잘 읽었어요. 왜 그럴까요?', ['나이가 많으면 발도 크고 책도 잘 읽는다', '발이 커지면 글자가 잘 보인다', '책을 읽으면 발이 커진다', '큰 신발을 신으면 똑똑해진다'], '나이라는 숨은 까닭이 둘 다 크게 만들었어요.', '발 크기와 읽기를 함께 크게 만드는 것은?'],
    ['m5test', '새 비료를 준 화분이 잘 자랐어요. 정말 비료 덕분인지 알려면 무엇이 꼭 필요할까요?', ['비료만 안 주고 나머지는 똑같은 화분', '더 비싼 비료', '더 예쁜 화분', '비료를 두 배로 준 화분만'], '다른 것은 모두 같게 하고 하나만 다르게 해야 까닭을 알 수 있어요.', '무엇과 견주어야 할까요?'],
    ['m5fort', '점쟁이가 "곧 좋은 일이 생겨요"라고 했고 정말 좋은 일이 생겼어요. 이 말이 대단하지 않은 까닭은?', ['누구에게나 언젠가 맞는 말이다', '말이 너무 짧다', '좋은 일은 나쁜 것이다', '점쟁이가 작게 말했다'], '틀릴 수가 없는 말은 맞아도 알려 주는 것이 없어요.', '이 말이 틀리려면 어떤 일이 있어야 할까요?'],
    ['m5only', '"성공한 사람 10명이 모두 새벽에 일어났어요. 새벽에 일어나면 성공해요!" 빠진 것은?', ['새벽에 일어나도 성공하지 못한 사람', '10명의 이름', '새벽의 날씨', '성공한 사람의 키'], '새벽에 일어난 사람 모두를 봐야 해요. 성공한 사람만 보면 알 수 없어요.', '새벽에 일어나는 다른 사람들은 어떨까요?'],
    ['m5slip', '"숙제를 한 번 안 하면, 다음에도 안 하고, 결국 학교도 안 가게 될 거야." 이 말의 약한 곳은?', ['한 번이 꼭 끝까지 이어지지는 않는다', '숙제는 늘 두 개다', '학교는 월요일에 간다', '약한 곳이 없다'], '단계마다 꼭 그렇게 되는 것은 아니에요. 하나씩 따져야 해요.', '첫 번째 일이 일어나면 두 번째도 꼭 일어날까요?'],
    ['m5circ', '"이 책은 참말만 써 있어. 왜냐하면 이 책에 그렇게 써 있거든." 무엇이 이상할까요?', ['까닭이 자기 자신을 다시 말한다', '책이 너무 두껍다', '책에는 늘 거짓만 있다', '이상한 점이 없다'], '믿을 까닭은 밖에서 가져와야 해요. 자기가 자기를 증명할 수는 없어요.', '그 까닭을 믿으려면 먼저 무엇을 믿어야 할까요?']
  ];
  function bank(B, R, seen, h0) { var l = B.filter(function (b) { return !seen[b[0]]; }), b = pick(R, l.length ? l : B), o = choice(R, b[2]); seen[b[0]] = 1; return ch('bank', b[1], o, [h0, b[4], '보기마다 "이것이 정말 까닭이 될까?" 하고 따져 봐요.'], b[3], { id: b[0], wide: 0 }); }
  function hCheck(lv, T, R, seen) {
    if (lv === 5) return bank(B5, R, seen, '보이는 것만 믿지 말고 "안 보이는 것은 무엇일까?" 하고 물어봐요.');
    if (lv === 4) {
      var m = shuf(R, H.MADE), A = m[0], B = m[1], n = pick(R, H.NAME), d = pick(R, H.DO), f = ri(R, 0, 6), AB = '모든 ' + eun(A) + ' ' + ida(B), BD = ' 모든 ' + eun(B) + ' ' + d[0] + '. ', AD = '모든 ' + eun(A) + ' ' + d[0] + '. ';
      var F = [
        [AB + BD + eun(n) + ' ' + ida(A), eun(n) + ' ' + d[2] + '?', 0, n + ' → ' + A + ' → ' + B + '로 화살표가 이어져요. 그러니 꼭 그래요.'],
        [AB + BD + eun(n) + ' ' + d[1] + '.', eun(n) + ' ' + A + '일까요?', 1, '거꾸로 따라가요. ' + n + '에게 그런 점이 없으니 ' + B + '도 아니고, ' + A + '도 아니에요.'],
        [AB + BD + eun(n) + ' ' + d[0] + '.', eun(n) + ' ' + A + '일까요?', 2, '화살표를 뒤로 그냥 따라가면 안 돼요. 다른 친구도 그럴 수 있어요.'],
        [AB + ' ' + eun(n) + ' ' + ida(B), eun(n) + ' ' + A + '일까요?', 2, A + '는 모두 ' + B + '지만, ' + B + ' 가운데 ' + iga(A) + ' 아닌 친구도 있을 수 있어요.'],
        [AD + '몇몇 ' + eun(B) + ' ' + ida(A), B + ' 가운데 그런 친구가 있을까요? <small>(' + d[0] + ')</small>', 0, A + '이기도 한 ' + B + '가 있고, 그 친구는 꼭 그래요.'],
        [AD + '몇몇 ' + eun(B) + ' ' + d[0] + '.', B + ' 가운데 ' + iga(A) + ' 있을까요?', 2, '그런 점이 같다고 꼭 ' + A + '인 것은 아니에요. 있을 수도, 없을 수도 있어요.'],
        ['어떤 ' + A + '도 ' + iga(B) + ' 아니에요. ' + eun(n) + ' ' + ida(B), eun(n) + ' ' + A + '일까요?', 1, '둘은 겹치는 곳이 하나도 없어요. ' + B + '라면 ' + A + '일 수 없어요.']][f];
      F[0] = F[0].replace('어떤 ' + A + '도 ' + iga(B) + ' 아니에요', eun(A) + ' 하나도 빠짐없이 ' + iga(B) + ' 아니에요');
      return ch('chain', F[0] + '<br><b>' + F[1] + '</b>', { c: OPT, a: F[2] }, ['말을 화살표로 그려 봐요. "모든 ' + A + ' → ' + B + '"처럼요.', '화살표는 앞으로는 늘 갈 수 있지만, 뒤로는 그냥 갈 수 없어요.', '다른 경우를 하나라도 떠올릴 수 있으면 "알 수 없어요"예요.'], F[3], { raw: f });
    }
    var an = shuf(R, [['토끼', '🐰'], ['곰', '🐻'], ['개', '🐶'], ['고양이', '🐱']]), even = R() < .5, e = pick(R, [2, 4, 6, 8]), od = pick(R, [3, 5, 7, 9]), cards = [an[0][1], an[1][1], e, od], word = even ? '짝수' : '홀수', good = even ? e : od, badN = even ? od : e, rev = R() < .4;
    var need = rev ? [an[1][1], good] : [an[0][1], badN], key = function (a) { return cards.filter(function (c) { return a.indexOf(c) >= 0; }).join(' 와 '); }, op = [need, rev ? [an[0][1], good] : [an[0][1], good], rev ? [good] : [an[0][1]], cards];
    var o = choice(R, op.map(function (a) { return a.length === 4 ? '네 장 모두' : a.length === 1 ? '<span class="lg-big1">' + a[0] + '</span> 한 장만' : '<span class="lg-big1">' + key(a) + '</span>'; }));
    return ch('cards', '카드 한쪽에는 동물, 다른 쪽에는 수가 있어요.<br><b>"' + (rev ? word + '의 뒷면은 모두 ' + ida(an[0][0]).replace('.', '') : an[0][0] + '의 뒷면은 모두 ' + word + '예요') + '"</b><br>맞는지 알려면 꼭 뒤집어야 하는 카드는?', o,
      ['이 말이 틀리려면 어떤 카드가 있어야 할까요? 그런 카드가 될 수 있는 것만 뒤집어요.', '이 말을 깨뜨리는 카드는 ' + (rev ? word + '인데 뒤가 ' + iga(an[0][0]) + ' 아닌 카드' : an[0][0] + '인데 뒤가 ' + iga(word) + ' 아닌 카드') + '예요.', (rev ? word : an[0][0]) + ' 카드는 꼭 뒤집어요. 나머지 한 장은 말을 어기는 짝이 숨어 있을 수 있는 카드예요.'],
      '<b>' + key(need) + '</b> 카드만 말을 깨뜨릴 수 있어요. 나머지는 뒤에 무엇이 있어도 괜찮아요.', { raw: { cards: cards, animal: an[0][1], even: even, rev: rev, op: op }, a: o.a, vis: '<div class="lg-seq big">' + cards.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>' });
  }

  function high(m, lv, T, R, seen) {
    return m === 'rule' ? hRule(lv, T, R) : m === 'clue' ? hClue(lv, T, R) : m === 'truth' ? hTruth(lv, T, R) : m === 'plan' ? (lv === 4 ? gJug(4, R) : lv === 5 ? gCrit(R) : R() < .5 ? gJug(6, R) : gHanoi4(R)) :
      m === 'space' ? (lv === 4 ? gView(R) : lv === 5 ? gNet(R) : gRoll(R)) : m === 'strat' ? hNim(lv, T, R) : hCheck(lv, T, R, seen);
  }

  /* ################### 응용: 같은 원리, 처음 보는 모양 ################### */
  /* ---------- 수 탐정(단서로 추리) ---------- */
  function dg(n) { return [Math.floor(n / 10) % 10, n % 10]; }
  function nOK(c, n) { var d = dg(n); return c[0] === 'gt' ? n > c[1] : c[0] === 'lt' ? n < c[1] : c[0] === 'even' ? n % 2 === 0 : c[0] === 'odd' ? n % 2 === 1 : c[0] === 'mul' ? n % c[1] === 0 : c[0] === 'sum' ? d[0] + d[1] === c[1] : c[0] === 'big' ? d[0] > d[1] : c[0] === 'small' ? d[0] < d[1] : n !== c[1]; }
  function nText(c) { return c[0] === 'gt' ? c[1] + '보다 커요.' : c[0] === 'lt' ? c[1] + '보다 작아요.' : c[0] === 'even' ? '짝수예요.' : c[0] === 'odd' ? '홀수예요.' : c[0] === 'mul' ? c[1] + '씩 뛰어 세면 나와요.' : c[0] === 'sum' ? '두 숫자를 더하면 ' + c[1] + idaN(c[1]) : c[0] === 'big' ? '십의 자리 숫자가 일의 자리 숫자보다 커요.' : c[0] === 'small' ? '십의 자리 숫자가 일의 자리 숫자보다 작아요.' : c[1] + eunN(c[1]) + ' 아니에요.'; }
  function aNumber(lv, R) {
    var rg = [[1, 9], [1, 20], [10, 40], [10, 99], [10, 99], [10, 99]][lv - 1], all = range(rg[1] - rg[0] + 1).map(function (x) { return x + rg[0]; }), want = [[2, 3], [2, 3], [3, 4], [3, 4], [4, 5], [4, 4]][lv - 1], n, cl, t = 0, cand, list, k;
    function types(n) { var d = dg(n), c = [['gt', n - ri(R, 1, lv < 3 ? 3 : 12)], ['lt', n + ri(R, 1, lv < 3 ? 3 : 12)], [n % 2 ? 'odd' : 'even']]; if (lv < 3) c.push(['not', n + pick(R, [-2, 2])]); if (lv > 1) [3, 5, 4].forEach(function (k) { if (n % k === 0) c.push(['mul', k]); }); if (lv > 2) { c.push(['sum', d[0] + d[1]]); if (d[0] !== d[1]) c.push([d[0] > d[1] ? 'big' : 'small']); } return c.filter(function (x) { return !((x[0] === 'gt' && x[1] < rg[0]) || (x[0] === 'lt' && x[1] > rg[1]) || (x[0] === 'not' && (x[1] < rg[0] || x[1] > rg[1]))); }); }
    if (lv < 6) {
      do { n = pick(R, all); cl = H.least(R, types(n), function (c) { return all.filter(function (x) { return c.every(function (y) { return nOK(y, x); }); }); }); } while (all.filter(function (x) { return cl.every(function (y) { return nOK(y, x); }); }).length !== 1 || (cl.length < want[0] && t++ < 400) || cl.length > want[1]);
      cand = shuf(R, all.filter(function (x) { return x !== n; })).sort(function (a, b) { return cl.filter(function (y) { return nOK(y, b); }).length - cl.filter(function (y) { return nOK(y, a); }).length; }); list = [n].concat(cand.slice(0, 3));
      var h = all.filter(function (x) { return nOK(cl[0], x) && nOK(cl[1], x); });
      var o = choice(R, list); return ch('num?', '<b>비밀의 수</b>를 찾아요! ' + rg[0] + '부터 ' + rg[1] + '까지의 수예요.', o, ['단서를 하나씩 대 보며 안 되는 수를 지워요. 표에 ✕를 하던 것과 똑같아요.', h.length < 9 ? '첫째, 둘째 단서만으로도 ' + h.join(', ') + '만 남아요.' : '가장 많이 지워 주는 단서부터 쓰면 빨라요.', '보기의 수를 마지막 단서에 넣어 봐요. 안 맞으면 지워요.'], '단서에 모두 맞는 수는 <b>' + n + '</b> 하나뿐이에요.', { clues: cl.map(nText), raw: { cl: cl, rg: rg, lie: 0 } });
    }
    do { n = pick(R, all); cl = shuf(R, types(n)).slice(0, 3); var d = dg(n), w = pick(R, [['sum', d[0] + d[1] + pick(R, [-1, 1, 2])], [n % 2 ? 'even' : 'odd'], ['gt', n + ri(R, 1, 9)], ['lt', n - ri(R, 1, 9)]]); cl = shuf(R, cl.concat([w])); k = {}; cl.forEach(function (c) { k[c[0]] = 1; });
      var wr = function (x) { return cl.filter(function (c) { return !nOK(c, x); }).length; }; cand = shuf(R, all.filter(function (x) { return wr(x) !== 1; })).sort(function (a, b) { return Math.abs(wr(a) - 1.4) - Math.abs(wr(b) - 1.4) || Math.abs(a - n) - Math.abs(b - n); }); list = [n].concat(cand.slice(0, 3)); } while (Object.keys(k).length < 4 || (k.odd && k.even) || wr(n) !== 1);
    var o6 = choice(R, list); return ch('num?', '비밀의 수는 보기에 있어요. 그런데 <b>단서 넷 가운데 딱 하나가 거짓</b>이에요!', o6, ['보기의 수마다 안 맞는 단서가 몇 개인지 세어요.', '모두 맞아도 답이 아니에요. 딱 하나만 안 맞아야 해요.', '표를 만들어요. 가로는 단서 넷, 세로는 보기 넷. ✕가 하나뿐인 줄을 찾아요.'], '<b>' + n + '</b>만 안 맞는 단서가 딱 하나예요. 거짓 단서는 "' + nText(cl.filter(function (c) { return !nOK(c, n); })[0]) + '"', { clues: cl.map(nText), raw: { cl: cl, rg: rg, lie: 1 } });
  }
  /* ---------- 보물 상자(참말 거짓말) ---------- */
  function boxOK(s, c) { return s.t === 'did' ? s.x === c : s.t === 'not' ? s.x !== c : s.t === 'up' ? c > s.x : c < s.x; }
  function boxText(s, i) { var n = s.x + 1; return s.t === 'did' ? '보물은 ' + (s.x === i ? '여기' : n + '번 상자에') + ' 있다.' : s.t === 'not' ? '보물은 ' + (s.x === i ? '여기' : n + '번 상자에') + ' 없다.' : s.t === 'up' ? '보물은 나보다 번호가 큰 상자에 있다.' : '보물은 나보다 번호가 작은 상자에 있다.'; }
  function aBox(lv, R) {
    var n = lv < 3 ? 3 : 4, k = lv === 2 || lv === 4 ? 2 : 1, st, fit, key, only = lv === 6, c;
    function good(c) { var t = st.map(function (s) { return boxOK(s, c); }); return only ? t.every(function (v, i) { return v === (i === c); }) : t.filter(Boolean).length === k; }
    for (;;) {
      st = range(n).map(function (i) { var z = R(); return z < .4 ? { t: 'did', x: ri(R, 0, n - 1) } : z < .8 || lv < 4 ? { t: 'not', x: ri(R, 0, n - 1) } : z < .9 && i < n - 1 ? { t: 'up', x: i } : i ? { t: 'down', x: i } : { t: 'up', x: i }; }); key = {}; if (st.some(function (s) { var q = s.t + s.x; if (key[q]) return true; key[q] = 1; return false; })) continue;
      fit = range(n).filter(good); if (fit.length === 1) break;
    }
    c = fit[0]; var w = range(n).filter(function (x) { return x !== c; }), cnt = function (x) { return st.filter(function (s) { return boxOK(s, x); }).length; }, o = { c: range(n).map(function (i) { return (i + 1) + '번 상자'; }), a: c }, word = ['', '한', '두'][k] + ' 장만 참말';
    return ch('box?', '상자 ' + ['', '', '', '셋', '넷'][n] + ' 가운데 하나에만 보물이 있어요. ' + (only ? '<b>보물이 든 상자의 쪽지만 참말</b>이고, 나머지는 거짓이에요.' : '쪽지는 <b>' + word + '</b>이에요.') + ' 보물은 어디에?', o,
      ['"만약 1번에 있다면?" 하고 쪽지마다 참말인지 거짓인지 세어 봐요.', only ? w[0] + 1 + '번에 있다면, ' + (w[0] + 1) + '번 쪽지만 참말이어야 하는데 그렇지 않아요.' : w[0] + 1 + '번에 있다면 참말 쪽지가 ' + cnt(w[0]) + '장이 돼요. 안 맞아요.', w[1] + 1 + '번도 같은 방법으로 해 보면 안 맞아요.'], '<b>' + (c + 1) + '번</b>에 있을 때만 쪽지가 약속대로 맞아요.', { raw: { st: st, k: k, only: only }, clues: st.map(function (s, i) { return '<b>' + (i + 1) + '번</b> ' + boxText(s, i); }) });
  }
  var DAY = ['월', '화', '수', '목', '금', '토', '일'];
  function aDays(R) {
    var a, b, fit, s1, s2, L = [[0, 1, 2], [3, 4, 5]], back = R() < .5; if (R() < .5) L = [[1, 3, 5], [0, 2, 4]];
    function lie(w, d) { return L[w].indexOf((d + 7) % 7) >= 0; }
    do { s1 = pick(R, [-1, 1]); s2 = pick(R, [-1, 1]); a = pick(R, [true, false]); b = pick(R, [true, false]); fit = range(7).filter(function (d) { return (lie(0, d + s1) === a) !== lie(0, d) && (lie(1, d + s2) === b) !== lie(1, d); }); } while (fit.length !== 1);
    var d = fit[0], o = choice(R, [d].concat(shuf(R, range(7).filter(function (x) { return x !== d; })).slice(0, 3)).map(function (x) { return DAY[x] + '요일'; })), ln = function (w) { return L[w].map(function (x) { return DAY[x]; }).join(' · '); }, sy = function (s, v) { return '"' + (s < 0 ? '어제는' : '내일은') + ' 내가 ' + (v ? '거짓말하는' : '참말하는') + ' 날' + (s < 0 ? '이었어' : '이야') + '."'; };
    return ch('days', '오늘은 무슨 요일일까요?', o, ['요일을 하나 골라 "오늘이 이날이라면?" 하고 둘의 말을 맞춰 봐요.', '거짓말하는 날에는 하는 말이 모두 틀려야 해요. 참말하는 날에는 모두 맞아야 해요.', '일요일에는 둘 다 참말을 해요. 일요일부터 해 보고, 안 맞으면 지워요.'], '<b>' + DAY[d] + '요일</b>에만 두 말이 모두 맞아떨어져요.',
      { raw: { L: L, s: [s1, s2], v: [a, b] }, clues: ['늑대는 <b>' + ln(0) + '</b>요일에 거짓말만 해요.', '너구리는 <b>' + ln(1) + '</b>요일에 거짓말만 해요.', '다른 날에는 둘 다 참말만 해요.', '오늘 늑대: ' + sy(s1, a), '오늘 너구리: ' + sy(s2, b)] });
  }
  /* ---------- 차례와 계획 ---------- */
  var ORD = [['눈사람 만들기', ['눈 뭉치기', '몸통 놓기', '머리 올리기', '모자 씌우기']], ['편지 보내기', ['편지 쓰기', '봉투에 넣기', '우표 붙이기', '우체통에 넣기']], ['샌드위치 만들기', ['손 씻기', '빵 꺼내기', '잼 바르기', '빵 덮기']], ['화분에 씨 심기', ['흙 담기', '구멍 파기', '씨 넣기', '물 주기']]];
  function aOrder(R) {
    var b = pick(R, ORD), s = b[1], t = shuf(R, [0, 1, 2, 3]), need = [[0, 1], [1, 2], [2, 3]], ok = function (p) { return need.every(function (x) { return p.indexOf(x[0]) < p.indexOf(x[1]); }); }, o = choice(R, [[0, 1, 2, 3]].concat(shuf(R, perms(4).filter(function (p) { return !ok(p); })).slice(0, 3)));
    return ch('order', '<b>' + b[0] + '</b>! 단서를 모두 지키는 차례는 어느 것일까요?', { c: o.c.map(function (p) { return p.map(function (i) { return s[i]; }).join(' → '); }), a: o.a }, ['맨 먼저 할 일은 "다음에 해요"라는 말이 없는 일이에요.', '맨 먼저 할 일은 ' + s[0] + '예요.', '단서를 하나씩 대 보고 어긋나는 보기를 지워요.'], '<b>' + s.join(' → ') + '</b>', { wide: 0, raw: { c: o.c, need: need }, clues: shuf(R, need).map(function (x) { return s[x[1]] + '는 '.replace('는', '는') + s[x[0]] + ' 다음에 해요.'; }) });
  }
  function coins(n) { var k = 0; [500, 100, 50, 10].forEach(function (c) { k += Math.floor(n / c); n %= c; }); return k; }
  function aCoin(R) {
    var n; do n = ri(R, 12, 98) * 10; while (coins(n) < 4 || coins(n) > 9); var t = n, l = []; [500, 100, 50, 10].forEach(function (c) { var k = Math.floor(t / c); t %= c; if (k) l.push(c + '원 ' + k + '개'); });
    return ch('coin', '<b>' + n + '원</b>을 동전으로 내요. 500원, 100원, 50원, 10원이 많이 있어요. <b>가장 적은 개수</b>는 몇 개일까요?', nums(R, coins(n), [coins(n) + 1, coins(n) + 4], '개'), ['큰 동전 하나가 작은 동전 여러 개를 대신해요.', '가장 큰 동전부터 넣을 수 있는 만큼 넣어요.', '처음은 ' + l[0] + '예요. 남은 돈도 똑같이 해요.'], '큰 동전부터: <b>' + l.join(', ') + '</b> = ' + coins(n) + '개', { raw: n });
  }
  function aToast(R) { var n = pick(R, [3, 5, 7]), m = ri(R, 1, 3); return ch('toast', '빵 한 면을 굽는 데 <b>' + m + '분</b> 걸려요. 프라이팬에는 빵이 <b>2개</b>까지 들어가요. 빵 <b>' + n + '개</b>를 앞뒤로 다 구우려면 가장 빨라도 몇 분일까요?', nums(R, n * m, [(n + 1) * m, 2 * n * m], '분'), ['프라이팬에 빈자리가 생기면 시간이 아까워요. 늘 2개가 들어 있게 해 봐요.', '한 빵의 앞뒤를 꼭 이어서 굽지 않아도 돼요. 한 면만 굽고 잠깐 빼 둘 수 있어요.', '구울 면은 모두 ' + 2 * n + '개예요. 한 번에 2면씩 구우면 몇 번일까요?'], '면이 모두 ' + 2 * n + '개, 한 번에 2면씩 <b>' + n + '번</b>. ' + n + ' × ' + m + ' = <b>' + n * m + '분</b>', { raw: { n: n, m: m } }); }
  function split(a) { var s = sum(a), best = s; range(1 << a.length).forEach(function (m) { var x = sum(a.filter(function (_, i) { return m >> i & 1; })); best = Math.min(best, Math.max(x, s - x)); }); return best; }
  function aSplit(R) { var a, t; do { a = range(5).map(function () { return ri(R, 2, 12); }); t = split(a); } while (t === Math.max.apply(null, a) || t === Math.ceil(sum(a) / 2)&&R()<.5 || sum(a) < 25); var s = sum(a), g = null; range(32).forEach(function (m) { var x = a.filter(function (_, i) { return m >> i & 1; }); if (!g && sum(x) === t) g = [x, a.filter(function (_, i) { return !(m >> i & 1); })]; }); return ch('split', '둘이 일을 나누어 <b>동시에</b> 시작해요. 일 하나는 한 사람이 끝까지 해요. 가장 빨리 모두 끝내면 몇 분일까요?', nums(R, t, [s, t + 1, t + 2], '분'), ['둘이 걸리는 시간이 비슷할수록 빨리 끝나요.', '모두 더하면 ' + s + '분이에요. 반으로 나누면 어느 쯤일까요?', '오래 걸리는 일부터 나누어 주고, 짧은 일로 맞춰 봐요.'], '<b>' + g[0].join(' + ') + '</b> 와 <b>' + g[1].join(' + ') + '</b> 로 나누면 <b>' + t + '분</b>이에요.', { raw: a, vis: '<div class="lg-seq">' + a.map(function (x) { return '<span>' + x + '분</span>'; }).join('') + '</div>' }); }
  function bridge(t) { return Math.min(t[0] + 3 * t[1] + t[3], 2 * t[0] + t[1] + t[2] + t[3]); }
  function aBridge(R) { var t; do { t = shuf(R, range(12)).slice(0, 4).map(function (x) { return x + 1; }).sort(function (a, b) { return a - b; }); } while (t[2] - t[1] < 2 || t[0] > 2 || 2 * t[1] >= t[0] + t[2]); var n = bridge(t); return ch('bridge', '깜깜한 밤, 넷이 다리를 건너요. 손전등은 하나, 다리에는 <b>둘까지만</b>, 둘이 가면 <b>느린 쪽</b>에 맞춰요. 손전등은 누가 다시 가져와야 해요. 가장 빨라도 몇 분일까요?', nums(R, n, [2 * t[0] + t[1] + t[2] + t[3], t[1] + t[3], n + 1], '분'), ['느린 둘이 따로 건너면 느린 시간을 두 번 쓰게 돼요.', '느린 둘이 <b>함께</b> 건너면 한 번만 써요. 그러려면 빠른 친구가 먼저 건너가 있어야 해요.', '처음에 ' + t[0] + '분과 ' + t[1] + '분 친구가 건너고, ' + t[0] + '분 친구가 손전등을 가져와요.'], '① ' + t[0] + '·' + t[1] + ' 건너기 ' + t[1] + ' ② ' + t[0] + ' 돌아오기 ' + t[0] + ' ③ <b>' + t[2] + '·' + t[3] + ' 함께</b> ' + t[3] + ' ④ ' + t[1] + ' 돌아오기 ' + t[1] + ' ⑤ ' + t[0] + '·' + t[1] + ' 건너기 ' + t[1] + ' → <b>' + n + '분</b>', { raw: t, vis: '<div class="lg-seq">' + t.map(function (x, i) { return '<span>' + WHO[i][1] + ' ' + x + '분</span>'; }).join('') + '</div>' }); }
  function weigh(n) { var k = 0, m = 1; while (m < n) { m *= 3; k++; } return k; }
  function aCoinBad(R) { var n = pick(R, [8, 9, 12, 20, 26, 27]), k = weigh(n), t = Math.ceil(n / 3), h = Math.ceil(Math.log(n) / Math.LN2 - 1e-9); return ch('weigh', '똑같이 생긴 금화 <b>' + n + '개</b> 가운데 하나만 <b>가벼운 가짜</b>예요. 양팔저울을 가장 적게 쓰면 <b>몇 번</b> 만에 꼭 찾을 수 있을까요?', nums(R, k, [h, n - 1, Math.floor(n / 2)], '번'), ['저울은 한 번에 세 가지를 알려 줘요. 왼쪽이 가볍다, 오른쪽이 가볍다, 똑같다.', '둘로 나누지 말고 <b>셋</b>으로 나누어요. 올리지 않은 묶음도 알 수 있으니까요.', '처음에 ' + t + '개와 ' + t + '개를 올려요. 그러면 가짜는 많아야 ' + t + '개 안에 있어요.'], '한 번 잴 때마다 <b>셋으로</b> 나눠요. 1번이면 3개, 2번이면 9개, 3번이면 27개까지 → <b>' + k + '번</b>', { raw: n }); }
  /* ---------- 모양과 공간 ---------- */
  function clock(h) { var a = h * 30 * Math.PI / 180, tick = range(12).map(function (i) { var b = i * 30 * Math.PI / 180; return '<path d="M' + (50 + 38 * Math.sin(b)).toFixed(1) + ' ' + (50 - 38 * Math.cos(b)).toFixed(1) + 'L' + (50 + 43 * Math.sin(b)).toFixed(1) + ' ' + (50 - 43 * Math.cos(b)).toFixed(1) + '"/>'; }).join(''); return '<svg class="lg-die" viewBox="0 0 100 100" aria-hidden="true" stroke="#3a3024" stroke-width="3" stroke-linecap="round"><circle cx="50" cy="50" r="46" fill="#fff"/>' + tick + '<path d="M50 50V16" stroke-width="4"/><path d="M50 50L' + (50 + 22 * Math.sin(a)).toFixed(1) + ' ' + (50 - 22 * Math.cos(a)).toFixed(1) + '" stroke="#d2493f" stroke-width="6"/></svg>'; }
  function aSpace(lv, R) {
    var a, b, c, n, k, o, A;
    if (lv === 1) { a = ri(R, 2, 4); b = ri(R, 2, 4); c = ri(R, 2, 3); return ch('box3', '상자에 똑같은 블록을 꽉 채웠어요. 바닥에는 <b>' + a + '개씩 ' + b + '줄</b>, 높이는 <b>' + c + '층</b>이에요. 블록은 모두 몇 개일까요?', nums(R, a * b * c, [a * b, a * b + c, a + b + c], '개'), ['겉에서 안 보이는 블록도 있어요. 한 층씩 생각해요.', '한 층에는 ' + a + '개씩 ' + b + '줄이 있어요.', '한 층은 ' + a * b + '개예요. ' + c + '층이면?'], '한 층 ' + a * b + '개 × ' + c + '층 = <b>' + a * b * c + '개</b>', { raw: [a, b, c] }); }
    if (lv === 2) { a = pick(R, [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]); o = choice(R, shuf(R, [12 - a, a, a > 6 ? a - 6 : a + 6, 12 - (a % 11 + 1) || 12]).sort(function (x) { return 0; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).sort(function (x, y) { return (y === 12 - a) - (x === 12 - a); })); while (o.c.length < 4) { k = ri(R, 1, 12); if (o.c.indexOf(k) < 0) o.c.push(k); } return ch('mirror', '<b>거울에 비친 시계</b>예요. 진짜 시계는 몇 시일까요?', { c: o.c.map(function (x) { return x + '시'; }), a: o.a }, ['거울은 왼쪽과 오른쪽을 바꿔요. 위와 아래는 그대로예요.', '짧은바늘을 가운데 세로줄에서 반대쪽으로 넘겨 봐요.', '거울 속에서는 ' + a + '시처럼 보여요. 오른쪽에 있으면 왼쪽으로, 왼쪽에 있으면 오른쪽으로!'], '세로줄을 사이에 두고 뒤집으면 <b>' + (12 - a) + '시</b>예요. 두 시각을 더하면 늘 12예요.', { raw: a, vis: clock(a) }); }
    if (lv === 3) { k = ri(R, 2, 4); n = ri(R, 1, 3); c = n * Math.pow(2, k); return ch('punch', '종이를 반으로 <b>' + k + '번</b> 접고 구멍을 <b>' + n + '개</b> 뚫었어요. 접은 선에는 안 닿았어요. 펼치면 구멍은 몇 개일까요?', nums(R, c, [n * k * 2, n * k, n + k], '개'), ['한 번 접으면 종이는 몇 겹일까요? 두 번 접으면?', '접을 때마다 겹이 두 배가 돼요.', k + '번 접으면 ' + Math.pow(2, k) + '겹이에요. 구멍 하나가 몇 개가 될까요?'], Math.pow(2, k) + '겹이니까 ' + n + ' × ' + Math.pow(2, k) + ' = <b>' + c + '개</b>', { raw: [k, n] }); }
    if (lv === 4) { do { A = range(3).map(function () { return range(3).map(function () { return ri(R, 1, 5); }); }); n = sum(front(A)); } while (n === sum(side(A))); return ch('top', '위에서 본 그림이에요. 수는 그 자리에 쌓은 <b>층수</b>예요. <b>아래쪽(앞)에서</b> 똑바로 보면 네모가 모두 몇 칸 보일까요?', nums(R, n, [sum(side(A)), sum(A[2]), sum(A.map(sum))], '칸'), ['앞에서 보면 한 세로줄이 한 기둥으로 겹쳐 보여요.', '세로줄마다 가장 큰 수만 골라요.', '맨 왼쪽 세로줄에서 가장 큰 수는 ' + front(A)[0] + idaN(front(A)[0])], '세로줄마다 가장 큰 수: ' + front(A).join(' + ') + ' = <b>' + n + '칸</b>', { raw: A, vis: '<table class="lg-top">' + A.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' }); }
    if (lv === 5) { k = ri(R, 2, 4); a = ri(R, 1, 6); n = 7 * k - a; return ch('stack', '주사위 <b>' + k + '개</b>를 탑처럼 쌓았어요. 맨 위 면은 <b>' + a + '</b>. 서로 맞닿은 면과 바닥 면처럼 <b>가려진 면</b>의 수를 모두 더하면? <small>(마주 보는 면의 합은 7)</small>', nums(R, n, [7 * k, 7 * (k - 1), n + 1]), ['주사위 하나의 윗면과 아랫면을 더하면 늘 7이에요.', '주사위 ' + k + '개의 위아래 면을 모두 더하면 얼마일까요?', '모두 ' + 7 * k + H.idaN(7 * k).replace('.', '') + '. 그 가운데 보이는 것은 맨 위의 ' + a + '뿐이에요.'], '7 × ' + k + ' − ' + a + ' = <b>' + n + '</b>. 하나하나 몰라도 <b>짝</b>으로 알 수 있어요.', { raw: [k, a] }); }
    n = ri(R, 3, 5); k = ri(R, 0, 3); a = n - 2; c = [a * a * a, 6 * a * a, 12 * a, 8]; return ch('paint', '큰 정육면체의 겉을 모두 칠한 다음, 한 줄에 <b>' + n + '개씩</b> 작은 정육면체로 잘랐어요. <b>' + (k ? k + '면만' : '한 면도 안') + '</b> 칠해진 것은 몇 개일까요?', nums(R, c[k], [c[(k + 1) % 4], c[(k + 2) % 4], c[(k + 3) % 4]], '개'), ['작은 정육면체가 있는 자리를 꼭짓점, 모서리, 면의 안쪽, 맨 속으로 나누어 봐요.', ['한 면도 안 칠해진 것은 겉을 한 겹 벗긴 속에 있어요.', '한 면만 칠해진 것은 면의 안쪽에 있어요. 면은 6개예요.', '두 면이 칠해진 것은 모서리에 있어요. 모서리는 12개예요.', '세 면이 칠해진 것은 꼭짓점에 있어요.'][k], '양쪽 끝을 하나씩 빼면 한 줄에 ' + a + '개가 남아요.'], ['속: ' + a + ' × ' + a + ' × ' + a, '면 6개 × ' + a + ' × ' + a, '모서리 12개 × ' + a, '꼭짓점은 언제나'][k] + (k === 3 ? ' ' : ' = ') + '<b>' + c[k] + '개</b>', { raw: [n, k] });
  }
  /* ---------- 전략 ---------- */
  function aStrat(lv, R) {
    var n, m, o, a, b, t;
    if (lv < 3) { m = lv + 1; n = ri(R, 12, 30); a = lv === 1 ? n : n - 1; t = a - m - 1; return ch('say', '1부터 번갈아 수를 말해요. 한 번에 <b>1개에서 ' + m + '개까지</b> 이어 말해요. <b>' + n + eulN(n) + ' 말하면 ' + (lv === 1 ? '이겨요' : '져요') + '.</b> ' + a + eulN(a) + ' 꼭 내가 말하려면, 그 앞 차례에 <b>어느 수까지</b> 말해야 할까요?', nums(R, t, [a - m, a - 1, t - 1]), ['끝에서부터 생각해요. 가져가기 놀이와 똑같아요!', '상대가 ' + a + '까지 바로 올 수 없을 만큼 떨어져 있어야 해요. 그런데 상대가 무엇을 하든 나는 갈 수 있어야 해요.', '상대가 말한 개수와 내가 말한 개수를 더해 ' + (m + 1) + '개를 만들 수 있어요.'], a + ' − ' + (m + 1) + ' = <b>' + t + '</b>. 상대가 몇 개를 말해도 더해서 ' + (m + 1) + '개가 되게 맞추면 ' + a + eunN(a) + ' 내 것이에요.', { raw: { n: a, m: m } }); }
    if (lv === 3) { n = ri(R, 5, 12); t = n % 2; o = choice(R, ['한가운데 ' + (t ? '1칸' : '2칸'), '맨 왼쪽 1칸', '맨 오른쪽 2칸', '어디를 칠해도 이긴다']); return ch('paintrow', '한 줄에 칸이 <b>' + n + '개</b> 있어요. 번갈아 <b>1칸 또는 붙어 있는 2칸</b>을 칠해요. <b>마지막 칸을 칠하면 이겨요.</b> 먼저 하는 내가 처음에 칠할 곳은?', o, ['두 줄 가져가기에서 이긴 방법을 떠올려요. 무엇을 똑같이 만들었나요?', '왼쪽과 오른쪽이 똑같이 나뉘면, 상대가 하는 대로 반대쪽에서 따라 할 수 있어요.', '한가운데를 칠하면 양쪽에 ' + (n - 2 + t) / 2 + '칸씩 남아요.'], '<b>한가운데</b>를 칠하면 양쪽이 똑같아요. 그다음은 <b>거울처럼 따라 하기</b>!', { raw: n, vis: '<div class="lg-strip">' + range(n).map(function () { return '<i></i>'; }).join('') + '</div>' }); }
    if (lv === 4) { m = ri(R, 4, 6); do n = ri(R, 18, 40); while (n % (m + 1) === 0); t = n % (m + 1); return ch('first', '번갈아 구슬을 <b>1개에서 ' + m + '개까지</b> 상자에 넣어요. <b>' + n + '번째 구슬</b>을 넣는 사람이 이겨요. 먼저 하는 내가 처음에 몇 개를 넣어야 꼭 이길까요?', nums(R, t, [m + 1 - t, t + 1, t - 1, m].filter(function (x) { return x <= m; }).concat(range(m).map(function (x) { return x + 1; })), '개'), ['상대와 내가 넣은 것을 더해 늘 같은 수가 되게 할 수 있어요. 몇 개일까요?', '둘이 합쳐 ' + (m + 1) + '개씩 넣을 수 있어요. ' + n + '개를 ' + (m + 1) + '개씩 묶으면 몇 개가 남을까요?', n + ' ÷ ' + (m + 1) + '의 나머지를 처음에 넣어요.'], n + ' ÷ ' + (m + 1) + '의 <b>나머지 ' + t + '개</b>를 먼저 넣고, 그다음은 둘이 합쳐 ' + (m + 1) + '개가 되게 맞춰요.', { raw: { n: n, m: m } }); }
    if (lv === 5) { do { a = range(3).map(function () { return shuf(R, range(12)).slice(0, 3).map(function (x) { return x + 1; }); }); b = a.map(function (x) { return Math.min.apply(null, x); }); t = Math.max.apply(null, b); } while (b.filter(function (x) { return x === t; }).length > 1 || b.indexOf(t) === a.map(function (x) { return Math.max.apply(null, x); }).indexOf(Math.max.apply(null, [].concat.apply([], a)))); var top = Math.max.apply(null, [].concat.apply([], a)); return ch('maxmin', '내가 <b>문</b>을 하나 고르면, 꾀돌이가 그 문 안에서 <b>별이 가장 적은 상자</b>를 골라 나에게 줘요. 잘 고르면 별을 몇 개 받을 수 있을까요?', nums(R, t, [top, Math.min.apply(null, b)], '개'), ['가장 큰 수가 있는 문이 좋은 문은 아니에요. 꾀돌이가 고르니까요.', '문마다 꾀돌이가 무엇을 줄지 먼저 적어 봐요.', '첫째 문에서는 ' + b[0] + '개, 둘째 문에서는 ' + b[1] + '개를 받게 돼요.'], '문마다 가장 적은 것은 ' + b.join(', ') + '. 그 가운데 <b>가장 큰 ' + t + '개</b>예요. 상대가 어떻게 할지 먼저 생각한 거예요.', { raw: a, vis: rows(a.map(function (x, i) { return (i + 1) + '번 문 🚪 ⭐ ' + x.join(' · '); })) }); }
    do { a = ri(R, 1, 7); b = ri(R, 1, 7); } while (Math.abs(a - b) < 1 || Math.abs(a - b) === Math.min(a, b) ); t = Math.abs(a - b); var dr = a > b ? '오른쪽' : '아래쪽', ot = a > b ? '아래쪽' : '오른쪽', mn = Math.min(a, b), mxv = Math.max(a, b); o = choice(R, [dr + '으로 ' + t + '칸', dr + '으로 ' + mxv + '칸', ot + '으로 ' + mn + '칸', ot + '으로 1칸'].filter(function (x, i, l) { return l.indexOf(x) === i; })); if (o.c.length < 4) o.c.push(dr + '으로 ' + (t + 1 < mxv ? t + 1 : t - 1 || mxv - 1) + '칸');
    return ch('rook', '말을 번갈아 <b>오른쪽이나 아래쪽으로 몇 칸이든</b> 옮겨요. <b>별에 먼저 닿으면 이겨요.</b> 별까지 오른쪽으로 ' + a + '칸, 아래쪽으로 ' + b + '칸 남았어요. 내 차례에 꼭 이기는 수는?', o, ['두 방향에 남은 칸 수를 두 줄의 구슬이라고 생각해 봐요.', '상대 차례에 두 방향의 남은 칸이 <b>똑같으면</b> 따라 하기로 이길 수 있어요.', a + '칸과 ' + b + '칸을 똑같게 만들려면 어느 쪽으로 몇 칸?'], '<b>' + dr + '으로 ' + t + '칸</b> 가면 두 방향 모두 ' + mn + '칸이 남아요. 다른 모양이지만 <b>두 줄 가져가기</b>와 같은 놀이예요!', { raw: { a: a, b: b }, vis: '<div class="lg-seq"><span>➡ ' + a + '칸</span><span>⬇ ' + b + '칸</span><span>⭐</span></div>' });
  }
  /* ---------- 규칙 찾기 ---------- */
  var WD = ['월', '화', '수', '목', '금', '토', '일'];
  function aRule(lv, R) {
    var a, b, d, n, o, x;
    if (lv === 1) { a = ri(R, 1, 7); d = ri(R, 0, 6); return ch('cal', '이번 달 ' + WD[d] + '요일은 <b>' + [a, a + 7, a + 14].join('일, ') + '일</b>이에요. 그다음 ' + WD[d] + '요일은 며칠일까요?', nums(R, a + 21, [a + 15, a + 24, a + 20], '일'), ['수가 얼마씩 커지는지 봐요.', a + '일에서 ' + (a + 7) + '일까지는 7일이에요. 일주일은 며칠일까요?', '모두 7씩 커져요. ' + (a + 14) + '에 7을 더해요.'], '일주일마다 <b>7씩</b> 커져요. ' + (a + 14) + ' + 7 = <b>' + (a + 21) + '일</b>', { raw: a }); }
    if (lv === 2) { a = ri(R, 5, 20); d = ri(R, 2, 5); x = [a, a + d, a + 2 * d + 1, a + 3 * d + 3]; n = a + 4 * d + 6; return ch('rope', '토토의 줄넘기 기록이에요. 첫째 날 <b>' + x[0] + '번</b>, 둘째 날 <b>' + x[1] + '번</b>, 셋째 날 <b>' + x[2] + '번</b>, 넷째 날 <b>' + x[3] + '번</b>. 이 규칙이면 다섯째 날은?', nums(R, n, [x[3] + d + 2, x[3] + d], '번'), ['날마다 몇 번씩 늘었는지 적어 봐요.', '늘어난 만큼은 ' + d + ', ' + (d + 1) + ', ' + (d + 2) + idaN(d + 2), '다음에는 ' + (d + 3) + '번이 늘어요.'], '늘어나는 만큼이 1씩 커져요. ' + x[3] + ' + ' + (d + 3) + ' = <b>' + n + '번</b>', { raw: x }); }
    if (lv === 3) { o = pick(R, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [6, 8], [6, 9]]); n = o[0]; while (n % o[1]) n += o[0]; return ch('lamp', '빨간 등은 <b>' + o[0] + '초</b>마다, 파란 등은 <b>' + o[1] + '초</b>마다 깜빡여요. 지금 함께 깜빡였어요. 다음에 <b>함께</b> 깜빡이는 것은 몇 초 뒤일까요?', nums(R, n, [o[0] * o[1], o[0] + o[1], n * 2], '초'), ['규칙이 두 개예요. 따로따로 적어 봐요.', '빨간 등은 ' + [1, 2, 3, 4].map(function (k) { return k * o[0]; }).join(', ') + '초… 파란 등도 적어 봐요.', '두 줄에 처음으로 똑같이 나오는 수를 찾아요.'], '두 규칙이 처음 만나는 수는 <b>' + n + '</b>이에요.'.replace('이에요', H.nb(n) ? '이에요' : '예요'), { raw: o }); }
    if (lv === 4) { a = ri(R, 3, 6); b = ri(R, 1, 4); n = ri(R, 6, 12); return ch('train', '장난감 기차는 1칸이면 바퀴가 <b>' + (a + b) + '개</b>, 2칸이면 <b>' + (2 * a + b) + '개</b>, 3칸이면 <b>' + (3 * a + b) + '개</b>예요. <b>' + n + '칸</b>이면 바퀴는 몇 개일까요?', nums(R, a * n + b, [(a + b) * n, a * n, a * (n + 1) + b], '개'), ['한 칸 늘 때마다 바퀴가 몇 개 늘까요?', a + '개씩 늘어요. 그런데 1칸일 때 ' + a + '개가 아니라 ' + (a + b) + '개예요. 기관차 바퀴가 숨어 있어요!', '칸 수에 ' + a + H.eulN(a) + ' 곱하고 ' + b + H.eulN(b) + ' 더해요.'], a + ' × ' + n + ' + ' + b + ' = <b>' + (a * n + b) + '개</b>', { raw: [a, b, n] }); }
    if (lv === 5) { d = ri(R, 0, 6); n = ri(R, 20, 100); if (n % 7 === 0) n++; x = (d + n) % 7; o = choice(R, [x].concat(shuf(R, range(7).filter(function (k) { return k !== x; })).slice(0, 3))); return ch('wd', '오늘은 <b>' + WD[d] + '요일</b>이에요. <b>' + n + '일 뒤</b>는 무슨 요일일까요?', { c: o.c.map(function (k) { return WD[k] + '요일'; }), a: o.a }, ['요일은 며칠마다 되풀이될까요?', '7일이 지나면 다시 같은 요일이에요. ' + n + '일 안에 7일이 몇 번 들어 있을까요?', n + ' ÷ 7의 나머지는 ' + n % 7 + idaN(n % 7) + ' 그만큼만 세면 돼요.'], n + ' ÷ 7 = ' + Math.floor(n / 7) + ' … <b>나머지 ' + n % 7 + '</b>. ' + WD[d] + '요일에서 ' + n % 7 + '일 뒤는 <b>' + WD[x] + '요일</b>', { raw: [d, n] }); }
    n = ri(R, 6, 12); return ch('hand', '모두가 서로 한 번씩 <b>악수</b>해요. 2명이면 1번, 3명이면 3번, 4명이면 6번이에요. <b>' + n + '명</b>이면 모두 몇 번일까요?', nums(R, n * (n - 1) / 2, [n * (n - 1), n * (n + 1) / 2, n * n / 2], '번'), ['한 명씩 늘 때마다 악수가 몇 번 느는지 봐요.', '한 명은 나머지 ' + (n - 1) + '명과 악수해요. 그런데 모두 더하면 같은 악수를 두 번 세게 돼요.', n + ' × ' + (n - 1) + H.eulN(n - 1) + ' 계산한 다음 반으로 나누어요.'], n + ' × ' + (n - 1) + ' ÷ 2 = <b>' + n * (n - 1) / 2 + '번</b>', { raw: n });
  }
  /* ---------- 따져 보기 ---------- */
  /* [말, [틀렸음을 보여 주는 것(정답), …], 까닭] */
  var C1 = [['c1a', '짝수는 모두 10보다 작아요.', [14, 4, 6, 8], '14는 짝수인데 10보다 커요.'], ['c1b', '5로 끝나는 수는 모두 20보다 커요.', [15, 25, 35, 45], '15는 5로 끝나는데 20보다 작아요.'], ['c1c', '두 자리 수는 모두 숫자 두 개가 달라요.', [33, 12, 47, 90], '33은 숫자 두 개가 똑같아요.'], ['c1d', '3씩 뛰어 세면 나오는 수는 모두 홀수예요.', [12, 3, 9, 15], '12는 3씩 뛰어 세면 나오는데 짝수예요.'], ['c1e', '10보다 큰 수는 모두 두 자리 수예요.', [105, 11, 50, 99], '105는 10보다 큰데 세 자리 수예요.'], ['c1f', '홀수에 1을 더하면 모두 10보다 작아요.', [13, 3, 5, 7], '13에 1을 더하면 14라서 10보다 커요.']];
  var C3 = [
    ['c3a', '"우리 학교에서 가장 인기 있는 간식은 떡볶이!" 떡볶이 가게 앞에서만 물어봤대요. 무엇이 문제일까요?', ['떡볶이를 좋아하는 사람만 모인 곳이다', '떡볶이는 맵다', '학교가 너무 크다', '간식은 먹으면 안 된다'], '물어본 곳이 한쪽으로 치우쳤어요. 여러 곳에서 골고루 물어야 해요.', '그 가게 앞에는 어떤 친구들이 있을까요?'],
    ['c3b', '주사위를 두 번 던져 모두 6이 나왔어요. "이 주사위는 6만 나와!" 알아보는 가장 좋은 방법은?', ['여러 번 더 던져 세어 본다', '주사위 색을 바꾼다', '6을 좋아하는 사람이 던진다', '이제 그만 던진다'], '두 번은 너무 적어요. 많이 해 보아야 알 수 있어요.', '두 번만으로 알 수 있을까요?'],
    ['c3c', '비가 온 날에는 우산이 많이 보이고 달팽이도 많이 보여요. 맞는 말은?', ['비가 와서 둘 다 많아졌다', '우산이 달팽이를 부른다', '달팽이가 비를 내리게 한다', '우산을 안 쓰면 비가 그친다'], '함께 늘었다고 하나가 다른 하나의 까닭은 아니에요.', '둘을 모두 늘게 한 것은?'],
    ['c3d', '"이 연필을 쓴 형이 100점을 받았어. 이 연필을 쓰면 100점이야!" 가장 좋은 질문은?', ['연필 말고 다른 까닭은 없을까?', '연필은 몇 센티미터일까?', '형은 몇 살일까?', '지우개도 있을까?'], '공부를 많이 했을 수도 있어요. 다른 까닭을 먼저 찾아봐요.', '100점을 받은 다른 까닭을 떠올려요.'],
    ['c3e', '"다른 친구는 다 알던데?" 하며 비밀을 말하라고 해요. 이 말이 까닭이 될 수 없는 까닭은?', ['다들 안다고 말해도 되는 것은 아니다', '친구가 너무 많다', '비밀은 짧아야 한다', '다 알면 비밀이 커진다'], '여럿이 한다고 늘 옳은 것은 아니에요.', '많은 사람이 하면 언제나 옳을까요?']];
  var IF = [['빨간 불이 켜지면', '문이 잠겨요', '빨간 불이 켜졌어요', '빨간 불이 꺼져 있어요', '문이 잠겨 있어요', '문이 열려 있어요', '빨간 불이 켜졌을까요', '문이 잠겼을까요'], ['종이 울리면', '강아지가 짖어요', '종이 울렸어요', '종이 안 울렸어요', '강아지가 짖어요', '강아지가 조용해요', '종이 울렸을까요', '강아지가 짖었을까요'], ['별을 누르면', '노래가 나와요', '별을 눌렀어요', '별을 안 눌렀어요', '노래가 나와요', '노래가 안 나와요', '별을 눌렀을까요', '노래가 나왔을까요']];
  function aCheck(lv, R, seen) {
    var b, o, f, x, y, l, a;
    if (lv === 1) { l = C1.filter(function (z) { return !seen[z[0]]; }); b = pick(R, l.length ? l : C1); seen[b[0]] = 1; o = choice(R, b[2]); return ch('cex', '<b>"' + b[1] + '"</b><br>이 말이 틀렸다는 것을 보여 주는 수는?', o, ['말의 앞부분에는 맞고, 뒷부분에는 안 맞는 수를 찾아요.', '"모두"라는 말은 안 그런 것이 하나만 있어도 틀려요.', '보기의 수를 하나씩 말에 넣어 봐요.'], b[3], { id: b[0], raw: b[0] }); }
    if (lv === 2) { x = pick(R, IF); f = ri(R, 0, 3); return ch('ifq', '이 집의 약속: <b>' + x[0] + ' 꼭 ' + x[1] + '.</b><br>지금 ' + x[2 + f] + '.<br><b>' + x[f < 2 ? 7 : 6] + '?</b>', { c: OPT, a: [0, 2, 2, 1][f] }, ['약속에 적힌 것만 믿어요. 적혀 있지 않은 까닭도 있을 수 있어요.', '다른 까닭으로도 똑같은 일이 일어날 수 있을까요?', '약속을 어기는 일은 절대 없어요. 그것으로 지울 수 있는 것을 찾아요.'], ['약속대로 꼭 그렇게 돼요.', '약속은 ' + x[0] + ' 어떻게 되는지만 말해요. 아닐 때는 알 수 없어요.', '다른 까닭으로 그렇게 되었을 수도 있어요. 그래서 알 수 없어요.', '만약 그랬다면 약속대로 되었을 거예요. 그렇지 않으니 꼭 아니에요.'][f], { raw: f }); }
    if (lv === 3) return bank(C3, R, seen, '급하게 믿지 말고 "정말 그럴까?" 하고 물어봐요.');
    if (lv === 4) { f = ri(R, 0, 3); return ch('ifq2', '도미노 약속: <b>가</b>가 넘어지면 <b>나</b>가 꼭 넘어지고, <b>나</b>가 넘어지면 <b>다</b>가 꼭 넘어져요.<br>지금 ' + ['가가 넘어졌어요', '다가 서 있어요', '다가 넘어졌어요', '나가 서 있어요'][f] + '.<br><b>' + ['다는 넘어졌을까요', '가는 넘어졌을까요', '가는 넘어졌을까요', '가는 넘어졌을까요'][f] + '?</b>', { c: OPT, a: [0, 1, 2, 1][f] }, ['가 → 나 → 다 로 화살표를 그려요.', '앞이 넘어지면 뒤는 꼭 넘어져요. 뒤가 서 있다면 앞은 어떨까요?', '누가 다만 손으로 밀 수도 있어요. 그래도 약속을 어긴 것은 아니에요.'], ['가 → 나 → 다, 화살표를 따라 꼭 넘어져요.', '가가 넘어졌다면 다도 넘어졌을 거예요. 다가 서 있으니 가도 서 있어요.', '다만 따로 넘어졌을 수도 있어요. 거꾸로는 알 수 없어요.', '가가 넘어졌다면 나도 넘어졌을 거예요. 나가 서 있으니 가도 서 있어요.'][f], { raw: f }); }
    if (lv === 5) { do { a = [ri(R, 3, 9), pick(R, [10, 12]), ri(R, 8, 19), pick(R, [20, 24, 30])]; x = a[0] * a[3]; y = a[2] * a[1]; } while (a[2] <= a[0] || Math.abs(x - y) < 6 || (x < y && R() < .8)); o = choice(R, shuf(R, ['토토', '뭉치']).sort(function (p) { return 0; }).sort(function (p, q) { return (q === (x > y ? '토토' : '뭉치')) - (p === (x > y ? '토토' : '뭉치')); }).concat(['둘이 똑같다', '넣은 수만 보면 된다'])); return ch('rate', '토토는 <b>' + a[1] + '번 던져 ' + a[0] + '번</b>, 뭉치는 <b>' + a[3] + '번 던져 ' + a[2] + '번</b> 공을 넣었어요. <b>더 잘 넣는</b> 친구는 누구일까요?', o, ['많이 던지면 많이 들어가요. 넣은 수만 보면 안 돼요.', '던진 수를 똑같이 맞추어 봐요.', '둘 다 ' + a[1] * a[3] / gcd(a[1], a[3]) + '번 던졌다고 생각하면 토토는 ' + a[0] * a[3] / gcd(a[1], a[3]) + '번, 뭉치는 ' + a[2] * a[1] / gcd(a[1], a[3]) + '번이에요.'], '던진 수를 맞추면 <b>' + (x > y ? '토토' : '뭉치') + '</b>가 더 잘 넣어요. 몇 번 <b>가운데</b> 몇 번인지 봐야 해요.', { raw: a }); }
    do { a = [pick(R, [5, 10, 20]), 0, 0]; a[1] = Math.round(a[0] * pick(R, [.8, 1])); a[2] = ri(R, 4, Math.floor((100 - a[0]) * .5)); } while (Math.abs(a[1] - a[2]) < 3); x = a[1] > a[2]; o = choice(R, [x ? '축구부일 가능성이 더 크다' : '축구부가 아닐 가능성이 더 크다', x ? '축구부가 아닐 가능성이 더 크다' : '축구부일 가능성이 더 크다', '둘이 똑같다', '꼭 축구부다']);
    return ch('base', '100명 가운데 축구부는 <b>' + a[0] + '명</b>이에요. 축구부 가운데 <b>' + a[1] + '명</b>이, 나머지 ' + (100 - a[0]) + '명 가운데 <b>' + a[2] + '명</b>이 모자를 썼어요. 모자 쓴 한 명을 만났어요. 맞는 말은?', o, ['"축구부는 거의 모자를 쓴다"와 "모자를 쓰면 거의 축구부다"는 다른 말이에요.', '모자를 쓴 사람만 모두 모아 놓고 생각해요.', '모자 쓴 사람은 ' + a[1] + '명 더하기 ' + a[2] + '명이에요. 그 가운데 축구부는?'], '모자 쓴 ' + (a[1] + a[2]) + '명 가운데 축구부는 ' + a[1] + '명, 아닌 사람은 ' + a[2] + '명이에요. 그래서 <b>' + (x ? '축구부일' : '축구부가 아닐') + '</b> 가능성이 더 커요.', { raw: a, wide: 0 });
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  function apply(m, lv, T, R, seen) {
    seen = seen || {};
    var p = G.NEW && G.NEW[m] ? G.apply3(m, lv, T, R, seen) : m === 'rule' ? aRule(lv, R) : m === 'clue' ? aNumber(lv, R) : m === 'truth' ? (lv === 5 ? aDays(R) : aBox(lv, R)) : m === 'plan' ? [aOrder, aCoin, aToast, aSplit, aBridge, aCoinBad][lv - 1](R) : m === 'space' ? aSpace(lv, R) : m === 'strat' ? aStrat(lv, R) : aCheck(lv, R, seen);
    p.m = m; p.lv = lv; p.apply = 1; return p;
  }

  /* ################### 수준 진단: 생각법 하나에 2~3문제 ###################
     지나온 길(O 맞힘 · X 틀림) → 다음에 낼 단계, 또는 끝 {lv, hard}. 3 → 맞히면 5 → 6 / 4, 틀리면 1 → 2 */
  /* 10단계까지(2027-01-01 ③): 3 → 6 → 8 → 9 → 10 으로 크게 올라가고, 틀리면 그 사이를 물음. 생각법마다 2~5문제 */
  var TREE = { '': 3, O: 6, OO: 8, OOO: 9, OOOO: 10, OOOOO: { lv: 10 }, OOOOX: { lv: 9 }, OOOX: { lv: 8 }, OOX: 7, OOXO: { lv: 7 }, OOXX: { lv: 6 }, OX: 4, OXO: 5, OXOO: { lv: 5 }, OXOX: { lv: 4 }, OXX: { lv: 3 }, X: 1, XX: { lv: 1, hard: true }, XO: 2, XOO: { lv: 2 }, XOX: { lv: 1 } };
  G.dNext = function (path) { return TREE[path]; };
  G._k = { ch: ch, nums: nums, rows: rows, sum: sum };                    /* gen3.js 가 같이 씀 */
  G.high = high; G.apply = apply; G.jugNext = jugNext;
})(window.LogicGen);
