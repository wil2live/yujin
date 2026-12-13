/* 한양 거상 — 조선 장터에서 물건을 모아 상점을 사고, 귀인을 모셔 먼저 15점을 넘기는 놀이.
   (스플렌더와 비슷한 방식 — 이름 · 그림 · 테마는 새로 만듦. 옛 판은 docs\지운 코드\yujin-math_한양거상옛판_20261128.js)
   2026-11-28 사용자 요청: 움직이는 미로와 같은 화면 구성(처음 화면 · 자리 목록 · 판 + 옆 칸 · 끝 화면)으로 다시 만들고 컴퓨터(초급 · 중급 · 고급)를 넣음.
   2~4명, 자리마다 식구 또는 컴퓨터. 차례마다 ① 서로 다른 물건 3개 ② 같은 물건 2개(4개 이상 남았을 때) ③ 상점 찜하기(금 1개, 3장까지) ④ 상점 사기 중 하나.
   mount(host, ctx) → 정리 함수. 스탠바이미 엔진에 맞춰 aspect-ratio · inset · cq · :has 를 쓰지 않습니다. */
window.HanyangGame = (function () {
  var GC = ['w', 'b', 'r', 'g', 'k'], ALL = ['w', 'b', 'r', 'g', 'k', 'y'];
  var GN = { w: '백자', b: '청자', r: '비단', g: '인삼', k: '먹', y: '금' };
  var CPU = { easy: '컴퓨터(초급)', normal: '컴퓨터(중급)', hard: '컴퓨터(고급)' };
  var BOT = { easy: '🙂', normal: '🤖', hard: '🧠' };
  var SEATC = ['#a8322d', '#2d4a7a', '#2f6b4f', '#b8861c'];
  var TIERN = ['장수', '객주', '거상'];
  /* 단계마다 비용 모양 [[비용들], 점수] — 물건마다 같은 모양을 돌려 씀(옛 판과 같음) */
  var PAT = [
    [[[1, 1, 1, 1], 0], [[2, 1, 1], 0], [[2, 2], 0], [[3], 0], [[1, 2, 2], 0], [[2, 1], 0], [[3, 1], 0], [[4], 1]],
    [[[3, 2, 2], 1], [[2, 3, 3], 1], [[4, 2, 1], 2], [[5], 2], [[5, 3], 2], [[6], 3]],
    [[[3, 3, 4, 4], 3], [[7], 4], [[5, 4, 3], 4], [[7, 3], 5]]];
  var NOBLEN = ['영의정', '좌의정', '우의정', '대제학', '암행어사', '관찰사', '판서', '도승지', '병마절도사', '어의'];

  /* ---------- 규칙 ---------- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function makeCards() {
    var decks = [[], [], []];
    PAT.forEach(function (pats, t) {
      GC.forEach(function (c, ci) {
        pats.forEach(function (pp, j) {
          var others = GC.filter(function (x) { return x !== c; }), rot = (j + ci) % 4;
          var o = others.slice(rot).concat(others.slice(0, rot)), cost = {};
          pp[0].forEach(function (a, k) { cost[o[k]] = a; });
          decks[t].push({ c: c, p: pp[1], cost: cost, t: t, name: GN[c] + ' ' + TIERN[t], id: t + c + j });
        });
      });
    });
    return decks;
  }
  function makeNobles() {
    var out = [], i, r;
    for (i = 0; i < 5; i++) { r = {}; r[GC[i]] = 4; r[GC[(i + 1) % 5]] = 4; out.push({ req: r }); }
    for (i = 0; i < 5; i++) { r = {}; r[GC[i]] = 3; r[GC[(i + 2) % 5]] = 3; r[GC[(i + 3) % 5]] = 3; out.push({ req: r }); }
    return out.map(function (n, k) { return { req: n.req, name: NOBLEN[k] }; });
  }
  function zero(y) { var o = { w: 0, b: 0, r: 0, g: 0, k: 0 }; if (y) o.y = 0; return o; }
  function newGame(seats) {
    var n = seats.length, per = { 2: 4, 3: 5, 4: 7 }[n], decks = makeCards().map(shuffle), pl = [];
    for (var i = 0; i < n; i++) pl.push({ tok: zero(true), bonus: zero(false), cards: [], res: [], nobles: [] });
    return { seats: seats, n: n, decks: decks, market: decks.map(function (d) { return d.splice(0, 4); }),
      nobles: shuffle(makeNobles()).slice(0, n + 1), bank: { w: per, b: per, r: per, g: per, k: per, y: 5 }, pl: pl,
      cur: 0, phase: 'act', last: false, over: false, moves: 0, turns: 0, starGiven: false };
  }
  function pts(P) { var s = 3 * P.nobles.length; for (var i = 0; i < P.cards.length; i++) s += P.cards[i].p; return s; }
  function tokTotal(P) { var s = 0; for (var i = 0; i < ALL.length; i++) s += P.tok[ALL[i]]; return s; }
  function needGold(P, card) { var g = 0; GC.forEach(function (x) { var n = Math.max(0, (card.cost[x] || 0) - P.bonus[x]); g += Math.max(0, n - P.tok[x]); }); return g; }
  function canBuy(P, card) { return !!card && needGold(P, card) <= P.tok.y; }
  function cardAt(G, src) { var P = G.pl[G.cur]; return src.from === 'm' ? G.market[src.t][src.i] : src.from === 'r' ? P.res[src.i] : G.decks[src.t][0]; }
  /* 고른 물건이 맞는지: 서로 다른 1~3개(남은 것만) 또는 같은 것 2개(4개 이상 남았을 때). 금은 못 가져옴 */
  function takeOK(G, sel) {
    if (!sel.length || sel.length > 3) return false;
    for (var i = 0; i < sel.length; i++) if (sel[i] === 'y' || GC.indexOf(sel[i]) < 0) return false;
    if (sel.length === 2 && sel[0] === sel[1]) return G.bank[sel[0]] >= 4;
    for (i = 0; i < sel.length; i++) { if (G.bank[sel[i]] < 1) return false; for (var j = 0; j < i; j++) if (sel[j] === sel[i]) return false; }
    return true;
  }
  function doTake(G, sel) { var P = G.pl[G.cur]; sel.forEach(function (c) { G.bank[c]--; P.tok[c]++; }); return after(G); }
  function doBuy(G, src) {
    var P = G.pl[G.cur], card = cardAt(G, src);
    GC.forEach(function (x) {
      var n = Math.max(0, (card.cost[x] || 0) - P.bonus[x]), pay = Math.min(n, P.tok[x]);
      P.tok[x] -= pay; G.bank[x] += pay; var g = n - pay; P.tok.y -= g; G.bank.y += g;
    });
    P.cards.push(card); P.bonus[card.c]++;
    if (src.from === 'm') refill(G, src.t, src.i); else P.res.splice(src.i, 1);
    return after(G, { buy: card });
  }
  function doReserve(G, src) {
    var P = G.pl[G.cur], card, gold = false;
    if (src.from === 'm') { card = G.market[src.t][src.i]; refill(G, src.t, src.i); } else card = G.decks[src.t].shift();
    P.res.push(card);
    if (G.bank.y > 0) { G.bank.y--; P.tok.y++; gold = true; }
    return after(G, { res: card, gold: gold, hidden: src.from === 'd' });
  }
  function refill(G, t, i) { G.market[t][i] = G.decks[t].length ? G.decks[t].shift() : null; }
  function after(G, ev) {
    ev = ev || {}; G.moves++;
    if (tokTotal(G.pl[G.cur]) > 10) { G.phase = 'discard'; ev.discard = true; return ev; }
    return endTurn(G, ev);
  }
  function doDiscard(G, c) {
    var P = G.pl[G.cur]; P.tok[c]--; G.bank[c]++;
    if (tokTotal(P) <= 10) return endTurn(G, {});
    return null;
  }
  function doPass(G) { G.moves++; return endTurn(G, { pass: true }); }
  function nobleOK(P, nb) { for (var i = 0; i < GC.length; i++) if (P.bonus[GC[i]] < (nb.req[GC[i]] || 0)) return false; return true; }
  function endTurn(G, ev) {
    var P = G.pl[G.cur];
    for (var k = 0; k < G.nobles.length; k++) if (nobleOK(P, G.nobles[k])) { ev.noble = G.nobles[k]; P.nobles.push(G.nobles[k]); G.nobles.splice(k, 1); break; }
    if (pts(P) >= 15 && !G.last) { G.last = true; ev.hit15 = true; }
    ev.who = G.cur;
    G.phase = 'act'; G.cur = (G.cur + 1) % G.n; G.turns++;
    if (G.last && G.cur === 0) { G.over = true; ev.over = true; }
    return ev;
  }
  function ranking(G) {
    var r = []; for (var i = 0; i < G.n; i++) r.push(i);
    r.sort(function (a, b) { return pts(G.pl[b]) - pts(G.pl[a]) || G.pl[a].cards.length - G.pl[b].cards.length || a - b; });
    return r;
  }
  function anyTake(G) { for (var i = 0; i < GC.length; i++) if (G.bank[GC[i]] > 0) return true; return false; }

  /* ---------- 컴퓨터 ----------
     초급 = 살 수 있으면 자주 사고, 아니면 대충 물건을 가져옴(가끔 아무 상점이나 찜).
     중급 = 상점 하나를 목표로 정해 그 물건을 모으고, 살 수 있는 상점 중 가장 좋은 것을 바로 삼.
     고급 = 목표 세 개를 함께 보며 점수 · 할인 · 귀인을 따지고, 15점이 되는 상점은 꼭 사고, 남이 15점을 넘길 상점은 미리 찜해 막음. */
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function missing(P, card) {
    var m = { tot: 0, max: 0 };
    GC.forEach(function (x) { var s = Math.max(0, Math.max(0, (card.cost[x] || 0) - P.bonus[x]) - P.tok[x]); m[x] = s; m.tot += s; if (s > m.max) m.max = s; });
    m.gold = Math.max(0, m.tot - P.tok.y);
    return m;
  }
  function turnsFor(m) { if (!m.gold) return 0; return Math.max(Math.ceil(m.gold / 3), Math.ceil(Math.min(m.max, m.gold) / 2)); }
  function nobleGain(G, P, c) { /* c 할인이 하나 늘면 바로 오는 귀인 점수 */
    var b = {}; GC.forEach(function (x) { b[x] = P.bonus[x]; }); b[c]++;
    for (var k = 0; k < G.nobles.length; k++) {
      var ok = true; for (var i = 0; i < GC.length; i++) if (b[GC[i]] < (G.nobles[k].req[GC[i]] || 0)) ok = false;
      if (ok) return 3;
    }
    return 0;
  }
  function sources(G, pi) { /* 살 수 있는 후보: 가운데 상점 + 내 찜 */
    var out = [], P = G.pl[pi];
    for (var t = 0; t < 3; t++) for (var i = 0; i < 4; i++) if (G.market[t][i]) out.push({ src: { from: 'm', t: t, i: i }, card: G.market[t][i] });
    for (i = 0; i < P.res.length; i++) out.push({ src: { from: 'r', i: i }, card: P.res[i], own: true });
    return out;
  }
  function cardValue(G, pi, card, lv) {
    var P = G.pl[pi], my = pts(P), late = Math.min(1, my / 15), v, c = card.c, use = 0, k, x;
    var cs = sources(G, pi);
    for (k = 0; k < cs.length; k++) if (cs[k].card !== card && (cs[k].card.cost[c] || 0) > P.bonus[c]) use += cs[k].card.p ? 1 : .6;
    var ng = nobleGain(G, P, c), close = 0;
    if (lv === 'hard') for (k = 0; k < G.nobles.length; k++) {
      var nb = G.nobles[k];
      if ((nb.req[c] || 0) > P.bonus[c]) { var left = 0; for (x = 0; x < GC.length; x++) left += Math.max(0, (nb.req[GC[x]] || 0) - P.bonus[GC[x]]); close += 1.2 / left; }
    }
    v = card.p * (lv === 'hard' ? 1 + late * .6 : 1) + ng + (use * (lv === 'hard' ? .22 : .15) + close) * (1.15 - late);
    return v;
  }
  function targets(G, pi, lv) {
    var P = G.pl[pi], cs = sources(G, pi), out = [];
    for (var k = 0; k < cs.length; k++) {
      var m = missing(P, cs[k].card), t = turnsFor(m), v = cardValue(G, pi, cs[k].card, lv);
      if (lv === 'hard' && cs[k].own) v += .3;
      out.push({ src: cs[k].src, card: cs[k].card, m: m, t: t, v: v, s: v / (t + 1) });
    }
    out.sort(function (a, b) { return b.s - a.s || b.v - a.v; });
    return out;
  }
  function takeList(G) {
    var av = GC.filter(function (x) { return G.bank[x] > 0; }), out = [], a, b, c;
    if (av.length >= 3) { for (a = 0; a < av.length; a++) for (b = a + 1; b < av.length; b++) for (c = b + 1; c < av.length; c++) out.push([av[a], av[b], av[c]]); }
    else if (av.length) out.push(av.slice());
    GC.forEach(function (x) { if (G.bank[x] >= 4) out.push([x, x]); });
    return out;
  }
  function takeScore(G, pi, sel, tg, wts) {
    var P = G.pl[pi], s = 0, k, i;
    for (k = 0; k < tg.length && k < wts.length; k++) {
      if (!tg[k].m.gold) continue;
      var m = tg[k].m, cnt = {}, red = 0;
      for (i = 0; i < sel.length; i++) cnt[sel[i]] = (cnt[sel[i]] || 0) + 1;
      for (var x in cnt) red += Math.min(cnt[x], m[x]);
      s += wts[k] * Math.min(red, m.gold) * (1 + tg[k].v * .08);
    }
    var over = Math.max(0, tokTotal(P) + sel.length - 10);
    return s - over * .7 + Math.random() * .05;
  }
  function desire(G, pi, lv) {
    var tg = targets(G, pi, lv), d = { w: 0, b: 0, r: 0, g: 0, k: 0, y: 9 }, wts = [1, .5, .25];
    for (var k = 0; k < tg.length && k < 3; k++) GC.forEach(function (x) { d[x] += tg[k].m[x] * wts[k] + (tg[k].card.cost[x] || 0) * .05; });
    return d;
  }
  function cpuDiscard(G, pi, lv) {
    var P = G.pl[pi], own = GC.filter(function (x) { return P.tok[x] > 0; });
    if (!own.length) return 'y';
    if (lv === 'easy') return rnd(own);
    var d = desire(G, pi, lv);
    own.sort(function (a, b) { return (d[a] - P.tok[a] * .3) - (d[b] - P.tok[b] * .3); });
    return own[0];
  }
  function cpuPlan(G, pi, lv) {
    var P = G.pl[pi], cs = sources(G, pi), aff = cs.filter(function (x) { return canBuy(P, x.card); }), takes = takeList(G), k;
    var canRes = P.res.length < 3;
    if (lv === 'easy') {
      if (aff.length && Math.random() < .65) {
        aff.sort(function (a, b) { return b.card.p - a.card.p; });
        return { type: 'buy', src: (Math.random() < .5 ? aff[0] : rnd(aff)).src };
      }
      if (canRes && Math.random() < .08) { var mk = cs.filter(function (x) { return x.src.from === 'm'; }); if (mk.length) return { type: 'reserve', src: rnd(mk).src }; }
      if (takes.length) {
        if (Math.random() < .5) { var te = targets(G, pi, 'normal'), bt = null, bs = -1e9; for (k = 0; k < takes.length; k++) { var se = takeScore(G, pi, takes[k], te, [1]); if (se > bs) { bs = se; bt = takes[k]; } } return { type: 'take', sel: bt }; }
        var three = takes.filter(function (s) { return s.length === 3; });
        return { type: 'take', sel: rnd(three.length ? three : takes) };
      }
      if (aff.length) return { type: 'buy', src: aff[0].src };
      if (canRes) for (k = 0; k < cs.length; k++) if (cs[k].src.from === 'm') return { type: 'reserve', src: cs[k].src };
      return { type: 'pass' };
    }
    var tg = targets(G, pi, lv), my = pts(P);
    if (lv === 'hard') {
      /* 15점이 되는 상점은 바로 삼 */
      var win = null;
      for (k = 0; k < aff.length; k++) { var gn = my + aff[k].card.p + nobleGain(G, P, aff[k].card.c); if (gn >= 15 && (!win || gn > win.g)) win = { g: gn, src: aff[k].src }; }
      if (win) return { type: 'buy', src: win.src };
      /* 남이 다음 차례에 15점을 넘길 상점은 미리 찜해 막음 */
      if (canRes) for (var o = 1; o < G.n; o++) {
        var oi = (pi + o) % G.n, OP = G.pl[oi], om = pts(OP);
        for (var t = 0; t < 3; t++) for (var i = 0; i < 4; i++) {
          var c = G.market[t][i]; if (!c || !canBuy(OP, c)) continue;
          if (om + c.p + nobleGain(G, OP, c.c) >= 15) return canBuy(P, c) ? { type: 'buy', src: { from: 'm', t: t, i: i } } : { type: 'reserve', src: { from: 'm', t: t, i: i } };
        }
      }
    }
    var top = tg[0];
    if (top && !top.m.gold) return { type: 'buy', src: top.src };
    if (aff.length) {
      var ba = null; for (k = 0; k < aff.length; k++) { var av = cardValue(G, pi, aff[k].card, lv); if (!ba || av > ba.v) ba = { v: av, src: aff[k].src }; }
      if (lv === 'normal' || !top || ba.v >= top.s * .6 || tokTotal(P) >= 8) return { type: 'buy', src: ba.src };
    }
    /* 고급: 물건이 거의 꽉 찼으면 더 가져오지 않고 목표를 찜해 금을 받음 */
    if (lv === 'hard' && canRes && G.bank.y > 0 && tokTotal(P) >= 9 && top && top.src.from === 'm') return { type: 'reserve', src: top.src };
    var wts = lv === 'hard' ? [1, .5, .25] : [1], best = null, bsc = -1e9;
    for (k = 0; k < takes.length; k++) { var sc = takeScore(G, pi, takes[k], tg, wts); if (sc > bsc) { bsc = sc; best = takes[k]; } }
    if (best && bsc >= (lv === 'hard' ? 1 : .6)) return { type: 'take', sel: best };
    if (canRes && G.bank.y > 0 && top && top.src.from === 'm' && (lv === 'hard' || Math.random() < .7)) return { type: 'reserve', src: top.src };
    if (lv === 'hard' && canRes && G.bank.y > 0 && my >= 6) for (t = 2; t >= 1; t--) if (G.decks[t].length) return { type: 'reserve', src: { from: 'd', t: t } };
    if (best) return { type: 'take', sel: best };
    if (aff.length) return { type: 'buy', src: aff[0].src };
    if (canRes) for (t = 0; t < 3; t++) for (i = 0; i < 4; i++) if (G.market[t][i]) return { type: 'reserve', src: { from: 'm', t: t, i: i } };
    return { type: 'pass' };
  }
  function applyPlan(G, plan) {
    if (plan.type === 'take') return doTake(G, plan.sel);
    if (plan.type === 'buy') return doBuy(G, plan.src);
    if (plan.type === 'reserve') return doReserve(G, plan.src);
    return doPass(G);
  }

  /* ---------- 그림 ---------- */
  var ICON = {
    w: '<path d="M15 6h10v4c7 2 10 7 10 13 0 8-7 12-15 12S5 31 5 23c0-6 3-11 10-13z" fill="#fbfaf6" stroke="#6d675c" stroke-width="1.8"/><path d="M15 10h10" stroke="#6d675c" stroke-width="1.4"/><path d="M11 20q3-3 6 0t6 0 6 0" fill="none" stroke="#7d9bc4" stroke-width="1.4"/>',
    b: '<path d="M16 4h8v3c6 2 9 6 9 11 0 7-4 12-7 17H14c-3-5-7-10-7-17 0-5 3-9 9-11z" fill="#8fbfb1" stroke="#2f5d52" stroke-width="1.8"/><path d="M13 20c3-3 6-1 7 1 2-3 5-3 7-1" fill="none" stroke="#f3faf7" stroke-width="1.6"/><circle cx="20" cy="27" r="2" fill="#f3faf7"/>',
    r: '<rect x="9" y="11" width="26" height="18" rx="2" fill="#c0443c" stroke="#6e1f1a" stroke-width="1.8"/><ellipse cx="9" cy="20" rx="4" ry="9" fill="#e07a6f" stroke="#6e1f1a" stroke-width="1.8"/><ellipse cx="9" cy="20" rx="1.6" ry="3.5" fill="#6e1f1a"/><path d="M17 12l-3 16M23 12l-3 16M29 12l-3 16" stroke="#f0c75e" stroke-width="1.5"/>',
    g: '<path d="M20 12V5M20 6l-6-2M20 6l6-2" stroke="#3f7a3a" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="13" cy="4.5" rx="3.2" ry="2" fill="#5a9a4a"/><ellipse cx="27" cy="4.5" rx="3.2" ry="2" fill="#5a9a4a"/><ellipse cx="20" cy="4" rx="2" ry="3" fill="#5a9a4a"/><path d="M16 13c3-2 5-2 8 0 1 6 0 10-2 14M22 27l4 9M21 27l-2 9M18 24l-6 7" fill="none" stroke="#c99a5b" stroke-width="3.4" stroke-linecap="round"/><path d="M16 13c3-2 5-2 8 0 1 6 0 10-2 14" fill="none" stroke="#e8c999" stroke-width="1.6" stroke-linecap="round"/>',
    k: '<ellipse cx="20" cy="33" rx="15" ry="4.5" fill="#5a544d" stroke="#1d1a18" stroke-width="1.4"/><ellipse cx="20" cy="32" rx="8" ry="2" fill="#1d1a18"/><rect x="15" y="4" width="10" height="25" rx="2" fill="#2b2826" stroke="#000" stroke-width="1.4" transform="rotate(12 20 16)"/><path d="M18 9h5M18 13h5" stroke="#c9a23a" stroke-width="1.4" transform="rotate(12 20 16)"/>',
    y: '<circle cx="20" cy="20" r="16" fill="#e2b442" stroke="#8a6514" stroke-width="2"/><circle cx="20" cy="20" r="12" fill="none" stroke="#a87d1e" stroke-width="1.2"/><rect x="15.5" y="15.5" width="9" height="9" fill="#fffaf0" stroke="#8a6514" stroke-width="1.6"/>' };
  var HAT = '<svg class="hyg-hat" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="27" rx="18" ry="4.5" fill="#2b2826"/><path d="M13 26c0-9 3-14 7-14s7 5 7 14z" fill="#2b2826"/><path d="M12 29c3 6 5 8 8 9M28 29c-3 6-5 8-8 9" stroke="#2b2826" stroke-width="1.2" fill="none"/></svg>';
  function ic(c) { return '<svg class="hyg-ic" viewBox="0 0 40 40" aria-hidden="true">' + ICON[c] + '</svg>'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function costHTML(cost) { return GC.filter(function (x) { return cost[x]; }).map(function (x) { return '<span class="hyg-cc f-' + x + '">' + cost[x] + '</span>'; }).join(''); }
  function cardHTML(c, attr, extra) {
    if (!c) return '<div class="hyg-card empty"></div>';
    return '<button class="hyg-card c-' + c.c + ' ' + (extra || '') + '" type="button" ' + (attr || '') + ' aria-label="' + c.name + ' ' + c.p + '점, ' +
      GC.filter(function (x) { return c.cost[x]; }).map(function (x) { return GN[x] + ' ' + c.cost[x]; }).join(' ') + '">' +
      '<span class="hyg-ch"><span class="hyg-pt">' + (c.p || '') + '</span></span><span class="hyg-img">' + ic(c.c) + '</span>' +
      '<span class="hyg-cost">' + costHTML(c.cost) + '</span><span class="hyg-cn">' + c.name + '</span></button>';
  }
  function nobleHTML(nb) {
    return '<div class="hyg-noble" aria-label="귀인 ' + nb.name + ' 3점"><div class="hyg-nt"><span>' + nb.name + '</span><b>3</b></div>' + HAT +
      '<div class="hyg-rq">' + GC.filter(function (x) { return nb.req[x]; }).map(function (x) { return '<span class="hyg-cc sq f-' + x + '">' + nb.req[x] + '</span>'; }).join('') + '</div></div>';
  }

  /* ---------- 붙이기 ---------- */
  function mount(host, ctx) {
    var G = null, timers = [], offs = [], ro = null, sel = [], modal = null, cpuMark = null, busy = false;
    var help = ctx.load('hanyang_help', true), setup = ctx.load('hanyang_setup', null);
    /* 함께하기(2026-11-28): NET = {room, ver, host, online, invites, seats, …} — 다른 기기 사람과 같은 판. 자리마다 ctrl(그 자리를 두는 사람 uid) */
    var ME = ctx.uid || null, netOK = !!(ctx.net && ME), NET = null;

    function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; busy = false; }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function saveGame() { if (NET) return push(); ctx.save('hanyang_game', G && !G.over ? G : null); }

    var ac = null;
    function beep(ok) {
      if (!ctx.fxOn()) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        var notes = ok ? [660, 880] : [300, 220];
        notes.forEach(function (f, k) {
          var o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? 'triangle' : 'sine'; o.frequency.value = f;
          var t = ac.currentTime + k * .12; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18);
          o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .2);
        });
      } catch (e) {}
    }

    host.innerHTML = '<div class="hyg board"><div class="hyg-body" id="hyBody"></div><div class="hyg-toast" id="hyToast" hidden></div></div>';
    var body = host.querySelector('#hyBody'), toastEl = host.querySelector('#hyToast'), toastT = null;
    function toast(msg, ms) {
      toastEl.innerHTML = msg; toastEl.hidden = false;
      if (toastT) clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1800);
    }

    /* ----- 자리 고르기 (다른 놀이와 같은 방식) ----- */
    function seatOptions() {
      var list = [], ppl = ctx.people();
      for (var i = 0; i < ppl.length; i++) list.push({ kind: 'p', id: ppl[i].id, name: ppl[i].name, avatar: ppl[i].avatar });
      if (netOK) ctx.online().forEach(function (o) { list.push({ kind: 'r', uid: o.uid, name: o.name, avatar: o.avatar, tag: '접속 중 · 초대' }); });
      list.push({ kind: 'cpu', lv: 'easy', name: CPU.easy });
      list.push({ kind: 'cpu', lv: 'normal', name: CPU.normal });
      list.push({ kind: 'cpu', lv: 'hard', name: CPU.hard });
      return list;
    }
    function sameSeat(a, b) { return a.kind === b.kind && (a.kind === 'p' ? a.id === b.id : a.kind === 'r' ? a.uid === b.uid : a.lv === b.lv); }
    function freshSeats(n, old) {
      var opts = seatOptions(), out = [], me = null, i, easy = null;
      for (i = 0; i < opts.length; i++) { if (opts[i].kind === 'p' && opts[i].id === ctx.me) me = opts[i]; if (opts[i].kind === 'cpu' && opts[i].lv === 'easy') easy = opts[i]; }
      for (i = 0; i < n; i++) {
        var keep = null;
        if (old && old[i]) for (var j = 0; j < opts.length; j++) if (sameSeat(opts[j], old[i])) keep = opts[j];
        out.push(keep || (i === 0 ? me || opts[0] : easy));
      }
      return out;
    }
    var draft = setup && setup.seats ? freshSeats(setup.seats.length, setup.seats) : freshSeats(2);
    var pickOpen = null, focusSeat = null;
    function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="hyg-bot">' + BOT[p.lv] + '</span>'; }

    function showSetup() {
      if (NET) { stopPoll(); NET = null; }
      clearTimers(); G = null; sel = []; modal = null; cpuMark = null;
      if (ro) { ro.disconnect(); ro = null; }
      var saved = ctx.load('hanyang_game', null), n = draft.length, i;
      var h = '<div class="hyg-setup"><h1>한양 <em>거상</em></h1><div class="hyg-strip">';
      for (i = 0; i < ALL.length; i++) h += '<span class="hyg-tk k-' + ALL[i] + '">' + ic(ALL[i]) + '</span>';
      h += '</div><ol class="hyg-rules">' +
        '<li>내 차례에는 넷 중 하나를 해요: <b>서로 다른 물건 3개</b> 가져오기 · <b>같은 물건 2개</b> 가져오기(4개 이상 남았을 때) · 상점 <b>찜하기</b>(금 1개, 3장까지) · 상점 <b>사기</b>.</li>' +
        '<li>산 상점은 그 물건 <b>할인</b>이 돼요. 할인이 쌓이면 상점을 거의 공짜로 살 수 있어요. 금은 아무 물건 대신 쓸 수 있어요.</li>' +
        '<li>할인 조건을 채우면 <b>귀인</b>이 찾아와요(3점). 물건은 10개까지만 가질 수 있어요.</li>' +
        '<li>누가 <b>15점</b>이 되면 그 바퀴까지 하고 끝나요. 점수가 가장 높은 사람이 이겨요(같으면 상점이 적은 사람).</li></ol>' +
        '<div class="hyg-row"><span class="hyg-lbl">몇 명?</span>';
      for (var k = 2; k <= 4; k++) h += '<button class="hyg-opt' + (n === k ? ' on' : '') + '" type="button" data-n="' + k + '">' + k + '명</button>';
      h += '</div><p class="hyg-note">컴퓨터는 <b>초급</b>(대충 해요) · <b>중급</b>(목표를 정해 모아요) · <b>고급</b>(귀인 · 막기까지 생각해요) 중에서 골라요.</p><div class="hyg-seats">';
      var opts = seatOptions();
      for (i = 0; i < n; i++) {
        var open = pickOpen === i;
        h += '<div class="hyg-seat' + (open ? ' open' : '') + '"><span class="hyg-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          '<div class="hyg-seat-w"><button class="hyg-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(draft[i].name) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
        if (open) {
          h += '<div class="hyg-pick" role="listbox">';
          for (var j = 0; j < opts.length; j++) {
            var cur = sameSeat(opts[j], draft[i]), other = -1;
            if (opts[j].kind !== 'cpu') for (var m = 0; m < n; m++) if (m !== i && sameSeat(opts[j], draft[m])) other = m;
            h += '<button class="hyg-pick-o' + (cur ? ' on' : '') + '" type="button" role="option" aria-selected="' + cur + '" data-sp="' + i + ',' + j + '">' + /* data-pick 은 공통 틀이 쓰는 이름이라 피함 */
              face(opts[j]) + '<span>' + esc(opts[j].name) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' +
              (cur ? '<i>✓</i>' : other >= 0 ? '<i>' + (other + 1) + '번 자리와 바꿈</i>' : '') + '</button>';
          }
          h += '</div>';
        }
        h += '</div></div>';
      }
      h += '</div><p class="hyg-note">1번 자리부터 차례대로 해요.</p><div class="hyg-go-row">' +
        (saved && saved.seats ? '<button class="hyg-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') +
        (netOK && ctx.load('hanyang_room', null) ? '<button class="hyg-btn" type="button" data-act="netrejoin">함께하던 판 다시 들어가기</button>' : '') +
        '<button class="hyg-btn go" type="button" data-act="start">' + (hasRemote() ? '초대하고 대기실로 ▶' : '장사 시작!') + '</button></div>' +
        (hasRemote() ? '<p class="hyg-note">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 모두 들어오면 시작해요.</p>' : '') + '</div>';
      body.className = 'hyg-body at-setup';
      body.innerHTML = h;
      var b = pickOpen != null ? body.querySelector('.hyg-pick-o.on') || body.querySelector('.hyg-pick-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.hyg-btn.go');
      focusSeat = null;
      if (b) b.focus();
    }

    /* ----- 놀이 화면 ----- */
    function uniqueNames(seats) {
      var cnt = {}, out = [];
      seats.forEach(function (s) { cnt[s.name] = (cnt[s.name] || 0) + 1; });
      seats.forEach(function (s, i) { var c = {}; for (var k in s) c[k] = s[k]; if (cnt[s.name] > 1) c.name = s.name + ' ' + (i + 1); out.push(c); });
      return out;
    }
    function startGame(g, fromNet) {
      clearTimers(); G = g; sel = []; modal = null; cpuMark = null;
      body.className = 'hyg-body at-game';
      body.innerHTML = '<div class="hyg-left" id="hyLeft"><div class="hyg-cb" id="hyBoard"></div></div><div class="hyg-side" id="hySide"></div><div id="hyOv"></div>';
      if (ro) ro.disconnect();
      if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (G) sizeBoard(); }); ro.observe(body.querySelector('#hyLeft')); }
      if (!fromNet) saveGame();
      beginTurn();
    }
    function P() { return G.pl[G.cur]; }
    function seat() { return G.seats[G.cur]; }
    function mine(i) { return !NET || G.seats[i].ctrl === ME; }
    function humanTurn() { return G && !G.over && seat().kind === 'p' && mine(G.cur) && !busy; }
    function sizeBoard() {
      var left = body.querySelector('#hyLeft'), cb = body.querySelector('#hyBoard');
      if (!left || !cb) return;
      var W = left.clientWidth - 16, H = left.clientHeight - 16;
      cb.style.setProperty('--cw', Math.max(30, Math.floor(Math.min(W / 6.3, H / 5.6))) + 'px');
    }
    function selCount(c) { var k = 0; for (var i = 0; i < sel.length; i++) if (sel[i] === c) k++; return k; }
    function drawBoard() {
      var cb = body.querySelector('#hyBoard'); if (!cb) return;
      var me = humanTurn() && G.phase === 'act', pl = P(), h = '<div class="hyg-nobles">', t, i;
      for (i = 0; i < G.nobles.length; i++) h += nobleHTML(G.nobles[i]);
      if (!G.nobles.length) h += '<div class="hyg-none">귀인이 모두 왔어요</div>';
      h += '</div><div class="hyg-mid"><div class="hyg-tiers">';
      for (t = 2; t >= 0; t--) {
        var dm = cpuMark && cpuMark.from === 'd' && cpuMark.t === t;
        h += '<div class="hyg-trow"><button class="hyg-deck t' + t + (dm ? ' mark' : '') + '" type="button" data-deck="' + t + '" data-gr="' + (2 - t) + '" data-gc="0"' +
          (me && G.decks[t].length ? '' : ' disabled') + ' aria-label="' + (t + 1) + '단계 ' + TIERN[t] + ' 더미 ' + G.decks[t].length + '장"><i>' + (t + 1) + '단계</i>' + TIERN[t] + '<small>' + G.decks[t].length + '장</small></button>';
        for (i = 0; i < 4; i++) {
          var c = G.market[t][i], cls = '';
          if (c && help && me && canBuy(pl, c)) cls += ' can';
          if (cpuMark && cpuMark.from === 'm' && cpuMark.t === t && cpuMark.i === i) cls += ' mark';
          h += c ? cardHTML(c, 'data-m="' + t + ',' + i + '" data-gr="' + (2 - t) + '" data-gc="' + (i + 1) + '"' + (me ? '' : ' disabled'), cls) : cardHTML(null);
        }
        h += '</div>';
      }
      h += '</div><div class="hyg-bank">';
      for (i = 0; i < ALL.length; i++) {
        var x = ALL[i], sc = selCount(x), mk = cpuMark && cpuMark.sel && cpuMark.sel.indexOf(x) >= 0;
        h += '<button class="hyg-tk k-' + x + (sc ? ' sel' : '') + (mk ? ' mark' : '') + '" type="button" data-bank="' + x + '" data-gr="' + i * .5 + '" data-gc="5"' + (me && x !== 'y' ? '' : ' disabled') +
          ' aria-label="' + GN[x] + ' ' + G.bank[x] + '개 남음">' + ic(x) + '<b>' + (G.bank[x] - sc) + '</b></button>';
      }
      h += '</div></div>';
      cb.innerHTML = h;
      sizeBoard();
    }
    function miniTok(pl, i, disc) {
      var h = '<div class="hyg-ptok">';
      ALL.forEach(function (x) {
        var n = pl.tok[x];
        if (disc && n) h += '<button class="hyg-tk k-' + x + ' dis" type="button" data-dis="' + x + '" aria-label="' + GN[x] + ' 1개 돌려주기">' + ic(x) + '<b>' + n + '</b></button>';
        else h += '<span class="hyg-tk k-' + x + (n ? '' : ' zero') + '" title="' + GN[x] + '">' + ic(x) + '<b>' + n + '</b></span>';
      });
      return h + '</div>';
    }
    function bonusRow(pl) {
      var h = '<div class="hyg-pbon"><span class="hyg-pbon-l">할인</span>';
      GC.forEach(function (x) { h += '<span class="hyg-cc sq f-' + x + (pl.bonus[x] ? '' : ' zero') + '" title="' + GN[x] + ' 할인">' + pl.bonus[x] + '</span>'; });
      return h + '<span class="hyg-pmeta">찜 ' + pl.res.length + (pl.nobles.length ? ' · 귀인 ' + pl.nobles.length : '') + ' · 물건 ' + tokTotal(pl) + '/10</span></div>';
    }
    function drawSide() {
      if (ctx.turn && !G.over) ctx.turn(seat());
      var side = body.querySelector('#hySide'), s = seat(), pl = P(), i, h = '<div class="hyg-players">';
      for (i = 0; i < G.n; i++) {
        var q = G.pl[i], now = i === G.cur && !G.over;
        h += '<div class="hyg-pl' + (now ? ' now' : '') + '"><div class="hyg-pl-h"><span class="hyg-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span>' +
          face(G.seats[i]) + '<span class="hyg-pl-n">' + esc(G.seats[i].name) + '</span>' + (now ? '<span class="hyg-pl-t">차례</span>' : '') +
          '<span class="hyg-pl-s">' + pts(q) + '<small>점</small></span></div>' + miniTok(q, i, now && G.phase === 'discard' && s.kind === 'p' && mine(i) && !busy) + bonusRow(q) + '</div>';
      }
      h += '</div>';
      if (G.over) {
        side.innerHTML = h + '<div class="hyg-turn done">끝났어요</div><div class="hyg-go-row"><button class="hyg-btn" type="button" data-act="setup">처음 화면</button>' +
          (!NET || NET.host ? '<button class="hyg-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
        return;
      }
      var wait = NET && !mine(G.cur);
      h += (G.last ? '<div class="hyg-last">마지막 바퀴예요!</div>' : '') +
        '<div class="hyg-turn" style="background:' + SEATC[G.cur] + '">' + esc(s.name) + (s.kind === 'cpu' ? ' 생각 중…' : wait ? ' 차례 — 기다리는 중' : ' 차례') + '</div>';
      if (NET) h += offLine();
      if (s.kind === 'p' && mine(G.cur) && !busy) {
        h += '<div class="hyg-say">' + sayText() + '</div>';
        if (G.phase === 'act') {
          if (sel.length) {
            h += '<div class="hyg-ctl"><span class="hyg-selx">' + sel.map(function (c) { return '<span class="hyg-tk k-' + c + '">' + ic(c) + '</span>'; }).join('') + '</span>' +
              '<button class="hyg-btn go" type="button" data-act="take">가져오기</button><button class="hyg-btn" type="button" data-act="cancel">취소</button></div>';
          }
          if (pl.res.length) {
            h += '<div class="hyg-myres"><small>찜한 상점 (눌러서 사기)</small><div class="hyg-resrow">';
            for (i = 0; i < pl.res.length; i++) h += cardHTML(pl.res[i], 'data-r="' + i + '"', help && canBuy(pl, pl.res[i]) ? 'can' : '');
            h += '</div></div>';
          }
          if (!sel.length) h += '<div class="hyg-ctl"><button class="hyg-btn small" type="button" data-act="pass">이번 차례 넘기기</button></div>';
        }
      }
      h += '<div class="hyg-sys"><label class="hyg-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> 살 수 있는 상점 보기</label>' +
        '<button class="hyg-btn small" type="button" data-act="setup">' + (NET ? '판에서 나가기' : '처음 화면') + '</button></div>';
      if (NET) h += '<p class="hyg-netnote">🌐 함께하는 판 · ' + (NET.host ? '내가 방장' : '방장 ' + esc(hostName())) + '</p>';
      side.innerHTML = h;
    }
    /* 지금 차례인 자리를 두는 사람이 40초 넘게 소식이 없으면: 방장은 [기다리기] [컴퓨터가 대신] */
    function offLine() {
      var c = seat().ctrl;
      if (mine(G.cur) || !NET.online || NET.online.indexOf(c) >= 0 || Date.now() < (NET.waitUntil || 0)) return '';
      var who = c === NET.hostUid ? hostName() : seat().name;
      return '<div class="hyg-off">' + esc(who) + ' 연결이 끊긴 것 같아요' +
        (NET.host && seat().kind === 'p' ? '<div class="hyg-go-row"><button class="hyg-btn small" type="button" data-act="netwait">기다리기</button><button class="hyg-btn small go" type="button" data-act="netcpu">컴퓨터가 대신</button></div>' : ' — 기다려 볼게요') + '</div>';
    }
    function hostName() {
      if (!NET) return '';
      var nm = '방장';
      (NET.seats || (G && G.seats) || []).forEach(function (s) { if (s.kind === 'p' && s.uid === NET.hostUid) nm = s.name; });
      return nm;
    }
    function sayText() {
      var pl = P();
      if (G.phase === 'discard') { var t = tokTotal(pl); return '물건이 <b>' + t + '개</b>예요! 위에서 <b>' + (t - 10) + '개</b>를 눌러 돌려주세요.'; }
      if (sel.length) return sel.length === 2 && sel[0] === sel[1] ? '같은 물건 2개를 골랐어요. <b>가져오기</b>를 누르세요.' :
        sel.length === 3 ? '다 골랐어요. <b>가져오기</b>를 누르세요.' : '물건을 더 고르거나 <b>가져오기</b>를 누르세요. 같은 것을 한 번 더 누르면 2개예요.';
      var n = 0; sources(G, G.cur).forEach(function (x) { if (canBuy(pl, x.card)) n++; });
      return '가운데 <b>물건</b>을 고르거나 <b>상점</b>을 눌러요.' + (help && n ? ' 지금 살 수 있는 상점이 <b>' + n + '개</b> 있어요(금빛 테).' : '');
    }
    function drawModal() {
      var ov = body.querySelector('#hyOv'); if (!ov) return;
      if (!modal || !G || G.over) { ov.innerHTML = ''; return; }
      var pl = P(), card = modal.type === 'd' ? null : cardAt(G, modal.type === 'm' ? { from: 'm', t: modal.t, i: modal.i } : { from: 'r', i: modal.i });
      var buyOk = card && canBuy(pl, card), resOk = modal.type !== 'r' && pl.res.length < 3, btns = '', why = '';
      if (card) btns += '<button class="hyg-btn go" type="button" data-act="buy"' + (buyOk ? '' : ' disabled') + '>사기</button>';
      if (modal.type !== 'r') btns += '<button class="hyg-btn" type="button" data-act="reserve"' + (resOk ? '' : ' disabled') + '>찜하기' + (G.bank.y ? ' (+금 1)' : '') + '</button>';
      btns += '<button class="hyg-btn" type="button" data-act="close">닫기</button>';
      if (modal.type === 'd') why += '<p class="hyg-why">' + TIERN[modal.t] + ' 더미 맨 위 상점을 몰래 찜해요.' + (G.bank.y ? ' 금 1개를 받아요.' : '') + '</p>';
      if (card && !buyOk) why += '<p class="hyg-why">물건이 <b>' + (needGold(pl, card) - pl.tok.y) + '개</b> 모자라요</p>';
      if (card && buyOk) { var g = needGold(pl, card); why += '<p class="hyg-why">' + (g ? '금 ' + g + '개를 써서 ' : '') + '살 수 있어요!</p>'; }
      if (modal.type !== 'r' && !resOk) why += '<p class="hyg-why">찜은 3장까지예요</p>';
      var big = card ? cardHTML(card, 'tabindex="-1" aria-hidden="true"', 'hyg-big') : '<div class="hyg-deck hyg-big t' + modal.t + '"><i>' + (modal.t + 1) + '단계</i>' + TIERN[modal.t] + '</div>';
      ov.innerHTML = '<div class="hyg-ov"><div class="hyg-ov-bg" data-act="close"></div><div class="hyg-sheet">' + big + '<div class="hyg-sheet-r">' + why + '<div class="hyg-sheet-b">' + btns + '</div></div></div></div>';
      var f = ov.querySelector('.hyg-btn:not([disabled])'); if (f) f.focus();
    }
    function draw() { drawBoard(); drawSide(); drawModal(); }
    function focusKeep(fn) {
      var a = document.activeElement, key = null;
      if (a && a.getAttribute && body.contains(a)) {
        ['data-m', 'data-deck', 'data-bank', 'data-r', 'data-dis', 'data-act'].forEach(function (k) { if (!key && a.getAttribute(k) != null) key = '[' + k + '="' + a.getAttribute(k) + '"]'; });
      }
      fn();
      if (key) { var el = body.querySelector(key); if (el && !el.disabled) { el.focus(); return true; } }
      return false;
    }
    function focusFor() {
      if (!humanTurn()) return;
      var f = G.phase === 'discard' ? body.querySelector('[data-dis]') : body.querySelector('.hyg-card.can:not([disabled])') || body.querySelector('[data-bank]:not([disabled])');
      if (f) f.focus();
    }

    function describe(ev, who, plan) {
      var nm = esc(G.seats[who].name), msg = '';
      if (plan.type === 'take') msg = nm + ': ' + plan.sel.map(function (c) { return GN[c]; }).join(' · ') + ' 가져옴';
      else if (plan.type === 'buy') msg = nm + ': ' + ev.buy.name + ' 삼' + (ev.buy.p ? ' (+' + ev.buy.p + '점)' : '');
      else if (plan.type === 'reserve') msg = nm + ': ' + (ev.hidden ? '더미에서 몰래 찜' : ev.res.name + ' 찜') + (ev.gold ? ' (+금)' : '');
      else msg = nm + ': 넘김';
      return msg;
    }
    function afterEvent(ev, who) {
      if (!ev) return;
      var nm = esc(G.seats[who].name);
      if (ev.noble) { toast('🎩 ' + ev.noble.name + ' 대감이 ' + nm + '에게 왔어요! +3점', 2300); beep(true); }
      else if (ev.hit15) toast('🏮 ' + nm + ' 15점! 이번 바퀴까지 해요', 2300);
    }
    function beginTurn() {
      if (!G) return;
      if (G.over) return finish();
      cpuMark = null; modal = null; sel = [];
      if (seat().kind === 'p') {
        busy = false; focusKeep(draw);
        if (NET && mine(G.cur) && NET.beeped !== G.turns) { NET.beeped = G.turns; if (G.turns) { beep(true); toast((NET.justMsg ? NET.justMsg + '<br>' : '') + '<b>내 차례예요!</b>', 2400); } }
        if (NET) NET.justMsg = null;
        return focusFor();
      }
      if (NET && !mine(G.cur)) { busy = false; return draw(); }   /* 다른 기기가 두는 컴퓨터 자리 */
      busy = true; draw();
      var s = G.cur, lv = seat().lv;
      later(function () {
        if (G.phase === 'discard') { /* 돌려주다 멈춘 판을 이어 할 때 */
          var ev0 = null; while (G.phase === 'discard') ev0 = doDiscard(G, cpuDiscard(G, s, lv));
          afterEvent(ev0, s); saveGame(); return beginTurn();
        }
        var plan = cpuPlan(G, s, lv);
        cpuMark = plan.type === 'take' ? { sel: plan.sel } : plan.type === 'pass' ? null : plan.src;
        if (cpuMark && cpuMark.from === 'r') cpuMark = null;
        drawBoard();
        later(function () {
          var ev = applyPlan(G, plan), msg = describe(ev, s, plan), back = [];
          while (G.phase === 'discard') { var c = cpuDiscard(G, s, lv); back.push(GN[c]); ev = doDiscard(G, c) || ev; }
          if (back.length) msg += ', ' + back.join(' · ') + ' 돌려줌';
          cpuMark = null; toast(msg, 2000);
          if (ev && (ev.noble || ev.hit15)) later(function () { afterEvent(ev, s); }, 900);
          note(msg, ev, s);
          saveGame();
          later(beginTurn, ev && (ev.noble || ev.hit15) ? 1500 : 700);
          draw();
        }, 850);
      }, 600);
    }
    /* 함께하는 판: 마지막에 한 일을 판에 적어 두면 다른 기기가 받아서 알림으로 보여 줌 */
    function note(msg, ev, who) {
      if (!NET) return;
      G.lastMsg = msg; G.msgId = (G.msgId || 0) + 1; G.msgBy = ME;
      G.lastEv = ev && (ev.noble || ev.hit15) ? { noble: ev.noble ? ev.noble.name : '', hit15: !!ev.hit15, who: who } : null;
    }
    function humanDone(ev, plan) {
      sel = []; modal = null;
      if (plan && ev) note(describe(ev, ev.who != null ? ev.who : G.cur, plan), ev, ev.who != null ? ev.who : G.cur);
      if (ev && ev.discard) { saveGame(); focusKeep(draw); return focusFor(); }
      if (ev && ev.who != null) afterEvent(ev, ev.who);
      saveGame();
      beginTurn();
    }
    function finish() {
      G.over = true; busy = false; cpuMark = null; modal = null; sel = [];
      var rank = ranking(G), i, hasHuman = false;
      for (i = 0; i < G.n; i++) if (G.seats[i].kind === 'p' && mine(i)) hasHuman = true;
      var star = false;
      if (NET) {   /* 별은 기기마다(이 판에서 한 번만) */
        if (hasHuman && ctx.load('hanyang_starred', null) !== NET.room + ':' + (G.gid || 0)) { ctx.save('hanyang_starred', NET.room + ':' + (G.gid || 0)); ctx.addStars('play', 1); star = true; }
      } else {
        if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; }
        ctx.save('hanyang_game', null);
      }
      beep(true);
      draw();
      var w = rank[0], h = '<div class="hyg-over"><div class="hyg-over-b"><h2>' + esc(G.seats[w].name) + ' 승리!</h2>' + (ctx.cheer ? ctx.cheer([G.seats[w]], G.seats) : '') +
        '<p class="hyg-why c">' + pts(G.pl[w]) + '점으로 한양 제일의 거상이 되었어요</p><ol>';
      for (i = 0; i < rank.length; i++) {
        var si = rank[i], q = G.pl[si];
        h += '<li><div class="hyg-pl-h"><span class="hyg-no" style="background:' + SEATC[si] + '">' + (i + 1) + '등</span>' + face(G.seats[si]) +
          '<span class="hyg-pl-n">' + esc(G.seats[si].name) + '</span><b>' + pts(q) + '점</b></div><div class="hyg-over-m">상점 ' + q.cards.length + '개 · 귀인 ' + q.nobles.length + '명</div></li>';
      }
      h += '</ol>' + (star ? '<p class="hyg-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
        (NET && !NET.host ? '<p class="hyg-why c">방장이 [한 판 더]를 누르면 이 화면에서 바로 시작해요</p>' : '') +
        '<div class="hyg-go-row"><button class="hyg-btn" type="button" data-act="look">판 보기</button><button class="hyg-btn" type="button" data-act="setup">처음 화면</button>' +
        (!NET || NET.host ? '<button class="hyg-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
      body.querySelector('#hyOv').innerHTML = h;
      var gbtn = body.querySelector('.hyg-over .go'); if (gbtn) gbtn.focus();
    }

    /* ----- 함께하기: 다른 기기 사람과 같은 판 (2026-11-28) -----
       판 전체 G 를 차례마다 DB(pg_rooms.state)에 통째로 저장하고, 2초마다 새 판이 있는지 봄.
       자리마다 ctrl = 그 자리를 두는 사람 uid(방장 기기의 식구 · 컴퓨터 자리는 방장). 내 ctrl 자리만 누를 수 있음. */
    function iga(n) { var c = String(n).charCodeAt(String(n).length - 1); return n + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : c >= 0xAC00 && c <= 0xD7A3 ? '가' : '이(가)'); }
    function hasRemote() { for (var i = 0; i < draft.length; i++) if (draft[i].kind === 'r') return true; return false; }
    function uidOf(id) { var m = /^u(\d+)$/.exec(id || ''); return m ? +m[1] : null; }
    function netSeats(list) {
      return uniqueNames(list.map(function (s) {
        if (s.kind === 'cpu') return { kind: 'cpu', lv: s.lv, name: s.name, ctrl: ME };
        if (s.kind === 'r') return { kind: 'p', id: 'u' + s.uid, uid: s.uid, name: s.name, avatar: s.avatar, ctrl: s.uid };
        return { kind: 'p', id: s.id, uid: uidOf(s.id), name: s.name, avatar: s.avatar, ctrl: ME };
      }));
    }
    function netMsg(r) { return r.err === 'net' ? '저장소에 연결이 안 돼요. 잠시 뒤에 다시 해 보세요' : r.err === 'auth' ? '다시 로그인해 주세요' : '잘 안 됐어요 (' + esc(r.err || '') + ')'; }
    function startNet(seats) {
      body.innerHTML = '<div class="hyg-setup"><h1>한양 <em>거상</em></h1><p class="hyg-note">대기실을 여는 중…</p></div>';
      ctx.net.create('hanyang', seats).then(function (r) {
        if (!r.ok) { toast(netMsg(r), 2600); return showSetup(); }
        NET = { room: r.room.id, ver: 0, hostUid: ME, host: true };
        ctx.save('hanyang_room', NET.room);
        var sent = {};
        seats.forEach(function (s) { if (s.ctrl !== ME && !sent[s.ctrl]) { sent[s.ctrl] = 1; ctx.net.invite(NET.room, s.ctrl); } });
        startPoll();
      });
    }
    function joinNet(room) {
      stopPoll();
      NET = { room: room, ver: 0, hostUid: null, host: false };
      ctx.save('hanyang_room', room);
      body.className = 'hyg-body at-setup';
      body.innerHTML = '<div class="hyg-setup"><h1>한양 <em>거상</em></h1><p class="hyg-note">함께하는 판에 들어가는 중…</p></div>';
      startPoll();
    }
    function leaveNet(msg, forget) {
      stopPoll();
      if (forget) ctx.save('hanyang_room', null);
      NET = null; G = null;
      if (msg) toast(msg, 2600);
      showSetup();
    }
    function startPoll() { stopPoll(); NET.timer = setInterval(pollOnce, 2000); pollOnce(); }
    function stopPoll() { if (NET && NET.timer) { clearInterval(NET.timer); NET.timer = null; } }
    function pollOnce() {
      if (!NET || NET.getting || NET.pushing || NET.queue) return;
      var n = NET; n.getting = true;
      ctx.net.get(n.room, n.ver).then(function (r) {
        n.getting = false;
        if (NET !== n) return;
        if (!r.ok) {
          if (r.err === 'room') return leaveNet('이 함께하는 판은 없어졌어요', true);
          return;   /* 연결이 잠깐 안 되면 다음에 다시 */
        }
        onRoom(r.room);
      });
    }
    function onRoom(rm) {
      var changed = rm.ver !== NET.ver;
      NET.ver = rm.ver; NET.hostUid = rm.host; NET.host = rm.host === ME;
      NET.online = rm.online || []; NET.invites = rm.invites || []; NET.seats = rm.seats; NET.status = rm.status;
      if (rm.status === 'closed') return leaveNet(NET.host ? '' : '방장이 판을 접었어요', true);
      if (rm.status === 'lobby') { if (G) { clearTimers(); G = null; } return showLobby(); }
      if (changed && rm.state) return applyRemote(rm.state);
      if (G && !G.over && !busy) { var ol = offLine(); if (ol !== NET.lastOff) { NET.lastOff = ol; focusKeep(drawSide); } }
    }
    function applyRemote(state) {
      var fresh = !G || (G.over && !state.over) || G.gid !== state.gid;
      if (fresh) startGame(state, true);
      else { clearTimers(); G = state; sel = []; modal = null; cpuMark = null; }
      if (G.msgId && G.msgId !== NET.seenMsg) {
        NET.seenMsg = G.msgId;
        if (G.msgBy !== ME && G.lastMsg) { toast(G.lastMsg, 2200); NET.justMsg = G.lastMsg; }
        var le = G.lastEv;
        if (G.msgBy !== ME && le) later(function () { var nm = esc(G.seats[le.who].name); toast(le.noble ? '🎩 ' + esc(le.noble) + ' 대감이 ' + nm + '에게 왔어요! +3점' : '🏮 ' + nm + ' 15점! 이번 바퀴까지 해요', 2300); }, 1300);
      }
      if (!fresh) { if (G.over) return finish(); beginTurn(); }
    }
    /* 판 저장: 하나씩 차례로(앞 저장이 끝나야 다음) */
    function push(status) {
      if (!NET || !G) return;
      NET.queue = { state: JSON.parse(JSON.stringify(G)), status: status || (G.over ? 'over' : 'play') };
      flushPush();
    }
    function flushPush() {
      var n = NET;
      if (!n || n.pushing || !n.queue) return;
      var q = n.queue; n.queue = null; n.pushing = true;
      ctx.net.put(n.room, n.ver, q.state, null, q.status).then(function (r) {
        n.pushing = false;
        if (NET !== n) return;
        if (r.ok) n.ver = r.ver;
        else if (r.err === 'conflict') { toast('판이 다른 기기와 엇갈려서 맞췄어요', 2200); n.ver = r.room.ver; n.queue = null; if (r.room.state) applyRemote(r.room.state); return; }
        else { if (!n.queue) n.queue = q; setTimeout(flushPush, 2500); return; }
        flushPush();
      });
    }
    /* 대기실 */
    var lobbyHTML = '';
    function seatState(s) {
      if (s.kind === 'cpu') return { t: '컴퓨터', c: 'ok' };
      if (s.ctrl === NET.hostUid) return { t: '방장 기기', c: 'ok' };
      var inv = null; (NET.invites || []).forEach(function (i) { if (i.to === s.ctrl) inv = i; });
      var on = (NET.online || []).indexOf(s.ctrl) >= 0, st = inv ? inv.status : 'none';
      if (st === 'accepted') return on ? { t: '들어왔어요 ✓', c: 'ok', ready: true } : { t: '들어오는 중…', c: 'wait' };
      if (st === 'wait') return { t: '곧 와요 (대기 요청)', c: 'wait' };
      if (st === 'pending') return { t: '초대 보냄 — 기다리는 중', c: 'wait' };
      if (st === 'declined') return { t: '다음에 하재요', c: 'no', redo: true };
      return { t: '초대 시간이 지났어요', c: 'no', redo: true };
    }
    function showLobby() {
      clearTimers(); G = null; sel = []; modal = null; cpuMark = null;
      if (ro) { ro.disconnect(); ro = null; }
      var seats = NET.seats || [], ready = true, h = '<div class="hyg-setup hyg-lobby"><h1>한양 <em>거상</em></h1><p class="hyg-sub">🌐 함께하는 판 — 대기실</p><div class="hyg-seats">';
      seats.forEach(function (s, i) {
        var st = seatState(s);
        if (s.kind === 'p' && s.ctrl !== NET.hostUid && !st.ready) ready = false;
        h += '<div class="hyg-seat"><span class="hyg-no" style="background:' + SEATC[i] + '">' + (i + 1) + '</span><div class="hyg-seat-w"><div class="hyg-seat-b hyg-static">' +
          face(s) + '<span>' + esc(s.name) + (s.ctrl === ME && s.kind === 'p' ? ' <small>(나)</small>' : '') + '</span><i class="hyg-st ' + st.c + '">' + st.t + '</i></div>' +
          (NET.host && st.redo ? '<div class="hyg-go-row"><button class="hyg-btn small" type="button" data-act="reinv" data-i="' + i + '">다시 초대</button><button class="hyg-btn small" type="button" data-act="tocpu" data-i="' + i + '">컴퓨터로 바꾸기</button></div>' : '') +
          '</div></div>';
      });
      h += '</div>';
      if (NET.host) h += '<p class="hyg-note">' + (ready ? '모두 들어왔어요! <b>장사 시작!</b>을 누르세요.' : '초대한 사람이 들어오면 시작할 수 있어요.') + '</p>' +
        '<div class="hyg-go-row"><button class="hyg-btn" type="button" data-act="netclose">판 접기</button><button class="hyg-btn go" type="button" data-act="netstart"' + (ready ? '' : ' disabled') + '>장사 시작!</button></div>';
      else h += '<p class="hyg-note"><b>' + esc(iga(hostName())) + '</b> 시작하기를 기다려요…</p><div class="hyg-go-row"><button class="hyg-btn" type="button" data-act="netleave">나가기</button></div>';
      h += '</div>';
      if (h === lobbyHTML && body.querySelector('.hyg-lobby')) return;
      lobbyHTML = h;
      var a = document.activeElement, key = a && a.getAttribute && body.contains(a) ? a.getAttribute('data-act') + '|' + a.getAttribute('data-i') : null;
      body.className = 'hyg-body at-setup';
      body.innerHTML = h;
      var f = null;
      if (key) [].slice.call(body.querySelectorAll('[data-act]')).forEach(function (el) { if (el.getAttribute('data-act') + '|' + el.getAttribute('data-i') === key) f = el; });
      f = f && !f.disabled ? f : body.querySelector('.hyg-btn.go:not([disabled])') || body.querySelector('.hyg-btn');
      if (f) f.focus();
    }
    function netAct(act, d) {
      if (act === 'netrejoin') { var rid = ctx.load('hanyang_room', null); if (rid) joinNet(rid); return true; }
      if (!NET) return false;
      if (act === 'netstart' && NET.host) {
        var g = newGame(NET.seats); g.gid = Date.now();
        var n = NET;
        ctx.net.put(n.room, n.ver, g, null, 'play').then(function (r) {
          if (!r.ok) return toast(r.err === 'conflict' ? '대기실이 바뀌었어요. 다시 눌러 주세요' : netMsg(r), 2400);
          n.ver = r.ver; NET.status = 'play'; startGame(g, true);
        });
        return true;
      }
      if (act === 'netclose' && NET.host) { ctx.net.put(NET.room, NET.ver, null, null, 'closed'); leaveNet('판을 접었어요', true); return true; }
      if (act === 'netleave') {
        (NET.invites || []).forEach(function (i) { if (i.to === ME) ctx.net.answer(i.id, 'no'); });
        leaveNet('', true); return true;
      }
      if (act === 'reinv' && NET.host) { var s = NET.seats[+d.i]; if (s) ctx.net.invite(NET.room, s.ctrl).then(function (r) { toast(r.ok ? esc(s.name) + '에게 다시 초대를 보냈어요' : netMsg(r), 2000); }); return true; }
      if (act === 'tocpu' && NET.host) {
        var ns = NET.seats.slice(); ns[+d.i] = { kind: 'cpu', lv: 'normal', name: CPU.normal, ctrl: ME };
        ns = uniqueNames(ns.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; c.name = c.kind === 'cpu' ? CPU[c.lv] : c.name.replace(/ \d$/, ''); return c; }));
        ctx.net.put(NET.room, NET.ver, null, ns, null).then(function (r) { if (r.ok) { NET.ver = r.ver; NET.seats = ns; showLobby(); } else toast(netMsg(r), 2000); });
        return true;
      }
      if (act === 'netwait') { NET.waitUntil = Date.now() + 60000; drawSide(); return true; }
      if (act === 'netcpu' && NET.host && G && !G.over && seat().kind === 'p' && !mine(G.cur)) {
        var old = seat().name;
        G.seats[G.cur] = { kind: 'cpu', lv: 'normal', name: old + '(컴퓨터)', ctrl: ME };
        note(esc(old) + ' 자리를 컴퓨터가 대신해요');
        toast(esc(old) + ' 자리를 컴퓨터가 대신해요', 2000);
        saveGame(); beginTurn();
        return true;
      }
      return false;
    }

    /* ----- 사람 차례 누르기 ----- */
    function pickBank(c) {
      if (c === 'y') return toast('금은 찜할 때만 받아요');
      if (sel.indexOf(c) >= 0) {
        if (sel.length === 1 && G.bank[c] >= 4) sel = [c, c];
        else if (sel.length === 1) return toast('같은 물건 2개는 4개 이상 남았을 때만 돼요');
        else if (sel.length === 2 && sel[0] === sel[1]) { sel = [c]; }
        else { sel.splice(sel.indexOf(c), 1); }
      } else {
        if (sel.length >= 3 || (sel.length === 2 && sel[0] === sel[1])) return toast('이미 다 골랐어요');
        if (G.bank[c] - selCount(c) <= 0) return toast(GN[c] + '이(가) 없어요');
        sel.push(c);
      }
      focusKeep(function () { drawBoard(); drawSide(); });
    }

    on(host, 'click', function (e) {
      var b = e.target.closest('[data-n],[data-seat],[data-sp],[data-act],[data-m],[data-deck],[data-bank],[data-r],[data-dis]');
      if (!G && pickOpen != null && !e.target.closest('.hyg-seat.open')) {
        var was = pickOpen; pickOpen = null;
        if (!b) { focusSeat = was; return showSetup(); }
      }
      if (!b || b.disabled) return;
      var d = b.dataset || {};
      if (d.n) { pickOpen = null; draft = freshSeats(+d.n, draft); return showSetup(); }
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
      if (d.act && netAct(d.act, d)) return;
      if (d.act === 'again' && NET) {
        if (!NET.host) return;
        /* 처음 대기실 자리로(컴퓨터가 대신하던 사람도 돌아옴) */
        var g2 = newGame((NET.seats || G.seats).map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; return c; })); g2.gid = Date.now();
        startGame(g2); return;
      }
      if (d.act === 'start' && hasRemote()) { ctx.save('hanyang_setup', { seats: draft }); return startNet(netSeats(draft)); }
      if (d.act === 'start' || d.act === 'again') {
        if (d.act === 'start') ctx.save('hanyang_setup', { seats: draft });
        var seats = d.act === 'again' && G ? G.seats : uniqueNames(draft);
        return startGame(newGame(seats.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; })));
      }
      if (d.act === 'resume') { var sv = ctx.load('hanyang_game', null); if (sv) startGame(sv); return; }
      if (d.act === 'setup') {
        if (NET) {
          if (G && !G.over && !confirm('함께하는 판에서 나갈까요? 처음 화면의 [함께하던 판 다시 들어가기]로 돌아올 수 있어요.')) return;
          return leaveNet('', !G || G.over);
        }
        if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
        return showSetup();
      }
      if (d.act === 'look') { var ov = body.querySelector('#hyOv'); if (ov) ov.innerHTML = ''; return; }
      if (d.act === 'help') return;
      if (!humanTurn()) return;
      var pl = P();
      if (d.dis) { if (G.phase !== 'discard' || !pl.tok[d.dis]) return; var evd = doDiscard(G, d.dis); if (evd) return humanDone(evd); saveGame(); focusKeep(draw) || focusFor(); return; }
      if (G.phase !== 'act') return toast('먼저 물건을 돌려주세요');
      if (d.act === 'close') { modal = null; draw(); return focusFor(); }
      if (d.act === 'cancel') { sel = []; focusKeep(draw); return focusFor(); }
      if (d.act === 'pass') { if (G.moves > 0 && anyTake(G) && !confirm('아무것도 안 하고 차례를 넘길까요?')) return; return humanDone(doPass(G), { type: 'pass' }); }
      if (d.act === 'take') { if (!takeOK(G, sel)) return toast('고른 물건을 다시 확인해요'); beep(true); var tk = sel.slice(); return humanDone(doTake(G, tk), { type: 'take', sel: tk }); }
      if (d.act === 'buy' && modal) {
        var src = modal.type === 'm' ? { from: 'm', t: modal.t, i: modal.i } : { from: 'r', i: modal.i };
        if (!canBuy(pl, cardAt(G, src))) return;
        beep(true); return humanDone(doBuy(G, src), { type: 'buy' });
      }
      if (d.act === 'reserve' && modal) {
        if (pl.res.length >= 3 || modal.type === 'r') return;
        var rs = modal.type === 'm' ? { from: 'm', t: modal.t, i: modal.i } : { from: 'd', t: modal.t };
        if (!cardAt(G, rs)) return;
        return humanDone(doReserve(G, rs), { type: 'reserve' });
      }
      if (d.bank) return pickBank(d.bank);
      if (sel.length) return toast('물건 가져오기를 먼저 끝내거나 취소해요');
      if (d.m) { var mt = d.m.split(','); if (!G.market[+mt[0]][+mt[1]]) return; modal = { type: 'm', t: +mt[0], i: +mt[1] }; return drawModal(); }
      if (d.deck) { modal = { type: 'd', t: +d.deck }; return drawModal(); }
      if (d.r != null) { modal = { type: 'r', i: +d.r }; return drawModal(); }
    });
    on(host, 'change', function (e) {
      if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save('hanyang_help', help); if (G) focusKeep(function () { drawBoard(); drawSide(); }); }
    });
    on(window, 'resize', function () { if (G && !window.ResizeObserver) sizeBoard(); });
    /* 리모컨 · 자판: 화살표로 가장 가까운 단추로 옮김(창이 떠 있으면 창 안에서만), Esc = 창 닫기 · 고른 물건 취소 */
    function navMove(dir) {
      var a = document.activeElement, scope = body.querySelector('.hyg-ov,.hyg-over') || body;
      var list = [].slice.call(scope.querySelectorAll('button:not([disabled]),input')).filter(function (el) { return el.offsetParent !== null && el.tabIndex !== -1; });
      if (!a || list.indexOf(a) < 0) { if (list[0]) list[0].focus(); return; }
      var r0 = a.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2, best = null, bs = 1e9;
      list.forEach(function (el) {
        if (el === a) return;
        var r = el.getBoundingClientRect(), dx = r.left + r.width / 2 - x0, dy = r.top + r.height / 2 - y0;
        var along = dx * dir[1] + dy * dir[0], across = Math.abs(dir[1] ? dy : dx);
        if (along <= 4) return;
        var sc = along + across * 2.5;
        if (sc < bs) { bs = sc; best = el; }
      });
      if (best) best.focus();
    }
    on(document, 'keydown', function (e) {
      if (!G && pickOpen != null) {
        var os = [].slice.call(body.querySelectorAll('.hyg-pick-o')), at = os.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
        return;
      }
      if (!G) return;
      if (e.key === 'Escape') {
        if (modal) { e.preventDefault(); modal = null; draw(); return focusFor(); }
        if (sel.length) { e.preventDefault(); sel = []; focusKeep(draw); return focusFor(); }
        return;
      }
      var dir = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      var a = document.activeElement;
      if (!dir || !a || !body.contains(a)) return;
      e.preventDefault(); navMove(dir);
    });

    var cmd = netOK ? ctx.room : null;
    if (cmd && cmd.join) joinNet(cmd.join);
    else if (cmd && cmd.invite) {
      var meOpt = null; seatOptions().forEach(function (o) { if (o.kind === 'p' && o.id === ctx.me) meOpt = o; });
      draft = [meOpt || seatOptions()[0], { kind: 'r', uid: cmd.invite.uid, name: cmd.invite.name, avatar: cmd.invite.avatar }];
      startNet(netSeats(draft));
    } else showSetup();
    return function () {
      if (NET) { stopPoll(); if (NET.queue) flushPush(); }
      clearTimers(); if (toastT) clearTimeout(toastT);
      if (ro) ro.disconnect();
      if (G && !G.over && !NET) saveGame();
      NET = null;
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }

  return { mount: mount, _rules: { newGame: newGame, takeOK: takeOK, doTake: doTake, doBuy: doBuy, doReserve: doReserve, doDiscard: doDiscard, doPass: doPass,
    canBuy: canBuy, pts: pts, tokTotal: tokTotal, ranking: ranking, cpuPlan: cpuPlan, cpuDiscard: cpuDiscard, applyPlan: applyPlan, cardAt: cardAt, takeList: takeList } };
})();
