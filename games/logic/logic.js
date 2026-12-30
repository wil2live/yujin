/* 논리공부 '하루 한 생각'(2026-12-30, 사용자 "추천안대로").
   하루(10분쯤) = 몸풀기 1 → 이야기 · 생각 도구 → 퍼즐 3(쉬움 · 보통 · 도전) → 엉뚱한 질문(정답 없음) → 별.
   문제는 gen.js 가 만듦. 문제를 더하려면 gen.js, 하루 순서 · 화면은 여기, 모양은 logic.css(lg-) + 과학의 sci.css(sx- : 읽어 주기 · 공부 친구가 이 이름을 보고 저절로 붙음).
   날짜에 묶지 않음: '며칠째'는 끝낸 날의 수 + 1 — 빠진 날이 있어도 다음 생각이 그대로 기다림.
   기록(모두 사람마다): logic_day {best:{날짜: 별}} · logic_lv {best:{생각법: 단계}} · logic_seen {best:{문제 id: 1}} — store.js 가 두 기기 기록을 합침
     logic_run {생각법: {n 이어서 잘 푼 수, hard}} · logic_now = 하던 하루(나갔다 와도 이어 함).
   별: 끝까지 1 + 세 문제 가운데 두 문제를 스스로 1 + 도전을 스스로 1. (답을 본 문제만 '스스로'가 아님 — 힌트는 괜찮음)
   단계: 쉬움 · 보통을 힌트 없이, 도전도 스스로 풀기를 두 번 이어서 하면 그 생각법 단계 +1(지금 3단계까지). 두 문제 넘게 답을 보면 다음에는 한 단계 쉬운 문제를 섞음. */
window.LogicRoom = (function () {
  var G = window.LogicGen, J = G.josa, M = G.METHODS, T = G.THEMES;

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

  /* 이야기 두 장: 무슨 일일까 · 오늘의 생각 도구(METHODS 의 how) */
  var STORY = {
    rule: function (t) { return '여기는 <b>' + t.name + '</b>! 똑같은 문이 줄지어 있는데 마지막 문만 잠겼어요. 문마다 그림과 수가 적혀 있네요. <b>규칙</b>을 알면 열릴 거예요!'; },
    clue: function (t) { return '<b>' + t.name + '</b>에서 친구들이 선물을 하나씩 골랐는데 이름표가 바람에 날아갔어요. 남은 것은 <b>단서</b> 쪽지뿐! 누구 것인지 찾아 줄까요?'; },
    truth: function (t) { return '큰일이에요! <b>' + t.name + '</b>에서 <b>' + t.lost + '</b> 하나가 사라졌어요. 친구들에게 물어보니 장난으로 거짓말을 하는 친구가 있대요!'; },
    plan: function (t) { return '<b>' + t.name + '</b>에 할 일이 잔뜩 쌓였어요. 아무렇게나 하면 뒤죽박죽! <b>무엇을 먼저 할까요?</b>'; },
    space: function (t) { return '<b>' + t.name + '</b>에 이상한 조각이 가득해요. 보이지 않는 곳까지 <b>머릿속으로</b> 볼 수 있으면 조각의 비밀이 풀려요.'; },
    strat: function (t) { return '이 꾀돌이가 <b>' + t.name + '</b> 가져가기 대장이에요! 아무도 나를 못 이겼죠. 그런데 이 놀이에는 <b>꼭 이기는 비밀</b>이 있어요.'; },
    check: function (t) { return '<b>' + t.name + '</b>에 소문이 돌아요. 그럴듯하지만 <b>정말일까요?</b> 오늘은 고개를 갸웃하는 날이에요.'; }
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
  /* n 번째 날(1부터): 생각법은 하나씩 돌고, 한 바퀴마다 배경이 하나씩 밀림 */
  function planOf(n) { var i = n - 1; return { m: M[i % 7], t: T[(i + Math.floor(i / 7)) % 7], odd: ODD[i % ODD.length] }; }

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
    /* 단계 값: 진단을 한 뒤에는 '진단한 때(초) × 100 + 단계' → 두 기기 기록을 큰 값으로 합쳐도 나중 진단이 이기고, 더 쉽게도 남음. 100 보다 작으면 옛 값 그대로 단계 */
    function lvRaw(id) { return best('logic_lv').best[id] || 1; }
    function lvOf(id) { return Math.max(1, Math.min(G.MAX, lvRaw(id) % 100)); }
    function runOf(id) { return (ctx.load('logic_run', null) || {})[id] || { n: 0, hard: false }; }
    /* 오늘을 뺀 끝낸 날 수 + 1 */
    function dayNo() { var b = best('logic_day').best, t = dayKey(); return Object.keys(b).filter(function (k) { return k !== t; }).length + 1; }
    function doneToday() { return best('logic_day').best[dayKey()] || 0; }
    /* 배운 생각법: 끝낸 날 차례대로 */
    function learned(id) { var n = dayNo() - 1 + (doneToday() ? 1 : 0); for (var i = 0; i < M.length; i++) if (M[i].id === id) return i < n; return false; }

    function guide(mood, h, small) { return '<div class="sx-guide' + (small ? ' small' : '') + '">' + fox(mood) + '<div class="sx-bubble sx-in" id="sxSay">' + h + '</div></div>'; }
    function say(h, mood) {
      var s = $('#sxSay'); if (s) { s.innerHTML = h; s.classList.remove('sx-in'); void s.offsetWidth; s.classList.add('sx-in'); }
      var o = body.querySelector('.sx-guide .ow'); if (o && mood != null) o.outerHTML = fox(mood);
    }
    function screen(cls, h) { clear(); W = null; body.className = 'sx-body ' + cls; body.innerHTML = h; body.scrollTop = 0; }
    function head(phase) {
      var L = S.practice ? '연습' : S.day + '일째';
      return '<div class="sx-top"><div class="sx-where"><b>' + L + '</b><span>' + S.t.e + ' ' + S.t.name + ' · ' + S.m.name + '</span></div><div class="sx-phase ' + phase[0] + '">' + phase[1] + '</div><button class="sx-x" type="button" data-act="home">나가기</button></div>';
    }

    /* ---------- 첫 화면 ---------- */
    function home() {
      S = null; P = null; step = 'home';
      var done = doneToday(), n = dayNo(), p = planOf(n), nx = planOf(n + 1), now = ctx.load('logic_now', null), go = now && now.key === dayKey() && now.day === n && !done, b = best('logic_day').best, total = Object.keys(b).length;
      var cards = M.map(function (m) {
        var ok = learned(m.id), lv = lvOf(m.id);
        return '<button type="button" class="lg-tool' + (ok ? ' got' : '') + '" data-m="' + m.id + '" style="border-color:' + (ok ? m.col : '') + '"' + (ok ? '' : ' disabled') + '><i>' + (ok ? m.e : '?') + '</i><b>' + (ok ? m.name : '아직 비밀') + '</b>' + (ok ? '<span>' + m.tool + '</span><em>' + lv + '단계 · 더 하기 ▶</em>' : '<span>곧 만나요</span>') + '</button>';
      }).join('');
      screen('at-lab', '<div class="sx-head">' + fox('happy') + '<h1>꾀돌이와 <em>하루 한 생각</em></h1><span class="lb-sp"></span><span class="lg-total">모은 생각 ' + total + '일</span><button class="sx-snd" type="button" data-act="diag">🧭 수준 진단' + (dNow() ? ' 이어서' : '') + '</button><button class="sx-snd" type="button" data-act="sound">' + (ctx.fxOn() ? '🔔 효과음 켬' : '🔕 효과음 끔') + '</button></div>' +
        '<div class="lb-home"><div class="lg-today" style="border-color:' + p.t.col + '"><div class="lg-tcol" style="background:' + p.t.col + '"><i>' + p.t.e + '</i></div><div class="lg-tt">' +
        (done ? '<small>' + n + '일째 끝!</small><b>' + '★★★'.slice(0, done) + '<u>' + '★★★'.slice(done) + '</u> 오늘의 생각을 모았어요</b><p>다음에는 <strong>' + nx.t.name + '</strong>에서 <strong>' + nx.m.name + '</strong>! 더 하고 싶으면 아래 도구를 골라요.</p>'
          : '<small>' + n + '일째 생각</small><b>' + p.t.name + ' · ' + p.m.name + '</b><p>퍼즐 네 개와 엉뚱한 질문 하나가 기다려요.</p><button class="sx-btn go" type="button" data-act="today">' + (go ? '이어서 하기 ▶' : '오늘의 생각 시작 ▶') + '</button>') +
        '</div></div><section class="lb-shelf"><h2>생각 도구 상자 <small>' + M.filter(function (m) { return learned(m.id); }).length + ' / 7</small></h2><div class="lg-tools">' + cards + '</div></section></div>');
    }

    /* ---------- 수준 진단하기: 처음 열 때 권하고, 첫 화면 단추로 다시 ----------
       기록 logic_diag {best:{done: 마친 때, later: 1}} · logic_dnow 하던 진단(같은 날이면 이어서). 맞고 틀림 · 점수는 보여 주지 않음 */
    var D = null;                                                /* {i 0~9, got, p, key} · 끝나면 {res, sh 더 쉽게 -1 ~ 더 어렵게 +1} */
    function dNow() { var d = ctx.load('logic_dnow', null); return d && d.key === dayKey() && d.i < 10 ? d : null; }
    function dHead(t) { return '<div class="sx-top"><div class="sx-where"><b>수준 진단</b><span>🧭 나에게 맞는 단계 찾기</span></div><div class="sx-phase c">' + t + '</div><button class="sx-x" type="button" data-act="home">나가기</button></div>'; }
    function dHello() {
      step = 'dhello'; D = null; P = null; var go = dNow();
      screen('at-stage', dHead('준비') + '<div class="sx-stagebox concept">' + guide('happy', '안녕! 나는 꾀돌이예요. 너에게 <b>딱 맞는 퍼즐</b>을 고르고 싶어요. 몇 문제만 같이 풀어 볼까요?') +
        '<p class="lg-dnote">열 문제 · 5분쯤 · 점수는 없어요. 모르면 [잘 모르겠어요]를 눌러도 돼요.</p>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="dlater">나중에 할래요</button><button class="sx-btn go" type="button" data-act="dgo">' + (go ? '이어서 하기 ▶' : '시작! ▶') + '</button></div></div>');
    }
    function dAsk() {
      step = 'diag'; P = null; var id = G.PROBE[Math.floor(D.i / 2)], g = D.got[id], R = G.rng(Date.now() + id + D.i);
      if (!D.p) { D.p = G.probe(id, D.i % 2 ? (g[0] ? 3 : 1) : 2, T[D.i % 7], R, best('logic_seen').best); if (D.p.id) put('logic_seen', D.p.id, 1); }
      ctx.save('logic_dnow', D);
      var dots = ''; for (var i = 0; i < 10; i++) dots += '<i class="' + (i < D.i ? 'in' : i === D.i ? 'on' : '') + '"></i>';
      screen('at-stage', dHead(D.i + 1 + ' / 10') + '<div class="sx-stagebox quiz"><div class="sx-qcol">' + guide(D.i % 2 ? 'think' : '', ['편하게 생각해 봐요!', '이 문제는 어때요?'][D.i % 2], true) + qBox(D.p) +
        '</div><div class="sx-acol"><div class="lg-ddots">' + dots + '</div><div id="lgPlay" class="lg-play"></div><button class="sx-btn lg-dunno" type="button" data-act="dunno">잘 모르겠어요</button></div></div>');
      WIDGET.choice($('#lgPlay'), D.p, api);
    }
    function dReply(ok, b) {
      if (step !== 'diag') return; step = 'dwait';                /* 맞아도 틀려도 같은 소리 · 같은 색 */
      b.classList.add('lg-sel'); ctx.fx('put');
      var id = G.PROBE[Math.floor(D.i / 2)]; (D.got[id] = D.got[id] || []).push(ok ? 1 : 0); D.i++; D.p = null; ctx.save('logic_dnow', D);
      later(function () { if (D.i > 9) dEnd(); else dAsk(); }, 450);
    }
    function dEnd() {
      ctx.save('logic_dnow', null); D = { res: G.place(D.got), sh: 0 };
      if (ctx.log) ctx.log('논리공부 · 수준 진단하기를 마쳤어요', 0, 'study');
      dShow();
    }
    function dLv(id) { return Math.max(1, Math.min(G.MAX, D.res.lv[id] + D.sh)); }
    function dShow() {
      step = 'dend'; var top = M.slice().sort(function (a, b) { return D.res.lv[b.id] - D.res.lv[a.id]; })[0], redo = best('logic_diag').best.done, flat = M.every(function (m) { return D.res.lv[m.id] === D.res.lv[top.id]; });
      function can(s) { return M.some(function (m) { var v = D.res.lv[m.id] + s; return v >= 1 && v <= G.MAX && v !== dLv(m.id); }); }
      screen('at-stage', dHead('끝!') + '<div class="sx-stagebox result">' + guide('happy', D.sh < 0 ? '좋아요, 조금 더 쉽게 시작해요!' : D.sh > 0 ? '좋아요, 조금 더 어렵게 시작해요!' : flat ? '고마워요! 이 단계부터 차근차근 시작하면 딱 좋겠어요.' : '고마워요! <b>' + top.name + '</b> 퍼즐은 더 깊은 것부터 풀어도 좋겠어요.') +
        '<div class="lg-dlist">' + M.map(function (m) { var v = dLv(m.id); return '<p><i>' + m.e + '</i><b>' + m.name + '</b><span class="lg-dbar">' + [1, 2, 3].map(function (n) { return '<u style="' + (n <= v ? 'background:' + m.col : '') + '"></u>'; }).join('') + '</span><em>' + v + '단계</em></p>'; }).join('') + '</div>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="deasy"' + (D.sh > -1 && can(D.sh - 1) ? '' : ' disabled') + '>더 쉽게</button><button class="sx-btn go" type="button" data-act="dok">' + (D.sh ? '이대로 시작 ▶' : '추천대로 시작 ▶') + '</button><button class="sx-btn" type="button" data-act="dhard"' + (D.sh < 1 && can(D.sh + 1) ? '' : ' disabled') + '>더 어렵게</button></div>' +
        (redo ? '<button class="sx-btn lg-dunno" type="button" data-act="dkeep">지금 단계 그대로 둘래요</button>' : '') + '<p class="lg-dnote">추천일 뿐이에요. 풀면서 단계가 오르고, 언제든 다시 진단할 수 있어요.</p></div>');
    }
    function dSave(keep) {
      var t = Math.floor(Date.now() / 1000), now = ctx.load('logic_now', null);
      if (!keep) {
        var run = {}; M.forEach(function (m) { put('logic_lv', m.id, t * 100 + dLv(m.id)); run[m.id] = { n: 0, hard: D.res.hard[m.id] && D.sh < 1 }; });
        ctx.save('logic_run', run);
        if (now && !now.i) ctx.save('logic_now', null);           /* 아직 안 푼 오늘 문제는 새 단계로 다시 만듦 */
      }
      put('logic_diag', 'done', t); D = null; home();
    }

    /* ---------- 하루 만들기 ---------- */
    function puzzles(m, t, seed) {
      var R = G.rng(seed), lv = lvOf(m.id), hard = runOf(m.id).hard, seen = best('logic_seen').best, out = [], had = {};
      (hard ? [Math.max(1, lv - 1), Math.max(1, lv - 1), lv] : [Math.max(1, lv - 1), lv, Math.min(G.MAX, lv + 1)]).forEach(function (l) {
        var p, k, n = 0; do { p = G.make(m.id, l, t, R, seen); k = JSON.stringify([p.sub, p.q, p.vis, p.start, p.piles, p.clues]); } while (had[k] && n++ < 20);
        had[k] = 1; out.push(p); if (p.id) put('logic_seen', p.id, 1);
      });
      return out;
    }
    function warm(n, m) {                       /* 전에 배운 생각법의 쉬운 문제(첫날은 오늘 것) */
      var R = G.rng('w' + n + ctx.me + dayKey()), prev = n > 1 ? M[Math.floor(R() * Math.min(n - 1, 7))] : m;
      if (n > 1 && prev.id === m.id) prev = planOf(n - 1).m;
      return G.make(prev.id, 1, G.pick(R, T), R, best('logic_seen').best);
    }
    function byId(l, id) { return l.filter(function (x) { return x.id === id; })[0]; }
    function today() {
      var n = dayNo(), p = planOf(n), now = ctx.load('logic_now', null);
      if (doneToday()) return home();
      if (!now || now.key !== dayKey() || now.day !== n) {
        now = { key: dayKey(), day: n, i: 0, list: [warm(n, p.m)].concat(puzzles(p.m, p.t, 'd' + n + ctx.me + dayKey())), res: [] };
        ctx.save('logic_now', now);
      }
      S = { day: n, m: p.m, t: p.t, odd: p.odd, now: now }; go();
    }
    function practice(id) {
      var R = G.rng(Date.now() + id), t = G.pick(R, T), m = byId(M, id);
      S = { practice: true, m: m, t: t, now: { i: 1, list: [null].concat(puzzles(m, t, Date.now() + id)), res: [null] } }; go();
    }
    /* i: 0 몸풀기 · 1~3 퍼즐 · 4 엉뚱한 질문. 이야기는 1 앞에 */
    function go() {
      var i = S.now.i;
      if (i === 1 && !S.practice && !S.told) return story(0);
      if (i <= 3) return question();
      return S.practice ? result() : odd();
    }

    function story(k) {
      step = 'story'; S.si = k;
      screen('at-stage', head(['c', k ? '생각 도구' : '무슨 일일까?']) + '<div class="sx-stagebox concept">' + guide(k ? 'think' : '', k ? '오늘의 생각 도구는 <b>' + S.m.tool + '</b>! ' + S.m.how : STORY[S.m.id](S.t)) +
        '<div class="lg-pic" style="background:' + (k ? S.m.col : S.t.col) + '">' + (k ? '<i class="one">' + S.m.e + '</i><b>' + S.m.tool + '</b>' : S.t.items.map(function (x) { return '<i>' + x[1] + '</i>'; }).join('')) + '</div>' +
        '<div class="sx-cnav"><span class="sx-dots"><i class="' + (k ? '' : 'on') + '"></i><i class="' + (k ? 'on' : '') + '"></i></span><button class="sx-btn go" type="button" data-act="tell">' + (k ? '해 볼래요! ▶' : '다음 ▶') + '</button></div></div>');
    }

    /* ---------- 문제 한 판 ---------- */
    var PH = [['c', '몸풀기'], ['e', '퍼즐 1 · 쉬움'], ['p', '퍼즐 2 · 보통'], ['t', '퍼즐 3 · 도전']];
    function qBox(p) {
      return '<div class="sx-q" id="sxQ"><div class="sx-qt">' + p.q + '</div>' + (p.vis ? '<div class="lg-vis">' + p.vis + '</div>' : '') +
        (p.clues ? '<ul class="lg-clues">' + p.clues.map(function (c) { return '<li class="sx-qt">' + c + '</li>'; }).join('') + '</ul>' : '') + (p.note ? '<div class="lg-note">' + p.note + '</div>' : '') + '<div id="lgHints"></div></div>';
    }
    function question() {
      step = 'quiz'; var i = S.now.i, p = S.now.list[i], wide = p.kind !== 'choice';
      screen('at-stage', head(PH[i]) + '<div class="sx-stagebox quiz' + (wide ? ' lg-w' : '') + '"><div class="sx-qcol">' + guide(i === 3 ? 'think' : '', ['가볍게 하나 풀어 볼까요?', '생각 도구를 꺼내 봐요!', '좋아요, 조금 더 깊이!', '마지막 도전! 천천히 해도 돼요.'][i], true) +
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
      $('#sxAfter').innerHTML = '<div class="sx-show"><div class="sx-exp">' + P.p.exp + '</div><button class="sx-btn go" type="button" data-act="nextq">다음 ▶</button></div>';
      S.now.res[S.now.i] = !ok ? 0 : P.miss || P.hints ? 1 : 2;      /* 0 답을 봄 · 1 힌트로 · 2 한 번에 */
      S.now.i++; if (!S.practice) ctx.save('logic_now', S.now);
      var b = $('#sxAfter .sx-btn'); b.focus(); try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }

    /* ---------- 엉뚱한 질문 · 끝 ---------- */
    function odd() {
      step = 'odd';
      screen('at-stage', head(['t', '엉뚱한 질문']) + '<div class="sx-stagebox concept">' + guide('think', '정답은 없어요. 마음대로 생각하고, 가족에게도 물어봐요!') +
        '<div class="lg-odd"><div class="sx-qt">' + S.odd[0] + '</div><p>🤔 ' + S.odd[1] + '</p><p>🤔 ' + S.odd[2] + '</p></div>' +
        '<div class="sx-go-row"><button class="sx-btn" type="button" data-act="oddme">혼자 생각했어요</button><button class="sx-btn go" type="button" data-act="oddus">가족과 이야기했어요</button></div></div>');
    }
    function levelUp() {
      var r = S.now.res, id = S.m.id, all = ctx.load('logic_run', null) || {}, run = { n: runOf(id).n, hard: false }, lv = lvOf(id), up = false;
      if (r[1] === 2 && r[2] === 2 && r[3]) run.n++; else run.n = 0;
      if (r.slice(1).filter(function (x) { return !x; }).length > 1) run.hard = true;
      if (run.n > 1 && lv < G.MAX) { put('logic_lv', id, lvRaw(id) + 1); run.n = 0; up = true; }
      all[id] = run; ctx.save('logic_run', all); return up;
    }
    function result(who) {
      step = 'result';
      var r = S.now.res, self = r.slice(1).filter(Boolean).length, stars = 1 + (self > 1 ? 1 : 0) + (r[3] ? 1 : 0), up = levelUp(), lv = lvOf(S.m.id), pr = S.practice, isNew = !pr && S.day <= 7;
      if (!pr) {
        put('logic_day', dayKey(), stars); ctx.save('logic_now', null);
        if (ctx.log) ctx.log(S.day + '일째 생각 · ' + S.t.name + ' · ' + S.m.name + (who ? ' · 가족과 이야기' : ''), stars, 'study');
        ctx.addStars('study', stars);
      } else if (ctx.log) ctx.log('생각 도구 연습 · ' + S.m.name + ' ' + self + ' / 3', 0, 'study');
      var nx = pr ? null : planOf(S.day + 1);
      screen('at-stage', head(['c', pr ? '연습 끝!' : '오늘의 생각 끝!']) + '<div class="sx-stagebox result">' + guide('happy', pr ? '생각 도구가 더 반짝반짝해졌어요!' : isNew ? '<b>' + S.m.tool + '</b> 도구를 상자에 넣었어요!' : '오늘도 생각이 한 뼘 자랐어요!') +
        (pr ? '' : '<div class="sx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + i * .25 + 's"></i>'; }).join('') + '</div><p class="sx-gain"><i class="pg-star study"></i>공부 별 ' + stars + '개를 받았어요</p>') +
        '<div class="lg-card" style="border-color:' + S.m.col + '"><i>' + S.m.e + '</i><div><b>' + S.m.name + '</b><span>' + S.m.tool + '</span><em>' + (up ? '🎉 ' + lv + '단계로 올랐어요!' : lv + '단계') + '</em></div></div>' +
        '<p class="sx-score">스스로 푼 퍼즐 ' + self + ' / 3</p>' + (nx ? '<p class="lg-next">다음 생각: ' + nx.t.e + ' ' + nx.t.name + ' · ' + nx.m.name + '</p>' : '') +
        '<div class="sx-go-row"><button class="sx-btn' + (pr ? '' : ' go') + '" type="button" data-act="home">첫 화면으로</button>' + (pr ? '<button class="sx-btn go" type="button" data-act="again">한 번 더 ▶</button>' : '') + '</div></div>');
    }

    on(host, 'click', function (e) {
      var b = e.target.closest('[data-act],[data-m],[data-z]'); if (!b || b.disabled) return;
      var d = b.dataset, a = d.act;
      if (d.z != null && step === 'diag') return dReply(+d.z === D.p.a, b);
      if (d.z != null) { if (W && P && !P.lock) W.click(d.z); return; }
      if (d.m) return practice(d.m);
      if (a === 'home') return home();
      if (a === 'sound') { ctx.fxSet(!ctx.fxOn()); return home(); }
      if (a === 'today') return today();
      if (a === 'diag') return dHello();
      if (a === 'dlater') { put('logic_diag', 'later', 1); return home(); }
      if (a === 'dgo') { D = dNow() || { key: dayKey(), i: 0, got: {}, p: null }; return dAsk(); }
      if (a === 'dunno') return dReply(false, b);
      if (a === 'deasy' || a === 'dhard') { D.sh += a === 'deasy' ? -1 : 1; return dShow(); }
      if (a === 'dok' || a === 'dkeep') return dSave(a === 'dkeep');
      if (a === 'tell') { if (!S.si) return story(1); S.told = true; return question(); }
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
      el.innerHTML = '<div class="sx-choices' + (p.wide ? ' wide' : '') + (p.pics ? ' lg-pics' : '') + (p.sub === 'loop' ? ' lg-big' : '') + '">' + p.c.map(function (c, i) { return btn(i, c, 'sx-ch'); }).join('') + '</div>';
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
      var t, sel, n; function reset() { t = [[3, 2, 1], [], []]; sel = -1; n = 0; } reset();
      function draw() {
        el.innerHTML = '<p class="lg-cnt">옮긴 횟수 <b>' + n + '</b> / ' + p.max + '</p><div class="lg-hanoi">' + t.map(function (s, i) {
          return btn(i, '<span class="pole"></span>' + s.map(function (d, k) { return '<span class="disk d' + d + (sel === i && k === s.length - 1 ? ' up' : '') + '"></span>'; }).join('') + '<em>' + (i === p.to ? '⭐' : i ? '' : '처음') + '</em>', 'lg-peg' + (sel === i ? ' on' : ''));
        }).join('') + '</div><p class="lg-tip">옮길 기둥을 누르고, 놓을 기둥을 눌러요.</p>' + btn('re', '처음부터', 'sx-btn', !n);
      }
      draw();
      return {
        reveal: function () { t = [[], [], []]; t[p.to] = [3, 2, 1]; sel = -1; draw(); },
        click: function (z) {
          if (z === 're') { reset(); return draw(); }
          z = +z;
          if (sel < 0) { if (t[z].length) sel = z; return draw(); }
          if (sel === z) { sel = -1; return draw(); }
          var a = t[sel], b = t[z], d = a[a.length - 1];
          if (b.length && b[b.length - 1] < d) { sel = -1; api.say('작은 것 위에 큰 것은 놓을 수 없어요.', 'think'); return draw(); }
          a.pop(); b.push(d); sel = -1; n++; api.put(); draw();
          if (t[p.to].length === 3) return api.ok();
          if (n >= p.max) { reset(); api.miss(p.max + '번을 다 썼어요. 처음부터 다시!'); if (!api.locked()) draw(); }
        }
      };
    },
    nim: function (el, p, api) {
      var s, sel, turn, note, R = Math.random; function reset() { s = p.piles.slice(); sel = { i: 0, k: 0 }; turn = 0; note = '네 차례예요. 가져갈 것을 눌러요.'; } reset();
      /* 줄 끝에서부터 k 개를 고름 */
      function draw() {
        el.innerHTML = '<p class="lg-cnt" id="lgTurn">' + note + '</p>' + s.map(function (n, i) {
          var h = ''; for (var k = 0; k < n; k++) { var c = n - k, on = sel.i === i && c <= sel.k; h += btn(i + ':' + c, p.stone[1], 'lg-stone' + (on ? ' on' : ''), turn || (!p.two && c > p.max)); }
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

  return { mount: mount, _t: { planOf: planOf, ODD: ODD, STORY: STORY } };
})();
