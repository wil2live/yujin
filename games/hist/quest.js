/* 시간 탐험대(2026-12-25) — 이야기마다 다른 놀이 · 두 역사를 잇는 다리 · 박물관 유물. 틀(화면 넘기기 · 별 · 저장)은 story.js, 모양은 quest.css.
   window.HistQuest = { games, links, relics, flow, make }
   games[이야기 id] = { type:'detect'(역사 탐정) | 'route'(작전 지도), name, basic:{…}, deep:{…} }  — 없는 이야기는 예전처럼 문제 풀기.
     detect: { room · town 배경 그림 이름, clues:[{id,k 그림,name,say,x,y(%)}], rumors:[{who 그림, say, v:'yes'|'no'|'unk', ok:[맞는 단서 id], hint, exp}] }
     route : { box:[북,서,동], steps:[{at:[위도,경도], name, say, q, c:[[보기, 왜 아닌지, [위도,경도]?]…](첫째가 정답), to:[[위도,경도,이름?]…], exp}] }
     dig   : { mode:'soil'|'dark', name, intro, next, finds:[{k 그림, name, say, q, c:[[보기, 왜 아닌지]…](첫째가 정답), exp}] } — 덮개를 걷어 찾기
     craft : { name, goal 그림, goalName, steps:[{k, name, say, q, c:[[보기, 왜 아닌지, 그림?]…], exp}] } — 차례대로 만들기
     deliver: { name, intro, next, boxes:[{id, k, name, sub}], items:[{k, say, to, hint, exp}] } — 편지 배달(분류)
     detect 의 intro · roomArt · townArt(그림 파일이 없을 때), route 단계의 me(탈것) · nc(이름표 'l'|'r') 는 2026-12-30 더함. 셋째 묶음 내용은 quest2.js.
   links = [{ kr, world, type:'same'|'flow'|'like', … }] — 두 이야기를 다 배우면 '다리 놓기' 가 열림.
   연결 세 가지: 같은 때(시기만 비슷) · 이어짐(한 일이 다른 일에 영향을 주거나, 같은 큰 까닭에서 나옴) · 닮은꼴(비슷한 일을 서로 다르게).
   사실 확인(2026-12-25): 마르코의 길 = 아크레 → 호르무즈(배가 위험해 보여 땅길로) → 파미르 → 카슈가르 → 호탄 → 롭 → 둔황 → 상도(1275 무렵, 3년 반),
     돌아올 때 취안저우 → 수마트라(바람을 기다리며 다섯 달) → 호르무즈(위키백과 Marco Polo · Britannica 1911 · Museo Galileo). 떠난 해는 1291 · 1292 로 갈려서 적지 않음.
     개경–서경–의주–요양 역참 길 = 한국민족문화대백과 '참치'. 문익점 1363 · 정천익 · 홍원 = 같은 백과 '문익점' · '산청 목면시배 유지'. */
(function () {
  var A = window.HistArt, KIT = window.HistDeepKit;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* =================== 내용 =================== */
  var CL = {
    book: { id: 'book', k: 'scroll', name: '나라의 기록', say: '1398년에 나라에서 적은 기록이에요. 문익점이 목화씨를 <b>주머니</b>에 넣어 왔다고 적혀 있어요.', x: 13, y: 26 },
    one: { id: 'one', k: 'cotton', name: '한 그루 목화', say: '정천익과 나누어 심은 씨앗 가운데 <b>딱 한 그루</b>만 살아남았어요. 두 사람은 그 씨를 받아 정성껏 늘렸어요.', x: 82, y: 66 },
    wheel: { id: 'wheel', k: 'spinning', name: '물레', say: '정천익의 집에 머물던 원나라 스님 <b>홍원</b>이 씨를 빼고 실 뽑는 도구 만드는 법을 알려 주었어요.', x: 45, y: 62 },
    hemp: { id: 'hemp', k: 'jeogori', name: '삼베옷', say: '바람이 숭숭 통하는 옷이에요. 목화가 퍼지기 전 백성들은 겨울에도 주로 이런 옷을 입었어요.', x: 74, y: 22 },
    cloth: { id: 'cloth', k: 'magnify', name: '백제 옷감 조각', say: '부여의 <b>백제</b> 절터에서 나온 1,400여 년 전 옷감이에요. 살펴보니 목화로 짠 <b>무명</b>이었어요.', x: 15, y: 70 }
  };
  var RU = {
    brush: { who: 'person', say: '문익점은 목화씨를 붓두껍에 숨겨 왔대! 나라의 기록에 그렇게 적혀 있다던데?', v: 'no', ok: ['book'], hint: '나라의 기록에는 어디에 넣어 왔다고 적혀 있었나요?', exp: '나라의 기록에는 <b>주머니</b>에 넣어 왔다고 적혀 있어요. 붓두껍 이야기는 더 뒷날에 전해진 이야기예요.' },
    all: { who: 'girl', say: '문익점이 심은 씨앗은 하나도 빠짐없이 쑥쑥 자랐대!', v: 'no', ok: ['one'], hint: '살아남은 목화가 몇 그루였는지 떠올려 봐요.', exp: '딱 <b>한 그루</b>만 살아남았어요. 포기하지 않고 씨를 받아 늘린 덕분에 온 나라로 퍼졌지요.' },
    monk: { who: 'family', say: '솜에서 실을 뽑는 법은 원나라에서 온 스님이 알려 주었대!', v: 'yes', ok: ['wheel'], hint: '물레 만드는 법을 누가 알려 주었나요?', exp: '맞아요. 스님 <b>홍원</b>이 도구 만드는 법을 알려 주었어요. 씨앗과 <b>기술</b>이 함께 있어야 옷이 돼요.' },
    cold: { who: 'person', say: '목화가 퍼지기 전 백성들은 겨울에도 바람이 통하는 옷을 입었대!', v: 'yes', ok: ['hemp'], hint: '삼베옷은 어떤 옷이었나요?', exp: '맞아요. 비단과 털옷은 비싸서 백성들은 <b>삼베옷</b>으로 겨울을 견뎠어요.' },
    first: { who: 'girl', say: '우리 땅에서 무명옷을 입은 건 문익점 때가 맨 처음이래!', v: 'no', ok: ['cloth'], hint: '문익점보다 훨씬 오래된 옷감이 나온 곳이 있었지요?', exp: '문익점보다 700년 넘게 앞선 <b>백제</b> 때 무명 조각이 나왔어요. 문익점은 처음 가져온 사람보다 온 나라에 <b>퍼뜨린</b> 사람이라고 해야 알맞아요.' },
    alone: { who: 'person', say: '목화를 퍼뜨린 건 문익점 혼자서 다 해낸 일이래!', v: 'no', ok: ['one', 'wheel'], hint: '목화를 함께 기른 사람과, 실 뽑는 법을 알려 준 사람을 떠올려 봐요.', exp: '함께 기른 <b>정천익</b>, 기술을 알려 준 스님 <b>홍원</b>, 씨앗을 나누어 심은 이웃들이 있었어요.' },
    rain: { who: 'family', say: '문익점이 목화씨를 딴 날에는 비가 내렸대!', v: 'unk', ok: [], hint: '모은 단서 가운데 날씨가 적힌 것이 있나요?', exp: '날씨를 알려 주는 단서가 없어요. 증거가 없을 때 <b>아직 모른다</b>고 말하는 것도 훌륭한 역사학자의 자세예요!' }
  };
  var VENICE = [45.4, 12.3], ACRE = [32.9, 35.1], HORMUZ = [27.1, 56.5], BALKH = [36.75, 66.9], KASHGAR = [39.5, 76], DUNHUANG = [40.1, 94.7], SHANGDU = [42.4, 116.2], QUANZHOU = [24.9, 118.6], SUMATRA = [5.2, 97.2];
  var GO = [
    { at: VENICE, name: '베네치아', say: '1271년, 베네치아예요. 열일곱 살쯤 된 마르코와 함께 떠나요! 우리가 찾아갈 곳은 <b>쿠빌라이 칸</b>의 궁전이에요.', q: '먼저 어느 쪽으로 갈까요?',
      c: [['동쪽 바다를 건너 아크레로', '', ACRE], ['서쪽 먼바다로', '쿠빌라이 칸의 나라는 아시아에 있어요. 지도의 오른쪽, 동쪽을 봐요.', [36, -6.5]]],
      to: [[36, 20], ACRE.concat('아크레'), HORMUZ.concat('호르무즈')], exp: '배로 지중해를 건너 아크레에 내렸어요. 그리고 먼 땅길을 걸어 바닷가 도시 <b>호르무즈</b>까지 왔어요.' },
    { at: HORMUZ, name: '호르무즈', say: '호르무즈 항구예요. 여기서 배를 타면 중국까지 갈 수 있대요. 그런데 배가 약해서 먼바다에서 부서질 것 같아요.', q: '어떻게 할까요?',
      c: [['돌아가더라도 땅길로 간다', '', [36, 65]], ['약한 배로 먼바다를 건넌다', '먼바다에서 배가 부서지면 큰일이에요. 느려도 살아서 가는 길을 찾아봐요.', [19.5, 63]]],
      to: [[31.5, 58.5], BALKH.concat('발흐')], exp: '마르코 일행도 배가 위험하다고 보고 <b>땅길</b>을 골랐어요. 빠른 길보다 안전한 길을 고른 거예요.' },
    { at: BALKH, name: '발흐', say: '앞에 아주 높은 <b>파미르 고원</b>이 있어요. 춥고 숨이 차고, 오랫동안 마을도 없대요.', q: '무엇을 꼭 챙길까요?',
      c: [['따뜻한 옷과 먹을 것, 짐을 나를 동물', ''], ['바다를 건널 배와 노', '이번에는 산을 넘어요. 배는 무겁기만 할 거예요.'], ['금화만 가득', '마을이 없으면 금화가 있어도 먹을 것을 살 수 없어요.']],
      to: [[38, 73], KASHGAR.concat('카슈가르')], exp: '무사히 고원을 넘어 <b>카슈가르</b>에 닿았어요. 마르코는 그곳이 너무 높고 추워서 불도 잘 타지 않았다고 이야기했어요.' },
    { at: KASHGAR, name: '카슈가르', say: '이제 넓고 넓은 <b>사막</b>이에요. 낮에는 뜨겁고 밤에는 추워요. 가장 무서운 것은 물이 없는 거예요.', q: '지도에서 어느 길로 갈까요?',
      c: [['산기슭을 따라 샘이 있는 마을을 이어 간다', '', [37.1, 79.9]], ['사막 한가운데로 곧장 간다', '가장 짧아 보여도 물을 구할 곳이 없어요. 사람도 낙타도 버틸 수 없지요.', [40.4, 85]]],
      to: [[37.1, 79.9, '호탄'], [39.2, 88.3], DUNHUANG.concat('둔황')], exp: '사막에서 물이 솟는 곳을 <b>오아시스</b>라고 해요. 비단길이 구불구불한 까닭은 오아시스 마을을 이어 갔기 때문이에요.' },
    { at: DUNHUANG, name: '둔황', say: '여기는 몽골이 다스리는 넓은 땅이에요. 칸의 궁전까지 아직도 멀어요. 몽골은 길 곳곳에 <b>역참</b>을 두었어요.', q: '어떻게 가면 빠르고 안전할까요?',
      c: [['역참에서 쉬고 말을 갈아타며 간다', ''], ['말 한 마리로 쉬지 않고 달린다', '말도 지쳐요! 말을 갈아탈 수 있는 곳이 있었지요?'], ['길이 없는 곳으로만 숨어서 간다', '길을 벗어나면 물과 쉴 곳을 찾기 어려워요.']],
      to: [[38.5, 106], SHANGDU.concat('상도')], exp: '드디어 쿠빌라이 칸의 여름 궁전 <b>상도</b>예요! 떠난 지 3년 반쯤 지났어요. 넓은 땅이 한 길로 이어져 있어서 여기까지 올 수 있었어요.' }
  ];
  var BACK = [
    { at: QUANZHOU, name: '취안저우', say: '17년쯤 흘러 집에 돌아갈 때예요. 페르시아로 시집가는 <b>공주</b>를 모시고 가야 해요. 그런데 땅길에서는 몽골 나라들끼리 다투고 있어요.', q: '어느 길로 갈까요?',
      c: [['남쪽 항구에서 배를 타고 바닷길로', '', [15, 113]], ['다툼이 있는 땅길로', '공주와 많은 사람이 함께 가요. 싸움터를 지나는 것은 너무 위험해요.', [38.5, 104]]],
      to: [[15, 112], [2.2, 105], SUMATRA.concat('수마트라')], exp: '이번에는 튼튼한 큰 배 여러 척을 타고 <b>바닷길</b>로 떠났어요. 올 때와 갈 때의 길이 다른 까닭이에요.' },
    { at: SUMATRA, name: '수마트라', say: '수마트라섬이에요. 그런데 <b>바람</b>이 우리가 가려는 쪽과 반대로 불어요. 돛단배는 바람을 타야 나아가요.', q: '어떻게 할까요?',
      c: [['바람이 바뀔 때까지 섬에서 기다린다', ''], ['바람을 거슬러 곧장 나아간다', '돛단배가 센 바람을 거스르면 앞으로 가기 어렵고 위험해요.'], ['배를 버리고 걸어간다', '여기는 바다로 둘러싸인 섬이에요.']],
      to: [[6, 80], [16, 70], HORMUZ.concat('호르무즈'), [41, 39.7], [41, 29], VENICE.concat('베네치아')], exp: '철마다 방향이 바뀌는 <b>계절풍</b>을 다섯 달이나 기다렸어요. 그리고 1295년, 떠난 지 24년 만에 고향으로 돌아왔어요!' }
  ];
  var BOX = [58, -9, 128];

  var games = {
    munikjeom: { type: 'detect', name: '역사 탐정', icon: '🕵️', basic: { room: 'munikjeom-5', town: 'munikjeom-6', clues: [CL.book, CL.one, CL.wheel, CL.hemp], rumors: [RU.cold, RU.brush, RU.all, RU.monk] },
      deep: { room: 'munikjeom-5', town: 'munikjeom-6', clues: [CL.book, CL.one, CL.wheel, CL.hemp, CL.cloth], rumors: [RU.brush, RU.first, RU.rain, RU.alone, RU.monk] } },
    marcopolo: { type: 'route', name: '작전 지도', icon: '🧭', basic: { box: BOX, steps: GO }, deep: { box: BOX, steps: GO.concat(BACK) } }
  };
  var TYPES = { same: ['🕰️', '같은 때', '비슷한 때 따로 일어난 일'], flow: ['➡️', '이어짐', '영향을 주었거나 같은 큰 까닭에서 나온 일'], like: ['👯', '닮은꼴', '비슷한 일을 서로 다르게 한 것'] };
  var links = [
    { kr: 'munikjeom', world: 'marcopolo', type: 'flow', title: '몽골이 이은 길', ask: '그보다 앞서 <b>세계</b>에서는 무슨 일이 있었을까요? 문익점보다 먼저 원나라에 간 사람이 있어요!', askW: '우리나라에서도 원나라에 간 사람이 있었어요. 무엇을 가지고 돌아왔을까요?',
      years: [['마르코 폴로의 여행', '1271 ~ 1295년'], ['문익점이 원나라에 감', '1363년']],
      why: { same: '마르코가 집에 돌아온 뒤 문익점이 떠날 때까지 68년이나 지났어요. 같은 때는 아니에요.', like: '둘 다 먼 나라에서 새로운 것을 알아 왔으니 닮은 점도 있어요! 그런데 두 여행을 이어 주는 더 큰 까닭이 있어요. 두 사람이 간 나라를 떠올려 봐요.' }, soft: 'like',
      typeExp: '두 사람은 만난 적이 없어요. 하지만 <b>몽골 제국</b>이 넓은 땅을 이어 놓았기 때문에 두 여행이 모두 이루어졌어요.',
      planks: [['두 사람 모두 원나라에 갔어요'], ['몽골은 길 곳곳에 말을 갈아타는 역참을 두었어요'], ['역참 길은 고려의 개경까지 이어졌어요'],
        ['마르코 폴로가 문익점에게 목화씨를 주었어요', '마르코 폴로는 문익점이 떠나기 약 40년 전에 세상을 떠났어요. 만날 수 없었지요.'], ['두 사람은 같은 나라 사람이에요', '마르코는 베네치아, 문익점은 고려 사람이에요.']],
      parts: [
        ['먼저 세계에서는', ['마르코 폴로가 원나라에 다녀와 동쪽 이야기를 전했어요.'], ['콜럼버스가 원나라의 궁전에 닿았어요.', '콜럼버스는 약 200년 뒤의 사람이고, 중국에는 닿지 못했어요.']],
        ['그 뒤 우리나라에서는', ['문익점이 원나라에 갔다가 목화씨를 가져왔어요.'], ['문익점이 종이돈을 처음 만들었어요.', '문익점이 가져온 것은 하얀 솜이 달리는 식물의 씨앗이었어요.']],
        ['두 일은', ['몽골이 이은 길을 따라 사람과 물건이 오갔기 때문에 이어져요.'], ['두 사람이 친한 친구여서 이어져요.', '두 사람은 만난 적이 없어요. 앞에서 놓은 다리 판을 다시 봐요.']]
      ], badge: '몽골이 이은 길로 사람 · 물건 · 이야기가 오갔어요' }
  ];
  /* 박물관 유물: [그림, 이름] */
  var relics = {
    dangun: ['dagger', '비파 모양 청동검'], jumong: ['bow', '고구려 활'], gwanggaeto: ['stele', '광개토대왕릉비'], seondeok: ['cheomseong', '첨성대'], balhae: ['seokdeung', '발해 석등'], jangbogo: ['tradeship', '청해진 무역선'],
    seohui: ['scroll', '담판 이야기 두루마리'], munikjeom: ['cotton', '하얀 목화솜'], sejong: ['hangul', '훈민정음'], jangyeongsil: ['waterclock', '물시계 자격루'], yisunsin: ['turtleship', '거북선'], hwaseong: ['pulley', '화성의 거중기'], yugwansun: ['taegukgi', '만세의 태극기'],
    pyramid: ['pyramid', '피라미드'], tutankhamun: ['mask', '황금 가면'], terracotta: ['claysoldier', '흙 병사'], pompeii: ['bread', '폼페이의 빵'], wisdom: ['zero', '숫자 0'], mansamusa: ['gold', '말리의 황금'], marcopolo: ['money', '원나라 종이돈'],
    columbus: ['caravel', '바다를 건넌 범선'], davinci: ['wingplan', '하늘을 나는 기계 그림'], newton: ['prism', '빛을 나눈 프리즘'], wright: ['plane', '첫 비행기'], moon: ['rocket', '달에 간 로켓']
  };
  /* 시대마다 큰 흐름 한마디(1~9) */
  var flow = ['', '돌로 도구를 만들던 사람들이 농사를 짓고, 마을과 나라를 이루기 시작했어요.', '곳곳에 첫 나라가 서고, 청동과 철로 도구를 만들었어요.',
    '나라들이 힘을 겨루며 커졌어요. 우리 땅에서는 삼국이, 서쪽에서는 로마가 힘을 떨쳤어요.', '바닷길과 사막 길로 물건과 지식이 오갔어요. 신라 · 발해 · 당나라 · 이슬람 세계가 이어졌어요.',
    '고려가 세계와 물건을 주고받았고, 뒤에는 몽골 제국이 넓은 땅을 길로 이었어요.', '조선이 서고 한글이 태어났어요. 유럽에서는 새로운 생각과 먼바다 항해가 시작되었어요.',
    '백성의 살림을 돕는 새 학문과 과학이 자랐고, 기계가 세상을 바꾸기 시작했어요.', '힘센 나라들이 다른 나라를 빼앗던 때예요. 우리 겨레는 나라를 되찾으려고 애썼어요.', '전쟁의 아픔을 딛고 다시 일어났고, 사람이 우주까지 나아갔어요.'];

  /* =================== 놀이 =================== env = { body, pic(그림 이름, 없을 때 그림), top(오른쪽), guide(표정, 글), say, beep, buddy, later, shake, done(한 번에, 모두) } */
  function make(env) {
    var G = null, body = env.body;
    function $(s) { return body.querySelector(s); }
    function phase(t) { return '<div class="hx-phase p">' + t + '</div>'; }
    function focusGo() { var b = $('.hx-btn.go'); if (b) { b.focus(); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); } }
    function hint(t) { var h = $('#qzHint'); if (!h) return; h.innerHTML = '💡 ' + t; h.hidden = false; if (h.scrollIntoView) h.scrollIntoView({ block: 'nearest' }); }
    function right() { G.total++; if (!G.tries) G.first++; G.tries = 0; env.beep('ok'); env.buddy('right'); }
    /* 틀림: 처음이면 단서, 두 번째면 답을 보여 줌(true) */
    function wrong(el, t) { G.tries++; env.beep('no'); env.buddy('wrong'); env.shake(el); if (el) { el.disabled = true; el.classList.add('wrong'); } hint(t); return G.tries >= 2; }
    function giveUp() { G.total++; G.tries = 0; }
    function show(html, act, label) { var a = $('#qzAfter'); a.innerHTML = '<div class="hx-show"><div>' + html + '</div><button class="hx-btn go" type="button" data-q="' + act + '">' + (label || '다음 ▶') + '</button></div>'; focusGo(); }
    var TAIL = '<div class="hx-hint" id="qzHint" hidden></div><div id="qzAfter"></div>';

    /* ---------- 역사 탐정 ---------- */
    function detect(D) {
      G = { t: 'detect', D: D, first: 0, total: 0, tries: 0, seen: {}, i: 0 };
      body.innerHTML = env.top(phase('② 역사 탐정 · 단서 찾기')) + '<div class="hx-stagebox qz"><div class="qz-room"><div class="qz-bg pic">' + env.pic(D.room, D.roomArt || A.sc('room', [])) + '</div>' +
        D.clues.map(function (c) { return '<button class="qz-item" type="button" data-q="clue:' + c.id + '" style="left:' + c.x + '%;top:' + c.y + '%" aria-label="그림자 살펴보기">' + A.icon(c.k, 1.6) + '<span>' + c.name + '</span></button>'; }).join('') + '</div>' +
        '<div class="qz-side">' + env.guide('think', D.intro || '역사 탐정님, 마을에 <b>소문</b>이 돌고 있어요! 진짜인지 밝히려면 단서가 필요해요. 방 안의 <b>그림자</b>를 모두 눌러 봐요.') +
        '<div class="qz-count">🔍 찾은 단서 <b id="qzN">0</b> / ' + D.clues.length + '</div><div class="hx-hint" id="qzHint" hidden></div><div id="qzAfter"></div></div></div>';
    }
    function clue(id) {
      var c = G.D.clues.filter(function (x) { return x.id === id; })[0], el = $('[data-q="clue:' + id + '"]'), h = $('#qzHint'), n;
      G.seen[id] = 1; el.classList.add('on'); el.setAttribute('aria-label', c.name); env.beep('put');
      h.innerHTML = '<b>' + c.name + '</b> — ' + c.say; h.hidden = false; n = Object.keys(G.seen).length; $('#qzN').textContent = n;
      if (n === G.D.clues.length && !$('#qzAfter').innerHTML) $('#qzAfter').innerHTML = '<button class="hx-btn go" type="button" data-q="rumor">단서를 다 모았어요! 소문 밝히기 ▶</button>';
      if (h.scrollIntoView) h.scrollIntoView({ block: 'nearest' });
    }
    function notebook(on) {
      return '<div class="qz-note"><div class="qz-count">📒 내 단서 수첩' + (on ? ' — 증거를 하나 골라요' : '') + '</div><div class="qz-clues">' + G.D.clues.map(function (c) {
        return '<button class="qz-clue" type="button" data-q="proof:' + c.id + '"' + (on ? '' : ' disabled') + '>' + A.icon(c.k, 0.9) + '<b>' + c.name + '</b></button>'; }).join('') + '</div></div>';
    }
    function rumor() {
      var r = G.D.rumors[G.i]; G.tries = 0; G.step = 'v';
      var unk = G.D.rumors.some(function (x) { return x.v === 'unk'; });
      body.innerHTML = env.top(phase('② 역사 탐정 · 소문 ' + (G.i + 1) + ' / ' + G.D.rumors.length)) + '<div class="hx-stagebox qz judge"><div class="qz-case"><div class="qz-who hs-frame">' + env.pic(G.D.town, G.D.townArt || A.sc('town', [[r.who, 100, 60, 1.4]])) + '</div><div class="qz-rumor hx-qt" id="qzRumor">“' + r.say + '”</div>' +
        '<div class="qz-stamps" id="qzStamps"><button type="button" class="qz-stamp yes" data-q="v:yes">진짜</button><button type="button" class="qz-stamp no" data-q="v:no">헛소문</button>' + (unk ? '<button type="button" class="qz-stamp unk" data-q="v:unk">아직<br>몰라요</button>' : '') + '</div></div>' +
        '<div class="qz-side">' + env.guide('', '이 소문은 진짜일까요? 알맞은 <b>도장</b>을 찍어요!') + '<div id="qzNote">' + notebook(false) + '</div>' + TAIL + '</div></div>';
    }
    function stampIt(v) { $('#qzRumor').insertAdjacentHTML('beforeend', '<i class="qz-mark ' + v + '">' + { yes: '진짜', no: '헛소문', unk: '아직 몰라요' }[v] + '</i>'); $('#qzStamps').hidden = true; $('#qzHint').hidden = true; }
    function verdict(v, el) {
      var r = G.D.rumors[G.i]; if (G.step !== 'v') return;
      if (v !== r.v) { if (!wrong(el, r.hint)) return env.say('음, 단서를 다시 떠올려 봐요.', 'think'); giveUp(); } else right();
      stampIt(r.v);
      if (r.v === 'unk') { G.step = ''; env.say('그래요, 증거가 없네요!', 'happy'); return show(r.exp, 'nextr'); }
      G.step = 'p'; env.say('이제 <b>증거</b>를 보여 줘요! 어떤 단서로 알 수 있나요?', 'happy'); $('#qzNote').innerHTML = notebook(true);
    }
    function proof(id, el) {
      var r = G.D.rumors[G.i]; if (G.step !== 'p') return;
      if (r.ok.indexOf(id) < 0) { if (!wrong(el, r.hint)) return; giveUp(); el = $('[data-q="proof:' + r.ok[0] + '"]'); env.say('괜찮아요. 이 단서였어요!', ''); } else { right(); env.say('사건 해결! 훌륭한 증거예요!', 'happy'); }
      G.step = ''; el.classList.add('right'); $('#qzHint').hidden = true; show(r.exp, 'nextr', G.i === G.D.rumors.length - 1 ? '사건 모두 해결! ▶' : '다음 소문 ▶');
    }

    /* ---------- 작전 지도 ---------- */
    function xy(p) { var b = G.D.box, k = 260 / (b[2] - b[1]); return [(p[1] - b[1]) * k, (b[0] - p[0]) * k]; }
    function pct(p) { var q = xy(p); return 'left:' + (q[0] / 260 * 100).toFixed(2) + '%;top:' + (q[1] / 147 * 100).toFixed(2) + '%'; }
    function route(D) { G = { t: 'route', D: D, first: 0, total: 0, tries: 0, i: 0, path: [], names: [] }; body.innerHTML = env.top('<span id="qzPh"></span>') + '<div class="hx-stagebox qz route"><div class="qz-map"><div class="qz-bg">' + KIT.zoomMap(D.box, [], [], []) + '</div><svg class="qz-path" viewBox="0 0 260 147" aria-hidden="true"><path id="qzPath" d=""/></svg><div id="qzNames"></div><div id="qzSpots"></div><div class="qz-me" id="qzMe">' + A.icon('camel', 1) + '</div></div><div class="qz-side" id="qzSide"></div></div>'; step(); }
    function draw() {
      $('#qzPath').setAttribute('d', G.path.map(function (seg) { return seg.map(function (p, i) { var q = xy(p); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(''); }).join(''));
      $('#qzNames').innerHTML = G.names.map(function (n) { return '<span class="qz-nm' + (n[3] ? ' ' + n[3] : n[1] > 110 && G.D.box[2] - n[1] < 20 ? ' l' : n[2] === '호탄' ? ' r' : '') + '" style="' + pct(n) + '">' + n[2] + '</span>'; }).join('');
    }
    function name(p, t, c) { if (!G.names.some(function (n) { return n[2] === t; })) G.names.push([p[0], p[1], t, c || p[3]]); }
    function step() {
      var s = G.D.steps[G.i], sea = s.at === QUANZHOU || s.at === SUMATRA; G.tries = 0; G.busy = false;
      G.path.push([s.at]); name(s.at, s.name, s.nc); draw(); $('#qzMe').style.cssText = pct(s.at); $('#qzMe').innerHTML = A.icon(s.me || (G.i === 0 || sea ? 'boat' : 'camel'), 1);
      $('#qzPh').innerHTML = phase('② 작전 지도 ' + (G.i + 1) + ' / ' + G.D.steps.length);
      var ord = shuffle(s.c.map(function (_, i) { return i; })), NO = ['①', '②', '③'];
      $('#qzSpots').innerHTML = ord.map(function (k, i) { return s.c[k][2] ? '<button class="qz-spot" type="button" data-q="go:' + k + '" style="' + pct(s.c[k][2]) + '" aria-label="' + s.c[k][0] + '">' + (i + 1) + '</button>' : ''; }).join('');
      $('#qzSide').innerHTML = env.guide('', s.say) + '<div class="hx-qt qz-q">' + s.q + '</div><div class="hx-choices qz-ch">' + ord.map(function (k, i) { return '<button class="hx-ch" type="button" data-q="go:' + k + '">' + (s.c[k][2] ? '<em data-mute>' + (i + 1) + '</em> ' : '') + s.c[k][0] + '</button>'; }).join('') + '</div>' + TAIL;
    }
    function go(k) {
      var s = G.D.steps[G.i], el = $('.hx-ch[data-q="go:' + k + '"]'), sp = $('.qz-spot[data-q="go:' + k + '"]'); if (G.busy) return;
      if (k !== 0) { if (sp) sp.disabled = true; if (!wrong(el, s.c[k][1])) return; giveUp(); } else right();
      G.busy = true; $('.hx-ch[data-q="go:0"]').classList.add('right'); $('#qzSpots').innerHTML = '';
      if (k === 0) $('#qzHint').hidden = true;
      env.say(k === 0 ? '좋은 작전이에요! 출발!' : '괜찮아요. 이 길로 함께 가요!', 'happy');
      var j = 0; (function hop() {
        if (j >= s.to.length) return show(s.exp, 'nexts', G.i === G.D.steps.length - 1 ? '탐험 성공! ▶' : '계속 가기 ▶');
        var p = s.to[j++]; G.path[G.path.length - 1].push(p); if (p[2]) name(p, p[2]); $('#qzMe').style.cssText = pct(p); env.later(function () { draw(); env.beep('tick'); hop(); }, 620);
      })();
    }

    /* ---------- 고르기(발굴 · 공방이 같이 씀): 첫 보기가 정답, 두 번 틀리면 답을 보여 줌 ---------- */
    function choices(c, act) { return '<div class="hx-choices qz-ch">' + shuffle(c.map(function (_, i) { return i; })).map(function (k) { return '<button class="hx-ch' + (c[k][2] ? ' ic' : '') + '" type="button" data-q="' + act + ':' + k + '">' + (c[k][2] ? A.icon(c[k][2], 0.9) : '') + '<span>' + c[k][0] + '</span></button>'; }).join('') + '</div>'; }
    function choose(c, act, k, el) {
      if (G.busy) return false; if (k !== 0) { if (!wrong(el, c[k][1])) return false; giveUp(); } else right();
      G.busy = true; $('[data-q="' + act + ':0"]').classList.add('right'); if (k === 0) $('#qzHint').hidden = true;
      env.say(k === 0 ? pickOne(['맞았어요!', '훌륭해요!', '바로 그거예요!', '멋진 생각이에요!']) : '괜찮아요. 답은 이거였어요!', 'happy'); return true;
    }
    function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }

    /* ---------- 발굴: 덮개 여섯 조각을 걷어 찾아내고, 무엇을 알 수 있는지 생각하기. mode 'soil'(이끼 · 흙) | 'dark'(어둠 속 등잔) ---------- */
    function dig(D) { G = { t: 'dig', D: D, first: 0, total: 0, tries: 0, i: 0 }; find(); }
    function find() {
      var x = G.D.finds[G.i], h = ''; G.tries = 0; G.open = 0; G.busy = false;
      for (var i = 0; i < 6; i++) h += '<button class="qz-tile" type="button" data-q="tile:' + i + '" aria-label="' + (G.D.mode === 'dark' ? '등잔 비추기' : '살살 털기') + '">' + (G.D.mode === 'dark' ? '🔦' : '🖌️') + '</button>';
      body.innerHTML = env.top(phase('② ' + G.D.name + ' ' + (G.i + 1) + ' / ' + G.D.finds.length)) + '<div class="hx-stagebox qz"><div class="qz-dig ' + G.D.mode + '"><div class="qz-found">' + A.icon(x.k, 4) + '</div><div class="qz-tiles">' + h + '</div><b id="qzFn" hidden>' + x.name + '</b></div>' +
        '<div class="qz-side" id="qzSide">' + env.guide('think', G.i ? G.D.next : G.D.intro) + '</div></div>';
    }
    function tile(i, el) {
      if (el.classList.contains('off')) return; el.classList.add('off'); el.disabled = true; env.beep('tick'); if (++G.open < 4) return;
      var x = G.D.finds[G.i], l = body.querySelectorAll('.qz-tile'); for (var j = 0; j < l.length; j++) { l[j].classList.add('off'); l[j].disabled = true; }
      if (G.open > 4) return; env.beep('put'); $('#qzFn').hidden = false;
      $('#qzSide').innerHTML = env.guide('happy', '<b>' + x.name + '</b>! ' + x.say) + '<div class="hx-qt qz-q">' + x.q + '</div>' + choices(x.c, 'pick') + TAIL;
    }

    /* ---------- 발명 공방: 차례차례 알맞은 재료 · 방법을 골라 완성하기 ---------- */
    function craft(D) { G = { t: 'craft', D: D, first: 0, total: 0, tries: 0, i: 0 }; body.innerHTML = env.top('<span id="qzPh"></span>') + '<div class="hx-stagebox qz"><div class="qz-shop" id="qzShop"></div><div class="qz-side" id="qzSide"></div></div>'; work(); }
    function bench(done) {
      $('#qzShop').innerHTML = '<div class="qz-goal">' + A.icon(G.D.goal, 3) + '<b>' + G.D.goalName + '</b></div><div class="qz-slots">' + G.D.steps.map(function (s, i) { var ok = i < G.i + (done ? 1 : 0); return '<div class="qz-slot' + (ok ? ' on' : i === G.i ? ' now' : '') + (ok && i === G.i ? ' hot' : '') + '">' + (ok ? A.icon(s.k, 1.1) : '<i>' + (i + 1) + '</i>') + '<span>' + (ok ? s.name : '?') + '</span></div>'; }).join('') + '</div>';
    }
    function work() { var s = G.D.steps[G.i]; G.tries = 0; G.busy = false; bench(); $('#qzPh').innerHTML = phase('② ' + G.D.name + ' ' + (G.i + 1) + ' / ' + G.D.steps.length); $('#qzSide').innerHTML = env.guide('', s.say) + '<div class="hx-qt qz-q">' + s.q + '</div>' + choices(s.c, 'do') + TAIL; }

    /* ---------- 시간 배달부: 편지를 알맞은 우체통에 ---------- */
    function deliver(D) { G = { t: 'deliver', D: D, first: 0, total: 0, tries: 0, i: 0, got: {}, ord: shuffle(D.items) }; body.innerHTML = env.top('<span id="qzPh"></span>') + '<div class="hx-stagebox qz"><div class="qz-post"><div id="qzMail"></div><div class="qz-boxes" id="qzBoxes"></div></div><div class="qz-side" id="qzSide"></div></div>'; letter(); }
    function letter() {
      var m = G.ord[G.i]; G.tries = 0; G.busy = false; $('#qzPh').innerHTML = phase('② ' + G.D.name + ' ' + (G.i + 1) + ' / ' + G.ord.length);
      $('#qzMail').innerHTML = '<div class="qz-mail">' + A.icon(m.k, 1.4) + '<div class="hx-qt">' + m.say + '</div></div>'; boxes();
      $('#qzSide').innerHTML = env.guide('think', G.i ? G.D.next : G.D.intro) + TAIL;
    }
    function boxes() { $('#qzBoxes').innerHTML = G.D.boxes.map(function (b) { return '<button class="qz-box" type="button" data-q="box:' + b.id + '">' + A.icon(b.k, 1) + '<b>' + b.name + '</b><span>' + b.sub + '</span><em>' + (G.got[b.id] ? '✉️ ' + G.got[b.id] : '') + '</em></button>'; }).join(''); }
    function drop(id, el) {
      var m = G.ord[G.i]; if (G.busy) return; if (id !== m.to) { if (!wrong(el, m.hint)) return; giveUp(); } else { right(); $('#qzHint').hidden = true; }
      G.busy = true; G.got[m.to] = (G.got[m.to] || 0) + 1; $('.qz-mail').classList.add('sent'); boxes(); $('[data-q="box:' + m.to + '"]').classList.add('right');
      env.say(id === m.to ? '배달 완료!' : '괜찮아요. 여기로 가는 편지였어요!', 'happy'); show(m.exp, 'nextd', G.i === G.ord.length - 1 ? '배달 끝! ▶' : '다음 편지 ▶');
    }

    /* ---------- 다리 놓기 ---------- */
    function scene(L, n, lit) {
      var o = '<defs><linearGradient id="qzSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff0fa"/><stop offset="1" stop-color="#fdf3dc"/></linearGradient></defs><rect width="320" height="110" fill="url(#qzSky)"/><path d="M80 96q80-14 160 0v14H80z" fill="#9cc9e6"/>' +
        '<path d="M0 58h84l-8 52H0z" fill="#d9a46a"/><path d="M0 58h84l-2 9H0z" fill="#8fbf6a"/><path d="M320 58h-84l8 52h76z" fill="#8aa9c4"/><path d="M320 58h-84l2 9h82z" fill="#8fbf6a"/>' + A.at(22, 18, 1, A.I[relics[L.kr][0]]) + A.at(258, 18, 1, A.I[relics[L.world][0]]);
      for (var i = 0; i < 3; i++) o += i < n ? '<rect class="qz-plank" x="' + (84 + i * 51) + '" y="58" width="50" height="9" rx="2" fill="' + (lit ? '#ffd23f' : '#a8713c') + '" stroke="#7a4d22"/>' : '<rect x="' + (84 + i * 51) + '" y="58" width="50" height="9" rx="2" fill="none" stroke="#b08a5a" stroke-dasharray="4 3"/>';
      if (lit) o += '<path d="M84 58q76-46 152 0" fill="none" stroke="#ffd23f" stroke-width="4"/>' + A.at(148, 14, 0.6, A.I.star, 'beat');
      return '<div class="qz-bridge">' + A.svg(320, 110, o, 'map', 2) + '</div>';
    }
    function bridge(L) { G = { t: 'bridge', L: L, first: 0, total: 0, tries: 0, put: 0, part: 0, ordP: shuffle(L.planks.map(function (_, i) { return i; })), used: {} }; btype(); }
    function frame(ph, bubble, inner, n, lit) { body.innerHTML = env.top(phase('🌉 다리 놓기 · ' + ph)) + '<div class="hx-stagebox qz bridge">' + scene(G.L, n, lit) + env.guide('', bubble) + inner + TAIL + '</div>'; }
    function btype() {
      frame('어떤 사이일까?', '두 유물 사이에 <b>역사의 다리</b>를 놓아 봐요! 먼저 두 일이 어떤 사이인지 찾아요.', '<div class="qz-years">' + G.L.years.map(function (y) { return '<div><b>' + y[1] + '</b><span>' + y[0] + '</span></div>'; }).join('<i>▶</i>') + '</div><div class="qz-types">' +
        ['same', 'flow', 'like'].map(function (t) { return '<button type="button" class="qz-type" data-q="type:' + t + '"><b>' + TYPES[t][0] + ' ' + TYPES[t][1] + '</b><span>' + TYPES[t][2] + '</span></button>'; }).join('') + '</div>', 0);
    }
    function type(t, el) {
      if (G.part || G.typed) return; var L = G.L;
      if (t !== L.type) { if (t === L.soft) { el.disabled = true; env.beep('put'); return hint(L.why[t]); } if (!wrong(el, L.why[t])) return; giveUp(); } else right();
      G.typed = 1; $('[data-q="type:' + L.type + '"]').classList.add('right'); $('#qzHint').hidden = true; env.say('<b>' + TYPES[L.type][1] + '</b> 사이예요!', 'happy'); show(L.typeExp, 'planks', '다리 판 고르기 ▶');
    }
    function planks() {
      G.tries = 0;
      frame('다리 판 고르기', '두 일을 이어 주는 <b>사실 세 가지</b>를 골라 다리 판을 놓아요. 틀린 판은 부러져요!', '<div class="qz-planks">' + G.ordP.map(function (i) { return '<button type="button" class="hx-ch" data-q="plank:' + i + '">' + G.L.planks[i][0] + '</button>'; }).join('') + '</div>', 0);
    }
    function plank(i, el) {
      if (G.put >= 3 || G.used[i]) return; G.used[i] = 1;
      if (G.L.planks[i][1]) { env.beep('no'); env.shake(el); el.disabled = true; el.classList.add('wrong'); G.miss = 1; return hint('뚝! ' + G.L.planks[i][1]); }
      G.total++; if (!G.miss) G.first++; G.miss = 0; G.put++; env.beep('ok'); el.classList.add('right'); el.disabled = true; $('#qzHint').hidden = true;
      $('.qz-bridge').outerHTML = scene(G.L, G.put, false);
      if (G.put === 3) { env.say('튼튼한 다리가 놓였어요!', 'happy'); show('세 가지 사실이 두 역사를 이어 주었어요.', 'talk', '내 말로 설명하기 ▶'); }
    }
    function talk() {
      var P = G.L.parts, p = P[G.part]; G.tries = 0;
      frame('설명 완성하기', G.part ? '좋아요! 이어서 설명해 봐요.' : '이제 다리에 불을 밝혀요. 알맞은 말을 골라 <b>설명</b>을 완성해요!', '<div class="qz-talk">' + P.slice(0, G.part).map(function (x) { return '<p><b>' + x[0] + '</b> ' + x[1][0] + '</p>'; }).join('') + '<div class="hx-qt qz-q">' + p[0] + ' …</div></div><div class="qz-planks">' +
        shuffle([1, 2]).map(function (k) { return '<button type="button" class="hx-ch" data-q="part:' + k + '">' + p[k][0] + '</button>'; }).join('') + '</div>', 3);
    }
    function part(k, el) {
      if (G.lock) return; var p = G.L.parts[G.part];
      if (k !== 1) { wrong(el, p[2][1]); return; }
      right(); G.lock = 1; el.classList.add('right'); G.part++;
      env.later(function () { G.lock = 0; if (G.part < G.L.parts.length) return talk(); fin(); }, 750);
    }
    function fin() {
      frame('완성!', '다리에 불이 켜졌어요! 이제 <b>소리 내어</b> 읽어 보고, 가족에게도 설명해 줘요.', '<div class="qz-talk done hx-show">' + G.L.parts.map(function (x) { return '<p><b>' + x[0] + '</b> ' + x[1][0] + '</p>'; }).join('') + '</div><button class="hx-btn go" type="button" data-q="done">다 설명했어요! ▶</button>', 3, true);
      env.beep('fan'); focusGo();
    }

    function click(q, el) {
      if (!G) return; var a = q.split(':'), v = a[1], x;
      switch (a[0]) {
        case 'clue': return clue(v);
        case 'rumor': return rumor();
        case 'v': return verdict(v, el);
        case 'proof': return proof(v, el);
        case 'nextr': G.i++; return G.i < G.D.rumors.length ? rumor() : over();
        case 'go': return go(+v);
        case 'nexts': G.i++; return G.i < G.D.steps.length ? step() : over();
        case 'tile': return tile(+v, el);
        case 'pick': x = G.D.finds[G.i]; return choose(x.c, 'pick', +v, el) && show(x.exp, 'nextf', G.i === G.D.finds.length - 1 ? '모두 찾았어요! ▶' : '더 찾아보기 ▶');
        case 'nextf': G.i++; return G.i < G.D.finds.length ? find() : over();
        case 'do': x = G.D.steps[G.i]; if (choose(x.c, 'do', +v, el)) { bench(true); show(x.exp, 'nextm', G.i === G.D.steps.length - 1 ? '완성! ▶' : '다음 단계 ▶'); } return;
        case 'nextm': G.i++; return G.i < G.D.steps.length ? work() : over();
        case 'box': return drop(v, el);
        case 'nextd': G.i++; return G.i < G.ord.length ? letter() : over();
        case 'type': return type(v, el);
        case 'planks': return planks();
        case 'plank': return plank(+v, el);
        case 'talk': return talk();
        case 'part': return part(+v, el);
        case 'done': return over();
      }
    }
    function over() { var g = G; G = null; env.done(g.first, g.total); }
    return { play: function (id, level) { var g = games[id]; ({ detect: detect, route: route, dig: dig, craft: craft, deliver: deliver })[g.type](g[level]); }, bridge: bridge, click: click, stop: function () { G = null; } };
  }
  window.HistQuest = { games: games, links: links, relics: relics, flow: flow, types: TYPES, make: make };
})();
