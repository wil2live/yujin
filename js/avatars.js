/* 캐릭터 그림 (2026-12-12 새로 — 움직이는 전신): 캐릭터 12종(얼굴) + 헤어스타일(모양 17 · 색 10) · 피부색 4 · 모자 · 얼굴 소품 · 손 소품 · 옷 · 바지/치마 · 신발 · 배경 99개.
   움직임은 css/avatar.css, AI 배경 그림은 img/av/. 시안 · 본보기는 시험/캐릭터시안, 예전 동그라미판은 docs/지운 코드/앱_전신캐릭터전_20261212.
   캐릭터 값은 글자 하나 'g1+hair_bob+hat_crown+bot_jean+…' — 예전 값('g2+hat_crown+bg_sky' · dad · mom …)도 그대로 읽음. 놀이들은 이 값을 그대로 html() 에 넘김.
   ⚠ 서버(setup.sql pg__av)는 값이 100자를 넘으면 기본 캐릭터로 되돌림. 지금 가장 긴 값 98자(머리색 h0 · 피부색 s1 포함) — 칸을 늘리거나 긴 id 를 쓰려면 서버의 100 을 먼저 늘릴 것.
   2026-12-27: 캐릭터(k1 …)는 얼굴, 머리 모양(hair_…) · 머리색(h0~h9) · 피부색(s1~s4)은 따로. 안 적혀 있으면 그 캐릭터의 처음 것. 캐릭터를 바꿀 때는 swap() — 얼굴만 바뀌게 지금 머리 · 색 · 피부 · 처음 옷 주인(ok1 …)을 값에 적어 둠.
   html(값, 모양): 없음 = 움직이는 전신 · 'still' 멈춘 전신 · 'small' 작은 전신(굵은 선, 단색 배경) · 'face' 얼굴 네모 · 'mini' 글 사이 작은 그림(전신, 휴대폰에서는 얼굴)
   관절은 <g transform=translate(관절)><g class=…> 로 0,0 을 중심으로 돌림. 오른쪽은 왼쪽을 뒤집어 그림(각도 + = 바깥쪽). 생각 동작은 팔을 따로 그려 바꿔 끼움. */
window.PG_AVATARS = (function () {
  var INK = '#1f1714', W = 1;   /* W = 테두리 굵기(작은 그림은 굵게) */
  function P(d, c, x) { return '<path d="' + d + '" fill="' + c + '"' + (x || '') + '/>'; }
  function O(d, c, w) { return '<path d="' + d + '" fill="' + c + '" stroke="' + INK + '" stroke-width="' + (w ? w * W : W) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function L(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function LO(d, c, w) { return L(d, INK, w + 1.5 * W) + L(d, c, w); }            /* 테두리 있는 굵은 줄 */
  function C(x, y, r, c, x2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"' + (x2 || '') + '/>'; }
  function CO(x, y, r, c) { return C(x, y, r, c, ' stroke="' + INK + '" stroke-width="' + W + '"'); }
  function E(x, y, rx, ry, c, x2) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"' + (x2 || '') + '/>'; }
  function EO(x, y, rx, ry, c) { return E(x, y, rx, ry, c, ' stroke="' + INK + '" stroke-width="' + W + '"'); }
  function T(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ')">' + s + '</g>'; }
  function joint(x, y, cls, s) { return T(x, y, '<g class="' + cls + '">' + T(-x, -y, s) + '</g>'); }
  function mir(s) { return '<g transform="translate(100 0) scale(-1 1)">' + s + '</g>'; }
  function both(s) { return s + mir(s); }
  function rep(list, f) { return list.map(f).join(''); }
  function starD(x, y, r) {
    var s = '', i, a, q;
    for (i = 0; i < 10; i++) { a = Math.PI / 5 * i - Math.PI / 2; q = i % 2 ? r * .5 : r; s += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }
    return s + 'z';
  }
  function star(x, y, r, c) { return P(starD(x, y, r), c, ' stroke="' + c + '" stroke-width=".8" stroke-linejoin="round"'); }
  function heart(x, y, s, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 3C-3-1-7 1-5 4L0 8L5 4C7 1 3-1 0 3Z" fill="' + c + '"/>'; }
  /* 예전 모자 · 소품 그림에 바깥 테두리만 둘러 줌: 같은 그림을 검고 굵게 한 번 깔고 그 위에 본디 그림 */
  function outlined(svg, scale) {
    var add = 2 * W / scale, dark = svg.replace(/stroke-width="([\d.]+)"/g, function (m, n) { return 'stroke-width="' + (+n + add) + '"'; })
      .replace(/(fill|stroke)="#[0-9a-f]+"/gi, '$1="' + INK + '"').replace(/ opacity="[\d.]+"/g, '');
    return '<g stroke="' + INK + '" stroke-width="' + add + '" stroke-linejoin="round">' + dark + '</g>' + svg;
  }

  /* ---------- 캐릭터 12종: 살색 · 머리색 + 본디 머리 모양 · 옷 · 아래옷 · 신발 · 배경 ---------- */
  var SKIN = { a: ['#fde2cf', '#f5b898'], b: ['#fbdcc0', '#efb08a'], c: ['#f3c9a2', '#dd9c72'], d: ['#e9b58d', '#c98a60'] };
  var HAIR = { dark: ['#3b2823', '#6a4d44'], black: ['#2b2322', '#5a4c4a'], brown: ['#6b4128', '#9a6846'], soft: ['#4d3326', '#7d5a48'], gray: ['#bfb9ae', '#e9e5dc'],
    blond: ['#e5b347', '#fbe2a0'], red: ['#b5432c', '#e58a68'], pink: ['#ee8db4', '#ffd3e3'], purple: ['#8560c4', '#c3a8ee'], sky: ['#69aee0', '#c4e4fa'], silver: ['#c2c7d3', '#f3f5fa'] };
  /* 고르는 머리색 10 · 피부색 4 (값에는 두 글자) — hz 는 예전 할아버지 · 할머니 색 */
  var HCS = { h0: ['black', '검정'], h1: ['dark', '진한 갈색'], h2: ['soft', '갈색'], h3: ['brown', '밝은 갈색'], h4: ['blond', '금발'], h5: ['red', '빨강'], h6: ['pink', '분홍'], h7: ['purple', '보라'], h8: ['sky', '하늘'], h9: ['silver', '은색'], hz: ['gray', '회색'] };
  var SKS = { s1: ['a', '뽀얀 색'], s2: ['b', '살구색'], s3: ['c', '꿀색'], s4: ['d', '구릿빛'] };
  function who(skin, hair, style, shirt, bot, botc, shoec, bg, o) {
    o = o || {};
    return { sk: skin, hc: hair, style: style, shirt: shirt, bot: bot, botc: botc, shoec: shoec, bg: bg, girl: o.girl, adult: o.adult, acc: o.acc, face: o.face || {} };
  }
  /* 얼굴(face): eye 눈 · brow 눈썹 · mouth 입 · jaw 얼굴형 · mark 볼. 안 적으면 처음 얼굴(k1 · g1 은 예전 그대로) */
  function fc(eye, brow, mouth, jaw, mark, girl) { return { girl: girl, face: { eye: eye, brow: brow, mouth: mouth, jaw: jaw, mark: mark } }; }
  var G = { girl: 1 }, PEOPLE = {
    k1: who('b', 'dark', 'hair_spiky', '#2f8a5f', 'bot_shorts', '#3d6db0', '#e8663a', '#d9eed5'),
    k2: who('c', 'brown', 'hair_round', '#ee7a3c', 'bot_shorts', '#4c5a78', '#3a78d0', '#fde6cf', fc('round', 'up', 'grin', '', 'freckle')),
    k3: who('a', 'black', 'hair_part', '#4a86d8', 'bot_jean', '#46618f', '#f2f2f2', '#dbe9f8', fc('calm', 'flat', 'small', 'slim', '')),
    k4: who('d', 'dark', 'hair_curly', '#9a5cc8', 'bot_shorts', '#d9a520', '#3fae7c', '#ebe1f7', fc('arc', 'soft', 'open', 'wide', 'big')),
    k5: who('b', 'soft', 'hair_short', '#e14b4b', 'bot_track', '#39465f', '#f5c22e', '#fbdfdc', fc('dot', 'thick', 'side', 'wide', 'band')),
    g1: who('a', 'dark', 'hair_twin', '#e5b41c', 'bot_skirt', '#8043ad', '#f0609f', '#f9e6bd', G),
    g2: who('a', 'black', 'hair_long', '#f2789b', 'bot_pleat', '#4a5f9c', '#b05ad0', '#fbdfe8', fc('droop', 'gentle', 'cat', 'wide', 'big', 1)),
    g3: who('b', 'brown', 'hair_bob', '#33ab9b', 'bot_shorts', '#f09a3e', '#f5c22e', '#d5f0eb', fc('star', 'up', 'open', '', '', 1)),
    g4: who('d', 'dark', 'hair_pony', '#5b8ae6', 'bot_skirt', '#f2f2f2', '#e14b4b', '#dfe8fb', fc('cat', 'sharp', 'side', 'slim', 'mole', 1)),
    g5: who('a', 'soft', 'hair_bun', '#8ccb55', 'bot_pleat', '#f2789b', '#5b8ae6', '#e5f4d6', fc('dot', 'soft', 'tiny', 'wide', 'shy', 1)),
    m1: who('b', 'black', 'hair_part', '#3a5f9a', 'bot_jean', '#5b5f6b', '#8a5a35', '#d3e5f3', { adult: 1, acc: 'acc_glass', face: { eye: 'man', brow: 'thick', jaw: 'slim' } }),
    f1: who('a', 'brown', 'hair_wave', '#c9433d', 'bot_skirt', '#4a4a5c', '#c9433d', '#f7dbe0', { adult: 1, girl: 1, face: { eye: 'lady', brow: 'soft', mouth: 'lip', jaw: 'slim' } }),
    /* 예전 식구(고르기 목록에는 없음) */
    grandpa: who('b', 'gray', 'hair_short', '#7a6a50', 'bot_jean', '#5b5f6b', '#8a5a35', '#e6e0d3', { adult: 1, acc: 'acc_glass' }),
    grandma: who('a', 'gray', 'hair_bun', '#7d5ca3', 'bot_skirt', '#4a4a5c', '#8a5a35', '#e7dcef', { adult: 1, girl: 1 })
  };
  var OLD = { dad: 'm1', mom: 'f1', boy: 'k1', girl: 'g1', gp: 'grandpa', gm: 'grandma' };       /* gp · gm = 값이 100자를 넘을 때만 쓰는 짧은 이름 */
  var LIST = [['k1', 'boy', '씩씩이'], ['k2', 'boy', '장난이'], ['k3', 'boy', '차분이'], ['k4', 'boy', '방글이'], ['k5', 'boy', '튼튼이'], ['g1', 'girl', '발랄이'], ['g2', 'girl', '상냥이'], ['g3', 'girl', '반짝이'], ['g4', 'girl', '새침이'], ['g5', 'girl', '수줍이'], ['m1', 'adult', '어른 남자'], ['f1', 'adult', '어른 여자']]
    .map(function (a) { return { id: a[0], group: a[1], label: a[2] }; });

  /* ---------- 머리 모양 17: front 얼굴 위 · flat 모자 썼을 때 · back 몸 뒤 · over 얼굴 · 어깨 위 · ties 장식 ---------- */
  var FRINGE = 'L64.4 38C61 35 58.8 31 57.4 27.5L58.7 33.8Q56.5 34.9 54.8 34.3L53.7 28.5L53.1 34.7Q49.5 35.2 46.6 34.7L46.2 28.5L45 34.4Q42.8 35 41.2 34.3Q42.8 31 43 27C41 31.5 39 35 35.6 38z';
  var SPIKY = 'L64.4 37.5L62.8 31.5L59.5 35.3L56 30L52 35.5L48 30L44 35.3L41 30.5L37.5 35.8L35.6 38z';
  var DOME = 'M31.8 41.5C29.8 26 38 16.6 49.8 17.1C62 16.6 70.2 26 68.2 41.5', BANGS = DOME + FRINGE;
  var SHORT = 'M32.4 40C30.8 26 39 17.3 50 17.3C61 17.3 69.2 26 67.6 40L64.6 35.5C62.5 31 57 29.2 50 29.4C43 29.2 37.5 31 35.4 35.5z';
  var PART = DOME + 'L64.4 38C63.5 33 57 30.5 43.5 24C42.5 30 39 34.5 35.6 38z';
  function sway(x, y, s) { return joint(x, y, 'pgf-tail', s); }
  function curl(h, list) {
    return rep(list, function (c) { return C(c[0], c[1], c[2] + W * .9, INK); }) + rep(list, function (c) { return C(c[0], c[1], c[2], h.hair); });
  }
  var CURLS = [[33.6, 37, 4], [32.8, 30.5, 4.8], [36.5, 23.5, 5.4], [43, 19, 5.7], [50, 17.4, 5.8], [57, 19, 5.7], [63.5, 23.5, 5.4], [67.2, 30.5, 4.8], [66.4, 37, 4], [40.5, 28, 4.8], [46.8, 27.5, 4.8], [53.2, 27.5, 4.8], [59.5, 28, 4.8]];
  var HAIRS = {
    hair_twin: { name: '양갈래', front: BANGS,
      back: function (h) { return both(sway(34, 27, O('M35.5 25.5C31 22 24 26 24.3 33.5C24.5 37 28 38.5 26.2 41.3Q25.2 42.9 23.8 42.6Q24.8 44.2 26.4 43.9C25.6 48 28.6 50.2 31 49.7C33 52 36.8 51.2 38.5 49L38.5 30z', h.hair) + L('M28.5 28.5Q26.5 31 26.8 34M31.5 32C29.8 37 32 40 30 45', h.hi, .8))); },
      ties: both('<ellipse cx="32.3" cy="27.6" rx="1.3" ry="2.7" transform="rotate(14 32.3 27.6)" fill="#f0609f" stroke="' + INK + '" stroke-width=".7"/>') },
    hair_long: { name: '긴 머리', front: BANGS,
      back: function (h) { return O('M31 40C28 26 36 16.3 50 16.3C64 16.3 72 26 69 40C70 54 72.5 67 71.5 79Q66.5 82.5 62 79L38 79Q33.5 82.5 28.5 79C27.5 67 30 54 31 40z', h.hair) + both(L('M33 50C32 60 31.5 68 32 76', h.hi, .8)); } },
    hair_bob: { name: '단발', front: BANGS,
      back: function (h) { return O('M31.3 36C26.5 45 27 54 30.5 58.5Q36.5 61 41 57.5H59Q63.5 61 69.5 58.5C73 54 73.5 45 68.7 36z', h.hair); },
      over: function (h) { return both(O('M31.9 37C29.3 44 30 52 32.6 56.5Q36.4 55 36.6 50C36.6 46 35.4 42 35.6 37.5z', h.hair)) + both(P('M32.4 36L36 34.5L35.2 40L32 40z', h.hair)); } },
    hair_pony: { name: '포니테일', front: BANGS, hide: 1,
      back: function (h) { return sway(60, 21, O('M58 20C65 11 78 15 80 27C81.5 36 77.5 41 80.5 48Q74 51 70.5 44.5C67 37.5 69.5 29 59 26z', h.hair) + L('M68 19C74 22 75.5 29 74.5 37', h.hi, .9)); },
      ties: O('M60 18.5L65.5 15L66.5 22.5z', '#f5c22e', .8) },
    hair_bun: { name: '똥머리', front: BANGS, hide: 1,
      back: function (h) { return CO(50, 13, 8, h.hair) + L('M45.5 11.5Q48 7.5 52.5 8.5', h.hi, 1); },
      ties: both(O('M50 19.5L43 16.5V22.5z', '#ee5d86', .8)) + C(50, 19.5, 1.6, '#ee5d86', ' stroke="' + INK + '" stroke-width=".7"') },
    hair_braid: { name: '땋은 머리', front: BANGS,
      over: function (h) {
        var s = '', i, y = [49.5, 55, 60.3, 65.3];
        for (i = 3; i >= 0; i--) s += '<ellipse cx="' + (34 - i * .3) + '" cy="' + y[i] + '" rx="' + (4 - i * .25) + '" ry="3.5" transform="rotate(' + (i % 2 ? 14 : -14) + ' 34 ' + y[i] + ')" fill="' + h.hair + '" stroke="' + INK + '" stroke-width="' + W + '"/>';
        return both(sway(34, 46, O('M31.2 69.5Q30.5 74 33 76.5Q36 74 35.3 69.5z', h.hair) + s + O('M30.8 67.8h4.8v2.4h-4.8z', '#ee5d86', .8)));
      } },
    hair_wave: { name: '물결 머리', front: PART,
      back: function (h) { return O('M31 38C28 26 36 16.3 50 16.3C64 16.3 72 26 69 38C73.5 42 70 47 72.5 51C76 56 71 60 73 65C74.5 71 69 75 63 72H37C31 75 25.5 71 27 65C29 60 24 56 27.5 51C30 47 26.5 42 31 38z', h.hair) + both(L('M30.5 46C28 52 32 57 30 66', h.hi, .9)); } },
    hair_spiky: { name: '삐죽머리', flat: DOME + SPIKY,
      front: 'M32.2 41.5C30.6 35 31 29 33 25.5L30.6 24.4Q34 23 36 21L35.2 17.8Q39.5 18.6 42 17.6L43 13.8Q46.5 16.5 50 16.6L54 13Q55 16.6 58 17.6L63 16.2Q62.5 19.5 64.5 21.5L69.2 22.6Q67 25 67.4 27C69 31 69.2 36 67.8 41.5' + SPIKY },
    hair_round: { name: '바가지 머리', front: 'M31.5 43.5C28.5 25 38 16.3 50 16.3C62 16.3 71.5 25 68.5 43.5L64.8 43.5L64.5 35.8Q50 31.8 35.5 35.8L35.2 43.5z' },
    hair_part: { name: '가르마', front: PART },
    hair_curly: { name: '곱슬머리', draw: function (h, hat) { return hat ? O(SHORT, h.hair) + curl(h, CURLS.filter(function (c) { return c[1] > 30; })) : P(SHORT, h.hair) + curl(h, CURLS); } },
    hair_short: { name: '짧은 머리', front: SHORT },
    hair_quiff: { name: '올림머리', flat: SHORT,
      front: 'M33 40C31.5 32 32.5 27 34.5 24C35 16 45 11 56 12.5C64.5 13.5 70.5 19.5 68.8 27C69.2 31 68.5 36 67.2 40L64.6 35.5C63.5 30.5 60 27 54.5 26.5C47.5 26 40.5 28 35.4 35.5z' },
    hair_updo: { name: '공주 올림머리', front: PART, hide: 1,
      back: function (h) { return O('M50 21C36 22 33.5 12 40 8C42 1.5 58 1.5 60 8C66.5 12 64 22 50 21z', h.hair) + L('M42 14Q43 6.5 51 6M47.5 16.5Q48 10.5 55.5 9.5M54 17.5Q59.5 16 59.5 11.5', h.hi, .9); },
      over: function (h) { return both(sway(34, 38, O('M33.6 36C30.4 40 30.2 45 32.4 48.5C33.6 50.5 32.6 52.5 31 53.2Q35 54.2 35.6 50.2C36 47 33.8 44.5 35.6 38z', h.hair, .9))); },
      ties: L('M40 18.8Q50 15 60 18.8', INK, 3) + L('M40 18.8Q50 15 60 18.8', '#f4c944', 1.7) + C(50, 16.9, 1.5, '#fff', ' stroke="' + INK + '" stroke-width=".6"') },
    hair_half: { name: '반묶음', front: BANGS, tieHide: 1,
      back: function (h, hat) { return HAIRS.hair_long.back(h) + (hat ? '' : CO(50, 14, 5.2, h.hair) + L('M47 13Q48.5 10.5 51.5 11', h.hi, .9)); },
      ties: both(O('M50 19.5C44 13.5 39.5 15 40 19.5C40.3 24 45.5 23.5 50 20.5z', '#7fc4ee', .8)) + C(50, 20, 1.7, '#fff', ' stroke="' + INK + '" stroke-width=".7"') },
    hair_buns: { name: '양쪽 똥머리', front: BANGS, hide: 1,
      back: function (h) { return both(CO(33.5, 18.5, 7, h.hair) + L('M29.5 18Q30.5 14 34.5 14M33 20.5Q36 20 36.5 17.5', h.hi, .9)); },
      ties: both(LO('M35.3 24.8Q37 21 40.8 19.6', '#f0609f', 1.5)) },
    hair_royal: { name: '왕자 웨이브', flat: SHORT,
      back: function (h) { return O('M31.5 32C28.5 38 30.5 42 28.8 45.5Q27.5 48 25.3 48.3Q28.5 51.2 32.5 49.5Q35 53.5 39 51.5H61Q65 53.5 67.5 49.5Q71.5 51.2 74.7 48.3Q72.5 48 71.2 45.5C69.5 42 71.5 38 68.5 32z', h.hair); },
      front: 'M32 42C28.5 33 30 23 37 19.5C38 13 49 10 55.5 13.5C66 13 72.5 25 68.2 42L65.4 43C66 38 64.5 34.5 61 32.3C56.5 30 50.5 30.5 45.5 27.6C46 30.5 43 34 38.5 35.5C40 33.5 40.6 32 40.4 30.5C38 32.5 35.5 37 34.6 43z' }
  };

  /* ---------- 얼굴 ---------- */
  /* 캐릭터마다 다른 눈: [흰자 가로, 세로, 눈동자(뒤집지 않음 — 생각할 때 같은 쪽을 봄), 눈꺼풀(왼눈 좌표, 오른눈은 뒤집음)] */
  function pupil(rx, ry, c) { return E(0, .1, rx, ry, '#17110f') + E(0, ry * .58, rx * .52, ry * .27, c) + C(.8, -1.3, 1.05, '#fff') + C(-1.2, -.6, .42, '#fff'); }
  var EYE = {
    round: function () { return [3.9, 4, E(0, .1, 3.3, 3.6, '#17110f') + E(0, 2.1, 1.7, 1, '#7a5238') + C(.9, -1.4, 1.25, '#fff') + C(-1.3, 1.1, .6, '#fff'), L('M3.5 -2.5Q0 -5.7 -3.8 -1.6', INK, .9)]; },
    calm: function () { return [0, 0, P('M-2.7 -1H2.7C2.7 2.4 1.5 3.2 0 3.2S-2.7 2.4-2.7-1z', '#17110f') + C(.9, 0, .8, '#fff'), L('M3.5 -1Q-.4 -2 -4.2 -.7', INK, 1.3) + L('M2.6 -3.1Q0 -3.9 -2.7 -2.9', INK, .45)]; },
    arc: function () { return [0, 0, '', L('M-3.5 1.2Q0 -4 3.5 1.2', INK, 1.5)]; },
    dot: function (g) { return [0, 0, E(0, .2, 2.1, 2.9, '#17110f') + C(.6, -1, .85, '#fff'), g ? L('M-1.9 -1.5l-1.5 -.9M-2.2 -.2l-1.5 -.2', INK, .7) : '']; },
    droop: function (g) { return [3.7, 3.5, pupil(3.2, 3.4, '#a8683c'), L('M3.2 -3.5Q-1.8 -4.9 -4.5 1.5', INK, 1.2) + (g ? L('M-4.3 .6l-1.5 .7M-3.7 -1l-1.5 .2', INK, .7) : '')]; },
    star: function () { return [4, 4.1, E(0, .1, 3.45, 3.75, '#251f4d') + E(0, 2, 2.2, 1.5, '#6f86e0') + star(.8, -1.2, 1.3, '#fff') + C(-1.5, 1.3, .6, '#fff'), L('M3.7 -2.3Q-.4 -5.9 -4.2 -1.3', INK, 1.1) + L('M-3.9 -1.7l-1.5 -.7M-3.1 -3l-1.1 -1.2', INK, .7)]; },
    cat: function () { return [3.7, 2.9, pupil(2.7, 2.9, '#4f8a62'), L('M3.4 -.7Q.3 -4.3 -5.2 -2.9', INK, 1.3)]; },
    man: function () { return [3.3, 2.7, pupil(2.5, 2.7, '#5b4a45'), L('M3 -1.7Q-.4 -3.9 -3.5 -.9', INK, 1)]; },
    lady: function () { return [3.6, 3.2, pupil(2.9, 3.1, '#7a5238'), L('M3.3 -1.9Q-.5 -4.9 -4 -1.1', INK, 1.1) + L('M-3.8 -1.3l-1.5 -.9M-3 -2.5l-1.1 -1.2', INK, .7)]; }
  };
  var BROW = { up: ['M38.2 35.9Q40.6 32.8 44.2 34.5', 1.2], flat: ['M38.3 36.9L44.2 36.3', 1.2], thick: ['M38 36.3Q41 34.2 44.4 35.9', 2], gentle: ['M37.8 37.9Q40 35.3 43.8 34.3', 1], soft: ['M38.2 37Q40.6 34.9 44 34.9', .9], sharp: ['M38 35Q41 34.9 44.5 36.7', 1] };
  var JAW = { slim: 'M35.3 36L35.7 43C36.3 49.8 43.8 56.7 50 56.7C56.2 56.7 63.7 49.8 64.3 43L64.7 36C64 25 36 25 35.3 36z', wide: 'M35.3 36L35 45C35 52.6 42 55.9 50 55.9C58 55.9 65 52.6 65 45L64.7 36C64 25 36 25 35.3 36z' };
  function mouth(k, small) {
    var w = small ? 1.4 : .95;
    return k === 'grin' ? O('M45.3 47.8Q50 49.3 54.9 47.3Q54 52.5 49.9 52.3Q46.3 52 45.3 47.8z', '#fff', .9) + L('M46.2 50Q50 51.2 54.2 49.6', INK, .4)
      : k === 'open' ? O('M46.3 47.9Q50 48.7 53.7 47.9Q53.3 52.3 50 52.3T46.3 47.9z', '#9c2f35', .9) + P('M47.8 51.2Q50 49.9 52.2 51.2Q51.3 52 50 52T47.8 51.2z', '#f58d93')
      : k === 'cat' ? L('M46.4 48.9Q48.2 51.5 50 49.2Q51.8 51.5 53.6 48.9', INK, w) : k === 'small' ? L('M47.8 49.3Q50 51.2 52.2 49.3', INK, w) : k === 'tiny' ? L('M48.8 49.5Q50 50.7 51.2 49.5', INK, w)
      : k === 'side' ? L('M46.8 49.8Q50.8 51.7 53.8 48.2M53.2 47.7l1.1 .7', INK, w) : k === 'lip' ? L('M46.7 48.7Q50 52.2 53.3 48.7', '#c43a44', small ? 1.8 : 1.6)
      : L('M46.6 48.7Q50 52 53.4 48.7', INK, w);
  }
  function mark(k, h, small) {
    if (k === 'freckle') return both(rep([[38, 45], [40.2, 44.6], [39.3, 46.7]], function (p) { return C(p[0], p[1], small ? .6 : .5, '#b5714a'); }));
    if (k === 'band') return '<g transform="rotate(-18 60 47.5)">' + O('M56.8 46.2h6.4v2.8h-6.4z', '#ffe2b0', .7) + (small ? '' : C(59.2, 47.6, .3, '#b5714a') + C(60.8, 47.6, .3, '#b5714a')) + '</g>';
    if (k === 'mole') return C(56.3, 50.6, small ? .8 : .6, INK);
    if (k === 'shy') return both(L('M38.2 47l1-1.6M40 47.2l1-1.6M41.8 47.2l1-1.6', '#e0616e', .6));
    return '';
  }
  function eyes(girl) {
    function one(m) {
      return '<g transform="translate(' + (m ? 57.8 : 42.2) + ' 41.3)"><g class="pgf-eye">' + E(m ? .3 : -.3, 0, 3.7, 3.4, '#fff') +
        '<g class="pgf-look">' + E(0, .1, 3.1, 3.3, '#17110f') + E(0, 2, 1.5, .9, '#5b4a45') + C(.8, -1.3, 1.05, '#fff') + C(-1.3, -.7, .45, '#fff') + '</g>' +
        (m ? L('M-3.3 -1.9Q.5 -5 3.8 -1', INK, 1) : L('M3.3 -1.9Q-.5 -5 -3.8 -1', INK, 1)) +
        (girl ? (m ? L('M3.7 -1.1l1.3-.9', INK, .7) : L('M-3.7 -1.1l-1.3-.9', INK, .7)) : '') + '</g></g>';
    }
    return one(0) + one(1);
  }
  function eyes2(k, girl) {
    var e = EYE[k](girl);
    function one(m) {
      return '<g transform="translate(' + (m ? 57.8 : 42.2) + ' 41.3)"><g class="pgf-eye">' + (e[0] ? E(0, 0, e[0], e[1], '#fff') : '') + '<g class="pgf-look">' + e[2] + '</g>' + (m ? '<g transform="scale(-1 1)">' + e[3] + '</g>' : e[3]) + '</g></g>';
    }
    return one(0) + one(1);
  }
  function faceSvg(h, small) {
    var f = h.face, big = f.mark === 'big' || f.mark === 'shy', bw = BROW[f.brow];
    return both(O('M36 41.2C33.6 39.6 31.2 41.5 31.5 44.5C31.8 47.6 34 49 36.2 47.8z', h.skin) + (small ? '' : L('M35 43.2Q33 42.6 33.2 45M34.8 45.4q-1 .6-.5 1.6', INK, .5))) +
      O(JAW[f.jaw] || 'M35.3 36L35.6 44C36 51 42 55.8 50 55.8C58 55.8 64 51 64.4 44L64.7 36C64 25 36 25 35.3 36z', h.skin) +
      both(E(39.6, 46.2, big ? 3.3 : 2.7, big ? 2.3 : 1.8, '#f78f93', ' opacity="' + (big ? .75 : .6) + '"') + (small ? '' : C(40.6, 45.3, .4, '#fff'))) +
      both(bw ? L(bw[0], INK, bw[1]) : L(h.girl ? 'M38.5 36.4Q40.8 34.4 44 35.6' : 'M38.3 36.3Q41 34.6 44.3 35.8', INK, h.girl ? .9 : 1.3)) +
      (small ? '' : L('M49.2 45.6q.7-.7 1.5-.1', h.shade, .7)) +
      '<g class="pgf-open"' + (small ? ' transform="translate(50 41.3) scale(1.12) translate(-50 -41.3)"' : '') + '>' + (f.eye ? eyes2(f.eye, h.girl) : eyes(h.girl)) + '</g>' +
      '<g class="pgf-joy">' + both(L('M38.7 42.7Q42.2 37.8 45.7 42.7', INK, 1.3)) + '</g>' +
      '<g class="pgf-laugh">' + O('M45 47.2Q50 48.2 55 47.2Q54.8 53.3 50 53.3T45 47.2z', '#9c2f35', .9) + P('M46 47.7Q50 48.5 54 47.7L53.7 49Q50 49.7 46.3 49z', '#fff') + P('M47.3 51.6Q50 49.8 52.7 51.6Q51.7 52.9 50 52.9T47.3 51.6z', '#f58d93') + '</g>' +
      '<g class="pgf-smile">' + mouth(f.mouth, small) + '</g>' +
      '<g class="pgf-hm">' + O('M48.7 49.2Q50 47.8 51.3 49.2Q51.2 50.8 50 50.8T48.7 49.2z', '#9c2f35', .8) + '</g>' + mark(f.mark, h, small);
  }
  var EARS_OK = { hat_bunny: 1, hat_cat: 1, hat_flower: 1, hat_bow: 1, hat_tiara: 1 };     /* 머리를 누르지 않는 모자 */
  function hairFront(h, st, hat, small) {
    var press = hat && !EARS_OK[hat], s;
    s = st.draw ? st.draw(h, press) : O(press && st.flat ? st.flat : st.front, h.hair);
    if (!small) s += L('M35.5 27.5Q37.5 22.5 42 20.3', h.hi, 1) + (st.front === PART ? '' : E(45, 26.5, .9, 1.4, h.hi) + E(49.5, 26.5, 1.3, 1.2, h.hi) + E(54.5, 26.5, .8, 1.4, h.hi));
    return s + (press && (st.hide || st.tieHide) ? '' : st.ties || '') + (st.over ? st.over(h) : '');
  }

  /* ---------- 옷(위) 15. shirt 몸통색 · sleeve 소매색 · long 긴소매 · over 몸통 그림 · slv 소매 그림(소매 좌표) · back 몸 뒤 · bot/shoe 같이 바뀌는 바지 · 신발(따로 고르면 그것) ---------- */
  var TORSO = 'M45 56.6C42 57.3 39.5 58 38 60L38.2 66C37.5 73 36.5 80 34.8 85.2Q50 90.6 65.2 85.2C63.5 80 62.5 73 61.8 66L62 60C60.5 58 58 57.3 55 56.6Q50 62.6 45 56.6z';
  var TORSO_SHORT = 'M45 56.6C42 57.3 39.5 58 38 60L38.2 66L37 76Q50 80 63 76L61.8 66L62 60C60.5 58 58 57.3 55 56.6Q50 62.6 45 56.6z';
  var TEE = L('M43.3 57.2Q50 65.4 56.7 57.2', INK, .5), WHITE = '#fdfcf8';
  var COLLAR = both(O('M45 56.2L50 61.6L46.3 65L43 57.6z', '#fff', .8));
  var TOPS = {
    top_stripe: { name: '줄무늬 옷', shirt: WHITE, bot: 'bot_jean', shoe: 'sh_sneaker', over: L('M38.8 67.5Q50 70.8 61.2 67.5M38 73.5Q50 77 62 73.5M36.9 79.5Q50 83.5 63.1 79.5', '#3a6fb5', 2.4) + TEE, slv: L('M-3.7 4.5Q0 5.8 3.7 4.5M-4 9Q0 10.4 4 9', '#3a6fb5', 1.8) },
    top_star: { name: '별 티셔츠', shirt: '#3a78d0', bot: 'bot_star', over: O(starD(50, 74.5, 7), '#ffd84a') + TEE },
    top_heart: { name: '하트 티셔츠', shirt: '#fff3f6', sleeve: '#ff9dbb', bot: 'bot_tutu', shoe: 'sh_mary', over: O('M50 81C42 75.5 41.5 70.5 44.5 69C47 67.8 49.3 69.3 50 71.5C50.7 69.3 53 67.8 55.5 69C58.5 70.5 58 75.5 50 81z', '#ff5d8f') + TEE },
    top_tie: { name: '교복', shirt: '#fff', bot: 'bot_pleat', shoe: 'sh_mary', over: O('M50 61.5l-2.4 2 1.3 2.3-2.3 12.7 3.4 3.5 3.4-3.5-2.3-12.7 1.3-2.3z', '#d23b3b', .8) + COLLAR },
    top_bow: { name: '나비넥타이 조끼', shirt: '#fff', bot: 'bot_shorts', shoe: 'sh_mary',
      over: O('M42 58L50 70L58 58L62 60L61.8 66C62.5 73 63.5 80 65.2 85.2Q50 90.6 34.8 85.2C36.5 80 37.5 73 38.2 66L38 60z', '#34508a') + L('M50 70v18', INK, .6) + C(52.3, 75, .9, '#ffd84a') + C(52.3, 80.5, .9, '#ffd84a') + both(O('M50 61.5l-6-3.3v6.6z', '#e0413a', .8)) + O('M48.4 60h3.2v3h-3.2z', '#e0413a', .8) },
    top_hanbok: { name: '한복', shirt: '#ffc4d4', boy: '#cfe3f7', hanbok: 1, short: 1, bot: 'bot_hanbok', shoe: 'sh_flower',
      over: LO('M44.5 57.5L52 69M55.5 57.5L49 66', '#fffdf6', 2.5) + O('M51 68.5q7 2 5.5 15l-3 .5q1-10-3-13.5zM51 68.5q.5 6-3 12l-2.6-1.2q3-5 3.2-10z', '#d8344a', .7) },
    top_cape: { name: '영웅 망토', shirt: '#2f6fd6', bot: 'bot_hero', shoe: 'sh_rain', over: O(starD(50, 75, 6.5), '#ffd84a') + LO('M42 58Q50 65.5 58 58', '#d8343f', 3) + C(43.5, 59.5, 1.5, '#ffd84a') + C(56.5, 59.5, 1.5, '#ffd84a'),
      back: function () { return T(50, 59, '<g class="pgf-cape">' + O('M-9 0H9L26 62q-6 4.5-13 1q-6.5 4-13 0q-6.5 4-13 0q-7 3.5-13-1z', '#d8343f') + L('M-6 14L-13 60M6 14L13 60M0 20V60', '#a8222c', 1) + '</g>'); } },
    top_medal: { name: '금메달', over: TEE + LO('M44.5 58.5L50 71L55.5 58.5', '#3a78d0', 2.2) + C(50, 75, 5, '#f7c62a', ' stroke="' + INK + '" stroke-width=".9"') + star(50, 75, 2.4, '#fff3b8') },
    top_hood: { name: '후드티', shirt: '#f28a4a', long: 1, bot: 'bot_track', shoe: 'sh_sneaker', over: O('M41 57.5C39 62 43 67 50 67C57 67 61 62 59 57.5C57 61.5 43 61.5 41 57.5z', '#df7436', .9) + L('M47 65.5v6M53 65.5v6', '#fff', 1.1) + L('M41 84.5L43.5 77H56.5L59 84.5', INK, .7) },
    top_soccer: { name: '축구 유니폼', shirt: '#e23d44', bot: 'bot_soccer', shoe: 'sh_soccer', slv: L('M-4.3 9.5Q0 11.2 4.3 9.5', '#fff', 1.8),
      over: L('M44 57.8Q50 65.8 56 57.8', '#fff', 1.8) + LO('M45.5 70H54.5L49.5 81.5', '#fff', 2.4) },
    top_padding: { name: '패딩', shirt: '#58b4dc', long: 1, bot: 'bot_jean', shoe: 'sh_fur', slv: L('M-3.9 4Q0 5.5 3.9 4M-4.2 8.5Q0 10 4.2 8.5', INK, .6),
      over: L('M38.3 66Q50 69.5 61.7 66M37.6 72.5Q50 76.5 62.4 72.5M36.4 79Q50 83.5 63.6 79', INK, .6) + L('M50 62V88.5', INK, .9) + O('M42.5 57C42 61 46 64.5 50 64.5C54 64.5 58 61 57.5 57C54 60.5 46 60.5 42.5 57z', '#fff6e6', .9) },
    top_dress: { name: '원피스', shirt: '#b58af0', short: 1, bot: 'bot_dress', shoe: 'sh_mary', over: both(O('M50 60.5C48 64.5 42.5 64 41 58.2L45 56.5Q47 60 50 60.5z', '#fff', .8)) + both(O('M50 75.5l-6-3v6.5z', '#ffd84a', .8)) + C(50, 75.6, 1.5, '#ffd84a', ' stroke="' + INK + '" stroke-width=".7"') },
    top_bib: { name: '멜빵옷', shirt: '#fff2c9', bot: 'bot_jean', shoe: 'sh_sneaker', over: TEE + O('M42.5 68.5H57.5L58.5 75L64 80L65.2 85.2Q50 90.6 34.8 85.2L36 80L41.5 75z', '#46689f') + LO('M43.5 69.5L41 58.5M56.5 69.5L59 58.5', '#46689f', 2.2) + C(43.8, 70.5, 1.1, '#ffd84a') + C(56.2, 70.5, 1.1, '#ffd84a') + L('M46 80V75.5H54V80', INK, .6) },
    /* 공주 · 왕자 세트(2026-12-23): 챗지피티가 글로 준 설계(색 · 모양)를 보고 그림. 티아라 · 유리 구두 · 왕자 부츠도 함께 만듦 */
    top_gown: { name: '공주 드레스', shirt: '#91c9ef', sleeve: '#c4e4f8', short: 1, bot: 'bot_gown', shoe: 'sh_glass',
      over: P('M45.5 63L50 61.5L54.5 63L53.5 78.3Q50 79 46.5 78.3z', '#d9f1ff') + L('M45.3 63.4L46.6 78.2M54.7 63.4L53.4 78.2', '#639ccb', .7) + both(O('M50 62.4C47 65.4 41 64 39 60.3C40.5 58 43 57.2 45 56.6Q46.8 60.6 50 62.4z', '#eef8ff', .8)) + O('M50 61.4L53.1 65.2L50 69.6L46.9 65.2z', '#3f8fe0', .8) + P('M50 62.6L51.8 65L50 65.6L48.2 65z', '#d9f1ff'),
      slv: O('M-3.4 9.8C-8.6 8.5 -8.2 -3.6 -1 -4.8C6.4 -5.4 8.4 6.8 3.8 9.8Q0 11.6 -3.4 9.8z', '#c4e4f8') + L('M-4.6 1Q-5.4 4.5 -3.2 7.6M.6 1.5Q.2 5 .6 8.4', '#79b4dc', .8) + LO('M-3.6 10.3Q0 12 4 10.3', '#eef3fa', 1.5),
      back: function () { return T(50, 59, '<g class="pgf-cape">' + O('M-9 0H9L21 36q-5 4.5-10.5 1q-5 4-10.5 0q-5.5 4-10.5 0q-5.5 3.5-10.5-1z', '#dcebfa') + L('M-7 12L-10.5 35M7 12L10.5 35', '#a9c6de', .9) + '</g>'); } },
    top_prince: { name: '왕자 제복', shirt: '#2f5db4', long: 1, bot: 'bot_prince', shoe: 'sh_boots',
      over: O('M54.6 57.2L61.2 59.2L41.8 86.8L35.2 84.3z', '#d8344a', .8) + rep([68, 73.5, 79], function (y) { return C(54.6, y + 1.5, 1.35, '#ffd84a', ' stroke="' + INK + '" stroke-width=".6"') + (y > 70 ? '' : C(45.4, y - .5, 1.35, '#ffd84a', ' stroke="' + INK + '" stroke-width=".6"')); }) +
        O('M42.6 57.2Q50 64.4 57.4 57.2L58 60.6Q50 67.8 42 60.6z', '#f4c944', .8) + O('M35.4 82Q50 87.6 64.6 82L65.4 86.2Q50 91.8 34.6 86.2z', '#f4c944', .8) + O('M47 84.6h6v5.4h-6z', '#fff3bd', .8),
      slv: LO('M-4 12.6Q0 14.2 3.6 12.6', '#f4c944', 1.1) + O('M-6.4 1.2C-6.6 -5.6 5.4 -6.2 5.6 .4Q0 3.4 -6.4 1.2z', '#f4c944', .9) + L('M-5 2.2v2.4M-2.6 2.8v2.4M0 2.8v2.4M2.6 2.4v2.4', INK, 1.9) + L('M-5 2v2.4M-2.6 2.6v2.4M0 2.6v2.4M2.6 2.2v2.4', '#ffe59a', 1.1),
      back: function () { return T(50, 59, '<g class="pgf-cape">' + O('M-9 0H9L23 46q-11.5 5.5-23 2.5q-11.5 3-23-2.5z', '#b8344a') + L('M-21.6 43.6q11 4.8 21.6 2.2q10.6 2.6 21.6-2.2', '#f4c944', 1.6) + '</g>'); } }
  };

  /* ---------- 아래옷 12(+ 원피스 치마): f(옷색, 여자아이인가) ---------- */
  var LONG = 'M35 83Q50 89 65 83L67 128Q59 131 51.8 128.6L50 99L48.2 128.6Q41 131 33 128z', SHO = 'M35 83Q50 89 65 83L66.8 104Q58.5 108 51.2 105L50 97.5L48.8 105Q41.5 108 33.2 104z';
  var BELT = P('M35 86Q50 91.8 65 86L65.2 88.3Q50 94 34.8 88.3z', '#000', ' opacity=".16"');
  function shorts(c, x) { return O(SHO, c) + BELT + L('M34 101.5Q41.5 105 48.8 102.5M66 101.5Q58.5 105 51.2 102.5', INK, .45) + (x || ''); }
  function skirt(c) { return O('M35 84L30.5 105.5Q50 116 69.5 105.5L65 84z', c) + BELT + P('M61.5 88L65.3 86.8L69 105.3L65.5 107z', '#000', ' opacity=".16"'); }
  var BOTS = {
    bot_shorts: { name: '반바지', c: '#3d6db0', f: function (c) { return shorts(c); } },
    bot_jean: { name: '청바지', c: '#46689f', f: function (c) { return O(LONG, c) + BELT + L('M50 90V98M34 124.5Q41 127.3 48 125M66 124.5Q59 127.3 52 125M37 91Q40 95.5 43.5 93.5M63 91Q60 95.5 56.5 93.5', INK, .5); } },
    bot_track: { name: '운동 바지', c: '#39465f', f: function (c) { return O(LONG, c) + BELT + L('M36.2 88L34.8 126.5M63.8 88L65.2 126.5', '#fff', 1.5); } },
    bot_star: { name: '별무늬 반바지', c: '#f5a62e', f: function (c) { return shorts(c, star(40, 97, 2, '#fff') + star(60, 95, 2, '#fff') + star(45, 92.5, 1.3, '#fff') + star(62, 101, 1.3, '#fff')); } },
    bot_skirt: { name: '치마', c: '#8043ad', f: skirt },
    bot_pleat: { name: '주름치마', c: '#3f4f86', f: function (c) { return skirt(c) + L('M41 91L37 108.5M47 92L45.5 110.5M53 92L54.5 110.5M59 91L63 108.5', INK, .6) + L('M31.5 102Q50 112 68.5 102', '#fff', 1.1); } },
    bot_tutu: { name: '발레 치마', c: '#ffb3cf', f: function (c) { return O('M35 85L26 99q2 5 6.5 2.5q2 5.5 7 3q2.5 5.5 7.5 2.5q3 3.5 6 0q5 3 7.5-2.5q5 2.5 7-3q4.5 2.5 6.5-2.5L65 85z', c) + L('M40 90L34.5 100M46.5 91L44 103.5M53.5 91L56 103.5M60 90L65.5 100', '#fff', .9) + BELT; } },
    bot_hanbok: { name: '한복 치마 · 바지', c: '#3f78c4', f: function (c, g) {
      return g ? O('M38 73Q50 77 62 73L72 124Q50 133 28 124z', c) + L('M43 78L37 126M50 78V128M57 78L63 126', '#2b5896', 1)
        : O('M36 76Q50 80 64 76L68 122Q62 127 53.5 124L50.8 104H49.2L46.5 124Q38 127 32 122z', '#5b93b5') + both(LO('M33.5 120Q40 123.5 46 121', '#fffdf6', 1.6)); } },
    bot_hero: { name: '영웅 바지', c: '#2f6fd6', f: function (c) { return O(LONG, c) + O('M34.8 84.5Q50 90.5 65.2 84.5L66 93Q57 94 50 101Q43 94 34 93z', '#d8343f') + LO('M35.3 87Q50 92.8 64.7 87', '#ffd84a', 1.8); } },
    bot_soccer: { name: '축구 바지', c: '#ffffff', f: function (c) { return shorts(c, L('M35.8 89L34.5 101M64.2 89L65.5 101', '#e23d44', 1.5)); } },
    bot_dress: { hidden: 1, c: '#b58af0', f: function (c) { return O('M38 73Q50 77 62 73L71.5 107Q50 118 28.5 107z', c) + L('M43 79L38.5 110M50 80V112.5M57 79L61.5 110', INK, .5) + L('M29.8 103.5Q50 113.8 70.2 103.5', '#fff', 1.3); } },
    bot_gown: { name: '공주 치마', c: '#8cc2ec', f: function (c) {
      return O('M38 73Q50 77 62 73C66 84 85 94 86.5 122Q78 129.5 69 126.5Q60 131.5 50 128.5Q40 131.5 31 126.5Q22 129.5 13.5 122C15 94 34 84 38 73z', c) + L('M27 103Q22 112 21.5 124M73 103Q78 112 78.5 124M41 112L40 127.5M59 112L60 127.5', '#5f9bd0', .9) +
        O('M38 73Q50 77 62 73C66 83 78 91 81 108Q74 114 66.5 110Q59 116 50 112Q41 116 33.5 110Q26 114 19 108C22 91 34 83 38 73z', '#b9def7', .9) +
        O('M38 73Q50 77 62 73C65 81 72.5 86 75.5 95Q69.5 100 63 96.5Q57 101.5 50 98Q43 101.5 37 96.5Q30.5 100 24.5 95C27.5 86 35 81 38 73z', '#e6f5ff', .9) +
        LO('M38 74.5Q50 78.5 62 74.5', '#c9d2e2', 1.6) + star(27, 104, 2.2, '#fff') + star(72, 103, 2.2, '#fff') + star(50, 121, 2.6, '#fff') + star(31, 119, 1.7, '#fff') + star(69, 119, 1.7, '#fff') + star(50, 90, 2, '#8fc3ea'); } },
    bot_prince: { name: '왕자 바지', c: '#26407a', f: function (c) { return O('M35 83Q50 89 65 83L66.5 104L64.5 117.5Q58.5 120 52.2 117.8L50 99L47.8 117.8Q41.5 120 35.5 117.5L33.5 104z', c) + BELT + L('M36 90L34.9 104L36.7 116.5M64 90L65.1 104L63.3 116.5', '#f4c944', 1.5) + L('M50 90V98', INK, .5); } }
  };

  /* ---------- 신발 10(왼발만 그려 뒤집음) ---------- */
  var FOOT = 'M38 131.5C38.5 129.6 45.5 129.5 46 131.8C47 133.6 47.3 135 47.3 136.2C44 139 39 139.7 34.2 137.2C34 135.8 35 134.5 36.2 133.6C37 133 37.7 132.5 38 131.5z';
  function sole(c) { return O('M34.2 136L34.2 138.4C37 141.6 44 141.2 47.3 137.6L47.3 135z', c); }
  function sock(c, y) { return O(y ? 'M37.5 ' + y + 'Q42 ' + (y + 1.3) + ' 47.2 ' + y + 'L46.4 132.5L38.5 132.5z' : 'M38 125.3Q42 126.6 46.8 125.4L46.4 132.5L38.5 132.5z', c); }
  function both2(s) { return s + '<g transform="translate(82 0) scale(-1 1)">' + s + '</g>'; }
  var SHOES = {
    sh_sneaker: { name: '운동화', c: '#f0609f', f: function (c) { return sock('#fff') + sole('#fff') + O(FOOT, c) + L('M38.8 132.4Q41.5 131.7 44.2 132.4M38.5 134.3Q41.5 133.5 44.5 134.2', c === '#f2f2f2' ? '#8b93a5' : '#fff', 1.1); } },
    sh_mary: { name: '구두', c: '#b8323c', f: function (c) { return sock('#fff') + sole('#4a2a22') + O(FOOT, c) + P('M39.5 130.2Q42 133.8 45 130.3L45.5 132.3Q42 135 39 132.3z', '#fff') + L('M38 132.6Q42 135.6 46.3 132.8', INK, 1.7) + C(42, 134.3, .9, '#ffd84a'); } },
    sh_rain: { name: '장화', c: '#ffce3a', f: function (c) { return sole('#e0a51e') + O('M37 117.5Q42 119 47.6 117.5L46.7 131.5C47.2 133.5 47.3 135 47.3 136.2C44 139 39 139.7 34.2 137.2C34 135.2 35 134 37 133C37.8 129 37.6 123 37 117.5z', c) + LO('M37.6 119.3Q42 120.6 47 119.3', '#fff6d8', 1.2); } },
    sh_sandal: { name: '샌들', c: '#8a5a35', f: function (c, h) { return O('M38 124L46.8 124L46.4 132.5L38.5 132.5z', h.skin) + P('M38.6 121.5H46.4V126H38.6z', h.skin) + sole('#caa06e') + O(FOOT, h.skin) + L('M36.3 137.3v-1.2M38.3 138v-1.3M40.4 138.2v-1.3', INK, .5) + LO('M36.4 134.5Q41.5 132 47 135.5M38.5 130.8Q42 132.3 46 130.8', c, 1.5); } },
    sh_flower: { name: '꽃신', c: '#f58bb0', f: function (c) { return sock('#fff') + O('M38 133C40 135.5 45 135 46.7 132C47.5 134 47.6 136 47.3 137.5C44 140.5 38 140.8 34.5 138.5C32.8 137 33 135 34.2 133.8C35 135.5 36.5 134.8 38 133z', c) + C(38.3, 137, 1, '#fff') + C(41.5, 137.6, 1, '#ffd84a') + C(44.6, 136.6, 1, '#fff'); } },
    sh_soccer: { name: '축구화', c: '#2d2d38', f: function (c) { return sock('#e23d44', 117) + L('M38 119.5Q42 120.7 46.8 119.5', '#fff', 1.1) + sole('#9be04a') + O(FOOT, c) + L('M39.5 136.8L41.3 132.8M42 136.9L43.6 133M44.3 136.2L45.5 133.4', '#fff', .9); } },
    sh_fur: { name: '털 부츠', c: '#b57a48', f: function (c) { return sole('#6e4527') + O('M37.5 120L46.9 120L46.7 131.5C47.2 133.5 47.3 135 47.3 136.2C44 139 39 139.7 34.2 137.2C34 135.2 35 134 37 133C37.8 129 37.6 125 37.5 120z', c) + O('M37 121q-2.3-2 .3-3.6q1.2-2.4 3.2-1q2-1.6 3.6 0q2.6-.8 3.2 1.4q2 2-.3 3.3q-2 1.6-3.7.4q-1.8 1.3-3.4 0q-1.7.9-2.9-.5z', '#fff6e6', .9); } },
    sh_bunny: { name: '토끼 실내화', c: '#ffc9da', f: function (c) { return sock('#fff') + both2(O('M37 133C35 128 35.5 124.5 37.3 124.5S40 128 39.5 132z', c, .9)) + O('M36 132.5C40 130.5 45 130.8 46.8 133.5C48 137 47 139.5 44.5 140.3C41 141.2 37 141 35 139.5C33 137.5 33.5 134 36 132.5z', c) + C(38.5, 135.3, .7, INK) + C(43.5, 135.3, .7, INK) + E(41, 137, .9, .6, '#ee5d86'); } },
    sh_glass: { name: '유리 구두', c: '#c8e9fa', f: function (c, h) { return O('M38 124L46.8 124L46.4 132.5L38.5 132.5z', h.skin) + P('M38.6 121.5H46.4V126H38.6z', h.skin) + sole('#8bb9d7') + O(FOOT, c) + P('M39.4 130.3Q42 133.2 45 130.4L45.3 131.8Q42 134.4 39 131.8z', h.skin) + L('M36.4 136.3Q38 134.6 40 134.6', '#fff', 1.3) + star(43.4, 135.4, 1.7, '#fff'); } },
    sh_boots: { name: '왕자 부츠', c: '#33313c', f: function (c) { return sole('#17161c') + O('M36.2 113Q42 115 48.2 113L46.9 131.5C47.2 133.5 47.3 135 47.3 136.2C44 139 39 139.7 34.2 137.2C34 135.2 35 134 37 133C37.6 129 37 121 36.2 113z', c) + L('M39.3 123L39.9 131', '#6d6a7a', 1.3) + LO('M37 119.8Q42 121.6 47.3 119.8', '#f4c944', 1.6); } }
  };
  function legs(h, bot, botc, shoe, shoec) {
    var one = O('M37.3 103L37.2 114C37 119 37.6 122 38.2 126L46.6 126C47.5 121 47.6 116 47.2 103z', h.skin) +
      (/skirt|pleat|tutu|dress|gown/.test(bot) ? P('M37.7 108.5L46.8 111.5L46.8 114L37.7 112z', h.shade, ' opacity=".7"') : P('M37.7 104L46.8 104L46.8 109L37.7 108z', h.shade, ' opacity=".7"')) + L('M40.6 115.5q1.6 1.5 3.2 .2', h.shade, .7) + SHOES[shoe].f(shoec, h);
    return both(one) + BOTS[bot].f(botc, h.girl);
  }

  /* ---------- 손에 드는 소품 7: 손 가운데가 0,0, 늘 똑바로 서 있게 css(.pgf-hold) 가 팔 각도를 되돌림 ---------- */
  var HANDS = {
    hd_balloon: { name: '풍선', f: function () { return L('M0 4C2 -8 -10 -18 -11 -29', INK, .6) + O('M-11 -29l-2 3h4z', '#e0413a', .8) + EO(-11.5, -39.5, 8.5, 10.5, '#f0525a') + E(-14.5, -43.5, 1.8, 3, '#fff', ' opacity=".7" transform="rotate(20 -14.5 -43.5)"'); } },
    hd_wand: { name: '별 요술봉', f: function () { return LO('M1 6L-5 -14', '#fff', 1.5) + O(starD(-6, -18.5, 7), '#ffd84a') + C(-8, -20, .9, '#fff'); } },
    hd_book: { name: '책', f: function () { return '<g transform="rotate(-8)">' + O('M-9 -9H4V8H-9z', '#fff', .9) + O('M-10 -10H3V7H-10z', '#3fae7c') + L('M-7.7 -10V7', INK, .6) + star(-2.3, -2.5, 2.8, '#ffd84a') + '</g>'; } },
    hd_ball: { name: '축구공', f: function () { return CO(-2, 7, 9, '#fff') + P('M-2 3l3.8 2.8-1.4 4.5h-4.8l-1.4-4.5z', INK) + L('M-2 3V-2M1.8 5.8L6.5 4M.4 10.3L3.5 14.5M-4.4 10.3L-7.5 14.5M-5.8 5.8L-10.5 4', INK, .7); } },
    hd_ice: { name: '아이스크림', f: function () { return O('M-5 -5H5L0 9z', '#e6a85a', .9) + L('M-2.5 -4L1.5 4M2.5 -4L-1.5 4', '#b5762f', .5) + CO(0, -8.5, 5, '#ffb3cf') + CO(0, -15, 4.2, '#fff6d8') + C(.5, -19.8, 1.5, '#e0413a', ' stroke="' + INK + '" stroke-width=".7"'); } },
    hd_flower: { name: '꽃다발', f: function () { return O('M-6 -9H6L1.5 8H-1.5z', '#fff3f6', .9) + CO(-5, -12, 4, '#ff8fb0') + CO(5, -12, 4, '#b48cf0') + CO(0, -15.5, 4.3, '#ffd84a') + C(-5, -12, 1.4, '#fff') + C(5, -12, 1.4, '#fff') + C(0, -15.5, 1.5, '#fff'); } },
    hd_glass: { name: '돋보기', f: function () { return LO('M0 5L-3 -6', '#8a5a35', 2) + C(-5, -12.5, 6.5, '#d6f1ff', ' stroke="' + INK + '" stroke-width="3.6"') + C(-5, -12.5, 6.5, 'none', ' stroke="#f5c22e" stroke-width="1.7"') + L('M-8 -14.5Q-7.5 -16.5 -5.5 -17', '#fff', 1.1); } }
  };

  /* ---------- 팔 · 손 ----------
     어깨(0,0) → 팔꿈치(0,17) → 손. 아래팔 테두리를 깔고 팔꿈치를 같은 색으로 메운 뒤 아래팔을 그려 이음새가 안 보임.
     손 3가지(편안 h0 · 손바닥 h1 · 주먹 h2)를 모두 그려 두고 css 가 동작에 맞는 것만 보여 줌 */
  function fingers(skin) {
    var d = ['M-2.6 14L-4.9 19', 'M-1 14.5L-1.7 20.8', 'M1 14.5L1.7 20.6', 'M2.7 14L4.9 18.5', 'M-2.6 11.5L-6.6 13.2'];
    return rep(d, function (x) { return L(x, INK, 2.3 + 1.7 * W); }) + C(0, 12.8, 3.7 + .85 * W, INK) + rep(d, function (x) { return L(x, skin, 2.3); }) + C(0, 12.8, 3.7, skin);
  }
  function hands(h) {
    return '<g class="pgf-h0">' + O('M2.5 10Q5.2 11.5 4.6 15Q3.8 16.7 2.6 15.3z', h.skin, .9) + O('M-2.6 9.5C-4.4 12 -4.2 15.5 -2.2 17.2C0 18.8 2.7 18 3.1 14.5C3.2 12.5 3 11 2.5 9.5', h.skin) + L('M-1.2 14.5v2.8M.9 14.8v2.5', INK, .5) + '</g>' +
      '<g class="pgf-h1">' + fingers(h.skin) + '</g>' +
      '<g class="pgf-h2">' + O('M-2.7 9C-5 10.8 -5.2 15.3 -2.9 17C-.6 18.4 3.1 18.2 4.3 15.6C5.3 13 4.7 10.5 2.6 9', h.skin) + L('M-2.5 14v2.6M-.3 14.3v3M1.9 14.1v2.8M4.2 12.6Q1.8 11.6 -.4 12.7', INK, .55) + '</g>';
  }
  function arm(side, sleeve, h, t, hold) {
    var hb = t && t.hanbok, lg = t && t.long, hem = lg ? 8 : hb ? 15 : 12.5, limb = lg ? sleeve : h.skin, k = side === 'L' ? '41.3 61.2)' : '58.7 61.2) scale(-1 1)';
    function fore(x) { return T(0, 17, '<g class="pgf-fore' + side + '">' + x + '</g>'); }
    var s = O('M-3.2 8L-3 17C-3 20.9 3 20.9 3 17L3.2 8z', limb);
    if (lg) s += P('M-3.7 0C-3.9 -4 3.6 -4 3.9 0L2.6 17H-2.6z', sleeve) + (t.slv || '') + L('M-3.6 -1L-3.1 15M4.1 5L3.1 15', INK, W);
    else if (hb) s += P('M-3.7 0C-3.9 -4 3.6 -4 3.9 0L5.6 15Q0 18-5.6 15z', sleeve) + L('M-3.6 -1L-5.6 15Q0 18 5.6 15L4.2 5', INK, W) + L('M-4.7 12.8Q0 15.5 4.7 12.8', '#fffdf6', 1.8);
    else s += P('M-3.7 0C-3.9 -4 3.6 -4 3.9 0L4.7 12.5Q0 14.3-4.7 12.5z', sleeve) + ((t && t.slv) || '') + L('M-3.6 -1L-4.7 12.5Q0 14.3 4.7 12.5L4.1 5', INK, W) + (t && t.slv ? '' : L('M-4.5 10.5Q0 12.2 4.5 10.5', INK, .45));
    s += fore(O('M-3 0C-3 -3.9 3 -3.9 3 0L2.5 11H-2.6z', limb)) + P('M-2.5 ' + (hem + 2.2) + 'L-2.5 17C-2.5 20.3 2.5 20.3 2.5 17L2.5 ' + (hem + 2.2) + 'z', limb) +
      fore(P('M-2.5 0C-2.5 -3.3 2.5 -3.3 2.5 0L2 9.5H-2.1z', limb) + (hold ? T(0, 13.5, '<g class="pgf-hold' + (hold === 'hd_balloon' ? ' pgf-tall' : '') + '">' + HANDS[hold].f() + '</g>') : '') + hands(h) +
        (lg ? O('M-3 5L-3.3 10.3Q0 11.7 3.2 10.3L3 5', sleeve) + P('M-2.5 3.5H2.5V6H-2.5z', sleeve) + L('M-3 8.5Q0 9.7 3 8.5', INK, .45) : P('M-2.1 8H2V10.8H-2.2z', h.skin)));
    return '<g transform="translate(' + k + '"><g class="pgf-arm' + side + (hold ? ' pgf-fist' : '') + '">' + s + '</g></g>';
  }
  /* 생각: 본보기 그림(pose-think-b)의 자세 — 턱 밑 주먹 + 그 팔꿈치를 받치는 다른 팔. a = 머리 뒤, b = 머리 앞 */
  function thinkArms(sleeve, h, t) {
    var limb = t && t.long ? sleeve : h.skin, wide = t && t.hanbok, hem = wide ? '29.5 73Q36 78 43 74' : '30.8 71.5Q36 75.3 42 72';
    var slv = P('M44 58C39.5 57 36.5 59 35.5 62L' + hem + 'L41.5 64z', sleeve) + (t && t.slv ? '<g transform="translate(39.8 60.5) rotate(23)">' + t.slv + '</g>' : '') +
      L('M40.5 58.1C37.5 58.6 36.3 60 35.5 62L' + hem + 'L41 65.5', INK, W) + (wide ? L('M30.8 71.8Q36 75.5 42 72', '#fffdf6', 1.6) : '');
    var support = O('M57.5 70L68.5 70C70.5 75.5 69.5 80.5 65.5 81.7C58 83.5 50 83 43.5 81.5C40.5 80.3 40.8 76.3 43.5 75.7C49 75.2 55 75.7 58 74.5z', limb);
    var up = O('M32.3 71C31 78 33 83 37.8 82.4C42 81.6 44.5 77 47 73L52.5 65L46.6 61C44 65 42.5 68.5 41.6 72z', limb) + (t && t.long ? L('M44.8 64.5L50.3 68.3', INK, .6) : '');
    var fist = O('M45.3 58C45.8 54.3 50 53 53.5 54.2C56.7 55.3 57.6 58.6 56.2 61.7C54.6 65 50.2 66.4 47.5 64.7C45 63.2 44.8 60.8 45.3 58z', h.skin) + (t && t.long ? '' : P('M47.6 62L52.2 65L50.8 67L46.3 64z', h.skin)) + L('M48.6 55.3q1 2 .3 3.8M51.4 54.6q1.2 2 .6 3.9M54.1 55.2q1 1.8 .4 3.6M55.8 60.5q-2.5-.8-4.2 .6', INK, .6);
    return { a: mir(support + mir(slv)), b: mir(up + slv + fist) };
  }

  /* ---------- 배경: 코드 8 + AI 그림 8(img/av/ — s 가 없는 것) ---------- */
  function cloud(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="pgf-drift"><ellipse rx="9" ry="4" fill="#fff"/><circle cx="-3" cy="-3" r="4" fill="#fff"/><circle cx="3" cy="-4" r="5" fill="#fff"/></g></g>'; }
  function flower(x, y, c) { return L('M' + x + ' ' + y + 'v5', '#4f9a3f', 1) + C(x, y, 2.2, c) + C(x, y, .9, '#fff6c4'); }
  function rect(c) { return P('M0 0h76v114H0z', c); }
  function floor(c, o) { return P('M0 94q38-5 76 0v20H0z', c, ' opacity="' + (o || 1) + '"'); }
  function ray(i) {
    var a = i * Math.PI / 6, b = a + .22;
    return P('M38 50L' + (38 + 100 * Math.cos(a)).toFixed(1) + ' ' + (50 + 100 * Math.sin(a)).toFixed(1) + 'L' + (38 + 100 * Math.cos(b)).toFixed(1) + ' ' + (50 + 100 * Math.sin(b)).toFixed(1) + 'z', '#fff3bd', ' opacity=".85"');
  }
  var BGS = {
    bg_sky: { name: '파란 하늘', c: '#bfe3ff', s: rect('#bfe3ff') + C(66, 12, 6, '#ffd84a') + cloud(13, 20, .9) + cloud(66, 34, .7) + P('M0 92q20-7 40-2t36-2v26H0z', '#8fd07a') },
    bg_grass: { name: '풀밭', c: '#cfecb4', s: rect('#e4f6d2') + P('M0 78q18-12 38-4t38-6v46H0z', '#bfe6a0') + '<rect x="5" y="58" width="4" height="30" rx="2" fill="#8a5a35"/>' + C(7, 52, 9, '#6fb85a') + C(2, 59, 6, '#6fb85a') + C(13, 59, 6, '#6fb85a') + P('M0 94q38-6 76 0v20H0z', '#8fd07a') + flower(8, 102, '#ff8fb0') + flower(68, 98, '#ffd84a') + flower(62, 106, '#b48cf0') },
    bg_night: { name: '밤하늘', c: '#5d72ad', s: rect('#34467c') + C(63, 13, 7, '#ffe89a') + C(60, 11, 6, '#34467c') + '<g class="pgf-twk">' + star(11, 14, 2.4, '#ffd84a') + star(69, 50, 1.8, '#fff') + '</g><g class="pgf-twk b">' + star(7, 46, 1.7, '#fff') + star(24, 6, 1.5, '#fff') + star(70, 72, 1.8, '#ffd84a') + '</g>' + P('M0 92q22-8 42-1t34-2v25H0z', '#4f7267') },
    bg_sea: { name: '바다', c: '#c4f0f2', s: rect('#c4f0f2') + C(12, 12, 6.5, '#ffd84a') + cloud(62, 16, .8) + P('M0 64h76v34H0z', '#5cc3d6') + '<g class="pgf-drift">' + L('M4 71q4-3 8 0t8 0M54 76q4-3 8 0t8 0M6 84q4-3 8 0t8 0', '#d8f6f8', 1.4) + '</g>' + P('M0 92q20-5 40 0t36-2v24H0z', '#f4dfae') },
    bg_heart: { name: '하트 가득', c: '#ffe0ec', s: rect('#ffe0ec') + '<g class="pgf-twk">' + rep([[9, 10, .8], [66, 24, 1], [8, 52, .9], [69, 66, .7]], function (p) { return heart(p[0], p[1], p[2], '#ff8fb3'); }) + '</g>' + rep([[30, 5, .6], [60, 6, .7], [5, 30, .7], [70, 45, .7], [10, 74, .7], [66, 84, .8]], function (p) { return heart(p[0], p[1], p[2], '#ffb3cb'); }) + floor('#ffc4d8') },
    bg_rainbow: { name: '무지개', c: '#dff1ff', s: rect('#dff1ff') + '<g fill="none" stroke-width="5.2">' + rep([[35, '#ff8a8a'], [30, '#ffc36b'], [25, '#ffe77a'], [20, '#9ddc83'], [15, '#86c3f5']], function (p) { return '<path d="M' + (38 - p[0]) + ' 92V42a' + p[0] + ' ' + p[0] + ' 0 0 1 ' + 2 * p[0] + ' 0V92" stroke="' + p[1] + '"/>'; }) + '</g>' + cloud(8, 88, 1.3) + cloud(68, 88, 1.3) + floor('#a9dd93') },
    bg_dot: { name: '물방울 무늬', c: '#fff1b8', s: rect('#fff1b8') + rep([0, 1, 2, 3, 4, 5, 6, 7], function (r) { return rep([0, 1, 2, 3, 4], function (c) { return C(c * 18 + (r % 2 ? 11 : 2), 8 + r * 12, 3, r % 3 ? '#ffd766' : '#ffb98a'); }); }) + floor('#ffe08a') },
    bg_gold: { name: '반짝 황금빛', c: '#ffe27a', s: rect('#ffe27a') + rep([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ray) + '<g class="pgf-twk">' + star(10, 16, 3, '#fff') + star(66, 30, 2.5, '#fff') + '</g><g class="pgf-twk b">' + star(64, 8, 2.2, '#fff') + star(8, 60, 2.4, '#fff') + '</g>' + floor('#f7c93f') },
    bg_class: { name: '교실', c: '#f3d9b0' }, bg_room: { name: '내 방', c: '#f6d8c6' }, bg_park: { name: '놀이공원', c: '#d5eefc' }, bg_castle: { name: '동화 성', c: '#bfe6f7' },
    bg_forest: { name: '요정 숲', c: '#b9e6c0' }, bg_undersea: { name: '바닷속', c: '#a5e3f2' }, bg_snow: { name: '눈 마을', c: '#d3ebf7' }, bg_space: { name: '우주', c: '#a9b8f0' }
  };
  function bgSvg(id, base, flat) {
    var g = BGS[id];
    if (flat) return P('M0 0h100v150H0z', g ? g.c : base);
    if (g && !g.s) return '<image href="img/av/' + id + '.jpg" width="100" height="150" preserveAspectRatio="xMidYMid slice"/>';
    return '<g transform="scale(1.316)">' + (g && g.s ? g.s : rect(g ? g.c : base) + floor('#fff', .5)) + '</g>';
  }

  /* ---------- 모자 13 · 얼굴 소품 8: 먼저 만든 16개는 64×64 그림을 새 얼굴 크기에 맞춰 옮겨 씀 ---------- */
  var ART = [
    /* 모자 */
    { id: 'hat_cap', slot: 'hat', name: '야구 모자', svg: '<path d="M14 25q1-12 18-12t18 12z" fill="#2f6fd6"/><path d="M32 25h22q-1 4-8 4h-14z" fill="#1f4fa0"/><circle cx="32" cy="13.5" r="2" fill="#1f4fa0"/>' },
    { id: 'hat_crown', slot: 'hat', name: '왕관', svg: '<path d="M18 22l2-13 6 7 6-9 6 9 6-7 2 13z" fill="#f2c51f" stroke="#b58a00" stroke-width="1.2" stroke-linejoin="round"/><circle cx="32" cy="17" r="2" fill="#e0413a"/><circle cx="24" cy="18.5" r="1.4" fill="#3a8be0"/><circle cx="40" cy="18.5" r="1.4" fill="#3a8be0"/>' },
    { id: 'hat_party', slot: 'hat', name: '고깔모자', svg: '<path d="M24 20l8-18 8 18z" fill="#ff7aa8"/><path d="M26.5 14.5l11 0M28.5 9.5h7" stroke="#fff" stroke-width="2"/><circle cx="32" cy="2.5" r="2.6" fill="#ffd84a"/>' },
    { id: 'hat_beanie', slot: 'hat', name: '털모자', svg: '<path d="M14.5 24q0-14 17.5-14t17.5 14z" fill="#e0533f"/><rect x="13.5" y="21.5" width="37" height="5.5" rx="2.7" fill="#f6efe2"/><circle cx="32" cy="9" r="3.6" fill="#f6efe2"/>' },
    { id: 'hat_bunny', slot: 'hat', name: '토끼 귀', svg: '<g stroke="#e8dcd0" stroke-width="1"><ellipse cx="23" cy="8" rx="4.2" ry="10" transform="rotate(-12 23 8)" fill="#fff"/><ellipse cx="41" cy="8" rx="4.2" ry="10" transform="rotate(12 41 8)" fill="#fff"/></g><ellipse cx="23" cy="8.5" rx="2" ry="7" transform="rotate(-12 23 8.5)" fill="#f7b6c8"/><ellipse cx="41" cy="8.5" rx="2" ry="7" transform="rotate(12 41 8.5)" fill="#f7b6c8"/><path d="M16 19q16-8 32 0" fill="none" stroke="#f7b6c8" stroke-width="2.4"/>' },
    { id: 'hat_cat', slot: 'hat', name: '고양이 귀', svg: '<path d="M15 21l2-13 9 7zM49 21l-2-13-9 7z" fill="#3b3b3b"/><path d="M17.5 17l1-5.5 4 3zM46.5 17l-1-5.5-4 3z" fill="#f7b6c8"/><path d="M15 21q17-9 34 0" fill="none" stroke="#3b3b3b" stroke-width="2.4"/>' },
    { id: 'hat_flower', slot: 'hat', name: '꽃 머리띠', svg: '<path d="M14 24q18-12 36 0" fill="none" stroke="#7cbf4a" stroke-width="2.6"/>' +
        '<g><circle cx="20" cy="18" r="3" fill="#ff8fb0"/><circle cx="32" cy="13.5" r="3.4" fill="#ffd84a"/><circle cx="44" cy="18" r="3" fill="#b48cf0"/></g><g fill="#fff8"><circle cx="20" cy="18" r="1.1"/><circle cx="32" cy="13.5" r="1.2"/><circle cx="44" cy="18" r="1.1"/></g>' },
    { id: 'hat_wizard', slot: 'hat', name: '마법사 모자', svg: '<path d="M20 21q8-6 9-20q6 9 15 20z" fill="#4b3aa6"/><ellipse cx="32" cy="21" rx="17" ry="3.4" fill="#3a2c86"/>' + P(starD(31, 12, 3), '#ffd84a') },
    /* 소품(얼굴) */
    { id: 'acc_glass', slot: 'acc', name: '동그란 안경', svg: '<g fill="none" stroke="#c0392b" stroke-width="1.6"><circle cx="25.5" cy="34" r="5"/><circle cx="38.5" cy="34" r="5"/><path d="M30.5 34h3"/></g>' },
    { id: 'acc_sun', slot: 'acc', name: '선글라스', svg: '<path d="M19 31h11v3.5q0 4.5-5.5 4.5t-5.5-4.5zM34 31h11v3.5q0 4.5-5.5 4.5t-5.5-4.5z" fill="#222"/><path d="M30 32h4" stroke="#222" stroke-width="1.6"/><path d="M21 32.5h3" stroke="#fff" stroke-width="1" opacity=".7"/>' },
    { id: 'acc_heart', slot: 'acc', name: '하트 볼', svg: heart(21, 37.5, .55, '#ff5d8f') + heart(43, 37.5, .55, '#ff5d8f') },
    { id: 'acc_star', slot: 'acc', name: '별 스티커', svg: P(starD(42, 41, 3.4), '#ffc21f') },
    { id: 'acc_mous', slot: 'acc', name: '콧수염', svg: '<path d="M32 39.5q-3-2.5-7-1q-3 1.5-4 4q4-1 6-.5q3 .5 5-1q2 1.5 5 1q2-.5 6 .5q-1-2.5-4-4q-4-1.5-7 1z" fill="#3b2a20"/>' },
    { id: 'acc_nose', slot: 'acc', name: '빨간 코', svg: '<circle cx="32" cy="38" r="3.2" fill="#e0413a"/><circle cx="31" cy="37" r="1" fill="#fff" opacity=".7"/>' },
    { id: 'acc_patch', slot: 'acc', name: '해적 안대', svg: '<path d="M14 27l36 3" stroke="#222" stroke-width="1.4"/><ellipse cx="38.5" cy="34" rx="5" ry="4.4" fill="#222"/>' },
    { id: 'acc_phone', slot: 'acc', name: '헤드폰', svg: '<path d="M13 33q0-20 19-20t19 20" fill="none" stroke="#444" stroke-width="3"/><rect x="9" y="29" width="7" height="11" rx="3" fill="#ff7a3a"/><rect x="48" y="29" width="7" height="11" rx="3" fill="#ff7a3a"/>' }
  ];
  function artOf(id) { for (var i = 0; i < ART.length; i++) if (ART[i].id === id) return ART[i].svg; return ''; }
  var HATS = {
    hat_beret: { name: '베레모', f: function () { return L('M52 12.5Q53 9 55.5 8.5', INK, 1.8) + O('M30 27C27 17 40 11.5 53 12C67 12.5 74 20.5 70.5 26.8C60 30.5 42 31 30 27z', '#d8344a') + L('M36 20.5Q41 16 48 15.5', '#f07a88', 1.3); } },
    hat_straw: { name: '밀짚모자', f: function () { return O('M35.5 26C34.5 10 65.5 10 64.5 26z', '#f3d27a') + EO(50, 27, 28, 4.8, '#f3d27a') + P('M35.6 21.5Q50 26.5 64.4 21.5L64.5 25.5Q50 30 35.5 25.5z', '#e0413a') + L('M28 28Q50 33 72 28M40 14.5Q50 11.5 60 14.5', '#c99a3a', .7); } },
    hat_bow: { name: '큰 리본', f: function () { return both(O('M50 17C42 7 33 9 34 16.5C34.5 24 43 24 50 18.5z', '#ff5d8f') + L('M46 16.5Q41 14 38 15', '#c93468', .8)) + EO(50, 17.6, 3.3, 3.8, '#ff86ac'); } },
    hat_dino: { name: '공룡 모자', f: function () {
      return rep([[37, 15, -28], [44.5, 11, -10], [55.5, 11, 10], [63, 15, 28]], function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' + O('M-4 3L0 -5L4 3z', '#ffb13d', .9) + '</g>'; }) +
        P('M36 28.5l2 4 2-3.6 2 3.4 2-3.5 2 3.4 2-3.4 2 3.4 2-3.4 2 3.4 2-3.4 2 3.5 2-3.4 2 3.6 2-4z', '#fff', ' stroke="' + INK + '" stroke-width=".5"') +
        O('M29.5 39C25.5 21 37 12 50 12C63 12 74.5 21 70.5 39C67 29 59 28.5 50 28.5C41 28.5 33 29 29.5 39z', '#5fbf6a') + both(CO(41, 20, 3, '#fff') + C(41.3, 20.3, 1.5, INK)); } },
    hat_space: { name: '우주 헬멧', f: function () { return C(50, 37, 28, '#cfeaff', ' opacity=".12"') + C(50, 37, 28, 'none', ' stroke="' + INK + '" stroke-width="4.2"') + C(50, 37, 28, 'none', ' stroke="#f4f6fb" stroke-width="2.4"') + L('M29 26Q34 16.5 43 13.5', '#fff', 2.2) + LO('M74 18L79 10', '#f4f6fb', 1.3) + CO(79.5, 9, 2.2, '#e0413a'); } },
    hat_tiara: { name: '은빛 티아라', f: function () { return O('M34.5 24.5Q36 20 38.5 17L42.5 19.5L45.5 11.5L50 6L54.5 11.5L57.5 19.5L61.5 17Q64 20 65.5 24.5Q50 18.5 34.5 24.5z', '#e3e8f2') + L('M37.5 21.8Q50 16.8 62.5 21.8', '#fff', 1.1) + O('M50 10.5L52.7 14.2L50 18L47.3 14.2z', '#4a9be6', .8) + CO(38.5, 16.5, 1.5, '#cfe9fb') + CO(61.5, 16.5, 1.5, '#cfe9fb') + CO(50, 5.8, 1.6, '#fff'); } }
  };
  function acc(id) {
    if (id === 'acc_phone') return LO('M31.5 41C29 13 71 13 68.5 41', '#4a4a55', 2.8) + both(O('M33.5 38.5C29 37.5 27.8 41 28 44.5C28.2 48 30 50.5 33.8 49.5z', '#ff7a3a'));
    var g = artOf(id), ol = id === 'acc_star' || id === 'acc_nose';
    return '<g transform="translate(13.6 2.6) scale(1.138)">' + (ol ? outlined(g, 2) : g) + '</g>';
  }
  function hat(id) { return HATS[id] ? HATS[id].f() : '<g transform="translate(13.5 ' + (id === 'hat_bunny' || id === 'hat_party' ? 4 : 1.6) + ') scale(1.14)">' + outlined(artOf(id), 1.14) + '</g>'; }

  /* ---------- 목록 · 값 ---------- */
  var SLOTS = [['hair', '헤어스타일'], ['hat', '모자'], ['acc', '얼굴 소품'], ['hand', '손 소품'], ['top', '옷'], ['bot', '바지 · 치마'], ['shoe', '신발'], ['bg', '배경']], ITEMS = [], IT = {};
  function add(slot, map) { for (var k in map) if (!map[k].hidden) ITEMS.push({ id: k, slot: slot, name: map[k].name }); }
  function addOld(slot) { ART.forEach(function (i) { if (i.slot === slot) ITEMS.push({ id: i.id, slot: slot, name: i.name }); }); }
  add('hair', HAIRS); addOld('hat'); add('hat', HATS); addOld('acc'); add('hand', HANDS); add('top', TOPS); add('bot', BOTS); add('shoe', SHOES); add('bg', BGS);
  ITEMS.forEach(function (i) { IT[i.id] = i; });
  /* 고르기 칸이 따로 없는 값: 머리색 hc · 피부색 skin · 처음 옷 주인 fit */
  (function (k) { for (k in HCS) IT[k] = { id: k, slot: 'hc', name: HCS[k][1] }; for (k in SKS) IT[k] = { id: k, slot: 'skin', name: SKS[k][1] }; for (k in PEOPLE) IT['o' + k] = { id: 'o' + k, slot: 'fit', name: '' }; })();
  function codeOf(map, key) { for (var k in map) if (map[k][0] === key) return k; }
  function parse(v) {
    var p = String(v || 'k1').split('+'), o = { base: OLD[p[0]] || (PEOPLE[p[0]] ? p[0] : 'k1'), wear: {} };
    p.slice(1).forEach(function (id) { if (IT[id]) o.wear[IT[id].slot] = id; });
    return o;
  }
  function compose(base, wear) {
    var x = [wear.hc, wear.skin, wear.top && wear.bot && wear.shoe ? '' : wear.fit];
    var v = [base].concat(SLOTS.map(function (s) { return wear[s[0]]; }), x).filter(Boolean).join('+');
    return v.length > 100 ? v.replace(/^grandpa/, 'gp').replace(/^grandma/, 'gm') : v;
  }
  /* 지금 보이는 머리 모양 · 머리색 · 피부색(따로 안 골랐으면 그 캐릭터의 처음 것) */
  function look(v) {
    var a = parse(v), p = PEOPLE[a.base], w = a.wear;
    return { hair: w.hair || p.style, hc: w.hc || codeOf(HCS, p.hc), skin: w.skin || codeOf(SKS, p.sk) };
  }
  /* 캐릭터 바꾸기: 얼굴만 바꾸고 머리 · 색 · 피부 · 옷은 지금 보이는 그대로 */
  function swap(v, base) {
    var a = parse(v), w = a.wear, l = look(v), d;
    if (!PEOPLE[base] || base === a.base) return compose(a.base, w);
    d = look(base); w.fit = w.fit || 'o' + a.base;
    ['hair', 'hc', 'skin'].forEach(function (k) { if (l[k] === d[k]) delete w[k]; else w[k] = l[k]; });
    if (w.fit === 'o' + base) delete w.fit;
    return compose(base, w);
  }
  /* 그릴 사람: 얼굴은 캐릭터, 머리색 · 피부색은 고른 것, 처음 옷은 fit */
  function person(a) {
    var p = PEOPLE[a.base], w = a.wear, f = w.fit ? PEOPLE[w.fit.slice(1)] : p, sk = SKIN[w.skin ? SKS[w.skin][0] : p.sk], hc = HAIR[w.hc ? HCS[w.hc][0] : p.hc], jean = f !== p && !p.girl && /skirt|pleat/.test(f.bot);
    return { skin: sk[0], shade: sk[1], hair: hc[0], hi: hc[1], style: p.style, face: p.face, girl: p.girl, adult: p.adult, acc: p.acc, bg: p.bg,
      shirt: f.shirt, bot: jean ? 'bot_jean' : f.bot, botc: jean ? BOTS.bot_jean.c : f.botc, shoec: f.shoec };
  }

  function headWrap(s, adult) { return T(50, 56, '<g class="pgf-head"><g transform="scale(' + (adult ? .88 : 1) + ')">' + T(-50, -56, s) + '</g></g>'); }
  function lean(s) { return '<g class="pgf-up">' + joint(50, 88, 'pgf-lean', s) + '</g>'; }
  function draw(v, o) {
    var size = o.size || 'full', full = size === 'full', small = size === 'small' || size === 'face', a = parse(v), h = person(a), w = a.wear, t = w.top && TOPS[w.top], st = HAIRS[w.hair || h.style];
    /* 옷을 고르면 어울리는 바지 · 신발이 함께 바뀌고, 바지 · 신발을 따로 고르면 그것이 먼저 */
    var bot = w.bot || (t && t.bot) || h.bot, shoe = w.shoe || (t && t.shoe) || 'sh_sneaker';
    if (!w.bot && !h.girl && /tutu|pleat/.test(bot)) bot = 'bot_jean';       /* 남자아이의 세트는 치마 대신 청바지 */
    var botc = bot === 'bot_dress' ? t.shirt : !w.bot && !(t && t.bot) ? h.botc : BOTS[bot].c, shoec = !w.shoe && shoe === 'sh_sneaker' ? h.shoec : SHOES[shoe].c;
    if (shoe === 'sh_flower' && !h.girl) shoec = '#6f9fd8';
    var shirt = (t && ((!h.girl && t.boy) || t.shirt)) || h.shirt, sleeve = (t && t.sleeve) || shirt, cut = t && t.short && (bot === 'bot_dress' || bot === 'bot_gown' || (bot === 'bot_hanbok' && h.girl));
    var press = w.hat && !EARS_OK[w.hat], ac = w.acc || h.acc, th, s;
    W = small ? 1.5 : 1;
    th = full ? thinkArms(sleeve, h, t) : null;
    s = '<svg class="pg-av ' + (o.cls || '') + ' pgf-' + size + ' do-' + (full ? (o.act || 'idle') : 'still') + '" viewBox="' + (o.box || (size === 'face' ? '16 4 68 68' : '0 0 100 150')) + '" aria-hidden="true">' + (/\bclear\b/.test(o.cls || '') ? '' : bgSvg(w.bg, h.bg, small || size === 'thumb'));
    if (size !== 'face') s += '<ellipse class="pgf-shade" cx="50" cy="140.5" rx="22" ry="3.2" fill="#000" opacity=".16"/>';
    s += '<g class="pgf-fig">' + (h.adult && size !== 'face' ? '<g transform="translate(50 140) scale(1.08) translate(-50 -140)">' : '<g>') + lean(((t && t.back && t.back()) || '') + headWrap(st.back && !(press && st.hide) ? st.back(h, press) : '', h.adult)) + (size === 'face' ? '' : legs(h, bot, botc, shoe, shoec)) +
      lean(O('M46 53V59Q50 63.5 54 59V53z', h.skin, .8) + P('M46.4 55h7.2v2.5q-3.6 1.5-7.2 0z', h.shade) +
        O(cut ? TORSO_SHORT : TORSO, shirt) + (cut ? '' : P('M61.6 70C62.2 76 63.3 81 64.7 85L60.5 86.5Q61.8 79 61.6 70z', '#000', ' opacity=".1"')) + ((t && t.over) || TEE) +
        (th ? '<g class="pgf-tk">' + th.a + '</g>' : '') + '<g class="pgf-nm">' + arm('L', sleeve, h, t, w.hand) + '</g>' +
        headWrap(faceSvg(h, small) + hairFront(h, st, w.hat, small) + (ac ? acc(ac) : '') + (w.hat ? hat(w.hat) : ''), h.adult) +
        '<g class="pgf-nm">' + arm('R', sleeve, h, t) + '</g>' + (th ? '<g class="pgf-tk">' + th.b + '</g>' : '')) + '</g></g>';
    if (full) {
      s += '<g transform="scale(1.316)"><g class="pgf-spark">' + star(8, 12, 3.6, '#ffd84a') + star(68, 10, 4.2, '#ffd84a') + star(7, 62, 2.6, '#ff8fb0') + star(69, 60, 2.8, '#6fb4f0') + '</g>' +
        '<g class="pgf-q">' + C(57, 21, 1.4, '#fff') + C(60.5, 17, 2, '#fff') + C(66.5, 10, 7, '#fff', ' stroke="#b9a37a" stroke-width=".8"') + '<text x="66.5" y="13.8" text-anchor="middle" font-size="10.5" font-weight="700" font-family="Jua,Malgun Gothic,sans-serif" fill="#a8322d">?</text></g></g>';
    }
    return s + '</svg>';
  }
  /* 고르기 칸의 작은 그림: 그 물건이 잘 보이는 곳만 크게 */
  var BOX = { hair: '16 4 68 68', hat: '16 2 68 68', acc: '28 22 44 44', hand: '4 56 52 52', top: '24 50 52 52', bot: '22 78 56 56', shoe: '29 105 42 42' };
  /* v = 지금 캐릭터 값(또는 캐릭터 id): 얼굴 · 머리 · 색 · 피부는 지금 것 그대로 두고 그 물건만 입혀 보여 줌 */
  function itemHtml(id, v) {
    var i = IT[id], a = parse(v), w = { hair: a.wear.hair, hc: a.wear.hc, skin: a.wear.skin, fit: a.wear.fit };
    if (!i) return '';
    if (i.slot === 'bg') return '<svg class="pg-av sq pgf-thumb" viewBox="0 25 100 100" aria-hidden="true">' + bgSvg(id) + '</svg>';
    w[i.slot] = id;
    return draw(compose(a.base, w), { size: 'thumb', cls: 'sq', box: id === 'hd_balloon' ? '-6 36 64 64' : BOX[i.slot] });
  }
  /* 캐릭터 고르기 칸: 지금 모습에서 얼굴만 바꾼 그림(모자 · 얼굴 소품은 얼굴을 가려서 뺌) */
  function faceHtml(v, base) { var a = parse(swap(v, base)); delete a.wear.hat; delete a.wear.acc; return html(compose(a.base, a.wear), 'face'); }
  function swatches(map, slot, hide) { var o = [], k; for (k in map) if (k !== hide) o.push({ id: k, slot: slot, name: map[k][1], color: (slot === 'hc' ? HAIR : SKIN)[map[k][0]][0], hi: (slot === 'hc' ? HAIR : SKIN)[map[k][0]][1] }); return o; }
  function phone() { return window.matchMedia && matchMedia('(max-width:600px) and (orientation:portrait),(max-height:500px) and (orientation:landscape)').matches; }
  /* cls 에 'clear' 를 더하면 배경 없이 캐릭터만(놀이 · 공부 화면과 위 막대, 2026-12-12). 고른 배경은 값에 그대로 남음 */
  function html(v, cls) {
    cls = cls || '';
    if (cls === 'clear') return draw(v, { cls: cls });
    if (/\bmini\b/.test(cls)) return phone() ? draw(v, { size: 'face', cls: cls + ' sq' }) : draw(v, { size: 'small', cls: cls });
    if (cls === 'face') return draw(v, { size: 'face', cls: 'sq' });
    return draw(v, { size: cls === 'small' || cls === 'still' ? cls : 'full' });
  }
  /* 이미 그려진 전신의 동작 바꾸기: idle 평소 · wave 인사 · happy 기쁨 · think 생각 (ms 뒤 평소로) */
  function act(svg, name, ms) {
    if (!svg) return;
    function set(n) { svg.setAttribute('class', svg.getAttribute('class').replace(/\bdo-\w+/, 'do-' + n)); }
    set(name); clearTimeout(svg._t);
    if (ms) svg._t = setTimeout(function () { set('idle'); }, ms);
  }
  return {
    list: LIST, GROUPS: [['boy', '남자아이'], ['girl', '여자아이'], ['adult', '어른']], SLOTS: SLOTS, ITEMS: ITEMS,
    GIFTS: ITEMS.filter(function (i) { return i.slot !== 'hair'; }),      /* 선물 상자에서 나오는 것 — 머리 모양은 처음부터 모두 고를 수 있음 */
    free: function (id) { return !!IT[id] && /^(hair|hc|skin)$/.test(IT[id].slot); },
    item: function (id) { return IT[id] || null; },
    COLORS: swatches(HCS, 'hc', 'hz'), SKINS: swatches(SKS, 'skin'), look: look, swap: swap, faceHtml: faceHtml,
    parse: parse, compose: compose, html: html, itemHtml: itemHtml, act: act, phone: phone
  };
})();
