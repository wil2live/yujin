/* 울타리 길막기(2026-12-18) — 말을 한 칸 옮기거나 울타리를 놓아, 맞은편에 먼저 닿는 놀이(쿼리도와 비슷한 방식 — 이름 · 그림은 새로). 화면 틀은 party.js.
   2~4명, 판 7×7 · 9×9. 울타리는 두 칸 길이, 누구든 길을 완전히 막을 수는 없음.
   h[r*M+c] = (r, c) (r, c+1) 아래쪽 가로 울타리, v[r*M+c] = (r, c) (r+1, c) 오른쪽 세로 울타리 (M = N-1). goal: 0 위 · 1 아래 · 2 왼쪽 · 3 오른쪽 끝줄. */
window.QuoridorGame = (function () {
  var COL = ['#c8423a', '#2f6fb5', '#c07a12', '#8a55c0'], WHO = ['토끼', '곰', '고양이', '펭귄'];
  var LEFT = { 9: { 2: 10, 3: 7, 4: 5 }, 7: { 2: 7, 3: 5, 4: 4 } };
  var DIR = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  /* ---------- 규칙 ---------- */
  function newGame(seats, o) {
    var N = o.N, M = N - 1, m = M / 2, n = seats.length, i;
    /* 차례는 시계 방향: 아래 → (왼쪽) → 위 → (오른쪽) */
    var st = { b: [M, m, 0], l: [m, 0, 3], t: [0, m, 1], r: [m, M, 2] }, use = n === 2 ? ['b', 't'] : n === 3 ? ['b', 'l', 't'] : ['b', 'l', 't', 'r'];
    var G = { seats: seats, o: { N: N }, turn: Math.floor(Math.random() * n), pos: [], goal: [], left: [], h: [], v: [], own: {}, from: null, lastW: null, over: false, win: -1, moves: 0, starGiven: false };
    use.forEach(function (k) { G.pos.push([st[k][0], st[k][1]]); G.goal.push(st[k][2]); G.left.push(LEFT[N][n]); });
    for (i = 0; i < M * M; i++) { G.h.push(0); G.v.push(0); }
    return G;
  }
  function blocked(G, r, c, d) {
    var N = G.o.N, M = N - 1, q;
    if (d === 0) { r--; d = 1; } else if (d === 2) { c--; d = 3; }
    if (r < 0 || c < 0) return true;
    if (d === 1) { if (r >= M) return true; q = r * M + c; return !!((c < M && G.h[q]) || (c > 0 && G.h[q - 1])); }
    if (c >= M) return true;
    q = r * M + c; return !!((r < M && G.v[q]) || (r > 0 && G.v[q - M]));
  }
  function at(G, r, c) { for (var i = 0; i < G.pos.length; i++) if (G.pos[i][0] === r && G.pos[i][1] === c) return i; return -1; }
  /* 옮길 수 있는 칸: 옆 한 칸. 다른 말이 있으면 뛰어넘고, 그 뒤가 막혔으면 그 말의 양옆으로 */
  function steps(G, i) {
    var r = G.pos[i][0], c = G.pos[i][1], out = [];
    function add(a, b) { if (!out.some(function (x) { return x[0] === a && x[1] === b; })) out.push([a, b]); }
    for (var d = 0; d < 4; d++) {
      if (blocked(G, r, c, d)) continue;
      var a = r + DIR[d][0], b = c + DIR[d][1];
      if (at(G, a, b) < 0) { add(a, b); continue; }
      if (!blocked(G, a, b, d) && at(G, a + DIR[d][0], b + DIR[d][1]) < 0) { add(a + DIR[d][0], b + DIR[d][1]); continue; }
      (d < 2 ? [2, 3] : [0, 1]).forEach(function (e) { if (!blocked(G, a, b, e) && at(G, a + DIR[e][0], b + DIR[e][1]) < 0) add(a + DIR[e][0], b + DIR[e][1]); });
    }
    return out;
  }
  /* 그 끝줄까지 남은 칸 수(말은 없는 셈) — 모든 칸. 못 가면 99 */
  function distMap(G, goal) {
    var N = G.o.N, D = [], Q = [], i, r, c, d;
    for (i = 0; i < N * N; i++) D.push(99);
    for (i = 0; i < N; i++) { r = goal === 0 ? 0 : goal === 1 ? N - 1 : i; c = goal === 2 ? 0 : goal === 3 ? N - 1 : i; D[r * N + c] = 0; Q.push(r * N + c); }
    for (i = 0; i < Q.length; i++) {
      r = Math.floor(Q[i] / N); c = Q[i] % N;
      for (d = 0; d < 4; d++) if (!blocked(G, r, c, d)) { var q = (r + DIR[d][0]) * N + c + DIR[d][1]; if (D[q] === 99) { D[q] = D[Q[i]] + 1; Q.push(q); } }
    }
    return D;
  }
  function dist(G, i) { return distMap(G, G.goal[i])[G.pos[i][0] * G.o.N + G.pos[i][1]]; }
  /* 울타리를 놓을 수 있나 → '' 됨 | 'left' 없음 | 'hit' 겹침 | 'shut' 길이 완전히 막힘 */
  function wallErr(G, r, c, t) {
    var M = G.o.N - 1, q = r * M + c;
    if (!G.left[G.turn]) return 'left';
    if (r < 0 || c < 0 || r >= M || c >= M || G.h[q] || G.v[q]) return 'hit';
    if (t === 'h' ? (c > 0 && G.h[q - 1]) || (c < M - 1 && G.h[q + 1]) : (r > 0 && G.v[q - M]) || (r < M - 1 && G.v[q + M])) return 'hit';
    G[t][q] = 1;
    var shut = G.pos.some(function (p, i) { return dist(G, i) === 99; });
    G[t][q] = 0;
    return shut ? 'shut' : '';
  }
  function next(G) { G.turn = (G.turn + 1) % G.seats.length; }
  function reached(G, i) { var p = G.pos[i], g = G.goal[i], M = G.o.N - 1; return g === 0 ? p[0] === 0 : g === 1 ? p[0] === M : g === 2 ? p[1] === 0 : p[1] === M; }
  function move(G, to) { var i = G.turn; G.from = G.pos[i]; G.lastW = null; G.pos[i] = [to[0], to[1]]; if (reached(G, i)) { G.over = true; G.win = i; } else next(G); }
  function wall(G, r, c, t) { var q = r * (G.o.N - 1) + c; G[t][q] = 1; G.own[t + q] = G.turn; G.lastW = t + q; G.from = null; G.left[G.turn]--; next(G); }

  /* ---------- 컴퓨터: 내가 남은 칸과 남이 남은 칸의 차이를 봄. 쉬움 = 거의 앞으로만, 보통 = 다음 사람의 가장 좋은 답까지 봄(2명) ---------- */
  function value(G, me) {
    var mine = 0, min = 99, n = G.pos.length, threat = 0;
    for (var i = 0; i < n; i++) { var d = dist(G, i); if (i === me) mine = d; else { min = Math.min(min, d); threat += 10 * Math.exp(-d / 3); } }
    if (!mine) return 1000;
    if (!min) return -1000;
    if (n > 2) return .1 * G.left[me] - mine - threat;      /* 여럿이면 끝줄에 가까운 사람일수록 크게 막음 */
    return min - mine + .3 * G.left[me] - .3 * G.left[1 - me];
  }
  function tryOpt(G, o, fn) {
    var i = G.turn, v, q;
    if (o.to) { var p = G.pos[i]; G.pos[i] = o.to; v = fn(); G.pos[i] = p; }
    else { q = o.r * (G.o.N - 1) + o.c; G[o.t][q] = 1; G.left[i]--; v = fn(); G[o.t][q] = 0; G.left[i]++; }
    return v;
  }
  function options(G) {
    var out = steps(G, G.turn).map(function (p) { return { to: p }; }), M = G.o.N - 1;
    if (G.left[G.turn]) for (var r = 0; r < M; r++) for (var c = 0; c < M; c++) ['h', 'v'].forEach(function (t) { if (!wallErr(G, r, c, t)) out.push({ r: r, c: c, t: t }); });
    return out;
  }
  function cpuPick(G, lv) {
    var me = G.turn, ms = steps(G, me).map(function (p) { return { to: p }; }), D = distMap(G, G.goal[me]), N = G.o.N;
    ms.forEach(function (m) { m.v = -D[m.to[0] * N + m.to[1]] + Math.random() * .5; });
    ms.sort(function (a, b) { return b.v - a.v; });
    if (lv === 'easy') {
      var x = Math.random();
      if (ms.length && (x < .78 || !G.left[me])) return ms[0];
      if (ms.length && x < .86) return ms[Math.floor(Math.random() * ms.length)];
    }
    var all = options(G);
    all.forEach(function (o) { o.v = tryOpt(G, o, function () { return value(G, me); }) + Math.random() * .1; });
    all.sort(function (a, b) { return b.v - a.v; });
    if (lv === 'easy') { var ws = all.filter(function (o) { return o.t; }); return ws.length ? ws[Math.floor(Math.random() * Math.min(4, ws.length))] : all[0] || null; }      /* 가끔은 울타리도 */
    if ( !all.length || all[0].v > 900 || G.pos.length > 2) return all[0] || null;
    var best = null;
    all.slice(0, 10).forEach(function (o) {
      var v = tryOpt(G, o, function () {
        G.turn = 1 - me; var w = 1e9;
        options(G).forEach(function (a) { w = Math.min(w, tryOpt(G, a, function () { return value(G, me); })); });
        G.turn = me; return w;
      }) + Math.random() * .1;
      if (!best || v > best.v) best = { o: o, v: v };
    });
    return best.o;
  }

  /* ---------- 그림: 동물 말 ---------- */
  var EYES = '<circle cx="-4" cy="0" r="1.7" fill="#2a2018"/><circle cx="4" cy="0" r="1.7" fill="#2a2018"/>';
  var ANI = [
    '<ellipse cx="-5" cy="-13" rx="3.4" ry="8" fill="#fff"/><ellipse cx="5" cy="-13" rx="3.4" ry="8" fill="#fff"/><ellipse cx="-5" cy="-12" rx="1.5" ry="5" fill="#f5a8b8"/><ellipse cx="5" cy="-12" rx="1.5" ry="5" fill="#f5a8b8"/><circle cy="2" r="11" fill="#fff"/>' + EYES + '<path d="M-1.6,4 H1.6 L0,6Z" fill="#e0708a"/>',
    '<circle cx="-8" cy="-7" r="4.6" fill="#8a5a32"/><circle cx="8" cy="-7" r="4.6" fill="#8a5a32"/><circle cy="1" r="12" fill="#a8703f"/><ellipse cy="5.5" rx="5.4" ry="4.4" fill="#ecd0a8"/>' + EYES + '<ellipse cy="4" rx="2" ry="1.5" fill="#2a2018"/>',
    '<path d="M-11,-2 L-10,-15 L-2,-9Z M11,-2 L10,-15 L2,-9Z" fill="#f2c25a"/><circle cy="1" r="12" fill="#f2c25a"/>' + EYES + '<path d="M-1.5,4 H1.5 L0,5.8Z" fill="#b0563a"/><path d="M-12,4 H-7 M12,4 H7 M-11,8 L-7,6.5 M11,8 L7,6.5" stroke="#7a5216" stroke-width="1"/>',
    '<circle r="13" fill="#3c4a66"/><path d="M0,-5 C3,-10 10,-7 10,0 C10,8 5,11 0,11 C-5,11 -10,8 -10,0 C-10,-7 -3,-10 0,-5Z" fill="#fff"/>' + EYES + '<path d="M-2.6,4 H2.6 L0,7.4Z" fill="#f39a1f"/>'
  ];
  function pawn(i, cls) { return '<svg class="qrd-p ' + (cls || '') + '" viewBox="-21 -23 42 44" aria-hidden="true"><circle cy="0" r="19.5" fill="' + COL[i] + '" stroke="#fffdf6" stroke-width="2"/><g transform="translate(0 1.5) scale(.92)">' + ANI[i] + '</g></svg>'; }

  /* ---------- 화면 ---------- */
  function pc(x) { return (x * 100).toFixed(3) + '%'; }
  function wallPos(N, r, c, t) { var p = 1 / N; return t === 'h' ? 'left:' + pc((c + .06) * p) + ';top:' + pc((r + .9) * p) + ';width:' + pc(1.88 * p) + ';height:' + pc(.2 * p) : 'left:' + pc((c + .9) * p) + ';top:' + pc((r + .06) * p) + ';width:' + pc(.2 * p) + ';height:' + pc(1.88 * p); }
  function board(A) {
    var G = A.G, ui = A.ui, N = G.o.N, M = N - 1, p = 1 / N, me = A.me(), i, r, c, h = '<div class="qrd-w"><div class="qrd-o">';
    G.goal.forEach(function (g, i) { h += '<span class="qrd-g g' + g + (i === G.turn && !G.over ? ' now' : '') + '" style="background:' + COL[i] + '"></span>'; });
    h += '<div class="qrd-b">';
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) h += '<i class="qrd-c' + (G.from && G.from[0] === r && G.from[1] === c ? ' from' : '') + '" style="left:' + pc((c + .07) * p) + ';top:' + pc((r + .07) * p) + ';width:' + pc(.86 * p) + ';height:' + pc(.86 * p) + '"></i>';
    ['h', 'v'].forEach(function (t) { G[t].forEach(function (x, q) { if (x) h += '<i class="qrd-f' + (G.lastW === t + q ? ' last' : '') + '" style="' + wallPos(N, Math.floor(q / M), q % M, t) + ';background-color:' + COL[G.own[t + q]] + '"></i>'; }); });
    G.pos.forEach(function (x, i) { h += '<span class="qrd-m" style="left:' + pc(x[1] * p) + ';top:' + pc(x[0] * p) + ';width:' + pc(p) + ';height:' + pc(p) + '">' + pawn(i, i === G.turn && !G.over ? 'now' : '') + '</span>'; });
    if (me) {
      steps(G, G.turn).forEach(function (x) { h += '<button class="qrd-to' + (A.help ? ' on' : '') + '" type="button" data-g="go" data-v="' + x + '" aria-label="' + (x[0] + 1) + '줄 ' + (x[1] + 1) + '칸" style="left:' + pc((x[1] + .07) * p) + ';top:' + pc((x[0] + .07) * p) + ';width:' + pc(.86 * p) + ';height:' + pc(.86 * p) + ';color:' + COL[G.turn] + '"></button>'; });
      if (G.left[G.turn]) for (r = 0; r < M; r++) for (c = 0; c < M; c++) if (!G.h[r * M + c] && !G.v[r * M + c]) h += '<button class="qrd-x" type="button" data-g="post" data-v="' + r + ',' + c + '" aria-label="울타리 자리" style="left:' + pc((c + .72) * p) + ';top:' + pc((r + .72) * p) + ';width:' + pc(.56 * p) + ';height:' + pc(.56 * p) + '"></button>';
      if (ui.w) h += '<i class="qrd-f pre' + (ui.err ? ' bad' : '') + '" style="' + wallPos(N, ui.w.r, ui.w.c, ui.w.t) + ';background-color:' + COL[G.turn] + '"></i>';
    }
    return h + '</div></div></div>';
  }
  function layout(A) {
    var w = A.$('.qrd-w'), b = A.$('.qrd-o'); if (!w || !b) return;
    var z = Math.floor(Math.min(w.clientWidth, w.clientHeight)); b.style.width = b.style.height = z + 'px';
  }
  var ERR = { hit: '다른 울타리와 겹쳐요', shut: '길을 완전히 막을 수는 없어요', left: '울타리를 다 썼어요' };
  function info(A, i) { var G = A.G; return '<div class="qrd-i">' + pawn(i) + '<span class="qrd-l"><i style="background:' + COL[i] + '"></i>' + G.left[i] + '개</span>' + (A.help && !G.over ? '<span>남은 길 ' + dist(G, i) + '칸</span>' : '') + '</div>'; }
  function say(A) {
    var G = A.G, ui = A.ui;
    if (ui.busy) return '움직일 곳이 없어서 넘어가요.';
    if (ui.w) return ui.err ? '<b>' + ERR[ui.err] + '</b>. 돌리거나 다른 자리를 누르세요.' : '이 자리에 놓을까요? 한 번 더 누르면 <b>돌아가요</b>.';
    return '<b>칸</b>을 누르면 한 칸 가고, 칸 사이 <b>점</b>을 누르면 울타리를 놓아요. ' + ['맨 위', '맨 아래', '맨 왼쪽', '맨 오른쪽'][G.goal[G.turn]] + ' 줄까지 가면 이겨요!';
  }
  function ctl(A) {
    var ui = A.ui; if (!ui.w) return '';
    return '<button class="pty-btn" type="button" data-g="rot" data-v="">↻ 돌리기</button><button class="pty-btn" type="button" data-g="no" data-v="">취소</button><button class="pty-btn go" type="button" data-g="ok" data-v=""' + (ui.err ? ' disabled' : '') + '>울타리 놓기</button>';
  }
  function act(A, o) {
    var G = A.G, who = A.esc(A.seat().name), msg = o.to ? '한 칸 옮겼어요' : '울타리를 놓았어요';
    if (o.to) move(G, o.to); else wall(G, o.r, o.c, o.t);
    A.commit(who + ': ' + msg); A.ctx.fx && A.ctx.fx('put');
    A.begin();
  }
  function step(A) {
    var G = A.G, cpu = A.seat().kind === 'cpu';
    if (!steps(G, G.turn).length && (!G.left[G.turn] || !options(G).length)) { A.ui.busy = true; A.draw(); return A.later(function () { next(G); A.commit(); A.begin(); }, 1300); }
    if (cpu) return A.later(function () { act(A, cpuPick(G, A.seat().lv)); }, 700);
    A.focus(['.qrd-to']);
  }
  function tap(A, g, v) {
    if (!A.me()) return;
    var G = A.G, ui = A.ui, q = String(v).split(',').map(Number);
    function set(w) { ui.w = w; ui.err = wallErr(G, w.r, w.c, w.t); A.draw(); }
    if (g === 'go') { if (steps(G, G.turn).some(function (x) { return x[0] === q[0] && x[1] === q[1]; })) act(A, { to: q }); return; }
    if (g === 'post') {
      if (ui.w && ui.w.r === q[0] && ui.w.c === q[1]) return set({ r: q[0], c: q[1], t: ui.w.t === 'h' ? 'v' : 'h' });
      var t = ui.w ? ui.w.t : 'h'; if (wallErr(G, q[0], q[1], t) && !wallErr(G, q[0], q[1], t === 'h' ? 'v' : 'h')) t = t === 'h' ? 'v' : 'h';      /* 되는 쪽부터 보여 줌 */
      return set({ r: q[0], c: q[1], t: t });
    }
    if (!ui.w) return;
    if (g === 'rot') return set({ r: ui.w.r, c: ui.w.c, t: ui.w.t === 'h' ? 'v' : 'h' });
    if (g === 'no') { ui.w = null; return A.draw(); }
    if (g === 'ok' && !wallErr(G, ui.w.r, ui.w.c, ui.w.t)) act(A, ui.w);
  }
  function result(G) {
    var d = G.seats.map(function (s, i) { return i === G.win ? 0 : Math.max(1, dist(G, i)); }), r = d.map(function (x, i) { return i; }).sort(function (a, b) { return d[a] - d[b] || a - b; });
    return { win: [G.win], title: String(G.seats[G.win].name).replace(/[&<>"]/g, '') + ' 승리!', why: '맞은편 끝줄에 먼저 닿았어요',
      rows: r.map(function (i) { return { i: i, rank: 1 + d.filter(function (x) { return x < d[i]; }).length, val: i === G.win ? '도착!' : d[i] + '칸 남음' }; }) };
  }

  function mount(host, ctx) {
    return window.PG_PARTY(host, ctx, {
      id: 'quoridor', title: '울타리 길막기', titleHTML: '울타리 <em>길막기</em>', min: 2, max: 4, defN: 2, helpText: '갈 곳 · 남은 길 보기',
      lineup: '<div class="qrd-line">' + WHO.map(function (n, i) { return '<span>' + pawn(i) + n + '</span>'; }).join('') + '</div>',
      rules: ['내 차례에는 둘 중 하나! <b>말을 한 칸 옮기기</b>, 또는 <b>울타리 하나 놓기</b>.',
        '내 색 줄이 있는 <b>맞은편 끝줄</b>에 먼저 닿으면 이겨요.',
        '울타리는 두 칸 길이예요. 말은 울타리를 못 넘어가고, <b>길을 완전히 막을 수는 없어요</b>.',
        '바로 앞에 다른 말이 있으면 <b>뛰어넘어요</b>. 그 뒤가 막혔으면 옆으로 비켜 가요.'],
      opts: [{ key: 'N', label: '판은?', choices: [{ v: 7, t: '작은 판 7×7' }, { v: 9, t: '큰 판 9×9' }], def: 7 }],
      note: function (n, o) { return '울타리 ' + LEFT[o.N][n] + '개씩'; },
      newGame: newGame, color: function (i) { return COL[i]; }, board: board, layout: layout, info: info, say: say, ctl: ctl, step: step, tap: tap, result: result,
      score: function (A, i) { return i === A.G.win ? '도착!' : ''; }
    });
  }
  return { mount: mount, _rules: { newGame: newGame, steps: steps, dist: dist, distMap: distMap, wallErr: wallErr, blocked: blocked, move: move, wall: wall, next: next, options: options, cpuPick: cpuPick, result: result } };
})();
