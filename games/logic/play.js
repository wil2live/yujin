/* 논리공부 놀이 조각 2(2027-01-01 ②): 새 생각법 5가지의 직접 해 보는 놀이. logic.js 가 WIDGET 에 더해 씀 — gen3.js 다음, logic.js 앞에 불러옴.
   모양은 logic.js 의 WIDGET 과 같음: (자리, 문제, api) → {click(z), reveal()}. 틀리면 api.miss, 맞으면 api.ok. 문제를 고치지 않음 */
window.LogicPlay = (function () {
  var G = window.LogicGen, X = G._n;
  function btn(z, h, cls, off, lab) { return '<button type="button" class="' + cls + '" data-z="' + z + '"' + (lab ? ' aria-label="' + lab + '"' : '') + (off ? ' disabled' : '') + '>' + h + '</button>'; }
  return {
    /* 동그라미 둘에 나누기: 조각을 고르고 자리를 누름. 놓은 조각을 누르면 다시 고름 */
    venn: function (el, p, api) {
      var at = p.items.map(function () { return -1; }), sel = 0, nm = [p.names[0] + '만', '둘 다', p.names[1] + '만', '둘 다 아님'];
      function tok(i) { return btn('i' + i, X.cPic(p.items[i]), 'lg-it' + (sel === i ? ' on' : ''), false, X.cName(p.items[i])); }
      function draw() {
        el.innerHTML = '<div class="lg-vz">' + [0, 1, 2, 3].map(function (r) { return '<div class="z' + r + '">' + btn('z' + r, nm[r], 'lg-zb', sel < 0) + '<div>' + p.items.map(function (_, i) { return at[i] === r ? tok(i) : ''; }).join('') + '</div></div>'; }).join('') + '</div>' +
          '<div class="lg-pool">' + p.items.map(function (_, i) { return at[i] < 0 ? tok(i) : ''; }).join('') + '</div><p class="lg-tip">조각을 고르고, 놓을 자리의 이름을 눌러요.</p>' + btn('chk', '다 했어요 ▶', 'sx-btn go', at.indexOf(-1) >= 0);
      }
      draw();
      return {
        reveal: function () { at = p.ans.slice(); sel = -1; draw(); },
        click: function (z) {
          if (z === 'chk') return String(at) === String(p.ans) ? api.ok() : api.miss('자리가 안 맞는 조각이 ' + at.filter(function (a, i) { return a !== p.ans[i]; }).length + '개 있어요. 두 가지를 하나씩 다시 물어봐요.');
          if (z[0] === 'i') { var i = +z.slice(1); sel = sel === i ? -1 : i; } else { at[sel] = +z.slice(1); sel = at.indexOf(-1); api.put(); }
          draw();
        }
      };
    },
    /* 모두 만들기: 칸을 다 고르면 저절로 아래에 모임 */
    all: function (el, p, api) {
      var got = [], cur = [], full = X.made(p), end = false;
      function key(a) { return p.mode === 'pair' ? a.slice().sort().join() : a.join(); }
      function face(r, i) { var x = p.pool[p.mode === 'prod' ? r : 0][i]; return x[1] || x[0]; }
      function row(r) { return '<div class="lg-pool">' + p.pool[r].map(function (x, i) { var on = p.mode === 'prod' ? cur[r] === i : cur.indexOf(i) >= 0; return btn(r + ':' + i, x[1] ? '<i>' + x[1] + '</i>' + x[0] : '<i class="d">' + x[0] + '</i>', 'lg-tok' + (on ? ' on' : '')); }).join('') + '</div>'; }
      function draw() {
        el.innerHTML = p.pool.map(function (_, r) { return row(r); }).join('') + '<p class="lg-cnt">만든 것 <b>' + got.length + '</b>개</p><div class="lg-made">' + got.map(function (a) { return '<span>' + a.map(function (i, r) { return face(r, i); }).join(p.mode === 'perm' ? '' : ' ') + '</span>'; }).join('') + '</div>' +
          '<div class="sx-go-row">' + btn('re', '처음부터', 'sx-btn', !got.length) + btn('chk', '다 만들었어요 ▶', 'sx-btn go', !got.length) + '</div>';
      }
      draw();
      return {
        reveal: function () { got = full.slice(); cur = []; draw(); },
        click: function (z) {
          if (z === 're') { got = []; cur = []; return draw(); }
          if (z === 'chk') return got.length === full.length ? api.ok() : api.miss('아직 안 만든 것이 있어요. 빠진 차례가 없는지 살펴봐요.');
          var q = z.split(':'), r = +q[0], i = +q[1];
          if (p.mode === 'prod') cur[r] = cur[r] === i ? null : i; else { var k = cur.indexOf(i); if (k >= 0) cur.splice(k, 1); else cur.push(i); }
          var n = p.mode === 'prod' ? (cur[0] != null && cur[1] != null ? 2 : 0) : cur.length;
          if (n === p.k) { var a = cur.slice(), dup = got.some(function (g) { return key(g) === key(a); }); cur = []; if (dup) api.say('그것은 이미 만들었어요!', 'think'); else { got.push(a); api.put(); } }
          draw();
        }
      };
    },
    /* 저울: 위의 것을 눌러 빼 보고(연습판), 답은 보기에서 고름 */
    scale: function (el, p, api) {
      var L, R, x = +p.c[p.a], off = {}, left = p.c.length, done = false;
      function reset() { L = p.L.slice(); R = p.R.slice(); } reset();
      function pan(s, k) { var h = '', i; for (i = 0; i < s[0]; i++) h += btn(k + '0', '🎁', 'lg-gift', false, '상자 하나 빼기'); for (i = 0; i < s[1]; i++) h += btn(k + '1', '', 'lg-ball', false, '구슬 하나 빼기'); return h || '<small>비었어요</small>'; }
      function draw() {
        var d = (L[0] - R[0]) * x + L[1] - R[1], can = function (k) { return !d && L.concat(R).every(function (v) { return v % k === 0; }) && L[0] + R[0] > 0; };
        el.innerHTML = X.scale(pan(L, 'L'), pan(R, 'R'), d) + '<p class="lg-cnt">' + (d ? (d > 0 ? '왼쪽' : '오른쪽') + '이 무거워요! 다른 쪽에서도 똑같이 빼요.' : '양쪽이 똑같아요') + '</p><div class="sx-go-row">' + btn('k2', '반으로 나누기', 'sx-btn', !can(2)) + btn('k3', '셋으로 나누기', 'sx-btn', !can(3)) + btn('re', '처음부터', 'sx-btn', String(L) + R === String(p.L) + p.R) + '</div>' +
          '<div class="sx-choices wide lg-four4">' + p.c.map(function (c, i) { return btn('c' + i, c + '개', 'sx-ch' + (off[i] ? ' wrong' : done && i === p.a ? ' right' : ''), off[i]); }).join('') + '</div>';
      }
      draw();
      return {
        reveal: function () { done = true; draw(); },
        click: function (z) {
          if (z === 're') { reset(); return draw(); }
          if (z[0] === 'k') { var k = +z[1]; L = L.map(function (v) { return v / k; }); R = R.map(function (v) { return v / k; }); api.put(); return draw(); }
          if (z[0] === 'c') { z = +z.slice(1); if (z === p.a) { done = true; draw(); return api.ok(); } off[z] = 1; left--; draw(); return api.miss('🎁 하나에 ' + p.c[z] + '개씩이라면 양쪽이 같아질까요? 넣어서 셈해 봐요.', left < 2); }
          (z[0] === 'L' ? L : R)[+z[1]]--; api.put(); draw();
        }
      };
    },
    /* 불 켜기: 약속을 모두 지키게 */
    lamps: function (el, p, api) {
      var v = [0, 0, 0, 0];
      function draw() {
        el.innerHTML = '<div class="lg-lamps">' + v.map(function (o, i) { return btn(i, '<span style="' + (o ? 'background:' + X.LAMP[i][1] + ';box-shadow:0 0 18px ' + X.LAMP[i][1] : 'border-color:' + X.LAMP[i][1]) + '"></span>' + X.LAMP[i][0] + ' 불<em>' + (o ? '켜짐' : '꺼짐') + '</em>', 'lg-lamp' + (o ? ' on' : '')); }).join('') + '</div><p class="lg-tip">불을 누르면 켜지고 꺼져요.</p>' + btn('chk', '다 했어요 ▶', 'sx-btn go');
      }
      draw();
      return {
        reveal: function () { v = p.ans.slice(); draw(); },
        click: function (z) {
          if (z !== 'chk') { v[+z] = 1 - v[+z]; api.put(); return draw(); }
          var b = p.raw.map(function (c, i) { return X.cOK(c, v) ? 0 : i + 1; }).filter(Boolean);
          if (b.length) api.miss(b[0] + '번째 약속이 안 지켜졌어요. 다시 읽어 봐요.'); else api.ok();
        }
      };
    },
    /* 로봇: 명령을 쌓고 출발. 벽 · 바깥에 부딪히거나 못 가면 처음 자리로 */
    robot: function (el, p, api) {
      var prog = [], s = p.s, trail = [], busy = false, at = -1, rel = p.cmds.indexOf('f') >= 0, ic = { f: '⬆<small>앞으로</small>', l: '↩<small>왼쪽 돌기</small>', r: '↪<small>오른쪽 돌기</small>' };
      function face(c) { return ic[c] || X.DA[c]; }
      function draw() {
        el.innerHTML = X.board(p, s, { arrow: rel, trail: trail }) + '<p class="lg-cnt">명령 <b>' + prog.length + '</b> / ' + p.max + (p.loop ? ' · <b>' + p.loop + '번</b> 되풀이' : '') + '</p><div class="lg-prog">' + (prog.map(function (c, i) { return '<span class="' + (i === at ? 'on' : '') + '">' + face(c).replace(/<small>.*<\/small>/, '') + '</span>'; }).join('') || '<small>아래 단추로 명령을 넣어요</small>') + '</div>' +
          '<div class="lg-cmds">' + p.cmds.map(function (c) { return btn('m' + c, face(c), 'lg-cmd' + (rel ? ' w' : ''), busy || prog.length >= p.max, X.cmdText(c)); }).join('') + '</div><div class="sx-go-row">' + btn('back', '하나 지우기', 'sx-btn', busy || !prog.length) + btn('go', '출발! ▶', 'sx-btn go', busy || !prog.length) + '</div>';
      }
      function home() { s = p.s; trail = []; busy = false; at = -1; }
      function run(k, N) {
        if (s[0] === p.goal[0] && s[1] === p.goal[1]) { at = -1; draw(); return api.ok(); }
        if (k >= N) { home(); api.miss('⭐까지 못 갔어요. 명령을 하나씩 따라가며 고쳐 봐요.'); if (!api.locked()) draw(); return; }
        at = k % prog.length; var n = X.botStep(p, s, prog[at]);
        if (!n) { draw(); return api.later(function () { var w = at + 1; home(); api.miss('쿵! ' + w + '번째 명령에서 부딪혔어요.'); if (!api.locked()) draw(); }, 600); }
        trail = trail.concat([s]); s = n; draw(); api.later(function () { run(k + 1, N); }, 380);
      }
      draw();
      return {
        reveal: function () { s = [p.goal[0], p.goal[1], p.s[2]]; prog = p.ans ? p.ans.slice() : X.solveBot(p); busy = true; draw(); },
        click: function (z) {
          if (busy) return;
          if (z === 'back') prog.pop(); else if (z === 'go') { busy = true; return run(0, prog.length * (p.loop || 1)); } else { z = z.slice(1); prog.push(/\d/.test(z) ? +z : z); api.put(); }
          draw();
        }
      };
    },
    /* 한붓그리기: 점을 차례로 누름 */
    trace: function (el, p, api) {
      var at = -1, used = {}, n = 0, f = [p.pts, p.eds];
      function edge(a, b) { for (var i = 0; i < p.eds.length; i++) { var e = p.eds[i]; if (!used[i] && ((e[0] === a && e[1] === b) || (e[1] === a && e[0] === b))) return i; } return -1; }
      function stuck() { return !p.pts.some(function (_, j) { return j !== at && edge(at, j) >= 0; }); }
      function reset() { at = -1; used = {}; n = 0; }
      function draw() {
        el.innerHTML = '<p class="lg-cnt">' + (at < 0 ? '시작할 점을 눌러요' : '지나간 선 <b>' + n + '</b> / ' + p.eds.length) + '</p><div class="lg-trace">' + X.fig(f, used, 'lg-trf') + p.pts.map(function (q, i) { return btn(i, '', 'lg-dot' + (i === at ? ' on' : '')).replace('<button', '<button aria-label="점" style="left:' + ((q[0] + 4) / 1.08).toFixed(1) + '%;top:' + ((q[1] + 4) / 1.08).toFixed(1) + '%"'); }).join('') + '</div>' + btn('re', '처음부터', 'sx-btn', at < 0);
      }
      draw();
      return {
        reveal: function () { p.eds.forEach(function (_, i) { used[i] = 1; }); n = p.eds.length; draw(); },
        click: function (z) {
          if (z === 're') { reset(); return draw(); }
          z = +z; if (at < 0) { at = z; api.put(); return draw(); } if (z === at) return;
          var e = edge(at, z); if (e < 0) return api.say('그 점으로 가는 남은 선이 없어요. 선이 이어진 점을 눌러요.', 'think');
          used[e] = 1; n++; at = z; api.put(); draw();
          if (n === p.eds.length) return api.ok();
          if (stuck()) { reset(); api.miss('더 갈 수 있는 선이 없는데 남은 선이 있어요. 시작할 점을 바꿔 봐요.'); if (!api.locked()) draw(); }
        }
      };
    }
  };
})();
