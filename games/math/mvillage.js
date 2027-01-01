/* 도토리 마을(2027-01-01) — 학기마다 마을 하나, 단원마다 건물 하나. 그림만 만듦(기록은 mprog.js 의 unit().grow 0~4, 대장전을 이기면 깃발과 주민).
   MathVillage.scene(학기 번호, [{grow, pass, name, state}…]) · building(단원 번호, 자람, 완성, 학기, 새로) · boss(학기, 단원, 친구가 됨) */
window.MathVillage = (function () {
  var NAME = ['집', '시계탑', '다리', '풍차', '가게', '나무집', '성'];
  var TOWN = [
    { n: '새싹 마을', sky: '#cfeefc', hill: '#b9e08a', land: '#8fcf6a', far: '#a8d97c', roof: '#e8705a', wall: '#fff3d6' },
    { n: '햇살 마을', sky: '#bfe6ff', hill: '#8fd08a', land: '#6fbf63', far: '#7fc874', roof: '#f0a030', wall: '#fff8e6' },
    { n: '단풍 마을', sky: '#ffe9c9', hill: '#e9b25f', land: '#c9a24e', far: '#dba855', roof: '#b5533c', wall: '#fdf0da' },
    { n: '눈꽃 마을', sky: '#dcebfa', hill: '#f4f9ff', land: '#e3edf7', far: '#cfe0ef', roof: '#4f86c6', wall: '#fffdf7' },
    { n: '바다 마을', sky: '#c8f1f2', hill: '#f3e2b0', land: '#ecd595', far: '#7fd0d8', roof: '#2f9aa0', wall: '#ffffff' },
    { n: '별빛 마을', sky: '#3d4b86', hill: '#5a6bb0', land: '#4b7f78', far: '#52619f', roof: '#9a6ad0', wall: '#f4ecff' }
  ];
  var SKIN = ['#8ec7f0', '#f5a3b8', '#a7d98a', '#f7c46a', '#c3a5ee', '#f29a76', '#7fd3c4'];
  function r(x, y, w, h, f, rx, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function p(d, f, ex) { return '<path d="' + d + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function c(x, y, q, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + f + '"/>'; }
  var L = ' stroke="#5b4636" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"', WIN = '#ffe27a';
  /* 건물 = [바닥, 벽, 지붕, 꾸미기] — 120×120 칸, 땅은 y=108 */
  function parts(k, t) {
    var R = t.roof, W = t.wall;
    return [
      [r(20, 98, 80, 10, '#b9a58c', 3, L), r(28, 56, 64, 44, W, 2, L), p('M18 58L60 24L102 58Z', R, L), r(52, 72, 17, 28, '#9a6a3c', 3, L) + r(34, 66, 13, 13, WIN, 2, L) + r(75, 66, 13, 13, WIN, 2, L) + r(78, 28, 9, 18, '#b9a58c', 1, L)],
      [r(34, 98, 52, 10, '#b9a58c', 3, L), r(42, 40, 36, 60, W, 2, L), p('M36 42L60 10L84 42Z', R, L), c(60, 58, 13, '#fff') + '<circle cx="60" cy="58" r="13" fill="none"' + L + '/><path d="M60 58V49M60 58L67 61" fill="none"' + L + '/>' + r(53, 80, 14, 20, '#9a6a3c', 6, L)],
      [p('M4 104C30 96 90 96 116 104V112H4Z', '#7cc4ea'), p('M8 92Q60 46 112 92L112 102Q60 62 8 102Z', '#c79a63', L), p('M30 102V84M90 102V84', 'none', L) + p('M8 78Q60 32 112 78', 'none', ' stroke="' + R + '" stroke-width="6" stroke-linecap="round"'), p('M26 86V66M43 74V54M60 70V50M77 74V54M94 86V66', 'none', L) + c(8, 76, 5, WIN) + c(112, 76, 5, WIN)],
      [r(34, 98, 52, 10, '#b9a58c', 3, L), p('M40 100L48 46H72L80 100Z', W, L), p('M44 48Q60 22 76 48Z', R, L), '<g class="mv-spin">' + p('M60 46L56 8H66ZM60 46L98 42V52ZM60 46L64 84H54ZM60 46L22 50V40Z', '#fff', L) + '</g>' + c(60, 46, 5, '#9a6a3c') + r(53, 84, 14, 16, '#9a6a3c', 6, L)],
      [r(14, 98, 92, 10, '#b9a58c', 3, L), r(20, 54, 80, 46, W, 2, L), p('M14 56L24 34H96L106 56Z', R, L) + p('M30 34L26 56H42L44 34ZM60 34H74L78 56H60Z', '#fff'), r(28, 66, 34, 20, WIN, 2, L) + r(72, 66, 18, 34, '#9a6a3c', 2, L) + c(38, 80, 5, '#e0645a') + c(50, 80, 5, '#8fcf6a')],
      [p('M52 108Q56 84 50 66H70Q64 84 70 108Z', '#9a6a3c', L), r(30, 50, 60, 24, W, 3, L), c(38, 36, 20, t.hill) + c(62, 24, 23, t.hill) + c(84, 38, 19, t.hill) + p('M28 52L60 28L92 52Z', R, L), r(52, 55, 16, 19, '#9a6a3c', 7, L) + r(36, 56, 10, 10, WIN, 2, L) + r(74, 56, 10, 10, WIN, 2, L) + p('M78 74V106M86 74V106M78 84H86M78 95H86', 'none', L)],
      [r(8, 98, 104, 10, '#b9a58c', 3, L), r(28, 52, 64, 48, W, 1, L) + r(12, 42, 22, 58, W, 1, L) + r(86, 42, 22, 58, W, 1, L), p('M8 44L23 16L38 44ZM82 44L97 16L112 44Z', R, L) + p('M34 54L60 26L86 54Z', R, L), p('M49 100V80Q60 66 71 80V100Z', '#9a6a3c', L) + r(18, 56, 10, 14, WIN, 5, L) + r(92, 56, 10, 14, WIN, 5, L) + c(60, 46, 6, WIN)]
    ][k % 7];
  }
  function flag(k) { var y = [24, 10, 40, 22, 34, 2, 26][k % 7]; return '<g class="mv-flag"><path d="M60 ' + (y + 2) + 'V' + (y - 16) + '"' + L + ' fill="none"/>' + p('M60 ' + (y - 16) + 'L82 ' + (y - 10) + 'L60 ' + (y - 3) + 'Z', '#ffd23f', L) + '</g>'; }
  function body(k, g, pass, t, fresh) {
    if (!g) return '<ellipse cx="60" cy="106" rx="42" ry="7" fill="rgba(90,70,54,.22)"/><path d="M60 106V80" ' + L + ' fill="none"/>' + r(38, 62, 44, 22, '#e9d3a6', 4, L) + '<text x="60" y="78" text-anchor="middle" font-size="13" fill="#5b4636" font-family="Jua,sans-serif">빈 터</text>';
    return parts(k, t).slice(0, g).map(function (h, i) { return fresh && i === g - 1 ? '<g class="mv-new">' + h + '</g>' : h; }).join('') + (pass ? flag(k) : '');
  }
  function building(k, g, pass, term, fresh) { return '<svg class="mv-b" viewBox="-4 -18 128 132" aria-hidden="true">' + body(k, g, pass, TOWN[term] || TOWN[0], fresh) + '</svg>'; }

  /* 숫자 대장: 단원마다 빛깔과 뿔이 다름. 이기면 웃는 친구 */
  function face(x, y, s, k, friend) {
    var f = SKIN[k % 7], horn = [p('M22 26L14 4L36 18Z', '#fff3c9', L) + p('M78 26L86 4L64 18Z', '#fff3c9', L), p('M50 18V2', 'none', L) + c(50, 2, 6, '#ffd23f'), p('M30 20Q30 -2 42 14ZM70 20Q70 -2 58 14Z', f, L)][k % 3];
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + horn + p('M10 62Q8 16 50 16Q92 16 90 62Q92 96 76 92Q66 88 60 96Q50 102 40 96Q34 88 24 92Q8 96 10 62Z', f, L) + c(35, 48, 10, '#fff') + c(65, 48, 10, '#fff') + c(36, 50, 4.5, '#2b2b2b') + c(64, 50, 4.5, '#2b2b2b') +
      (friend ? '<path d="M36 68Q50 82 64 68"' + L + ' fill="none"/>' + c(24, 64, 5, 'rgba(240,90,90,.4)') + c(76, 64, 5, 'rgba(240,90,90,.4)') : '<path d="M24 34L42 40M76 34L58 40"' + L + ' fill="none"/>' + p('M34 70H66L62 80L56 72L50 80L44 72L38 80Z', '#fff', L)) + '</g>';
  }
  function boss(term, k, friend) { return '<svg class="mv-boss' + (friend ? ' ok' : '') + '" viewBox="0 -8 100 112" aria-hidden="true">' + face(0, 0, 1, k + term * 2, friend) + '</svg>'; }

  var SPOT = [[30, 196], [168, 150], [300, 214], [436, 146], [566, 200], [694, 150], [800, 210]];
  /* 칸이 그림보다 넓거나 높아도 하늘과 땅이 이어지게 */
  function side(a, b, col) { return r(-400, a, 401, 184, col) + r(939, b, 401, 194, col); }
  function scene(term, list) {
    var t = TOWN[term], night = term === 5, h = '<svg class="mv" viewBox="0 0 940 360" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + t.n + '">' + r(-400, -500, 1740, 1360, t.sky) + side(176, 166, t.far) + side(214, 190, t.hill) + side(286, 268, t.land) + r(-400, 359, 1740, 500, t.land);
    if (night) for (var i = 0; i < 26; i++) h += c((i * 137) % 940, (i * 53) % 130 + 8, i % 3 ? 1.6 : 2.6, '#fff6c8');
    h += c(850, 54, 30, night ? '#fff3b0' : '#ffd95a') + (term === 4 ? r(0, 120, 940, 90, '#5fc3d4') : '') + p('M0 176Q150 96 330 160T660 140T940 166V360H0Z', t.far) + p('M0 214Q220 150 470 204T940 190V360H0Z', t.hill) + p('M0 286Q240 246 480 282T940 268V360H0Z', t.land);
    if (!night) h += '<g class="mv-cloud" fill="#fff" opacity=".85"><ellipse cx="150" cy="52" rx="46" ry="15"/><ellipse cx="180" cy="42" rx="28" ry="16"/><ellipse cx="520" cy="38" rx="40" ry="12"/><ellipse cx="498" cy="30" rx="22" ry="13"/></g>';
    list.forEach(function (u, k) {
      var s = SPOT[k]; if (!s) return;
      h += '<g class="mv-u" data-unit="' + k + '" transform="translate(' + s[0] + ' ' + (s[1] - 72) + ')"><rect x="-6" y="-24" width="132" height="160" fill="transparent"/>' + body(k, u.grow, u.pass, t) + (u.pass ? face(92, 74, .36, k + term * 2, true) : '') +
        '<rect x="0" y="114" width="120" height="22" rx="11" fill="' + (u.state === 'weak' ? '#ffe1d8' : 'rgba(255,255,255,.92)') + '"/><text x="60" y="130" text-anchor="middle" font-size="' + (u.name.length > 9 ? 11.5 : 14) + '" fill="#3a3226" font-family="Jua,sans-serif">' + u.name + '</text></g>';
    });
    return h + '</svg>';
  }
  return { NAME: NAME, TOWN: TOWN, scene: scene, building: building, boss: boss };
})();
