/* 오목 — 15줄 판, 흑이 먼저, 가로 · 세로 · 대각선으로 다섯 개(이상)를 먼저 이으면 이김(쉬운 자유 규칙).
   도움 표시: 내가 이길 수 있는 곳(초록 테) · 막아야 할 곳(빨강 테). 컴퓨터는 줄 모양 점수로 둠(쉬움 · 보통 · 어려움).
   공통 틀 games/duel.js 를 씀. */
window.OmokGame = (function () {
  var N = 15, SP = 40, MG = 30, V = MG * 2 + SP * (N - 1);
  var DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
  function stoneIcon(w) { return '<svg class="du-ic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="' + (w ? '#fbf8ef' : '#26231f') + '" stroke="#26231f" stroke-width="2"/></svg>'; }

  function init() { var b = []; for (var i = 0; i < N * N; i++) b.push(0); return { b: b, t: 0, win: null, cnt: 0 }; }
  function lineAt(b, q, col) {   /* q 에 col 을 두었을 때 가장 긴 줄(5 이상이면 이김) */
    var r = Math.floor(q / N), c = q % N, best = null;
    for (var d = 0; d < 4; d++) {
      var dr = DIRS[d][0], dc = DIRS[d][1], cells = [q];
      for (var k = 1; k < N; k++) { var rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= N || cc < 0 || cc >= N || b[rr * N + cc] !== col) break; cells.push(rr * N + cc); }
      for (k = 1; k < N; k++) { rr = r - dr * k; cc = c - dc * k; if (rr < 0 || rr >= N || cc < 0 || cc >= N || b[rr * N + cc] !== col) break; cells.push(rr * N + cc); }
      if (cells.length >= 5 && (!best || cells.length > best.length)) best = cells;
    }
    return best;
  }
  function apply(s, m) {
    if (m.pass || s.b[m.q]) return null;
    var b = s.b.slice(), col = s.t + 1;
    b[m.q] = col;
    var line = lineAt(b, m.q, col);
    return { s: { b: b, t: 1 - s.t, win: line ? { side: s.t, line: line } : null, cnt: s.cnt + 1 }, last: { q: m.q }, note: coord(m.q) + '에 놓음' };
  }
  function coord(q) { return String.fromCharCode(65 + q % N) + (N - Math.floor(q / N)); }
  function end(s) {
    if (s.win) return { win: s.win.side, why: '돌 ' + s.win.line.length + '개를 한 줄로 이었어요!' };
    if (s.cnt >= N * N) return { win: null, why: '판이 꽉 찼어요.' };
    return null;
  }

  /* ----- 컴퓨터: 줄 모양 점수 ----- */
  function shape(b, q, col) {
    var r = Math.floor(q / N), c = q % N, sc = 0;
    for (var d = 0; d < 4; d++) {
      var dr = DIRS[d][0], dc = DIRS[d][1], cnt = 1, open = 0, k, rr, cc;
      for (k = 1; k < 6; k++) { rr = r + dr * k; cc = c + dc * k; if (rr < 0 || rr >= N || cc < 0 || cc >= N) break; var v = b[rr * N + cc]; if (v === col) cnt++; else { if (!v) open++; break; } }
      for (k = 1; k < 6; k++) { rr = r - dr * k; cc = c - dc * k; if (rr < 0 || rr >= N || cc < 0 || cc >= N) break; v = b[rr * N + cc]; if (v === col) cnt++; else { if (!v) open++; break; } }
      if (cnt >= 5) sc += 100000;
      else if (cnt === 4) sc += open === 2 ? 12000 : open ? 1500 : 0;
      else if (cnt === 3) sc += open === 2 ? 1300 : open ? 120 : 0;
      else if (cnt === 2) sc += open === 2 ? 110 : open ? 12 : 0;
      else sc += open === 2 ? 10 : open ? 2 : 0;
    }
    return sc;
  }
  function cands(b) {
    var out = [], any = false, i;
    for (i = 0; i < N * N; i++) if (b[i]) { any = true; break; }
    if (!any) return [Math.floor(N / 2) * N + Math.floor(N / 2)];
    for (i = 0; i < N * N; i++) {
      if (b[i]) continue;
      var r = Math.floor(i / N), c = i % N, near = false;
      for (var dr = -2; dr <= 2 && !near; dr++) for (var dc = -2; dc <= 2; dc++) {
        var rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < N && cc >= 0 && cc < N && b[rr * N + cc]) { near = true; break; }
      }
      if (near) out.push(i);
    }
    return out;
  }
  function valueOf(b, q, me, op, def) { return shape(b, q, me) + shape(b, q, op) * def; }
  function cpu(s, lv) {
    var me = s.t + 1, op = 2 - s.t, list = cands(s.b), sc = [], i;
    var def = lv === 'easy' ? .55 : .92, noise = lv === 'easy' ? 600 : lv === 'normal' ? 40 : 5;
    for (i = 0; i < list.length; i++) sc.push({ q: list[i], v: valueOf(s.b, list[i], me, op, def) + Math.random() * noise });
    sc.sort(function (a, c) { return c.v - a.v; });
    if (lv === 'hard') {   /* 앞을 한 번 더 봄: 내가 둔 뒤 상대가 가장 세게 둘 곳을 빼 줌 */
      var top = sc.slice(0, 8), best = null;
      for (i = 0; i < top.length; i++) {
        if (shape(s.b, top[i].q, me) >= 100000) return { q: top[i].q };
        var b2 = s.b.slice(); b2[top[i].q] = me;
        var rep = cands(b2), worst = 0;   /* 상대가 바로 이기거나 열린 넷을 만들 수 있으면 그 수는 피함 */
        for (var j = 0; j < rep.length; j++) { var t = shape(b2, rep[j], op); if (t > worst) worst = t; }
        var v = top[i].v - (worst >= 100000 ? 1e6 : worst >= 12000 ? 2500 : 0);
        if (!best || v > best.v) best = { q: top[i].q, v: v };
      }
      return best ? { q: best.q } : null;
    }
    if (lv === 'easy' && sc.length > 1 && Math.random() < .35) return { q: sc[Math.min(sc.length - 1, 1 + Math.floor(Math.random() * 3))].q };
    return sc.length ? { q: sc[0].q } : null;
  }

  /* ----- 그리기 ----- */
  function xy(q) { return [MG + (q % N) * SP, MG + Math.floor(q / N) * SP]; }
  function threats(s) {   /* 도움: 지금 차례가 이길 곳 · 막아야 할 곳 */
    var me = s.t + 1, op = 2 - s.t, win = {}, block = {};
    if (s.win) return { win: win, block: block };
    var list = cands(s.b);
    for (var i = 0; i < list.length; i++) {
      var q = list[i], b = s.b;
      b[q] = me; if (lineAt(b, q, me)) win[q] = 1;
      b[q] = op; if (lineAt(b, q, op)) block[q] = 1;
      b[q] = 0;
    }
    return { win: win, block: block };
  }
  function render(s, ui) {
    var h = '<rect x="0" y="5" width="' + V + '" height="' + V + '" rx="12" class="om-edge"/><rect x="0" y="0" width="' + V + '" height="' + V + '" rx="12" class="om-wood"/>' + PG_DUEL.grain(V, V), i, k;
    for (i = 0; i < N; i++) {
      var p = MG + i * SP;
      h += '<line x1="' + MG + '" y1="' + p + '" x2="' + (V - MG) + '" y2="' + p + '" class="om-ln"/><line x1="' + p + '" y1="' + MG + '" x2="' + p + '" y2="' + (V - MG) + '" class="om-ln"/>';
    }
    [[3, 3], [11, 3], [7, 7], [3, 11], [11, 11]].forEach(function (a) { h += '<circle cx="' + (MG + a[0] * SP) + '" cy="' + (MG + a[1] * SP) + '" r="4" class="om-star"/>'; });
    var th = ui.help && ui.mine ? threats(s) : { win: {}, block: {} }, wl = {};
    if (s.win) s.win.line.forEach(function (q) { wl[q] = 1; });
    for (i = 0; i < N * N; i++) {
      var c = xy(i), v = s.b[i];
      h += '<g class="du-q" data-q="' + i + '"><rect x="' + (c[0] - SP / 2) + '" y="' + (c[1] - SP / 2) + '" width="' + SP + '" height="' + SP + '" fill="transparent"/>';
      if (v) h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="17" class="' + (v === 1 ? 'om-b' : 'om-w') + (wl[i] ? ' om-wl' : '') + '"/>';
      else if (th.win[i]) h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="13" class="du-hint ok"/>';
      else if (th.block[i]) h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="13" class="du-hint no"/>';
      if (ui.last && ui.last.q === i && v) h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="5" class="du-lastdot"/>';
      if (ui.last && ui.last.q === i && !v) h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="16" class="du-think"/>';
      if (ui.cur === i && ui.mine) h += '<rect x="' + (c[0] - 18) + '" y="' + (c[1] - 18) + '" width="36" height="36" rx="6" class="du-cur"/>';
      h += '</g>';
    }
    void k;
    return h;
  }
  function count(s, col) { var n = 0; for (var i = 0; i < s.b.length; i++) if (s.b[i] === col) n++; return n; }

  var S = {
    id: 'omok', title: '오목', mode: 'place',
    lineup: '<span>' + stoneIcon(false) + '흑돌 먼저</span><span>' + stoneIcon(true) + '백돌</span>',
    rules: ['<b>흑돌</b>이 먼저, 번갈아 줄이 만나는 곳에 돌을 <b>하나씩</b> 놓아요.',
      '가로 · 세로 · 대각선으로 내 돌 <b>다섯 개</b>를 먼저 한 줄로 이으면 이겨요!',
      '상대가 네 개를 이으면 꼭 <b>막아요</b>. 도움 표시를 켜면 이길 곳은 <b>초록</b>, 막을 곳은 <b>빨강</b> 테가 보여요.'],
    side: [{ name: '흑돌', short: '흑', icon: stoneIcon(false) }, { name: '백돌', short: '백', icon: stoneIcon(true) }],
    init: init, turn: function (s) { return s.t; }, apply: apply, end: end, cpu: cpu,
    can: function (s, q) { return s.b[q] ? '이미 돌이 있어요' : true; },
    render: render, view: function () { return [V, V + 6]; }, grid: function () { return { cols: N, rows: N }; },
    card: function (s, i) { return '<small>놓은 돌 ' + count(s, i + 1) + '개</small>'; },
    say: function (s, ui) {
      var t = ui.help ? threats(s) : null, w = t && Object.keys(t.win).length, bl = t && Object.keys(t.block).length;
      return w ? '<b>초록 테</b>에 놓으면 바로 이겨요!' : bl ? '상대가 이기려고 해요! <b>빨강 테</b>를 막아요.' : '돌을 놓을 곳을 누르세요.';
    },
    helpLabel: '이길 곳 · 막을 곳 보기'
  };
  return { mount: function (host, ctx) { return PG_DUEL(host, ctx, S); }, _rules: { init: init, apply: apply, end: end, cpu: cpu, lineAt: lineAt, N: N } };
})();
