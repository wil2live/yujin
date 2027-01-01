/* 과학공부 3~4학년 과정의 그림과 자료 도구(2027-01-01). window.SciKit — s31 · s32 · s41 · s42.js 와 사건(scase.js), 방 그림(srooms.js)이 같이 씀.
   자료 모양: 단계 ST(제목, [그림, 말] 궁금한 일, [실험…], [[그림, 말]…] 알았어요, [확인 문제…], [생각 문제…])
   문제 = [물음, 정답, 오답, 오답, 풀이, 그림(없어도 됨)] 또는 [문장, true|false, 풀이, 그림]. 물음 앞의 * 는 수준 진단에도 쓰는 문제. */
window.SciKit = (function () {
  var A = window.SciArt, INK = '#2f4a44';
  /* ---------- 바탕 도구 ---------- */
  /* 이모지로 나타내기 어려운 것: '@이름' 으로 씀(40×40 칸, 가운데 0,0) */
  var PICT = {
    pupa: '<path d="M0 -15Q11 -8 9 4Q6 15 0 16Q-6 15 -9 4Q-11 -8 0 -15Z" fill="#a8c070" stroke="#7f9a4a" stroke-width="2"/><path d="M-7 2h14M-6 7h12M-4 11h8" stroke="#7f9a4a" stroke-width="1.5"/>',
    tad: '<path d="M-4 0Q8 -8 17 0Q8 8 -4 0Z" fill="#6b7a5a"/><circle cx="-7" r="8" fill="#4f5d42"/><circle cx="-10" cy="-2" r="1.6" fill="#fff"/>',
    tad2: '<path d="M-4 0Q8 -8 17 0Q8 8 -4 0Z" fill="#6b7a5a"/><circle cx="-7" r="8" fill="#4f5d42"/><circle cx="-10" cy="-2" r="1.6" fill="#fff"/><path d="M0 5l4 6l-4 3M0 -5l4 -6l-4 -3" fill="none" stroke="#4f5d42" stroke-width="3" stroke-linecap="round"/>',
    dfly: '<path d="M0 -12V16" stroke="#3f8a5a" stroke-width="4" stroke-linecap="round"/><circle cy="-13" r="4" fill="#2f6a44"/><path d="M0 -6L-18 -11L-17 -5ZM0 -6L18 -11L17 -5ZM0 -2L-17 4L-14 8ZM0 -2L17 4L14 8Z" fill="#bfe3f0" stroke="#7fb0c4"/>',
    mole: '<ellipse cx="-1" cy="2" rx="15" ry="10" fill="#55555f"/><path d="M12 0l7 2l-7 4z" fill="#f0a0a8"/><path d="M4 10q7 0 9 7l-4 -2l-2 3l-3 -3l-3 2z" fill="#f5c0b0"/><circle cx="9" cy="-1" r="1" fill="#fff"/>',
    wt: '<path d="M-4 -12a4 4 0 1 1 8 0" fill="none" stroke="#5a6a72" stroke-width="2.5"/><path d="M-9 -10H9L13 12H-13Z" fill="#8a97a0"/>',
    iron: '<rect x="-14" y="-7" width="28" height="14" rx="2" fill="#9aa7b0"/><path d="M-14 -3h28" stroke="#dfe6ea" stroke-width="2"/>',
    wood: '<rect x="-14" y="-8" width="28" height="16" rx="2" fill="#c99658"/><path d="M-14 -3h28M-14 3h28" stroke="#a87040" stroke-width="1.5"/>',
    rub: '<ellipse rx="14" ry="9" fill="none" stroke="#e0762a" stroke-width="4"/>',
    bag: '<path d="M-11 -12Q0 -6 11 -12Q16 12 0 15Q-16 12 -11 -12Z" fill="#eaf6fc" stroke="#9fc4d0" stroke-width="2"/>',
    drum: '<ellipse cy="-5" rx="14" ry="6" fill="#fff6e0" stroke="#b5714a" stroke-width="2"/><path d="M-14 -5V8Q0 17 14 8V-5Q0 6 -14 -5Z" fill="#d9453b" stroke="#b5714a" stroke-width="2"/>',
    fork: '<path d="M-6 -14V-2Q-6 4 0 4Q6 4 6 -2V-14M0 4V15" fill="none" stroke="#8a97a0" stroke-width="4" stroke-linecap="round"/>',
    xylo: '<path d="M-15 -10h7v20h-7zM-6 -8h7v16h-7zM3 -6h7v12h-7zM12 -4h6v8h-6z" fill="#e0a03c"/>',
    cocc: '<circle cx="-6" cy="-4" r="5" fill="#b06ad0"/><circle cx="5" cy="-6" r="5" fill="#b06ad0"/><circle cx="0" cy="5" r="5" fill="#b06ad0"/><circle cx="10" cy="4" r="5" fill="#b06ad0"/>',
    rod: '<rect x="-14" y="-10" width="18" height="8" rx="4" fill="#4aa37a"/><rect x="-4" y="3" width="18" height="8" rx="4" fill="#4aa37a"/>',
    spira: '<path d="M0 -15V15" stroke="#5aae4a" stroke-width="9" stroke-linecap="round"/><path d="M-4 -11l8 5l-8 5l8 5l-8 5" fill="none" stroke="#2f6a2a" stroke-width="2"/>',
    para: '<ellipse rx="8" ry="15" fill="#b8d8e8" stroke="#6a9ab0" stroke-width="2" stroke-dasharray="2 1.5" transform="rotate(25)"/><circle r="3" fill="#6a9ab0"/>',
    mold: '<ellipse cy="12" rx="15" ry="4" fill="#d9b07a"/><path d="M-8 11V-4M0 11V-10M8 11V-3" stroke="#8fa3a8" stroke-width="1.6"/><circle cx="-8" cy="-6" r="3.5" fill="#3a4a50"/><circle cx="0" cy="-12" r="3.5" fill="#3a4a50"/><circle cx="8" cy="-5" r="3.5" fill="#3a4a50"/>',
    basalt: '<path d="M-15 6Q-14 -10 0 -12Q15 -9 15 5Q8 14 -4 13Q-13 13 -15 6Z" fill="#4a4a4e"/><circle cx="-6" cy="-3" r="2" fill="#222"/><circle cx="4" cy="2" r="2.4" fill="#222"/><circle cx="7" cy="-5" r="1.5" fill="#222"/><circle cx="-3" cy="7" r="1.5" fill="#222"/>',
    granite: '<path d="M-15 6Q-14 -10 0 -12Q15 -9 15 5Q8 14 -4 13Q-13 13 -15 6Z" fill="#d8d2cc"/><circle cx="-7" cy="0" r="2" fill="#333"/><circle cx="4" cy="-4" r="2.4" fill="#e8a8a0"/><circle cx="6" cy="5" r="2" fill="#333"/><circle cx="-2" cy="7" r="2.4" fill="#f5f0ea"/><circle cx="-1" cy="-6" r="1.6" fill="#333"/>',
    ice: '<path d="M-13 -7L1 -13L13 -7V8L-1 14L-13 8Z" fill="#d8f0fc" stroke="#7fb8d8" stroke-width="1.8"/><path d="M-13 -7L-1 -1L13 -7M-1 -1V14" fill="none" stroke="#7fb8d8" stroke-width="1.6"/><path d="M-9 0v5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    hyac: '<path d="M-3 4Q-16 -4 -11 -14Q0 -10 -1 4ZM3 4Q16 -4 11 -14Q0 -10 1 4Z" fill="#5aae4a"/><circle cx="-4" cy="5" r="5.5" fill="#8fd070"/><circle cx="5" cy="5" r="5.5" fill="#8fd070"/><path d="M-4 10v6M0 10v7M4 10v6" stroke="#6a8a5a" stroke-width="1.6"/><circle cy="-10" r="4" fill="#b08ae0"/>',
    magnet: '<path d="M-12 -12V2A12 12 0 0 0 12 2V-12H5V2A5 5 0 0 1 -5 2V-12Z" fill="#d9453b"/><path d="M-12 -12h7v6h-7zM5 -12h7v6h-7z" fill="#cfd8dc"/>'
  };
  function E(e, x, y, s, ex) { if (e.charAt(0) === '@') return '<g' + (ex || '') + '><g transform="translate(' + x + ' ' + y + ') scale(' + (s || 30) / 32 + ')">' + PICT[e.slice(1)] + '</g></g>'; return '<text x="' + x + '" y="' + y + '" font-size="' + (s || 30) + '" text-anchor="middle" dominant-baseline="central" font-family="Segoe UI Emoji,Noto Color Emoji,Apple Color Emoji,sans-serif"' + (ex || '') + '>' + e + '</text>'; }
  function T(t, x, y, s, c, an) { return '<text x="' + x + '" y="' + y + '" font-size="' + (s || 13) + '" text-anchor="' + (an || 'middle') + '" dominant-baseline="central" font-family="Jua,sans-serif" fill="' + (c || INK) + '">' + t + '</text>'; }
  function R(x, y, w, h, f, rx, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function C(x, y, r, f, ex) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function P(d, f, ex) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (ex || '') + '/>'; }
  function L(d, c, w, ex) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function G(x, y, body, s, cls) { return '<g' + (cls ? ' class="' + cls + '"' : '') + '><g transform="translate(' + x + ' ' + y + ')' + (s ? ' scale(' + s + ')' : '') + '">' + body + '</g></g>'; }
  function S(w, h, bg, body) { return A.svg(w, h, R(0, 0, w, h, bg || '#f4fbff', 12) + body, 'sk', 600 / w > 2.4 ? 2.4 : 600 / w); }
  function arrow(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), k = 5 + (w || 4);
    return L('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, c || '#d2493f', w || 4) + P('M' + (x2 + Math.cos(a) * k).toFixed(1) + ' ' + (y2 + Math.sin(a) * k).toFixed(1) + 'L' + (x2 + Math.cos(a + 2.3) * k).toFixed(1) + ' ' + (y2 + Math.sin(a + 2.3) * k).toFixed(1) + 'L' + (x2 + Math.cos(a - 2.3) * k).toFixed(1) + ' ' + (y2 + Math.sin(a - 2.3) * k).toFixed(1) + 'Z', c || '#d2493f');
  }
  function emo(e, px) { return '<svg class="sa em" width="' + (px || 44) + '" height="' + (px || 44) + '" viewBox="0 0 40 40" aria-hidden="true">' + E(e, 20, 21, 30) + '</svg>'; }
  /* '🐪 낙타|🐧 펭귄' → 이름 붙은 그림 줄. '→' 는 화살표 */
  function row(s, px) {
    return '<div class="sx-row">' + s.split('|').map(function (x, i) {
      if (x === '→' || x === '+' || x === '=') return '<span class="sx-arrow">' + x + '</span>';
      var k = x.indexOf(' ');
      return '<figure class="sx-fig" style="animation-delay:' + (i * .12).toFixed(2) + 's">' + emo(k < 0 ? x : x.slice(0, k), px || 92) + (k < 0 ? '' : '<figcaption>' + x.slice(k + 1) + '</figcaption>') + '</figure>';
    }).join('') + '</div>';
  }

  /* ---------- 자료 도구 ---------- */
  function pre(p) { return p ? { q: p[0], c: p[1], a: p[2] || 0, wide: true } : null; }
  function q(a) {
    var d = a[0].charAt(0) === '*', o = { q: d ? a[0].slice(1) : a[0] };
    if (d) o.dg = true;
    if (typeof a[1] === 'boolean') { o.ox = a[1]; o.exp = a[2]; if (a[3]) o.vis = a[3]; }
    else { o.c = a.slice(1, 4); o.exp = a[4]; if (a[5]) o.vis = a[5]; }
    return o;
  }
  function ST(title, ask, exp, learn, quiz, think) {
    return { title: title, concept: [{ art: ask[0], say: ask[1] }], exp: exp, learn: learn.map(function (l) { return { art: l[0], say: l[1] }; }), quiz: quiz.map(q), think: think.map(q) };
  }
  /* 나누기: 칸 [[id, 이름]…], 물건 [[그림, 이름, 칸, 까닭]…] */
  function sort(say, bins, items, after, p) {
    return { type: 'sort', say: say, bins: bins.map(function (b) { return { id: b[0], label: b[1] }; }), items: items.map(function (i) { return { html: i[0].charAt(0) === '<' ? i[0] : emo(i[0]), name: i[1], bin: i[2], why: i[3], msg: i[3] ? '맞아요! <b>' + i[1] + '</b> — ' + i[3] : '' }; }), after: after, predict: pre(p) };
  }
  function order(say, items, after) { return { type: 'order', say: say, items: items.map(function (i) { return { html: i[0].charAt(0) === '<' ? i[0] : emo(i[0], 58), name: i[1], msg: i[2] }; }), after: after }; }
  function time(btn, frames, after, p) { return { type: 'time', btn: btn, frames: frames.map(function (f) { return { art: f[0], say: f[1] }; }), after: after, predict: pre(p) }; }
  /* 조절하기: o = {label, min, max, v0, step, fmt, art(v), say(v), goals:[[이름, 확인(v)]…], after, pre} */
  function slide(o) { o.type = 'slide'; o.goals = o.goals.map(function (g) { return { name: g[0], test: g[1] }; }); o.predict = pre(o.pre); return o; }
  /* 살펴보기: parts = {id:[이름, 설명]} · find 면 이름을 듣고 찾기 */
  function look(say, art, parts, after, find) { var o = {}; for (var k in parts) o[k] = { name: parts[k][0], say: parts[k][1] }; return { type: 'look', mode: find ? 'find' : '', say: say, art: art, parts: o, after: after }; }
  function part(id, body, x, y, w, h) { return A.part(id, (w ? R(x, y, w, h, '#fff', 8, ' opacity="0"') : '') + body); }
  /* 누를 수 있는 그림 여러 개를 한 장면에: [[id, 그림, x, y, 크기]…] */
  function spots(list) { return list.map(function (s) { var z = s[4] || 36; return part(s[0], E(s[1], s[2], s[3], z), s[2] - z / 2, s[3] - z / 2, z, z); }).join(''); }

  /* ---------- 힘 ---------- */
  /* 시소: 왼쪽 · 오른쪽 = [그림, 무게, 칸 1~3] */
  function seesaw(l, r, note) {
    var m = (r ? r[1] * r[2] : 0) - (l ? l[1] * l[2] : 0), a = Math.max(-12, Math.min(12, m * 4)), b = '';
    for (var i = 1; i <= 3; i++) b += R(130 - i * 36 - 1, -3, 2, 8, '#8a5a32') + R(130 + i * 36 - 1, -3, 2, 8, '#8a5a32');
    function who(o, s) { return o ? E(o[0], 130 + s * o[2] * 36, -22 - (o[3] || 0) / 4, 32 + (o[3] || 0)) : ''; }
    return S(260, 140, '#eaf7e4', R(0, 112, 260, 28, '#b9df9a', 0) + P('M130 78L110 114H150Z', '#e8955a') +
      '<g style="transition:transform .8s" transform="translate(0 78) rotate(' + a + ' 130 0)">' + R(10, -4, 240, 9, '#c99658', 4) + b + who(l, -1) + who(r, 1) + '</g>' + (note ? T(note, 130, 128, 12) : ''));
  }
  /* 용수철저울: 늘어난 길이 = 무게(0~10) */
  function spring(w, e, name) {
    var len = 22 + w * 5, d = 'M0 18', n = 8, i;
    for (i = 1; i <= n; i++) d += 'L' + (i % 2 ? 8 : -8) + ' ' + (18 + len * i / n).toFixed(1);
    var ticks = ''; for (i = 0; i <= 10; i += 2) ticks += L('M22 ' + (40 + i * 5) + 'h8', '#5a7a72', 1.5) + T(i, 38, 40 + i * 5, 8);
    return R(-34, 4, 84, 8, '#8a5a32', 3) + L('M0 12V18', '#5a6a72', 2) + L(d, '#5a6a72', 2.5) + R(16, 34, 3, 62, '#cfe6e0', 1) + ticks + P('M0 ' + (18 + len) + 'h14', 'none', ' stroke="#d2493f" stroke-width="2.5"') + L('M0 ' + (18 + len) + 'v8', '#5a6a72', 2) + (e ? E(e, 0, 40 + len, 26) : '') + (name ? T(name, 0, 62 + len, 11) : '');
  }
  function springs(list) { return S(list.length * 96 + 10, 158, '#f4fbff', list.map(function (x, i) { return G(50 + i * 96, 0, spring(x[0], x[1], x[2])); }).join('')); }
  /* 지레: 받침과 짐 사이 1~5 */
  function lever(v) {
    var fx = 60 + v * 26, f = v;
    return S(260, 140, '#eaf7e4', R(0, 112, 260, 28, '#b9df9a') + P('M' + fx + ' 92L' + (fx - 13) + ' 113H' + (fx + 13) + 'Z', '#e8955a') + R(24, 86, 212, 7, '#c99658', 3) + R(28, 50, 38, 36, '#9aa7b0', 8) + T('돌', 47, 68, 13, '#fff') + arrow(222, 40 - f * 3, 222, 74, '#d2493f', 2 + f) + T(['아주 작은 힘', '작은 힘', '보통 힘', '큰 힘', '아주 큰 힘'][v - 1], 196, 24, 13, '#d2493f'));
  }
  /* 빗면: 기울기 1~4 */
  function ramp(v) {
    var h = 62, w = [176, 132, 92, 56][v - 1], x = 236 - w, a = Math.atan2(h, w) * 180 / Math.PI;
    return S(260, 140, '#eaf7e4', R(0, 112, 260, 28, '#b9df9a') + P('M' + x + ' 112L236 ' + (112 - h) + 'V112Z', '#d9b07a') + G(x + w * .42, 112 - h * .42, '<g transform="rotate(' + (-a) + ')">' + R(-13, -26, 26, 26, '#b5714a', 3) + L('M-13 -13h26M0 -26v26', '#8a5030', 1.5) + arrow(18, -13, 24 + v * 7, -13, '#d2493f', 2 + v) + '</g>'));
  }

  /* ---------- 자석 ---------- */
  function bar(x, y, flip, w) { w = w || 70; var a = flip ? '#3b73c4' : '#d9453b', b = flip ? '#d9453b' : '#3b73c4', n = flip ? 'S' : 'N', s = flip ? 'N' : 'S'; return R(x, y, w / 2, 22, a, 3) + R(x + w / 2, y, w / 2, 22, b, 3) + T(n, x + w / 4, y + 12, 14, '#fff') + T(s, x + w * 3 / 4, y + 12, 14, '#fff'); }
  function twoMag(f1, f2, gap) {
    var same = f1 !== f2, g = gap == null ? (same ? 46 : 0) : gap, x1 = 130 - 74 - g / 2, x2 = 130 + 4 + g / 2;
    if (!same && gap == null) { x1 = 58; x2 = 130; }
    return S(260, 90, '#f4fbff', bar(x1, 34, f1, 72) + bar(x2, 34, f2, 72) + (same ? arrow(x1 + 30, 70, x1 - 2, 70, '#e0a00f', 4) + arrow(x2 + 42, 70, x2 + 74, 70, '#e0a00f', 4) + T('밀어요!', 130, 18, 14, '#e0a00f') : T('철컥! 붙어요', 130, 18, 14, '#2f8a7a')));
  }
  function compass(a, x, y, r) { r = r || 24; return G(x, y, C(0, 0, r, '#fff', ' stroke="#8a6a3a" stroke-width="3"') + '<g style="transition:transform .6s" transform="rotate(' + a + ')">' + P('M0 ' + (-r + 5) + 'L5 0H-5Z', '#d9453b') + P('M0 ' + (r - 5) + 'L5 0H-5Z', '#3b73c4') + '</g>' + C(0, 0, 2, '#333')); }

  /* ---------- 물 · 열 ---------- */
  function thermo(x, y, t, lo, hi) { lo = lo == null ? -10 : lo; hi = hi || 100; var h = Math.max(2, (t - lo) / (hi - lo) * 66); return G(x, y, R(-5, 0, 10, 74, '#fff', 5, ' stroke="#9fb3bb" stroke-width="2"') + R(-2.5, 74 - h, 5, h, '#e0453b', 2) + C(0, 80, 8, '#e0453b', ' stroke="#9fb3bb" stroke-width="2"') + T(t + '℃', 0, -9, 12)); }
  /* 비커: o = {lv 물 높이 0~1, ice 얼음 수, boil 거품, steam 김, drops 바깥 물방울, mark 처음 높이, c 색, cap 덮개} */
  function beaker(x, y, o) {
    var h = 70, w = 64, lh = h * (o.lv || 0), b = '', i;
    b += R(-w / 2, h - lh, w, lh, o.c || '#9fd4f2', 4);
    for (i = 0; i < (o.ice || 0); i++) b += R(-24 + (i % 3) * 17, h - lh - 4 + Math.floor(i / 3) * 15, 14, 14, '#e6f6ff', 3, ' stroke="#9fc8e0" stroke-width="1.5"');
    for (i = 0; i < (o.boil || 0); i++) b += C(-22 + (i * 17) % 46, h - 8 - (i * 11) % Math.max(10, lh - 8), 3 + i % 3, '#fff', ' opacity=".85" class="hover" style="animation-delay:' + i * .15 + 's"');
    for (i = 0; i < (o.steam || 0); i++) b += L('M' + (-18 + i * 18) + ' -6q-6 -8 0 -15t0 -15', '#c5d5dc', 3, ' class="hover" style="animation-delay:' + i * .3 + 's"');
    for (i = 0; i < (o.drops || 0); i++) b += P('M' + (i % 2 ? w / 2 + 4 : -w / 2 - 4) + ' ' + (18 + i * 7) + 'q-4 7 0 8t0 -8', '#5aaee0');
    if (o.mark) b += L('M' + (-w / 2 - 6) + ' ' + (h - h * o.mark) + 'h10', '#d2493f', 3) + T('처음', -w / 2 - 12, h - h * o.mark - 10, 10, '#d2493f');
    if (o.cap) b += R(-w / 2 - 4, -8, w + 8, 7, '#8fb8c8', 3);
    return G(x, y, b + L('M' + -w / 2 + ' 0V' + (h - 4) + 'q0 4 4 4H' + (w / 2 - 4) + 'q4 0 4 -4V0', '#8fb0bd', 3));
  }
  function fire(x, y) { return G(x, y, R(-22, 14, 44, 8, '#6b7a82', 3) + P('M0 -12q14 14 8 24h-16q-6 -10 8 -24z', '#f5a03c', ' class="flut"')); }

  /* ---------- 기체 ---------- */
  function dots(x, y, w, h, n, c) { var o = ''; for (var i = 0; i < n; i++) o += C((x + 5 + (i * 37 % 97) / 97 * (w - 10)).toFixed(1), (y + 5 + (i * 61 % 89) / 89 * (h - 10)).toFixed(1), 2.6, c || '#4a90c8', ' class="hover" style="animation-delay:' + (i * .13 % 1.2).toFixed(2) + 's"'); return o; }
  /* 주사기: push 0~4, k 'air'|'water' */
  function syringe(push, k) { var w = 130 - (k === 'air' ? push * 22 : push * 1); return S(260, 100, '#f4fbff', R(40, 36, 140, 34, '#fff', 5, ' stroke="#8fb0bd" stroke-width="3"') + R(26, 48, 14, 10, '#8fb0bd', 2) + R(20, 44, 8, 18, '#d2493f', 2) + (k === 'air' ? dots(42, 38, w, 30, 16) : R(42, 38, w, 30, '#9fd4f2', 3)) + R(42 + w, 37, 9, 32, '#4a5a62', 2) + R(50 + w, 48, 52, 10, '#9aa7b0', 2) + R(100 + w, 36, 7, 34, '#4a5a62', 2) + (push ? arrow(134 + w > 246 ? 250 : 140 + w, 53, 116 + w, 53, '#d2493f', 2 + push) : '') + T(k === 'air' ? '공기' : '물', 60, 22, 14)); }

  /* ---------- 땅 ---------- */
  /* 흐르는 물: 기울기 1~3, 물 양 1~3 → 깎임과 쌓임 */
  function stream(sl, am) {
    var k = (sl + am - 1) / 5, top = 84 - sl * 20, cut = 4 + k * 20, pile = 4 + k * 22;
    return S(280, 150, '#eaf6fc', P('M0 ' + top + 'L60 ' + (top + 4) + 'Q140 ' + (top + 30 + cut) + ' 210 128L280 132V150H0Z', '#c69a62') + P('M186 130Q226 ' + (130 - pile) + ' 274 132Z', '#e6c48a') + L('M6 ' + (top - 2) + 'L60 ' + (top + 2) + 'Q140 ' + (top + 28 + cut) + ' 208 ' + (126 - pile / 3), '#4aa3d8', 3 + am * 2) + E('🚿', 24, top - 20, 26) + T('깎여요', 104, top - 6 + cut / 2, 13, '#a3552a') + T('쌓여요', 236, 118 - pile, 13, '#a3552a'));
  }
  /* 화산: st 0 조용 1 연기 2 분출 3 굳음 */
  function volcano(st) {
    var o = R(0, 118, 260, 32, '#a8c98a') + P('M30 120L112 44H148L230 120Z', '#8a6a55') + P('M112 44H148L142 56H118Z', '#5a4338') + P('M122 120V54H138V120Z', st ? '#f0623a' : '#a87050');
    if (st) o += [0, 1, 2, 3].map(function (i) { return C(118 + i * 13 - (i % 2) * 6, 26 - (i % 2) * 11, 12 + i % 2 * 4, '#8f979c', ' opacity=".8" class="hover" style="animation-delay:' + i * .2 + 's"'); }).join('');
    if (st === 2) o += P('M116 46Q104 76 78 106L96 110Q118 80 130 50Z', '#f0623a') + P('M142 48Q156 74 176 104L164 108Q142 78 134 50Z', '#f58a3a') + [0, 1, 2, 3, 4].map(function (i) { return C(92 + i * 20, 34 - (i % 3) * 9, 3.5, i % 2 ? '#f0623a' : '#6b5548', ' class="hover"'); }).join('');
    if (st === 3) o += P('M116 46Q104 76 78 106L96 110Q118 80 130 50Z', '#4a4440') + P('M142 48Q156 74 176 104L164 108Q142 78 134 50Z', '#55504a');
    return S(260, 150, '#e6f2fa', o);
  }

  /* ---------- 하늘 ---------- */
  /* 달: 음력 날짜 */
  function moonG(d, r) {
    d = (d % 29.5 + 29.5) % 29.5; var w = d > 14.75, t = w ? 29.5 - d : d, c = Math.cos(t / 14.75 * Math.PI), rx = Math.max(.1, Math.abs(c) * r).toFixed(2);
    return C(0, 0, r, '#39435f') + '<g' + (w ? ' transform="scale(-1 1)"' : '') + '>' + P('M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + rx + ' ' + r + ' 0 0 ' + (c > 0 ? 0 : 1) + ' 0 ' + -r + 'Z', '#ffe9a0') + '</g>';
  }
  function stars(w, h, n) { var o = ''; for (var i = 0; i < n; i++) o += C((i * 73 % w), (i * 41 % h), 1 + i % 3 * .5, '#fff', ' opacity="' + (.5 + i % 4 * .15) + '"'); return o; }
  function moon(d, name) { return S(200, 130, '#1d2748', stars(200, 130, 22) + G(100, name ? 56 : 65, moonG(d, 42)) + (name ? T(name, 100, 116, 15, '#ffe9a0') : '')); }
  function moons(list) { return S(list.length * 62 + 12, 96, '#1d2748', stars(list.length * 62, 90, 18) + list.map(function (m, i) { return G(37 + i * 62, 42, moonG(m[0], 23)) + T(m[1], 37 + i * 62, 82, 11, '#ffe9a0'); }).join('')); }
  var PL = [['mercury', '수성', '#b5a394', 5], ['venus', '금성', '#e8c878', 9], ['earth', '지구', '#4a90d8', 10], ['mars', '화성', '#d0643c', 7], ['jupiter', '목성', '#d8a878', 26], ['saturn', '토성', '#e0c890', 21], ['uranus', '천왕성', '#9adbe0', 15], ['neptune', '해왕성', '#4a68d8', 14]];
  function planets(pick) {
    var x = 44, o = stars(350, 120, 30) + C(-8, 56, 36, '#ffb52e');
    PL.forEach(function (p) { x += p[3] + 3; o += part(p[0], (p[0] === 'saturn' ? '<ellipse cx="' + x + '" cy="56" rx="33" ry="7" fill="none" stroke="#c8a868" stroke-width="3" transform="rotate(-14 ' + x + ' 56)"/>' : '') + C(x, 56, p[3], p[2]) + (pick ? '' : T(p[1], x, p[3] > 12 ? 96 : 84 - (p[0] === 'venus' || p[0] === 'mars' ? 0 : 12) + (p[0] === 'venus' || p[0] === 'mars' ? 12 : 0), 10, '#fff')), x - p[3] - 2, 20, p[3] * 2 + 4, 72); x += p[3] + 4 + (p[0] === 'jupiter' || p[0] === 'saturn' ? 9 : 2); });
    return S(350, 120, '#141c38', o);
  }
  /* 북두칠성과 북극성: a 도 돌림 */
  function dipper(a, show) {
    var D = [[-62, -46], [-62, -28], [-42, -24], [-38, -40], [-20, -46], [-4, -56], [16, -62]], s = D.map(function (p) { return C(p[0], p[1], 3, '#ffe9a0'); }).join('') + L('M' + D.slice(0, 4).map(function (p) { return p.join(' '); }).join('L') + 'ZM-38 -40L-20 -46L-4 -56L16 -62', '#7f8fc8', 1.5);
    return S(260, 170, '#16204a', stars(260, 150, 30) + P('M0 156Q130 140 260 156V170H0Z', '#1f3a34') + '<g transform="translate(140 84) rotate(' + a + ')">' + s + '</g>' + part('pole', C(140, 84, 4.5, '#fff', ' class="beat"') + (show ? T('북극성', 140, 100, 12, '#fff') : ''), 122, 66, 36, 36) + (show ? T('북쪽', 130, 162, 11, '#cfe0d8') : ''));
  }

  /* ---------- 바다 · 소리 ---------- */
  function tide(v) { var y = 127 - v * 5; return S(280, 150, '#d9f0fb', R(0, y, 280, 150 - y, '#4aa3d8') + L('M0 ' + (y + 5) + 'q10 -5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0', '#8cc8ec', 2) + P('M0 78Q120 92 280 128V150H0Z', '#c9a878') + (v < 4 ? E('🦀', 176, 106, 20) + E('🐚', 138, 99, 16) : '') + E('🏠', 28, 62, 30) + T(v > 6 ? '밀물로 가득!' : v < 2 ? '갯벌이 드러났어요' : '', 150, 24, 15)); }
  function wave(amp, n, c) { var d = 'M0 0', st = 220 / (n * 2); for (var i = 0; i < n * 2; i++) d += 'q' + st / 2 + ' ' + (i % 2 ? amp : -amp) * 2 + ' ' + st + ' 0'; return L(d, c || '#d2493f', 3); }
  function waves(amp, n, label) { return S(260, 110, '#f4fbff', L('M20 52H240', '#cfe0e6', 1.5) + G(20, 52, wave(amp, n)) + (label ? T(label, 130, 98, 14) : '')); }

  /* ---------- 생물 ---------- */
  /* 강낭콩: 0 씨 1 뿌리 2 떡잎 3 본잎 4 꽃 5 꼬투리 */
  function bean(st) {
    var o = R(0, 104, 200, 56, '#9a6a42') + R(0, 104, 200, 5, '#6b4424');
    if (st === 0) o += '<ellipse cx="100" cy="126" rx="13" ry="8" fill="#a8342c"/>';
    if (st >= 1) o += L('M100 124V148M100 134l-12 10M100 134l12 10', '#f0e2c0', 3);
    if (st === 1) o += '<ellipse cx="100" cy="122" rx="14" ry="9" fill="#d98a6a"/>';
    if (st >= 2) o += L('M100 126V' + [0, 0, 78, 50, 34, 30][st], '#6ab04c', 5) + '<ellipse cx="90" cy="86" rx="10" ry="6" fill="' + (st > 3 ? '#c9b47a' : '#a8d070') + '"/><ellipse cx="110" cy="86" rx="10" ry="6" fill="' + (st > 3 ? '#c9b47a' : '#a8d070') + '"/>';
    if (st >= 3) o += P('M100 58Q70 30 62 58Q80 72 100 58Q130 30 138 58Q120 72 100 58Z', '#4f9a3a');
    if (st >= 4) o += P('M100 40Q76 14 70 38Q84 50 100 40Q124 14 130 38Q116 50 100 40Z', '#5fae46');
    if (st === 4) o += C(84, 22, 6, '#f5b8d0') + C(116, 20, 6, '#f5b8d0') + C(100, 30, 5, '#fbd0e0');
    if (st === 5) o += L('M80 44q-8 16 -2 30M122 44q8 16 2 30', '#8fbf4a', 8);
    return S(200, 160, '#e6f5fb', o);
  }
  /* 배추흰나비: 0 알 1 애벌레 2 번데기 3 어른벌레 */
  function butterfly(st) {
    var o = P('M10 96Q60 40 190 70Q170 120 70 122Q30 120 10 96Z', '#7cc46a') + L('M20 96Q90 76 180 78', '#5a9e48', 3);
    if (st === 0) o += [0, 1, 2].map(function (i) { return '<ellipse cx="' + (80 + i * 20) + '" cy="' + (78 + i * 2) + '" rx="4" ry="8" fill="#f5d860"/>'; }).join('');
    if (st === 1) o += [0, 1, 2, 3, 4, 5].map(function (i) { return C(66 + i * 12, 76 - (i % 2) * 4, 9, '#9ad04a'); }).join('') + C(138, 72, 8, '#7fb83a') + C(140, 70, 1.8, '#222');
    if (st === 2) o += P('M84 62Q100 44 122 58Q134 70 120 82Q98 90 84 62Z', '#a8c070', ' stroke="#7f9a4a" stroke-width="2"') + L('M96 54l10 30M108 52l8 30', '#7f9a4a', 1.5);
    if (st === 3) o += G(104, 54, '<g class="flut">' + P('M0 0Q-34 -36 -40 -6Q-36 18 0 6Z', '#fff', ' stroke="#9a9a8a" stroke-width="2"') + P('M0 0Q34 -36 40 -6Q36 18 0 6Z', '#fff', ' stroke="#9a9a8a" stroke-width="2"') + C(-24, -8, 4, '#444') + C(24, -8, 4, '#444') + '</g>' + R(-3, -10, 6, 26, '#555', 3) + L('M-1 -10q-4 -12 -10 -14M1 -10q4 -12 10 -14', '#555', 2));
    return S(200, 140, '#e6f5fb', o);
  }
  /* 지구(온도에 따라 얼음이 줆) */
  function earth(t) { var h = Math.max(0, Math.min(1, t / 4)), ice = 20 * (1 - h) + 3; return S(200, 150, h > .6 ? '#ffe3d2' : '#dff1fb', C(100, 76, 54, '#4a9ad8') + P('M66 50q24 -18 42 0q10 16 -8 20q-4 18 -18 14q-22 -12 -16 -34zM112 84q20 -8 26 8q-4 20 -18 18q-14 -8 -8 -26z', h > .6 ? '#c9a04a' : '#6ab04c') + '<ellipse cx="100" cy="' + (22 + ice / 3) + '" rx="' + (ice + 10) + '" ry="' + (ice / 2.4) + '" fill="#fff"/>' + (h > .5 ? E('🥵', 100, 84, 34) : E('🙂', 100, 84, 34)) + thermo(178, 32, 14 + t, 10, 20)); }

  return { A: A, PICT: PICT, E: E, T: T, R: R, C: C, P: P, L: L, G: G, S: S, arrow: arrow, emo: emo, row: row, q: q, ST: ST, sort: sort, order: order, time: time, slide: slide, look: look, part: part, spots: spots,
    seesaw: seesaw, springs: springs, lever: lever, ramp: ramp, bar: bar, twoMag: twoMag, compass: compass, thermo: thermo, beaker: beaker, fire: fire, dots: dots, syringe: syringe, stream: stream, volcano: volcano,
    moonG: moonG, moon: moon, moons: moons, stars: stars, planets: planets, PL: PL, dipper: dipper, tide: tide, wave: wave, waves: waves, bean: bean, butterfly: butterfly, earth: earth };
})();
window.SciBooks = [];
