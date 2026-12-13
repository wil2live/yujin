/* 두 사람 판놀이 공통 틀(2026-11-28) — 오목 · 바둑 · 장기가 같이 씀.
   처음 화면(자리 고르기 · 판 고르기 · 이어 하기 · 함께하던 판), 옆 칸(두 사람 · 차례 · 무르기 · 쉬기 · 판 돌리기),
   끝 화면(별), 컴퓨터 차례, 리모컨 · 자판(화살표 · 확인 · Esc), 함께하기(js/netplay.js)까지 여기서 함.
   놀이마다 규칙 S 만 넘김:
     id, title, titleHTML, lineup, rules[], side[{name, short, icon}], opts[{key, label, choices[{v, t}], def}]
     init(o) → s, turn(s) → 0|1, apply(s, m) → {s, msg, cap}, end(s, G) → null | {win: 0|1|null, why}
     mode 'place'(누르면 놓기: can(s, q) → true | 안 되는 까닭) | 'move'(말 고르고 옮기기: own(s, q), targets(s, q) → [m])
     cpu(s, lv, G) → m, render(s, ui) → svg 속, view(s) → [w, h], grid(s) → {cols, rows}, card(s, i, G) → html,
     say(s, ui) → 안내, pass(쉬기 단추), passMsg, flip(판 돌리기), first(s) → 처음 커서 칸, cpuName{} */
window.PG_DUEL = function (host, ctx, S) {
  var CPU = S.cpuName || { easy: '컴퓨터(쉬움)', normal: '컴퓨터(보통)', hard: '컴퓨터(어려움)' };
  var BOT = { easy: '🙂', normal: '🤖', hard: '🦉' };
  var ID = S.id, G = null, timers = [], offs = [], ro = null, sel = null, tg = null, cur = null, cpuShow = null, busy = false;
  var help = ctx.load(ID + '_help', true), setup = ctx.load(ID + '_setup', null), localFlip = false, netRot = false;
  var opt = {};
  /* 급수 · 배우기(2026-11-29): S.ai 엔진이 있으면 컴퓨터는 급수(18급~1급) 하나로 고르고, 혼자 컴퓨터와 둘 때 힌트 · 평가 · 복기 · 승급전 */
  var GR = window.PG_GRADE, GM = !!(S.ai && window.PG_AI && PG_AI.has(S.ai) && GR), cg = setup && setup.cg != null ? setup.cg : null;
  var hintMv = null, rv = null, coach = '', aiBusy = false;
  function myG() { return GM ? GR.get(ctx, ID).g : 0; }
  function cgNow() { return cg != null ? cg : Math.min(GR.TOP, myG() + 1); }
  function dname(p) { return GM && p.kind === 'cpu' && p.lv === 'g' ? GR.cpuName(cgNow()) : p.name; }
  function gradeName(p) { return GM && p.kind === 'p' && p.id === ctx.me ? ' <small class="du-gr">' + GR.name(myG()) + '</small>' : ''; }
  (S.opts || []).forEach(function (o) { opt[o.key] = setup && setup.o && setup.o[o.key] != null ? setup.o[o.key] : o.def; });

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function iga(n) { var c = String(n).charCodeAt(String(n).length - 1); return n + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : c >= 0xAC00 && c <= 0xD7A3 ? '가' : '이(가)'); }
  function later(fn, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; busy = false; }
  function on(el, ev, fn) { el.addEventListener(ev, fn); offs.push(function () { el.removeEventListener(ev, fn); }); }
  function saveGame() { if (np.active()) { if (np.playing()) np.push(G); return; } ctx.save(ID + '_game', G && !G.over ? G : null); }

  host.innerHTML = '<div class="du du-' + ID + '"><div class="du-body" id="duBody"></div><div class="du-toast" id="duToast" hidden></div></div>';
  var box = host.firstChild, body = host.querySelector('#duBody'), toastEl = host.querySelector('#duToast'), toastT = null;
  function toast(msg, ms) {
    toastEl.innerHTML = msg; toastEl.hidden = false;
    if (toastT) clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.hidden = true; }, ms || 1800);
  }
  var beepAc = null;
  function beep(hi) {
    if (!ctx.fxOn()) return;
    try {
      beepAc = beepAc || new (window.AudioContext || window.webkitAudioContext)();
      var o = beepAc.createOscillator(), g = beepAc.createGain(), t = beepAc.currentTime;
      o.type = 'triangle'; o.frequency.value = hi ? 880 : 520;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.15, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .12);
      o.connect(g); g.connect(beepAc.destination); o.start(t); o.stop(t + .14);
    } catch (e) {}
  }

  function newGame(seats, o) {
    var oo = o || opt, s = S.init(oo);
    return { seats: seats.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; return c; }), o: oo, s: s, moves: 0, hist: [], last: null, over: false, result: null, starGiven: false, practice: false, hints: 0 };
  }
  var np = PG_NETPLAY(ctx, {
    game: ID, title: S.title, startText: '시작하기', el: body, box: box, toast: toast,
    face: function (p) { return face(p); }, label: function (i) { return S.side[i].icon + '<br>' + S.side[i].name; },
    newGame: function (seats) { return newGame(seats, G ? G.o : opt); }, cur: function (g) { return S.turn(g.s); }, turnKey: function (g) { return g.moves; },
    state: function () { return G; },
    onGame: function (g, fresh) {
      clearTimers(); closeOver();
      if (fresh || !G) startGame(g, true);
      else { G = g; sel = null; tg = null; cpuShow = null; }
      if (G.over) return finish(G.result, true);
      if (!fresh) beginTurn();
    },
    onLobby: function () { clearTimers(); G = null; sel = null; },
    onExit: function () { showSetup(); }
  });

  /* ----- 자리 고르기 ----- */
  function seatOptions() {
    var list = [], ppl = ctx.people();
    for (var i = 0; i < ppl.length; i++) list.push({ kind: 'p', id: ppl[i].id, name: ppl[i].name, avatar: ppl[i].avatar });
    np.options().forEach(function (o) { list.push(o); });
    if (GM) list.push({ kind: 'cpu', lv: 'g', name: '컴퓨터' });
    else ['easy', 'normal', 'hard'].forEach(function (lv) { list.push({ kind: 'cpu', lv: lv, name: CPU[lv] }); });
    return list;
  }
  function sameSeat(a, b) { return a.kind === b.kind && (a.kind === 'p' ? a.id === b.id : a.kind === 'r' ? a.uid === b.uid : a.lv === b.lv); }
  function freshSeats(old) {
    var opts = seatOptions(), out = [], me = null, easy = null, i;
    for (i = 0; i < opts.length; i++) { if (opts[i].kind === 'p' && opts[i].id === ctx.me) me = opts[i]; if (opts[i].kind === 'cpu' && (opts[i].lv === 'easy' || opts[i].lv === 'g')) easy = opts[i]; }
    for (i = 0; i < 2; i++) {
      var keep = null;
      if (old && old[i]) for (var j = 0; j < opts.length; j++) if (sameSeat(opts[j], old[i])) keep = opts[j];
      out.push(keep || (i === 0 ? me || opts[0] : easy));
    }
    return out;
  }
  var draft = freshSeats(setup && setup.seats), pickOpen = null, focusSeat = null;
  function face(p) { return p.kind !== 'cpu' ? ctx.avatar(p.avatar, 'mini') : '<span class="du-bot">' + (GR ? GR.bot(p.lv === 'g' && GM ? 'g' + cgNow() : p.lv) : BOT[p.lv]) + '</span>'; }

  function showSetup() {
    clearTimers(); G = null; sel = null; tg = null; cpuShow = null; rv = null; hintMv = null; coach = ''; closeOver();
    if (ro) { ro.disconnect(); ro = null; }
    var saved = ctx.load(ID + '_game', null), i;
    var h = '<div class="du-setup"><h1>' + (S.titleHTML || esc(S.title)) + '</h1>' + (S.lineup ? '<div class="du-lineup">' + S.lineup + '</div>' : '') +
      '<ol class="du-rules">' + S.rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>';
    (S.opts || []).forEach(function (o) {
      h += '<div class="du-row"><span class="du-lbl">' + o.label + '</span>';
      o.choices.forEach(function (c) { h += '<button class="du-opt' + (opt[o.key] === c.v ? ' on' : '') + '" type="button" data-opt="' + o.key + '" data-v="' + c.v + '">' + c.t + '</button>'; });
      h += '</div>';
    });
    if (S.optPreview) h += '<div class="du-optprev">' + S.optPreview(opt) + '</div>';
    if (S.optNote) h += '<p class="du-why">' + S.optNote + '</p>';
    h += '<div class="du-seats">';
    for (i = 0; i < 2; i++) {
      var open = pickOpen === i;
      h += '<div class="du-seat' + (open ? ' open' : '') + '"><span class="du-col">' + S.side[i].icon + '<em>' + S.side[i].name + (i ? '' : '<small>먼저</small>') + '</em></span>' +
        '<div class="du-seat-w"><button class="du-seat-b" type="button" data-seat="' + i + '" aria-expanded="' + open + '">' + face(draft[i]) + '<span>' + esc(dname(draft[i])) + gradeName(draft[i]) + '</span><i>' + (open ? '▲' : '▼') + '</i></button>';
      if (open) {
        var opts = seatOptions();
        h += '<div class="du-who" role="listbox">';
        for (var j = 0; j < opts.length; j++) {
          var on1 = sameSeat(opts[j], draft[i]), oth = opts[j].kind !== 'cpu' && sameSeat(opts[j], draft[1 - i]);
          h += '<button class="du-who-o' + (on1 ? ' on' : '') + '" type="button" role="option" aria-selected="' + on1 + '" data-sp="' + i + ',' + j + '">' +
            face(opts[j]) + '<span>' + esc(dname(opts[j])) + (opts[j].tag ? ' <small>' + opts[j].tag + '</small>' : '') + '</span>' + (on1 ? '<i>✓</i>' : oth ? '<i>' + S.side[1 - i].name + '과 바꿈</i>' : '') + '</button>';
        }
        h += '</div>';
      }
      h += '</div></div>';
    }
    if (GM && (draft[0].lv === 'g' || draft[1].lv === 'g')) {
      var mg = myG(), c0 = cgNow(), kd = GR.kind(mg, c0), meIn = (draft[0].kind === 'p' && draft[0].id === ctx.me) || (draft[1].kind === 'p' && draft[1].id === ctx.me);
      h += '<div class="du-row du-grow"><span class="du-lbl">컴퓨터 급수</span><button class="du-opt" type="button" data-act="cg-"' + (c0 <= 0 ? ' disabled' : '') + ' aria-label="급수 낮추기">◀</button><b class="du-cg">' + GR.name(c0) + '</b>' +
        '<button class="du-opt" type="button" data-act="cg+"' + (c0 >= GR.TOP ? ' disabled' : '') + ' aria-label="급수 높이기">▶</button>' + (meIn ? '<span class="du-gtag ' + kd + '">' + GR.kindName(kd) + '</span>' : '') + '</div>' +
        (meIn ? '<p class="du-gnote">' + GR.status(ctx, ID) + (S.gradeOK && !S.gradeOK(opt) ? '<br><b>' + S.gradeWhy + '</b>' : '') + '</p>' : '');
    }
    var remote = np.hasRemote(draft);
    h += '</div><div class="du-go-row"><button class="du-btn" type="button" data-act="swapc">⇅ ' + S.side[0].short + ' · ' + S.side[1].short + ' 바꾸기</button><span class="du-sp"></span>' +
      (saved && saved.seats && !remote ? '<button class="du-btn" type="button" data-act="resume">하던 판 이어 하기</button>' : '') + np.rejoinBtn('du-btn') +
      '<button class="du-btn go" type="button" data-act="start">' + (remote ? '초대하고 대기실로 ▶' : '시작하기') + '</button></div>' +
      (remote ? '<p class="du-why">접속 중인 사람을 고르면 그 사람 화면에 초대가 가요. 들어오면 시작해요.</p>' : '') + '</div>';
    body.className = 'du-body at-setup';
    body.innerHTML = h;
    var b = pickOpen != null ? body.querySelector('.du-who-o.on') || body.querySelector('.du-who-o') : focusSeat != null ? body.querySelector('[data-seat="' + focusSeat + '"]') : body.querySelector('.du-btn.go');
    focusSeat = null;
    if (b) b.focus();
  }

  /* ----- 놀이 화면 ----- */
  function turn() { return S.turn(G.s); }
  function seat() { return G.seats[turn()]; }
  function humanTurn() { return G && !G.over && !busy && seat().kind === 'p' && np.mine(seat()); }
  function flipped() {
    if (!S.flip) return false;
    if (np.active()) { var me1 = G.seats[1].ctrl === ctx.uid && G.seats[0].ctrl !== ctx.uid; return me1 !== netRot; }
    return localFlip;
  }
  function startGame(g, fromNet) {
    clearTimers(); closeOver();
    G = g; sel = null; tg = null; cpuShow = null; cur = null; rv = null; hintMv = null; coach = ''; aiBusy = false;
    var v = S.view(G.s);
    body.className = 'du-body at-game';
    body.innerHTML = '<div class="du-left" id="duLeft"><svg class="du-board" id="duBoard" tabindex="0" aria-label="' + esc(S.title) + ' 판" viewBox="0 0 ' + v[0] + ' ' + v[1] + '"></svg></div><div class="du-side" id="duSide"></div>';
    if (ro) ro.disconnect();
    if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(body.querySelector('#duLeft')); }
    fit();
    if (!fromNet) saveGame();
    beginTurn();
  }
  function fit() {
    var left = body.querySelector('#duLeft'), svg = body.querySelector('#duBoard');
    if (!left || !svg || !G) return;
    var v = S.view(G.s), k = Math.min(left.clientWidth / v[0], left.clientHeight / v[1]);
    if (!(k > 0)) return;
    svg.setAttribute('width', Math.floor(v[0] * k));
    svg.setAttribute('height', Math.floor(v[1] * k));
  }
  function ui() { return { sel: sel, tg: tg, cur: cur, last: cpuShow || G.last, help: help, flip: flipped(), mine: humanTurn(), over: G.over, hint: hintMv }; }
  function drawBoard() {
    var svg = body.querySelector('#duBoard'); if (!svg || !G) return;
    if (rv && rv.ready && rv.pick.length) { var it = rv.pick[rv.k]; svg.innerHTML = S.render(it.s, { sel: null, tg: null, cur: null, last: it.m, help: false, flip: flipped(), mine: false, over: true, hint: it.best }); return; }
    svg.innerHTML = S.render(G.s, ui());
  }
  function playerCard(i) {
    var p = G.seats[i], now = !G.over && turn() === i;
    return '<div class="du-pl' + (now ? ' now' : '') + '"><div class="du-pl-h">' + S.side[i].icon + face(p) + '<span class="du-pl-n">' + esc(p.name) + gradeName(p) + '</span>' +
      (now ? '<span class="du-pl-t">차례</span>' : '') + '</div><div class="du-pl-m">' + (S.card ? S.card(G.s, i, G) : '') + '</div></div>';
  }
  /* ----- 배우기(혼자 컴퓨터와): 힌트 · 방금 수 평가 · 복기 ----- */
  function learn() { return GM && G && !np.active() && (G.seats[0].kind === 'p') !== (G.seats[1].kind === 'p'); }
  function mySide() { return G.seats[0].kind === 'p' ? 0 : 1; }
  function lastMine() { var hs = mySide(); for (var i = G.hist.length - 1; i >= 0; i--) if (G.hist[i].who === hs && G.hist[i].m && !G.hist[i].m.pass) return G.hist[i]; return null; }
  function mvText(s, m) { return S.mvText && m ? S.mvText(s, m) : ''; }
  function askHint() {
    if (!humanTurn() || G.hints >= 3 || aiBusy) return;
    var g0 = G, mv = G.moves;
    G.hints++; G.practice = true; aiBusy = true; coach = '💡 생각하는 중…'; drawSide();
    PG_AI.ask(S.ai, 'analyze', [G.s, 1000]).then(function (a) {
      aiBusy = false; if (G !== g0 || G.moves !== mv) return;
      hintMv = a && a.best && !a.best.pass ? a.best : null;
      coach = hintMv ? '💡 <b>초록 점선</b>이 추천 수예요' + (mvText(G.s, hintMv) ? ' — ' + mvText(G.s, hintMv) : '') + '. 힌트를 쓴 판은 급수에 안 들어가요.' : (a && a.best && a.best.pass ? '💡 지금은 쉬기(한 수 넘김)가 좋아 보여요.' : '추천할 수를 못 찾았어요.');
      saveGame(); draw();
    }, function () { aiBusy = false; coach = '지금은 힌트를 볼 수 없어요.'; drawSide(); });
  }
  function askJudge() {
    var e = lastMine(); if (!e || aiBusy) return;
    var g0 = G, mv = G.moves;
    aiBusy = true; coach = '🔍 방금 둔 수를 살펴보는 중…'; drawSide();
    PG_AI.ask(S.ai, 'evalMove', [e.s, e.m, 1200]).then(function (r) {
      aiBusy = false; if (G !== g0 || G.moves !== mv) return;
      coach = r ? '🔍 ' + GR.LABEL[r.label] + (r.same ? ' 컴퓨터도 같은 수를 골랐어요.' : r.label === 'good' ? '' : ' 그때 더 좋은 수: ' + mvText(e.s, r.best) + ' — 끝나고 [복기]에서 판으로 볼 수 있어요.') : '이 수는 평가할 수 없어요.';
      drawSide();
    }, function () { aiBusy = false; coach = '지금은 평가할 수 없어요.'; drawSide(); });
  }
  function startReview() {
    var hs = mySide(), list = [], i;
    for (i = 0; i < G.hist.length; i++) if (G.hist[i].who === hs && G.hist[i].m && !G.hist[i].m.pass) list.push({ e: G.hist[i], no: i + 1 });
    list = list.slice(-20);
    if (!list.length) return toast('복기할 수가 없어요');
    closeOver();
    var g0 = G, k = 0, ms = S.ai === 'baduk' ? 600 : 400;
    rv = { items: [], todo: list.length, done: 0, ready: false, k: 0, pick: [] }; draw();
    (function next() {
      if (G !== g0 || !rv) return;
      if (k >= list.length) {
        rv.pick = rv.items.filter(function (x) { return x.label === 'bad' || x.label === 'blunder'; }).sort(function (a, b) { return b.loss - a.loss; }).slice(0, 3).sort(function (a, b) { return a.no - b.no; });
        rv.ready = true; return draw();
      }
      var it = list[k++];
      PG_AI.ask(S.ai, 'evalMove', [it.e.s, it.e.m, ms]).then(function (r) {
        if (!rv) return;
        if (r) rv.items.push({ s: it.e.s, m: it.e.m, best: r.best, loss: r.loss, label: r.label, same: r.same, no: it.no });
        rv.done = k; drawSide(); next();
      }, function () { if (rv) { rv.done = k; next(); } });
    })();
  }
  function reviewSide() {
    var h = '<div class="du-rv"><h3>📝 복기</h3>';
    if (!rv.ready) h += '<p>내가 둔 수를 살펴보는 중… <b>' + rv.done + ' / ' + rv.todo + '</b></p>';
    else {
      var cnt = { good: 0, ok: 0, bad: 0, blunder: 0 };
      rv.items.forEach(function (x) { cnt[x.label]++; });
      var sum = '<p class="du-rv-sum">좋은 수 ' + cnt.good + ' · 괜찮은 수 ' + cnt.ok + ' · 아쉬운 수 ' + cnt.bad + ' · 큰 실수 ' + cnt.blunder + '</p>';
      if (!rv.pick.length) h += '<p>큰 실수 없이 잘 두었어요! 👍</p>' + sum;
      else {
        var it = rv.pick[rv.k];
        h += '<p><b>' + it.no + '번째 수</b> — ' + GR.LABEL[it.label] + '</p><p class="du-rv-k"><i class="du-k mine"></i>내가 둔 곳 <i class="du-k best"></i>더 좋은 곳' + (mvText(it.s, it.best) ? ': ' + mvText(it.s, it.best) : '') + '</p>' + sum +
          '<div class="du-ctl"><button class="du-btn" type="button" data-act="rv-"' + (rv.k ? '' : ' disabled') + '>◀</button><span class="du-rv-n">' + (rv.k + 1) + ' / ' + rv.pick.length + '</span><button class="du-btn" type="button" data-act="rv+"' + (rv.k < rv.pick.length - 1 ? '' : ' disabled') + '>▶</button></div>';
      }
    }
    return h + '<div class="du-ctl"><button class="du-btn go" type="button" data-act="rvx">복기 끝</button></div></div>';
  }
  function drawSide() {
    var side = body.querySelector('#duSide');
    if (!G || !side) return;
    if (ctx.turn && !G.over) ctx.turn(seat());
    if (rv) { side.innerHTML = reviewSide(); return; }
    var t = turn(), sp = seat(), top = flipped() ? 0 : 1, h = '<div class="du-players">' + playerCard(top) + playerCard(1 - top) + '</div>';
    if (G.over) {
      h += '<div class="du-turn done">끝났어요</div><div class="du-ctl"><button class="du-btn" type="button" data-act="setup">처음 화면</button>' +
        (!np.active() || np.host() ? '<button class="du-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div>';
    } else {
      var away = np.active() && !np.mine(sp), warn = S.warn ? S.warn(G.s) : '';
      h += '<div class="du-turn s' + t + (warn ? ' warn' : '') + '">' + (warn ? warn + ' ' : '') + esc(sp.name) + (sp.kind === 'cpu' ? ' 생각 중…' : away ? ' 차례 — 기다려요' : ' 차례') + '<small>' + S.side[t].name + '</small></div>';
      h += '<div class="du-say">' + (away ? (G.lastMsg ? '방금: ' + G.lastMsg : '상대가 두면 여기에 바로 보여요.') : humanTurn() ? S.say(G.s, ui()) : '') + '</div>';
      h += '<div class="du-ctl">' + (S.pass ? '<button class="du-btn" type="button" data-act="pass"' + (humanTurn() ? '' : ' disabled') + '>' + (S.passLabel || '쉬기(한 수 넘김)') + '</button>' : '') +
        (np.active() ? '' : '<button class="du-btn" type="button" data-act="undo"' + (canUndo() ? '' : ' disabled') + '>↶ 무르기</button>') +
        (S.flip ? '<button class="du-btn" type="button" data-act="rot">⟲ 판 돌리기</button>' : '') +
        (S.resign ? '<button class="du-btn du-resign" type="button" data-act="resign"' + (humanTurn() ? '' : ' disabled') + '>🏳 기권</button>' : '') + '</div>';
      if (learn()) {
        var hm = humanTurn() && !aiBusy;
        h += '<div class="du-coach">' + (coach ? '<p class="du-coach-m">' + coach + '</p>' : '') + '<div class="du-ctl">' +
          '<button class="du-btn" type="button" data-act="hint"' + (hm && G.hints < 3 ? '' : ' disabled') + '>💡 힌트 <small>' + (3 - G.hints) + '번</small></button>' +
          '<button class="du-btn" type="button" data-act="judge"' + (hm && lastMine() ? '' : ' disabled') + '>🔍 방금 둔 수 평가</button></div></div>';
      }
    }
    h += '<div class="du-sys"><label class="du-help"><input type="checkbox" data-act="help"' + (help ? ' checked' : '') + '> ' + (S.helpLabel || '도움 표시') + '</label>' +
      '<button class="du-btn small" type="button" data-act="setup">' + (np.active() ? '판에서 나가기' : '처음 화면') + '</button></div>' + np.tag();
    var a = document.activeElement, key = a && side.contains(a) ? a.getAttribute('data-act') : null;
    side.innerHTML = h;
    if (key) { var f = side.querySelector('[data-act="' + key + '"]'); if (f && !f.disabled) f.focus(); }
  }
  function draw() { drawBoard(); drawSide(); }
  function canUndo() {
    if (!G || G.over || !humanTurn() || !G.hist.length || np.active()) return false;
    for (var i = G.hist.length - 1; i >= 0; i--) if (G.seats[S.turn(G.hist[i].s)].kind === 'p') return true;
    return false;
  }
  function undo() {
    if (!canUndo()) return;
    do { var e = G.hist.pop(); G.s = e.s; G.last = e.last; G.moves--; } while (G.hist.length && G.seats[S.turn(G.s)].kind !== 'p');
    sel = null; tg = null; hintMv = null; coach = '';
    if (learn()) G.practice = true;
    saveGame(); toast('한 수 물렀어요' + (learn() ? ' — 무르기를 쓴 판은 급수에 안 들어가요' : ''), 2200); draw();
  }
  function commit(m) {
    var who = seat(), r = S.apply(G.s, m);
    if (!r) return;
    if (!np.active()) { G.hist.push({ s: G.s, last: G.last, m: m, who: S.turn(G.s) }); if (G.hist.length > 120) G.hist.shift(); }   /* 무르기용(함께하는 판은 무르기 없음 · 저장 크기 줄임) */
    G.s = r.s; G.last = r.last || m; G.moves++;
    sel = null; tg = null; cpuShow = null; hintMv = null; coach = '';
    beep(!!r.cap);
    if (r.msg) toast(esc(who.name) + ' · ' + r.msg, 1700);
    var v = S.end(G.s, G);
    if (np.active()) {
      np.note(G, esc(who.name) + (r.note ? ': ' + r.note : ''));
      if (v) { G.over = true; G.result = v; saveGame(); return finish(v, true); }
    }
    saveGame();
    if (v) return finish(v);
    beginTurn();
  }
  function beginTurn() {
    if (!G || G.over) return;
    busy = false;
    var p = seat();
    if (p.kind === 'cpu' && np.mine(p)) {
      busy = true; draw();
      var g0 = G, mv0 = G.moves;
      later(function () {
        var t0 = Date.now();
        function got(m) {
          if (G !== g0 || G.moves !== mv0 || G.over) return;
          if (!m) { busy = false; return finish(S.end(G.s, G) || { win: 1 - turn(), why: '둘 곳이 없어요.' }); }
          cpuShow = m.show || m; drawBoard();
          later(function () { busy = false; if (!S.apply(G.s, m)) m = S.cpu(G.s, p.lv, G); if (m) commit(m); }, Math.max(250, 650 - (Date.now() - t0)));
        }
        if (S.ai && window.PG_AI && PG_AI.has(S.ai)) PG_AI.ask(S.ai, 'move', [G.s, p.lv]).then(got, function () { got(S.cpu(G.s, p.lv, G)); });   /* 화면 밖에서 생각 */
        else got(S.cpu(G.s, p.lv, G));
      }, 400);
      return;
    }
    draw();
    if (humanTurn() && document.activeElement === document.body) { var svg = body.querySelector('#duBoard'); if (svg) svg.focus(); }
  }
  function closeOver() { var ov = body.querySelector('.du-over'); if (ov) ov.parentNode.removeChild(ov); }
  function finish(v, remote) {
    G.over = true; G.result = v; sel = null; tg = null; cpuShow = null; busy = false; closeOver();
    var star = false, hasHuman = (G.seats[0].kind === 'p' && np.mine(G.seats[0])) || (G.seats[1].kind === 'p' && np.mine(G.seats[1]));
    if (v.resign && G.moves < 10) hasHuman = false;   /* 10수 안에 기권하면 별 없음(바로 기권해 별 받기 막음) */
    if (np.active()) { if (!remote) saveGame(); if (hasHuman && np.starOnce(G)) { ctx.addStars('play', 1); star = true; } }
    else { if (hasHuman && !G.starGiven) { G.starGiven = true; ctx.addStars('play', 1); star = true; } ctx.save(ID + '_game', null); }
    var gmsg = '';
    if (learn() && !remote) {   /* 급수: 혼자 컴퓨터(급수)와, 힌트 · 무르기 없이 둔 판만 */
      var hs = mySide(), c = GR.cpuIdx(G.seats[1 - hs].lv);
      if (G.seats[hs].id === ctx.me && c >= 0) {
        if (G.graded) gmsg = G.graded;
        else if (G.practice) gmsg = '힌트나 무르기를 쓴 연습 판이라 급수에는 안 들어가요.';
        else if (S.gradeOK && !S.gradeOK(G.o)) gmsg = S.gradeWhy;
        else gmsg = GR.record(ctx, ID, c, v.win === hs ? 1 : v.win == null ? .5 : 0).msg;
        G.graded = gmsg;
      }
    }
    draw();
    var title = v.win != null ? esc(G.seats[v.win].name) + ' 승리!' : '비겼어요!';
    var big = ctx.cheer ? ctx.cheer(v.win != null ? [G.seats[v.win]] : G.seats, G.seats) : '';
    var h = '<div class="du-over"><div class="du-over-b"><h2>' + title + '</h2>' + big + (v.win != null ? '<div class="du-winp">' + S.side[v.win].icon + (big && G.seats[v.win].kind !== 'cpu' ? '' : face(G.seats[v.win])) + '</div>' : '') +
      '<p class="du-why">' + v.why + '</p>' + (gmsg ? '<p class="du-gmsg">' + gmsg + '</p>' : '') + (star ? '<p class="du-star"><i class="pg-star play"></i>놀이 별 1개를 받았어요</p>' : '') +
      (learn() && G.hist.length ? '<div class="du-ctl"><button class="du-btn" type="button" data-act="review">📝 복기 — 아쉬운 수 다시 보기</button></div>' : '') +
      (np.active() && !np.host() ? '<p class="du-why">방장이 [한 판 더]를 누르면 바로 시작해요</p>' : '') +
      '<div class="du-ctl"><button class="du-btn" type="button" data-act="look">판 보기</button><button class="du-btn" type="button" data-act="setup">처음 화면</button>' +
      (!np.active() || np.host() ? '<button class="du-btn go" type="button" data-act="again">한 판 더</button>' : '') + '</div></div></div>';
    var ov = document.createElement('div'); ov.innerHTML = h; body.appendChild(ov.firstChild);
    var gb = body.querySelector('.du-over .go') || body.querySelector('.du-over .du-btn'); if (gb) gb.focus();
  }

  /* 칸 누르기 */
  function tap(q) {
    if (!humanTurn()) { if (G && !G.over && np.active() && !np.mine(seat())) toast('상대 차례예요. 기다려요'); return; }
    cur = q;
    if (S.mode === 'place') {
      var ok = S.can(G.s, q);
      if (ok === true) return commit({ q: q });
      toast(ok || '거기에는 놓을 수 없어요');
      return drawBoard();
    }
    if (sel != null && tg) for (var i = 0; i < tg.length; i++) if (tg[i].to === q) return commit(tg[i]);
    if (S.own(G.s, q)) {
      if (sel === q) { sel = null; tg = null; } else { sel = q; tg = S.targets(G.s, q); }
      return draw();
    }
    if (sel != null) toast(S.noMove ? S.noMove(G.s, q) : '거기로는 갈 수 없어요');
    else toast(S.pickFirst || '먼저 움직일 말을 누르세요');
  }

  /* ----- 누르기 ----- */
  on(host, 'click', function (e) {
    var b = e.target.closest('[data-seat],[data-sp],[data-act],[data-opt],[data-q]');
    if (!G && pickOpen != null && !e.target.closest('.du-seat.open')) {
      var was = pickOpen; pickOpen = null;
      if (!b) { focusSeat = was; return showSetup(); }
    }
    if (!b || b.disabled) return;
    var d = b.dataset || {};
    if (d.opt) { var o0 = null; (S.opts || []).forEach(function (o) { if (o.key === d.opt) o0 = o; }); o0.choices.forEach(function (c) { if (String(c.v) === d.v) opt[d.opt] = c.v; }); return showSetup(); }
    if (d.seat) {
      var si = +d.seat;
      if (pickOpen === si) { pickOpen = null; focusSeat = si; } else pickOpen = si;
      return showSetup();
    }
    if (d.sp) {
      var pk = d.sp.split(','), pi = +pk[0], op = seatOptions()[+pk[1]];
      if (op.kind !== 'cpu' && sameSeat(op, draft[1 - pi])) draft[1 - pi] = draft[pi];
      draft[pi] = op; pickOpen = null; focusSeat = pi;
      return showSetup();
    }
    if (d.act === 'cg-' || d.act === 'cg+') { cg = Math.max(0, Math.min(GR.TOP, cgNow() + (d.act === 'cg+' ? 1 : -1))); return showSetup(); }
    if (d.act === 'swapc') { draft = [draft[1], draft[0]]; pickOpen = null; return showSetup(); }
    if (d.act === 'again' && np.active()) { if (np.host()) np.again(); return; }
    if (d.act === 'start') {
      ctx.save(ID + '_setup', { seats: draft.map(function (s) { return s.kind === 'r' ? null : s; }), o: opt, cg: cg });
      var real = draft.map(function (s) { if (GM && s.kind === 'cpu' && s.lv === 'g') { var c = {}; for (var k in s) c[k] = s[k]; c.lv = 'g' + cgNow(); c.name = GR.cpuName(cgNow()); return c; } return s; });
      if (np.hasRemote(real)) return np.start(real);
      return startGame(newGame(real.map(function (s) { return { kind: s.kind, id: s.id, lv: s.lv, name: s.name, avatar: s.avatar }; })));
    }
    if (d.act === 'again') return startGame(newGame(G.seats, G.o));
    if (d.act === 'resume') { var sv = ctx.load(ID + '_game', null); if (sv) startGame(sv); return; }
    if (d.act === 'setup') {
      if (np.active()) { np.leave(G); return; }
      if (G && !G.over && G.moves > 0 && !confirm('지금 판은 저장해 두고 처음 화면으로 갈까요?')) return;
      return showSetup();
    }
    if (d.act === 'look') return closeOver();
    if (d.act === 'help' || !G) return;
    if (d.act === 'hint') return askHint();
    if (d.act === 'judge') return askJudge();
    if (d.act === 'review') return startReview();
    if (d.act === 'rv-' || d.act === 'rv+') { if (rv && rv.ready) { rv.k = Math.max(0, Math.min(rv.pick.length - 1, rv.k + (d.act === 'rv+' ? 1 : -1))); draw(); } return; }
    if (d.act === 'rvx') { rv = null; return draw(); }
    if (d.act === 'rot') { if (np.active()) netRot = !netRot; else localFlip = !localFlip; return draw(); }
    if (d.act === 'undo') return undo();
    if (d.act === 'resign') {   /* 기권(2026-12-01): 내 차례에 누르면 그 쪽이 짐. 함께하는 판은 끝난 판을 한 번에 저장 */
      if (!humanTurn() || !confirm('정말 기권할까요? 이 판은 지는 것으로 끝나요.')) return;
      var rt = turn(), rn = G.seats[rt].name, rv0 = { win: 1 - rt, resign: true, why: esc(rn) + iga(rn).slice(rn.length) + ' 기권했어요.' };
      if (np.active()) { np.note(G, esc(G.seats[rt].name) + ': 기권'); G.over = true; G.result = rv0; saveGame(); return finish(rv0, true); }
      return finish(rv0);
    }
    if (d.act === 'pass') {
      if (!humanTurn()) return;
      if (S.passAsk && !confirm(S.passAsk)) return;
      return commit({ pass: true });
    }
    if (d.q != null) tap(+d.q);
  });
  on(host, 'change', function (e) {
    if (e.target.dataset && e.target.dataset.act === 'help') { help = e.target.checked; ctx.save(ID + '_help', help); if (G) draw(); }
  });
  /* 리모컨 · 자판: 판에 초점이 있을 때 화살표로 칸 옮기기, 확인 = 그 칸 누르기, Esc = 고른 말 놓기 */
  on(document, 'keydown', function (e) {
    if (!G && pickOpen != null) {
      var os = [].slice.call(body.querySelectorAll('.du-who-o')), at = os.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); focusSeat = pickOpen; pickOpen = null; showSetup(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var nx = os[Math.max(0, Math.min(os.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]; if (nx) nx.focus(); }
      return;
    }
    if (!G || G.over) return;
    var svg = body.querySelector('#duBoard'), k = e.key;
    if (document.activeElement !== svg) return;
    var gd = S.grid(G.s), fl = flipped(), dv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k];
    if (dv) {
      e.preventDefault();
      if (cur == null) cur = sel != null ? sel : S.first ? S.first(G.s) : Math.floor(gd.rows / 2) * gd.cols + Math.floor(gd.cols / 2);
      else {
        var r = Math.floor(cur / gd.cols), c = cur % gd.cols, sr = fl ? -1 : 1;
        r = Math.max(0, Math.min(gd.rows - 1, r + dv[0] * sr)); c = Math.max(0, Math.min(gd.cols - 1, c + dv[1] * sr));
        cur = r * gd.cols + c;
      }
      drawBoard();
    } else if ((k === 'Enter' || k === ' ') && cur != null) { e.preventDefault(); tap(cur); }
    else if (k === 'Escape' && sel != null) { e.preventDefault(); sel = null; tg = null; draw(); }
  });

  var meOpt = null; seatOptions().forEach(function (o) { if (o.kind === 'p' && o.id === ctx.me) meOpt = o; });
  if (!np.boot(meOpt || seatOptions()[0])) showSetup();
  return function () {
    var wasNet = np.active();
    np.destroy();
    clearTimers(); if (toastT) clearTimeout(toastT);
    if (G && !G.over && !wasNet) saveGame();
    for (var i = 0; i < offs.length; i++) offs[i]();
    if (ro) ro.disconnect();
    host.innerHTML = '';
  };
};
/* 나무 결(입체 판, 2026-11-28): 엷은 물결 줄 몇 개 — 판마다 같은 모양이 되게 고정 값 */
window.PG_DUEL.grain = function (w, h) {
  var s = '', n = 9;
  for (var i = 0; i < n; i++) {
    var y = h * (i + .5) / n, a = 4 + (i * 7) % 9, b = 3 + (i * 5) % 7;
    s += '<path d="M8 ' + y.toFixed(1) + ' C' + (w * .25).toFixed(0) + ' ' + (y - a).toFixed(1) + ' ' + (w * .45).toFixed(0) + ' ' + (y + b).toFixed(1) + ' ' + (w * .62).toFixed(0) + ' ' + (y - 1).toFixed(1) +
      ' S' + (w * .9).toFixed(0) + ' ' + (y + a * .6).toFixed(1) + ' ' + (w - 8) + ' ' + (y - 2).toFixed(1) + '" class="om-grain"/>';
  }
  return s;
};
