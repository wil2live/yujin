/* 역사공부 그림 부품. 모두 SVG 글자로 돌려줍니다(움직임 class 는 hist.css 의 hx- 규칙 · 과학과 같은 이름 pop · bob …).
   살펴보기에서 누를 곳은 <g data-part="이름"> 으로 감쌉니다. 스탠바이미 엔진에 맞춰 CSS 움직임만 씁니다. */
window.HistArt = (function () {
  function svg(w, h, body, cls, k) { k = k || 2; return '<svg class="sa ' + (cls || '') + '" width="' + Math.round(w * k) + '" height="' + Math.round(h * k) + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + body + '</svg>'; }
  function at(x, y, s, body, cls) { return '<g class="' + (cls || '') + '"><g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + body + '</g></g>'; }
  function part(id, body) { return '<g class="sp" data-part="' + id + '">' + body + '</g>'; }
  function txt(x, y, s, t, fill, anchor) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" fill="' + (fill || '#3b2a1a') + '" text-anchor="' + (anchor || 'middle') + '">' + t + '</text>'; }
  var SKIN = '#f3c9a0', INK = '#3b2a1a';

  /* ---------- 안내 친구 거북 할배 ---------- */
  function guide(mood) {
    var eyes = mood === 'happy' ?
      '<path d="M37 37q5-5 10 0M53 37q5-5 10 0" fill="none" stroke="#2a1a10" stroke-width="3" stroke-linecap="round"/>' :
      '<g class="tg-eyes"><circle cx="42" cy="37" r="6.5" fill="#fff"/><circle cx="58" cy="37" r="6.5" fill="#fff"/>' +
      '<circle cx="' + (mood === 'think' ? 43.5 : 42) + '" cy="' + (mood === 'think' ? 34.5 : 38) + '" r="3.4" fill="#2a1a10"/><circle cx="' + (mood === 'think' ? 59.5 : 58) + '" cy="' + (mood === 'think' ? 34.5 : 38) + '" r="3.4" fill="#2a1a10"/></g>';
    return '<svg class="tg ' + (mood || '') + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<g class="tg-wl"><ellipse cx="21" cy="70" rx="13" ry="6.5" transform="rotate(-28 21 70)" fill="#86a85e"/></g>' +
      '<g class="tg-wr"><ellipse cx="79" cy="70" rx="13" ry="6.5" transform="rotate(28 79 70)" fill="#86a85e"/></g>' +
      '<ellipse cx="37" cy="95" rx="8" ry="4.5" fill="#86a85e"/><ellipse cx="63" cy="95" rx="8" ry="4.5" fill="#86a85e"/>' +
      '<ellipse cx="50" cy="73" rx="30" ry="23" fill="#6b7f3a" stroke="#4d5c26" stroke-width="2.5"/>' +
      '<path d="M24 64l7 5M76 64l-7 5M22 79h8M78 79h-8M30 91l5-5M70 91l-5-5" stroke="#4d5c26" stroke-width="2"/>' +
      '<ellipse cx="50" cy="75" rx="20" ry="18" fill="#ead58e"/><path d="M33 68h34M31 77h38M34 86h32M50 58v34" stroke="#cdb468" stroke-width="1.6"/>' +
      '<g class="tg-head"><path d="M42 50h16v10H42z" fill="#86a85e"/>' +
      '<circle cx="50" cy="36" r="19" fill="#93b56c"/><circle cx="50" cy="15" r="5.5" fill="#5a5a5a"/><path d="M42 20q8-4 16 0" stroke="#3a3a3a" stroke-width="3" fill="none"/>' +
      '<path d="M34 29q5-5 11-1M55 28q6-4 11 1" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>' + eyes +
      '<ellipse cx="38" cy="45" rx="3.5" ry="2" fill="#f19a8a" opacity=".6"/><ellipse cx="62" cy="45" rx="3.5" ry="2" fill="#f19a8a" opacity=".6"/>' +
      '<path d="M44 46q6 4 12 0" stroke="#2a1a10" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M43 50q7 16 14 0q-2 8-7 12q-5-4-7-12z" fill="#fff" stroke="#ddd" stroke-width="1"/></g></svg>';
  }

  /* ---------- 작은 그림(40×40) ---------- */
  var I = {
    /* 옛날 · 지금 물건 */
    quern: '<ellipse cx="20" cy="29" rx="15" ry="5" fill="#8a8a86"/><rect x="5" y="22" width="30" height="7" fill="#9a9a96"/><ellipse cx="20" cy="22" rx="15" ry="5" fill="#b4b4b0"/><rect x="7" y="14" width="26" height="7" fill="#a4a4a0"/><ellipse cx="20" cy="14" rx="13" ry="4.5" fill="#c4c4c0"/><circle cx="17" cy="14" r="2" fill="#6a6a66"/><path d="M31 15l7-8" stroke="#8a5a30" stroke-width="3" stroke-linecap="round"/>',
    mixer: '<path d="M11 6h18l-3 22H14z" fill="#cfe9f5" stroke="#6aa0bf" stroke-width="2"/><path d="M15 20l10-4M15 24l10-4" stroke="#6aa0bf" stroke-width="1.5"/><rect x="9" y="28" width="22" height="9" rx="3" fill="#5a6470"/><circle cx="20" cy="32.5" r="2" fill="#e05a4a"/><rect x="12" y="3" width="16" height="4" rx="1" fill="#5a6470"/>',
    oillamp: '<path d="M20 6q5 7 0 12q-5-5 0-12z" fill="#f5a623"/><path d="M20 10q2 4 0 6q-2-2 0-6z" fill="#ffe27a"/><path d="M12 19h16l-2 5H14z" fill="#a8743a"/><rect x="18.5" y="24" width="3" height="10" fill="#8a5a30"/><ellipse cx="20" cy="35" rx="9" ry="2.5" fill="#6b4220"/>',
    bulb: '<path d="M20 5a10 10 0 0 0-6 18c2 2 2 4 2 6h8c0-2 0-4 2-6A10 10 0 0 0 20 5z" fill="#ffe27a" stroke="#d9a520" stroke-width="2"/><rect x="15" y="29" width="10" height="6" rx="1.5" fill="#9a9a96"/><path d="M16 31.5h8" stroke="#6a6a66"/><path d="M17 16l3 5 3-5" stroke="#d9a520" stroke-width="1.5" fill="none"/>',
    jipsin: '<ellipse cx="20" cy="22" rx="10" ry="15" fill="#d9b86a" stroke="#a8843a" stroke-width="2"/><path d="M12 14h16M11 20h18M11 26h18M13 32h14M20 8v28" stroke="#a8843a" stroke-width="1.3"/><path d="M14 10q6-5 12 0" stroke="#8a6a2a" stroke-width="2" fill="none"/>',
    sneaker: '<path d="M4 28V18q0-4 4-4h6l4 6q6 3 14 4q5 1 5 5v1H4z" fill="#4f8ad0"/><path d="M4 30h34v4H4z" fill="#fff" stroke="#cfd6dd"/><path d="M14 19l3 3M17 18l3 3" stroke="#fff" stroke-width="1.6"/>',
    oxcart: '<path d="M3 22h20v-7H3z" fill="#a8743a"/><circle cx="12" cy="27" r="7" fill="none" stroke="#6b4220" stroke-width="2.5"/><path d="M12 20v14M5 27h14" stroke="#6b4220" stroke-width="1.5"/><path d="M23 19h4" stroke="#6b4220" stroke-width="2"/><ellipse cx="31" cy="20" rx="7" ry="5" fill="#9a6a3a"/><path d="M28 24v8M34 24v8" stroke="#7a4a2a" stroke-width="2.5"/><path d="M35 15q3-1 3-4M35 15q-1-3 1-4" stroke="#e8d8b0" stroke-width="1.6" fill="none"/>',
    car: '<path d="M5 26v-6l5-7h16l6 7h3v6z" fill="#e05a4a"/><path d="M12 14h6v6H9zM20 14h5l4 6h-9z" fill="#cfe9f5"/><circle cx="12" cy="27" r="4.5" fill="#333"/><circle cx="29" cy="27" r="4.5" fill="#333"/><circle cx="12" cy="27" r="1.6" fill="#ccc"/><circle cx="29" cy="27" r="1.6" fill="#ccc"/>',
    buchae: '<path d="M20 34L5 12q15-10 30 0z" fill="#f4e7c2" stroke="#a8843a" stroke-width="1.5"/><path d="M20 34L10 8M20 34L15 5M20 34V4M20 34L25 5M20 34L30 8" stroke="#c9a46a" stroke-width="1"/><path d="M9 14q6-2 9 2" stroke="#d24a3a" stroke-width="2" fill="none"/><circle cx="20" cy="34" r="2" fill="#8a5a30"/>',
    elecfan: '<circle cx="20" cy="15" r="11" fill="#e3f0f8" stroke="#7a9ab0" stroke-width="2"/><path d="M20 15q-2-8 3-9q2 6-3 9zM20 15q8-1 8 4q-6 1-8-4zM20 15q-5 6-9 3q2-5 9-3z" fill="#7ab0d8"/><circle cx="20" cy="15" r="2" fill="#4a6a80"/><rect x="18.5" y="26" width="3" height="7" fill="#7a9ab0"/><ellipse cx="20" cy="35" rx="8" ry="2.5" fill="#7a9ab0"/>',
    letter: '<rect x="5" y="10" width="30" height="21" rx="2" fill="#fffaf0" stroke="#a8843a" stroke-width="2"/><path d="M5 11l15 11 15-11" stroke="#a8843a" stroke-width="2" fill="none"/>',
    phone: '<rect x="12" y="4" width="16" height="32" rx="3" fill="#2f3640"/><rect x="14" y="8" width="12" height="22" fill="#7ec4e8"/><circle cx="20" cy="33" r="1.4" fill="#aaa"/>',
    /* 집 */
    choga: '<rect x="8" y="22" width="24" height="13" fill="#e9d8b4" stroke="#a8843a"/><rect x="17" y="26" width="6" height="9" fill="#8a5a30"/><path d="M3 24q17-20 34 0z" fill="#d9b25a" stroke="#a8843a" stroke-width="1.5"/><path d="M10 18q10-6 20 0" stroke="#b8902a" fill="none"/>',
    giwa: '<rect x="8" y="22" width="24" height="13" fill="#f4ead2" stroke="#8a6a4a"/><path d="M12 22v13M28 22v13" stroke="#8a3b22" stroke-width="2"/><rect x="17" y="26" width="6" height="9" fill="#c9a46a"/><path d="M2 22q4-3 6-6h24q2 3 6 6q-18-3-36 0z" fill="#4a4f5a"/><path d="M8 16q12-8 24 0z" fill="#5a606c"/><path d="M6 16h28" stroke="#3a3f48" stroke-width="2"/>',
    apt: '<rect x="9" y="4" width="22" height="32" fill="#e6e9ee" stroke="#8a96a6" stroke-width="1.5"/><g fill="#7ec4e8"><rect x="12" y="7" width="5" height="4"/><rect x="23" y="7" width="5" height="4"/><rect x="12" y="14" width="5" height="4"/><rect x="23" y="14" width="5" height="4"/><rect x="12" y="21" width="5" height="4"/><rect x="23" y="21" width="5" height="4"/></g><rect x="17" y="29" width="6" height="7" fill="#8a96a6"/>',
    igloo: '<path d="M4 32a16 16 0 0 1 32 0z" fill="#f2f8fc" stroke="#9ab8cc" stroke-width="1.5"/><path d="M6 25h28M10 18h20M14 32v-7M26 32v-7M20 25v-7M12 18v7M28 18v7" stroke="#b8d0de" stroke-width="1.2"/><path d="M15 32a5 6 0 0 1 10 0z" fill="#5a7a8a"/>',
    ger: '<path d="M5 34V22h30v12z" fill="#f4f0e4" stroke="#a8946a"/><path d="M3 22L20 10l17 12z" fill="#e8e0cc" stroke="#a8946a"/><rect x="17" y="25" width="6" height="9" fill="#d24a3a"/><path d="M5 27h30" stroke="#c94a3a" stroke-width="1.5"/>',
    stilt: '<path d="M2 32q5-3 9 0t9 0 9 0 9 0v6H2z" fill="#7ec4e8"/><path d="M10 22v12M20 22v12M30 22v12" stroke="#8a5a30" stroke-width="2"/><rect x="7" y="16" width="26" height="7" fill="#c9a46a"/><path d="M4 17L20 5l16 12z" fill="#b8902a"/>',
    loghouse: '<rect x="6" y="18" width="28" height="17" fill="#a8743a"/><path d="M6 22h28M6 26h28M6 30h28" stroke="#7a4a2a" stroke-width="1.3"/><path d="M3 19L20 6l17 13z" fill="#6b4220"/><rect x="16" y="25" width="7" height="10" fill="#5a3418"/>',
    /* 놀이 · 옷 */
    jegi: '<path d="M14 18q-4-12 2-14q2 8 2 14M20 17q0-14 4-14q1 8-2 14M25 18q6-11 9-8q-4 6-8 9" fill="#e05a4a" stroke="#b8402a" stroke-width="1"/><path d="M12 19h16l-2 6H14z" fill="#f5c842" stroke="#b88a1a"/><circle cx="20" cy="29" r="5" fill="#8a8a86"/><rect x="18" y="27" width="4" height="4" fill="#5a5a56"/>',
    yut: '<g transform="rotate(-12 20 20)"><rect x="5" y="6" width="5" height="28" rx="2.5" fill="#e8c88a" stroke="#a8843a"/><rect x="13" y="6" width="5" height="28" rx="2.5" fill="#e8c88a" stroke="#a8843a"/><rect x="21" y="6" width="5" height="28" rx="2.5" fill="#a8743a"/><rect x="29" y="6" width="5" height="28" rx="2.5" fill="#e8c88a" stroke="#a8843a"/></g><path d="M23 12l-1 3M24 20l-1 3M24 28l-1 2" stroke="#6b4220" stroke-width="1.4"/>',
    kite: '<rect x="8" y="5" width="24" height="26" fill="#fffaf0" stroke="#8a5a30" stroke-width="1.5"/><circle cx="20" cy="15" r="4.5" fill="#fffaf0" stroke="#8a5a30"/><path d="M8 5l24 26M32 5L8 31M20 5v26" stroke="#8a5a30" stroke-width=".8"/><path d="M8 5h24v4H8z" fill="#2f5f8a"/><circle cx="20" cy="15" r="2.5" fill="#d24a3a"/><path d="M20 31q-4 4 0 8" stroke="#8a5a30" fill="none"/>',
    top: '<path d="M8 14h24l-12 22z" fill="#d24a3a"/><path d="M11 19h18M14 25h12" stroke="#f5c842" stroke-width="2.5"/><ellipse cx="20" cy="14" rx="12" ry="3.5" fill="#e87a5a"/><path d="M20 10V4" stroke="#6b4220" stroke-width="3"/>',
    gat: '<ellipse cx="20" cy="27" rx="18" ry="5" fill="#2a2a2a" opacity=".85"/><path d="M12 27q0-15 8-15t8 15z" fill="#1a1a1a"/><path d="M8 29q2 8 4 9M32 29q-2 8-4 9" stroke="#1a1a1a" stroke-width="1"/>',
    jeogori: '<path d="M6 14l9-6h10l9 6-3 8-4-2v14H13V20l-4 2z" fill="#f5d95a" stroke="#b8902a"/><path d="M15 8l5 9 5-9" fill="#fffaf0" stroke="#b8902a"/><path d="M20 17l-6 6M20 17l2 12" stroke="#d24a3a" stroke-width="2.4"/><path d="M6 14l3 8M34 14l-3 8" stroke="#d24a3a" stroke-width="3"/>',
    /* 역사 알기 */
    book: '<path d="M6 8h13v26H6z" fill="#e8d8b0" stroke="#8a5a30"/><path d="M21 8h13v26H21z" fill="#f2e6c8" stroke="#8a5a30"/><path d="M9 13h7M9 17h7M9 21h7M24 13h7M24 17h7M24 21h7" stroke="#6b4220" stroke-width="1"/><path d="M19 8h2v26h-2z" fill="#8a3b22"/>',
    jar: '<path d="M12 8h16v3q8 4 8 13q0 10-16 10T4 24q0-9 8-13z" fill="#8a5a35"/><ellipse cx="20" cy="8" rx="8" ry="2.5" fill="#6b4220"/><path d="M8 20q12 4 24 0" stroke="#a8743a" stroke-width="1.5" fill="none"/><ellipse cx="14" cy="18" rx="2" ry="4" fill="#fff" opacity=".18"/>',
    dig: '<path d="M8 34l14-18" stroke="#8a5a30" stroke-width="3" stroke-linecap="round"/><path d="M22 16l4-9 5 5-9 4z" fill="#9a9a96"/><path d="M28 34l-4-14" stroke="#c9a46a" stroke-width="2.5"/><path d="M22 18q2-4 4 0l1 4h-6z" fill="#5a3418"/><path d="M3 35h34" stroke="#a8843a" stroke-width="2"/>',
    magnify: '<circle cx="17" cy="17" r="10" fill="#e3f4fa" stroke="#6b4220" stroke-width="3"/><path d="M24 24l10 10" stroke="#6b4220" stroke-width="4.5" stroke-linecap="round"/><path d="M12 13q3-4 7-3" stroke="#fff" stroke-width="2" fill="none"/>',
    clock: '<circle cx="20" cy="20" r="15" fill="#fffaf0" stroke="#8a5a30" stroke-width="2.5"/><path d="M20 20V10M20 20l7 4" stroke="#3b2a1a" stroke-width="2.5" stroke-linecap="round"/><circle cx="20" cy="20" r="2" fill="#d24a3a"/>',
    calendar: '<rect x="5" y="8" width="30" height="27" rx="3" fill="#fffaf0" stroke="#8a5a30" stroke-width="2"/><rect x="5" y="8" width="30" height="8" fill="#d24a3a"/><path d="M12 5v6M28 5v6" stroke="#6b4220" stroke-width="2.5"/><g fill="#8a5a30"><circle cx="12" cy="22" r="1.5"/><circle cx="20" cy="22" r="1.5"/><circle cx="28" cy="22" r="1.5"/><circle cx="12" cy="29" r="1.5"/><circle cx="20" cy="29" r="1.5"/></g>',
    globe: '<circle cx="20" cy="20" r="15" fill="#7ec4e8"/><path d="M10 12q5-3 8 1t-2 8q-4 1-6-3zM22 9q6 0 9 5q-3 3-6 1t-3-6zM23 22q5-1 7 3t-4 8q-3-4-3-11z" fill="#7cbf5a"/><circle cx="20" cy="20" r="15" fill="none" stroke="#2f5f8a" stroke-width="1.5"/>',
    /* 선사 */
    handaxe: '<path d="M20 3q11 9 10 22q-1 11-10 12q-9-1-10-12q-1-13 10-22z" fill="#a89a80" stroke="#6a5e48" stroke-width="1.5"/><path d="M14 14l5 4-3 5 5 3M26 12l-4 6 4 4-3 6" stroke="#7a6e58" stroke-width="1.2" fill="none"/>',
    fire: '<path d="M20 4q9 9 7 18q4-2 3-7q6 7 3 14q-3 7-13 7T7 29q-3-7 3-13q0 5 3 6q-2-9 7-18z" fill="#f28a1f"/><path d="M20 16q6 7 4 13q-1 5-4 5t-4-5q-1-6 4-13z" fill="#ffd23f"/><path d="M8 35l24-3M8 32l24 3" stroke="#6b4220" stroke-width="2.5"/>',
    spear: '<path d="M6 36L30 10" stroke="#8a5a30" stroke-width="2.6" stroke-linecap="round"/><path d="M28 6l7-1-1 7-5 3-4-4z" fill="#8a8a86" stroke="#5a5a56"/><path d="M25 14l-3-1M27 16l-1 3" stroke="#c9a46a" stroke-width="1.5"/>',
    berry: '<path d="M20 6q-2 5 0 8M20 6q5-2 7 2" stroke="#4f8a3a" stroke-width="2" fill="none"/><path d="M27 8q-4 0-7 4z" fill="#7cbf5a"/><g fill="#8a2f5a"><circle cx="15" cy="20" r="5"/><circle cx="24" cy="19" r="5"/><circle cx="19" cy="28" r="5"/><circle cx="28" cy="27" r="4"/><circle cx="11" cy="29" r="4"/></g><circle cx="14" cy="18" r="1.4" fill="#fff" opacity=".5"/>',
    fish: '<path d="M4 20q10-11 24 0q-14 11-24 0z" fill="#7ab0d8"/><path d="M28 20l8-7v14z" fill="#5a90b8"/><circle cx="11" cy="18" r="1.8" fill="#1a2a3a"/><path d="M15 15q3 5 0 10M19 14q3 6 0 12" stroke="#5a90b8" stroke-width="1.2" fill="none"/>',
    deer: '<ellipse cx="18" cy="22" rx="11" ry="6" fill="#b8743a"/><path d="M10 26v10M14 26v10M23 26v10M27 26v10" stroke="#8a5428" stroke-width="2.4"/><path d="M27 20l4-9 5 1-2 4-4 1" fill="#b8743a"/><path d="M31 11q-2-5-5-6M31 11q1-5 4-7M33 9q3-1 4 1" stroke="#6b4220" stroke-width="1.6" fill="none"/><circle cx="15" cy="20" r="1.3" fill="#fff"/><circle cx="20" cy="19" r="1.3" fill="#fff"/><circle cx="33" cy="13" r="1" fill="#222"/>',
    mammoth: '<path d="M6 30V18q0-12 15-12q11 0 13 9q2 7-1 11q-1 6-4 10" fill="#8a5a35"/><path d="M8 30v6M14 30v6M24 30v6M30 30v6" stroke="#6b4220" stroke-width="4"/><path d="M33 18q4 6 0 14q-2 3-4 2" stroke="#8a5a35" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 24q6 4 9-2" stroke="#fffaf0" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="15" r="1.4" fill="#222"/><path d="M10 12q3-3 6-1M8 18q3-2 6 0" stroke="#6b4220" stroke-width="1" fill="none"/>',
    combpot: '<path d="M8 6h24q0 14-6 24q-3 5-6 7q-3-2-6-7q-6-10-6-24z" fill="#b88a5a" stroke="#7a5a32" stroke-width="1.5"/><path d="M9 10l4 4 4-4 4 4 4-4 4 4 3-3M10 17l3 3 3-3 3 3 3-3 3 3 3-3 2 2M12 24l3 3 3-3 3 3 3-3 3 3" stroke="#6b4220" stroke-width="1.2" fill="none"/>',
    umjip: '<path d="M20 4L4 34h32z" fill="#c9a46a" stroke="#8a6a3a" stroke-width="1.5"/><path d="M20 4L12 34M20 4l8 30M20 4v30" stroke="#a8843a" stroke-width="1"/><path d="M16 34q4-10 8 0z" fill="#3a2a1a"/><path d="M2 34h36" stroke="#8a6a3a" stroke-width="2"/>',
    galdol: '<path d="M3 30q17-8 34 0v4H3z" fill="#9a9a96" stroke="#6a6a66"/><rect x="11" y="21" width="18" height="7" rx="3.5" fill="#b4b4b0" stroke="#6a6a66"/><g fill="#e8c86a"><circle cx="8" cy="28" r="1.2"/><circle cx="32" cy="28" r="1.2"/><circle cx="34" cy="30" r="1.2"/></g>',
    spindle: '<circle cx="20" cy="22" r="11" fill="#a8743a" stroke="#6b4220" stroke-width="1.5"/><circle cx="20" cy="22" r="3" fill="#f6eedb"/><path d="M20 3v35" stroke="#e8d8b0" stroke-width="2.5"/><path d="M20 3q6 2 12 0" stroke="#f2e6c8" stroke-width="1.5" fill="none"/>',
    needle: '<path d="M6 34L33 7" stroke="#f2e6c8" stroke-width="3.5" stroke-linecap="round"/><path d="M6 34L33 7" stroke="#c9b48e" stroke-width="1"/><ellipse cx="30" cy="10" rx="1.5" ry="3" transform="rotate(45 30 10)" fill="#6b4220"/><path d="M30 10q6 8 0 14t-2 12" stroke="#d24a3a" stroke-width="1.3" fill="none"/>',
    millet: '<path d="M20 38V14" stroke="#7a9a3a" stroke-width="2"/><path d="M20 26q-10-2-12-10M20 30q9-2 12-9" stroke="#7a9a3a" stroke-width="2" fill="none"/><path d="M20 14q-6-4-2-12q8 3 4 12z" fill="#e8b83a"/><g fill="#d4a020"><circle cx="18" cy="6" r="1.5"/><circle cx="20" cy="9" r="1.5"/><circle cx="17" cy="11" r="1.5"/></g>',
    rice: '<path d="M18 38q0-18 6-30" stroke="#7a9a3a" stroke-width="2" fill="none"/><g fill="#e8c84a"><ellipse cx="26" cy="9" rx="2.2" ry="3.5" transform="rotate(30 26 9)"/><ellipse cx="29" cy="14" rx="2.2" ry="3.5" transform="rotate(50 29 14)"/><ellipse cx="30" cy="20" rx="2.2" ry="3.5" transform="rotate(70 30 20)"/><ellipse cx="22" cy="13" rx="2.2" ry="3.5" transform="rotate(-10 22 13)"/><ellipse cx="24" cy="19" rx="2.2" ry="3.5" transform="rotate(20 24 19)"/></g><path d="M18 30q-8-6-10-16" stroke="#8ab84a" stroke-width="2" fill="none"/>',
    bandal: '<path d="M4 16q16-6 32 0q-4 14-16 14T4 16z" fill="#9a9a90" stroke="#6a6a60" stroke-width="1.5"/><path d="M6 17q14 3 28 0" stroke="#c4c4b8" stroke-width="1.5" fill="none"/><circle cx="16" cy="21" r="1.8" fill="#5a5a50"/><circle cx="24" cy="21" r="1.8" fill="#5a5a50"/>',
    mirror: '<circle cx="20" cy="20" r="15" fill="#b8903a" stroke="#7a6020" stroke-width="2"/><circle cx="20" cy="20" r="11" fill="none" stroke="#e8c86a" stroke-width="1.2"/><path d="M11 20h18M20 11v18M13 13l14 14M27 13L13 27" stroke="#8a6a20" stroke-width=".9"/><rect x="17" y="17" width="6" height="6" fill="#7a6020"/>',
    dagger: '<path d="M20 3q5 8 4 14q3 3 2 6q-2 3-4 10h-4q-2-7-4-10q-1-3 2-6q-1-6 4-14z" fill="#c9a24a" stroke="#7a6020" stroke-width="1.3"/><path d="M20 5v26" stroke="#8a6a20" stroke-width="1.3"/><rect x="17" y="33" width="6" height="5" fill="#6b4220"/>',
    dolmen: '<path d="M2 14q2-6 14-6h12q10 0 10 6l-2 3H4z" fill="#9a9a96" stroke="#5a5a56" stroke-width="1.5"/><path d="M8 17h7v18H7zM26 17h7l1 18h-8z" fill="#8a8a86" stroke="#5a5a56" stroke-width="1.3"/><path d="M1 36h38" stroke="#7a9a3a" stroke-width="2.5"/>',
    /* 세계 */
    pyramid: '<path d="M20 5L2 35h36z" fill="#e8c36a" stroke="#b8902a" stroke-width="1.5"/><path d="M20 5l6 30h12z" fill="#d0a64a"/><path d="M8 25h24M5 30h30M11 20h18M14 15h12" stroke="#b8902a" stroke-width=".9"/>',
    sphinx: '<path d="M4 34V26q0-4 6-4h14l2-10q1-5 6-5t6 5v14q0 4-2 8z" fill="#e0b860"/><path d="M28 9q4-3 8 0l1 12h-10z" fill="#4a6ab0"/><path d="M28 12h9M28 16h9" stroke="#e8c86a" stroke-width="1.2"/><circle cx="31" cy="15" r="1" fill="#3b2a1a"/><path d="M2 34h36" stroke="#b8902a" stroke-width="2"/>',
    mummy: '<path d="M20 3q9 0 9 9v20q0 5-9 5t-9-5V12q0-9 9-9z" fill="#e8c86a" stroke="#a8843a" stroke-width="1.5"/><path d="M14 7q6-4 12 0v8H14z" fill="#4a6ab0"/><ellipse cx="20" cy="12" rx="4" ry="4.5" fill="#d9a24a"/><path d="M12 20h16M12 24h16M12 28h16" stroke="#4a6ab0" stroke-width="1.6"/><path d="M17 11h1.5M21.5 11H23" stroke="#3b2a1a" stroke-width="1.4"/>',
    wheel: '<circle cx="20" cy="20" r="15" fill="none" stroke="#8a5a30" stroke-width="4"/><circle cx="20" cy="20" r="4" fill="#6b4220"/><path d="M20 5v30M5 20h30M9 9l22 22M31 9L9 31" stroke="#a8743a" stroke-width="2.4"/>',
    tablet: '<rect x="7" y="4" width="26" height="32" rx="4" fill="#c9966a" stroke="#8a5a35" stroke-width="1.5"/><g stroke="#6b4220" stroke-width="1.6"><path d="M11 10l3 2-3 2M16 9v6M19 10l4 2M25 9l2 4M11 19h5M18 17l2 4 2-4M25 18l3 2-3 2M12 26l3-2v5M18 25h6M26 25l2 4"/></g>',
    wheat: '<path d="M20 38V10" stroke="#c9a24a" stroke-width="1.6"/><g fill="#e8c06a"><ellipse cx="17" cy="12" rx="2.4" ry="4" transform="rotate(-25 17 12)"/><ellipse cx="23" cy="12" rx="2.4" ry="4" transform="rotate(25 23 12)"/><ellipse cx="17" cy="19" rx="2.4" ry="4" transform="rotate(-25 17 19)"/><ellipse cx="23" cy="19" rx="2.4" ry="4" transform="rotate(25 23 19)"/><ellipse cx="17" cy="26" rx="2.4" ry="4" transform="rotate(-25 17 26)"/><ellipse cx="23" cy="26" rx="2.4" ry="4" transform="rotate(25 23 26)"/><ellipse cx="20" cy="6" rx="2.2" ry="4"/></g>',
    sheep: '<g fill="#fffaf0" stroke="#c9b48e"><circle cx="12" cy="20" r="6"/><circle cx="19" cy="16" r="6"/><circle cx="26" cy="20" r="6"/><circle cx="19" cy="24" r="7"/></g><ellipse cx="31" cy="17" rx="5" ry="4" fill="#3b3b3b"/><path d="M12 28v8M18 29v8M23 29v8M28 27v8" stroke="#3b3b3b" stroke-width="2.4"/><circle cx="32" cy="16" r="1" fill="#fff"/>',
    cow: '<rect x="6" y="14" width="24" height="13" rx="6" fill="#fffaf0" stroke="#8a7a6a"/><path d="M11 16q4 2 3 7q-5 0-5-4zM21 20q4-2 6 2q-2 4-6 2z" fill="#3b3b3b"/><path d="M9 26v9M14 26v9M23 26v9M28 26v9" stroke="#6a5a4a" stroke-width="2.4"/><rect x="28" y="12" width="9" height="9" rx="3" fill="#fffaf0" stroke="#8a7a6a"/><path d="M29 12l-2-4M36 12l2-4" stroke="#c9b48e" stroke-width="2"/><ellipse cx="33" cy="20" rx="3.5" ry="2" fill="#f2b8a8"/>',
    dog: '<ellipse cx="17" cy="23" rx="11" ry="6" fill="#d0a060"/><path d="M10 27v8M14 27v8M21 27v8M25 27v8" stroke="#a8743a" stroke-width="2.6"/><circle cx="29" cy="16" r="6" fill="#d0a060"/><path d="M25 12l-2 7 4-2z" fill="#8a5a30"/><ellipse cx="35" cy="17" rx="3" ry="2.5" fill="#d0a060"/><circle cx="37" cy="16" r="1.3" fill="#222"/><circle cx="30" cy="15" r="1.1" fill="#222"/><path d="M6 21q-4-3-3-8" stroke="#d0a060" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    bison: '<path d="M5 28q-2-12 8-15q6-6 14-3q8 1 9 8q1 6-2 10z" fill="#8a3b22"/><path d="M9 28v8M15 28v8M26 28v8M31 28v8" stroke="#6b2a18" stroke-width="2.6"/><path d="M8 15q-3-4 0-7" stroke="#3b2a1a" stroke-width="2" fill="none"/><path d="M6 14q-4 4-2 9" stroke="#3b2a1a" stroke-width="3" fill="none"/>',
    hand: '<path d="M14 36q-6-6-7-13l-2-6q1-2 3 0l4 6V7q0-2 2-2t2 2v11V5q0-2 2-2t2 2v13V6q0-2 2-2t2 2v13V10q0-2 2-2t2 2v14q0 8-6 12z" fill="#c2582a" opacity=".85"/>',
    foot: '<ellipse cx="18" cy="25" rx="8" ry="11" fill="#a8743a"/><g fill="#a8743a"><circle cx="13" cy="11" r="2.6"/><circle cx="18" cy="9" r="2.4"/><circle cx="23" cy="10" r="2.2"/><circle cx="27" cy="13" r="2"/><circle cx="28" cy="17" r="1.8"/></g>',
    cave: '<path d="M2 36q0-30 18-30t18 30z" fill="#8a6a4a"/><path d="M11 36q0-17 9-17t9 17z" fill="#2a1e14"/><path d="M5 20q4-3 6 1M30 14q3-2 5 2" stroke="#6b4e32" stroke-width="1.5" fill="none"/>',
    river: '<path d="M2 12q9-6 18 0t18 0M2 21q9-6 18 0t18 0M2 30q9-6 18 0t18 0" stroke="#4f8ad0" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    boat: '<path d="M3 24h34q-4 10-15 10h-4Q7 34 3 24z" fill="#a8743a"/><path d="M20 4v20" stroke="#6b4220" stroke-width="2"/><path d="M21 6q10 7 0 16z" fill="#fffaf0" stroke="#c9b48e"/><path d="M2 36q9-3 18 0t18 0" stroke="#4f8ad0" stroke-width="2" fill="none"/>',
    stoneh: '<path d="M4 16h32v5H4z" fill="#9a9a96" stroke="#5a5a56"/><path d="M6 21h6v14H6zM17 21h6v14h-6zM28 21h6v14h-6z" fill="#8a8a86" stroke="#5a5a56"/><path d="M1 36h38" stroke="#7a9a3a" stroke-width="2.5"/>',
    sun: '<circle cx="20" cy="20" r="8" fill="#ffd23f"/><path d="M20 4v6M20 30v6M4 20h6M30 20h6M9 9l4 4M27 27l4 4M31 9l-4 4M9 31l4-4" stroke="#f5a623" stroke-width="2.4" stroke-linecap="round"/>',
    snow: '<path d="M20 4v32M6 12l28 16M34 12L6 28" stroke="#7ab0d8" stroke-width="2.6" stroke-linecap="round"/><path d="M16 7l4 4 4-4M16 33l4-4 4 4" stroke="#7ab0d8" stroke-width="2" fill="none"/>'
  };
  var NAME = { quern: '맷돌', mixer: '믹서', oillamp: '호롱불', bulb: '전등', jipsin: '짚신', sneaker: '운동화', oxcart: '소달구지', car: '자동차', buchae: '부채', elecfan: '선풍기',
    letter: '편지', phone: '휴대폰', choga: '초가집', giwa: '기와집', apt: '아파트' };
  function icon(k, s, cls) { return svg(40, 40, cls ? '<g class="' + cls + '">' + I[k] + '</g>' : I[k], 'ic', s || 1.6); }
  function fig(k, name, cls) { return '<figure class="hx-fig ' + (cls || '') + '">' + icon(k, cls === 'big' ? 2.6 : 1.6) + '<figcaption>' + name + '</figcaption></figure>'; }
  function figs(list, arrow) { return '<div class="hx-row">' + list.map(function (f) { return fig(f[0], f[1], f[2]); }).join(arrow ? '<span class="hx-arrow">›</span>' : '') + '</div>'; }
  /* 옛날 ↔ 지금 짝 그림 */
  function pairs(list) {
    return '<div class="hx-row">' + list.map(function (p) { return '<div class="hx-pair">' + fig(p[0], p[1]) + '<span class="hx-arrow">→</span>' + fig(p[2], p[3]) + '</div>'; }).join('') + '</div>';
  }

  /* 글자 카드 줄: [[큰 글씨, 작은 글씨], …] */
  function cards(list) { return '<div class="hx-cards">' + list.map(function (c, i) { return '<div class="hx-card" style="animation-delay:' + (i * 0.12) + 's"><b>' + c[0] + '</b>' + (c[1] ? '<span>' + c[1] + '</span>' : '') + '</div>'; }).join('') + '</div>'; }

  /* ---------- 연대표(가로 강물) ---------- */
  function line(items, opt) {
    opt = opt || {};
    var n = items.length, w = Math.max(240, n * 62), o = '<path d="M8 52q' + (w / 4) + '-10 ' + (w / 2 - 8) + ' 0t' + (w / 2 - 8) + ' 0" stroke="#9cc0e0" stroke-width="10" fill="none" stroke-linecap="round"/>';
    items.forEach(function (it, i) {
      var x = 30 + i * (w - 60) / Math.max(1, n - 1);
      o += '<circle cx="' + x + '" cy="52" r="7" fill="' + (it.hl ? '#d24a3a' : '#8a3b22') + '" stroke="#fffaf0" stroke-width="2"/>';
      if (it.k) o += at(x - 16, 4, 0.8, I[it.k]);
      o += txt(x, 78, 11, it.t) + (it.s ? txt(x, 92, 9, it.s, '#8a6a4a') : '');
    });
    o += txt(10, 112, 9, opt.left || '옛날', '#8a6a4a', 'start') + txt(w - 10, 112, 9, opt.right || '지금', '#8a6a4a', 'end');
    return svg(w, 118, o, 'line', 1.7);
  }

  /* ---------- 장면: 옛 마을 ---------- */
  function oldTown() {
    var o = '<rect x="0" y="0" width="280" height="170" fill="#eaf4fa"/><path d="M0 70q50-30 100-10t110-6 70 10v120H0z" fill="#cfe0b8"/><rect x="0" y="122" width="280" height="48" fill="#e7d3a2"/>';
    o += part('choga', '<rect x="18" y="88" width="70" height="36" fill="#e9d8b4" stroke="#a8843a" stroke-width="1.5"/><rect x="45" y="98" width="15" height="26" fill="#8a5a30"/><rect x="24" y="96" width="14" height="12" fill="#f6eedb" stroke="#a8843a"/>' +
      '<path d="M8 92q45-46 90 0z" fill="#d9b25a" stroke="#a8843a" stroke-width="2"/><path d="M22 80q31-16 62 0M30 70q23-10 46 0" stroke="#b8902a" stroke-width="1.5" fill="none"/>');
    o += part('giwa', '<rect x="130" y="84" width="92" height="40" fill="#f4ead2" stroke="#8a6a4a" stroke-width="1.5"/><path d="M140 84v40M212 84v40M176 84v40" stroke="#8a3b22" stroke-width="3"/>' +
      '<rect x="150" y="94" width="18" height="30" fill="#c9a46a"/><rect x="184" y="94" width="18" height="18" fill="#fffaf0" stroke="#8a6a4a"/><path d="M184 103h18M193 94v18" stroke="#8a6a4a"/>' +
      '<path d="M116 86q10-6 16-16h88q6 10 16 16q-60-8-120 0z" fill="#4a4f5a"/><path d="M132 70q44-24 88 0z" fill="#5a606c"/><path d="M128 70h96" stroke="#3a3f48" stroke-width="3"/><path d="M140 78h72" stroke="#6a707c" stroke-width="1.5"/>');
    o += part('well', '<ellipse cx="108" cy="140" rx="14" ry="5" fill="#5a7a8a"/><path d="M94 140v12q14 6 28 0v-12" fill="#a4a4a0" stroke="#6a6a66"/><path d="M96 144h24M96 149h24" stroke="#8a8a86"/><path d="M96 140V118M120 140V118M92 118h32" stroke="#8a5a30" stroke-width="3"/><path d="M108 118v14" stroke="#c9a46a" stroke-width="1.5"/><rect x="104" y="130" width="8" height="6" fill="#a8743a"/>');
    o += part('jang', '<rect x="232" y="126" width="44" height="8" fill="#b4b4b0"/>' + at(232, 98, 0.6, I.jar) + at(252, 102, 0.5, I.jar) + at(244, 108, 0.45, I.jar));
    o += part('cart', at(18, 128, 1.1, I.oxcart));
    o += part('kid', '<circle cx="190" cy="138" r="6" fill="' + SKIN + '"/><path d="M184 136q6-8 12 0" fill="#3b2a1a"/><path d="M184 144h12l2 14h-16z" fill="#f5d95a"/><path d="M186 158v8M194 158v8" stroke="#2f5f8a" stroke-width="3"/>' + at(198, 132, 0.4, I.kite));
    return svg(280, 170, o, 'scene', 1.5);
  }

  /* ---------- 장면: 한복 ---------- */
  function hanbok() {
    var o = '<rect x="0" y="0" width="240" height="180" fill="#fbf4e4"/>';
    /* 남자 */
    o += '<circle cx="70" cy="42" r="15" fill="' + SKIN + '"/><path d="M63 40h3M74 40h3" stroke="#3b2a1a" stroke-width="2"/><path d="M65 48q5 3 10 0" stroke="#3b2a1a" stroke-width="1.6" fill="none"/>';
    o += part('gat', '<ellipse cx="70" cy="30" rx="32" ry="7" fill="#1a1a1a" opacity=".88"/><path d="M58 30q0-22 12-22t12 22z" fill="#111"/><path d="M42 33q10 18 18 22M98 33q-10 18-18 22" stroke="#111" stroke-width="1.2" fill="none"/>');
    o += part('jeogori', '<path d="M46 66l16-8h16l16 8-5 18-7-3v18H58V81l-7 3z" fill="#e8f0fa" stroke="#7a9ab0" stroke-width="1.5"/><path d="M62 58l8 16 8-16" fill="#fff" stroke="#7a9ab0"/><path d="M70 74l-9 10M70 74l3 16" stroke="#2f5f8a" stroke-width="3"/>');
    o += part('baji', '<path d="M56 98h28l4 46H72l-2-26-2 26H52z" fill="#e8f0fa" stroke="#7a9ab0" stroke-width="1.5"/><path d="M52 138h16M72 138h16" stroke="#2f5f8a" stroke-width="3"/>');
    o += part('beoseon', '<path d="M52 146h16l2 10q-10 4-20 0z" fill="#fff" stroke="#999"/><path d="M72 146h16l2 10q-10 4-20 0z" fill="#fff" stroke="#999"/><path d="M48 158h22M70 158h22" stroke="#3b3b3b" stroke-width="4" stroke-linecap="round"/>');
    /* 여자 */
    o += '<circle cx="170" cy="42" r="15" fill="' + SKIN + '"/><path d="M155 42q0-20 15-20t15 20q-3-11-15-11t-15 11z" fill="#2a1e14"/><path d="M163 42h3M174 42h3" stroke="#3b2a1a" stroke-width="2"/><path d="M165 49q5 3 10 0" stroke="#d24a3a" stroke-width="1.8" fill="none"/>' +
      '<path d="M183 44q8 6 6 30" stroke="#2a1e14" stroke-width="5" fill="none"/><path d="M186 72l6 10-8-2z" fill="#d24a3a"/>';
    o += part('chima', '<path d="M150 76h40l20 76h-80z" fill="#d24a6a" stroke="#a8304a" stroke-width="1.5"/><path d="M160 80l-8 70M180 80l8 70M170 80v72" stroke="#e86a8a" stroke-width="1.2"/>');
    o += part('jeogori2', '<path d="M148 66l14-8h16l14 8-4 12-6-2v4h-24v-4l-6 2z" fill="#f5d95a" stroke="#b8902a" stroke-width="1.5"/><path d="M162 58l8 12 8-12" fill="#fffaf0" stroke="#b8902a"/><path d="M170 70l-7 14M170 70l3 18" stroke="#d24a3a" stroke-width="3"/><path d="M148 66l-2 12M192 66l2 12" stroke="#2f5f8a" stroke-width="4"/>');
    o += '<path d="M156 152q6 6 14 0M172 152q6 6 14 0" fill="#d24a3a" stroke="#a8304a"/>';
    return svg(240, 180, o, 'scene', 1.45);
  }

  /* ---------- 장면: 구석기 동굴 ---------- */
  function cave() {
    var o = '<rect x="0" y="0" width="270" height="165" fill="#f4ead2"/><rect x="0" y="125" width="270" height="40" fill="#cdb88a"/>';
    o += part('cave', '<path d="M0 130V40q30-38 80-30q40 8 44 60q2 30-4 60z" fill="#8a6a4a"/><path d="M18 130q0-58 40-58t40 58z" fill="#2a1e14"/><path d="M10 50q10-8 20-2M70 22q14-4 24 6" stroke="#6b4e32" stroke-width="2" fill="none"/>');
    o += part('fire', at(40, 98, 0.85, I.fire));
    o += part('handaxe', '<circle cx="104" cy="98" r="8" fill="#e0b080"/><path d="M98 94q6-8 12 0" fill="#4a3020"/><path d="M96 106h16l2 18H94z" fill="#a8743a"/><path d="M98 124v8M110 124v8" stroke="#e0b080" stroke-width="3"/>' + at(110, 98, 0.45, I.handaxe));
    o += part('hunter', '<circle cx="200" cy="88" r="8" fill="#e0b080"/><path d="M194 84q6-8 12 0" fill="#4a3020"/><path d="M192 96h16l3 20h-22z" fill="#8a5a30"/><path d="M193 116l-5 16M207 116l5 16" stroke="#e0b080" stroke-width="3"/>' + at(188, 66, 0.9, I.spear));
    o += part('deer', at(222, 92, 1.1, I.deer, 'bob'));
    o += part('berry', '<circle cx="150" cy="112" r="16" fill="#5a9a4a"/><circle cx="164" cy="118" r="12" fill="#6aaa5a"/>' + at(140, 98, 0.55, I.berry));
    return svg(270, 165, o, 'scene', 1.45);
  }

  /* ---------- 장면: 신석기 움집 마을 ---------- */
  function village() {
    var o = '<rect x="0" y="0" width="270" height="170" fill="#eef5ea"/><rect x="0" y="100" width="270" height="70" fill="#e0cc98"/><path d="M0 138q35-8 70 0t70 0 70 0 60 0v32H0z" fill="#7ec4e8"/>';
    o += part('umjip', '<path d="M60 20L16 104h88z" fill="#c9a46a" stroke="#8a6a3a" stroke-width="2"/><path d="M60 20L38 104M60 20l22 84M60 20v84" stroke="#a8843a" stroke-width="1.4"/><path d="M50 104q10-24 20 0z" fill="#3a2a1a"/><path d="M54 20l6-10 6 10" stroke="#8a6a3a" stroke-width="2" fill="none"/>' +
      '<path d="M112 40L88 98h48z" fill="#c9a46a" stroke="#8a6a3a" stroke-width="1.5"/><path d="M106 98q6-14 12 0z" fill="#3a2a1a"/>');
    o += part('pot', '<path d="M146 112l18 0" stroke="#cdb88a" stroke-width="4"/>' + at(140, 78, 0.8, I.combpot));
    o += part('field', '<rect x="180" y="56" width="84" height="40" rx="4" fill="#b8a06a"/>' + [0, 1, 2, 3].map(function (i) { return at(184 + i * 20, 52, 0.55, I.millet); }).join(''));
    o += part('quern', at(176, 102, 0.8, I.galdol));
    o += part('fishing', at(214, 128, 0.9, I.boat) + at(150, 140, 0.6, I.fish, 'bob') + '<path d="M232 140q-6 10-14 14" stroke="#6b4220" stroke-width="1" fill="none"/>');
    return svg(270, 170, o, 'scene', 1.45);
  }

  /* ---------- 고인돌 세우기(0~4) ---------- */
  function dolmenBuild(f) {
    var o = '<rect x="0" y="0" width="260" height="150" fill="#eef5ea"/><rect x="0" y="118" width="260" height="32" fill="#8ab85a"/>';
    function people(x, n) { var s = ''; for (var i = 0; i < n; i++) s += '<circle cx="' + (x + i * 14) + '" cy="96" r="5" fill="#e0b080"/><path d="M' + (x + i * 14 - 5) + ' 102h10l1 14h-12z" fill="#a8743a"/>'; return s; }
    if (f === 0) {
      o += '<path d="M30 118q4-26 50-26h40q24 0 24 22v4z" fill="#9a9a96" stroke="#5a5a56" stroke-width="2"/>' + [40, 70, 100, 130].map(function (x) { return '<circle cx="' + x + '" cy="122" r="5" fill="#a8743a"/>'; }).join('') +
        '<path d="M150 104h60" stroke="#c9a46a" stroke-width="2"/>' + people(160, 4) + txt(130, 20, 13, '큰 돌을 통나무 위에 굴려 옮겨요');
    } else {
      o += '<path d="M78 70h20v48H76zM158 70h20l2 48h-22z" fill="#8a8a86" stroke="#5a5a56" stroke-width="2"/>';
      if (f >= 2 && f <= 3) o += '<path d="M10 118L76 70h104l66 48z" fill="#b8905a" opacity=".92"/>';
      if (f === 3) o += '<path d="M64 70q4-18 40-18h48q28 0 28 14l-2 4z" fill="#9a9a96" stroke="#5a5a56" stroke-width="2"/>' + people(196, 3);
      if (f === 4) o += '<path d="M64 70q4-18 40-18h48q28 0 28 14l-2 4z" fill="#9a9a96" stroke="#5a5a56" stroke-width="2"/>';
      if (f === 2) o += '<path d="M200 104q10-6 20 0" stroke="#6b4220" stroke-width="2" fill="none"/>' + people(200, 3);
      if (f === 1) o += people(110, 3);
      o += txt(130, 20, 13, ['', '받침돌 두 개를 세워요', '흙을 쌓아 비탈을 만들어요', '덮개돌을 비탈 위로 끌어 올려요', '흙을 치우면 고인돌 완성!'][f]);
    }
    return svg(260, 150, o, 'scene', 1.5);
  }

  /* ---------- 신석기 농사(0~4) ---------- */
  function farm(f, crop) {
    var C = I[crop || 'millet'], o = '<rect x="0" y="0" width="260" height="150" fill="#eef5ea"/><rect x="0" y="96" width="260" height="54" fill="#b8905a"/>';
    for (var i = 0; i < 6; i++) {
      var x = 24 + i * 38;
      if (f >= 1) o += '<circle cx="' + x + '" cy="104" r="2.5" fill="#e8c06a"/>';
      if (f === 2) o += '<path d="M' + x + ' 104v-14M' + x + ' 96q-6-4-8-8M' + x + ' 94q6-4 8-8" stroke="#6aaa3a" stroke-width="2" fill="none"/>';
      if (f >= 3) o += at(x - 14, 54, 0.7, C);
    }
    if (f === 0) o += '<path d="M40 110q30-8 60 0t60 0 60 0" stroke="#8a5a30" stroke-width="3" fill="none"/><circle cx="200" cy="66" r="7" fill="#e0b080"/><path d="M194 74h12l2 20h-16z" fill="#a8743a"/><path d="M206 78l20 26" stroke="#6b4220" stroke-width="3"/><path d="M222 102l8 6-6 4z" fill="#8a8a86"/>';
    if (f === 4) o = '<rect x="0" y="0" width="260" height="150" fill="#f6eedb"/>' + at(30, 30, 2.2, crop === 'wheat' ? I.jar : I.combpot) + at(130, 60, 2, I.galdol) + txt(130, 140, 13, '거둔 곡식은 그릇에 담아 두고, 갈돌로 갈아 먹어요');
    if (f < 4) o += txt(130, 22, 13, ['땅을 일궈요', '씨앗을 뿌려요', '싹이 자라요', '이삭을 거두어요'][f]);
    return svg(260, 150, o, 'scene', 1.5);
  }

  /* ---------- 세계 지도(대륙 · 큰 강 · 인사말) ---------- */
  var CONT = {
    namerica: { name: '북아메리카', d: 'M18 30q10-14 34-16q22-2 34 8q6 8-6 14q-8 6-12 14q-6 8-14 12q-6 2-10-4q-8-8-16-12q-12-6-10-16z', c: '#9cc87a', lx: 52, ly: 36 },
    samerica: { name: '남아메리카', d: 'M70 82q10-4 20 2q10 6 8 16q-2 12-10 22q-6 10-10 14q-4-2-4-10q0-10-4-18q-6-12 0-26z', c: '#b8d27a', lx: 84, ly: 104 },
    europe: { name: '유럽', d: 'M124 24q8-8 22-6q12 2 14 10q-2 8-10 10q-8 4-16 2q-8-2-10-8z', c: '#e8c87a', lx: 140, ly: 30 },
    africa: { name: '아프리카', d: 'M124 54q10-8 28-6q16 2 20 12q4 10-2 20q-6 12-10 24q-4 10-12 10q-6-2-8-12q-2-12-10-20q-10-10-6-28z', c: '#e8a86a', lx: 148, ly: 78 },
    asia: { name: '아시아', d: 'M160 20q20-12 50-8q30 4 38 18q4 10-6 16q-10 4-12 14q-4 10-14 12q-10 2-18-2q-8-4-14 2q-8 4-12-4q-4-8-10-10q-8-4-8-14q0-10 6-24z', c: '#f2b8a0', lx: 196, ly: 36 },
    oceania: { name: '오세아니아', d: 'M222 98q10-6 24-4q10 2 10 10q0 8-10 12q-12 4-22 0q-8-4-2-18z', c: '#c8a8e0', lx: 238, ly: 106 }
  };
  function world(mode) {
    var o = '<rect x="0" y="0" width="280" height="150" rx="10" fill="#bfe0f2"/>', ks = Object.keys(CONT);
    ks.forEach(function (k) {
      var c = CONT[k], shape = '<path d="' + c.d + '" fill="' + c.c + '" stroke="#fffaf0" stroke-width="1.5"/>';
      o += mode === 'cont' ? part(k, shape + txt(c.lx, c.ly, 9, c.name)) : shape;
    });
    var kr = '<circle cx="227" cy="40" r="3.6" fill="#d24a3a" stroke="#fff" stroke-width="1.5"/>';
    o += mode === 'cont' ? part('korea', kr + '<circle cx="227" cy="40" r="7" fill="none" stroke="#d24a3a" stroke-width="1" opacity=".6"/>' + txt(236, 52, 8, '우리나라', '#8a3b22', 'start')) : kr;
    if (mode === 'river') {
      [['nile', 146, 62, '나일강'], ['meso', 166, 46, '티그리스 · 유프라테스강'], ['indus', 190, 54, '인더스강'], ['huang', 216, 40, '황허강']].forEach(function (r) {
        o += part(r[0], '<path d="M' + (r[1] - 6) + ' ' + (r[2] + 6) + 'q4-6 6-3t6-6" stroke="#2f5f8a" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="' + r[1] + '" cy="' + r[2] + '" r="6" fill="#ffd23f" stroke="#b88a1a" stroke-width="1.5"/>');
      });
    }
    if (mode === 'spread') {
      [[150, 72, 138, 32], [154, 66, 200, 40], [204, 44, 226, 40], [210, 60, 236, 100], [232, 34, 274, 12], [6, 12, 44, 28], [44, 30, 84, 100]].forEach(function (a, i) {
        o += '<path class="hx-dash" d="M' + a[0] + ' ' + a[1] + 'L' + a[2] + ' ' + a[3] + '" stroke="#d24a3a" stroke-width="2.4" stroke-dasharray="5 4" fill="none" style="animation-delay:' + (i * 0.35) + 's"/><circle cx="' + a[2] + '" cy="' + a[3] + '" r="3" fill="#d24a3a"/>';
      });
      o += '<circle cx="150" cy="74" r="7" fill="#ffd23f" stroke="#d24a3a" stroke-width="2"/>' + txt(150, 98, 9, '처음 시작', '#8a3b22');
    }
    if (mode === 'greet') {
      [['kr', 250, 64, '안녕하세요'], ['cn', 200, 26, '니하오'], ['jp', 254, 24, '곤니치와'], ['us', 50, 46, '헬로'], ['fr', 130, 14, '봉주르'], ['in', 190, 76, '나마스테'], ['ke', 166, 100, '잠보']].forEach(function (g) {
        var w = g[3].length * 9 + 10;
        o += part(g[0], '<rect x="' + (g[1] - w / 2) + '" y="' + (g[2] - 9) + '" width="' + w + '" height="14" rx="7" fill="#fffaf0" stroke="#8a5a30"/>' + txt(g[1], g[2] + 2, 9, g[3]));
      });
    }
    return svg(280, 150, o, 'scene map', 1.6);
  }

  /* ---------- 장면: 동굴 벽화 ---------- */
  function cavePaint() {
    var o = '<rect x="0" y="0" width="260" height="150" rx="16" fill="#c9a070"/><path d="M0 20q60-14 130-6t130 0V0H0zM0 130q60 14 130 6t130 0v20H0z" fill="#8a6a4a"/>';
    o += part('bison', at(20, 36, 1.8, '<g opacity=".9">' + I.bison + '</g>'));
    o += part('horse', '<g opacity=".85"><path d="M110 80q4-18 30-18q14 0 20-10l10 4q-4 10-8 14q2 14-6 20h-36q-10 0-10-10z" fill="#3b2a1a"/><path d="M118 90v18M128 90v18M146 90v18M154 88v18" stroke="#3b2a1a" stroke-width="3.5"/><path d="M110 80q-10 4-10 18" stroke="#3b2a1a" stroke-width="3" fill="none"/></g>');
    o += part('deer', at(180, 54, 1.6, '<g opacity=".85">' + I.deer.replace(/#b8743a/g, '#a8432a').replace(/#8a5428/g, '#8a3320') + '</g>'));
    o += part('hand', at(210, 14, 0.9, I.hand) + at(228, 24, 0.75, I.hand));
    o += part('torch', '<path d="M24 140l10-36" stroke="#6b4220" stroke-width="4"/>' + at(20, 84, 0.6, I.fire, 'beat'));
    return svg(260, 150, o, 'scene', 1.5);
  }

  /* ---------- 장면: 이집트 ---------- */
  function egypt() {
    var o = '<rect x="0" y="0" width="270" height="160" fill="#fbeec8"/><rect x="0" y="96" width="270" height="64" fill="#ecd08a"/>' + at(220, 6, 1, I.sun);
    o += part('pyramid', '<path d="M100 96L140 26l40 70z" fill="#e8c36a" stroke="#b8902a" stroke-width="2"/><path d="M140 26l12 70h28z" fill="#d0a64a"/><path d="M60 96l26-44 26 44z" fill="#e8c36a" stroke="#b8902a" stroke-width="1.5"/><path d="M86 52l8 44h18z" fill="#d0a64a"/>');
    o += part('sphinx', at(176, 66, 1.2, I.sphinx));
    o += part('nile', '<path d="M0 132q40-10 80 0t90 0 100 0v28H0z" fill="#4f8ad0"/><path d="M10 146q20-4 40 0M120 150q20-4 40 0" stroke="#9cc0e0" stroke-width="2" fill="none"/>');
    o += part('boat', at(40, 110, 0.9, I.boat, 'bob'));
    o += part('farm', '<rect x="196" y="108" width="70" height="20" rx="3" fill="#a8c46a"/>' + at(200, 92, 0.5, I.wheat) + at(222, 92, 0.5, I.wheat) + at(244, 92, 0.5, I.wheat));
    return svg(270, 160, o, 'scene', 1.45);
  }

  /* ---------- 피라미드 쌓기(0~3) ---------- */
  function pyrBuild(f) {
    var o = '<rect x="0" y="0" width="260" height="150" fill="#fbeec8"/><rect x="0" y="110" width="260" height="40" fill="#ecd08a"/>';
    var lv = [1, 3, 6, 9][f];
    for (var i = 0; i < lv; i++) { var w = 180 - i * 18, y = 110 - (i + 1) * 9; o += '<rect x="' + (130 - w / 2) + '" y="' + y + '" width="' + w + '" height="9" fill="#e8c36a" stroke="#b8902a"/>'; }
    if (f < 3) o += '<rect x="196" y="98" width="20" height="12" fill="#e0b860" stroke="#b8902a"/><path d="M190 112h32" stroke="#8a5a30" stroke-width="3"/><path d="M226 104l18 0" stroke="#c9a46a" stroke-width="1.5"/>' +
      [230, 244].map(function (x) { return '<circle cx="' + x + '" cy="92" r="5" fill="#c08850"/><path d="M' + (x - 5) + ' 98h10l1 12h-12z" fill="#fffaf0"/>'; }).join('');
    if (f === 3) o += '<path d="M130 20l20 9h-40z" fill="#ffd23f"/>';
    o += txt(130, 18, 13, ['돌을 네모나게 잘라요', '썰매에 실어 끌어 와요', '비탈길로 한 층씩 쌓아요', '수십 년 만에 완성!'][f]);
    return svg(260, 150, o, 'scene', 1.5);
  }

  return { svg: svg, at: at, part: part, txt: txt, I: I, NAME: NAME, icon: icon, fig: fig, figs: figs, pairs: pairs, cards: cards, line: line, guide: guide,
    oldTown: oldTown, hanbok: hanbok, cave: cave, village: village, dolmenBuild: dolmenBuild, farm: farm, world: world, cavePaint: cavePaint, egypt: egypt, pyrBuild: pyrBuild };
})();
