/* 역사공부 그림 더하기 3 — '사건·인물 속 역사' 이야기 그림(art.js · art2.js 뒤에 불러옴).
   작은 그림(40×40)을 A.I 에 더하고, 바탕 위에 작은 그림을 늘어놓는 장면 틀 A.sc(바탕, [[그림, x, y, 크기, 움직임]], 글) 을 줍니다. */
(function () {
  var A = window.HistArt; if (!A) return;
  var at = A.at, txt = A.txt, svg = A.svg, I = A.I, SKIN = '#f3c9a0';
  var add = {
    turtleship: '<path d="M3 26h34l-4 8H7z" fill="#8a5a30"/><path d="M5 26q15-16 30 0z" fill="#6b7f3a" stroke="#4d5c26" stroke-width="1.5"/><path d="M10 22l2-3M16 18l1-3M22 17l1-3M28 19l2-3" stroke="#e8e0cc" stroke-width="1.6"/>' +
      '<path d="M35 24q5-4 4-9q-3 1-5 5z" fill="#b5462a"/><circle cx="37" cy="17" r="1" fill="#fff"/><path d="M9 29h2M15 29h2M21 29h2M27 29h2" stroke="#3b2a1a" stroke-width="2"/><path d="M2 36q9-3 18 0t18 0" stroke="#4f8ad0" stroke-width="2" fill="none"/>',
    raingauge: '<rect x="12" y="24" width="16" height="12" fill="#9a9a96" stroke="#5a5a56"/><path d="M14 6h12v18H14z" fill="#7a9ab0" stroke="#4a6a80" stroke-width="1.5"/><path d="M14 18h12" stroke="#7ec4e8" stroke-width="5"/><path d="M14 10h12M14 14h12" stroke="#4a6a80" stroke-width=".8"/><path d="M8 4l2 4M20 1v4M32 4l-2 4" stroke="#4f8ad0" stroke-width="1.6" stroke-linecap="round"/>',
    sundial: '<path d="M4 18q16 26 32 0z" fill="#c9a46a" stroke="#8a5a30" stroke-width="2"/><path d="M6 19q14 18 28 0" fill="#fff6dc"/><path d="M12 22q8 10 16 0M20 19v12M9 21l6 6M31 21l-6 6" stroke="#8a5a30" stroke-width=".9" fill="none"/><path d="M20 19l8-12" stroke="#3b2a1a" stroke-width="2"/><path d="M12 36h16l-4-5h-8z" fill="#8a5a30"/>',
    waterclock: '<rect x="3" y="6" width="10" height="9" fill="#a8743a"/><rect x="14" y="14" width="10" height="9" fill="#a8743a"/><rect x="25" y="20" width="12" height="16" fill="#8a5a30"/><path d="M13 12l2 3M24 20l2 2" stroke="#4f8ad0" stroke-width="2"/>' +
      '<path d="M5 8h6M16 16h6" stroke="#7ec4e8" stroke-width="2"/><circle cx="31" cy="14" r="4" fill="#ffd23f" stroke="#b88a1a"/><path d="M31 10V6" stroke="#6b4220" stroke-width="1.5"/>',
    caravel: '<path d="M3 26h34q-3 9-14 9h-6Q6 35 3 26z" fill="#8a5a30"/><path d="M14 26V5M26 26V8" stroke="#5a3418" stroke-width="2"/><path d="M8 7h12v12H8zM21 10h10v10H21z" fill="#fffaf0" stroke="#c9b48e"/><path d="M14 9v8M26 12v6M10 13h8M23 15h6" stroke="#d24a3a" stroke-width="2"/><path d="M2 37q9-3 18 0t18 0" stroke="#4f8ad0" stroke-width="2" fill="none"/>',
    plane: '<path d="M4 15h32v3H4zM4 24h32v3H4z" fill="#e8d8b0" stroke="#8a6a3a"/><path d="M8 18v6M20 18v6M32 18v6" stroke="#8a6a3a" stroke-width="1.5"/><path d="M14 20h10" stroke="#3b2a1a" stroke-width="2"/><circle cx="18" cy="20.5" r="2.4" fill="' + SKIN + '"/><path d="M36 14v14" stroke="#6b4220" stroke-width="2"/><path d="M2 19l3 3-3 3" fill="#e8d8b0" stroke="#8a6a3a"/>',
    rocket: '<path d="M20 2q9 9 7 24H13Q11 11 20 2z" fill="#f4f0e4" stroke="#8a96a6" stroke-width="1.5"/><circle cx="20" cy="14" r="3.5" fill="#7ec4e8" stroke="#4a6a80"/><path d="M13 20l-5 8h6zM27 20l5 8h-6z" fill="#d24a3a"/><path d="M15 26q5 14 10 0z" fill="#ffd23f"/><path d="M17 27q3 8 6 0z" fill="#f5a623"/>',
    moon: '<circle cx="20" cy="20" r="15" fill="#e6e2d6" stroke="#b8b2a2" stroke-width="1.5"/><circle cx="14" cy="15" r="3.5" fill="#cfc9b8"/><circle cx="25" cy="24" r="4.5" fill="#cfc9b8"/><circle cx="23" cy="12" r="2" fill="#cfc9b8"/><circle cx="13" cy="26" r="2" fill="#cfc9b8"/>',
    astronaut: '<circle cx="20" cy="11" r="8" fill="#f4f4f4" stroke="#8a96a6" stroke-width="1.5"/><path d="M14 9q6-4 12 0v5q-6 3-12 0z" fill="#e8b83a"/><path d="M11 20h18l2 12H9z" fill="#f4f4f4" stroke="#8a96a6" stroke-width="1.5"/><rect x="16" y="22" width="8" height="5" fill="#7ec4e8"/><path d="M12 32h6v6h-6zM22 32h6v6h-6z" fill="#e0e0e0" stroke="#8a96a6"/>',
    camel: '<path d="M6 22q0-6 6-6q2-6 6-6q4 0 5 5q2-4 5-4q4 0 5 7q4 0 4-4l3-1q1 6-4 9H6z" fill="#d0a060"/><path d="M33 13l4-3 2 2-3 4" fill="#d0a060"/><path d="M9 22v14M14 22v14M26 22v14M31 22v14" stroke="#a87840" stroke-width="2.6"/><circle cx="37" cy="11" r="1" fill="#3b2a1a"/>',
    mask: '<path d="M8 8h24v14q0 12-12 15Q8 34 8 22z" fill="#e8b83a" stroke="#a8802a" stroke-width="1.5"/><path d="M4 8h8v22l-6 6zM36 8h-8v22l6 6z" fill="#2f5f8a"/><path d="M4 12h8M4 17h8M4 22h8M28 12h8M28 17h8M28 22h8" stroke="#e8b83a" stroke-width="1.6"/>' +
      '<path d="M13 17h5M22 17h5" stroke="#1a1a1a" stroke-width="2.4" stroke-linecap="round"/><path d="M20 19v5M17 28h6" stroke="#a8802a" stroke-width="1.6"/><path d="M18 33h4v6h-4z" fill="#2f5f8a"/><path d="M16 6q4-4 8 0" stroke="#d24a3a" stroke-width="3" fill="none"/>',
    hangul: '<rect x="5" y="4" width="30" height="32" rx="2" fill="#fffaf0" stroke="#8a5a30" stroke-width="2"/><path d="M5 4h4v32H5z" fill="#2f5f8a"/>' +
      '<text x="22" y="18" font-size="10" text-anchor="middle" fill="#3b2a1a">ㄱㄴ</text><text x="22" y="31" font-size="10" text-anchor="middle" fill="#b5462a">ㅏㅑ</text>',
    brush: '<path d="M30 4l6 4-16 18-4-3z" fill="#8a5a30"/><path d="M16 23l4 3q-4 10-14 10q4-6 10-13z" fill="#2a2a2a"/>',
    star: '<path d="M20 4l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3L20 27.6l-9.3 4.9 1.8-10.3L5 14.9l10.4-1.5z" fill="#ffd23f" stroke="#d9a520" stroke-width="1.5"/>',
    earth: '<circle cx="20" cy="20" r="15" fill="#4f8ad0"/><path d="M10 12q6-4 10 0t2 8q-4 2-6 8q-6-2-7-8q-2-4 1-8zM24 26q6-2 8 2q-2 6-8 6q-2-4 0-8zM26 8q6 2 7 8q-4 0-6-3z" fill="#7cc47a"/><path d="M8 26q10 4 22-2" stroke="#fff" stroke-width="1.5" fill="none" opacity=".7"/>',
    flag: '<path d="M8 4v32" stroke="#6b6b6b" stroke-width="2.5"/><path d="M9 5h24v15H9z" fill="#fff" stroke="#9a9a96"/><path d="M9 5h11v8H9z" fill="#2f5f8a"/><path d="M20 7h13M20 11h13M9 15h24M9 19h24" stroke="#d24a3a" stroke-width="1.8"/>',
    banner: '<path d="M10 3v35" stroke="#6b4220" stroke-width="2.5"/><circle cx="10" cy="3" r="2" fill="#e8b83a"/><path d="M11 5h22l-4 7 4 7H11z" fill="#d24a3a" stroke="#8a2a1a"/><circle cx="20" cy="12" r="4" fill="#fffaf0"/><path d="M11 19l4 6M17 19l3 6M23 19l2 6" stroke="#e8b83a" stroke-width="1.5"/>',
    bicycle: '<circle cx="10" cy="26" r="8" fill="none" stroke="#3b2a1a" stroke-width="2"/><circle cx="30" cy="26" r="8" fill="none" stroke="#3b2a1a" stroke-width="2"/><path d="M10 26l7-12h10l3 12M17 14l3 12h10M15 11h6M27 14l-2-5h4" stroke="#d24a3a" stroke-width="2" fill="none"/>',
    bird: '<path d="M4 20q8-10 16 0q8-10 16 0q-8-4-16 2q-8-6-16-2z" fill="#5a6470"/>',
    lantern: '<path d="M20 2v5" stroke="#6b4220" stroke-width="2"/><rect x="13" y="7" width="14" height="3" fill="#6b4220"/><path d="M11 10h18q2 10 0 20H11q-2-10 0-20z" fill="#d24a3a"/><path d="M15 10q-2 10 0 20M25 10q2 10 0 20M20 10v20" stroke="#f5a623" stroke-width="1"/><rect x="13" y="30" width="14" height="3" fill="#6b4220"/><path d="M20 33v5" stroke="#f5c842" stroke-width="2"/>',
    compass: '<circle cx="20" cy="20" r="15" fill="#fffaf0" stroke="#8a5a30" stroke-width="2.5"/><path d="M20 8l4 12-4 12-4-12z" fill="#d24a3a"/><path d="M20 20l4 0-4 12-4-12z" fill="#3b2a1a"/><circle cx="20" cy="20" r="2" fill="#ffd23f"/><text x="20" y="8" font-size="5" text-anchor="middle" fill="#3b2a1a">N</text>',
    scroll: '<rect x="7" y="8" width="26" height="24" fill="#fff6dc" stroke="#c9a46a"/><rect x="4" y="5" width="6" height="30" rx="3" fill="#8a5a30"/><rect x="30" y="5" width="6" height="30" rx="3" fill="#8a5a30"/><path d="M13 13h14M13 18h14M13 23h14M13 28h9" stroke="#8a6a4a" stroke-width="1.4"/>',
    spice: '<path d="M6 22h28l-3 14H9z" fill="#a8743a"/><path d="M6 22q14-12 28 0z" fill="#d2632a"/><circle cx="14" cy="17" r="2" fill="#8a3b22"/><circle cx="21" cy="14" r="2" fill="#f5c842"/><circle cx="27" cy="18" r="2" fill="#5a3418"/><path d="M6 26h28" stroke="#6b4220" stroke-width="1.5"/>',
    money: '<rect x="4" y="10" width="32" height="20" rx="1" fill="#e8e0c0" stroke="#8a6a3a" stroke-width="1.5"/><rect x="8" y="14" width="24" height="12" fill="none" stroke="#b5462a" stroke-width="1.2"/><circle cx="20" cy="20" r="4" fill="#b5462a"/><path d="M11 17h3M26 23h3" stroke="#8a6a3a" stroke-width="1.5"/>',
    castle: '<path d="M6 16h28v20H6z" fill="#c8c0b0" stroke="#7a7466"/><path d="M4 10h8v6H4zM16 6h8v10h-8zM28 10h8v6h-8z" fill="#b0a898" stroke="#7a7466"/><path d="M4 10v-3h2v3M8 10V7h2v3M16 6V3h2v3M22 6V3h2v3M28 10V7h2v3M32 10V7h2v3" stroke="#7a7466" stroke-width="1.4"/><path d="M16 36v-8q4-5 8 0v8z" fill="#5a3418"/><path d="M20 3v-3" stroke="#d24a3a"/>',
    palace: '<rect x="5" y="20" width="30" height="14" fill="#f4ead2" stroke="#8a6a4a"/><path d="M9 20v14M16 20v14M24 20v14M31 20v14" stroke="#b5462a" stroke-width="2"/><path d="M0 20q5-3 7-7h26q2 4 7 7q-20-3-40 0z" fill="#3a6a5a"/><path d="M8 13q12-8 24 0z" fill="#4a7a6a"/><path d="M2 36h36v3H2z" fill="#c8c0b0"/>',
    wave: '<path d="M2 20q5-8 10 0t10 0 10 0 8 0M2 30q5-8 10 0t10 0 10 0 8 0" stroke="#4f8ad0" stroke-width="3" fill="none" stroke-linecap="round"/>',
    crane: '<path d="M20 24q-14-4-18-14q10 2 18 10q8-8 18-10q-4 10-18 14z" fill="#fff" stroke="#8a96a6" stroke-width="1.2"/><path d="M20 24v-10q2-4 5-3" stroke="#3b2a1a" stroke-width="2" fill="none"/><circle cx="25" cy="11" r="1.6" fill="#d24a3a"/><path d="M18 24l-3 12M22 24l3 12" stroke="#3b2a1a" stroke-width="1.2"/>',
    diary: '<rect x="7" y="4" width="26" height="32" rx="2" fill="#c9a46a" stroke="#8a5a30" stroke-width="2"/><rect x="11" y="9" width="18" height="12" fill="#fff6dc"/><path d="M14 13h12M14 17h8" stroke="#8a6a4a" stroke-width="1.3"/><path d="M7 8h-3M7 16h-3M7 24h-3M7 32h-3" stroke="#3b2a1a" stroke-width="2"/>',
    gear: '<circle cx="20" cy="20" r="9" fill="#9a9a96" stroke="#5a5a56" stroke-width="2"/><circle cx="20" cy="20" r="3.5" fill="#fffaf0"/><path d="M20 5v6M20 29v6M5 20h6M29 20h6M9 9l4 4M27 27l4 4M31 9l-4 4M9 31l4-4" stroke="#5a5a56" stroke-width="4"/>',
    boyking: '<path d="M13 8l2 3 5-4 5 4 2-3v5H13z" fill="#e8b83a" stroke="#a8802a"/><circle cx="20" cy="17" r="6" fill="#c89060"/><path d="M14 13h12v-2H14z" fill="#2f5f8a"/><path d="M12 24h16l2 14H10z" fill="#f4f0e4" stroke="#c9b48e"/><path d="M12 25q8 5 16 0" stroke="#2f5f8a" stroke-width="2.5" fill="none"/><path d="M17 19q3 2 6 0" stroke="#3b2a1a" fill="none"/>',
    sandglass: '<path d="M10 4h20M10 36h20" stroke="#8a5a30" stroke-width="3"/><path d="M12 5q0 10 8 15q-8 5-8 15h16q0-10-8-15q8-5 8-15z" fill="#e3f0f8" stroke="#7a9ab0" stroke-width="1.5"/><path d="M15 33q5-6 10 0zM16 9h8l-4 9z" fill="#e8c36a"/>',
    torch: '<path d="M20 38l-4-22h8z" fill="#6b4220"/><path d="M20 3q8 7 4 14h-8q-4-7 4-14z" fill="#f5a623"/><path d="M20 8q4 4 2 9h-4q-2-5 2-9z" fill="#ffe27a"/>',
    door: '<rect x="8" y="4" width="24" height="32" fill="#8a6a4a" stroke="#5a3e28" stroke-width="2"/><path d="M8 10h24M8 18h24M8 26h24" stroke="#6b4e32" stroke-width="1.4"/><circle cx="26" cy="21" r="1.8" fill="#e8b83a"/><path d="M14 4v32" stroke="#6b4e32" stroke-width="1.2"/>',
    shovel: '<path d="M8 32l18-18" stroke="#8a5a30" stroke-width="3"/><path d="M24 8l8 0 0 8-6 6-8-8z" fill="#9a9a96" stroke="#5a5a56"/>',
    corn: '<path d="M20 4q8 6 7 18t-7 14q-6-2-7-14t7-18z" fill="#f5c842" stroke="#c9a020"/><path d="M16 12h8M15 17h10M15 22h10M16 27h8M20 6v28" stroke="#d9a520" stroke-width="1"/><path d="M20 36q-12-6-12-20q6 6 10 14M20 36q12-6 12-20q-6 6-10 14" fill="#7cc47a"/>',
    tomato: '<circle cx="20" cy="23" r="13" fill="#e0453a"/><path d="M14 11l6 4 6-4-3 5 5 1-8 1-8-1 5-1z" fill="#4a9a3a"/><ellipse cx="15" cy="19" rx="3" ry="2" fill="#fff" opacity=".5"/>',
    potato: '<path d="M8 22q0-12 14-12q12 0 12 11q0 12-14 12Q8 33 8 22z" fill="#c8a060" stroke="#9a7438"/><circle cx="16" cy="18" r="1.2" fill="#8a6430"/><circle cx="25" cy="24" r="1.2" fill="#8a6430"/><circle cx="19" cy="27" r="1" fill="#8a6430"/>',
    coal: '<path d="M6 30l6-12 10-4 10 6 2 10-8 4H12z" fill="#2a2a2e"/><path d="M14 20l6 6M24 18l2 8" stroke="#4a4a52" stroke-width="1.5"/><path d="M18 12q4-6 2-10q6 4 4 10" fill="#f5a623"/>',
    tv: '<rect x="4" y="8" width="32" height="22" rx="3" fill="#5a5a56"/><rect x="7" y="11" width="26" height="16" fill="#cfe2ea"/><circle cx="20" cy="19" r="4" fill="#e6e2d6"/><path d="M14 30l-3 6M26 30l3 6M15 4l5 4 5-4" stroke="#5a5a56" stroke-width="2"/>'
  };
  for (var k in add) I[k] = add[k];

  /* ---------- 장면 틀: 바탕 + 작은 그림 + 글 ---------- */
  var W = 260, H = 150;
  function stars(n, seed) { var o = ''; for (var i = 0; i < n; i++) { var x = (i * 53 + seed * 31) % W, y = (i * 37 + seed * 17) % 90 + 4; o += '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 3 ? 1 : 1.6) + '" fill="#fff" opacity=".85"/>'; } return o; }
  var BG = {
    sky: '<rect width="260" height="150" fill="#d8ecf6"/><rect y="104" width="260" height="46" fill="#a8c46a"/><path d="M0 106q60-10 130-2t130-2" fill="none" stroke="#8aa84a" stroke-width="2"/>',
    hill: '<rect width="260" height="150" fill="#d8ecf6"/><path d="M0 110q40-40 90-20t90-10 80 10v60H0z" fill="#9cc07a"/><path d="M0 120q60-14 130-4t130-4v38H0z" fill="#a8c46a"/>',
    mountain: '<rect width="260" height="150" fill="#d8ecf6"/><path d="M0 110l50-60 40 40 50-70 60 70 30-30 30 40v50H0z" fill="#8aa07a"/><path d="M140 20l12 14-8-2-6 6-6-6-8 2z" fill="#fff"/><rect y="112" width="260" height="38" fill="#a8c46a"/>',
    palace: '<rect width="260" height="150" fill="#e8f2f6"/><rect y="112" width="260" height="38" fill="#e6dcc4"/>' +
      '<rect x="60" y="62" width="140" height="50" fill="#f4ead2" stroke="#8a6a4a"/><path d="M74 62v50M100 62v50M130 62v50M160 62v50M186 62v50" stroke="#b5462a" stroke-width="4"/>' +
      '<path d="M36 64q18-8 26-22h136q8 14 26 22q-94-10-188 0z" fill="#3a6a5a"/><path d="M70 42q60-28 120 0z" fill="#4a7a6a"/><path d="M50 112h160v6H50z" fill="#c8c0b0"/>',
    room: '<rect width="260" height="150" fill="#f4e7c8"/><rect y="108" width="260" height="42" fill="#c9a06a"/><path d="M0 116h260M0 128h260M0 140h260" stroke="#b08850" stroke-width="1"/>' +
      '<rect x="178" y="18" width="56" height="46" fill="#fffaf0" stroke="#8a5a30" stroke-width="3"/><path d="M206 18v46M178 41h56" stroke="#8a5a30" stroke-width="2"/>',
    sea: '<rect width="260" height="150" fill="#d8ecf6"/><rect y="78" width="260" height="72" fill="#5a9ad0"/><path d="M0 92q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0M0 116q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0M0 138q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0" stroke="#9cc8ea" stroke-width="2" fill="none"/>',
    island: '<rect width="260" height="150" fill="#d8ecf6"/><rect y="78" width="260" height="72" fill="#5a9ad0"/><path d="M150 82q30-36 70-30q26 6 40 30z" fill="#8aa07a"/><path d="M0 100q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0" stroke="#9cc8ea" stroke-width="2" fill="none"/>',
    desert: '<rect width="260" height="150" fill="#fbeec8"/><path d="M0 104q60-14 130-4t130-6v56H0z" fill="#ecd08a"/><path d="M0 124q60-10 130 0t130-4" stroke="#d8b46a" stroke-width="2" fill="none"/>',
    tomb: '<rect width="260" height="150" fill="#5a3e28"/><path d="M0 0h260v20q-130 14-260 0z" fill="#3e2a1a"/><rect y="118" width="260" height="32" fill="#7a5a3a"/><ellipse cx="130" cy="80" rx="120" ry="60" fill="#f5a623" opacity=".12"/>',
    night: '<rect width="260" height="150" fill="#1e2a4a"/>' + stars(26, 3) + '<rect y="118" width="260" height="32" fill="#2a3a2a"/>',
    space: '<rect width="260" height="150" fill="#0e1428"/>' + stars(40, 7),
    town: '<rect width="260" height="150" fill="#e8f2f6"/><rect y="108" width="260" height="42" fill="#d8ccb0"/><path d="M0 108h260" stroke="#b8a888" stroke-width="2"/>' +
      '<path d="M10 108V60h30v48M44 108V48h26v60M190 108V56h28v52M222 108V66h30v42" fill="#e6c8a0" stroke="#a8845a"/><path d="M8 60l17-14 17 14M42 48l15-12 15 12M188 56l16-13 16 13M220 66l17-13 17 13" fill="#b5462a"/>',
    field: '<rect width="260" height="150" fill="#d8ecf6"/><rect y="96" width="260" height="54" fill="#b8d07a"/><path d="M0 110h260M0 126h260M0 142h260" stroke="#98b05a" stroke-width="2"/>'
  };
  /* items: [그림이름 또는 SVG 글자, x, y, 크기, 움직임 class] — x, y 는 그림 왼쪽 위(40×40 기준) */
  function sc(bg, items, cap, capY) {
    var o = BG[bg] || BG.sky;
    (items || []).forEach(function (t) {
      if (typeof t === 'string') { o += t; return; }
      var body = I[t[0]] || t[0];
      o += at(t[1], t[2], t[3] || 1, body, t[4] || '');
    });
    if (cap) {
      var w = Math.min(250, cap.length * 12 + 24), y = capY == null ? 8 : capY;
      o += '<rect x="' + (130 - w / 2) + '" y="' + y + '" width="' + w + '" height="20" rx="10" fill="#fffaf0" opacity=".92" stroke="#c9a46a"/>' + txt(130, y + 14.5, 12, cap);
    }
    return svg(W, H, o, 'scene', 1.5);
  }
  /* 말풍선 하나 */
  function bub(x, y, t, w) { w = w || t.length * 10 + 14; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="18" rx="9" fill="#fff" stroke="#8a5a30"/>' + txt(x + w / 2, y + 13, 10, t); }

  /* ---------- 자세한 지도(maps.js: Natural Earth 해안선) — 자리 찾기 · 보물지도 ----------
     투영 식은 tools/make_hist_maps.js 와 같음. 이야기 자리는 [위도, 경도] 로 적고 A.proj 로 바꿈. */
  var M = window.HistMaps;
  var KRP = { lon0: 121.5, lat1: 45.4, cos: Math.cos(38 * Math.PI / 180), k: 40.6 }, WDP = { lon0: -170, lat1: 80, k: 2 };
  var proj = {
    kr: function (lat, lon) { return [(lon - KRP.lon0) * KRP.cos * KRP.k, (KRP.lat1 - lat) * KRP.k]; },
    world: function (lat, lon) { if (lon < WDP.lon0) lon += 360; return [(lon - WDP.lon0) * WDP.k, (WDP.lat1 - lat) * WDP.k]; }
  };
  function line(side, pts) { return pts.map(function (p, i) { var q = proj[side](p[0], p[1]); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(''); }
  function lbl(side, lat, lon, t, size, fill, extra) { var q = proj[side](lat, lon); return '<text x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '" font-size="' + size + '" fill="' + fill + '" text-anchor="middle" ' + (extra || '') + '>' + t + '</text>'; }
  /* 우리 땅의 큰 강(실제 좌표를 이어 그림 — 50m 자료에 없어서) */
  var KR_RIVERS = {
    압록강: [[42.0, 128.05], [41.6, 127.6], [41.42, 127.0], [41.15, 126.3], [40.9, 125.9], [40.65, 125.4], [40.45, 124.95], [40.1, 124.4], [39.9, 124.3]],
    두만강: [[42.0, 128.1], [42.1, 128.6], [42.25, 129.0], [42.45, 129.4], [42.9, 129.8], [42.85, 130.2], [42.55, 130.45], [42.3, 130.68]],
    대동강: [[40.05, 127.0], [39.75, 126.6], [39.4, 126.1], [39.02, 125.75], [38.85, 125.45], [38.72, 125.2]],
    한강: [[37.2, 128.9], [37.2, 128.4], [37.35, 127.9], [37.52, 127.4], [37.53, 127.0], [37.6, 126.8], [37.75, 126.55]],
    금강: [[35.65, 127.55], [36.2, 127.65], [36.48, 127.42], [36.46, 127.12], [36.28, 126.9], [36.02, 126.7]],
    낙동강: [[37.1, 128.95], [36.57, 128.7], [36.2, 128.38], [35.85, 128.45], [35.45, 128.4], [35.35, 128.75], [35.1, 128.95]]
  };
  /* 우리나라 지도에서 이웃 나라 땅을 옅게 칠할 자리(압록강 · 두만강 북쪽, 쓰시마 · 일본) */
  var KR_NEIGH = [
    [[30, 119], [30, 124.15], [39.85, 124.15], [39.9, 124.3]].concat(KR_RIVERS.압록강.slice().reverse()).concat(KR_RIVERS.두만강.slice(1)).concat([[42.25, 130.75], [42.25, 133], [46, 133], [46, 119]]),
    [[31, 129.15], [34.85, 129.15], [34.85, 129.85], [36.3, 129.85], [36.3, 133], [31, 133]]
  ];
  /* 보물지도(opt.wide): 넓은 화면에서 지도 양옆이 비지 않게 바다와 이웃 나라를 이어 그림 — 세계 지도 자료를 우리나라 지도 자리로 옮김(두 투영 모두 경위도에 곧게 비례). 2026-12-23 */
  function krSides(w, h) {
    var kx = KRP.cos * KRP.k, sx = kx / WDP.k, sy = KRP.k / WDP.k, X = 1500, o = '<rect x="' + -X + '" width="' + (w + 2 * X) + '" height="' + h + '" fill="url(#hmSea)"/>';
    for (var la = 34; la <= 45; la += 2) o += '<path d="' + line('kr', [[la, 75], [la, 178]]) + '" stroke="#fff" stroke-width=".8" opacity=".5"/>';
    for (var lo = 76; lo <= 178; lo += 2) o += '<path d="' + line('kr', [[32.4, lo], [46, lo]]) + '" stroke="#fff" stroke-width=".8" opacity=".5"/>';
    var mt = 'matrix(' + sx + ' 0 0 ' + sy + ' ' + ((WDP.lon0 - KRP.lon0) * kx) + ' ' + ((KRP.lat1 - WDP.lat1) * KRP.k) + ')', ad = M.world.cont.asia + M.world.cont.europe;
    return '<svg x="' + -X + '" y="0" width="' + (w + 2 * X) + '" height="' + h + '" viewBox="' + -X + ' 0 ' + (w + 2 * X) + ' ' + h + '">' + o + '<path transform="' + mt + '" d="' + ad + '" fill="#dcd6c6" stroke="#a88457" stroke-width="1.1" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><clipPath id="hmSide"><path transform="' + mt + '" d="' + ad + '"/></clipPath><g clip-path="url(#hmSide)">' + balPath() + '</g></svg>';
  }
  /* 2026-12-23 지도를 북쪽으로 넓힘(발해 상경까지): maps.js 의 우리나라 땅은 북위 43.6도까지라, 아래로 옮기고 그 위(모두 육지)는 곧게 이음 */
  var KRUP = (KRP.lat1 - 43.6) * KRP.k, KRH = 512;
  if (M) M.kr.land2 = M.kr.land.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (m, x, y) { return x + ' ' + (+y <= -1.9 ? -40 : +y + KRUP).toFixed(1); });
  /* 발해의 옛 땅(9세기 넓을 때) — 대동강 ~ 원산만 북쪽, 요동 · 송화강 · 연해주. 경계는 학자마다 달라 '대략' */
  var BALHAE = [[38.7, 125.0], [38.95, 126.1], [39.1, 126.9], [39.3, 127.5], [39.0, 129.5], [41.5, 130.9], [42.3, 132.5], [42.5, 134], [44, 137], [46.5, 139.5], [48.5, 140.5], [48.6, 135], [48.2, 132], [47, 129.5], [46, 127], [45, 125.2], [43.8, 124], [42.6, 123.2], [41.5, 122.3], [40.6, 121.7], [39.4, 121], [38.5, 121.2], [38.9, 123], [39.5, 124]];
  function balPath() { return '<path class="hm-bal" d="' + line('kr', BALHAE) + 'Z" fill="#e58a3c" fill-opacity=".3" stroke="#b9541f" stroke-width="2" stroke-dasharray="6 4" stroke-linejoin="round"/>'; }
  function krMap(opt) {
    opt = opt || {};
    var w = M.kr.w, h = KRH, top = opt.top || 0, o = '<defs><linearGradient id="hmSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f3"/><stop offset="1" stop-color="#a9d0ea"/></linearGradient>' +
      '<clipPath id="hmLand"><path d="' + M.kr.land2 + '"/></clipPath><clipPath id="hmBox"><rect width="' + w + '" height="' + h + '"/></clipPath></defs>' + (opt.wide ? krSides(w, h) + '<g clip-path="url(#hmBox)">' : '') +
      '<rect width="' + w + '" height="' + h + '" fill="url(#hmSea)"/>';
    /* 위도 · 경도 눈금(옅게) */
    for (var la = 34; la <= 45; la += 2) o += '<path d="' + line('kr', [[la, 121.5], [la, 132]]) + '" stroke="#fff" stroke-width=".8" opacity=".5"/>';
    for (var lo = 122; lo <= 132; lo += 2) o += '<path d="' + line('kr', [[32.4, lo], [46, lo]]) + '" stroke="#fff" stroke-width=".8" opacity=".5"/>';
    o += '<path d="' + M.kr.land2 + '" fill="#f6e7c4" stroke="#b59061" stroke-width="1.1" stroke-linejoin="round"/>';
    o += '<g clip-path="url(#hmLand)">' + KR_NEIGH.map(function (p) { return '<path d="' + line('kr', p) + 'Z" fill="#dcd6c6"/>'; }).join('') + '</g>';
    if (opt.bal) o += '<g clip-path="url(#hmLand)">' + balPath() + '</g>';
    o += '<path d="' + M.kr.land2 + '" fill="none" stroke="#a88457" stroke-width="1.1" stroke-linejoin="round"/>';
    /* 백두대간(산줄기) */
    var ridge = [[41.99, 128.08], [41.2, 127.9], [40.4, 127.5], [39.6, 127.6], [38.9, 127.9], [38.2, 128.35], [37.6, 128.65], [37.0, 128.85], [36.6, 128.3], [36.0, 127.9], [35.5, 127.75], [35.33, 127.73]];
    o += '<path d="' + line('kr', ridge) + '" stroke="#b9a37a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>';
    ridge.forEach(function (p, i) { if (i % 2) return; var q = proj.kr(p[0], p[1]); o += '<path d="M' + (q[0] - 5).toFixed(1) + ' ' + (q[1] + 3).toFixed(1) + 'l5-7 5 7z" fill="#9c8558" opacity=".75"/>'; });
    /* 강 */
    for (var r in KR_RIVERS) o += '<path d="' + line('kr', KR_RIVERS[r]) + '" stroke="#5d9fd1" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    /* 백두산 · 한라산 · 울릉도 · 독도(작은 섬은 자료에 없어 따로 그림) */
    var bd = proj.kr(42.0, 128.07), hl = proj.kr(33.36, 126.53), ul = proj.kr(37.5, 130.87), dk = proj.kr(37.24, 131.87);
    o += '<path d="M' + (bd[0] - 8) + ' ' + (bd[1] + 5) + 'l8-11 8 11z" fill="#8a7650"/><circle cx="' + bd[0] + '" cy="' + (bd[1] - 3) + '" r="2" fill="#7ec4e8"/>';
    o += '<path d="M' + (hl[0] - 5) + ' ' + (hl[1] + 3) + 'l5-7 5 7z" fill="#8a7650"/>';
    o += '<ellipse cx="' + ul[0] + '" cy="' + ul[1] + '" rx="3" ry="2.4" fill="#f6e7c4" stroke="#a88457"/><circle cx="' + dk[0] + '" cy="' + dk[1] + '" r="1.6" fill="#f6e7c4" stroke="#a88457"/>';
    if (opt.wide) o += '</g>';
    /* 글씨 */
    var SEA = '#4a7fa8', LAND = '#8a7a60', f = 'font-family="Gowun Dodum,sans-serif"';
    o += lbl('kr', 36.3, 124.6, '서해(황해)', 13, SEA, f) + lbl('kr', 38.6, 130.6, '동해', 15, SEA, f) + lbl('kr', 33.8, 128.6, '남해', 13, SEA, f);
    o += (top ? lbl('kr', 42.6, 123.7, '오늘의 중국', 13, LAND, f) : lbl('kr', 43.75, 122.45, '오늘의', 12, LAND, f) + lbl('kr', 43.35, 122.45, '중국', 13, LAND, f)) + lbl('kr', 43.3, 131.3, '러시아', 12, LAND, f) + lbl('kr', 33.2, 130.9, '일본', 13, LAND, f);
    o += lbl('kr', 42.35, 128.05, '백두산', 10, '#5a4a30', f) + lbl('kr', 33.02, 126.55, '제주도', 10, '#5a4a30', f) + lbl('kr', 37.75, 130.87, '울릉도', 9, '#5a4a30', f) + lbl('kr', 37.0, 131.65, '독도', 9, '#5a4a30', f);
    if (opt.rivers !== false) {
      o += lbl('kr', 40.75, 125.0, '압록강', 10, '#3a78b0', f + ' transform="rotate(-28 ' + proj.kr(40.75, 125.0).join(' ') + ')"') + lbl('kr', 42.75, 129.55, '두만강', 10, '#3a78b0', f);
      o += lbl('kr', 37.25, 127.95, '한강', 10, '#3a78b0', f) + lbl('kr', 36.05, 128.62, '낙동강', 10, '#3a78b0', f) + lbl('kr', 39.5, 126.5, '대동강', 10, '#3a78b0', f) + lbl('kr', 36.6, 127.3, '금강', 10, '#3a78b0', f);
    }
    if (opt.bal) {
      var sg = proj.kr(44.12, 129.2);
      o += '<g class="hm-bal">' + lbl('kr', 44.75, 127.2, '발해 옛 땅(대략)', 13, '#a3430f', f + ' font-weight="bold"') + '<circle cx="' + sg[0].toFixed(1) + '" cy="' + sg[1].toFixed(1) + '" r="3.2" fill="#fff" stroke="#a3430f" stroke-width="1.6"/><text x="' + (sg[0] + 7).toFixed(1) + '" y="' + (sg[1] + 3.5).toFixed(1) + '" font-size="10" fill="#a3430f" ' + f + '>상경(발해 서울)</text></g>';
    }
    if (opt.cities) {
      [['서울', 37.57, 126.98], ['평양', 39.02, 125.75], ['부산', 35.1, 129.04], ['경주', 35.84, 129.21]].forEach(function (c) {
        var q = proj.kr(c[1], c[2]); o += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6" fill="#fff" stroke="#6a5a40" stroke-width="1.2"/>' + lbl('kr', c[1] - 0.28, c[2], c[0], 10, '#5a4a30', f);
      });
    }
    return '<svg class="sa map hm" viewBox="0 ' + top + ' ' + w + ' ' + (h - top) + '" aria-hidden="true">' + o + '</svg>';
  }
  var WCOL = { asia: '#f2c4a8', europe: '#efd98e', africa: '#eab47e', namerica: '#b9d99a', samerica: '#cfe39a', oceania: '#d6c3ea' };
  function worldMap() {
    var w = M.world.w, h = M.world.h, f = 'font-family="Gowun Dodum,sans-serif"';
    var o = '<defs><linearGradient id="hmWs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f3"/><stop offset="1" stop-color="#a9d0ea"/></linearGradient></defs><rect width="' + w + '" height="' + h + '" fill="url(#hmWs)"/>';
    for (var la = -40; la <= 60; la += 20) o += '<path d="' + line('world', [[la, -170], [la, 189.9]]) + '" stroke="#fff" stroke-width=".7" opacity=".5"/>';
    for (var lo = -150; lo <= 180; lo += 30) o += '<path d="' + line('world', [[80, lo], [-56, lo]]) + '" stroke="#fff" stroke-width=".7" opacity=".5"/>';
    o += '<path d="' + line('world', [[0, -170], [0, 189.9]]) + '" stroke="#e08a6a" stroke-width="1" stroke-dasharray="4 4" opacity=".7"/>';
    for (var c in M.world.cont) o += '<path d="' + M.world.cont[c] + '" fill="' + WCOL[c] + '" stroke="#fffaf0" stroke-width=".6" stroke-linejoin="round"/>';
    o += '<path d="' + M.world.kor + M.world.prk + '" fill="#e0574a" stroke="#fffaf0" stroke-width=".5"/>';
    var SEA = '#4a7fa8';
    o += lbl('world', 15, -140, '태평양', 13, SEA, f) + lbl('world', 5, 172, '태평양', 13, SEA, f) + lbl('world', 22, -42, '대서양', 13, SEA, f) + lbl('world', -22, 78, '인도양', 13, SEA, f) + lbl('world', 3, -5, '적도', 8, '#c0603a', f);
    var L = '#5a4a30';
    o += lbl('world', 50, -102, '북아메리카', 11, L, f) + lbl('world', -12, -58, '남아메리카', 11, L, f) + lbl('world', 52, 16, '유럽', 11, L, f) + lbl('world', 8, 20, '아프리카', 11, L, f) + lbl('world', 52, 95, '아시아', 12, L, f) + lbl('world', -25, 134, '오세아니아', 11, L, f);
    o += lbl('world', 33, 139.5, '우리나라', 8, '#b5362a', f + ' text-anchor="start"');
    return '<svg class="sa map hm world" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + o + '</svg>';
  }
  /* 자리 찾기 · 보물지도 바탕 지도. opt.cities: 우리나라 지도에 오늘 도시 표시(보물지도에서만 — 자리 찾기에선 답이 보이지 않게) */
  function baseMap(which, opt) {
    if (!M) return which === 'kr' ? A.koreaMap('') : A.world('');
    return which === 'kr' ? krMap(opt) : worldMap(opt);
  }
  A.krTop = M ? Math.round(KRUP) : 0; /* 북쪽을 넓히기 전 지도의 맨 위 — 자리 찾기에서 북쪽이 필요 없는 이야기는 여기부터 보여 크게 */
  A.sc = sc; A.bub = bub; A.baseMap = baseMap; A.proj = proj;
  A.MAPSIZE = M ? { kr: [M.kr.w, KRH], world: [M.world.w, M.world.h] } : { kr: [200, 240], world: [280, 150] };
})();
