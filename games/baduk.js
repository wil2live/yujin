/* 바둑 — 9 · 13 · 19줄. 놀이 방식: 따먹기(먼저 돌 1개 · 5개를 잡으면 이김) 또는 집 세기(둘 다 쉬면 끝, 돌 + 둘러싼 빈 곳, 백 덤 6.5).
   규칙: 숨(이웃 빈 곳)이 없는 돌은 잡혀요 · 스스로 숨이 없어지는 곳은 못 둠 · 패(바로 되따기) 금지.
   도움 표시: 숨이 하나 남은 돌(단수)에 빨강 테. 컴퓨터는 잡기 · 살리기 · 단수 치기를 따져서 둠.
   공통 틀 games/duel.js 를 씀. */
window.BadukGame = (function () {
  var SP = 40, MG = 30;
  function stoneIcon(w) { return '<svg class="du-ic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="' + (w ? '#fbf8ef' : '#26231f') + '" stroke="#26231f" stroke-width="2"/></svg>'; }
  var MODES = { cap1: { cap: 1, t: '따먹기 1개' }, cap5: { cap: 5, t: '따먹기 5개' }, area: { cap: 0, t: '집 세기' } };

  function init(o) {
    var n = +o.size || 9, b = [];
    for (var i = 0; i < n * n; i++) b.push(0);
    return { n: n, b: b, t: 0, cap: [0, 0], ko: -1, passes: 0, mode: o.mode || 'cap1', komi: 6.5, cnt: 0 };
  }
  function nbrs(n, q) {
    var r = Math.floor(q / n), c = q % n, out = [];
    if (r > 0) out.push(q - n); if (r < n - 1) out.push(q + n); if (c > 0) out.push(q - 1); if (c < n - 1) out.push(q + 1);
    return out;
  }
  function group(b, n, q) {   /* {stones, libs(개수), lib(빈 곳 하나)} */
    var col = b[q], seen = {}, st = [q], stones = [], libs = {}, nl = 0, one = -1;
    seen[q] = 1;
    while (st.length) {
      var p = st.pop(); stones.push(p);
      var ns = nbrs(n, p);
      for (var i = 0; i < ns.length; i++) {
        var x = ns[i];
        if (!b[x]) { if (!libs[x]) { libs[x] = 1; nl++; one = x; } }
        else if (b[x] === col && !seen[x]) { seen[x] = 1; st.push(x); }
      }
    }
    return { stones: stones, libs: nl, lib: one };
  }
  /* 놓아 보기: 안 되면 까닭 문자열, 되면 {b, took, ko} */
  function tryPlace(s, q) {
    if (s.b[q]) return '이미 돌이 있어요';
    if (q === s.ko) return '패예요! 바로 되따낼 수는 없어요. 다른 곳에 한 번 둔 다음에 따요';
    var n = s.n, b = s.b.slice(), me = s.t + 1, op = 2 - s.t, took = [], ns = nbrs(n, q), i;
    b[q] = me;
    for (i = 0; i < ns.length; i++) if (b[ns[i]] === op) {
      var g = group(b, n, ns[i]);
      if (!g.libs) for (var k = 0; k < g.stones.length; k++) { b[g.stones[k]] = 0; took.push(g.stones[k]); }
    }
    var mine = group(b, n, q);
    if (!mine.libs) return '거기는 내 돌이 바로 잡혀서 못 놓아요';
    var ko = took.length === 1 && mine.stones.length === 1 && mine.libs === 1 ? took[0] : -1;
    return { b: b, took: took, ko: ko, libs: mine.libs, size: mine.stones.length };
  }
  function apply(s, m) {
    var ns;
    if (m.pass) {
      ns = { n: s.n, b: s.b, t: 1 - s.t, cap: s.cap.slice(), ko: -1, passes: s.passes + 1, mode: s.mode, komi: s.komi, cnt: s.cnt };
      return { s: ns, msg: '한 수 쉬었어요', note: '쉬었어요', last: { pass: true } };
    }
    var r = tryPlace(s, m.q);
    if (typeof r === 'string') return null;
    var cap = s.cap.slice(); cap[s.t] += r.took.length;
    ns = { n: s.n, b: r.b, t: 1 - s.t, cap: cap, ko: r.ko, passes: 0, mode: s.mode, komi: s.komi, cnt: s.cnt + 1 };
    return { s: ns, cap: r.took.length, msg: r.took.length ? '돌 ' + r.took.length + '개를 잡았어요!' : '', note: coord(s.n, m.q) + (r.took.length ? ' (' + r.took.length + '개 잡음)' : ''), last: { q: m.q, took: r.took } };
  }
  function coord(n, q) { var c = q % n; return String.fromCharCode(65 + c + (c >= 8 ? 1 : 0)) + (n - Math.floor(q / n)); }
  function area(s) {   /* 돌 + 한 색으로만 둘러싼 빈 곳 */
    var n = s.n, b = s.b, own = [0, 0], terr = {}, seen = {}, i;
    for (i = 0; i < n * n; i++) {
      if (b[i]) { own[b[i] - 1]++; continue; }
      if (seen[i]) continue;
      var st = [i], reg = [], touch = 0; seen[i] = 1;
      while (st.length) {
        var p = st.pop(); reg.push(p);
        var ns = nbrs(n, p);
        for (var k = 0; k < ns.length; k++) {
          var x = ns[k];
          if (b[x]) touch |= b[x];
          else if (!seen[x]) { seen[x] = 1; st.push(x); }
        }
      }
      if (touch === 1 || touch === 2) { own[touch - 1] += reg.length; for (k = 0; k < reg.length; k++) terr[reg[k]] = touch; }
    }
    return { sc: [own[0], own[1] + s.komi], terr: terr };
  }
  function end(s) {
    var M = MODES[s.mode];
    if (M.cap) {
      for (var i = 0; i < 2; i++) if (s.cap[i] >= M.cap) return { win: i, why: '돌 ' + M.cap + '개를 먼저 잡았어요!' };
      if (s.passes >= 2) return s.cap[0] === s.cap[1] ? { win: null, why: '둘 다 쉬었어요. 잡은 돌이 같아요.' } : { win: s.cap[0] > s.cap[1] ? 0 : 1, why: '둘 다 쉬었어요. 잡은 돌이 더 많아요.' };
      if (s.cnt >= s.n * s.n * 2) return { win: null, why: '너무 오래 두어서 비겨요.' };
      return null;
    }
    if (s.passes >= 2 || s.cnt >= s.n * s.n * 2) {
      var a = area(s).sc;
      return { win: a[0] > a[1] ? 0 : 1, why: '흑 ' + a[0] + '집 · 백 ' + (a[1] - s.komi) + '집 + 덤 ' + s.komi + ' = ' + a[1] + '집' };
    }
    return null;
  }

  /* ----- 컴퓨터 ----- */
  function trueEye(s, q, me) {
    var ns = nbrs(s.n, q);
    for (var i = 0; i < ns.length; i++) if (s.b[ns[i]] !== me) return false;
    for (i = 0; i < ns.length; i++) if (group(s.b, s.n, ns[i]).libs < 2) return false;
    return true;
  }
  function scoreMove(s, q, lv) {
    var r = tryPlace(s, q);
    if (typeof r === 'string') return null;
    var n = s.n, me = s.t + 1, op = 2 - s.t, v = 0, ns = nbrs(n, q), i, capW = MODES[s.mode].cap ? 160 : 90;
    if (trueEye(s, q, me)) return null;
    v += r.took.length * capW;
    for (i = 0; i < ns.length; i++) {   /* 단수였던 내 돌을 살림 */
      var x = ns[i];
      if (s.b[x] === me) { var g0 = group(s.b, n, x); if (g0.libs === 1 && r.libs >= 2) v += 70 * g0.stones.length; }
    }
    for (i = 0; i < ns.length; i++) {   /* 상대 단수 치기 */
      x = ns[i];
      if (r.b[x] === op) { var g1 = group(r.b, n, x); if (g1.libs === 1) v += 28 * g1.stones.length; else if (g1.libs === 2) v += 6; }
    }
    if (r.libs === 1 && !r.took.length) v -= 75 * r.size;   /* 내가 단수가 됨 */
    else if (r.libs === 2) v -= 6;
    v += Math.min(r.libs, 5) * 2;
    var row = Math.floor(q / n), col = q % n, edge = Math.min(row, col, n - 1 - row, n - 1 - col);
    v += edge === 0 ? -10 : edge === 1 ? -2 : edge <= 3 ? 5 : 2;
    var near = 0;
    for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
      var rr = row + dr, cc = col + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n && s.b[rr * n + cc]) near++;
    }
    v += near ? Math.min(near, 4) * 1.5 : (s.cnt < 6 ? 3 : -2);
    v += Math.random() * (lv === 'easy' ? 45 : lv === 'normal' ? 10 : 3);
    return v;
  }
  function cpu(s, lv) {
    var list = [], i;
    for (i = 0; i < s.n * s.n; i++) if (!s.b[i]) { var v = scoreMove(s, i, lv); if (v != null) list.push({ q: i, v: v }); }
    list.sort(function (a, b) { return b.v - a.v; });
    if (lv === 'hard' && list.length) {   /* 한 수 앞: 상대가 바로 잡거나 단수 칠 수 있으면 빼 줌 */
      var top = list.slice(0, 6);
      for (i = 0; i < top.length; i++) {
        var s2 = apply(s, { q: top[i].q }).s, worst = 0;
        for (var j = 0; j < s2.n * s2.n; j++) if (!s2.b[j]) { var r2 = tryPlace(s2, j); if (typeof r2 !== 'string' && r2.took.length) worst = Math.max(worst, r2.took.length * 90); }
        top[i].v -= worst * .7;
      }
      top.sort(function (a, b) { return b.v - a.v; });
      list = top.concat(list.slice(6));
    }
    var best = list[0];
    if (!best) return { pass: true };
    if (s.mode === 'area') {
      if (best.v < -15) return { pass: true };
      if (s.passes === 1) { var a = area(s).sc; if (a[s.t] > a[1 - s.t] && best.v < 40) return { pass: true }; }
      if (s.cnt > s.n * s.n * 1.3) return { pass: true };
    } else if (best.v < -40) return { pass: true };
    return { q: best.q };
  }

  /* ----- 그리기 ----- */
  function hoshi(n) {
    if (n === 9) return [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]];
    var a = n === 13 ? [3, 6, 9] : [3, 9, 15], out = [];
    a.forEach(function (x) { a.forEach(function (y) { out.push([x, y]); }); });
    return out;
  }
  function render(s, ui) {
    var n = s.n, V = MG * 2 + SP * (n - 1), h = '<rect x="0" y="5" width="' + V + '" height="' + V + '" rx="12" class="om-edge"/><rect x="0" y="0" width="' + V + '" height="' + V + '" rx="12" class="om-wood"/>' + PG_DUEL.grain(V, V), i;
    for (i = 0; i < n; i++) {
      var p = MG + i * SP;
      h += '<line x1="' + MG + '" y1="' + p + '" x2="' + (V - MG) + '" y2="' + p + '" class="om-ln"/><line x1="' + p + '" y1="' + MG + '" x2="' + p + '" y2="' + (V - MG) + '" class="om-ln"/>';
    }
    hoshi(n).forEach(function (a) { h += '<circle cx="' + (MG + a[0] * SP) + '" cy="' + (MG + a[1] * SP) + '" r="4" class="om-star"/>'; });
    var atari = {}, terr = ui.over && s.mode === 'area' ? area(s).terr : {};
    if (ui.help && !ui.over) for (i = 0; i < n * n; i++) if (s.b[i] && !atari[i]) { var g = group(s.b, n, i); if (g.libs === 1) g.stones.forEach(function (x) { atari[x] = 1; }); }
    var took = ui.last && ui.last.took ? ui.last.took : [];
    for (i = 0; i < n * n; i++) {
      var x = MG + (i % n) * SP, y = MG + Math.floor(i / n) * SP, v = s.b[i];
      h += '<g class="du-q" data-q="' + i + '"><rect x="' + (x - SP / 2) + '" y="' + (y - SP / 2) + '" width="' + SP + '" height="' + SP + '" fill="transparent"/>';
      if (v) h += '<circle cx="' + x + '" cy="' + y + '" r="17.5" class="' + (v === 1 ? 'om-b' : 'om-w') + '"/>';
      if (atari[i]) h += '<circle cx="' + x + '" cy="' + y + '" r="19" class="bd-atari"/>';
      if (terr[i]) h += '<rect x="' + (x - 7) + '" y="' + (y - 7) + '" width="14" height="14" class="' + (terr[i] === 1 ? 'om-b' : 'om-w') + '" opacity=".75"/>';
      if (took.indexOf(i) >= 0 && !v) h += '<circle cx="' + x + '" cy="' + y + '" r="9" class="bd-took"/>';
      if (ui.last && ui.last.q === i && v) h += '<circle cx="' + x + '" cy="' + y + '" r="5" class="du-lastdot"/>';
      if (ui.last && ui.last.q === i && !v) h += '<circle cx="' + x + '" cy="' + y + '" r="16" class="du-think"/>';
      if (ui.hint && ui.hint.q === i) h += '<circle cx="' + x + '" cy="' + y + '" r="16" class="du-hint"/>';
      if (s.ko === i && !ui.over) h += '<rect x="' + (x - 9) + '" y="' + (y - 9) + '" width="18" height="18" class="bd-ko"/>';
      if (ui.cur === i && ui.mine) h += '<rect x="' + (x - 18) + '" y="' + (y - 18) + '" width="36" height="36" rx="6" class="du-cur"/>';
      h += '</g>';
    }
    return h;
  }
  function myAtari(s) {
    var me = s.t + 1;
    for (var i = 0; i < s.n * s.n; i++) if (s.b[i] === me && group(s.b, s.n, i).libs === 1) return true;
    return false;
  }

  var S = {
    id: 'baduk', title: '바둑', mode: 'place', pass: true, passLabel: '쉬기(한 수 넘김)',
    lineup: '<span>' + stoneIcon(false) + '흑돌 먼저</span><span>' + stoneIcon(true) + '백돌</span>',
    rules: ['<b>흑돌</b>이 먼저, 번갈아 줄이 만나는 곳에 돌을 놓아요. 놓은 돌은 움직이지 않아요.',
      '돌 둘레(위 · 아래 · 옆)의 빈 곳이 <b>숨</b>이에요. 상대 돌의 숨을 모두 막으면 그 돌을 <b>잡아요</b>.',
      '<b>따먹기</b>: 정한 개수를 먼저 잡으면 이겨요. <b>집 세기</b>: 둘 다 [쉬기]를 하면 끝, 내 돌 + 내가 둘러싼 빈 곳이 많으면 이겨요(백은 덤 6.5).',
      '숨이 하나 남은 돌(<b>단수</b>)은 빨강 테로 보여요. 바로 되따기(<b>패</b>)는 한 수 쉬었다가 해요.'],
    opts: [{ key: 'size', label: '판 크기', def: 9, choices: [{ v: 9, t: '9줄 (처음)' }, { v: 13, t: '13줄' }, { v: 19, t: '19줄' }] },
      { key: 'mode', label: '놀이 방식', def: 'cap1', choices: [{ v: 'cap1', t: '따먹기 1개' }, { v: 'cap5', t: '따먹기 5개' }, { v: 'area', t: '집 세기' }] }],
    side: [{ name: '흑돌', short: '흑', icon: stoneIcon(false) }, { name: '백돌', short: '백', icon: stoneIcon(true) }],
    init: init, turn: function (s) { return s.t; }, apply: apply, end: end, cpu: cpu,
    resign: true,   /* 기권 단추(2026-12-08 사용자 요청, 장기와 같음) */
    ai: 'baduk',   /* 급수 컴퓨터 · 배우기(games/ai/baduk-ai.js) */
    mvText: function (s, m) { return m.pass ? '쉬기' : coord(s.n, m.q) + ' 자리'; },
    gradeOK: function (o) { return +o.size === 9; }, gradeWhy: '급수는 9줄 판에서만 매겨요(13 · 19줄은 연습).',
    can: function (s, q) { var r = tryPlace(s, q); return typeof r === 'string' ? r : true; },
    render: render, view: function (s) { var V = MG * 2 + SP * (s.n - 1); return [V, V + 6]; }, grid: function (s) { return { cols: s.n, rows: s.n }; },
    card: function (s, i) { return '<small>잡은 돌 <b>' + s.cap[i] + '</b>개' + (MODES[s.mode].cap ? ' / ' + MODES[s.mode].cap + '개' : i ? ' · 덤 ' + s.komi : '') + '</small>'; },
    warn: function (s) { return myAtari(s) ? '단수!' : ''; },
    say: function (s, ui) {
      if (s.passes === 1) return '상대가 쉬었어요. ' + (s.mode === 'area' ? '나도 <b>[쉬기]</b>를 누르면 끝나고 집을 세요.' : '나도 쉬면 끝나요.');
      return (ui.help && myAtari(s) ? '빨강 테 돌이 <b>단수</b>예요! 이어서 숨을 늘리거나, 상대를 먼저 잡아요. ' : '') + '돌을 놓을 곳을 누르세요.';
    },
    passAsk: '한 수 쉴까요? 둘 다 쉬면 끝나요.',
    helpLabel: '단수(숨 하나) 보기'
  };
  return { mount: function (host, ctx) { return PG_DUEL(host, ctx, S); }, _rules: { init: init, apply: apply, end: end, cpu: cpu, tryPlace: tryPlace, area: area, group: group, MODES: MODES } };
})();
