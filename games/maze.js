/* 움직이는 미로 — 남은 길 칸을 돌려 가장자리에서 밀어 넣어 길을 바꾸고, 이어진 길로 말을 옮겨 보물을 찾는 놀이.
   (라비린스와 비슷한 방식 — 이름 · 그림 · 테마는 새로 만듦)
   2~4명, 자리마다 식구 또는 컴퓨터(쉬움 · 보통). 7×7 판(고정 16칸 + 움직이는 33칸) + 남은 1칸, 보물 24가지.
   차례: ① 남은 칸을 돌린 뒤 12곳 중 한 곳으로 밀어 넣기(바로 앞 사람이 민 줄을 되밀기는 안 됨) ② 이어진 길로 말 옮기기(그대로 있어도 됨).
   내 보물을 차례로 모두 찾고 출발점에 먼저 돌아오면 이김.
   mount(host, ctx) → 정리 함수. 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.MazeGame = (function () {
  var N = 1, E = 2, S = 4, W = 8;
  var DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1], BIT = [N, E, S, W], OPP = [S, W, N, E];
  /* 움직이지 않는 칸(짝수 줄 · 짝수 칸): 모서리는 안쪽으로 꺾인 길, 나머지는 세 갈래 */
  var FIX = { 0: 6, 2: 14, 4: 14, 6: 12, 14: 7, 16: 7, 18: 14, 20: 13, 28: 7, 30: 11, 32: 13, 34: 13, 42: 3, 44: 11, 46: 11, 48: 9 };
  var FIXT = [2, 4, 14, 16, 18, 20, 28, 30, 32, 34, 44, 46];
  var HOME = [0, 48, 6, 42];
  var CPU = { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)' };
  var SEATC = ['#c8423a', '#2f6fb5', '#d49a12', '#8a55c0'];

  /* ---------- 규칙 ---------- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function rotO(o) { return ((o << 1) | (o >> 3)) & 15; }
  function isFixed(i) { return ((i / 7) | 0) % 2 === 0 && (i % 7) % 2 === 0; }
  function maxPer(n) { return Math.floor(24 / n); }
  function newGame(seats, per) {
    var n = seats.length, o = [], t = [], i, k;
    for (i = 0; i < 49; i++) { o.push(0); t.push(-1); }
    var ids = shuffle(range(24));
    for (k in FIX) o[+k] = FIX[k];
    for (i = 0; i < 12; i++) t[FIXT[i]] = ids[i];
    var pcs = [];
    for (i = 0; i < 12; i++) pcs.push({ o: 5, t: -1 });
    for (i = 0; i < 16; i++) pcs.push({ o: 3, t: i < 6 ? ids[12 + i] : -1 });
    for (i = 0; i < 6; i++) pcs.push({ o: 7, t: ids[18 + i] });
    shuffle(pcs);
    for (i = 0; i < pcs.length; i++) { var r = Math.floor(Math.random() * 4); while (r--) pcs[i].o = rotO(pcs[i].o); }
    var j = 0;
    for (i = 0; i < 49; i++) if (!isFixed(i)) { o[i] = pcs[j].o; t[i] = pcs[j].t; j++; }
    per = Math.min(per || maxPer(n), maxPer(n));
    var deal = shuffle(range(24)), goals = [], pos = [], found = [];
    for (i = 0; i < n; i++) { goals.push(deal.slice(i * per, (i + 1) * per)); pos.push(HOME[i]); found.push(0); }
    return { seats: seats, per: per, o: o, t: t, so: pcs[33].o, st: pcs[33].t, pos: pos, home: HOME.slice(0, n), goals: goals, found: found,
      turn: Math.floor(Math.random() * n), phase: 'push', ban: -1, lastP: -1, over: false, winner: -1, moves: 0, starGiven: false };
  }
  /* 밀어 넣는 곳 p(0~11): 위 · 오른쪽 · 아래 · 왼쪽 × 1 · 3 · 5 번째 줄. 넣는 쪽부터 반대쪽까지 칸 번호 */
  function line(p) {
    var sd = Math.floor(p / 3), k = 1 + 2 * (p % 3), L = [];
    for (var j = 0; j < 7; j++) L.push(sd === 0 ? j * 7 + k : sd === 1 ? k * 7 + 6 - j : sd === 2 ? (6 - j) * 7 + k : k * 7 + j);
    return L;
  }
  function oppP(p) { return ((Math.floor(p / 3) + 2) % 4) * 3 + p % 3; }
  /* B = { o, t, so, st, pos } — 실제 판(G)에도, 미리 해 보기 판에도 씀. 밀려 나간 말은 반대쪽 끝 칸으로 */
  function pushB(B, p) {
    var L = line(p), oo = B.o[L[6]], ot = B.t[L[6]];
    for (var j = 6; j > 0; j--) { B.o[L[j]] = B.o[L[j - 1]]; B.t[L[j]] = B.t[L[j - 1]]; }
    B.o[L[0]] = B.so; B.t[L[0]] = B.st; B.so = oo; B.st = ot;
    for (var i = 0; i < B.pos.length; i++) { var x = L.indexOf(B.pos[i]); if (x >= 0) B.pos[i] = x === 6 ? L[0] : L[x + 1]; }
  }
  function reach(o, from) {
    var seen = [], q = [from], out = [from], h = 0;
    seen[from] = 1;
    while (h < q.length) {
      var c = q[h++], r = (c / 7) | 0, cc = c % 7;
      for (var d = 0; d < 4; d++) {
        if (!(o[c] & BIT[d])) continue;
        var nr = r + DR[d], nc = cc + DC[d];
        if (nr < 0 || nr > 6 || nc < 0 || nc > 6) continue;
        var nb = nr * 7 + nc;
        if (seen[nb] || !(o[nb] & OPP[d])) continue;
        seen[nb] = 1; q.push(nb); out.push(nb);
      }
    }
    return out;
  }
  function target(G, s) { return G.found[s] < G.goals[s].length ? G.goals[s][G.found[s]] : -1; } /* -1 = 출발점으로 */
  function targetCell(G, B, s) { var tg = target(G, s); return tg < 0 ? G.home[s] : B.t.indexOf(tg); }
  function doPush(G, p) { pushB(G, p); G.ban = oppP(p); G.lastP = p; G.phase = 'move'; G.moves++; }
  function canMove(G, to) { return reach(G.o, G.pos[G.turn]).indexOf(to) >= 0; }
  function moveTo(G, to) {
    var s = G.turn, tg = target(G, s), res = { found: -1, win: false };
    G.pos[s] = to; G.moves++;
    if (tg >= 0 && G.t[to] === tg) { G.found[s]++; res.found = tg; }
    else if (tg < 0 && to === G.home[s]) { G.over = true; G.winner = s; res.win = true; }
    return res;
  }
  function nextTurn(G) { G.turn = (G.turn + 1) % G.seats.length; G.phase = 'push'; }

  /* 컴퓨터: 돌리기 × 밀어 넣을 곳을 모두 해 봄. 쉬움 = 보물에 닿는 수를 자주 놓침, 보통 = 다음 사람이 바로 찾지 못하게도 생각함 */
  function simB(G) { return { o: G.o.slice(), t: G.t.slice(), so: G.so, st: G.st, pos: G.pos.slice() }; }
  function rotList(o) {
    var out = [], x = o;
    for (var r = 0; r < 4; r++) {
      var dup = false; for (var i = 0; i < out.length; i++) if (out[i].o === x) dup = true;
      if (!dup) out.push({ r: r, o: x });
      x = rotO(x);
    }
    return out;
  }
  function manh(a, b) { return Math.abs(((a / 7) | 0) - ((b / 7) | 0)) + Math.abs(a % 7 - b % 7); }
  function bestCell(G, B, s) {
    var cells = reach(B.o, B.pos[s]), gc = targetCell(G, B, s), best = null;
    for (var i = 0; i < cells.length; i++) {
      var d = gc < 0 ? 0 : manh(cells[i], gc);
      if (!best || d < best.d || (d === best.d && Math.random() < .5)) best = { c: cells[i], d: d };
    }
    return { to: best.c, hit: gc >= 0 && best.d === 0, d: gc < 0 ? 7 : best.d, n: cells.length };
  }
  function allOpts(G, B0, s, ban) {
    var list = [], rl = rotList(B0.so);
    for (var a = 0; a < rl.length; a++) for (var p = 0; p < 12; p++) {
      if (p === ban) continue;
      var B = { o: B0.o.slice(), t: B0.t.slice(), so: rl[a].o, st: B0.st, pos: B0.pos.slice() };
      pushB(B, p);
      var bc = bestCell(G, B, s);
      list.push({ r: rl[a].r, p: p, to: bc.to, hit: bc.hit, d: bc.d, n: bc.n, B: B });
    }
    return list;
  }
  function canHit(G, B, s, ban) {
    var rl = rotList(B.so);
    for (var a = 0; a < rl.length; a++) for (var p = 0; p < 12; p++) {
      if (p === ban) continue;
      var C = { o: B.o.slice(), t: B.t.slice(), so: rl[a].o, st: B.st, pos: B.pos.slice() };
      pushB(C, p);
      var gc = targetCell(G, C, s);
      if (gc >= 0 && reach(C.o, C.pos[s]).indexOf(gc) >= 0) return true;
    }
    return false;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function cpuPlan(G, s, lv) {
    var list = allOpts(G, simB(G), s, G.ban), i;
    if (lv === 'easy') {
      var hits = list.filter(function (x) { return x.hit; });
      return hits.length && Math.random() < .55 ? pick(hits) : pick(list);
    }
    var goHome = target(G, s) < 0, nx = (s + 1) % G.seats.length, nxHome = target(G, nx) < 0;
    for (i = 0; i < list.length; i++) {
      var x = list[i];
      x.v = (x.hit ? 1000 : 100 - x.d * 9) + Math.min(x.n, 20) * .3 + Math.random();
      if (x.hit && goHome) { x.v += 1e6; continue; }
      var keep = x.B.pos[s]; x.B.pos[s] = x.to;
      if (canHit(G, x.B, nx, oppP(x.p))) x.v -= nxHome ? 2000 : 250;
      x.B.pos[s] = keep;
    }
    list.sort(function (a, b) { return b.v - a.v; });
    return list[0];
  }

  /* ---------- 그림 ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var TN = ['왕관', '열쇠', '별', '사과', '보석', '풍선', '하트', '달', '해', '꽃', '버섯', '물고기', '나비', '무당벌레', '선물', '아이스크림', '공', '음표', '로켓', '우산', '종', '케이크', '나뭇잎', '거북이'];
  var ART = [
    '<path d="M-7,5 L-8,-4 L-3.5,0 L0,-6 L3.5,0 L8,-4 L7,5Z" fill="#f2c51f" stroke="#b58a00" stroke-width="1" stroke-linejoin="round"/><circle cx="0" cy="2" r="1.4" fill="#e0413a"/>',
    '<circle cx="-4" cy="0" r="3.6" fill="none" stroke="#d29a12" stroke-width="2.2"/><path d="M-.5,0 H8 M5,0 V3.4 M7.4,0 V2.6" stroke="#d29a12" stroke-width="2.2" stroke-linecap="round"/>',
    '<path d="M0,-8 L2.3,-2.6 L8,-2.4 L3.6,1.2 L5,7 L0,3.8 L-5,7 L-3.6,1.2 L-8,-2.4 L-2.3,-2.6Z" fill="#f7c600" stroke="#c48a00" stroke-width=".9" stroke-linejoin="round"/>',
    '<path d="M0,-3.6 C3,-6 8,-4.6 7.4,1 C6.8,6 3,8.4 0,7 C-3,8.4 -6.8,6 -7.4,1 C-8,-4.6 -3,-6 0,-3.6Z" fill="#e0413a"/><path d="M0,-3.6 L.6,-7.4" stroke="#6b4a1e" stroke-width="1.3" stroke-linecap="round"/><path d="M1,-6 C3,-8.6 6,-8 6.4,-7 C5,-5.2 2.6,-5 1,-6Z" fill="#4c9a3c"/>',
    '<path d="M-7,-2.4 L-4,-6.4 H4 L7,-2.4 L0,7.6Z" fill="#3fb6d6" stroke="#1f7d99" stroke-width="1" stroke-linejoin="round"/><path d="M-7,-2.4 H7 M-2,-6.4 L-3,-2.4 L0,7.6 L3,-2.4 L2,-6.4" fill="none" stroke="#1f7d99" stroke-width=".8"/>',
    '<ellipse cx="0" cy="-2" rx="5.6" ry="6.4" fill="#ee5a8f"/><path d="M-1,4.2 L1,4.2 L0,5.6Z" fill="#c03a6c"/><path d="M0,5.6 C-1.6,7 1.6,8 0,9.6" fill="none" stroke="#6b6b5a" stroke-width=".8"/><ellipse cx="-2" cy="-4.4" rx="1.4" ry="2" fill="#fff" opacity=".5"/>',
    '<path d="M0,7 C-6,2.6 -8.4,-.6 -7.6,-3.8 C-6.8,-7 -2.4,-7.6 0,-4.2 C2.4,-7.6 6.8,-7 7.6,-3.8 C8.4,-.6 6,2.6 0,7Z" fill="#e0413a"/>',
    '<path d="M2,-7.6 A8,8 0 1,0 6.8,4.4 A6.4,6.4 0 1,1 2,-7.6Z" fill="#f2c51f" stroke="#c48a00" stroke-width=".8"/>',
    '<path d="M0,-9 V-6.6 M0,9 V6.6 M-9,0 H-6.6 M9,0 H6.6 M-6.4,-6.4 L-4.7,-4.7 M6.4,6.4 L4.7,4.7 M-6.4,6.4 L-4.7,4.7 M6.4,-6.4 L4.7,-4.7" stroke="#f28a1f" stroke-width="1.6" stroke-linecap="round"/><circle r="4.6" fill="#f7c600"/>',
    '<g fill="#ee7fa0"><circle cx="0" cy="-4.4" r="3.2"/><circle cx="4.2" cy="-1.4" r="3.2"/><circle cx="2.6" cy="3.6" r="3.2"/><circle cx="-2.6" cy="3.6" r="3.2"/><circle cx="-4.2" cy="-1.4" r="3.2"/></g><circle r="2.4" fill="#f7c600"/>',
    '<path d="M-8,0 C-8,-6 -4,-8 0,-8 C4,-8 8,-6 8,0Z" fill="#e0413a"/><rect x="-2.8" y="0" width="5.6" height="7" rx="1.6" fill="#f7ecd2" stroke="#c9b48a" stroke-width=".7"/><g fill="#fff"><circle cx="-4" cy="-3" r="1.4"/><circle cx="2" cy="-5.4" r="1.2"/><circle cx="4.6" cy="-2" r="1"/></g>',
    '<path d="M-5.4,0 L-9,-4 L-9,4Z" fill="#2f8fd0"/><path d="M-6,0 C-3,-5 4,-5 6.4,0 C4,5 -3,5 -6,0Z" fill="#2f8fd0"/><circle cx="3.2" cy="-1" r="1" fill="#fff"/><circle cx="3.4" cy="-1" r=".5" fill="#1a2a3a"/>',
    '<g fill="#8a4fc4"><ellipse cx="-4" cy="-3" rx="4" ry="4.4"/><ellipse cx="4" cy="-3" rx="4" ry="4.4"/></g><g fill="#c39ae8"><ellipse cx="-3.4" cy="3.6" rx="3" ry="3.2"/><ellipse cx="3.4" cy="3.6" rx="3" ry="3.2"/></g><rect x="-.8" y="-6" width="1.6" height="12" rx=".8" fill="#3a2a1e"/>',
    '<circle cx="0" cy="-5.4" r="3" fill="#2a2a1e"/><circle cx="0" cy="1" r="7" fill="#e0413a"/><path d="M0,-6 V8" stroke="#2a2a1e" stroke-width="1"/><g fill="#2a2a1e"><circle cx="-3.4" cy="-1" r="1.4"/><circle cx="3.4" cy="-1" r="1.4"/><circle cx="-3" cy="4" r="1.3"/><circle cx="3" cy="4" r="1.3"/></g>',
    '<rect x="-7" y="-3" width="14" height="10" rx="1" fill="#3f9d3a"/><rect x="-8" y="-5.6" width="16" height="3.4" rx="1" fill="#5ab84f"/><path d="M0,-5.6 V7" stroke="#f2c51f" stroke-width="2.2"/><path d="M0,-5.6 C-3,-9.6 -6,-7.4 -3.4,-5.6 M0,-5.6 C3,-9.6 6,-7.4 3.4,-5.6" fill="none" stroke="#f2c51f" stroke-width="1.4"/>',
    '<path d="M-4.6,0 L0,9 L4.6,0Z" fill="#d8a35a" stroke="#a6742e" stroke-width=".8" stroke-linejoin="round"/><circle cx="0" cy="-3" r="5" fill="#fbb7cc"/><circle cx="-1.6" cy="-4.6" r="1.2" fill="#fff" opacity=".6"/>',
    '<circle r="7.6" fill="#fff" stroke="#2a2a1e" stroke-width="1"/><path d="M0,-3 L2.9,-.9 L1.8,2.4 H-1.8 L-2.9,-.9Z" fill="#2a2a1e"/><path d="M0,-3 V-7.6 M2.9,-.9 L7.2,-2.2 M1.8,2.4 L4.4,6.2 M-1.8,2.4 L-4.4,6.2 M-2.9,-.9 L-7.2,-2.2" stroke="#2a2a1e" stroke-width=".9"/>',
    '<path d="M-1,5 V-7 L6,-8.4 V3" fill="none" stroke="#2f6fb5" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="-3.4" cy="5.4" rx="2.8" ry="2.2" fill="#2f6fb5"/><ellipse cx="3.6" cy="3.6" rx="2.8" ry="2.2" fill="#2f6fb5"/>',
    '<path d="M-2.6,1 L-5.6,5 L-2.6,4Z M2.6,1 L5.6,5 L2.6,4Z" fill="#e0413a"/><path d="M-1.6,4 L0,8.6 L1.6,4Z" fill="#f28a1f"/><path d="M0,-9 C4,-5.6 4,1 2.6,4 H-2.6 C-4,1 -4,-5.6 0,-9Z" fill="#e8eef5" stroke="#5a6b80" stroke-width=".9"/><circle cx="0" cy="-3" r="1.8" fill="#3fb6d6" stroke="#5a6b80" stroke-width=".7"/>',
    '<path d="M-8.4,0 C-8,-5.6 -4,-8 0,-8 C4,-8 8,-5.6 8.4,0 C7,-1.4 5,-1.4 4.2,0 C3,-1.4 1.2,-1.4 0,0 C-1.2,-1.4 -3,-1.4 -4.2,0 C-5,-1.4 -7,-1.4 -8.4,0Z" fill="#2f6fb5"/><path d="M0,0 V6.4 C0,8.6 -3,8.6 -3,6.4" fill="none" stroke="#5a4a3a" stroke-width="1.3" stroke-linecap="round"/>',
    '<path d="M-6.6,4.4 C-5.4,3 -5.4,0 -5.4,-1.4 C-5.4,-5 -3,-7 0,-7 C3,-7 5.4,-5 5.4,-1.4 C5.4,0 5.4,3 6.6,4.4Z" fill="#f2c51f" stroke="#b58a00" stroke-width=".9" stroke-linejoin="round"/><circle cx="0" cy="6" r="1.8" fill="#b58a00"/><circle cx="0" cy="-7.6" r="1.1" fill="#b58a00"/>',
    '<rect x="-7" y="-1" width="14" height="8" rx="1.2" fill="#f7dca8" stroke="#c49a5a" stroke-width=".8"/><path d="M-7,-1 C-5,2 -3,2 -2.4,-1 C-1,2 1,2 2.4,-1 C3,2 5,2 7,-1Z" fill="#fbb7cc"/><rect x="-.8" y="-6" width="1.6" height="5" fill="#5b9bd5"/><path d="M0,-6.4 C-1.4,-7.6 0,-9.2 0,-9.2 C0,-9.2 1.4,-7.6 0,-6.4Z" fill="#f28a1f"/>',
    '<path d="M-7,7 C-8,-2 -2,-7.6 7.6,-7.6 C7.6,2 2,8 -7,7Z" fill="#5a9e3a"/><path d="M-7,7 L4,-4" stroke="#2f6a26" stroke-width="1" stroke-linecap="round"/>',
    '<circle cx="7" cy="-1" r="2.2" fill="#8bc46a"/><g fill="#8bc46a"><circle cx="-4" cy="4.4" r="1.6"/><circle cx="4" cy="4.4" r="1.6"/><circle cx="-4" cy="-4.4" r="1.6"/><circle cx="4" cy="-4.4" r="1.6"/></g><ellipse cx="0" cy="0" rx="6" ry="4.6" fill="#3f9d3a"/><path d="M-3,-2 L0,-3.4 L3,-2 L3,1.4 L0,2.8 L-3,1.4Z" fill="#2f7a2e"/>'
  ];
  function tIcon(t, cls) { return '<svg class="mzg-ic ' + (cls || '') + '" viewBox="-10 -10 20 20" aria-hidden="true">' + ART[t] + '</svg>'; }
  /* 길 칸 그림(2026-12-06 사용자 요청 — '움직이는 칸 · 고정 칸 구분과 칸 경계가 모호, 적당히 입체로'):
     칸마다 판 바탕보다 조금 작게 그려 칸 사이에 짙은 틈(줄눈)이 보이게.
     움직이는 칸 = 밝은 덤불 블록(위 · 왼쪽 빛, 아래 · 오른쪽 그늘 + css 그림자로 판 위에 떠 보임).
     고정 칸 = 판에 박힌 어두운 돌판(납작, 안쪽 그늘, 네 모서리 못). 길은 테두리 있는 모래길(고정 칸은 조금 회색). */
  function pathD(o, g) {   /* g = 바깥으로 넓힐 값(테두리 층) */
    var a = 9 - g, b = 21 + g, d = 'M' + a + ',' + a + 'H' + b + 'V' + b + 'H' + a + 'Z';
    if (o & N) d += 'M' + a + ',0H' + b + 'V' + (9 + 1) + 'H' + a + 'Z';
    if (o & E) d += 'M' + (21 - 1) + ',' + a + 'H30V' + b + 'H' + (21 - 1) + 'Z';
    if (o & S) d += 'M' + a + ',' + (21 - 1) + 'H' + b + 'V30H' + a + 'Z';
    if (o & W) d += 'M0,' + a + 'H' + (9 + 1) + 'V' + b + 'H0Z';
    return d;
  }
  function tileSVG(o, fixed) {
    var h = '<svg class="mzg-ts' + (fixed ? ' mzg-fixt' : '') + '" viewBox="0 0 30 30" aria-hidden="true">';
    if (fixed) {
      h += '<rect x="1" y="1" width="28" height="28" rx="2" fill="#356a3b"/>' +
        '<rect x="1.7" y="1.7" width="26.6" height="26.6" rx="1.6" fill="none" stroke="#1a3a1e" stroke-width="1.6"/>' +
        '<path d="' + pathD(o, .9) + '" fill="#8a7648"/><path d="' + pathD(o, 0) + '" fill="#ded0a4"/>' +
        '<g fill="#d9c98f" stroke="#5e5030" stroke-width=".6"><circle cx="4.6" cy="4.6" r="1.4"/><circle cx="25.4" cy="4.6" r="1.4"/><circle cx="4.6" cy="25.4" r="1.4"/><circle cx="25.4" cy="25.4" r="1.4"/></g>';
    } else {
      h += '<rect x="1" y="1" width="28" height="28" rx="3.4" fill="#4c9a42"/>' +
        '<g fill="#3f8636"><circle cx="5" cy="5" r="2.3"/><circle cx="25" cy="5" r="2.3"/><circle cx="5" cy="25" r="2.3"/><circle cx="25" cy="25" r="2.3"/></g>' +
        '<path d="M2.2,26.5V4.6Q2.2,2.2,4.6,2.2H25.4" fill="none" stroke="#8fd27c" stroke-width="1.3" stroke-linecap="round"/>' +
        '<path d="M4.6,27.8H25.4Q27.8,27.8,27.8,25.4V4.6" fill="none" stroke="#2a5f26" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="' + pathD(o, .9) + '" fill="#b5934f"/><path d="' + pathD(o, 0) + '" fill="#f7e6b8"/>';
    }
    return h + '</svg>';
  }
  var ARW = ['▼', '◀', '▲', '▶'];

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var G = null, timers = [], offs = [], cpuP = -1, slideP = -1, ro = null;
    var help = ctx.load('maze_help', true), setup = ctx.load('maze_setup', null);
    var per = setup && setup.per != null ? setup.per : 5;

    function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save('maze_game', G && !G.over ? G : null); }

    host.innerHTML = '<div class="mzg board"><div class="mzg-body" id="mzBody"></div><div class="mzg-toast" id="mzToast" hidden></div></div>';
    var body = host.querySelector('#mzBody'), toastEl = host.querySelector('#mzToast'), toastT = null;
    function toast(msg, ms) {
      toastEl.innerHTML = msg; toastEl.hidden = false;
      if (toastT) clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1700);
    }

    /* ----- 자리 고르기 (다른 놀이와 같은 방식) ----- */
    /* 함께하기(2026-11-28, js/netplay.js) — 다른 기기 사람과 같은 판 */
    var np = PG_NETPLAY(ctx, {
      game: 'maze', title: '움직이는 미로', startText: '시작하기', el: body, box: host.firstChild, toast: toast,
      face: function (p) { return p.kind === 'p' ? ctx.avatar(p.avatar, 'mini') : '<span class="pgn-bot">🤖</span>'; },
      newGame: function (seats) { return newGame(seats); }, cur: function (g) { return g.turn; }, turnKey: function (g) { return (g.moves || 0) + ':' + g.turn; },
      state: function () { return G; },
      onGame: function (g, fresh) {
        clearTimers();
        var ov = body.querySelector('.mzg-over'); if (ov) ov.parentNode.removeChild(ov);
        if (fresh || !G) startGame(g, true); else { G = g; cpuP = -1; slideP = -1; }
        if (G.over) return finish(true);
        if (!fresh) beginTurn();
      },
      onLobby: function () { clearTimers(); G = null; },
      onExit: function () { showSetup(); }
    });
    function seatOptions() {
      var list = [], ppl = ctx.people();
      for (var i = 0; i < ppl.length; i++) list.push({ kind: 'p', id: ppl[i].id, name: ppl[i].name, avatar: ppl[i].avatar });
      np.options().forEach(function (o) { list.push(o); });
      list.push({ kind: 'cpu', lv: 'easy', name: CPU.easy });
      list.push({ kind: 'cpu', lv: 'normal', name: CPU.normal });
      return list;
    }
    function sameSeat(a, b) { return a.kind === b.kind && (a.kind === 'p' ? a.id === b.id : a.kind === 'r' ? a.uid === b.uid : a.lv === b.lv); }
    function freshSeats(n, old) {
      var opts = seatOptions(), out = [], me = null, i;
      for (i = 0; i < opts.length; i++) if (opts[i].kind === 'p' && opts[i].id === ctx.me) me = opts[i];
      for (i = 0; i < n; i++) {
        var keep = null;
        if (old && old[i]) for (var j = 0; j < opts.length; j++) if (sameSeat(opts[j], old[i])) keep = opts[j];
        out.push(keep || (i === 0 ? me || opts[0] : opts[opts.length - 2]));
      }
      return out;
    }
    var draft = setup && setup.seats ? freshSeats(setup.seats.length, setup.seats) : freshSeats(2);
    var pickOpen = null, focusSeat = null;
    function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="mzg-bot">' + (p.lv === 'easy' ? '🙂' : '🤖') + '</span>'; }

    function showSetup() {
      clearTimers(); G = null; cpuP = -1;
      var saved = ctx.load('maze_game', null), n = draft.length, i;
      var h = '<div class="mzg-setup"><h1>움직이는 <em>미로</em></h1><div class="mzg-strip">';
      for (i = 0; i < 8; i++) h += '<span>' + tIcon([0, 1, 2, 3, 12, 15, 18, 23][i]) + '</span>';
      h += '</div><ol class="mzg-rules">' +
        '<li>내 차례에는 먼저 <b>남은 길 칸을 돌려서</b> 가장자리 화살표 중 한 곳으로 <b>밀어 넣어요</b>. 한 줄이 밀리며 길이 바뀌어요.</li>' +
        '<li>그다음 <b>길이 이어진 곳까지 말을 옮겨요</b>. 그대로 있어도 돼요.</li>' +
        '<li>찾을 보물에 도착하면 다음 보물이 나와요. <b>보물을 모두 찾고 출발점에 먼저 돌아오면</b> 이겨요!</li>' +
        '<li>바로 앞 사람이 밀어 넣은 줄을 반대쪽에서 되밀 수는 없어요. 밀려 나간 말은 반대쪽 끝으로 나와요.</li>' +
        '<li><b>네 모서리에 못이 박힌 어두운 칸</b>은 판에 붙어 있어서 움직이지 않아요. 밝게 솟은 칸만 밀려 움직여요.</li></ol>' +
        '<div class="mzg-row"><span class="mzg-lbl">몇 명?</span>';
      for (var k = 2; k <= 4; k++) h += '<button class="mzg-opt' + (n === k ? ' on' : '') + '" type="button" data-n="' + k + '">' + k + '명</button>';
      h += '</div><div class="mzg-row"><span class="mzg-lbl">보물 몇 개씩?</span>';
      [3, 5, 0].forEach(function (v) { h += '<button class="mzg-opt' + (per === v ? ' on' : '') + '" type="button" data-per="' + v + '">' + (v ? v + '개' : '모두(' + maxPer(n) + '개)') + '</button>'; });
      h += '</div><div class="mzg-seats">';
      var opts = seatOptions();
      for (i = 0; i < n; i++) {
        var open = pickOpen === i;
        h += '<div class="mzg-seat' + (open ? ' open' : '') + '"><span class="mzg-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          '<div class="mzg-seat-w"><button class="mzg-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(draft[i].name) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
        if (open) {
          h += '<div class="mzg-pick" role="listbox">';
          for (var j = 0; j < opts.length; j++) {
            var cur = sameSeat(opts[j], draft[i]), other = -1;
            if (opts[j].kind !== 'cpu') for (var m = 0; m < n; m++) if (m !== i && sameSeat(opts[j], draft[m])) other = m;
            h += '<button class="mzg-pick-o' + (cur ? ' on' : '') + '" type="button" role="option" aria-selected="' + cur + '" data-sp="' + i + ',' + j + '">' + /* data-pick 은 공통 틀이 쓰는 이름이라 피함 */
              face(opts[j]) + '<span>' + esc(opts[j].name) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' +
              (cur ? '<i>✓</i>' : other >= 0 ? '<i>' + (other + 1) + '번 자리와 바꿈</i>' : '') + '</button>';
          }
          h += '</div>';
        }
        h += '</div></div>';
      }
      h += '</div><div class="mzg-go-row">' +
        (saved && saved.seats ? '<button class="mzg-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') +
        np.rejoinBtn('mzg-btn') +
        '<button class="mzg-btn go" type="button" data-act="start">' + (np.hasRemote(draft) ? '초대하고 대기실로 ▶' : '시작하기') + '</button></div>' +
        (np.hasRemote(draft) ? '<p class="pgn-note">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 모두 들어오면 시작해요.</p>' : '') + '</div>';
      body.className = 'mzg-body at-setup';
      body.innerHTML = h;
      var b = pickOpen != null ? body.querySelector('.mzg-pick-o.on') || body.querySelector('.mzg-pick-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.mzg-btn.go');
      focusSeat = null;
      if (b) b.focus();
    }

    /* ----- 놀이 화면 ----- */
    function startGame(g, fromNet) {
      G = g; cpuP = -1; slideP = -1;
      body.className = 'mzg-body at-game';
      body.innerHTML = '<div class="mzg-left" id="mzLeft"><div class="mzg-board" id="mzBoard"></div></div><div class="mzg-side" id="mzSide"></div>';
      if (ro) ro.disconnect();
      if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (G) focusKeep(drawBoard); }); ro.observe(body.querySelector('#mzLeft')); }
      if (!fromNet) saveGame();
      beginTurn();
    }
    function seat() { return G.seats[G.turn]; }
    function humanTurn() { return G && !G.over && seat().kind === 'p' && np.mine(seat()); }
    /* 2026-12-06 사용자 요청('휴대폰에서 판이 작음, 양옆을 꽉'): 휴대폰 세로는 둘레 화살표 띠를 얇게(칸의 0.34배) · 여백을 줄여 길 칸을 키움 */
    function phonePortrait() { return !!(window.matchMedia && matchMedia('(max-width:600px) and (orientation:portrait)').matches); }
    function arrowK() { return phonePortrait() ? .34 : .7; }
    function cellSize() {
      var left = body.querySelector('#mzLeft');
      if (!left) return 40;
      var pad = phonePortrait() ? 4 : 12, w = left.clientWidth - pad, h = left.clientHeight - pad;
      return Math.max(22, Math.floor(Math.min(w, h) / (7 + 2 * arrowK())));
    }
    function drawBoard() {
      var bd = body.querySelector('#mzBoard');
      if (!bd) return;
      var s = cellSize(), a = Math.round(s * arrowK()), me = humanTurn(), mv = me && G.phase === 'move', pushNow = me && G.phase === 'push';
      var rset = {}, tc = -1, i;
      if (G.phase === 'move' && !G.over) { var rc = reach(G.o, G.pos[G.turn]); for (i = 0; i < rc.length; i++) rset[rc[i]] = 1; }
      if (help && !G.over) tc = targetCell(G, G, G.turn);
      var slide = slideP >= 0 ? line(slideP) : [], sd = slideP >= 0 ? ['d', 'l', 'u', 'r'][Math.floor(slideP / 3)] : '';
      slideP = -1;
      bd.style.width = bd.style.height = (7 * s + 2 * a) + 'px';
      bd.style.fontSize = Math.round(s * .3) + 'px';
      var h = '';
      for (i = 0; i < 49; i++) {
        var r = (i / 7) | 0, c = i % 7, cls = 'mzg-tile';
        if (isFixed(i)) cls += ' fixed';
        if (help && rset[i] && !G.over) cls += ' can';
        if (i === tc) cls += ' goal';
        if (slide.indexOf(i) >= 0) cls += ' sl-' + sd;
        var en = mv;
        h += '<button class="' + cls + '" type="button" data-c="' + i + '" data-gr="' + (r + 1) + '" data-gc="' + (c + 1) + '"' + (en ? '' : ' disabled') +
          ' style="left:' + (a + c * s) + 'px;top:' + (a + r * s) + 'px;width:' + s + 'px;height:' + s + 'px" aria-label="' + (r + 1) + '줄 ' + (c + 1) + '칸' + (G.t[i] >= 0 ? ' ' + TN[G.t[i]] : '') + '">' + tileSVG(G.o[i], isFixed(i));
        for (var hm = 0; hm < G.home.length; hm++) if (G.home[hm] === i) h += '<span class="mzg-home" style="border-color:' + SEATC[hm] + '"></span>';
        if (G.t[i] >= 0) h += tIcon(G.t[i], 'tr');
        for (var p = 0; p < G.pos.length; p++) if (G.pos[p] === i) h += '<span class="mzg-pawn q' + p + (p === G.turn && !G.over ? ' now' : '') + '" style="background:' + SEATC[p] + '">' + (p + 1) + '</span>';
        h += '</button>';
      }
      for (var q = 0; q < 12; q++) {
        var side = Math.floor(q / 3), k = 1 + 2 * (q % 3), x, y, w, hh, gr, gc;
        if (side === 0) { x = a + k * s; y = 0; w = s; hh = a; gr = 0; gc = k + 1; }
        else if (side === 1) { x = a + 7 * s; y = a + k * s; w = a; hh = s; gr = k + 1; gc = 8; }
        else if (side === 2) { x = a + k * s; y = a + 7 * s; w = s; hh = a; gr = 8; gc = k + 1; }
        else { x = 0; y = a + k * s; w = a; hh = s; gr = k + 1; gc = 0; }
        var ban = q === G.ban, acls = 'mzg-ar' + (ban ? ' ban' : '') + (q === cpuP ? ' sel' : '') + (pushNow && !ban ? ' can' : '');
        h += '<button class="' + acls + '" type="button" data-p="' + q + '" data-gr="' + gr + '" data-gc="' + gc + '"' + (pushNow && !ban ? '' : ' disabled') +
          ' style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + hh + 'px" aria-label="' + ['위', '오른쪽', '아래', '왼쪽'][side] + ' ' + (k + 1) + '번째 줄에 밀어 넣기">' + (ban ? '✕' : ARW[side]) + '</button>';
      }
      bd.innerHTML = h;
    }
    function goalHTML(s) {
      var tg = target(G, s);
      if (tg < 0) return '<div class="mzg-goal home"><span class="mzg-home big" style="border-color:' + SEATC[s] + '"></span><div><small>보물을 모두 찾았어요!</small><b>출발점으로 돌아가요</b></div></div>';
      var onSpare = G.st === tg;
      return '<div class="mzg-goal">' + tIcon(tg, 'big') + '<div><small>찾을 보물 (' + (G.found[s] + 1) + '/' + G.goals[s].length + ')</small><b>' + TN[tg] + '</b>' +
        (onSpare && help ? '<small class="mzg-hint">남은 길 칸에 있어요!</small>' : '') + '</div></div>';
    }
    function foundHTML(s) {
      var h = '<div class="mzg-got">';
      for (var i = 0; i < G.goals[s].length; i++) h += i < G.found[s] ? tIcon(G.goals[s][i], 'got') : '<span class="mzg-q">?</span>';
      return h + '</div>';
    }
    function drawSide() {
      if (ctx.turn && !G.over) ctx.turn(seat());
      var side = body.querySelector('#mzSide'), s = seat(), i, h = '<div class="mzg-players">';
      for (i = 0; i < G.seats.length; i++) {
        var p = G.seats[i];
        h += '<div class="mzg-pl' + (i === G.turn && !G.over ? ' now' : '') + '"><div class="mzg-pl-h"><span class="mzg-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          face(p) + '<span class="mzg-pl-n">' + esc(p.name) + '</span>' + (i === G.turn && !G.over ? '<span class="mzg-pl-t">차례</span>' : '') +
          '<span class="mzg-pl-s">' + G.found[i] + '/' + G.goals[i].length + '</span></div>' + foundHTML(i) + '</div>';
      }
      h += '</div>';
      if (G.over) {
        side.innerHTML = h + '<div class="mzg-turn done">끝났어요</div><div class="mzg-go-row"><button class="mzg-btn" type="button" data-act="setup">처음 화면</button>' +
          (!np.active() || np.host() ? '<button class="mzg-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
        return;
      }
      h += '<div class="mzg-turn" style="background:' + SEATC[G.turn] + '">' + esc(s.name) + (s.kind === 'cpu' ? ' 생각 중…' : ' 차례') + '</div>' + goalHTML(G.turn);
      h += '<div class="mzg-spare"><div class="mzg-sp-t">' + tileSVG(G.so) + (G.st >= 0 ? tIcon(G.st, 'tr') : '') + '</div><div class="mzg-sp-r"><small>남은 길 칸</small>';
      if ((s.kind === 'p' && np.mine(s)) && G.phase === 'push') h += '<button class="mzg-btn" type="button" data-act="rot">↻ 돌리기</button>';
      h += '</div></div>';
      if ((s.kind === 'p' && np.mine(s))) {
        h += '<div class="mzg-say">' + sayText() + '</div>';
        if (G.phase === 'move') h += '<div class="mzg-ctl"><button class="mzg-btn go" type="button" data-act="stay">그대로 있기</button></div>';
      }
      h += '<div class="mzg-sys"><label class="mzg-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> 갈 수 있는 길 보기</label>' +
        '<button class="mzg-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>' +
        (np.active() && !G.over && !np.mine(seat()) ? '<p class="pgn-wait">' + np.waitText(G) + '</p>' : '') + np.tag();
      side.innerHTML = h;
    }
    function sayText() {
      if (G.phase === 'push') return '남은 길 칸을 <b>돌리고</b>, 판 둘레의 <b>화살표</b>를 눌러 밀어 넣으세요.';
      return '<b>갈 곳</b>을 누르세요. 길이 이어진 곳까지 갈 수 있어요.';
    }
    function draw() { drawBoard(); drawSide(); }
    function focusKeep(fn) {
      var a = document.activeElement, key = null;
      if (a && a.getAttribute) {
        if (a.getAttribute('data-c') != null) key = '[data-c="' + a.getAttribute('data-c') + '"]';
        else if (a.getAttribute('data-p') != null) key = '[data-p="' + a.getAttribute('data-p') + '"]';
        else if (a.getAttribute('data-act')) key = '[data-act="' + a.getAttribute('data-act') + '"]';
      }
      fn();
      if (key) { var el = body.querySelector(key); if (el && !el.disabled) el.focus(); }
    }
    function focusFor() {
      if (!humanTurn()) return;
      var f;
      if (G.phase === 'push') {
        f = body.querySelector('.mzg-ar:focus') ? null : body.querySelector('.mzg-ar.can');
      } else {
        var tc = targetCell(G, G, G.turn);
        f = (tc >= 0 && canMove(G, tc) ? body.querySelector('[data-c="' + tc + '"]') : null) || body.querySelector('[data-c="' + G.pos[G.turn] + '"]');
      }
      if (f) f.focus();
    }

    function beginTurn() {
      if (!G || G.over) return;
      var s = G.turn, p = G.seats[s];
      cpuP = -1;
      focusKeep(draw);
      if (!np.mine(p)) return;
      if (p.kind === 'p') return focusFor();
      later(function () {
        if (G.phase === 'move') return finishMove(bestCell(G, G, s).to); /* 밀고 나서 멈췄던 판을 이어 할 때 */
        var plan = cpuPlan(G, s, p.lv), steps = plan.r;
        function turnOne() {
          if (steps > 0) { steps--; G.so = rotO(G.so); drawSide(); return later(turnOne, 330); }
          cpuP = plan.p; drawBoard();
          later(function () {
            cpuP = -1; doPush(G, plan.p); slideP = plan.p; draw();
            later(function () { finishMove(plan.to); }, 800);
          }, 600);
        }
        turnOne();
      }, 650);
    }
    function finishMove(to) {
      var s = G.turn, p = G.seats[s], res = moveTo(G, to);
      if (res.win) return finish();
      if (res.found >= 0) {
        var left = G.goals[s].length - G.found[s];
        toast('🎉 ' + esc(p.name) + ': ' + TN[res.found] + '을(를) 찾았어요!' + (left ? ' 남은 보물 ' + left + '개' : ' 이제 출발점으로!'), 2200);
      }
      nextTurn(G);
      saveGame();
      beginTurn();
    }
    function humanPush(q) {
      if (!humanTurn() || G.phase !== 'push') return;
      if (q === G.ban) { toast('방금 밀어 넣은 줄은 되밀 수 없어요'); return; }
      doPush(G, q); slideP = q; saveGame();
      draw(); focusFor();
    }
    function humanMove(c) {
      if (!humanTurn() || G.phase !== 'move') return;
      if (!canMove(G, c)) { toast('길이 이어져 있지 않아요'); return; }
      finishMove(c);
    }
    function finish(remote) {
      G.over = true; cpuP = -1;
      var rank = [], i, hasHuman = false;
      for (i = 0; i < G.seats.length; i++) { rank.push(i); if (G.seats[i].kind === 'p' && np.mine(G.seats[i])) hasHuman = true; }
      rank.sort(function (x, y) { return (y === G.winner) - (x === G.winner) || G.found[y] - G.found[x]; });
      var star = false;
      if (np.active()) { if (!remote && np.mine(G.seats[G.turn])) saveGame(); if (hasHuman && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
      else if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; }
      if (!np.active()) ctx.save('maze_game', null);
      draw();
      var h = '<div class="mzg-over"><div class="mzg-over-b"><h2>' + esc(G.seats[G.winner].name) + ' 승리!</h2>' + (ctx.cheer ? ctx.cheer([G.seats[G.winner]], G.seats) : '') +
        '<p class="mzg-why">보물 ' + G.goals[G.winner].length + '개를 모두 찾고 출발점에 먼저 돌아왔어요</p><ol>';
      for (i = 0; i < rank.length; i++) {
        var si = rank[i];
        h += '<li><div class="mzg-pl-h"><span class="mzg-no" style="background:' + SEATC[si] + '">' + (i + 1) + '등</span>' + face(G.seats[si]) +
          '<span class="mzg-pl-n">' + esc(G.seats[si].name) + '</span><b>보물 ' + G.found[si] + '/' + G.goals[si].length + '</b></div>' + foundHTML(si) + '</li>';
      }
      h += '</ol>' + (star ? '<p class="mzg-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
        '<div class="mzg-go-row"><button class="mzg-btn" type="button" data-act="look">판 보기</button><button class="mzg-btn" type="button" data-act="setup">처음 화면</button>' +
        (!np.active() || np.host() ? '<button class="mzg-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
      var ov = document.createElement('div'); ov.innerHTML = h;
      body.appendChild(ov.firstChild);
      var gbtn = body.querySelector('.mzg-over .go'); if (gbtn) gbtn.focus();
    }

    /* ----- 누르기 ----- */
    on(host, 'click', function (e) {
      var b = e.target.closest('[data-n],[data-per],[data-seat],[data-sp],[data-act],[data-p],[data-c]');
      if (!G && pickOpen != null && !e.target.closest('.mzg-seat.open')) {
        var was = pickOpen; pickOpen = null;
        if (!b) { focusSeat = was; return showSetup(); }
      }
      if (!b || b.disabled) return;
      var d = b.dataset || {};
      if (d.n) { pickOpen = null; draft = freshSeats(+d.n, draft); return showSetup(); }
      if (d.per != null) { per = +d.per; return showSetup(); }
      if (d.seat) {
        var si = +d.seat;
        if (pickOpen === si) { pickOpen = null; focusSeat = si; } else pickOpen = si;
        return showSetup();
      }
      if (d.sp) {
        var pk = d.sp.split(','), pi = +pk[0], opt = seatOptions()[+pk[1]];
        if (opt.kind !== 'cpu') for (var m = 0; m < draft.length; m++) if (m !== pi && sameSeat(opt, draft[m])) draft[m] = draft[pi];
        draft[pi] = opt; pickOpen = null; focusSeat = pi;
        return showSetup();
      }
      if (d.act === 'again' && np.active()) { if (np.host()) np.again(); return; }
      if (d.act === 'start' && np.hasRemote(draft)) return np.start(draft);
      if (d.act === 'start' || d.act === 'again') {
        if (d.act === 'start') ctx.save('maze_setup', { seats: draft, per: per });
        var seats = d.act === 'again' && G ? G.seats : draft, pr = d.act === 'again' && G ? G.per : per;
        return startGame(newGame(seats.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; }), pr));
      }
      if (d.act === 'resume') { var sv = ctx.load('maze_game', null); if (sv) startGame(sv); return; }
      if (d.act === 'setup') {
        if (np.active()) { np.leave(G); return; }
        if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
        if (ro) { ro.disconnect(); ro = null; }
        return showSetup();
      }
      if (d.act === 'look') { var ov = body.querySelector('.mzg-over'); if (ov) ov.parentNode.removeChild(ov); return; }
      if (d.act === 'help') return;
      if (!humanTurn()) return;
      if (d.act === 'rot') { if (G.phase === 'push' && humanTurn()) { G.so = rotO(G.so); saveGame(); focusKeep(drawSide); } return; }
      if (d.act === 'stay') return humanMove(G.pos[G.turn]);
      if (d.p != null) return humanPush(+d.p);
      if (d.c != null) humanMove(+d.c);
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save('maze_help', help); if (G) focusKeep(draw); }
    });
    on(window, 'resize', function () { if (G && !window.ResizeObserver) focusKeep(drawBoard); });
    /* 리모컨 · 자판: 판 위에서는 화살표로 가까운 칸 · 화살표 버튼으로, 판 오른쪽 끝에서 → 는 옆 칸 버튼으로, 옆 칸에서 ← 는 판으로 */
    on(document, 'keydown', function (e) {
      if (!G && pickOpen != null) {
        var os = [].slice.call(body.querySelectorAll('.mzg-pick-o')), at = os.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
        return;
      }
      if (!G || G.over) return;
      var dir = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      var a = document.activeElement;
      if (!dir || !a || !body.contains(a)) return;
      if (a.getAttribute('data-gr') != null) {
        var r0 = +a.getAttribute('data-gr'), c0 = +a.getAttribute('data-gc'), best = null, bs = 1e9;
        [].slice.call(body.querySelectorAll('.mzg-board [data-gr]:not([disabled])')).forEach(function (el) {
          var dr = +el.getAttribute('data-gr') - r0, dc = +el.getAttribute('data-gc') - c0, along = dr * dir[0] + dc * dir[1];
          if (along <= 0) return;
          var sc = along + Math.abs(dir[0] ? dc : dr) * 2.5;
          if (sc < bs) { bs = sc; best = el; }
        });
        e.preventDefault();
        if (best) best.focus();
        else if (dir[1] === 1 || dir[0] === 1) { var f = body.querySelector('.mzg-side button:not([disabled])'); if (f) f.focus(); }
      } else if (a.closest('.mzg-side')) {
        var list = [].slice.call(body.querySelectorAll('.mzg-side button:not([disabled]),.mzg-side input')), i = list.indexOf(a);
        if (dir[1] === -1) { e.preventDefault(); var bb = body.querySelector('.mzg-ar.can') || body.querySelector('.mzg-tile:not([disabled])'); if (bb) bb.focus(); }
        else if (dir[0] && i >= 0) { e.preventDefault(); var t = list[Math.max(0, Math.min(list.length - 1, i + dir[0]))]; if (t) t.focus(); }
      }
    });

    var meOpt = null; seatOptions().forEach(function (o) { if (o.kind === 'p' && o.id === ctx.me) meOpt = o; });
    if (!np.boot(meOpt || seatOptions()[0])) showSetup();
    return function () {
      var wasNet = np.active();
      np.destroy();
      clearTimers(); if (toastT) clearTimeout(toastT);
      if (ro) ro.disconnect();
      if (G && !G.over && !wasNet) saveGame();
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }

  return { mount: mount, _rules: { newGame: newGame, line: line, oppP: oppP, pushB: pushB, doPush: doPush, reach: reach, target: target, targetCell: targetCell,
    moveTo: moveTo, nextTurn: nextTurn, canMove: canMove, cpuPlan: cpuPlan, rotO: rotO, isFixed: isFixed } };
})();
