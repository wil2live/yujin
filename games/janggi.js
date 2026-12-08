/* 장기 — 9 × 10 줄, 초(파랑 — 2026-12-01 사용자 요청, 예전 초록)가 먼저. 말: 궁 · 사 · 차 · 포 · 마 · 상 · 졸(병). 궁성 안 대각선 길까지.
   상대 궁이 피할 곳 없이 잡히게 되면(외통수) 이김. 200수가 넘으면 남은 말 점수(한 덤 1.5)로 정함. 빅장은 쓰지 않음(쉬운 규칙).
   반복수 금지(2026-12-08 사용자 요청): 같은 판 모양(같은 차례)이 세 번째로 나오는 수는 못 둠 — 장군을 받아 피하는 수 · 그 수밖에 없을 때는 둘 수 있음.
   s.h = 마지막으로 말을 잡은 뒤 나온 판 모양 표(짧은 해시) — 잡으면 예전 모양으로 못 돌아가니 비움.
   도움 표시: 말을 누르면 갈 수 있는 곳 점 · 잡을 수 있는 말 테. 컴퓨터는 몇 수 앞을 읽음(쉬움 1 · 보통 2 · 어려움 3).
   공통 틀 games/duel.js 를 씀. */
window.JanggiGame = (function () {
  var C = 9, R = 10, SP = 60, MG = 34,   /* 판 둘레 나무 여백(2026-12-08 42→34, 휴대폰에서 판을 조금 더 크게) */ VW = MG * 2 + SP * (C - 1), VH = MG * 2 + SP * (R - 1);
  var VAL = { K: 0, R: 1300, C: 700, H: 500, E: 300, A: 300, P: 200 };
  var PT = { K: 0, R: 13, C: 7, H: 5, E: 3, A: 3, P: 2 };
  var NAME = { K: '궁', A: '사', R: '차', C: '포', H: '마', E: '상', P: '졸' };
  var HOW = {
    K: '궁성 안에서 한 칸씩(궁성 대각선 줄도). 잡히면 져요!',
    A: '궁성 안에서 한 칸씩 궁을 지켜요.',
    R: '앞뒤 · 옆으로 쭉 가요. 궁성 안에서는 대각선 줄도 가요. 가장 힘센 말!',
    C: '말 하나를 꼭 뛰어넘어서 가요. 포끼리는 넘지도 잡지도 못해요.',
    H: '한 칸 곧게 + 한 칸 대각선(날 일 자). 가는 길 첫 칸이 막히면 못 가요.',
    E: '한 칸 곧게 + 두 칸 대각선(쓸 용 자). 가는 길이 막히면 못 가요.',
    P: '앞이나 옆으로 한 칸. 뒤로는 못 가요. 상대 궁성에서는 대각선 앞으로도.'
  };
  var MATE = 100000;
  /* 한자 말(2026-11-28 사용자 요청): 楚 · 漢 궁, 車 包 馬 象 士, 卒(초) · 兵(한) */
  /* 2026-11-29 사용자 요청: 실제 장기처럼 초는 흘림체(초서) — 흘려 쓴 車 · 馬 는 车 · 马 모양이라 그 글자를 흘림 글꼴(Zhi Mang Xing)로, 한은 정자(해서) */
  var HJ = { R: '車', C: '包', H: '馬', E: '象', A: '士' }, HJ0 = { R: '车', H: '马' };
  function hj(ty, si) { return ty === 'K' ? (si ? '漢' : '楚') : ty === 'P' ? (si ? '兵' : '卒') : (!si && HJ0[ty]) || HJ[ty]; }
  function sideIcon(i) { return '<svg class="du-ic jg-ic" viewBox="0 0 40 40" aria-hidden="true">' + piece3d(20, 19, 16, i, 'K') + '</svg>'; }
  /* 그림 말(2026-11-29 사용자 요청 — 글꼴 대신 그림): games/janggi/{c|h}{K R C H E A P}.png, tools/make_janggi_png.js 로 만듦.
     그림은 200×200 에 반지름 80 말(가운데 100,92) + 아래 두께 · 그림자. ty = 말 종류 글자 */
  var PV = "20261201c";   /* 그림을 바꾸면 이 값을 바꿈 — 휴대폰에 남은 예전 그림 대신 새 그림을 받게 */
  function pimg(i, ty) { return "games/janggi/" + (i ? "h" : "c") + ty + ".png?v=" + PV; }
  function piece3d(x, y, r, i, ty) {
    var k = r / 80;
    return '<image href="' + pimg(i, ty) + '" x="' + (x - 100 * k).toFixed(1) + '" y="' + (y - 92 * k).toFixed(1) + '" width="' + (200 * k).toFixed(1) + '" height="' + (200 * k).toFixed(1) + '" class="jg-img"/>';
  }

  /* ---------- 판 ---------- 칸 q = r * 9 + c, 0줄이 위(한), 9줄이 아래(초). 말 = 'cR'(초 차) · 'hP'(한 병) */
  /* 상차림(2026-12-01 사용자 요청): 시작 전에 마 · 상 자리를 고름. 값은 그 사람 쪽에서 본 왼쪽부터 네 자리(H 마 · E 상) —
     초는 판 아래(왼쪽 = 0줄 쪽)라 칸 1 · 2 · 6 · 7, 한은 판 위라 그 사람의 왼쪽이 오른쪽 끝 → 칸 7 · 6 · 2 · 1. 'rnd' = 마음대로 */
  var SETUPS = ['HEEH', 'EHHE', 'HEHE', 'EHEH'];
  var SETN = { HEEH: '마상상마', EHHE: '상마마상', HEHE: '마상마상', EHEH: '상마상마', rnd: '마음대로' };
  function arr(v) { return SETUPS.indexOf(v) >= 0 ? v : v === 'rnd' ? SETUPS[Math.floor(Math.random() * 4)] : 'HEEH'; }
  function init(o) {
    o = o || {};
    var b = [], i, back = ['R', 'H', 'E', 'A', '', 'A', 'E', 'H', 'R'];
    for (i = 0; i < C * R; i++) b.push('');
    for (i = 0; i < 9; i++) if (back[i]) { b[i] = 'h' + back[i]; b[81 + i] = 'c' + back[i]; }
    var ca = arr(o.cho), ha = arr(o.han), cc = [1, 2, 6, 7], hc = [7, 6, 2, 1];
    for (i = 0; i < 4; i++) { b[81 + cc[i]] = 'c' + ca[i]; b[hc[i]] = 'h' + ha[i]; }
    b[13] = 'hK'; b[76] = 'cK';
    b[19] = b[25] = 'hC'; b[64] = b[70] = 'cC';
    for (i = 0; i < 9; i += 2) { b[27 + i] = 'hP'; b[54 + i] = 'cP'; }
    return { b: b, t: 0, cap: [[], []], cnt: 0, h: [pkey(b, 0)] };
  }
  /* 판 모양 해시(말 놓임 + 차례) — 반복수 금지용 */
  function pkey(b, t) {
    var h = 2166136261 ^ t, i, j, p;
    for (i = 0; i < 90; i++) { p = b[i] || '.'; for (j = 0; j < p.length; j++) { h ^= p.charCodeAt(j); h = Math.imul(h, 16777619); } h ^= 44; h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function seen(s, k) { var n = 0, h = s.h || []; for (var i = 0; i < h.length; i++) if (h[i] === k) n++; return n; }
  /* 세 번째 같은 모양을 만드는 수인가(잡는 수는 새 모양이라 아님) */
  function isRep(s, m) { return !m.x && s.h && s.h.length >= 4 && seen(s, pkey(move(s.b, m), 1 - s.t)) >= 2; }
  function sd(p) { return p ? (p[0] === 'c' ? 0 : 1) : -1; }
  function inB(r, c) { return r >= 0 && r < R && c >= 0 && c < C; }
  function inPal(r, c, side) { return c >= 3 && c <= 5 && (side == null ? (r <= 2 || r >= 7) : side === 1 ? r <= 2 : r >= 7); }
  /* 궁성 대각선 줄로 이어진 이웃 */
  function palDiag(r, c) {
    var out = [], cr = r <= 2 ? 1 : 8;
    if (!inPal(r, c)) return out;
    if (r === cr && c === 4) { [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (d) { out.push([r + d[0], c + d[1]]); }); }
    else if ((r === cr - 1 || r === cr + 1) && (c === 3 || c === 5)) out.push([cr, 4]);
    return out;
  }
  function pseudo(b, side) {
    var out = [];
    for (var q = 0; q < 90; q++) if (b[q] && sd(b[q]) === side) gen(b, q, out);
    return out;
  }
  function add(b, out, f, r, c, side) {
    if (!inB(r, c)) return false;
    var t = r * C + c, p = b[t];
    if (p && sd(p) === side) return false;
    out.push({ f: f, to: t, x: p || '' });
    return !p;
  }
  function gen(b, q, out) {
    var p = b[q], side = sd(p), ty = p[1], r = Math.floor(q / C), c = q % C, i, d, rr, cc;
    var ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    if (ty === 'K' || ty === 'A') {
      for (i = 0; i < 4; i++) { rr = r + ORTH[i][0]; cc = c + ORTH[i][1]; if (inPal(rr, cc, side)) add(b, out, q, rr, cc, side); }
      palDiag(r, c).forEach(function (a) { if (inPal(a[0], a[1], side)) add(b, out, q, a[0], a[1], side); });
    } else if (ty === 'R') {
      for (i = 0; i < 4; i++) { d = ORTH[i]; rr = r + d[0]; cc = c + d[1]; while (inB(rr, cc) && add(b, out, q, rr, cc, side)) { rr += d[0]; cc += d[1]; } }
      palRays(r, c).forEach(function (ray) { for (var k = 0; k < ray.length; k++) if (!add(b, out, q, ray[k][0], ray[k][1], side)) break; });
    } else if (ty === 'C') {
      for (i = 0; i < 4; i++) {
        d = ORTH[i]; rr = r + d[0]; cc = c + d[1];
        while (inB(rr, cc) && !b[rr * C + cc]) { rr += d[0]; cc += d[1]; }
        if (!inB(rr, cc) || b[rr * C + cc][1] === 'C') continue;   /* 넘을 말 없음 · 포는 못 넘음 */
        rr += d[0]; cc += d[1];
        while (inB(rr, cc)) {
          var t = b[rr * C + cc];
          if (!t) out.push({ f: q, to: rr * C + cc, x: '' });
          else { if (sd(t) !== side && t[1] !== 'C') out.push({ f: q, to: rr * C + cc, x: t }); break; }
          rr += d[0]; cc += d[1];
        }
      }
      palRays(r, c).forEach(function (ray) {   /* 궁성 모서리 → 가운데(넘을 말) → 맞은편 모서리 */
        if (ray.length < 2) return;
        var mid = b[ray[0][0] * C + ray[0][1]], tq = ray[1][0] * C + ray[1][1], tp = b[tq];
        if (mid && mid[1] !== 'C' && (!tp || (sd(tp) !== side && tp[1] !== 'C'))) out.push({ f: q, to: tq, x: tp || '' });
      });
    } else if (ty === 'H') {
      for (i = 0; i < 4; i++) {
        d = ORTH[i]; rr = r + d[0]; cc = c + d[1];
        if (!inB(rr, cc) || b[rr * C + cc]) continue;
        if (d[0]) { add(b, out, q, r + 2 * d[0], c - 1, side); add(b, out, q, r + 2 * d[0], c + 1, side); }
        else { add(b, out, q, r - 1, c + 2 * d[1], side); add(b, out, q, r + 1, c + 2 * d[1], side); }
      }
    } else if (ty === 'E') {
      for (i = 0; i < 4; i++) {
        d = ORTH[i]; var r1 = r + d[0], c1 = c + d[1];
        if (!inB(r1, c1) || b[r1 * C + c1]) continue;
        var dg = d[0] ? [[d[0], -1], [d[0], 1]] : [[-1, d[1]], [1, d[1]]];
        for (var k = 0; k < 2; k++) {
          var r2 = r1 + dg[k][0], c2 = c1 + dg[k][1];
          if (!inB(r2, c2) || b[r2 * C + c2]) continue;
          add(b, out, q, r2 + dg[k][0], c2 + dg[k][1], side);
        }
      }
    } else if (ty === 'P') {
      var f = side === 0 ? -1 : 1;
      add(b, out, q, r + f, c, side); add(b, out, q, r, c - 1, side); add(b, out, q, r, c + 1, side);
      if (inPal(r, c, 1 - side)) palDiag(r, c).forEach(function (a) { if (a[0] === r + f) add(b, out, q, a[0], a[1], side); });
    }
  }
  /* 궁성 대각선 줄 따라 가는 길(차 · 포): 모서리에서는 가운데 → 맞은편 모서리, 가운데에서는 모서리 하나씩 */
  function palRays(r, c) {
    if (!inPal(r, c)) return [];
    var cr = r <= 2 ? 1 : 8;
    if (r === cr && c === 4) return [[[r - 1, 3]], [[r - 1, 5]], [[r + 1, 3]], [[r + 1, 5]]];
    if ((r === cr - 1 || r === cr + 1) && (c === 3 || c === 5)) return [[[cr, 4], [2 * cr - r, 8 - c]]];
    return [];
  }
  function move(b, m) { var nb = b.slice(); nb[m.to] = nb[m.f]; nb[m.f] = ''; return nb; }
  function kingOf(b, side) { return b.indexOf(side ? 'hK' : 'cK'); }
  function attacked(b, q, by) { var ms = pseudo(b, by); for (var i = 0; i < ms.length; i++) if (ms[i].to === q) return true; return false; }
  function inCheck(b, side) { var k = kingOf(b, side); return k >= 0 && attacked(b, k, 1 - side); }
  function legal0(s) { var out = [], ms = pseudo(s.b, s.t); for (var i = 0; i < ms.length; i++) if (!inCheck(move(s.b, ms[i]), s.t)) out.push(ms[i]); return out; }
  /* 둘 수 있는 수 = 규칙상 수 − 반복수(장군을 받았을 때 · 반복수밖에 없을 때는 빼지 않음) */
  function legal(s) {
    var all = legal0(s);
    if (!s.h || s.h.length < 4 || inCheck(s.b, s.t)) return all;
    var ok = all.filter(function (m) { return !isRep(s, m); });
    return ok.length ? ok : all;
  }
  function apply(s, m) {
    var ok = null, ls = legal(s);
    for (var i = 0; i < ls.length; i++) if (ls[i].f === m.f && ls[i].to === m.to) ok = ls[i];
    if (!ok) return null;
    var nb = move(s.b, ok), cap = [s.cap[0].slice(), s.cap[1].slice()], mover = s.b[ok.f];
    if (ok.x) cap[s.t].push(ok.x[1]);
    var nk = pkey(nb, 1 - s.t), hist = ok.x ? [nk] : (s.h || [pkey(s.b, s.t)]).concat([nk]);
    var ns = { b: nb, t: 1 - s.t, cap: cap, cnt: s.cnt + 1, h: hist }, chk = inCheck(nb, ns.t);
    var pn = pname(mover), msg = ok.x ? pname(ok.x) + '을(를) 잡았어요!' : '';
    if (chk) msg = (msg ? msg + ' ' : '') + '장군!';
    return { s: ns, cap: !!ok.x, msg: msg, note: pn + ' 움직임' + (ok.x ? ' (' + pname(ok.x) + ' 잡음)' : '') + (chk ? ' 장군!' : ''), last: { f: ok.f, to: ok.to } };
  }
  function pname(p) { var si = p[0] === 'c' ? 0 : 1; return hj(p[1], si) + '(' + (p[1] === 'P' ? (si ? '병' : '졸') : p[1] === 'K' ? (si ? '한' : '초') + ' 궁' : NAME[p[1]]) + ')'; }
  function points(b, side) { var n = 0; for (var i = 0; i < 90; i++) if (b[i] && sd(b[i]) === side) n += PT[b[i][1]]; return n + (side ? 1.5 : 0); }
  function end(s) {
    if (!legal(s).length) return inCheck(s.b, s.t) ? { win: 1 - s.t, why: '외통수! 궁이 피할 곳이 없어요.' } : { win: 1 - s.t, why: '둘 수 있는 수가 하나도 없어요 — 궁이 갇혔어요.' };
    if (kingOf(s.b, s.t) < 0) return { win: 1 - s.t, why: '궁을 잡았어요!' };
    if (s.cnt >= 200) {
      var a = points(s.b, 0), h = points(s.b, 1);
      return { win: a > h ? 0 : 1, why: '200수가 지나서 남은 말 점수로 정해요 — 초 ' + a + '점 · 한 ' + h + '점(덤 1.5)' };
    }
    return null;
  }

  /* ---------- 컴퓨터: 짧게 앞을 읽기(알파베타) ---------- */
  function evaluate(b, side) {
    var v = 0;
    for (var q = 0; q < 90; q++) {
      var p = b[q]; if (!p) continue;
      var s0 = sd(p), x = VAL[p[1]], r = Math.floor(q / C), c = q % C;
      if (p[1] === 'P') x += (s0 === 0 ? 6 - r : r - 3) * 12 + (c === 4 ? 6 : 0);
      else if (p[1] === 'H' || p[1] === 'C') x += 10 - Math.abs(4 - c) * 3;
      v += s0 === side ? x : -x;
    }
    return v;
  }
  function order(ms) {
    for (var i = 0; i < ms.length; i++) ms[i].o = ms[i].x ? (ms[i].x[1] === 'K' ? 1e6 : VAL[ms[i].x[1]] * 10) : 0;
    return ms.sort(function (a, b) { return b.o - a.o; });
  }
  function search(b, side, depth, alpha, beta, st) {
    st.n++;
    if (depth === 0) return evaluate(b, side);
    var ms = order(pseudo(b, side)), best = -MATE * 2;
    if (!ms.length) return -MATE / 2;
    for (var i = 0; i < ms.length; i++) {
      if (ms[i].x && ms[i].x[1] === 'K') return MATE + depth;
      var v = -search(move(b, ms[i]), 1 - side, depth - 1, -beta, -alpha, st);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta || st.n > 120000) break;
    }
    return best;
  }
  function cpu(s, lv) {
    var ls = order(legal(s)), depth = lv === 'easy' ? 1 : lv === 'normal' ? 2 : 3, st = { n: 0 }, sc = [];
    if (!ls.length) return null;
    for (var i = 0; i < ls.length; i++) {
      var nb = move(s.b, ls[i]);
      var v = -search(nb, 1 - s.t, depth - 1, -MATE * 2, MATE * 2, st);
      v += Math.random() * (lv === 'easy' ? 220 : lv === 'normal' ? 30 : 6);
      sc.push({ m: ls[i], v: v });
    }
    sc.sort(function (a, b) { return b.v - a.v; });
    var m = sc[0].m;
    return { f: m.f, to: m.to, show: { f: m.f, to: m.to } };
  }

  /* ---------- 그리기 ---------- */
  function render(s, ui) {
    var fl = ui.flip, h = '<rect x="0" y="5" width="' + VW + '" height="' + VH + '" rx="12" class="om-edge"/><rect x="0" y="0" width="' + VW + '" height="' + VH + '" rx="12" class="om-wood"/>' + PG_DUEL.grain(VW, VH), i;
    function P(q) { var r = Math.floor(q / C), c = q % C; if (fl) { r = R - 1 - r; c = C - 1 - c; } return [MG + c * SP, MG + r * SP]; }
    for (i = 0; i < R; i++) h += '<line x1="' + MG + '" y1="' + (MG + i * SP) + '" x2="' + (VW - MG) + '" y2="' + (MG + i * SP) + '" class="om-ln"/>';
    for (i = 0; i < C; i++) h += '<line x1="' + (MG + i * SP) + '" y1="' + MG + '" x2="' + (MG + i * SP) + '" y2="' + (VH - MG) + '" class="om-ln"/>';
    [[0, 3, 2, 5], [0, 5, 2, 3], [7, 3, 9, 5], [7, 5, 9, 3]].forEach(function (L) {
      var a = P(L[0] * C + L[1]), z = P(L[2] * C + L[3]);
      h += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + z[0] + '" y2="' + z[1] + '" class="om-ln"/>';
    });
    var tg = {}, chk = inCheck(s.b, s.t) ? kingOf(s.b, s.t) : -1, last = ui.last;
    if (ui.tg) ui.tg.forEach(function (m) { tg[m.to] = m.x ? 'x' : 'm'; });
    for (var q = 0; q < 90; q++) {
      var xy = P(q), x = xy[0], y = xy[1], p = s.b[q];
      h += '<g class="du-q' + (tg[q] ? ' tg' : '') + '" data-q="' + q + '"><rect x="' + (x - SP / 2) + '" y="' + (y - SP / 2) + '" width="' + SP + '" height="' + SP + '" fill="transparent"/>';
      if (last && (q === last.f || q === last.to)) h += '<circle cx="' + x + '" cy="' + y + '" r="' + (q === last.f ? 10 : 29) + '" class="jg-last"/>';
      if (q === ui.sel) h += '<circle cx="' + x + '" cy="' + y + '" r="30" class="jg-sel"/>';
      if (q === chk) h += '<circle cx="' + x + '" cy="' + y + '" r="31" class="jg-chk"/>';
      if (p) {
        var si = sd(p), ty = p[1], rad = ty === 'K' ? 27 : ty === 'A' || ty === 'P' ? 19 : 23;
        h += piece3d(x, y - 2, rad, si, ty);
      }
      if (ui.hint && (q === ui.hint.f || q === ui.hint.to)) h += '<circle cx="' + x + '" cy="' + y + '" r="' + (q === ui.hint.to ? 31 : 13) + '" class="du-hint"/>';
      if (tg[q] && ui.help) h += tg[q] === 'x' ? '<circle cx="' + x + '" cy="' + y + '" r="28" class="du-capring"/>' : '<circle cx="' + x + '" cy="' + y + '" r="8" class="du-dot"/>';
      if (ui.cur === q && ui.mine) h += '<rect x="' + (x - 28) + '" y="' + (y - 28) + '" width="56" height="56" rx="8" class="du-cur"/>';
      h += '</g>';
    }
    return h;
  }
  function capHTML(s, i) {
    var list = s.cap[i].slice().sort(function (a, b) { return VAL[b] - VAL[a]; }), h = '';
    list.forEach(function (t) { h += '<img class="jg-cap" src="' + pimg(1 - i, t) + '" alt="' + hj(t, 1 - i) + '">'; });
    return (h || '<small>잡은 말 없음</small>') + ' <small>· ' + points(s.b, i) + '점</small>';
  }

  var S = {
    id: 'janggi', title: '장기', mode: 'move', flip: true,
    lineup: ['K', 'R', 'C', 'H', 'E', 'A', 'P'].map(function (t) { return '<span><svg class="du-ic jg-ic" viewBox="0 0 40 40" aria-hidden="true">' + piece3d(20, 19, 15, t === 'P' ? 1 : 0, t) + '</svg>' + (t === 'K' ? '궁(楚 · 漢)' : t === 'P' ? '졸 · 병(卒 · 兵)' : NAME[t]) + '</span>'; }).join(''),
    rules: ['<b>초</b>(파랑)가 먼저, 번갈아 말을 <b>하나씩</b> 움직여요. 상대 말이 있는 곳으로 가면 <b>잡아요</b>.',
      '상대 궁을 노리면 <b>장군!</b> — 장군을 받으면 꼭 피하거나 막아야 해요.',
      '상대 궁이 피할 곳이 없으면(<b>외통수</b>) 이겨요!',
      '같은 수를 되풀이해서 <b>같은 모양이 세 번째</b> 나오게 하는 수는 둘 수 없어요(<b>반복수 금지</b>) — 다른 수를 두세요. 장군을 피하는 수는 괜찮아요.',
      '말을 누르면 갈 수 있는 곳이 <b>점</b>으로 보여요. 말마다 움직이는 법이 아래에 나와요.'],
    side: [{ name: '초', short: '초', icon: sideIcon(0) }, { name: '한', short: '한', icon: sideIcon(1) }],
    init: init, turn: function (s) { return s.t; }, apply: apply, end: end, cpu: cpu,
    opts: [{ key: 'cho', label: '초 상차림', def: 'HEEH', choices: SETUPS.concat(['rnd']).map(function (v) { return { v: v, t: SETN[v] }; }) },
      { key: 'han', label: '한 상차림', def: 'HEEH', choices: SETUPS.concat(['rnd']).map(function (v) { return { v: v, t: SETN[v] }; }) }],
    optNote: '상차림 = 마(馬) · 상(象)을 놓는 차례 — 그 사람 쪽에서 본 왼쪽부터예요.',
    optPreview: function (o) {   /* 고른 상차림을 말 그림으로 미리 보기(각자 자기 쪽에서 본 왼쪽부터) */
      function row(si, v) {
        var a = SETUPS.indexOf(v) >= 0 ? v : null, t = ['R', a ? a[0] : '?', a ? a[1] : '?', 'A', 'K', 'A', a ? a[2] : '?', a ? a[3] : '?', 'R'], h = '';
        t.forEach(function (ty) { h += ty === '?' ? '<i class="jg-pv-q">?</i>' : '<img class="jg-pv" src="' + pimg(si, ty) + '" alt="">'; });
        return '<div class="jg-pvrow"><b>' + (si ? '한' : '초') + '</b>' + h + '</div>';
      }
      return row(0, o.cho) + row(1, o.han);
    },
    resign: true,   /* 기권 단추(2026-12-01) */
    ai: 'janggi',   /* 급수 컴퓨터 · 배우기(games/ai/janggi-ai.js) */
    mvText: function (s, m) { var p = s.b[m.f]; if (!p) return ''; return pname(p) + '을(를) 움직이는 수' + (s.b[m.to] ? ' (' + pname(s.b[m.to]) + ' 잡기)' : ''); },
    own: function (s, q) { return s.b[q] && sd(s.b[q]) === s.t; },
    targets: function (s, q) { return legal(s).filter(function (m) { return m.f === q; }); },
    noMove: function (s, q) {
      var rep = legal0(s).some(function (m) { return m.to === q && isRep(s, m); });
      if (rep && legal(s).every(function (m) { return m.to !== q; })) return '같은 모양이 세 번째로 나오는 수는 둘 수 없어요(반복수 금지) — 다른 수를 두세요';
      return s.b[q] ? '그 말은 잡을 수 없어요' : '거기로는 갈 수 없어요';
    },
    pickFirst: '먼저 움직일 내 말을 누르세요',
    render: render, view: function () { return [VW, VH + 6]; }, grid: function () { return { cols: C, rows: R }; },
    first: function (s) { return kingOf(s.b, s.t); },
    card: function (s, i) { return capHTML(s, i); },
    warn: function (s) { return inCheck(s.b, s.t) ? '장군!' : ''; },
    say: function (s, ui) {
      var chk = inCheck(s.b, s.t);
      if (ui.sel == null) return (chk ? '궁이 공격받고 있어요. <b>궁을 지키는 수</b>만 둘 수 있어요. ' : '') + '움직일 ' + (s.t ? '한' : '초') + ' 말을 누르세요.';
      var p = s.b[ui.sel], n = ui.tg ? ui.tg.length : 0;
      return '<b>' + pname(p) + '</b> — ' + HOW[p[1]] + (n ? (ui.help ? ' 점을 누르면 가요.' : ' 갈 곳을 누르세요.') : ' <b>지금은 갈 수 있는 곳이 없어요.</b>');
    },
    helpLabel: '갈 수 있는 곳 보기'
  };
  return { mount: function (host, ctx) { return PG_DUEL(host, ctx, S); }, _rules: { init: init, legal: legal, legal0: legal0, isRep: isRep, pkey: pkey, apply: apply, end: end, cpu: cpu, inCheck: inCheck, pseudo: pseudo, move: move, kingOf: kingOf, points: points } };
})();
