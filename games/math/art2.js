/* 수학 그림 2(2027-01-01): 2학년 2학기 ~ 4학년 2학기에서 쓰는 그림. MathArt 에 더함. 칠판(짙은 초록) 위에 그리므로 선은 밝게. */
(function () {
  var A = window.MathArt, svg = A.svg, INK = '#fbf8ef', YEL = '#f5d76e', PK = '#f2a0b5', BL = '#7ec4e8', GR = '#9fd49a', COLS = ['#f2a0b5', '#7ec4e8', '#f5d76e', '#9fd49a', '#c9a6e8', '#f4b07a'];
  function T(x, y, t, s, c, a) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="' + (s || 12) + '" font-family="Jua,sans-serif" fill="' + (c || INK) + '">' + t + '</text>'; }
  function L(x1, y1, x2, y2, c, w, x) { return '<path d="M' + (+x1).toFixed(1) + ' ' + (+y1).toFixed(1) + 'L' + (+x2).toFixed(1) + ' ' + (+y2).toFixed(1) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" fill="none" stroke-linecap="round"' + (x || '') + '/>'; }
  function P(pts, fill, c, w) { return '<path d="M' + pts.map(function (p) { return (+p[0]).toFixed(1) + ' ' + (+p[1]).toFixed(1); }).join('L') + 'Z" fill="' + (fill || 'rgba(126,196,232,.55)') + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round"/>'; }
  function rad(d) { return d * Math.PI / 180; }

  /* 수 카드 모형: 1000 · 100 · 10 · 1 이 적힌 동그라미. cnt = [천, 백, 십, 일] (뒤에서부터 맞춤) */
  A.chips = function (cnt) {
    var V = [1000, 100, 10, 1].slice(4 - cnt.length), CO = ['#f2a0b5', '#f5d76e', '#7ec4e8', '#9fd49a'].slice(4 - cnt.length), out = '', rows = 0;
    cnt.forEach(function (n, i) { if (!n) return; for (var k = 0; k < n; k++) out += '<g class="pop" style="animation-delay:' + (k * .05 + rows * .2).toFixed(2) + 's"><circle cx="' + (16 + k * 30) + '" cy="' + (16 + rows * 31) + '" r="14" fill="' + CO[i] + '" stroke="#2a241c" stroke-width="1.5"/>' + T(16 + k * 30, 20 + rows * 31, V[i], V[i] > 999 ? 11 : 12, '#2a241c') + '</g>'; rows++; });
    return svg(Math.max.apply(null, cnt) * 30 + 4, rows * 31 + 2, out, 'chips');
  };
  A.clock = function (h, m, s) {
    var out = '<circle cx="60" cy="60" r="56" fill="#fff" stroke="#7ec4e8" stroke-width="5"/>', i, a;
    for (i = 0; i < 60; i++) { a = i * Math.PI / 30; var r = i % 5 ? 50 : 46; out += L(60 + Math.sin(a) * r, 60 - Math.cos(a) * r, 60 + Math.sin(a) * 53, 60 - Math.cos(a) * 53, '#5a6785', i % 5 ? 1 : 2); }
    for (i = 1; i <= 12; i++) { a = i * Math.PI / 6; out += T((60 + Math.sin(a) * 37).toFixed(1), (64.5 - Math.cos(a) * 37).toFixed(1), i, 13, '#2b3450'); }
    function hand(deg, len, w, c) { var q = rad(deg); return L(60, 60, 60 + Math.sin(q) * len, 60 - Math.cos(q) * len, c, w); }
    out += hand((h % 12) * 30 + m / 2, 24, 6, '#d2493f') + hand(m * 6, 42, 3.6, '#24569a') + (s == null ? '' : hand(s * 6, 46, 1.4, '#2f8a4f')) + '<circle cx="60" cy="60" r="4" fill="#2b3450"/>';
    return svg(120, 120, out, 'clock');
  };
  /* 표: head 줄 + 줄들. 빈칸은 □ */
  A.table = function (head, rows) {
    return '<table class="mx-place mx-tbl"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<th>' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>';
  };
  /* ○ 그래프 */
  A.ox = function (names, vals, mark) {
    var mx = Math.max.apply(null, vals) + 1, w = 46, h = 17, out = '', i, k;
    for (k = 0; k <= mx; k++) { out += L(22, 6 + k * h, 22 + names.length * w, 6 + k * h, 'rgba(255,255,255,.35)', 1); if (k < mx) out += T(12, 19 + k * h, mx - k, 11); }
    for (i = 0; i <= names.length; i++) out += L(22 + i * w, 6, 22 + i * w, 6 + mx * h, 'rgba(255,255,255,.35)', 1);
    names.forEach(function (n, x) { out += T(22 + (x + .5) * w, 20 + mx * h, n, 11); for (k = 0; k < vals[x]; k++) out += mark === '×' ? T(22 + (x + .5) * w, 20 + (mx - 1 - k) * h, '×', 16, YEL) : '<circle cx="' + (22 + (x + .5) * w) + '" cy="' + (14.5 + (mx - 1 - k) * h) + '" r="5.5" fill="none" stroke="' + YEL + '" stroke-width="2"/>'; });
    return svg(26 + names.length * w, 26 + mx * h, out, 'graph');
  };
  /* 막대그래프 · 꺾은선그래프: 눈금 한 칸 step, 칸 수 n */
  function frame(names, step, n, unit, from) {
    var w = Math.max(38, 190 / names.length), h = 14, out = T(18, 9, unit ? '(' + unit + ')' : '', 9), k, H = n * h;
    for (k = 0; k <= n; k++) { out += L(30, 14 + H - k * h, 30 + names.length * w, 14 + H - k * h, k ? 'rgba(255,255,255,.3)' : INK, k ? .9 : 2); if (k % 5 === 0) out += T(26, 18 + H - k * h, (from || 0) + k * step, 10, INK, 'end'); }
    out += L(30, 14, 30, 14 + H, INK, 2);
    names.forEach(function (s, i) { out += T(30 + (i + .5) * w, 29 + H, s, 10.5); });
    return { out: out, w: w, h: h, H: H, W: 34 + names.length * w };
  }
  A.bars = function (names, vals, step, n, unit) {
    var f = frame(names, step, n, unit), out = f.out;
    vals.forEach(function (v, i) { if (v == null) return; var t = v / step * f.h; out += '<rect class="pop" style="animation-delay:' + i * .1 + 's" x="' + (30 + (i + .5) * f.w - 9) + '" y="' + (14 + f.H - t) + '" width="18" height="' + t + '" fill="' + COLS[i % 6] + '" stroke="#2a241c" stroke-width="1"/>'; });
    return svg(f.W, f.H + 34, out, 'graph');
  };
  A.lines = function (names, vals, step, n, unit, from) {
    var f = frame(names, step, n, unit, from), out = f.out, pts = vals.map(function (v, i) { return [30 + (i + .5) * f.w, 14 + f.H - (v - (from || 0)) / step * f.h]; });
    if (from) out += '<path d="M22 ' + (f.H + 9) + 'q4 -5 8 0t8 0" stroke="' + YEL + '" stroke-width="1.6" fill="none"/>';
    out += '<path d="M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + '" fill="none" stroke="' + PK + '" stroke-width="2.4"/>' + pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.4" fill="' + YEL + '" stroke="#2a241c"/>'; }).join('');
    return svg(f.W, f.H + 34, out, 'graph');
  };
  /* 그림그래프: 큰 그림 = big, 작은 그림 = small */
  A.picto = function (names, vals, k, big, small, unit) {
    var out = '', h = 27, W = 0;
    vals.forEach(function (v, i) { var x = 58, y = 4 + i * h, n = Math.floor(v / big), s = Math.round(v % big / small), j; out += T(28, y + 17, names[i], 12); for (j = 0; j < n; j++) { out += A.item(k, x, y, 1.1, j); x += 24; } for (j = 0; j < s; j++) { out += A.item(k, x, y + 9, .58, n + j); x += 13; } W = Math.max(W, x); out += L(4, y + h - 1, 260, y + h - 1, 'rgba(255,255,255,.2)', 1); });
    var y2 = vals.length * h + 8; W = Math.max(W + 6, 190);
    out += A.item(k, 60, y2, .9, 0) + T(82, y2 + 14, big + unit, 11, INK, 'start') + A.item(k, 128, y2 + 6, .52, 0) + T(141, y2 + 14, small + unit, 11, INK, 'start');
    return svg(W, y2 + 24, out, 'graph');
  };
  /* 수직선: from ~ to 를 n칸으로, marks [[칸 번호, 글자]], point 칸에 점 */
  A.line = function (n, marks, point) {
    var w = Math.min(26, 250 / n), out = L(8, 30, 16 + n * w, 30, INK, 2), i;
    for (i = 0; i <= n; i++) out += L(12 + i * w, i % 10 === 0 || n < 10 ? 22 : i % 5 === 0 ? 24 : 26, 12 + i * w, 34, INK, 1.6);
    marks.forEach(function (m) { out += T(12 + m[0] * w, 50, m[1], 13, YEL); });
    if (point != null) out += '<path class="pop" d="M' + (12 + point * w) + ' 19l-5 -10h10z" fill="' + PK + '"/>' + T(12 + point * w, 8, '㉠', 11, PK);
    return svg(24 + n * w, 56, out, 'line');
  };
  /* 분수 막대 여러 줄: [[칸 수, 색칠]…] */
  A.fbar = function (rows, w) {
    var W = w || 200, out = ''; rows.forEach(function (r, k) { for (var i = 0; i < r[0]; i++) out += '<rect x="' + (2 + i * W / r[0]) + '" y="' + (3 + k * 29) + '" width="' + W / r[0] + '" height="22" fill="' + (i < r[1] ? (r[2] || YEL) : 'rgba(255,255,255,.12)') + '" stroke="' + INK + '" stroke-width="1.6"/>'; });
    return svg(W + 4, rows.length * 29, out, 'fbar');
  };
  /* 모눈 100칸 가운데 n칸 색칠(소수 0.01) */
  A.grid100 = function (n) { var out = '', i; for (i = 0; i < 100; i++) out += '<rect x="' + (2 + i % 10 * 9) + '" y="' + (2 + Math.floor(i / 10) * 9) + '" width="9" height="9" fill="' + (i < n ? YEL : 'rgba(255,255,255,.1)') + '" stroke="rgba(255,255,255,.55)" stroke-width=".7"/>'; return svg(94, 94, out, 'grid100'); };
  /* 각: 두 변의 길이 len, rot 만큼 돌려 놓음. 숨은 각은 label 로 */
  A.ang = function (deg, rot, label, len) {
    var a = rad(rot || 0), z = a + rad(deg), r = len || 44, out = ''; function p(q, l) { return [60 + Math.cos(q) * l, 60 - Math.sin(q) * l]; } var s = p(a, 15), e = p(z, 15), u = p(a, r), v = p(z, r), m = p((a + z) / 2, 28);
    out += deg === 90 ? '<path d="M' + p(a, 11) + 'L' + [60 + (Math.cos(a) + Math.cos(z)) * 11, 60 - (Math.sin(a) + Math.sin(z)) * 11] + 'L' + p(z, 11) + '" fill="none" stroke="' + PK + '" stroke-width="2"/>' : '<path d="M' + s + 'A15 15 0 ' + (deg > 180 ? 1 : 0) + ' 0 ' + e + '" fill="none" stroke="' + PK + '" stroke-width="2.4"/>';
    return svg(120, 120, out + L(60, 60, u[0], u[1], INK, 3) + L(60, 60, v[0], v[1], INK, 3) + (label ? T(m[0].toFixed(1), (m[1] + 4).toFixed(1), label, 12, YEL) : ''), 'ang');
  };
  /* 각도기 위의 각: 오른쪽 0 도에서 deg */
  A.protractor = function (deg, flip) {
    var out = '<path d="M10 92A80 80 0 0 1 170 92Z" fill="rgba(255,255,255,.12)" stroke="' + INK + '" stroke-width="1.6"/>', i;
    for (i = 0; i <= 180; i += 10) { var a = rad(i), r = i % 30 ? 74 : 70; out += L(90 + Math.cos(a) * r, 92 - Math.sin(a) * r, 90 + Math.cos(a) * 79, 92 - Math.sin(a) * 79, INK, 1); if (i % 30 === 0) out += T((90 + Math.cos(a) * 60).toFixed(1), (96 - Math.sin(a) * 58).toFixed(1), flip ? 180 - i : i, 10); }
    var q = rad(flip ? 180 - deg : deg), z = flip ? 8 : 172; return svg(180, 102, out + L(90, 92, z, 92, YEL, 3) + L(90, 92, 90 + Math.cos(q) * 84, 92 - Math.sin(q) * 84, YEL, 3), 'ang');
  };
  /* 점으로 그린 도형 + 변 · 각에 글자. sides[i] = i번째 꼭짓점 → 다음 꼭짓점 변의 글자, angs[i] = 꼭짓점 안쪽 글자, marks: 직각 표시할 꼭짓점 */
  A.fig = function (pts, o) {
    o = o || {}; var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs) - 26, y0 = Math.min.apply(null, ys) - 18, W = Math.max.apply(null, xs) - x0 + 26, H = Math.max.apply(null, ys) - y0 + 18, n = pts.length, cx = xs.reduce(function (a, c) { return a + c; }, 0) / n, cy = ys.reduce(function (a, c) { return a + c; }, 0) / n;
    var q = pts.map(function (p) { return [p[0] - x0, p[1] - y0]; }), out = P(q, o.fill); cx -= x0; cy -= y0;
    (o.diag || []).forEach(function (d) { out += L(q[d[0]][0], q[d[0]][1], q[d[1]][0], q[d[1]][1], YEL, 2, ' stroke-dasharray="5 3"'); });
    (o.right || []).forEach(function (i) { var p = q[i], a = q[(i + 1) % n], c = q[(i + n - 1) % n]; function u(t) { var d = Math.hypot(t[0] - p[0], t[1] - p[1]); return [(t[0] - p[0]) / d * 9, (t[1] - p[1]) / d * 9]; } var e = u(a), f = u(c); out += '<path d="M' + (p[0] + e[0]) + ' ' + (p[1] + e[1]) + 'l' + f[0] + ' ' + f[1] + 'L' + (p[0] + f[0]) + ' ' + (p[1] + f[1]) + '" fill="none" stroke="' + PK + '" stroke-width="2"/>'; });
    (o.sides || []).forEach(function (s, i) { if (!s) return; var a = q[i], c = q[(i + 1) % n], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, d = Math.hypot(mx - cx, my - cy) || 1; out += T((mx + (mx - cx) / d * 15).toFixed(1), (my + (my - cy) / d * 11 + 4).toFixed(1), s, 12, YEL); });
    (o.angs || []).forEach(function (s, i) { if (!s) return; var p = q[i], d = Math.hypot(p[0] - cx, p[1] - cy) || 1, a = q[(i + 1) % n], c = q[(i + n - 1) % n], g = Math.abs(Math.atan2(a[1] - p[1], a[0] - p[0]) - Math.atan2(c[1] - p[1], c[0] - p[0])), far; if (g > Math.PI) g = 2 * Math.PI - g; far = Math.min(36, Math.max(0, 13 / Math.tan(g / 2) - 22)) * (g < .9 ? 1 : 0); far = Math.max(0, Math.min(far, d * .55 - 22)); /* 뾰족한 각은 글자를 더 안쪽으로 */ out += T((p[0] - (p[0] - cx) / d * (22 + far)).toFixed(1), (p[1] - (p[1] - cy) / d * (17 + far) + 4).toFixed(1), s, 11, INK); });
    (o.names || []).forEach(function (s, i) { var p = q[i], d = Math.hypot(p[0] - cx, p[1] - cy) || 1; out += T((p[0] + (p[0] - cx) / d * 11).toFixed(1), (p[1] + (p[1] - cy) / d * 10 + 4).toFixed(1), s, 12, PK); });
    return svg(W, H, out, 'fig');
  };
  /* 정다각형 점 */
  A.reg = function (n, r) { var l = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; l.push([Math.cos(a) * r, Math.sin(a) * r]); } return l; };
  /* 세 각이 주어진 삼각형 점(밑변 길이 w) */
  A.tri = function (a, c, w) { w = w || 110; var t = Math.tan(rad(a)), u = Math.tan(rad(c)), x = a === 90 ? 0 : c === 90 ? w : w * u / (t + u), h = a === 90 ? w * u : x * t; if (h > 95) { var k = 95 / h; w *= k; x *= k; h = 95; } return [[0, 0], [w, 0], [x, -h]].map(function (p) { return p; }); };
  /* 사각형: sq · rect · para · rhom · trap · any */
  A.QUAD = { sq: [[0, 0], [62, 0], [62, 62], [0, 62]], rect: [[0, 0], [92, 0], [92, 52], [0, 52]], para: [[24, 0], [108, 0], [84, 54], [0, 54]], rhom: [[46, 0], [92, 32], [46, 64], [0, 32]], trap: [[28, 0], [74, 0], [104, 54], [0, 54]], any: [[14, 6], [70, 0], [98, 58], [0, 46]] };
  /* 원: what 'r' 반지름 · 'd' 지름, label */
  A.circle = function (what, label, R) { R = R || 42; var c = R + 8, out = '<circle cx="' + c + '" cy="' + c + '" r="' + R + '" fill="rgba(126,196,232,.35)" stroke="' + INK + '" stroke-width="2.4"/>' + (what === 'd' ? L(c - R, c, c + R, c, YEL, 2.6) : what === 'r' ? L(c, c, c + R, c, YEL, 2.6) : '') + '<circle cx="' + c + '" cy="' + c + '" r="3" fill="' + PK + '"/>' + (label ? T(what === 'r' ? c + R / 2 : c, c - 6, label, 13, YEL) : ''); return svg(2 * c, 2 * c, out, 'circ'); };
  /* 크기가 같은 원 n개를 한 줄로(over: 서로 중심을 지나게 겹침) */
  A.circles = function (n, over, label) { var r = 26, s = over ? r : 2 * r, W = 2 * r + (n - 1) * s, out = '', i; for (i = 0; i < n; i++) out += '<circle cx="' + (6 + r + i * s) + '" cy="32" r="' + r + '" fill="rgba(126,196,232,.25)" stroke="' + INK + '" stroke-width="2"/><circle cx="' + (6 + r + i * s) + '" cy="32" r="2" fill="' + PK + '"/>'; out += L(6, 32, 6 + W, 32, YEL, 2.2) + T(6 + W / 2, 74, label || '', 13, YEL); return svg(W + 12, 80, out, 'circ'); };
  /* 선: seg 선분 · ray 반직선 · line 직선 */
  A.seg = function (k) { var out = L(k === 'line' ? 6 : 30, 30, k === 'seg' ? 110 : 134, 30, INK, 3); if (k !== 'seg') out += '<path d="M128 24l8 6-8 6" fill="none" stroke="' + INK + '" stroke-width="2.4"/>'; if (k === 'line') out += '<path d="M12 24l-8 6 8 6" fill="none" stroke="' + INK + '" stroke-width="2.4"/>'; return svg(140, 50, out + '<circle cx="30" cy="30" r="4" fill="' + YEL + '"/><circle cx="110" cy="30" r="4" fill="' + YEL + '"/>' + T(30, 18, 'ㄱ', 12, YEL) + T(110, 18, 'ㄴ', 12, YEL), 'seg'); };
  /* 모눈 위 조각: cells [[x,y]…], n × n */
  A.cells = function (cells, n, col) { var s = 14, out = '', i; n = n || 4; for (i = 0; i <= n; i++) out += L(3 + i * s, 3, 3 + i * s, 3 + n * s, 'rgba(140,150,140,.55)', .8) + L(3, 3 + i * s, 3 + n * s, 3 + i * s, 'rgba(140,150,140,.55)', .8); cells.forEach(function (c) { out += '<rect x="' + (3 + c[0] * s) + '" y="' + (3 + c[1] * s) + '" width="' + s + '" height="' + s + '" fill="' + (col || '#e0785a') + '" stroke="#2a241c" stroke-width="1.4"/>'; }); return svg(n * s + 6, n * s + 6, out, 'cells'); };
  /* 평행선과 수직인 선 */
  A.para = function (gap, label) { return svg(190, gap + 30, L(6, 12, 184, 12, INK, 3) + L(6, 12 + gap, 184, 12 + gap, INK, 3) + L(70, 12, 70, 12 + gap, YEL, 2.4) + L(104, 12, 150, 12 + gap, 'rgba(255,255,255,.5)', 2) + '<path d="M70 21h9v-9" fill="none" stroke="' + PK + '" stroke-width="2"/>' + T(66, 16 + gap / 2, label || '', 13, YEL, 'end'), 'para'); };
  /* 들이: max 눈금 통에 v 만큼. step 눈금 간격(mL) */
  A.beaker = function (v, max, step, lab) { var H = 84, out = '<path d="M14 8v88q0 6 6 6h52q6 0 6-6V8" fill="rgba(255,255,255,.08)" stroke="' + INK + '" stroke-width="2.6"/><rect class="pop" x="16" y="' + (98 - v / max * H) + '" width="60" height="' + (v / max * H + 2) + '" fill="rgba(126,196,232,.75)"/>', k; for (k = step; k <= max; k += step) { var y = 98 - k / max * H, big = Math.round(k / step) % 5 === 0 || max / step <= 5; out += L(78, y, big ? 66 : 71, y, INK, 1.4); if (big) out += T(83, y + 4, lab ? lab(k) : k, 10, YEL, 'start'); } return svg(128, 108, out, 'beaker'); };
  /* 저울 눈금판: 0 ~ max kg 바늘. 한 칸 = max*1000/n g */
  A.scale = function (g, maxKg, n) { var out = '<circle cx="62" cy="62" r="56" fill="#fff" stroke="#f4b07a" stroke-width="5"/>', i, per = n / maxKg; for (i = 0; i < n; i++) { var a = rad(i * 360 / n), r = i % per ? 48 : 43; out += L(62 + Math.sin(a) * r, 62 - Math.cos(a) * r, 62 + Math.sin(a) * 52, 62 - Math.cos(a) * 52, '#5a6785', i % per ? 1 : 2); if (i % per === 0) out += T((62 + Math.sin(a) * 33).toFixed(1), (66 - Math.cos(a) * 33).toFixed(1), i ? i / per + 'kg' : 0, 10, '#2b3450'); } var q = rad(g / (maxKg * 1000) * 360); return svg(124, 124, out + L(62, 62, 62 + Math.sin(q) * 46, 62 - Math.cos(q) * 46, '#d2493f', 3) + '<circle cx="62" cy="62" r="4" fill="#2b3450"/>', 'scale'); };
  /* 달력: 1일의 요일(0 일) · 날 수 · 가릴 날 */
  A.calendar = function (first, days, hide) { var W = ['일', '월', '화', '수', '목', '금', '토'], h = '<table class="mx-cal"><tr>' + W.map(function (w) { return '<th>' + w + '</th>'; }).join('') + '</tr><tr>', i; for (i = 0; i < first; i++) h += '<td></td>'; for (i = 1; i <= days; i++) { h += '<td' + (i === hide ? ' class="hid"' : '') + '>' + (i === hide ? '?' : i) + '</td>'; if ((first + i) % 7 === 0 && i < days) h += '</tr><tr>'; } return h + '</tr></table>'; };
  /* 무늬 줄: 글자 · 도형 부호 목록. tri quad circ star 와 '?' */
  A.pattern = function (list) { var out = '', s = 30; list.forEach(function (k, i) { var x = 16 + i * s, c = { tri: PK, quad: BL, circ: YEL, star: GR }[k]; out += k === 'tri' ? P([[x, 5], [x + 11, 26], [x - 11, 26]], c, '#2a241c', 1.5) : k === 'quad' ? P([[x - 10, 6], [x + 10, 6], [x + 10, 26], [x - 10, 26]], c, '#2a241c', 1.5) : k === 'circ' ? '<circle cx="' + x + '" cy="16" r="11" fill="' + c + '" stroke="#2a241c" stroke-width="1.5"/>' : k === 'star' ? '<g transform="translate(' + (x - 12) + ' 3) scale(1.2)"><path d="M10 1.5l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.5-4 6-.6z" fill="' + c + '" stroke="#2a241c"/></g>' : T(x, 24, k, 20, YEL); }); return svg(list.length * s + 4, 32, out, 'pattern'); };
  /* 커지는 배열: kind stair 계단 · sq 정사각형 · L ㄱ자 · row. 1 ~ n 번째 */
  A.grow = function (kind, n) { var out = '', x = 2, s = 9, H = n * s + 4, k, i, j; for (k = 1; k <= n; k++) { for (i = 0; i < (kind === 'row' ? 2 * k - 1 : k); i++) for (j = 0; j < (kind === 'stair' ? i + 1 : kind === 'sq' ? k : kind === 'L' ? (i === 0 ? k : 1) : 1); j++) out += '<rect x="' + (x + i * s) + '" y="' + (H - 2 - (j + 1) * s) + '" width="' + s + '" height="' + s + '" fill="' + COLS[(k - 1) % 6] + '" stroke="#2a241c" stroke-width="1"/>'; var w = (kind === 'row' ? 2 * k - 1 : k) * s; out += T(x + w / 2, H + 12, ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째'][k], 9); x += w + 16; } return svg(x, H + 16, out, 'grow'); };
  A.COLS = COLS;
})();
