/* 영어공부 자료(2026-12-30): 그림 · 낱말 · 임무 · 수준 진단 문제. 들려주는 영어는 모두 lines() 에 모여 녹음됨(tools\voice_collect.js → voice_rec.js rec eng). */
window.EngData = (function () {
  var K = '#2b2b33';
  function eyes(y, x) { return '<circle cx="' + -x + '" cy="' + y + '" r=".9" fill="' + K + '"/><circle cx="' + x + '" cy="' + y + '" r=".9" fill="' + K + '"/>'; }
  function p(d, f, s, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 1) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>'; }
  function ball(c) { return '<circle r="8" fill="' + c + '" stroke="' + K + '" stroke-width=".5"/>' + p('M-7,-3 Q0,1 7,-3 M-7,4 Q0,0 7,4', '', '#fff', 1.3); }
  /* 별 스티커에 있는 그림은 그대로 씀 */
  var OLD = { cat: 'a01', dog: 'a02', rabbit: 'a03', pig: 'a07', fox: 'a09', lion: 'a11', apple: 'b01', cake: 'b10', bus: 'c02', sun: 'd01', moon: 'd02', star: 'd03' };
  var ART = {
    ball: ball('#e0413a'),
    egg: p('M0,-8 C5,-8 7,1 6,4 C5,8 -5,8 -6,4 C-7,1 -5,-8 0,-8Z', '#fff3dc', '#cfa86a'),
    fish: p('M4,0 L9,-5 V5Z', '#f28a1f') + '<ellipse cx="-1" rx="7.5" ry="5" fill="#f7a53a"/><circle cx="-5" cy="-1" r="1" fill="' + K + '"/>' + p('M-1.6,-3.6 Q.6,0 -1.6,3.6', '', '#d2701a'),
    goat: p('M-3,-5 Q-4,-9 -7,-9 M3,-5 Q4,-9 7,-9', '', '#9a7a4e', 1.8) + p('M-4,-3 L-9,-1 L-4,1Z M4,-3 L9,-1 L4,1Z', '#d8cdbb') + '<ellipse cy="0" rx="4.8" ry="6" fill="#f4eee2" stroke="#b9ab92" stroke-width=".7"/>' + eyes(-1.4, 2) + p('M-1.4,5.4 L0,9.6 L1.4,5.4Z', '#c9bca4') + p('M-1,3 H1', '', '#8a6a5a'),
    hat: '<ellipse cy="5" rx="9.4" ry="2.4" fill="#2f5fa8"/>' + p('M-5.4,5 V-6 Q0,-8 5.4,-6 V5 Q0,6.6 -5.4,5Z', '#3a76c8') + p('M-5.4,2 Q0,3.6 5.4,2 V4.6 Q0,6.4 -5.4,4.6Z', '#f2c51f'),
    igloo: p('M-9,7 A9,11 0 0,1 9,7Z', '#eaf6fd', '#7fb2d6') + p('M-8.4,2.6 H8.4 M-6,-1.6 H6 M-4,2.6 V-1.6 M4,2.6 V-1.6 M0,-1.6 V-4', '', '#7fb2d6', .8) + p('M-3,7 A3,4 0 0,1 3,7Z', '#33506e'),
    jam: '<rect x="-6" y="-4" width="12" height="12" rx="2.4" fill="#d9363e"/><rect x="-6.6" y="-7.6" width="13.2" height="3.8" rx="1" fill="#f2c51f"/><rect x="-4.4" y="-1" width="8.8" height="5.6" rx="1" fill="#fff"/>' + p('M0,3.6 C-2.6,1.8 -2,0 0,.8 C2,0 2.6,1.8 0,3.6Z', '#e0413a'),
    key: '<circle cx="-4.6" r="3.6" fill="none" stroke="#d9a21a" stroke-width="2.2"/>' + p('M-1,0 H8.4 M5,0 V3.2 M8,0 V3.8', '', '#d9a21a', 2.2),
    nest: '<ellipse cx="-3" cy="-1" rx="2.4" ry="3.2" fill="#bfe3f2"/><ellipse cx="3" cy="-1" rx="2.4" ry="3.2" fill="#bfe3f2"/><ellipse cy="-2" rx="2.4" ry="3.2" fill="#d8f0fa"/>' + p('M-9,0 Q0,3.6 9,0 Q8,8 0,8 Q-8,8 -9,0Z', '#9a6a3a') + p('M-7,3 L0,5 M7,3 L-1,6.4 M-5,6 L4,3', '', '#5f3d1c', .8),
    octopus: p('M-6,2 Q-9,5 -7,8 M-3,3 Q-4,7 -2.6,8.6 M0,3 V8.8 M3,3 Q4,7 2.6,8.6 M6,2 Q9,5 7,8', '', '#b85ac0', 2.2) + '<circle cy="-2" r="6.6" fill="#cf74d6"/>' + eyes(-2, 2.2) + p('M-1.6,1 Q0,2.4 1.6,1', '', K, .7),
    queen: p('M-6,-3 Q-7,7 -4,7 H4 Q7,7 6,-3Z', '#7a4a26') + '<circle cy="1" r="5" fill="#f8d0aa"/>' + p('M-5,-3.6 L-6,-9 L-2.6,-6 L0,-9.6 L2.6,-6 L6,-9 L5,-3.6Z', '#f2c51f', '#b58a00', .6) + eyes(.6, 1.8) + p('M-1.4,3.2 Q0,4.4 1.4,3.2', '', '#c0392b', .8),
    tiger: '<circle cx="-5" cy="-5.4" r="2.4" fill="#e88a24"/><circle cx="5" cy="-5.4" r="2.4" fill="#e88a24"/><circle cy=".6" r="7" fill="#f59a32"/>' + p('M0,-6 V-3 M-2.4,-5.4 L-1.8,-3 M2.4,-5.4 L1.8,-3 M-6.8,0 H-4.4 M-6.4,2.8 H-4.4 M6.8,0 H4.4 M6.4,2.8 H4.4', '', K, 1.1) + '<ellipse cy="3.4" rx="3" ry="2.2" fill="#fff"/>' + eyes(-.6, 2.4) + p('M-.8,2.4 H.8 L0,3.4Z', '#c0392b'),
    umbrella: p('M-9,1 A9,9 0 0,1 9,1 Q6,-1 4.5,1 Q2,-1 0,1 Q-2,-1 -4.5,1 Q-6,-1 -9,1Z', '#e0413a') + p('M0,-8 V-9.4 M0,1 V7 Q0,9 2,9 Q3.6,9 3.6,7.4', '', '#6b4a2a', 1.3),
    van: p('M-9,4.6 V-5 H4 L8.6,-.6 V4.6Z', '#3f9a8a') + p('M4,-3.4 L7,-.4 H1 V-3.4Z M-7.4,-3.4 H-.6 V-.4 H-7.4Z', '#d8f0fa') + '<circle cx="-5" cy="5" r="2.4" fill="' + K + '"/><circle cx="5" cy="5" r="2.4" fill="' + K + '"/>',
    watch: '<rect x="-2.6" y="-9.6" width="5.2" height="19.2" rx="1.4" fill="#8a5a35"/><circle r="5.6" fill="#fff" stroke="#d9a21a" stroke-width="1.6"/>' + p('M0,-3.4 V0 L2.4,1.4', '', K, 1),
    yoyo: p('M3,-2 Q7,-6 3,-9.6', '', '#8a8a8a', .8) + '<circle cx="-1" cy="2" r="6.4" fill="#e0413a"/><circle cx="-1" cy="2" r="3.8" fill="#f2c51f"/><circle cx="-1" cy="2" r="1.4" fill="#fff"/>',
    zebra: p('M-4,-5 L-5.4,-9 L-1.6,-6.6Z M4,-5 L5.4,-9 L1.6,-6.6Z', '#fff', K, .6) + p('M-5,-4 Q0,-8.4 5,-4 L3.4,6 Q0,9.6 -3.4,6Z', '#fff', K, .6) + p('M0,-6.4 V-3 M-4.6,-2.6 L-2.4,-1.6 M4.6,-2.6 L2.4,-1.6 M-4.2,1 L-2,1.6 M4.2,1 L2,1.6', '', K, 1.2) + '<ellipse cy="6.4" rx="3" ry="2" fill="#6a6a72"/>' + eyes(-.6, 2.2),
    bat: p('M0,-1 C-3,-6 -7,-6 -9.6,-2 C-7,-3 -6,-1 -5.6,1 C-4,0 -3,1 -2.4,3 H2.4 C3,1 4,0 5.6,1 C6,-1 7,-3 9.6,-2 C7,-6 3,-6 0,-1Z', '#5a4a86') + p('M-2.6,-2 L-2,-6 L0,-3.6 L2,-6 L2.6,-2Z', '#6d5aa0') + '<ellipse cy="0" rx="2.8" ry="3.8" fill="#6d5aa0"/><circle cx="-1" cy="-1" r=".7" fill="#fff"/><circle cx="1" cy="-1" r=".7" fill="#fff"/>',
    map: p('M-9,-6 L-3,-8 L3,-6 L9,-8 V6 L3,8 L-3,6 L-9,8Z', '#f6e7b8', '#a8884a', .8) + p('M-3,-8 V6 M3,-6 V8', '', '#c9ab6c', .7) + p('M-6.6,4 Q-3,-2 0,1 T5,-2', '', '#e0413a', 1.1) + p('M4,-4 L6.4,-1.6 M6.4,-4 L4,-1.6', '', '#e0413a', 1.2),
    bag: p('M-3.6,-3 V-5.4 Q0,-9.6 3.6,-5.4 V-3', '', '#8a3a50', 1.6) + '<rect x="-7.4" y="-3.6" width="14.8" height="11.4" rx="2.4" fill="#d9587a"/><rect x="-4.4" y="1" width="8.8" height="4.6" rx="1" fill="#f3a3b6"/>',
    pin: p('M0,1 V9', '', '#8a94a4', 1.4) + '<circle cy="-3.6" r="4.6" fill="#e0413a"/><circle cx="-1.6" cy="-5.2" r="1.2" fill="#fff" opacity=".7"/>',
    bed: p('M-9,-5 V7 M9,0 V7', '', '#7a4f2a', 1.8) + '<rect x="-8.4" y="0" width="17" height="4.6" fill="#5b9bd5"/><rect x="-7.6" y="-3" width="5.4" height="3.2" rx="1.2" fill="#fff" stroke="#9fb4c8" stroke-width=".6"/>',
    pen: '<g transform="rotate(40)"><rect x="-1.7" y="-9" width="3.4" height="13" rx="1" fill="#2f6fb5"/>' + p('M-1.7,4 H1.7 L0,8.6Z', '#d8dde4', '#5a6b80', .5) + p('M2.2,-8 V-3', '', '#1f4a80', 1) + '</g>',
    net: p('M0,1 L-7,9', '', '#8a5a35', 1.8) + p('M-3,-1 Q-2,-9 4,-8 Q9.6,-6 7,1 Q2,4 -3,-1Z', '#eef7ff', '#4f7da8', 1.2) + p('M-1,-5 L6,2 M2,-8 L8,-2 M-2,-1 L6,-7.6 M2,2 L8.4,-4', '', '#4f7da8', .6),
    hen: p('M-2,-6 Q-1.4,-9 0,-7 Q1.4,-9 2,-6Z', '#e0413a') + '<circle cy="-3" r="3.8" fill="#fff" stroke="#b9ab92" stroke-width=".6"/><ellipse cy="3.4" rx="7" ry="5" fill="#fff" stroke="#b9ab92" stroke-width=".6"/>' + eyes(-3.6, 1.5) + p('M-1,-2.4 H1 L0,-.8Z', '#f28a1f') + p('M-4,3 Q-2,6 0,3', '', '#b9ab92', .8) + p('M-1.6,8.4 V9.6 M1.6,8.4 V9.6', '', '#f28a1f', 1),
    box: p('M-7.6,-3 H7.6 V8 H-7.6Z', '#cf9a5c', '#8a6030', .7) + p('M-7.6,-3 L-9.4,-7 L-1.4,-6 L0,-3 L1.4,-6 L9.4,-7 L7.6,-3Z', '#e3b77e', '#8a6030', .7),
    pot: '<rect x="-6.6" y="-2.6" width="13.2" height="9.6" rx="2" fill="#7c8796"/><rect x="-7.6" y="-4.6" width="15.2" height="2.4" rx="1" fill="#5d6878"/><circle cy="-6" r="1.3" fill="' + K + '"/>' + p('M-6.6,1 H-9 M6.6,1 H9', '', '#5d6878', 1.8),
    log: '<rect x="-7" y="-4" width="14" height="8" fill="#93633a"/><ellipse cx="7" rx="2.4" ry="4" fill="#e3bd86" stroke="#7a4f2a" stroke-width=".6"/><ellipse cx="7" rx="1.1" ry="2" fill="none" stroke="#a8763e" stroke-width=".6"/><ellipse cx="-7" rx="2.4" ry="4" fill="#93633a"/>' + p('M-6,-1.4 H2 M-3,1.6 H4', '', '#6b4524', .8),
    mop: p('M0,-9.6 V2', '', '#b98a4e', 1.6) + '<rect x="-4" y="1" width="8" height="2" rx=".8" fill="#2f6fb5"/>' + p('M-3.4,3 Q-6,6 -6,8.6 M-1.4,3 Q-2,6 -2.4,9 M1.4,3 Q2,6 2.4,9 M3.4,3 Q6,6 6,8.6 M0,3 V9', '', '#a9c4dc', 1.8),
    cup: p('M5,-3 Q10,-3 9,1 Q8,4 4,3.6', '', '#2f8a7a', 1.6) + p('M-6.6,-6 H5.6 L4.4,7 H-5.4Z', '#46b3a0') + '<ellipse cx="-.5" cy="-6" rx="6.1" ry="1.6" fill="#dff5f0"/>',
    bug: p('M-5,-2 L-9,-4 M-5.6,1 H-9.4 M-5,4 L-8.6,6.4 M5,-2 L9,-4 M5.6,1 H9.4 M5,4 L8.6,6.4 M-1.4,-6 L-3.4,-9 M1.4,-6 L3.4,-9', '', K, 1) + '<circle cy="-4.6" r="2.8" fill="' + K + '"/><ellipse cy="2" rx="5.8" ry="6" fill="#e0413a"/>' + p('M0,-4 V8', '', K, .9) + '<circle cx="-2.8" r="1.2" fill="' + K + '"/><circle cx="2.8" r="1.2" fill="' + K + '"/><circle cx="-2.4" cy="4.4" r="1.2" fill="' + K + '"/><circle cx="2.4" cy="4.4" r="1.2" fill="' + K + '"/>',
    nut: p('M-6,-1 Q-5,8.6 0,9 Q5,8.6 6,-1Z', '#c98a4a') + p('M-7,-1 Q-6,-6.6 0,-6.6 Q6,-6.6 7,-1Z', '#7a4f2a') + p('M0,-6.6 V-9', '', '#7a4f2a', 1.4),
    tub: '<circle cx="-4" cy="-3" r="2.4" fill="#fff" stroke="#8fc4e8" stroke-width=".6"/><circle cx="-.6" cy="-4" r="3" fill="#fff" stroke="#8fc4e8" stroke-width=".6"/><circle cx="3" cy="-3" r="2.2" fill="#fff" stroke="#8fc4e8" stroke-width=".6"/>' + p('M-9,-2 H9 Q8.6,6 4,6 H-4 Q-8.6,6 -9,-2Z', '#7db8e6', '#3f78a8', .7) + p('M-5,6 L-6,8.6 M5,6 L6,8.6', '', '#3f78a8', 1.3)
  };
  /* 그림 속만(다른 그림에 넣어 쓰기) · at = 자리와 크기 */
  function body(k) { var s; return ART[k] || ((s = window.PG_REWARD.byId(OLD[k] || k)) ? s.art : ''); }
  function at(k, x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + body(k) + '</g>'; }
  /* 3~5단계 자료(more.js) */
  var MORE = window.EngMore({ p: p, K: K, at: at, body: body, add: function (o) { for (var k in o) ART[k] = o[k]; } }), ITEM = MORE.ITEM;
  function wrap(body) { return '<svg class="en-pic" viewBox="-10 -10 20 20" aria-hidden="true">' + body + '</svg>'; }
  /* 그림 파일(2027-01-01): games\eng\img\eng-<이름>.jpg 가 있으면(img\list.js 의 EngImg) 그 그림을 svg 안에 넣음 — 크기 모양(css)은 코드 그림과 같음. 이야기 질문(q)은 같은 쪽의 그림 */
  function photo(k) {
    var I = window.EngImg || {}, x = ITEM[k], n, i;
    if (x && x.q) for (i in ITEM) if (!ITEM[i].q && ITEM[i].art && ITEM[i].art === x.art) { k = i; break; }
    n = 'eng-' + k.replace(/_/g, '-');
    return I[n] ? '<svg class="en-pic en-ph" viewBox="-10 -10 20 20" aria-hidden="true"><image href="games/eng/img/' + n + '.jpg?v=' + I[n] + '" x="-10" y="-10" width="20" height="20"/></svg>' : '';
  }
  function pic(k) { return photo(k) || codePic(k); }
  function codePic(k) { return ITEM[k] && ITEM[k].art ? wrap(ITEM[k].art) : ITEM[k] && ITEM[k].talk ? '' : ART[k] ? wrap(ART[k]) : window.PG_REWARD.art(OLD[k], 'en-pic'); }
  function many(k, n) { return '<span class="en-many">' + new Array(n + 1).join(pic(k)) + '</span>'; }
  var BALL = { red: '#e0413a', blue: '#2f6fd5', green: '#3a9a4a', yellow: '#f2c51f' };

  /* 안내 친구: 따라 말하기를 좋아하는 앵무새 코코 */
  function parrot(mood) {
    var eye = mood === 'happy' ? '<path d="M52 34q5-6 10 0" fill="none" stroke="#2b2b33" stroke-width="3" stroke-linecap="round"/>' : '<circle cx="57" cy="33" r="7" fill="#fff"/><circle cx="' + (mood === 'think' ? 59 : 58) + '" cy="' + (mood === 'think' ? 30 : 34) + '" r="3.6" fill="#2b2b33"/>';
    return '<svg class="pr ' + (mood || '') + '" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 72L14 96l12-4 4 6 12-20z" fill="#2f6fd5"/><ellipse cx="48" cy="60" rx="24" ry="29" fill="#e0413a"/><ellipse cx="56" cy="66" rx="13" ry="19" fill="#ffd98a"/>' +
      '<path class="pr-w" d="M34 48q-16 14-10 36 18-4 20-26z" fill="#2f8a4f"/><circle cx="52" cy="32" r="21" fill="#e0413a"/><path d="M44 13q-4-10 4-11-1 5 5 9z" fill="#f2c51f"/><ellipse cx="59" cy="34" rx="12" ry="11" fill="#fff3dc"/>' + eye +
      '<path d="M68 30q14 2 10 16-6 0-12-6z" fill="#f2a33a"/><path d="M44 88v7M54 88v7" stroke="#f2a33a" stroke-width="4" stroke-linecap="round"/></svg>';
  }

  /* ---------- 임무 ---------- */
  var ABC = { a: 'apple', b: 'ball', c: 'cat', d: 'dog', e: 'egg', f: 'fish', g: 'goat', h: 'hat', i: 'igloo', j: 'jam', k: 'key', l: 'lion', m: 'moon', n: 'nest', o: 'octopus', p: 'pig', q: 'queen', r: 'rabbit', s: 'sun', t: 'tiger', u: 'umbrella', v: 'van', w: 'watch', x: 'fox', y: 'yoyo', z: 'zebra' };
  var KO = { apple: '사과', ball: '공', cat: '고양이', dog: '개', egg: '달걀', fish: '물고기', goat: '염소', hat: '모자', igloo: '얼음집', jam: '잼', key: '열쇠', lion: '사자', moon: '달', nest: '둥지', octopus: '문어', pig: '돼지', queen: '여왕', rabbit: '토끼', sun: '해', tiger: '호랑이', umbrella: '우산', van: '승합차', watch: '손목시계', fox: '여우', yoyo: '요요', zebra: '얼룩말',
    bat: '박쥐', map: '지도', bag: '가방', pin: '핀', bed: '침대', pen: '펜', net: '그물', hen: '암탉', box: '상자', pot: '냄비', log: '통나무', mop: '대걸레', bus: '버스', cup: '컵', bug: '벌레', nut: '견과', tub: '욕조', star: '별' };
  function en(k) { return k === 'yoyo' ? 'yo-yo' : k; }
  var MISSIONS = [
    { id: 'a1', lv: 1, name: 'A부터 G까지', pic: 'apple', items: 'abcdefg'.split('') },
    { id: 'a2', lv: 1, name: 'H부터 N까지', pic: 'moon', items: 'hijklmn'.split('') },
    { id: 'a3', lv: 1, name: 'O부터 U까지', pic: 'octopus', items: 'opqrstu'.split('') },
    { id: 'a4', lv: 1, name: 'V부터 Z까지', pic: 'zebra', items: 'vwxyz'.split('') },
    { id: 'w1', lv: 2, name: 'a 가 든 낱말', pic: 'bat', items: ['cat', 'hat', 'bat', 'map', 'bag', 'van'] },
    { id: 'w2', lv: 2, name: 'i · e 가 든 낱말', pic: 'hen', items: ['pig', 'pin', 'bed', 'pen', 'net', 'hen'] },
    { id: 'w3', lv: 2, name: 'o 가 든 낱말', pic: 'fox', items: ['dog', 'box', 'fox', 'pot', 'log', 'mop'] },
    { id: 'w4', lv: 2, name: 'u 가 든 낱말', pic: 'bug', items: ['sun', 'bus', 'cup', 'bug', 'nut', 'tub'] }
  ].concat(MORE.MISSIONS);
  var LEVELS = [
    { name: '소리', desc: '알파벳 이름과 소리', open: true },
    { name: '낱말 읽기', desc: 'cat, sun 같은 짧은 낱말', open: true },
    { name: '낱말과 표현', desc: '자주 쓰는 낱말, 짧은 인사말', open: true },
    { name: '문장', desc: 'I like apples. 같은 문장', open: true },
    { name: '짧은 이야기', desc: '여섯 문장 이야기 읽기', open: true }
  ];
  function isLetter(k) { return k.length === 1; }
  /* 낱말 · 문장 · 이야기 하나의 정보: {lv, en, ko, say …}. 모르는 것(예전 기록)이면 null */
  function info(k) {
    if (ITEM[k]) return ITEM[k];
    var w = isLetter(k) ? ABC[k] : k; return KO[w] ? { lv: isLetter(k) ? 1 : 2, en: en(w), ko: KO[w], say: sayCard(k) } : null;
  }
  function sayCard(k) { return ITEM[k] ? ITEM[k].say : isLetter(k) ? (k === 'x' ? 'Fox ends with X.' : k.toUpperCase() + ' is for ' + en(ABC[k]) + '.') : en(k) + '.'; }
  function sayFind(k) { return 'Find the letter ' + k.toUpperCase() + '.'; }
  function sayWord(k) { return ITEM[k] ? ITEM[k].say : en(isLetter(k) ? ABC[k] : k) + '.'; }

  /* ---------- 수준 진단 문제 ---------- */
  function hear(k, o) { return { ask: '잘 듣고 알맞은 그림을 골라요', say: en(k) + '.', c: [k].concat(o).map(pic), pic: true }; }
  function hearH(say, c) { return { ask: '잘 듣고 알맞은 그림을 골라요', say: say, c: c, pic: true }; }
  function mean(say, c) { return { ask: '잘 듣고 무슨 뜻인지 골라요', say: say, c: c }; }
  function story(say, ask, c) { return { ask: '이야기를 듣고 답해요. ' + ask, say: say, c: c }; }
  function letter(k, o) { return { ask: '들려주는 글자를 골라요', say: sayFind(k), c: [k].concat(o).map(function (x) { return x.toUpperCase(); }), abc: true }; }
  function small(k, o) { return { ask: '같은 글자의 <b>작은 글자</b>를 골라요', show: k.toUpperCase(), c: [k].concat(o), abc: true }; }
  function spell(k, o) { return { ask: '들려주는 낱말을 찾아요', say: k + '.', c: [k].concat(o), abc: true }; }
  function read(k, o) { return { ask: '이 낱말을 읽고 그림을 골라요', show: k, c: [k].concat(o).map(pic), pic: true }; }
  function word(w, c) { return { ask: '이 낱말은 무슨 뜻일까요?', show: w, c: c }; }
  function sent(s, c) { return { ask: '이 문장은 무슨 뜻일까요?', show: s, small: true, c: c }; }
  function text(s, ask, c) { return { ask: '글을 읽고 답해요. ' + ask, show: s, small: true, c: c }; }
  function balls(c) { return [c].concat(Object.keys(BALL).filter(function (x) { return x !== c; })).map(function (x) { return wrap(ball(BALL[x])); }); }

  var LEVEL = {
    id: 'english', name: '영어공부', guide: parrot, levels: LEVELS, max: 12,
    hello: '안녕! 나는 앵무새 <b>코코</b>야. 영어 탐험을 떠나기 전에 배낭을 채우자. 어디서부터 가면 좋을지 같이 알아볼까?',
    tracks: [
      { id: 'listen', name: '듣기', start: 1, rungs: [
        [hear('dog', ['cat', 'fish', 'pig']), hear('apple', ['egg', 'ball', 'cup']), hear('bus', ['bed', 'hat', 'box'])],
        [hearH('A blue ball.', balls('blue')), hearH('Three stars.', [many('star', 3), many('star', 2), many('star', 1), many('star', 4)]), hearH('A yellow ball.', balls('yellow'))],
        [mean('What is your name?', ['이름이 뭐예요?', '몇 살이에요?', '어디에 살아요?', '무엇을 좋아해요?']), mean('Open the door, please.', ['문을 열어 주세요', '문을 닫아 주세요', '책을 펴 주세요', '자리에 앉아 주세요']), mean('How old are you?', ['몇 살이에요?', '이름이 뭐예요?', '기분이 어때요?', '지금 몇 시예요?'])],
        [mean('The cat is under the table.', ['고양이가 탁자 아래에 있어요', '고양이가 탁자 위에 있어요', '고양이가 의자 아래에 있어요', '강아지가 탁자 아래에 있어요']), mean('I go to school by bus.', ['나는 버스를 타고 학교에 가요', '나는 걸어서 학교에 가요', '나는 버스를 타고 집에 가요', '나는 학교에서 버스를 봐요']), mean('She can swim, but she cannot ski.', ['수영은 하지만 스키는 못 타요', '스키는 타지만 수영은 못 해요', '수영도 스키도 할 수 있어요', '수영도 스키도 못 해요'])],
        [story('Tom was hungry. He opened the box, but it was empty. So he went to the store.', '톰은 왜 가게에 갔을까요?', ['상자에 먹을 것이 없어서', '상자를 새로 사려고', '친구를 만나려고', '배가 불러서']), story('It was raining. Amy could not find her umbrella. Her brother gave her his coat.', '오빠는 에이미에게 무엇을 주었나요?', ['외투', '우산', '모자', '장화']), story('Ben planted a seed. He gave it water every day. Last week, he saw a small green leaf.', '벤은 지난주에 무엇을 보았나요?', ['작은 초록 잎', '빨간 꽃', '큰 나무', '작은 씨앗'])]
      ] },
      { id: 'sound', name: '글자와 소리', rungs: [
        [letter('b', ['d', 'p', 'r']), small('g', ['q', 'j', 'a']), letter('m', ['n', 'w', 'h'])],
        [spell('cat', ['cup', 'hat', 'cot']), spell('pen', ['pin', 'hen', 'pet']), spell('bug', ['bag', 'big', 'rug'])]
      ] },
      { id: 'word', name: '낱말', rungs: [
        [read('sun', ['moon', 'bus', 'nut']), read('pig', ['pin', 'dog', 'bag']), read('box', ['fox', 'bed', 'log'])],
        [word('water', ['물', '날씨', '겨울', '창문']), word('school', ['학교', '의자', '가게', '수영']), word('friend', ['친구', '과일', '금요일', '가족'])]
      ] },
      { id: 'sentence', name: '문장 읽기', rungs: [
        [sent('I like apples.', ['나는 사과를 좋아해요', '나는 사과를 먹었어요', '나는 사과가 없어요', '사과는 빨개요']), sent('The dog is in the box.', ['개가 상자 안에 있어요', '개가 상자 위에 있어요', '개가 상자 옆에 있어요', '상자가 개 위에 있어요']), sent('He has two red hats.', ['그는 빨간 모자가 두 개 있어요', '그는 파란 모자가 두 개 있어요', '그녀는 빨간 모자가 두 개 있어요', '그는 빨간 모자가 세 개 있어요'])],
        [text('Mia has a small bird. It is yellow. The bird sings every morning. Mia wakes up and smiles.', '미아는 아침에 왜 웃을까요?', ['새의 노래를 들어서', '새가 날아가서', '늦잠을 자서', '학교에 안 가서']), text('Sam wants to play outside. But it is snowing and very cold. He puts on his coat and gloves. Then he makes a snowman.', '샘은 밖에 나가기 전에 무엇을 했나요?', ['외투를 입고 장갑을 꼈어요', '눈사람을 만들었어요', '잠을 잤어요', '우산을 찾았어요']), text('Leo lost his key. He looked in his bag and under the bed. Then his dog came with the key!', '열쇠는 누가 찾았나요?', ['개', '레오', '엄마', '친구'])]
      ] }
    ],
    skip: function (id, g) { return (id === 'word' && g.sound < 1) || (id === 'sentence' && g.word < 2); },
    place: function (g) {
      var L = Math.min(5, g.listen + 1), R = g.sound < 1 ? 1 : g.sound < 2 || g.word < 1 ? 2 : g.word < 2 ? 3 : g.sentence < 1 ? 4 : 5;
      function st(n, all) { return n >= all ? '잘 알아요' : n > 0 ? '연습하면 더 좋아요' : '이제 시작해요'; }
      return { rec: Math.min(L, R), say: L === R ? '듣기와 읽기 모두 <b>' + L + '단계</b>예요.' : '듣기는 <b>' + L + '단계</b>, 읽기는 <b>' + R + '단계</b>예요.',
        rows: [['듣기', st(g.listen, 5)], ['글자와 소리', st(g.sound, 2)], ['낱말', st(g.word, 2)], ['문장 읽기', st(g.sentence, 2)]] };
    }
  };

  /* 녹음할 영어 모두 */
  function lines() {
    var o = {}, k;
    function add(t) { t.replace(/([.!?])\s+/g, '$1\n').split('\n').forEach(function (s) { if (s) o[s] = 1; }); }
    for (k in ABC) { add(sayCard(k)); add(sayFind(k)); add(sayWord(k)); }
    MISSIONS.forEach(function (m) { m.items.forEach(function (x) { add(sayCard(x)); }); });
    LEVEL.tracks.forEach(function (t) { t.rungs.forEach(function (r) { r.forEach(function (q) { if (q.say) add(q.say); }); }); });
    return Object.keys(o);
  }
  return { pic: pic, info: info, parrot: parrot, ABC: ABC, KO: KO, en: en, MISSIONS: MISSIONS, LEVELS: LEVELS, level: LEVEL, isLetter: isLetter, sayCard: sayCard, sayFind: sayFind, sayWord: sayWord, lines: lines };
})();
