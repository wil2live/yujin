/* 논리공부 문제 만들기 3(2027-01-01): 새 생각법 5가지의 1~6단계 — split 나누고 묶기 · count 빠짐없이 세기 · bal 저울과 같음 · cond 만약 ~라면 · path 길과 명령.
   gen.js · gen2.js 다음에 불러옴. 문제 모양과 규칙은 gen.js 와 같음. raw = 검사(tools\logic_test4.js)가 답을 다시 셀 때 쓰는 자료.
   직접 해 보는 놀이(화면은 play.js): venn 동그라미 둘에 나누기 · all 모두 만들기 · scale 저울 · lamps 불 켜기 · robot 로봇 명령 · trace 한붓그리기 */
(function (G) {
  var H = G._h, K = G._k, J = G.josa, ri = H.ri, pick = G.pick, shuf = H.shuf, range = H.range, perms = H.perms, choice = H.choice, mk = H.mk, ida = H.ida, idaN = H.idaN, eulN = H.eulN, ch = K.ch, nums = K.nums, rows = K.rows, sum = K.sum, iga = J.iga, eun = J.eun, eul = J.eul, gwa = J.gwa, WHO = G.WHO;
  function euroN(n) { return /[1245789]$/.test(String(n)) ? '로' : '으로'; }
  function bankQ(B, R, seen, hints, more) { var l = B.filter(function (b) { return !seen[b[0]]; }), b = pick(R, l.length ? l : B), o = choice(R, b[2]); seen[b[0]] = 1; return ch('bank', b[1], o, [hints[0], b[4], hints[1]], b[3], mk({ id: b[0], wide: 0 }, more || {})); }

  /* =================== 모양 카드(모양 · 색 · 크기) =================== */
  var SH = ['동그라미', '세모', '네모'], AT = ['s', 'c', 'b'];
  var WD = {
    s: { and: ['동그라미이고', '세모이고', '네모이고'], or: ['동그라미이거나', '세모이거나', '네모이거나'], end: ['동그라미', '세모', '네모'], no: ['동그라미가 아닌 것', '세모가 아닌 것', '네모가 아닌 것'] },
    c: { and: ['빨갛고', '파랗고', '노랗고'], or: ['빨갛거나', '파랗거나', '노랗거나'], end: ['빨간 것', '파란 것', '노란 것'], no: ['빨갛지 않은 것', '파랗지 않은 것', '노랗지 않은 것'] },
    b: { and: ['작고', '크고'], or: ['작거나', '크거나'], end: ['작은 것', '큰 것'] }
  };
  function cards() { var o = []; range(18).forEach(function (i) { o.push({ s: i % 3, c: Math.floor(i / 3) % 3, b: i > 8 ? 1 : 0 }); }); return o; }
  function cName(x) { return (x.b ? '큰 ' : '작은 ') + H.COL[x.c][0] + ' ' + SH[x.s]; }
  function cPic(x, cap) { return '<span class="lg-c1' + (x.b ? '' : ' sm') + '">' + H.shp(SH[x.s], H.COL[x.c][1]) + '</span>' + (cap ? '<span class="lg-cap">' + cName(x) + '</span>' : ''); }
  function same(a, b) { return a.s === b.s && a.c === b.c && a.b === b.b; }
  function fit(h, x) { return h.every(function (q) { return x[q[0]] === q[1]; }); }                    /* h = [[속성, 값], …] 모두 맞는지 */
  function hText(h) { return h.length > 1 && h[1][0] === 's' ? (h[0][0] === 'c' ? H.COL[h[0][1]][0] : ['작은', '큰'][h[0][1]]) + ' ' + SH[h[1][1]] : h.length > 1 ? WD[h[0][0]].and[h[0][1]] + ' ' + WD[h[1][0]].end[h[1][1]] : WD[h[0][0]].end[h[0][1]]; }
  function atoms() { return [['s', 0], ['s', 1], ['s', 2], ['c', 0], ['c', 1], ['c', 2], ['b', 0], ['b', 1]]; }
  function hyps() { var a = atoms(), o = a.map(function (x) { return [x]; }); a.forEach(function (x, i) { a.forEach(function (y, j) { if (j > i && x[0] !== y[0]) o.push(x[0] === 's' || (x[0] === 'c' && y[0] === 'b') ? [y, x] : [x, y]); }); }); return o; }
  function box(t, a, cls) { return '<div class="lg-bin ' + (cls || '') + '"><small>' + t + '</small><div>' + a.join('') + '</div></div>'; }

  /* =================== 1. 나누고 묶기 =================== */
  function vennSvg(a, b, n) {           /* n = [왼쪽만, 둘 다, 오른쪽만, 밖] 에 적을 글 */
    function t(x, y, s, z) { return '<text x="' + x + '" y="' + y + '" font-size="' + (z || 20) + '" text-anchor="middle" font-family="Jua,sans-serif" fill="#3d2f1f">' + s + '</text>'; }
    return '<svg class="lg-vn" viewBox="0 0 300 180" aria-hidden="true"><rect x="2" y="2" width="296" height="176" rx="14" fill="#fffdf6" stroke="#efd6ac" stroke-width="3"/><circle cx="112" cy="100" r="62" fill="#3a80d6" fill-opacity=".18" stroke="#3a80d6" stroke-width="3"/><circle cx="188" cy="100" r="62" fill="#d8453b" fill-opacity=".16" stroke="#d8453b" stroke-width="3"/>' +
      t(84, 26, a, 16) + t(216, 26, b, 16) + t(82, 107, n[0]) + t(150, 107, n[1]) + t(218, 107, n[2]) + t(276, 166, n[3]) + '</svg>';
  }
  function constant(g, k) { return g.every(function (x) { return x[k] === g[0][k]; }); }
  function mixed(A, B, k) { return A.some(function (x) { return B.some(function (y) { return x[k] === y[k]; }); }) && !constant(A, k); }
  function gSplit(lv, T, R) {
    var all = cards(), A, B, k, o, i, x, q, h;
    if (lv === 1 && R() < .55) {                                        /* 무엇을 보고 나누었나 */
      do { k = pick(R, AT); x = shuf(R, k === 'b' ? [0, 1] : [0, 1, 2]); A = shuf(R, all.filter(function (c) { return c[k] === x[0]; })).slice(0, 3); B = shuf(R, all.filter(function (c) { return c[k] === x[1]; })).slice(0, 3); }
      while (!AT.every(function (z) { return z === k || (mixed(A, B, z) && !constant(B, z)); }));
      q = { s: '모양', c: '색', b: '크기' }; o = choice(R, [q[k]].concat(AT.filter(function (z) { return z !== k; }).map(function (z) { return q[z]; })));
      return ch('sgroup', '조각을 두 상자에 나누어 담았어요. <b>무엇을 보고</b> 나누었을까요?', o, ['한 상자 안에 있는 것끼리 무엇이 똑같은지 찾아봐요.', '다른 상자에도 있는 것은 기준이 아니에요. 색 · 모양 · 크기를 하나씩 살펴봐요.', '왼쪽 상자는 모두 ' + ida(WD[k].end[x[0]]) + ' 오른쪽 상자는 어떨까요?'],
        '왼쪽은 모두 <b>' + WD[k].end[x[0]] + '</b>, 오른쪽은 모두 <b>' + WD[k].end[x[1]] + '</b>. 그래서 기준은 <b>' + q[k] + '</b>!', { raw: { A: A, B: B, k: k, q: q }, vis: '<div class="lg-bins">' + box('왼쪽 상자', A.map(function (c) { return cPic(c); })) + box('오른쪽 상자', B.map(function (c) { return cPic(c); })) + '</div>' });
    }
    if (lv === 1) {                                                    /* 혼자 다른 하나 */
      var split31 = function (a, z) { var n = {}; a.forEach(function (c) { n[c[z]] = (n[c[z]] || 0) + 1; }); return Object.keys(n).length === 2 && Object.keys(n).some(function (v) { return n[v] === 1; }); };
      do A = shuf(R, all).slice(0, 4); while (AT.filter(function (z) { return split31(A, z); }).length !== 1 || AT.some(function (z) { return constant(A, z); }));
      k = AT.filter(function (z) { return split31(A, z); })[0]; i = range(4).filter(function (j) { return A.filter(function (c) { return c[k] === A[j][k]; }).length === 1; })[0]; x = A[(i + 1) % 4];
      o = choice(R, [A[i]].concat(A.filter(function (_, j) { return j !== i; })));
      return ch('odd1', '셋은 한 가지가 똑같은데 <b>하나만 달라요</b>. 다른 하나는 어느 것일까요?', { c: o.c.map(function (c) { return cPic(c, 1); }), a: o.a }, ['색 · 모양 · 크기를 하나씩 따로 살펴봐요.', '셋이 똑같은 것을 먼저 찾아요. 둘씩 나뉘는 것은 답이 아니에요.', '셋은 모두 ' + ida(WD[k].end[x[k]])],
        '나머지 셋은 모두 <b>' + WD[k].end[x[k]] + '</b>인데 하나만 <b>' + WD[k].end[A[i][k]] + '</b>예요.'.replace('예요.', H.bat(WD[k].end[A[i][k]]) ? '이에요.' : '예요.'), { raw: { A: o.c } });
    }
    if (lv === 2) {                                                    /* 가로세로 표 */
      var rw = shuf(R, [0, 1, 2]).slice(0, 2), cl = shuf(R, [0, 1, 2]), bg = ri(R, 0, 1), bySize = R() < .5, at = function (r, c) { return bySize ? { s: cl[c], c: rw[0], b: r } : { s: cl[c], c: rw[r], b: bg }; }, y = ri(R, 0, 1); x = ri(R, 0, 2);
      A = at(y, x); var ot = bySize ? { s: A.s, c: A.c, b: 1 - A.b } : { s: A.s, c: rw[1 - y], b: A.b };
      o = choice(R, [A, ot, at(y, (x + 1) % 3), at(1 - y, (x + 2) % 3)]);
      return ch('tab2', '조각을 <b>가로줄과 세로줄</b>에 맞추어 놓았어요. 물음표 자리에는 무엇이 올까요?', { c: o.c.map(function (c) { return cPic(c, 1); }), a: o.a },
        ['가로로 한 줄을 보고 무엇이 똑같은지 찾아요. 그다음 세로로 봐요.', '가로줄은 ' + (bySize ? '크기가' : '색이') + ' 같고, 세로줄은 모양이 같아요.', '물음표 줄은 모두 ' + ida(bySize ? WD.b.end[y] : WD.c.end[rw[y]]) + ' 그 위아래 칸의 모양도 봐요.'],
        '가로줄은 <b>' + (bySize ? WD.b.end[y] : WD.c.end[rw[y]]) + '</b>, 세로줄은 <b>' + SH[A.s] + '</b>. 그래서 <b>' + cName(A) + '</b>!', { raw: { g: [0, 1].map(function (r) { return range(3).map(function (c) { return r === y && c === x ? null : at(r, c); }); }), c: o.c },
          vis: '<table class="lg-tb">' + [0, 1].map(function (r) { return '<tr>' + range(3).map(function (c) { return r === y && c === x ? '<td class="q">?</td>' : '<td>' + cPic(at(r, c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' });
    }
    if (lv === 3) {                                                    /* 동그라미 둘: 놀이 */
      var two = pick(R, hyps().filter(function (z) { return z.length > 1; })), reg = function (c) { var a = fit([two[0]], c), b = fit([two[1]], c); return a && b ? 1 : a ? 0 : b ? 2 : 3; };
      do A = shuf(R, all).slice(0, 6); while (range(4).some(function (r) { return !A.some(function (c) { return reg(c) === r; }); }));
      var n = two.map(function (z) { return WD[z[0]].end[z[1]]; }), m = A.filter(function (c) { return reg(c) === 1; })[0];
      return { kind: 'venn', items: A, names: n, ans: A.map(reg), raw: two, q: '조각을 눌러 고르고, 놓을 자리를 눌러요. <b>왼쪽 동그라미는 ' + n[0] + '</b>, <b>오른쪽 동그라미는 ' + n[1] + '</b>!',
        hints: ['조각 하나마다 두 번 물어봐요. "' + n[0] + '인가? ' + n[1] + '인가?"', '둘 다 맞으면 가운데 겹치는 곳, 둘 다 아니면 동그라미 밖이에요.', '귀띔! ' + eun(cName(m)) + ' 둘 다 맞으니까 가운데예요.'],
        exp: '가운데는 <b>' + hText(two) + '</b>의 자리예요. 둘 다 아닌 것은 <b>동그라미 밖</b>에 놓아요.' };
    }
    if (lv === 4) {                                                    /* 겹치는 수 */
      var a = ri(R, 2, 9), b = ri(R, 2, 9), c = ri(R, 2, 6), d = ri(R, 1, 6), N = a + b + c + d, f = ri(R, 0, 2), ans = [d, a + b + c, c][f];
      return ch('both', '친구가 모두 <b>' + N + '명</b>이에요. 강아지를 좋아하는 친구는 <b>' + (a + c) + '명</b>, 고양이를 좋아하는 친구는 <b>' + (b + c) + '명</b>' + (f === 2 ? ', 둘 다 안 좋아하는 친구는 <b>' + d + '명</b>이에요. <b>둘 다 좋아하는</b>' : ', 둘 다 좋아하는 친구는 <b>' + c + '명</b>이에요. ' + (f ? '<b>하나라도 좋아하는</b>' : '<b>하나도 안 좋아하는</b>')) + ' 친구는 몇 명일까요?',
        nums(R, ans, [[Math.abs(N - a - b - 2 * c), c + d, a], [a + b + 2 * c, N, a + b], [a, b, c + d]][f], '명'),
        ['강아지와 고양이를 그냥 더하면 둘 다 좋아하는 친구를 두 번 세게 돼요.', ['먼저 하나라도 좋아하는 친구를 구해요. ' + (a + c) + ' + ' + (b + c) + ' − ' + c + ', 얼마일까요?', (a + c) + ' + ' + (b + c) + '에서 두 번 센 ' + c + '명을 한 번 빼요.', '하나라도 좋아하는 친구는 ' + N + ' − ' + d + ' = ' + (a + b + c) + '명이에요.'][f], ['모두 ' + N + '명에서 ' + (a + b + c) + '명을 빼요.', (a + b + 2 * c) + ' − ' + c + ', 얼마일까요?', (a + c) + ' + ' + (b + c) + eunN(b + c) + ' ' + (a + b + 2 * c) + '인데 진짜는 ' + (a + b + c) + '명이에요. 몇 명을 두 번 셌을까요?'][f]],
        ['하나라도 좋아하는 친구는 ' + (a + c) + ' + ' + (b + c) + ' − ' + c + ' = ' + (a + b + c) + '명. ' + N + ' − ' + (a + b + c) + ' = <b>' + d + '명</b>', '두 번 센 친구를 한 번 빼요. ' + (a + c) + ' + ' + (b + c) + ' − ' + c + ' = <b>' + ans + '명</b>', '두 번 센 친구가 바로 둘 다 좋아하는 친구예요. ' + (a + b + 2 * c) + ' − ' + (a + b + c) + ' = <b>' + c + '명</b>'][f],
        { raw: { N: N, A: a + c, B: b + c, both: c, none: d, f: f }, vis: vennSvg('강아지', '고양이', ['', f === 2 ? '?' : c, '', f === 2 ? d : f ? '' : '?']) });
    }
    if (lv === 5) {                                                    /* 숨은 기준 둘 */
      var HY = hyps(), cand, ok;
      do {
        h = pick(R, HY.filter(function (z) { return z.length > 1; })); A = shuf(R, all.filter(function (z) { return fit(h, z); })).slice(0, 2); B = shuf(R, all.filter(function (z) { return !fit(h, z); })).slice(0, 4);
        cand = HY.filter(function (z) { return A.every(function (y) { return fit(z, y); }) && !B.some(function (y) { return fit(z, y); }); });
        o = all.filter(function (z) { return !A.concat(B).some(function (y) { return same(y, z); }); }); ok = function (z, v) { return cand.every(function (w) { return fit(w, z) === v; }); };
        var yes = o.filter(function (z) { return ok(z, true); }), no = shuf(R, o.filter(function (z) { return ok(z, false); })).sort(function (p, q) { return near(h, q) - near(h, p); });
      } while (!yes.length || no.length < 3 || B.filter(function (z) { return near(h, z) === 1; }).length < 2);
      o = choice(R, [pick(R, yes)].concat(no.slice(0, 3)));
      return ch('secret', '비밀 상자에는 <b>두 가지가 모두 맞는 것</b>만 들어가요. 다음 가운데 <b>상자에 들어갈 것</b>은?', { c: o.c.map(function (z) { return cPic(z, 1); }), a: o.a },
        ['상자에 들어간 것끼리 무엇이 똑같은지 모두 찾아봐요.', '못 들어간 것 가운데 하나만 어긋난 것을 봐요. 그것이 못 들어간 까닭이 기준이에요.', '비밀 하나를 알려 줄게요. 하나는 "' + WD[h[0][0]].end[h[0][1]] + '"' + (H.bat(WD[h[0][0]].end[h[0][1]]) ? '이에요.' : '예요.')], '비밀은 <b>' + hText(h) + '</b>! 하나만 맞으면 못 들어가요.',
        { raw: { A: A, B: B, c: o.c }, vis: '<div class="lg-bins">' + box('들어간 것', A.map(function (z) { return cPic(z); }), 'in') + box('못 들어간 것', B.map(function (z) { return cPic(z); }), 'out') + '</div>' });
    }
    var r = range(7).map(function () { return ri(R, 1, 6); }), t = [r[0] + r[3] + r[5] + r[6], r[1] + r[3] + r[4] + r[6], r[2] + r[4] + r[5] + r[6]], p2 = [r[3] + r[6], r[4] + r[6], r[5] + r[6]], S = sum(r), s1 = sum(t), s2 = sum(p2);      /* 세 동그라미: a b c ab bc ca abc */
    return ch('three', '셋 가운데 <b>하나라도 한 친구</b>는 모두 몇 명일까요?', nums(R, S, [s1, s1 - s2, s1 - r[6]], '명'), ['셋을 그냥 더하면 둘을 한 친구는 두 번, 셋 다 한 친구는 세 번 세요.', '세 수를 더한 ' + s1 + '에서 둘씩 겹친 ' + p2.join(', ') + eulN(p2[2]) + ' 모두 빼요.', '그러면 셋 다 한 친구는 한 번도 안 센 것이 돼요. ' + r[6] + '명을 다시 더해요.'],
      s1 + ' − ' + s2 + ' + ' + r[6] + ' = <b>' + S + '명</b>. 더하고, 겹친 것을 빼고, <b>너무 뺀 것을 다시 더해요</b>.', { raw: { t: t, p: p2, x: r[6] }, vis: rows(['축구 ' + t[0] + '명 · 노래 ' + t[1] + '명 · 그림 ' + t[2] + '명', '축구와 노래 ' + p2[0] + '명 · 노래와 그림 ' + p2[1] + '명 · 그림과 축구 ' + p2[2] + '명', '셋 다 한 친구 ' + r[6] + '명']) + '<p class="lg-tip">둘을 한 친구 수에는 셋 다 한 친구도 들어 있어요.</p>' });
  }
  function near(h, x) { return h.filter(function (q) { return x[q[0]] === q[1]; }).length; }
  function eunN(n) { return H.nb(n) ? '은' : '는'; }

  /* 무엇을 보고 나누었나: [id, 물음(두 묶음), 보기, 풀이, 힌트] */
  function two(a, b) { return '<b>[' + a + ']</b> 와 <b>[' + b + ']</b><br>무엇을 보고 나누었을까요?'; }
  var S1 = [
    ['s1wing', two('참새 · 나비 · 벌', '토끼 · 거북 · 개미'), ['날개가 있는지', '땅에서 볼 수 있는지', '다리가 네 개인지', '사람보다 큰지'], '왼쪽은 모두 날개가 있고, 오른쪽은 모두 날개가 없어요.', '참새와 벌은 가졌는데 토끼는 없는 것은?'],
    ['s1live', two('연필 · 돌 · 컵', '나무 · 강아지 · 꽃'), ['살아 있는지', '집에 있는지', '색이 예쁜지', '손으로 만질 수 있는지'], '오른쪽은 자라고 살아 있는 것, 왼쪽은 살아 있지 않은 것이에요.', '나무와 강아지는 하는데 돌은 못 하는 일은?'],
    ['s1wheel', two('버스 · 자전거 · 기차', '배 · 썰매 · 비행선'), ['바퀴로 굴러가는지', '사람이 탈 수 있는지', '멀리 갈 수 있는지', '이름이 두 글자인지'], '왼쪽은 모두 바퀴로 굴러가요. 탈 수 있는 것은 둘 다 똑같아요.', '썰매와 배에 없는 것은 무엇일까요?'],
    ['s1root', two('당근 · 무 · 고구마', '포도 · 사과 · 감'), ['땅속에서 자라는지', '먹을 수 있는지', '동그란 모양인지', '빨간색인지'], '왼쪽은 땅속에서, 오른쪽은 가지에 매달려 자라요.', '어디에서 캐거나 따는지 떠올려 봐요.'],
    ['s1len', two('귤 · 배 · 콩', '딸기 · 포도 · 사과'), ['이름이 몇 글자인지', '맛이 단지', '먹을 수 있는지', '껍질이 노란지'], '왼쪽은 이름이 한 글자, 오른쪽은 두 글자예요. 맛이 아니라 이름을 보고도 나눌 수 있어요.', '소리 내어 읽어 봐요.'],
    ['s1line', two('ㅏ · ㅓ · ㅗ', 'ㄱ · ㄴ · ㅁ'), ['모음인지 자음인지', '획이 두 개인지', '둥근 글자인지', '자주 쓰는 글자인지'], '왼쪽은 모음, 오른쪽은 자음이에요.', '한글 글자에는 두 무리가 있어요.'],
    ['s1even', two('2 · 8 · 14', '3 · 7 · 15'), ['짝수인지 홀수인지', '10보다 큰지', '한 자리 수인지', '5보다 큰지'], '왼쪽은 둘씩 짝이 맞는 짝수, 오른쪽은 하나가 남는 홀수예요.', '둘씩 짝을 지어 봐요.'],
    ['s1water', two('고래 · 상어 · 오징어', '사자 · 말 · 여우'), ['바다에 사는지', '몸이 큰지', '물고기인지', '이름이 두 글자인지'], '왼쪽은 바다, 오른쪽은 땅에 살아요. 고래와 오징어는 물고기가 아니니 "물고기인지"는 기준이 아니에요.', '고래와 오징어는 물고기가 아니에요!'],
    ['s1elec', two('선풍기 · 냉장고 · 청소기', '빗자루 · 부채 · 연필'), ['전기가 필요한지', '청소할 때 쓰는지', '집 안에 있는지', '바람을 일으키는지'], '왼쪽은 전기로 움직여요. 청소나 바람은 양쪽에 다 있어요.', '정전이 되면 못 쓰는 것은?'],
    ['s1sym', two('눈사람 · 나비 · 안경', '가위 한쪽 날 · 깃발 · 물음표'), ['반으로 접으면 꼭 겹치는지', '겨울에 볼 수 있는지', '얼굴에 쓰는지', '종이로 만들었는지'], '왼쪽은 반으로 접으면 양쪽이 꼭 겹쳐요.', '가운데를 접는다고 생각해 봐요.']
  ];
  var NP = [['짝수이고', '짝수', function (n) { return n % 2 === 0; }, 'p'], ['홀수이고', '홀수', function (n) { return n % 2 === 1; }, 'p'], ['3으로 나누어떨어지고', '3으로 나누어떨어지는 수', function (n) { return n % 3 === 0; }, '3'], ['5로 나누어떨어지고', '5로 나누어떨어지는 수', function (n) { return n % 5 === 0; }, '5'], ['30보다 크고', '30보다 큰 수', function (n) { return n > 30; }, 's'], ['30보다 작고', '30보다 작은 수', function (n) { return n < 30; }, 's']];
  function aSplit(lv, R, seen) {
    var a, b, c, d, o, n, x, y, f;
    if (lv === 1) return bankQ(S1, R, seen, ['한 묶음 안에서 모두 똑같은 것을 찾아요.', '보기마다 물어봐요. "한쪽은 모두 그렇고, 다른 쪽은 모두 안 그런가?"']);
    if (lv === 2) {
      a = ri(R, 2, 9); b = ri(R, 2, 9); c = ri(R, 2, 9); d = ri(R, 2, 9); n = a + b + c + d;
      return ch('two2', '표의 빈칸을 채워요. <b>파란 모자를 쓰고 장갑이 없는</b> 친구는 몇 명일까요?', nums(R, d, [c + d, b + d, n - a - b], '명'), ['가로줄이나 세로줄에서 하나만 빈 곳부터 채워요.', '장갑이 있는 친구는 ' + (a + c) + '명이에요. 그 가운데 빨간 모자가 ' + a + '명이니 파란 모자는 ' + c + '명이에요.', '파란 모자는 모두 ' + (c + d) + '명이에요. 장갑이 있는 ' + c + '명을 빼요.'],
        '파란 모자에 장갑 있음은 ' + (a + c) + ' − ' + a + ' = ' + c + '명. 그래서 ' + (c + d) + ' − ' + c + ' = <b>' + d + '명</b>', { raw: { a: a, g: a + c, blue: c + d, n: n },
          vis: '<table class="lg-tb t"><tr><th></th><th>장갑 있음</th><th>장갑 없음</th><th>모두</th></tr><tr><th>빨간 모자</th><td>' + a + '</td><td></td><td>' + (a + b) + '</td></tr><tr><th>파란 모자</th><td></td><td class="q">?</td><td>' + (c + d) + '</td></tr><tr><th>모두</th><td>' + (a + c) + '</td><td>' + (b + d) + '</td><td>' + n + '</td></tr></table>' });
    }
    if (lv === 3) {
      x = pick(R, [[2, 3], [2, 5], [3, 5], [3, 4]]); var g = ['both', 'left', 'right', 'none'], in_ = function (v) { return v % x[0] ? v % x[1] ? 3 : 2 : v % x[1] ? 1 : 0; }, L = range(4).map(function (k) { return pick(R, range(36).map(function (v) { return v + 4; }).filter(function (v) { return in_(v) === k; })); });
      f = ri(R, 0, 3); o = choice(R, [L[f]].concat(L.filter(function (_, i) { return i !== f; }))); var w = function (k) { return k + euroN(k) + ' 나누어떨어지는 수'; };
      return ch('vnum', '왼쪽 동그라미는 <b>' + w(x[0]) + '</b>, 오른쪽 동그라미는 <b>' + w(x[1]) + '</b>예요. <b>물음표 자리</b>에 들어갈 수는?', o, ['물음표가 어느 동그라미 안에 있는지 봐요.', ['두 동그라미 안에 모두 있어요. 둘 다 맞아야 해요.', '왼쪽 안이지만 오른쪽 밖이에요.', '오른쪽 안이지만 왼쪽 밖이에요.', '두 동그라미 밖이에요. 둘 다 아니어야 해요.'][f], '보기의 수를 ' + x[0] + gwaN(x[0]) + ' ' + x[1] + euroN(x[1]) + ' 하나씩 나누어 봐요.'],
        '<b>' + L[f] + '</b>' + eunN(L[f]) + ' ' + x[0] + euroN(x[0]) + ' 나누어' + (L[f] % x[0] ? '떨어지지 않고' : '떨어지고') + ', ' + x[1] + euroN(x[1]) + ' 나누어' + (L[f] % x[1] ? '떨어지지 않아요.' : '떨어져요.'), { raw: { x: x, f: g[f] }, vis: vennSvg(x[0] + '씩 뛰는 수', x[1] + '씩 뛰는 수', ['', '', '', ''].map(function (_, i) { return i === [1, 0, 2, 3][f] ? '?' : ''; })) });
    }
    if (lv === 4) {
      if (R() < .5) { a = ri(R, 4, 15); b = ri(R, 4, 15); return ch('inline', '친구들이 한 줄로 섰어요. 토토는 <b>앞에서 ' + a + '번째</b>, <b>뒤에서 ' + b + '번째</b>예요. 줄에는 모두 몇 명이 있을까요?', nums(R, a + b - 1, [a + b, a + b + 1, a + b - 2], '명'), ['앞에서 세어도 뒤에서 세어도 토토가 들어가요.', a + '명과 ' + b + '명을 더하면 토토를 몇 번 센 걸까요?', '토토를 두 번 셌으니 한 번 빼요.'], '토토를 두 번 셌어요. ' + a + ' + ' + b + ' − 1 = <b>' + (a + b - 1) + '명</b>', { raw: [a, b] }); }
      n = ri(R, 2, 5); a = ri(R, 6, 15); b = ri(R, 1, 3); return ch('tape', '길이가 <b>' + a + 'cm</b>인 색 테이프 <b>' + n + '장</b>을 <b>' + b + 'cm씩 겹쳐서</b> 한 줄로 이어 붙였어요. 모두 몇 cm일까요?', nums(R, n * a - (n - 1) * b, [n * a, n * a - n * b, n * a + (n - 1) * b], 'cm'), ['겹친 곳은 두 번 더해지지만 길이는 한 번만이에요.', n + '장을 이으면 겹친 곳은 몇 군데일까요? 그림을 그려 봐요.', '겹친 곳은 ' + (n - 1) + '군데예요. ' + n * a + 'cm에서 빼요.'], n + '장이면 겹친 곳은 ' + (n - 1) + '군데. ' + n * a + ' − ' + (n - 1) * b + ' = <b>' + (n * a - (n - 1) * b) + 'cm</b>', { raw: [n, a, b] });
    }
    if (lv === 5) {
      var HY = NP.map(function (z) { return [z]; }), all = range(50).map(function (v) { return v + 11; }), ok = function (h, v) { return h.every(function (z) { return z[2](v); }); }, h, cand, A, B, yes, no, hit = function (v) { return h.filter(function (z) { return z[2](v); }).length; };
      NP.forEach(function (p, i) { NP.forEach(function (q, j) { if (j > i && p[3] !== q[3]) HY.push([p, q]); }); });
      do { h = pick(R, HY.filter(function (z) { return z.length > 1; })); A = shuf(R, all.filter(function (v) { return ok(h, v); })).slice(0, 3); B = shuf(R, all.filter(function (v) { return !ok(h, v); })).slice(0, 4);
        cand = HY.filter(function (z) { return A.every(function (v) { return ok(z, v); }) && !B.some(function (v) { return ok(z, v); }); }); o = all.filter(function (v) { return A.concat(B).indexOf(v) < 0; });
        yes = o.filter(function (v) { return cand.every(function (z) { return ok(z, v); }); }); no = shuf(R, o.filter(function (v) { return cand.every(function (z) { return !ok(z, v); }); })).sort(function (p, q) { return hit(q) - hit(p); });
      } while (!yes.length || no.length < 3 || A.length < 3 || B.filter(function (v) { return hit(v) === 1; }).length < 2);
      o = choice(R, [pick(R, yes)].concat(no.slice(0, 3)));
      return ch('secretn', '비밀 클럽에는 <b>두 가지가 모두 맞는 수</b>만 들어가요. 다음 가운데 <b>들어갈 수 있는 수</b>는?', o, ['들어간 수끼리 무엇이 똑같은지 찾아요. 짝수인가? 몇으로 나누어떨어지나? 30보다 큰가?', '못 들어간 수가 왜 못 들어갔는지 봐요. 하나는 맞는데 다른 하나가 어긋났을 거예요.', '비밀 하나를 알려 줄게요. 하나는 "' + h[0][1] + '"예요.'], '비밀은 <b>' + h[0][0] + ' ' + h[1][1] + '</b>! 둘 다 맞아야 해요.', { raw: { A: A, B: B }, vis: rows(['들어간 수: ' + A.join(' · '), '못 들어간 수: ' + B.join(' · ')]) });
    }
    x = R() < .5 ? [2, 3] : [2, 3, 5]; n = x.length > 2 ? 30 : pick(R, [18, 20, 24, 30, 36, 40]); if (x.length < 3) x = pick(R, [[2, 3], [2, 5], [3, 5], [3, 4]]);
    var ans = range(n).filter(function (v) { return x.some(function (k) { return (v + 1) % k === 0; }); }).length, q = x.map(function (k) { return Math.floor(n / k); }), e2 = Math.floor(n / (x[0] * x[1]));
    return ch('multi', '1부터 ' + n + '까지의 수 가운데 <b>' + x.join(', ') + ' 가운데 하나로라도 나누어떨어지는</b> 수는 몇 개일까요?', nums(R, ans, [sum(q), sum(q) - 1, ans - 2], '개'), ['따로따로 세면 겹치는 수를 여러 번 세게 돼요.', '따로 세면 ' + q.join('개, ') + '개예요. 겹치는 수는 무엇일까요?', x.length < 3 ? x[0] + gwaN(x[0]) + ' ' + x[1] + ' 둘 다로 나누어떨어지는 수는 ' + x[0] * x[1] + '씩 뛰어요. 모두 ' + e2 + '개를 빼요.' : '둘씩 겹친 수 5개, 3개, 2개를 빼고, 셋 다 되는 30을 다시 더해요.'],
      x.length < 3 ? q.join(' + ') + ' − ' + e2 + ' = <b>' + ans + '개</b>. 겹친 것은 한 번만 세요.' : '15 + 10 + 6 − 5 − 3 − 2 + 1 = <b>22개</b>. 빼고 나서 너무 뺀 것을 다시 더해요.', { raw: { x: x, n: n } });
  }
  function gwaN(n) { return H.nb(n) ? '과' : '와'; }

  /* =================== 2. 빠짐없이 세기 =================== */
  function made(p) {                                                     /* 만들 수 있는 것 모두: 번호 목록 */
    var o = [], n = p.pool[0].length;
    if (p.mode === 'prod') p.pool[0].forEach(function (_, i) { p.pool[1].forEach(function (_, j) { o.push([i, j]); }); });
    else if (p.mode === 'pair') range(n).forEach(function (i) { range(n).forEach(function (j) { if (j > i) o.push([i, j]); }); });
    else { var go = function (a) { if (a.length === p.k) return o.push(a); range(n).forEach(function (i) { if (a.indexOf(i) < 0) go(a.concat(i)); }); }; go([]); }
    return o;
  }
  function flag(n) { return '<svg class="lg-flag" viewBox="0 0 126 90" aria-hidden="true"><path d="M6 4v84" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/>' + range(n).map(function (i) { return '<rect x="' + (10 + i * 110 / n) + '" y="6" width="' + 110 / n + '" height="54" fill="#fffdf6" stroke="#3a3024" stroke-width="2"/><text x="' + (10 + (i + .5) * 110 / n) + '" y="40" font-size="20" text-anchor="middle" fill="#b09a74">?</text>'; }).join('') + '</svg>'; }
  function gCount(lv, T, R) {
    var p, n, m, a, b, d, l, f, ans;
    if (lv === 1) {
      var tops = shuf(R, [['빨간 옷', '👚'], ['파란 옷', '👕'], ['셔츠', '👔']]), low = shuf(R, [['바지', '👖'], ['치마', '👗'], ['모자', '🎩'], ['가방', '🎒']]), fd = R() < .5;
      if (fd) { tops = shuf(R, [['빵', '🍞'], ['피자', '🍕'], ['국수', '🍜']]); low = shuf(R, [['우유', '🍼'], ['차', '🍵'], ['포도', '🍇'], ['사과', '🍎']]); }
      m = R() < .5 ? [2, 3] : R() < .5 ? [2, 4] : [3, 2]; p = { mode: 'prod', pool: [tops.slice(0, m[0]), low.slice(0, m[1])], k: 2 };
      return mk(p, { kind: 'all', sub: 'prod', total: m[0] * m[1], q: '윗줄에서 하나, 아랫줄에서 하나를 골라 짝을 지어요. <b>서로 다른 짝을 빠짐없이 모두</b> 만들어요!', hints: ['아무렇게나 만들면 빠뜨리기 쉬워요. 하나를 정해 두고 나머지를 차례로 바꿔 봐요.', eul(p.pool[0][0][0]) + ' 잡아 두고 아랫줄을 처음부터 끝까지 짝지어요. 그다음 ' + ida(p.pool[0][1][0]), '윗줄 하나마다 짝이 ' + m[1] + '개씩 나와요. 윗줄은 ' + m[0] + '개예요.'], exp: '윗줄 하나마다 ' + m[1] + '개씩, 모두 ' + m[0] + ' × ' + m[1] + ' = <b>' + m[0] * m[1] + '개</b>예요.' });
    }
    if (lv === 2) {
      d = shuf(R, range(9).map(function (x) { return x + 1; })).slice(0, 3).sort(); f = R() < .5 ? 2 : 3; p = { mode: 'perm', pool: [d.map(function (x) { return [String(x), '']; })], k: f };
      return mk(p, { kind: 'all', sub: 'perm', total: 6, q: '수 카드 ' + d.join(', ') + '가 한 장씩 있어요. '.replace('가 한', (H.nb(d[2]) ? '이' : '가') + ' 한') + (f > 2 ? '모두 써서 ' : '두 장을 골라 ') + '<b>만들 수 있는 ' + (f > 2 ? '세' : '두') + ' 자리 수를 모두</b> 만들어요!', hints: ['맨 앞자리부터 하나로 정해 두고 나머지를 바꿔요.', '맨 앞이 ' + d[0] + '인 수를 모두 만들고, 그다음 맨 앞이 ' + d[1] + '인 수를 만들어요.', '맨 앞이 될 수 있는 수는 3개, 그때마다 2개씩 나와요.'], exp: '맨 앞자리 3가지, 그다음 자리는 남은 2가지' + (f > 2 ? ', 마지막은 1가지' : '') + '. 모두 <b>6개</b>예요.' });
    }
    if (lv === 3) {
      n = R() < .6 ? 4 : 5; a = n === 4 ? shuf(R, WHO) : shuf(R, T.items).concat([['별', '🌟']]); p = { mode: 'pair', pool: [a], k: 2 };
      return mk(p, { kind: 'all', sub: 'pair', total: n * (n - 1) / 2, q: (n === 4 ? '넷 가운데 <b>두 명</b>이 짝이 되어 시소를 타요.' : '다섯 가지 가운데 <b>두 가지</b>를 골라 가방에 넣어요.') + ' 짝을 <b>빠짐없이 모두</b> 만들어요. <b>순서만 바꾼 것은 같은 짝</b>이에요!', hints: [gwa(a[0][0]) + ' ' + a[1][0] + ', ' + gwa(a[1][0]) + ' ' + eun(a[0][0]) + ' 같은 짝이에요.', '먼저 ' + iga(a[0][0]) + ' 들어간 짝을 모두 만들어요. 그다음에는 ' + eul(a[0][0]) + ' 빼고 생각해요.', '첫 번째는 ' + (n - 1) + '개, 그다음은 ' + (n - 2) + '개, … 하나씩 줄어들어요.'], exp: range(n - 1).map(function (x) { return n - 1 - x; }).join(' + ') + ' = <b>' + n * (n - 1) / 2 + '개</b>. 이미 만든 짝은 다시 세지 않아요.' });
    }
    if (lv === 4) {
      if (R() < .4) { n = pick(R, [3, 4, 5]); ans = [6, 24, 120][n - 3]; return ch('queue', '친구 <b>' + n + '명</b>이 한 줄로 서는 방법은 모두 몇 가지일까요?', nums(R, ans, [n * n, n * (n - 1), ans / 2].filter(function (x) { return x !== ans; }), '가지'), ['맨 앞에 설 수 있는 친구는 몇 명일까요?', '맨 앞이 정해지면 둘째 자리에는 ' + (n - 1) + '명 가운데 하나가 서요.', range(n).map(function (x) { return n - x; }).join(' × ') + eulN(1) + ' 곱해 봐요.'], '자리마다 남은 사람이 하나씩 줄어요. ' + range(n).map(function (x) { return n - x; }).join(' × ') + ' = <b>' + ans + '가지</b>', { raw: n }); }
      n = ri(R, 2, 4); m = ri(R, 3, 4); ans = m; range(n - 1).forEach(function () { ans *= m - 1; });
      return ch('flag', '깃발의 ' + n + '칸을 <b>색 ' + m + '가지</b>로 칠해요. <b>바로 옆 칸끼리는 다른 색</b>이어야 해요. 모두 몇 가지일까요?', nums(R, ans, [Math.pow(m, n), m * n, m * (m - 1) * Math.max(1, m - 2)], '가지'), ['왼쪽 칸부터 하나씩 칠해 봐요. 첫 칸은 몇 가지 색을 쓸 수 있나요?', '다음 칸은 바로 앞 칸의 색만 빼고 모두 쓸 수 있어요. ' + (m - 1) + '가지예요.', '첫 칸 ' + m + '가지에, 다음 칸마다 ' + (m - 1) + '가지씩 곱해요.'], [m].concat(range(n - 1).map(function () { return m - 1; })).join(' × ') + ' = <b>' + ans + '가지</b>. 앞 칸이 무슨 색이든 다음 칸은 늘 ' + (m - 1) + '가지예요.', { raw: [n, m], vis: flag(n) });
    }
    if (lv === 5) {
      d = shuf(R, range(9).map(function (x) { return x + 1; })); var z = R() < .5; f = z ? 0 : 1;
      if (z) { n = pick(R, [3, 4]); d = [0].concat(d.slice(0, n - 1).sort()); m = pick(R, n > 3 ? [2, 3] : [2]); } else { n = 4; m = 2; var d9 = d; do d = shuf(R, d9).slice(0, 4).sort(); while (d.filter(function (x) { return x % 2 === 0; }).length % 4 === 0); }
      l = made({ mode: 'perm', pool: [d], k: m }).map(function (x) { return x.map(function (i) { return d[i]; }); }); var tot = l.length; l = l.filter(function (x) { return x[0] !== 0 && (!f || x[m - 1] % 2 === 0); }); ans = l.length; var ev = d.filter(function (x) { return x % 2 === 0; }).length;
      return ch('digit', '수 카드 <b>' + d.join(', ') + '</b> 가운데 ' + (m > 2 ? '세' : '두') + ' 장을 골라 <b>' + (m > 2 ? '세' : '두') + ' 자리 ' + (f ? '짝수' : '수') + '</b>를 만들어요. 모두 몇 개일까요?', nums(R, ans, [tot, tot - ans, ans + d.length - 1], '개'), ['까다로운 자리가 있어요. 그 자리부터 정해요.', f ? '짝수가 되려면 끝자리에 짝수가 와야 해요. 짝수 카드는 ' + ev + '장이에요.' : '0은 맨 앞에 올 수 없어요. 맨 앞에는 몇 가지가 올 수 있나요?', f ? '끝자리 ' + ev + '가지, 그때마다 앞자리는 남은 3가지예요.' : '맨 앞 ' + (d.length - 1) + '가지, 다음 자리는 0을 넣어 남은 ' + (d.length - 1) + '가지' + (m > 2 ? ', 마지막은 ' + (d.length - 2) + '가지' : '') + '예요.'],
        '까다로운 자리부터: ' + (f ? ev + ' × 3' : (d.length - 1) + ' × ' + (d.length - 1) + (m > 2 ? ' × ' + (d.length - 2) : '')) + ' = <b>' + ans + '개</b>', { raw: { d: d, m: m, even: f } });
    }
    var w = ri(R, 2, 4), h = ri(R, 2, 3), bl, c; do bl = R() < .55 ? null : [ri(R, 0, w), ri(R, 0, h)]; while (bl && (bl[0] + bl[1] < 1 || bl[0] + bl[1] > w + h - 1)); c = ways(w, h, bl); ans = c[h][w];
    return ch('grid', '집에서 학교까지 <b>오른쪽과 위로만</b> 갈 수 있어요.' + (bl ? ' <b>✕ 표시된 곳은 못 지나가요.</b>' : '') + ' 가는 길은 모두 몇 가지일까요?', nums(R, ans, [bl ? ways(w, h, null)[h][w] : w * h, w + h, (w + 1) * (h + 1)], '가지'), ['네거리마다 "여기까지 오는 길이 몇 가지인지" 적어 봐요.', '어떤 네거리에 오려면 왼쪽에서 오거나 아래에서 와야 해요. 두 수를 더하면 돼요.' + (bl ? ' ✕에는 0을 적어요.' : ''), '학교 바로 왼쪽까지는 ' + c[h][w - 1] + '가지, 바로 아래까지는 ' + c[h - 1][w] + '가지예요.'], '왼쪽에서 온 길과 아래에서 온 길을 더해 가요. 마지막은 ' + c[h][w - 1] + ' + ' + c[h - 1][w] + ' = <b>' + ans + '가지</b>', { raw: { w: w, h: h, bl: bl }, vis: streets(w, h, bl) });
  }
  function ways(w, h, b) { var c = [], x, y; for (y = 0; y <= h; y++) { c[y] = []; for (x = 0; x <= w; x++) c[y][x] = b && b[0] === x && b[1] === y ? 0 : x + y ? (x ? c[y][x - 1] : 0) + (y ? c[y - 1][x] : 0) : 1; } return c; }
  function streets(w, h, b) {
    var s = '', i, X = function (x) { return 26 + x * 50; }, Y = function (y) { return 26 + (h - y) * 50; };
    for (i = 0; i <= w; i++) s += '<path d="M' + X(i) + ' ' + Y(0) + 'V' + Y(h) + '"/>'; for (i = 0; i <= h; i++) s += '<path d="M' + X(0) + ' ' + Y(i) + 'H' + X(w) + '"/>';
    return '<svg class="lg-map" style="width:' + (w * 62 + 64) + 'px" viewBox="0 0 ' + (w * 50 + 52) + ' ' + (h * 50 + 52) + '" aria-hidden="true"><g stroke="#c99658" stroke-width="7" stroke-linecap="round">' + s + '</g>' + (b ? '<circle cx="' + X(b[0]) + '" cy="' + Y(b[1]) + '" r="13" fill="#fff" stroke="#c0453b" stroke-width="3"/><path d="M' + (X(b[0]) - 6) + ' ' + (Y(b[1]) - 6) + 'l12 12m0-12l-12 12" stroke="#c0453b" stroke-width="4"/>' : '') + '<g font-size="30" text-anchor="middle"><text x="' + X(0) + '" y="' + (Y(0) + 11) + '">🏠</text><text x="' + X(w) + '" y="' + (Y(h) + 11) + '">🏫</text></g></svg>';
  }
  function aCount(lv, R) {
    var a, b, c, n, m, ans, l, k, w;
    if (lv === 1) { a = ri(R, 2, 5); b = ri(R, 2, 5); w = pick(R, [['떡', '가지', '음료수', '가지', '하나씩 고르는'], ['모자', '개', '목도리', '개', '하나씩 골라 꾸미는'], ['앞문', '개', '뒷문', '개', '앞문으로 들어가 뒷문으로 나가는']]); return ch('menu', iga(w[0]) + ' <b>' + a + w[1] + '</b>, ' + iga(w[2]) + ' <b>' + b + w[3] + '</b> 있어요. ' + w[4] + ' 방법은 모두 몇 가지일까요?', nums(R, a * b, [a + b, a * b + a, 2 * (a + b)], '가지'), [w[0] + ' 하나를 잡아 두고 ' + eul(w[2]) + ' 차례로 바꿔 봐요.', '첫 번째 ' + w[0] + '에 짝이 ' + b + '가지 나와요. 두 번째도 그럴까요?', b + '가지씩 ' + a + '번이에요.'], w[0] + ' 하나마다 ' + b + '가지씩. ' + a + ' × ' + b + ' = <b>' + a * b + '가지</b>', { raw: [a, b] }); }
    if (lv === 2) { n = ri(R, 3, 7); k = R() < .5; return ch('medal', k ? '<b>' + n + '명</b>이 달리기를 해요. <b>1등과 2등</b>이 정해지는 방법은 모두 몇 가지일까요?' : '색종이가 <b>' + n + '가지 색</b> 있어요. 서로 다른 두 장을 골라 한 장은 <b>몸통</b>, 한 장은 <b>지붕</b>으로 써요. 모두 몇 가지일까요?', nums(R, n * (n - 1), [n * n, n * (n - 1) / 2, n + n - 1], '가지'), [(k ? '1등이' : '몸통이') + ' 될 수 있는 것은 몇 가지인가요?', (k ? '1등이' : '몸통이') + ' 정해지면 남은 것은 ' + (n - 1) + '가지예요.', n + '가지마다 ' + (n - 1) + '가지씩 있어요.'], '첫 자리 ' + n + '가지, 다음 자리는 남은 ' + (n - 1) + '가지. ' + n + ' × ' + (n - 1) + ' = <b>' + n * (n - 1) + '가지</b>', { raw: n }); }
    if (lv === 3) {
      n = ri(R, 4, 7); ans = n * (n - 1) / 2; var pt = range(n).map(function (i) { var t = i * 2 * Math.PI / n - Math.PI / 2; return [(70 + 54 * Math.cos(t)).toFixed(1), (70 + 54 * Math.sin(t)).toFixed(1)]; });
      return ch('lines', '점 <b>' + n + '개</b>가 있어요. 두 점씩 <b>모두 곧은 선으로 이으면</b> 선은 몇 개일까요?', nums(R, ans, [n * (n - 1), n, n * n], '개'), ['점 하나에서 나가는 선을 먼저 모두 세어요.', '첫 점에서 ' + (n - 1) + '개, 둘째 점에서는 이미 그은 선을 빼고 ' + (n - 2) + '개예요.', range(n - 1).map(function (x) { return n - 1 - x; }).join(' + ') + ', 얼마일까요?'], range(n - 1).map(function (x) { return n - 1 - x; }).join(' + ') + ' = <b>' + ans + '개</b>. 가에서 나로 그은 선과 나에서 가로 그은 선은 같은 선이에요.', { raw: n, vis: '<svg class="lg-map" style="width:170px" viewBox="0 0 140 140" aria-hidden="true">' + '<path d="M' + pt[0].join(' ') + 'L' + pt[1].join(' ') + 'M' + pt[0].join(' ') + 'L' + pt[2].join(' ') + '" stroke="#e0a860" stroke-width="3"/>' + pt.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="#d9722a"/>'; }).join('') + '</svg>' });
    }
    if (lv === 4) {
      if (R() < .5) { n = ri(R, 3, 6); ans = Math.pow(2, n); return ch('bulb', '전구 <b>' + n + '개</b>를 켜거나 꺼서 신호를 보내요. <b>서로 다른 신호</b>는 모두 몇 가지일까요? (모두 끈 것도 신호예요.)', nums(R, ans, [2 * n, n * n, ans - 1], '가지'), ['전구 1개로는 켬 · 끔 2가지예요. 전구가 2개면 몇 가지일까요?', '전구가 하나 늘 때마다 신호는 2배가 돼요.', range(n).map(function () { return 2; }).join(' × ') + eulN(2) + ' 곱해 봐요.'], '전구마다 2가지씩. ' + range(n).map(function () { return 2; }).join(' × ') + ' = <b>' + ans + '가지</b>', { raw: n, vis: '<div class="lg-seq big">' + range(n).map(function () { return '<span>💡</span>'; }).join('') + '</div>' }); }
      a = ri(R, 2, 4); b = ri(R, 2, 4); c = ri(R, 2, 3); return ch('roads', '집에서 공원까지 길이 <b>' + a + '개</b>, 공원에서 강까지 <b>' + b + '개</b>, 강에서 산까지 <b>' + c + '개</b> 있어요. 집에서 산까지 가는 방법은 모두 몇 가지일까요?', nums(R, a * b * c, [a + b + c, a * b + c, a * b], '가지'), ['집에서 강까지만 먼저 생각해요.', '강까지는 ' + a + ' × ' + b + ' = ' + a * b + '가지예요.', '그때마다 산으로 가는 길이 ' + c + '개씩 있어요.'], a + ' × ' + b + ' × ' + c + ' = <b>' + a * b * c + '가지</b>. 이어서 하는 일은 <b>곱해요</b>.', { raw: [a, b, c] });
    }
    if (lv === 5) {
      n = R() < .5 ? 4 : 3; k = ri(R, 0, 2); var W = WHO.slice(0, n), P = perms(n).filter(function (p) { var i = p.indexOf(0), j = p.indexOf(1); return k === 0 ? Math.abs(i - j) === 1 : k === 1 ? i !== 0 : i === 0 || i === n - 1; }); ans = P.length; var all = n > 3 ? 24 : 6, rest = n > 3 ? 6 : 2;
      return ch('seat', W.map(function (x) { return x[0]; }).join(', ') + ' ' + (n > 3 ? '넷' : '셋') + '이 한 줄로 서서 사진을 찍어요. <b>' + ['토토와 뭉치는 꼭 옆에 서요.', '토토는 맨 앞에 서지 않아요.', '토토는 꼭 맨 앞이나 맨 뒤에 서요.'][k] + '</b> 모두 몇 가지일까요?', nums(R, ans, [all, all - ans, [ans / 2, rest, rest][k]], '가지'), ['조건이 있는 친구부터 자리를 정해요.', ['토토와 뭉치를 끈으로 묶어 한 사람처럼 생각해요.', '토토가 설 수 있는 자리는 ' + (n - 1) + '군데예요.', '토토가 설 수 있는 자리는 2군데예요.'][k], ['묶은 것까지 ' + (n - 1) + '명이 서는 방법에, 둘이 자리를 바꾸는 2가지를 곱해요.', '그때마다 나머지가 서는 방법은 ' + rest + '가지예요.', '그때마다 나머지가 서는 방법은 ' + rest + '가지예요.'][k]],
        (k ? (k === 1 ? n - 1 : 2) + ' × ' + rest : rest + ' × 2') + ' = <b>' + ans + '가지</b>. 까다로운 것부터 정하면 쉬워져요.', { raw: { n: n, k: k } });
    }
    k = R() < .5; n = ri(R, 4, 8); var F = [1, 1]; while (F.length <= n) F.push(F[F.length - 1] + F[F.length - 2]); ans = F[n];
    return ch(k ? 'stairs' : 'tile', k ? '계단이 <b>' + n + '칸</b>이에요. 한 번에 <b>1칸이나 2칸</b>씩 올라요. 오르는 방법은 모두 몇 가지일까요?' : '세로 2칸, 가로 <b>' + n + '칸</b>인 바닥을 <b>2칸짜리 타일</b>로 빈틈없이 덮어요. 타일은 세워도 눕혀도 돼요. 모두 몇 가지일까요?', nums(R, ans, [n, F[n - 1] + n, n * 2], '가지'),
      ['작은 것부터 세어 봐요. ' + (k ? '1칸이면 1가지, 2칸이면 2가지예요.' : '가로 1칸이면 1가지, 2칸이면 2가지예요.'), '마지막을 둘로 나눠요. ' + (k ? '마지막에 1칸을 오르거나 2칸을 올라요.' : '마지막에 타일 하나를 세우거나, 둘을 눕혀요.') + ' 그래서 앞의 두 수를 더하면 돼요.', F.slice(1, n).join(', ') + '. 다음은 얼마일까요?'], '앞의 두 가지를 더해 가요. ' + F.slice(1, n + 1).join(' → ') + '. 그래서 <b>' + ans + '가지</b>', { raw: n, vis: k ? '' : '<svg class="lg-map" style="width:' + n * 34 + 'px" viewBox="-2 -2 ' + (n * 20 + 4) + ' 44" aria-hidden="true">' + range(n * 2).map(function (i) { return '<rect x="' + Math.floor(i / 2) * 20 + '" y="' + i % 2 * 20 + '" width="20" height="20" fill="#fffdf6" stroke="#c99658"/>'; }).join('') + '<rect x="0" y="0" width="20" height="40" fill="#7ec4e8" stroke="#3a3024" stroke-width="2"/><path d="M20 0h40v20h-40zM20 20h40v20h-40z" fill="#ffe08a" stroke="#3a3024" stroke-width="2"/></svg>' });
  }

  /* =================== 3. 저울과 같음 =================== */
  function scale(L, R, t) { return '<div class="lg-scale' + (t ? t > 0 ? ' dl' : ' dr' : '') + '"><div class="lg-pans"><div>' + L + '</div><div>' + R + '</div></div><div class="lg-beam"></div><div class="lg-foot"></div></div>'; }
  function em(e, n) { return range(n).map(function () { return '<i>' + e + '</i>'; }).join(''); }
  function wt(n) { return '<b class="lg-wt">' + n + '</b>'; }
  var FT = [['사과', '🍎'], ['바나나', '🍌'], ['포도', '🍇'], ['딸기', '🍓'], ['수박', '🍉'], ['체리', '🍒']];
  function gBal(lv, T, R) {
    var F = shuf(R, FT), a, b, c, x, y, z, n, m, ans, o;
    if (lv === 1) {
      x = ri(R, 2, 9); if (R() < .5) { n = ri(R, 2, 4); return ch('eq1', '저울이 <b>똑바로</b> 섰어요. ' + F[0][0] + ' <b>하나</b>의 무게는 얼마일까요?', nums(R, x, [n * x, n * x - n, x + n]), ['똑바로 섰으면 양쪽 무게가 똑같아요.', F[0][0] + ' ' + n + '개가 모두 ' + n * x + idaN(n * x), n * x + eulN(n * x) + ' ' + n + '개로 똑같이 나누어요.'], '양쪽이 같으니까 ' + n * x + ' ÷ ' + n + ' = <b>' + x + '</b>', { raw: [n, 0, n * x], vis: scale(em(F[0][1], n), wt(n * x)) }); }
      b = ri(R, 2, 9); return ch('eq1', '저울이 <b>똑바로</b> 섰어요. ' + F[0][0] + ' <b>하나</b>의 무게는 얼마일까요?', nums(R, x, [x + b, x + 2 * b, b]), ['똑바로 섰으면 양쪽 무게가 똑같아요.', '양쪽에서 똑같은 무게를 빼도 저울은 그대로 똑바로예요.', '양쪽에서 ' + b + eulN(b) + ' 빼 봐요.'], '양쪽에서 ' + b + eulN(b) + ' 빼면 ' + (x + b) + ' − ' + b + ' = <b>' + x + '</b>', { raw: [1, b, x + b], vis: scale(em(F[0][1], 1) + wt(b), wt(x + b)) });
    }
    if (lv === 2) {
      a = ri(R, 2, 3); b = ri(R, 2, 4); c = ri(R, 0, 2); ans = a * b + c;
      return ch('subst', '두 저울이 모두 똑바로 섰어요. ' + F[0][0] + ' <b>하나</b>는 ' + F[2][0] + ' <b>몇 개</b>와 무게가 같을까요?', nums(R, ans, [a + b + c, a * b + 2 * c + 1, a + c, b + a], '개'), ['같은 무게끼리는 서로 바꿔 놓아도 돼요.', '첫 저울의 ' + F[1][0] + ' 하나하나를 ' + F[2][0] + ' ' + b + '개로 바꿔 놓아요.', F[1][0] + ' ' + a + '개는 ' + F[2][0] + ' ' + a * b + '개와 같아요.' + (c ? ' 남은 ' + F[2][0] + ' ' + c + '개도 잊지 말아요.' : '')], F[1][0] + ' 자리에 ' + F[2][0] + ' ' + b + '개씩 바꿔 놓으면 ' + a + ' × ' + b + (c ? ' + ' + c : '') + ' = <b>' + ans + '개</b>', { raw: { a: a, b: b, c: c }, vis: scale(em(F[0][1], 1), em(F[1][1], a) + em(F[2][1], c)) + scale(em(F[1][1], 1), em(F[2][1], b)) });
    }
    if (lv < 5) {
      do { x = ri(R, 2, 6); a = ri(R, 2, 4); c = lv === 4 ? ri(R, 1, a - 1) : 0; b = ri(R, 1, 5); n = (a - c) * x + b; } while (n > 14 || (lv === 4 && a + c > 5));
      var L = [a, b], Q = [c, n]; if (R() < .5) { o = L; L = Q; Q = o; } o = nums(R, x, [n, n - b, x + b]);
      return { kind: 'scale', sub: 'scale' + lv, L: L, R: Q, c: o.c, a: o.a, raw: { L: L, R: Q }, q: '저울이 똑바로 섰어요. 🎁 안에는 구슬이 똑같이 들어 있어요. <b>🎁 하나에는 구슬이 몇 개</b> 들었을까요?', note: '저울 위의 것을 누르면 하나 빼요. 한쪽만 빼면 기울어요!',
        hints: ['양쪽에서 똑같이 빼면 저울은 그대로 똑바로예요.', '양쪽에서 구슬을 ' + b + '개씩' + (c ? ', 🎁를 ' + c + '개씩' : '') + ' 빼 봐요.', '그러면 🎁 ' + (a - c) + '개와 구슬 ' + (n - b) + '개가 남아요.' + (a - c > 1 ? ' 똑같이 나누면?' : '')],
        exp: '양쪽에서 구슬 ' + b + '개' + (c ? '와 🎁 ' + c + '개' : '') + '를 빼면 🎁 ' + (a - c) + '개 = 구슬 ' + (n - b) + '개. 그래서 🎁 하나는 <b>' + x + '개</b>!' };
    }
    if (lv === 5) {
      x = ri(R, 3, 15); do y = ri(R, 2, 12); while (x === y); if (R() < .5) { if (x < y) { z = x; x = y; y = z; } return ch('sumdiff', F[0][0] + ' 하나의 무게는 얼마일까요?', nums(R, x, [y, x + y, x - y, (x + y) - (x - y)]), ['두 저울을 함께 써야 해요. ' + eun(F[0][0]) + ' ' + F[1][0] + '보다 ' + (x - y) + '만큼 무거워요.', F[0][0] + ' 자리에 "' + F[1][0] + ' 하나와 ' + (x - y) + '"' + eulN(x - y) + ' 바꿔 놓아 봐요.', F[1][0] + ' 2개는 ' + (x + y) + ' − ' + (x - y) + ' = ' + 2 * y + idaN(2 * y) + ' 그러면 ' + eun(F[1][0]) + ' ' + y + idaN(y)], F[1][0] + ' 2개 = ' + 2 * y + ', ' + F[1][0] + ' = ' + y + '. 그래서 ' + F[0][0] + ' = ' + y + ' + ' + (x - y) + ' = <b>' + x + '</b>', { raw: { t: 0, s: x + y, d: x - y }, vis: scale(em(F[0][1], 1) + em(F[1][1], 1), wt(x + y)) + scale(em(F[0][1], 1), em(F[1][1], 1) + wt(x - y)) }); }
      n = ri(R, 2, 3); a = n * x + y; b = x + y; return ch('sumdiff', F[0][0] + ' 하나의 무게는 얼마일까요?', nums(R, x, [y, a - b, b]), ['두 저울을 견주어 봐요. 무엇이 더 올라갔나요?', '위 저울에는 ' + iga(F[0][0]) + ' ' + (n - 1) + '개 더 있고, 무게는 ' + a + ' − ' + b + ' = ' + (a - b) + '만큼 더 무거워요.', F[0][0] + ' ' + (n - 1) + '개가 ' + (a - b) + idaN(a - b)], '위에서 아래를 빼면 ' + F[0][0] + ' ' + (n - 1) + '개 = ' + (a - b) + '. 그래서 <b>' + x + '</b>!', { raw: { t: 1, n: n, a: a, b: b }, vis: scale(em(F[0][1], n) + em(F[1][1], 1), wt(a)) + scale(em(F[0][1], 1) + em(F[1][1], 1), wt(b)) });
    }
    x = ri(R, 2, 12); y = ri(R, 2, 12); z = ri(R, 2, 12); m = R() < .4; a = x + y; b = y + z; c = z + x; var s = x + y + z;
    return ch('tri', m ? '셋을 <b>하나씩 모두</b> 올리면 무게는 얼마일까요?' : F[0][0] + ' <b>하나</b>의 무게는 얼마일까요?', nums(R, m ? s : x, m ? [2 * s, a + z + 1, a + b - c] : [y, z, s]), ['하나씩 알려고 하지 말고, 세 저울을 모두 더해 봐요.', '모두 더하면 셋이 두 개씩 있고 무게는 ' + a + ' + ' + b + ' + ' + c + ' = ' + 2 * s + idaN(2 * s), '그래서 하나씩 모두 더하면 ' + s + idaN(s) + (m ? '' : ' 여기서 ' + F[1][0] + ' 하나와 ' + F[2][0] + ' 하나를 빼요.')],
      '모두 더하면 2개씩이라 ' + 2 * s + ', 반은 ' + s + '. ' + (m ? '그래서 <b>' + s + '</b>!' : s + ' − ' + b + ' = <b>' + x + '</b>'), { raw: { a: a, b: b, c: c, m: m ? 1 : 0 }, vis: [[0, 1, a], [1, 2, b], [2, 0, c]].map(function (k) { return scale(em(F[k[0]][1], 1) + em(F[k[1]][1], 1), wt(k[2])); }).join('') });
  }
  function aBal(lv, R) {
    var a, b, c, x, y, n, m, ans, F = shuf(R, FT);
    if (lv === 1) { do { a = ri(R, 3, 15); b = ri(R, 2, 9); c = ri(R, 2, 12); } while (a + b - c < 1 || c === a || c === b); x = a + b - c; return ch('eqnum', '양쪽이 <b>똑같아지도록</b> □에 들어갈 수는?', nums(R, x, [a + b, a + b + c, Math.abs(b - c) + a]), ['= 는 "답을 쓰세요"가 아니라 "양쪽이 똑같아요"라는 뜻이에요.', '왼쪽은 ' + a + ' + ' + b + ' = ' + (a + b) + idaN(a + b) + ' 오른쪽도 그렇게 되어야 해요.', '□에 ' + c + eulN(c) + ' 더해서 ' + (a + b) + (H.nb(a + b) ? '이' : '가') + ' 되는 수를 찾아요.'], '양쪽 모두 ' + (a + b) + '. ' + (a + b) + ' − ' + c + ' = <b>' + x + '</b>', { raw: [a, b, c], vis: '<div class="lg-rows"><p>' + a + ' + ' + b + ' = □ + ' + c + '</p></div>' }); }
    if (lv === 2) { a = ri(R, 2, 5); b = ri(R, 2, 4); n = ri(R, 1, 3); return ch('trade', '장터에서는 물건을 바꿔요. 팽이 <b>1개</b>는 구슬 <b>' + a + '개</b>, 구슬 <b>1개</b>는 딱지 <b>' + b + '장</b>과 바꿀 수 있어요. 팽이 <b>' + n + '개</b>는 딱지 몇 장과 바꿀까요?', nums(R, n * a * b, [n * (a + b), a * b + n, n * a, n * a * b + b], '장'), ['팽이를 먼저 구슬로 바꿔요.', '팽이 ' + n + '개는 구슬 ' + n * a + '개예요.', '구슬 하나마다 딱지 ' + b + '장이에요.'], '팽이 ' + n + '개 = 구슬 ' + n * a + '개 = 딱지 ' + n * a + ' × ' + b + ' = <b>' + n * a * b + '장</b>', { raw: [a, b, n] }); }
    if (lv === 3) { a = ri(R, 2, 5); x = ri(R, 2, 9); b = ri(R, 2, 9); c = a * x + b; return ch('think', '"내가 생각한 수에 <b>' + a + eulN(a) + ' 곱하고 ' + b + eulN(b) + ' 더하면 ' + c + '</b>' + (H.nb(c) ? '이' : '가') + ' 돼!" 생각한 수는 얼마일까요?', nums(R, x, [c - b, x + b, x + 1]), ['마지막에 한 일부터 거꾸로 되돌려요.', '더하기 ' + b + eulN(b) + ' 되돌리면 ' + c + ' − ' + b + ' = ' + (c - b) + idaN(c - b), '곱하기를 되돌리려면 나누어요. ' + (c - b) + ' ÷ ' + a + ', 얼마일까요?'], '거꾸로 ' + c + ' − ' + b + ' = ' + (c - b) + ', ' + (c - b) + ' ÷ ' + a + ' = <b>' + x + '</b>', { raw: [a, b, c] }); }
    if (lv === 4) { do { a = ri(R, 2, 7); b = ri(R, 1, 5); n = ri(R, 3, 9); x = ri(R, 2, 15); y = x + (a - b) * n; } while (a <= b); return ch('save', '토토는 구슬이 <b>' + x + '개</b> 있고 날마다 <b>' + a + '개씩</b> 모아요. 뭉치는 <b>' + y + '개</b> 있고 날마다 <b>' + b + '개씩</b> 모아요. 며칠 뒤에 <b>둘이 똑같아질까요</b>?', nums(R, n, [y - x, n + 2, a + b], '일'), ['둘이 똑같이 모은 것은 양쪽에서 빼도 돼요. 차이만 봐요.', '처음 차이는 ' + (y - x) + '개예요. 하루에 차이가 ' + (a - b) + '개씩 줄어요.', (y - x) + ' ÷ ' + (a - b) + ', 얼마일까요?'], '차이 ' + (y - x) + '개가 하루에 ' + (a - b) + '개씩 줄어요. ' + (y - x) + ' ÷ ' + (a - b) + ' = <b>' + n + '일</b>', { raw: [x, a, y, b] }); }
    if (lv === 5) { x = ri(R, 2, 9); do y = ri(R, 2, 9); while (x === y); return ch('legs', '닭과 토끼가 모두 <b>' + (x + y) + '마리</b>, 다리는 모두 <b>' + (2 * x + 4 * y) + '개</b>예요. <b>토끼</b>는 몇 마리일까요?', nums(R, y, [x, x + y, (2 * x + 4 * y) / 2], '마리'), ['모두 닭이라고 생각해 봐요. 다리는 몇 개일까요?', '모두 닭이면 다리는 ' + 2 * (x + y) + '개예요. 진짜는 ' + 2 * y + '개가 더 많아요.', '닭 하나를 토끼로 바꾸면 다리가 2개 늘어요. 몇 마리를 바꿔야 할까요?'], '모두 닭이면 ' + 2 * (x + y) + '개. 모자란 ' + 2 * y + '개를 2개씩 나누면 토끼는 <b>' + y + '마리</b>', { raw: [x + y, 2 * x + 4 * y] }); }
    var v, g, r, k; do { v = [ri(R, 2, 9), ri(R, 2, 9), ri(R, 2, 9)]; g = range(3).map(function () { return range(3).map(function () { return ri(R, 0, 2); }); }); r = g.map(function (w) { return sum(w.map(function (i) { return v[i]; })); }); c = range(3).map(function (i) { return sum(g.map(function (w) { return v[w[i]]; })); }); }
    while (range(3).some(function (i) { return !g.some(function (w) { return w.indexOf(i) >= 0; }); }) || v[0] === v[1] || v[1] === v[2] || v[0] === v[2] || c[2] === c[0] || c[2] === c[1]);
    ans = c[2]; k = sum(r);
    return ch('gridsum', '같은 과일은 같은 수예요. 오른쪽은 <b>가로줄의 합</b>, 아래는 <b>세로줄의 합</b>이에요. 물음표는 얼마일까요?', nums(R, ans, [r[2], k - c[0], ans + v[0]].filter(function (q) { return q < k; })), ['과일 하나하나의 수를 몰라도 풀 수 있어요!', '가로줄 합을 모두 더하면 아홉 칸을 한 번씩 모두 더한 거예요. 세로줄 합을 모두 더해도 그래요.', '가로줄은 모두 ' + k + '. 세로줄 두 개는 ' + (c[0] + c[1]) + idaN(c[0] + c[1]) + ' 남은 것은?'], '아홉 칸의 합은 어느 쪽으로 더해도 ' + k + '. ' + k + ' − ' + c[0] + ' − ' + c[1] + ' = <b>' + ans + '</b>',
      { raw: { r: r, c: c.slice(0, 2), g: g, v: v }, vis: '<table class="lg-tb">' + g.map(function (w, i) { return '<tr>' + w.map(function (q) { return '<td>' + F[q][1] + '</td>'; }).join('') + '<th>' + r[i] + '</th></tr>'; }).join('') + '<tr><th>' + c[0] + '</th><th>' + c[1] + '</th><th class="q">?</th><th></th></tr></table>' });
  }

  /* =================== 4. 만약 ~라면 =================== */
  /* 수의 성질: [앞말, 뒷말, '~인 것', '~되려면', 셈] */
  var PR = [['짝수이면', '짝수예요', '짝수인 것', '짝수가 되려면', function (n) { return n % 2 === 0; }], ['홀수이면', '홀수예요', '홀수인 것', '홀수가 되려면', function (n) { return n % 2 === 1; }]].concat([3, 4, 5, 6, 10, 12].map(function (k) { var w = k + euroN(k) + ' 나누어떨어'; return [w + '지면', w + '져요', w + '지는 것', w + '지려면', function (n) { return n % k === 0; }]; }), [
    ['끝자리가 0이면', '끝자리가 0이에요', '끝자리가 0인 것', '끝자리가 0이 되려면', function (n) { return n % 10 === 0; }], ['끝자리가 5이면', '끝자리가 5예요', '끝자리가 5인 것', '끝자리가 5가 되려면', function (n) { return n % 10 === 5; }],
    ['10보다 크면', '10보다 커요', '10보다 큰 것', '10보다 크려면', function (n) { return n > 10; }], ['20보다 크면', '20보다 커요', '20보다 큰 것', '20보다 크려면', function (n) { return n > 20; }], ['10보다 작으면', '10보다 작아요', '10보다 작은 것', '10보다 작으려면', function (n) { return n < 10; }],
    ['한 자리 수이면', '한 자리 수예요', '한 자리 수인 것', '한 자리 수가 되려면', function (n) { return n < 10; }], ['두 자리 수이면', '두 자리 수예요', '두 자리 수인 것', '두 자리 수가 되려면', function (n) { return n > 9 && n < 100; }]]);
  function bad(p, q) { for (var n = 1; n <= 240; n++) if (p[4](n) && !q[4](n)) return n; return 0; }          /* p 인데 q 가 아닌 가장 작은 수, 없으면 0 */
  function prPair(R, f) { var l = []; PR.forEach(function (p, i) { PR.forEach(function (q, j) { if (i !== j && (bad(p, q) ? 1 : 0) * 2 + (bad(q, p) ? 1 : 0) === f) l.push([p, q]); }); }); return pick(R, l); }
  /* 켜짐 · 꺼짐 약속: if 만약 a 가 av 면 b 는 bv · or 적어도 하나 · nand 둘 다는 아님 · cnt 모두 k 개 */
  function cOK(c, v) { return c.t === 'if' ? v[c.a] !== c.av || v[c.b] === c.bv : c.t === 'or' ? !!(v[c.a] || v[c.b]) : c.t === 'nand' ? !(v[c.a] && v[c.b]) : sum(v) === c.k; }
  function worlds(n) { return range(1 << n).map(function (m) { return range(n).map(function (i) { return m >> i & 1; }); }); }
  function clauses(R, n) {
    var W = worlds(n), v, cl, cnt, solve = function (c) { return W.filter(function (w) { return c.every(function (x) { return cOK(x, w); }); }); };
    do {
      v = pick(R, W); var cand = [{ t: 'cnt', k: sum(v) }], a, b; if (R() < .5) cand = [];
      for (a = 0; a < n; a++) for (b = 0; b < n; b++) if (a !== b) { [0, 1].forEach(function (p) { [0, 1].forEach(function (q) { cand.push({ t: 'if', a: a, av: p, b: b, bv: q }); }); }); if (a < b) cand.push({ t: 'or', a: a, b: b }, { t: 'nand', a: a, b: b }); }
      cl = H.least(R, cand.filter(function (c) { return cOK(c, v); }), solve); cnt = cl.filter(function (c) { return c.t === 'if'; }).length;
    } while (!sum(v) || sum(v) === n || cl.length > 5 || cl.length < 3 || cnt < 2 || solve(cl).length !== 1);
    return { v: v, cl: shuf(R, cl) };
  }
  var LAMP = [['빨간', '#e2483d'], ['파란', '#3a80d6'], ['노란', '#f2b91f'], ['초록', '#3f9a4a']];
  function lampText(c) { var A = c.a != null ? LAMP[c.a][0] + ' 불' : '', B = c.b != null ? LAMP[c.b][0] + ' 불' : ''; return c.t === 'if' ? '만약 ' + A + '이 ' + (c.av ? '켜져' : '꺼져') + ' 있으면, ' + B + (c.av === c.bv ? '도 ' : '은 ') + (c.bv ? '켜져' : '꺼져') + ' 있어요.' : c.t === 'or' ? A + '과 ' + B + ' 가운데 적어도 하나는 켜져 있어요.' : c.t === 'nand' ? A + '과 ' + B + '이 함께 켜져 있지는 않아요.' : '켜진 불은 모두 ' + c.k + '개예요.'; }
  function comeText(c, W) { var A = c.a != null ? W[c.a][0] : '', B = c.b != null ? W[c.b][0] : ''; return c.t === 'if' ? '만약 ' + iga(A) + (c.av ? ' 오면, ' : ' 안 오면, ') + (c.av === c.bv ? B + '도 ' : eun(B) + ' ') + (c.bv ? '와요.' : '안 와요.') : c.t === 'or' ? gwa(A) + ' ' + B + ' 가운데 적어도 한 명은 와요.' : c.t === 'nand' ? gwa(A) + ' ' + iga(B) + ' 둘 다 오지는 않아요.' : '온 친구는 모두 ' + c.k + '명이에요.'; }
  /* 만약 이야기: [P면, ~P면, Q면, ~Q면, P요, ~P요, Q요, ~Q요] */
  var IFS = [
    ['눈이 오면', '눈이 안 오면', '썰매를 타면', '썰매를 안 타면', '눈이 온 거예요', '눈이 안 온 거예요', '썰매를 타요', '썰매를 안 타요'],
    ['종이 울리면', '종이 안 울리면', '문이 열리면', '문이 안 열리면', '종이 울린 거예요', '종이 안 울린 거예요', '문이 열려요', '문이 안 열려요'],
    ['토토가 웃으면', '토토가 안 웃으면', '뭉치가 춤을 추면', '뭉치가 춤을 안 추면', '토토가 웃은 거예요', '토토가 안 웃은 거예요', '뭉치가 춤을 춰요', '뭉치가 춤을 안 춰요'],
    ['마법 가루를 뿌리면', '마법 가루를 안 뿌리면', '꽃이 빛나면', '꽃이 안 빛나면', '마법 가루를 뿌린 거예요', '마법 가루를 안 뿌린 거예요', '꽃이 빛나요', '꽃이 안 빛나요'],
    ['건전지가 있으면', '건전지가 없으면', '로봇이 움직이면', '로봇이 안 움직이면', '건전지가 있는 거예요', '건전지가 없는 거예요', '로봇이 움직여요', '로봇이 안 움직여요'],
    ['별을 누르면', '별을 안 누르면', '노래가 나오면', '노래가 안 나오면', '별을 누른 거예요', '별을 안 누른 거예요', '노래가 나와요', '노래가 안 나와요']
  ];
  function gCond(lv, T, R) {
    var n, k, c, o, x, y, f, i, a, b;
    if (lv === 1) {
      var ev = R() < .5, step = function (v) { return ev ? (v % 2 ? v + k : v / 2) : v > 10 ? v - k : v * 2; }, oth = function (v) { return ev ? v + (v % 2 ? -1 : k) : v > 10 ? v * 2 : v + k; }, tm = R() < .5 ? 1 : 2; k = ri(R, 2, 7); if (ev && k % 2 === 0) k++; n = ri(R, 3, 20); a = [n]; range(tm).forEach(function () { a.push(step(a[a.length - 1])); });
      return ch('ifelse', '이 기계에 <b>' + n + eulN(n) + ' ' + (tm > 1 ? '넣고, 나온 수를 한 번 더 넣으면' : '넣으면') + '</b> 얼마가 나올까요?', nums(R, a[tm], [oth(n), tm > 1 ? a[1] : a[1] + k, oth(a[tm - 1])]), ['먼저 넣은 수가 "만약"에 맞는지 물어봐요.', n + eunN(n) + ' ' + (ev ? (n % 2 ? '홀수' : '짝수') + '예요.' : '10보다 ' + (n > 10 ? '커요.' : '크지 않아요.')) + ' 그러면 어느 줄을 따라야 할까요?', '한 번 넣으면 ' + a[1] + idaN(a[1]) + (tm > 1 ? ' 이 수로 처음부터 다시 물어봐요.' : ' 맞는지 확인해 봐요.')].slice(0, tm > 1 ? 3 : 2).concat(tm > 1 ? [] : ['그 줄에 적힌 것만 해요. 다른 줄은 보지 않아요.']), a.join(' → ') + '. 그래서 <b>' + a[tm] + '</b>! "만약"에 맞으면 윗줄, 아니면 아랫줄만 해요.', { raw: { ev: ev ? 1 : 0, k: k, n: n, tm: tm }, vis: rows(ev ? ['만약 <b>짝수</b>면 → 반으로 나누기', '<b>아니면</b> → ' + k + ' 더하기'] : ['만약 <b>10보다 크면</b> → ' + k + ' 빼기', '<b>아니면</b> → 두 배 하기']) });
    }
    if (lv === 2) {
      var h, t, C, all = cards(), ok; f = ri(R, 0, 2); do { h = pick(R, hyps().filter(function (z) { return z.length > 1; })); } while (f === 2 && h[0][0] === 'b' || f === 2 && h[1][0] === 'b'); if (f === 2) h = h[0][0] === 'c' ? h : [h[1], h[0]];
      ok = function (z) { var p = z[h[0][0]] === h[0][1], q = z[h[1][0]] === h[1][1]; return f === 0 ? p && q : f === 1 ? p || q : !p && q; };
      t = f === 0 ? '<b>' + hText(h) + '</b>만 지나가요.' : f === 1 ? '<b>' + WD[h[0][0]].or[h[0][1]] + ' ' + WD[h[1][0]].end[h[1][1]] + '</b>' + (H.bat(WD[h[1][0]].end[h[1][1]]) ? '이면' : '면') + ' 지나가요.' : '<b>' + WD.c.no[h[0][1]].replace(' 것', '') + ' ' + SH[h[1][1]] + '</b>만 지나가요.';
      do C = shuf(R, all).slice(0, 4); while (C.filter(ok).length !== (f === 1 ? 3 : 1) || (f !== 1 && C.filter(function (z) { return near(h, z); }).length < 3)); i = range(4).filter(function (j) { return ok(C[j]) === (f !== 1); })[0]; o = choice(R, [C[i]].concat(C.filter(function (_, j) { return j !== i; })));
      return ch('gate', '문지기가 말해요. "' + t + '" ' + (f === 1 ? '<b>못 지나가는</b>' : '<b>지나갈 수 있는</b>') + ' 것은 어느 것일까요?', { c: o.c.map(function (z) { return cPic(z, 1); }), a: o.a }, [['"그리고"는 둘 다 맞아야 해요.', '"~거나"는 둘 가운데 하나만 맞아도 돼요. 둘 다 맞아도 되고요.', '"아닌"은 거꾸로 생각해요. 그 색이면 못 지나가요.'][f], '보기마다 두 번 물어봐요. 첫째 것이 맞나? 둘째 것이 맞나?', ['하나만 맞는 것은 모두 지워요.', '하나라도 맞는 것은 지나가요. 둘 다 안 맞는 것을 찾아요.', '모양이 ' + SH[h[1] ? h[1][1] : 0] + '인 것만 남기고, 그 가운데 색을 봐요.'][f]], '<b>' + cName(C[i]) + '</b>! ' + ['두 가지가 모두 맞아요.', '둘 다 안 맞는 것은 이것뿐이에요.', '모양은 맞고, 그 색은 아니에요.'][f], { raw: { f: f, h: h, c: o.c } });
    }
    if (lv === 3) {
      f = ri(R, 0, 3); x = prPair(R, f); a = bad(x[0], x[1]); b = bad(x[1], x[0]); var O = ['둘 다 맞아요', '처음 말만 맞아요', '거꾸로 한 말만 맞아요', '둘 다 틀려요'];
      return ch('conv', '말을 거꾸로 해도 맞을까요?', { c: O, a: f }, ['말 하나씩 따로 따져요. 안 그런 수가 하나라도 있으면 틀린 말이에요.', a ? '처음 말에 ' + a + eulN(a) + ' 넣어 봐요.' : '처음 말은 안 그런 수를 찾을 수 없어요. 맞는 말이에요.', b ? '거꾸로 한 말에 ' + b + eulN(b) + ' 넣어 봐요.' : '거꾸로 한 말도 안 그런 수를 찾아봐요. 찾을 수 있나요?'], '처음 말은 ' + (a ? a + gatN(a) + ' 안 그런 수가 있어서 틀려요.' : '늘 맞아요.') + (!a === !b ? ' 거꾸로 한 말도 ' : ' 거꾸로 한 말은 ') + (b ? b + gatN(b) + ' 안 그런 수가 있어서 틀려요.' : '늘 맞아요.') + ' 그래서 <b>' + O[f] + '</b>.', { raw: [PR.indexOf(x[0]), PR.indexOf(x[1])], wide: 0, vis: rows(['처음: 어떤 수가 <b>' + x[0][0] + '</b> ' + x[1][1] + '.', '거꾸로: 어떤 수가 <b>' + x[1][0] + '</b> ' + x[0][1] + '.']) });
    }
    if (lv === 4) {
      c = clauses(R, 4); i = ri(R, 0, 3);
      return { kind: 'lamps', ans: c.v, raw: c.cl, clues: c.cl.map(lampText), q: '약속을 <b>모두</b> 지키도록 불을 켜고 꺼요.', hints: ['불 하나를 켰다고 생각하고 "만약"을 따라가 봐요. 약속이 깨지면 그 불은 꺼져 있어요.', '"만약" 뒤의 말이 틀리면, 앞의 말도 틀린 거예요. 거꾸로도 써 봐요.', '귀띔! ' + LAMP[i][0] + ' 불은 ' + (c.v[i] ? '켜져' : '꺼져') + ' 있어요.'], exp: '켜진 불은 <b>' + LAMP.filter(function (_, j) { return c.v[j]; }).map(function (l) { return l[0] + ' 불'; }).join(', ') + '</b>이에요. 이것만 약속을 모두 지켜요.' };
    }
    if (lv === 5) {
      x = pick(R, IFS); var S = [[3, 5], [2, 4], [1, 7], [0, 7]], neg = R() < .35; if (neg) S = [[3, 4], [2, 5], [0, 7], [1, 7]];      /* 앞말이 '안 ~면' 인 것도 */
      o = choice(R, S);
      return ch('contra', '약속: <b>"' + x[neg ? 1 : 0] + ' 꼭 ' + x[6] + '."</b><br>이 약속과 <b>뜻이 똑같은 말</b>은 어느 것일까요?', { c: o.c.map(function (p) { return x[p[0]] + ' ' + x[p[1]] + '.'; }), a: o.a }, ['약속은 한쪽으로만 가는 화살표예요. 뒤집기만 하면 다른 뜻이 돼요.', '뒷일이 안 일어났다면, 앞일은 어땠을까요?', '<b>뒤집고, 둘 다 "아니다"를 붙여요.</b> 그러면 뜻이 똑같아요.'.replace(/<\/?b>/g, '')], '"' + x[3] + ' ' + x[neg ? 4 : 5] + '." 만약 그 일이 있었다면 약속대로 되었을 테니까요. <b>뒤집고 아니다를 붙이면</b> 뜻이 같아요.', { raw: { neg: neg ? 1 : 0, c: o.c }, wide: 0 });
    }
    f = ri(R, 0, 3); x = prPair(R, [0, 1, 2, 3][f]); a = bad(x[0], x[1]); b = bad(x[1], x[0]);                     /* x[0] = 목표, x[1] = 조건 */
    /* a 없음 = 목표이면 늘 조건 → 꼭 필요 · b 없음 = 조건이면 늘 목표 → 충분 */
    return ch('need', '어떤 수가 <b>' + x[0][3] + '</b>, <b>' + x[1][2] + '</b>' + (H.bat(x[1][2]) ? '은' : '는') + ' 어떤 조건일까요?', { c: ['꼭 필요하고, 이것만으로 충분해요', '꼭 필요하지만, 이것만으로는 모자라요', '이것만으로 충분하지만, 꼭 필요하지는 않아요', '꼭 필요하지도, 충분하지도 않아요'], a: f }, ['두 번 물어봐요. "이것이 없으면 안 될까?" "이것만 있으면 될까?"', a ? a + eunN(a) + ' 조건에 안 맞는데도 목표가 돼요. 그러니 꼭 필요한 것은 아니에요.' : '조건에 안 맞으면서 목표가 되는 수는 없어요. 그러니 꼭 필요해요.', b ? b + eunN(b) + ' 조건에 맞지만 목표가 안 돼요. 그러니 이것만으로는 모자라요.' : '조건에 맞는 수는 모두 목표가 돼요. 이것만으로 충분해요.'],
      (a ? a + gatN(a) + ' 조건 없이도 되는 수가 있어 꼭 필요하지는 않고, ' : '조건 없이 되는 수는 없어서 꼭 필요하고, ') + (b ? b + gatN(b) + ' 조건만으로는 안 되는 수가 있어요.' : '조건만 맞으면 늘 되니 충분해요.'), { raw: [PR.indexOf(x[0]), PR.indexOf(x[1])], wide: 0 });
  }
  function gatN(n) { return '처럼'; }

  /* 거꾸로 한 말이 틀렸다는 것을 보여 주는 것 */
  function cv(a, b) { return '"<b>' + a + '</b>" 는 맞아요. 그런데 거꾸로 "<b>' + b + '</b>" 는 틀려요. 그것을 보여 주는 것은?'; }
  var C3 = [
    ['v3dog', cv('강아지이면 다리가 네 개예요', '다리가 네 개이면 강아지예요'), ['고양이', '진돗개', '닭', '지렁이'], '고양이는 다리가 네 개지만 강아지가 아니에요.', '다리가 네 개인데 강아지가 아닌 것을 찾아요.'],
    ['v3sq', cv('정사각형이면 변이 네 개예요', '변이 네 개이면 정사각형이에요'), ['길쭉한 직사각형', '크기가 작은 정사각형', '세모', '동그라미'], '길쭉한 직사각형도 변이 네 개지만 정사각형이 아니에요.', '변이 네 개인데 정사각형이 아닌 것은?'],
    ['v3rain', cv('비가 오면 땅이 젖어요', '땅이 젖으면 비가 온 거예요'), ['소방차가 물을 뿌린 길', '소나기가 온 길', '바싹 마른 길', '우산을 쓴 사람'], '물을 뿌려도 땅이 젖어요.', '비가 안 왔는데 젖은 땅은?'],
    ['v3apple', cv('사과이면 과일이에요', '과일이면 사과예요'), ['배', '빨간 사과', '당근', '초록 사과'], '배는 과일이지만 사과가 아니에요.', '과일인데 사과가 아닌 것은?'],
    ['v3jan', cv('1월이면 겨울이에요', '겨울이면 1월이에요'), ['2월의 추운 날', '1월 1일', '8월의 더운 날', '1월 마지막 날'], '2월도 겨울이지만 1월이 아니에요.', '겨울인데 1월이 아닌 날은?'],
    ['v3bird', cv('참새이면 알을 낳아요', '알을 낳으면 참새예요'), ['닭', '아기 참새의 엄마', '고양이', '강아지'], '닭도 알을 낳지만 참새가 아니에요.', '알을 낳는 다른 동물은?'],
    ['v3seoul', cv('서울에 있으면 한국에 있어요', '한국에 있으면 서울에 있어요'), ['부산에 있는 사람', '서울역에 있는 사람', '일본에 있는 사람', '서울의 학교에 있는 사람'], '부산도 한국이지만 서울이 아니에요.', '한국에 있는데 서울이 아닌 곳은?'],
    ['v3ten', cv('100원이 세 개이면 300원이에요', '300원이면 100원이 세 개예요'), ['50원 여섯 개', '100원 세 개', '100원 두 개', '500원 한 개'], '50원 여섯 개도 300원이에요. 100원은 하나도 없어요.', '다른 동전으로 300원을 만들 수 있을까요?']
  ];
  var C6 = [
    ['v6sq', '네모가 <b>정사각형이 되려면</b>, "네 변의 길이가 모두 같다"는 어떤 조건일까요?', ['꼭 필요하지만, 이것만으로는 모자라요', '꼭 필요하고, 이것만으로 충분해요', '충분하지만, 꼭 필요하지는 않아요', '꼭 필요하지도, 충분하지도 않아요'], '기울어진 마름모도 네 변이 같아요. 네 각이 직각이어야 정사각형이에요.', '기울어진 마름모를 떠올려 봐요.'],
    ['v6tri', '세모가 <b>정삼각형이 되려면</b>, "세 변의 길이가 모두 같다"는 어떤 조건일까요?', ['꼭 필요하고, 이것만으로 충분해요', '꼭 필요하지만, 이것만으로는 모자라요', '충분하지만, 꼭 필요하지는 않아요', '꼭 필요하지도, 충분하지도 않아요'], '세 변이 모두 같은 세모가 바로 정삼각형이에요.', '정삼각형이 무엇인지 뜻을 떠올려 봐요.'],
    ['v6film', '300원짜리 사탕을 <b>사려면</b>, "1000원을 가지고 있다"는 어떤 조건일까요?', ['충분하지만, 꼭 필요하지는 않아요', '꼭 필요하고, 이것만으로 충분해요', '꼭 필요하지만, 이것만으로는 모자라요', '꼭 필요하지도, 충분하지도 않아요'], '1000원이면 살 수 있지만 300원만 있어도 살 수 있어요.', '300원만 있으면 어떨까요?'],
    ['v6plant', '씨앗이 <b>싹트려면</b>, "물을 준다"는 어떤 조건일까요?', ['꼭 필요하지만, 이것만으로는 모자라요', '꼭 필요하고, 이것만으로 충분해요', '충분하지만, 꼭 필요하지는 않아요', '꼭 필요하지도, 충분하지도 않아요'], '물이 없으면 싹트지 않지만, 너무 추우면 물이 있어도 싹트지 않아요.', '물을 줘도 꽁꽁 언 곳이라면 어떨까요?'],
    ['v6rect', '네모의 <b>네 각이 모두 직각이 되려면</b>, "정사각형이다"는 어떤 조건일까요?', ['충분하지만, 꼭 필요하지는 않아요', '꼭 필요하고, 이것만으로 충분해요', '꼭 필요하지만, 이것만으로는 모자라요', '꼭 필요하지도, 충분하지도 않아요'], '정사각형이면 늘 직각이지만, 길쭉한 직사각형도 네 각이 직각이에요.', '길쭉한 직사각형은 어떨까요?'],
    ['v6shoe', '달리기에서 <b>1등을 하려면</b>, "새 신발을 신는다"는 어떤 조건일까요?', ['꼭 필요하지도, 충분하지도 않아요', '꼭 필요하지만, 이것만으로는 모자라요', '충분하지만, 꼭 필요하지는 않아요', '꼭 필요하고, 이것만으로 충분해요'], '헌 신발로도 1등을 할 수 있고, 새 신발을 신어도 질 수 있어요.', '두 가지를 따로 물어봐요. 없으면 안 될까? 있으면 꼭 될까?'],
    ['v6week', '오늘이 <b>토요일이나 일요일이 되려면</b>, "오늘은 일요일이다"는 어떤 조건일까요?', ['충분하지만, 꼭 필요하지는 않아요', '꼭 필요하고, 이것만으로 충분해요', '꼭 필요하지만, 이것만으로는 모자라요', '꼭 필요하지도, 충분하지도 않아요'], '일요일이면 꼭 맞지만, 토요일이어도 되니 꼭 필요하지는 않아요.', '토요일이라면 어떨까요?'],
    ['v6tmr', '<b>내일이 수요일이 되려면</b>, "오늘은 화요일이다"는 어떤 조건일까요?', ['꼭 필요하고, 이것만으로 충분해요', '꼭 필요하지만, 이것만으로는 모자라요', '충분하지만, 꼭 필요하지는 않아요', '꼭 필요하지도, 충분하지도 않아요'], '오늘이 화요일일 때만 내일이 수요일이고, 화요일이면 늘 그래요. 둘은 같은 말이에요.', '다른 요일에도 내일이 수요일일 수 있을까요?']
  ];
  function aCond(lv, R, seen) {
    var o, x, f, a, b, c, i, W = shuf(R, WHO), FA = [['우산이 있', '우산'], ['장화를 신', '장화']];
    if (lv === 1) {
      a = pick(R, [120, 125, 130, 140]); b = ri(R, 7, 9); f = ri(R, 0, 2); var ht = f ? a - ri(R, 2, 15) : a + ri(R, 2, 15), ag = f === 1 ? b + ri(R, 1, 3) : f === 2 ? b - ri(R, 1, 2) : b + pick(R, [-2, -1, 1, 2]), N = ['청룡열차 🎢', '관람차 🎡', '회전목마 🎠'];
      return ch('ride', eun(W[0][0]) + ' 키가 <b>' + ht + 'cm</b>, 나이는 <b>' + ag + '살</b>이에요. 안내판대로 하면 무엇을 타게 될까요?', choice(R, [N[f]].concat(N.filter(function (_, j) { return j !== f; }))), ['맨 위 줄부터 차례대로 물어봐요. 맞으면 거기서 끝이에요.', '키 ' + ht + 'cm는 ' + a + 'cm보다 ' + (ht > a ? '커요.' : '크지 않아요. 그러면 다음 줄로 가요.'), ht > a ? '첫 줄에 맞았으니 나이는 안 봐도 돼요.' : '나이 ' + ag + '살은 ' + b + '살보다 ' + (ag > b ? '많아요.' : '많지 않아요. 그러면 마지막 줄이에요.')], '차례대로 물어보면 <b>' + N[f] + '</b>! 앞에서 맞으면 뒤는 보지 않아요.', { raw: { h: ht, g: ag, a: a, b: b, n: N }, wide: 0, vis: rows(['만약 키가 ' + a + 'cm보다 크면 → 🎢', '아니고, 만약 나이가 ' + b + '살보다 많으면 → 🎡', '둘 다 아니면 → 🎠']) });
    }
    if (lv === 2 || lv === 5) {
      var st = [[1, 1], [1, 0], [0, 1], [0, 0]], tx = function (s) { return '우산 ' + (s[0] ? '⭕' : '❌') + ' · 장화 ' + (s[1] ? '⭕' : '❌'); }, vis = '<div class="lg-say">' + W.map(function (w, j) { return '<div><i>' + w[1] + '</i><b>' + w[0] + '</b><p>' + tx(st[j]) + '</p></div>'; }).join('') + '</div>', win, q, h, e; o = shuf(R, range(4));
      if (lv === 2) {
        f = ri(R, 0, 4); win = [0, 3, 1, 2, 3][f]; q = ['"우산이 있<b>고</b> 장화도 신은 친구만 나가요." 나갈 수 있는 친구는?', '"우산이 있<b>거나</b> 장화를 신은 친구는 나가요." <b>못 나가는</b> 친구는?', '"우산은 있지만 장화는 <b>안 신은</b> 친구만 나가요." 나갈 수 있는 친구는?', '"장화는 신었지만 우산은 <b>없는</b> 친구만 나가요." 나갈 수 있는 친구는?', '"우산도 없고 장화도 안 신은 친구는 남아요." <b>남는</b> 친구는?'][f];
        h = ['친구마다 두 번 물어봐요. 우산이 있나? 장화를 신었나?', f === 1 ? '"~거나"는 하나만 맞아도 나갈 수 있어요.' : '두 가지가 모두 맞는 친구만 골라요.', f === 1 ? '우산도 장화도 없는 친구를 찾아요.' : '우산 줄에서 맞는 친구 둘을 먼저 고르고, 그 가운데 장화를 봐요.']; e = '<b>' + W[win][0] + '</b>! ' + tx(st[win]) + '예요.';
        return ch('invite', q, { c: o.map(function (j) { return '<i class="lg-em">' + W[j][1] + '</i>' + W[j][0]; }), a: o.indexOf(win) }, h, e, { raw: { f: f, st: o.map(function (j) { return st[j]; }) }, vis: vis });
      }
      var na = ri(R, 0, 1), nb2 = ri(R, 0, 1), flip = R() < .6; win = range(4).filter(function (j) { return st[j][0] === (na ? 0 : 1) && st[j][1] === (nb2 ? 1 : 0); })[0];      /* 약속: 우산이 (na 없으면 · 있으면) 장화를 (nb2 안 신는다 · 신는다). 어긴 친구 = 앞은 맞고 뒤는 안 맞음 */
      var P = na ? ['우산이 없으면', '우산이 있어요'] : ['우산이 있으면', '우산이 없어요'], Q = nb2 ? ['장화를 안 신어요', '장화를 신으면'] : ['장화를 신어요', '장화를 안 신으면'], say = flip ? Q[1] + ' 꼭 ' + P[1] : P[0] + ' 꼭 ' + Q[0];
      return ch('broke', '오늘의 약속: <b>"' + say + '."</b><br>약속을 <b>어긴</b> 친구는 누구일까요?', { c: o.map(function (j) { return '<i class="lg-em">' + W[j][1] + '</i>' + W[j][0]; }), a: o.indexOf(win) }, ['약속은 앞말에 맞는 친구에게만 중요해요. 앞말에 안 맞으면 어길 수 없어요.', '앞말 "' + (flip ? Q[1] : P[0]) + '"에 맞는 친구만 골라요. 두 명이 있어요.', '그 둘 가운데 뒷말이 안 맞는 친구를 찾아요.'], '<b>' + W[win][0] + '</b>! 앞말에는 맞는데 뒷말대로 하지 않았어요. 앞말에 안 맞는 친구는 약속을 어긴 것이 아니에요.', { raw: { na: na, nb: nb2, flip: flip ? 1 : 0, st: o.map(function (j) { return st[j]; }) }, vis: vis });
    }
    if (lv === 3) return bankQ(C3, R, seen, ['거꾸로 한 말의 앞부분에는 맞고, 뒷부분에는 안 맞는 것을 찾아요.', '보기마다 두 가지를 물어봐요. "앞부분이 맞나? 뒷부분이 틀리나?"']);
    if (lv === 6) return bankQ(C6, R, seen, ['두 번 물어봐요. "이것이 없으면 안 될까?" "이것만 있으면 꼭 될까?"', '없어도 되는 일이 하나라도 있으면 꼭 필요한 것이 아니고, 있어도 안 되는 일이 하나라도 있으면 충분하지 않아요.']);
    c = clauses(R, 4); var nm = function (v) { return W.filter(function (_, j) { return v[j]; }).map(function (w) { return w[0]; }).join(', '); }; x = shuf(R, worlds(4).filter(function (v) { return sum(v) && String(v) !== String(c.v); })).sort(function (p, q) { return c.cl.filter(function (z) { return cOK(z, q); }).length - c.cl.filter(function (z) { return cOK(z, p); }).length; }).slice(0, 3);
    o = choice(R, [c.v].concat(x)); i = ri(R, 0, 3);
    return ch('come', '생일잔치에 누가 왔을까요? 쪽지를 모두 지켜야 해요.', { c: o.c.map(nm), a: o.a }, ['보기를 하나씩 넣어 보고, 쪽지를 하나라도 어기면 지워요.', '"만약 ~ 오면" 쪽지는 그 친구가 안 왔을 때는 늘 지켜진 거예요.', '귀띔! ' + eun(W[i][0]) + (c.v[i] ? ' 왔어요.' : ' 안 왔어요.')], '온 친구는 <b>' + nm(c.v) + '</b>. 이때만 쪽지가 모두 맞아요.', { raw: { cl: c.cl, c: o.c }, clues: c.cl.map(function (z) { return comeText(z, W); }), wide: 0 });
  }

  /* =================== 5. 길과 명령 =================== */
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], DN = ['위', '오른쪽', '아래', '왼쪽'], DA = ['⬆', '➡', '⬇', '⬅'];
  function isWall(p, x, y) { return x < 0 || y < 0 || x >= p.w || y >= p.h || p.wall.some(function (c) { return c[0] === x && c[1] === y; }); }
  /* 명령 하나: 0~3 그쪽으로 한 칸 · 'f' 앞으로 · 'l' 왼쪽으로 돌기 · 'r' 오른쪽으로 돌기. 막히면 null */
  function botStep(p, s, c) { var d = s[2]; if (c === 'l') return [s[0], s[1], (d + 3) % 4]; if (c === 'r') return [s[0], s[1], (d + 1) % 4]; if (c !== 'f') d = +c; var x = s[0] + DX[d], y = s[1] + DY[d]; return isWall(p, x, y) ? null : [x, y, c === 'f' ? d : s[2]]; }
  function solveBot(p) { var q = [[p.s, []]], seen = {}, i, n; while (q.length) { var t = q.shift(); if (t[0][0] === p.goal[0] && t[0][1] === p.goal[1]) return t[1]; for (i = 0; i < p.cmds.length; i++) { n = botStep(p, t[0], p.cmds[i]); if (n && !seen[n]) { seen[n] = 1; q.push([n, t[1].concat([p.cmds[i]])]); } } } return null; }
  function bot(x, y, d, arrow) { return '<g transform="translate(' + (x * 40 + 20) + ' ' + (y * 40 + 20) + ')"><circle r="14" fill="#7ec4e8" stroke="#33505f" stroke-width="2.5"/>' + (arrow ? '<path transform="rotate(' + d * 90 + ')" d="M0-12l8 12h-16z" fill="#d8453b" stroke="#33505f" stroke-width="1.5"/>' : '<circle cx="-5" cy="-2" r="2.6" fill="#33231a"/><circle cx="5" cy="-2" r="2.6" fill="#33231a"/><path d="M-5 5q5 4 10 0" fill="none" stroke="#33231a" stroke-width="2"/>') + '</g>'; }
  /* p {w, h, wall, goal}, s 로봇, o {arrow 방향 보임, mark [[x, y, 글]], trail [[x, y]]} */
  function board(p, s, o) {
    o = o || {}; var h = '', x, y; for (y = 0; y < p.h; y++) for (x = 0; x < p.w; x++) h += '<rect x="' + x * 40 + '" y="' + y * 40 + '" width="40" height="40" fill="' + (isWall(p, x, y) ? '#8a7452' : (x + y) % 2 ? '#fff6e4' : '#fffdf6') + '" stroke="#e0c79a"/>';
    (o.trail || []).forEach(function (t) { h += '<circle cx="' + (t[0] * 40 + 20) + '" cy="' + (t[1] * 40 + 20) + '" r="5" fill="#9fd3ee"/>'; });
    if (p.goal) h += '<text x="' + (p.goal[0] * 40 + 20) + '" y="' + (p.goal[1] * 40 + 29) + '" font-size="25" text-anchor="middle">⭐</text>';
    (o.mark || []).forEach(function (m) { h += '<text x="' + (m[0] * 40 + 20) + '" y="' + (m[1] * 40 + 27) + '" font-size="20" text-anchor="middle" font-family="Jua,sans-serif" fill="#a8551a">' + m[2] + '</text>'; });
    return '<svg class="lg-map" style="width:' + p.w * 58 + 'px" viewBox="-2 -2 ' + (p.w * 40 + 4) + ' ' + (p.h * 40 + 4) + '" aria-hidden="true">' + h + (s ? bot(s[0], s[1], s[2], o.arrow) : '') + '</svg>';
  }
  function cells(w, h) { var o = []; range(w * h).forEach(function (i) { o.push([i % w, Math.floor(i / w)]); }); return o; }
  function cmdText(c) { return c === 'f' ? '앞으로' : c === 'l' ? '왼쪽으로 돌기' : c === 'r' ? '오른쪽으로 돌기' : DN[c]; }
  /* 지도(점과 길): 집 · 가 · 나 · 다 · 라 · 학교 */
  var ND = [['🏠', 24, 90], ['가', 92, 28], ['나', 92, 152], ['다', 200, 28], ['라', 200, 152], ['🏫', 268, 90]], ED = [[0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [3, 5], [4, 5]];
  function routes(w) { var o = []; (function go(a, d) { var u = a[a.length - 1]; if (u === 5) return o.push([d, a]); ED.forEach(function (e, i) { var v = e[0] === u ? e[1] : e[1] === u ? e[0] : -1; if (v >= 0 && a.indexOf(v) < 0) go(a.concat(v), d + w[i]); }); })([0], 0); return o.sort(function (x, y) { return x[0] - y[0]; }); }
  function graph(w) { return '<svg class="lg-map" style="width:400px" viewBox="0 0 292 180" aria-hidden="true">' + ED.map(function (e) { var a = ND[e[0]], b = ND[e[1]]; return '<path d="M' + a[1] + ' ' + a[2] + 'L' + b[1] + ' ' + b[2] + '" stroke="#c99658" stroke-width="5"/>'; }).join('') + ED.map(function (e, i) { var a = ND[e[0]], b = ND[e[1]], x = (a[1] + b[1]) / 2, y = (a[2] + b[2]) / 2; return '<circle cx="' + x + '" cy="' + y + '" r="12" fill="#fff" stroke="#d9722a" stroke-width="2"/><text x="' + x + '" y="' + (y + 6) + '" font-size="17" text-anchor="middle" font-family="Jua,sans-serif" fill="#a8551a">' + w[i] + '</text>'; }).join('') + ND.map(function (n, i) { return i % 5 ? '<circle cx="' + n[1] + '" cy="' + n[2] + '" r="15" fill="#7ec4e8" stroke="#33505f" stroke-width="2"/><text x="' + n[1] + '" y="' + (n[2] + 6) + '" font-size="17" text-anchor="middle" font-family="Jua,sans-serif">' + n[0] + '</text>' : '<text x="' + n[1] + '" y="' + (n[2] + 11) + '" font-size="32" text-anchor="middle">' + n[0] + '</text>'; }).join('') + '</svg>'; }
  /* 한붓그리기 그림: [점, 선]. FY 는 되는 것, FN 은 안 되는 것 */
  var SQ = [[15, 15], [85, 15], [85, 85], [15, 85]], PENT = range(5).map(function (i) { var t = i * 2 * Math.PI / 5 - Math.PI / 2; return [Math.round(50 + 42 * Math.cos(t)), Math.round(53 + 42 * Math.sin(t))]; });
  var FY = [
    [[[20, 92], [80, 92], [80, 42], [20, 42], [50, 10]], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 2], [0, 2], [1, 3]]], [[[20, 92], [80, 92], [80, 42], [20, 42], [50, 10]], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 2]]],
    [[[12, 18], [12, 82], [50, 50], [88, 18], [88, 82]], [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]]], [SQ, [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]], [PENT, [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]],
    [[[50, 10], [90, 86], [10, 86], [70, 48], [50, 86], [30, 48]], [[0, 3], [3, 1], [1, 4], [4, 2], [2, 5], [5, 0], [3, 4], [4, 5], [5, 3]]], [[[10, 25], [50, 25], [90, 25], [10, 75], [50, 75], [90, 75]], [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]]],
    [PENT, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]]];
  var FN = [[SQ, [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]], [SQ.concat([[50, 50]]), [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]]], [[[50, 50], [50, 10], [90, 50], [50, 90], [10, 50]], [[0, 1], [0, 2], [0, 3], [0, 4]]],
    [[[50, 10], [90, 86], [10, 86], [50, 60]], [[0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3]]], [[[8, 25], [36, 25], [64, 25], [92, 25], [8, 75], [36, 75], [64, 75], [92, 75]], [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [0, 4], [1, 5], [2, 6], [3, 7]]], [[[20, 12], [20, 50], [20, 88], [80, 12], [80, 50], [80, 88]], [[0, 1], [1, 2], [3, 4], [4, 5], [1, 4]]]];
  function odds(f) { return range(f[0].length).filter(function (i) { return f[1].filter(function (e) { return e[0] === i || e[1] === i; }).length % 2; }); }
  function flipF(f, k) { return [f[0].map(function (p) { return [k & 1 ? 100 - p[0] : p[0], k & 2 ? 100 - p[1] : p[1]]; }), f[1]]; }
  function fig(f, used, cls) { return '<svg class="' + (cls || 'lg-poly') + '" viewBox="-4 -4 108 108" aria-hidden="true">' + f[1].map(function (e, i) { var a = f[0][e[0]], b = f[0][e[1]]; return '<path d="M' + a + 'L' + b + '" stroke="' + (used && used[i] ? '#3f9a4a' : '#c99658') + '" stroke-width="' + (used && used[i] ? 5 : 4) + '" stroke-linecap="round"/>'; }).join('') + f[0].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#5a3a1a"/>'; }).join('') + '</svg>'; }
  function gPath(lv, T, R) {
    var p, s, n, a, o, i, t, c = cells(4, 4);
    if (lv < 3) {
      do { o = shuf(R, c); p = { w: 4, h: 4, s: o[0].concat(lv === 1 ? 1 : ri(R, 0, 3)), goal: o[1], wall: o.slice(2, 2 + ri(R, 3, 5)), cmds: lv === 1 ? [0, 1, 2, 3] : ['f', 'l', 'r'] }; s = solveBot(p); } while (!s || s.length < (lv === 1 ? 4 : 5) || s.length > (lv === 1 ? 7 : 8) || (lv === 2 && s.filter(function (x) { return x !== 'f'; }).length < 2));
      n = s.length; return mk(p, { kind: 'robot', sub: 'bot' + lv, min: n, max: n + 1, q: '로봇이 ⭐까지 가도록 <b>명령을 차례대로</b> 넣고 [출발]을 눌러요. 갈색 칸은 벽이에요.' + (lv === 2 ? ' 로봇은 <b>빨간 화살표</b> 쪽을 보고 있어요.' : ''),
        hints: lv === 1 ? ['손가락으로 먼저 길을 따라가 봐요. 벽을 피해야 해요.', '한 칸에 명령 하나예요. 가장 짧은 길은 ' + n + '칸이에요.', '처음 두 명령은 ' + cmdText(s[0]) + ', ' + ida(cmdText(s[1]))] : ['네가 로봇이 되었다고 생각하고, 로봇이 보는 쪽을 함께 봐요.', '돌기는 제자리에서 방향만 바꿔요. 돈 다음에 "앞으로"를 넣어야 움직여요.', '명령 ' + n + '개면 돼요. 처음 두 명령은 ' + cmdText(s[0]) + ', ' + ida(cmdText(s[1]))], exp: '가장 짧은 명령: <b>' + s.map(cmdText).join(' → ') + '</b>' });
    }
    if (lv === 3) {
      do {
        var d = shuf(R, [[0, 1], [0, 3], [2, 1], [2, 3]])[0], len = ri(R, 2, 3); a = len === 2 ? shuf(R, d) : shuf(R, d.concat(pick(R, d))); n = ri(R, 2, 4); p = { w: 6, h: 5, wall: [], cmds: [0, 1, 2, 3], s: [ri(R, 0, 5), ri(R, 0, 4), 1] }; t = [p.s]; s = p.s;
        for (i = 0; i < n * len && s; i++) { s = botStep(p, s, a[i % len]); if (s) t.push(s); }
      } while (!s || n * len < 6);
      p.goal = s.slice(0, 2); var free = cells(6, 5).filter(function (q) { return !t.some(function (u) { return u[0] === q[0] && u[1] === q[1]; }); }); p.wall = shuf(R, free).slice(0, 9);
      return mk(p, { kind: 'robot', sub: 'loop', loop: n, max: len, min: len, ans: a, q: '명령은 <b>' + len + '개만</b> 넣을 수 있어요. 대신 그 묶음을 <b>' + n + '번 되풀이</b>해요. ⭐까지 가는 묶음을 만들어요!', hints: ['⭐까지 가려면 오른쪽이나 왼쪽으로 몇 칸, 위나 아래로 몇 칸 가야 하나요?', '그 칸 수를 ' + n + '번으로 똑같이 나누어요. 한 묶음에 얼마씩 가면 될까요?', '한 묶음에는 ' + d.map(function (k) { return cmdText(k) + ' ' + a.filter(function (z) { return z === k; }).length + '개'; }).join(', ') + '가 들어가요. 벽을 피하게 차례를 맞춰요.'], exp: '묶음은 <b>[' + a.map(cmdText).join(' → ') + ']</b>. 이것을 ' + n + '번 되풀이하면 도착해요.' });
    }
    if (lv === 4) {
      var w, r; do { w = ED.map(function () { return ri(R, 1, 9); }); r = routes(w); } while (r[0][0] === r[1][0] || r[0][1].length < 4 || greedy(w)[0] === r[0][0]);
      var nm = function (x) { return x.map(function (k) { return k === 0 ? '집' : k === 5 ? '학교' : ND[k][0]; }).join(' → '); };
      return ch('wpath', '길마다 걸리는 시간(분)이 적혀 있어요. 집에서 학교까지 <b>가장 빨리</b> 가면 몇 분일까요?', nums(R, r[0][0], [greedy(w)[0], r[1][0], r[2][0]], '분'), ['길이 적은 쪽이 꼭 빠른 것은 아니에요. 수를 더해서 견주어요.', '가까운 곳부터 "여기까지 가장 빨리 오면 몇 분"을 적어 가요.', '가장 빠른 길은 ' + nm(r[0][1].slice(0, 3)) + ' 쪽으로 시작해요.'], '<b>' + nm(r[0][1]) + '</b>로 가면 가장 빨라요. 모두 <b>' + r[0][0] + '분</b>!', { raw: w, vis: graph(w) });
    }
    if (lv === 5) {
      o = flipF(pick(R, FY), ri(R, 0, 3)); t = odds(o); return { kind: 'trace', pts: o[0], eds: o[1], raw: o, q: '점을 차례로 눌러 <b>모든 선을 한 번씩만</b> 지나가요. 연필을 떼면 안 돼요!', hints: ['점마다 선이 몇 개 모였는지 세어 봐요. 어디서 시작하는지가 중요해요.', t.length ? '선이 홀수 개 모인 점이 두 개 있어요. 그중 하나에서 시작해요.' : '모든 점에 선이 짝수 개 모였어요. 어디서 시작해도 돼요.', t.length ? '홀수 점에서 시작하면 다른 홀수 점에서 끝나요. 되돌아갈 선을 하나 남기며 가요.' : '시작한 점으로 돌아올 선을 마지막까지 남겨 두어요.'], exp: t.length ? '<b>선이 홀수 개 모인 점이 두 개</b>면, 그중 하나에서 시작해 다른 하나에서 끝나요.' : '모든 점에 선이 <b>짝수 개</b>면, 어디서 시작해도 한 번에 그리고 제자리로 돌아와요.' };
    }
    var st, e; do { o = shuf(R, c); p = { w: 4, h: 4, wall: o.slice(1, ri(R, 3, 5)) }; s = o[0].concat(ri(R, 0, 3)); n = ri(R, 5, 8); st = [s]; for (i = 0; i < n; i++) { s = st[st.length - 1]; st.push(botStep(p, s, 'f') || botStep(p, s, 'r')); } e = st[n]; t = st.filter(function (u, k) { return k && u[2] !== st[k - 1][2]; }).length; } while (t < 1 || t > n - 3 || (e[0] === st[0][0] && e[1] === st[0][1]));
    var fr = c.filter(function (q) { return !isWall(p, q[0], q[1]) && !(q[0] === e[0] && q[1] === e[1]) && !(q[0] === st[0][0] && q[1] === st[0][1]); }), last = st.filter(function (u) { return fr.some(function (q) { return q[0] === u[0] && q[1] === u[1]; }); }).slice(-1), mk4 = [[e[0], e[1]]].concat(last.map(function (u) { return [u[0], u[1]]; })); shuf(R, fr).forEach(function (q) { if (mk4.length < 4 && !mk4.some(function (u) { return u[0] === q[0] && u[1] === q[1]; })) mk4.push(q); });
    o = shuf(R, mk4); var LB = ['가', '나', '다', '라']; i = o.indexOf(mk4[0]);
    return ch('wall', '로봇은 이 명령을 <b>' + n + '번</b> 되풀이해요. 마지막에 <b>어느 칸</b>에 있을까요?', { c: LB, a: i }, ['로봇이 보는 쪽(빨간 화살표) 앞 칸이 막혔는지 먼저 봐요.', '막혀서 도는 것도 한 번으로 세요. 바깥으로 나가는 것도 막힌 거예요.', range(Math.min(4, n)).map(function (k) { return k + 1 + '번: ' + (st[k + 1][2] === st[k][2] ? '앞으로' : '돌기'); }).join(', ') + '. 이어서 해 봐요.'], range(n).map(function (k) { return st[k + 1][2] === st[k][2] ? '앞으로' : '<b>돌기</b>'; }).join(' → ') + '. 그래서 <b>' + LB[i] + '</b>!', { raw: { w: 4, h: 4, wall: p.wall, s: st[0], n: n, m: o }, vis: board(p, st[0], { arrow: 1, mark: o.map(function (q, k) { return [q[0], q[1], LB[k]]; }) }) + rows(['만약 <b>앞이 막혔으면</b> → 오른쪽으로 돌기', '<b>아니면</b> → 앞으로 한 칸']) });
  }
  function greedy(w) { var a = [0], d = 0, u = 0, g = 0; while (u !== 5 && g++ < 9) { var b = null; ED.forEach(function (e, i) { var v = e[0] === u ? e[1] : e[1] === u ? e[0] : -1; if (v >= 0 && a.indexOf(v) < 0 && (!b || w[i] < b[0])) b = [w[i], v]; }); if (!b) return [d + 2, a]; u = b[1]; a.push(u); d += b[0]; } return [d, a]; }
  function aPath(lv, R) {
    var c = cells(5, 5), p, s, n, a, o, i, t, k, b;
    if (lv === 1) {
      do { s = pick(R, c).concat(1); t = [s]; k = ri(R, 3, 4); a = []; p = { w: 5, h: 5, wall: [] }; for (i = 0; i < k && s; i++) { do b = [ri(R, 0, 3), ri(R, 1, 3)]; while (i && b[0] % 2 === a[i - 1][0] % 2); a.push(b); s = [s[0] + DX[b[0]] * b[1], s[1] + DY[b[0]] * b[1], 1]; if (isWall(p, s[0], s[1])) s = null; else t.push(s); } } while (!s || (s[0] === t[0][0] && s[1] === t[0][1]));
      o = [s]; [[s[0] + 1, s[1]], [s[0], s[1] + 1], [s[0] - 1, s[1]], [s[0], s[1] - 1]].concat(shuf(R, c)).forEach(function (q) { if (o.length < 4 && !isWall(p, q[0], q[1]) && !(q[0] === t[0][0] && q[1] === t[0][1]) && !o.some(function (u) { return u[0] === q[0] && u[1] === q[1]; })) o.push(q); });
      var m = shuf(R, o), LB = ['가', '나', '다', '라']; i = m.indexOf(s);
      return ch('map', '보물 지도예요. 로봇이 있는 곳에서 <b>' + a.map(function (q) { return DN[q[0]] + (q[0] % 2 ? '으로 ' : '로 ') + q[1] + '칸'; }).join(', ') + '</b> 가요. 보물은 어디에 있을까요?', { c: LB, a: i }, ['명령을 하나씩 차례대로 따라가요. 건너뛰지 말아요.', '로봇이 서 있는 칸은 세지 않아요. 옆 칸부터 하나, 둘 세요.', '첫 명령을 하면 왼쪽에서 ' + (t[1][0] + 1) + '번째, 위에서 ' + (t[1][1] + 1) + '번째 칸이에요.'], '차례대로 따라가면 <b>' + LB[i] + '</b>! 한 명령을 빠뜨리면 다른 곳으로 가요.', { raw: { s: t[0], a: a, m: m }, vis: board(p, t[0], { mark: m.map(function (q, j) { return [q[0], q[1], LB[j]]; }) }) });
    }
    if (lv === 2) { s = ri(R, 0, 3); n = ri(R, 3, 5); var NS = ['북쪽', '동쪽', '남쪽', '서쪽']; a = range(n).map(function () { return pick(R, [1, 3, 1, 3, 2]); }); t = [s]; a.forEach(function (x) { t.push((t[t.length - 1] + x) % 4); }); var tw = { 1: '오른쪽으로 돌아', 3: '왼쪽으로 돌아', 2: '뒤로 돌아' }; return ch('face', '지금 <b>' + NS[s] + '</b>을 보고 있어요. <b>' + a.map(function (x) { return tw[x]; }).join(' → ') + '</b>! 이제 어느 쪽을 볼까요?', { c: NS, a: t[n] }, ['북쪽을 위로 두고, 동쪽은 오른쪽, 남쪽은 아래, 서쪽은 왼쪽이에요.', '직접 일어나서 돌아 봐도 좋아요. 한 번 돌 때마다 어디를 보는지 말해요.', '처음 두 번을 돌면 ' + NS[t[1]] + ', ' + NS[t[2]] + '을 봐요.'], t.map(function (x) { return NS[x]; }).join(' → ') + '. 그래서 <b>' + NS[t[n]] + '</b>! 오른쪽과 왼쪽은 서로 지워져요.', { raw: { s: s, a: a } }); }
    if (lv === 3) {
      if (R() < .5) { a = ri(R, 2, 9); do b = ri(R, 2, 9); while (a === b); return ch('rep', '로봇에게 <b>[앞으로 ' + a + '칸, 오른쪽으로 돌기, 앞으로 ' + b + '칸, 오른쪽으로 돌기]</b>를 <b>2번</b> 되풀이하게 했어요. 로봇은 모두 몇 칸 움직였을까요?', nums(R, 2 * (a + b), [a + b, 2 * a + b, a * b], '칸'), ['한 묶음에서 몇 칸 움직이는지 먼저 세어요.', '돌기는 제자리에서 도니까 칸 수에 안 들어가요.', '한 묶음은 ' + a + ' + ' + b + ' = ' + (a + b) + '칸이에요. 두 번 되풀이해요.'], '(' + a + ' + ' + b + ') × 2 = <b>' + 2 * (a + b) + '칸</b>. 직사각형을 그리고 제자리로 돌아와요!', { raw: [a, b, 2, 0] }); }
      a = ri(R, 2, 4); b = ri(R, 1, 3); n = ri(R, 3, 9); k = ri(R, 1, 3); return ch('rep', '북을 치는 명령이에요. <b>[쿵 ' + a + '번, 짝 ' + b + '번]</b>을 <b>' + n + '번</b> 되풀이하고, 끝에 <b>쿵 ' + k + '번</b>. "쿵"은 모두 몇 번일까요?', nums(R, a * n + k, [a * n, (a + b) * n + k, a * (n + k)], '번'), ['되풀이하는 묶음과 끝에 한 번만 하는 것을 나누어 봐요.', '한 묶음에 쿵이 ' + a + '번씩 있어요. ' + n + '번 되풀이하면 몇 번일까요?', a * n + '번에 끝의 ' + k + '번을 더해요.'], a + ' × ' + n + ' + ' + k + ' = <b>' + (a * n + k) + '번</b>. 괄호 밖은 되풀이하지 않아요.', { raw: [a, 0, n, k] });
    }
    if (lv === 4) { do { o = shuf(R, c); p = { w: 5, h: 5, s: o[0].concat(1), goal: o[1], wall: o.slice(2, 2 + ri(R, 6, 9)), cmds: [0, 1, 2, 3] }; s = solveBot(p); b = Math.abs(o[0][0] - o[1][0]) + Math.abs(o[0][1] - o[1][1]); } while (!s || s.length < 6 || s.length === b); n = s.length; return ch('maze', '벽을 피해 ⭐까지 <b>가장 짧은 길</b>로 가요. 모두 몇 칸 움직일까요?', nums(R, n, [b, n + 2, n - 2, n + 1], '칸'), ['로봇이 있는 칸에 0을 쓰고, 옆 칸에 1, 그 옆에 2를 써 봐요.', '물이 번지듯이 수를 하나씩 키워 가요. 벽에는 못 써요.', '처음에는 ' + ['위쪽', '오른쪽', '아래쪽', '왼쪽'][s[0]] + '으로 가는 것이 가장 짧아요.'], '수를 번지게 쓰면 ⭐에는 <b>' + n + '</b>' + (H.nb(n) ? '이' : '가') + ' 적혀요. 벽이 없다면 ' + b + '칸이지만 돌아가야 해요.', { raw: { w: 5, h: 5, wall: p.wall, s: p.s, goal: p.goal }, vis: board(p, p.s) }); }
    if (lv === 5) { k = R() < .5; o = [pick(R, k ? FN : FY)].concat(shuf(R, k ? FY : FN).slice(0, 3)).map(function (f) { return flipF(f, ri(R, 0, 3)); }); t = choice(R, o); return ch('euler', '연필을 떼지 않고, 같은 선을 두 번 지나지 않고 그려요. 한 번에 그릴 수 <b>' + (k ? '없는' : '있는') + '</b> 그림은?', { c: t.c.map(function (f) { return fig(f); }), a: t.a }, ['직접 다 그려 보지 않아도 돼요. 점마다 모인 선의 수를 세어요.', '지나가는 점에는 들어오는 선과 나가는 선이 짝을 이뤄요. 그래서 짝수 개예요.', '선이 홀수 개 모인 점이 0개나 2개면 그릴 수 있고, 그보다 많으면 못 그려요.'], k ? '이 그림은 선이 홀수 개 모인 점이 <b>' + odds(o[0]).length + '개</b>예요. 시작과 끝, 두 개까지만 괜찮아요.' : '이 그림은 선이 홀수 개 모인 점이 <b>' + odds(o[0]).length + '개</b>예요. 0개나 2개면 그릴 수 있어요.', { raw: { no: k ? 1 : 0, f: t.c }, pics: 1 }); }
    k = R() < .5; if (k) { s = ri(R, 2, 7); b = pick(R, [20, 30, 50]); a = [s]; while (a[a.length - 1] < b) a.push(a[a.length - 1] * 2); } else { s = ri(R, 30, 60); b = ri(R, 6, 9); a = [s]; while (a[a.length - 1] > b) a.push(a[a.length - 1] - b); }
    n = a[a.length - 1]; return ch('loopn', '컴퓨터에 <b>' + s + eulN(s) + '</b> 넣었어요. 멈출 때 화면에는 어떤 수가 있을까요?', nums(R, n, k ? [a[a.length - 2], b, n * 2] : [a[a.length - 2], b, n + 1]), ['수가 바뀔 때마다 맨 윗줄로 돌아가 다시 물어봐요.', '한 번 하면 ' + a[1] + idaN(a[1]) + ' 이 수로 다시 물어봐요.', '물음에 처음으로 "아니요"가 되는 때를 찾아요. ' + a.slice(0, -1).slice(-2).join(', ') + ' 다음이에요.'], a.join(' → ') + '. 여기서 멈춰요. 그래서 <b>' + n + '</b>!', { raw: { k: k ? 1 : 0, s: s, b: b }, vis: rows(k ? ['수가 <b>' + b + '보다 작나요?</b>', '예 → 두 배를 하고 맨 위로', '아니요 → 멈추기'] : ['수가 <b>' + b + '보다 큰가요?</b>', '예 → ' + b + eulN(b) + ' 빼고 맨 위로', '아니요 → 멈추기']) });
  }

  var MK = { split: gSplit, count: gCount, bal: gBal, cond: gCond, path: gPath }, AP = { split: aSplit, count: aCount, bal: aBal, cond: aCond, path: aPath };
  G.NEW = MK;
  G.make3 = function (m, lv, T, R) { return MK[m](lv, T, R); };
  G.apply3 = function (m, lv, T, R, seen) { return AP[m](lv, R, seen); };
  G._n = { cPic: cPic, cName: cName, made: made, scale: scale, em: em, LAMP: LAMP, cOK: cOK, botStep: botStep, board: board, cmdText: cmdText, DA: DA, fig: fig, odds: odds, solveBot: solveBot, PR: PR, vennSvg: vennSvg };
})(window.LogicGen);
