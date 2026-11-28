/* 수학공부 그림 부품. 모두 SVG 글자로 돌려줍니다. 움직임은 class 'pop' · 'drop' · 'hop' 등 + animation-delay(math.css).
   스탠바이미 엔진에 맞춰 CSS 움직임만 씁니다. */
window.MathArt = (function () {
  function d(i, step) { return ' style="animation-delay:' + (i * (step || 0.08)).toFixed(2) + 's"'; }
  /* width · height 를 적어 둬야 가운데 맞춤 칸에서 0 폭으로 줄지 않음(CSS 가 max-width 로 줄임) */
  function svg(w, h, body, cls) { return '<svg class="ma ' + (cls || '') + '" width="' + Math.round(w * 2.2) + '" height="' + Math.round(h * 2.2) + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + body + '</svg>'; }

  /* ---------- 안내 친구 다람쥐 '도토리' ---------- */
  function squirrel(mood) {
    var mouth = mood === 'happy' ? '<path d="M39 46q6 7 12 0" fill="#7a3b1c"/>' :
      mood === 'think' ? '<path d="M40 47h9" stroke="#7a3b1c" stroke-width="2.2" stroke-linecap="round"/>' :
        '<path d="M40 45q5 4 10 0" fill="none" stroke="#7a3b1c" stroke-width="2.2" stroke-linecap="round"/>';
    return '<svg class="dt ' + (mood || '') + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<g class="dt-tail"><path d="M64 84c22-2 32-20 26-40-5-17-22-22-30-12 10 0 15 8 12 18-3 11-14 14-18 26z" fill="#c26b2a"/>' +
      '<path d="M66 78c14-3 20-15 17-28-3-10-11-13-16-9 6 2 8 9 6 15-2 8-8 12-7 22z" fill="#e29a55"/></g>' +
      '<g class="dt-body"><ellipse cx="45" cy="72" rx="19" ry="20" fill="#d9853b"/><ellipse cx="45" cy="76" rx="11" ry="13" fill="#f6dcb0"/>' +
      '<ellipse cx="34" cy="90" rx="7" ry="4" fill="#b8642a"/><ellipse cx="56" cy="90" rx="7" ry="4" fill="#b8642a"/>' +
      '<g class="dt-acorn"><ellipse cx="45" cy="70" rx="6.5" ry="7.5" fill="#a8652e"/><path d="M37.5 66q7.5-7 15 0z" fill="#6e3f1a"/><path d="M45 59v-3" stroke="#6e3f1a" stroke-width="2"/></g>' +
      '<ellipse cx="36" cy="68" rx="4" ry="5" fill="#c97434"/><ellipse cx="54" cy="68" rx="4" ry="5" fill="#c97434"/></g>' +
      '<g class="dt-head"><path d="M28 24l4-14 8 10z" fill="#c26b2a"/><path d="M62 24l-4-14-8 10z" fill="#c26b2a"/>' +
      '<path d="M31 21l2-7 4 5z" fill="#f3b9a0"/><path d="M59 21l-2-7-4 5z" fill="#f3b9a0"/>' +
      '<circle cx="45" cy="38" r="19" fill="#d9853b"/><ellipse cx="45" cy="45" rx="12" ry="9" fill="#f6dcb0"/>' +
      '<g class="dt-eyes"><circle cx="37" cy="35" r="3.6" fill="#2a1a10"/><circle cx="53" cy="35" r="3.6" fill="#2a1a10"/>' +
      '<circle cx="38.2" cy="33.7" r="1.2" fill="#fff"/><circle cx="54.2" cy="33.7" r="1.2" fill="#fff"/></g>' +
      '<ellipse cx="45" cy="41" rx="2.6" ry="2" fill="#5a2c14"/>' + mouth +
      '<ellipse cx="31" cy="43" rx="3.5" ry="2.3" fill="#f2a0a0" opacity=".7"/><ellipse cx="59" cy="43" rx="3.5" ry="2.3" fill="#f2a0a0" opacity=".7"/></g></svg>';
  }

  /* ---------- 작은 물건 그림 ---------- */
  var ITEM = {
    acorn: '<ellipse cx="10" cy="12" rx="6.5" ry="7" fill="#b06a30"/><path d="M3 9q7-8 14 0z" fill="#6e3f1a"/><path d="M10 3v-2" stroke="#6e3f1a" stroke-width="2"/>',
    apple: '<circle cx="10" cy="12" r="7.5" fill="#d9453b"/><path d="M10 5q1-3 3-4" stroke="#6e3f1a" stroke-width="1.6" fill="none"/><ellipse cx="13.5" cy="4.5" rx="3" ry="1.6" fill="#4f9a4a"/><ellipse cx="7" cy="9" rx="2" ry="1.2" fill="#fff" opacity=".5"/>',
    candy: '<path d="M2 7l4 3-4 3zM18 7l-4 3 4 3z" fill="#f2a0b5"/><circle cx="10" cy="10" r="5.5" fill="#f26d8f"/><path d="M7 8q3 4 6 0" stroke="#fff" stroke-width="1.3" fill="none"/>',
    star: '<path d="M10 1.5l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.5-4 6-.6z" fill="#f5c842" stroke="#c99a1e" stroke-width=".8"/>',
    marble: '<circle cx="10" cy="10" r="7.5" fill="#5aa0d8"/><circle cx="7.5" cy="7.5" r="2.4" fill="#fff" opacity=".6"/>',
    pencil: '<rect x="3" y="7" width="12" height="6" fill="#f5c842"/><path d="M15 7l4 3-4 3z" fill="#f0d8b0"/><path d="M18 9.4l1 .6-1 .6z" fill="#333"/><rect x="1" y="7" width="2.5" height="6" fill="#f28da0"/>',
    fish: '<path d="M3 10q6-7 12 0-6 7-12 0z" fill="#f29a4a"/><path d="M15 10l4-4v8z" fill="#f29a4a"/><circle cx="6.5" cy="9" r="1" fill="#333"/>'
  };
  var ITEM_NAME = { acorn: '도토리', apple: '사과', candy: '사탕', star: '별', marble: '구슬', pencil: '연필', fish: '물고기' };
  function item(k, x, y, s, i, cls) {
    return '<g class="' + (cls || 'pop') + '"' + d(i || 0, 0.05) + '><g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + ITEM[k] + '</g></g>';
  }
  /* n개를 묶음(g)마다 테두리로 묶어 늘어놓음 */
  function items(k, n, group, perRow) {
    group = group || 0; perRow = perRow || (group ? group : 10);
    var out = '', size = 22, i, cols = Math.min(n, perRow), rows = Math.ceil(n / perRow);
    if (group) {
      var gN = Math.ceil(n / group), gCols = Math.min(gN, Math.max(1, Math.floor(10 / group)) || 1), gw = group * size + 10, gh = size + 12;
      gCols = Math.min(gN, Math.max(1, Math.floor(240 / gw)));
      var gRows = Math.ceil(gN / gCols);
      for (var g = 0; g < gN; g++) {
        var gx = (g % gCols) * (gw + 8), gy = Math.floor(g / gCols) * (gh + 8);
        out += '<rect class="pop" ' + d(g, 0.15).slice(1) + ' x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh + '" rx="10" fill="rgba(255,255,255,.12)" stroke="#f5d76e" stroke-width="2" stroke-dasharray="5 3"/>';
        for (i = 0; i < group && g * group + i < n; i++) out += item(k, gx + 5 + i * size, gy + 6, 1, g * group + i);
      }
      return svg(gCols * (gw + 8), gRows * (gh + 8), out);
    }
    for (i = 0; i < n; i++) out += item(k, (i % perRow) * size, Math.floor(i / perRow) * size, 1, i);
    return svg(cols * size, rows * size, out);
  }

  /* ---------- 수 모형(백 · 십 · 일) ---------- */
  function blocks(h, t, o) {
    var out = '', x = 0, i, k = 0, j;
    for (i = 0; i < h; i++, k++) {
      var g = '';
      for (j = 0; j < 10; j++) g += '<path d="M' + (x) + ' ' + (j * 5) + 'h50" stroke="#c99a1e" stroke-width=".7"/><path d="M' + (x + j * 5) + ' 0v50" stroke="#c99a1e" stroke-width=".7"/>';
      out += '<g class="pop"' + d(k, 0.12) + '><rect x="' + x + '" y="0" width="50" height="50" rx="2" fill="#f5d76e" stroke="#a87e12" stroke-width="1.5"/>' + g + '</g>';
      x += 56;
    }
    if (h) x += 6;
    for (i = 0; i < t; i++, k++) {
      var s = '';
      for (j = 1; j < 10; j++) s += '<path d="M' + x + ' ' + (j * 5) + 'h7" stroke="#2f7ea8" stroke-width=".7"/>';
      out += '<g class="drop"' + d(k, 0.08) + '><rect x="' + x + '" y="0" width="7" height="50" rx="1.5" fill="#7ec4e8" stroke="#2f7ea8" stroke-width="1.3"/>' + s + '</g>';
      x += 10;
    }
    if (t) x += 8;
    for (i = 0; i < o; i++, k++) {
      out += '<rect class="drop"' + d(k, 0.08) + ' x="' + (x + (i % 2) * 9) + '" y="' + (43 - Math.floor(i / 2) * 9) + '" width="7" height="7" rx="1.2" fill="#f2a0b5" stroke="#b5476a" stroke-width="1.2"/>';
      if (i % 2 === 1 || i === o - 1) { if (i % 2 === 1) { } }
    }
    if (o) x += 18;
    return svg(Math.max(x, 10), 52, out, 'blocks');
  }
  /* 동전(100원 · 10원 · 1원) */
  function coins(h, t, o) {
    var out = '', x = 0, k = 0, i;
    function coin(v, r, fill, stroke, txt) {
      out += '<g class="pop"' + d(k++, 0.07) + '><circle cx="' + (x + r) + '" cy="24" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
        '<text x="' + (x + r) + '" y="' + (24 + r * 0.32) + '" text-anchor="middle" font-size="' + (r * 0.8) + '" font-family="Jua,sans-serif" fill="' + stroke + '">' + txt + '</text></g>';
      x += r * 2 + 4;
    }
    for (i = 0; i < h; i++) coin(100, 18, '#e8e8e8', '#7a7a7a', '100');
    if (h) x += 6;
    for (i = 0; i < t; i++) coin(10, 14, '#e6b06a', '#8a5a1e', '10');
    if (t) x += 6;
    for (i = 0; i < o; i++) coin(1, 11, '#f0d78a', '#8a7a2e', '1');
    return svg(Math.max(10, x), 48, out, 'coins');
  }

  /* ---------- 수직선 뛰어 세기 ---------- */
  function hops(nums, blank, showArrows) {
    var w = 64, out = '', i;
    for (i = 0; i < nums.length; i++) {
      var x = i * w;
      if (showArrows !== false && i < nums.length - 1) out += '<path class="draw"' + d(i, 0.25) + ' d="M' + (x + 30) + ' 18q' + (w / 2) + ' -22 ' + w + ' 0" fill="none" stroke="#f5d76e" stroke-width="2.4" stroke-linecap="round"/>';
      out += '<g class="pop"' + d(i, 0.25) + '><rect x="' + (x + 4) + '" y="22" width="54" height="32" rx="8" fill="' + (i === blank ? 'rgba(245,215,110,.25)' : '#fbf8ef') + '" stroke="' + (i === blank ? '#f5d76e' : '#cdbf9c') + '" stroke-width="2" ' + (i === blank ? 'stroke-dasharray="5 3"' : '') + '/>' +
        '<text x="' + (x + 31) + '" y="45" text-anchor="middle" font-size="17" font-family="Jua,sans-serif" fill="' + (i === blank ? '#f5d76e' : '#2a241c') + '">' + (i === blank ? '?' : nums[i]) + '</text></g>';
    }
    return svg(nums.length * w + 4, 58, out, 'hops');
  }

  /* ---------- 도형 ---------- */
  var SHAPE_COL = ['#f2a0b5', '#7ec4e8', '#f5d76e', '#9fd49a', '#c9a6e8', '#f4b07a'];
  function rnd(r, a, b) { return a + r() * (b - a); }
  function poly(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z'; }
  /* k: tri · quad · rect · circ · pent · hex — 반지름 약 20 안 */
  function shapePath(k, r, cx, cy) {
    var pts = [], i, n, rot = rnd(r, 0, Math.PI * 2);
    if (k === 'circ') return null;
    if (k === 'rect') { var w = rnd(r, 14, 22), h = rnd(r, 10, 18); return poly([[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]]); }
    n = k === 'tri' ? 3 : k === 'quad' ? 4 : k === 'pent' ? 5 : 6;
    for (i = 0; i < n; i++) {
      var a = rot + i * Math.PI * 2 / n + (k === 'tri' || k === 'quad' ? rnd(r, -0.35, 0.35) : 0), rr = k === 'tri' || k === 'quad' ? rnd(r, 15, 22) : 20;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return poly(pts);
  }
  function shape(k, r, cx, cy, col, i) {
    var p = shapePath(k, r, cx, cy);
    var body = p ? '<path d="' + p + '" fill="' + col + '" stroke="#2a241c" stroke-width="2" stroke-linejoin="round"/>' :
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + rnd(r, 13, 20).toFixed(1) + '" fill="' + col + '" stroke="#2a241c" stroke-width="2"/>';
    return '<g class="pop"' + d(i || 0, 0.1) + '>' + body + '</g>';
  }
  function shapes(list, r, perRow) {
    perRow = perRow || Math.min(list.length, 6);
    var out = '';
    for (var i = 0; i < list.length; i++) out += shape(list[i], r, 26 + (i % perRow) * 52, 26 + Math.floor(i / perRow) * 52, SHAPE_COL[i % SHAPE_COL.length], i);
    return svg(Math.min(list.length, perRow) * 52, Math.ceil(list.length / perRow) * 52, out, 'shapes');
  }
  function oneShape(k, r, col) { return svg(52, 52, shape(k, r, 26, 26, col || '#7ec4e8', 0), 'one'); }
  /* 칠교판(네모 하나를 일곱 조각으로) */
  function tangram() {
    var P = [
      ['M0 0L100 0L50 50Z', '#f2a0b5'], ['M0 0L50 50L0 100Z', '#7ec4e8'], ['M100 0L100 50L75 25Z', '#f5d76e'],
      ['M75 25L100 50L75 75L50 50Z', '#9fd49a'], ['M50 50L75 75L25 75Z', '#c9a6e8'], ['M0 100L25 75L75 75L50 100Z', '#f4b07a'], ['M100 50L100 100L50 100Z', '#9ed8d0']
    ], out = '';
    for (var i = 0; i < P.length; i++) out += '<path class="pop"' + d(i, 0.15) + ' d="' + P[i][0] + '" transform="translate(4 4)" fill="' + P[i][1] + '" stroke="#2a241c" stroke-width="2" stroke-linejoin="round"/>';
    return svg(108, 108, out, 'tangram');
  }
  /* 네모를 선으로 나누기: mode 'diag1' · 'diag2' · 'cols' */
  function cutSquare(mode, n) {
    var out = '<rect x="4" y="4" width="100" height="100" fill="#7ec4e8" stroke="#2a241c" stroke-width="2.5"/>', i;
    if (mode === 'diag1') out += '<path class="draw" d="M4 4L104 104" stroke="#2a241c" stroke-width="2.5"/>';
    if (mode === 'diag2') out += '<path class="draw" d="M4 4L104 104M104 4L4 104" stroke="#2a241c" stroke-width="2.5"/>';
    if (mode === 'cols') for (i = 1; i < n; i++) out += '<path class="draw"' + d(i, 0.2) + ' d="M' + (4 + i * 100 / n) + ' 4V104" stroke="#2a241c" stroke-width="2.5"/>';
    if (mode === 'grid') for (i = 1; i < n; i++) out += '<path class="draw"' + d(i, 0.2) + ' d="M' + (4 + i * 100 / n) + ' 4V104M4 ' + (4 + i * 100 / n) + 'H104" stroke="#2a241c" stroke-width="2.5"/>';
    return svg(108, 108, out, 'cut');
  }

  /* ---------- 쌓기나무(한 줄, 빗겨 본 그림) ---------- */
  function cube(x, y, col, i) {
    var s = 22, dx = 11, dy = 8;
    var top = 'M' + x + ' ' + y + 'l' + dx + ' ' + (-dy) + 'h' + s + 'l' + (-dx) + ' ' + dy + 'z';
    var front = 'M' + x + ' ' + y + 'h' + s + 'v' + s + 'h' + (-s) + 'z';
    var side = 'M' + (x + s) + ' ' + y + 'l' + dx + ' ' + (-dy) + 'v' + s + 'l' + (-dx) + ' ' + dy + 'z';
    var c = col || ['#f5d76e', '#fbe9a6', '#d9b13c'];
    return '<g class="drop"' + d(i, 0.09) + '><path d="' + front + '" fill="' + c[0] + '" stroke="#5a4a2a" stroke-width="1.3"/><path d="' + top + '" fill="' + c[1] + '" stroke="#5a4a2a" stroke-width="1.3"/><path d="' + side + '" fill="' + c[2] + '" stroke="#5a4a2a" stroke-width="1.3"/></g>';
  }
  var RED = ['#e0645a', '#f29a90', '#b5433a'], BLUE = ['#6aa8e0', '#a6cdf0', '#3f7ab5'];
  /* heights: 열마다 높이, mark: {col, lv, c:'red'|'blue'} 목록 */
  function stack(heights, marks) {
    var out = '', k = 0, maxH = 0, i, j;
    for (i = 0; i < heights.length; i++) if (heights[i] > maxH) maxH = heights[i];
    var H = maxH * 22 + 16;
    for (i = 0; i < heights.length; i++) for (j = 0; j < heights[i]; j++) {
      var col = null;
      if (marks) for (var m = 0; m < marks.length; m++) if (marks[m].col === i && marks[m].lv === j) col = marks[m].c === 'red' ? RED : BLUE;
      out += cube(4 + i * 22, H - 22 - j * 22 + 4, col, k++);
    }
    return svg(heights.length * 22 + 20, H + 8, out, 'stack');
  }

  /* ---------- 수 카드 · 덧셈 막대 ---------- */
  function cards(nums) {
    var out = '';
    for (var i = 0; i < nums.length; i++) out += '<g class="flip"' + d(i, 0.15) + '><rect x="' + (i * 46 + 2) + '" y="2" width="40" height="54" rx="7" fill="#fbf8ef" stroke="#a87e12" stroke-width="2"/>' +
      '<text x="' + (i * 46 + 22) + '" y="39" text-anchor="middle" font-size="28" font-family="Jua,sans-serif" fill="#2a241c">' + nums[i] + '</text></g>';
    return svg(nums.length * 46, 58, out, 'cards');
  }
  /* 두 자리 수를 십 막대 + 일 큐브로, 두 수를 나란히 (덧셈 설명) */
  function twoNums(a, b, op) {
    var A = blocks(0, Math.floor(a / 10), a % 10), B = blocks(0, Math.floor(b / 10), b % 10);
    return '<div class="ma-row">' + A + '<span class="ma-op">' + (op || '+') + '</span>' + B + '</div>';
  }

  /* ---------- 길이: 자 · 1cm 막대 · 단위로 재기 ---------- */
  var CM = 20;
  function stick(x, y, w, kind, col, i) {
    col = col || '#f4b07a';
    if (kind === 'pencil') {
      var tip = Math.min(14, w * 0.3);
      return '<g class="pop"' + d(i || 0, 0.2) + '><rect x="' + x + '" y="' + y + '" width="' + (w - tip) + '" height="12" rx="2" fill="#f5c842" stroke="#a87e12" stroke-width="1.3"/>' +
        '<rect x="' + x + '" y="' + y + '" width="7" height="12" rx="2" fill="#f28da0" stroke="#b5476a" stroke-width="1.2"/>' +
        '<path d="M' + (x + w - tip) + ' ' + y + 'L' + (x + w) + ' ' + (y + 6) + 'L' + (x + w - tip) + ' ' + (y + 12) + 'Z" fill="#f0d8b0" stroke="#a87e12" stroke-width="1.2"/>' +
        '<path d="M' + (x + w - 4) + ' ' + (y + 4.6) + 'L' + (x + w) + ' ' + (y + 6) + 'L' + (x + w - 4) + ' ' + (y + 7.4) + 'Z" fill="#333"/></g>';
    }
    return '<g class="pop"' + d(i || 0, 0.2) + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="12" rx="4" fill="' + col + '" stroke="#2a241c" stroke-width="1.5"/></g>';
  }
  /* 자(0 ~ cm) 위에 물건들: objs = [{from, len, kind:'pencil'|'bar', col}] — from · len 은 cm(소수 가능) */
  function ruler(cm, objs) {
    var out = '', i, x0 = 12, top = 6 + (objs ? objs.length : 0) * 18, y = top + 4;
    (objs || []).forEach(function (o, k) {
      var ox = x0 + o.from * CM, oy = 6 + k * 18;
      out += stick(ox, oy, o.len * CM, o.kind, o.col, k);
      out += '<path class="draw" d="M' + ox + ' ' + (oy + 12) + 'V' + (y + 4) + 'M' + (ox + o.len * CM) + ' ' + (oy + 12) + 'V' + (y + 4) + '" stroke="#f5d76e" stroke-width="1.2" stroke-dasharray="3 2"/>';
    });
    out += '<rect x="' + (x0 - 8) + '" y="' + y + '" width="' + (cm * CM + 16) + '" height="34" rx="4" fill="#fbf3d4" stroke="#a87e12" stroke-width="1.5"/>';
    for (i = 0; i <= cm * 10; i++) {
      var tx = x0 + i * CM / 10, h = i % 10 === 0 ? 12 : i % 5 === 0 ? 8 : 5;
      out += '<path d="M' + tx.toFixed(1) + ' ' + y + 'v' + h + '" stroke="#5a4a2a" stroke-width="' + (i % 10 === 0 ? 1.4 : 0.6) + '"/>';
      if (i % 10 === 0) out += '<text x="' + tx.toFixed(1) + '" y="' + (y + 27) + '" text-anchor="middle" font-size="10" font-family="Jua,sans-serif" fill="#2a241c">' + (i / 10) + '</text>';
    }
    return svg(cm * CM + 24, y + 38, out, 'ruler');
  }
  /* 1cm 칸 n개를 이은 막대 */
  function cmBar(n, col) {
    var out = '<text x="2" y="12" font-size="10" font-family="Jua,sans-serif" fill="#f5d76e">1cm</text><path d="M2 15h' + CM + '" stroke="#f5d76e" stroke-width="1.6"/>';
    for (var i = 0; i < n; i++) out += '<rect class="pop"' + d(i, 0.12) + ' x="' + (2 + i * CM) + '" y="20" width="' + CM + '" height="16" fill="' + (col || '#9fd49a') + '" stroke="#2a241c" stroke-width="1.4"/>';
    return svg(n * CM + 4, 40, out, 'cmbar');
  }
  /* 물건(막대)을 단위(클립 · 지우개 · 뼘)로 몇 번 재는지: count 번, 끝 남는 것 없음 */
  var UNIT_W = { clip: 22, eraser: 44, span: 66 };
  function unitIcon(k, x, y, i) {
    var w = UNIT_W[k], g;
    if (k === 'clip') g = '<rect x="' + (x + 1) + '" y="' + y + '" width="' + (w - 2) + '" height="10" rx="5" fill="none" stroke="#c9d3dc" stroke-width="2"/><path d="M' + (x + 5) + ' ' + (y + 5) + 'h' + (w - 9) + '" stroke="#c9d3dc" stroke-width="1.6"/>';
    else if (k === 'eraser') g = '<rect x="' + (x + 1) + '" y="' + y + '" width="' + (w - 2) + '" height="12" rx="2" fill="#fbf8ef" stroke="#5a4a2a" stroke-width="1.2"/><rect x="' + (x + 1) + '" y="' + y + '" width="' + (w * 0.45) + '" height="12" rx="2" fill="#6aa8e0" stroke="#5a4a2a" stroke-width="1.2"/>';
    else g = '<path d="M' + (x + 2) + ' ' + (y + 12) + 'q' + (w / 2 - 2) + ' -16 ' + (w - 4) + ' 0" fill="none" stroke="#f2a0b5" stroke-width="3" stroke-linecap="round"/><circle cx="' + (x + 2) + '" cy="' + (y + 12) + '" r="3" fill="#f2a0b5"/><circle cx="' + (x + w - 2) + '" cy="' + (y + 12) + '" r="3" fill="#f2a0b5"/>';
    return '<g class="pop"' + d(i, 0.18) + '>' + g + '</g>';
  }
  function measure(count, k, kind) {
    var w = UNIT_W[k], L = count * w, out = stick(4, 4, L, kind || 'bar', '#f4b07a', 0);
    for (var i = 0; i < count; i++) out += unitIcon(k, 4 + i * w, 24, i + 1);
    return svg(L + 8, 42, out, 'measure');
  }

  /* ---------- 분류: 색 · 모양이 정해진 도형들 ---------- */
  var COLOR = { 빨강: '#e0645a', 파랑: '#6aa8e0', 노랑: '#f5d76e', 초록: '#7cc47a' };
  function shapesC(list, r, perRow) {
    perRow = perRow || Math.min(list.length, 6);
    var out = '';
    for (var i = 0; i < list.length; i++) out += shape(list[i].k, r, 26 + (i % perRow) * 52, 26 + Math.floor(i / perRow) * 52, COLOR[list[i].c] || list[i].c, i);
    return svg(Math.min(list.length, perRow) * 52, Math.ceil(list.length / perRow) * 52, out, 'shapes');
  }

  /* ---------- 몇의 몇 배: 위 a칸, 아래 a칸씩 k묶음 ---------- */
  function timesBar(a, k) {
    var s = 16, out = '', i, g;
    for (i = 0; i < a; i++) out += '<rect class="pop"' + d(i, 0.06) + ' x="' + (4 + i * s) + '" y="4" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="3" fill="#e0645a" stroke="#2a241c" stroke-width="1.2"/>';
    for (g = 0; g < k; g++) {
      var gx = 4 + g * a * s;
      out += '<rect class="pop"' + d(a + g * a, 0.06) + ' x="' + (gx - 2) + '" y="' + (s + 12) + '" width="' + (a * s + 2) + '" height="' + (s + 2) + '" rx="5" fill="none" stroke="#f5d76e" stroke-width="1.6" stroke-dasharray="4 2"/>';
      for (i = 0; i < a; i++) out += '<rect class="pop"' + d(a + g * a + i, 0.06) + ' x="' + (gx + i * s) + '" y="' + (s + 14) + '" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="3" fill="#6aa8e0" stroke="#2a241c" stroke-width="1.2"/>';
    }
    return svg(a * k * s + 8, s * 2 + 20, out, 'times');
  }

  return { squirrel: squirrel, items: items, item: item, ITEM_NAME: ITEM_NAME, blocks: blocks, coins: coins, hops: hops, shapes: shapes, oneShape: oneShape,
    tangram: tangram, cutSquare: cutSquare, stack: stack, cards: cards, twoNums: twoNums, svg: svg,
    ruler: ruler, cmBar: cmBar, measure: measure, shapesC: shapesC, COLOR: COLOR, timesBar: timesBar };
})();
