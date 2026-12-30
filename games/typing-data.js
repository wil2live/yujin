/* 자판 연습 자료 — 단계(자리 → 낱말 → 짧은 글 → 긴 글) · 점수 셈 · 기록 모으기. 화면은 typing.js.
   단계 id(k1 · w1 · s1 · l1 …)는 기록의 열쇠라 바꾸거나 다른 단계에 다시 쓰지 말 것(순서는 바꿔도 됨).
   단계: t 이름 · k 종류(keys 글쇠 · syl 글자 · words 낱말 · sent 문장 · long 이어지는 글) · sp 빠르기 만점 타수(1분) · pass 통과 정확도 · old 예전(2026-12-30 전) 단계 번호 · num 숫자 줄 보이기
   기록(사람마다):
     typing_best {best: {'ko:k1': 묶은 수}}  단계마다 최고 점수
     typing_done {best: {'ko:k1': 1}}        깬 단계
     typing_hist {best: {'<시각36>:ko:k1': 묶은 수}}  최근 성적
     모두 'best' 안에 숫자만 넣음 → 두 기기 기록을 합칠 때(store.js mergeData) 큰 값 · 모음으로 합쳐져 잃지 않음.
     typing_rec 은 예전 기록 — 고치지 않고 읽을 때 새 단계로 옮겨 봄. */
window.TypingData = (function () {
  function w(s) { return s.split(' '); }
  var KO = [
    { id: 'seat', t: '자리 연습', st: [
      { id: 'k1', t: '검지 두 개로 시작', k: 'keys', set: 'ㄹㅓ', sp: 40 },
      { id: 'k2', t: '검지와 가운뎃손가락', k: 'keys', set: 'ㅇㄹㅓㅏ', sp: 50 },
      { id: 'k3', t: '기본 자리 · 왼손', k: 'keys', set: 'ㅁㄴㅇㄹ', sp: 60, old: 0 },
      { id: 'k4', t: '기본 자리 · 오른손', k: 'keys', set: 'ㅓㅏㅣ', sp: 60, old: 1 },
      { id: 'k5', t: '기본 줄 · 검지 늘이기', k: 'keys', set: 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', sp: 70, old: 2 },
      { id: 'k6', t: '기본 줄로 글자 만들기', k: 'syl', cho: 'ㅁㄴㅇㄹㅎ', jung: 'ㅗㅓㅏㅣ', sp: 80, old: 3 },
      { id: 'k7', t: '윗줄 · 검지', k: 'keys', set: 'ㄱㅅㅛㅕ', sp: 70 },
      { id: 'k8', t: '윗줄 · 왼손', k: 'keys', set: 'ㅂㅈㄷㄱㅅ', sp: 70, old: 4 },
      { id: 'k9', t: '윗줄 · 오른손', k: 'keys', set: 'ㅛㅕㅑㅐㅔ', sp: 70, old: 5 },
      { id: 'k10', t: '윗줄까지 글자 만들기', k: 'syl', cho: 'ㅁㄴㅇㄹㅎㅂㅈㄷㄱㅅ', jung: 'ㅗㅓㅏㅣㅛㅕㅑㅐㅔ', sp: 90, old: 6 },
      { id: 'k11', t: '아랫줄 · 왼손', k: 'keys', set: 'ㅋㅌㅊㅍ', sp: 70 },
      { id: 'k12', t: '아랫줄 · 두 손', k: 'keys', set: 'ㅋㅌㅊㅍㅠㅜㅡ', sp: 70, old: 7 },
      { id: 'k13', t: '모든 자리 섞기', k: 'keys', set: 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ', sp: 80 }
    ] },
    { id: 'word', t: '낱말 연습', st: [
      { id: 'w1', t: '한 글자 낱말', k: 'words', per: 4, sp: 90, list: w('나 너 소 배 코 귀 차 비 해 개 새 게 초 자 키 무 파 토 이 벼') },
      { id: 'w2', t: '받침 없는 낱말', k: 'words', per: 3, sp: 110, old: 8, list: w('나무 오리 하마 고기 바다 다리 우유 아기 사자 여우 기차 포도 바나나 모자 치마 구두 나비 거미 오이 두부 라디오 피아노 노래 개미 배 소리 머리 어머니 아버지 누나 이모 고모 자두 호두 가지 무지개 요리 비누 휴지 의자 과자 사과 돼지 고래 시소 그네 버스 우주') },
      { id: 'w3', t: '받침 있는 한 글자', k: 'words', per: 4, sp: 110, list: w('산 물 달 별 눈 손 발 집 문 꽃 밥 국 콩 책 공 방 말 곰 빵 돈 숲 강 몸 입') },
      { id: 'w4', t: '받침 있는 낱말', k: 'words', per: 3, sp: 130, old: 10, list: w('사람 학교 친구 강아지 고양이 선생님 연필 동생 햇빛 책상 우산 바람 하늘 구름 눈사람 자동차 할머니 할아버지 공책 필통 운동장 놀이터 도서관 병원 시장 꽃 닭 읽기 앉다 많이 넓다 없다 밖 있다 별 달 산 물 불 숲 빵 돈 문') },
      { id: 'w5', t: '된소리 · Shift', k: 'words', per: 3, sp: 120, old: 9, list: w('아빠 오빠 토끼 꼬리 뿌리 찌개 얘기 예쁘다 시계 까치 쓰기 따로 짜요 쏘다 꼬마 아저씨 쓰레기 빠르다 뽀뽀 찌다 떠나다 깨다 또 싸다') },
      { id: 'w6', t: '긴 낱말', k: 'words', per: 2, sp: 150, list: w('해바라기 고속도로 초등학교 텔레비전 냉장고 세탁기 비행기 지하철역 아이스크림 대한민국 가을하늘 된장찌개 김치볶음밥 소방자동차 크리스마스 고슴도치 미끄럼틀 할아버지 횡단보도 우체국') },
      { id: 'w7', t: '숫자와 낱말', k: 'words', per: 3, sp: 110, num: 1, list: w('1월 2층 3번 4개 5일 6시 7살 8명 9권 10원 12월 24시간 30분 50쪽 100점 365일 2026년 119 112 1000원') }
    ] },
    { id: 'sent', t: '짧은 글', st: [
      { id: 's1', t: '아주 짧은 문장', k: 'sent', sp: 130, list: ['나는 간다', '비가 온다', '물을 마셔요', '해가 떴어요', '꽃이 피었어요', '손을 씻어요', '밥을 먹어요', '노래를 불러요', '문을 닫아요', '새가 날아요'] },
      { id: 's2', t: '짧은 문장', k: 'sent', sp: 160, old: 11, list: ['나는 학교에 가요.', '오늘은 날씨가 맑아요.', '강아지가 멍멍 짖어요.', '엄마와 함께 책을 읽어요.', '우리 가족은 모두 웃어요.', '친구와 놀이터에서 놀아요.', '하늘에 구름이 떠 있어요.', '사과는 빨갛고 맛있어요.', '꽃밭에 나비가 날아요.', '아빠가 맛있는 요리를 해요.', '동생과 블록을 쌓아요.', '밤하늘에 별이 반짝여요.'] },
      { id: 's3', t: '속담', k: 'sent', sp: 180, old: 12, list: ['가는 말이 고와야 오는 말이 곱다.', '티끌 모아 태산.', '세 살 버릇 여든까지 간다.', '낮말은 새가 듣고 밤말은 쥐가 듣는다.', '천 리 길도 한 걸음부터.', '백지장도 맞들면 낫다.', '돌다리도 두들겨 보고 건너라.', '원숭이도 나무에서 떨어진다.', '소 잃고 외양간 고친다.', '고래 싸움에 새우 등 터진다.'] },
      { id: 's4', t: '묻고 답하는 문장', k: 'sent', sp: 190, num: 1, list: ['점심은 먹었니? 나는 아직 안 먹었어.', '여보세요, 할머니 댁이지요?', '이 꽃 이름이 뭐예요? 정말 예뻐요!', '조심해! 길이 미끄러워.', '우산 있어? 밖에 비가 와.', '생일 축하해! 선물이 마음에 들어?', '어디 가세요? 저는 시장에 가요.', '벌써 봄이네요, 산책하러 갈까요?'] },
      { id: 's5', t: '숫자가 있는 문장', k: 'sent', sp: 180, num: 1, list: ['버스는 7시 30분에 떠나요.', '사과 5개와 배 3개를 샀어요.', '우리 집은 12층이에요.', '1년은 365일이에요.', '한글날은 10월 9일이에요.', '도서관은 9시에 문을 열어요.', '책을 48쪽까지 읽었어요.', '줄넘기를 100번 넘었어요!'] }
    ] },
    { id: 'long', t: '긴 글', st: [
      { id: 'l1', t: '우리 집 강아지', k: 'long', sp: 200, list: ['우리 집에는 하얀 강아지가 살아요.', '이름은 구름이에요.', '내가 집에 오면 꼬리를 흔들며 달려와요.', '저녁에는 함께 공원을 한 바퀴 돌아요.', '구름이는 내 가장 좋은 친구예요.'] },
      { id: 'l2', t: '할머니의 김치', k: 'long', sp: 220, list: ['찬바람이 불면 온 가족이 할머니 댁에 모입니다.', '마당에는 소금에 절인 배추가 가득 쌓여 있습니다.', '할머니는 빨간 양념을 배춧잎 사이사이에 바르십니다.', '나는 옆에서 갓 버무린 김치를 한 입 얻어먹습니다.', '맵지만 자꾸만 손이 가는 맛입니다.', '김치 통을 들고 돌아오는 길은 언제나 든든합니다.'] },
      { id: 'l3', t: '흥부와 제비', k: 'long', sp: 230, list: ['옛날 어느 마을에 마음씨 착한 흥부가 살았습니다.', '어느 봄날, 흥부는 다리를 다친 제비를 보았습니다.', '흥부는 제비의 다리를 천으로 정성껏 감아 주었습니다.', '이듬해 봄, 제비가 박씨 하나를 물고 돌아왔습니다.', '씨를 심자 지붕 위에 커다란 박이 주렁주렁 열렸습니다.', '박을 타자 금은보화가 쏟아져 나왔습니다.', '흥부는 이웃과 나누며 오래오래 행복하게 살았습니다.'] },
      { id: 'l4', t: '한글 이야기', k: 'long', sp: 250, num: 1, list: ['한글은 세종대왕이 백성을 위해 만든 글자입니다.', '1443년에 만들고, 1446년에 세상에 널리 알렸습니다.', '처음 이름은 훈민정음이었고, 글자는 모두 28자였습니다.', '닿소리는 소리를 낼 때의 입과 혀의 모양을 본떴습니다.', '홀소리는 하늘과 땅, 그리고 사람을 본떠 만들었습니다.', '지금은 닿소리 14자와 홀소리 10자를 씁니다.', '적은 수의 글자로 수많은 소리를 적을 수 있는 글자입니다.'] }
    ] }
  ];
  var EN = [
    { id: 'seat', t: '자리 연습', st: [
      { id: 'k1', t: '검지 두 개로 시작', k: 'keys', set: 'fj', sp: 40 },
      { id: 'k2', t: '검지와 가운뎃손가락', k: 'keys', set: 'dfjk', sp: 50 },
      { id: 'k3', t: '기본 자리 · 왼손', k: 'keys', set: 'asdf', sp: 60, old: 0 },
      { id: 'k4', t: '기본 자리 · 오른손', k: 'keys', set: 'jkl;', sp: 60, old: 1 },
      { id: 'k5', t: '기본 줄 · 검지 늘이기', k: 'keys', set: 'asdfghjkl', sp: 70, old: 2 },
      { id: 'k6', t: '윗줄 · 왼손', k: 'keys', set: 'qwert', sp: 70, old: 3 },
      { id: 'k7', t: '윗줄 · 오른손', k: 'keys', set: 'yuiop', sp: 70, old: 4 },
      { id: 'k8', t: '아랫줄 · 왼손', k: 'keys', set: 'zxcvb', sp: 70, old: 5 },
      { id: 'k9', t: '아랫줄 · 오른손', k: 'keys', set: 'nm,.', sp: 70, old: 6 },
      { id: 'k10', t: '모든 자리 섞기', k: 'keys', set: 'abcdefghijklmnopqrstuvwxyz', sp: 80 }
    ] },
    { id: 'word', t: '낱말 연습', st: [
      { id: 'w1', t: '두 글자 낱말', k: 'words', per: 4, sp: 90, list: w('is it go up we my me he on in at to no so do us am by') },
      { id: 'w2', t: '짧은 낱말', k: 'words', per: 3, sp: 110, old: 7, list: w('cat dog sun hat red bus pig cup map bed egg fox box run sit big hot ten yes zoo ant bee owl jam van wet leg mud nap') },
      { id: 'w3', t: '긴 낱말', k: 'words', per: 3, sp: 130, old: 8, list: w('apple happy water house green school friend mother father sister brother yellow orange tiger rabbit flower window pencil family monkey garden purple banana rocket') },
      { id: 'w4', t: '대문자 · Shift', k: 'words', per: 3, sp: 110, old: 9, list: w('Ant Bee Cat Dog Egg Fish Goat Hen Ink Jam Kite Lion Moon Nest Owl Pig Queen Rose Star Tree Van Wolf Box Yak Zebra') },
      { id: 'w5', t: '요일과 달', k: 'words', per: 2, sp: 130, list: w('Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December') }
    ] },
    { id: 'sent', t: '짧은 글', st: [
      { id: 's1', t: '아주 짧은 문장', k: 'sent', sp: 130, list: ['I am here', 'we go up', 'he is my dad', 'it is hot', 'I can run', 'you are nice', 'see the moon', 'sit on it'] },
      { id: 's2', t: '짧은 문장', k: 'sent', sp: 150, old: 10, list: ['I like cats.', 'The sun is hot.', 'My dog can run.', 'I see a red bus.', 'We go to school.', 'The cat is on the bed.', 'I have a big apple.', 'Look at the blue sky.', 'She has a pink hat.', 'Let us play together.'] },
      { id: 's3', t: '조금 긴 문장', k: 'sent', sp: 170, old: 11, list: ['The little fox jumps over the log.', 'I read a book with my mom.', 'We eat lunch at twelve.', 'Birds sing in the green tree.', 'My brother likes to draw cars.', 'Please close the door.', 'I can count to ten.', 'The moon is bright at night.'] },
      { id: 's4', t: '묻고 답하는 문장', k: 'sent', sp: 180, num: 1, list: ['How are you? I am fine, thank you.', 'What is your name?', 'Look out! The floor is wet.', 'Where is my bag? It is on the desk.', 'Do you like milk? Yes, I do.', 'Happy birthday! This is for you.', 'Can you help me, please?'] }
    ] },
    { id: 'long', t: '긴 글', st: [
      { id: 'l1', t: 'My Family', k: 'long', sp: 190, list: ['There are four people in my family.', 'My dad cooks dinner on Sunday.', 'My mom grows roses in the garden.', 'My little brother loves toy trains.', 'We laugh a lot when we are together.'] },
      { id: 'l2', t: 'A Rainy Day', k: 'long', sp: 210, list: ['It rained all day, so we stayed at home.', 'I made a paper boat and gave it a name.', 'My sister put it in a big bowl of water.', 'The boat went round and round.', 'When the rain stopped, we saw a rainbow.', 'It was the best rainy day of the year.'] },
      { id: 'l3', t: 'The Hare and the Tortoise', k: 'long', sp: 230, list: ['One day a hare laughed at a slow tortoise.', 'The tortoise smiled and asked for a race.', 'The hare ran far ahead and felt very sleepy.', 'He lay down under a tree and took a nap.', 'The tortoise kept walking, step by step.', 'When the hare woke up, the race was over.', 'Slow and steady wins the race.'] }
    ] }
  ];
  var COURSE = { ko: KO, en: EN }, LIST = {}, BY = {};
  ['ko', 'en'].forEach(function (lang) {
    LIST[lang] = []; BY[lang] = {};
    COURSE[lang].forEach(function (c) { c.st.forEach(function (s) {
      s.c = c.id; s.pass = c.id === 'seat' || s.id === 'w1' ? 80 : 90; s.i = LIST[lang].length;
      LIST[lang].push(s); BY[lang][s.id] = s;
    }); });
  });
  /* 시작 위치 0 처음 · 1 조금 · 2 잘 → 거기까지는 처음부터 열림 */
  function startIdx(lang, lv) { return lv === 2 ? BY[lang].l1.i : lv === 1 ? BY[lang].w1.i : 0; }

  /* ---------- 점수 ---------- */
  function accOf(ok, bad) { return ok + bad ? (bad ? Math.min(99, Math.round(ok * 100 / (ok + bad))) : 100) : 100; }     /* 하나라도 틀리면 100 은 아님 */
  function scoreOf(st, acc, spd) { return Math.round(acc * 0.7 + 30 * Math.min(1, spd / st.sp)); }
  function gradeOf(s) { return s >= 95 ? ['👑', '타자왕'] : s >= 85 ? ['🏅', '아주 잘해요'] : s >= 70 ? ['😀', '잘해요'] : s >= 50 ? ['🌱', '쑥쑥 느는 중'] : ['🐣', '첫걸음']; }
  /* 점수 3자리 · 정확도 3자리 · 타수 4자리 · 날짜(1970부터 며칠째) 5자리를 한 수로 — 큰 수가 더 좋은 성적 */
  function pack(score, acc, spd, day) { return ((score * 1000 + acc) * 10000 + Math.min(9999, spd)) * 100000 + day; }
  function unpack(n) {
    n = Math.floor(Number(n)); if (!(n > 0 && n < 1.01e14)) return null;
    var o = { n: n, day: n % 1e5 }; n = Math.floor(n / 1e5); o.spd = n % 1e4; n = Math.floor(n / 1e4); o.acc = n % 1000; o.score = Math.floor(n / 1000);
    return o.score > 100 || o.acc > 100 ? null : o;
  }
  function today() { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function dayText(day) { if (!day) return '예전 기록'; var d = new Date(day * 864e5); return d.getUTCFullYear() + '. ' + (d.getUTCMonth() + 1) + '. ' + d.getUTCDate() + '.'; }

  /* ---------- 기록 모으기 ---------- */
  function num(x) { x = Number(x); return isFinite(x) && x > 0 ? Math.round(x) : 0; }
  /* docs = [{best, rec, game}] → {'ko:k1': 묶은 수} (예전 typing_rec 도 새 단계로) */
  function bests(docs) {
    var out = {};
    function put(k, n) { if (unpack(n) && n > (out[k] || 0)) out[k] = n; }
    docs.forEach(function (d) {
      var b = d && d.best, r = d && d.rec, k;
      if (b && typeof b === 'object') for (k in b) { var m = k.split(':'); if (BY.hasOwnProperty(m[0]) && BY[m[0]].hasOwnProperty(m[1])) put(k, b[k]); }
      ['ko', 'en'].forEach(function (lang) {
        var ob = r && r[lang] && r[lang].best; if (!ob) return;
        LIST[lang].forEach(function (s) {
          var o = s.old != null && ob[s.old]; if (!o) return;
          var a = Math.min(100, num(o.acc)), v = Math.min(9999, num(o.spd));
          put(lang + ':' + s.id, pack(scoreOf(s, a, v), a, v, 0));
        });
      });
    });
    return out;
  }
  function dones(done, rec) {
    var out = {}, k;
    for (k in (done || {})) out[k] = 1;
    ['ko', 'en'].forEach(function (lang) {
      var od = rec && rec[lang] && rec[lang].done || [];
      LIST[lang].forEach(function (s) { if (s.old != null && od.indexOf(s.old) >= 0) out[lang + ':' + s.id] = 1; });
    });
    return out;
  }
  /* 순위표. what = 'all'(그 자판 점수 합계) · 단계 id · 'jamo' · 'word'(글자 비). rows = [{id, name, avatar, me, docs}] */
  function ranking(rows, lang, what) {
    var out = [];
    rows.forEach(function (p) {
      var r = { id: p.id, name: p.name, avatar: p.avatar, me: !!p.me, score: 0, acc: 0, spd: 0, day: 0, n: 0 };
      if (what === 'jamo' || what === 'word') p.docs.forEach(function (d) { r.score = Math.max(r.score, num(d && d.game && d.game[lang + '_' + what])); });
      else {
        var b = bests(p.docs);
        LIST[lang].forEach(function (s) {
          if (what !== 'all' && s.id !== what) return;
          var u = unpack(b[lang + ':' + s.id]); if (!u) return;
          r.score += u.score; r.acc += u.acc; r.spd = Math.max(r.spd, u.spd); r.day = Math.max(r.day, u.day); r.n++;
        });
        if (r.n) r.acc = Math.round(r.acc / r.n);
      }
      if (r.score) out.push(r);
    });
    out.sort(function (a, b) { return b.score - a.score || b.acc - a.acc || b.spd - a.spd; });
    out.forEach(function (r, i) { var q = out[i - 1]; r.rank = q && q.score === r.score && q.acc === r.acc && q.spd === r.spd ? q.rank : i + 1; });
    return out;
  }
  return { COURSE: COURSE, LIST: LIST, BY: BY, startIdx: startIdx, accOf: accOf, scoreOf: scoreOf, gradeOf: gradeOf, pack: pack, unpack: unpack, today: today, dayText: dayText, bests: bests, dones: dones, ranking: ranking };
})();
