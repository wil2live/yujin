/* 논리공부 '하루 한 생각'(2026-12-30, 2027-01-01 개편 — 원리를 배우고 네 칸을 채워 단계가 오름).
   하루(10~15분) = 복습 1 → 원리 배우기 → 퍼즐 3 → 왜 그럴까(까닭) → 엉뚱한 질문(정답 없음) → 별.
   문제는 gen.js(1~3단계) · gen2.js(4~6단계 · 응용 · 진단 차례) · gen3.js(새 생각법 5가지), 배우기 글 · 까닭 문제는 learn.js · learn2.js, 새 생각법의 놀이는 play.js, 하루 순서 · 화면은 여기, 모양은 logic.css(lg-) + 과학의 sci.css(sx- : 읽어 주기 · 공부 친구가 이 이름을 보고 저절로 붙음).
   날짜에 묶지 않음: '며칠째'는 끝낸 날의 수 + 1 — 빠진 날이 있어도 다음 생각이 그대로 기다림.
   단계가 오르는 기준(네 칸을 모두): s 혼자 풀기 = 지금 단계 최근 5문제 중 4문제를 힌트 없이 · w 까닭 알기 = 까닭 문제를 한 번에 · a 응용하기 = 처음 보는 모양을 힌트 없이 · m 기억하기 = s 를 채우고 3일 뒤에도 힌트 없이.
   기록(모두 사람마다, {best:{}} 는 store.js 가 두 기기 기록을 큰 값으로 합침): logic_day {best:{날짜: 별}} · logic_lv {best:{생각법: 단계}} · logic_ok {best:{생각법+단계+칸: 채운 때}} · logic_last {best:{생각법: 마지막 며칠째}} · logic_les {best:{본 원리: 1}} · logic_seen {best:{문제 id: 1}}
     logic_run {생각법: {hard 막힘, k 단계 값, r 최근 5}} · logic_now = 하던 하루(나갔다 와도 이어 함).
   별: 끝까지 1 + 퍼즐 셋 가운데 둘을 스스로 1 + 퍼즐 3 을 스스로 1. (답을 본 문제만 '스스로'가 아님 — 힌트는 괜찮음) */
window.LogicRoom = (function () {
  var G = window.LogicGen, J = G.josa, M = G.METHODS, T = G.THEMES, L = window.LogicLearn;

  /* 여우 꾀돌이 — 눈 · 고개 움직임은 sci.css 의 .ow 것을 같이 씀 */
  function fox(mood) {
    var eye = mood === 'happy' ? '<path d="M33 43q5-6 10 0M57 43q5-6 10 0" fill="none" stroke="#33231a" stroke-width="3" stroke-linecap="round"/>' :
      '<circle cx="38" cy="41" r="4" fill="#33231a"/><circle cx="62" cy="41" r="4" fill="#33231a"/><circle cx="39.4" cy="39.6" r="1.3" fill="#fff"/><circle cx="63.4" cy="39.6" r="1.3" fill="#fff"/>';
    return '<svg class="ow lgf ' + (mood || '') + '" viewBox="0 0 100 100" aria-hidden="true"><path d="M70 88q26 2 24-24-1-10-8-14 2 14-8 20-8 4-12 10z" fill="#e8812e"/><path d="M94 64q-1-10-8-14 1 8-2 13z" fill="#fff4e2"/>' +
      '<path d="M30 96q-3-28 20-30 23 2 20 30z" fill="#e8812e"/><path d="M40 96q-1-20 10-22 11 2 10 22z" fill="#fff4e2"/>' +
      '<g class="ow-head"><path d="M18 8l22 14-17 17zM82 8L60 22l17 17z" fill="#e8812e"/><path d="M22 14l12 9-9 9zM78 14l-12 9 9 9z" fill="#5a3524"/><path d="M50 18q30 0 32 24-6 22-32 28Q24 64 18 42q2-24 32-24z" fill="#ef8f3a"/><path d="M18 42q10-2 18 8 6 7 14 7t14-7q8-10 18-8-6 22-32 28Q24 64 18 42z" fill="#fff4e2"/>' +
      '<g class="ow-eyes">' + eye + '</g><path d="M45 54h10l-5 6z" fill="#33231a"/><path d="M50 60v3m-6 0q3 3 6 0 3 3 6 0" fill="none" stroke="#33231a" stroke-width="1.8" stroke-linecap="round"/></g>' +
      '<path d="M32 70q18 10 36 0l2 7q-20 10-40 0z" fill="#2f6b8a"/><path d="M60 77l8 12-10-1z" fill="#2f6b8a"/></svg>';
  }

  /* 이야기: 무슨 일일까 */
  var STORY = {
    rule: function (t) { return '여기는 <b>' + t.name + '</b>! 똑같은 문이 줄지어 있는데 마지막 문만 잠겼어요. 문마다 그림과 수가 적혀 있네요. <b>규칙</b>을 알면 열릴 거예요!'; },
    clue: function (t) { return '<b>' + t.name + '</b>에서 친구들이 선물을 하나씩 골랐는데 이름표가 바람에 날아갔어요. 남은 것은 <b>단서</b> 쪽지뿐! 누구 것인지 찾아 줄까요?'; },
    truth: function (t) { return '큰일이에요! <b>' + t.name + '</b>에서 <b>' + t.lost + '</b> 하나가 사라졌어요. 친구들에게 물어보니 장난으로 거짓말을 하는 친구가 있대요!'; },
    plan: function (t) { return '<b>' + t.name + '</b>에 할 일이 잔뜩 쌓였어요. 아무렇게나 하면 뒤죽박죽! <b>무엇을 먼저 할까요?</b>'; },
    space: function (t) { return '<b>' + t.name + '</b>에 이상한 조각이 가득해요. 보이지 않는 곳까지 <b>머릿속으로</b> 볼 수 있으면 조각의 비밀이 풀려요.'; },
    strat: function (t) { return '이 꾀돌이가 <b>' + t.name + '</b> 가져가기 대장이에요! 아무도 나를 못 이겼죠. 그런데 이 놀이에는 <b>꼭 이기는 비밀</b>이 있어요.'; },
    check: function (t) { return '<b>' + t.name + '</b>에 소문이 돌아요. 그럴듯하지만 <b>정말일까요?</b> 오늘은 고개를 갸웃하는 날이에요.'; },
    split: function (t) { return '<b>' + t.name + '</b> 창고가 와르르 무너졌어요! 온갖 물건이 뒤섞였네요. <b>무엇을 보고 나누면</b> 금방 찾을 수 있을까요?'; },
    count: function (t) { return '<b>' + t.name + '</b>에서 고를 것이 너무 많아요. 모두 몇 가지일까요? <b>하나도 빠뜨리지 않고</b>, 두 번 세지도 않아야 해요!'; },
    bal: function (t) { return '<b>' + t.name + '</b>에 오래된 저울이 있어요. 상자 안은 안 보이지만, <b>양쪽이 똑같다</b>는 것만으로 안에 든 것을 알 수 있대요!'; },
    cond: function (t) { return '<b>' + t.name + '</b> 문 앞에 이상한 약속이 적혀 있어요. <b>"만약 ~라면…"</b> 약속을 잘 따져야 문이 열려요.'; },
    path: function (t) { return '<b>' + t.name + '</b>에 꼬마 로봇이 왔어요. 이 로봇은 <b>적힌 명령만, 차례대로만</b> 해요. 네가 명령을 적어 줄래요?'; }
  };

  /* 엉뚱한 질문: 정답 없음. [질문, 더 생각해 보기 둘] */
  var ODD = [
    ['그림자를 팔 수 있다면 누가 살까요?', '그림자가 꼭 필요한 사람은 누구일까?', '그림자를 팔고 나면 무엇이 불편할까?'],
    ['모든 사람이 똑같이 생겼다면 친구를 어떻게 알아볼까요?', '목소리도 똑같다면?', '좋은 점도 있을까?'],
    ['하루가 30시간이 되면 무엇이 달라질까요?', '늘어난 시간에 모두 무엇을 할까?', '해는 언제 뜰까?'],
    ['개미가 우리 집을 보면 무엇이라고 생각할까요?', '식탁은 무엇으로 보일까?', '사람은 무엇으로 보일까?'],
    ['거짓말을 하면 코가 파래진다면 세상은 더 좋아질까요?', '깜짝 파티는 어떻게 하지?', '마음을 다치지 않게 하는 말은?'],
    ['바퀴가 없는 세상이라면 물건을 어떻게 옮길까요?', '바퀴 대신 구르는 것은?', '학교에는 어떻게 갈까?'],
    ['색깔에 맛이 있다면 파란색은 무슨 맛일까요?', '왜 그 맛이라고 생각했어?', '무지개는 무슨 맛일까?'],
    ['동물이 하루만 말을 할 수 있다면 누구와 이야기할까요?', '무엇을 가장 먼저 물어볼까?', '동물은 사람에게 무엇을 물어볼까?'],
    ['돈이 없는 나라에서는 물건을 어떻게 나눌까요?', '모두가 갖고 싶어 하는 물건은?', '일은 누가 할까?'],
    ['비가 아래에서 위로 내린다면 우산은 어떤 모양일까요?', '신발은 어떻게 바뀔까?', '강물은 어디로 갈까?'],
    ['한 가지 발명품을 세상에서 없앤다면 무엇을 없앨까요?', '없애면 누가 곤란할까?', '그 대신 무엇을 쓸까?'],
    ['아이들만 사는 섬에 규칙을 딱 하나 만든다면?', '그 규칙을 안 지키면 어떻게 하지?', '모두에게 공평할까?'],
    ['기억을 하나만 영원히 간직한다면 무엇을 고를까요?', '왜 그 기억일까?', '잊어도 괜찮은 기억은?'],
    ['로봇이 숙제를 다 해 준다면 좋을까요?', '나에게 남는 것은 무엇일까?', '로봇에게 시켜도 좋은 일은?'],
    ['우리 동네를 하늘에서 보면 어떤 동물처럼 보일까요?', '머리는 어디일까?', '꼬리는 어디일까?'],
    ['세상에 문이 하나도 없다면 어떻게 될까요?', '비밀은 어떻게 지킬까?', '무엇이 편해질까?'],
    ['어제로 한 번만 갈 수 있다면 무엇을 바꿀까요?', '바꾸면 오늘은 어떻게 달라질까?', '안 바꾸는 것이 좋은 일은?'],
    ['나무가 걸어 다닌다면 어디로 갈까요?', '숲은 어떻게 될까?', '새 둥지는 어쩌지?'],
    ['모두가 이기는 달리기 시합을 만들 수 있을까요?', '그러면 재미있을까?', '이긴다는 것은 무엇일까?'],
    ['투명 인간이 되면 불편한 점은 무엇일까요?', '밥을 먹으면 어떻게 보일까?', '길을 건널 때는?'],
    ['지우개가 말을 한다면 무슨 말을 할까요?', '연필과는 사이가 좋을까?', '가장 기쁜 날은 언제일까?'],
    ['시계가 하나도 없는 날, 약속을 어떻게 지킬까요?', '무엇을 보고 때를 알까?', '늦은 친구는 정말 늦은 걸까?'],
    ['웃음을 병에 담을 수 있다면 누구에게 줄까요?', '어떤 웃음을 담을까?', '병을 열면 어떻게 될까?'],
    ['사람에게 꼬리가 있다면 어디에 쓸까요?', '옷은 어떻게 바뀔까?', '마음을 숨길 수 있을까?'],
    ['세상에서 가장 작은 용기는 어떤 것일까요?', '오늘 본 용기는?', '무섭지 않으면 용기가 아닐까?'],
    ['학교를 거꾸로 만든다면 무엇부터 바꿀까요?', '선생님은 누가 할까?', '종은 언제 칠까?'],
    ['달에 간판을 단다면 뭐라고 쓸까요?', '누가 읽을까?', '모든 나라 사람이 알아보려면?'],
    ['똑같은 배의 나무를 하나씩 모두 새것으로 바꾸면, 아직 같은 배일까요?', '언제부터 다른 배가 될까?', '나도 자라면서 바뀌는데 같은 나일까?']
  ];

  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function nowSec() { return Math.floor(Date.now() / 1000); }
  /* 진단 묶음: 처음 일곱 가지 · 새 다섯 가지 */
  var SETS = [M.slice(0, 7), M.slice(7)], SETN = ['첫째 묶음', '둘째 묶음'], KO = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱'];
  /* n 번째 날(1부터)의 배경과 엉뚱한 질문. 생각법은 pickM 이 고름 — m 은 2026-12 의 옛 차례(옛 기록을 이어받을 때만 씀) */
  function planOf(n) { var i = n - 1; return { m: M[i % 7], t: T[(i + Math.floor(i / 7)) % 7], odd: ODD[i % ODD.length] }; }

  /* 단계를 올리는 네 칸 */
  var QUAD = [['s', '혼자 풀기', '✏'], ['w', '까닭 알기', '💬'], ['a', '응용하기', '🧩'], ['m', '기억하기', '⏰']], KEEP = 259200;      /* 기억하기: 혼자 풀기를 채우고 3일(초) 뒤 */

  function mount(host, ctx) {
    var offs = [], timers = [], S = null, step = '', W = null, P = null;      /* S 지금 하는 하루/연습 · W 놀이 조각 · P 지금 문제의 상태 */
    host.innerHTML = '<div class="sx lg"><div class="sx-body" id="lgBody"></div></div>';
    var body = host.querySelector('#lgBody');
    function $(s) { return body.querySelector(s); }
    function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function best(k) { var r = ctx.load(k, null); return r && r.best ? r : { best: {} }; }
    function put(k, id, v) { var r = best(k); if ((r.best[id] || 0) < v) { r.best[id] = v; ctx.save(k, r); } }
    function byId(id) { return M.filter(function (x) { return x.id === id; })[0]; }
    /* 단계 값: 진단을 한 뒤에는 '진단한 때(초) × 100 + 단계' → 두 기기 기록을 큰 값으로 합쳐도 나중 진단이 이기고, 더 쉽게도 남음. 100 보다 작으면 옛 값 그대로 단계 */
    function lvRaw(id) { return best('logic_lv').best[id] || 1; }
    /* 도구 차례: 0 기초(1~3) · 1 중급(4~6) · 2 고급(7~10) */
    function tier(lv) { return lv > 6 ? 2 : lv > 3 ? 1 : 0; }
    function lvOf(id) { return Math.max(1, Math.min(G.MAX, lvRaw(id) % 100)); }
    /* 최근 기록: r 은 지금 단계에서만(k 가 다르면 비움) */
    function runOf(id) { var r = (ctx.load('logic_run', null) || {})[id] || {}; return { hard: !!r.hard, k: lvRaw(id), r: r.k === lvRaw(id) && r.r ? r.r : [] }; }
    function runSet(id, r) { var all = ctx.load('logic_run', null) || {}; all[id] = r; ctx.save('logic_run', all); }
    /* 네 칸: 채운 때(초). 지금 단계 값(진단한 때)보다 앞선 것은 안 셈 → 재진단으로 내려가면 다시 채움 */
    function okAt(id, lv, k) { var v = best('logic_ok').best[id + lv + k] || 0; return v && v >= Math.floor(lvRaw(id) / 100) ? v : 0; }
    function filled(id) { var lv = lvOf(id); return QUAD.filter(function (q) { return okAt(id, lv, q[0]); }).length; }
    function memDue(id) { var lv = lvOf(id), s = okAt(id, lv, 's'); return s && !okAt(id, lv, 'm') && nowSec() - s >= KEEP ? s : 0; }
    /* 오늘을 뺀 끝낸 날 수 + 1 */
    function dayNo() { var b = best('logic_day').best, t = dayKey(); return Object.keys(b).filter(function (k) { return k !== t; }).length + 1; }
    function doneToday() { return best('logic_day').best[dayKey()] || 0; }
    /* 생각법마다 마지막으로 한 날(며칠째). 0 이면 아직 안 배움 */
    function lastOf(id) { return best('logic_last').best[id] || 0; }
    function learned(id) { return lastOf(id) > 0; }
    (function () {                              /* 옛 기록(2026-12, 하루에 하나씩 차례로)에서 한 번만 이어받음 */
      var n = dayNo() - 1 + (doneToday() ? 1 : 0), i; if (!n || Object.keys(best('logic_last').best).length) return;
      for (i = Math.max(1, n - 6); i <= n; i++) put('logic_last', planOf(i).m.id, i);
    })();
    /* n 번째 날의 생각법: 안 배운 것을 차례로 먼저(새 다섯 가지는 하루 걸러 하나씩 — 사이에 배운 것을 채움) → 그다음은 오래 안 한 것 + 부족한 것(최근 이틀 것은 쉼) */
    function pickM(n) {
      var fresh = M.filter(function (m) { return !learned(m.id); })[0]; if (fresh && (SETS[0].indexOf(fresh) >= 0 || !SETS[1].some(function (m) { return lastOf(m.id) === n - 1; }))) return fresh;
      var top = Math.max.apply(null, M.map(function (m) { return lvOf(m.id); })), bestM = null, bs = -1;
      M.forEach(function (m) {
        var last = lastOf(m.id), s = n - last + 2 * (top - lvOf(m.id)) + (runOf(m.id).hard ? 3 : 0) + (4 - filled(m.id)) * .5;
        if (last && last < n - 2 && s > bs) { bs = s; bestM = m; }
      });
      return bestM || fresh || M[(n - 1) % M.length];
    }

    function guide(mood, h, small) { return '<div class="sx-guide' + (small ? ' small' : '') + '">' + fox(mood) + '<div class="sx-bubble sx-in" id="sxSay">' + h + '</div></div>'; }
    function say(h, mood) {
      var s = $('#sxSay'); if (s) { s.innerHTML = h; s.classList.remove('sx-in'); void s.offsetWidth; s.classList.add('sx-in'); }
      var o = body.querySelector('.sx-guide .ow'); if (o && mood != null) o.outerHTML = fox(mood);
    }
    function screen(cls, h) { clear(); W = null; body.className = 'sx-body ' + cls; body.innerHTML = h; body.scrollTop = 0; }
    function top(l, t, ph) { return '<div class="sx-top"><div class="sx-where"><b>' + l + '</b><span>' + t + '</span></div><div class="sx-phase ' + ph[0] + '">' + ph[1] + '</div><button class="sx-x" type="button" data-act="home">나가기</button></div>'; }
    function head(ph) { return top(S.practice ? '연습' : S.day + '일째', S.t.e + ' ' + S.t.name + ' · ' + S.m.name, ph); }
    function bar(m, v) { var h = ''; for (var i = 1; i <= G.MAX; i++) h += '<u style="' + (i <= v ? 'background:' + m.col : '') + '"></u>'; return '<span class="lg-dbar">' + h + '</span>'; }
    function can(id, lv) { return '나는 이제 <b>' + L.LV[id][lv - 1][1] + ' 수 있어요</b>'; }
    /* 네 칸 그림. help: 무엇을 하면 채워지는지도 */
    function quad(id, help, neu, was) {
      var lv = was || lvOf(id), run = runOf(id).r, good = run.filter(Boolean).length, sAt = okAt(id, lv, 's');
      return '<div class="lg-quad' + (help ? ' help' : '') + '">' + QUAD.map(function (q) {
        var v = okAt(id, lv, q[0]), left = Math.ceil((sAt + KEEP - nowSec()) / 86400);
        var t = v ? '채웠어요!' : q[0] === 's' ? '힌트 없이 다섯 문제 가운데 네 문제 (지금 ' + good + ')' : q[0] === 'w' ? '"왜 그럴까?"를 한 번에 맞히기' : q[0] === 'a' ? '처음 보는 모양을 힌트 없이 풀기' :
          !sAt ? '혼자 풀기를 채우고 사흘 뒤에' : left > 0 ? left + '일 뒤에 다시 만나요' : '이제 다시 풀어 볼 때예요';
        return '<div class="' + (v ? 'on' : '') + (neu && neu.indexOf(id + lv + q[0]) >= 0 ? ' neu' : '') + '"><i>' + (v ? '✔' : q[2]) + '</i><b>' + q[1] + '</b>' + (help ? '<span>' + t + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    }

    /* ---------- 첫 화면 ---------- */
    function live(now, n) { return now && now.v === 2 && now.key === dayKey() && now.day === n; }
    function home() {
      S = null; P = null; D = null; step = 'home';
      var done = doneToday(), n = dayNo(), now = ctx.load('logic_now', null), go = live(now, n) && !done, p = planOf(n), m = go ? byId(now.m) : pickM(n), nx = planOf(n + 1), nm = done ? pickM(n + 1) : null;
      var total = Object.keys(best('logic_day').best).length, dg = best('logic_diag').best, res = ctx.load('logic_dres', null) || {}, got = 0;
      var cards = [0, 1, 2].map(function (k) {
        return M.map(function (m) {
          var t = L.TOOLS[m.id][k], ok = learned(m.id) && tier(lvOf(m.id)) >= k; if (ok) got++;
          return '<button type="button" class="lg-tool' + (ok ? ' got' : '') + '" data-m="' + m.id + '" style="border-color:' + (ok ? m.col : '') + '"' + (ok ? '' : ' disabled') + '><i>' + (ok ? t.e : '?') + '</i><b>' + (ok ? t.name : '아직 비밀') + '</b><span>' + (ok ? m.name : k && learned(m.id) ? m.name + (k > 1 ? ' 7' : ' 4') + '단계부터' : '곧 만나요') + '</span>' + (ok && !k ? '<em>' + lvOf(m.id) + '단계 · 네 칸 중 ' + filled(m.id) + '칸</em>' : '') + '</button>';
        }).join('');
      });
      var old = dg.done && (res.v !== 2 ? '단계가 10단계까지 늘었어요. 다시 진단하면 더 잘 맞는 문제를 고를 수 있어요.' : !setAt(1) ? '<b>새 생각법 다섯 가지</b>가 생겼어요! 수준 진단을 이어서 하면 딱 맞는 단계에서 시작해요.' : M.some(function (m, i) { return res.lv && res.lv[m.id] === 6 && lvOf(m.id) === 6 && !(res.mx || [])[SETS[0].indexOf(m) < 0 ? 1 : 0]; }) ? '<b>7단계부터 10단계까지</b> 새로 생겼어요! 다시 진단하면 더 높은 단계에서 시작할 수도 있어요.' : nowSec() - Math.min(setAt(0), setAt(1)) > 28 * 86400 ? '진단한 지 네 주가 지났어요. 얼마나 자랐는지 다시 볼까요?' : '');
      screen('at-lab', '<div class="sx-head">' + fox('happy') + '<h1>꾀돌이와 <em>하루 한 생각</em></h1><span class="lb-sp"></span><span class="lg-total">모은 생각 ' + total + '일</span>' + (dg.done ? '<button class="sx-snd" type="button" data-act="dsee">📋 수준 확인</button>' : '') + '<button class="sx-snd" type="button" data-act="diag">🧭 수준 ' + (dg.done ? '재진단' : '진단') + (dNow() ? ' 이어서' : '') + '</button><button class="sx-snd" type="button" data-act="sound">' + (ctx.fxOn() ? '🔔 효과음 켬' : '🔕 효과음 끔') + '</button></div>' +
        '<div class="lb-home"><div class="lg-today" style="border-color:' + p.t.col + '"><div class="lg-tcol" style="background:' + p.t.col + '"><i>' + p.t.e + '</i></div><div class="lg-tt">' +
        (done ? '<small>' + n + '일째 끝!</small><b>' + '★★★'.slice(0, done) + '<u>' + '★★★'.slice(done) + '</u> 오늘의 생각을 모았어요</b><p>다음에는 <strong>' + nx.t.name + '</strong>에서 <strong>' + nm.name + '</strong>! 더 하고 싶으면 아래 도구를 골라요.</p>'
          : '<small>' + n + '일째 생각</small><b>' + p.t.name + ' · ' + m.name + '</b><p>오늘의 원리: <strong>' + L.LV[m.id][lvOf(m.id) - 1][0] + '</strong></p><button class="sx-btn go" type="button" data-act="today">' + (go ? '이어서 하기 ▶' : '오늘의 생각 시작 ▶') + '</button>') +
        '</div></div>' + (old ? '<p class="lg-again">🧭 ' + old + '</p>' : '') + '<section class="lb-shelf"><h2>생각 도구 상자 <small>' + got + ' / ' + M.length * 3 + '</small></h2><h3 class="lg-h3">기초 도구</h3><div class="lg-tools">' + cards[0] + '</div><h3 class="lg-h3">중급 도구 <small>4단계가 되면 열려요</small></h3><div class="lg-tools">' + cards[1] + '</div><h3 class="lg-h3">고급 도구 <small>7단계가 되면 열려요</small></h3><div class="lg-tools">' + cards[2] + '</div></section></div>');
    }

    /* ---------- 생각법 하나 자세히: 네 칸 · 할 수 있는 것 · 원리 다시 보기 ---------- */
    function detail(id) {
      step = 'detail'; S = null; P = null; var m = byId(id), lv = lvOf(id), full = lv === G.MAX && filled(id) === 4, list = '', i;
      for (i = 1; i <= G.MAX; i++) list += '<li class="' + (i < lv || full ? 'in' : i === lv ? 'on' : '') + '"><em>' + i + '단계</em><span>' + (i < lv || full ? can(id, i) : i === lv ? '지금 배우는 원리: <b>' + L.LV[id][i - 1][0] + '</b>' : L.LV[id][i - 1][0]) + '</span></li>';
      screen('at-stage', top(m.name, m.e + ' ' + L.TOOLS[id][tier(lv)].name, ['c', lv + '단계']) + '<div class="sx-stagebox concept">' +
        '<p class="lg-dnote">' + (full ? '지금 있는 열 단계를 모두 채웠어요. 대단해요!' : '네 칸을 모두 채우면 ' + (lv < G.MAX ? lv + 1 + '단계로 올라가요.' : '마지막 단계 완성이에요!')) + '</p>' + quad(id, true) + '<ol class="lg-can">' + list + '</ol>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="relearn" data-id="' + id + '">원리 다시 보기</button><button class="sx-btn go" type="button" data-act="more" data-id="' + id + '">퍼즐 더 하기 ▶</button></div></div>');
    }

    /* ---------- 수준 진단하기: 처음 열 때 권하고, 첫 화면 단추로 다시 ----------
       기록 logic_diag {best:{done: 마친 때, later: 1}} · logic_dnow 하던 진단(7일 안이면 이어서) · logic_dres {v:2, at, ats, mx:[묶음마다 몇 단계까지 잰 진단인지, 없으면 6], lv, first:{at, lv}}. 맞고 틀림 · 점수는 보여 주지 않음
       생각법마다 3단계 문제부터, 맞으면 위로 · 틀리면 아래로 2~5문제(gen2.js dNext, 10단계까지) → 첫째 묶음 14~35문제 · 둘째 묶음 10~25문제. 묶음마다 따로 하고 따로 저장 */
    /* 묶음마다 언제 진단했는지(초). 안 했으면 0. 2027-01-01 ① 의 기록은 첫째 묶음만 */
    function setAt(g) { var r = ctx.load('logic_dres', null) || {}; return r.v !== 2 ? 0 : r.ats ? r.ats[g] || 0 : g ? 0 : r.at; }
    function dSet() { return SETS[D.g || 0]; }
    var D = null;                                                /* {v 3(10단계까지 재는 차례), g 묶음, at, mi 그 묶음의 몇째 생각법, n 푼 수, path:{생각법: 'OX'}, p} · 끝나면 {res, sh 더 쉽게 -1 ~ 더 어렵게 +1} */
    function dNow() { var d = ctx.load('logic_dnow', null); return d && d.v === 3 && d.mi < SETS[d.g || 0].length && nowSec() - d.at < 7 * 86400 ? d : null; }
    function dHead(t, l) { return top(l || '수준 진단', l ? '📋 지금 잘하는 것과 더 채울 것' : '🧭 나에게 맞는 단계 찾기', ['c', t]); }
    /* 수준 확인 = 생각 지도 */
    function dSee() {
      step = 'dsee'; D = null; P = null; var t = best('logic_diag').best.done, res = ctx.load('logic_dres', null) || {}, was = (res.first || res).lv;
      var l = M.map(function (m) { var v = lvOf(m.id), f = filled(m.id); return { m: m, v: v, f: f, s: v + f / 5 - (runOf(m.id).hard ? .5 : 0) }; }), up = l.slice().sort(function (a, b) { return b.s - a.s; }), hi = up[0], lo = up[up.length - 1];
      var nx = pickM(dayNo() + (doneToday() ? 1 : 0)), nl = lvOf(nx.id), miss = QUAD.filter(function (q) { return !okAt(nx.id, nl, q[0]); })[0];
      function names(x) { return l.filter(function (y) { return y.v === x.v && Math.abs(y.s - x.s) < .01; }).slice(0, 3).map(function (y) { return y.m.name; }).join(' · '); }
      var flat = hi.s - lo.s < .01;
      screen('at-stage', dHead('생각 지도', '수준 확인') + '<div class="sx-stagebox result">' +
        '<div class="lg-map3"><div><small>👍 잘하는 것</small><b>' + (flat ? '모두 고르게 자라고 있어요' : names(hi)) + '</b></div><div><small>🌱 더 채울 것</small><b>' + (flat ? '하나씩 차근차근' : names(lo)) + '</b></div><div><small>🎯 다음 목표</small><b>' + nx.name + ' ' + nl + '단계' + (miss ? ' · ' + miss[1] : '') + '</b></div></div>' +
        '<div class="lg-dlist map">' + l.map(function (x) { var w = was && was[x.m.id]; return '<p><i>' + x.m.e + '</i><b>' + x.m.name + (w ? ' <small>처음 진단 ' + w + '단계</small>' : '') + '</b>' + bar(x.m, x.v) + '<span class="lg-four" title="네 칸">' + QUAD.map(function (q) { return '<s class="' + (okAt(x.m.id, x.v, q[0]) ? 'on' : '') + '"></s>'; }).join('') + '</span><em>' + x.v + '단계</em></p>'; }).join('') + '</div>' +
        '<p class="lg-dnote">긴 막대는 지금 단계, 동그라미 넷은 혼자 풀기 · 까닭 알기 · 응용하기 · 기억하기예요. 넷을 모두 채우면 한 단계 올라가요.<br>어림: 1~3단계는 초등 3~4학년, 4~6단계는 5~6학년, 7~8단계는 중학생, 9~10단계는 고등학교에 들어갈 때쯤 · ' + window.PG_LEVEL.day(t * 1000) + '에 진단했어요.</p>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="diag">🧭 수준 재진단</button><button class="sx-btn go" type="button" data-act="home">돌아가기 ▶</button></div></div>');
    }
    function dHello() {
      step = 'dhello'; D = null; P = null; var go = dNow(), again = best('logic_diag').best.done, a0 = setAt(0), a1 = setAt(1), g = go ? go.g || 0 : a0 && (!a1 || a1 < a0) ? 1 : 0, L = SETS[g], both = !go && a0 && a1;
      screen('at-stage', dHead('준비') + '<div class="sx-stagebox concept">' + guide('happy', g && !a1 ? '이번에는 <b>새 생각법 다섯 가지</b>예요! 몇 문제만 같이 풀어 볼까요?' : '안녕! 나는 꾀돌이예요. 너에게 <b>딱 맞는 퍼즐</b>을 고르고 싶어요. 몇 문제만 같이 풀어 볼까요?') +
        '<p class="lg-dnote"><b>' + SETN[g] + '</b>: ' + L.map(function (m) { return m.name; }).join(' · ') + '<br>생각법 ' + KO[L.length] + ' 가지를 두 문제에서 다섯 문제씩 · 10~20분쯤 · 점수는 없어요.<br>잘 풀면 점점 어려운 문제가 나와요. 모르면 [잘 모르겠어요]를 눌러도 돼요. 쉬었다가 이어서 해도 돼요.' + (again ? '<br>끝까지 하기 전에는 지난 결과가 그대로 남아요.' : '') + '</p>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="' + (again ? 'home' : 'dlater') + '">' + (again ? '그만두기' : '나중에 할래요') + '</button>' + (both ? '<button class="sx-btn" type="button" data-act="dgo" data-g="' + (1 - g) + '">' + SETN[1 - g] + ' 하기</button>' : '') + '<button class="sx-btn go" type="button" data-act="dgo" data-g="' + g + '">' + (go ? '이어서 하기 ▶' : both ? SETN[g] + ' 시작 ▶' : '시작! ▶') + '</button></div></div>');
    }
    function dAsk() {
      step = 'diag'; P = null; var Z = dSet(), id = Z[D.mi].id, lv = G.dNext(D.path[id] || ''), R = G.rng(Date.now() + id + D.n);
      if (!D.p) { D.p = G.probe(id, lv, T[D.n % 7], R, best('logic_seen').best); if (D.p.id) put('logic_seen', D.p.id, 1); }
      ctx.save('logic_dnow', D);
      var dots = ''; for (var i = 0; i < Z.length; i++) dots += '<i class="' + (i < D.mi ? 'in' : i === D.mi ? 'on' : '') + '"></i>';
      screen('at-stage', dHead(D.mi + 1 + ' / ' + Z.length) + '<div class="sx-stagebox quiz"><div class="sx-qcol">' + guide(D.n % 2 ? 'think' : '', ['편하게 생각해 봐요!', '이 문제는 어때요?'][D.n % 2], true) + qBox(D.p) +
        '</div><div class="sx-acol"><div class="lg-ddots">' + dots + '</div><div id="lgPlay" class="lg-play"></div><button class="sx-btn lg-dunno" type="button" data-act="dunno">잘 모르겠어요</button></div></div>');
      WIDGET.choice($('#lgPlay'), D.p, api);
    }
    function dReply(ok, b) {
      if (step !== 'diag') return; step = 'dwait';                /* 맞아도 틀려도 같은 소리 · 같은 색 */
      b.classList.add('lg-sel'); ctx.fx('put');
      var id = dSet()[D.mi].id; D.path[id] = (D.path[id] || '') + (ok ? 'O' : 'X'); D.n++; D.p = null; if (typeof G.dNext(D.path[id]) !== 'number') D.mi++;
      ctx.save('logic_dnow', D);
      later(function () { if (D.mi >= dSet().length) dEnd(); else dAsk(); }, 450);
    }
    function dEnd() {
      var r = { lv: {}, hard: {} }, g = D.g || 0; dSet().forEach(function (m) { var e = G.dNext(D.path[m.id]); r.lv[m.id] = e.lv; r.hard[m.id] = !!e.hard; });
      D = { res: r, sh: 0, g: g }; if (ctx.log) ctx.log('논리공부 · 수준 진단하기를 마쳤어요', 0, 'study');
      dShow();
    }
    function dLv(id) { return Math.max(1, Math.min(G.MAX, D.res.lv[id] + D.sh)); }
    function dShow() {
      step = 'dend'; var Z = dSet(), hi = Z.slice().sort(function (a, b) { return D.res.lv[b.id] - D.res.lv[a.id]; })[0], redo = setAt(D.g || 0), flat = Z.every(function (m) { return D.res.lv[m.id] === D.res.lv[hi.id]; }), old = ctx.load('logic_dres', null) || {}, was = redo && (old.first || old).lv;
      function ok(s) { return Z.some(function (m) { var v = D.res.lv[m.id] + s; return v >= 1 && v <= G.MAX && v !== dLv(m.id); }); }
      screen('at-stage', dHead('끝!') + '<div class="sx-stagebox result">' + guide('happy', D.sh < 0 ? '좋아요, 조금 더 쉽게 시작해요!' : D.sh > 0 ? '좋아요, 조금 더 어렵게 시작해요!' : flat ? '고마워요! 이 단계부터 차근차근 시작하면 딱 좋겠어요.' : '고마워요! <b>' + hi.name + '</b> 퍼즐은 더 깊은 것부터 풀어도 좋겠어요.') +
        '<div class="lg-dlist">' + Z.map(function (m) { var v = dLv(m.id), w = was && was[m.id]; return '<p><i>' + m.e + '</i><b>' + m.name + (w ? ' <small>처음 진단 ' + w + '단계</small>' : '') + '</b>' + bar(m, v) + '<em>' + v + '단계</em></p>'; }).join('') + '</div>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="deasy"' + (D.sh > -1 && ok(D.sh - 1) ? '' : ' disabled') + '>더 쉽게</button><button class="sx-btn go" type="button" data-act="dok">' + (D.sh ? '이대로 시작 ▶' : '추천대로 시작 ▶') + '</button><button class="sx-btn" type="button" data-act="dhard"' + (D.sh < 1 && ok(D.sh + 1) ? '' : ' disabled') + '>더 어렵게</button></div>' +
        (redo ? '<button class="sx-btn lg-dunno" type="button" data-act="dkeep">지금 단계 그대로 둘래요</button>' : '') + '<p class="lg-dnote">추천일 뿐이에요. 풀면서 단계가 오르고, 언제든 다시 진단할 수 있어요.' + (!setAt(1) && !D.g ? '<br>새 생각법 다섯 가지는 다음에 따로 이어서 진단해요.' : '') + '</p></div>');
    }
    function dSave(keep) {
      var t = nowSec(), now = ctx.load('logic_now', null), old = ctx.load('logic_dres', null), lv = {}, Z = dSet(), ats = [setAt(0), setAt(1)], first, one; ats[D.g || 0] = t;
      if (old && old.v === 2 && old.lv) Object.keys(old.lv).forEach(function (k) { lv[k] = old.lv[k]; });      /* 다른 묶음의 지난 결과는 그대로 */
      Z.forEach(function (m) { lv[m.id] = dLv(m.id); });
      one = old && old.lv ? old.first || { at: old.at, lv: old.lv } : { at: t, lv: {} }; first = { at: one.at, lv: {} };
      Z.forEach(function (m) { first.lv[m.id] = lv[m.id]; }); Object.keys(one.lv).forEach(function (k) { first.lv[k] = one.lv[k]; });      /* 처음 진단한 단계는 생각법마다 맨 처음 것을 남김 */
      if (!keep) {
        Z.forEach(function (m) { if (lv[m.id] !== lvOf(m.id)) put('logic_lv', m.id, t * 100 + lv[m.id]); });      /* 단계가 같으면 채워 둔 네 칸을 그대로 둠 */
        Z.forEach(function (m) { var r = runOf(m.id); r.hard = D.res.hard[m.id] && D.sh < 1; runSet(m.id, r); });
        if (now && !now.i) ctx.save('logic_now', null);           /* 아직 안 푼 오늘 문제는 새 단계로 다시 만듦 */
      }
      ctx.save('logic_dres', { v: 2, at: t, ats: ats, mx: [0, 1].map(function (i) { return i === (D.g || 0) ? G.MAX : ((old || {}).mx || [])[i] || 0; }), lv: lv, first: first });
      ctx.save('logic_dnow', null); put('logic_diag', 'done', t); D = null; home();
    }

    /* ---------- 하루 만들기: [복습, 퍼즐 1, 퍼즐 2, 퍼즐 3, 왜 그럴까] ---------- */
    function build(m, t, seed, n) {
      var R = G.rng(seed), id = m.id, lv = lvOf(id), run = runOf(id), fresh = lv > 1 && !run.r.length && !filled(id), had = {}, out = [];
      function add(kind, mid, l) {
        var seen = best('logic_seen').best, p, k, c = 0;
        do { p = kind === 'why' ? L.why(mid, l, R, seen) : G[kind](mid, l, mid === id ? t : G.pick(R, T), R, seen); k = JSON.stringify([p.sub, p.q, p.vis, p.start, p.piles, p.clues, p.c, p.raw, p.pool, p.wall, p.s]); } while (had[k] && c++ < 20);
        had[k] = 1; p.m = mid; p.lv = l; p.ap = kind === 'apply' ? 1 : 0; out.push(p); if (p.id) put('logic_seen', p.id, 1);
      }
      if (n) {                                  /* 복습: '기억하기' 때가 된 것 가운데 가장 오래된 것, 없으면 배운 것의 한 단계 쉬운 문제 */
        var ol = M.filter(function (x) { return x.id !== id && learned(x.id); }), due = ol.filter(function (x) { return memDue(x.id); }).sort(function (a, b) { return memDue(a.id) - memDue(b.id); })[0], rv = due || (ol.length ? G.pick(R, ol) : m);
        add('make', rv.id, due ? lvOf(rv.id) : Math.max(1, lvOf(rv.id) - 1));
      } else out.push(null);
      add('make', id, fresh || run.hard ? Math.max(1, lv - 1) : lv);
      add('make', id, lv);
      if (!okAt(id, lv, 'a') && !run.hard) add('apply', id, lv); else add('make', id, run.hard ? lv : Math.min(G.MAX, lv + 1));
      add('why', id, lv);
      return out;
    }
    function today() {
      var n = dayNo(), p = planOf(n), now = ctx.load('logic_now', null), m;
      if (doneToday()) return home();
      if (!live(now, n)) { m = pickM(n); now = { v: 2, key: dayKey(), day: n, m: m.id, i: 0, list: build(m, p.t, 'd' + n + ctx.me + dayKey(), n), res: [], neu: [] }; ctx.save('logic_now', now); }
      S = { day: n, m: byId(now.m), t: p.t, odd: p.odd, now: now }; go();
    }
    function practice(id, again) {
      var t = T[Math.floor(Math.random() * 7)], m = byId(id);
      S = { practice: true, m: m, t: t, now: { i: 1, told: !again, list: build(m, t, Date.now() + id, 0), res: [null], neu: [] } };
      if (again) return lesson(true); go();
    }
    /* i: 0 복습 · 1~3 퍼즐 · 4 왜 그럴까 · 5 엉뚱한 질문. 원리 배우기는 1 앞에 */
    function go() {
      var i = S.now.i;
      if (i === 1 && !S.now.told) return lesson(false);
      if (i <= 4) return question();
      return S.practice ? result() : odd();
    }

    /* ---------- 원리 배우기: 이야기 → 만져 보기 세 걸음(새 도구거나 막혔을 때) → 생각 도구 → 꾀돌이와 같이 풀기(새 단계거나 막혔을 때) ---------- */
    function lesson(all) {
      var id = S.m.id, lv = lvOf(id), k = tier(lv), les = best('logic_les').best, hard = runOf(id).hard; S.tool = L.TOOLS[id][k]; S.li = 0;
      S.les = (all ? [] : ['story']).concat(all || hard || !les['t' + id + k] ? [0, 1, 2] : [], ['tool'], all || hard || !les['g' + id + lv] ? ['model'] : []); S.lk = ['t' + id + k, 'g' + id + lv];
      lshow();
    }
    function lshow() {
      var x = S.les[S.li], end = S.li === S.les.length - 1;
      var nav = '<div class="sx-cnav"><span class="sx-dots">' + S.les.map(function (_, i) { return '<i class="' + (i === S.li ? 'on' : '') + '"></i>'; }).join('') + '</span><button class="sx-btn go" type="button" data-act="tell">' + (end ? '해 볼래요! ▶' : '다음 ▶') + '</button></div>';
      if (x === 'story' || x === 'tool') {
        step = 'story'; var tl = x === 'tool';
        return screen('at-stage', head(['c', tl ? '생각 도구' : '무슨 일일까?']) + '<div class="sx-stagebox concept">' + guide(tl ? 'think' : '', tl ? '오늘의 생각 도구는 <b>' + S.tool.name + '</b>! ' + S.tool.how : STORY[S.m.id](S.t)) +
          '<div class="lg-pic" style="background:' + (tl ? S.m.col : S.t.col) + '">' + (tl ? '<i class="one">' + S.tool.e + '</i><b>' + S.tool.name + '</b>' : S.t.items.map(function (y) { return '<i>' + y[1] + '</i>'; }).join('')) + '</div>' +
          (tl ? '<p class="lg-next">오늘의 원리: <b>' + L.LV[S.m.id][lvOf(S.m.id) - 1][0] + '</b></p>' : '') + nav + '</div>');
      }
      if (x === 'model') {
        step = 'model'; var id = S.m.id; if (!S.mp) S.mp = G.make(id, lvOf(id), S.t, G.rng('g' + Date.now()), best('logic_seen').best); S.mh = 0;
        screen('at-stage', head(['e', '같이 풀기']) + '<div class="sx-stagebox quiz' + (S.mp.kind !== 'choice' ? ' lg-w' : '') + '"><div class="sx-qcol">' + guide('think', '이번에는 내가 생각하는 것을 들려줄게요. 같이 풀어 봐요!', true) + qBox(S.mp) + '</div><div class="sx-acol"><div id="lgPlay" class="lg-play done"></div><div class="sx-afterq" id="sxAfter"><button class="sx-btn go" type="button" data-act="think">첫 번째 생각 보기 ▶</button></div></div></div>');
        W = WIDGET[S.mp.kind]($('#lgPlay'), S.mp, api); return;
      }
      step = 'touch'; var q = S.tool.touch[x];
      screen('at-stage', head(['c', '만져 보기 ' + (x + 1) + ' / 3']) + '<div class="sx-stagebox quiz"><div class="sx-qcol">' + guide('', x ? '좋아요, 한 걸음 더!' : '퍼즐을 풀기 전에 원리부터 만져 봐요.', true) + qBox(q) +
        '</div><div class="sx-acol"><div id="lgPlay" class="lg-play"><div class="sx-choices wide' + (q.c[0].length < 4 ? ' lg-mid' : '') + '">' + q.c.map(function (c, i) { return btn(i, c, 'sx-ch'); }).join('') + '</div></div><div class="sx-afterq" id="sxAfter"></div></div></div>');
    }
    function touch(z) {
      var q = S.tool.touch[S.les[S.li]], b = $('#lgPlay [data-z="' + z + '"]'), ok = z === q.a;
      b.classList.add(ok ? 'right' : 'wrong'); ctx.fx(ok ? 'ok' : 'tick');
      if (!ok) { b.disabled = true; return say(q.no, 'think'); }
      step = 'touched'; $('#lgPlay').classList.add('done'); $('#sxQ').classList.add('right'); say('맞아요!', 'happy');
      after(q.ok, 'tell');
    }
    function think() {
      var p = S.mp;
      if (S.mh < 3) { var d = document.createElement('div'); d.className = 'sx-hint'; d.innerHTML = '🦊 ' + p.hints[S.mh++]; $('#lgHints').appendChild(d); ctx.fx('put'); $('#sxAfter .sx-btn').innerHTML = S.mh < 3 ? '다음 생각 보기 ▶' : '이렇게 풀려요 ▶'; try { d.scrollIntoView({ block: 'nearest' }); } catch (e) {} return; }
      if (W.reveal) W.reveal(); ctx.fx('ok'); say('어때요, 생각이 이어지는 게 보였나요?', 'happy'); after(p.exp, 'tell', '이제 혼자 해 볼래요 ▶');
    }
    function after(exp, act, t) {
      $('#sxAfter').innerHTML = '<div class="sx-show"><div class="sx-exp">' + exp + '</div><button class="sx-btn go" type="button" data-act="' + act + '">' + (t || '다음 ▶') + '</button></div>';
      var b = $('#sxAfter .sx-btn'); b.focus(); try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
    function tell() {
      if (++S.li < S.les.length) return lshow();
      S.lk.forEach(function (k) { put('logic_les', k, 1); }); S.now.told = true; if (!S.practice) ctx.save('logic_now', S.now); go();
    }

    /* ---------- 문제 한 판 ---------- */
    function qBox(p) {
      return '<div class="sx-q" id="sxQ"><div class="sx-qt">' + p.q + '</div>' + (p.vis ? '<div class="lg-vis">' + p.vis + '</div>' : '') +
        (p.clues ? '<ul class="lg-clues">' + p.clues.map(function (c) { return '<li class="sx-qt">' + c + '</li>'; }).join('') + '</ul>' : '') + (p.note ? '<div class="lg-note">' + p.note + '</div>' : '') + '<div id="lgHints"></div></div>';
    }
    function question() {
      step = 'quiz'; var i = S.now.i, p = S.now.list[i], wide = p.kind !== 'choice', old = i === 0 && p.m !== S.m.id;
      var ph = [['c', old ? '다시 만나기 · ' + byId(p.m).name : '몸풀기'], ['e', '퍼즐 1'], ['p', '퍼즐 2'], ['t', '퍼즐 3 · ' + (p.ap ? '처음 보는 모양' : '도전')], ['c', '왜 그럴까?']][i];
      var g = [old ? '전에 배운 생각, 아직 기억나요?' : '가볍게 하나 풀어 볼까요?', '생각 도구를 꺼내 봐요!', '좋아요, 이번에는 스스로!', p.ap ? '모양은 처음 보지만, 오늘 배운 원리로 풀려요!' : '도전! 천천히 해도 돼요.', '답보다 <b>까닭</b>이 더 궁금해요. 왜 그럴까요?'][i];
      screen('at-stage', head(ph) + '<div class="sx-stagebox quiz' + (wide ? ' lg-w' : '') + '"><div class="sx-qcol">' + guide(i > 2 ? 'think' : '', g, true) +
        qBox(p) + '<button class="sx-btn lg-hb" type="button" data-act="hint" id="lgHb"></button></div>' +
        '<div class="sx-acol"><div id="lgPlay" class="lg-play"></div><div class="sx-afterq" id="sxAfter"></div></div></div>');
      P = { p: p, hints: 0, miss: 0, lock: false }; hintBtn();
      W = WIDGET[p.kind]($('#lgPlay'), p, api);
    }
    function hintBtn() { var b = $('#lgHb'); if (!b) return; var n = 3 - P.hints; b.innerHTML = n ? '💡 힌트 ' + n + '번 남음' : '💡 힌트를 다 봤어요'; b.disabled = !n || P.lock; }
    function hint() {
      if (!P || P.lock || P.hints > 2) return;
      var d = document.createElement('div'); d.className = 'sx-hint'; d.innerHTML = '💡 ' + P.p.hints[P.hints++]; $('#lgHints').appendChild(d); hintBtn();
      try { d.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
    var api = {
      later: later, put: function () { ctx.fx('put'); }, say: say, locked: function () { return !P || P.lock; },
      ok: function () { finish(true); },
      /* 틀림: 힌트 하나. last = 남은 보기가 하나뿐 */
      miss: function (msg, last) {
        P.miss++; ctx.fx('no'); if (ctx.buddy) ctx.buddy('wrong');
        if (last || (P.miss > 3 && P.hints > 2)) return finish(false);
        say(msg || '음, 다시 생각해 볼까요?', 'think'); hint();
      }
    };
    function finish(ok) {
      P.lock = true; hintBtn(); ctx.fx(ok ? 'ok' : 'tick'); if (ok && ctx.buddy) ctx.buddy('right');
      if (ok) $('#sxQ').classList.add('right'); else if (W && W.reveal) W.reveal();
      say(ok ? (P.miss || P.hints ? '해냈어요! 끝까지 생각했네요.' : '우아, 한 번에 풀었어요!') : '괜찮아요. 같이 살펴봐요.', ok ? 'happy' : '');
      $('#lgPlay').classList.add('done');
      var sc = !ok ? 0 : P.miss || P.hints ? 1 : 2;      /* 0 답을 봄 · 1 힌트로 · 2 한 번에 */
      record(P.p, sc, S.now.i); S.now.res[S.now.i] = sc;
      S.now.i++; if (!S.practice) ctx.save('logic_now', S.now);
      after(P.p.exp, 'nextq');
    }
    /* 네 칸 채우기: 문제를 하나 마칠 때마다. 지금 단계보다 쉬운 문제는 안 셈 */
    function record(p, sc, i) {
      var id = p.m, lv = lvOf(id), run = runOf(id), t = nowSec(), s = okAt(id, lv, 's');
      function fill(k) { if (!okAt(id, lv, k)) { put('logic_ok', id + lv + k, t); S.now.neu.push(id + lv + k); } }
      if (!i && !sc && !run.hard) { run.hard = true; runSet(id, run); }                           /* 복습에서 막힌 원리는 곧 다시 배움 */
      if (p.lv < lv) return;
      if (p.why) { if (sc === 2) fill('w'); return; }
      if (sc === 2 && p.ap) fill('a');
      if (sc === 2 && s && t - s >= KEEP) fill('m');
      if (p.lv === lv || sc === 2) { run.r = run.r.concat(sc === 2 ? 1 : 0).slice(-5); runSet(id, run); }
      if (run.r.filter(Boolean).length > 3) fill('s');
    }

    /* ---------- 엉뚱한 질문 · 끝 ---------- */
    function odd() {
      step = 'odd';
      screen('at-stage', head(['t', '엉뚱한 질문']) + '<div class="sx-stagebox concept">' + guide('think', '정답은 없어요. 마음대로 생각하고, 가족에게도 물어봐요!') +
        '<div class="lg-odd"><div class="sx-qt">' + S.odd[0] + '</div><p>🤔 ' + S.odd[1] + '</p><p>🤔 ' + S.odd[2] + '</p></div>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="oddme">혼자 생각했어요</button><button class="sx-btn go" type="button" data-act="oddus">가족과 이야기했어요</button></div></div>');
    }
    /* 막힘 표시를 고치고, 네 칸이 찬 생각법은 모두 한 단계 올림 → [[생각법, 끝낸 단계]] */
    function levelUp() {
      var good = S.now.res.slice(1, 4).filter(Boolean).length, run = runOf(S.m.id), ups = [];
      run.hard = good < 2; runSet(S.m.id, run);
      M.forEach(function (m) { var lv = lvOf(m.id); if (lv < G.MAX && filled(m.id) === 4) { put('logic_lv', m.id, lvRaw(m.id) + 1); ups.push([m, lv]); } });
      return ups;
    }
    function result(who) {
      step = 'result';
      var r = S.now.res, self = r.slice(1, 4).filter(Boolean).length, stars = 1 + (self > 1 ? 1 : 0) + (r[3] ? 1 : 0), pr = S.practice, isNew = !learned(S.m.id), ups = levelUp(), lv = lvOf(S.m.id), neu = S.now.neu, up = ups.some(function (u) { return u[0].id === S.m.id; });
      if (!pr) {
        put('logic_last', S.m.id, S.day); put('logic_day', dayKey(), stars); ctx.save('logic_now', null);
        if (ctx.log) ctx.log(S.day + '일째 생각 · ' + S.t.name + ' · ' + S.m.name + (who ? ' · 가족과 이야기' : ''), stars, 'study');
        ctx.addStars('study', stars);
      } else if (ctx.log) ctx.log('생각 도구 연습 · ' + S.m.name + ' ' + self + ' / 3', 0, 'study');
      if (ctx.log) ups.forEach(function (u) { ctx.log('논리공부 · ' + u[0].name + ' ' + (u[1] + 1) + '단계로 올랐어요', 0, 'study'); });
      var nx = pr ? null : planOf(S.day + 1);
      screen('at-stage', head(['c', pr ? '연습 끝!' : '오늘의 생각 끝!']) + '<div class="sx-stagebox result">' + guide('happy', ups.length ? '축하해요! ' + ups.map(function (u) { return can(u[0].id, u[1]); }).join('<br>') : pr ? '생각 도구가 더 반짝반짝해졌어요!' : isNew ? '<b>' + L.TOOLS[S.m.id][tier(lv)].name + '</b> 도구를 상자에 넣었어요!' : neu.length ? '새로운 칸을 채웠어요! 생각이 한 뼘 자랐어요.' : '오늘도 생각이 한 뼘 자랐어요!') +
        (pr ? '' : '<div class="sx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + i * .25 + 's"></i>'; }).join('') + '</div><p class="sx-gain"><i class="pg-star study"></i>공부 별 ' + stars + '개를 받았어요</p>') +
        '<div class="lg-card" style="border-color:' + S.m.col + '"><i>' + S.m.e + '</i><div><b>' + S.m.name + '</b><em>' + (up ? '🎉 ' + lv + '단계로 올랐어요!' : lv + '단계') + '</em></div>' + quad(S.m.id, false, neu, up && lv - 1) + '</div>' +
        ups.filter(function (u) { return u[0].id !== S.m.id; }).map(function (u) { return '<p class="lg-next">🎉 ' + u[0].e + ' ' + u[0].name + '도 ' + (u[1] + 1) + '단계로 올랐어요!</p>'; }).join('') +
        '<p class="sx-score">스스로 푼 퍼즐 ' + self + ' / 3</p>' + (nx ? '<p class="lg-next">다음 생각: ' + nx.t.e + ' ' + nx.t.name + ' · ' + pickM(S.day + 1).name + '</p>' : '') +
        '<div class="sx-go-row"><button class="sx-btn' + (pr ? '' : ' go') + '" type="button" data-act="home">첫 화면으로</button>' + (pr ? '<button class="sx-btn go" type="button" data-act="again">한 번 더 ▶</button>' : '') + '</div></div>');
    }

    on(host, 'click', function (e) {
      var b = e.target.closest('[data-act],[data-m],[data-z]'); if (!b || b.disabled) return;
      var d = b.dataset, a = d.act;
      if (d.z != null && step === 'diag') return dReply(+d.z === D.p.a, b);
      if (d.z != null && step === 'touch') return touch(+d.z);
      if (d.z != null) { if (step === 'quiz' && W && P && !P.lock) W.click(d.z); return; }
      if (d.m) return detail(d.m);
      if (a === 'home') return home();
      if (a === 'sound') { ctx.fxSet(!ctx.fxOn()); return home(); }
      if (a === 'today') return today();
      if (a === 'more') return practice(d.id);
      if (a === 'relearn') return practice(d.id, true);
      if (a === 'diag') return dHello();
      if (a === 'dsee') return dSee();
      if (a === 'dlater') { put('logic_diag', 'later', 1); return home(); }
      if (a === 'dgo') { D = dNow() || { v: 3, g: +d.g || 0, at: nowSec(), mi: 0, n: 0, path: {}, p: null }; return dAsk(); }
      if (a === 'dunno') return dReply(false, b);
      if (a === 'deasy' || a === 'dhard') { D.sh += a === 'deasy' ? -1 : 1; return dShow(); }
      if (a === 'dok' || a === 'dkeep') return dSave(a === 'dkeep');
      if (a === 'tell') return tell();
      if (a === 'think') return think();
      if (a === 'hint') return hint();
      if (a === 'nextq') return go();
      if (a === 'oddme') return result(false);
      if (a === 'oddus') return result(true);
      if (a === 'again') return practice(S.m.id);
    });
    var dg = best('logic_diag').best; if (dg.done || dg.later) home(); else dHello();
    return function () { clear(); offs.forEach(function (f) { f(); }); host.innerHTML = ''; };
  }

  /* =================== 놀이 조각: (자리, 문제, api) → {click(z), reveal()} =================== */
  function btn(z, h, cls, off) { return '<button type="button" class="' + cls + '" data-z="' + z + '"' + (off ? ' disabled' : '') + '>' + h + '</button>'; }
  var WIDGET = {
    choice: function (el, p, api) {
      el.innerHTML = '<div class="sx-choices' + (p.wide ? ' wide' : '') + (p.pics ? ' lg-pics' : '') + (p.sub === 'loop' || p.big ? ' lg-big' : '') + '">' + p.c.map(function (c, i) { return btn(i, c, 'sx-ch'); }).join('') + '</div>';
      function b(i) { return el.querySelector('[data-z="' + i + '"]'); }
      var left = p.c.length;
      return {
        click: function (z) { z = +z; if (z === p.a) { b(z).classList.add('right'); return api.ok(); } b(z).classList.add('wrong'); b(z).disabled = true; left--; api.miss('', left < 2); },
        reveal: function () { b(p.a).classList.add('right'); }
      };
    },
    /* 칸을 누를 때마다 빈칸 → ○ → ✕ */
    grid: function (el, p, api) {
      var cols = p.items.map(function (x, i) { return { h: '<i>' + x[1] + '</i>' + x[0], g: 0, v: i }; });
      if (p.two) G.HATS.forEach(function (h, i) { cols.push({ h: '<i class="hat" style="background:' + h[1] + '"></i>' + h[0] + ' 모자', g: 1, v: i }); });
      var v = p.who.map(function () { return cols.map(function () { return 0; }); });
      function draw(show) {
        el.innerHTML = '<table class="lg-grid' + (p.two ? ' two' : '') + '"><tr><th></th>' + cols.map(function (c) { return '<th' + (c.g && !c.v ? ' class="sep"' : '') + '>' + c.h + '</th>'; }).join('') + '</tr>' + p.who.map(function (w, r) {
          return '<tr><th><i>' + w[1] + '</i>' + w[0] + '</th>' + cols.map(function (c, k) { var x = show ? (p.ans[c.g][r] === c.v ? 1 : 2) : v[r][k]; return '<td' + (c.g && !c.v ? ' class="sep"' : '') + '>' + btn(r + ':' + k, ['', '○', '✕'][x], 'lg-cell s' + x) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</table><p class="lg-tip">칸을 누르면 ○ → ✕ → 빈칸으로 바뀌어요.</p>' + (show ? '' : btn('chk', '다 했어요 ▶', 'sx-btn go'));
      }
      draw();
      return {
        reveal: function () { draw(true); },
        click: function (z) {
          if (z !== 'chk') { var q = z.split(':'); v[q[0]][q[1]] = (v[q[0]][q[1]] + 1) % 3; api.put(); return draw(); }
          var full = true, ok = true;
          p.who.forEach(function (_, r) { [0, 1].slice(0, p.two ? 2 : 1).forEach(function (g) { var o = cols.filter(function (c, k) { return c.g === g && v[r][k] === 1; }); if (o.length !== 1) full = false; else if (o[0].v !== p.ans[g][r]) ok = false; }); });
          if (!full) return api.say('친구마다 ○를 ' + (p.two ? '물건에 하나, 모자에 하나씩' : '하나씩') + ' 해 주세요.', '');
          if (ok) api.ok(); else api.miss('단서와 안 맞는 곳이 있어요. 단서를 하나씩 다시 읽어 봐요.');
        }
      };
    },
    line: function (el, p, api) {
      var got = [];
      function draw() {
        el.innerHTML = '<div class="lg-line"><span>맨 앞</span>' + [0, 1, 2, 3].map(function (i) { var w = got[i] != null ? p.who[got[i]] : null; return w ? btn('x' + i, '<i>' + w[1] + '</i>' + w[0], 'lg-slot on') : '<div class="lg-slot">' + (i + 1) + '</div>'; }).join('') + '<span>맨 뒤</span></div>' +
          '<div class="lg-pool">' + p.who.map(function (w, i) { return btn('p' + i, '<i>' + w[1] + '</i>' + w[0], 'lg-tok', got.indexOf(i) >= 0); }).join('') + '</div><p class="lg-tip">줄에 선 친구를 누르면 다시 내려와요.</p>' + btn('chk', '다 했어요 ▶', 'sx-btn go', got.length < 4);
      }
      draw();
      return {
        reveal: function () { got = p.ans.slice(); draw(); },
        click: function (z) {
          if (z === 'chk') return String(got) === String(p.ans) ? api.ok() : api.miss('단서와 안 맞는 친구가 있어요. 단서를 하나씩 맞춰 봐요.');
          if (z[0] === 'x') got.splice(+z.slice(1), 1); else got.push(+z.slice(1)); api.put(); draw();
        }
      };
    },
    swap: function (el, p, api) {
      var a = p.start.slice(), n = 0;
      function sorted() { return a.every(function (x, i) { return !i || a[i - 1] < x; }); }
      function draw() {
        el.innerHTML = '<p class="lg-cnt">바꾼 횟수 <b>' + n + '</b> / ' + p.min + '</p><div class="lg-swap">' + a.map(function (x, i) { return (i ? btn(i - 1, '⇄', 'lg-sw') : '') + '<div class="lg-num">' + x + '</div>'; }).join('') + '</div>' + btn('re', '처음부터', 'sx-btn', !n);
      }
      draw();
      return {
        reveal: function () { a.sort(function (x, y) { return x - y; }); n = p.min; draw(); },
        click: function (z) {
          if (z === 're') { a = p.start.slice(); n = 0; return draw(); }
          z = +z; var t = a[z]; a[z] = a[z + 1]; a[z + 1] = t; n++; api.put(); draw();
          if (sorted()) return api.ok();
          if (n >= p.min) { a = p.start.slice(); n = 0; api.miss(p.min + '번을 다 썼어요. 처음부터 다시!'); if (!api.locked()) draw(); }
        }
      };
    },
    river: function (el, p, api) {
      var at = [0, 0, 0], me = 0, n = 0, busy = false;
      function bank(s) {
        return '<div class="lg-bank"><small>' + (s ? '건너편' : '이쪽') + '</small><div>' + p.order.map(function (i) { return at[i] === s ? btn('t' + i, '<i>' + p.trio[i][1] + '</i>' + p.trio[i][0], 'lg-tok', me !== s || busy) : ''; }).join('') + '</div></div>';
      }
      function draw() {
        el.innerHTML = '<p class="lg-cnt">건넌 횟수 <b>' + n + '</b></p><div class="lg-river">' + bank(0) + '<div class="lg-water ' + (me ? 'r' : 'l') + '"><div class="lg-boat"><span class="lg-fx">' + fox('') + '</span></div></div>' + bank(1) + '</div>' +
          '<p class="lg-tip">함께 태울 친구를 누르면 건너가요.</p><div class="sx-go-row">' + btn('go', me ? '◀ 혼자 돌아가기' : '혼자 건너가기 ▶', 'sx-btn', busy) + btn('re', '처음부터', 'sx-btn', !n || busy) + '</div>';
      }
      function reset() { at = [0, 0, 0]; me = 0; n = 0; busy = false; }
      draw();
      return {
        reveal: function () { at = [1, 1, 1]; me = 1; busy = true; draw(); },
        click: function (z) {
          if (busy) return;
          if (z === 're') { reset(); return draw(); }
          me = 1 - me; if (z !== 'go') at[+z.slice(1)] = me; n++; api.put();
          var bad = at[0] === at[1] && at[0] !== me ? 0 : at[1] === at[2] && at[1] !== me ? 1 : -1;
          if (bad >= 0) { busy = true; draw(); return api.later(function () { reset(); api.miss('앗! ' + J.gwa(p.trio[bad][0]) + ' ' + J.iga(p.trio[bad + 1][0]) + ' 둘만 남았어요. 처음부터 다시!'); if (!api.locked()) draw(); }, 900); }
          draw(); if (at[0] && at[1] && at[2]) api.ok();
        }
      };
    },
    hanoi: function (el, p, api) {
      var N = p.n || 3, all = [4, 3, 2, 1].slice(4 - N), t, sel, n; function reset() { t = [all.slice(), [], []]; sel = -1; n = 0; } reset();
      function draw() {
        el.innerHTML = '<p class="lg-cnt">옮긴 횟수 <b>' + n + '</b> / ' + p.max + '</p><div class="lg-hanoi">' + t.map(function (s, i) {
          return btn(i, '<span class="pole"></span>' + s.map(function (d, k) { return '<span class="disk d' + d + (sel === i && k === s.length - 1 ? ' up' : '') + '"></span>'; }).join('') + '<em>' + (i === p.to ? '⭐' : i ? '' : '처음') + '</em>', 'lg-peg' + (sel === i ? ' on' : ''));
        }).join('') + '</div><p class="lg-tip">옮길 기둥을 누르고, 놓을 기둥을 눌러요.</p>' + btn('re', '처음부터', 'sx-btn', !n);
      }
      draw();
      return {
        reveal: function () { t = [[], [], []]; t[p.to] = all.slice(); sel = -1; draw(); },
        click: function (z) {
          if (z === 're') { reset(); return draw(); }
          z = +z;
          if (sel < 0) { if (t[z].length) sel = z; return draw(); }
          if (sel === z) { sel = -1; return draw(); }
          var a = t[sel], b = t[z], d = a[a.length - 1];
          if (b.length && b[b.length - 1] < d) { sel = -1; api.say('작은 것 위에 큰 것은 놓을 수 없어요.', 'think'); return draw(); }
          a.pop(); b.push(d); sel = -1; n++; api.put(); draw();
          if (t[p.to].length === N) return api.ok();
          if (n >= p.max) { reset(); api.miss(p.max + '번을 다 썼어요. 처음부터 다시!'); if (!api.locked()) draw(); }
        }
      };
    },
    /* 물통 둘: 채우기 · 비우기 · 붓기 */
    jug: function (el, p, api) {
      var s, n; function reset() { s = [0, 0]; n = 0; } reset();
      function tank(i) { var h = p.cap[i] / Math.max(p.cap[0], p.cap[1]) * 130; return '<div class="lg-tank"><div class="lg-jug" style="height:' + h + 'px"><div style="height:' + s[i] / p.cap[i] * 100 + '%"></div><b>' + s[i] + 'L</b></div><small>' + p.cap[i] + 'L 통</small>' + btn('f' + i, '가득 채우기', 'lg-jb', s[i] === p.cap[i]) + btn('e' + i, '모두 비우기', 'lg-jb', !s[i]) + '</div>'; }
      function pour(i, t) { return btn('p' + i, t, 'lg-sw', !s[i] || s[1 - i] === p.cap[1 - i]); }
      function draw() { el.innerHTML = '<p class="lg-cnt">목표 <b>' + p.goal + 'L</b> · 움직인 횟수 <b>' + n + '</b> / ' + p.max + '</p><div class="lg-jugs">' + tank(0) + '<div class="lg-pour"><small>붓기</small>' + pour(0, '▶') + pour(1, '◀') + '</div>' + tank(1) + '</div>' + btn('re', '처음부터', 'sx-btn', !n); }
      draw();
      return {
        reveal: function () { s = p.cap[0] >= p.goal ? [p.goal, 0] : [0, p.goal]; draw(); },
        click: function (z) {
          if (z === 're') { reset(); return draw(); }
          s = G.jugNext(s, p.cap, z); n++; api.put(); draw();
          if (s.indexOf(p.goal) >= 0) return api.ok();
          if (n >= p.max) { reset(); api.miss(p.max + '번을 다 썼어요. 처음부터 다시!'); if (!api.locked()) draw(); }
        }
      };
    },
    nim: function (el, p, api) {
      var s, sel, turn, note, R = Math.random; function reset() { s = p.piles.slice(); sel = { i: 0, k: 0 }; turn = 0; note = '네 차례예요. 가져갈 것을 눌러요.'; } reset();
      /* 줄 끝에서부터 k 개를 고름 */
      function draw() {
        el.innerHTML = '<p class="lg-cnt" id="lgTurn">' + note + '</p>' + s.map(function (n, i) {
          var h = ''; for (var k = 0; k < n; k++) { var c = n - k, on = sel.i === i && c <= sel.k; h += btn(i + ':' + c, p.stone[1], 'lg-stone' + (on ? ' on' : ''), turn || !G.nimCan(p, c)); }
          return '<div class="lg-pile">' + (h || '<small>비었어요</small>') + '</div>';
        }).join('') + '<div class="sx-go-row">' + btn('go', sel.k ? sel.k + '개 가져가기 ▶' : '몇 개 가져갈까?', 'sx-btn go', !sel.k || turn) + '</div>';
      }
      function end(mine) {                     /* mine: 내가 마지막을 가져감 */
        turn = 1; draw();
        if ((p.last === 'win') === mine) return api.ok();
        api.later(function () { reset(); api.miss('이번에는 꾀돌이가 이겼어요! 다시 해 봐요.'); if (!api.locked()) draw(); }, 1100);
      }
      function empty() { return s.every(function (x) { return !x; }); }
      draw();
      return {
        reveal: function () { turn = 1; note = '풀이를 보고 다음에 꼭 이겨 봐요!'; draw(); },
        click: function (z) {
          if (turn) return;
          if (z !== 'go') { var q = z.split(':'); sel = sel.i === +q[0] && sel.k === +q[1] ? { i: 0, k: 0 } : { i: +q[0], k: +q[1] }; return draw(); }
          s[sel.i] -= sel.k; sel = { i: 0, k: 0 }; api.put();
          if (empty()) { note = '마지막은 네가 가져갔어요!'; return end(true); }
          turn = 1; note = '꾀돌이가 생각하고 있어요…'; draw();
          api.later(function () {
            var m = G.nimBest(p, s, R); s = m.left; api.put();
            if (empty()) { note = '꾀돌이가 마지막 ' + m.k + '개를 가져갔어요!'; return end(false); }
            turn = 0; note = '꾀돌이가 ' + m.k + '개 가져갔어요. 네 차례!'; draw();
          }, 1100);
        }
      };
    }
  };

  Object.keys(window.LogicPlay).forEach(function (k) { WIDGET[k] = window.LogicPlay[k]; });      /* 새 생각법의 놀이(play.js) */

  return { mount: mount, _t: { planOf: planOf, ODD: ODD, STORY: STORY } };
})();
