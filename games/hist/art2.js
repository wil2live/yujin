/* 역사공부 그림 더하기 — 시대 칸 3(첫 나라들)부터 쓰는 작은 그림 · 장면. art.js 의 HistArt 에 붙입니다(A.I 에 더하면 icon() 이 바로 씀). */
(function () {
  var A = window.HistArt, I = A.I, svg = A.svg, at = A.at, part = A.part, txt = A.txt, SKIN = '#f3c9a0';

  var more = {
    bear: '<circle cx="11" cy="11" r="5" fill="#6b4220"/><circle cx="29" cy="11" r="5" fill="#6b4220"/><circle cx="20" cy="21" r="13" fill="#7a4a2a"/><ellipse cx="20" cy="26" rx="6" ry="4.5" fill="#c9a074"/><circle cx="20" cy="24" r="2" fill="#2a1a10"/><circle cx="15" cy="18" r="1.6" fill="#2a1a10"/><circle cx="25" cy="18" r="1.6" fill="#2a1a10"/><path d="M17 29q3 2 6 0" stroke="#2a1a10" fill="none"/>',
    tiger: '<path d="M9 9l4 6M31 9l-4 6" stroke="#e8902a" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="21" r="13" fill="#f0a030"/><path d="M20 8v6M12 12l3 4M28 12l-3 4M7 20h5M28 20h5M8 26l5-1M32 26l-5-1" stroke="#3a2410" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="27" rx="7" ry="5" fill="#fff4e0"/><circle cx="15" cy="19" r="1.8" fill="#2a1a10"/><circle cx="25" cy="19" r="1.8" fill="#2a1a10"/><path d="M18 25h4l-2 2z" fill="#d24a3a"/>',
    garlic: '<path d="M20 4q2 4 0 8" stroke="#8aa85a" stroke-width="2.5" fill="none"/><path d="M20 11q-13 4-12 15q2 10 12 10t12-10q1-11-12-15z" fill="#f6f0e2" stroke="#c9bfa8" stroke-width="1.5"/><path d="M20 12q-5 10 0 24M20 12q5 10 0 24M20 12q-11 8-7 22M20 12q11 8 7 22" stroke="#ddd2b8" stroke-width="1.2" fill="none"/>',
    mugwort: '<path d="M20 38V8" stroke="#5a8a3a" stroke-width="2"/><g fill="#7aaa5a"><path d="M20 30q-12 0-14-8q8-2 14 6z"/><path d="M20 30q12 0 14-8q-8-2-14 6z"/><path d="M20 20q-10-1-11-8q7-1 11 6z"/><path d="M20 20q10-1 11-8q-7-1-11 6z"/><path d="M20 11q-4-5-1-9q4 3 1 9z"/></g>',
    cloud: '<path d="M10 28a7 7 0 0 1 1-14a9 9 0 0 1 17-2a7 7 0 0 1 3 16z" fill="#fffaf0" stroke="#b8c8d8" stroke-width="1.6"/>',
    person: '<circle cx="20" cy="10" r="6" fill="' + SKIN + '"/><path d="M14 8q6-8 12 0" fill="#2a1e14"/><path d="M12 18h16l2 12H10z" fill="#f4f0e4" stroke="#a8946a"/><path d="M14 30h5v7h-5zM21 30h5v7h-5z" fill="#f4f0e4" stroke="#a8946a"/>',
    king: '<path d="M12 7l3 4 5-6 5 6 3-4v6H12z" fill="#e8b83a" stroke="#a8802a"/><circle cx="20" cy="17" r="6" fill="' + SKIN + '"/><path d="M11 25h18l3 13H8z" fill="#b5462a"/><path d="M20 25v13" stroke="#e8b83a" stroke-width="2"/><path d="M17 21q3 2 6 0" stroke="#3b2a1a" fill="none"/>',
    egg: '<ellipse cx="20" cy="22" rx="11" ry="14" fill="#fffaf0" stroke="#d8c8a8" stroke-width="2"/><path d="M13 18q3-3 5 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M28 30l2 4M31 24l4 1M30 15l4-2" stroke="#ffd23f" stroke-width="2" stroke-linecap="round"/>',
    bow: '<path d="M10 4q22 16 0 32" stroke="#8a5a30" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 4v32" stroke="#e8d8b0" stroke-width="1.2"/><path d="M8 20h28" stroke="#6b4220" stroke-width="2"/><path d="M36 20l-6-4v8z" fill="#8a8a86"/><path d="M8 20l4-3M8 20l4 3" stroke="#d24a3a" stroke-width="2"/>',
    horse: '<path d="M6 24q0-8 10-8h10l4-8q3-3 6 0l1 7-3 2-3 6q0 6-4 7H12q-6 0-6-6z" fill="#a8683a"/><path d="M10 30v8M15 30v8M24 30v8M29 28v8" stroke="#7a4a2a" stroke-width="2.6"/><path d="M28 8q-6 2-6 10" stroke="#4a2a18" stroke-width="3" fill="none"/><path d="M6 22q-4 4-2 10" stroke="#4a2a18" stroke-width="3" fill="none"/><circle cx="33" cy="11" r="1.1" fill="#222"/>',
    sotdae: '<path d="M20 38V12" stroke="#8a5a30" stroke-width="3"/><path d="M12 12h16" stroke="#8a5a30" stroke-width="2.5"/><path d="M14 11q4-6 10-4l4-2-2 4q-2 3-8 3z" fill="#fffaf0" stroke="#8a6a4a" stroke-width="1.2"/><circle cx="25" cy="7" r=".9" fill="#222"/><path d="M14 38h12" stroke="#6b4220" stroke-width="2.5"/>',
    ironbar: '<path d="M6 16l6-6h16l6 6-6 4H12z" fill="#6a6f78" stroke="#40444a" stroke-width="1.5"/><path d="M6 24l6-6h16l6 6-6 4H12z" fill="#7a808a" stroke="#40444a" stroke-width="1.5"/><path d="M6 32l6-6h16l6 6-6 4H12z" fill="#8a909a" stroke="#40444a" stroke-width="1.5"/>',
    sickle: '<path d="M10 30q-6-22 18-24q-14 6-12 22z" fill="#8a909a" stroke="#40444a" stroke-width="1.5"/><path d="M14 28l-6 9" stroke="#8a5a30" stroke-width="4" stroke-linecap="round"/>',
    plow: '<path d="M4 12l22 12" stroke="#8a5a30" stroke-width="3.5" stroke-linecap="round"/><path d="M22 20l4 14 8-6-6-6z" fill="#6a6f78" stroke="#40444a"/><path d="M14 18l-2 10" stroke="#8a5a30" stroke-width="3"/><path d="M2 36h36" stroke="#a8743a" stroke-width="2"/>',
    sword2: '<path d="M20 2l3 4v22h-6V6z" fill="#b0b6c0" stroke="#5a606a" stroke-width="1.2"/><path d="M20 4v24" stroke="#7a808a"/><rect x="13" y="28" width="14" height="3" rx="1" fill="#a8802a"/><rect x="18" y="31" width="4" height="7" fill="#6b4220"/>',
    coin: '<path d="M8 6h6l18 22q2 4-2 6l-4 2L8 12z" fill="#8a9a6a" stroke="#5a6a3a" stroke-width="1.5"/><circle cx="31" cy="34" r="3.5" fill="none" stroke="#5a6a3a" stroke-width="2"/><path d="M12 10l14 17" stroke="#5a6a3a" stroke-width=".9"/>',
    stele: '<path d="M10 36V9q0-5 10-5t10 5v27z" fill="#4a4f5a" stroke="#2a2e36" stroke-width="1.5"/><path d="M14 16h12M14 20h12M14 24h12M14 28h12M14 32h12" stroke="#9aa0aa" stroke-width="1.2"/><rect x="13" y="7" width="14" height="6" fill="#6a707c"/><path d="M6 38h28" stroke="#6a6a66" stroke-width="2.5"/>',
    wall: '<path d="M2 36V18h6v-4h6v4h6v-4h6v4h6v-4h6v4h0v18z" fill="#b8a080" stroke="#7a6a50" stroke-width="1.5"/><path d="M2 24h36M2 30h36M10 18v6M22 18v6M16 24v6M28 24v6M10 30v6M22 30v6M34 30v6" stroke="#9a8460" stroke-width="1"/>',
    shell: '<path d="M20 34L5 16q15-14 30 0z" fill="#f2b8a8" stroke="#c9806a" stroke-width="1.5"/><path d="M20 34L10 10M20 34L15 6M20 34V5M20 34l5-28M20 34l10-24" stroke="#c9806a" stroke-width="1"/><rect x="16" y="32" width="8" height="4" rx="2" fill="#c9806a"/>',
    salt: '<path d="M6 32q14-24 28 0z" fill="#f8f8f8" stroke="#c8ccd2" stroke-width="1.5"/><g fill="#e0e4ea"><circle cx="15" cy="27" r="1.4"/><circle cx="21" cy="22" r="1.4"/><circle cx="25" cy="28" r="1.4"/></g><path d="M4 34h32" stroke="#7ec4e8" stroke-width="3"/>',
    oracle: '<ellipse cx="20" cy="21" rx="15" ry="13" fill="#d8b878" stroke="#a8843a" stroke-width="1.6"/><path d="M14 12v18M26 12v18M6 21h28" stroke="#b8985a" stroke-width="1"/><path d="M11 15l3 4-2 3M23 14l2 5 3 1M17 24l2 3 3-1M28 23l-3 4" stroke="#6b2a18" stroke-width="1.6" fill="none"/>',
    seal: '<rect x="6" y="6" width="28" height="28" rx="3" fill="#e8dcc0" stroke="#8a6a4a" stroke-width="1.8"/><path d="M11 24q2-6 8-6h6l3-4 2 2-2 4v8" fill="none" stroke="#6b4220" stroke-width="1.8"/><path d="M14 24v5M20 24v5M28 24v5" stroke="#6b4220" stroke-width="1.8"/><path d="M10 11h4l2 3M20 10v4M24 10h4" stroke="#6b4220" stroke-width="1.4"/>',
    brick: '<g fill="#c0603a" stroke="#8a3a20" stroke-width="1"><rect x="4" y="8" width="15" height="7"/><rect x="21" y="8" width="15" height="7"/><rect x="4" y="17" width="7" height="7"/><rect x="13" y="17" width="15" height="7"/><rect x="30" y="17" width="6" height="7"/><rect x="4" y="26" width="15" height="7"/><rect x="21" y="26" width="15" height="7"/></g>',
    bolt: '<path d="M24 3L8 22h9l-4 15 18-21h-10z" fill="#ffd23f" stroke="#d9a520" stroke-width="1.5" stroke-linejoin="round"/>',
    trident: '<path d="M20 38V10" stroke="#5a7a9a" stroke-width="3"/><path d="M10 6v8q0 4 10 4t10-4V6M20 4v14" stroke="#5a7a9a" stroke-width="2.6" fill="none"/><path d="M8 8l2-4 2 4M18 6l2-4 2 4M28 8l2-4 2 4" fill="#5a7a9a"/>',
    olive: '<path d="M8 30q-6-16 8-24M32 30q6-16-8-24" stroke="#5a8a3a" stroke-width="2" fill="none"/><g fill="#7aaa5a"><ellipse cx="7" cy="22" rx="2.2" ry="4.5" transform="rotate(-20 7 22)"/><ellipse cx="9" cy="14" rx="2.2" ry="4.5" transform="rotate(20 9 14)"/><ellipse cx="14" cy="8" rx="2.2" ry="4.5" transform="rotate(50 14 8)"/><ellipse cx="33" cy="22" rx="2.2" ry="4.5" transform="rotate(20 33 22)"/><ellipse cx="31" cy="14" rx="2.2" ry="4.5" transform="rotate(-20 31 14)"/><ellipse cx="26" cy="8" rx="2.2" ry="4.5" transform="rotate(-50 26 8)"/></g><path d="M14 33q6 4 12 0" stroke="#d24a3a" stroke-width="2.5" fill="none"/>',
    runner: '<circle cx="24" cy="7" r="4.5" fill="' + SKIN + '"/><path d="M22 12l-4 12 6 6-2 8M18 24l-8 4-2 6M21 15l-8 2M23 15l7 5" stroke="' + SKIN + '" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M17 14h8l-2 11h-7z" fill="#fffaf0"/>',
    wolf: '<path d="M6 30q-2-10 6-14l4-10 4 8h6l4-8 3 10q4 4 3 12z" fill="#8a8a92"/><ellipse cx="20" cy="27" rx="6" ry="5" fill="#d8d8de"/><circle cx="15" cy="20" r="1.6" fill="#222"/><circle cx="26" cy="20" r="1.6" fill="#222"/><path d="M18 25h5l-2.5 3z" fill="#222"/>',
    temple: '<path d="M4 14L20 5l16 9z" fill="#f2ecdc" stroke="#a8946a" stroke-width="1.5"/><rect x="5" y="14" width="30" height="3" fill="#e2dccc" stroke="#a8946a"/><g fill="#f6f0e2" stroke="#a8946a"><rect x="7" y="17" width="4" height="16"/><rect x="14" y="17" width="4" height="16"/><rect x="22" y="17" width="4" height="16"/><rect x="29" y="17" width="4" height="16"/></g><rect x="3" y="33" width="34" height="4" fill="#e2dccc" stroke="#a8946a"/>',
    ostracon: '<path d="M6 12l12-6 16 6-4 20-14 4-10-10z" fill="#c9764a" stroke="#8a4a2a" stroke-width="1.5"/><path d="M12 16h4M18 15l3 5M24 15h4M12 23l3 3 3-3M21 23h6M14 29h8" stroke="#3b2a1a" stroke-width="1.4"/>',
    tree: '<rect x="17" y="24" width="6" height="14" fill="#8a5a30"/><circle cx="20" cy="16" r="12" fill="#5a9a4a"/><circle cx="11" cy="20" r="7" fill="#6aaa5a"/><circle cx="29" cy="20" r="7" fill="#6aaa5a"/><path d="M20 9q4 3 0 7q-4-4 0-7z" fill="#a8d88a"/>',
    lotus: '<path d="M20 30q-4-12 0-22q4 10 0 22z" fill="#f2a8c0"/><path d="M20 30q-12-4-14-16q10 4 14 16zM20 30q12-4 14-16q-10 4-14 16z" fill="#f6c0d2"/><path d="M8 32q12 6 24 0" stroke="#5a9a4a" stroke-width="3" fill="none"/>',
    bamboo: '<g fill="#d8c07a" stroke="#a8903a" stroke-width="1"><rect x="5" y="6" width="5" height="28"/><rect x="11" y="6" width="5" height="28"/><rect x="17" y="6" width="5" height="28"/><rect x="23" y="6" width="5" height="28"/><rect x="29" y="6" width="5" height="28"/></g><path d="M4 12h31M4 28h31" stroke="#8a5a30" stroke-width="1.5"/><path d="M7 15v4M13 15v6M19 15v3M25 16v5M31 15v4" stroke="#3b2a1a" stroke-width="1.2"/>',
    soldier: '<circle cx="20" cy="9" r="5.5" fill="#b89878"/><path d="M15 6q5-5 10 0v-2q-5-3-10 0z" fill="#8a7a6a"/><path d="M12 16h16l2 12H10z" fill="#a89070" stroke="#7a6a50"/><path d="M12 19h16M11 23h18" stroke="#8a7458" stroke-width="1.2"/><path d="M14 28h5v9h-5zM21 28h5v9h-5z" fill="#a89070" stroke="#7a6a50"/>',
    question: '<path d="M6 8q0-4 4-4h20q4 0 4 4v16q0 4-4 4H17l-7 6v-6q-4 0-4-4z" fill="#fffaf0" stroke="#8a5a30" stroke-width="1.8"/><path d="M16 12q0-4 4-4t4 4q0 3-4 4v3" stroke="#b5462a" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="20" cy="23" r="1.6" fill="#b5462a"/>',
    road: '<path d="M14 38L18 2h4l4 36z" fill="#c9b48e"/><path d="M20 6v4M20 15v5M20 25v5M20 34v3" stroke="#fffaf0" stroke-width="1.6"/><path d="M2 38h36" stroke="#8ab85a" stroke-width="2"/>',
    vote: '<rect x="8" y="20" width="24" height="16" rx="2" fill="#c9a46a" stroke="#8a5a30" stroke-width="1.5"/><path d="M14 20h12" stroke="#6b4220" stroke-width="2.5"/><path d="M15 4h10v14H15z" fill="#fffaf0" stroke="#8a5a30"/><path d="M17 10l2 3 4-5" stroke="#4f8a3a" stroke-width="2" fill="none"/>',
    family: '<circle cx="12" cy="11" r="5" fill="' + SKIN + '"/><circle cx="28" cy="11" r="5" fill="' + SKIN + '"/><circle cx="20" cy="22" r="4" fill="' + SKIN + '"/><path d="M6 20h12v16H6zM22 20h12v16H22z" fill="#9cc0e0"/><path d="M15 28h10v8H15z" fill="#f5d95a"/>',
    rice2: '<ellipse cx="20" cy="30" rx="15" ry="6" fill="#fffaf0" stroke="#c9b48e"/><path d="M5 30q0 8 15 8t15-8" fill="#8a5a35"/><g fill="#fff" stroke="#e8e0cc"><ellipse cx="15" cy="27" rx="2" ry="1.2"/><ellipse cx="21" cy="26" rx="2" ry="1.2"/><ellipse cx="26" cy="28" rx="2" ry="1.2"/><ellipse cx="18" cy="30" rx="2" ry="1.2"/></g>'
  };
  for (var k in more) I[k] = more[k];

  /* ---------- 우리 땅 지도: mode 'gojoseon' | 'nations' | '' ---------- */
  var LAND = 'M0 0H200V70Q176 78 162 84L150 100L136 120L141 140L148 165L150 190L145 210L130 218L110 222L90 215L78 200L82 185L74 170L80 155L72 140L78 125L70 110L50 100L28 96L0 104Z';
  var NATION = {
    buyeo: { name: '부여', cx: 96, cy: 36, rx: 42, ry: 20, c: '#e8a86a' }, goguryeo: { name: '고구려', cx: 98, cy: 84, rx: 26, ry: 15, c: '#d26a5a' },
    okjeo: { name: '옥저', cx: 148, cy: 100, rx: 12, ry: 17, c: '#7ab0d8' }, dongye: { name: '동예', cx: 136, cy: 136, rx: 9, ry: 15, c: '#9ac87a' },
    mahan: { name: '마한', cx: 96, cy: 176, rx: 16, ry: 27, c: '#c8a8e0' }, jinhan: { name: '진한', cx: 134, cy: 176, rx: 12, ry: 20, c: '#f2c86a' },
    byeonhan: { name: '변한', cx: 116, cy: 206, rx: 14, ry: 8, c: '#f2a8b8' }
  };
  function koreaMap(mode) {
    var o = '<rect x="0" y="0" width="200" height="240" rx="10" fill="#bfe0f2"/><path d="' + LAND + '" fill="#efe2c0" stroke="#c9a46a" stroke-width="1.5"/><ellipse cx="96" cy="234" rx="9" ry="4" fill="#efe2c0" stroke="#c9a46a"/>' +
      '<path d="M70 110q20-6 40-14t52-12" stroke="#7ab0d8" stroke-width="2" fill="none" opacity=".7"/>' + txt(184, 230, 8, '바다', '#5a8aaa');
    if (mode === 'gojoseon') {
      o += part('gojoseon', '<ellipse cx="66" cy="94" rx="50" ry="30" fill="#b5462a" opacity=".32" stroke="#b5462a" stroke-width="1.5" stroke-dasharray="4 3"/>' + txt(52, 88, 12, '고조선', '#8a3b22'));
      o += part('wanggeom', '<path d="M86 118l2.5 5 5.5.6-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.6z" fill="#ffd23f" stroke="#a8802a"/>' + txt(98, 132, 8, '왕검성', '#3b2a1a', 'start'));
      o += part('liao', '<path d="M20 60q10 20 6 40" stroke="#4f8ad0" stroke-width="2.5" fill="none"/>' + txt(14, 56, 8, '랴오허강', '#2f5f8a', 'start'));
    }
    if (mode === 'nations') {
      for (var k in NATION) {
        var n = NATION[k];
        o += part(k, '<ellipse cx="' + n.cx + '" cy="' + n.cy + '" rx="' + n.rx + '" ry="' + n.ry + '" fill="' + n.c + '" opacity=".75" stroke="#fff" stroke-width="1.5"/>' + txt(n.cx, n.cy + 4, 10, n.name));
      }
    }
    return svg(200, 240, o, 'scene map', 1.4);
  }

  /* ---------- 모헨조다로 도시 ---------- */
  function mohenjo() {
    var o = '<rect x="0" y="0" width="270" height="170" fill="#e8d4a0"/>';
    o += part('street', '<path d="M0 60h270M0 120h270M90 0v170M180 0v170" stroke="#f6eedb" stroke-width="14"/>');
    var houses = '';
    [[10, 8], [100, 8], [190, 8], [10, 70], [190, 70], [10, 130], [100, 130], [190, 130]].forEach(function (p) {
      houses += '<rect x="' + p[0] + '" y="' + p[1] + '" width="70" height="42" fill="#c0603a" stroke="#8a3a20" stroke-width="1.5"/><path d="M' + p[0] + ' ' + (p[1] + 14) + 'h70M' + p[0] + ' ' + (p[1] + 28) + 'h70" stroke="#a84a2a" stroke-width="1"/><rect x="' + (p[0] + 28) + '" y="' + (p[1] + 22) + '" width="12" height="20" fill="#5a2a18"/>';
    });
    o += part('house', houses);
    o += part('bath', '<rect x="100" y="70" width="70" height="42" fill="#d8b07a" stroke="#8a5a30" stroke-width="2"/><rect x="110" y="78" width="50" height="26" fill="#7ec4e8" stroke="#5a8aaa"/><path d="M114 90q6-3 12 0t12 0 12 0" stroke="#fff" stroke-width="1.5" fill="none"/>');
    o += part('drain', '<path d="M0 66h270" stroke="#5a7a8a" stroke-width="3" stroke-dasharray="6 3"/><path d="M96 0v170" stroke="#5a7a8a" stroke-width="3" stroke-dasharray="6 3"/>');
    o += part('seal', at(236, 52, 0.7, I.seal));
    return svg(270, 170, o, 'scene', 1.45);
  }

  /* ---------- 만리장성 ---------- */
  function greatWall() {
    var o = '<rect x="0" y="0" width="270" height="160" fill="#eaf4fa"/><path d="M0 100q40-50 80-30t70-30 60 20 60-10v110H0z" fill="#9cc87a"/><path d="M0 130q60-20 120 0t150-10v40H0z" fill="#8ab86a"/>';
    o += part('wall', '<path d="M0 112q40-46 80-26t70-30 60 20 60-10" stroke="#b8a080" stroke-width="12" fill="none" stroke-linejoin="round"/><path d="M0 106q40-46 80-26t70-30 60 20 60-10" stroke="#7a6a50" stroke-width="2" stroke-dasharray="3 3" fill="none"/>');
    o += part('tower', '<rect x="140" y="30" width="22" height="26" fill="#c9b08a" stroke="#7a6a50" stroke-width="1.5"/><path d="M138 30h26v-5h-4v3h-4v-3h-4v3h-4v-3h-4v3h-4v-3h-2z" fill="#a89070"/><rect x="147" y="42" width="8" height="14" fill="#5a4a30"/>');
    o += part('smoke', '<path d="M74 70q-6-10 0-18t0-16" stroke="#9a9a9a" stroke-width="4" fill="none" opacity=".7" class="hover"/><rect x="66" y="70" width="16" height="12" fill="#c9b08a" stroke="#7a6a50"/>');
    o += part('soldier', at(196, 112, 0.9, I.soldier) + at(222, 116, 0.8, I.soldier));
    o += part('horse', at(20, 128, 0.8, I.horse));
    return svg(270, 160, o, 'scene', 1.45);
  }

  /* ---------- 올림피아 ---------- */
  function olympia() {
    var o = '<rect x="0" y="0" width="270" height="160" fill="#eaf4fa"/><rect x="0" y="96" width="270" height="64" fill="#e8d4a0"/>';
    o += part('temple', at(14, 30, 1.6, I.temple));
    o += part('track', '<rect x="90" y="110" width="170" height="34" rx="17" fill="#d8b07a" stroke="#fff" stroke-width="2"/><path d="M100 127h150" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 4"/>');
    o += part('runner', at(130, 92, 1, I.runner) + at(170, 96, 0.9, I.runner));
    o += part('discus', '<circle cx="232" cy="62" r="6" fill="#a89a80" stroke="#6a5e48" stroke-width="1.5"/>' + at(204, 62, 0.9, '<circle cx="12" cy="7" r="4.5" fill="' + SKIN + '"/><path d="M12 12v14l-4 10M12 26l5 10M12 16l14-4M12 16l-9 6" stroke="' + SKIN + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>'));
    o += part('wreath', at(110, 30, 1.1, I.olive));
    return svg(270, 160, o, 'scene', 1.45);
  }

  /* ---------- 단군 이야기(0~4) ---------- */
  function dangun(f) {
    var o = '<rect x="0" y="0" width="260" height="150" fill="' + (f === 0 ? '#eaf4fa' : '#f4ead2') + '"/>';
    if (f === 0) o += at(40, 6, 1.6, I.cloud) + at(110, 2, 1.2, I.cloud) + at(180, 10, 1.5, I.cloud) + at(110, 60, 1.6, I.person, 'drop') + txt(130, 140, 12, '환웅이 바람 · 비 · 구름을 거느리고 내려와요');
    if (f === 1) o += at(30, 40, 2.6, I.cave) + at(140, 50, 1.6, I.bear) + at(196, 50, 1.6, I.tiger) + txt(130, 140, 12, '곰과 호랑이가 "사람이 되고 싶어요!"');
    if (f === 2) o += at(40, 30, 2, I.mugwort) + at(150, 30, 2, I.garlic) + txt(130, 140, 12, '쑥과 마늘을 먹으며 100일 동안 동굴에서 견뎌요');
    if (f === 3) o += at(40, 40, 1.4, I.tiger) + '<path d="M90 70l-20 0" stroke="#a8843a" stroke-width="2" stroke-dasharray="3 3"/>' + at(130, 30, 2.2, '<circle cx="20" cy="10" r="6" fill="' + SKIN + '"/><path d="M14 9q6-9 12 0q0-6-6-6t-6 6z" fill="#2a1e14"/><path d="M12 18h16l4 20H8z" fill="#f2a8c0"/>') + txt(60, 110, 10, '못 참고 뛰쳐나간 호랑이') + txt(130, 142, 12, '끝까지 견딘 곰은 사람(웅녀)이 되었어요');
    if (f === 4) o += at(100, 20, 2.4, I.king) + txt(130, 140, 12, '단군왕검이 고조선을 세웠어요');
    return svg(260, 150, o, 'scene', 1.5);
  }

  /* ---------- 주몽 이야기(0~3) ---------- */
  function jumong(f) {
    var o = '<rect x="0" y="0" width="260" height="150" fill="#f4ead2"/><rect x="0" y="118" width="260" height="32" fill="#cdb88a"/>';
    if (f === 0) o += at(100, 30, 2.2, I.egg, 'pop') + txt(130, 22, 12, '커다란 알에서 아기가 태어났어요');
    if (f === 1) o += at(40, 40, 2, I.bow) + '<circle cx="200" cy="70" r="20" fill="#fffaf0" stroke="#d24a3a" stroke-width="3"/><circle cx="200" cy="70" r="11" fill="none" stroke="#d24a3a" stroke-width="3"/><circle cx="200" cy="70" r="3" fill="#d24a3a"/><path d="M120 70h70" stroke="#6b4220" stroke-width="2"/>' + txt(130, 22, 12, '활을 아주 잘 쏘아서 "주몽"이라 불렸어요');
    if (f === 2) o += '<path d="M0 100q60-10 130 0t130 0v18H0z" fill="#4f8ad0"/>' + at(110, 64, 1, I.person) + [40, 80, 150, 190].map(function (x) { return at(x, 96, 0.6, I.fish); }).join('') + txt(130, 22, 12, '부여를 떠날 때 물고기와 자라가 다리를 놓아 주었대요');
    if (f === 3) o += at(80, 30, 1.8, I.king) + at(150, 50, 1.6, I.giwa) + txt(130, 22, 12, '졸본에 고구려를 세웠어요');
    return svg(260, 150, o, 'scene', 1.5);
  }

  /* ---------- 로마 이야기(0~2) ---------- */
  function romeTale(f) {
    var o = '<rect x="0" y="0" width="260" height="150" fill="#f4ead2"/><rect x="0" y="116" width="260" height="34" fill="#9cc87a"/>';
    if (f === 0) o += '<path d="M0 96q60-8 130 0t130 0v20H0z" fill="#4f8ad0"/>' + '<path d="M100 92h60l-6 10h-48z" fill="#a8743a"/>' + at(110, 72, 0.5, I.person) + at(130, 72, 0.5, I.person) + txt(130, 22, 12, '쌍둥이 형제가 바구니에 담겨 강에 떠내려갔어요');
    if (f === 1) o += at(80, 50, 2, I.wolf) + at(170, 80, 0.7, I.person) + at(196, 80, 0.7, I.person) + txt(130, 22, 12, '늑대가 쌍둥이에게 젖을 먹여 길렀대요');
    if (f === 2) o += '<path d="M10 116q30-40 60-10q30-40 60 0q30-40 60 0q30-40 60 0v10H10z" fill="#8ab86a"/>' + at(110, 40, 1.6, I.temple) + txt(130, 22, 12, '형 로물루스가 일곱 언덕에 로마를 세웠어요');
    return svg(260, 150, o, 'scene', 1.5);
  }

  /* ---------- 알렉산드로스 · 페르시아 넓이 지도(world 위에 길) ---------- */
  function empire(kind) {
    var o = '<rect x="0" y="0" width="280" height="150" rx="10" fill="#bfe0f2"/>';
    o += '<path d="M124 24q8-8 22-6q12 2 14 10q-2 8-10 10q-8 4-16 2q-8-2-10-8z" fill="#e8c87a"/><path d="M124 54q10-8 28-6q16 2 20 12q4 10-2 20q-6 12-10 24q-4 10-12 10q-6-2-8-12q-2-12-10-20q-10-10-6-28z" fill="#e8a86a"/>' +
      '<path d="M160 20q20-12 50-8q30 4 38 18q4 10-6 16q-10 4-12 14q-4 10-14 12q-10 2-18-2q-8-4-14 2q-8 4-12-4q-4-8-10-10q-8-4-8-14q0-10 6-24z" fill="#f2b8a0"/>';
    if (kind === 'alex') o += '<path d="M142 34q8 4 16 6q14 2 20 8q12 6 24 12" stroke="#d24a3a" stroke-width="3" fill="none" stroke-dasharray="5 3"/><path d="M158 42q-8 10-10 18" stroke="#d24a3a" stroke-width="3" fill="none" stroke-dasharray="5 3"/><circle cx="142" cy="34" r="4" fill="#d24a3a"/><circle cx="148" cy="62" r="3" fill="#d24a3a"/><circle cx="202" cy="60" r="3" fill="#d24a3a"/>' +
      txt(136, 26, 8, '마케도니아', '#8a3b22') + txt(146, 74, 8, '이집트', '#8a3b22') + txt(206, 72, 8, '인도', '#8a3b22');
    if (kind === 'persia') o += '<ellipse cx="170" cy="48" rx="30" ry="16" fill="#8a5ab0" opacity=".4" stroke="#8a5ab0" stroke-dasharray="4 3"/><path d="M148 40q20 4 40 12" stroke="#6b4220" stroke-width="2.5" fill="none"/>' + txt(172, 40, 9, '페르시아', '#4a2a6a') + txt(170, 72, 8, '왕의 길', '#6b4220');
    if (kind === 'qin') o += '<ellipse cx="218" cy="44" rx="20" ry="13" fill="#d24a3a" opacity=".35" stroke="#d24a3a" stroke-dasharray="4 3"/><path d="M200 32q18-6 36-4" stroke="#7a6a50" stroke-width="3" fill="none"/>' + txt(218, 48, 9, '진나라', '#8a3b22') + txt(220, 24, 8, '만리장성', '#5a4a30');
    /* 유럽 · 아프리카 · 아시아 쪽만 크게 보이게 잘라 냄 */
    return svg(170, 105, '<rect width="170" height="105" rx="10" fill="#bfe0f2"/><g transform="translate(-106 -6)">' + o.replace('<rect x="0" y="0" width="280" height="150" rx="10" fill="#bfe0f2"/>', '') + '</g>', 'scene map', 2.4);
  }

  A.koreaMap = koreaMap; A.mohenjo = mohenjo; A.greatWall = greatWall; A.olympia = olympia; A.dangun = dangun; A.jumong = jumong; A.romeTale = romeTale; A.empire = empire;
})();
