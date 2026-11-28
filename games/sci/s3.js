/* 과학공부 3학년 50단계. 지금은 1~13단계(과학자처럼 탐구해요 · 물질의 성질)까지, 나머지는 제목만('만드는 중').
   2학년보다 어렵게: 실험 앞 예상 · 같게 할 것과 다르게 할 것 · 사실과 의견 · 결과로 결론 내기를 문제에 넣음.
   문제 모양은 s2.js 와 같음: {q, c:[정답, 오답…], hint, exp, vis, wide} · {q, ox} · 함수(R) 로 그때그때 만드는 문제. */
(function () {
  var A = window.SciArt, I = A.I;
  window.SciGrades = window.SciGrades || {};
  function has(w) { w = String(w).replace(/<[^>]*>/g, ''); var c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 !== 0; }
  function eul(w) { return w + (has(w) ? '을' : '를'); }
  function fig(k, name, cls) { return '<figure class="sx-fig ' + (cls || '') + '">' + A.icon(k, cls === 'big' ? 2.6 : 1.6) + '<figcaption>' + name + '</figcaption></figure>'; }
  function figs(list, arrow) { return '<div class="sx-row">' + list.map(function (f) { return fig(f[0], f[1], f[2]); }).join(arrow ? '<span class="sx-arrow">›</span>' : '') + '</div>'; }
  function ic(k, name) { return A.icon(k, 1.3) + '<span>' + name + '</span>'; }
  function soon(t) { return { title: t }; }

  /* ---------- 3학년 작은 그림(40×40) — SciArt.I 에 더함 ---------- */
  var GR = '#9aa3ad', GR2 = '#6b7480', WD = '#c99658', WD2 = '#9a6a35';
  var ADD = {
    lens: '<circle cx="16" cy="16" r="11" fill="#d8eef9" stroke="#3a5f7a" stroke-width="3"/><ellipse cx="12" cy="12" rx="3" ry="2" fill="#fff" opacity=".8"/><path d="M24 24l11 11" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/>',
    ruler: '<rect x="2" y="13" width="36" height="14" rx="2" fill="#f5d76e" stroke="#b8901e" stroke-width="1.5"/><path d="M6 13v6M10 13v4M14 13v6M18 13v4M22 13v6M26 13v4M30 13v6M34 13v4" stroke="#7a5a10" stroke-width="1.2"/>',
    scale: '<rect x="6" y="26" width="28" height="10" rx="2" fill="#7e93a8"/><rect x="9" y="22" width="22" height="5" fill="#b6c4d2"/><rect x="13" y="29" width="14" height="5" rx="1" fill="#e8f2d8"/><path d="M14 22q6-10 12 0" fill="#f2a33a"/>',
    spoon: '<ellipse cx="13" cy="12" rx="7" ry="9" fill="' + GR + '" stroke="' + GR2 + '" stroke-width="1.5" transform="rotate(-35 13 12)"/><path d="M18 18l17 17" stroke="' + GR + '" stroke-width="4" stroke-linecap="round"/><ellipse cx="11" cy="9" rx="2" ry="3" fill="#fff" opacity=".7" transform="rotate(-35 11 9)"/>',
    nail: '<path d="M10 6h20" stroke="' + GR2 + '" stroke-width="5" stroke-linecap="round"/><path d="M20 8v24l-2 5h4l-2-5" stroke="' + GR + '" stroke-width="4" fill="' + GR + '"/>',
    clip: '<path d="M14 34V10a6 6 0 0 1 12 0v20a3 3 0 0 1-6 0V12" fill="none" stroke="' + GR2 + '" stroke-width="2.6" stroke-linecap="round"/>',
    coin: '<circle cx="20" cy="20" r="14" fill="#d7d9dc" stroke="#9aa0a6" stroke-width="2"/><circle cx="20" cy="20" r="10" fill="none" stroke="#b0b4b9" stroke-width="1.2"/><text x="20" y="25" font-size="12" text-anchor="middle" font-family="Jua,sans-serif" fill="#6b7480">100</text>',
    can: '<rect x="11" y="6" width="18" height="29" rx="3" fill="#cfd6dd" stroke="#8a96a3" stroke-width="1.5"/><rect x="11" y="13" width="18" height="12" fill="#e0645a"/><ellipse cx="20" cy="6" rx="9" ry="2.5" fill="#e8edf2" stroke="#8a96a3"/>',
    block: '<rect x="5" y="10" width="30" height="22" rx="2" fill="' + WD + '" stroke="' + WD2 + '" stroke-width="1.5"/><path d="M8 16q12-4 24 0M8 22q10 3 24-1M8 27q14-3 24 1" fill="none" stroke="' + WD2 + '" stroke-width="1"/>',
    chop: '<path d="M10 4l6 33M24 4l-2 33" stroke="#e2c08a" stroke-width="4" stroke-linecap="round"/><path d="M10 4l6 33M24 4l-2 33" stroke="' + WD2 + '" stroke-width="1" opacity=".5"/>',
    pcup: '<path d="M9 7h22l-3 29H12z" fill="#9fd3f2" fill-opacity=".7" stroke="#3a8ac9" stroke-width="2"/><path d="M12 12h16" stroke="#fff" stroke-width="1.5"/>',
    pruler: '<rect x="2" y="13" width="36" height="14" rx="2" fill="#8fd18a" fill-opacity=".8" stroke="#3f8a3a" stroke-width="1.5"/><path d="M6 13v6M10 13v4M14 13v6M18 13v4M22 13v6M26 13v4M30 13v6M34 13v4" stroke="#2a6a2a" stroke-width="1.2"/>',
    cap: '<rect x="9" y="15" width="22" height="13" rx="3" fill="#3a8ac9"/><path d="M11 15v13M15 15v13M19 15v13M23 15v13M27 15v13" stroke="#2a6aa5" stroke-width="1.2"/>',
    ball: '<circle cx="20" cy="21" r="14" fill="#e0574a"/><path d="M7 17q13 6 26 0" stroke="#f5c842" stroke-width="3" fill="none"/><ellipse cx="14" cy="14" rx="4" ry="2.5" fill="#fff" opacity=".5"/>',
    band: '<ellipse cx="20" cy="20" rx="15" ry="9" fill="none" stroke="#c97a3a" stroke-width="3.5"/>',
    eraser: '<rect x="5" y="13" width="30" height="15" rx="3" fill="#f7f3ea" stroke="#b8b0a0" stroke-width="1.5"/><rect x="5" y="13" width="12" height="15" rx="3" fill="#6aa8e0"/>',
    boot: '<path d="M10 4h14v20l10 4v8H10z" fill="#3f9a5a" stroke="#2a6a3a" stroke-width="1.5"/><path d="M10 33h24" stroke="#2a6a3a" stroke-width="3"/>',
    glass: '<path d="M9 6h22l-2 30H11z" fill="#eaf6fc" fill-opacity=".6" stroke="#7fb5d5" stroke-width="2"/><path d="M13 10l-1 20" stroke="#fff" stroke-width="2"/><path d="M11 22h18" stroke="#7fb5d5" stroke-width="1" opacity=".6"/>',
    marble: '<circle cx="20" cy="20" r="12" fill="#bfe3f5" stroke="#6aa8d0" stroke-width="2"/><path d="M13 22q7-9 14 2" stroke="#3a8ac9" stroke-width="3" fill="none"/><circle cx="15" cy="14" r="3" fill="#fff" opacity=".8"/>',
    paper: '<path d="M9 4h16l7 7v25H9z" fill="#fffdf6" stroke="#b8b0a0" stroke-width="1.5"/><path d="M25 4v7h7" fill="#eee5d0" stroke="#b8b0a0" stroke-width="1.5"/><path d="M13 18h15M13 23h15M13 28h10" stroke="#cfc6b4" stroke-width="1.5"/>',
    papercup: '<path d="M9 7h22l-3 29H12z" fill="#fffdf6" stroke="#b8b0a0" stroke-width="2"/><path d="M11 18h18" stroke="#f2a0b5" stroke-width="4"/>',
    mcup: '<path d="M9 7h22l-2 29H11z" fill="#c5ccd3" stroke="#7e8894" stroke-width="2"/><path d="M13 10v22" stroke="#fff" stroke-width="2" opacity=".7"/>',
    foam: '<rect x="5" y="11" width="30" height="20" rx="2" fill="#fff" stroke="#c9c9c9" stroke-width="1.5"/><g fill="#e6e6e6"><circle cx="11" cy="17" r="2"/><circle cx="19" cy="22" r="2"/><circle cx="28" cy="16" r="2"/><circle cx="25" cy="26" r="2"/><circle cx="12" cy="26" r="2"/></g>',
    glue: '<rect x="12" y="12" width="16" height="25" rx="4" fill="#e9f3fb" stroke="#6aa8d0" stroke-width="1.8"/><path d="M16 12l2-8h4l2 8" fill="#f2a33a"/><rect x="14" y="20" width="12" height="8" fill="#6aa8e0"/>',
    powder: '<path d="M8 18h24l-3 18H11z" fill="#f2f2f2" stroke="#9aa3ad" stroke-width="1.8"/><path d="M10 18q10-6 20 0" fill="#fff" stroke="#c9c9c9"/><text x="20" y="31" font-size="8" text-anchor="middle" font-family="Jua,sans-serif" fill="#6b7480">붕사</text>',
    bounce: '<circle cx="20" cy="15" r="9" fill="#7cc47a" stroke="#4f9a4a" stroke-width="1.5"/><ellipse cx="20" cy="36" rx="9" ry="2" fill="#000" opacity=".15"/><path d="M8 24q-2 4 0 7M32 24q2 4 0 7" stroke="#9aa3ad" stroke-width="1.5" fill="none"/>',
    foot: '<g fill="#8a6a4a"><ellipse cx="13" cy="28" rx="5" ry="7"/><circle cx="8" cy="18" r="2.4"/><circle cx="12" cy="16" r="2.4"/><circle cx="17" cy="17" r="2.4"/><ellipse cx="28" cy="15" rx="5" ry="7"/><circle cx="23" cy="5" r="2.4"/><circle cx="27" cy="3.5" r="2.4"/><circle cx="32" cy="4.5" r="2.4"/></g>',
    bike: '<g fill="none" stroke="#3a6fa5" stroke-width="2.6"><circle cx="10" cy="27" r="7"/><circle cx="30" cy="27" r="7"/><path d="M10 27l8-12h9l3 12M18 15l3 12M16 11h5"/></g>',
    chair: '<path d="M12 4v32M28 20v16M12 20h16M12 20v-4" stroke="' + WD2 + '" stroke-width="3" fill="none"/><rect x="11" y="17" width="19" height="4" fill="' + WD + '"/>'
  };
  for (var k in ADD) I[k] = ADD[k];

  /* ---------- 3학년 그림 ---------- */
  var CM = 18, X0 = 20;   // 자: 1cm = 18
  function rulerBody() {
    var o = '<rect x="10" y="44" width="240" height="30" rx="4" fill="#f5d76e" stroke="#b8901e" stroke-width="2"/>';
    for (var c = 0; c <= 12; c++) {
      var x = X0 + c * CM;
      o += '<path d="M' + x + ' 44v12" stroke="#5a4210" stroke-width="1.6"/><text x="' + x + '" y="70" font-size="9" text-anchor="middle" font-family="Jua,sans-serif" fill="#5a4210">' + c + '</text>';
      if (c < 12) o += '<path d="M' + (x + CM / 2) + ' 44v7" stroke="#5a4210" stroke-width="1"/>';
    }
    return o;
  }
  function pencil(a, b) {
    var x1 = X0 + a * CM, x2 = X0 + b * CM;
    return '<path d="M' + x1 + ' 26h' + (x2 - x1 - 12) + 'v14H' + x1 + 'z" fill="#f2a33a" stroke="#a8641a" stroke-width="1.5"/>' +
      '<path d="M' + (x2 - 12) + ' 26l12 7-12 7z" fill="#f3d9a8" stroke="#a8641a" stroke-width="1.2"/><path d="M' + (x2 - 3) + ' 31.5l3 1.5-3 1.5z" fill="#333"/>' +
      '<rect x="' + (x1 - 6) + '" y="26" width="7" height="14" rx="2" fill="#f28da0"/>' +
      '<path d="M' + x1 + ' 40v6M' + x2 + ' 40v6" stroke="#d9453b" stroke-width="2" stroke-dasharray="2 2"/>';
  }
  function ruler(a, b) { return A.svg(260, 80, rulerBody() + pencil(a, b), 'ruler', 2.2); }
  /* 고무줄 늘이기: v = 당긴 길이(0~10) */
  function band(v) {
    var x2 = 70 + v * 14, thin = Math.max(1.6, 4.5 - v * 0.28);
    return A.svg(260, 90, '<rect x="40" y="20" width="12" height="50" rx="3" fill="' + WD + '"/>' +
      '<path d="M52 36L' + x2 + ' 40L52 54" fill="none" stroke="#c97a3a" stroke-width="' + thin.toFixed(1) + '" stroke-linejoin="round"/>' +
      (v ? '<circle cx="' + (x2 + 4) + '" cy="40" r="8" fill="#f6c9a0"/>' : '') +
      '<path d="M40 80h200" stroke="#ccc" stroke-dasharray="3 4"/><text x="150" y="88" font-size="9" text-anchor="middle" font-family="Jua,sans-serif" fill="#888">당긴 길이</text>', 'band', 2.2);
  }
  /* 긁기: k 물체 막대에 못으로 긁은 자국(0 없음 ~ 3 깊음) */
  function scratch(list) {
    var o = '';
    list.forEach(function (p, i) {
      var y = 10 + i * 34, fill = { m: '#b8c0c8', p: '#8fc7ea', w: WD, r: '#3a3a3a' }[p.t];
      o += '<rect x="70" y="' + y + '" width="150" height="22" rx="4" fill="' + fill + '" stroke="#555" stroke-width="1"/>' +
        '<text x="62" y="' + (y + 16) + '" font-size="11" text-anchor="end" font-family="Jua,sans-serif" fill="#333">' + p.name + '</text>';
      if (p.show) {
        var dep = p.d;
        if (dep === 0) o += '<path d="M95 ' + (y + 11) + 'h80" stroke="#fff" stroke-width="1" opacity=".7"/>';
        else o += '<path d="M95 ' + (y + 11) + 'q20-' + dep + ' 40 0t40 0" stroke="' + (p.t === 'r' ? '#f2e6d0' : '#4a2a10') + '" stroke-width="' + dep + '" fill="none" opacity=".85"/>';
      }
    });
    return A.svg(230, list.length * 34 + 10, o, 'scratch', 2.2);
  }
  /* 물풀 + 붕사 섞기: st 0~3 */
  function bowl(st) {
    var o = '<path d="M30 40h160q-6 52-80 52T30 40z" fill="#eaf4fb" stroke="#7fb5d5" stroke-width="3"/>';
    if (st === 0) o += '<path d="M40 52q70 12 140 0q-6 34-70 34T40 52z" fill="#cfe6f6" opacity=".9"/><text x="110" y="74" font-size="11" text-anchor="middle" font-family="Jua,sans-serif" fill="#3a6a8a">주르륵 흐르는 물풀</text>';
    if (st === 1) o += '<path d="M40 52q70 12 140 0q-6 34-70 34T40 52z" fill="#cfe6f6"/><path d="M150 4l-18 30" stroke="#6aa8e0" stroke-width="5" stroke-linecap="round"/><g fill="#6aa8e0"><circle cx="128" cy="44" r="3"/><circle cx="120" cy="54" r="2.5"/></g>';
    if (st === 2) o += '<path d="M40 52q70 12 140 0q-6 34-70 34T40 52z" fill="#dff0fa"/><path d="M72 66q10-14 26-4t26 2" fill="#9fd89a" stroke="#4f9a4a" stroke-width="2"/><path d="M150 10l-40 50" stroke="' + WD2 + '" stroke-width="5" stroke-linecap="round"/>';
    if (st === 3) o += '<circle cx="110" cy="58" r="20" fill="#7cc47a" stroke="#4f9a4a" stroke-width="2.5"/><ellipse cx="102" cy="50" rx="6" ry="3.5" fill="#fff" opacity=".55"/>';
    return A.svg(220, 100, o, 'bowl', 2.2);
  }

  /* ========== 1. 과학자처럼 탐구해요 (1~4) ========== */
  var T1 = {
    title: '관찰하기',
    concept: [
      { art: figs([['eye', '보기'], ['ear', '듣기'], ['nose', '냄새 맡기'], ['hand', '만지기']]), say: '과학자는 여러 감각을 써서 <b>자세히 관찰</b>해요. 돋보기 같은 도구도 써요.' },
      { art: figs([['lens', '돋보기', 'big']]), say: '돋보기로 보면 눈으로만 볼 때 보이지 않던 <b>작은 무늬</b>까지 보여요.' },
      { art: figs([['apple', '사과', 'big']]), say: '관찰한 것은 <b>사실</b>대로 적어요. "빨갛다"는 사실, "맛있겠다"는 내 <b>생각(의견)</b>이에요.' }
    ],
    exp: [
      { type: 'sort', say: '사과를 관찰했어요. 어떤 감각으로 알아낸 것인지 나누어 봐요.',
        bins: [{ id: 'eye', label: '눈', k: 'eye' }, { id: 'hand', label: '손', k: 'hand' }, { id: 'nose', label: '코', k: 'nose' }, { id: 'ear', label: '귀', k: 'ear' }],
        items: [{ name: '빨간색이에요', bin: 'eye' }, { name: '꼭지가 짧아요', bin: 'eye' }, { name: '껍질이 매끈해요', bin: 'hand' }, { name: '단단하고 무거워요', bin: 'hand' },
          { name: '새콤한 냄새가 나요', bin: 'nose' }, { name: '두드리면 통통 소리가 나요', bin: 'ear' }],
        after: '여러 감각을 함께 쓰면 하나의 물체를 <b>더 자세히</b> 알 수 있어요.' },
      { type: 'sort', say: '관찰 기록을 사실과 생각(의견)으로 나누어 봐요.',
        bins: [{ id: 'f', label: '관찰한 사실' }, { id: 'o', label: '내 생각' }],
        items: [{ name: '사과가 손바닥만 해요', bin: 'f' }, { name: '껍질에 작은 점이 있어요', bin: 'f' }, { name: '무게가 200g이에요', bin: 'f' },
          { name: '맛있을 것 같아요', bin: 'o', why: '맛있을지는 먹어 보기 전에는 몰라요. 내 생각이에요.' }, { name: '제일 예쁜 사과예요', bin: 'o', why: '예쁜지는 사람마다 달라요.' }],
        after: '관찰 기록에는 <b>누가 봐도 같은 사실</b>을 적어요.' }
    ],
    quiz: [
      { q: '관찰할 때 <b>조심해야 할</b> 행동은?', c: ['모르는 것을 함부로 맛보기', '돋보기로 자세히 보기', '손으로 살살 만져 보기'], exp: '모르는 물질은 위험할 수 있어 맛보거나 냄새를 세게 맡으면 안 돼요.' },
      { q: '다음 중 관찰한 <b>사실</b>은?', c: ['돌멩이가 회색이에요', '돌멩이가 귀여워요', '돌멩이가 슬퍼 보여요'] },
      { q: '다음 중 내 <b>생각(의견)</b>은?', c: ['이 꽃이 가장 아름다워요', '꽃잎이 5장이에요', '꽃잎이 분홍색이에요'] },
      { q: '작은 무늬를 자세히 보려면 어떤 도구를 쓸까요?', c: [ic('lens', '돋보기'), ic('ruler', '자'), ic('scale', '저울')], wide: true },
      { q: '눈을 감고도 알 수 있는 것은?', c: ['물체가 차가운지 따뜻한지', '물체의 색깔', '물체에 그려진 그림'] },
      { q: '관찰은 눈으로만 하는 거예요.', ox: false, exp: '귀 · 코 · 손 같은 여러 감각과 도구를 함께 써요.' },
      { q: '친구와 같은 물체를 관찰해도 사실은 똑같이 적을 수 있어요.', ox: true },
      { q: '"이 돌은 무겁다"보다 더 정확한 관찰 기록은?', c: ['이 돌은 저울로 재니 300g이에요', '이 돌은 엄청 무거워요', '이 돌은 무거운 것 같아요'], hint: '숫자로 나타내면 누구나 똑같이 알 수 있어요' }
    ],
    think: [
      { q: '두 친구가 같은 귤을 보고 한 명은 "크다", 한 명은 "작다"고 했어요. 어떻게 하면 다툼 없이 기록할 수 있을까요?', c: ['자로 재서 숫자로 적어요', '목소리 큰 친구 말을 따라요', '귤을 먹어 버려요'] },
      { q: '어두운 방에서 어떤 물체를 관찰해요. 가장 쓰기 <b>어려운</b> 감각은?', c: ['눈(보기)', '손(만지기)', '귀(듣기)'] },
      { q: '관찰한 것을 그림과 글로 기록해 두면 좋은 점은?', c: ['나중에 다시 보고 비교할 수 있어요', '물체가 커져요', '실험을 안 해도 돼요'] },
      { q: '새로 본 곤충을 관찰할 때 가장 알맞은 방법은?', c: ['돋보기로 보고 몸의 생김새를 그려요', '손으로 꽉 잡아 봐요', '맛을 봐요'] }
    ],
    nq: 6, nt: 3
  };

  var T2 = {
    title: '측정하기',
    concept: [
      { art: figs([['ruler', '자'], ['scale', '저울']]), say: '길이는 <b>자</b>로, 무게는 <b>저울</b>로 재요. 이렇게 숫자로 재는 것을 <b>측정</b>이라고 해요.' },
      { art: ruler(0, 7), say: '자로 잴 때는 물체 끝을 <b>0 눈금</b>에 맞추고, 다른 끝의 눈금을 읽어요. 이 연필은 <b>7cm</b>!' },
      { art: ruler(2, 9), say: '0에 못 맞췄다면? 끝 눈금끼리 빼요. 9 − 2 = <b>7cm</b>. 같은 연필이니 길이도 같아요.' }
    ],
    exp: [
      { type: 'slide', label: '연필 옮기기', min: 0, max: 5, v0: 3, unit: '',
        fmt: function (v) { return '왼쪽 끝 ' + v; },
        art: function (v) { return ruler(v, v + 7); },
        say: function (v) { return v === 0 ? '연필 끝을 <b>0 눈금</b>에 맞췄어요! 오른쪽 끝 눈금 7 → <b>7cm</b>예요.' : '왼쪽 끝은 ' + v + ', 오른쪽 끝은 ' + (v + 7) + '. ' + (v + 7) + ' − ' + v + ' = <b>7cm</b>. 0에 맞추면 더 쉬워요!'; },
        goals: [{ name: '0 눈금에 맞추기', test: function (v) { return v === 0; } }],
        after: '어디에 놓아도 연필 길이는 7cm. 하지만 <b>0 눈금에 맞추면</b> 빼기 없이 바로 읽을 수 있어요.' }
    ],
    quiz: [
      function (R) { var b = R.ri(3, 11); return { q: '연필의 길이는 몇 cm일까요?', vis: ruler(0, b), c: [b + 'cm', (b + 1) + 'cm', (b - 1) + 'cm'] }; },
      function (R) { var a = R.ri(1, 3), l = R.ri(4, 8); return { q: '연필의 길이는 몇 cm일까요?', vis: ruler(a, a + l), c: [l + 'cm', (a + l) + 'cm', a + 'cm'], hint: '오른쪽 끝 눈금에서 왼쪽 끝 눈금을 빼요', exp: (a + l) + ' − ' + a + ' = ' + l + '이에요.' }; },
      { q: '무게를 잴 때 쓰는 도구는?', c: [ic('scale', '저울'), ic('ruler', '자'), ic('lens', '돋보기')], wide: true },
      { q: '자로 길이를 잴 때 물체 끝을 맞추면 좋은 눈금은?', c: ['0', '5', '10'] },
      { q: '"책상 길이는 7"이라고 적으면 무엇이 빠졌을까요?', c: ['단위(cm 같은)', '책상 색깔', '날짜'], exp: '7cm 인지 7m 인지 몰라요. 숫자 뒤에 단위를 꼭 붙여요.' },
      { q: '뼘으로 잰 길이는 사람마다 다를 수 있어요.', ox: true, exp: '손 크기가 다르니까요. 그래서 자 같은 같은 도구를 써요.' },
      { q: '1cm 가 10개 모이면 몇 cm일까요?', c: ['10cm', '1cm', '100cm'] }
    ],
    think: [
      { q: '나와 동생이 각자 뼘으로 책상을 재었더니 나는 5뼘, 동생은 7뼘이었어요. 왜 다를까요?', c: ['손 크기(뼘 길이)가 달라서', '책상이 늘어나서', '동생이 틀려서만'] },
      { q: '오른쪽 끝이 12, 왼쪽 끝이 4인 막대의 길이는?', c: ['8cm', '12cm', '16cm'], hint: '큰 수에서 작은 수를 빼요' },
      { q: '같은 실험을 세 번 재었더니 7cm, 7cm, 8cm 가 나왔어요. 가장 좋은 방법은?', c: ['여러 번 재서 비교해 보고 다시 확인해요', '제일 큰 값만 적어요', '재지 않은 걸로 해요'] },
      { q: '키를 잴 때 신발을 신고 재면 어떻게 될까요?', c: ['실제 키보다 크게 나와요', '작게 나와요', '똑같아요'] }
    ],
    nq: 6, nt: 3
  };

  var T3 = {
    title: '분류하기',
    concept: [
      { art: figs([['bike', '자전거'], ['chair', '의자'], ['ball', '공'], ['can', '캔']]), say: '여러 물체를 <b>기준</b>에 따라 무리 지어 나누는 것을 <b>분류</b>라고 해요.' },
      { art: figs([['bike', '바퀴 있음'], ['chair', '바퀴 없음']]), say: '"바퀴가 있다 / 없다"처럼 <b>누가 해도 결과가 같은</b> 기준이 좋은 기준이에요.' },
      { art: figs([['flower', '?']]), say: '"예쁘다 / 안 예쁘다"는 사람마다 달라서 <b>좋은 기준이 아니에요</b>.' }
    ],
    exp: [
      { type: 'sort', say: '기준: <b>물에 넣으면 뜰까요?</b> 물체를 나누어 봐요.',
        bins: [{ id: 'f', label: '뜬다' }, { id: 's', label: '가라앉는다' }],
        items: [{ k: 'block', name: '나무 토막', bin: 'f' }, { k: 'foam', name: '스타이로폼', bin: 'f' }, { k: 'cap', name: '플라스틱 병뚜껑', bin: 'f' },
          { k: 'nail', name: '쇠못', bin: 's', why: '쇠는 무거워서 물에 가라앉아요.' }, { k: 'marble', name: '유리구슬', bin: 's' }, { k: 'coin', name: '동전', bin: 's' }],
        after: '같은 물체도 <b>기준을 바꾸면</b> 다른 무리에 들어갈 수 있어요.' },
      { type: 'sort', say: '이번엔 기준을 바꿔요: <b>쇠로 만들었나요?</b>',
        bins: [{ id: 'y', label: '쇠로 만듦' }, { id: 'n', label: '쇠가 아님' }],
        items: [{ k: 'nail', name: '쇠못', bin: 'y' }, { k: 'clip', name: '클립', bin: 'y' }, { k: 'block', name: '나무 토막', bin: 'n' },
          { k: 'marble', name: '유리구슬', bin: 'n' }, { k: 'eraser', name: '지우개', bin: 'n' }],
        after: '기준이 달라지면 무리도 달라져요. 분류할 때는 <b>기준을 먼저 정해요</b>.' }
    ],
    quiz: [
      { q: '분류 기준으로 가장 알맞은 것은?', c: ['다리가 있다 / 없다', '귀엽다 / 안 귀엽다', '좋다 / 싫다'] },
      { q: '"맛있다 / 맛없다"가 좋은 기준이 아닌 까닭은?', c: ['사람마다 생각이 달라서', '말이 길어서', '두 글자라서'] },
      { q: '<b>날개가 있는 것</b>으로 분류되는 것은?', c: ['참새', '고양이', '붕어'] },
      { q: '물에 뜨는 것끼리 묶인 것은?', c: ['나무 토막 · 스타이로폼', '쇠못 · 유리구슬', '동전 · 나무 토막'] },
      { q: '같은 물체라도 기준이 바뀌면 다른 무리에 들어갈 수 있어요.', ox: true },
      { q: '분류할 때 가장 먼저 할 일은?', c: ['기준 정하기', '물체 버리기', '결과 쓰기'] },
      { q: '"바퀴가 있다"에 들어가지 <b>않는</b> 것은?', c: ['의자', '자전거', '자동차'] }
    ],
    think: [
      { q: '사과 · 바나나 · 레몬 · 토마토를 "노란색 / 노란색 아님"으로 나누면, 노란색 무리는?', c: ['바나나 · 레몬', '사과 · 토마토', '사과 · 레몬'] },
      { q: '참새 · 펭귄 · 나비 · 고양이를 "하늘을 날 수 있다"로 나누면 날 수 <b>없는</b> 무리는?', c: ['펭귄 · 고양이', '참새 · 나비', '펭귄 · 나비'], exp: '펭귄은 날개가 있지만 날지 못해요. 기준을 잘 읽어요!' },
      { q: '친구가 분류한 결과를 보고 기준을 알아맞히는 놀이를 해요. "공 · 구슬 · 귤" 이 한 무리라면 기준은?', c: ['둥근 모양이다', '먹을 수 있다', '쇠로 만들었다'] },
      { q: '분류를 하면 좋은 점은?', c: ['많은 물체를 정리하고 찾기 쉬워요', '물체가 늘어나요', '물체가 가벼워져요'] }
    ],
    nq: 6, nt: 3
  };

  var STEPS = [{ name: '궁금한 점 정하기' }, { name: '결과 예상하기' }, { name: '실험 계획하기' }, { name: '실험하기' }, { name: '결과 정리하기' }, { name: '결론 내리기' }];
  var T4 = {
    title: '예상 · 추리 · 탐구 순서',
    concept: [
      { art: figs([['foot', '발자국', 'big']]), say: '<b>추리</b>: 지금 보이는 것(발자국)으로 보이지 않는 것(누가 지나갔을까)을 짐작해요.' },
      { art: figs([['sprout', '오늘'], ['grown', '일주일 뒤?']], true), say: '<b>예상</b>: 지금까지 알게 된 것으로 <b>앞으로 일어날 일</b>을 미리 생각해요.' },
      { art: A.pots([{ st: 1, label: '물 줌' }, { st: 0, dry: true, label: '물 안 줌' }]), say: '공정한 실험: <b>알아보려는 것 하나만 다르게</b>, 나머지는 모두 <b>같게</b> 해요.' }
    ],
    exp: [
      { type: 'order', say: '과학자가 탐구하는 순서대로 카드를 놓아 봐요.', items: STEPS,
        after: '궁금한 점 → 예상 → 계획 → 실험 → 정리 → 결론. 예상과 결과가 달라도 괜찮아요. <b>다시 탐구</b>하면 돼요.' },
      { type: 'sort', say: '"햇빛이 식물 자라는 데 필요할까?" 실험이에요. 무엇을 <b>같게</b>, 무엇을 <b>다르게</b> 할까요?',
        bins: [{ id: 'same', label: '같게 할 것' }, { id: 'diff', label: '다르게 할 것' }],
        items: [{ name: '햇빛을 받는지', bin: 'diff' }, { name: '물의 양', bin: 'same', why: '물의 양이 다르면 무엇 때문인지 알 수 없어요.' }, { name: '화분 크기', bin: 'same' },
          { name: '흙의 종류', bin: 'same' }, { name: '식물의 종류', bin: 'same' }],
        after: '알아보려는 것(햇빛)만 다르게 해야 결과가 <b>햇빛 때문</b>이라고 말할 수 있어요.' }
    ],
    quiz: [
      { q: '눈 위의 발자국을 보고 "고양이가 지나갔다"고 생각했어요. 이것은?', c: ['추리', '측정', '분류'] },
      { q: '"내일 아침에는 얼음이 얼 거야"처럼 앞으로 일어날 일을 생각하는 것은?', c: ['예상', '분류', '측정'] },
      { q: '탐구에서 가장 먼저 하는 일은?', c: ['궁금한 점 정하기', '결론 내리기', '결과 정리하기'] },
      { q: '실험에서 알아보려는 것은 하나만 다르게 해요.', ox: true },
      { q: '예상과 실험 결과가 다르면 실험은 실패한 거예요.', ox: false, exp: '예상이 틀린 것도 새로 알게 된 거예요. 결과를 그대로 적고 다시 생각해요.' },
      { q: '"물의 양에 따라 싹이 트는 빠르기가 달라질까?" 실험에서 <b>다르게</b> 할 것은?', c: ['물의 양', '씨앗의 종류', '화분 크기'] },
      { q: '실험 결과를 표나 그래프로 정리하면 좋은 점은?', c: ['한눈에 비교하기 쉬워요', '실험이 빨리 끝나요', '결과가 바뀌어요'] }
    ],
    think: [
      { q: '두 화분 중 하나는 햇빛 · 물 50mL, 다른 하나는 그늘 · 물 100mL 에 두었어요. 이 실험의 문제점은?', c: ['다르게 한 것이 두 가지라 무엇 때문인지 몰라요', '화분이 두 개뿐이에요', '아무 문제 없어요'], exp: '햇빛과 물을 동시에 바꾸면 결과가 어느 것 때문인지 알 수 없어요.' },
      { q: '젖은 땅과 우산 쓴 사람들을 보고 "조금 전에 비가 왔다"고 생각했어요. 무엇을 한 걸까요?', c: ['추리', '측정', '분류'] },
      { q: '실험을 한 번만 하는 것보다 여러 번 하면 좋은 까닭은?', c: ['결과를 더 믿을 수 있어요', '재미가 없어져요', '재료가 늘어나요'] },
      { q: '얼음이 녹는 빠르기가 그릇의 재료에 따라 다른지 알아보려 해요. 같게 할 것으로 알맞지 <b>않은</b> 것은?', c: ['그릇의 재료', '얼음의 크기', '놓아 둔 곳의 온도'] }
    ],
    nq: 6, nt: 3
  };

  /* ========== 2. 물질의 성질 (5~13) ========== */
  var T5 = {
    title: '물체와 물질',
    concept: [
      { art: figs([['pcup', '컵'], ['spoon', '숟가락'], ['chair', '의자']]), say: '모양이 있고 공간을 차지하는 것을 <b>물체</b>라고 해요.' },
      { art: figs([['block', '나무'], ['nail', '금속'], ['pcup', '플라스틱'], ['glass', '유리']]), say: '물체를 만드는 재료를 <b>물질</b>이라고 해요. 나무 · 금속 · 플라스틱 · 유리 · 고무 …' },
      { art: figs([['glass', '유리컵'], ['papercup', '종이컵'], ['pcup', '플라스틱 컵'], ['mcup', '금속 컵']]), say: '같은 <b>컵</b>이라도 여러 가지 물질로 만들 수 있어요.' }
    ],
    exp: [
      { type: 'sort', say: '물체인지 물질인지 나누어 봐요.',
        bins: [{ id: 'obj', label: '물체' }, { id: 'mat', label: '물질' }],
        items: [{ name: '책상', bin: 'obj' }, { name: '연필', bin: 'obj' }, { name: '자전거', bin: 'obj' },
          { name: '나무', bin: 'mat', why: '나무는 책상 · 연필을 만드는 재료예요.' }, { name: '금속', bin: 'mat' }, { name: '고무', bin: 'mat' }],
        after: '<b>물체</b>는 "무엇"(책상), <b>물질</b>은 "무엇으로 만들었나"(나무)예요.' },
      { type: 'sort', say: '컵들을 만든 물질에 따라 나누어 봐요.',
        bins: [{ id: 'g', label: '유리', k: 'glass' }, { id: 'p', label: '플라스틱', k: 'pcup' }, { id: 'm', label: '금속', k: 'mcup' }, { id: 'pp', label: '종이', k: 'paper' }],
        items: [{ k: 'glass', name: '투명하고 무거운 컵', bin: 'g' }, { k: 'pcup', name: '가볍고 잘 안 깨지는 컵', bin: 'p' }, { k: 'mcup', name: '반짝이는 캠핑 컵', bin: 'm' }, { k: 'papercup', name: '한 번 쓰고 버리는 컵', bin: 'pp' }],
        after: '물질마다 <b>성질</b>이 달라서, 쓰임에 맞게 골라 물체를 만들어요.' }
    ],
    quiz: [
      { q: '다음 중 <b>물질</b>은?', c: ['고무', '공', '장화'] },
      { q: '다음 중 <b>물체</b>는?', c: ['숟가락', '금속', '플라스틱'] },
      { q: '나무로 만든 물체가 <b>아닌</b> 것은?', c: ['유리창', '나무젓가락', '야구 방망이'] },
      { q: '같은 물체를 여러 가지 물질로 만들 수 있어요.', ox: true },
      { q: '한 물체는 꼭 한 가지 물질로만 만들어요.', ox: false, exp: '연필은 나무와 흑연, 의자는 나무와 금속 못처럼 여러 물질로 만들기도 해요.' },
      { q: '장화는 주로 어떤 물질로 만들까요?', c: [ic('boot', '고무'), ic('glass', '유리'), ic('paper', '종이')], wide: true },
      { q: '물체를 만드는 재료를 무엇이라고 할까요?', c: ['물질', '물체', '측정'] }
    ],
    think: [
      { q: '종이컵에 뜨거운 국을 오래 담아 두기 어려운 까닭은?', c: ['종이가 물에 젖고 약해져서', '종이가 너무 무거워서', '종이가 반짝여서'] },
      { q: '"의자"와 "금속" 중에서 물질은?', c: ['금속', '의자', '둘 다'] },
      { q: '연필 한 자루에 쓰인 물질을 모두 고르면?', c: ['나무 · 흑연 · 고무(지우개) · 금속(지우개 고리)', '나무만', '플라스틱만'] },
      { q: '컵을 유리 · 플라스틱 · 금속 · 종이로 만드는 까닭은?', c: ['쓰임에 따라 필요한 성질이 달라서', '색깔을 맞추려고', '물질이 모두 같아서'] }
    ],
    nq: 6, nt: 3
  };

  var T6 = {
    title: '금속의 성질',
    concept: [
      { art: figs([['spoon', '숟가락'], ['nail', '못'], ['clip', '클립'], ['can', '캔']]), say: '<b>금속</b>은 단단하고, 닦으면 <b>반짝반짝 광택</b>이 나요.' },
      { art: figs([['spoon', '금속 숟가락'], ['block', '나무 토막']]), say: '금속을 만지면 나무보다 <b>차갑게</b> 느껴져요. 금속은 열이 잘 옮겨 가거든요.' },
      { art: figs([['nail', '쇠못 — 붙어요'], ['can', '알루미늄 캔 — 안 붙어요']]), say: '<b>철(쇠)</b>로 만든 것은 자석에 붙지만, 모든 금속이 붙는 것은 아니에요.' }
    ],
    exp: [
      { type: 'sort', say: '금속으로 만든 것과 아닌 것을 나누어 봐요.',
        bins: [{ id: 'm', label: '금속' }, { id: 'n', label: '금속 아님' }],
        items: [{ k: 'spoon', name: '숟가락', bin: 'm' }, { k: 'nail', name: '쇠못', bin: 'm' }, { k: 'coin', name: '동전', bin: 'm' }, { k: 'clip', name: '클립', bin: 'm' },
          { k: 'chop', name: '나무젓가락', bin: 'n' }, { k: 'pruler', name: '플라스틱 자', bin: 'n' }, { k: 'eraser', name: '지우개', bin: 'n' }],
        after: '금속은 <b>단단하고 광택</b>이 있어서 숟가락 · 못 · 냄비 같은 물체를 만들어요.' },
      { type: 'put', say: '자석에 붙여 보는 대신 물에 넣어 봐요! 금속 물체를 물그릇에 넣어 보세요.',
        predict: { q: '쇠못 · 클립 · 동전을 물에 넣으면?', c: ['모두 가라앉아요', '모두 떠요', '클립만 떠요'], a: 0 },
        items: [{ k: 'nail', name: '쇠못', res: 'sink', msg: '쇠못이 <b>가라앉았어요</b>.' }, { k: 'clip', name: '클립', res: 'sink', msg: '클립도 <b>가라앉았어요</b>.' }, { k: 'coin', name: '동전', res: 'sink', msg: '동전도 쏙 <b>가라앉았어요</b>.' }],
        scene: function (pl) { return A.tank(pl); },
        after: '이런 금속 물체는 물에 넣으면 가라앉아요. 금속은 같은 크기의 나무보다 <b>무거워요</b>.' }
    ],
    quiz: [
      { q: '금속의 성질로 알맞은 것은?', c: ['단단하고 광택이 있어요', '잘 늘어나요', '투명해요'] },
      { q: '같은 방 안에 있던 금속 숟가락과 나무 숟가락을 만지면?', c: ['금속이 더 차갑게 느껴져요', '나무가 더 차갑게 느껴져요', '똑같이 느껴져요'] },
      { q: '모든 금속은 자석에 붙어요.', ox: false, exp: '철로 만든 것만 붙어요. 알루미늄 캔이나 100원 동전은 붙지 않아요.' },
      { q: '금속으로 만든 물체가 <b>아닌</b> 것은?', c: ['고무장갑', '냄비', '열쇠'] },
      { q: '냄비를 금속으로 만드는 까닭으로 알맞은 것은?', c: ['열이 잘 전해지고 튼튼해서', '물에 잘 떠서', '투명해서'] },
      { q: '자석에 붙는 것은?', c: [ic('nail', '쇠못'), ic('can', '알루미늄 캔'), ic('coin', '100원 동전')], wide: true },
      { q: '금속은 닦으면 반짝반짝 광택이 나요.', ox: true }
    ],
    think: [
      { q: '냄비 손잡이는 금속이 아닌 플라스틱이나 나무로 만들어요. 왜 그럴까요?', c: ['금속은 열이 잘 전해져서 뜨거워지니까', '금속이 너무 가벼워서', '금속은 물에 녹아서'] },
      { q: '자석에 붙지 않는 금속 캔이 있었어요. 이 캔은 무엇으로 만들었을까요?', c: ['철이 아닌 금속(알루미늄)', '나무', '고무'] },
      { q: '금속으로 된 놀이터 미끄럼틀이 여름 햇볕 아래에서 뜨거워지는 까닭은?', c: ['금속은 열이 잘 전해지는 물질이라서', '금속이 투명해서', '금속이 늘어나서'] },
      { q: '못을 금속으로 만드는 가장 큰 까닭은?', c: ['단단해서 나무에 박을 수 있어서', '가벼워서 물에 떠서', '잘 휘어져서'] }
    ],
    nq: 6, nt: 3
  };

  var T7 = {
    title: '나무와 플라스틱의 성질',
    concept: [
      { art: figs([['block', '나무 토막'], ['chop', '나무젓가락'], ['chair', '의자']]), say: '<b>나무</b>는 금속보다 가볍고, 고유한 <b>무늬(나뭇결)</b>와 냄새가 있어요. 자르고 다듬기 쉬워요.' },
      { art: figs([['pcup', '컵'], ['pruler', '자'], ['cap', '병뚜껑']]), say: '<b>플라스틱</b>은 가볍고, <b>여러 색깔과 모양</b>으로 만들기 쉬워요. 떨어뜨려도 잘 깨지지 않아요.' }
    ],
    exp: [
      { type: 'sort', say: '설명에 맞는 물질을 골라 넣어 봐요.',
        bins: [{ id: 'w', label: '나무', k: 'block' }, { id: 'p', label: '플라스틱', k: 'pcup' }, { id: 'm', label: '금속', k: 'spoon' }],
        items: [{ name: '나뭇결 무늬가 있어요', bin: 'w' }, { name: '여러 색깔로 쉽게 만들어요', bin: 'p' }, { name: '광택이 나고 단단해요', bin: 'm' },
          { name: '톱으로 자르고 다듬기 쉬워요', bin: 'w' }, { name: '가볍고 잘 안 깨져서 장난감에 많이 써요', bin: 'p' }, { name: '만지면 차갑게 느껴져요', bin: 'm' }],
        after: '물질마다 성질이 달라요. 성질을 알면 <b>쓰임</b>을 짐작할 수 있어요.' }
    ],
    quiz: [
      { q: '나뭇결 무늬가 있는 물질은?', c: ['나무', '플라스틱', '유리'] },
      { q: '여러 가지 색깔과 모양으로 만들기 쉬운 물질은?', c: ['플라스틱', '나무', '돌'] },
      { q: '같은 크기라면 나무 토막과 쇠 토막 중 더 가벼운 것은?', c: ['나무 토막', '쇠 토막', '똑같아요'] },
      { q: '플라스틱 장난감은 떨어뜨려도 유리처럼 쉽게 깨지지 않아요.', ox: true },
      { q: '나무로 만든 물체를 고르면?', c: [ic('chop', '젓가락'), ic('pruler', '자'), ic('spoon', '숟가락')], wide: true },
      { q: '나무의 성질로 알맞지 <b>않은</b> 것은?', c: ['투명해서 속이 보여요', '자르기 쉬워요', '고유한 무늬가 있어요'] }
    ],
    think: [
      { q: '어린이 장난감을 유리 대신 플라스틱으로 많이 만드는 까닭은?', c: ['가볍고 잘 깨지지 않아 안전해서', '플라스틱이 더 무거워서', '플라스틱이 반짝여서'] },
      { q: '집 마루를 나무로 만들면 좋은 점은?', c: ['따뜻한 느낌이 들고 다듬기 쉬워요', '물에 젖지 않아요', '자석에 붙어요'] },
      { q: '플라스틱 물체가 많아지면 생기는 걱정거리는?', c: ['잘 썩지 않아 쓰레기가 쌓여요', '너무 무거워져요', '나무가 늘어나요'] },
      { q: '캠핑에서 쓸 가벼운 컵을 고른다면 가장 알맞은 물질은?', c: ['플라스틱', '유리', '돌'] }
    ],
    nq: 6, nt: 3
  };

  var T8 = {
    title: '고무와 유리의 성질',
    concept: [
      { art: figs([['band', '고무줄'], ['ball', '고무공'], ['boot', '장화']]), say: '<b>고무</b>는 당기면 <b>늘어났다가 놓으면 돌아와요</b>. 잘 미끄러지지 않고 물이 스며들지 않아요.' },
      { art: figs([['glass', '유리컵'], ['marble', '유리구슬']]), say: '<b>유리</b>는 <b>투명</b>해서 속이 잘 보여요. 단단하지만 떨어뜨리면 <b>깨지기 쉬워요</b>.' }
    ],
    exp: [
      { type: 'slide', label: '고무줄 당기기', min: 0, max: 10, v0: 0, unit: '',
        fmt: function (v) { return v ? v + '만큼 당김' : '놓았어요'; },
        art: function (v) { return band(v); },
        say: function (v) { return v === 0 ? '손을 놓으니 고무줄이 <b>원래대로 돌아왔어요</b>!' : v >= 8 ? '쭉 <b>늘어났어요</b>. 길어질수록 가늘어져요.' : '조금 늘어났어요. 더 당겨 봐요!'; },
        goals: [{ name: '쭉 늘이기', test: function (v) { return v >= 8; } }, { name: '놓기', test: function (v) { return v === 0; } }],
        after: '고무는 <b>늘어났다가 다시 돌아오는</b> 성질이 있어요. 그래서 고무줄 · 공 · 머리끈을 만들어요.' },
      { type: 'sort', say: '쓰임에 알맞은 물질을 골라요.',
        bins: [{ id: 'r', label: '고무', k: 'ball' }, { id: 'g', label: '유리', k: 'glass' }],
        items: [{ name: '창문 (밖이 보여야 해요)', bin: 'g' }, { name: '안경알', bin: 'g' }, { name: '어항', bin: 'g' },
          { name: '신발 밑창 (미끄러지면 안 돼요)', bin: 'r' }, { name: '장화 (물이 들어오면 안 돼요)', bin: 'r' }, { name: '머리끈', bin: 'r' }],
        after: '투명해야 하면 <b>유리</b>, 늘어나거나 미끄럼을 막아야 하면 <b>고무</b>!' }
    ],
    quiz: [
      { q: '당기면 늘어났다가 놓으면 원래대로 돌아오는 물질은?', c: ['고무', '유리', '나무'] },
      { q: '속이 잘 보이도록 투명한 물질은?', c: ['유리', '고무', '금속'] },
      { q: '유리컵을 다룰 때 조심해야 하는 까닭은?', c: ['떨어뜨리면 깨지기 쉬워서', '너무 늘어나서', '물에 떠서'] },
      { q: '신발 밑창을 고무로 만드는 까닭은?', c: ['잘 미끄러지지 않아서', '투명해서', '광택이 나서'] },
      { q: '고무는 물이 잘 스며들어요.', ox: false, exp: '고무는 물이 스며들지 않아 장화 · 고무장갑을 만들어요.' },
      { q: '창문을 만드는 데 알맞은 물질은?', c: [ic('glass', '유리'), ic('block', '나무'), ic('ball', '고무')], wide: true }
    ],
    think: [
      { q: '설거지할 때 끼는 장갑을 고무로 만드는 까닭을 두 가지 고르면?', c: ['물이 스며들지 않고, 손에 맞게 늘어나서', '투명하고 깨지기 쉬워서', '무겁고 단단해서'] },
      { q: '자동차 바퀴를 고무로 만들면 좋은 점은?', c: ['땅을 잘 붙잡아 미끄러지지 않아요', '속이 보여요', '쉽게 깨져요'] },
      { q: '어항을 플라스틱이 아니라 유리로 만들 때 좋은 점은?', c: ['투명하고 긁힘에 강해 오래 깨끗이 보여요', '가볍고 잘 늘어나요', '물이 스며들어요'] },
      { q: '고무줄을 아주 세게, 오래 당기고 있으면?', c: ['끊어지거나 늘어난 채로 남을 수 있어요', '점점 짧아져요', '유리처럼 투명해져요'] }
    ],
    nq: 6, nt: 3
  };

  var HARD = [{ t: 'm', name: '금속' }, { t: 'p', name: '플라스틱' }, { t: 'w', name: '나무' }, { t: 'r', name: '고무' }];
  function hardArt(show) { return scratch(HARD.map(function (h, i) { return { t: h.t, name: h.name, d: i, show: show }; })); }
  var T9 = {
    title: '단단한 정도 비교하기',
    concept: [
      { art: hardArt(false), say: '금속 · 플라스틱 · 나무 · 고무 막대가 있어요. 어느 것이 가장 <b>단단</b>할까요?' },
      { art: figs([['nail', '쇠못']]), say: '같은 쇠못으로 <b>같은 힘</b>으로 긁어 봐요. 흠집이 <b>적게</b> 날수록 단단한 물질이에요.' }
    ],
    exp: [
      { type: 'time', btn: '긁어 보기', say: '',
        predict: { q: '쇠못으로 긁었을 때 흠집이 가장 깊게 날 막대는?', art: hardArt(false), c: ['고무', '금속', '플라스틱'], a: 0 },
        frames: [
          { art: hardArt(false), say: '네 막대를 나란히 놓았어요. 쇠못과 힘은 <b>똑같이</b>!' },
          { art: hardArt(true), say: '금속은 거의 흠집이 없고, 플라스틱 · 나무 · 고무 순서로 흠집이 깊어졌어요.' }
        ],
        after: '이 실험에서 단단한 순서는 <b>금속 › 플라스틱 › 나무 › 고무</b>예요. 같은 물질이라도 종류에 따라 조금씩 다를 수 있어요.' },
      { type: 'order', say: '실험 결과대로 <b>단단한 것부터</b> 순서대로 놓아 봐요.',
        items: [{ k: 'spoon', name: '금속' }, { k: 'pruler', name: '플라스틱' }, { k: 'block', name: '나무' }, { k: 'ball', name: '고무' }],
        after: '단단한 물질은 잘 긁히지 않고 모양이 쉽게 변하지 않아요.' }
    ],
    quiz: [
      { q: '긁기 실험에서 흠집이 <b>가장 적게</b> 난 막대는?', c: ['금속', '고무', '나무'] },
      { q: '긁기 실험에서 흠집이 <b>가장 깊게</b> 난 막대는?', c: ['고무', '금속', '플라스틱'] },
      { q: '단단한 정도를 비교할 때 같게 해야 할 것은?', c: ['긁는 도구와 힘', '막대의 물질', '막대의 이름'] },
      { q: '흠집이 적게 날수록 더 단단한 물질이에요.', ox: true },
      { q: '이 실험에서 나무와 플라스틱 중 더 단단했던 것은?', c: ['플라스틱', '나무'] },
      { q: '단단한 순서로 바르게 놓은 것은?', c: ['금속 › 플라스틱 › 나무 › 고무', '고무 › 나무 › 플라스틱 › 금속', '나무 › 금속 › 고무 › 플라스틱'] }
    ],
    think: [
      { q: '한 막대는 세게, 다른 막대는 약하게 긁었어요. 이 실험의 문제점은?', c: ['힘이 달라서 공정한 비교가 아니에요', '막대가 네 개라서', '아무 문제 없어요'] },
      { q: '망치의 머리 부분을 금속으로 만드는 까닭은?', c: ['단단해서 세게 쳐도 잘 변하지 않아서', '늘어나서', '투명해서'] },
      { q: '어린이 놀이 매트를 고무나 부드러운 재료로 만드는 까닭은?', c: ['단단하지 않아 넘어져도 덜 다쳐서', '가장 단단해서', '반짝여서'] },
      { q: '실험 결과를 믿으려면 어떻게 하면 좋을까요?', c: ['같은 방법으로 여러 번 해 봐요', '한 번만 하고 끝내요', '결과를 예상대로 고쳐 써요'] }
    ],
    nq: 6, nt: 3
  };

  var T10 = {
    title: '물에 뜨는지 비교하기',
    concept: [
      { art: A.tank([]), say: '여러 물질로 만든 물체를 물에 넣으면 <b>뜨는 것</b>도 있고 <b>가라앉는 것</b>도 있어요.' },
      { art: figs([['block', '나무'], ['nail', '금속'], ['cap', '플라스틱'], ['eraser', '고무']]), say: '어떤 물질이 뜰지 <b>먼저 예상</b>하고 실험으로 확인해 봐요.' }
    ],
    exp: [
      { type: 'put', say: '물체를 하나씩 물그릇에 넣어 봐요!',
        predict: { q: '네 물체 중 물에 <b>뜨는</b> 것끼리 묶인 것은?', c: ['나무 토막 · 플라스틱 병뚜껑', '쇠못 · 지우개', '모두 떠요'], a: 0 },
        items: [{ k: 'block', name: '나무 토막', res: 'float', msg: '나무 토막은 <b>떴어요</b>.' }, { k: 'nail', name: '쇠못', res: 'sink', msg: '쇠못은 <b>가라앉았어요</b>.' },
          { k: 'cap', name: '플라스틱 병뚜껑', res: 'float', msg: '플라스틱 병뚜껑은 <b>떴어요</b>.' }, { k: 'eraser', name: '고무 지우개', res: 'sink', msg: '고무 지우개는 <b>가라앉았어요</b>.' },
          { k: 'foam', name: '스타이로폼', res: 'float', msg: '스타이로폼은 가볍게 <b>떴어요</b>.' }, { k: 'marble', name: '유리구슬', res: 'sink', msg: '유리구슬은 <b>가라앉았어요</b>.' }],
        scene: function (pl) { return A.tank(pl); },
        after: '나무 · 스타이로폼 · 이 플라스틱은 뜨고, 금속 · 고무 · 유리는 가라앉았어요. 물에 뜨는지는 <b>물질에 따라</b> 달라요.' }
    ],
    quiz: [
      { q: '물에 뜨는 물체는?', c: [ic('block', '나무 토막'), ic('nail', '쇠못'), ic('marble', '유리구슬')], wide: true },
      { q: '물에 가라앉는 물체는?', c: [ic('eraser', '고무 지우개'), ic('foam', '스타이로폼'), ic('chop', '나무젓가락')], wide: true },
      { q: '실험에서 같게 해야 할 것은?', c: ['물의 양과 그릇', '물체의 물질', '물체의 이름'] },
      { q: '물에 뜨는지 아닌지는 물체를 만든 물질에 따라 달라요.', ox: true },
      { q: '구명조끼 안에 넣기 알맞은 물질은?', c: ['물에 잘 뜨는 가벼운 물질', '물에 가라앉는 금속', '유리'] },
      { q: '배의 노를 나무로 만들면 좋은 점은?', c: ['물에 떠서 잃어버려도 찾기 쉬워요', '물에 가라앉아요', '투명해요'] }
    ],
    think: [
      { q: '큰 나무 토막과 작은 쇠못을 넣었더니 큰 나무만 떴어요. "큰 것은 뜬다"고 할 수 있을까요?', c: ['아니요, 크기가 아니라 물질의 성질 때문이에요', '네, 큰 것은 항상 떠요', '알 수 없으니 실험을 그만둬요'], exp: '작은 나무젓가락도 뜨고, 큰 쇠 덩어리는 가라앉아요. 크기보다 물질이 중요해요.' },
      { q: '플라스틱은 종류에 따라 물에 뜨기도 가라앉기도 해요. 어떻게 확인할까요?', c: ['직접 물에 넣어 실험해 봐요', '색깔만 보고 정해요', '무게를 상상해요'] },
      { q: '낚시찌를 무엇으로 만들면 좋을까요?', c: ['물에 뜨는 가벼운 물질', '물에 가라앉는 쇠', '깨지기 쉬운 유리'] },
      { q: '물에 뜨는 것과 가라앉는 것을 나누는 기준으로 실험했어요. 이것은 무엇을 한 걸까요?', c: ['분류', '추리만', '측정만'] }
    ],
    nq: 6, nt: 3
  };

  var T11 = {
    title: '알맞은 물질 고르기',
    concept: [
      { art: figs([['boot', '장화'], ['glass', '창문'], ['spoon', '숟가락']]), say: '물체를 만들 때는 그 물체가 <b>해야 할 일</b>에 맞는 성질을 가진 물질을 골라요.' },
      { art: figs([['pcup', '플라스틱 컵'], ['glass', '유리컵'], ['papercup', '종이컵']]), say: '같은 컵도 쓰는 곳이 다르면 <b>알맞은 물질</b>이 달라져요.' }
    ],
    exp: [
      { type: 'sort', say: '필요한 성질을 보고, 알맞은 물질을 골라 넣어 봐요.',
        bins: [{ id: 'm', label: '금속', k: 'spoon' }, { id: 'w', label: '나무', k: 'block' }, { id: 'r', label: '고무', k: 'ball' }, { id: 'g', label: '유리', k: 'glass' }],
        items: [{ name: '불 위에 올려 음식을 끓이는 냄비', bin: 'm', why: '열이 잘 전해지고 튼튼해야 해요.' }, { name: '안이 훤히 보이는 진열장 문', bin: 'g' },
          { name: '쿵 떨어져도 통통 튀는 공', bin: 'r' }, { name: '따뜻한 느낌의 책상 판', bin: 'w' },
          { name: '튼튼하게 박히는 못', bin: 'm' }, { name: '비 오는 날 신는 신발', bin: 'r' }],
        after: '물질의 성질을 알면 <b>쓰임에 알맞은 물체</b>를 설계할 수 있어요.' }
    ],
    quiz: [
      { q: '비 오는 날 신는 장화에 가장 알맞은 물질은?', c: ['고무', '종이', '나무'] },
      { q: '음식을 끓이는 냄비에 알맞은 물질은?', c: ['금속', '종이', '고무'] },
      { q: '어항에 알맞은 물질은?', c: ['유리', '나무', '종이'] },
      { q: '어떤 물질이 좋은지는 물체를 어디에 쓰는지에 따라 달라요.', ox: true },
      { q: '종이로 우산을 만들면 생기는 문제는?', c: ['물에 젖어 찢어져요', '너무 단단해요', '자석에 붙어요'] },
      { q: '가위의 날은 금속, 손잡이는 플라스틱이에요. 손잡이를 플라스틱으로 하면 좋은 점은?', c: ['가볍고 손에 쥐기 편해요', '날이 더 잘 들어요', '물에 가라앉아요'] }
    ],
    think: [
      { q: '어린이용 컵을 고른다면 어떤 물질이 가장 알맞을까요? 까닭까지 생각해요.', c: ['플라스틱 — 가볍고 잘 깨지지 않아서', '유리 — 쉽게 깨져서', '종이 — 오래 써도 튼튼해서'] },
      { q: '자전거에 여러 물질이 쓰인 까닭은?', c: ['부분마다 필요한 성질이 달라서', '물질이 모두 같아서', '색깔을 맞추려고'] },
      { q: '자전거 타이어(고무)와 몸체(금속)를 바꿔 만들면?', c: ['타이어는 미끄럽고, 몸체는 휘청거려 위험해요', '더 좋아져요', '아무 차이 없어요'] },
      { q: '새로운 물체를 만들 때 가장 먼저 생각할 것은?', c: ['그 물체가 할 일과 필요한 성질', '가장 비싼 물질', '가장 무거운 물질'] }
    ],
    nq: 6, nt: 3
  };

  var T12 = {
    title: '섞으면 달라지는 성질',
    concept: [
      { art: figs([['glue', '물풀'], ['powder', '붕사 녹인 물']]), say: '서로 다른 물질을 섞으면 <b>처음과 다른 성질</b>의 물질이 생기기도 해요.' },
      { art: bowl(0), say: '물풀은 <b>주르륵 흘러내리고</b> 손에 끈적하게 묻어요.' },
      { art: bowl(3), say: '붕사 녹인 물을 넣고 저으면 말랑말랑 <b>잘 튀는 공</b>이 돼요!' }
    ],
    exp: [
      { type: 'time', btn: '다음 단계', say: '',
        predict: { q: '흐르는 물풀에 붕사 녹인 물을 넣고 저으면 어떻게 될까요?', art: bowl(0), c: ['덩어리가 생기며 말랑하게 뭉쳐요', '아무 변화가 없어요', '물처럼 더 묽어져요'], a: 0 },
        frames: [
          { art: bowl(0), say: '<b>섞기 전</b>: 물풀은 흐르고 끈적해요.' },
          { art: bowl(1), say: '붕사 녹인 물을 조금씩 부어요.' },
          { art: bowl(2), say: '막대로 저으니 <b>덩어리</b>가 생겨요!' },
          { art: bowl(3), say: '<b>섞은 뒤</b>: 손으로 뭉치면 말랑하고 통통 튀는 공이 돼요.' }
        ],
        after: '물풀과 붕사 물을 섞으니 <b>흐르던 것이 뭉쳐서 튀는 성질</b>로 바뀌었어요. 실험 뒤에는 꼭 손을 씻어요.' },
      { type: 'sort', say: '섞기 전과 섞은 뒤의 성질을 나누어 봐요.',
        bins: [{ id: 'b', label: '섞기 전 물풀', k: 'glue' }, { id: 'a', label: '섞은 뒤 공', k: 'bounce' }],
        items: [{ name: '주르륵 흘러요', bin: 'b' }, { name: '손에 끈적하게 묻어요', bin: 'b' }, { name: '동그랗게 뭉쳐져요', bin: 'a' }, { name: '바닥에 떨어뜨리면 튀어요', bin: 'a' }],
        after: '물질을 섞으면 성질이 달라질 수 있어요. 그래서 새로운 물질을 만들 수 있지요.' }
    ],
    quiz: [
      { q: '물풀과 붕사 녹인 물을 섞으면 어떻게 될까요?', c: ['말랑하게 뭉쳐 튀는 공이 돼요', '물처럼 묽어져요', '딱딱한 돌이 돼요'] },
      { q: '섞기 전 물풀의 성질은?', c: ['흘러내리고 끈적해요', '통통 튀어요', '단단해요'] },
      { q: '물질을 섞으면 처음과 다른 성질이 나타날 수 있어요.', ox: true },
      { q: '실험이 끝난 뒤 꼭 해야 할 일은?', c: ['손을 깨끗이 씻어요', '맛을 봐요', '눈을 비벼요'] },
      { q: '섞은 뒤에 생긴 공의 성질로 알맞은 것은?', c: ['말랑하고 잘 튀어요', '투명하고 깨져요', '물처럼 흘러요'] },
      { q: '실험 재료를 맛보거나 입에 넣어도 돼요.', ox: false, exp: '실험 재료는 몸에 해로울 수 있어 절대 맛보면 안 돼요.' }
    ],
    think: [
      { q: '붕사 물을 아주 조금만 넣었더니 잘 뭉치지 않았어요. 어떻게 해 볼까요?', c: ['조금씩 더 넣으며 저어 봐요', '물풀을 다 버려요', '실험을 그만둬요'] },
      { q: '밀가루와 물을 섞어 반죽을 만들 때 생기는 변화와 비슷한 것은?', c: ['가루가 뭉쳐 말랑한 덩어리가 돼요', '아무 변화가 없어요', '금속이 돼요'] },
      { q: '섞기 전과 섞은 뒤를 비교할 때 가장 알맞은 방법은?', c: ['같은 방법으로 만져 보고 떨어뜨려 비교해요', '섞은 뒤만 살펴봐요', '색깔만 봐요'] },
      { q: '새로운 성질의 물질을 만들 수 있으면 좋은 점은?', c: ['필요한 물건을 더 다양하게 만들 수 있어요', '물건이 모두 사라져요', '실험이 필요 없어져요'] }
    ],
    nq: 6, nt: 3
  };

  var T13 = {
    title: '물질의 성질 마무리',
    concept: [
      { art: figs([['spoon', '금속'], ['block', '나무'], ['pcup', '플라스틱'], ['ball', '고무'], ['glass', '유리']]), say: '지금까지 배운 다섯 가지 물질의 성질을 모두 떠올려 봐요!' }
    ],
    exp: [
      { type: 'sort', say: '성질을 보고 어떤 물질인지 맞혀 봐요.',
        bins: [{ id: 'm', label: '금속', k: 'spoon' }, { id: 'w', label: '나무', k: 'block' }, { id: 'p', label: '플라스틱', k: 'pcup' }, { id: 'r', label: '고무', k: 'ball' }, { id: 'g', label: '유리', k: 'glass' }],
        items: [{ name: '광택이 나고 차갑게 느껴져요', bin: 'm' }, { name: '나뭇결이 있고 물에 떠요', bin: 'w' }, { name: '여러 색으로 쉽게 만들어요', bin: 'p' },
          { name: '늘어났다가 돌아와요', bin: 'r' }, { name: '투명하지만 깨지기 쉬워요', bin: 'g' }],
        after: '물질의 성질을 알면 물체를 <b>알맞게 만들고, 안전하게 쓸</b> 수 있어요.' }
    ],
    quiz: [].concat(T5.quiz, T6.quiz, T7.quiz, T8.quiz, T9.quiz, T10.quiz, T11.quiz, T12.quiz),
    think: [].concat(T6.think, T8.think, T9.think, T10.think, T11.think),
    nq: 8, nt: 4
  };

  window.SciGrades[3] = {
    name: '3학년',
    /* 2026-11-12 학기별로 나눔(학기마다 25단계). 단원 배치는 3학년 성취기준 주제로 잡은 것 — 교과서 목차 확인 전 */
    terms: [
      { name: '1학기', units: [
        { name: '1. 과학자처럼 탐구해요', stages: [T1, T2, T3, T4] },
        { name: '2. 물질의 성질', stages: [T5, T6, T7, T8, T9, T10, T11, T12, T13] },
        { name: '3. 동물의 한살이', stages: ['배추흰나비 알과 애벌레', '번데기와 어른벌레', '완전 탈바꿈 · 불완전 탈바꿈', '알을 낳는 동물의 한살이', '새끼를 낳는 동물의 한살이', '한살이 마무리'].map(soon) },
        { name: '4. 자석의 이용', stages: ['자석에 붙는 물체', '자석의 N극과 S극', '극끼리 밀고 당기기', '나침반 만들기', '생활 속 자석', '자석 마무리'].map(soon) }
      ] },
      { name: '2학기', units: [
        { name: '1. 동물의 생활', stages: ['주변의 동물', '동물을 분류해요', '땅에 사는 동물', '물에 사는 동물', '날아다니는 동물', '사막 · 극지방 동물', '동물을 닮은 발명품'].map(soon) },
        { name: '2. 지표의 변화 · 흙', stages: ['흙은 어떻게 생길까', '흙의 종류 비교', '흐르는 물과 흙', '강 상류와 하류', '바닷가의 지형', '지표 마무리'].map(soon) },
        { name: '3. 물질의 상태', stages: ['고체의 성질', '액체의 성질', '기체(공기)가 있을까', '공기도 무게가 있어요', '고체 · 액체 · 기체 나누기', '상태 마무리'].map(soon) },
        { name: '4. 소리의 성질', stages: ['소리는 떨림', '큰 소리 작은 소리', '높은 소리 낮은 소리', '소리의 전달', '소리의 반사', '3학년 큰 마무리'].map(soon) }
      ] }
    ]
  };
})();
