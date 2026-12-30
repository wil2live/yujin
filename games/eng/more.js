/* 영어공부 3~5단계 자료(2026-12-30): 3 낱말과 표현 · 4 문장 · 5 짧은 이야기. data.js 가 그림 도우미(h)를 넘겨 불러 씀.
   낱말 WORDS[k] = {en, ko, art} · 표현 = {en, ko, sit(이럴 때)} · 문장 SENTS = {en, ko, art, gap:[정답, 오답…]} · 이야기 = 쪽 [영어, 우리말, 그림] + 차례 놀이(order) + 물음(quiz) */
window.EngMore = function (h) {
  var p = h.p, K = h.K, at = h.at, SK = '#f8d0aa';
  function c(x, y, r, f, s, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || .6) + '"' : '') + '/>'; }
  function r(x, y, w, ht, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + ht + '" rx="' + (rx || 0) + '" fill="' + f + '"/>'; }
  function g(body, x, y, s, rot) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')' + (rot ? ' rotate(' + rot + ')' : '') + '">' + body + '</g>'; }
  var HEART = p('M0,4 C-7,-1 -4,-6 0,-2.6 C4,-6 7,-1 0,4Z', '#e0413a');
  function heart(x, y, s) { return g(HEART, x, y, s || .6); }
  function no(x, y, s) { return g(p('M-4,-4 L4,4 M4,-4 L-4,4', '', '#d9363e', 2.4), x, y, s || .6); }
  function q(x, y, s) { return g(p('M-3,-3.4 Q-2.6,-7 .4,-7 Q4,-6.6 3.4,-3.4 Q2.8,-1.4 .2,0 V2', '', '#2f76c4', 2) + c(.2, 5.4, 1.3, '#2f76c4'), x, y, s || .6); }

  /* ---- 사람 ---- */
  function mouth(m) { return m === 'sad' ? p('M-1.5,-1.4 Q0,-2.8 1.5,-1.4', '', K, .6) : m === 'open' ? '<ellipse cy="-1.7" rx="1.2" ry="1.3" fill="#9c2f2f"/>' : p('M-1.6,-2.2 Q0,-.6 1.6,-2.2', '', K, .6); }
  function person(o) {
    var hr = o.hair || '#5a3a22', back = o.long ? p('M-4.8,-5 Q-6,2 -4,2.4 H4 Q6,2 4.8,-5Z', hr) : '';
    return back + (o.bun ? c(0, -9, 1.9, hr) : '') + (o.tail ? '<ellipse cx="-5.2" cy="-3" rx="1.5" ry="3" fill="' + hr + '"/><ellipse cx="5.2" cy="-3" rx="1.5" ry="3" fill="' + hr + '"/>' : '') +
      p('M-3,1 Q-5.4,3 -5,9.4 H5 Q5.4,3 3,1Z', o.top || '#4f8fd6') + c(0, -3.6, 4.3, SK) +
      (o.bald ? p('M-4.4,-4 Q-5.4,-1.6 -4,-1.2 M4.4,-4 Q5.4,-1.6 4,-1.2', '', hr, 1.5) : o.baby ? p('M0,-7.8 Q2.4,-9.6 1.2,-10', '', hr, .9) : p('M-4.4,-3.4 Q-5,-8.6 0,-8.6 Q5,-8.6 4.4,-3.4 Q2.4,-6.4 0,-5.8 Q-2.6,-6.6 -4.4,-3.4Z', hr)) +
      (o.shut ? p('M-2.4,-3.6 Q-1.6,-3 -.8,-3.6 M.8,-3.6 Q1.6,-3 2.4,-3.6', '', K, .6) : c(-1.6, -3.7, .55, K) + c(1.6, -3.7, .55, K)) +
      (o.glass ? '<g fill="none" stroke="#6a5a4a" stroke-width=".5"><circle cx="-1.7" cy="-3.7" r="1.4"/><circle cx="1.7" cy="-3.7" r="1.4"/><path d="M-.3,-3.7H.3"/></g>' : '') +
      (o.must ? p('M-2,-1.9 Q-1,-2.8 0,-2.1 Q1,-2.8 2,-1.9', '', hr, 1) : o.baby ? c(0, -1.6, 1.1, '#7db8e6') + c(0, -1.6, .45, '#fff') : mouth(o.m));
  }
  var ME = { hair: '#5a3a22', top: '#46b3a0' }, SHE = { hair: '#7a3a1c', top: '#e77a9c', tail: 1 }, HE = { hair: '#2f2a28', top: '#4f8fd6' };
  function be(o, x) { var n = {}, k; for (k in o) n[k] = o[k]; for (k in x) n[k] = x[k]; return n; }
  var DAD = { hair: '#3a2a20', top: '#5d6878', must: 1 }, MOM = { hair: '#6b3a1e', top: '#c0587e', long: 1 };
  function face(col, eye, mo, more) { return c(0, 0, 8, col, '#b98a4e', .5) + eye + mo + (more || ''); }
  var DOT = c(-2.8, -1, 1, K) + c(2.8, -1, 1, K), SHUT = p('M-4.2,-1 Q-2.8,.4 -1.4,-1 M1.4,-1 Q2.8,.4 4.2,-1', '', K, .9);

  /* ---- 움직이는 아이(막대 팔다리) ---- */
  function limb(d, col) { return p(d, '', col || SK, 1.9); }
  function kidHead(x, y, m) { return g(person(be(ME, { m: m })).replace(/<path d="M-3,1 .*?\/>/, ''), x, y + 3, .85); }
  var A = {};
  A.run = limb('M-1,3 L-5,5.4 L-7.4,3.4 M0,3.4 L3.4,5.6 L2.6,9') + limb('M0,-1 L-4,1 L-5,-1.6 M1,-1 L4.6,.4 L6.6,-1.6') + limb('M.6,-1.6 L-.4,3', '#46b3a0').replace('1.9', '4') + kidHead(1.8, -5) + p('M-9.4,-3 H-6 M-9.6,0 H-7.4', '', '#8fb6dc', .9);
  A.jump = limb('M-1.4,2.6 L-4,5 L-2,7 M1.4,2.6 L4,5 L2,7') + limb('M-1,-1.4 L-5,-5 M1,-1.4 L5,-5') + limb('M0,-1.4 V2', '#46b3a0').replace('1.9', '4') + kidHead(0, -5, 'open') + '<ellipse cy="9.2" rx="4.4" ry=".7" fill="#c5d3e0"/>' + p('M-6,8 V5.6 M6,8 V5.6', '', '#8fb6dc', .9);
  A.swim = r(-10, 1.6, 20, 8.4, '#7cc4ea', 1.5) + limb('M1,2 L6,-3 L8.4,.6') + kidHead(-2, -1.4) + p('M-10,2.4 Q-7.5,0 -5,2.4 T0,2.4 T5,2.4 T10,2.4 V6 H-10Z', '#5fb2df') + p('M-8,7.4 Q-6,6 -4,7.4 T0,7.4 M2,8 Q4,6.6 6,8', '', '#d8f0fa', .8);
  A.eat = g(person(be(ME, { m: 'open' })), -1.6, -1, .95) + p('M8,8 L4.4,1.6', '', '#9aa6b4', 1.1) + c(3.4, -.4, 2, '#e0413a') + limb('M2,6.6 L6.8,6') + p('M3.6,-2.4 Q4,-3.8 5.2,-3.8', '', '#3a9a4a', .8);
  A.sleep = p('M-9.4,-4 V8.6 M9.4,1.6 V8.6', '', '#7a4f2a', 1.6) + r(-9, 2.6, 18.4, 4, '#e8eef5', 1) + r(-8.6, -1, 6.4, 3.8, '#fff', 1.6) + g(person(be(ME, { shut: 1 })), -4.4, 1.4, .72, -90).replace('rotate(-90)', 'rotate(-90)') + p('M-1.4,3 Q-1,-1.6 4,-1.4 Q9,-1.4 9.2,3 V5.6 H-1.4Z', '#5b9bd5') + p('M1,-8.6 H4 L1,-5.4 H4 M5.6,-9.4 H7.6 L5.6,-7.2 H7.6', '', '#5a6b9a', .8);
  A.sing = g(person(be(ME, { m: 'open' })), -1.6, 0, 1) + g(p('M-2,3 V-4 L3,-5 V2', '', '#7a4fb0', 1) + c(-3, 3, 1.4, '#7a4fb0') + c(2, 2, 1.4, '#7a4fb0'), 6.6, -4.4, .7) + limb('M2,5 L.6,1');

  var STAR = function (x, y, s) { return at('star', x, y, s); };
  function blob(col) { return p('M-7,-2 C-9,-8 -1,-9 1,-7 C5,-10 10,-5 7.6,-1 C10,4 5,8.6 1,6.6 C-3,9.6 -9,6 -7,-2Z', col, 'rgba(0,0,0,.25)', .5) + p('M-4,-4 Q-2.6,-6 -.6,-5.6', '', '#fff', 1); }
  function cup2(x, y, s) { return at('cup', x, y, s); }
  function hatC(a) { return '<ellipse cy="5" rx="9.4" ry="2.4" fill="#b02a2a"/>' + p('M-5.4,5 V-6 Q0,-8 5.4,-6 V5 Q0,6.6 -5.4,5Z', a) + p('M-5.4,2 Q0,3.6 5.4,2 V4.6 Q0,6.4 -5.4,4.6Z', '#fff'); }
  var RED = hatC('#e0413a');
  var BIRD = p('M-2,0 Q-7,-8 1,-6 Q3,-3 3,0Z', '#3a76c8') + '<ellipse cx="0" cy="1" rx="6" ry="3.8" fill="#5b9bd5"/>' + c(5, -2, 3, '#5b9bd5') + p('M7.6,-2.6 L10,-1.6 L7.6,-.8Z', '#f28a1f') + c(5.6, -2.6, .7, K) + p('M-5.4,1 L-9.6,-1 L-9,3Z', '#3a76c8');
  var TABLE = p('M-9,-1 H9 V1.4 H-9Z', '#b9824a') + p('M-7,1.4 V9 M7,1.4 V9', '', '#8a5a2e', 1.8);
  var CHICK = c(0, 2, 5, '#ffd84a') + c(0, -3.4, 3.4, '#ffd84a') + c(-1.2, -3.8, .6, K) + c(1.2, -3.8, .6, K) + p('M-1,-2.8 H1 L0,-1.4Z', '#f28a1f') + p('M-1.6,7 V8.6 M1.6,7 V8.6', '', '#f28a1f', .9) + p('M-5,1 Q-7.4,2 -5,4 M5,1 Q7.4,2 5,4', '#f2c51f');
  var TREE = r(-1.6, 1, 3.2, 8.6, '#8a5a35') + c(-3.4, -1, 4.2, '#4c9a3c') + c(3.4, -1, 4.2, '#4c9a3c') + c(0, -4.6, 4.8, '#5fb04a');
  function snowman(nose, hat, x, y, s) { return g(c(0, 4.4, 5, '#fff', '#9fb8cf') + c(0, -3, 3.6, '#fff', '#9fb8cf') + c(-1.2, -3.8, .5, K) + c(1.2, -3.8, .5, K) + c(0, 3, .5, K) + c(0, 5, .5, K) + (nose ? p('M0,-3 L4,-2.2 L0,-1.8Z', '#f28a1f') : '') + (hat ? g(RED, 0, -7.6, .42) : ''), x, y, s); }

  var ART = {
    mom: person(MOM), dad: person(DAD), baby: person({ hair: '#8a5a35', top: '#ffe08a', baby: 1 }), grandma: person({ hair: '#c3c8d0', top: '#9a6fb5', bun: 1, glass: 1 }), grandpa: person({ hair: '#d3d7dd', top: '#8a7a4a', bald: 1, glass: 1, must: 1 }),
    friend: g(person(SHE), -4.4, 1, .82) + g(person(HE), 4.6, 1, .82) + heart(0, -8, .45),
    milk: p('M-5,-3 L-3,-8 H3 L5,-3Z', '#cfe3f5', '#7fa6cc', .6) + p('M-5,-3 H5 V9 H-5Z', '#fff', '#7fa6cc', .6) + r(-5, 1, 10, 4, '#5b9bd5') + p('M0,1.6 Q2.4,4.6 0,4.8 Q-2.4,4.6 0,1.6Z', '#fff'),
    bread: p('M-8,-1 Q-9,-6.6 -4,-6.6 H4 Q9,-6.6 8,-1 Q7.4,.4 7,.6 V7.4 H-7 V.6 Q-7.4,.4 -8,-1Z', '#f0c98a', '#a86c2e', 1.3) + p('M-3,-3 V-1 M1,-3 V-1', '', '#d9a45a', 1),
    water: p('M-5.4,-7.6 H5.4 L4,8.4 H-4Z', '#eef8fd', '#8ab4cc', .7) + p('M-4.9,-3 Q-2.4,-4.4 0,-3 T4.9,-3 L4,8.2 H-4Z', '#6cb8e4'),
    rice: p('M-6.4,0 Q-6,-6.6 0,-6.4 Q6,-6.6 6.4,0Z', '#fff', '#c3ccd6', .6) + p('M-8.4,0 H8.4 Q8,7 3,8 H-3 Q-8,7 -8.4,0Z', '#3f78a8') + p('M-3.6,-3 L-2.8,-2.6 M0,-4.2 L.8,-3.8 M3,-2.4 L3.8,-2.8', '', '#b9c3ce', .7),
    banana: p('M-7,-5 Q-6,6 6.6,6.4 L8,4 Q-1,2.6 -4.6,-6.4Z', '#ffd84a', '#b58a00', .7) + p('M-7,-5 L-6.6,-8 L-4.8,-8 L-4.6,-6.4Z', '#8a6a1a'),
    eye: p('M-9,0 Q0,-9 9,0 Q0,9 -9,0Z', '#fff', '#6b4a2a', 1) + c(0, 0, 3.8, '#6b4a2a') + c(0, 0, 1.9, '#1b1b22') + c(1.2, -1.4, .8, '#fff') + p('M-7,-5 L-8,-7 M-3,-7 L-3.4,-9 M3,-7 L3.4,-9 M7,-5 L8,-7', '', '#6b4a2a', .9),
    nose: p('M-1.4,-8 Q-1,0 -4.6,3.4 Q-6,7 -2,6.6 Q0,8 2,6.6 Q6,7 4.6,3.4 Q1,0 1.4,-8', '#f8d0aa', '#b9804e', .9) + '<ellipse cx="-2.2" cy="5" rx="1" ry=".7" fill="#8a5a35"/><ellipse cx="2.2" cy="5" rx="1" ry=".7" fill="#8a5a35"/>',
    mouth: p('M-9,-1 Q-4,-6 0,-3.4 Q4,-6 9,-1 Q5,7 0,7 Q-5,7 -9,-1Z', '#d9566a') + p('M-6.6,-.8 Q0,-2.4 6.6,-.8 Q4,4.4 0,4.4 Q-4,4.4 -6.6,-.8Z', '#7a2230') + p('M-5.4,-1 Q0,-2.2 5.4,-1 L4.6,.8 H-4.6Z', '#fff'),
    ear: p('M-3,8 Q-1,9 .6,6.4 Q1,4.4 4,1 Q7,-3 4.6,-6.6 Q1,-10 -3.4,-7 Q-6,-5 -5.6,-1', '#f8d0aa', '#b9804e', 1.1) + p('M-2.6,-2 Q-2.6,-5.6 1,-5.4 Q4,-4.6 2,-1.6 Q-.4,0 -.6,2.6', '', '#b9804e', 1),
    hand: p('M-4.6,2 V-4.6 Q-4.6,-6 -3.4,-6 Q-2.2,-6 -2.2,-4.6 V-7.4 Q-2.2,-8.8 -1,-8.8 Q.2,-8.8 .2,-7.4 V-7 Q.2,-8.2 1.4,-8.2 Q2.6,-8.2 2.6,-6.8 V-4.8 Q2.6,-6 3.8,-6 Q5,-6 5,-4.4 V3 Q5,9 0,9 Q-3,9 -5,6 L-8.4,1.4 Q-8.6,-.4 -6.8,-.4Z M-2.2,-4.6 V-1 M.2,-7 V-1 M2.6,-4.8 V-1', '#f8d0aa', '#b9804e', .8),
    foot: p('M-6,-9 V1 Q-7,8 -2,7.6 H6 Q9,7.4 8.4,4.6 Q7.6,2.6 3,1.4 Q0,0 0,-3 V-9', '#f8d0aa', '#b9804e', .9) + p('M5,7.4 V5.6 M6.8,7 V5.4 M3.2,7.6 V6', '', '#b9804e', .7),
    happy: face('#ffd95e', DOT, p('M-4,2 Q0,6.6 4,2Z', '#9c2f2f', K, .6)), sad: face('#9cc7ea', DOT, p('M-3,4.6 Q0,1.8 3,4.6', '', K, .9), p('M3.4,.6 Q5,3.4 3.4,3.6 Q1.8,3.4 3.4,.6Z', '#3f8fd0')),
    angry: face('#f2836b', DOT + p('M-5,-4.4 L-1.4,-2.6 M5,-4.4 L1.4,-2.6', '', K, 1.1), p('M-3,4.4 Q0,2 3,4.4', '', K, .9)), sleepy: face('#cfc4ea', SHUT, '<ellipse cy="3.4" rx="1.8" ry="2" fill="#7a4a6a"/>', p('M5.4,-9.4 H9 L5.4,-6 H9', '', '#5a4a86', .9)),
    hot: face('#ff9a5c', DOT, '<ellipse cy="3.4" rx="2.4" ry="1.7" fill="#9c2f2f"/>' + p('M-1,4 Q0,7.6 1.6,4Z', '#f3a3b6'), p('M-6,-4 Q-4.4,-1.4 -6,-1.2 Q-7.6,-1.4 -6,-4Z M6,-5 Q7.6,-2.4 6,-2.2 Q4.4,-2.4 6,-5Z', '#5bb0e8') + at('sun', 7.4, -7.4, .28)),
    cold: face('#bfe0f5', DOT, p('M-3.4,3 L-2,2 L-.6,3 L.8,2 L2.2,3 L3.4,2', '', K, .8), p('M-7,5 Q0,9.6 7,5 L7.4,7.6 Q0,12 -7.4,7.6Z', '#d9363e') + g(h.body('d07'), 7.2, -7, .3) + g(h.body('d07'), -7.6, -7.4, .24)),
    run: A.run, jump: A.jump, swim: A.swim, eat: A.eat, sleep: A.sleep, sing: A.sing,
    red: blob('#e0413a'), blue: blob('#2f6fd5'), green: blob('#3a9a4a'), yellow: blob('#f7c91f'),
    two: STAR(-4.6, 0, .5) + STAR(4.6, 0, .5), three: STAR(0, -4.6, .48) + STAR(-5, 4, .48) + STAR(5, 4, .48),
    talk: p('M-9,-7 H3 Q5,-7 5,-5 V-1 Q5,1 3,1 H-4 L-7,4.4 V1 H-8 Q-9,1 -9,-1Z', '#fff', '#2f76c4', 1) + p('M-3,3 H8 Q9.4,3 9.4,4.4 V7 Q9.4,8.4 8,8.4 V10 L5,8.4 H-1 Q-3,8.4 -3,6.6Z', '#ffd84a', '#c48a00', .8) + p('M-6,-4.4 H2 M-6,-1.6 H0', '', '#8fb6dc', 1),
    ask: g(person(SHE), -3.4, 1, .9) + q(5.6, -4, .8)
  };

  h.add(ART);

  /* ================= 3단계 ================= */
  var ITEM = {}, MISSIONS = [];
  function words(id, name, pic, list) {
    MISSIONS.push({ id: id, lv: 3, name: name, pic: pic, items: list.map(function (w) { ITEM[w[0]] = { lv: 3, en: w[0], ko: w[1], pic: w[0], say: w[0] + '.', m: id }; return w[0]; }) });
  }
  function talks(id, name, pic, list) {
    MISSIONS.push({ id: id, lv: 3, name: name, pic: pic, items: list.map(function (w, i) { var k = id + '_' + i; ITEM[k] = { lv: 3, talk: true, en: w[0], ko: w[1], sit: w[2], say: w[0], m: id }; return k; }) });
  }
  words('p1', '색과 수', 'yellow', [['red', '빨간색'], ['blue', '파란색'], ['green', '초록색'], ['yellow', '노란색'], ['two', '둘'], ['three', '셋']]);
  words('p2', '우리 가족', 'mom', [['mom', '엄마'], ['dad', '아빠'], ['baby', '아기'], ['grandma', '할머니'], ['grandpa', '할아버지'], ['friend', '친구']]);
  words('p3', '먹을 것', 'bread', [['milk', '우유'], ['bread', '빵'], ['water', '물'], ['rice', '밥'], ['banana', '바나나'], ['cake', '케이크']]);
  words('p4', '얼굴과 몸', 'hand', [['eye', '눈'], ['nose', '코'], ['mouth', '입'], ['ear', '귀'], ['hand', '손'], ['foot', '발']]);
  words('p5', '느낌', 'happy', [['happy', '행복한'], ['sad', '슬픈'], ['angry', '화난'], ['sleepy', '졸린'], ['hot', '더운'], ['cold', '추운']]);
  words('p6', '움직임', 'run', [['run', '달리다'], ['jump', '뛰어오르다'], ['swim', '헤엄치다'], ['eat', '먹다'], ['sleep', '자다'], ['sing', '노래하다']]);
  talks('p7', '인사하기', 'talk', [
    ['Good morning.', '좋은 아침이에요.', '아침에 일어나 가족을 만났어요.'], ['Good night.', '안녕히 주무세요.', '밤에 자러 가기 전이에요.'], ['Thank you.', '고마워요.', '친구가 선물을 주었어요.'],
    ['I am sorry.', '미안해요.', '실수로 친구 발을 밟았어요.'], ['Happy birthday!', '생일 축하해요!', '오늘은 친구의 생일이에요.'], ['See you tomorrow.', '내일 만나요.', '학교가 끝나고 친구와 헤어져요.']]);
  talks('p8', '묻고 부탁하기', 'ask', [
    ['What is your name?', '이름이 뭐예요?', '새 친구의 이름이 궁금해요.'], ['How old are you?', '몇 살이에요?', '새 친구의 나이가 궁금해요.'], ['Help me, please.', '도와주세요.', '혼자 하기 어려워서 도움이 필요해요.'],
    ['Open the door, please.', '문을 열어 주세요.', '문이 닫혀 있어서 열어 달라고 부탁해요.'], ['Let\'s play!', '같이 놀자!', '친구와 같이 놀고 싶어요.'], ['Where is the bathroom?', '화장실이 어디예요?', '화장실을 찾고 있어요.']]);

  /* ================= 4단계 ================= */
  function sents(id, name, list) {
    MISSIONS.push({ id: id, lv: 4, name: name, pic: id + '_0', items: list.map(function (s, i) { var k = id + '_' + i; ITEM[k] = { lv: 4, en: s[0], ko: s[1], art: s[2], gap: s[3], say: s[0], m: id }; return k; }) });
  }
  function like(o, k, mark) { return g(person(o), -4.6, 1, .85) + at(k, 5, 3.4, .5) + (mark || heart(4.6, -5.4, .7)); }
  sents('s1', '좋아하는 것', [
    ['I like apples.', '나는 사과를 좋아해요.', like(ME, 'apple'), ['apples', 'eggs', 'bananas', 'hats']],
    ['I like my cat.', '나는 내 고양이를 좋아해요.', like(ME, 'cat'), ['cat', 'dog', 'fish', 'hen']],
    ['I do not like milk.', '나는 우유를 좋아하지 않아요.', like(be(ME, { m: 'sad' }), 'milk', no(4.8, -5.4, .7)), ['milk', 'water', 'bread', 'cake']],
    ['She likes cake.', '그녀는 케이크를 좋아해요.', like(SHE, 'cake'), ['cake', 'rice', 'milk', 'bread']],
    ['He likes the red ball.', '그는 빨간 공을 좋아해요.', like(HE, 'ball'), ['red', 'blue', 'green', 'yellow']]]);
  sents('s2', '할 수 있어요', [
    ['I can swim.', '나는 헤엄칠 수 있어요.', A.swim, ['swim', 'run', 'jump', 'sing']],
    ['I can jump high.', '나는 높이 뛸 수 있어요.', A.jump, ['jump', 'swim', 'sleep', 'eat']],
    ['A bird can fly.', '새는 날 수 있어요.', g(h.body('d04'), -5, -6, .45) + g(BIRD, 1, 1.4, .85), ['fly', 'read', 'cook', 'drive']],
    ['A fish cannot run.', '물고기는 달릴 수 없어요.', at('fish', -4, 3.6, .55) + g(A.run, 2.4, -4.4, .5) + no(7.4, 1.8, .5), ['fish', 'dog', 'lion', 'rabbit']],
    ['We can sing.', '우리는 노래할 수 있어요.', g(person(be(SHE, { m: 'open' })), -4.6, 1.4, .8) + g(person(be(HE, { m: 'open' })), 4.6, 1.4, .8) + g(p('M0,3 V-4 L4,-3', '', '#7a4fb0', 1.2) + c(-1.2, 3, 1.5, '#7a4fb0'), 0, -6, .7), ['sing', 'sleep', 'swim', 'run']]]);
  sents('s3', '어떤지 말하기', [
    ['I am happy.', '나는 행복해요.', ART.happy, ['happy', 'sad', 'angry', 'sleepy']],
    ['The sun is hot.', '해는 뜨거워요.', at('sun', 0, 0, .95), ['hot', 'cold', 'blue', 'sad']],
    ['The lion is big.', '사자는 커요.', at('lion', -2.4, -1, .8) + at('cat', 7, 7, .28), ['big', 'small', 'green', 'cold']],
    ['She is sleepy.', '그녀는 졸려요.', g(person(be(SHE, { shut: 1, m: 'open' })), -1, 1, .9) + p('M4.6,-8 H8.6 L4.6,-4 H8.6', '', '#5a4a86', 1), ['sleepy', 'happy', 'angry', 'hungry']],
    ['It is a yellow bus.', '그것은 노란 버스예요.', at('bus', 0, 0, 1), ['yellow', 'red', 'blue', 'green']]]);
  sents('s4', '어디에 있을까', [
    ['The cat is in the box.', '고양이가 상자 안에 있어요.', at('cat', 0, -3.6, .6) + p('M-7,0 H7 V9 H-7Z', '#cf9a5c', '#8a6030', .7) + p('M-7,0 L-9.4,-3 M7,0 L9.4,-3', '', '#a8763e', 1.4), ['in', 'on', 'under', 'behind']],
    ['The dog is under the table.', '개가 탁자 아래에 있어요.', g(TABLE, 0, -3, 1.05) + at('dog', 0, 4, .52), ['under', 'on', 'in', 'behind']],
    ['The hat is on the bed.', '모자가 침대 위에 있어요.', at('bed', 0, 3, .95) + at('hat', 2, -1.2, .42), ['on', 'under', 'in', 'behind']],
    ['The ball is behind the box.', '공이 상자 뒤에 있어요.', at('ball', 4.6, -1.4, .62) + p('M-7,-1 H4 V9 H-7Z', '#cf9a5c', '#8a6030', .7) + p('M-7,2 H4 M-1.6,-1 V2', '', '#8a6030', .6), ['behind', 'in', 'on', 'under']],
    ['The key is in the bag.', '열쇠가 가방 안에 있어요.', at('bag', 0, 0, 1) + '<circle cx="0" cy="2" r="4.6" fill="#fff" stroke="#8a3a50" stroke-width=".6"/>' + at('key', 0, 2, .4), ['in', 'on', 'under', 'behind']]]);
  sents('s5', '가지고 있어요', [
    ['I have a blue bag.', '나는 파란 가방이 있어요.', g(person(ME), -4.6, 1, .85) + g(h.body('bag').replace('#d9587a', '#2f6fd5').replace('#f3a3b6', '#a9c8f5').replace('#8a3a50', '#1f4a90'), 5, 3, .52), ['blue', 'red', 'green', 'yellow']],
    ['I have two eggs.', '나는 달걀이 두 개 있어요.', g(person(ME), -4.6, 1, .85) + at('egg', 3, 4, .32) + at('egg', 7.6, 4, .32), ['two', 'three', 'four', 'five']],
    ['He has a big dog.', '그는 큰 개가 있어요.', g(person(HE), -5.4, 2, .7) + at('dog', 3.8, .6, .72), ['dog', 'cat', 'pig', 'hen']],
    ['She has three cups.', '그녀는 컵이 세 개 있어요.', g(person(SHE), -4.8, 1, .82) + cup2(5, -5.4, .3) + cup2(5, .8, .3) + cup2(5, 7, .3), ['three', 'one', 'two', 'four']],
    ['We have a red car.', '우리는 빨간 차가 있어요.', g(person(SHE), -4.4, -3.4, .6) + g(person(HE), 4.4, -3.4, .6) + g(h.body('c01'), 0, 5, .8), ['car', 'bed', 'hat', 'key']]]);
  sents('s6', '물어보기', [
    ['What is this?', '이것은 무엇이에요?', at('box', -2, 2, .75) + q(6.4, -4, .75), ['What', 'Where', 'Who', 'When']],
    ['Where is my key?', '내 열쇠는 어디에 있어요?', at('key', -2, 2.6, .75) + q(5.4, -5, .75), ['Where', 'What', 'Who', 'How']],
    ['Do you like milk?', '우유를 좋아해요?', at('milk', -4, 2, .7) + heart(4.6, 4.6, .8) + q(5, -5, .7), ['like', 'eat', 'go', 'read']],
    ['Can you swim?', '헤엄칠 수 있어요?', g(A.swim, -2.4, 2.4, .74) + q(6.6, -5, .7), ['swim', 'run', 'sing', 'jump']],
    ['How many cups do you have?', '컵이 몇 개 있어요?', cup2(-6, 3, .4) + cup2(0, 3, .4) + cup2(6, 3, .4) + q(0, -6, .65), ['many', 'old', 'big', 'tall']]]);

  /* ================= 5단계 ================= */
  function bg(t) {
    return (t === 'night' ? r(-10, -10, 20, 20, '#2c3b6b', 1.6) + r(-10, 6, 20, 4, '#3d5a50', 1.6) : t === 'room' ? r(-10, -10, 20, 20, '#fcefd6', 1.6) + r(-10, 6, 20, 4, '#d9b27e', 1.6) : t === 'dark' ? r(-10, -10, 20, 20, '#3b4678', 1.6) + r(-10, 7, 20, 3, '#5a4a6a', 1.6) :
      t === 'snow' ? r(-10, -10, 20, 20, '#bcd9ee', 1.6) + r(-10, 6, 20, 4, '#fff', 1.6) : r(-10, -10, 20, 20, '#d3ecfa', 1.6) + r(-10, 6, 20, 4, '#8cc96f', 1.6));
  }
  function snow() { var o = ''; [[-8, -7], [-4, -4], [0, -8], [4, -5], [8, -8], [-7, 0], [7, 0], [2, -1.6], [-2, 2]].forEach(function (a) { o += c(a[0], a[1], .8, '#fff'); }); return o; }
  function wind() { return p('M-9,-6 H-1 Q2,-6 1.4,-8 M-9,-3 H3 Q6,-3 5.4,-.8 M-9,0 H-3', '', '#7fa6c4', .9); }
  function kidHat(o, x, y, s) { return g(person(o) + g(RED, 0, -9, .52), x, y, s); }
  function bub(k, x, y, s) { return c(x - 3.4, y + 4.6, .7, '#fff', '#8a94a4', .3) + '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="3.8" fill="#fff" stroke="#8a94a4" stroke-width=".4"/>' + at(k, x, y, s); }
  function boxOpen(x, y, s) { return at('box', x, y, s); }
  function moon(x, y, s) { return at('moon', x, y, s); }
  function rabbitBed(shut) {
    var f = h.body('rabbit');
    return p('M-9,-1 V8 M9,3 V8', '', '#7a4f2a', 1.5) + r(-8.6, 3.6, 17.4, 3.2, '#e8eef5', 1) + r(-8.4, -.4, 6.6, 4.2, '#fff', 1.6) + g(f + (shut ? c(-2.3, 1.2, 1.7, '#fff') + c(2.3, 1.2, 1.7, '#fff') + p('M-3.4,1.2 Q-2.3,2.4 -1.2,1.2 M1.2,1.2 Q2.3,2.4 3.4,1.2', '', K, .8) : ''), -4.8, -.6, .46) + p('M-3.2,4 Q-2,.6 3,1 Q8.6,1 8.8,4 V6 H-3.2Z', '#e77a9c');
  }
  function zz(x, y) { return p('M' + x + ',' + y + ' h3 l-3,3 h3', '', '#dfe6ff', .8); }
  var GOAT = function (x, y, s) { return at('goat', x, y, s); };
  var MIA = be(SHE, {}), MIAH = be(SHE, { m: 'open' });

  function story(id, name, title, pages, order, quiz) {
    pages.forEach(function (a, i) { ITEM[id + '_' + i] = { lv: 5, en: a[0], ko: a[1], art: a[2], say: a[0], m: id }; });
    MISSIONS.push({ id: id, lv: 5, name: name, title: title, pic: id + '_' + order[order.length - 1], items: pages.map(function (a, i) { return id + '_' + i; }), order: order.map(function (n) { return id + '_' + n; }),
      quiz: quiz.map(function (z, i) {
        var k = id + '_q' + i, en = z[1].map(function (n) { return pages[n][0]; }).join(' ');
        ITEM[k] = { lv: 5, q: true, ask: z[0], c: z[2], en: en, ko: z[1].map(function (n) { return pages[n][1]; }).join(' '), say: en, art: pages[z[1][z[1].length - 1]][2], m: id };
        return k;
      }) });
  }
  story('t1', '내 빨간 모자', 'My Red Hat', [
    ['I have a red hat.', '나는 빨간 모자가 있어요.', bg() + kidHat(ME, 0, 3.4, .68)],
    ['The wind is strong.', '바람이 세게 불어요.', bg() + wind() + g(TREE, 5.6, 2.4, .62, 12) + kidHat(ME, -4, 3.6, .5)],
    ['My hat flies away!', '내 모자가 날아가요!', bg() + p('M-9,-3 H-5 M-8,-6 H-3', '', '#7fa6c4', .9) + g(RED, 4, -5, .5, 20) + g(person(be(ME, { m: 'open' })), -3.6, 3.4, .6) + limb('M-1.8,4 L1,0')],
    ['It is in the tree.', '모자가 나무에 걸려 있어요.', bg() + g(TREE, 0, 0, .95) + g(RED, 1.6, -4.6, .42, -10)],
    ['Dad gets my hat.', '아빠가 모자를 내려 주어요.', bg() + g(TREE, 5.4, 1, .8) + g(person(DAD), -3.4, 2.4, .72) + limb('M-1,3.4 L1.4,-1.4') + g(RED, 2, -3.4, .4)],
    ['Thank you, Dad!', '고마워요, 아빠!', bg() + g(person(DAD), 4, 1.6, .75) + kidHat(ME, -4, 3.6, .56) + heart(0, -6.4, .7)]
  ], [0, 2, 3, 4], [
    ['모자는 무슨 색인가요?', [0], ['빨간색', '파란색', '노란색', '초록색']], ['모자는 왜 날아갔을까요?', [1, 2], ['바람이 세게 불어서', '비가 많이 와서', '개가 물고 가서', '친구가 던져서']],
    ['모자는 어디에 있었나요?', [3], ['나무에', '지붕에', '물속에', '상자 안에']], ['누가 모자를 내려 주었나요?', [4], ['아빠', '엄마', '할머니', '친구']]]);
  story('t2', '배고픈 고양이', 'The Hungry Cat', [
    ['The cat is hungry.', '고양이가 배가 고파요.', bg('room') + at('cat', -3, 3, .68) + bub('fish', 4.4, -5, .34)],
    ['She looks in the box.', '고양이가 상자 안을 봐요.', bg('room') + boxOpen(3, 3, .72) + at('cat', -5, 1, .5)],
    ['There is no fish.', '물고기가 없어요.', bg('room') + boxOpen(0, 4, .7) + at('fish', -1.4, -4.6, .5) + no(6.4, -5, .55)],
    ['She looks under the bed.', '고양이가 침대 아래를 봐요.', bg('room') + at('bed', 1, -.4, .9) + at('cat', -3, 6, .4)],
    ['She finds a big fish!', '고양이가 큰 물고기를 찾았어요!', bg('room') + at('fish', 3, 1, .72) + at('cat', -5.4, 4, .46) + STAR(7, -6.6, .2) + STAR(-2, -5.6, .2)],
    ['The cat is happy now.', '이제 고양이는 행복해요.', bg('room') + at('cat', 0, 1.6, .8) + heart(-6, -6, .6) + heart(6, -6.4, .6)]
  ], [0, 1, 3, 4], [
    ['고양이는 처음에 어땠나요?', [0], ['배가 고팠어요', '졸렸어요', '화가 났어요', '추웠어요']], ['고양이는 먼저 어디를 보았나요?', [1], ['상자 안', '침대 아래', '가방 안', '나무 위']],
    ['물고기는 어디에 있었나요?', [3, 4], ['침대 아래', '상자 안', '탁자 위', '문 뒤']], ['고양이는 지금 기분이 어떤가요?', [5], ['행복해요', '슬퍼요', '무서워요', '심심해요']]]);
  story('t3', '눈 오는 날', 'A Snowy Day', [
    ['It is cold today.', '오늘은 추워요.', bg('snow') + g(person(ME) + p('M-3.6,.4 Q0,2.4 3.6,.4 L3.4,2.6 Q0,4.4 -3.4,2.6Z', '#d9363e'), 0, 2, .8)],
    ['Look! It is snowing!', '봐요! 눈이 와요!', bg('snow') + snow() + g(person(be(SHE, { m: 'open' })), -3.6, 3.6, .55) + g(person(be(ME, { m: 'open' })), 3.6, 3.6, .55)],
    ['We make a big snowman.', '우리는 큰 눈사람을 만들어요.', bg('snow') + snowman(0, 0, 0, 0, .95) + g(person(SHE), -7, 4.6, .44) + g(person(ME), 7, 4.6, .44)],
    ['He has a carrot nose.', '눈사람 코는 당근이에요.', bg('snow') + g(c(0, 0, 6.4, '#fff', '#9fb8cf') + c(-2.4, -1.6, .9, K) + c(2.4, -1.6, .9, K) + p('M0,0 L8,1.6 L0,2.4Z', '#f28a1f') + p('M-2.6,3.6 Q0,5.4 2.6,3.6', '', K, .8), -1, 0, 1)],
    ['I give him my hat.', '나는 눈사람에게 내 모자를 주어요.', bg('snow') + snowman(1, 1, 3, 1.4, .95) + g(person(ME), -5.4, 3.6, .58) + limb('M-3.6,4.6 L-1.4,2.6')],
    ['Good night, snowman!', '잘 자요, 눈사람!', bg('night') + r(-10, 6, 20, 4, '#dfe8f5', 1.6) + moon(-6, -5.6, .34) + STAR(5.6, -7, .16) + STAR(0, -8, .14) + snowman(1, 1, 1.4, 1.4, .9)]
  ], [1, 2, 4, 5], [
    ['오늘은 어떤 날인가요?', [0], ['추운 날', '더운 날', '따뜻한 날', '비 오는 날']], ['우리는 무엇을 만들었나요?', [2], ['큰 눈사람', '작은 눈사람', '큰 케이크', '작은 집']],
    ['눈사람의 코는 무엇인가요?', [3], ['당근', '사과', '바나나', '돌']], ['나는 눈사람에게 무엇을 주었나요?', [4], ['모자', '장갑', '외투', '우산']]]);
  story('t4', '둥지 속의 알', 'The Egg in the Nest', [
    ['There is an egg in the nest.', '둥지 안에 알이 하나 있어요.', bg() + at('egg', 0, -1, .6) + p('M-8,1 Q0,4 8,1 Q7.4,8 0,8 Q-7.4,8 -8,1Z', '#9a6a3a') + p('M-6,4 L0,6 M6,4 L-1,7', '', '#5f3d1c', .8)],
    ['The hen sits on the egg.', '암탉이 알을 품어요.', bg() + at('hen', 0, -2, .8) + p('M-8,2.6 Q0,5 8,2.6 Q7.4,8.6 0,8.6 Q-7.4,8.6 -8,2.6Z', '#9a6a3a') + p('M-6,5 L0,7 M6,5 L-1,8', '', '#5f3d1c', .8)],
    ['The egg is warm.', '알이 따뜻해요.', bg() + at('egg', 0, 1.4, .72) + p('M-7,3 q-1.4,-2 0,-4 t0,-4 M7,3 q1.4,-2 0,-4 t0,-4', '', '#f28a1f', 1)],
    ['One day, the egg moves.', '어느 날, 알이 움직여요.', bg() + g(h.body('egg') + p('M-3,-3 L-1,-1 L1,-3 L3,-1', '', '#8a6a3a', .7), 0, 1.4, .74, 18) + p('M-7.6,-2 Q-8.6,1 -7.6,4 M7.6,-2 Q8.6,1 7.6,4', '', '#7fa6c4', 1)],
    ['A yellow chick comes out!', '노란 병아리가 나와요!', bg() + g(CHICK, 0, -1, .8) + p('M-5,2 L-3,.4 L-1.4,2.4 L0,.4 L1.4,2.4 L3,.4 L5,2 Q5,8.4 0,8.4 Q-5,8.4 -5,2Z', '#fff3dc', '#cfa86a', .7)],
    ['Hello, little chick!', '안녕, 작은 병아리야!', bg() + at('hen', -3.4, 0, .74) + g(CHICK, 5, 4, .46) + heart(3.6, -5, .6)]
  ], [0, 1, 3, 4], [
    ['알은 어디에 있나요?', [0], ['둥지 안', '상자 안', '침대 위', '나무 아래']], ['누가 알을 품었나요?', [1], ['암탉', '오리', '토끼', '고양이']],
    ['어느 날 알이 어떻게 되었나요?', [3], ['움직였어요', '사라졌어요', '차가워졌어요', '아주 커졌어요']], ['알에서 무엇이 나왔나요?', [4], ['노란 병아리', '하얀 병아리', '작은 물고기', '초록 벌레']]]);
  story('t5', '잠이 안 오는 토끼', 'Good Night, Rabbit', [
    ['Rabbit is in bed.', '토끼가 침대에 누워 있어요.', bg('dark') + rabbitBed(0)],
    ['But he cannot sleep.', '하지만 잠이 오지 않아요.', bg('dark') + rabbitBed(0) + zz(-1, -7.6) + no(5.6, -6, .55)],
    ['He looks at the moon.', '토끼가 달을 봐요.', bg('night') + moon(4.4, -4.4, .6) + at('rabbit', -4, 3.6, .55)],
    ['He counts the stars. One, two, three.', '별을 세요. 하나, 둘, 셋.', bg('night') + STAR(-5, -6, .26) + STAR(1, -7, .26) + STAR(6.4, -4.6, .26) + at('rabbit', -1, 3.6, .55)],
    ['Soon he closes his eyes.', '토끼는 곧 눈을 감아요.', bg('dark') + rabbitBed(1) + zz(1, -6) + zz(5, -8.6)],
    ['Good night, Rabbit!', '잘 자, 토끼야!', bg('night') + moon(0, -2.4, .8) + heart(-6.4, 3, .45) + heart(6.4, 3, .45) + STAR(-6.6, -6.6, .18) + STAR(6.8, -6.4, .18)]
  ], [0, 2, 3, 4], [
    ['토끼는 어디에 있나요?', [0], ['침대에', '의자에', '나무 아래에', '상자 안에']], ['토끼에게 무슨 일이 있나요?', [1], ['잠이 안 와요', '배가 고파요', '길을 잃었어요', '너무 추워요']],
    ['토끼는 무엇을 세었나요?', [3], ['별', '달', '당근', '양']], ['토끼는 마지막에 어떻게 했나요?', [4], ['눈을 감았어요', '문을 열었어요', '물을 마셨어요', '노래를 불렀어요']]]);
  story('t6', '농장에 간 미아', 'Mia at the Farm', [
    ['Mia goes to the farm by bus.', '미아는 버스를 타고 농장에 가요.', bg() + at('bus', 0, 2.6, .85) + p('M-9.4,3 H-8.4 M-9.6,5 H-8.6', '', '#7fa6c4', .8)],
    ['She sees a pig and a goat.', '미아는 돼지와 염소를 봐요.', bg() + at('pig', -.4, 3.6, .46) + GOAT(6, 2.4, .5) + kidHat(MIA, -6.4, 3.6, .5)],
    ['The goat eats her hat!', '염소가 미아의 모자를 먹어요!', bg() + GOAT(3.4, 1.4, .85) + g(RED, .6, 6, .34, -14) + g(person(MIAH), -5.6, 3.4, .55)],
    ['Mia is not angry. She laughs.', '미아는 화내지 않아요. 웃어요.', bg() + g(person(be(SHE, { shut: 1 })) + p('M-2,-2.2 Q0,1 2,-2.2Z', '#9c2f2f'), 0, 1.6, .84) + p('M-7,-5 L-8.4,-6.4 M7,-5 L8.4,-6.4 M-7.6,-2 H-9.4 M7.6,-2 H9.4', '', '#f2a33a', 1)],
    ['She gives the goat an apple.', '미아가 염소에게 사과를 주어요.', bg() + GOAT(5, 1.6, .7) + g(person(MIA), -5, 2.8, .6) + limb('M-3,4 L-.6,3') + at('apple', .4, 1.8, .26)],
    ['Now they are friends.', '이제 둘은 친구예요.', bg() + GOAT(4, 2, .72) + g(person(MIA), -4, 2.6, .66) + heart(0, -6, .75)]
  ], [0, 1, 2, 4], [
    ['미아는 무엇을 타고 농장에 갔나요?', [0], ['버스', '기차', '자전거', '배']], ['미아는 농장에서 무엇을 보았나요?', [1], ['돼지와 염소', '돼지와 암탉', '개와 염소', '고양이와 토끼']],
    ['염소는 무엇을 먹었나요?', [2], ['미아의 모자', '미아의 가방', '노란 바나나', '큰 케이크']], ['모자가 없어졌을 때 미아는 어떻게 했나요?', [2, 3], ['웃었어요', '울었어요', '화를 냈어요', '집에 갔어요']]]);

  return { ITEM: ITEM, MISSIONS: MISSIONS };
};
