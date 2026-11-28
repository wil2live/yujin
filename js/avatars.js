/* 캐릭터 그림 (2026-11-28 새로 — 초등 남자아이 5 · 여자아이 5 · 어른 남자 1 · 여자 1) + 꾸미기(배경 · 옷 · 소품 · 모자).
   캐릭터 값은 글자 하나로 다닙니다: '기본 캐릭터+입은 것+…' (예 'g2+hat_crown+bg_sky'). 놀이들은 이 값을 그대로 html() 에 넘깁니다.
   예전 6종(dad · mom · boy · girl · grandpa · grandma)도 그대로 그려집니다(고르기 목록에는 안 나옴). */
window.PG_AVATARS = (function () {
  var INK = '#2a241c';
  function face(skin) {
    return '<circle cx="14" cy="35" r="3.5" fill="' + skin + '"/><circle cx="50" cy="35" r="3.5" fill="' + skin + '"/>' +
      '<circle cx="32" cy="34" r="18" fill="' + skin + '"/>' +
      '<circle cx="25.5" cy="34" r="2.2" fill="' + INK + '"/><circle cx="38.5" cy="34" r="2.2" fill="' + INK + '"/>' +
      '<circle cx="21" cy="40" r="3" fill="#f2a0a0" opacity=".55"/><circle cx="43" cy="40" r="3" fill="#f2a0a0" opacity=".55"/>' +
      '<path d="M26.5 41.5q5.5 5 11 0" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>';
  }
  var BODY = 'M9 64q0-13 23-13t23 13z';
  function body(shirt) { return '<path d="' + BODY + '" fill="' + shirt + '"/>'; }
  function glasses(c) {
    return '<g fill="none" stroke="' + c + '" stroke-width="1.6"><circle cx="25.5" cy="34" r="5"/><circle cx="38.5" cy="34" r="5"/><path d="M30.5 34h3"/></g>';
  }
  function p(d, c) { return '<path d="' + d + '" fill="' + c + '"/>'; }
  var BANGS = 'M14 31q1-17 18-17t18 17q-7-8-18-8t-18 8z';

  /* 새 캐릭터 12종: bg 배경색, skin 살색, shirt 옷색, back 머리 뒤(몸보다 먼저), hair 앞머리(얼굴 위), extra 덧그림 */
  var BASES = [
    { id: 'k1', group: 'boy', label: '삐죽머리', bg: '#d7ecd2', skin: '#f6d3b3', shirt: '#2f6b4f', back: '',
      hair: p('M14 31q1-17 18-17t18 17l-4.5-5-3.5 3.5-4.5-4.5-4 4.5-4.5-4.5-3.5 3.5z', '#2a1d14') },
    { id: 'k2', group: 'boy', label: '동글머리', bg: '#fde3c8', skin: '#f1c9a5', shirt: '#d9572b', back: '',
      hair: p('M13.5 33q0-19 18.5-19t18.5 19h-4.5q-1.5-7-5-8h-18q-3.5 1-5 8z', '#5a3a22') },
    { id: 'k3', group: 'boy', label: '가르마', bg: '#d6e6f7', skin: '#f8d8bc', shirt: '#3a6fb5', back: '',
      hair: p('M14 32q-1-18 18-18t18 18q-3-9-11-10q-9 7-25 10z', '#1d1a17') },
    { id: 'k4', group: 'boy', label: '곱슬머리', bg: '#ece0f6', skin: '#e8b48f', shirt: '#8a4fb8', back: '',
      hair: '<g fill="#3a2414"><circle cx="17" cy="25" r="5"/><circle cx="22.5" cy="18.5" r="5.5"/><circle cx="30" cy="15.5" r="5.5"/><circle cx="38" cy="16" r="5.5"/><circle cx="44.5" cy="20" r="5"/><circle cx="47.5" cy="27" r="4"/><circle cx="16" cy="31" r="3.2"/></g>' },
    { id: 'k5', group: 'boy', label: '짧은머리', bg: '#fbd9d6', skin: '#f4d0b0', shirt: '#d93b3b', back: '',
      hair: p('M14.5 30q1-15 17.5-15t17.5 15q-6-7-17.5-7t-17.5 7z', '#4a3a2e'),
      extra: '<rect x="40" y="38" width="7" height="3.2" rx="1.6" transform="rotate(-25 43.5 39.6)" fill="#f3c98b"/>' },
    { id: 'g1', group: 'girl', label: '양갈래', bg: '#f8e3b5', skin: '#f8d8bc', shirt: '#d9a520',
      back: '<circle cx="11" cy="28" r="6.5" fill="#4a2c18"/><circle cx="53" cy="28" r="6.5" fill="#4a2c18"/>',
      hair: p(BANGS, '#4a2c18') + '<circle cx="15" cy="24" r="2.2" fill="#e05a7a"/><circle cx="49" cy="24" r="2.2" fill="#e05a7a"/>' },
    { id: 'g2', group: 'girl', label: '긴 머리', bg: '#fbdbe6', skin: '#f6d3b3', shirt: '#e05a7a',
      back: p('M11 38q0-24 21-24t21 24v20h-9v-16h-24v16h-9z', '#2a1d14'),
      hair: p('M14 32q0-18 18-18t18 18q-8-9-18-9t-18 9z', '#2a1d14') },
    { id: 'g3', group: 'girl', label: '단발', bg: '#d3f0ea', skin: '#f1c9a5', shirt: '#2f9e8f',
      back: p('M12 40q0-26 20-26t20 26v8h-7v-8h-26v8h-7z', '#5a3a22'),
      hair: p('M14 31q2-17 18-17t18 17q-9-11-18-7-7 3-18 7z', '#5a3a22') +
        '<rect x="40" y="20" width="7" height="2.6" rx="1.3" fill="#ffd84a" transform="rotate(20 43.5 21.3)"/>' },
    { id: 'g4', group: 'girl', label: '포니테일', bg: '#dbe5fb', skin: '#e8b48f', shirt: '#4f7fd9',
      back: p('M46 20q14 2 10 22q-2 6-6 6q3-12-6-22z', '#3a2414'),
      hair: p(BANGS, '#3a2414') + '<circle cx="47" cy="21" r="2.4" fill="#ff8fb0"/>' },
    { id: 'g5', group: 'girl', label: '똥머리', bg: '#e3f3d3', skin: '#f4d0b0', shirt: '#7cbf4a',
      back: '<circle cx="32" cy="12" r="7.5" fill="#2a1d14"/>',
      hair: p(BANGS, '#2a1d14') + '<path d="M26 8.5l-4-2.5v5zM38 8.5l4-2.5v5z" fill="#e05a7a"/><circle cx="32" cy="8.5" r="1.8" fill="#e05a7a"/>' },
    { id: 'm1', group: 'adult', label: '어른 남자', bg: '#cfe3f2', skin: '#f1c9a5', shirt: '#2d4a7a', back: '',
      hair: p('M13.5 32q0-19 18.5-19t18.5 19q-3-9-18.5-9t-18.5 9z', '#3b2a20') + glasses('#3b2a20') },
    { id: 'f1', group: 'adult', label: '어른 여자', bg: '#f6d6dc', skin: '#f4d0b0', shirt: '#a8322d',
      back: p('M11 38q0-24 21-24t21 24v20h-9v-16h-24v16h-9z', '#5a3a22'),
      hair: p('M14 32q2-17 18-17t18 17q-9-11-18-7-7 3-18 7z', '#5a3a22') }
  ];
  /* 예전 6종 — 이미 만든 식구 기록을 그대로 그리기 위해 남김 */
  var LEGACY = [
    { id: 'dad', label: '아빠', bg: '#cfe3f2', svg: body('#2d4a7a') + face('#f1c9a5') +
        '<path d="M13.5 32q0-19 18.5-19t18.5 19q-3-9-18.5-9t-18.5 9z" fill="#3b2a20"/>' + glasses('#3b2a20') },
    { id: 'mom', label: '엄마', bg: '#f6d6dc', svg: '<path d="M11 38q0-24 21-24t21 24v20h-9v-16h-24v16h-9z" fill="#5a3a22"/>' + body('#a8322d') + face('#f4d0b0') +
        '<path d="M14 32q2-17 18-17t18 17q-9-11-18-7-7 3-18 7z" fill="#5a3a22"/>' },
    { id: 'boy', label: '남자아이', bg: '#d7ecd2', svg: body('#2f6b4f') + face('#f6d3b3') +
        '<path d="M14 31q1-17 18-17t18 17l-4.5-5-3.5 3.5-4.5-4.5-4 4.5-4.5-4.5-3.5 3.5z" fill="#2a1d14"/>' },
    { id: 'girl', label: '여자아이', bg: '#f8e3b5', svg: '<circle cx="11" cy="28" r="6.5" fill="#4a2c18"/><circle cx="53" cy="28" r="6.5" fill="#4a2c18"/>' +
        '<circle cx="15" cy="24" r="2.2" fill="#e05a7a"/><circle cx="49" cy="24" r="2.2" fill="#e05a7a"/>' + body('#d9a520') + face('#f8d8bc') +
        '<path d="M14 31q1-17 18-17t18 17q-7-8-18-8t-18 8z" fill="#4a2c18"/>' },
    { id: 'grandpa', label: '할아버지', bg: '#e6e0d3', svg: body('#6b5a40') + face('#efc8a4') +
        '<path d="M14 36q-1-9 4-13M50 36q1-9-4-13" fill="none" stroke="#cfc9bd" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M26 39.5q6-3 12 0" fill="none" stroke="#cfc9bd" stroke-width="2.6" stroke-linecap="round"/>' + glasses('#6b5a40') },
    { id: 'grandma', label: '할머니', bg: '#e7dcef', svg: '<circle cx="32" cy="14" r="7" fill="#d6d1c7"/>' + body('#6a4c8c') + face('#f2cdb0') +
        '<path d="M14 33q1-17 18-17t18 17q-6-9-18-9t-18 9z" fill="#d6d1c7"/>' }
  ];

  /* ---------- 꾸미기 아이템 (슬롯마다 8개, 모두 32개) ---------- */
  var SLOTS = [['hat', '모자'], ['acc', '소품'], ['top', '옷'], ['bg', '배경']];
  function heart(x, y, s, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 3C-3-1-7 1-5 4L0 8L5 4C7 1 3-1 0 3Z" fill="' + c + '"/>'; }
  function star(x, y, r, c) {
    var pts = [], i, a;
    for (i = 0; i < 10; i++) { a = Math.PI / 5 * i - Math.PI / 2; pts.push((x + Math.cos(a) * (i % 2 ? r * .45 : r)).toFixed(1) + ',' + (y + Math.sin(a) * (i % 2 ? r * .45 : r)).toFixed(1)); }
    return '<polygon points="' + pts.join(' ') + '" fill="' + c + '"/>';
  }
  var ITEMS = [
    /* 모자 */
    { id: 'hat_cap', slot: 'hat', name: '야구 모자', svg: '<path d="M14 25q1-12 18-12t18 12z" fill="#2f6fd6"/><path d="M32 25h22q-1 4-8 4h-14z" fill="#1f4fa0"/><circle cx="32" cy="13.5" r="2" fill="#1f4fa0"/>' },
    { id: 'hat_crown', slot: 'hat', name: '왕관', svg: '<path d="M18 22l2-13 6 7 6-9 6 9 6-7 2 13z" fill="#f2c51f" stroke="#b58a00" stroke-width="1.2" stroke-linejoin="round"/><circle cx="32" cy="17" r="2" fill="#e0413a"/><circle cx="24" cy="18.5" r="1.4" fill="#3a8be0"/><circle cx="40" cy="18.5" r="1.4" fill="#3a8be0"/>' },
    { id: 'hat_party', slot: 'hat', name: '고깔모자', svg: '<path d="M24 20l8-18 8 18z" fill="#ff7aa8"/><path d="M26.5 14.5l11 0M28.5 9.5h7" stroke="#fff" stroke-width="2"/><circle cx="32" cy="2.5" r="2.6" fill="#ffd84a"/>' },
    { id: 'hat_beanie', slot: 'hat', name: '털모자', svg: '<path d="M14.5 24q0-14 17.5-14t17.5 14z" fill="#e0533f"/><rect x="13.5" y="21.5" width="37" height="5.5" rx="2.7" fill="#f6efe2"/><circle cx="32" cy="9" r="3.6" fill="#f6efe2"/>' },
    { id: 'hat_bunny', slot: 'hat', name: '토끼 귀', svg: '<g stroke="#e8dcd0" stroke-width="1"><ellipse cx="23" cy="8" rx="4.2" ry="10" transform="rotate(-12 23 8)" fill="#fff"/><ellipse cx="41" cy="8" rx="4.2" ry="10" transform="rotate(12 41 8)" fill="#fff"/></g><ellipse cx="23" cy="8.5" rx="2" ry="7" transform="rotate(-12 23 8.5)" fill="#f7b6c8"/><ellipse cx="41" cy="8.5" rx="2" ry="7" transform="rotate(12 41 8.5)" fill="#f7b6c8"/><path d="M16 19q16-8 32 0" fill="none" stroke="#f7b6c8" stroke-width="2.4"/>' },
    { id: 'hat_cat', slot: 'hat', name: '고양이 귀', svg: '<path d="M15 21l2-13 9 7zM49 21l-2-13-9 7z" fill="#3b3b3b"/><path d="M17.5 17l1-5.5 4 3zM46.5 17l-1-5.5-4 3z" fill="#f7b6c8"/><path d="M15 21q17-9 34 0" fill="none" stroke="#3b3b3b" stroke-width="2.4"/>' },
    { id: 'hat_flower', slot: 'hat', name: '꽃 머리띠', svg: '<path d="M14 24q18-12 36 0" fill="none" stroke="#7cbf4a" stroke-width="2.6"/>' +
        '<g><circle cx="20" cy="18" r="3" fill="#ff8fb0"/><circle cx="32" cy="13.5" r="3.4" fill="#ffd84a"/><circle cx="44" cy="18" r="3" fill="#b48cf0"/></g><g fill="#fff8"><circle cx="20" cy="18" r="1.1"/><circle cx="32" cy="13.5" r="1.2"/><circle cx="44" cy="18" r="1.1"/></g>' },
    { id: 'hat_wizard', slot: 'hat', name: '마법사 모자', svg: '<path d="M20 21q8-6 9-20q6 9 15 20z" fill="#4b3aa6"/><ellipse cx="32" cy="21" rx="17" ry="3.4" fill="#3a2c86"/>' + star(31, 12, 3, '#ffd84a') },
    /* 소품(얼굴) */
    { id: 'acc_glass', slot: 'acc', name: '동그란 안경', svg: glasses('#c0392b') },
    { id: 'acc_sun', slot: 'acc', name: '선글라스', svg: '<path d="M19 31h11v3.5q0 4.5-5.5 4.5t-5.5-4.5zM34 31h11v3.5q0 4.5-5.5 4.5t-5.5-4.5z" fill="#222"/><path d="M30 32h4" stroke="#222" stroke-width="1.6"/><path d="M21 32.5h3" stroke="#fff" stroke-width="1" opacity=".7"/>' },
    { id: 'acc_heart', slot: 'acc', name: '하트 볼', svg: heart(21, 37.5, .55, '#ff5d8f') + heart(43, 37.5, .55, '#ff5d8f') },
    { id: 'acc_star', slot: 'acc', name: '별 스티커', svg: star(42, 41, 3.4, '#ffc21f') },
    { id: 'acc_mous', slot: 'acc', name: '콧수염', svg: '<path d="M32 39.5q-3-2.5-7-1q-3 1.5-4 4q4-1 6-.5q3 .5 5-1q2 1.5 5 1q2-.5 6 .5q-1-2.5-4-4q-4-1.5-7 1z" fill="#3b2a20"/>' },
    { id: 'acc_nose', slot: 'acc', name: '빨간 코', svg: '<circle cx="32" cy="38" r="3.2" fill="#e0413a"/><circle cx="31" cy="37" r="1" fill="#fff" opacity=".7"/>' },
    { id: 'acc_patch', slot: 'acc', name: '해적 안대', svg: '<path d="M14 27l36 3" stroke="#222" stroke-width="1.4"/><ellipse cx="38.5" cy="34" rx="5" ry="4.4" fill="#222"/>' },
    { id: 'acc_phone', slot: 'acc', name: '헤드폰', svg: '<path d="M13 33q0-20 19-20t19 20" fill="none" stroke="#444" stroke-width="3"/><rect x="9" y="29" width="7" height="11" rx="3" fill="#ff7a3a"/><rect x="48" y="29" width="7" height="11" rx="3" fill="#ff7a3a"/>' },
    /* 옷(몸 위) */
    { id: 'top_stripe', slot: 'top', name: '줄무늬 옷', svg: '<path d="M13 57h38M10.5 61h43" stroke="#fff" stroke-width="2" opacity=".85"/>' },
    { id: 'top_star', slot: 'top', name: '별 티셔츠', svg: star(32, 58.5, 4.5, '#ffd84a') },
    { id: 'top_heart', slot: 'top', name: '하트 티셔츠', svg: heart(32, 55, .7, '#ff6f9a') },
    { id: 'top_tie', slot: 'top', name: '넥타이', svg: '<path d="M32 52l-2.5 2 1.2 1.5-1.7 7.5 3 2 3-2-1.7-7.5 1.2-1.5z" fill="#c0392b"/><path d="M26 51.5l6 3 6-3" fill="none" stroke="#fff" stroke-width="1.6"/>' },
    { id: 'top_bow', slot: 'top', name: '나비넥타이', svg: '<path d="M32 54l-6-3.5v7zM32 54l6-3.5v7z" fill="#e0413a"/><circle cx="32" cy="54" r="1.8" fill="#a8261f"/>' },
    { id: 'top_hanbok', slot: 'top', name: '한복 깃', svg: '<path d="M24 52l8 9 8-9" fill="none" stroke="#fffaf0" stroke-width="3.2" stroke-linejoin="round"/><path d="M32 61l7 3" stroke="#e05a7a" stroke-width="2.4" stroke-linecap="round"/>' },
    { id: 'top_cape', slot: 'top', name: '영웅 망토', svg: '<path d="M9.5 64q-1-11 11-13.5l-2 13.5zM54.5 64q1-11-11-13.5l2 13.5z" fill="#c62f3a"/><circle cx="25" cy="53" r="1.8" fill="#ffd84a"/><circle cx="39" cy="53" r="1.8" fill="#ffd84a"/>' },
    { id: 'top_medal', slot: 'top', name: '금메달', svg: '<path d="M27 51l5 7 5-7" fill="none" stroke="#3a6fd6" stroke-width="2.6"/><circle cx="32" cy="59" r="3.6" fill="#f2c51f" stroke="#b58a00" stroke-width="1"/>' },
    /* 배경(동그라미 안) */
    { id: 'bg_sky', slot: 'bg', name: '파란 하늘', fill: '#bfe3ff', svg: '<ellipse cx="14" cy="16" rx="7" ry="3.4" fill="#fff"/><ellipse cx="52" cy="22" rx="6" ry="3" fill="#fff"/>' },
    { id: 'bg_grass', slot: 'bg', name: '풀밭', fill: '#e4f6d2', svg: '<path d="M0 46q16-6 32-2t32 2v18h-64z" fill="#9fd67a"/>' },
    { id: 'bg_night', slot: 'bg', name: '밤하늘', fill: '#2b3a67', svg: star(12, 14, 2.4, '#ffd84a') + star(52, 12, 2, '#ffd84a') + star(55, 30, 1.6, '#fff') + star(8, 32, 1.6, '#fff') },
    { id: 'bg_heart', slot: 'bg', name: '하트 가득', fill: '#ffe0ec', svg: heart(10, 14, .6, '#ff9dbb') + heart(53, 16, .6, '#ff9dbb') + heart(6, 40, .45, '#ff9dbb') + heart(57, 42, .45, '#ff9dbb') },
    { id: 'bg_sea', slot: 'bg', name: '바다', fill: '#c4f0f2', svg: '<path d="M0 48q8-4 16 0t16 0 16 0 16 0v16h-64z" fill="#5cc3d6"/><circle cx="54" cy="14" r="5" fill="#ffd84a"/>' },
    { id: 'bg_rainbow', slot: 'bg', name: '무지개', fill: '#fff6dc', svg: '<g fill="none" stroke-width="3"><path d="M2 40a30 30 0 0 1 60 0" stroke="#ff7a7a"/><path d="M5 40a27 27 0 0 1 54 0" stroke="#ffc24a"/><path d="M8 40a24 24 0 0 1 48 0" stroke="#8fd35b"/><path d="M11 40a21 21 0 0 1 42 0" stroke="#6fb4f0"/></g>' },
    { id: 'bg_dot', slot: 'bg', name: '물방울 무늬', fill: '#fff1b8', svg: '<g fill="#ffcf4a"><circle cx="10" cy="14" r="3"/><circle cx="54" cy="12" r="3"/><circle cx="6" cy="36" r="2.4"/><circle cx="58" cy="34" r="2.4"/><circle cx="20" cy="6" r="2"/><circle cx="44" cy="5" r="2"/></g>' },
    { id: 'bg_gold', slot: 'bg', name: '반짝 황금빛', fill: '#ffe27a', svg: '<g stroke="#fff6c4" stroke-width="3" opacity=".8"><path d="M32 32L2 10M32 32L62 10M32 32L0 34M32 32L64 34M32 32L14 0M32 32L50 0"/></g>' + star(10, 22, 2.4, '#fff') + star(54, 22, 2.4, '#fff') }
  ];
  var IT = {}, i;
  for (i = 0; i < ITEMS.length; i++) IT[ITEMS[i].id] = ITEMS[i];

  function findBase(id) {
    for (var j = 0; j < BASES.length; j++) if (BASES[j].id === id) return BASES[j];
    for (j = 0; j < LEGACY.length; j++) if (LEGACY[j].id === id) return LEGACY[j];
    return BASES[0];
  }
  /* 'g2+hat_crown+bg_sky' → { base: 'g2', wear: { hat: 'hat_crown', bg: 'bg_sky' } } */
  function parse(v) {
    var parts = String(v || 'k1').split('+'), out = { base: parts[0] || 'k1', wear: {} };
    for (var j = 1; j < parts.length; j++) { var it = IT[parts[j]]; if (it) out.wear[it.slot] = it.id; }
    return out;
  }
  function compose(base, wear) {
    var s = base || 'k1';
    for (var j = 0; j < SLOTS.length; j++) { var w = wear && wear[SLOTS[j][0]]; if (w && IT[w]) s += '+' + w; }
    return s;
  }
  function html(v, cls) {
    var a = parse(v), b = findBase(a.base), w = a.wear, bg = w.bg && IT[w.bg], h = '<svg class="pg-av ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true">';
    h += '<circle cx="32" cy="32" r="32" fill="' + (bg ? bg.fill : b.bg) + '"/>';
    /* 동그라미 밖은 css(.pg-av 의 border-radius + overflow) 가 잘라 줌 */
    if (bg) h += bg.svg;
    if (b.svg) {                     /* 예전 그림: 옷 무늬는 얼굴을 덮지 않게 그리지 않음 */
      h += b.svg;
    } else {
      h += b.back + body(b.shirt) + (w.top ? IT[w.top].svg : '') + face(b.skin) + b.hair + (b.extra || '');
    }
    if (w.acc) h += IT[w.acc].svg;
    if (w.hat) h += IT[w.hat].svg;
    return h + '</svg>';
  }
  return {
    list: BASES,           /* 고르기 목록(새 12종) */
    GROUPS: [['boy', '남자아이'], ['girl', '여자아이'], ['adult', '어른']],
    SLOTS: SLOTS,
    ITEMS: ITEMS,
    item: function (id) { return IT[id] || null; },
    find: findBase,
    parse: parse,
    compose: compose,
    html: html,
    /* 꾸미기 아이템 하나만 그린 작은 그림(꾸미기 창 칸) — 배경은 그 배경, 나머지는 기본 얼굴 위에 */
    itemHtml: function (id, base) { var it = IT[id]; if (!it) return ''; var w = {}; w[it.slot] = id; return html(compose(base || 'k1', w)); }
  };
})();
