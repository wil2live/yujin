/* 소리(2026-12-13): 효과음 PG_SOUND + 읽어 주기 PG_VOICE. 둘 다 켜고 끄기는 사람마다 저장(fx · voice, 처음은 켬).
   - 효과음: PG_SOUND.fx('ok' 맞힘 | 'no' 틀림 | 'put' 놓기 | 'tick' 넘기기 | 'key' 글쇠 | 'tap' 단추 | 'fan' 끝 · 승리 | 'star' 별).
     단추 소리(tap)는 다른 효과음이 같이 나면 스스로 쉼.
   - 읽어 주기: 미리 녹음한 문장(voice/<id>.mp3, 목록 voice/list.js)이 있으면 그것을, 없으면(점수 · 이름 · 아직 녹음 안 한 글) 기기 목소리(speechSynthesis)를 씀.
     녹음은 문장 하나가 파일 하나 — 글을 고치면 그 문장만 기기 목소리로 바뀌니 다시 녹음(docs\목소리 녹음 준비.md).
     놀이 자리(host)를 지켜보다가 화면에 '새로 나온 글'만 읽음(과목 파일은 고치지 않아도 됨 — 읽을 곳은 아래 READ).
     아이가 무엇을 눌러서 바뀌면 읽던 것을 멈추고 새 글을 읽고, 저절로 넘어간 화면이면 읽던 말을 마저 한 뒤 이어서 읽음.
     말풍선 · 문제 글을 누르면 그 화면을 다시 읽어 줌. */
(function () {
  var D = window.PG_STORE;

  /* =================== 효과음 =================== */
  var ac = null, lastFx = 0, lastBig = 0;
  /* [음, 사이(초), 길이, 크기, 모양] */
  var TONE = {
    ok: [[523, 659, 784], .1, .2, .2, 'triangle'], no: [[330, 262], .1, .2, .2, 'sine'], put: [[440, 587], .1, .2, .18, 'triangle'],
    tick: [[392], .1, .16, .16, 'triangle'], key: [[740], .1, .05, .05, 'triangle'], miss: [[233], .1, .1, .09, 'sine'], tap: [[620], .1, .06, .06, 'sine'],
    fan: [[523, 659, 784, 1047], .12, .26, .2, 'triangle'], star: [[784, 988, 1175, 1568], .09, .24, .17, 'triangle']
  };
  /* 예전에 과목마다 따로 끈 적이 있으면 그 뜻을 이어받음 */
  function fxOn() { return !!D.load('fx', D.load('math_sound', true) && D.load('sci_sound', true) && D.load('hist_sound', true)); }
  function audio() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended' && ac.resume) ac.resume();
    return ac;
  }
  function play(notes, gap, len, vol, type) {
    try {
      var a = audio();
      for (var k = 0; k < notes.length; k++) {
        var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + k * gap;
        o.type = type; o.frequency.value = notes[k];
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, len / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + len + .02);
      }
    } catch (e) {}
  }
  function fx(kind) {
    if (!fxOn()) return;
    var now = Date.now(), T = TONE[kind] || TONE.tick;
    if (kind === 'tap') { setTimeout(function () { if (lastFx < now) play.apply(null, T); }, 40); return; }
    if (kind === 'fan' || kind === 'star') { if (now - lastBig < 700) return; lastBig = now; }
    lastFx = now;
    play.apply(null, T);
  }
  window.PG_SOUND = { on: fxOn, set: function (v) { D.save('fx', !!v); }, fx: fx };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (b && !b.disabled) fx('tap');
  }, true);

  /* =================== 목소리 =================== */
  var SS = window.speechSynthesis, tts = !!(SS && window.SpeechSynthesisUtterance), voices = { ko: null, en: null }, known = false;
  function rank(v) { return /Natural/i.test(v.name) ? 3 : /Google|Online/i.test(v.name) ? 2 : /Yuna|SunHi|Premium|Enhanced/i.test(v.name) ? 1 : 0; }
  function best(all, re) { var l = all.filter(function (v) { return re.test(v.lang); }).sort(function (a, b) { return rank(b) - rank(a); }); return l[0] || null; }
  function loadVoices() {
    try { var all = SS.getVoices() || []; known = all.length > 0; voices.ko = best(all, /^ko/i); voices.en = best(all, /^en[-_]US/i) || best(all, /^en/i); } catch (e) {}
  }
  if (tts) { loadVoices(); try { SS.onvoiceschanged = loadVoices; } catch (e) {} }
  /* 녹음 목록: PG_REC = { v: 버전, rooms: { history: { d: 폴더, ids: 'id id …' }, korean: … } } — 공부방마다 안내 캐릭터의 목소리가 다름(2027-01-02 사용자 결정).
     자판 연습 · 놀이방처럼 자기 목소리가 없는 곳은 history 것을 같이 씀 */
  var RECS = {}, room = 'history', recN = 0, recV = (window.PG_REC || {}).v || '';
  (function (L) {
    for (var k in L) { var o = RECS[k] = { d: L[k].d || '', on: {} }; (L[k].ids || '').split(' ').forEach(function (x) { if (x) { o.on[x] = 1; recN++; } }); }
  })((window.PG_REC || {}).rooms || { history: window.PG_REC || {} });
  function recHas(id) { return !!(RECS[room] || RECS.history || { on: {} }).on[id]; }
  var can = tts || recN > 0;
  function speakable() { return tts && (!known || !!voices.ko); }
  function usable() { return recN > 0 || speakable(); }       /* 목소리 목록을 안 주는 기기는 일단 해 봄 */
  function on() { return can && !!D.load('voice', true); }

  /* ---- 글 → 읽기 좋은 말 ---- */
  function batchim(w) {
    var c = w.charCodeAt(w.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
    return /[013678]$/.test(w);
  }
  var UNIT = { cm: '센티미터', mm: '밀리미터', km: '킬로미터', m: '미터', kg: '킬로그램', g: '그램', mL: '밀리리터', L: '리터' };
  /* 숫자 없이 쓴 단위(몇 cm · L는 L끼리) · 도 · 톤 · 물음표 칸 · ㉠ — 한글 문장에서만. 2027-01-01 */
  var JOSA = { '는': '은', '를': '을', '예요': '이에요', '로': '으로', '가': '이' };
  function bare(s) {
    if (!/[가-힣]/.test(s)) return s;
    return s.replace(/(^|[\s가-힣])(cm|mm|km|kg|mL|m|g|L)(는|를|예요|로|가)?(?=$|[\s가-힣,.!?])/g, function (a, p, u, j) { return !j && p !== ' ' ? a : p + UNIT[u] + (/g$/.test(u) && j ? JOSA[j] : j || ''); })
      .replace(/(\d)\s*(°|℃)/g, '$1도').replace(/(\d)\s*t(?![a-zA-Z])/g, '$1톤')
      .replace(/(^|[\s가-힣.!?])\?(?=(에|는|의|를|가|와) )/g, function (a, p) { return p + (p && p !== ' ' ? ' ' : '') + '물음표'; })
      .replace(/㉠/g, '기역').replace(/㉡/g, '니은').replace(/㉢/g, '디귿').replace(/㉣/g, '리을');
  }
  var ORD = ['', '첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  /* 그림 글자 · 그림 바로 뒤에 조사가 붙으면 '이 그림' · 엑스로 읽음(한 묶음은 🍎🍐예요 → 한 묶음은 이 그림이에요). \uE000 = textOf 가 그림 자리에 둔 표. 2027-01-02 */
  var PICJ = { '는': '은', '를': '을', '가': '이', '와': '과', '예요': '이에요', '로': '으로', '로도': '으로도' };
  var PIC = /(?:(?:[\uE000\u2600-\u27BF\u2B50\u2B55\uFE0F\u200D]|[\uD83C-\uD83E][\uDC00-\uDFFF])+\s*)*(?:[\uE000\u2600-\u27BF\u2B50\u2B55\uFE0F\u200D]|[\uD83C-\uD83E][\uDC00-\uDFFF])(?:\s+(?=예요|이에요))?(은|는|을|를|이|가|과|와|의|에|로|으로|로도|도|만|예요|이에요)(?=[\s.,!?]|$)/g;
  function pics(s) {
    return s.replace(PIC, function (a, j) {
      if (/^[\u2715\u2716\u274C]/.test(a)) return '엑스' + j;
      if (/^\u2B55/.test(a)) return '동그라미' + j;
      return ' 이 그림' + (PICJ[j] || j);
    }).replace(/\uE000/g, '');
  }
  function words(s) {
    s = bare(pics(s).replace(/\u00a0/g, ' ')
      .replace(/^(\s*한 번에 맞힌 문제)\s*(\d+)\s*\/\s*(\d+)/, '$1 $3개 중에 $2개')
      .replace(/^.*[을를] 바르게 읽은 것은/, '여기 쓴 것을 바르게 읽은 것은')          /* 소리 내면 답이 드러나는 문제 */
      .replace(/[\u2B50\u2B55\u274C\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g, ' ')      /* 그림 글자 */
      .replace(/[★☆◀▶]/g, ' ')
      .replace(/(\d[가-힣]?)\([일이삼사오육칠팔구십백천만 원]+\)/g, '$1')                          /* 100(백)이 → 100이 */
      .replace(/\([^()]*\)(?=[가-힣])/g, '')                                                     /* 초(파랑)가 → 초가 — 뒤에 조사가 붙은 괄호는 건너뜀 */
      .replace(/□/g, '네모').replace(/○/g, '동그라미')
      .replace(/(\d)\s*(cm|mm|km|kg|mL|m|g|L)(?![a-zA-Z])/g, function (_, n, u) { return n + UNIT[u]; }))
      .replace(/(\d+)\s*>\s*(\d+)/g, function (_, a, b) { return a + (batchim(a) ? '은 ' : '는 ') + b + '보다 커요'; })
      .replace(/(\d+)\s*<\s*(\d+)/g, function (_, a, b) { return a + (batchim(a) ? '은 ' : '는 ') + b + '보다 작아요'; })
      .replace(/(\d)\s*~\s*(\d)/g, '$1에서 $2')
      .replace(/(^|[^\d])(10|[1-9])\s*번째/g, function (_, p, n) { return p + ORD[n] + ' 번째'; })
      .replace(/(^|[\s"'“‘])=["'”’]?\s*(는|가)(?=\s)/g, '$1등호$2').replace(/^\s*["'“‘]?=["'”’]?\s*(?=다음)/, '등호 ')
      .replace(/(\S+?)\s*=\s*/g, function (_, a) { return a + (batchim(a) ? '은 ' : '는 '); })
      .replace(/\s*×\s*/g, ' 곱하기 ').replace(/\s*÷\s*/g, ' 나누기 ').replace(/\s*\+\s*/g, ' 더하기 ').replace(/\s*−\s*/g, ' 빼기 ')
      .replace(/(\d)\s+-\s+(\d)/g, '$1 빼기 $2')
      .replace(/([가-힣])-([가-힣])/g, '$1 $2')
      .replace(/\s*[→·›…—\/()]\s*/g, ', ')
      .replace(/["'“”‘’<>~]/g, ' ')
      .replace(/\s+/g, ' ').replace(/(,\s*)+/g, ', ').replace(/\s+([,.!?])/g, '$1').replace(/([.!?])[,.]+/g, '$1').replace(/,\s*([.!?])/g, '$1')
      .replace(/^[\s,.]+|[\s,]+$/g, '');
    return s;
  }
  var BLOCK = /^(BR|DIV|P|LI|OL|H1|H2|H3|H4|SMALL)$/;
  function textOf(el) {
    var out = '';
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { out += c.nodeValue; continue; }
        if (c.nodeType !== 1 || c.hidden || c.hasAttribute('data-mute')) continue;
        var tag = c.nodeName.toUpperCase();
        if (tag === 'SVG' || tag === 'IMG') out += '\uE000';
        if (tag === 'SVG' || tag === 'BUTTON' || tag === 'IMG' || (c.classList && c.classList.contains('mx-col'))) continue;      /* 그림 · 단추 · 세로셈 */
        var bl = BLOCK.test(tag) || (tag === 'SPAN' && n === el && el.className === 'hs-trans');
        if (bl) out += '\n';
        walk(c);
        if (bl) out += '\n';
      }
    })(el);
    return out.split('\n').map(words).filter(function (x) { return /[가-힣a-zA-Z0-9ㄱ-ㅣ]/.test(x); }).map(function (x) { return /[.!?]$/.test(x) ? x : x + '.'; }).join(' ');
  }

  /* 글 → 문장들 · 문장 → 녹음 파일 이름(tools\voice_collect.js 도 이 함수들을 그대로 씀) */
  function cutUp(t) { return t.replace(/([.!?])\s+/g, '$1\n').split('\n').filter(Boolean); }
  function recId(s) {
    var a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  var snd = null, WAIT = 3000;                                                  /* 녹음이 이만큼 안 나오면(느린 인터넷) 기기 목소리로 */
  function recUrl(id) { return 'voice/' + (RECS[room] || RECS.history).d + id + '.mp3?v=' + recV; }
  function hush() { if (!snd) return; snd.onplaying = snd.onended = snd.onerror = null; try { snd.pause(); } catch (e) {} }

  /* ---- 말하기(한 문장씩 차례로) ---- */
  var line = [], tok = 0, busy = false, hold = null, heard = false, batchAt = 0;
  function stop() { tok++; line = []; busy = false; hush(); if (tts) try { SS.cancel(); } catch (e) {} }
  function next() {
    if (!line.length) { busy = false; return; }
    busy = true;
    var s = line.shift(), id = recId(s), my = tok;
    if (recHas(id)) playRec(s, id, my); else say(s, my);
  }
  function playRec(s, id, my) {
    var over = false, wd;
    snd = snd || new Audio();
    function done(f) { return function () { if (over || my !== tok) return; over = true; clearTimeout(wd); hush(); f(); }; }
    var bad = done(function () { say(s, my); });
    snd.onplaying = function () { heard = true; clearTimeout(wd); wd = setTimeout(done(next), 4000 + s.length * 400); };
    snd.onended = done(next); snd.onerror = bad;
    wd = setTimeout(bad, WAIT);
    snd.src = recUrl(id);
    try { var p = snd.play(); if (p && p.catch) p.catch(function (e) { if (!e || e.name !== 'AbortError') bad(); }); } catch (e) { bad(); }
    var n = line.length && recId(line[0]);                                       /* 다음 문장을 미리 받아 둠 */
    if (n && recHas(n) && window.fetch) fetch(recUrl(n)).then(function (r) { return r.blob(); }).catch(function () {});
  }
  function say(s, my) {
    var en = !/[가-힣ㄱ-ㅣ]/.test(s) && /[a-zA-Z]/.test(s);
    if (!(en ? tts && (!known || !!voices.en) : speakable())) { next(); return; }
    var u = new SpeechSynthesisUtterance(s), v = en ? voices.en : voices.ko, wd = 0, over = false;
    hold = u;                                  /* 크롬이 말하는 중에 지우지 않게 붙잡아 둠 */
    u.lang = en ? 'en-US' : 'ko-KR'; if (v) u.voice = v;
    u.rate = en ? .85 : .95; u.pitch = 1.05;
    function fin() { if (over) return; over = true; clearTimeout(wd); if (my === tok) next(); }
    u.onstart = function () { heard = true; };
    u.onend = fin; u.onerror = fin;
    wd = setTimeout(fin, 4000 + s.length * 400);      /* 끝났다는 알림이 안 오는 기기 */
    try { SS.speak(u); } catch (e) { fin(); }
  }
  /* cut: 읽던 것을 멈추고 새로 */
  function speak(list, cut) {
    if (!on() || !usable()) return;
    if (cut) stop();
    list.forEach(function (t) { line = line.concat(cutUp(t)); });
    batchAt = Date.now();
    if (busy) return;
    busy = true;
    var my = tok; setTimeout(function () { if (my === tok) next(); }, cut ? 60 : 0);      /* 멈춘 바로 뒤에 말하면 빠뜨리는 브라우저가 있음 */
  }
  /* 과목이 바로 들려주기(영어 낱말 · [다시 듣기]). force = 읽어 주기를 꺼 두었어도 아이가 직접 눌렀으니 들려줌 */
  function sayNow(list, force) {
    if (!can || (!force && !on())) return;
    stop();
    list.forEach(function (t) { line = line.concat(cutUp(t)); });
    batchAt = Date.now(); busy = true;
    var my = tok; setTimeout(function () { if (my === tok) next(); }, 60);
  }
  /* iPhone 은 손가락으로 누른 순간에 한 번 말해야 그 뒤로 저절로 읽을 수 있음 */
  var woke = false, input = 0;
  document.addEventListener('click', function () {
    if (woke || !on()) return;
    woke = true;
    if (recN && !busy) try {                                                    /* 소리 없는 0.1초 */
      var w = 'RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0'; for (var k = 0; k < 800; k++) w += '\x80';
      snd = snd || new Audio(); snd.src = 'data:audio/wav;base64,' + btoa(w); var p = snd.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
    if (tts) try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'ko-KR'; SS.speak(u); } catch (e) {}
  }, true);
  ['pointerdown', 'pointerup', 'click', 'keydown', 'input'].forEach(function (ev) { document.addEventListener(ev, function () { input = Date.now(); }, true); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') stop(); });
  window.addEventListener('pagehide', stop);

  /* =================== 화면 지켜보기 =================== */
  function each3(s) { return ['mx', 'sx', 'hx', 'ex'].map(function (p) { return s.replace(/@/g, p); }).join(','); }
  /* 읽을 곳(화면에 놓인 차례대로): 말풍선 · 문제 · 도움말 · 답과 풀이 · 실험 정리 · 이야기 표지 · 이야기 속 질문 · 자판 줄 · 놀이 방법 · 놀이 결과 창.
     보기는 저절로 읽지 않고 [🔊 보기] 를 눌러야 읽음, 점수 · 받은 별은 안 읽음(2027-01-02 사용자 '추천안대로') */
  var OVER = '.cs-over,.du-over,.hyg-over,.pz-over,.fx-over,.ix-over,.fbk-over,.mzg-over,.pty-over,.tp-over';
  var RULES = '.cs-rules,.du-rules,.hyg-rules,.ix-rules,.fbk-rules,.mzg-rules,.pty-rules,.pz-rules,.fx-lead';      /* 놀이 시작 화면의 놀이 방법 */
  var READ = each3('.@-bubble,.@-qt,.@-hint,.@-show,.@-end,.@-meet') +
    ',[data-say],.ex-hint' +      /* data-say = 글자 대신 들려줄 영어(영어공부 · 수준 진단) */
    ',.hs-cp-txt h2,.hs-cp-txt p:not(.hs-cp-st):not(.hs-cp-how),.hs-ask-q,.hs-trans,#tpLine,.tp-result h2,' + RULES + ',' +
    OVER.split(',').map(function (o) { return o + ' h2,' + o + ' p'; }).join(',');
  var TOP = each3('.@-top'), DOT = each3('.@-dots .on'), QUIZ = each3('.@-stagebox.quiz'), RESULT = each3('.@-stagebox.result') + ',.tp-result';

  var host = null, obs = null, timer = 0, key = '', said = {}, last = [], resEl = null, overT = '';
  function screenKey() {
    var t = host.querySelector(TOP), d = host.querySelector(DOT), n = 0, x = d, h = host.querySelector('h1,.tp-title'), q = host.querySelector(QUIZ + ',' + RESULT);
    while (x && (x = x.previousSibling)) n++;
    return (t ? t.textContent : h ? h.textContent : '') + '|' + n + '|' + (q ? q.className.split(' ')[1] : '') + '|' + (host.querySelector(OVER) ? 'over' : '') + (host.querySelector('.hs-trans') ? 'trans' : '');
  }
  function list() {
    var els = [].slice.call(host.querySelectorAll(READ)), out = [], ov = host.querySelector(OVER);
    els.forEach(function (el, i) {
      if (el.hidden || (ov && !ov.contains(el))) return;                                   /* 창이 떠 있으면 창만 */
      for (var j = 0; j < i; j++) if (els[j].contains(el)) return;
      var t = el.getAttribute('data-say') || textOf(el);
      if (!t) return;
      if (el.id === 'tpLine' && !/[가-힣]|[a-zA-Z]{3}/.test(t)) return;                     /* 낱자 연습 줄 */
      out.push({ el: el, t: t, bub: /-bubble/.test(el.className) });
    });
    return out;
  }
  /* ---- 보기: 문제 글(없으면 말풍선) 끝의 [🔊 보기] 단추를 눌러야 읽음 ---- */
  function chText(el) {
    var t = textOf(el);
    return /[.!?]/.test(el.textContent) ? t : t.replace(/\.\s+(?=\S)/g, ', ');                 /* 두 칸짜리 보기(카메라 · 노란 모자)는 한 번에 */
  }
  function choices() {
    return [].slice.call(host.querySelectorAll(each3('.@-ch'))).map(function (el) {
      if (el.hidden || el.disabled && !/\bright\b/.test(el.className)) return '';
      var t = chText(el);
      return /[가-힣a-zA-Z]/.test(t) && !/^(맞아요|아니에요)\.$/.test(t) ? t : '';               /* 숫자 · ⭕❌ 보기는 읽지 않음 */
    }).filter(Boolean);
  }
  function chBtn() {
    var b = host.querySelector('.pg-vch'), ov = host.querySelector(OVER);
    if (!on() || ov || !choices().length) { if (b) b.parentNode.removeChild(b); return; }
    var at = host.querySelector(each3('.@-qt')) || host.querySelector('.hs-ask-q') || host.querySelector(each3('.@-bubble'));
    if (!at || b && b.parentNode === at) return;
    if (b) b.parentNode.removeChild(b);
    b = document.createElement('button');
    b.type = 'button'; b.className = 'pg-vch'; b.textContent = '🔊 보기'; b.setAttribute('aria-label', '보기 읽어 주기');
    b.onclick = function (e) { e.stopPropagation(); clearTimeout(timer); speak(choices(), true); };
    at.appendChild(b);
  }
  /* 조작 안내는 그 방에 들어와 처음 한 번만(말풍선을 누르면 다시 읽음) */
  var HOW = /눌러도 돼요|칸을 눌러요|차례로 눌러|차례대로 눌러/, told = {};
  function once(t) { return cutUp(t).filter(function (s) { if (!HOW.test(s)) return true; if (told[s]) return false; told[s] = 1; return true; }).join(' '); }
  function check() {
    timer = 0;
    if (!host) return;
    chBtn();
    var k = screenKey(), now = list(), quiz = !!host.querySelector(QUIZ), fresh = [], changed = k !== key;
    if (changed) { key = k; said = {}; }
    now.forEach(function (p) {
      var same = null; last.forEach(function (o) { if (o.el === p.el) same = o; });
      var isNew = same && !changed ? same.t !== p.t : !said[p.t];
      said[p.t] = 1;
      if (isNew && !(changed && quiz && p.bub)) { var f = p.bub ? once(p.t) : p.t; if (f) fresh.push(f); }                            /* 문제 첫 화면의 '풀어 볼까요?' 는 넘어감 */
    });
    last = now;
    if (fresh.length) speak(fresh, input >= batchAt);
    else if (changed && input >= batchAt) stop();                                           /* 지도 · 목록으로 나감 */
  }
  /* 결과 화면 · 놀이 결과 창이 새로 나오면 끝 소리 */
  function ends() {
    var r = host.querySelector(RESULT), o = host.querySelector(OVER), h = o && o.querySelector('h2'), t = h ? h.textContent : '';
    if (r && r !== resEl) fx('fan');
    resEl = r;
    if (t && t !== overT) fx(/시간이/.test(t) ? 'no' : /승리|우승|비겼|무승부|맞췄|최고|끝!|이겼/.test(t) ? 'fan' : 'put');
    overT = t;
  }
  function changed() {
    ends();
    clearTimeout(timer);
    timer = setTimeout(check, host.querySelector('input[type=range]') ? 420 : 70);          /* 조절 막대는 손을 멈추면 */
  }
  function replay(full) {
    if (!host) return;
    var l = list(), quiz = !!host.querySelector(QUIZ);
    if (quiz && l.length > 1) l = l.filter(function (p) { return !p.bub; });
    l.forEach(function (p) { said[p.t] = 1; });
    speak((full || []).concat(l.map(function (p) { return p.t; })), true);
  }
  function onTap(e) {
    if (!on() || !e.target.closest) return;
    if (e.target.closest('button,[data-part],a,input')) return;
    if (e.target.closest(each3('.@-bubble,.@-qt') + ',.hs-ask-q,#tpLine,' + RULES)) { clearTimeout(timer); replay(); }
  }
  function detach() {
    if (obs) obs.disconnect();
    if (host) host.removeEventListener('click', onTap);
    clearTimeout(timer); obs = null; host = null; key = ''; said = {}; last = []; told = {}; resEl = null; overT = '';
    stop(); room = 'history';
  }
  /* id = 공부방 이름(rooms.js 의 korean · english · math · science · history · logic) — 그 방 목소리로 읽음 */
  function attach(h, id) {
    detach();
    host = h; room = id && RECS[id] ? id : 'history';
    obs = new MutationObserver(changed);
    obs.observe(host, { childList: true, subtree: true, characterData: true });
    host.addEventListener('click', onTap);
    changed();
  }

  window.PG_VOICE = {
    can: can, on: on, attach: attach, detach: detach, stop: stop, say: sayNow, words: words,
    lines: function (el) { return cutUp(textOf(el)); }, chLines: function (el) { return cutUp(chText(el)); }, recId: recId,
    /* 켜고 끄기. 켜면 지금 화면부터 읽음. fail(까닭): 목소리가 없는 기기일 때 */
    toggle: function (fail) {
      var v = !on();
      D.save('voice', v);
      if (host) chBtn();
      if (!v) { stop(); return; }
      if (!usable()) return fail && fail();
      replay(host ? [] : ['읽어 주기를 켰어요.']);
      if (host && !line.length) speak(['읽어 주기를 켰어요.'], true);
      if (!heard) setTimeout(function () { if (!heard && on() && fail) fail(); }, 4000);
    }
  };
})();
