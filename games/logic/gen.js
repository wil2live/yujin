/* 논리공부 문제 만들기(2026-12-30). 화면 없이 글자 · 자료만 만듦(node 로 시험할 수 있음).
   LogicGen.make(생각법, 단계 1~3, 배경, 난수, 본 문제) → 문제 하나(함수 없는 자료라 그대로 저장됨)
     공통 { kind, m, lv, q 질문, vis 그림(읽지 않음), hints:[3개], exp 풀이 }
     kind choice {c:[보기], a:답 번호} · grid 표 채우기 · line 줄 세우기 · swap 옆자리 바꾸기 · river 강 건너기 · hanoi 탑 옮기기 · nim 가져가기 놀이
   답이 하나뿐인지: 추리 · 참말 거짓말 · 줄 세우기는 모든 경우를 세어 보고 하나일 때만 씀. 나머지는 만드는 방법에서 보장하고 시험(docs\논리공부 설계.md)에서 따로 확인.
   ⚠ 그림 글자(이모지)는 스탠바이미 옛 글꼴에도 있는 오래된 것(유니코드 9 이하)만 쓸 것. */
(function (root) {
  /* ---------- 도구 ---------- */
  function rng(seed) { var h = 2166136261, i; seed = String(seed); for (i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } h >>>= 0;
    return function () { h = (h + 0x6D2B79F5) >>> 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function ri(R, a, b) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(R, a) { return a[Math.floor(R() * a.length)]; }
  function shuf(R, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function perms(n) { if (!n) return [[]]; var out = []; perms(n - 1).forEach(function (p) { for (var i = 0; i <= p.length; i++) out.push(p.slice(0, i).concat(n - 1, p.slice(i))); }); return out; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function bat(w) { var c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 ? c % 28 : 0; }
  function iga(w) { return w + (bat(w) ? '이' : '가'); }
  function eun(w) { return w + (bat(w) ? '은' : '는'); }
  function eul(w) { return w + (bat(w) ? '을' : '를'); }
  function gwa(w) { return w + (bat(w) ? '과' : '와'); }
  function ina(w) { return w + (bat(w) ? '이나' : '나'); }
  function ida(w) { return w + (bat(w) ? '이에요.' : '예요.'); }
  /* 첫 보기가 정답인 목록을 섞음 */
  function choice(R, list) { var ix = shuf(R, range(list.length)); return { c: ix.map(function (i) { return list[i]; }), a: ix.indexOf(0) }; }
  function mk(o, more) { for (var k in more) o[k] = more[k]; return o; }

  /* ---------- 친구 넷 · 배경 7가지 ---------- */
  var WHO = [['토토', '🐰'], ['뭉치', '🐻'], ['콩이', '🐶'], ['나비', '🐱']];
  var HATS = [['빨간', '#d8453b'], ['파란', '#3a80d6'], ['노란', '#f2b91f']];
  var THEMES = [
    { id: 'space', name: '우주 정거장', e: '🚀', col: '#4b58b8', items: [['별 사탕', '⭐'], ['로켓', '🚀'], ['망원경', '🔭'], ['달 풍선', '🌙']], lost: '달 치즈', stone: ['별 조각', '⭐'], trio: [['꼬마 괴물', '👾'], ['우주 쥐', '🐭'], ['치즈', '🧀']], boat: '작은 우주선', line: '로켓을 타려고' },
    { id: 'cook', name: '요리 대회', e: '🍳', col: '#d9722a', items: [['피자', '🍕'], ['케이크', '🍰'], ['국수', '🍜'], ['도넛', '🍩']], lost: '딸기 케이크', stone: ['쿠키', '🍪'], trio: [['강아지', '🐶'], ['닭', '🐔'], ['옥수수', '🌽']], boat: '작은 배', line: '맛을 보려고' },
    { id: 'forest', name: '깊은 숲속', e: '🌲', col: '#3f8a4a', items: [['도토리', '🌰'], ['버섯', '🍄'], ['꽃', '🌼'], ['사과', '🍎']], lost: '꿀단지', stone: ['도토리', '🌰'], trio: [['늑대', '🐺'], ['양', '🐑'], ['해바라기', '🌻']], boat: '작은 배', line: '샘물을 마시려고' },
    { id: 'detective', name: '탐정 사무소', e: '🔍', col: '#6b5640', items: [['돋보기', '🔍'], ['열쇠', '🔑'], ['손전등', '🔦'], ['카메라', '📷']], lost: '황금 열쇠', stone: ['단추', '🔵'], trio: [['고양이', '🐱'], ['새', '🐦'], ['빵', '🍞']], boat: '작은 배', line: '탐정을 만나려고' },
    { id: 'magic', name: '마법 학교', e: '🔮', col: '#8a4fb0', items: [['마법 모자', '🎩'], ['수정 구슬', '🔮'], ['마법 책', '📕'], ['종', '🔔']], lost: '마법 지팡이', stone: ['보석', '💎'], trio: [['아기 용', '🐲'], ['개구리', '🐸'], ['버섯', '🍄']], boat: '마법 양탄자', line: '교실에 들어가려고' },
    { id: 'sea', name: '바닷속 마을', e: '🐠', col: '#1f86a8', items: [['조개', '🐚'], ['진주', '⚪'], ['닻', '⚓'], ['돛단배', '⛵']], lost: '왕진주', stone: ['조개', '🐚'], trio: [['문어', '🐙'], ['게', '🦀'], ['조개', '🐚']], boat: '작은 잠수함', line: '거북 버스를 타려고' },
    { id: 'toy', name: '장난감 나라', e: '🎈', col: '#c8447a', items: [['풍선', '🎈'], ['자동차', '🚗'], ['공', '⚽'], ['선물', '🎁']], lost: '태엽 열쇠', stone: ['구슬', '🔴'], trio: [['태엽 뱀', '🐍'], ['태엽 개구리', '🐸'], ['태엽 무당벌레', '🐞']], boat: '장난감 기차', line: '기차를 타려고' }
  ];

  /* ---------- 생각법 12가지 ---------- */
  var METHODS = [
    { id: 'rule', name: '규칙 찾기', e: '🔁', col: '#e08a1e', tool: '되풀이와 차이 보기', how: '옆에 있는 것끼리 <b>무엇이 되풀이되는지, 얼마나 달라지는지</b> 봐요.' },
    { id: 'clue', name: '단서로 추리', e: '🔎', col: '#3a80d6', tool: '표에 ○와 ✕ 하기', how: '아닌 것을 <b>✕로 지우면</b> 남는 것이 답이에요.' },
    { id: 'truth', name: '참말 거짓말', e: '🎭', col: '#c8447a', tool: '만약에 해 보기', how: '<b>"만약 이 친구가 그랬다면?"</b> 하고 한 명씩 맞춰 봐요. 말이 안 되면 그 친구는 아니에요.' },
    { id: 'plan', name: '차례와 계획', e: '🧭', col: '#3f8a4a', tool: '몇 수 앞을 보기', how: '손을 대기 전에 <b>그다음에는 어떻게 될까?</b>를 먼저 생각해요.' },
    { id: 'space', name: '모양과 공간', e: '🧊', col: '#1f86a8', tool: '머릿속에서 돌려 보기', how: '한 군데를 <b>콕 찍어 두고</b> 그곳이 어디로 가는지 따라가요.' },
    { id: 'strat', name: '전략', e: '♟', col: '#8a4fb0', tool: '끝에서부터 거꾸로', how: '이기는 <b>마지막 장면을 먼저</b> 떠올리고 거꾸로 생각해요.' },
    { id: 'check', name: '따져 보기', e: '⚖', col: '#a8322d', tool: '정말 그럴까? 묻기', how: '<b>"안 그런 것이 하나라도 있을까?"</b> 하고 물어봐요.' },
    /* 새 생각법 5가지(2027-01-01 ②). 문제는 gen3.js. 차례를 바꾸지 말 것(옛 기록 이어받기 · 진단 묶음이 앞의 일곱을 씀) */
    { id: 'split', name: '나누고 묶기', e: '📂', col: '#5b8c2a', tool: '기준 하나 정하기' },
    { id: 'count', name: '빠짐없이 세기', e: '🔢', col: '#b0562a', tool: '하나를 잡아 두고 차례로' },
    { id: 'bal', name: '저울과 같음', e: '🤝', col: '#2a7f86', tool: '양쪽에 똑같이' },
    { id: 'cond', name: '만약 ~라면', e: '🔀', col: '#6a5acd', tool: '만약과 아니면' },
    { id: 'path', name: '길과 명령', e: '🤖', col: '#9a7b00', tool: '한 걸음씩 명령하기' }
  ];

  /* =================== 1. 규칙 찾기 =================== */
  function seqVis(a, big) { return '<div class="lg-seq' + (big ? ' big' : '') + '">' + a.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '<span class="q">?</span></div>'; }
  function numChoices(R, ans, near) {
    var out = [ans]; near.concat(shuf(R, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3])).forEach(function (v) { if (out.length < 4 && v > 0 && out.indexOf(v) < 0) out.push(v); });
    return choice(R, out);
  }
  var SHP = { '동그라미': '<circle cx="20" cy="20" r="15"/>', '세모': '<path d="M20 4l17 31H3z"/>', '네모': '<rect x="5" y="5" width="30" height="30" rx="3"/>' };
  var COL = [['빨간', '#d8453b'], ['파란', '#3a80d6'], ['노란', '#f2b91f']];
  function shp(s, c) { return '<svg class="lg-shp" viewBox="0 0 40 40" fill="' + c + '" stroke="#3a3024" stroke-width="2" aria-hidden="true">' + SHP[s] + '</svg>'; }
  function gRule(lv, T, R) {
    var t = ri(R, 0, 2), a, i, s, d, e, o;
    if (lv === 1 && t) {                                              /* 그림 되풀이 */
      var pat = pick(R, [[0, 1, 2], [0, 0, 1], [0, 1, 1], [0, 1, 0, 2]]), it = shuf(R, T.items), n = pat.length * 2 + ri(R, 0, pat.length - 1); a = [];
      for (i = 0; i < n; i++) a.push(it[pat[i % pat.length]]);
      var ans = it[pat[n % pat.length]], c = choice(R, [ans].concat(it.filter(function (x) { return x !== ans; })).map(function (x) { return x[1]; })), u = pat.map(function (k) { return it[k][1]; }).join(' ');
      return { kind: 'choice', sub: 'loop', raw: a.map(function (x) { return x[1]; }), q: '물음표 자리에는 무엇이 올까요?', vis: seqVis(a.map(function (x) { return x[1]; }), true), c: c.c, a: c.a, wide: 1,
        hints: ['처음부터 소리 내어 차례대로 말해 봐요. 똑같은 노래가 되풀이돼요.', '첫 그림이 다시 나오며 새로 시작하는 곳을 찾아봐요. 거기까지가 한 묶음이에요.', '한 묶음은 그림 ' + pat.length + '개예요. 마지막 묶음에서 다음 차례를 봐요.'], exp: '한 묶음은 <b>' + u + '</b> 예요. 이 묶음이 되풀이돼요.' };
    }
    if (lv === 1) {                                                    /* 똑같이 커지기 */
      s = ri(R, 1, 20); d = ri(R, 2, 9); a = range(4).map(function (k) { return s + d * k; }); o = numChoices(R, s + d * 4, [s + d * 4 + d, a[3] + 1]);
      return { kind: 'choice', sub: 'num', raw: a, q: '물음표 자리에 올 수는 무엇일까요?', vis: seqVis(a), c: o.c, a: o.a, wide: 1,
        hints: ['옆 수로 갈 때 얼마나 커지는지 봐요.', a[0] + '에서 ' + a[1] + '까지는 ' + d + '만큼 커졌어요. 그다음도 그럴까요?', '모두 ' + d + '씩 커져요. ' + a[3] + '에 ' + d + eulN(d) + ' 더하면?'], exp: '<b>' + d + '씩</b> 커져요. ' + a[3] + ' + ' + d + ' = <b>' + (s + d * 4) + '</b>' };
    }
    if (lv === 2 && t === 0) {                                         /* 모양과 색이 따로 되풀이 */
      var S = shuf(R, Object.keys(SHP)), C = shuf(R, COL), at = function (k) { return [S[k % 3], C[k % 2]]; }; a = range(7).map(at); o = at(7);
      var f = function (x) { return shp(x[0], x[1][1]) + '<span class="lg-cap">' + x[1][0] + ' ' + x[0] + '</span>'; }, oc = o[1] === C[0] ? C[1] : C[0];
      c = choice(R, [o, [o[0], oc], [S[(7 + 1) % 3], o[1]], [S[(7 + 2) % 3], oc]].map(f));
      return { kind: 'choice', sub: 'attr', raw: a.map(function (x) { return x[0] + x[1][0]; }), rawA: o[0] + o[1][0], q: '모양과 색을 모두 보세요. 다음은 무엇일까요?', vis: seqVis(a.map(function (x) { return shp(x[0], x[1][1]); }), true), c: c.c, a: c.a, wide: 1,
        hints: ['모양과 색을 따로따로 살펴봐요.', '모양은 3개가 되풀이되고, 색은 2개가 되풀이돼요.', '모양만 보면 다음은 ' + ida(o[0]) + ' 이제 색만 봐요.'], exp: '모양은 <b>' + S.join(' · ') + '</b>, 색은 <b>' + C[0][0] + ' · ' + C[1][0] + '</b>색이 되풀이돼요. 그래서 <b>' + o[1][0] + ' ' + o[0] + '</b>!' };
    }
    if (lv === 2 && t === 1) {                                         /* 두 배 */
      s = ri(R, 1, 6); a = range(4).map(function (k) { return s * Math.pow(2, k); }); o = numChoices(R, s * 16, [a[3] + s * 4, a[3] + 2]);
      return { kind: 'choice', sub: 'num', raw: a, q: '물음표 자리에 올 수는 무엇일까요?', vis: seqVis(a), c: o.c, a: o.a, wide: 1,
        hints: ['똑같은 수만큼 커지지는 않아요. 점점 더 많이 커져요.', a[0] + gwaN(a[0]) + ' ' + a[1] + ', ' + a[1] + gwaN(a[1]) + ' ' + a[2] + eulN(a[2]) + ' 봐요. 몇 배가 됐을까요?', '앞의 수를 두 번 더하면 다음 수가 돼요. ' + a[3] + ' + ' + a[3] + ', 얼마일까요?'], exp: '앞의 수의 <b>두 배</b>가 돼요. ' + a[3] + ' + ' + a[3] + ' = <b>' + s * 16 + '</b>' };
    }
    if (lv === 2) {                                                    /* 커지는 만큼이 커짐 */
      s = ri(R, 1, 9); d = ri(R, 1, 4); e = ri(R, 1, 2); a = [s]; for (i = 0; i < 4; i++) a.push(a[i] + d + e * i);
      ans = a[4] + d + e * 4; o = numChoices(R, ans, [a[4] + d + e * 3, ans + e]);
      return { kind: 'choice', sub: 'num', raw: a, q: '물음표 자리에 올 수는 무엇일까요?', vis: seqVis(a), c: o.c, a: o.a, wide: 1,
        hints: ['옆 수와의 차이를 모두 적어 봐요.', '차이는 ' + range(4).map(function (k) { return d + e * k; }).join(', ') + idaN(d + e * 3) + ' 차이에도 규칙이 있어요!', '다음 차이는 ' + (d + e * 4) + idaN(d + e * 4) + ' ' + a[4] + '에 더해 봐요.'], exp: '커지는 만큼이 <b>' + e + '씩</b> 늘어나요. ' + a[4] + ' + ' + (d + e * 4) + ' = <b>' + ans + '</b>' };
    }
    if (t === 0) {                                                     /* 두 줄이 번갈아 */
      s = ri(R, 1, 9); d = ri(R, 2, 5); var s2 = ri(R, 20, 40), d2 = -ri(R, 1, 4); a = range(7).map(function (k) { return k % 2 ? s2 + d2 * ((k - 1) / 2) : s + d * k / 2; });
      ans = s2 + d2 * 3; o = numChoices(R, ans, [s + d * 4, a[5] - d2]);
      return { kind: 'choice', sub: 'num', raw: a, q: '커졌다 작아졌다! 물음표 자리에 올 수는?', vis: seqVis(a), c: o.c, a: o.a, wide: 1,
        hints: ['이 줄에는 규칙이 두 개 숨어 있어요.', '한 칸씩 건너뛰며 봐요. 첫째, 셋째, 다섯째 수는 ' + a[0] + ', ' + a[2] + ', ' + a[4] + idaN(a[4]), '물음표는 둘째, 넷째, 여섯째 수와 한 편이에요. ' + a[1] + ', ' + a[3] + ', ' + a[5] + ' 다음은?'], exp: '한 칸씩 건너뛰면 ' + a[1] + ', ' + a[3] + ', ' + a[5] + '. <b>' + (-d2) + '씩 작아지니까</b> 다음은 <b>' + ans + '</b>' };
    }
    if (t === 1) {                                                     /* 앞의 둘을 더하기 */
      a = [ri(R, 1, 4), ri(R, 3, 6)]; while (a.length < 6) a.push(a[a.length - 1] + a[a.length - 2]); ans = a[5] + a[4]; o = numChoices(R, ans, [a[5] + (a[5] - a[4]), a[5] * 2]);
      return { kind: 'choice', sub: 'num', raw: a, q: '물음표 자리에 올 수는 무엇일까요?', vis: seqVis(a), c: o.c, a: o.a, wide: 1,
        hints: ['차이만 봐서는 어려워요. 앞에 있는 두 수를 함께 봐요.', a[0] + gwaN(a[0]) + ' ' + a[1] + eulN(a[1]) + ' 더하면 얼마일까요? 셋째 수와 견주어 봐요.', '앞의 두 수를 더하면 다음 수가 돼요. ' + a[4] + ' + ' + a[5] + ', 얼마일까요?'], exp: '앞의 <b>두 수를 더한 수</b>가 다음에 와요. ' + a[4] + ' + ' + a[5] + ' = <b>' + ans + '</b>' };
    }
    var ABC = '가나다라마바사아자차카타파하'.split(''), W = ['나라', '바다', '사자', '자라', '마차', '아가', '가마', '나사', '가사', '사다'], k = ri(R, 1, 3), w = pick(R, W);      /* 암호 */
    var enc = function (x) { return x.split('').map(function (ch) { return ABC[ABC.indexOf(ch) + k]; }).join(''); };
    W.splice(W.indexOf(w), 1); W = W.filter(function (x) { return x !== enc(w); });
    var fw = enc(enc(w)); c = choice(R, [w, enc(w)].concat(shuf(R, W).slice(0, 2)));
    return { kind: 'choice', sub: 'code', raw: [k, enc(w)], ansText: w, q: '꾀돌이의 암호예요! 비밀 글 <b>' + enc(w) + '</b>의 진짜 말은 무엇일까요?', vis: '<div class="lg-code"><p>' + ABC.join(' ') + '</p><p><b>가</b> → <b>' + ABC[k] + '</b> &nbsp; <b>나</b> → <b>' + ABC[1 + k] + '</b> &nbsp; <b>다</b> → <b>' + ABC[2 + k] + '</b></p></div>', c: c.c, a: c.a, wide: 1,
      hints: ['가나다 줄에서 화살표가 몇 칸 뛰었는지 세어 봐요.', '진짜 글자를 ' + k + '칸 뒤로 밀어서 비밀 글을 만들었어요.', '거꾸로 풀 때는 ' + k + '칸 앞으로 가요. ' + enc(w)[0] + '에서 ' + k + '칸 앞은 ' + ida(w[0])], exp: '비밀 글은 <b>' + k + '칸 뒤</b> 글자예요. 앞으로 ' + k + '칸씩 돌아가면 <b>' + w + '</b>!' };
  }
  /* 숫자 뒤 조사: 0 영 1 일 3 삼 6 육 7 칠 8 팔 은 받침이 있음, 10 단위도 모두 받침 */
  function nb(n) { return /[013678]$/.test(String(n)); }
  function gwaN(n) { return nb(n) ? '과' : '와'; }
  function idaN(n) { return nb(n) ? '이에요.' : '예요.'; }
  function eulN(n) { return nb(n) ? '을' : '를'; }

  /* =================== 2. 단서로 추리 =================== */
  /* 답 [물건 번호(사람마다)], [모자 번호(사람마다)] */
  function clueOK(c, A) {
    var I = A[0], H = A[1];
    if (c.t === 'is') return I[c.p] === c.i; if (c.t === 'no') return I[c.p] !== c.i;
    if (c.t === 'or') return I[c.p] === c.i || I[c.r] === c.i;
    if (c.t === 'hat') return H[c.p] === c.h; if (c.t === 'nohat') return H[c.p] !== c.h;
    if (c.t === 'link') return H[I.indexOf(c.i)] === c.h;
    if (c.t === 'if') return I[c.p] !== c.i || H[c.r] === c.h;
    return H[I.indexOf(c.i)] !== c.h;                                  /* nolink */
  }
  function allGrid(two) { var P = perms(3), out = []; P.forEach(function (a) { if (!two) out.push([a, null]); else P.forEach(function (b) { out.push([a, b]); }); }); return out; }
  function solveGrid(cl, two) { return allGrid(two).filter(function (A) { return cl.every(function (c) { return clueOK(c, A); }); }); }
  function clueText(c, W, IT) {
    var p = W[c.p] && W[c.p][0], i = IT[c.i] && IT[c.i][0], h = c.h != null ? HATS[c.h][0] : '';
    if (c.t === 'is') return eun(p) + ' ' + eul(i) + ' 골랐어요.'; if (c.t === 'no') return eun(p) + ' ' + eul(i) + ' 고르지 않았어요.';
    if (c.t === 'or') return eul(i) + ' 고른 친구는 ' + ina(p) + ' ' + ida(W[c.r][0]);
    if (c.t === 'hat') return eun(p) + ' ' + h + ' 모자를 썼어요.'; if (c.t === 'nohat') return eun(p) + ' ' + h + ' 모자를 쓰지 않았어요.';
    if (c.t === 'link') return eul(i) + ' 고른 친구는 ' + h + ' 모자를 썼어요.';
    if (c.t === 'if') return '만약 ' + iga(p) + ' ' + eul(i) + ' 골랐다면, ' + eun(W[c.r][0]) + ' ' + h + ' 모자를 썼어요.';
    return eul(i) + ' 고른 친구는 ' + h + ' 모자를 쓰지 않았어요.';
  }
  /* 섞은 단서에서 답이 하나가 될 때까지 모으고, 없어도 되는 것은 뺌 */
  function least(R, cand, solve) {
    var got = [], n = Infinity; shuf(R, cand).some(function (c) { var m = solve(got.concat(c)).length; if (m < n) { got.push(c); n = m; } return n === 1; });
    for (var i = got.length - 1; i >= 0; i--) { var r = got.slice(0, i).concat(got.slice(i + 1)); if (solve(r).length === 1) got = r; }
    return got;
  }
  function gClue(lv, T, R) {
    var two = lv === 3, W = shuf(R, WHO).slice(0, 3), IT = shuf(R, T.items).slice(0, 3), A = pick(R, allGrid(two)), cl, bad = 0;
    var solve = function (c) { return solveGrid(c, two); };
    do {
      A = pick(R, allGrid(two)); var cand = [], p, i;
      for (p = 0; p < 3; p++) for (i = 0; i < 3; i++) {
        cand.push({ t: 'is', p: p, i: i }, { t: 'no', p: p, i: i }, { t: 'or', p: p, r: (p + 1) % 3, i: i });
        if (two) cand.push({ t: 'nohat', p: p, h: i }, { t: 'hat', p: p, h: i }, { t: 'link', i: p, h: i }, { t: 'nolink', i: p, h: i });
      }
      cand = cand.filter(function (c) { return clueOK(c, A); });
      if (lv === 1) { var d = pick(R, cand.filter(function (c) { return c.t === 'is'; })); cand = cand.filter(function (c) { return c.t === 'no' && c.p !== d.p && c.i !== d.i; }); cl = [d, pick(R, cand)]; }
      else if (lv === 2) cl = least(R, cand.filter(function (c) { return c.t === 'no' || c.t === 'or'; }), solve);
      else { cl = least(R, cand.filter(function (c) { return c.t !== 'hat'; }), solve); }
      var cnt = function (t) { return cl.filter(function (c) { return c.t === t; }).length; };
      bad = solve(cl).length !== 1 || (lv === 2 && !cnt('or')) || (lv === 3 && (cnt('is') !== 1 || cnt('link') + cnt('nolink') < 1 || cl.length > 5));
    } while (bad);
    cl = shuf(R, cl);
    var ansT = W.map(function (w, k) { return w[0] + ' – ' + IT[A[0][k]][0] + (two ? ' · ' + HATS[A[1][k]][0] + ' 모자' : ''); }).join(', '), dir = cl.filter(function (c) { return c.t === 'is'; })[0];
    /* 답에서 하나만 귀띔 */
    var k0 = dir ? (dir.p + 1) % 3 : ri(R, 0, 2);
    return { kind: 'grid', two: two, who: W, items: IT, ans: A, raw: cl, clues: cl.map(function (c) { return clueText(c, W, IT); }), q: '단서를 읽고 표를 채워요. <b>누가 무엇을 골랐을까요?</b>' + (two ? ' 모자 색도 찾아요.' : ''),
      hints: [dir ? '바로 알 수 있는 단서부터 표에 ○를 해요. 한 물건은 한 친구만 골랐어요.' : '"고르지 않았어요"를 먼저 표에 ✕로 적어요. "둘 중 하나"라면 남은 친구는 ✕예요.',
        dir ? eun(W[dir.p][0]) + ' ' + ida(IT[dir.i][0]) + ' 그러니까 다른 친구는 ' + IT[dir.i][0] + ' 칸에 ✕를 해요.' : '한 줄에 ✕가 두 개면 남은 칸이 ○예요. 세로 줄도 똑같아요.',
        '귀띔! ' + eun(W[k0][0]) + ' ' + eul(IT[A[0][k0]][0]) + ' 골랐어요. 여기서부터 이어 가 봐요.'], exp: '정답은 <b>' + ansT + '</b>' };
  }

  /* =================== 3. 참말 거짓말 =================== */
  function truths(st, cul) {
    var v = st.map(function (s, i) { return s.t === 'did' ? s.x === cul : s.t === 'not' ? s.x !== cul : s.t === 'or' ? s.x === cul || s.y === cul : null; });
    return st.map(function (s, i) { return s.t === 'lie' ? !v[s.x] : v[i]; });
  }
  function nTrue(st, c) { return truths(st, c).filter(Boolean).length; }
  function culprits(st, k) { return range(st.length).filter(function (c) { return nTrue(st, c) === k; }); }
  function gTruth(lv, T, R) {
    var n = lv > 2 ? 4 : 3, W = shuf(R, WHO).slice(0, n), k = lv === 1 ? 1 : lv === 3 ? pick(R, [1, 3]) : 2, st, key;
    for (;;) {
      st = range(n).map(function (i) { var o = range(n).filter(function (x) { return x !== i; }), r = R(); if (lv === 4 && r < .4) { o = shuf(R, o); return { t: 'or', x: Math.min(o[0], o[1]), y: Math.max(o[0], o[1]) }; } return r < .35 ? { t: 'did', x: pick(R, o) } : r < .55 ? { t: 'not', x: i } : r < (lv > 2 ? .75 : 1) ? { t: 'not', x: pick(R, o) } : { t: 'lie', x: pick(R, o) }; });
      var lies = st.filter(function (s) { return s.t === 'lie'; });
      if (lv === 3 ? lies.length !== 1 : lv === 4 ? lies.length > 1 || !st.some(function (s) { return s.t === 'or'; }) : lies.length) continue;      /* 넷 중 둘만 참말(4단계)은 '둘 중 하나' 말이 있어야 답이 하나일 수 있음 */
      if (lies.length && st[lies[0].x].t === 'lie') continue;
      key = {}; if (st.some(function (s) { var q = s.t + s.x + (s.y || ''); if (key[q]) return true; key[q] = 1; return false; })) continue;
      if (culprits(st, k).length === 1) break;
    }
    var c = culprits(st, k)[0], oth = shuf(R, range(n).filter(function (x) { return x !== c; })), one = k === 1, rule = lv === 4 ? '두 명만 참말' : one ? '한 명만 참말' : '한 명만 거짓말';
    var say = st.map(function (s, i) { var x = W[s.x][0]; return s.t === 'did' ? iga(x) + ' 그랬어!' : s.t === 'or' ? ina(x) + ' ' + iga(W[s.y][0]) + ' 그랬어.' : s.t === 'lie' ? eun(x) + ' 거짓말을 하고 있어.' : s.x === i ? '나는 안 그랬어.' : eun(x) + ' 안 그랬어.'; });
    var word = function (x) { return iga(W[x][0]) + ' 그랬다면 참말을 한 친구가 ' + (nTrue(st, x) ? nTrue(st, x) + '명' : '아무도 없게') + (nTrue(st, x) ? '이' : '') + ' 돼요.'; };
    var tr = truths(st, c), names = function (b) { return W.filter(function (_, i) { return tr[i] === b; }).map(function (w) { return w[0]; }).join(', '); };
    return { kind: 'choice', sub: 'truth', raw: st, k: k, q: eul(T.lost) + ' 숨긴 친구는 누구일까요?<br><b>' + rule + '</b>을 했어요.', say: say, who: W,
      vis: '<div class="lg-say">' + W.map(function (w, i) { return '<div><i>' + w[1] + '</i><b>' + w[0] + '</b><p>' + say[i] + '</p></div>'; }).join('') + '</div>',
      c: W.map(function (w) { return '<i class="lg-em">' + w[1] + '</i>' + w[0]; }), a: c, wide: 1,
      hints: ['한 명을 골라 "만약 이 친구가 그랬다면?" 하고, 말마다 참말인지 거짓말인지 세어 봐요.', word(oth[0]) + ' 그러니까 ' + eun(W[oth[0]][0]) + ' 아니에요.', word(oth[1]) + ' 그러니까 ' + W[oth[1]][0] + '도 아니에요.' + (n === 3 ? ' 이제 누가 남았죠?' : ' 두 명만 남았어요!')],
      exp: '<b>' + iga(W[c][0]) + ' 그랬다면</b> 참말은 ' + names(true) + ', 거짓말은 ' + names(false) + '. 딱 ' + rule + '이 돼요!' };
  }

  /* =================== 4. 차례와 계획 =================== */
  /* P[자리] = 친구 */
  function lineOK(c, P) { var a = P.indexOf(c.a), b = P.indexOf(c.b); return c.t === 'before' ? a < b : c.t === 'next' ? b === a + 1 : c.t === 'first' ? a === 0 : c.t === 'last' ? a === P.length - 1 : c.t === 'nofirst' ? a !== 0 : a !== P.length - 1; }
  function solveLine(cl) { return perms(4).filter(function (P) { return cl.every(function (c) { return lineOK(c, P); }); }); }
  function lineText(c, W) {
    var a = W[c.a][0], b = c.b != null ? W[c.b][0] : '';
    return c.t === 'before' ? eun(a) + ' ' + b + '보다 앞에 섰어요.' : c.t === 'next' ? a + ' 바로 뒤에 ' + iga(b) + ' 섰어요.' : c.t === 'first' ? eun(a) + ' 맨 앞에 섰어요.' : c.t === 'last' ? eun(a) + ' 맨 뒤에 섰어요.' : c.t === 'nofirst' ? eun(a) + ' 맨 앞이 아니에요.' : eun(a) + ' 맨 뒤가 아니에요.';
  }
  function gLine(T, R) {
    var W = shuf(R, WHO), P = shuf(R, [0, 1, 2, 3]), cl, n;
    do {
      P = shuf(R, P); var cand = [], a, b;
      for (a = 0; a < 4; a++) { ['first', 'last', 'nofirst', 'nolast'].forEach(function (t) { cand.push({ t: t, a: a }); }); for (b = 0; b < 4; b++) if (a !== b) cand.push({ t: 'before', a: a, b: b }, { t: 'next', a: a, b: b }); }
      cl = least(R, cand.filter(function (c) { return lineOK(c, P); }), solveLine);
      n = cl.filter(function (c) { return c.t === 'first' || c.t === 'last'; }).length;
    } while (n !== 1 || cl.length > 4 || cl.length < 2);
    cl = shuf(R, cl); var f = cl.filter(function (c) { return c.t === 'first' || c.t === 'last'; })[0];
    return { kind: 'line', who: W, ans: P, raw: cl, clues: cl.map(function (c) { return lineText(c, W); }), q: '친구 넷이 ' + T.line + ' 줄을 섰어요. <b>맨 앞부터 차례대로</b> 눌러요.',
      hints: ['바로 자리를 알 수 있는 친구부터 찾아봐요.', eun(W[f.a][0]) + (f.t === 'first' ? ' 맨 앞이에요.' : ' 맨 뒤예요.') + ' 남은 세 친구의 자리를 단서로 맞춰 봐요.', '귀띔! 둘째 자리는 ' + ida(W[P[1]][0])], exp: '맨 앞부터 <b>' + P.map(function (x) { return W[x][0]; }).join(' → ') + '</b>' };
  }
  function inv(a) { var n = 0; for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) if (a[i] > a[j]) n++; return n; }
  function gSwap(T, R, n) {
    var a, lo = n === 4 ? 3 : 5, hi = n === 4 ? 4 : 7; do a = shuf(R, range(n).map(function (x) { return x + 1; })); while (inv(a) < lo || inv(a) > hi);
    return { kind: 'swap', start: a, min: inv(a), icon: T.items[0][1], q: '<b>바로 옆끼리만</b> 자리를 바꿀 수 있어요. <b>' + inv(a) + '번</b> 만에 작은 수부터 차례대로 놓아요.',
      hints: ['바꾸기 전에 생각해요. 이미 차례가 맞는 두 장을 바꾸면 한 번을 버리게 돼요.', '왼쪽 수가 오른쪽 수보다 클 때만 바꿔요.', '가장 큰 수 ' + n + eulN(n) + ' 맨 끝까지 먼저 보내 봐요. 그다음 ' + (n - 1) + '!'], exp: '<b>왼쪽 수가 더 클 때만</b> 바꾸면 딱 ' + inv(a) + '번에 돼요. 이렇게 차례대로 놓는 방법을 컴퓨터도 써요.' };
  }
  function gRiver(T, R) {
    var t = T.trio, o = shuf(R, [0, 1, 2]);
    return { kind: 'river', trio: t, order: o, boat: T.boat, min: 7, q: '꾀돌이가 셋을 모두 건너편으로 옮겨요. ' + T.boat + '에는 <b>하나만</b> 태울 수 있어요.',
      note: '꾀돌이가 없을 때 ' + gwa(t[0][0]) + ' ' + iga(t[1][0]) + ' 둘만 있으면 안 돼요. ' + gwa(t[1][0]) + ' ' + iga(t[2][0]) + ' 둘만 있어도 안 돼요.',
      hints: ['둘만 두어도 괜찮은 짝이 하나 있어요. 누구와 누구일까요?', gwa(t[0][0]) + ' ' + eun(t[2][0]) + ' 둘만 있어도 괜찮아요. 그러니 ' + eul(t[1][0]) + ' 먼저 옮겨요.', '건너편에서 빈손으로만 돌아오지 않아도 돼요. ' + eul(t[1][0]) + ' 다시 데리고 돌아와 봐요!'],
      exp: '① ' + t[1][0] + ' 옮기기 → ② 혼자 돌아오기 → ③ ' + t[0][0] + ' 옮기기 → ④ <b>' + eul(t[1][0]) + ' 데리고 돌아오기</b> → ⑤ ' + t[2][0] + ' 옮기기 → ⑥ 혼자 돌아오기 → ⑦ ' + t[1][0] + ' 옮기기' };
  }
  function gHanoi(T, R) {
    var to = pick(R, [1, 2]);
    return { kind: 'hanoi', to: to, min: 7, max: 11, q: '탑을 <b>별 표시 기둥</b>으로 옮겨요. 한 번에 <b>맨 위 하나만</b>, 작은 것 위에 큰 것은 못 놓아요.', note: '7번이면 할 수 있어요. 11번 안에 옮겨요.',
      hints: ['가장 큰 것이 별 기둥으로 가려면 그 기둥이 비어 있어야 해요.', '먼저 위의 두 개를 별이 없는 쉬는 기둥으로 옮겨요.', '가장 작은 것을 맨 처음 별 기둥에 놓으면 잘 풀려요.'], exp: '① 작은 것 → 별 ② 중간 것 → 쉬는 기둥 ③ 작은 것 → 쉬는 기둥 ④ <b>큰 것 → 별</b> ⑤ 작은 것 → 처음 기둥 ⑥ 중간 것 → 별 ⑦ 작은 것 → 별' };
  }
  function gPlan(lv, T, R) { if (lv === 1) return gLine(T, R); if (lv === 2) return gSwap(T, R, 4); var r = R(); return r < .4 ? gRiver(T, R) : r < .7 ? gHanoi(T, R) : gSwap(T, R, 5); }

  /* =================== 5. 모양과 공간 =================== */
  /* 쌓기나무: H[y][x], 앞(x · y 가 큰 쪽)으로 올수록 낮거나 같아서 모든 줄의 꼭대기가 보임 */
  function cubes(H) {
    var s = 24, out = '', n = H.length, x, y, z, mx = Math.max.apply(null, H.map(function (r) { return Math.max.apply(null, r); }));
    var P = function (a, b, c) { return ((a - b) * s * .87).toFixed(1) + ',' + ((a + b) * s * .5 - c * s).toFixed(1); };
    for (y = 0; y < n; y++) for (x = 0; x < H[y].length; x++) for (z = 0; z < H[y][x]; z++)
      out += '<polygon points="' + [P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)].join(' ') + '" fill="#ffe3a8"/><polygon points="' + [P(x, y + 1, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x, y + 1, z)].join(' ') + '" fill="#eab765"/><polygon points="' + [P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z), P(x + 1, y, z)].join(' ') + '" fill="#c98f42"/>';
    var top = -mx * s - 4, h = n * s - top + 4;
    return '<svg class="lg-fig" viewBox="' + (-n * s * .87 - 4).toFixed(1) + ' ' + top + ' ' + (n * s * 1.74 + 8).toFixed(1) + ' ' + h + '" stroke="#6b4a1e" stroke-width="1.6" stroke-linejoin="round" role="img" aria-label="쌓기나무">' + out + '</svg>';
  }
  function gCubes(R) {
    var H, sum, x, y, vis;
    do { H = [[], [], []]; for (y = 0; y < 3; y++) for (x = 0; x < 3; x++) H[y][x] = ri(R, 0, Math.min(3, y ? H[y - 1][x] : 3, x ? H[y][x - 1] : 3)); sum = 0; vis = 0; H.forEach(function (r) { r.forEach(function (v) { sum += v; if (v) vis++; }); }); } while (sum < 6 || sum > 12 || vis < 3 || H[0][0] < 2 || !H[1][0]);
    var o = numChoices(R, sum, vis !== sum ? [vis] : []), rows = H.map(function (r) { return r.reduce(function (a, b) { return a + b; }, 0); });
    return { kind: 'choice', sub: 'cubes', raw: H, q: '쌓기나무는 모두 몇 개일까요?<br>공중에 뜬 것은 없어요. <b>숨은 것도 세요!</b>', vis: cubes(H), c: o.c, a: o.a, wide: 1,
      hints: ['위에 있는 나무 밑에는 꼭 받치는 나무가 있어요.', '기둥마다 높이가 몇 층인지 세어서 모두 더해요.', '가장 높은 기둥은 ' + H[0][0] + '층이에요. 맨 뒤쪽 줄에만 모두 ' + rows[0] + '개가 있어요.'], exp: '줄마다 세면 ' + rows.filter(Boolean).join(' + ') + ' = <b>' + sum + '개</b>예요.' };
  }
  var POLY = [[[0, 0], [0, 1], [0, 2], [1, 2]], [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]]];
  function norm(p) { var mx = Math.min.apply(null, p.map(function (c) { return c[0]; })), my = Math.min.apply(null, p.map(function (c) { return c[1]; })); return p.map(function (c) { return [c[0] - mx, c[1] - my]; }).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; }); }
  function turn(p, k) { while (k--) p = p.map(function (c) { return [-c[1], c[0]]; }); return norm(p); }
  function flip(p) { return norm(p.map(function (c) { return [-c[0], c[1]]; })); }
  function poly(p, col) { var w = 0, h = 0; p.forEach(function (c) { w = Math.max(w, c[0] + 1); h = Math.max(h, c[1] + 1); }); var ox = (4 - w) * 10, oy = (4 - h) * 10; return '<svg class="lg-poly" viewBox="-2 -2 84 84" aria-hidden="true">' + p.map(function (c) { return '<rect x="' + (ox + c[0] * 20) + '" y="' + (oy + c[1] * 20) + '" width="20" height="20" fill="' + col + '" stroke="#3a3024" stroke-width="2"/>'; }).join('') + '</svg>'; }
  function gTurn(R, T) {
    var b = turn(pick(R, POLY), ri(R, 0, 3)); if (R() < .5) b = flip(b);
    var k = ri(R, 1, 3), f = flip(b), sh = [turn(b, k)].concat(shuf(R, [0, 1, 2, 3]).slice(0, 3).map(function (j) { return turn(f, j); })), c = choice(R, sh);
    return { kind: 'choice', sub: 'turn', raw: b, rawC: c.c, q: '이 조각을 <b>돌리기만</b> 했어요. 뒤집지는 않았어요. 똑같은 조각은 어느 것일까요?', vis: poly(b, '#f2b91f'), c: c.c.map(function (p) { return poly(p, '#7ec4e8'); }), a: c.a, wide: 1, pics: 1,
      hints: ['삐죽 나온 칸 하나를 콕 찍고, 그 칸이 어디로 가는지 따라가요.', '종이를 돌리듯 고개를 옆으로 기울여 봐요. 거울에 비친 모양은 답이 아니에요.', '처음 조각을 시계 방향으로 ' + ['', '한 번 눕히면', '거꾸로 세우면', '세 번 눕히면'][k] + ' 답이 돼요.'], exp: '나머지 셋은 <b>거울에 비친 모양</b>이에요. 아무리 돌려도 똑같아지지 않아요.' };
  }
  function paper(hs, x0, y0, foldV, foldH) {
    var s = '<svg class="lg-poly" viewBox="-3 -3 86 86" aria-hidden="true">';
    if (foldV || foldH) s += '<rect width="80" height="80" fill="none" stroke="#b9a988" stroke-width="1.5" stroke-dasharray="4 4"/>';
    s += '<rect x="' + x0 * 20 + '" y="' + y0 * 20 + '" width="' + (4 - x0) * 20 + '" height="' + (4 - y0) * 20 + '" fill="#fffdf6" stroke="#3a3024" stroke-width="2"/>';
    if (!foldV && !foldH) s += '<path d="M40 0v80M0 40h80" stroke="#d8cdb4" stroke-width="1" stroke-dasharray="3 3"/>';
    return s + hs.map(function (h) { return '<circle cx="' + (h[0] * 20 + 10) + '" cy="' + (h[1] * 20 + 10) + '" r="6" fill="#4a3a6a"/>'; }).join('') + '</svg>';
  }
  function hkey(h) { return h.map(function (c) { return c[0] + '' + c[1]; }).sort().join(); }
  function uniqH(h) { var k = {}; return h.filter(function (c) { var q = c[0] + '' + c[1]; if (k[q]) return false; k[q] = 1; return true; }); }
  function unfold(h, two) { h = h.concat(h.map(function (c) { return [3 - c[0], c[1]]; })); if (two) h = h.concat(h.map(function (c) { return [c[0], 3 - c[1]]; })); return uniqH(h); }
  function gFold(R) {
    var two = R() < .5, cells = [], x, y; for (x = 2; x < 4; x++) for (y = two ? 2 : 0; y < 4; y++) cells.push([x, y]);
    var h = shuf(R, cells).slice(0, two ? ri(R, 1, 2) : 2), full = unfold(h, two), list = [full], seen = {}; seen[hkey(full)] = 1;
    function add(a) { a = uniqH(a); var k = hkey(a); if (list.length < 4 && !seen[k]) { seen[k] = 1; list.push(a); } }
    var sl = h.concat(h.map(function (c) { return [c[0] - 2, c[1]]; }));                 /* 밀기만 한 것 */
    add(two ? sl.concat(sl.map(function (c) { return [c[0], c[1] - 2]; })) : sl);
    add(two ? unfold(h, false) : h.concat(h.map(function (c) { return [3 - c[0], 3 - c[1]]; }))); add(h);
    while (list.length < 4) { var g = shuf(R, cells).slice(0, h.length); add(unfold(g, two)); }
    var c = choice(R, list), n = full.length;
    return { kind: 'choice', sub: 'fold', raw: h, two: two, rawC: c.c, q: '색종이를 ' + (two ? '<b>반으로 두 번</b>' : '<b>반으로 한 번</b>') + ' 접고 구멍을 뚫었어요. 펼치면 어떤 모양일까요?',
      vis: '<div class="lg-foldv">' + paper([], 0, 0) + '<i>→</i>' + (two ? paper([], 2, 0, 1) + '<i>→</i>' : '') + paper(h, 2, two ? 2 : 0, 1, two) + '</div>', c: c.c.map(function (p) { return paper(p, 0, 0); }), a: c.a, wide: 1, pics: 1,
      hints: ['접힌 종이는 ' + (two ? '네' : '두') + ' 겹이에요. 구멍 하나를 뚫으면 몇 개가 될까요?', '펼치면 접은 선을 거울처럼 두고 마주 보는 자리에 구멍이 생겨요. 모두 ' + n + '개예요.', '접은 선에 가까운 구멍은 반대쪽에서도 접은 선에 가까워요.'], exp: '구멍은 접은 선을 사이에 두고 <b>거울처럼</b> 생겨요. 모두 <b>' + n + '개</b>!' };
  }

  /* =================== 6. 전략: 가져가기 =================== */
  /* 지금 둘 사람이 이길 수 있는지. 한 더미: 1~max 개, last = 마지막에 가져간 사람이 'win' | 'lose'. 두 더미: 한쪽에서 몇 개든, 마지막이 이김 */
  function nimCan(p, k) { return p.two || (p.take ? p.take.indexOf(k) >= 0 : k <= p.max); }      /* 한 번에 k 개를 가져가도 되는지 */
  function nimWin(p, piles) {
    if (p.two) return piles.reduce(function (a, b) { return a ^ b; }, 0) !== 0;
    var W = [p.last === 'lose']; for (var n = 1; n <= piles[0]; n++) { W[n] = false; for (var k = 1; k <= n; k++) if (nimCan(p, k) && !W[n - k]) W[n] = true; }
    return W[piles[0]];
  }
  function nimMoves(p, piles) { var out = [], i, k; for (i = 0; i < piles.length; i++) for (k = 1; k <= piles[i]; k++) if (nimCan(p, k)) { var q = piles.slice(); q[i] -= k; out.push({ i: i, k: k, left: q }); } return out; }
  function nimBest(p, piles, R) { var m = nimMoves(p, piles), g = m.filter(function (x) { return !nimWin(p, x.left); }); return g.length ? pick(R, g) : pick(R, m.filter(function (x) { return x.k === 1; })); }
  function gNim(lv, T, R) {
    var s = T.stone, a, b, p;
    if (lv < 3) {
      p = lv === 1 ? { max: 2, last: 'win', piles: [pick(R, [5, 7, 8])] } : { max: 3, last: 'lose', piles: [pick(R, [7, 8, 10, 11])] };
      var good = range(p.piles[0] + 1).filter(function (n) { return n > 0 && !nimWin(p, [n]); }).reverse();
      return mk(p, { kind: 'nim', two: false, stone: s, q: '번갈아 ' + eul(s[0]) + ' <b>1개에서 ' + p.max + '개까지</b> 가져가요. <b>마지막 것을 가져가면 ' + (lv === 1 ? '이겨요!' : '져요!') + '</b> 네가 먼저!',
        hints: ['끝에서부터 생각해 봐요. ' + (lv === 1 ? '내가 하고 나서 3개가 남으면, 꾀돌이는 어떻게 해도 1개나 2개를 남기게 돼요.' : '꾀돌이 차례에 딱 1개만 남아 있으면 꾀돌이가 져요.'),
          (lv === 1 ? '꾀돌이에게 3개를 남기면 이겨요. 그 앞에서는 몇 개를 남겨야 3개를 만들 수 있을까요?' : '꾀돌이에게 5개를 남기면, 다음에 꼭 1개를 남길 수 있어요.'),
          '꾀돌이에게 ' + good.join('개, ') + '개를 남기는 것이 비밀이에요!'], exp: '꾀돌이 차례에 <b>' + good.join('개, ') + '개</b>를 남기면 이겨요. 꾀돌이와 내가 가져간 것을 더해 <b>' + (p.max + 1) + '개</b>가 되게 맞추는 거예요.' });
    }
    do { a = ri(R, 2, 5); b = ri(R, 2, 5); } while (a === b);
    return { kind: 'nim', two: true, max: 5, last: 'win', piles: [a, b], stone: s, q: '두 줄이에요. 한 번에 <b>한 줄에서만, 몇 개든</b> 가져가요. <b>마지막 것을 가져가면 이겨요!</b> 네가 먼저!',
      hints: ['두 줄에 1개씩만 남았는데 꾀돌이 차례라면 누가 이길까요?', '두 줄이 똑같으면, 꾀돌이가 하는 대로 다른 줄에서 따라 할 수 있어요.', '많은 쪽에서 ' + Math.abs(a - b) + '개를 가져가 두 줄을 똑같이 만들어요!'], exp: '두 줄을 <b>똑같이</b> 만들고, 그다음에는 꾀돌이가 한 대로 <b>다른 줄에서 따라 하면</b> 늘 이겨요.' };
  }

  /* =================== 7. 따져 보기 =================== */
  /* 첫 보기가 정답 */
  var B1 = [
    ['bird', '모든 새는 하늘을 날아요.', ['펭귄', '참새', '독수리', '제비'], '펭귄은 새지만 날지 못해요. 대신 헤엄을 아주 잘 쳐요.', '새이면서 날지 못하는 친구를 찾아요.'],
    ['sea', '바다에 사는 동물은 모두 물고기예요.', ['고래', '고등어', '상어', '갈치'], '고래는 새끼에게 젖을 먹이고 허파로 숨 쉬는 젖먹이 동물이에요.', '물 위로 올라와 숨을 쉬는 동물이 있어요.'],
    ['big', '큰 물건은 언제나 작은 물건보다 무거워요.', ['큰 풍선과 작은 쇠구슬', '큰 돌과 작은 돌', '큰 수박과 작은 수박', '큰 책과 작은 종이'], '큰 풍선은 작은 쇠구슬보다 훨씬 가벼워요.', '크지만 아주 가벼운 물건을 떠올려요.'],
    ['fruit', '빨간 과일은 모두 달아요.', ['덜 익은 신 자두', '잘 익은 딸기', '잘 익은 수박 속', '달콤한 사과'], '겉이 빨간 자두도 아주 실 때가 있어요. 색만 보고 맛을 알 수는 없어요.', '"달지 않은" 것을 찾아야 해요.'],
    ['leg', '다리가 네 개인 것은 모두 동물이에요.', ['의자', '강아지', '고양이', '사슴'], '의자도 다리가 네 개지만 동물이 아니에요.', '살아 있지 않은데 다리가 있는 것은?'],
    ['wing', '날개가 있는 것은 모두 새예요.', ['나비', '비둘기', '까치', '오리'], '나비는 날개가 있지만 곤충이에요.', '날개가 있는데 새가 아닌 것은?'],
    ['ball', '공은 모두 동그란 모양이에요.', ['럭비공', '축구공', '농구공', '탁구공'], '럭비공은 길쭉해요.', '굴리면 이리저리 튀는 공이 있어요.'],
    ['tree', '나무는 겨울이 되면 모두 잎이 다 떨어져요.', ['소나무', '은행나무', '단풍나무', '벚나무'], '소나무는 겨울에도 푸른 잎이 달려 있어요.', '크리스마스 무렵에도 초록인 나무는?'],
    ['egg', '알을 낳는 동물은 모두 새예요.', ['거북', '닭', '오리', '참새'], '거북은 알을 낳지만 새가 아니에요.', '깃털이 없는데 알을 낳는 동물은?'],
    ['wheel', '바퀴가 두 개면 모두 자전거예요.', ['오토바이', '두발자전거', '산악자전거', '어린이용 두발자전거'], '오토바이도 바퀴가 두 개예요.', '바퀴가 두 개인데 자전거가 아닌 것은?']
  ];
  var B3 = [
    ['ad9', '"우리 치약을 써 본 5명 가운데 4명이 좋다고 했어요!" 이 광고를 볼 때 먼저 물어볼 것은?', ['그 5명을 어떻게 골랐을까?', '치약은 무슨 색일까?', '치약 이름은 몇 글자일까?', '광고에 나온 사람은 키가 클까?'], '겨우 5명이고, 그 회사 직원일 수도 있어요. 누구에게 물었는지가 중요해요.', '광고에 숨어 있는 수를 잘 봐요. 몇 명에게 물었나요?'],
    ['ice', '아이스크림이 많이 팔린 날에는 물놀이 사고도 많았어요. 왜 그럴까요?', ['더운 날이라 둘 다 늘었다', '아이스크림이 사고를 일으켰다', '사고가 나면 아이스크림을 산다', '아이스크림을 먹으면 헤엄을 못 친다'], '둘은 함께 늘었지만 하나가 다른 하나의 까닭은 아니에요. 더운 날씨가 진짜 까닭이에요.', '두 가지를 모두 늘게 만든 다른 까닭이 있을까요?'],
    ['sock', '민호는 초록 양말을 신은 날 축구를 이겼어요. 그래서 "초록 양말 덕분이야!"라고 했어요. 맞는지 알아보려면?', ['양말을 바꿔 신으며 여러 번 해 본다', '초록 양말을 하나 더 산다', '한 번 이겼으니 맞다고 믿는다', '양말을 빨지 않는다'], '한 번으로는 알 수 없어요. 신은 날과 안 신은 날을 여러 번 견주어야 해요.', '한 번만 보고 알 수 있을까요?'],
    ['sale', '어제 1000원이던 과자가 오늘 "반값 할인! 1000원"이래요. 무엇이 이상할까요?', ['어제와 값이 똑같다', '과자가 더 맛있어졌다', '반값은 언제나 1000원이다', '이상한 점이 없다'], '할인이라고 쓰여 있지만 어제와 같은 값이에요. 원래 값을 알아야 속지 않아요.', '어제 값과 오늘 값을 견주어 봐요.'],
    ['all', '"우리 반 친구들은 다 그 신발이 있어!" 이 말을 들었을 때 가장 좋은 질문은?', ['정말 모두일까? 몇 명을 봤어?', '신발은 왜 두 짝일까?', '우리 반은 몇 층이야?', '나는 왜 발이 두 개일까?'], '"다"라는 말은 사실 두세 명일 때가 많아요. 세어 보면 알 수 있어요.', '"다"라는 말이 정말인지 알아보려면?'],
    ['doctor', '축구를 아주 잘하는 선수가 "이 약을 먹으면 감기가 나아요"라고 해요. 어떻게 생각하는 것이 좋을까요?', ['약은 의사나 약사에게 물어본다', '축구를 잘하니 약도 잘 안다', '유명한 사람 말은 늘 맞다', '여러 사람이 보니까 맞다'], '축구를 잘하는 것과 약을 잘 아는 것은 다른 일이에요.', '약을 가장 잘 아는 사람은 누구일까요?'],
    ['two', '"나랑 안 놀면 너는 나를 싫어하는 거야." 이 말에서 빠진 것은?', ['바쁘거나 쉬고 싶을 수도 있다', '빠진 것이 없다', '좋아하면 늘 놀아야 한다', '싫어하면 꼭 말해야 한다'], '두 가지만 있는 것처럼 말했지만 다른 까닭도 많아요.', '놀지 못하는 다른 까닭은 없을까요?'],
    ['coin', '동전을 던졌더니 앞면이 세 번 이어 나왔어요. 다음 번에는?', ['앞면과 뒷면이 나올 가능성이 같다', '이제는 꼭 뒷면이 나온다', '앞면이 더 잘 나온다', '동전이 서게 된다'], '동전은 앞에 무엇이 나왔는지 기억하지 못해요. 늘 반반이에요.', '동전이 지난번 일을 기억할 수 있을까요?'],
    ['graph', '사탕 판매가 100개에서 102개로 늘었어요. 그래프에는 막대가 두 배로 높게 그려져 있어요. 왜 그럴까요?', ['막대가 0이 아니라 98부터 시작했다', '사탕이 두 배로 팔렸다', '102가 100의 두 배다', '막대는 늘 두 배로 그린다'], '98부터 그리면 2칸과 4칸이라 두 배처럼 보여요. 그래프는 0부터인지 꼭 봐요.', '실제로는 2개만 늘었어요. 막대의 아래쪽 끝을 의심해 봐요.'],
    ['before', '닭이 울고 나면 해가 떠요. 그러면 닭이 해를 뜨게 한 걸까요?', ['아니다. 먼저 일어났다고 까닭은 아니다', '맞다. 닭이 먼저 울었으니까', '맞다. 닭이 없으면 밤만 있다', '아니다. 해가 닭을 싫어한다'], '먼저 일어난 일이 늘 까닭은 아니에요. 닭이 없어도 해는 떠요.', '닭이 울지 않는 날에는 어떻게 될까요?']
  ];
  var MADE = ['꾸루', '몽실이', '뾰로롱', '두두리', '삐요'], NAME = ['보보', '치치', '라라', '모모'], DO = [['노래를 잘해요', '노래를 못해요', '노래를 잘할까요'], ['파란 꼬리가 있어요', '파란 꼬리가 없어요', '파란 꼬리가 있을까요'], ['수영을 할 수 있어요', '수영을 할 수 없어요', '수영을 할 수 있을까요'], ['당근을 좋아해요', '당근을 좋아하지 않아요', '당근을 좋아할까요']];
  function gCheck(lv, T, R, seen) {
    if (lv === 2) {
      var A = pick(R, MADE), n = pick(R, NAME), d = pick(R, DO), f = ri(R, 0, 4), OPT = ['꼭 그래요', '꼭 아니에요', '알 수 없어요'];
      var F = [
        ['모든 ' + eun(A) + ' ' + d[0] + '. ' + eun(n) + ' ' + ida(A), eun(n) + ' ' + d[2] + '?', 0, '모든 ' + iga(A) + ' 그러니까 ' + n + '도 꼭 그래요.'],
        ['모든 ' + eun(A) + ' ' + d[0] + '. ' + eun(n) + ' ' + d[0] + '.', eun(n) + ' ' + A + '일까요?', 2, A + ' 말고 다른 친구도 그럴 수 있어요. 그러니 ' + iga(n) + ' ' + A + '인지는 알 수 없어요.'],
        ['모든 ' + eun(A) + ' ' + d[0] + '. ' + eun(n) + ' ' + d[1] + '.', eun(n) + ' ' + A + '일까요?', 1, n + '도 ' + A + (bat(A) ? '이었' : '였') + '다면 그랬을 거예요. 그렇지 않으니 꼭 아니에요.'],
        ['모든 ' + eun(A) + ' ' + d[0] + '. ' + eun(n) + ' ' + iga(A) + ' 아니에요.', eun(n) + ' ' + d[2] + '?', 2, A + ' 이야기만 했지 다른 친구 이야기는 없어요. 그래서 알 수 없어요.'],
        ['어떤 ' + eun(A) + ' ' + d[0] + '. ' + eun(n) + ' ' + ida(A), eun(n) + ' ' + d[2] + '?', 2, '"모든"이 아니라 "어떤"이에요. 안 그런 ' + A + '도 있을 수 있어요.']][f];
      return { kind: 'choice', sub: 'syl', raw: f, q: F[0] + '<br><b>' + F[1] + '</b>', vis: '', c: OPT, a: F[2],
        hints: ['적혀 있는 말만 믿어요. 적혀 있지 않은 것은 아직 몰라요.', f === 4 ? '"어떤"은 몇몇이라는 뜻이에요. 모두라는 뜻이 아니에요.' : '큰 동그라미 안에 작은 동그라미를 그려 봐요. ' + eun(A) + ' 모두 작은 동그라미 안에 있어요.', '다른 경우가 하나라도 있을 수 있으면 "알 수 없어요"예요.'], exp: F[3] };
    }
    var B = lv === 1 ? B1 : B3, left = B.filter(function (b) { return !seen[b[0]]; }), b = pick(R, left.length ? left : B), c = choice(R, b[2]); seen[b[0]] = 1;
    return { kind: 'choice', sub: 'bank', id: b[0], q: lv === 1 ? '<b>"' + b[1] + '"</b><br>이 말이 틀렸다는 것을 보여 주는 것은?' : b[1], vis: '', c: c.c, a: c.a,
      hints: lv === 1 ? ['"모두", "언제나"라는 말은 안 그런 것이 하나만 있어도 틀려요.', b[4], '보기를 하나씩 넣어 보고 "이것도 그 말대로인가?" 하고 물어봐요.'] : ['급하게 믿지 말고 "정말 그럴까?" 하고 물어봐요.', b[4], '보기마다 "이것이 정말 까닭이 될까?" 하고 따져 봐요.'], exp: b[3] };
  }

  /* 4단계부터는 gen2.js, 새 생각법 5가지는 gen3.js */
  function make(m, lv, T, R, seen) {
    var p = root.LogicGen.NEW && root.LogicGen.NEW[m] ? root.LogicGen.make3(m, lv, T, R) : lv > 3 ? root.LogicGen.high(m, lv, T, R, seen || {}) : m === 'rule' ? gRule(lv, T, R) : m === 'clue' ? gClue(lv, T, R) : m === 'truth' ? gTruth(lv, T, R) : m === 'plan' ? gPlan(lv, T, R) :
      m === 'space' ? (lv === 1 ? gCubes(R) : lv === 2 ? gTurn(R, T) : gFold(R)) : m === 'strat' ? gNim(lv, T, R) : gCheck(lv, T, R, seen || {});
    p.m = m; p.lv = lv; return p;
  }

  /* =================== 수준 진단(2026-12-30) ===================
     생각법을 모두 잼. 여기서는 그 단계 문제를 '고르는 문제' 로 바꾸기만 함. 몇 단계를 낼지는 gen2.js 의 dNext */
  function probe(m, lv, T, R, seen) {
    var p = make(m, lv, T, R, seen); if (p.kind === 'choice') return p;
    if (p.kind !== 'grid') return root.LogicGen.apply(m, lv, T, R, seen || {});   /* 직접 해 보는 놀이는 같은 단계의 응용 문제로 */
    var W = p.who, I = p.items, A = p.ans, o, r;                   /* 단서로 추리: 표 대신 고르기 */
    if (p.two) {
      r = ri(R, 0, 2); o = [[A[0][r], A[1][r]]];
      shuf(R, [0, 1, 2, 3, 4, 5, 6, 7, 8]).forEach(function (n) { var x = [Math.floor(n / 3), n % 3]; if (o.length < 4 && String(x) !== String(o[0])) o.push(x); });
      r = choice(R, o.map(function (x) { return I[x[0]][1] + ' ' + I[x[0]][0] + '<br>' + HATS[x[1]][0] + ' 모자'; }));
      var w = W[o0(p.ans, o[0])];
      return mk(p, { kind: 'choice', sub: 'clue2', c: r.c, a: r.a, wide: 1, q: '단서를 읽어요. <b>' + eun(w[0]) + ' 무엇을 골랐고, 모자는 무슨 색일까요?</b>', ask: W.indexOf(w), raw2: o });
    }
    o = [A[0]].concat(shuf(R, perms(W.length).filter(function (x) { return String(x) !== String(A[0]); })).slice(0, 3));
    r = choice(R, o.map(function (x) { return W.map(function (w, i) { return '<span class="lg-pair">' + w[0] + ' ' + I[x[i]][1] + '</span>'; }).join(' '); }));
    return mk(p, { kind: 'choice', sub: 'clue1', c: r.c, a: r.a, wide: 1, q: '단서를 읽어요. <b>누가 무엇을 골랐는지</b> 바르게 짝지은 것은?', raw2: o });
  }
  function o0(A, x) { for (var i = 0; i < 3; i++) if (A[0][i] === x[0] && A[1][i] === x[1]) return i; }

  root.LogicGen = { probe: probe, make: make, rng: rng, pick: pick, THEMES: THEMES, METHODS: METHODS, WHO: WHO, HATS: HATS, MAX: 10, nimCan: nimCan, josa: { iga: iga, eun: eun, eul: eul, gwa: gwa },
    nimWin: nimWin, nimBest: nimBest, _h: { shp: shp, COL: COL, ri: ri, shuf: shuf, perms: perms, range: range, bat: bat, ida: ida, choice: choice, mk: mk, seqVis: seqVis, numChoices: numChoices, cubes: cubes, least: least, clueOK: clueOK, clueText: clueText, solveGrid: solveGrid, allGrid: allGrid, gTruth: gTruth, culprits: culprits, nb: nb, eulN: eulN, idaN: idaN, MADE: MADE, NAME: NAME, DO: DO },
    _t: { solveGrid: solveGrid, culprits: culprits, solveLine: solveLine, inv: inv, turn: turn, flip: flip, unfold: unfold, hkey: hkey, clueOK: clueOK, B1: B1, B3: B3 } };
})(typeof window !== 'undefined' ? window : module.exports);
