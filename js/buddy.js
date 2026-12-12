/* 공부 친구(2026-12-12): 공부방 문제 화면 구석에 서 있는 내 캐릭터.
   - 문제 · 결과 화면(…-stagebox quiz / result, 자판은 tp-paper / tp-result)이 나오면 스스로 자리를 만들어 서고, 지도 · 설명 화면에서는 숨음.
     과목 파일은 맞힘 · 틀림만 ctx.buddy('right' | 'wrong') 로 알리면 됨. 별은 shell 의 addStars 가 'star' 로 알림.
   - 자리: 넓은 화면은 문제 칸 오른쪽(칸 안 여백을 비워 글자를 가리지 않음), 세운 큰 화면은 아래 오른쪽, 휴대폰이나 자리가 모자라면 맞힘 · 별일 때만 잠깐.
   - 말은 하지 않음(과목마다 안내 동물이 말풍선으로 말하므로). 틀려도 슬픈 얼굴은 없음 — 생각하는 자세.
   쓰기: var b = PG_BUDDY.start(놀이 자리 host, {avatar: 함수, off: ✕ 를 눌렀을 때}) → b.on(알림) · b.refresh() · b.stop() */
window.PG_BUDDY = (function () {
  var AV = window.PG_AVATARS, THINK_MS = 25000;
  var WHERE = '[class*="-stagebox"].quiz,[class*="-stagebox"].result,.tp-paper,.tp-result';

  function start(host, o) {
    var root = host.parentNode, el = document.createElement('div'), val = '', mode = 'hide', box = null, greeted = false, starAt = 0, resAt = null;
    var popT = 0, thinkT = 0, thinking = false, obs = null, raf = 0;
    el.className = 'pg-bud'; el.hidden = true;
    el.innerHTML = '<button class="pg-bud-a" type="button" tabindex="-1" aria-label="내 캐릭터"></button><button class="pg-bud-x" type="button" tabindex="-1" aria-label="캐릭터 쉬게 하기">✕</button>';
    root.appendChild(el);
    var pic = el.firstChild;

    function svg() { return pic.firstChild; }
    function draw() { var v = o.avatar(); if (v !== val) { val = v; pic.innerHTML = AV.html(v, 'clear'); } }
    function act(name, ms) { thinking = false; AV.act(svg(), name, ms); wait(); }
    function wait() {                          /* 한참 가만히 있으면 생각하는 자세 */
      clearTimeout(thinkT);
      thinkT = setTimeout(function () { if (mode === 'stand' && box && !/result/.test(box.className)) { thinking = true; AV.act(svg(), 'think'); } }, THINK_MS);
    }
    function touched() { if (thinking) { thinking = false; AV.act(svg(), 'idle'); } wait(); }

    function put(left, top, w) { el.style.left = Math.round(left) + 'px'; el.style.top = Math.round(top) + 'px'; el.style.width = Math.round(w) + 'px'; el.style.height = Math.round(w * 1.5) + 'px'; }
    function lim(a, v, b) { return Math.max(a, Math.min(v, b)); }
    /* 설 자리 찾기: 있으면 놓고 true */
    function stand(r0) {
      if (AV.phone()) return false;
      var r = box.getBoundingClientRect(), L = r.left - r0.left, T = r.top - r0.top, w;
      if (box.className.indexOf('tp-paper') >= 0) {
        w = Math.min((r.height - 4) / 1.5, 200, r0.width * .18); if (w < 76) return false;
        box.style.marginRight = Math.round(w + 12) + 'px';
        r = box.getBoundingClientRect(); put(r.right - r0.left + 12, T + (r.height - w * 1.5) / 2, w);
        return true;
      }
      if (box.className.indexOf('tp-result') >= 0) {
        w = lim(110, r0.width * .14, 210); if (r0.right - r.right < w + 30) return false;
        put(L + r.width + 16, T + r.height - w * 1.5, w);
        return true;
      }
      if (r.width > r.height && r.width > 680) {
        w = Math.min(lim(112, r.width * .15, 250), r.height * .6 / 1.5); if (w < 80) return false;
        box.style.boxSizing = 'border-box'; box.style.paddingRight = Math.round(w + 26) + 'px';
        if (/result/.test(box.className)) box.style.paddingLeft = Math.round(w + 26) + 'px';      /* 결과는 가운데 그대로 */
      } else {
        w = lim(100, r.width * .22, 230);
        box.style.boxSizing = 'border-box'; box.style.paddingBottom = Math.round(w * 1.5 + 24) + 'px';
        if (box.scrollHeight > box.clientHeight + 2) { box.style.paddingBottom = ''; return false; }
      }
      r = box.getBoundingClientRect();
      put(r.right - r0.left - w - 12, r.bottom - r0.top - w * 1.5 - 12, w);
      return true;
    }
    function place() {
      var r0 = root.getBoundingClientRect(), b = host.querySelector(WHERE);
      if (box) { box.style.paddingRight = box.style.paddingLeft = box.style.paddingBottom = box.style.marginRight = ''; }
      box = b;
      if (!box) { mode = 'hide'; el.hidden = true; clearTimeout(thinkT); return; }
      draw();
      if (stand(r0)) {
        var first = mode !== 'stand';
        mode = 'stand'; clearTimeout(popT); el.classList.remove('pg-bud-p'); el.hidden = false;
        if (/result/.test(box.className)) { if (resAt !== box) { resAt = box; if (Date.now() - starAt > 600) act('happy', 2000); } }
        else if (!greeted) { greeted = true; act('wave', 2200); }
        else if (first) wait();
        return;
      }
      if (mode !== 'pop') { mode = 'pop'; el.hidden = true; }
      /* 자판은 글쇠를 가리지 않게 공책 칸 안에 */
      var kb = box.className.indexOf('tp-paper') >= 0, h = (kb ? box : host).getBoundingClientRect(), w = kb ? Math.min(80, (h.height - 8) / 1.5) : 80;
      put(h.right - r0.left - w - (kb ? 6 : 12), h.bottom - r0.top - w * 1.5 - (kb ? 4 : 14), w);
    }
    function pop(ms) {                         /* 잠깐 나왔다 들어감 — 누르는 것을 막지 않음 */
      el.classList.add('pg-bud-p'); el.hidden = false; clearTimeout(popT);
      popT = setTimeout(function () { if (mode === 'pop') el.hidden = true; }, ms);
    }
    function on(kind) {
      if (!box) place();
      if (mode === 'hide') return;
      draw();
      var ms = kind === 'star' ? 3400 : 1500;
      if (kind === 'wrong') { if (mode === 'stand') act('think', 2600); return; }
      if (kind === 'star') starAt = Date.now();
      act('happy', ms);
      if (mode === 'pop') pop(ms);
      if (kind === 'star') { el.classList.add('pg-bud-s'); setTimeout(function () { el.classList.remove('pg-bud-s'); }, ms); }
    }
    function later() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; place(); }); }

    pic.addEventListener('mousedown', function (e) { e.preventDefault(); });       /* 자판 연습에서 글쇠가 이 단추로 가지 않게 */
    pic.addEventListener('click', function (e) { e.stopPropagation(); act('wave', 2200); });
    el.lastChild.addEventListener('mousedown', function (e) { e.preventDefault(); });
    el.lastChild.addEventListener('click', function (e) { e.stopPropagation(); o.off(); });
    window.addEventListener('resize', later);
    document.addEventListener('pointerdown', touched, true);
    document.addEventListener('keydown', touched, true);
    /* 문제가 바뀔 때마다 화면을 새로 그리므로 그때 자리를 다시 잡음(그려지기 전에 끝나 깜빡이지 않음) */
    obs = new MutationObserver(function () { if (host.querySelector(WHERE) !== box) place(); });
    obs.observe(host, { childList: true, subtree: true });
    place();

    return {
      on: on,
      refresh: function () { if (mode !== 'hide') draw(); },
      stop: function () {
        obs.disconnect(); clearTimeout(popT); clearTimeout(thinkT); if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('resize', later);
        document.removeEventListener('pointerdown', touched, true); document.removeEventListener('keydown', touched, true);
        if (box) box.style.paddingRight = box.style.paddingLeft = box.style.paddingBottom = box.style.marginRight = '';
        if (el.parentNode) el.parentNode.removeChild(el);
      }
    };
  }
  return { start: start };
})();
