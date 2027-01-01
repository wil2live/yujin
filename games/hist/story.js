/* 역사공부 입구(window.HistHub) + '사건·인물 속 역사'(window.StoryRoom).
   시간 탐험대(2026-12-25): 첫 화면 = '오늘'(오늘의 한 장 → 이어지는 역사 → 다리 놓기) · 박물관 · 보물지도. 놀이와 다리 내용은 quest.js(window.HistQuest).
   이어지는 역사: 짝(HistQuest.links)이 있으면 그 카드, 없으면 다른 쪽에서 햇수가 가장 가까운 이야기.
   이야기 하나: ① 이야기 그림책(가운데 '너라면?' 고르기) → ② 확인 문제 → 별 → (화면 전환) ③ 역사 자리 찾기(언제? 시대 칸에 카드 놓기 · 어디? 지도에 핀 놓기)
   → '나의 역사 보물지도'에 붙음(연대표 · 지도 · 이야기 목록). 붙은 것을 누르면 그 이야기를 다시 공부.
   이야기 자료: window.HistStories(story1.js …), 그림: HistArt(art3.js 의 sc · baseMap).
   탐구(초등 4~5학년, 2026-12-23): 표지에서 [기본] · [탐구] 를 고름. 내용 window.HistDeep[이야기 id](deep1.js), 별은 hist_deep = { best:{이야기 id: 별} } 에 따로.
   놀이 · 다리 별은 hist_quest = { best:{이야기 id 또는 'link:우리|세계': 별} }, 공부한 날은 hist_day = { best:{'2026-12-25':1} }, 오늘의 한 장은 hist_today = { d, id }.
   기록: 사람마다 hist_story = { done:{이야기 id: 별}, last, side } · 마지막 문 hist_door. */
(function () {
  var A = window.HistArt;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var PRAISE = ['맞았어요!', '정답이에요!', '최고예요!', '꼬마 역사학자예요!', '멋져요!', '이야기를 잘 들었네요!'];
  var CHEER = ['다시 생각해 봐요', '아깝다! 한 번 더', '이야기를 떠올려 봐요'];
  var SIDE = { kr: '우리 역사', world: '세계 역사' };
  /* 자리 찾기에 쓰는 시대 칸(1~9) — 아이가 '약 ○년 전'으로 맞춰 볼 수 있게 */
  var KID_WHEN = ['', '수십만 년 전 ~ 약 4400년 전', '약 4400년 전 ~ 2000년 전', '약 2000년 전 ~ 1300년 전', '약 1300년 전 ~ 1100년 전',
    '약 1100년 전 ~ 630년 전', '약 630년 전 ~ 420년 전', '약 420년 전 ~ 150년 전', '약 150년 전 ~ 80년 전', '약 80년 전 ~ 지금'];
  var ERA_N = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function makeSound(ctx) { return function (kind) { ctx.fx(kind); }; }
  /* 시간순 공부 단계: 만들었는지 · 열렸는지 */
  function stageInfo(ctx, L) {
    var T = window.HistTracks; if (!L || !T || !T[L.k]) return null;
    var list = []; T[L.k].eras.forEach(function (e) { list = list.concat(e); });
    var st = list[L.n - 1]; if (!st) return null;
    var r = ctx.load('hist_' + L.k, { best: {} }), op = 1; while (r.best[op]) op++;
    return { st: st, built: !!st.quiz, open: !!st.quiz && (L.n <= op || !!r.best[L.n]) };
  }

  /* ---------- 그림 파일: games/hist/img/<이름>.jpg 가 있으면(img/list.js 의 window.HistImg 에 이름이 있으면) 그 그림, 없으면 코드 그림 ----------
     이름: 이야기 표지 <id> · 이야기 장면 <id>-1 … <id>-6 · 입구 문 door-time / door-story. 넣는 법은 docs\역사공부 그림 만들기.md */
  var IMGDIR = 'games/hist/img/';
  function hasImg(name) { return !!(window.HistImg && window.HistImg[name]); }
  function pic(name, fallback, cls) {
    return '<div class="hs-pic' + (cls ? ' ' + cls : '') + (hasImg(name) ? ' has' : '') + '">' +
      (hasImg(name) ? '<img src="' + IMGDIR + name + '.jpg?v=' + window.HistImg[name] + '" alt="" draggable="false">' : '<div class="hs-pic-svg">' + fallback + '</div>') + '</div>';
  }
  /* 그림 파일이 없을 때의 표지: 쪽(우리/세계) 빛깔 바탕 + 큰 작은그림 */
  function coverSVG(s) {
    var kr = s.side === 'kr', g = 'hsg' + s.id;
    var o = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (kr ? '#fbe8c8' : '#dcefF8') + '"/><stop offset="1" stop-color="' + (kr ? '#f0b98a' : '#93c2e4') + '"/></linearGradient></defs>' +
      '<rect width="160" height="120" fill="url(#' + g + ')"/>' +
      '<circle cx="128" cy="26" r="16" fill="#fff" opacity=".45"/>' +
      (kr ? '<path d="M0 96l30-26 22 16 34-34 30 30 18-14 26 24v28H0z" fill="#c98a5a" opacity=".35"/><path d="M0 104q40-12 80-2t80-4v22H0z" fill="#b8763e" opacity=".35"/>'
          : '<circle cx="80" cy="70" r="46" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M34 70h92M80 24v92M44 46q36 10 72 0M44 94q36-10 72 0" stroke="#fff" stroke-width="1.5" fill="none" opacity=".45"/>') +
      '<ellipse cx="80" cy="104" rx="34" ry="6" fill="#000" opacity=".12"/>' + A.at(40, 24, 2, A.I[s.k], 'pop');
    return slice(A.svg(160, 120, o, 'cv', 2));
  }
  /* 표지 그림은 상자를 꽉 채우게(넘치는 가장자리는 잘림) */
  function slice(svgStr) { return svgStr.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" '); }
  function thumb(s, sc) { return hasImg(s.id) ? '<img class="hs-th" src="' + IMGDIR + s.id + '.jpg?v=' + window.HistImg[s.id] + '" alt="" draggable="false">' : A.icon(s.k, sc || 1); }

  /* =================== 입구: 바로 '시간 탐험대'(이야기 방)로. 시간순 공부는 '배경 더 알아보기' 에서만 열림(2026-12-25, 예전 문 두 개는 docs\지운 코드\앱_탐험대전_20261225) =================== */
  function mountHub(host, ctx) {
    var cur = null;
    function enter(which, open) {
      if (cur) { var c = cur; cur = null; c(); }
      host.innerHTML = '';
      var c2 = Object.create(ctx);
      c2.open = open || null;
      if (which === 'time') c2.hub = function () { enter('story'); }; else c2.toHist = function (key) { enter('time', key); };
      cur = (which === 'time' ? window.HistRoom : window.StoryRoom).mount(host, c2);
    }
    enter('story');
    return function () { if (cur) { var c = cur; cur = null; c(); } host.innerHTML = ''; };
  }

  /* =================== 사건·인물 속 역사 =================== */
  function mountStory(host, ctx) {
    var ALL = window.HistStories || [], ERAS = window.HistEras || [], offs = [], timers = [];
    /* 자리를 위도 · 경도(ll)로 적은 이야기는 지도 좌표로 바꿈(한 번만) */
    ALL.forEach(function (s) {
      var p = s.place; if (!p || !p.ll || p.xy || !A.proj) return;
      var q = A.proj[s.side](p.ll[0], p.ll[1]); p.x = q[0]; p.y = q[1];
      p.no = (p.no || []).map(function (n) { return A.proj[s.side](n[0], n[1]); }); p.xy = 1;
    });
    var HT = window.HistRoom && window.HistRoom._t, R = HT ? HT.makeR(ctx.name) : null, beep = makeSound(ctx);
    var view = 'board', S = null, Q = null, P = null, fresh = null, drag = null, noClickUntil = 0;
    var mapSide = (ctx.load('hist_story', {}).side) || 'kr';
    function byId(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
    function rec() { var r = ctx.load('hist_story', { done: {}, last: null }); if (!r.done) r.done = {}; return r; }
    /* 탐구: 내용 · 별 · 보물지도에 붙었는지(기본이나 탐구 가운데 하나라도 끝내면 붙음) */
    var DEEP = window.HistDeep || {};
    function drec() { var r = ctx.load('hist_deep', { best: {} }); if (!r.best) r.best = {}; return r; }
    function on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); offs.push(function () { el.removeEventListener(ev, fn, opt); }); }
    function later(fn, ms) { var t = setTimeout(function () { var i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(t); }
    var QU = window.HistQuest || { games: {}, links: [], relics: {}, flow: [], types: {} }, LK = null;
    function qrec() { var r = ctx.load('hist_quest', { best: {} }); if (!r.best) r.best = {}; return r; }
    function dayKey() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function dayRec() { var r = ctx.load('hist_day', { best: {} }); if (!r.best) r.best = {}; return r; }
    function dayDone() { var r = dayRec(); r.best[dayKey()] = 1; ctx.save('hist_day', r); }
    function learned(id) { return !!(rec().done[id] || drec().best[id]); }
    function linkKey(L) { return 'link:' + L.kr + '|' + L.world; }
    function linkOf(id) { return QU.links.filter(function (L) { return L.kr === id || L.world === id; })[0] || null; }
    /* 다리는 두 이야기를 다 배우면 열림 */
    function linkReady(L) { return learned(L.kr) && learned(L.world); }
    /* 이어지는 이야기: 짝이 있으면 짝, 없으면 다른 쪽에서 아직 안 배운 것 가운데 햇수가 가장 가까운 것(시대 칸 하나가 2,000년이 넘기도 해서 칸으로 고르지 않음) */
    function agoN(s) { return +(/(\d+)년/.exec(s.ago) || [0, 0])[1]; }
    function nextOf(id) {
      var L = linkOf(id), s = byId(id); if (L) return byId(L.kr === id ? L.world : L.kr);
      return ALL.filter(function (x) { return x.side !== s.side && !learned(x.id); }).sort(function (a, b) { return Math.abs(agoN(a) - agoN(s)) - Math.abs(agoN(b) - agoN(s)); })[0] || null;
    }
    /* 오늘의 한 장: ① 짝이 있는데 새 놀이를 아직 안 한 것 ② 아직 안 배운 것(지난번과 다른 쪽부터) ③ 별이 가장 적은 것 */
    function todayPick() {
      var t = ctx.load('hist_today', null), d = dayKey(); if (t && t.d === d && byId(t.id)) return byId(t.id);
      var q = qrec().best, r = rec(), dr = drec(), c = null, last = byId(r.last);
      QU.links.some(function (L) { if (q[linkKey(L)]) return false; c = !q[L.kr] ? L.kr : !q[L.world] ? L.world : null; return !!c; });
      if (!c) { var nw = ALL.filter(function (s) { return !learned(s.id); }), o = nw.filter(function (s) { return !last || s.side !== last.side; }); c = ((o[0] || nw[0]) || {}).id; }
      if (!c) c = ALL.slice().sort(function (a, b) { function n(s) { return (r.done[s.id] || 0) + (dr.best[s.id] || 0); } return n(a) - n(b); })[0].id;
      ctx.save('hist_today', { d: d, id: c }); return byId(c);
    }
    function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }

    host.innerHTML = '<div class="hx hanji hs"><div class="hx-body" id="hsBody"></div><div class="hx-toast" id="hsToast" hidden></div></div>';
    var body = host.querySelector('#hsBody'), toastEl = host.querySelector('#hsToast'), toastT = null;
    function toast(m) { toastEl.textContent = m; toastEl.hidden = false; if (toastT) clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 1800); }
    function $(s) { return body.querySelector(s); }
    function say(html, mood) {
      var s = $('#hxSay'); if (s) { s.innerHTML = html; s.classList.remove('hx-in'); void s.offsetWidth; s.classList.add('hx-in'); }
      if (mood != null) { var o = body.querySelector('.hx-guide .tg'); if (o) o.outerHTML = A.guide(mood); }
    }
    function shake(el) { if (!el) return; el.classList.remove('hx-shake'); void el.offsetWidth; el.classList.add('hx-shake'); }
    function guideHTML(mood, text, small) { return '<div class="hx-guide' + (small ? ' small' : '') + '">' + A.guide(mood) + '<div class="hx-bubble hx-in" id="hxSay">' + text + '</div></div>'; }
    function ico(k, s) { return A.icon(k, s || 1); }
    var QG = QU.make ? QU.make({ body: body, pic: pic, top: function (r) { return top(r); }, guide: function (m, t) { return guideHTML(m, t, true); }, say: say, beep: beep, buddy: function (k) { if (ctx.buddy) ctx.buddy(k); }, later: later, shake: shake, done: function (f, n) { gameDone(f, n); } }) : null;

    /* ---------- 시간 탐험대: 오늘 · 박물관 ---------- */
    function head(v) {
      return '<div class="hx-head qz-head">' + A.guide('happy') + '<h1>시간 <em>탐험대</em></h1><div class="qz-tabs">' + [['today', '🧭 오늘'], ['museum', '🏛️ 박물관'], ['board', '🗺️ 보물지도']].map(function (t) {
        return '<button class="hx-gb' + (t[0] === v ? ' on' : '') + '" type="button" data-act="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<button class="hx-snd" type="button" data-act="sound">' + (ctx.fxOn() ? '🔔 효과음 켬' : '🔕 효과음 끔') + '</button></div>';
    }
    function leave() { clearTimers(); if (QG) QG.stop(); S = null; Q = null; P = null; LK = null; }
    function bigCard(s, chip, btn) {
      return '<div class="qz-hero ' + s.side + '"><div class="hs-frame">' + pic(s.id, coverSVG(s)) + '</div><div class="qz-hero-t"><span class="hs-chip ' + s.side + '">' + chip + '</span><h2>' + esc(s.title) + '</h2><p>' + esc(s.sub || '') + '</p>' + btn + '</div></div>';
    }
    /* 배운 뒤 물어보기: 짝 이야기 → 다리 놓기 → 끝. from = 방금(오늘) 배운 이야기 */
    function gapSay(a, b) { var g = agoN(b) - agoN(a), n = Math.abs(g), u = n >= 1000 ? 100 : 10; return n <= 30 ? '비슷한 때' : '그보다 약 ' + Math.round(n / u) * u + '년 ' + (g > 0 ? '앞서' : '뒤에'); }
    function moreHTML(from) {
      var L = linkOf(from.id), nx = nextOf(from.id), q = qrec().best;
      if (L && linkReady(L)) {
        if (!q[linkKey(L)]) return { say: '두 이야기를 다 배웠어요! 이제 두 역사가 어떻게 이어지는지 <b>다리</b>를 놓아 볼까요?', html: '<div class="qz-pair">' + relic(L.kr, true) + '<i>🌉</i>' + relic(L.world, true) + '</div><div class="hx-go-row"><button class="hx-btn" type="button" data-act="enough">오늘은 여기까지</button><button class="hx-btn go" type="button" data-act="link" data-link="' + QU.links.indexOf(L) + '">🌉 다리 놓기 ▶</button></div>' };
        return { say: '역사의 다리까지 놓았어요! <b>' + esc(L.title) + '</b> 이야기를 가족에게 들려줘요.', html: '<div class="hx-go-row"><button class="hx-btn go" type="button" data-act="museum">🏛️ 박물관 보기 ▶</button></div>' };
      }
      if (nx && !learned(nx.id)) return { say: (L ? (from.side === 'kr' ? L.ask : L.askW) : gapSay(from, nx) + (from.side === 'kr' ? ' <b>세계</b>' : ' <b>우리나라</b>') + '에서는 무슨 일이 있었을까요?') + ' 이어지는 역사를 더 배울까요?',
        html: bigCard(nx, '이어지는 역사 · ' + SIDE[nx.side], '<div class="hx-go-row"><button class="hx-btn" type="button" data-act="enough">오늘은 여기까지</button><button class="hx-btn go" type="button" data-story="' + nx.id + '">더 배우기 ▶</button></div>') };
      return { say: '오늘 탐험을 멋지게 마쳤어요! 다른 이야기는 보물지도에서 고를 수 있어요.', html: '<div class="hx-go-row"><button class="hx-btn go" type="button" data-act="museum">🏛️ 박물관 보기 ▶</button></div>' };
    }
    function today() {
      leave(); view = 'today'; var s = todayPick(), ok = !!dayRec().best[dayKey()], m = null, days = Object.keys(dayRec().best).length, q = qrec().best;
      if (ok) { var l = byId(ctx.load('hist_today', {}).done) || s; m = moreHTML(l); }
      body.className = 'hx-body hs-at-board';
      body.innerHTML = head('today') + '<div class="hs-board qz-today">' + (ok ? '<div class="qz-okline">✅ 오늘의 한 장 완료!</div>' : '') +
        guideHTML('happy', ok ? m.say : '오늘의 <b>시간 여행</b>이 준비됐어요! 이야기를 듣고 유물을 찾아봐요.', true) +
        (ok ? m.html : bigCard(s, '오늘의 한 장 · ' + SIDE[s.side], '<button class="hx-btn go hs-bigbtn" type="button" data-story="' + s.id + '">떠나기 ▶</button>')) +
        '<div class="qz-sums"><button type="button" data-act="museum">🏺 모은 유물 <b>' + ALL.filter(function (x) { return learned(x.id); }).length + '</b> / ' + ALL.length + '</button><button type="button" data-act="museum">🌉 놓은 다리 <b>' + QU.links.filter(function (L) { return q[linkKey(L)]; }).length + '</b> / ' + QU.links.length + '</button><span>📅 탐험한 날 <b>' + days + '</b>일</span></div></div>';
    }
    /* 유물 그림: img\relic-<이야기 id>.jpg 가 있으면 그 그림, 없거나 아직 못 찾은 유물이면 코드 그림(2027-01-01) */
    function relicPic(id, k, sc, on) { return on && hasImg('relic-' + id) ? '<img class="qz-ph" src="' + IMGDIR + 'relic-' + id + '.jpg?v=' + window.HistImg['relic-' + id] + '" alt="" draggable="false">' : A.icon(k, sc); }
    function relic(id, on) {
      var s = byId(id), r = QU.relics[id] || [s.k, s.short || s.title]; if (on == null) on = learned(id);
      return '<button class="qz-relic ' + s.side + (on ? ' on' : '') + (fresh === id ? ' fresh' : '') + '" type="button" data-story="' + id + '" aria-label="' + esc(s.title) + (on ? '' : ' — 아직 못 찾은 유물') + '"><i>' + relicPic(id, r[0], 1.2, on) + '</i><b>' + (on ? esc(r[1]) : '?') + '</b><span>' + esc(s.short || s.title) + '</span></button>';
    }
    function museum() {
      leave(); view = 'museum'; var q = qrec().best;
      var h = head('museum') + '<div class="hs-board qz-museum" id="hsBoard">' + guideHTML('', '이야기를 배우면 <b>유물</b>이 생기고, 두 역사의 관계를 알아내면 <b>다리</b>가 놓여요. 물음표를 누르면 유물을 찾으러 가요!', true);
      ERA_N.forEach(function (e) {
        var inE = ALL.filter(function (s) { return s.era === e; }); if (!inE.length) return;
        var got = inE.filter(function (s) { return learned(s.id); }).length;
        h += '<section class="qz-hall u' + (e % 6) + '"><div class="qz-hall-h"><b>' + esc((ERAS[e] || {}).name || '') + '</b><span>' + KID_WHEN[e] + '</span><em>' + got + ' / ' + inE.length + '</em></div>' + (got ? '<p>' + QU.flow[e] + '</p>' : '') + '<div class="qz-wings">' +
          ['kr', 'world'].map(function (k) { return '<div class="qz-wing ' + k + '"><h3>' + (k === 'kr' ? '한국관' : '세계관') + '</h3><div>' + (inE.filter(function (s) { return s.side === k; }).map(function (s) { return relic(s.id); }).join('') || '<small>곧 채워져요</small>') + '</div></div>'; }).join('') + '</div>' +
          QU.links.map(function (L, i) {
            if (byId(L.kr).era !== e) return ''; var ok = q[linkKey(L)], rd = linkReady(L);
            return '<button class="qz-link' + (ok ? ' on' : rd ? ' rd' : '') + '" type="button"' + (rd ? ' data-act="link" data-link="' + i + '"' : ' disabled') + '>🌉 ' + (ok ? '<b>' + esc(byId(L.kr).short) + ' ↔ ' + esc(byId(L.world).short) + '</b> ' + QU.types[L.type][1] + ' · ' + L.badge + ' <i>' + starStr(ok) + '</i>' : rd ? '다리를 놓을 수 있어요! ' + esc(byId(L.kr).short) + ' ↔ ' + esc(byId(L.world).short) : '두 유물을 모두 찾으면 다리를 놓을 수 있어요') + '</button>';
          }).join('') + '</section>';
      });
      body.className = 'hx-body hs-at-board'; body.innerHTML = h + '</div>';
      var f = $('.qz-relic.fresh'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'center' });
      later(function () { fresh = null; }, 100);
    }
    /* 이야기 하나를 끝낸 뒤: 유물 + 더 배울까요? */
    function bgBtn(s) { var info = stageInfo(ctx, s.link); return info && info.built && ctx.toHist ? '<button class="hx-btn" type="button" data-act="tohist">📜 배경 더 알아보기 — ' + esc(info.st.title) + '</button>' : ''; }
    function after() {
      var s = S.s, isNew = S.isNew, m = moreHTML(s), r = QU.relics[s.id] || [s.k, s.title];
      clearTimers(); view = 'after'; fresh = s.id; P = null; Q = null;
      body.className = 'hx-body hs-at-stage';
      body.innerHTML = top('') + '<div class="hx-stagebox qz after"><div class="qz-get"><div class="qz-shine">' + relicPic(s.id, r[0], 2.4, true) + '</div><b>' + esc(r[1]) + '</b><span>' + (isNew ? '새 유물을 찾았어요!' : '유물이 다시 반짝여요!') + '</span></div>' + guideHTML('happy', m.say, true) + m.html + (isNew ? '' : bgBtn(s)) + '</div>';
      beep('fan'); var g = $('.hx-btn.go'); if (g) g.focus();
    }
    /* 놀이 끝 → 예전 결과 화면(별)으로 */
    function gameDone(first, total) {
      if (LK) return linkResult(first, total);
      var r = qrec(), rate = first / total, n = rate >= 0.85 ? 3 : rate >= 0.6 ? 2 : 1, i, list = []; for (i = 0; i < total; i++) list.push({});
      r.best[S.s.id] = Math.max(r.best[S.s.id] || 0, n); ctx.save('hist_quest', r);
      Q = { list: list, first: first }; if (S.deep) deepResult(); else result();
    }
    function startLink(i) {
      var L = QU.links[i]; if (!L || !linkReady(L)) return; leave(); LK = L; S = { s: { title: byId(L.kr).short + ' ↔ ' + byId(L.world).short, side: 'kr', kind: '다리' }, link: true };
      view = 'link'; body.className = 'hx-body hs-at-stage'; QG.bridge(L);
    }
    function linkResult(first, total) {
      var L = LK, r = qrec(), k = linkKey(L), rate = first / total, stars = rate >= 0.85 ? 3 : rate >= 0.6 ? 2 : 1, old = r.best[k] || 0, gain = Math.max(0, stars - old); view = 'result';
      if (stars > old) r.best[k] = stars; ctx.save('hist_quest', r); dayDone();
      if (ctx.log) ctx.log('역사의 다리 · ' + S.s.title + ' — ' + first + '/' + total + ' 맞힘', stars, 'study');
      if (gain) ctx.addStars('study', gain);
      body.innerHTML = top('') + '<div class="hx-stagebox result">' + guideHTML('happy', '두 역사를 이어 냈어요! 박물관에 <b>빛나는 다리</b>가 생겼어요.') + '<div class="hx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"></i>'; }).join('') + '</div>' +
        '<p class="hx-score">한 번에 맞힌 문제 <b>' + first + '</b> / ' + total + '</p>' + (gain ? '<p class="hx-gain"><i class="pg-star study"></i>공부 별 ' + gain + '개를 받았어요</p>' : '') + '<div class="hs-sum"><b>🌉 ' + esc(L.title) + '</b><p>' + L.badge + '</p></div>' +
        '<div class="hx-go-row"><button class="hx-btn go" type="button" data-act="museum">🏛️ 박물관에서 보기 ▶</button></div></div>';
      var g = $('.hx-btn.go'); if (g) g.focus();
    }
    /* 이야기를 다 들은 뒤: 이 이야기의 놀이가 있으면 놀이, 없으면 예전 문제 */
    function gameOf() { return QG && S && S.s && QU.games[S.s.id]; }
    function goBtn() { var g = gameOf(); return g ? g.icon + ' ' + g.name + ' ▶' : '문제 풀기 ▶'; }
    function starStr(n) { return n ? '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i>' : ''; }

    /* ---------- 보물지도 ---------- */
    /* 핀 자리 정하기: 되도록 실제 자리, 겹치면 가장 가까운 빈 곳. 놓는 차례를 바꿔 보며 가장 덜 밀린 것을 고름(2026-12-22 이야기 24개로 늘면서 바꿈) */
    function pinSpots(side, list) {
      var sz = A.MAPSIZE[side], W = side === 'kr' ? 46 : 48, H = side === 'kr' ? 44 : 46, best = null, n = list.length;
      var cand = [[0, 0]];
      for (var r = 4; r <= 160; r += 4) for (var k = 0; k < 24; k++) { var a = k * Math.PI / 12; cand.push([Math.cos(a) * r, Math.sin(a) * r]); }
      for (var o = 0; o < n * 2; o++) {
        var put = [], out = [], cost = 0;
        for (var i = 0; i < n; i++) {
          var j = o < n ? (i + o) % n : (o - i + n) % n, p = list[j].place, x = p.x, y = p.y;
          for (var c = 0; c < cand.length; c++) {
            x = p.x + cand[c][0]; y = p.y + cand[c][1];
            if (x < W / 2 || x > sz[0] - W / 2 || y < H || y > sz[1] - 8) continue;
            if (!put.some(function (q) { return Math.abs(q[0] - x) < W && Math.abs(q[1] - y) < H; })) break;
          }
          put.push([x, y]); out[j] = [x, y];
          var d = Math.sqrt((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y)); cost += d * d;
        }
        if (!best || cost < best.cost) best = { cost: cost, out: out };
      }
      return best ? best.out : [];
    }
    function pinsHTML(side, list) {
      var sz = A.MAPSIZE[side], at = pinSpots(side, list), lines = '';
      /* 밀린 핀은 실제 자리에 점을 찍고 줄로 이음 */
      list.forEach(function (s, i) {
        var dx = at[i][0] - s.place.x, dy = at[i][1] - s.place.y; if (dx * dx + dy * dy < 50) return;
        lines += '<path d="M' + s.place.x.toFixed(1) + ' ' + s.place.y.toFixed(1) + 'L' + at[i][0].toFixed(1) + ' ' + (at[i][1] - 8).toFixed(1) + '"/><circle cx="' + s.place.x.toFixed(1) + '" cy="' + s.place.y.toFixed(1) + '" r="3.2"/>';
      });
      return '<svg class="hs-lines ' + side + '" viewBox="0 0 ' + sz[0] + ' ' + sz[1] + '" aria-hidden="true">' + lines + '</svg>' + list.map(function (s, i) {
        return '<button class="hs-pin ' + side + (list.length > 6 ? ' sm' : '') + (fresh === s.id ? ' fresh' : '') + '" type="button" data-story="' + s.id + '" style="left:' + (at[i][0] / sz[0] * 100) + '%;top:' + (at[i][1] / sz[1] * 100) + '%" title="' + esc(s.title) + '">' +
          '<i>' + thumb(s, 0.9) + '</i><span>' + esc(s.short || s.title) + '</span></button>';
      }).join('');
    }
    /* 지도를 기기 화면에 맞춤(비율은 그대로, 2026-12-23): 넓은 화면 = 보이는 높이에 맞춰 한눈에, 세로 화면 = 폭에 꽉 차게,
       휴대폰의 세계 지도 = 높이를 살려 키우고 옆으로 밀어 봄. 핀과 글씨도 지도 크기에 맞춤 */
    function fitMap() {
      var q = view === 'where', box = q ? $('.hs-place') : $('.hs-mapbox'), m = box && box.querySelector('.hs-map'), sv = m && m.querySelector('svg.hm');
      if (!sv) return;
      var vb = sv.viewBox.baseVal, side = q ? S.s.side : mapSide, r = vb.width / vb.height, wrap = m.parentNode, W = wrap.clientWidth, rest;
      /* 자리 찾기 · 가로로 넓은 화면의 우리나라 지도: 말풍선 · 핀은 왼쪽, 지도는 오른쪽에 높이 가득 */
      var beside = q && side === 'kr' && box.clientWidth > 640 && box.clientWidth > box.clientHeight * 1.1;
      if (q) { box.classList.toggle('beside', beside); W = wrap.clientWidth; }
      if (beside) { rest = 16; W = box.clientWidth * 0.55; }
      else if (q) { rest = 34; for (var i = 0; i < box.children.length; i++) if (!box.children[i].contains(m)) rest += box.children[i].offsetHeight + 8; rest += ($('#hsTok') || {}).offsetHeight || 0; }
      else rest = box.offsetHeight - m.offsetHeight + 6;
      /* 옆이 넉넉한 화면: 제목 · 단추를 지도 왼쪽 위 빈 곳에 얹어 지도를 그만큼 더 크게 */
      var over = !q && side === 'kr' && W > 700; if (!q) { box.classList.toggle('over', over); if (over) rest = box.offsetHeight - m.offsetHeight + 6; W = wrap.clientWidth; }
      var room = (q ? box : $('#hsBoard')).clientHeight - rest, w, slide = false;
      if (side === 'kr') w = Math.min(W, Math.max(room, 465) * r);
      else { if (!q) W -= 4; /* 틀 안쪽 여백 */ w = Math.min(W, Math.max(room, 280) * r); if (!q && W < 600) { w = Math.max(W, Math.min(room, 300) * r); slide = w > W + 4; } }
      w = Math.floor(w); m.style.width = w + 'px'; m.style.maxWidth = 'none';
      if (!q) wrap.classList.toggle('slide', slide);
      var k = w / vb.width; m.style.setProperty('--pz', Math.max(1, Math.min(2.2, k / (side === 'kr' ? 1.16 : 1.25))).toFixed(3));
      /* 글씨는 화면에서 11px 보다 작아지지 않게 */
      var tx = sv.querySelectorAll('text'); for (var t = 0; t < tx.length; t++) tx[t].style.fontSize = Math.max(+tx[t].getAttribute('font-size'), 11 / k).toFixed(1) + 'px';
    }
    on(window, 'resize', fitMap);
    function board() {
      leave(); view = 'board';
      var r = rec(), dr = drec(), done = ALL.filter(function (s) { return r.done[s.id] || dr.best[s.id]; });
      var h = head('board');
      h += '<div class="hs-board" id="hsBoard">';
      if (!done.length) h += '<div class="hs-empty">' + guideHTML('', '아직 보물지도가 비어 있어요. 아래에서 <b>이야기</b>를 하나 골라 들어 봐요! 다 들으면 <b>언제</b> · <b>어디</b> 일인지 지도에 붙어요.', true) + '</div>';
      /* 언제? — 시대 칸 연대표 */
      h += '<section class="hs-sec hs-tl"><h2>📜 언제?</h2><div class="hs-tl-row">';
      ERA_N.forEach(function (e) {
        var inE = done.filter(function (s) { return s.era === e; });
        h += '<div class="hs-col u' + (e % 6) + (inE.length ? ' has' : '') + '"><div class="hs-col-h"><em>' + (e + 1) + '</em><b>' + esc((ERAS[e] || {}).name || '') + '</b><span>' + KID_WHEN[e] + '</span></div><div class="hs-col-in">' +
          inE.map(function (s) { return '<button class="hs-tok ' + s.side + (fresh === s.id ? ' fresh' : '') + '" type="button" data-story="' + s.id + '"><i>' + thumb(s, 0.8) + '</i><span>' + esc(s.short || s.title) + '</span></button>'; }).join('') + '</div></div>';
      });
      h += '</div></section>';
      /* 어디? — 지도 */
      var onSide = done.filter(function (s) { return s.side === mapSide; });
      h += '<div class="hs-two"><section class="hs-sec hs-mapbox"><h2>🗺️ 어디?</h2><div class="hs-tabs">' +
        ['kr', 'world'].map(function (k) { var n = done.filter(function (s) { return s.side === k; }).length; return '<button class="hx-gb' + (k === mapSide ? ' on' : '') + '" type="button" data-side="' + k + '">' + (k === 'kr' ? '우리나라' : '세계') + '<i>' + n + '</i></button>'; }).join('') + '</div>' +
        '<div class="hs-mapscroll ' + mapSide + '"><div class="hs-map ' + mapSide + '">' + A.baseMap(mapSide, { cities: true, wide: true, bal: true }) + pinsHTML(mapSide, onSide) + '</div></div>' +
        (onSide.length ? '' : '<p class="hx-note">' + (mapSide === 'kr' ? '우리 역사' : '세계 역사') + ' 이야기를 들으면 여기에 핀이 꽂혀요</p>') + '</section>';
      /* 이야기 고르기 */
      h += '<section class="hs-sec hs-list"><h2>📚 이야기 고르기</h2>';
      ['kr', 'world'].forEach(function (k) {
        h += '<div class="hs-grp ' + k + '"><h3>' + SIDE[k] + ' 이야기</h3><div class="hs-cards">' + ALL.filter(function (s) { return s.side === k; }).map(function (s) {
          var st = r.done[s.id] || 0, dp = dr.best[s.id] || 0, got = st || dp;
          return '<button class="hs-card ' + k + (got ? ' done' : '') + (fresh === s.id ? ' fresh' : '') + '" type="button" data-story="' + s.id + '">' +
            '<span class="hs-cv">' + pic(s.id, coverSVG(s)) + '<em>' + esc(s.kind) + '</em>' + (got ? '<s class="hs-stamp">보물</s>' : '') + '</span>' +
            '<span class="hs-cb"><b>' + esc(s.title) + '</b><span>' + esc(s.sub || '') + '</span><i>' + (st ? starStr(st) : got ? '기본은 아직' : '새 이야기') + '</i>' + (DEEP[s.id] ? '<u class="hs-dpt">🔍 탐구 ' + (dp ? starStr(dp) : '새로 나왔어요') + '</u>' : '') + '</span></button>';
        }).join('') + '</div></div>';
      });
      h += '</section></div></div>';
      body.className = 'hx-body hs-at-board'; body.innerHTML = h; fitMap();
      /* 옆으로 미는 지도는 핀이 모인 곳부터 보이게 */
      var ms = $('.hs-mapscroll.slide'), ps = body.querySelectorAll('.hs-pin'), fp = $('.hs-pin.fresh') || ps[0];
      if (ms && fp) { var mx = 0; for (var pi = 0; pi < ps.length; pi++) mx += ps[pi].offsetLeft / ps.length; ms.scrollLeft = ($('.hs-pin.fresh') ? fp.offsetLeft : mx) - ms.clientWidth / 2; }
      if (fresh) {
        var f = body.querySelector('.hs-tok.fresh'), bd = $('#hsBoard');
        if (f && bd) bd.scrollTop = 0;
        later(function () { fresh = null; }, 100);
      }
    }

    /* ---------- 이야기 듣기 ---------- */
    function start(id) {
      var s = byId(id); if (!s) return; leave();
      var r = rec(); r.last = id; ctx.save('hist_story', r);
      S = { s: s, si: 0, scenes: typeof s.scenes === 'function' ? s.scenes(R) : s.scenes, asked: {} };
      body.className = 'hx-body hs-at-stage'; coverPage();
    }
    function coverPage() {
      view = 'cover';
      var s = S.s, st = rec().done[s.id] || 0, D = DEEP[s.id], ds = drec().best[s.id] || 0;
      body.innerHTML = top('') + '<div class="hs-coverpage">' +
        '<div class="hs-frame cover">' + pic(s.id, coverSVG(s)) + '</div>' +
        '<div class="hs-cp-txt"><span class="hs-chip ' + s.side + '">' + SIDE[s.side] + ' · ' + esc(s.kind) + '</span><h2>' + esc(s.title) + '</h2><p>' + esc(s.sub || '') + '</p>' +
        (D ? '<p class="hs-cp-q">🔍 탐구 질문: ' + D.big + '</p>' : '') + (st && !D ? '<p class="hs-cp-st">지난 기록 <i>' + starStr(st) + '</i></p>' : '') +
        '<p class="hs-cp-how">📖 이야기 듣기 → ' + (gameOf() ? gameOf().icon + ' ' + gameOf().name : '✏️ 문제') + ' → 🏺 유물 찾기</p>' +
        (D ? '<div class="hs-lv"><button class="hs-lvb" type="button" data-act="listen"><b>📖 기본</b><span>쉽고 재미있게 듣기</span><i>' + (st ? starStr(st) : '별 0개') + '</i></button>' +
          '<button class="hs-lvb deep" type="button" data-act="deep"><b>🔍 탐구</b><span>까닭과 증거를 찾기 · 4~5학년</span><i>' + (ds ? starStr(ds) : '별 0개') + '</i></button></div>' :
          '<button class="hx-btn go hs-bigbtn" type="button" data-act="listen">이야기 듣기 ▶</button>') + '</div></div>';
      var b = $('.hx-btn.go'); if (b) b.focus();
    }
    function top(right) {
      return '<div class="hx-top"><div class="hx-where"><b>' + esc(S.s.title) + '</b><span>' + (S.link ? '역사의 다리' : SIDE[S.s.side] + ' 이야기 · ' + esc(S.s.kind)) + (S.deep ? ' · 🔍 탐구' : '') + '</span></div>' + (right || '') +
        '<button class="hx-x" type="button" data-act="today">나가기</button></div>';
    }
    function scene() {
      var sl = S.scenes[S.si], last = S.si === S.scenes.length - 1, ask = sl.ask, got = S.asked[S.si];
      var text = ask && got != null ? ask.c[got][1] + (ask.after ? '<br>' + ask.after : '') : sl.say;
      var askHTML = '';
      if (ask) {
        askHTML = '<div class="hs-ask"><div class="hs-ask-q">🤔 ' + ask.q + '</div><div class="hx-choices wide">' + ask.c.map(function (c, i) {
          return '<button class="hx-ch' + (got === i ? ' right' : got != null ? ' dim' : '') + '" type="button" data-ask="' + i + '">' + c[0] + '</button>';
        }).join('') + '</div></div>';
      }
      var wait = ask && got == null;
      body.innerHTML = top('<div class="hx-phase c">① 이야기 ' + (S.si + 1) + ' / ' + S.scenes.length + '</div>') +
        '<div class="hs-scene"><div class="hs-frame">' + pic(S.s.id + '-' + (S.si + 1), sl.art || '') +
        /* 글자 카드 장면(한글 자음 · 모음, 이름 뜻)은 그림이 있어도 카드를 그림 위에 겹쳐 보여 줌 — 글자는 늘 진짜 글꼴로 */
        (hasImg(S.s.id + '-' + (S.si + 1)) && /^<div class="hx-cards/.test(sl.art || '') ? '<div class="hs-over">' + sl.art + '</div>' : '') + '</div>' +
        '<div class="hs-side">' + guideHTML(S.si === 0 ? 'happy' : ask && got == null ? 'think' : '', text, true) + askHTML +
        '<div class="hx-cnav"><span class="hx-dots">' + S.scenes.map(function (_, i) { return '<i class="' + (i === S.si ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        (S.si ? '<button class="hx-btn" type="button" data-act="prev">◀ 앞으로</button>' : '') +
        (wait ? '' : '<button class="hx-btn go" type="button" data-act="' + (last ? 'toquiz' : 'next') + '">' + (last ? goBtn() : '다음 ▶') + '</button>') + '</div></div></div>';
      var b = $('.hx-btn.go'); if (b) b.focus();
    }

    /* ---------- 탐구(4~5학년): 이야기 → 증거 살펴보기 → 문제 8 → (처음이면 자리 찾기) ---------- */
    function startDeep() {
      var D = DEEP[S.s.id]; if (!D) return;
      S.deep = D; S.si = 0; S.looks = {}; view = 'dscene'; dscene();
    }
    /* 낱말 뜻풀이: 글 속 [[낱말]] → 누르면 뜻. data-part 를 쓰면 읽어 주기가 다시 시작되지 않음 */
    function wordy(t) { return t.replace(/\[\[(.+?)\]\]/g, function (_, w) { return '<span class="hs-w" role="button" tabindex="0" data-part="w:' + esc(w) + '">' + w + '</span>'; }); }
    function showWord(w) {
      var d = (S.deep.words || {})[w], box = $('#hsWord'); if (!d || !box) return;
      box.innerHTML = '📘 <b>' + esc(w) + '</b>: ' + d; box.hidden = false;
    }
    function dscene() {
      var D = S.deep, sl = D.scenes[S.si], last = S.si === D.scenes.length - 1, seen = S.looks[S.si] || (S.looks[S.si] = {}), n = 0, k;
      for (k in seen) n++;
      var wait = sl.look && n < sl.look.length, m = /-(\d+)$/.exec(sl.pic || ''), art = sl.art || (m && S.scenes[m[1] - 1] ? S.scenes[m[1] - 1].art : '') || coverSVG(S.s);
      var looks = sl.look ? '<div class="hs-look"><div class="hs-look-h">🔍 하나씩 눌러 살펴봐요 <b id="hsLookN">' + n + '</b> / ' + sl.look.length + '</div>' + sl.look.map(function (l, i) {
        return '<button class="hs-lk' + (seen[i] ? ' on' : '') + '" type="button" data-look="' + i + '">' + l[0] + '</button>';
      }).join('') + '<div class="hx-hint hs-lknote" id="hsLook" hidden></div></div>' : '';
      body.innerHTML = top('<div class="hx-phase c">① ' + (sl.look ? '증거' : '이야기') + ' ' + (S.si + 1) + ' / ' + D.scenes.length + '</div>') +
        '<div class="hs-scene deep"><div class="hs-frame">' + pic(sl.pic || '-', art) + '</div>' +
        '<div class="hs-side">' + guideHTML(sl.look ? 'think' : S.si ? '' : 'happy', (sl.quote ? '<div class="hs-quote">' + sl.quote + (sl.from ? '<small>' + sl.from + '</small>' : '') + '</div>' : '') + wordy(sl.say), true) +
        '<div class="hx-hint hs-word" id="hsWord" hidden></div>' + looks +
        '<div class="hx-cnav"><span class="hx-dots">' + D.scenes.map(function (_, i) { return '<i class="' + (i === S.si ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        (S.si ? '<button class="hx-btn" type="button" data-act="dprev">◀ 앞으로</button>' : '') +
        '<button class="hx-btn go" id="hsGo" type="button" data-act="' + (last ? 'todquiz' : 'dnext') + '"' + (wait ? ' hidden' : '') + '>' + (last ? goBtn() : '다음 ▶') + '</button></div></div></div>';
      var b = $('#hsGo'); if (b && !wait) b.focus();
    }
    function look(i) {
      var sl = S.deep.scenes[S.si], seen = S.looks[S.si], n = 0, k, box = $('#hsLook');
      seen[i] = 1; for (k in seen) n++;
      var bs = body.querySelectorAll('.hs-lk'); for (k = 0; k < bs.length; k++) { bs[k].classList.toggle('now', k === i); if (seen[k]) bs[k].classList.add('on'); }
      $('#hsLookN').textContent = n; box.innerHTML = sl.look[i][1]; box.hidden = false; beep('put');
      if (n >= sl.look.length) $('#hsGo').hidden = false;
      if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
    }
    /* 문제 모양: { q, quote, from, vis, c:[[보기, 왜 아닌지]…](첫째가 정답), exp } · { type:'order', q, items:[차례대로], exp } · { type:'open', q, c:[[보기, 할배 말]…] }(정답 없음, 별에 안 셈) */
    function startDeepQuiz() {
      if (gameOf()) { view = 'game'; return QG.play(S.s.id, 'deep'); }
      view = 'dquiz';
      Q = { deep: true, i: 0, tries: 0, first: 0, locked: false, shown: false, list: S.deep.quiz.map(function (p) {
        var o = {}; for (var k in p) o[k] = p[k];
        o.kind = p.type === 'open' ? 'think' : 'practice';
        o.ord = p.type === 'open' ? p.c.map(function (_, i) { return i; }) : shuffle((p.items || p.c).map(function (_, i) { return i; }));
        /* 순서 문제가 처음부터 맞는 차례로 나오지 않게 */
        if (p.items && o.ord.every(function (x, i) { return x === i; })) o.ord.reverse();
        return o;
      }) };
      dquestion();
    }
    function dquestion() {
      var p = cur(); Q.tries = 0; Q.locked = false; Q.shown = false; Q.put = 0;
      var dots = '<div class="hx-qdots">' + Q.list.map(function (x, i) { return '<i class="' + x.kind + (i === Q.i ? ' now' : '') + (x.res === 1 ? ' ok' : x.res === 2 ? ' half' : x.res === 0 ? ' no' : '') + '"></i>'; }).join('') + '</div>';
      var src = p.items || p.c, lead = p.type === 'open' ? '정답이 없는 문제예요. 내 생각과 가까운 것을 골라요.' : p.items ? '먼저 일어난 일부터 차례로 눌러요.' : p.quote || p.vis ? '증거를 잘 읽고 생각해 봐요.' : '까닭을 떠올려 봐요.';
      body.innerHTML = top('<div class="hx-phase ' + (p.type === 'open' ? 't">② 내 생각' : 'p">② 탐구 문제') + ' ' + (Q.i + 1) + ' / ' + Q.list.length + '</div>') + dots +
        '<div class="hx-stagebox quiz deep ' + p.kind + '"><div class="hx-qcol">' + guideHTML('think', lead, true) +
        '<div class="hx-q" id="hxQ">' + (p.vis ? '<div class="hx-vis">' + p.vis + '</div>' : '') +
        '<div class="hx-qt">' + (p.quote ? '<div class="hs-quote">' + p.quote + (p.from ? '<small>' + p.from + '</small>' : '') + '</div>' : '') + p.q + '</div></div></div>' +
        '<div class="hx-acol"><div class="hx-choices">' + p.ord.map(function (k) { return '<button class="hx-ch" type="button" data-dq="' + k + '">' + (p.items ? src[k] : src[k][0]) + '</button>'; }).join('') + '</div>' +
        '<div class="hx-hint" id="hxHint" hidden></div><div class="hx-afterq" id="hxAfter"></div></div></div>';
    }
    function dshow(html) {
      var h = $('#hxHint'), a = $('#hxAfter'); h.hidden = true;
      a.innerHTML = '<div class="hx-show"><div class="hx-exp">' + html + '</div><button class="hx-btn go" type="button" data-act="nextdq">다음 ▶</button></div>';
      var b = a.querySelector('.hx-btn'); b.focus(); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
    }
    function danswer(k) {
      var p = cur(); if (Q.locked) return;
      var el = body.querySelector('[data-dq="' + k + '"]');
      if (p.type === 'open') { Q.locked = true; p.res = 1; el.classList.add('right'); beep('put'); return dshow(p.c[k][1]); }
      if (k === (p.items ? Q.put : 0)) {
        el.classList.add('right'); el.disabled = true;
        if (p.items) { el.insertAdjacentHTML('afterbegin', '<em class="hs-no">' + (k + 1) + '</em>'); Q.put++; if (Q.put < p.items.length) { beep('put'); return; } }
        Q.locked = true; p.res = Q.tries ? 2 : 1; if (!Q.tries) Q.first++;
        beep('ok'); if (ctx.buddy) ctx.buddy('right'); say(pick(PRAISE), 'happy'); return dshow(p.exp);
      }
      Q.tries++; beep('no'); if (ctx.buddy) ctx.buddy('wrong'); shake(el);
      var why = p.items ? '그보다 먼저 일어난 일이 있어요. 무엇이 있어야 그 일이 생길 수 있을까요?' : p.c[k][1];
      if (!p.items) { el.classList.add('wrong'); el.disabled = true; }
      if (Q.tries === 1) { say(pick(CHEER), 'think'); var h = $('#hxHint'); h.innerHTML = '💡 ' + why; h.hidden = false; return; }
      Q.locked = true; p.res = 0; say('괜찮아요. 같이 볼까요?', '');
      if (p.items) { body.querySelector('.hx-choices').innerHTML = p.items.map(function (t, i) { return '<button class="hx-ch right" type="button" disabled><em class="hs-no">' + (i + 1) + '</em>' + t + '</button>'; }).join(''); return dshow(p.exp); }
      body.querySelector('[data-dq="0"]').classList.add('right');
      dshow('<p>' + why + '</p>답: <b>' + p.c[0][0] + '</b><p>' + p.exp + '</p>');
    }
    function nextDQ() { Q.i++; if (Q.i >= Q.list.length) return deepResult(); dquestion(); }
    function markToday() { dayDone(); ctx.save('hist_today', { d: dayKey(), id: (ctx.load('hist_today', {}) || {}).id || S.s.id, done: S.s.id }); }
    function deepResult() {
      view = 'result';
      var total = Q.list.filter(function (p) { return p.type !== 'open'; }).length, first = Q.first, rate = first / total, stars = rate >= 0.85 ? 3 : rate >= 0.6 ? 2 : 1;
      var r = drec(), old = r.best[S.s.id] || 0, gain = Math.max(0, stars - old), onMap = !!(rec().done[S.s.id] || old);
      if (stars > old) r.best[S.s.id] = stars;
      ctx.save('hist_deep', r); markToday();
      if (ctx.log) ctx.log('사건·인물 속 역사 탐구 · ' + S.s.title + ' — ' + first + '/' + total + ' 맞힘', stars, 'study');
      if (gain) ctx.addStars('study', gain);
      S.isNew = !onMap; Q = null;
      var msg = stars === 3 ? '증거로 까닭을 찾아냈어요! 진짜 역사 탐정이에요!' : stars === 2 ? '아주 잘했어요! 까닭을 잘 찾았어요.' : '어려운 문제를 끝까지 해냈어요! 다시 하면 별이 늘어요.';
      body.innerHTML = top('') + '<div class="hx-stagebox result">' + guideHTML('happy', msg) +
        '<div class="hx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"></i>'; }).join('') + '</div>' +
        '<p class="hx-score">한 번에 맞힌 문제 <b>' + first + '</b> / ' + total + '</p>' +
        (gain ? '<p class="hx-gain"><i class="pg-star study"></i>공부 별 ' + gain + '개를 받았어요</p>' : '<p class="hx-note">지난번 탐구 기록 ★' + old + ' 은 그대로예요</p>') +
        '<div class="hs-sum"><b>🔍 ' + S.deep.big + '</b><p>' + S.deep.sum + '</p></div>' +
        '<div class="hx-go-row">' + (onMap ? '<button class="hx-btn" type="button" data-act="deep">다시 탐구하기</button><button class="hx-btn go" type="button" data-act="after">🏺 유물 보러 가기 ▶</button>' :
          '<button class="hx-btn go" type="button" data-act="toplace">📜 역사 자리 찾으러 가기 ▶</button>') + '</div></div>';
      var g = $('.hx-btn.go'); if (g) g.focus();
    }

    /* ---------- 확인 문제 ---------- */
    function startQuiz() {
      if (gameOf()) { view = 'game'; return QG.play(S.s.id, 'basic'); }
      view = 'quiz';
      var st = { quiz: S.s.quiz, think: S.s.think, nq: S.s.nq || 4, nt: S.s.nt || 1 };
      Q = { list: HT.buildQuiz(st, R), i: 0, tries: 0, first: 0, locked: false, shown: false };
      question();
    }
    function cur() { return Q.list[Q.i]; }
    function question() {
      var p = cur(), np = Q.list.length;
      Q.tries = 0; Q.locked = false; Q.shown = false;
      var dots = '<div class="hx-qdots">' + Q.list.map(function (x, i) { return '<i class="' + x.kind + (i === Q.i ? ' now' : '') + (x.res === 1 ? ' ok' : x.res === 2 ? ' half' : x.res === 0 ? ' no' : '') + '"></i>'; }).join('') + '</div>';
      var ans = p.type === 'pick' ? '<div class="hx-pickhelp">👆 그림에서 찾아 눌러요</div>' :
        '<div class="hx-choices' + (p.wide ? ' wide' : '') + '">' + p.choices.map(function (c, i) { return '<button class="hx-ch" type="button" data-ch="' + i + '">' + c + '</button>'; }).join('') + '</div>';
      body.innerHTML = top('<div class="hx-phase ' + (p.kind === 'think' ? 't">② 생각' : 'p">② 확인') + ' ' + (Q.i + 1) + ' / ' + np + '</div>') + dots +
        '<div class="hx-stagebox quiz ' + p.kind + '"><div class="hx-qcol">' +
        guideHTML(p.kind === 'think' ? 'think' : '', p.kind === 'think' ? '이건 생각 문제예요. 천천히!' : '이야기에 나왔어요!', true) +
        '<div class="hx-q" id="hxQ">' + (p.vis ? '<div class="hx-vis' + (p.type === 'pick' ? ' look' : '') + '">' + p.vis + '</div>' : '') + '<div class="hx-qt">' + p.q + '</div>' +
        '<div class="hx-hint" id="hxHint" hidden></div></div></div>' +
        '<div class="hx-acol">' + ans + '<div class="hx-afterq" id="hxAfter"></div></div></div>';
    }
    function answer(v) {
      var p = cur(); if (Q.locked || Q.shown) return;
      var ok = p.type === 'pick' ? v === p.a : +v === p.a;
      if (ok) {
        Q.locked = true; p.res = Q.tries === 0 ? 1 : 2; if (Q.tries === 0) Q.first++;
        beep('ok'); if (ctx.buddy) ctx.buddy('right'); say(pick(PRAISE), 'happy');
        var qel = $('#hxQ'); if (qel) qel.classList.add('right');
        if (p.type !== 'pick') { var b = body.querySelector('[data-ch="' + v + '"]'); if (b) b.classList.add('right'); }
        if (p.exp && Q.tries === 0 && p.kind === 'think') { var af = $('#hxAfter'); af.innerHTML = '<div class="hx-show">' + p.exp + '<button class="hx-btn go" type="button" data-act="nextq">다음 ▶</button></div>'; af.querySelector('.hx-btn').focus(); return; }
        later(nextQ, p.kind === 'think' ? 1100 : 850); return;
      }
      Q.tries++; beep('no'); if (ctx.buddy) ctx.buddy('wrong'); shake($('#hxQ'));
      if (p.type !== 'pick') { var wb = body.querySelector('[data-ch="' + v + '"]'); if (wb) { wb.classList.add('wrong'); wb.disabled = true; } }
      if (Q.tries === 1) { say(pick(CHEER), 'think'); if (p.hint) { var hh = $('#hxHint'); hh.innerHTML = '💡 ' + p.hint; hh.hidden = false; } return; }
      Q.shown = true; p.res = 0; say('괜찮아요. 같이 볼까요?', '');
      var after = $('#hxAfter');
      after.innerHTML = '<div class="hx-show"><div>답: <b>' + (p.type === 'pick' ? (p.an || '') : p.choices[p.a]) + '</b></div>' + (p.exp ? '<div class="hx-exp">' + p.exp + '</div>' : '') +
        '<button class="hx-btn go" type="button" data-act="nextq">다음 ▶</button></div>';
      if (p.type !== 'pick') { var rb = body.querySelector('[data-ch="' + p.a + '"]'); if (rb) rb.classList.add('right'); }
      var nb = after.querySelector('.hx-btn'); if (nb) nb.focus();
    }
    function nextQ() { Q.i++; if (Q.i >= Q.list.length) return result(); question(); }
    function result() {
      view = 'result';
      var total = Q.list.length, rate = Q.first / total, stars = rate >= 0.9 ? 3 : rate >= 0.7 ? 2 : 1;
      var r = rec(), old = r.done[S.s.id] || 0, gain = Math.max(0, stars - old);
      var onMap = !!(old || drec().best[S.s.id]);
      if (stars > old) r.done[S.s.id] = stars;
      ctx.save('hist_story', r); markToday();
      if (ctx.log) ctx.log('사건·인물 속 역사 · ' + S.s.title + ' — ' + Q.first + '/' + total + ' 맞힘', stars, 'study');
      if (gain) ctx.addStars('study', gain);
      S.isNew = !onMap;
      var msg = stars === 3 ? '완벽해요! 이야기 박사!' : stars === 2 ? '아주 잘했어요!' : '끝까지 해냈어요! 다시 들으면 별이 늘어요.';
      Q = null;
      body.innerHTML = top('') + '<div class="hx-stagebox result">' + guideHTML('happy', msg) +
        '<div class="hx-bigstars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (i * 0.25) + 's"></i>'; }).join('') + '</div>' +
        '<p class="hx-score">한 번에 맞힌 문제 <b>' + Math.round(rate * total) + '</b> / ' + total + '</p>' +
        (gain ? '<p class="hx-gain"><i class="pg-star study"></i>공부 별 ' + gain + '개를 받았어요</p>' : old ? '<p class="hx-note">지난번 기록 ★' + old + ' 은 그대로예요</p>' : '') +
        '<div class="hx-go-row">' + (onMap ? '<button class="hx-btn go" type="button" data-act="after">🏺 유물 보러 가기 ▶</button>' : '<button class="hx-btn go" type="button" data-act="toplace">📜 역사 자리 찾으러 가기 ▶</button>') + '</div></div>';
      var g = $('.hx-btn.go'); if (g) g.focus();
    }

    /* ---------- 역사 자리 찾기 ---------- */
    function trans() {
      view = 'trans';
      body.innerHTML = '<div class="hs-trans" data-act="skiptrans">' + A.svg(80, 60, '<rect x="14" y="8" width="52" height="44" fill="#fff6dc" stroke="#c9a46a"/><rect x="8" y="4" width="10" height="52" rx="5" fill="#8a5a30"/><rect x="62" y="4" width="10" height="52" rx="5" fill="#8a5a30"/>' +
        '<path d="M24 20h32M24 28h32M24 36h22" stroke="#8a6a4a" stroke-width="2"/><circle cx="50" cy="38" r="4" fill="#d24a3a"/>', 'ic hs-roll', 2) +
        '<b>역사 자리 찾기</b><span><em>' + esc(S.s.title) + '</em>' + (window.HistRoom.josa.has(S.s.title) ? '은' : '는') + ' 언제, 어디 일이었을까요?</span></div>';
      later(placeWhen, 1700);
    }
    function token(cls) { return '<div class="hs-token ' + S.s.side + ' ' + (cls || '') + '" data-drag="1">' + ico(S.s.k, 1) + '<b>' + esc(S.s.title) + '</b><em>' + esc(S.s.ago) + '</em></div>'; }
    function placeWhen() {
      view = 'when'; P = { step: 'when', tries: 0, done: false };
      body.innerHTML = top('<div class="hx-phase e">③ 언제?</div>') +
        '<div class="hx-stagebox exp hs-place">' + guideHTML('', '<b>' + esc(S.s.title) + '</b> 이야기는 <b>' + esc(S.s.ago) + '</b> 일이에요. 카드를 끌어서 알맞은 <b>시대 칸</b>에 놓아요. (칸을 눌러도 돼요)', true) +
        '<div class="hs-tokwrap" id="hsTok">' + token() + '</div>' +
        '<div class="hs-eras">' + ERA_N.map(function (e) {
          return '<button class="hs-era u' + (e % 6) + '" type="button" data-drop="e' + e + '"><em>' + (e + 1) + '</em><b>' + esc((ERAS[e] || {}).name || '') + '</b><span>' + KID_WHEN[e] + '</span></button>';
        }).join('') + '</div><div id="hsAfter"></div></div>';
    }
    function placeWhere() {
      var s = S.s, sz = A.MAPSIZE[s.side], y0 = s.side === 'kr' && !s.place.north ? A.krTop || 0 : 0, spots = shuffle([[s.place.x, s.place.y, 1]].concat((s.place.no || []).map(function (p) { return [p[0], p[1], 0]; })));
      view = 'where'; P = { step: 'where', tries: 0, done: false, spots: spots };
      body.innerHTML = top('<div class="hx-phase e">③ 어디?</div>') +
        '<div class="hx-stagebox exp hs-place">' + guideHTML('', s.place.q + ' 핀을 끌어서 <b>?</b> 자리에 꽂아요. (자리를 눌러도 돼요)', true) +
        '<div class="hs-where-row"><div class="hs-tokwrap" id="hsTok"><div class="hs-token hs-pintok ' + s.side + '" data-drag="1">📍<b>' + esc(s.title) + '</b></div></div>' +
        '<div class="hs-map hs-bigmap ' + s.side + '" id="hsMap">' + A.baseMap(s.side, { top: y0, bal: !!s.place.north }) +
        spots.map(function (p, i) { return '<button class="hs-spot" type="button" data-drop="s' + i + '" style="left:' + (p[0] / sz[0] * 100) + '%;top:' + ((p[1] - y0) / (sz[1] - y0) * 100) + '%">?</button>'; }).join('') +
        '</div></div><div id="hsAfter"></div></div>';
      fitMap();
    }
    function drop(t) {
      if (!P || P.done) return;
      var el = body.querySelector('[data-drop="' + t + '"]');
      if (P.step === 'when') {
        var e = +t.slice(1), ok = e === S.s.era;
        if (ok) {
          P.done = true; beep('put');
          el.classList.add('got'); el.insertAdjacentHTML('beforeend', '<i class="hs-in">' + ico(S.s.k, 0.8) + '</i>');
          var tk = $('#hsTok'); if (tk) tk.innerHTML = '';
          say('맞아요! <b>' + esc((ERAS[e] || {}).name) + '</b> 칸이에요. ' + (S.s.when ? '(' + esc(S.s.when) + ')' : ''), 'happy');
          later(placeWhere, 1700); return;
        }
        P.tries++; beep('no'); shake(el); el.classList.add('no');
        if (P.tries === 1) return say('음, 그 칸은 아니에요. <b>' + esc(S.s.ago) + '</b>' + (window.HistRoom.josa.has(S.s.ago) ? '이' : '가') + ' 들어가는 칸을 찾아봐요. 숫자를 잘 봐요!', 'think');
        P.done = true;
        var right = body.querySelector('[data-drop="e' + S.s.era + '"]'); right.classList.add('got', 'ans'); right.insertAdjacentHTML('beforeend', '<i class="hs-in">' + ico(S.s.k, 0.8) + '</i>');
        var tk2 = $('#hsTok'); if (tk2) tk2.innerHTML = '';
        say('괜찮아요. <b>' + esc((ERAS[S.s.era] || {}).name) + '</b> 칸이었어요!', '');
        $('#hsAfter').innerHTML = '<button class="hx-btn go" type="button" data-act="towhere">어디인지 찾기 ▶</button>';
        return;
      }
      var i = +t.slice(1), sp = P.spots[i];
      if (sp[2]) { P.done = true; beep('fan'); landPin(el); return; }
      P.tries++; beep('no'); shake(el); el.classList.add('no'); el.disabled = true;
      if (P.tries === 1 && S.s.place.hint) return say('💡 ' + S.s.place.hint, 'think');
      if (P.tries === 1) return say('거기는 아니에요. 다른 <b>?</b> 를 골라 봐요', 'think');
      P.done = true;
      var k = 0; for (; k < P.spots.length; k++) if (P.spots[k][2]) break;
      landPin(body.querySelector('[data-drop="s' + k + '"]'), true);
    }
    function landPin(el, shown) {
      var s = S.s, others = body.querySelectorAll('.hs-spot'); for (var j = 0; j < others.length; j++) if (others[j] !== el) others[j].classList.add('gone');
      $('#hsMap').classList.add('found');
      el.classList.add('got'); el.innerHTML = '<i>' + ico(s.k, 0.9) + '</i><span>' + esc(s.place.name) + '</span>';
      var tk = $('#hsTok'); if (tk) tk.innerHTML = '';
      say((shown ? '여기였어요! ' : '딩동댕! ') + '<b>' + esc(s.place.name) + '</b>' + (s.place.say ? ' — ' + s.place.say : ''), 'happy');
      var lk = bgBtn(s);
      $('#hsAfter').innerHTML = '<div class="hs-done">' + '<button class="hx-btn go" type="button" data-act="after">🏺 유물 찾기 ▶</button>' + lk + '</div>';
      var g = $('#hsAfter .hx-btn.go'); if (g) g.focus();
    }

    /* ---------- 끌어 놓기 ---------- */
    on(body, 'pointerdown', function (e) {
      if (!P || P.done || (e.button != null && e.button > 0)) return;
      var it = e.target.closest('[data-drag]'); if (!it) return;
      drag = { el: it, x: e.clientX, y: e.clientY, on: false };
    });
    on(document, 'pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (dx * dx + dy * dy < 100) return;
        drag.on = true;
        var r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true);
        g.className += ' hx-ghost hs-ghost'; g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
        drag.ox = e.clientX - r.left; drag.oy = e.clientY - r.top;
        host.querySelector('.hx').appendChild(g); drag.ghost = g; drag.el.classList.add('lift');
      }
      drag.ghost.style.left = (e.clientX - drag.ox) + 'px'; drag.ghost.style.top = (e.clientY - drag.oy) + 'px';
      var hov = document.elementFromPoint(e.clientX, e.clientY), t = hov && hov.closest ? hov.closest('[data-drop]') : null, olds = body.querySelectorAll('.hov');
      for (var k = 0; k < olds.length; k++) if (olds[k] !== t) olds[k].classList.remove('hov');
      if (t) t.classList.add('hov');
    });
    function endDrag(e, cancel) {
      if (!drag) return;
      var d = drag; drag = null; if (!d.on) return;
      noClickUntil = Date.now() + 350;
      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      d.el.classList.remove('lift');
      var hv = body.querySelectorAll('.hov'); for (var k = 0; k < hv.length; k++) hv[k].classList.remove('hov');
      if (cancel) return;
      var under = document.elementFromPoint(e.clientX, e.clientY), t = under && under.closest ? under.closest('[data-drop]') : null;
      if (t && !t.disabled) drop(t.getAttribute('data-drop'));
    }
    on(document, 'pointerup', function (e) { endDrag(e); });
    on(document, 'pointercancel', function (e) { endDrag(e, true); });

    /* ---------- 누르기 ---------- */
    on(host, 'click', function (e) {
      if (Date.now() < noClickUntil) return;
      var pt = e.target.closest('[data-part]');
      if (pt && S && S.deep && /^w:/.test(pt.getAttribute('data-part'))) return showWord(pt.getAttribute('data-part').slice(2));
      if (pt && Q && cur() && cur().type === 'pick' && pt.closest('#hxQ')) return answer(pt.getAttribute('data-part'));
      var b = e.target.closest('[data-act],[data-story],[data-side],[data-ask],[data-ch],[data-drop],[data-look],[data-dq],[data-q]');
      if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.q && QG) return QG.click(d.q, b);
      if (d.story) return start(d.story);
      if (d.side) { mapSide = d.side; var r = rec(); r.side = mapSide; ctx.save('hist_story', r); var bd = $('#hsBoard'), y = bd ? bd.scrollTop : 0; board(); bd = $('#hsBoard'); if (bd) bd.scrollTop = y; return; }
      if (d.ask != null && S && view === 'scene') { if (S.asked[S.si] != null) return; S.asked[S.si] = +d.ask; beep('put'); return scene(); }
      if (d.look != null && S && view === 'dscene') return look(+d.look);
      if (d.dq != null && Q && Q.deep) return danswer(+d.dq);
      if (d.ch != null && Q) return answer(d.ch);
      if (d.drop && P) return drop(d.drop);
      switch (d.act) {
        case 'sound': ctx.fxSet(!ctx.fxOn()); return view === 'today' ? today() : view === 'museum' ? museum() : board();
        case 'today': return today();
        case 'museum': return museum();
        case 'after': return after();
        case 'enough': museum(); toast('오늘 탐험 끝! 내일 또 만나요!'); return;
        case 'link': return startLink(+d.link);
        case 'board': return board();
        case 'deep': return startDeep();
        case 'dnext': S.si++; return dscene();
        case 'dprev': S.si--; return dscene();
        case 'todquiz': return startDeepQuiz();
        case 'nextdq': return nextDQ();
        case 'listen': view = 'scene'; return scene();
        case 'next': S.si++; return scene();
        case 'prev': S.si--; return scene();
        case 'toquiz': return startQuiz();
        case 'nextq': return nextQ();
        case 'toplace': return trans();
        case 'skiptrans': clearTimers(); return placeWhen();
        case 'towhere': return placeWhere();
        case 'tohist': return ctx.toHist && ctx.toHist(S.s.link.k + ':' + S.s.link.n);
      }
    });

    on(host, 'keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('hs-w')) { e.preventDefault(); e.target.click(); } });
    today();
    return function () {
      clearTimers(); if (toastT) clearTimeout(toastT);
      if (drag && drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
      for (var i = 0; i < offs.length; i++) offs[i]();
      host.innerHTML = '';
    };
  }

  window.HistHub = { mount: mountHub };
  window.StoryRoom = { mount: mountStory, _t: { stageInfo: stageInfo, KID_WHEN: KID_WHEN } };
})();
