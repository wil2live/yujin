/* 연구소 키우기(2027-01-01): 학기 = 층 하나, 단원 = 방 하나. 그림만 만듦(기록은 sprog.js 의 unit().grow 0~4).
   0 = 천을 덮은 어두운 방, 1~3 = 물건이 하나씩, 4(단원 평가 통과) = 불이 켜지고 움직임.
   SciRooms.scene(학기 번호, [{grow, name, state}…]) · one(학기, 단원, grow, 새로) */
window.SciRooms = (function () {
  var K = window.SciKit, E = K.E, R = K.R, L = K.L, C = K.C, P = K.P, T = K.T;
  function shelf(x, y, w) { return R(x, y, w, 5, '#a87040', 2); }
  function table(x, w) { return R(x, 78, w, 6, '#b5814a', 2) + R(x + 5, 84, 5, 20, '#8a5a32') + R(x + w - 10, 84, 5, 20, '#8a5a32'); }
  /* [벽, 바닥, 1단계 물건, 2단계, 3단계, 완성 때 움직이는 것] — 160×110 칸, 바닥 y=104 */
  var ROOM = [
    [
      ['#fde7d0', '#d9a86a', P('M78 82L68 104H88Z', '#e8955a') + R(28, 78, 100, 6, '#c99658', 3), E('🏋️', 144, 84, 34), shelf(16, 42, 54) + E('🔨', 30, 31, 20) + E('@wt', 54, 31, 20), E('🐻', 42, 64, 26, ' class="hover"') + E('🐰', 112, 67, 20, ' class="hover"')],
      ['#e0f2d8', '#a8c87a', E('🌳', 132, 74, 54), E('🏕️', 32, 80, 40), E('🔭', 84, 84, 32) + E('👣', 70, 44, 20), E('🦁', 104, 86, 28, ' class="hover"') + E('🐧', 56, 92, 22, ' class="hover"') + E('🦅', 76, 24, 24, ' class="hover"')],
      ['#dff6ea', '#9fce8a', P('M6 104V40L80 6L154 40V104', 'none', ' stroke="#8fc8c0" stroke-width="5"') + R(14, 88, 44, 16, '#b5714a', 3), E('🌵', 36, 74, 32) + E('🌿', 128, 88, 34), R(70, 92, 36, 12, '#7ec4e8', 5) + E('@hyac', 88, 88, 24), E('🌻', 132, 56, 36, ' class="hover"') + E('🦋', 70, 46, 22, ' class="flut"')],
      ['#fff2d8', '#e2c48a', table(18, 74) + E('🌱', 38, 66, 24), R(104, 54, 42, 50, '#eaf6fc', 4, ' stroke="#8fb0bd" stroke-width="3"') + E('🌿', 124, 88, 26), E('🥚', 64, 70, 16) + E('🐛', 80, 70, 18), E('🦋', 122, 68, 22, ' class="flut"') + E('🦋', 60, 32, 26, ' class="flut"') + E('🐥', 92, 94, 20, ' class="hover"')]
    ],
    [
      ['#f2e6d6', '#c9a06a', shelf(14, 40, 62) + E('@wood', 30, 30, 22) + E('@iron', 58, 30, 22), shelf(14, 72, 62) + E('@rub', 30, 62, 20) + E('@bag', 58, 60, 22), table(90, 60) + E('🔨', 108, 68, 20), E('☔', 134, 58, 28, ' class="hover"') + E('🎈', 112, 30, 24, ' class="hover"')],
      ['#cfeefc', '#e6d09a', P('M0 74Q40 64 80 74T160 74V104H0Z', '#5ab0dc'), E('🏖️', 128, 84, 40), E('🐚', 24, 96, 20) + E('🦀', 64, 96, 20), E('🐬', 50, 62, 32, ' class="hover"') + E('⛵', 100, 58, 26, ' class="hover"')],
      ['#efe2fa', '#c8a8e0', E('@drum', 34, 82, 40), E('🎸', 126, 76, 42), E('@xylo', 78, 92, 30) + E('🎺', 84, 40, 26), E('🎵', 52, 34, 22, ' class="hover"') + E('🎶', 112, 28, 24, ' class="hover"')],
      ['#e2f5f0', '#a8d8cc', R(16, 76, 60, 20, '#fff', 4, ' stroke="#8fb0bd" stroke-width="2"') + R(18, 68, 18, 10, '#bfe0f0', 3), E('🧼', 104, 66, 22) + R(92, 78, 50, 26, '#cfe6f0', 4), E('💉', 120, 34, 24) + E('🌡️', 146, 46, 22), E('😷', 48, 56, 28, ' class="hover"') + E('🛡️', 84, 34, 28, ' class="beat"')]
    ],
    [
      ['#f9dfe0', '#c9a0a0', L('M0 100H160M0 104H160', '#6a5a5a', 3), E('@magnet', 30, 44, 38), E('🧭', 128, 40, 30) + R(112, 76, 36, 22, '#d9453b', 4), E('🚂', 86, 82, 40, ' class="hover"') + E('📎', 50, 62, 14, ' class="beat"')],
      ['#dceffa', '#b8dcee', E('@ice', 30, 84, 36), K.G(92, 60, K.beaker(0, 0, { lv: .6, boil: 3 }), .6), E('❄️', 46, 32, 24) + E('⛄', 134, 80, 38), E('💧', 92, 32, 20, ' class="hover"') + E('🐧', 62, 90, 22, ' class="hover"')],
      ['#f6e0cc', '#b58a60', P('M40 104L74 42H90L124 104Z', '#8a6a55'), E('@granite', 24, 92, 26) + E('@basalt', 142, 92, 26), P('M10 104Q50 90 60 104Z', '#5ab0dc') + E('📈', 134, 40, 28), C(82, 30, 10, '#9a9a9a', ' class="hover" opacity=".8"') + P('M76 42Q70 74 58 96L70 98Q84 76 88 42Z', '#f0623a')],
      ['#e8f4dc', '#b8cf9a', table(20, 84) + E('🔬', 46, 58, 40), E('🍄', 134, 86, 36), C(88, 62, 15, '#eaf6fc', ' stroke="#8fb0bd" stroke-width="2"') + E('@spira', 88, 62, 18), E('@para', 120, 38, 26, ' class="hover"') + E('🦠', 78, 28, 24, ' class="hover"')]
    ],
    [
      ['#26315c', '#4a5688', K.stars(160, 90, 22), P('M104 104V70Q104 48 128 48Q152 48 152 70V104Z', '#8a96c8'), E('🔭', 52, 82, 42), K.G(36, 28, K.moonG(4, 14), null, 'beat') + E('🌟', 92, 26, 20, ' class="beat"')],
      ['#dff3d6', '#9fce8a', '<ellipse cx="80" cy="92" rx="62" ry="14" fill="#6ab8e0"/>', E('🌾', 20, 78, 30) + E('🌳', 138, 62, 46), E('🐸', 104, 84, 24), E('🐟', 62, 92, 22, ' class="hover"') + E('🦆', 82, 76, 24, ' class="hover"') + E('🐝', 48, 40, 18, ' class="flut"')],
      ['#ffe6ee', '#e0b0c4', table(14, 60) + E('🎈', 36, 54, 30), K.G(104, 56, K.beaker(0, 0, { lv: .3, boil: 5 }), .6), E('🏓', 62, 68, 18) + E('🥤', 142, 86, 28), E('🎈', 78, 30, 32, ' class="hover"') + E('🎈', 136, 34, 26, ' class="hover"')],
      ['#dbeefa', '#a8c0d0', R(20, 22, 76, 46, '#3a4a6a', 5) + E('🌏', 58, 45, 32), E('🌡️', 120, 50, 36), R(20, 82, 76, 22, '#8a96a8', 4) + C(36, 92, 4, '#f5c842') + C(52, 92, 4, '#7cc47a') + C(68, 92, 4, '#f0623a'), E('🌦️', 140, 28, 28, ' class="hover"') + E('🐻', 128, 88, 30, ' class="hover"')]
    ]
  ];
  function inner(bi, i, g, fresh) {
    var r = ROOM[bi][i], night = bi === 3 && i === 0, h = R(0, 0, 160, 104, r[0]) + R(0, 104, 160, 10, r[1]);
    if (!g) return R(0, 0, 160, 114, '#8fa3a0') + P('M34 104Q40 66 62 62Q78 40 96 60Q122 64 128 104Z', '#dfe8e6', ' stroke="#b4c4c0" stroke-width="2"') + L('M62 64Q58 84 62 102M94 62Q98 84 94 102', '#b4c4c0', 2) + E('❓', 80, 30, 24);
    for (var k = 1; k <= Math.min(4, g); k++) h += fresh && k === g ? '<g class="sh-new">' + r[k + 1] + '</g>' : r[k + 1];
    return h + (g < 4 ? R(0, 0, 160, 114, '#20383a', 0, ' opacity="' + (night ? 0 : [0, .24, .14, .06][g]) + '"') : E('💡', 148, 11, 17, ' class="beat"'));
  }
  function one(bi, i, g, fresh) { return '<svg class="sh-one" viewBox="0 0 160 114" aria-hidden="true">' + inner(bi, i, g, fresh) + '</svg>'; }
  function scene(bi, us) {
    var col = ['#f5b04a', '#5ab0dc', '#e0705a', '#8a7ad0'][bi], h = P('M4 46L180 6L356 46Z', col) + R(12, 44, 336, 264, '#f7f2e8', 4, ' stroke="#8a6a4a" stroke-width="5"') + E('🦉', 180, 30, 24);
    us.forEach(function (u, i) {
      var x = 18 + (i % 2) * 164, y = 50 + Math.floor(i / 2) * 130;
      h += '<g class="sh-room" data-unit="' + i + '"><svg x="' + x + '" y="' + y + '" width="160" height="114" viewBox="0 0 160 114">' + inner(bi, i, u.grow) + '</svg>' + R(x, y, 160, 114, 'none', 2, ' stroke="' + (u.grow === 4 ? '#e0a00f' : '#8a6a4a') + '" stroke-width="3"') +
        R(x + 14, y + 103, 132, 19, u.grow === 4 ? '#ffe28a' : '#fff', 9, ' stroke="#8a6a4a" stroke-width="1.5"') + T(u.room, x + 80, y + 113, 12.5) + '</g>';
    });
    return '<svg class="sh-lab" viewBox="0 0 360 314" role="img" aria-label="연구소의 방 네 개">' + h + '</svg>';
  }
  return { scene: scene, one: one, ROOM: ROOM };
})();
