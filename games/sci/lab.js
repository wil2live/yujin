/* 과학공부 첫 화면 '부엉 박사의 수상한 연구소'(2026-12-25).
   사건 하나(5~7분) = 이야기 → 내 생각(예상, 점수 없음) → 마음대로 실험 → 문제 2개 → 정리.
   사건은 잠그지 않음. 예전 교과서 단계(sci.js)는 [교과서 단계] 단추와 사건 끝의 '더 알아보기'로 들어감.
   기록(모두 {best:{키:값}} — store.js 가 두 기기 기록을 합침): sci_lab(사건 → 별) · sci_lab_items('사건:이름' → 1, 발명품 · 실패 · 집 실험).
   별: 사건 해결 1 + 도전 성공 1 + 문제 2개를 모두 한 번에 1.
   사건 더하기: CASES 에 하나 넣고 play(api) 만 만들면 됨. api = { el, say, fail(실패 id), solve(발명품 id), dare(발명품 id), later, beep, shake }.
   모양은 sci.css(sx-) 를 같이 쓰고 새 것은 lab.css(lb-). 말풍선 · 문제는 sx- 이름 그대로라 읽어 주기 · 공부 친구가 저절로 됨. */
window.SciLab = (function () {
  var A = window.SciArt;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function has(w) { var c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 !== 0; }
  function iga(w) { return w + (has(w) ? '이' : '가'); }
  function eunNeun(w) { return w + (has(w) ? '은' : '는'); }

  /* =================== 그림 =================== */
  var K = '#2a2a1e';
  function eyes(y, dx) { return '<circle cx="' + (-dx) + '" cy="' + y + '" r=".9" fill="' + K + '"/><circle cx="' + dx + '" cy="' + y + '" r=".9" fill="' + K + '"/>'; }
  /* 동물 얼굴(가운데 0,0 · 반지름 10쯤). 스티커에 있는 것은 그 그림을 같이 씀 */
  var STK = { cat: 'a01', dog: 'a02', rabbit: 'a03', bear: 'a04', chick: 'a05', pig: 'a07' };
  var FACE = {
    elephant: '<ellipse cx="-7" cy="-1" rx="4.6" ry="6" fill="#8fa3b8"/><ellipse cx="7" cy="-1" rx="4.6" ry="6" fill="#8fa3b8"/><circle r="6" cy="-1" fill="#a9bccf"/>' + eyes(-2, 2.6) + '<path d="M0 1q-1 5 0 7t3 1" fill="none" stroke="#a9bccf" stroke-width="3.2" stroke-linecap="round"/>',
    goat: '<path d="M-4-6q-4-2-3-4M4-6q4-2 3-4" fill="none" stroke="#a0845a" stroke-width="1.8" stroke-linecap="round"/><path d="M-5-2l-5 1 4 2zM5-2l5 1-4 2z" fill="#e6ddcc"/><ellipse rx="5.4" ry="7" fill="#f7f2e6" stroke="#cfc4ab" stroke-width=".6"/>' + eyes(-1.6, 2.4) + '<ellipse cy="3.6" rx="2" ry="1.3" fill="#e8b8a8"/><path d="M-1.6 6.6L0 10l1.6-3.4z" fill="#e6ddcc"/>',
    magpie: '<path d="M5 2l5 6-7-2z" fill="#1f3a5f"/><circle r="6.6" fill="#23262e"/><path d="M-4.5 4.6Q0 0 4.5 4.6 0 8.6-4.5 4.6z" fill="#fff"/><circle cx="-2.6" cy="-1.6" r="1.7" fill="#fff"/><circle cx="2.6" cy="-1.6" r="1.7" fill="#fff"/>' + eyes(-1.6, 2.6) + '<path d="M-1.6.6h3.2L0 3.4z" fill="#6b7480"/>',
    hen: '<path d="M-3-6q0-4 2-2 1-3 2 0 3-2 2 2z" fill="#d8453b"/><circle r="6.6" cy=".6" fill="#fff" stroke="#d8d0c0" stroke-width=".6"/>' + eyes(-.6, 2.6) + '<path d="M-1.8 1.4h3.6L0 4.2z" fill="#f2a33a"/><path d="M-.9 4.4q.9 3 1.8 0z" fill="#d8453b"/>'
  };
  function faceG(k) {
    if (FACE[k]) return FACE[k];
    var s = window.PG_REWARD && window.PG_REWARD.byId(STK[k]);
    return s ? s.art : '<circle r="7" fill="#d9a066"/>' + eyes(-1, 2.6);
  }
  function face(k, px) { return '<svg class="lb-face" width="' + px + '" height="' + px + '" viewBox="-11 -11 22 22" aria-hidden="true">' + faceG(k) + '</svg>'; }
  function g(x, y, s, body, cls) { return A.at(x, y, s, body, cls); }
  /* 발자국 3가지 */
  var FOOT = {
    paw: '<g fill="#7a5638"><ellipse cx="0" cy="3" rx="5" ry="4"/><circle cx="-5" cy="-2" r="2"/><circle cx="-1.8" cy="-4.6" r="2"/><circle cx="1.8" cy="-4.6" r="2"/><circle cx="5" cy="-2" r="2"/></g>',
    bird: '<path d="M0 6V-7M0 3L-6-4M0 3l6-7" fill="none" stroke="#7a5638" stroke-width="2.2" stroke-linecap="round"/>',
    hoof: '<g fill="#7a5638"><path d="M-1 7q-6 0-5-7t5-7z"/><path d="M1 7q6 0 5-7T1-7z"/></g>'
  };
  function foot(k, px) { return '<svg width="' + px + '" height="' + px + '" viewBox="-9 -9 18 18" aria-hidden="true">' + FOOT[k] + '</svg>'; }

  /* 실패 · 발명품 작은 그림(40×40) */
  var WATER = '<path d="M2 22q5-4 9 0t9 0 9 0 9 0v14H2z" fill="#7ec4e8"/>';
  var PIC = {
    boat: WATER.replace('22q', '26q') + '<path d="M6 18h28l-5 12H11z" fill="#8a97a6" stroke="#55606c" stroke-width="1.5"/><path d="M20 18V5l9 9h-9" fill="#ffd23f" stroke="#b8901e"/>',
    ship: WATER.replace('22q', '28q') + '<path d="M2 20h36l-5 12H7z" fill="#8a97a6" stroke="#55606c" stroke-width="1.5"/><g transform="translate(20 11) scale(1)">' + FACE.elephant + '</g>',
    sunk: WATER.replace('22q', '10q') + '<circle cx="20" cy="29" r="7" fill="#7e8894"/><g fill="#fff"><circle cx="20" cy="18" r="2"/><circle cx="24" cy="13" r="1.5"/></g>',
    roll: WATER.replace('22q', '26q') + '<circle cx="20" cy="22" r="10" fill="#c99658" stroke="#9a6a35" stroke-width="2"/><path d="M8 10q12-8 24 0m0 0l-1-6m1 6l-6 0" fill="none" stroke="#d2493f" stroke-width="2.4"/>',
    soggy: WATER.replace('22q', '24q') + '<path d="M6 20q8 8 14 2t14 4l-5 7q-10-5-18 0z" fill="#fffdf6" stroke="#b8b0a0" stroke-width="1.5"/>',
    over: WATER.replace('22q', '18q') + '<path d="M8 12l24 10-7 10-18-8z" fill="#8a97a6" stroke="#55606c" stroke-width="1.5"/><path d="M6 8l3 5M34 8l-3 6M20 3v6" stroke="#3a8ac9" stroke-width="2.4" stroke-linecap="round"/>',
    badge: '<path d="M20 3l14 5v11q0 12-14 18Q6 31 6 19V8z" fill="#ffd23f" stroke="#b8901e" stroke-width="2"/><circle cx="18" cy="17" r="6" fill="#fff" stroke="#3a5f7a" stroke-width="2.4"/><path d="M23 22l6 6" stroke="#3a5f7a" stroke-width="3" stroke-linecap="round"/>',
    keen: '<path d="M20 2l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd23f" stroke="#b8901e" stroke-width="1.5"/><circle cx="18" cy="18" r="5" fill="#fff" stroke="#3a5f7a" stroke-width="2"/><path d="M22 22l4 4" stroke="#3a5f7a" stroke-width="2.6"/>',
    magfoot: '<g transform="translate(20 28) scale(1.1)">' + FOOT.paw + '</g><path d="M11 3v8a9 9 0 0 0 18 0V3h-6v8a3 3 0 0 1-6 0V3z" fill="#d8453b"/>',
    clank: '<path d="M8 4v10a12 12 0 0 0 24 0V4h-8v10a4 4 0 0 1-8 0V4z" fill="#d8453b"/><path d="M8 4h8v5H8zM24 4h8v5h-8z" fill="#e6eaee"/><path d="M15 36V26a5 5 0 0 1 10 0v7a2.5 2.5 0 0 1-5 0v-6" fill="none" stroke="#6b7480" stroke-width="2.4"/>',
    foil: '<path d="M8 12l12-6 12 7-3 14-14 6-9-9z" fill="#dfe6ec" stroke="#8a96a3" stroke-width="1.5"/><path d="M12 14l8 5 9-4M20 19l-3 12" stroke="#a9b4bf" stroke-width="1.5" fill="none"/>',
    wrong: '<circle cx="20" cy="20" r="15" fill="#fff" stroke="#d8453b" stroke-width="4"/><path d="M13 13l14 14M27 13L13 27" stroke="#d8453b" stroke-width="4" stroke-linecap="round"/>',
    soft: '<path d="M4 12q8 10 16 10t16-10q2 6-4 12t-12 6-12-6-4-12z" fill="#7cc47a" stroke="#4f9a4a" stroke-width="2"/>',
    bouncy: '<circle cx="20" cy="15" r="10" fill="#c58ae0" stroke="#8a4fb0" stroke-width="2"/><path d="M8 34q12-6 24 0" fill="none" stroke="#8a4fb0" stroke-width="2"/><ellipse cx="16" cy="11" rx="3" ry="2" fill="#fff" opacity=".7"/>',
    big: '<path d="M3 24q0-16 17-16t17 16q0 11-17 11T3 24z" fill="#7cc47a" stroke="#4f9a4a" stroke-width="2"/><ellipse cx="13" cy="16" rx="4" ry="2.4" fill="#fff" opacity=".6"/><path d="M14 23q6 5 12 0" fill="none" stroke="#2a5a2a" stroke-width="2"/>',
    runny: '<path d="M10 4h20l-4 12H14z" fill="#cfe6f6" stroke="#6aa8d0" stroke-width="1.6"/><path d="M17 16q0 10-3 16h12q-3-6-3-16z" fill="#a9d4ee"/><ellipse cx="20" cy="33" rx="15" ry="4" fill="#a9d4ee"/>',
    sticky: '<path d="M8 4h24v10H8z" fill="#f6c9a0"/><path d="M10 14q1 16 4 16t2-16M18 14q1 22 3 22t2-22M26 14q1 13 3 13t2-13" fill="#7cc47a"/>',
    crumb: '<g fill="#b9a0d0" stroke="#7a5a9a" stroke-width="1.5"><path d="M5 26l8-8 6 7-5 8zM20 14l9-5 5 9-9 4zM24 28l8-3 4 7-10 3z"/></g>',
    water: '<path d="M4 16h32q-2 18-16 18T4 16z" fill="#eaf4fb" stroke="#7fb5d5" stroke-width="2"/><path d="M7 21q13 4 26 0-3 11-13 11T7 21z" fill="#7ec4e8"/>',
    home: '<path d="M4 20L20 6l16 14" fill="none" stroke="#d2493f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 19v16h22V19L20 10z" fill="#fff4d6" stroke="#b8901e" stroke-width="1.5"/><path d="M17 25h6v10h-6z" fill="#c99658"/>'
  };
  function pic(k, px) { return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 40 40" aria-hidden="true">' + (PIC[k] || PIC.badge) + '</svg>'; }

  /* =================== 사건 1. 동물 친구들을 태울 배 =================== */
  var RIDERS = [
    { id: 'chick', name: '병아리', w: 1, s: 1 }, { id: 'rabbit', name: '토끼', w: 3, s: 1.3 }, { id: 'dog', name: '강아지', w: 6, s: 1.5 },
    { id: 'bear', name: '곰', w: 20, s: 2 }, { id: 'elephant', name: '코끼리', w: 60, s: 2.7 }
  ];
  var MATS = { clay: { name: '찰흙', c: '#b5714a', e: '#7f4a2c' }, steel: { name: '쇠', c: '#9aa7b5', e: '#55606c' }, wood: { name: '나무', c: '#c99658', e: '#8a5c2c' }, paper: { name: '종이', c: '#fffdf6', e: '#b8b0a0' } };
  var SHAPES = { ball: '둥근 공', plate: '납작한 판', bowl: '오목한 그릇' };
  /* 태울 수 있는 무게(동물 w 의 합). 0 = 띄우자마자 가라앉음 */
  function capOf(o) {
    if (o.shape === 'ball') return 0;
    var T = { clay: { plate: [0, 0], bowl: [3, 7] }, steel: { plate: [0, 0], bowl: [22, 120] }, wood: { plate: [5, 12], bowl: [14, 45] }, paper: { plate: [0, 0], bowl: [3, 3] } };
    return T[o.mat][o.shape][o.big ? 1 : 0];
  }
  /* 띄웠을 때: sink 가라앉음 · roll 데굴데굴 · soggy 젖어서 무너짐 · float 뜸 */
  function launchOf(o) {
    if (o.mat === 'paper' && o.shape !== 'bowl') return 'soggy';
    if (o.mat === 'wood' && o.shape === 'ball') return 'roll';
    return capOf(o) ? 'float' : 'sink';
  }
  /* 한 마리 더 탔을 때 */
  function boardOf(o, load, n) { if (load > capOf(o)) return 'over'; if (o.mat === 'paper' && n >= 2) return 'soggy'; return 'ok'; }
  var WL = 118;   /* 물 높이 */
  function hullOf(o) {
    var m = MATS[o.mat], w = o.big ? 210 : 120, x = 160 - w / 2, st = ' fill="' + m.c + '" stroke="' + m.e + '" stroke-width="2.5" stroke-linejoin="round"';
    if (o.shape === 'ball') { var r = o.big ? 30 : 20; return { h: r * 2, deck: 0, body: '<circle cx="160" cy="' + (-r) + '" r="' + r + '"' + st + '/><path d="M' + (160 - r * .6) + ' ' + (-r * 1.4) + 'q' + r * .5 + '-' + r * .5 + ' ' + r + '-2" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>' }; }
    if (o.shape === 'plate') return { h: 14, deck: -14, body: '<rect x="' + x + '" y="-14" width="' + w + '" height="14" rx="4"' + st + '/>' };
    return { h: 52, deck: -14, body: '<path d="M' + x + '-52h' + w + 'q-6 52-' + (w * .2) + ' 52h-' + (w * .6) + 'q-' + (w * .2 - 6) + ' 0-' + (w * .2) + '-52z"' + st + '/>' };
  }
  function playBoat(api) {
    var o = { mat: null, shape: null, big: false }, st = 'make', on = [], solved = false, dared = false;
    api.el.innerHTML = '<div class="lb-two"><div class="lb-scene" id="lbSc"></div><div class="lb-side" id="lbCt"></div></div>';
    var sc = api.el.querySelector('#lbSc'), ct = api.el.querySelector('#lbCt');
    function load() { return on.reduce(function (s, r) { return s + r.w; }, 0); }
    function riders() {
      var tot = on.reduce(function (s, r) { return s + r.s * 20; }, 0), W = (o.big ? 200 : 112), k = Math.min(1, W / Math.max(1, tot)), x = 160 - tot * k / 2, h = '';
      on.forEach(function (r) { var w = r.s * 20 * k; h += '<g transform="translate(' + (x + w / 2).toFixed(1) + ' ' + ((o.shape === 'bowl' ? -50 : -14) - r.s * k * (o.shape === 'bowl' ? 6 : 8)).toFixed(1) + ') scale(' + (r.s * k).toFixed(2) + ')">' + faceG(r.id) + '</g>'; x += w; });
      return h;
    }
    /* 잠기는 깊이: 많이 탈수록 깊이 */
    function depth() { var H = hullOf(o), c = capOf(o); if (o.shape === 'plate') return 5 + 7 * Math.min(1, load() / c); var empty = o.mat === 'clay' ? 22 : o.mat === 'paper' ? 4 : 9; return empty + (H.h - 8 - empty) * Math.min(1, load() / c); }
    function draw() {
      var hull = o.mat && o.shape ? hullOf(o) : null;
      sc.innerHTML = '<svg class="sa lb-svg" viewBox="0 0 320 210" aria-hidden="true"><rect width="320" height="210" fill="#d9f0fb"/><circle cx="284" cy="30" r="15" fill="#ffd23f"/><g fill="#fff"><ellipse cx="60" cy="34" rx="26" ry="9"/><ellipse cx="80" cy="27" rx="18" ry="9"/></g>' +
        '<path d="M0 104h44q14 8 10 30l-6 76H0z" fill="#8fd18a"/><rect y="' + WL + '" width="320" height="92" fill="#4aa3d8"/>' +
        (hull ? '<g id="lbBoat" class="lb-boat"><g id="lbRide">' + riders() + '</g>' + hull.body + '</g>' : '') +
        '<g id="lbOver"></g><rect y="' + WL + '" width="320" height="92" fill="#4aa3d8" opacity=".45"/><path class="lb-wave" d="M-20 ' + WL + 'q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#eaf8ff" stroke-width="3"/><path d="M0 196q80-12 160 0t160 0v14H0z" fill="#d9c48a"/></svg>';
    }
    function move(y, rot) { var b = sc.querySelector('#lbBoat'); if (b) b.style.transform = 'translate(0px,' + y + 'px)' + (rot ? ' rotate(' + rot + 'deg)' : ''); }
    function place() { move(st === 'make' ? WL - 22 : WL + depth()); }
    function chips(name, obj, key) { return '<div class="lb-row"><em>' + name + '</em>' + Object.keys(obj).map(function (k) { return '<button type="button" class="lb-chip' + (o[key] === k ? ' on' : '') + '" data-k="' + key + ':' + k + '">' + (key === 'mat' ? '<i style="background:' + obj[k].c + '"></i>' + obj[k].name : obj[k]) + '</button>'; }).join('') + '</div>'; }
    function panel() {
      if (st === 'make') {
        ct.innerHTML = chips('재료', MATS, 'mat') + chips('모양', SHAPES, 'shape') +
          '<div class="lb-row"><em>크기</em><button type="button" class="lb-chip' + (!o.big ? ' on' : '') + '" data-k="big:">작게</button><button type="button" class="lb-chip' + (o.big ? ' on' : '') + '" data-k="big:1">크게</button></div>' +
          '<button type="button" class="sx-btn go" data-k="launch"' + (o.mat && o.shape ? '' : ' disabled') + '>물에 띄우기 ▶</button>';
      } else if (st === 'float') {
        ct.innerHTML = '<div class="lb-row riders"><em>' + (on.length < RIDERS.length ? '누구를 태울까?' : '모두 탔어요!') + '</em>' + RIDERS.map(function (r) { return on.indexOf(r) >= 0 ? '' : '<button type="button" class="lb-chip rider" data-k="ride:' + r.id + '">' + face(r.id, 40) + r.name + '</button>'; }).join('') + '</div>' +
          '<button type="button" class="sx-btn" data-k="remake">다른 배 만들기</button>';
      } else ct.innerHTML = st === 'busy' ? '' : '<button type="button" class="sx-btn go" data-k="remake">다시 만들어 보기 ▶</button>';
    }
    function lose(kind, msg) {
      st = 'busy'; panel(); api.beep('no');
      var ride = sc.querySelector('#lbRide'); if (ride) ride.innerHTML = '';
      /* 빠진 동물은 튜브를 끼고 동동(아무도 다치지 않음) */
      sc.querySelector('#lbOver').innerHTML = on.map(function (r, i) { var x = 70 + i * 48; return '<g class="bob" style="animation-delay:' + i * .3 + 's"><g transform="translate(' + x + ' ' + (WL - 5) + ') scale(1.5)">' + faceG(r.id) + '</g><ellipse cx="' + x + '" cy="' + (WL + 7) + '" rx="18" ry="6" fill="none" stroke="#f28da0" stroke-width="6"/></g>'; }).join('');
      if (kind === 'roll') move(WL + 16, 0); else move(WL + 76, kind === 'soggy' ? 0 : 0);
      if (kind === 'soggy') sc.querySelector('#lbBoat').style.opacity = .55;
      if (kind === 'roll') { var b = sc.querySelector('#lbBoat'); b.classList.add('lb-roll'); }
      api.say(msg, 'think'); api.fail({ sink: 'sunk', roll: 'roll', soggy: 'soggy', over: 'over' }[kind]);
      api.later(function () { st = 'lost'; panel(); }, 900);
    }
    function launch() {
      on = []; st = 'busy'; draw(); place(); panel(); api.beep('put');
      var r = launchOf(o), nm = MATS[o.mat].name;
      api.later(function () {
        if (r === 'sink') return lose('sink', '꼬르륵! <b>' + nm + '</b>' + (has(nm) ? '을' : '를') + ' ' + (o.shape === 'ball' ? '뭉치면' : '납작하게만 만들면') + ' 가라앉아요. 물을 더 많이 밀어낼 모양은 없을까요?');
        if (r === 'roll') { return lose('roll', '뜨기는 떠요! 그런데 <b>데굴데굴</b> 굴러서 아무도 탈 수 없어요.'); }
        if (r === 'soggy') return lose('soggy', '처음에는 뜨더니 <b>물을 먹고 흐물흐물</b>해졌어요.');
        st = 'float'; panel(); place(); api.beep('ok');
        api.say('떴어요! 이제 한 마리씩 태워 봐요. 배가 얼마나 <b>잠기는지</b> 잘 보세요.', 'happy');
      }, 700);
    }
    function ride(id) {
      var r = RIDERS.filter(function (x) { return x.id === id; })[0];
      if (st !== 'float' || on.indexOf(r) >= 0) return;
      on.push(r);
      var res = boardOf(o, load(), on.length);
      if (res === 'over') return lose('over', '풍덩! ' + eunNeun(r.name) + ' 너무 무거웠나 봐요. 물이 넘쳐 들어왔어요. 더 <b>크고 오목한</b> 배라면?');
      if (res === 'soggy') return lose('soggy', '종이가 <b>물에 젖어</b> 무너졌어요! 물에 젖지 않는 재료가 좋겠어요.');
      sc.querySelector('#lbRide').innerHTML = riders(); place(); panel(); api.beep('put');
      var three = ['chick', 'rabbit', 'dog'].every(function (k) { return on.some(function (x) { return x.id === k; }); });
      if (on.length === 5 && !dared) { dared = solved = true; api.say('우아, <b>코끼리까지 모두</b> 탔어요! 진짜 쇠로 만든 큰 배도 이렇게 물에 떠요.', 'happy'); api.solve('boat'); api.dare('ship'); return; }
      if (three && !solved) { solved = true; api.say('세 친구가 모두 탔어요! <b>사건 해결!</b> 곰과 코끼리도 태워 볼까요?', 'happy'); api.solve('boat'); return; }
      api.say('<b>' + r.name + '</b>, 탔어요! 배가 ' + (load() / capOf(o) > .7 ? '<b>아주 깊이</b> 잠겼어요. 아슬아슬해요!' : '조금 더 잠겼어요.'), '');
    }
    api.click = function (k) {
      var p = k.split(':');
      if (k === 'launch') return st === 'make' && o.mat && o.shape && launch();
      if (k === 'remake') { st = 'make'; on = []; draw(); place(); panel(); return api.say('무엇을 바꿔 볼까요? <b>하나씩</b> 바꾸면 까닭을 찾기 쉬워요.', ''); }
      if (p[0] === 'ride') return ride(p[1]);
      if (st !== 'make') return;
      o[p[0]] = p[0] === 'big' ? !!p[1] : p[1]; api.beep('put'); draw(); place(); panel();
    };
    draw(); panel();
    api.say('재료 · 모양 · 크기를 골라 배를 만들어요. <b>병아리 · 토끼 · 강아지</b>를 모두 태우면 해결!', '');
  }
  function introBoat(last) {
    return '<svg class="sa lb-svg" viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#d9f0fb"/><rect y="120" width="320" height="60" fill="#4aa3d8"/><path d="M0 96h120q20 10 14 34l-6 50H0z" fill="#8fd18a"/><path d="M250 100h70v80h-84z" fill="#8fd18a"/>' +
      g(286, 84, 2, '<path d="M-9 4L0-6 9 4z" fill="#d2493f"/><path d="M-7 4H7v8H-7z" fill="#fff4d6"/>') +
      RIDERS.slice(0, last ? 5 : 3).map(function (r, i) { return '<g class="hover" style="animation-delay:' + i * .2 + 's"><g transform="translate(' + (last ? [12, 36, 64, 40, 98][i] : 24 + i * 38) + ' ' + (last ? [92, 90, 88, 52, 66][i] : 84) + ') scale(' + (last ? r.s : r.s * 1.2) + ')">' + faceG(r.id) + '</g></g>'; }).join('') + '</svg>';
  }

  /* =================== 사건 2. 사라진 초콜릿 =================== */
  var SUS = [
    { id: 'cat', name: '고양이', foot: 'paw', job: 'shop' }, { id: 'dog', name: '강아지', foot: 'paw', job: 'bake' },
    { id: 'magpie', name: '까치', foot: 'bird', job: 'shop' }, { id: 'hen', name: '닭', foot: 'bird', job: 'bake' },
    { id: 'goat', name: '염소', foot: 'hoof', job: 'shop' }, { id: 'pig', name: '돼지', foot: 'hoof', job: 'bake' }
  ];
  var JOB = { shop: '쇠 공방에서 일해요', bake: '빵집에서 일해요' }, FNAME = { paw: '동글동글한 발가락', bird: '세 갈래 새 발', hoof: '둘로 갈라진 발굽' };
  function room(c, st) {
    var iron = c && c.job === 'shop', pw = '';
    for (var i = 0; i < 16; i++) pw += '<circle cx="' + (150 + (i * 7) % 30) + '" cy="' + (88 + (i * 5) % 9) + '" r="1.5"/>';
    return '<svg class="sa lb-svg" viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="140" fill="#fbeed3"/><rect y="140" width="320" height="60" fill="#e2c596"/><path d="M0 140h320" stroke="#b98f55" stroke-width="3"/>' +
      '<rect x="30" y="22" width="62" height="56" rx="3" fill="#bfe3f5" stroke="#fff" stroke-width="6"/><path d="M61 22v56M30 50h62" stroke="#fff" stroke-width="4"/>' +
      '<rect x="96" y="98" width="150" height="10" rx="3" fill="#c99658" stroke="#8a5c2c" stroke-width="1.5"/><path d="M108 108v50M234 108v50" stroke="#8a5c2c" stroke-width="7"/>' +
      '<ellipse cx="205" cy="96" rx="24" ry="5" fill="#fff" stroke="#c9c0b0"/>' + (st ? '' : '<rect x="190" y="82" width="30" height="13" rx="2" fill="#6b3f22"/><path d="M200 82v13M210 82v13" stroke="#4a2812" stroke-width="1.5"/>') +
      (st ? A.part('powder', '<rect x="140" y="78" width="50" height="22" fill="#fff" opacity="0"/><g fill="#2c2c30">' + (st.pull && iron ? '<g class="lb-stick">' + pw + '</g>' : pw) + '</g>') +
        A.part('foil', '<rect x="262" y="148" width="44" height="38" fill="#fff" opacity="0"/><g transform="translate(265 148) scale(.95)">' + PIC.foil + '</g>') +
        A.part('memo', '<rect x="252" y="26" width="46" height="52" rx="2" fill="#fff7b8" stroke="#d6c25a" stroke-width="1.5"/><path d="M259 44h30M259 53h32M259 62h20" stroke="#8a7a3a" stroke-width="2"/><path d="M279 36V22a4 4 0 0 1 8 0v11a2 2 0 0 1-4 0V22" fill="none" stroke="#6b7480" stroke-width="2.2"/>') +
        A.part('foot', '<rect x="60" y="152" width="170" height="42" fill="#fff" opacity="0"/>' + [0, 1, 2, 3].map(function (i) { return '<g opacity="' + (st.foot ? 1 : .4) + '" transform="translate(' + (82 + i * 40) + ' ' + (i % 2 ? 181 : 164) + ') rotate(80) scale(' + (st.foot ? 1.15 : .8) + ')">' + (st.foot ? FOOT[c.foot] : '<ellipse rx="6" ry="7" fill="#7a5638"/>') + '</g>'; }).join('')) : '') + '</svg>';
  }
  function playChoco(api) {
    var c = SUS[Math.floor(Math.random() * SUS.length)], st = {}, tool = null, pickS = null, wrong = 0, done = false;
    api.el.innerHTML = '<div class="lb-two"><div class="lb-scene" id="lbSc"></div><div class="lb-side" id="lbCt"></div></div>';
    var sc = api.el.querySelector('#lbSc'), ct = api.el.querySelector('#lbCt');
    function draw() { sc.innerHTML = '<div class="lb-look' + (tool ? ' ready' : '') + '">' + room(c, st) + '</div>' +
      '<div class="lb-row"><em>도구</em><button type="button" class="lb-chip tool' + (tool === 'lens' ? ' on' : '') + '" data-k="tool:lens">' + A.icon('lens', 1) + '돋보기</button><button type="button" class="lb-chip tool' + (tool === 'mag' ? ' on' : '') + '" data-k="tool:mag"><svg width="40" height="40" viewBox="0 0 40 24"><path d="M8 0v10a12 12 0 0 0 24 0V0h-8v10a4 4 0 0 1-8 0V0z" fill="#d8453b"/><path d="M8 0h8v5H8zM24 0h8v5h-8z" fill="#cfd6dd"/></svg>자석</button></div>'; }
    function panel() {
      ct.innerHTML = '<div class="lb-note"><b>탐정 수첩</b><span>' + (st.foot ? '✓ 발자국: ' + FNAME[c.foot] : '○ 발자국: ?') + '</span><span>' + (st.pull ? '✓ 까만 가루: ' + (c.job === 'shop' ? '자석에 붙음 → 쇳가루' : '자석에 안 붙음 → 검은깨 가루') : '○ 까만 가루: ?') + '</span></div>' +
        '<div class="lb-sus">' + SUS.map(function (s) { return '<button type="button" class="lb-s' + (pickS === s ? ' on' : '') + (s.out ? ' out' : '') + '" data-k="sus:' + s.id + '"' + (done || (st.outs || {})[s.id] ? ' disabled' : '') + '>' + face(s.id, 46) + '<b>' + s.name + '</b><small>' + JOB[s.job] + '</small>' + foot(s.foot, 20) + '</button>'; }).join('') + '</div>' +
        (done ? '' : '<button type="button" class="sx-btn go" data-k="accuse"' + (pickS ? '' : ' disabled') + '>' + (pickS ? '범인은 ' + pickS.name + '!' : '범인을 골라요') + '</button>');
    }
    api.part = function (id) {
      if (done) return;
      if (!tool) { api.beep('no'); return api.say('먼저 <b>돋보기</b>나 <b>자석</b>을 골라요.', 'think'); }
      api.beep('put');
      if (tool === 'lens') {
        if (id === 'foot') { st.foot = 1; draw(); panel(); return api.say('<b>' + FNAME[c.foot] + '</b> 모양이에요! 수첩에 적었어요. 같은 발을 가진 친구가 둘이네요.', 'happy'); }
        if (id === 'powder') return api.say('까맣고 아주 작은 알갱이예요. <b>쇳가루</b>일까요, <b>검은깨 가루</b>일까요? 눈으로만 봐서는 모르겠어요.', 'think');
        if (id === 'foil') return api.say('초콜릿을 쌌던 <b>은박지</b>예요. 한 입도 먹지 않고 벗긴 것 같아요.', '');
        return api.say('쪽지에 이렇게 적혀 있어요. 쇠 공방에는 <b>쇳가루</b>, 빵집에는 <b>검은깨 가루</b>가 날려요.', '');
      }
      if (id === 'powder') { st.pull = 1; draw(); panel(); return api.say(c.job === 'shop' ? '착! 가루가 <b>자석에 달라붙어요</b>. 쇳가루예요!' : '자석을 대도 <b>꼼짝하지 않아요</b>. 쇳가루가 아니라 검은깨 가루예요!', 'happy'); }
      if (id === 'foil') { api.fail('foil'); return api.say('은박지는 반짝이는 금속인데 <b>자석에 안 붙어요</b>! 알루미늄이라서 그래요. 모든 금속이 붙는 것은 아니에요.', 'think'); }
      if (id === 'memo') { api.fail('clank'); return api.say('철컥! <b>쇠 클립</b>이 자석에 붙어 쪽지가 떨어질 뻔했어요.', 'happy'); }
      api.fail('magfoot'); return api.say('자석으로 발자국을 문질렀어요. 아무 일도 없네요. <b>모양을 크게 보려면</b> 무슨 도구가 좋을까요?', 'think');
    };
    api.click = function (k) {
      if (done) return;
      var p = k.split(':');
      if (p[0] === 'tool') { tool = p[1]; api.beep('put'); draw(); return api.say((tool === 'lens' ? '<b>돋보기</b>로 자세히 볼 곳을' : '<b>자석</b>을 대 볼 곳을') + ' 그림에서 눌러요.', ''); }
      if (p[0] === 'sus') { pickS = SUS.filter(function (s) { return s.id === p[1]; })[0]; api.beep('put'); return panel(); }
      if (k !== 'accuse' || !pickS) return;
      /* 증거를 다 모으기 전에는 맞는지 틀리는지 알려 주지 않음(찍어서 맞히기 막기) */
      if (!st.foot || !st.pull) { api.beep('no'); return api.say('아직 <b>증거가 모자라요</b>. 수첩의 두 칸을 모두 채워야 해요.', 'think'); }
      if (pickS !== c) {
        wrong++; (st.outs = st.outs || {})[pickS.id] = 1; var s = pickS; pickS = null; panel(); api.fail('wrong'); api.beep('no');
        var why = s.foot !== c.foot ? '발자국 모양이 달라요!' : '제가 일하는 곳의 가루가 아니에요!';
        return api.say('<b>' + s.name + '</b>: 저 아니에요! — ' + why + ' 수첩을 다시 볼까요?', 'think');
      }
      done = true; panel(); api.solve('badge'); if (!wrong) api.dare('keen');
      api.say('<b>' + iga(c.name) + '</b> 맞아요! 훔친 게 아니라, 부엉 박사 <b>생일 케이크</b>를 꾸미려고 몰래 가져간 거래요. 발자국과 가루, 증거 두 개로 알아냈어요!', 'happy');
    };
    draw(); panel();
    api.say('도구를 고르고 방 안의 <b>수상한 곳</b>을 눌러요. 증거를 모아 범인을 찾아요!', '');
  }

  /* =================== 사건 3. 슬라임 대소동 =================== */
  var SL = {
    empty: { name: '빈 그릇' }, water: { name: '그냥 물', fail: 'water', say: '물풀이 없으니 <b>그냥 물</b>이에요! 손가락 사이로 다 빠져나가요.' },
    runny: { name: '주르륵', fail: 'runny', say: '주르륵! 물풀이 <b>그대로 흘러요</b>. 엉기게 해 줄 것이 필요해요.' },
    sticky: { name: '끈적끈적', fail: 'sticky', say: '으악, 손에 <b>끈적끈적</b> 달라붙어요! 붕사물이 조금 모자란가 봐요.' },
    soft: { name: '말랑말랑', say: '쭈우욱! <b>말랑말랑</b> 잘 늘어나요.' },
    bouncy: { name: '탱탱', say: '통, 통! <b>탱탱</b>해서 튀어 올라요.' },
    crumb: { name: '뚝뚝', fail: 'crumb', say: '뚝! 너무 <b>딱딱해서 끊어져요</b>. 붕사물이 너무 많았어요.' }
  };
  function slimeOf(gl, bo) { if (!gl) return bo ? 'water' : 'empty'; var r = bo / gl; return !bo ? 'runny' : r <= .5 ? 'sticky' : r <= 1 ? 'soft' : r <= 2 ? 'bouncy' : 'crumb'; }
  var ORDERS = [
    { who: 'rabbit', t: '쭉쭉 늘어나는 말랑이', ok: function (s) { return s === 'soft'; } },
    { who: 'dog', t: '통통 튀는 탱탱이', ok: function (s) { return s === 'bouncy'; } },
    { who: 'bear', t: '도전! 물풀 4컵 큰 말랑이', ok: function (s, gl) { return s === 'soft' && gl === 4; } }
  ];
  function slimeArt(s, gl) {
    var k = .75 + gl * .14, C = '#7cc47a', E = '#4f9a4a', o = '<svg class="sa lb-svg" viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#f4ecfb"/><rect y="146" width="320" height="34" fill="#d9c4ea"/>';
    if (s === 'soft') o += '<g transform="translate(160 90) scale(' + k + ' 1)"><g class="lb-stretch"><path d="M-80-34q20 0 30 22t50 22 50-22 30-22q14 0 14 16T60 26 0 44-60 26-94-18-80-34z" fill="' + C + '" stroke="' + E + '" stroke-width="3"/><ellipse cx="-30" cy="14" rx="12" ry="4" fill="#fff" opacity=".5"/></g></g>';
    else if (s === 'bouncy') o += '<ellipse cx="160" cy="152" rx="' + 30 * k + '" ry="6" fill="#000" opacity=".15"/><g class="lb-bounce"><circle cx="160" cy="' + (146 - 30 * k) + '" r="' + 30 * k + '" fill="#c58ae0" stroke="#8a4fb0" stroke-width="3"/><ellipse cx="150" cy="' + (134 - 36 * k) + '" rx="9" ry="5" fill="#fff" opacity=".6"/></g>';
    else if (s === 'sticky') o += '<path d="M90 18h140q14 0 14 14v18H76V32q0-14 14-14z" fill="#f6c9a0" stroke="#e8ad80" stroke-width="3"/><g class="lb-drip" fill="' + C + '"><path d="M80 46h160q-6 30-14 30t-12-14q-4 60-14 60t-12-54q-6 34-14 34t-12-36q-4 78-16 78t-12-70q-8 28-16 28T98 70t-18-24z"/></g>';
    else if (s === 'crumb') o += '<g fill="#b9a0d0" stroke="#7a5a9a" stroke-width="3" class="pop"><path d="M70 140l34-44 34 20-10 32zM150 100l40-26 24 34-30 22zM176 146l24-16 40 10-6 14z"/></g>';
    else {
      var full = s === 'mix' || s === 'runny' || s === 'water';
      o += '<path d="M80 74h160q-10 76-80 76T80 74z" fill="#eaf4fb" stroke="#7fb5d5" stroke-width="4"/>' + (full ? '<path d="M' + (92) + ' 96q68 14 136 0-14 46-68 46t-68-46z" fill="' + (s === 'water' ? '#7ec4e8' : '#a9d4ee') + '"' + (s === 'runny' ? ' class="flow"' : '') + '/>' : '');
      if (s === 'mix') o += '<g class="lb-stir"><path d="M160 120L190 30" stroke="#9a6a35" stroke-width="8" stroke-linecap="round"/></g>';
    }
    return o + '</svg>';
  }
  function playSlime(api) {
    var gl = 1, bo = 0, log = [], got = {}, busy = false, shown = 'empty', ended = false;
    api.el.innerHTML = '<div class="lb-two"><div class="lb-scene" id="lbSc"></div><div class="lb-side" id="lbCt"></div></div>';
    var sc = api.el.querySelector('#lbSc'), ct = api.el.querySelector('#lbCt');
    function cnt(k, name, n, unit, max) { return '<div class="lb-row cnt"><em>' + name + '</em><button type="button" class="sx-pm" data-k="' + k + ':-1"' + (busy || !n ? ' disabled' : '') + '>−</button><b>' + n + unit + '</b><button type="button" class="sx-pm" data-k="' + k + ':1"' + (busy || n >= max ? ' disabled' : '') + '>＋</button></div>'; }
    function draw() {
      sc.innerHTML = slimeArt(shown, gl) + '<div class="lb-orders">' + ORDERS.map(function (o, i) { return '<span class="lb-order' + (got[i] ? ' got' : '') + '">' + face(o.who, 30) + (got[i] ? '✓ ' : '') + o.t + '</span>'; }).join('') + '</div>';
      ct.innerHTML = cnt('gl', '물풀', gl, '컵', 4) + cnt('bo', '붕사물', bo, '숟가락', 8) +
        '<button type="button" class="sx-btn go" data-k="mix"' + (busy || (!gl && !bo) ? ' disabled' : '') + '>휘휘 섞기 ▶</button>' +
        (log.length ? '<table class="lb-log"><tr><th>물풀</th><th>붕사물</th><th>결과</th></tr>' + log.slice(-5).map(function (l) { return '<tr><td>' + l[0] + '</td><td>' + l[1] + '</td><td>' + l[2] + '</td></tr>'; }).join('') + '</table>' : '<p class="sx-note">섞을 때마다 여기에 실험 기록이 남아요.</p>');
    }
    api.click = function (k) {
      if (busy) return;
      var p = k.split(':');
      if (p[0] === 'gl') { gl = Math.max(0, Math.min(4, gl + +p[1])); shown = 'empty'; api.beep('put'); return draw(); }
      if (p[0] === 'bo') { bo = Math.max(0, Math.min(8, bo + +p[1])); shown = 'empty'; api.beep('put'); return draw(); }
      if (k !== 'mix' || (!gl && !bo)) return;
      busy = true; shown = 'mix'; draw(); api.beep('tick');
      api.later(function () {
        var s = slimeOf(gl, bo), R = SL[s], msg = R.say, hit = -1;
        busy = false; shown = s; log.push([gl, bo, R.name]);
        ORDERS.forEach(function (o, i) { if (hit < 0 && !got[i] && o.ok(s, gl)) hit = i; });
        /* 물풀 4컵 말랑이를 먼저 만들면 말랑이 주문도 함께 */
        if (hit >= 0) { got[hit] = 1; if (hit === 0 && gl === 4) got[2] = 1; msg += ' <b>주문 성공!</b>'; api.beep('ok'); } else api.beep(R.fail ? 'no' : 'put');
        if (hit < 0 && !R.fail) msg += ' 이 주문은 이미 했어요. 다른 주문도 만들어 볼까요?';
        if (R.fail) api.fail(R.fail);
        draw();
        if (got[0]) api.item('soft'); if (got[1]) api.item('bouncy');
        if (got[0] && got[1] && !ended) { ended = true; api.solve(null); }
        if (got[2]) api.dare('big');
        api.say(msg, R.fail ? 'think' : 'happy');
      }, 900);
    };
    draw();
    api.say('물풀과 붕사물의 양을 바꿔 섞어요. <b>주문 두 개</b>를 만들면 해결! (붕사는 만지거나 먹으면 안 되니 화면에서만 해요)', '');
  }

  /* =================== 사건 목록 =================== */
  var CASES = [
    {
      id: 'boat', name: '동물 친구들을 태울 배', tag: '만들기', col: '#4aa3d8', cover: function () { return introBoat(true); }, play: playBoat,
      goal: '병아리 · 토끼 · 강아지 태우기', dare: '곰과 코끼리까지 다섯 모두 태우기',
      intro: [
        { art: function () { return introBoat(); }, say: '큰일 났어요! 비가 많이 와서 <b>다리가 떠내려갔어요</b>. 친구들이 집에 갈 수 없어요.' },
        { art: function () { return introBoat(true); }, say: '어, <b>곰과 코끼리</b>도 왔네요. 우리가 배를 만들어 볼까요?' }
      ],
      predict: { q: '무거운 <b>쇠</b>로도 물에 뜨는 배를 만들 수 있을까요?', c: ['만들 수 있어요', '절대 안 돼요', '잘 모르겠어요'], a: 0, ans: '쇠도 <b>오목하게</b> 만들면 물에 떠요.' },
      quiz: [
        { q: '쇠 공은 가라앉는데 <b>쇠 그릇</b>은 왜 뜰까요?', c: ['오목해서 물을 많이 밀어내니까', '쇠가 가벼워지니까', '물이 쇠를 무서워하니까'], hint: '공과 그릇은 같은 쇠예요. 무엇이 달라졌나요?', exp: '오목한 모양은 물을 많이 밀어내요. 밀려난 물이 많을수록 배를 <b>세게 떠받쳐요</b>.' },
        { q: '동물이 많이 탈수록 배는 어떻게 되었나요?', c: ['점점 더 깊이 잠겼어요', '점점 위로 떠올랐어요', '그대로였어요'], hint: '한 마리씩 태울 때 배의 옆면을 떠올려 봐요.', exp: '무거워질수록 배가 <b>더 깊이</b> 잠기고, 물이 넘쳐 들어오면 가라앉아요.' }
      ],
      after: '물에 뜨는지는 <b>재료</b>만이 아니라 <b>모양</b>도 중요해요. 그래서 쇠로 만든 큰 배도 바다에 떠요!',
      home: { t: '은박지 배 대회', need: '은박지 · 물을 담은 큰 그릇 · 동전', steps: ['같은 크기의 은박지로 배를 두 가지 모양으로 접어요.', '몇 개까지 버틸지 먼저 맞혀 봐요.', '동전을 하나씩 올려 어느 배가 더 많이 싣는지 세어 봐요.'], safe: '부모님과 함께 해요. 동전은 입에 넣지 않아요.' },
      more: { g: 3, t: 1, n: 10 },
      make: { boat: ['뜨는 배', '세 친구를 건네준 배'], ship: ['코끼리도 타는 큰 배', '다섯 친구가 모두 탄 배'] },
      fails: { sunk: ['꼬르륵 덩어리', '쇠나 찰흙은 뭉치거나 납작하면 가라앉아요'], roll: ['데굴데굴 나무 공', '뜨지만 굴러서 탈 수 없어요'], soggy: ['흐물흐물 종이배', '종이는 물을 먹으면 약해져요'], over: ['풍덩! 만원 배', '너무 무거우면 물이 넘쳐 들어와요'] }
    },
    {
      id: 'choco', name: '사라진 초콜릿', tag: '탐정', col: '#b5714a', cover: function () { return room(SUS[0], { foot: 1 }).replace('0 0 320 200', '0 14 320 180'); }, play: playChoco,
      goal: '증거 두 개로 범인 찾기', dare: '범인을 한 번에 맞히기',
      intro: [
        { art: function () { return room(); }, say: '부엉 박사의 식탁이에요. 접시에 <b>초콜릿</b>이 있었는데…' },
        { art: function () { return room(SUS[0], {}); }, say: '앗, <b>사라졌어요</b>! 바닥에는 자국이, 식탁에는 까만 가루가 남았어요. 범인은 누구일까요?' }
      ],
      predict: { q: '까만 가루가 <b>쇳가루인지</b> 무엇으로 알아낼 수 있을까요?', c: ['돋보기', '자석', '냄새'], a: 1, ans: '쇳가루는 <b>자석</b>에 붙어요. 그래서 자석으로 가려낼 수 있어요.' },
      quiz: [
        { q: '자석에 <b>붙는</b> 것은 무엇일까요?', c: [A.icon('clip', 1.2) + '<span>쇠 클립</span>', '<svg width="50" height="50" viewBox="0 0 40 40">' + PIC.foil + '</svg><span>은박지</span>', A.icon('eraser', 1.2) + '<span>지우개</span>'], wide: 1, hint: '쪽지에 자석을 대면 무엇이 철컥 붙을까요?', exp: '<b>쇠</b>로 된 것은 자석에 붙어요. 은박지는 금속이지만 알루미늄이라 안 붙어요.' },
        { q: '발자국만 보고 범인을 <b>딱 한 명</b>으로 정할 수 없었던 까닭은?', c: ['발 모양이 같은 친구가 또 있어서', '발자국은 증거가 아니라서', '발자국이 까매서'], hint: '용의자 가운데 발 모양이 같은 친구를 세어 봐요.', exp: '증거가 하나면 여럿이 남아요. <b>증거를 더 모으면</b> 한 명으로 좁힐 수 있어요.' }
      ],
      after: '탐정과 과학자는 닮았어요. <b>관찰한 증거</b>를 모아서 무슨 일이 있었는지 <b>추리</b>해요. 참, 동물에게 초콜릿은 해로우니 주면 안 돼요!',
      home: { t: '자석 탐험대', need: '큰 냉장고 자석 하나', steps: ['집 안 물건 다섯 개를 골라 붙을지 먼저 맞혀 봐요.', '자석을 대 보고 맞았는지 확인해요.', '금속인데 안 붙는 것을 찾으면 진짜 탐정!'], safe: '부모님과 함께 해요. 휴대폰 · 카드 · 컴퓨터에는 대지 말고, 작은 자석은 삼키면 아주 위험하니 쓰지 않아요.' },
      more: { g: 3, t: 1, n: 4 },
      make: { badge: ['탐정 배지', '증거로 사건을 해결했어요'], keen: ['명탐정 별 배지', '한 번에 범인을 맞혔어요'] },
      fails: { wrong: ['억울한 친구', '증거 두 개가 모두 맞는지 꼭 확인해요'], foil: ['시치미 떼는 은박지', '금속이라고 모두 자석에 붙지는 않아요'], clank: ['철컥 클립', '쇠 클립은 자석을 좋아해요'], magfoot: ['발자국 문지르기', '모양을 볼 때는 돋보기가 좋아요'] }
    },
    {
      id: 'slime', name: '슬라임 대소동', tag: '섞기', col: '#7cc47a', cover: function () { return slimeArt('soft', 2); }, play: playSlime,
      goal: '말랑이와 탱탱이 만들기', dare: '물풀 4컵으로 큰 말랑이 만들기',
      intro: [
        { art: function () { return slimeArt('sticky', 2); }, say: '연구소가 <b>끈적끈적</b>! 부엉 박사의 슬라임 가게에 큰일이 났어요. 만드는 법을 적은 종이가 없어졌대요.' },
        { art: function () { return slimeArt('soft', 2); }, say: '손님들이 기다려요. 양을 바꿔 가며 <b>만드는 법을 다시 찾아</b> 주세요!' }
      ],
      predict: { q: '붕사물을 <b>많이 넣을수록</b> 슬라임이 더 잘 늘어날까요?', c: ['네, 많을수록 좋아요', '아니요, 알맞아야 해요', '아무 상관 없어요'], a: 1, ans: '너무 적으면 끈적하고, 너무 많으면 끊어져요. <b>알맞은 양</b>이 있어요.' },
      quiz: [
        { q: '물풀 2컵과 붕사물 2숟가락이 <b>말랑이</b>였어요. 물풀이 4컵이면 붕사물은?', c: ['4숟가락', '2숟가락', '8숟가락'], hint: '물풀이 두 배가 되었어요.', exp: '물풀이 두 배면 붕사물도 <b>두 배</b>여야 같은 느낌이 나요.' },
        { q: '물풀과 붕사물을 섞으면 어떻게 되나요?', c: ['섞기 전과 다른 성질이 생겨요', '색만 바뀌어요', '아무것도 안 바뀌어요'], hint: '주르륵 흐르던 물풀이 어떻게 되었나요?', exp: '붕사가 물풀 속 <b>긴 실들을 서로 묶어</b> 줘서, 흐르던 것이 말랑말랑 엉겨요.' }
      ],
      after: '두 물질을 섞으면 <b>새로운 성질</b>이 생기기도 해요. 그리고 얼마나 섞는지에 따라 결과가 달라져요!',
      home: { t: '걸으면 딱딱, 멈추면 흐물', need: '녹말가루 2컵 · 물 1컵 · 넓은 그릇', steps: ['그릇에 녹말가루와 물을 넣고 천천히 섞어요.', '손가락으로 빠르게 톡 쳐 봐요. 그다음 천천히 넣어 봐요.', '물을 조금씩 바꾸면 느낌이 어떻게 달라지는지 봐요.'], safe: '부모님과 함께 해요. 먹지 말고, 막힐 수 있으니 하수구 대신 쓰레기통에 버려요. 붕사는 집에서 쓰지 않아요.' },
      more: { g: 3, t: 1, n: 12 },
      make: { soft: ['쭉쭉 말랑이', '잘 늘어나는 슬라임'], bouncy: ['통통 탱탱이', '튀어 오르는 슬라임'], big: ['큰 말랑이', '물풀 4컵으로 만든 슬라임'] },
      fails: { runny: ['주르륵 물풀', '붕사물이 없으면 엉기지 않아요'], sticky: ['끈적끈적 괴물 손', '붕사물이 모자라면 달라붙어요'], crumb: ['뚝뚝 돌멩이', '붕사물이 너무 많으면 끊어져요'], water: ['그냥 물이잖아', '물풀이 없으면 슬라임이 안 돼요'] }
    }
  ];
  function caseOf(id) { return CASES.filter(function (c) { return c.id === id; })[0]; }

  /* =================== 화면 =================== */
  /* opt(새 연구소 shub.js): start 바로 시작할 사건 · back 연구소로 · show(c) 목록에 보일 사건 · more(c) 더 알아보기 · done(c) 사건을 풀었을 때 */
  function lab(host, ctx, openOld, opt) {
    opt = opt || {};
    var offs = [], timers = [], C = null, step = '', si = 0, pred = null, api = null, Q = null, res = null, fresh = [];
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    host.innerHTML = '<div class="sx lab lb"><div class="sx-body" id="lbBody"></div><div class="sx-toast lb-toast" id="lbToast" hidden></div></div>';
    var body = host.querySelector('#lbBody'), toastEl = host.querySelector('#lbToast'), toastT = 0;
    function $(s) { return body.querySelector(s); }
    function toast(h) { toastEl.innerHTML = h; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 2600); }
    function best(k) { var r = ctx.load(k, null); return r && r.best ? r : { best: {} }; }
    function own(key) { return !!best('sci_lab_items').best[key]; }
    function keep(key) { var r = best('sci_lab_items'); if (r.best[key]) return false; r.best[key] = 1; ctx.save('sci_lab_items', r); return true; }
    function say(h, mood) {
      var s = $('#sxSay'); if (s) { s.innerHTML = h; s.classList.remove('sx-in'); void s.offsetWidth; s.classList.add('sx-in'); }
      var o = body.querySelector('.sx-guide .ow'); if (o && mood != null) o.outerHTML = A.owl(mood);
    }
    function guide(mood, h, small) { return '<div class="sx-guide' + (small ? ' small' : '') + '">' + A.owl(mood) + '<div class="sx-bubble sx-in" id="sxSay">' + h + '</div></div>'; }
    function head(phase) { return '<div class="sx-top"><div class="sx-where"><b>사건</b><span>' + C.name + '</span></div><div class="sx-phase ' + phase[0] + '">' + phase[1] + '</div><button class="sx-x" type="button" data-act="home">연구소</button></div>'; }
    function screen(cls, h) { body.className = 'sx-body ' + cls; body.innerHTML = h; body.scrollTop = 0; }

    /* ---------- 연구소(첫 화면) ---------- */
    function shelf(title, list, kind) {
      var n = 0, h = list.map(function (x) { var ok = own(x.key); if (ok) n++; return '<button type="button" class="lb-it ' + kind + (ok ? ' got' : '') + '" data-it="' + x.key + '"' + (ok ? '' : ' aria-label="아직 못 찾음"') + '>' + (ok ? pic(x.pic, 46) + '<span>' + x.name + '</span>' : '<i>?</i><span>' + x.from + '</span>') + '</button>'; }).join('');
      return '<section class="lb-shelf ' + kind + '"><h2>' + title + ' <small>' + n + ' / ' + list.length + '</small></h2><div class="lb-its">' + h + '</div></section>';
    }
    function seen() { return opt.show ? CASES.filter(opt.show) : CASES; }
    function things(kind) {
      var out = [];
      seen().forEach(function (c) {
        if (kind === 'home') return out.push({ key: c.id + ':home', pic: 'home', name: c.home.t, from: c.name });
        for (var k in c[kind]) out.push({ key: c.id + ':' + k, pic: k, name: c[kind][k][0], note: c[kind][k][1], from: c.name });
      });
      return out;
    }
    function home() {
      clear(); C = null; api = null; Q = null; step = 'home';
      var b = best('sci_lab').best;
      screen('at-lab', '<div class="sx-head">' + A.owl('happy') + '<h1>' + (opt.back ? '<em>사건 파일</em>' : '부엉 박사의 <em>수상한 연구소</em>') + '</h1><span class="lb-sp"></span>' + (opt.back ? '<button class="sx-snd" type="button" data-act="hub">◀ 연구소</button>' : '<button class="sx-snd" type="button" data-act="old">교과서 단계</button>') + '<button class="sx-snd" type="button" data-act="sound">' + (ctx.fxOn() ? '🔔 효과음 켬' : '🔕 효과음 끔') + '</button></div>' +
        '<div class="lb-home"><div class="lb-cases">' + seen().map(function (c) {
          var s = b[c.id] || 0;
          return '<button type="button" class="lb-case" data-case="' + c.id + '" style="border-color:' + c.col + '"><span class="lb-cv">' + c.cover() + '</span><span class="lb-tag" style="background:' + c.col + '">' + c.tag + '</span><b>' + c.name + '</b><span class="lb-st">' + (s ? '★★★'.slice(0, s) + '<i>' + '★★★'.slice(s) + '</i>' : '사건 맡기 ▶') + '</span></button>';
        }).join('') + '</div>' + shelf('발명품과 배지', things('make'), 'make') + shelf('웃긴 실패 도감', things('fails'), 'fails') + shelf('집에서 해 보기', things('home'), 'home') + '</div>');
    }
    function itemTap(key) {
      var p = key.split(':'), c = caseOf(p[0]);
      if (p[1] === 'home') { if ((best('sci_lab').best[c.id] || 0) < 1) return toast('<b>' + c.name + '</b> 사건을 해결하면 열려요'); C = c; return homeCard(); }
      var x = (c.make[p[1]] || c.fails[p[1]]);
      toast(own(key) ? '<b>' + x[0] + '</b> — ' + x[1] : '<b>' + c.name + '</b> 사건에서 찾을 수 있어요');
    }

    /* ---------- 이야기 · 내 생각 ---------- */
    function start(id) { clear(); C = caseOf(id); si = 0; pred = null; fresh = []; res = { solved: false, dare: false }; intro(); }
    function intro() {
      step = 'intro'; var s = C.intro[si];
      screen('at-stage', head(['c', '무슨 일일까?']) + '<div class="sx-stagebox concept">' + guide(si ? 'think' : '', s.say) + '<div class="sx-art lb-art">' + s.art() + '</div>' +
        '<div class="sx-cnav"><span class="sx-dots">' + C.intro.map(function (_, i) { return '<i class="' + (i === si ? 'on' : '') + '"></i>'; }).join('') + '</span><button class="sx-btn go" type="button" data-act="next">' + (si < C.intro.length - 1 ? '다음 ▶' : '내가 해결할게! ▶') + '</button></div></div>');
      $('.sx-btn.go').focus();
    }
    function predict() {
      step = 'predict';
      screen('at-stage', head(['t', '내 생각']) + '<div class="sx-stagebox concept">' + guide('think', C.predict.q) + '<div class="sx-choices wide">' + C.predict.c.map(function (c, i) { return '<button class="sx-ch" type="button" data-pred="' + i + '">' + c + '</button>'; }).join('') + '</div><p class="sx-note">찍어도 괜찮아요. 점수는 없어요. 실험으로 알아봐요!</p></div>');
    }

    /* ---------- 실험 ---------- */
    function goals() { return '<span class="sx-goal' + (res.solved ? ' got' : '') + '">' + (res.solved ? '✓ ' : '★ ') + C.goal + '</span><span class="sx-goal' + (res.dare ? ' got' : '') + '">' + (res.dare ? '✓ ' : '★ 도전: ') + C.dare + '</span>'; }
    function play() {
      step = 'play';
      screen('at-stage', head(['e', '마음대로 실험']) + '<div class="sx-stagebox exp lb-exp">' + guide('', '', true) + '<div class="sx-goals" id="lbGoals">' + goals() + '</div><div id="lbPlay" class="lb-play"></div><div id="lbGo"></div></div>');
      var me = C;
      function found(key, kind) {
        if (!keep(me.id + ':' + key)) return;
        fresh.push(key); var x = me.make[key] || me.fails[key];
        toast(pic(key, 40) + '<span>' + (kind === 'fail' ? '웃긴 실패 발견!' : '새로 얻었어요!') + ' <b>' + x[0] + '</b></span>');
      }
      function mark() {
        var gl = $('#lbGoals'); if (gl) gl.innerHTML = goals();
        var go = $('#lbGo'); if (go && res.solved && !go.innerHTML) { go.innerHTML = '<button class="sx-btn go" type="button" data-act="solve">사건 정리하기 ▶</button>'; try { go.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      }
      api = {
        el: $('#lbPlay'), fxOn: ctx.fxOn, say: say, later: later, beep: ctx.fx, click: null, part: null,
        fail: function (k) { found(k, 'fail'); }, item: function (k) { found(k); },
        solve: function (k) { res.solved = true; if (k) found(k); if (ctx.buddy) ctx.buddy('right'); ctx.fx('ok'); mark(); },
        dare: function (k) { res.dare = true; found(k); mark(); }
      };
      C.play(api);
    }

    /* ---------- 문제 2개 ---------- */
    function startQuiz() {
      clear(); api = null; toastEl.hidden = true;
      Q = { i: 0, first: 0, tries: 0, lock: false, list: C.quiz.map(function (q) { var ix = shuffle([0, 1, 2]); return { q: q, c: ix.map(function (i) { return q.c[i]; }), a: ix.indexOf(0) }; }) };
      question();
    }
    function question() {
      step = 'quiz'; Q.tries = 0; Q.lock = false; var p = Q.list[Q.i];
      screen('at-stage', head(['p', '왜 그럴까? ' + (Q.i + 1) + ' / ' + Q.list.length]) + '<div class="sx-stagebox quiz"><div class="sx-qcol">' + guide('think', '실험에서 본 것을 떠올려 봐요', true) +
        '<div class="sx-q" id="sxQ"><div class="sx-qt">' + p.q.q + '</div><div class="sx-hint" id="sxHint" hidden></div></div></div><div class="sx-acol"><div class="sx-choices' + (p.q.wide ? ' wide' : '') + '">' +
        p.c.map(function (c, i) { return '<button class="sx-ch" type="button" data-ch="' + i + '">' + c + '</button>'; }).join('') + '</div><div class="sx-afterq" id="sxAfter"></div></div></div>');
    }
    function answer(v) {
      if (!Q || Q.lock) return;
      var p = Q.list[Q.i], ok = v === p.a, btn = body.querySelector('[data-ch="' + v + '"]');
      if (!ok) {
        Q.tries++; ctx.fx('no'); if (ctx.buddy) ctx.buddy('wrong'); btn.classList.add('wrong'); btn.disabled = true;
        if (Q.tries === 1) { say('다시 떠올려 볼까요?', 'think'); var h = $('#sxHint'); h.innerHTML = '💡 ' + p.q.hint; h.hidden = false; return; }
      } else { ctx.fx('ok'); if (ctx.buddy) ctx.buddy('right'); if (!Q.tries) Q.first++; $('#sxQ').classList.add('right'); }
      Q.lock = true; say(ok ? '맞아요!' : '괜찮아요. 같이 볼까요?', ok ? 'happy' : '');
      body.querySelector('[data-ch="' + p.a + '"]').classList.add('right');
      $('#sxAfter').innerHTML = '<div class="sx-show"><div class="sx-exp">' + p.q.exp + '</div><button class="sx-btn go" type="button" data-act="nextq">다음 ▶</button></div>';
      var nb = $('#sxAfter .sx-btn'); nb.focus(); try { nb.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }

    /* ---------- 정리 ---------- */
    function result() {
      step = 'result';
      var stars = 1 + (res.dare ? 1 : 0) + (Q.first === Q.list.length ? 1 : 0), r = best('sci_lab'), old = r.best[C.id] || 0, gain = Math.max(0, stars - old);
      if (gain) { r.best[C.id] = stars; ctx.save('sci_lab', r); }
      if (ctx.log) ctx.log('연구소 사건 · ' + C.name + ' 해결' + (res.dare ? ' + 도전 성공' : ''), stars, 'study');
      if (gain) ctx.addStars('study', gain);
      if (opt.done) opt.done(C);
      Q = null;
      screen('at-stage', head(['c', '사건 해결!']) + '<div class="sx-stagebox result lb-result">' + guide('happy', C.after) +
        '<div class="sx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + i * .25 + 's"></i>'; }).join('') + '</div>' +
        (gain ? '<p class="sx-gain"><i class="pg-star study"></i>공부 별 ' + gain + '개를 받았어요</p>' : '') +
        (pred != null ? '<p class="lb-pred">처음 생각: ' + C.predict.c[pred] + (pred === C.predict.a ? ' — 딱 맞았어요! ' : ' → ') + C.predict.ans + '</p>' : '') +
        (fresh.length ? '<div class="lb-fresh">' + fresh.map(function (k) { return '<span>' + pic(k, 44) + (C.make[k] || C.fails[k])[0] + '</span>'; }).join('') + '</div>' : '') +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="more">더 알아보기</button><button class="sx-btn" type="button" data-act="again">다시 하기</button><button class="sx-btn" type="button" data-act="homecard">집에서 해 보기</button><button class="sx-btn go" type="button" data-act="home">연구소로 ▶</button></div></div>');
    }
    function homeCard() {
      step = 'homecard'; var h = C.home, done = own(C.id + ':home');
      screen('at-stage', head(['c', '집에서 해 보기']) + '<div class="sx-stagebox concept">' + guide('happy', '<b>' + h.t + '</b> — 진짜로 해 볼까요?') + '<div class="lb-card"><p><b>준비물</b> ' + h.need + '</p><ol>' + h.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol><p class="lb-safe">⚠ ' + h.safe + '</p></div>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="home">연구소로</button><button class="sx-btn go" type="button" data-act="didhome"' + (done ? ' disabled' : '') + '>' + (done ? '✓ 해 봤어요' : '해 봤어요!') + '</button></div></div>');
    }

    on(host, 'click', function (e) {
      var pt = e.target.closest('[data-part]');
      if (pt && api && api.part && pt.closest('#lbPlay')) return api.part(pt.getAttribute('data-part'));
      var b = e.target.closest('[data-act],[data-case],[data-it],[data-k],[data-pred],[data-ch]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.k != null) return api && api.click && api.click(d.k);
      if (d.case) return start(d.case);
      if (d.it) return itemTap(d.it);
      if (d.pred != null) { pred = +d.pred; ctx.fx('put'); return play(); }
      if (d.ch != null) return answer(+d.ch);
      if (d.act === 'hub') return opt.back();
      if (d.act === 'home') return opt.back && opt.start ? opt.back() : home();
      if (d.act === 'old') return openOld(null);
      if (d.act === 'more') return C.more ? openOld(C.more) : opt.more(C);
      if (d.act === 'sound') { ctx.fxSet(!ctx.fxOn()); return home(); }
      if (d.act === 'next') { si++; return si < C.intro.length ? intro() : predict(); }
      if (d.act === 'solve') return startQuiz();
      if (d.act === 'nextq') { Q.i++; return Q.i < Q.list.length ? question() : result(); }
      if (d.act === 'again') return start(C.id);
      if (d.act === 'homecard') return homeCard();
      if (d.act === 'didhome') { if (keep(C.id + ':home')) { ctx.fx('fan'); if (ctx.log) ctx.log('집에서 해 보기 · ' + C.home.t, 0, 'study'); } return homeCard(); }
    });
    if (opt.start) start(opt.start); else home();
    return function () { clear(); clearTimeout(toastT); offs.forEach(function (f) { f(); }); host.innerHTML = ''; };
  }

  function mount(host, ctx) {
    var off = null;
    function toLab() { if (off) off(); off = lab(host, ctx, toOld); }
    /* 예전 교과서 단계. open = {g 학년, t 학기, n 단계} 이면 그 단계로 바로 */
    function toOld(open) {
      if (off) off();
      var c = Object.create(ctx); c.back = toLab; c.open = open;
      off = window.SciRoom.mount(host, c);
    }
    toLab();
    return function () { if (off) off(); off = null; };
  }
  /* 사건 더하기(scase.js): make · fails 의 셋째 칸이 그림(이모지나 SVG 조각) */
  function add(list) { list.forEach(function (c) { ['make', 'fails'].forEach(function (k) { for (var id in c[k]) PIC[id] = c[k][id][2]; }); CASES.push(c); }); }
  return { mount: mount, lab: lab, add: add, caseOf: caseOf, _t: { CASES: CASES, capOf: capOf, launchOf: launchOf, boardOf: boardOf, slimeOf: slimeOf, RIDERS: RIDERS, MATS: MATS, SHAPES: SHAPES, PIC: PIC, SUS: SUS } };
})();
