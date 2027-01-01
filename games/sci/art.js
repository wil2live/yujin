/* 과학공부 그림 부품. 모두 SVG 글자로 돌려줍니다. 움직임은 class(pop · drop · draw · beat …) + animation-delay(sci.css).
   살펴보기 실험에서 누를 곳은 <g data-part="이름"> 으로 감쌉니다. 스탠바이미 엔진에 맞춰 CSS 움직임만 씁니다. */
window.SciArt = (function () {
  function d(i, s) { return ' style="animation-delay:' + (i * (s || 0.1)).toFixed(2) + 's"'; }
  /* width · height 를 적어 둬야 가운데 맞춤 칸에서 0 폭으로 줄지 않음 */
  function svg(w, h, body, cls, k) { k = k || 2; return '<svg class="sa ' + (cls || '') + '" width="' + Math.round(w * k) + '" height="' + Math.round(h * k) + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + body + '</svg>'; }
  function at(x, y, s, body, cls, i) { return '<g class="' + (cls || '') + '"' + (i != null ? d(i) : '') + '><g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + body + '</g></g>'; }
  function part(id, body) { return '<g class="sp" data-part="' + id + '">' + body + '</g>'; }
  function ring(n, r, cx, cy, rx, ry, fill) {
    var o = '';
    for (var i = 0; i < n; i++) { var a = i * 360 / n; o += '<ellipse cx="' + cx + '" cy="' + (cy - r) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" transform="rotate(' + a + ' ' + cx + ' ' + cy + ')"/>'; }
    return o;
  }
  var SKIN = '#f6c9a0', SKIN2 = '#e8ad80';

  /* ---------- 안내 친구 부엉 박사 ---------- */
  function owl(mood) {
    var eyes = mood === 'happy' ?
      '<path d="M32 42q7-7 14 0M54 42q7-7 14 0" fill="none" stroke="#2a1a10" stroke-width="3.2" stroke-linecap="round"/>' :
      '<g class="ow-eyes"><circle cx="39" cy="41" r="9" fill="#fff"/><circle cx="61" cy="41" r="9" fill="#fff"/>' +
      '<circle cx="' + (mood === 'think' ? 41 : 39) + '" cy="' + (mood === 'think' ? 38 : 42) + '" r="4.6" fill="#2a1a10"/><circle cx="' + (mood === 'think' ? 63 : 61) + '" cy="' + (mood === 'think' ? 38 : 42) + '" r="4.6" fill="#2a1a10"/>' +
      '<circle cx="' + (mood === 'think' ? 42.5 : 40.5) + '" cy="' + (mood === 'think' ? 36.5 : 40.5) + '" r="1.5" fill="#fff"/><circle cx="' + (mood === 'think' ? 64.5 : 62.5) + '" cy="' + (mood === 'think' ? 36.5 : 40.5) + '" r="1.5" fill="#fff"/></g>';
    return '<svg class="ow ' + (mood || '') + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<g class="ow-wl"><path d="M23 58q-12 14-2 32q9-6 9-19z" fill="#6e5038"/></g><g class="ow-wr"><path d="M77 58q12 14 2 32q-9-6-9-19z" fill="#6e5038"/></g>' +
      '<ellipse cx="50" cy="67" rx="28" ry="27" fill="#8a6a4a"/><ellipse cx="50" cy="73" rx="18" ry="18" fill="#ecdcbc"/>' +
      '<path d="M43 68q3 3 6 0M51 68q3 3 6 0M47 75q3 3 6 0M43 82q3 3 6 0M51 82q3 3 6 0" fill="none" stroke="#c9b48e" stroke-width="1.6"/>' +
      '<path d="M40 94l3-4 3 4M54 94l3-4 3 4" stroke="#f2a33a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<g class="ow-head"><path d="M28 26L22 7L41 20Z" fill="#6e5038"/><path d="M72 26L78 7L59 20Z" fill="#6e5038"/>' +
      '<circle cx="50" cy="40" r="26" fill="#8a6a4a"/><ellipse cx="50" cy="43" rx="22" ry="18" fill="#a88560"/>' + eyes +
      '<circle cx="39" cy="41" r="11" fill="none" stroke="#2f4858" stroke-width="2.4"/><circle cx="61" cy="41" r="11" fill="none" stroke="#2f4858" stroke-width="2.4"/>' +
      '<path d="M46 51h8l-4 8z" fill="#f2a33a"/></g>' +
      '<path d="M41 61l9 4-9 4zM59 61l-9 4 9 4z" fill="#4f9a8a"/><circle cx="50" cy="65" r="2.6" fill="#2f7a6a"/></svg>';
  }

  /* ---------- 작은 그림(40×40) ---------- */
  var I = {
    bean: '<path d="M8 21c0-8 7-13 14-12s12 7 10 13c-1 4-4 3-6 7-3 5-18 3-18-8z" fill="#8e2f3a"/><ellipse cx="15" cy="17" rx="4" ry="2" fill="#fff" opacity=".35"/>',
    sunseed: '<path d="M20 5c7 6 9 17 5 27-2 4-8 4-10 0-4-10-2-21 5-27z" fill="#3a3a3a"/><path d="M20 8v25M16.5 13l1 18M23.5 13l-1 18" stroke="#ddd" stroke-width="1.3"/>',
    rice: '<ellipse cx="20" cy="21" rx="7.5" ry="14" fill="#d9b24a" stroke="#a8842a" stroke-width="1.5"/><path d="M20 7v28M20 7l-1-4" stroke="#a8842a" stroke-width="1.2"/>',
    chaff: '<ellipse cx="20" cy="21" rx="3.6" ry="14" fill="#f3e6b4" stroke="#c9b06a" stroke-width="1.5"/><path d="M20 7v28" stroke="#c9b06a" stroke-width="1"/>',
    appleseed: '<path d="M20 8c6 6 7 14 4 20-2 3-6 3-8 0-3-6-2-14 4-20z" fill="#5a3418"/><ellipse cx="18" cy="17" rx="1.5" ry="3" fill="#fff" opacity=".3"/>',
    pumpkinseed: '<ellipse cx="20" cy="20" rx="9" ry="13" fill="#f3e9c6" stroke="#cdbb86" stroke-width="2"/><ellipse cx="20" cy="20" rx="5" ry="9" fill="none" stroke="#e2d4a4" stroke-width="1.2"/>',
    beanpod: '<path d="M5 27c7 7 22 6 30-9 2-4-2-6-4-3-6 9-16 11-23 6-3-1-5 4-3 6z" fill="#7cbf5a"/><circle cx="14" cy="28" r="3" fill="#a3d886"/><circle cx="21" cy="26" r="3" fill="#a3d886"/><circle cx="27" cy="21" r="3" fill="#a3d886"/>',
    sunflower: ring(12, 11, 20, 20, 3.2, 7, '#f5c518') + '<circle cx="20" cy="20" r="8" fill="#6b4220"/><circle cx="17" cy="18" r="1" fill="#3a2410"/><circle cx="22" cy="21" r="1" fill="#3a2410"/><circle cx="20" cy="16" r="1" fill="#3a2410"/>',
    apple: '<circle cx="20" cy="23" r="12" fill="#d9453b"/><path d="M20 11q1-5 4-7" stroke="#6e3f1a" stroke-width="2" fill="none"/><ellipse cx="26" cy="8" rx="5" ry="2.5" fill="#4f9a4a"/><ellipse cx="15" cy="18" rx="3" ry="2" fill="#fff" opacity=".45"/>',
    pumpkin: '<ellipse cx="13" cy="25" rx="8" ry="10" fill="#e8892e"/><ellipse cx="27" cy="25" rx="8" ry="10" fill="#e8892e"/><ellipse cx="20" cy="25" rx="8" ry="11" fill="#f29a3a"/><path d="M20 14q0-5 3-8" stroke="#5a7a2a" stroke-width="3" fill="none" stroke-linecap="round"/>',
    maple: '<path d="M20 3l3 9 8-5-3 10 9 1-7 6 4 6-10-2-2 9-2-9-10 2 4-6-7-6 9-1-3-10 8 5z" fill="#e0573a"/><path d="M20 21v17" stroke="#a8322d" stroke-width="2"/>',
    ginkgo: '<path d="M20 30L5 13Q20 1 35 13Z" fill="#f2c94c"/><path d="M20 7v8" stroke="#fff" stroke-width="2"/><path d="M20 30v9" stroke="#b89422" stroke-width="2"/>',
    pine: '<path d="M20 38V21M20 21L9 6M20 21L15 3M20 21l5-18M20 21L31 6" stroke="#2f7a3a" stroke-width="2.2" stroke-linecap="round"/>',
    clover: '<circle cx="14" cy="15" r="7" fill="#5aa04a"/><circle cx="26" cy="15" r="7" fill="#5aa04a"/><circle cx="20" cy="24" r="7" fill="#5aa04a"/><path d="M20 26v13" stroke="#3a7a2a" stroke-width="2"/>',
    leaf: '<path d="M20 4c10 8 10 22 0 30-10-8-10-22 0-30z" fill="#6ab04c"/><path d="M20 6v32" stroke="#3f7a2a" stroke-width="1.5"/>',
    eye: '<path d="M3 20q17-15 34 0-17 15-34 0z" fill="#fff" stroke="#2a241c" stroke-width="2"/><circle cx="20" cy="20" r="6.5" fill="#5a8ad8"/><circle cx="20" cy="20" r="3.2" fill="#1a1a1a"/><circle cx="22" cy="18" r="1.3" fill="#fff"/>',
    ear: '<path d="M13 9c10-7 21 1 19 12-1 6-6 7-7 12-1 5-9 6-11 1" fill="' + SKIN + '" stroke="#b5835a" stroke-width="2"/><path d="M19 16c4-2 7 1 6 4-1 3-4 3-4 6" fill="none" stroke="#b5835a" stroke-width="2"/>',
    nose: '<path d="M20 5c-2 10-8 16-8 22 0 4 4 5 8 5s8-1 8-5c0-6-6-12-8-22z" fill="' + SKIN + '" stroke="#b5835a" stroke-width="2"/><circle cx="16" cy="28" r="1.8" fill="#8a5a3a"/><circle cx="24" cy="28" r="1.8" fill="#8a5a3a"/>',
    tongue: '<path d="M5 13q15 8 30 0q-2 19-15 21Q7 32 5 13z" fill="#a8324e"/><path d="M12 22q8-4 16 0q0 10-8 12q-8-2-8-12z" fill="#f28da0"/><path d="M20 22v8" stroke="#d9607e" stroke-width="1.2"/>',
    hand: '<g fill="' + SKIN + '"><rect x="11" y="18" width="21" height="18" rx="7"/><rect x="11" y="7" width="4.6" height="16" rx="2.3"/><rect x="16.4" y="4" width="4.6" height="18" rx="2.3"/><rect x="21.8" y="5" width="4.6" height="17" rx="2.3"/><rect x="27.2" y="9" width="4.4" height="14" rx="2.2"/>' +
      '<rect x="3" y="21" width="13" height="5" rx="2.5" transform="rotate(-35 9 23)"/></g>',
    rainbow: '<path d="M4 32a16 16 0 0 1 32 0" fill="none" stroke="#e0645a" stroke-width="4"/><path d="M8 32a12 12 0 0 1 24 0" fill="none" stroke="#f5c842" stroke-width="4"/><path d="M12 32a8 8 0 0 1 16 0" fill="none" stroke="#7cc47a" stroke-width="4"/><path d="M16 32a4 4 0 0 1 8 0" fill="none" stroke="#6aa8e0" stroke-width="4"/>',
    bell: '<path d="M20 6c-7 0-10 6-10 13v7l-4 5h28l-4-5v-7c0-7-3-13-10-13z" fill="#f5c842" stroke="#b8901e" stroke-width="2"/><circle cx="20" cy="34" r="3" fill="#b8901e"/><path d="M33 10q4 4 0 8M36 7q7 7 0 14" fill="none" stroke="#6aa8e0" stroke-width="1.8" stroke-linecap="round"/>',
    flower: ring(5, 8, 20, 18, 5.5, 7, '#f28da0') + '<circle cx="20" cy="18" r="5" fill="#f5c842"/><path d="M20 26v13" stroke="#4f9a4a" stroke-width="2.4"/>',
    lemon: '<ellipse cx="20" cy="21" rx="14" ry="10" fill="#f5e04a" stroke="#c9b01e" stroke-width="2"/><path d="M5 21H2M35 21h3" stroke="#c9b01e" stroke-width="3" stroke-linecap="round"/><ellipse cx="15" cy="17" rx="4" ry="2" fill="#fff" opacity=".5"/>',
    cotton: '<g fill="#fff" stroke="#bdbdbd" stroke-width="1.4"><circle cx="13" cy="23" r="8"/><circle cx="27" cy="24" r="8"/><circle cx="20" cy="16" r="9"/></g><ellipse cx="20" cy="25" rx="12" ry="6" fill="#fff"/>',
    mouth: '<path d="M5 20q15-12 30 0q-15 13-30 0z" fill="#e0645a"/><path d="M7 20h26" stroke="#8a2a2a" stroke-width="1.6"/>',
    esoph: '<path d="M20 3v34" stroke="#f2a0a0" stroke-width="9" stroke-linecap="round"/><path d="M20 3v34" stroke="#d9707a" stroke-width="2" stroke-dasharray="3 4"/>',
    stomach: '<path d="M15 4c0 8-8 9-8 18 0 9 9 14 17 12 8-2 11-10 8-17-3-6-9-4-11-13z" fill="#f28da0" stroke="#c2416a" stroke-width="1.8"/>',
    small: '<path d="M8 9h22q4 0 4 4t-4 4H10q-4 0-4 4t4 4h20q4 0 4 4t-4 4H8" fill="none" stroke="#f4b07a" stroke-width="5" stroke-linecap="round"/>',
    large: '<path d="M8 37V7h24v30" fill="none" stroke="#c98a5a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>',
    wet: '<path d="M10 6q-4 6 0 8 4-2 0-8zM30 4q-4 6 0 8 4-2 0-8z" fill="#6aa8e0"/>',
    soap: '<rect x="5" y="18" width="24" height="14" rx="5" fill="#f2a0b5"/><g fill="#fff" stroke="#9ec9e8" stroke-width="1.5"><circle cx="28" cy="12" r="5"/><circle cx="35" cy="20" r="3"/><circle cx="19" cy="10" r="3"/></g>',
    rub: '<g fill="' + SKIN + '"><rect x="6" y="14" width="18" height="12" rx="5" transform="rotate(-20 15 20)"/><rect x="16" y="16" width="18" height="12" rx="5" transform="rotate(20 25 22)"/></g><g fill="#fff" stroke="#9ec9e8" stroke-width="1.3"><circle cx="20" cy="12" r="3.5"/><circle cx="12" cy="31" r="2.5"/><circle cx="29" cy="32" r="3"/></g>',
    rinse: '<path d="M14 2v14M20 2v16M26 2v14" stroke="#6aa8e0" stroke-width="2.4" stroke-linecap="round"/><g fill="' + SKIN + '"><rect x="8" y="20" width="24" height="12" rx="6"/></g><path d="M8 37q3-3 6 0t6 0 6 0 6 0" fill="none" stroke="#6aa8e0" stroke-width="2"/>',
    towel: '<rect x="8" y="5" width="24" height="31" rx="3" fill="#7ec4e8"/><path d="M8 28h24M8 31.5h24" stroke="#fff" stroke-width="1.6"/><path d="M5 5h30" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/>',
    sun: ring(8, 15, 20, 20, 2.2, 4, '#f5b80f') + '<circle cx="20" cy="20" r="9" fill="#f5c842"/>',
    drop: '<path d="M20 4q-12 16-12 23a12 12 0 0 0 24 0q0-7-12-23z" fill="#6aa8e0"/><ellipse cx="15" cy="26" rx="2.5" ry="4" fill="#fff" opacity=".5"/>',
    box: '<path d="M6 14h28v22H6z" fill="#c9965a"/><path d="M6 14l5-8h18l5 8" fill="#dcae72"/><path d="M20 14v22" stroke="#a87a42" stroke-width="1.5"/>',
    germ: '<circle cx="20" cy="20" r="11" fill="#7cc47a"/><path d="M20 5v4M20 31v4M5 20h4M31 20h4M9 9l3 3M28 28l3 3M31 9l-3 3M9 31l3-3" stroke="#4f9a4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="18" r="2" fill="#1a3a1a"/><circle cx="24" cy="18" r="2" fill="#1a3a1a"/><path d="M16 24q4 3 8 0" fill="none" stroke="#1a3a1a" stroke-width="1.6"/>',
    brush: '<rect x="4" y="22" width="26" height="5" rx="2.5" fill="#6aa8e0"/><rect x="26" y="14" width="10" height="9" rx="1.5" fill="#fff" stroke="#9ec9e8" stroke-width="1.5"/><path d="M28 14v-3M31 14v-3M34 14v-3" stroke="#9ec9e8" stroke-width="1.5"/>',
    candy: '<path d="M2 15l6 5-6 5zM38 15l-6 5 6 5z" fill="#f2a0b5"/><circle cx="20" cy="20" r="9" fill="#f26d8f"/><path d="M15 17q5 6 10 0" stroke="#fff" stroke-width="1.6" fill="none"/>',
    bed: '<rect x="4" y="20" width="32" height="10" rx="2" fill="#7ec4e8"/><rect x="4" y="14" width="10" height="7" rx="3" fill="#fff" stroke="#bdbdbd"/><path d="M4 14v22M36 22v14" stroke="#8a6a4a" stroke-width="3"/><text x="24" y="14" font-size="9" font-family="Jua,sans-serif" fill="#6a7fd8">z z</text>',
    run: '<circle cx="24" cy="7" r="4.5" fill="' + SKIN + '"/><path d="M22 12l-4 12 7 5-3 9M18 24l-8 6M21 15l-8-1M22 15l9 5" stroke="#3a6fa5" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    walk: '<circle cx="20" cy="7" r="4.5" fill="' + SKIN + '"/><path d="M20 12v13l-5 12M20 25l5 12M20 15l-6 9M20 15l6 9" stroke="#3a6fa5" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    sit: '<circle cx="18" cy="7" r="4.5" fill="' + SKIN + '"/><path d="M18 12v14h12v11M18 16l8 6" stroke="#3a6fa5" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 27h16M12 27v10" stroke="#8a6a4a" stroke-width="2.4"/>',
    seedI: '<path d="M4 30h32v8H4z" fill="#8a5a32"/><ellipse cx="20" cy="33" rx="5" ry="3.5" fill="#8e2f3a"/>',
    sprout: '<path d="M4 30h32v8H4z" fill="#8a5a32"/><path d="M20 31V18" stroke="#5aa04a" stroke-width="2.5"/><ellipse cx="14" cy="18" rx="6" ry="3.4" fill="#7cc47a" transform="rotate(-20 14 18)"/><ellipse cx="26" cy="18" rx="6" ry="3.4" fill="#7cc47a" transform="rotate(20 26 18)"/>',
    grown: '<path d="M4 32h32v6H4z" fill="#8a5a32"/><path d="M20 33V6" stroke="#5aa04a" stroke-width="2.5"/><g fill="#6ab04c"><ellipse cx="13" cy="24" rx="7" ry="3.5" transform="rotate(-25 13 24)"/><ellipse cx="27" cy="20" rx="7" ry="3.5" transform="rotate(25 27 20)"/><ellipse cx="13" cy="13" rx="6" ry="3" transform="rotate(-25 13 13)"/><ellipse cx="27" cy="10" rx="6" ry="3" transform="rotate(25 27 10)"/></g>',
    bloom: '<path d="M4 32h32v6H4z" fill="#8a5a32"/><path d="M20 33V12" stroke="#5aa04a" stroke-width="2.5"/><g fill="#6ab04c"><ellipse cx="13" cy="25" rx="7" ry="3.5" transform="rotate(-25 13 25)"/><ellipse cx="27" cy="21" rx="7" ry="3.5" transform="rotate(25 27 21)"/></g>' + ring(5, 5.5, 20, 9, 3.6, 4.6, '#f2a0b5') + '<circle cx="20" cy="9" r="3" fill="#f5c842"/>',
    fruitP: '<path d="M4 32h32v6H4z" fill="#8a5a32"/><path d="M20 33V8" stroke="#5aa04a" stroke-width="2.5"/><g fill="#6ab04c"><ellipse cx="12" cy="25" rx="7" ry="3.5" transform="rotate(-25 12 25)"/><ellipse cx="28" cy="21" rx="7" ry="3.5" transform="rotate(25 28 21)"/></g><path d="M20 12c-5 3-9 12-6 16 3-2 5-9 6-16zM20 10c5 3 9 12 6 16-3-2-5-9-6-16z" fill="#7cbf5a"/>'
  };
  var NAME = { bean: '강낭콩', sunseed: '해바라기 씨', rice: '통통한 볍씨', chaff: '속이 빈 볍씨', appleseed: '사과 씨', pumpkinseed: '호박씨', beanpod: '강낭콩 꼬투리', sunflower: '해바라기', apple: '사과', pumpkin: '호박' };
  /* 그림 파일(2027-01-01): games\sci\img\sci-<이름>.jpg 가 있으면(img\list.js 의 SciImg) 그 그림. 물그릇 · 화분처럼 그림 위에 겹치는 곳(at)은 코드 그림 그대로 */
  function icon(k, s, cls) {
    var v = (window.SciImg || {})['sci-' + k];
    return v ? svg(40, 40, '<image href="games/sci/img/sci-' + k + '.jpg?v=' + v + '" width="40" height="40"/>', 'ic ph', s || 1.6).replace('<svg ', '<svg style="border-radius:14%" ') : codeIcon(k, s, cls);
  }
  function codeIcon(k, s, cls) { return svg(40, 40, cls ? '<g class="' + cls + '">' + I[k] + '</g>' : I[k], 'ic', s || 1.6); }
  function row(keys, s, gap) {
    var o = '', w = 40 + (gap || 8);
    keys.forEach(function (k, i) { o += at(i * w, 0, 1, I[k], 'pop', i); });
    return svg(keys.length * w - (gap || 8), 40, o, 'row', s || 1.6);
  }

  /* ---------- 봄 풍경(살펴보기) ---------- */
  function spring() {
    var o = '<rect x="0" y="0" width="260" height="150" rx="12" fill="#dff1fb"/><path d="M0 104q65-14 130 0t130 0V150H0z" fill="#b9df9a"/>' +
      at(212, 8, 1, I.sun, 'spin') +
      '<ellipse cx="200" cy="128" rx="34" ry="10" fill="#8cc7e8"/>';
    o += part('blossom', '<path d="M52 108V66" stroke="#8a5a32" stroke-width="7"/><path d="M52 80l-14-10M52 74l13-12" stroke="#8a5a32" stroke-width="4"/>' +
      '<g fill="#f7c6d6"><circle cx="38" cy="60" r="14"/><circle cx="56" cy="48" r="17"/><circle cx="72" cy="62" r="13"/><circle cx="50" cy="66" r="12"/></g>' +
      '<g fill="#fff"><circle cx="44" cy="54" r="2"/><circle cx="60" cy="44" r="2"/><circle cx="70" cy="60" r="2"/><circle cx="52" cy="64" r="2"/></g>');
    o += part('forsy', '<g stroke="#6a8a2a" stroke-width="1.6"><path d="M104 112q-6-18-16-24M104 112q0-20 2-30M104 112q8-16 18-22"/></g><g fill="#f5d22a"><circle cx="89" cy="88" r="3"/><circle cx="94" cy="96" r="3"/><circle cx="106" cy="83" r="3"/><circle cx="105" cy="94" r="3"/><circle cx="120" cy="90" r="3"/><circle cx="114" cy="99" r="3"/><circle cx="98" cy="104" r="3"/></g>');
    o += part('sprout', '<path d="M148 118v-10M162 120v-12M176 117v-9" stroke="#5aa04a" stroke-width="2.2"/><g fill="#7cc47a"><ellipse cx="144" cy="107" rx="5" ry="2.6"/><ellipse cx="152" cy="107" rx="5" ry="2.6"/><ellipse cx="158" cy="107" rx="5" ry="2.6"/><ellipse cx="166" cy="107" rx="5" ry="2.6"/><ellipse cx="172" cy="107" rx="5" ry="2.6"/><ellipse cx="180" cy="107" rx="5" ry="2.6"/></g>');
    o += part('butterfly', '<g class="flut"><ellipse cx="146" cy="44" rx="9" ry="12" fill="#f4b07a" transform="rotate(-25 146 44)"/><ellipse cx="162" cy="44" rx="9" ry="12" fill="#f4b07a" transform="rotate(25 162 44)"/><ellipse cx="147" cy="58" rx="6" ry="7" fill="#f2a0b5"/><ellipse cx="161" cy="58" rx="6" ry="7" fill="#f2a0b5"/><path d="M154 38v26" stroke="#3a2a1a" stroke-width="3" stroke-linecap="round"/><path d="M154 38l-5-7M154 38l5-7" stroke="#3a2a1a" stroke-width="1.4"/></g>');
    o += part('frog', '<ellipse cx="214" cy="120" rx="14" ry="9" fill="#5aa04a"/><circle cx="207" cy="111" r="5" fill="#5aa04a"/><circle cx="221" cy="111" r="5" fill="#5aa04a"/><circle cx="207" cy="111" r="2.4" fill="#1a1a1a"/><circle cx="221" cy="111" r="2.4" fill="#1a1a1a"/><path d="M208 122q6 4 12 0" stroke="#2f6a2a" stroke-width="1.6" fill="none"/>');
    return svg(260, 150, o, 'scene', 2.2);
  }

  /* ---------- 화분(자라기 · 견주기) ---------- */
  /* o: { st 0~5, dry, wilt(시듦), pale(노랗게), box(상자 씌움), water(물방울), soak(물 넘침), label } */
  function pot(x, o) {
    o = o || {};
    var st = o.st || 0, g = o.wilt ? '#b9b04a' : o.pale ? '#d9d27a' : '#6ab04c', stem = o.wilt ? '#a8a04a' : o.pale ? '#c9c27a' : '#5aa04a', h = [0, 10, 22, 34, 42, 46][st], top = 98 - h, out = '';
    var bend = o.wilt ? ' transform="rotate(14 ' + x + ' 98)"' : '';
    if (st >= 1) {
      out += '<g' + bend + '><path d="M' + x + ' 98V' + top + '" stroke="' + stem + '" stroke-width="3"/>';
      if (st === 1) out += '<ellipse cx="' + (x - 6) + '" cy="' + top + '" rx="6" ry="3.4" fill="' + g + '" transform="rotate(-20 ' + (x - 6) + ' ' + top + ')"/><ellipse cx="' + (x + 6) + '" cy="' + top + '" rx="6" ry="3.4" fill="' + g + '" transform="rotate(20 ' + (x + 6) + ' ' + top + ')"/>';
      else {
        var lv = st === 2 ? [[top + 4, 7]] : [[98 - 12, 9], [98 - 22, 8], [top + 6, 7]];
        lv.forEach(function (l, i) {
          var side = i % 2 ? 1 : -1, cx = x + side * (l[1] - 1);
          out += '<ellipse cx="' + cx + '" cy="' + l[0] + '" rx="' + l[1] + '" ry="' + (l[1] / 2.2).toFixed(1) + '" fill="' + g + '" transform="rotate(' + (side * (o.wilt ? 40 : 22)) + ' ' + cx + ' ' + l[0] + ')"/>';
          out += '<ellipse cx="' + (x - side * (l[1] - 1)) + '" cy="' + (l[0] + 4) + '" rx="' + (l[1] - 1) + '" ry="' + ((l[1] - 1) / 2.2).toFixed(1) + '" fill="' + g + '" transform="rotate(' + (-side * (o.wilt ? 40 : 22)) + ' ' + (x - side * (l[1] - 1)) + ' ' + (l[0] + 4) + ')"/>';
        });
      }
      if (st >= 4) out += ring(5, 5, x, top - 3, 3.4, 4.4, o.wilt ? '#d9b0a0' : '#f2a0b5') + '<circle cx="' + x + '" cy="' + (top - 3) + '" r="3" fill="#f5c842"/>';
      if (st >= 5) out += '<path d="M' + (x + 2) + ' ' + (top + 14) + 'c6 2 10 10 7 15-3-1-6-8-7-15z" fill="#7cbf5a"/><path d="M' + (x - 2) + ' ' + (top + 20) + 'c-6 2-10 10-7 15 3-1 6-8 7-15z" fill="#7cbf5a"/>';
      out += '</g>';
    }
    var soil = o.dry ? '#c9a77a' : '#6b4424';
    out += '<path d="M' + (x - 22) + ' 98h44l-5 30h-34z" fill="#c4683a"/><rect x="' + (x - 24) + '" y="94" width="48" height="8" rx="2" fill="#d97a48"/>' +
      '<ellipse cx="' + x + '" cy="97" rx="21" ry="3.4" fill="' + soil + '"/>';
    if (o.dry) out += '<path d="M' + (x - 10) + ' 97l4-2 3 2M' + (x + 4) + ' 96l3 2 4-1" stroke="#9a7a4a" stroke-width="1" fill="none"/>';
    if (st === 0) out += '<path d="M' + (x - 5) + ' 97.5a5 3.6 0 0 1 10 0z" fill="#8e2f3a"/>';
    if (o.soak) out += '<path d="M' + (x - 30) + ' 130q30 6 60 0" stroke="#6aa8e0" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="' + x + '" cy="97" rx="20" ry="3" fill="#6aa8e0" opacity=".8"/>';
    if (o.water) out += at(x - 30, 34, 0.5, I.drop, 'drop') + at(x + 12, 28, 0.42, I.drop, 'drop', 2);
    if (o.box) out += '<path d="M' + (x - 30) + ' 40h60v58h-60z" fill="rgba(201,150,90,.35)" stroke="#a87a42" stroke-width="2.4" stroke-dasharray="6 3"/><text x="' + x + '" y="36" text-anchor="middle" font-size="10" font-family="Jua,sans-serif" fill="#8a5a2a">상자</text>';
    if (o.sun) out += at(x + 14, 0, 0.6, I.sun, 'spin');
    if (o.label) out += '<text x="' + x + '" y="144" text-anchor="middle" font-size="11" font-family="Jua,sans-serif" fill="#2a3a36">' + o.label + '</text>';
    return out;
  }
  function pots(list) { var o = ''; list.forEach(function (p, i) { o += pot(40 + i * 86, p); }); return svg(list.length * 86 - 6, 150, o, 'pots', 2.5); }

  /* ---------- 식물의 부분(살펴보기) ---------- */
  function plantParts() {
    var o = '<rect x="0" y="112" width="170" height="68" rx="8" fill="#9a6a42"/><path d="M0 112h170" stroke="#6b4424" stroke-width="3"/>';
    o += part('root', '<g stroke="#e8d6b0" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M85 112v40M85 124l-20 16M85 130l18 18M85 140l-12 22M85 146l14 18M65 140l-10 6M103 148l10 2"/></g>');
    o += part('stem', '<path d="M85 112V40" stroke="#4f9a3a" stroke-width="6" stroke-linecap="round"/>');
    o += part('leaf', '<path d="M85 88c-20-14-40-6-48 4 14 8 34 10 48-4z" fill="#6ab04c"/><path d="M85 88L44 92" stroke="#3f7a2a" stroke-width="1.4"/>' +
      '<path d="M85 70c20-14 40-6 48 4-14 8-34 10-48-4z" fill="#6ab04c"/><path d="M85 70l41 4" stroke="#3f7a2a" stroke-width="1.4"/>');
    o += part('flower', ring(6, 13, 85, 32, 7, 10, '#f2a0b5') + '<circle cx="85" cy="32" r="7" fill="#f5c842"/>');
    return svg(170, 180, o, 'plant', 1.9);
  }
  /* 색소 탄 물에 꽂은 흰 꽃: st 0~3 */
  function cup(st) {
    var pet = ['#ffffff', '#fbd8e0', '#f5a6b8', '#e0506e'][st], streak = st ? '<path d="M40 104V40" stroke="#e0506e" stroke-width="1.6" opacity="' + (0.25 + st * 0.25) + '"/>' : '';
    var o = '<path d="M40 104V40" stroke="#5aa04a" stroke-width="4"/>' + streak +
      '<path d="M40 70c-10-6-18-2-20 3 6 4 14 4 20-3z" fill="#6ab04c"/>' +
      ring(8, 9, 40, 30, 5.4, 9, pet).replace(/fill="#ffffff"/g, 'fill="#ffffff" stroke="#d6d6d6" stroke-width=".8"') + '<circle cx="40" cy="30" r="4" fill="' + (st > 1 ? '#f28da0' : '#f5e9a8') + '"/>' +
      '<path d="M18 82h44l-5 40H23z" fill="rgba(200,230,245,.55)" stroke="#9ec9e8" stroke-width="2"/><path d="M20 94h40l-4 28H24z" fill="#e0506e" opacity=".75"/>';
    return svg(80, 126, o, 'cup');
  }
  /* 사과꽃 → 열매: st 0~4 */
  function applePlant(st) {
    var o = '<path d="M4 30q40-6 92 4" stroke="#8a5a32" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 26q-4-14 6-20" stroke="#8a5a32" stroke-width="3" fill="none"/>' +
      '<ellipse cx="72" cy="22" rx="9" ry="4" fill="#6ab04c" transform="rotate(-30 72 22)"/><ellipse cx="20" cy="22" rx="8" ry="4" fill="#6ab04c" transform="rotate(30 20 22)"/>';
    var cx = 50, cy = 52;
    o += '<path d="M50 32V44" stroke="#5a8a2a" stroke-width="2"/>';
    if (st <= 1) o += ring(5, 9, cx, cy, 6, 8, '#fbe3ea') + '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#f5c842"/>';
    if (st === 1) o += at(56, 30, 0.7, '<ellipse cx="20" cy="22" rx="9" ry="7" fill="#f5c842"/><path d="M14 18v8M20 16v12M26 18v8" stroke="#3a2a1a" stroke-width="2.4"/><ellipse cx="16" cy="12" rx="6" ry="4" fill="#fff" opacity=".8"/><ellipse cx="26" cy="12" rx="6" ry="4" fill="#fff" opacity=".8"/>', 'hover');
    if (st === 2) o += '<circle cx="50" cy="49" r="4.5" fill="#9fd47e"/>' + '<ellipse class="fall" cx="38" cy="70" rx="5" ry="3" fill="#fbe3ea"/><ellipse class="fall" style="animation-delay:.4s" cx="62" cy="76" rx="5" ry="3" fill="#fbe3ea"/>';
    if (st === 3) o += '<circle cx="50" cy="52" r="9" fill="#9fd47e"/>';
    if (st >= 4) o += '<circle cx="50" cy="56" r="14" fill="#d9453b"/><ellipse cx="45" cy="51" rx="3.4" ry="2.2" fill="#fff" opacity=".45"/>';
    return svg(100, 84, o, 'apple');
  }
  function appleCut() {
    var o = '<circle cx="40" cy="40" r="30" fill="#d9453b"/><circle cx="40" cy="40" r="26" fill="#f8efd2"/>' +
      '<path d="M40 28l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="none" stroke="#d6c38a" stroke-width="1.5"/>';
    [[40, 31], [49, 40], [40, 49], [31, 40]].forEach(function (p, i) { o += '<ellipse class="pop"' + d(i, 0.25) + ' cx="' + p[0] + '" cy="' + p[1] + '" rx="2.6" ry="4.4" fill="#5a3418" transform="rotate(' + (i * 90) + ' ' + p[0] + ' ' + p[1] + ')"/>'; });
    o += '<path d="M40 10q1-6 4-8" stroke="#6e3f1a" stroke-width="2.4" fill="none"/>';
    return svg(80, 74, o, 'cut');
  }
  function leaves() {
    var ks = ['maple', 'ginkgo', 'pine', 'clover'], o = '';
    ks.forEach(function (k, i) { o += part(k, at(i * 52, 0, 1.1, I[k])); });
    return svg(ks.length * 52, 46, o, 'leaves', 2.2);
  }

  /* ---------- 우리 몸 ---------- */
  /* hl: 빨갛게 칠할 부분, ex: 누를 부분으로 감쌈 */
  function body(o) {
    o = o || {};
    function c(p, n) { return o.hl === p ? '#f26d8f' : n; }
    function P(id, s) { return o.ex ? part(id, s) : s; }
    var s = '';
    s += P('leg', '<path d="M47 140v42M73 140v42" stroke="' + c('leg', SKIN) + '" stroke-width="13" stroke-linecap="round"/>');
    s += P('knee', '<circle cx="47" cy="161" r="6.5" fill="' + c('knee', SKIN2) + '"/><circle cx="73" cy="161" r="6.5" fill="' + c('knee', SKIN2) + '"/>');
    s += P('foot', '<ellipse cx="44" cy="188" rx="11" ry="6" fill="' + c('foot', '#e0645a') + '"/><ellipse cx="76" cy="188" rx="11" ry="6" fill="' + c('foot', '#e0645a') + '"/>');
    s += '<rect x="35" y="118" width="50" height="26" rx="6" fill="#4a6fa5"/>';
    s += P('arm', '<path d="M34 70L20 116M86 70l14 46" stroke="' + c('arm', SKIN) + '" stroke-width="12" stroke-linecap="round"/><path d="M34 70l-6 18M86 70l6 18" stroke="#7ec4e8" stroke-width="14" stroke-linecap="round"/>');
    s += P('hand', '<circle cx="18" cy="122" r="8" fill="' + c('hand', SKIN) + '"/><circle cx="102" cy="122" r="8" fill="' + c('hand', SKIN) + '"/>');
    s += '<path d="M32 66q28-10 56 0l-3 56H35z" fill="#7ec4e8"/>';
    s += P('belly', '<ellipse cx="60" cy="104" rx="15" ry="10" fill="' + c('belly', '#a6d6f0') + '"/><circle cx="60" cy="105" r="1.6" fill="#5a8aa8"/>');
    s += P('neck', '<rect x="53" y="52" width="14" height="14" rx="4" fill="' + c('neck', SKIN2) + '"/>');
    s += P('head', '<circle cx="60" cy="34" r="22" fill="' + c('head', SKIN) + '"/><path d="M38 30q4-20 22-20t22 20q-8-10-22-10t-22 10z" fill="#3a2a1a"/>' +
      '<circle cx="52" cy="36" r="2.4" fill="#2a1a10"/><circle cx="68" cy="36" r="2.4" fill="#2a1a10"/><path d="M53 45q7 5 14 0" stroke="#a8324e" stroke-width="2" fill="none" stroke-linecap="round"/>');
    return svg(120, 198, s, 'body', o.k || 1.5);
  }
  function face() {
    var o = '<circle cx="80" cy="62" r="44" fill="' + SKIN + '"/><path d="M36 56q4-40 44-40t44 40q-10-22-44-22T36 56z" fill="#3a2a1a"/>';
    o += part('ear', '<ellipse cx="36" cy="66" rx="7" ry="11" fill="' + SKIN2 + '"/><ellipse cx="124" cy="66" rx="7" ry="11" fill="' + SKIN2 + '"/>');
    o += part('eye', '<ellipse cx="64" cy="60" rx="8" ry="6" fill="#fff" stroke="#2a241c" stroke-width="1.6"/><circle cx="64" cy="60" r="3.6" fill="#2a1a10"/><ellipse cx="96" cy="60" rx="8" ry="6" fill="#fff" stroke="#2a241c" stroke-width="1.6"/><circle cx="96" cy="60" r="3.6" fill="#2a1a10"/>');
    o += part('nose', '<path d="M80 62c-2 8-6 12-6 15q0 3 6 3t6-3c0-3-4-7-6-15z" fill="' + SKIN2 + '"/>');
    o += part('tongue', '<path d="M64 88q16 8 32 0q-4 14-16 14T64 88z" fill="#a8324e"/><ellipse cx="80" cy="96" rx="7" ry="5" fill="#f28da0"/>');
    o += part('hand', at(124, 88, 1.05, I.hand));
    return svg(170, 134, o, 'face', 1.8);
  }
  function skeleton() {
    var B = '#fbf6e6', L = '#b8ab8a';
    var o = '<path d="M60 12a20 20 0 0 1 20 22q0 22-20 22T40 34a20 20 0 0 1 20-22z" fill="#6f9cb3"/><path d="M34 62q26-8 52 0l-2 60H36z" fill="#6f9cb3"/><path d="M34 66L20 118M86 66l14 52M46 122v62M74 122v62" stroke="#6f9cb3" stroke-width="16" stroke-linecap="round"/>';
    o += part('skull', '<circle cx="60" cy="30" r="17" fill="' + B + '" stroke="' + L + '" stroke-width="1.6"/><circle cx="53" cy="30" r="4" fill="#5a5040"/><circle cx="67" cy="30" r="4" fill="#5a5040"/><path d="M52 44h16" stroke="' + L + '" stroke-width="3"/>');
    o += part('spine', '<path d="M60 52v72" stroke="' + B + '" stroke-width="5" stroke-dasharray="5 2"/>');
    o += part('ribs', '<g fill="none" stroke="' + B + '" stroke-width="3.4" stroke-linecap="round"><path d="M60 66q-20 0-22 10M60 66q20 0 22 10M60 76q-18 0-20 10M60 76q18 0 20 10M60 86q-15 0-17 9M60 86q15 0 17 9"/></g>');
    o += part('armb', '<path d="M38 64L28 92l-8 26M82 64l10 28 8 26" stroke="' + B + '" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="92" r="3.4" fill="' + B + '" stroke="' + L + '"/><circle cx="92" cy="92" r="3.4" fill="' + B + '" stroke="' + L + '"/>');
    o += '<path d="M44 118q16 10 32 0l-4 10H48z" fill="' + B + '" stroke="' + L + '"/>';
    o += part('legb', '<path d="M48 126v28l-2 30M72 126v28l2 30" stroke="' + B + '" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="48" cy="154" r="4" fill="' + B + '" stroke="' + L + '"/><circle cx="72" cy="154" r="4" fill="' + B + '" stroke="' + L + '"/>');
    return svg(120, 194, o, 'skel', 1.5);
  }
  /* 팔 굽히기: a = 0(쭉 폄) ~ 140(많이 굽힘) */
  function arm(a) {
    var r = a * Math.PI / 180, ex = 92, ey = 64, fx = ex + Math.cos(-r) * 56, fy = ey + Math.sin(-r) * 56, bul = 5 + a / 14;
    var o = '<path d="M18 64H' + ex + '" stroke="' + SKIN + '" stroke-width="22" stroke-linecap="round"/>' +
      '<ellipse cx="56" cy="' + (60 - bul / 2) + '" rx="26" ry="' + bul.toFixed(1) + '" fill="#f28d8d" opacity=".85"/>' +
      '<ellipse cx="58" cy="72" rx="22" ry="' + Math.max(3, 9 - a / 20).toFixed(1) + '" fill="#e8a0a0" opacity=".6"/>' +
      '<path d="M' + ex + ' ' + ey + 'L' + fx.toFixed(1) + ' ' + fy.toFixed(1) + '" stroke="' + SKIN + '" stroke-width="18" stroke-linecap="round"/>' +
      '<circle cx="' + fx.toFixed(1) + '" cy="' + fy.toFixed(1) + '" r="11" fill="' + SKIN2 + '"/>' +
      '<path d="M18 64H' + ex + 'L' + fx.toFixed(1) + ' ' + fy.toFixed(1) + '" stroke="#fbf6e6" stroke-width="3" fill="none" stroke-dasharray="4 3" opacity=".9"/>';
    return svg(160, 126, o, 'arm', 1.8);
  }
  function heart(bpm) {
    var dur = (60 / bpm).toFixed(2);
    return svg(90, 84, '<g class="beat" style="animation-duration:' + dur + 's"><path d="M45 76C10 52 4 34 12 20s28-12 33 4c5-16 25-18 33-4s2 32-33 56z" fill="#e0505e"/><ellipse cx="28" cy="26" rx="6" ry="4" fill="#fff" opacity=".35"/></g>', 'heart');
  }
  function chest() {
    var o = '<circle cx="70" cy="28" r="22" fill="' + SKIN + '"/><path d="M28 60q42-14 84 0l-6 104H34z" fill="#d6e8f2"/>';
    o += part('nose', '<path d="M70 26c-2 6-5 9-5 11q0 2 5 2t5-2c0-2-3-5-5-11z" fill="' + SKIN2 + '"/>');
    o += part('pipe', '<path d="M70 50v36" stroke="#9ec9e8" stroke-width="8" stroke-linecap="round"/><path d="M70 86l-14 10M70 86l14 10" stroke="#9ec9e8" stroke-width="5" stroke-linecap="round"/>');
    o += part('lung', '<path d="M56 92c-14 0-22 18-20 38 1 10 18 10 22 2 3-8 2-30-2-40z" fill="#f2a0b5"/><path d="M84 92c14 0 22 18 20 38-1 10-18 10-22 2-3-8-2-30 2-40z" fill="#f2a0b5"/>');
    o += part('heart', '<g class="beat" style="animation-duration:.9s"><path d="M76 138c-14-9-16-17-12-22 3-4 9-3 12 2 3-5 9-6 12-2 4 5 2 13-12 22z" fill="#e0505e"/></g>');
    return svg(140, 170, o, 'chest', 1.7);
  }
  function digest() {
    var o = '<circle cx="70" cy="28" r="22" fill="' + SKIN + '"/><path d="M28 60q42-14 84 0l-4 120H32z" fill="#d6e8f2"/>';
    o += part('mouth', '<path d="M60 38q10 7 20 0q-4 8-10 8t-10-8z" fill="#a8324e"/>');
    o += part('esoph', '<path d="M70 46V92" stroke="#f2a0a0" stroke-width="7" stroke-linecap="round"/>');
    o += part('stomach', '<path d="M70 90c0 10 4 16 16 16 10 0 16-8 12-18-3-8-10-8-14-4-4 4-10 4-14 6z" fill="#f28da0" stroke="#c2416a" stroke-width="1.6"/>');
    o += part('large', '<path d="M46 170V118h50v52" fill="none" stroke="#c98a5a" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>');
    o += part('small', '<path d="M56 128h32q4 0 4 4t-4 4H58q-4 0-4 4t4 4h30q4 0 4 4t-4 4H58q-4 0-4 4t4 4h28" fill="none" stroke="#f4b07a" stroke-width="5" stroke-linecap="round"/>');
    return svg(140, 182, o, 'digest', 1.6);
  }
  /* 손과 세균: n 마리 */
  function germHand(n, label) {
    var pos = [[22, 30], [42, 22], [34, 46], [54, 40], [16, 52], [48, 58], [28, 64], [58, 24]], o = at(10, 10, 1.8, I.hand);
    for (var i = 0; i < n; i++) o += at(pos[i][0], pos[i][1], 0.36, I.germ, 'pop', i);
    if (label) o += '<text x="45" y="98" text-anchor="middle" font-size="10" font-family="Jua,sans-serif" fill="#2a3a36">' + label + '</text>';
    return o;
  }
  function germHands(list) { var o = ''; list.forEach(function (h, i) { o += '<g transform="translate(' + i * 96 + ' 0)">' + germHand(h[0], h[1]) + '</g>'; }); return svg(list.length * 96 - 6, 104, o, 'germs'); }
  function teeth() {
    var o = '<path d="M10 20q70-40 140 0v54q-70 28-140 0z" fill="#e0707e"/><path d="M22 34q58-30 116 0" fill="none" stroke="#c2506a" stroke-width="2"/>';
    var T = '#fffdf4', S = '#c9bfa6';
    o += part('incisor', '<g fill="' + T + '" stroke="' + S + '" stroke-width="1.4"><rect x="62" y="22" width="11" height="22" rx="3"/><rect x="74" y="21" width="11" height="23" rx="3"/><rect x="86" y="22" width="11" height="22" rx="3"/><rect x="51" y="25" width="10" height="19" rx="3"/></g>');
    o += part('canine', '<g fill="' + T + '" stroke="' + S + '" stroke-width="1.4"><path d="M38 30h11v14l-5 8-6-8z"/><path d="M99 27h11v15l-5 8-6-8z" transform="translate(1 2)"/></g>');
    o += part('molar', '<g fill="' + T + '" stroke="' + S + '" stroke-width="1.4"><rect x="12" y="38" width="13" height="16" rx="4"/><rect x="25" y="34" width="12" height="16" rx="4"/><rect x="112" y="34" width="12" height="16" rx="4"/><rect x="124" y="38" width="13" height="16" rx="4"/></g>' +
      '<path d="M16 42h5M29 38h4M116 38h4M128 42h5" stroke="' + S + '" stroke-width="1.2"/>');
    return svg(160, 86, o, 'teeth', 1.9);
  }
  /* 어금니 하나: st 0 깨끗 ~ 3 구멍 */
  function tooth(st, label) {
    var c = ['#fffdf4', '#fbf1c4', '#f3e2a8', '#efdba0'][st], o = '<path d="M14 10q16-8 32 0 6 10 2 26l-6 26q-4 6-7-2l-3-14-3 14q-3 8-7 2l-6-26q-4-16 2-26z" fill="' + c + '" stroke="#c9bfa6" stroke-width="2"/>';
    if (st >= 1) o += '<g fill="#e8d27a"><circle cx="22" cy="18" r="2"/><circle cx="34" cy="16" r="2.2"/><circle cx="28" cy="24" r="1.6"/></g>';
    if (st >= 2) o += '<ellipse cx="30" cy="20" rx="' + (st === 2 ? 4 : 7) + '" ry="' + (st === 2 ? 3 : 6) + '" fill="' + (st === 2 ? '#a8784a' : '#4a2e1a') + '"/>';
    o += st === 3 ? '<path d="M22 40q8-6 16 0" stroke="#5a4030" stroke-width="2" fill="none"/>' : '<path d="M22 37q8 6 16 0" stroke="#5a4030" stroke-width="2" fill="none"/>';
    o += '<circle cx="23" cy="31" r="1.8" fill="#5a4030"/><circle cx="37" cy="31" r="1.8" fill="#5a4030"/>';
    if (label) o += '<text x="30" y="80" text-anchor="middle" font-size="10" font-family="Jua,sans-serif" fill="#2a3a36">' + label + '</text>';
    return o;
  }
  function teethRow(list) { var o = ''; list.forEach(function (t, i) { o += '<g transform="translate(' + i * 72 + ' 0)">' + tooth(t[0], t[1]) + '</g>'; }); return svg(list.length * 72 - 12, 86, o, 'tooth'); }

  /* ---------- 물그릇(넣어 보기): placed = [{k, res:'float'|'sink'}] ---------- */
  function tank(placed) {
    var o = '<rect x="10" y="20" width="200" height="110" rx="8" fill="rgba(255,255,255,.6)" stroke="#9ec9e8" stroke-width="3"/>' +
      '<path d="M12 46q25-6 50 0t50 0 50 0 46 0V128H12z" fill="#8cc7e8" opacity=".75"/>';
    var nf = 0, ns = 0;
    (placed || []).forEach(function (p) {
      if (p.res === 'float') { o += at(22 + nf * 44, 12, 0.9, I[p.k], 'bob'); nf++; }
      else { o += at(18 + ns * 44, 90, 0.9, I[p.k], 'sink'); ns++; }
    });
    return svg(220, 136, o, 'tank', 2);
  }

  return { svg: svg, at: at, part: part, I: I, NAME: NAME, icon: icon, row: row, owl: owl, spring: spring, pot: pot, pots: pots, plantParts: plantParts, cup: cup,
    applePlant: applePlant, appleCut: appleCut, leaves: leaves, body: body, face: face, skeleton: skeleton, arm: arm, heart: heart, chest: chest, digest: digest,
    germHands: germHands, teeth: teeth, teethRow: teethRow, tank: tank };
})();
