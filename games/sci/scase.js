/* 연구소 사건 16개(2027-01-01): 3~4학년 단원마다 하나. 화면 · 별 · 도감은 lab.js 가 맡고 여기서는 사건 자료와 놀이만.
   놀이 틀 두 가지
   - bench 고치고 해 보기: { hint, rows:[{k, name, opts:[[값, 이름]…]} 또는 {k, name, min, max, unit, fmt}], init, btn, art(o, 결과|null), run(o) → {say, tag, fail, solve, dare}, orders:[[이름, 확인(o)]…] 앞의 need 개를 이루면 해결, 마지막이 도전 }
   - sleuth 증거 모으기: { hint, make() → {art(found), clues:{부분:[수첩 글, 말]}, need, suspects:[[그림, 이름, 설명]], a 정답 번호, why(번호) 아닌 까닭, win 맞힌 말} } — 증거를 need 개 모으기 전에는 맞는지 알려 주지 않음.
   규칙(run 등)은 화면과 따로라 tools\sci_test.js 로 검사함. */
(function () {
  var K = window.SciKit, E = K.E, R = K.R, L = K.L, C = K.C, P = K.P, T = K.T, G = K.G;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function V(body, bg) { return '<svg class="sa lb-svg" viewBox="0 0 320 180" aria-hidden="true">' + R(0, 0, 320, 180, bg || '#eef7fb') + body + '</svg>'; }
  /* skit 그림(글 전체)을 사건 화면 크기로 */
  function fit(svg) { return svg.replace(/<svg class="sa sk" width="\d+" height="\d+"/, '<svg class="sa lb-svg"'); }

  /* =================== 틀 1. 고치고 해 보기 =================== */
  function bench(cfg) {
    return function (api) {
      var o = {}, res = null, busy = false, solved = false, got = {}, log = [], k, need = cfg.need || 0;
      for (k in cfg.init) o[k] = cfg.init[k];
      api.el.innerHTML = '<div class="lb-two"><div class="lb-scene" id="lbSc"></div><div class="lb-side" id="lbCt"></div></div>';
      var sc = api.el.querySelector('#lbSc'), ct = api.el.querySelector('#lbCt');
      function draw() {
        sc.innerHTML = cfg.art(o, res) + (cfg.orders ? '<div class="lb-orders">' + cfg.orders.map(function (x, i) { return '<span class="lb-order' + (got[i] ? ' got' : '') + '">' + (got[i] ? '✓ ' : '') + x[0] + '</span>'; }).join('') + '</div>' : '');
        ct.innerHTML = cfg.rows.map(function (r) {
          if (r.opts) return '<div class="lb-row"><em>' + r.name + '</em>' + r.opts.map(function (x) { return '<button type="button" class="lb-chip' + (o[r.k] === x[0] ? ' on' : '') + '" data-k="' + r.k + ':' + x[0] + '"' + (busy ? ' disabled' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
          return '<div class="lb-row cnt"><em>' + r.name + '</em><button type="button" class="sx-pm" data-k="' + r.k + ':-"' + (busy || o[r.k] <= r.min ? ' disabled' : '') + '>−</button><b>' + (r.fmt ? r.fmt(o[r.k]) : o[r.k] + (r.unit || '')) + '</b><button type="button" class="sx-pm" data-k="' + r.k + ':+"' + (busy || o[r.k] >= r.max ? ' disabled' : '') + '>＋</button></div>';
        }).join('') + (cfg.memo ? '<div class="lb-note">' + cfg.memo(o) + '</div>' : '') + '<button type="button" class="sx-btn go" data-k="run:"' + (busy || cfg.rows.some(function (r) { return o[r.k] == null; }) ? ' disabled' : '') + '>' + (cfg.btn || '해 보기') + ' ▶</button>' +
          (log.length ? '<p class="sx-note lb-hist">실험 기록: ' + log.slice(-4).join(' → ') + '</p>' : '');
      }
      api.click = function (key) {
        if (busy) return;
        var a = key.split(':'), r = cfg.rows.filter(function (x) { return x.k === a[0]; })[0];
        if (a[0] !== 'run') {
          if (r.opts) r.opts.forEach(function (x) { if (String(x[0]) === a[1]) o[r.k] = x[0]; });
          else o[r.k] = Math.max(r.min, Math.min(r.max, o[r.k] + (a[1] === '+' ? 1 : -1)));
          res = null; api.beep('put'); return draw();
        }
        busy = true; res = null; draw(); api.beep('tick');
        api.later(function () {
          var x = res = cfg.run(o), msg = x.say, hit = false; busy = false;
          if (x.tag) log.push(x.tag);
          if (cfg.orders) cfg.orders.forEach(function (d, i) { if (!got[i] && d[1](o, x)) { got[i] = 1; hit = true; } });
          if (hit) msg += ' <b>주문 성공!</b>';
          draw(); if (cfg.after) cfg.after(o, x, api);
          var sv = cfg.orders ? cfg.orders.slice(0, need).every(function (_, i) { return got[i]; }) : x.solve || x.dare, dr = cfg.orders ? got[cfg.orders.length - 1] : x.dare;
          api.beep(x.fail && !x.solve ? 'no' : 'ok');
          if (x.fail) api.fail(x.fail);
          if (sv && !solved) { solved = true; api.solve(cfg.make[0]); }
          if (dr) api.dare(cfg.make[1]);
          api.say(msg, x.fail && !x.solve ? 'think' : 'happy');
        }, cfg.wait || 700);
      };
      draw(); api.say(cfg.hint, '');
    };
  }

  /* =================== 틀 2. 증거 모으기 =================== */
  function sleuth(cfg) {
    return function (api) {
      var g = cfg.make(), found = {}, out = {}, sel = null, wrong = 0, done = false;
      api.el.innerHTML = '<div class="lb-two"><div class="lb-scene" id="lbSc"></div><div class="lb-side" id="lbCt"></div></div>';
      var sc = api.el.querySelector('#lbSc'), ct = api.el.querySelector('#lbCt');
      function n() { return Object.keys(found).length; }
      function draw() {
        sc.innerHTML = '<div class="lb-look ready">' + g.art(found) + '</div>';
        ct.innerHTML = '<div class="lb-note"><b>탐정 수첩</b>' + Object.keys(g.clues).map(function (k) { return '<span>' + (found[k] ? '✓ ' + g.clues[k][0] : '○ ?') + '</span>'; }).join('') + '</div><div class="lb-sus">' +
          g.suspects.map(function (s, i) { return '<button type="button" class="lb-s' + (sel === i ? ' on' : '') + '" data-k="sus:' + i + '"' + (done || out[i] ? ' disabled' : '') + '>' + K.emo(s[0], 42) + '<b>' + s[1] + '</b><small>' + s[2] + '</small></button>'; }).join('') + '</div>' +
          (done ? '' : '<button type="button" class="sx-btn go" data-k="ok:"' + (sel == null ? ' disabled' : '') + '>' + (sel == null ? '범인을 골라요' : '정답은 ' + g.suspects[sel][1] + '!') + '</button>');
      }
      api.part = function (id) { if (done || !g.clues[id]) return; found[id] = 1; api.beep('put'); draw(); api.say(g.clues[id][1], 'happy'); };
      api.click = function (key) {
        if (done) return; var a = key.split(':');
        if (a[0] === 'sus') { sel = +a[1]; api.beep('put'); return draw(); }
        if (sel == null) return;
        if (n() < g.need) { api.beep('no'); if (cfg.hasty) api.fail(cfg.hasty); return api.say('아직 <b>증거가 모자라요</b>. 그림에서 수상한 곳을 ' + (g.need - n()) + '군데 더 눌러 봐요.', 'think'); }
        if (sel !== g.a) { var s = sel; wrong++; out[s] = 1; sel = null; draw(); api.beep('no'); api.fail(cfg.wrong); return api.say('<b>' + g.suspects[s][1] + '</b>' + window.SciRoom.josa.eunNeun(g.suspects[s][1]).slice(-1) + ' 아니에요! ' + g.why(s) + ' 수첩을 다시 볼까요?', 'think'); }
        done = true; draw(); api.solve(cfg.prize[0]); if (!wrong) api.dare(cfg.prize[1]); api.say(g.win, 'happy');
      };
      draw(); api.say(cfg.hint, '');
    };
  }

  /* 사건 한 칸 만들기: make · fails = {열쇠: [이름, 설명, 이모지]} */
  function pics(o) { for (var k in o) o[k][2] = E(o[k][2], 20, 21, 28); return o; }
  function add(id, name, tag, col, goal, dare, intro, pre, quiz, after, home, make, fails, play) {
    return { id: id, name: name, tag: tag, col: col, goal: goal, dare: dare, cover: intro[0][0], play: play,
      intro: intro.map(function (x) { return { art: x[0], say: x[1] }; }), predict: { q: pre[0], c: pre[1], a: pre[2], ans: pre[3] },
      quiz: quiz.map(function (q) { return { q: q[0], c: q.slice(1, 4), hint: q[4], exp: q[5] }; }), after: after, home: { t: home[0], need: home[1], steps: home[2], safe: home[3] }, make: pics(make), fails: pics(fails) };
  }
  var SAFE = '부모님과 함께 해요. ';

  /* =================== 3학년 1학기 =================== */
  /* 1. 시소 */
  var FR = { rabbit: ['🐰', 1, '토끼'], dog: ['🐶', 3, '강아지'] };
  function sawRun(o) {
    var f = FR[o.who], d = f[1] * o.b - 3 * o.a;
    if (o.who === 'rabbit') d = o.b - 3 * o.a; else d = 2 * o.b - 3 * o.a;
    if (!d) return o.who === 'rabbit' ? { say: '우아! 작은 <b>토끼</b>와 커다란 곰이 <b>수평</b>이에요! 곰은 가운데 가까이, 토끼는 끝에 앉았어요.', dare: 1, tag: '수평!', d: 0 } : { say: '딱 <b>수평</b>이에요! 이제 둘이 번갈아 쿵덕쿵덕 탈 수 있어요.', solve: 1, tag: '수평!', d: 0 };
    return d < 0 ? { say: '쿵! <b>곰 쪽</b>이 내려갔어요. 곰을 가운데로 옮기거나 ' + f[2] + window.SciRoom.josa.eul(f[2]).slice(-1) + ' 끝으로 보내 볼까요?', fail: 'saw_bear', tag: '곰 쪽 쿵', d: d } : { say: '슝! 이번에는 <b>' + f[2] + ' 쪽</b>이 내려갔어요. 곰이 너무 가운데에 앉았나 봐요.', fail: 'saw_fly', tag: f[2] + ' 쪽 쿵', d: d };
  }
  function sawArt(o, r) { var f = FR[o.who], m = r ? r.d : 0; function s(x, seat, e, z, sg) { return E(e, 160 + sg * seat * 42, 78 - z / 2, z); } return V(R(0, 142, 320, 38, '#b9df9a') + C(284, 30, 15, '#ffd23f') + P('M160 86L138 144H182Z', '#e8955a') + '<g style="transition:transform .7s" transform="rotate(' + Math.max(-12, Math.min(12, m * 4)) + ' 160 84)">' + R(18, 79, 284, 10, '#c99658', 4) + [1, 2, 3].map(function (i) { return T(i, 160 - i * 42, 96, 11) + T(i, 160 + i * 42, 96, 11); }).join('') + s(0, o.a, '🐻', 46, -1) + s(0, o.b, f[0], o.who === 'dog' ? 38 : 28, 1) + '</g>' + (r && !m ? T('수평!', 160, 30, 24, '#2f8a7a') : ''), '#dff1fb'); }
  var c1 = add('seesaw', '꼼짝 않는 시소', '균형 맞추기', '#e8955a', '곰과 강아지 시소를 수평으로 만들기', '곰과 토끼도 수평으로 만들기',
    [[function () { return sawArt({ who: 'dog', a: 3, b: 1 }, { d: -7 }); }, '놀이터 시소가 <b>꼼짝도 안 해요</b>. 곰이 앉으니 강아지가 하늘에 매달렸어요!'], [function () { return sawArt({ who: 'rabbit', a: 2, b: 2 }, { d: -4 }); }, '"나도 탈래!" <b>토끼</b>도 왔어요. 앉는 자리를 바꾸면 될까요?']],
    ['가벼운 토끼가 무거운 곰과 수평을 이룰 수 있을까요?', ['자리를 바꾸면 돼요', '절대 안 돼요', '잘 모르겠어요'], 0, '무거운 쪽이 <b>가운데 가까이</b> 앉으면 돼요.'],
    [['무게가 다른 두 친구가 시소를 수평으로 만들려면?', '무거운 친구가 가운데 가까이 앉아요', '무거운 친구가 더 끝에 앉아요', '둘 다 끝에 앉아요', '곰을 몇 번 자리로 옮겼을 때 성공했나요?', '무거운 쪽은 <b>받침점 가까이</b>, 가벼운 쪽은 멀리 앉으면 수평이 돼요.'], ['두 친구의 <b>무게가 같다면</b> 어떻게 앉아야 수평일까요?', '받침점에서 같은 거리에', '한 명만 끝에', '둘 다 같은 쪽에', '양팔저울을 떠올려 봐요.', '무게가 같으면 <b>같은 거리</b>에 앉아야 수평이에요.']],
    '수평을 잡을 때는 <b>무게</b>와 <b>받침점에서 떨어진 거리</b>가 모두 중요해요!', ['자 시소', '긴 자 · 둥근 연필 · 지우개 · 동전', ['연필 위에 자를 올려 시소를 만들어요.', '한쪽에 지우개를 놓고, 반대쪽에 동전 몇 개를 놓아야 수평일지 먼저 맞혀요.', '동전을 안쪽과 바깥쪽으로 옮기며 달라지는 점을 봐요.'], SAFE + '동전은 입에 넣지 않아요.'],
    { saw_ok: ['균형의 달인', '곰과 강아지를 수평으로!', '⚖️'], saw_star: ['꼬마와 거인', '토끼와 곰도 수평으로!', '🐰'] }, { saw_bear: ['하늘에 매달린 친구', '무거운 쪽이 멀리 앉으면 쿵!', '🐻'], saw_fly: ['곰이 슝', '곰이 너무 가운데면 반대로 기울어요', '🚀'] },
    bench({ hint: '앉을 친구와 <b>자리</b>(1이 가운데 쪽, 3이 끝)를 골라요. 곰은 강아지보다 무겁고, 토끼는 아주 가벼워요.', make: ['saw_ok', 'saw_star'], btn: '시소 타기', init: { who: 'dog', a: 3, b: 3 }, art: sawArt, run: sawRun,
      rows: [{ k: 'who', name: '짝꿍', opts: [['dog', '🐶 강아지'], ['rabbit', '🐰 토끼']] }, { k: 'a', name: '곰 자리', opts: [[1, '1'], [2, '2'], [3, '3']] }, { k: 'b', name: '짝 자리', opts: [[1, '1'], [2, '2'], [3, '3']] }] }));

  /* 2. 밤손님 */
  var FOOT = { paw: '<g fill="#7a5638"><ellipse cy="3" rx="5" ry="4"/><circle cx="-5" cy="-2" r="2"/><circle cx="-1.8" cy="-4.6" r="2"/><circle cx="1.8" cy="-4.6" r="2"/><circle cx="5" cy="-2" r="2"/></g>', bird: '<path d="M0 6V-7M0 3L-6-4M0 3l6-7" fill="none" stroke="#7a5638" stroke-width="2.2" stroke-linecap="round"/>', web: '<path d="M0 7L-8 -6L-3 -4L0 -8L3 -4L8 -6Z" fill="#7a5638"/>', hoof: '<g fill="#7a5638"><path d="M-1 7q-6 0-5-7t5-7z"/><path d="M1 7q6 0 5-7T1-7z"/></g>' };
  var FN = { paw: '발가락이 동글동글한 발', bird: '세 갈래로 갈라진 발', web: '<b>물갈퀴</b>가 있는 발', hoof: '둘로 갈라진 <b>발굽</b>' }, CN = { fur: '부드러운 <b>털</b>', feather: '가벼운 <b>깃털</b>' }, FD = { fish: ['🐟', '생선'], bone: ['🍖', '고기'], seed: ['🌰', '나무 열매'], plant: ['🌿', '풀'] };
  var NIGHT = [['🐱', '고양이', 'paw', 'fur', 'fish'], ['🐶', '강아지', 'paw', 'fur', 'bone'], ['🦆', '오리', 'web', 'feather', 'plant'], ['🐦', '참새', 'bird', 'feather', 'seed'], ['🐐', '염소', 'hoof', 'fur', 'plant'], ['🐿️', '다람쥐', 'paw', 'fur', 'seed']];
  function nightArt(c, f) {
    return V(R(0, 0, 320, 104, '#26315c') + K.stars(320, 90, 26) + G(276, 30, K.moonG(14.7, 15)) + R(0, 104, 320, 76, '#8a9a5a') + E('🏕️', 70, 92, 62) + K.part('foot', [0, 1, 2, 3].map(function (i) { return '<g transform="translate(' + (136 + i * 34) + ' ' + (i % 2 ? 160 : 142) + ') rotate(80) scale(' + (f.foot ? 1.3 : .8) + ')" opacity="' + (f.foot ? 1 : .5) + '">' + (f.foot ? FOOT[c[2]] : C(0, 0, 6, '#5a4028')) + '</g>'; }).join(''), 122, 128, 134, 46) +
      K.part('hair', f.hair ? (c[3] === 'fur' ? L('M268 130q8 -12 16 -4M272 138q10 -8 18 2M266 144q8 -2 14 6', '#e6d2b0', 2.5) : P('M266 146Q270 122 292 120Q294 138 272 144Z', '#fff', ' stroke="#9aa7b0" stroke-width="1.5"') + L('M264 150L288 124', '#9aa7b0', 1.5)) : E('❔', 278, 134, 24), 258, 114, 42, 40) + K.part('food', R(16, 140, 62, 26, '#a87040', 4) + E(f.food ? FD[c[4]][0] : '❔', 46, 140, 28), 14, 120, 66, 48), '#26315c');
  }
  function nightMake(i) {
    var a = i == null ? rnd(NIGHT.length) : i, c = NIGHT[a];
    return { a: a, need: 3, art: function (f) { return nightArt(c, f); }, suspects: NIGHT.map(function (x) { return [x[0], x[1], ({ paw: '동글 발가락', web: '물갈퀴', bird: '세 갈래 발', hoof: '갈라진 발굽' })[x[2]] + ' · ' + FD[x[4]][1]]; }),
      clues: { foot: ['발자국: ' + FN[c[2]], FN[c[2]] + ' 자국이에요! 발 모양은 사는 곳과 관계가 있어요.'], hair: ['떨어진 것: ' + CN[c[3]], CN[c[3]] + window.SciRoom.josa.iga(CN[c[3]]).slice(-1) + ' 떨어져 있어요. ' + (c[3] === 'feather' ? '새의 몸을 덮고 있는 거예요.' : '몸이 털로 덮인 동물이에요.')], food: ['먹은 것: <b>' + FD[c[4]][1] + '</b>', '바구니에서 <b>' + FD[c[4]][1] + '</b>만 사라졌어요!'] },
      why: function (s) { var x = NIGHT[s]; return x[2] !== c[2] ? '발자국 모양이 달라요.' : x[3] !== c[3] ? '몸을 덮은 것이 달라요.' : '좋아하는 먹이가 달라요.'; }, win: '맞았어요! 밤손님은 <b>' + c[1] + '</b>! 배가 고파서 왔대요. 발 · 몸을 덮은 것 · 먹이, 세 가지 특징으로 알아냈어요.' };
  }
  var c2 = add('visitor', '밤에 온 손님', '탐정', '#6a7a3a', '증거로 밤손님 찾기', '한 번에 맞히기',
    [[function () { return nightArt(NIGHT[0], {}); }, '야영장에서 자고 일어났더니 <b>음식 바구니</b>가 열려 있어요!'], [function () { return nightArt(NIGHT[2], { foot: 1 }); }, '이상한 <b>발자국</b>도 있어요. 어떤 동물이 다녀갔을까요?']],
    ['발자국만 보고도 어떤 동물인지 <b>딱 하나</b>로 알 수 있을까요?', ['언제나 알 수 있어요', '다른 증거도 필요해요', '절대 몰라요'], 1, '비슷한 발을 가진 동물이 있어서 <b>다른 특징</b>도 함께 봐야 해요.'],
    [['물갈퀴가 있는 발은 어디에서 살기 좋을까요?', '물에서 헤엄칠 때', '나무를 오를 때', '땅을 팔 때', '오리의 발을 떠올려 봐요.', '물갈퀴는 <b>노처럼</b> 물을 밀어 줘요.'], ['동물을 무리로 나눌 때 좋은 기준은?', '몸이 깃털로 덮였는지', '귀여운지', '이름이 예쁜지', '누가 나눠도 같은 결과가 나와야 해요.', '사람마다 다르지 않은 <b>분명한 특징</b>이 좋은 기준이에요.']],
    '동물의 <b>발, 몸을 덮은 것, 먹이</b>는 사는 곳과 사는 방법에 알맞아요.', ['동네 발자국 탐정', '흙이나 눈이 있는 곳 · 사진기', ['공원의 흙이나 눈 위에서 발자국을 찾아요.', '모양을 그리고 누구의 발자국일지 생각해요.', '둘레에서 털이나 깃털 같은 다른 증거도 찾아봐요.'], SAFE + '동물이나 떨어진 것은 만지지 말고 눈으로만 봐요.'],
    { vis_ok: ['발자국 탐정 배지', '세 가지 증거로 밝혔어요', '🐾'], vis_star: ['한밤의 명탐정', '한 번에 맞혔어요', '🌙'] }, { vis_wrong: ['억울한 동물', '특징 세 가지가 모두 맞아야 해요', '🙅'], vis_hasty: ['성급한 탐정', '증거를 먼저 모아야 해요', '💨'] },
    sleuth({ hint: '그림에서 <b>수상한 곳 세 군데</b>를 눌러 증거를 모아요.', make: nightMake, prize: ['vis_ok', 'vis_star'], wrong: 'vis_wrong', hasty: 'vis_hasty' }));

  /* 3. 식물 택배 */
  var PLT = { cactus: ['🌵', '선인장'], hyac: ['@hyac', '부레옥잠'], tall: ['🌳', '키 큰 나무'], low: ['🌲', '눈잣나무'] }, SPOT = { desert: 'cactus', pond: 'hyac', peak: 'low' };
  var PBAD = { desert: { hyac: ['plt_dry', '부레옥잠이 사막에서 <b>바싹 말랐어요</b>.'], tall: ['plt_dry', '잎이 넓은 나무는 사막에서 <b>물을 너무 많이</b> 잃어요.'], low: ['plt_dry', '눈잣나무에게 사막은 너무 덥고 말라요.'] }, pond: { cactus: ['plt_rot', '선인장이 물에 잠겨 <b>물러졌어요</b>.'], tall: ['plt_rot', '꼬르륵! 키 큰 나무는 물에 <b>뜨지 못해요</b>.'], low: ['plt_rot', '눈잣나무는 물 위에서 살 수 없어요.'] }, peak: { cactus: ['plt_wind', '선인장이 <b>꽁꽁</b> 얼었어요.'], hyac: ['plt_wind', '산꼭대기에는 떠 있을 <b>물</b>이 없어요.'], tall: ['plt_wind', '휘이잉! 키 큰 나무가 센 바람에 <b>뚝</b> 부러졌어요.'] } };
  function plantRun(o) { var bad = null, n = 0; ['desert', 'pond', 'peak'].forEach(function (k) { if (o[k] === SPOT[k]) n++; else if (!bad) bad = PBAD[k][o[k]]; }); if (n === 3) return { say: '세 곳 모두 <b>딱 맞아요</b>! 식물마다 사는 곳에 알맞은 모습이 있어요.', dare: 1, tag: '3곳 성공' }; if (o.desert === SPOT.desert && o.pond === SPOT.pond) return { say: '사막과 연못 택배는 <b>성공</b>! 그런데 산꼭대기는… ' + bad[1], solve: 1, fail: bad[0], tag: '2곳 성공' }; return { say: bad[1] + ' 사는 곳을 다시 생각해 봐요.', fail: bad[0], tag: n + '곳 성공' }; }
  function plantArt(o, r) {
    function pl(k, x, y, s) { if (!o[k]) return E('📦', x, y, 34); var ok = o[k] === SPOT[k]; return '<g' + (r && !ok ? ' transform="rotate(70 ' + x + ' ' + (y + 14) + ')" opacity=".7"' : '') + '>' + E(PLT[o[k]][0], x, y, s) + '</g>' + (r ? E(ok ? '💚' : '💦', x + 28, y - 30, 20) : ''); }
    return V(R(0, 0, 104, 180, '#fbe6b8') + R(0, 132, 104, 48, '#e6c07a') + C(24, 26, 13, '#ffb52e') + R(108, 0, 104, 180, '#dff3e6') + R(108, 118, 104, 62, '#7cc4e8') + R(216, 0, 104, 180, '#e0e8f4') + P('M216 180L268 92L320 180Z', '#8a97a0') + E('💨', 296, 50, 28) + T('사막', 52, 168, 16) + T('연못', 160, 168, 16) + T('높은 산꼭대기', 268, 168, 14, '#fff') + pl('desert', 52, 110, 46) + pl('pond', 160, 110, 46) + pl('peak', 268, 82, o.peak === 'tall' ? 52 : 30));
  }
  var PO = Object.keys(PLT).map(function (k) { return [k, K.emo(PLT[k][0], 26) + PLT[k][1]]; });
  var c3 = add('plantpost', '식물 택배 대소동', '알맞게 보내기', '#5fae46', '사막과 연못에 알맞은 식물 보내기', '산꼭대기까지 세 곳 모두 성공하기',
    [[function () { return plantArt({}, null); }, '식물 택배 회사의 <b>주소표</b>가 물에 젖어 지워졌어요!'], [function () { return plantArt({ desert: 'hyac', pond: 'cactus', peak: 'tall' }, { x: 1 }); }, '아무 데나 보냈더니 <b>큰일</b>! 식물이 잘 살 곳을 찾아 주세요.']],
    ['산꼭대기에는 키 큰 나무와 키 작은 나무 가운데 누가 잘 살까요?', ['키 큰 나무', '키 작은 나무', '둘 다 똑같아요'], 1, '바람이 세고 추워서 <b>낮게 자라는</b> 나무가 잘 살아요.'],
    [['선인장의 잎이 <b>가시</b>로 된 까닭은?', '물이 밖으로 덜 나가게', '예뻐 보이려고', '물에 뜨려고', '사막에는 무엇이 모자랄까요?', '잎이 가시라서 물을 <b>덜 잃고</b>, 굵은 줄기에 물을 모아요.'], ['부레옥잠이 물에 뜨는 까닭은?', '잎자루 속에 공기주머니가 있어서', '뿌리가 무거워서', '잎이 가시라서', '잎자루를 잘라 보면 구멍이 숭숭해요.', '잎자루의 <b>공기주머니</b>가 튜브 같은 일을 해요.']],
    '생물이 오랜 시간 사는 곳에 알맞게 달라진 것을 <b>적응</b>이라고 해요.', ['잎 모으기 대장', '떨어진 잎 여러 장 · 종이 · 풀', ['공원에서 떨어진 잎을 모아요.', '모양이나 가장자리를 기준으로 두 무리로 나눠요.', '종이에 붙이고 나눈 기준을 적어요.'], SAFE + '살아 있는 잎은 따지 않고, 만진 뒤에는 손을 씻어요.'],
    { plt_ok: ['식물 택배 기사', '사막과 연못 배달 성공', '🚚'], plt_star: ['어디든 배달왕', '산꼭대기까지 세 곳 성공', '🏔️'] }, { plt_dry: ['바싹 마른 식물', '사막에는 물을 아끼는 식물이 좋아요', '🏜️'], plt_rot: ['꼬르륵 화분', '물에 사는 식물은 따로 있어요', '💦'], plt_wind: ['휘청휘청 나무', '산꼭대기는 춥고 바람이 세요', '💨'] },
    bench({ hint: '세 곳에 보낼 <b>식물</b>을 골라요. 그곳의 날씨와 물을 생각해요!', make: ['plt_ok', 'plt_star'], btn: '택배 보내기', init: { desert: null, pond: null, peak: null }, art: plantArt, run: plantRun, rows: [{ k: 'desert', name: '사막', opts: PO }, { k: 'pond', name: '연못', opts: PO }, { k: 'peak', name: '산', opts: PO }] }));

  /* 4. 싹 안 트는 씨앗 */
  function seedRun(o) {
    if (o.temp === 'cold') return { say: '일주일이 지나도 <b>꿈쩍 안 해요</b>. 냉장고는 너무 추워요!', fail: 'sd_cold', tag: '추워서 실패', st: 0 };
    if (o.water === 'no') return { say: '씨앗이 <b>바싹 마른 그대로</b>예요. 무엇이 모자랄까요?', fail: 'sd_dry', tag: '말라서 실패', st: 0 };
    if (o.water === 'much') return { say: '킁킁, 씨앗이 물에 푹 잠겨 <b>썩었어요</b>. 씨앗도 숨을 쉬어야 해요!', fail: 'sd_rot', tag: '잠겨서 실패', st: 0 };
    return o.light === 'dark' ? { say: '깜깜한데도 <b>싹이 텄어요!</b> 싹이 틀 때는 빛이 꼭 필요하지 않아요. 그런데 잎이 <b>노랗네요</b>. 초록으로 키우려면?', solve: 1, tag: '노란 싹', st: 2 } : { say: '<b>초록 잎</b>이 쑥쑥! 싹이 튼 뒤 튼튼하게 자라려면 햇빛도 필요해요.', dare: 1, tag: '초록 잎', st: 3 };
  }
  function seedArt(o, r) { var st = r ? r.st : 0, y = o.light === 'dark' && st; return V((o.light === 'dark' ? R(0, 0, 320, 180, '#5a5470') : C(284, 28, 16, '#ffb52e')) + R(70, 104, 180, 66, '#b5714a', 8) + R(78, 104, 164, 10, '#6b4424', 3) + (o.water === 'much' ? R(78, 98, 164, 14, '#6ab8e8', 3) : '') + [0, 1, 2].map(function (i) { var x = 112 + i * 48; return st ? L('M' + x + ' 106V' + (st > 2 ? 52 : 62), y ? '#f0eccc' : '#6ab04c', 5) + '<ellipse cx="' + (x - 10) + '" cy="' + (st > 2 ? 54 : 62) + '" rx="11" ry="6" fill="' + (y ? '#e6d060' : '#5fae46') + '"/><ellipse cx="' + (x + 10) + '" cy="' + (st > 2 ? 54 : 62) + '" rx="11" ry="6" fill="' + (y ? '#e6d060' : '#5fae46') + '"/>' : '<ellipse cx="' + x + '" cy="128" rx="10" ry="7" fill="' + (r && r.fail === 'sd_rot' ? '#5a4a3a' : '#e0b070') + '" stroke="#7a5030"/>'; }).join('') + E(o.temp === 'cold' ? '❄️' : '🌡️', 36, 40, 32) + E(o.water === 'no' ? '🏜️' : '💧', 36, 90, 28), '#eef7e4'); }
  var c4 = add('seedshop', '싹이 안 트는 씨앗 가게', '키우기', '#8a6a42', '씨앗에서 싹 틔우기', '초록 잎으로 튼튼하게 키우기',
    [[function () { return seedArt({ water: 'no', temp: 'cold', light: 'sun' }, null); }, '"이 씨앗 <b>고장 났어요</b>!" 씨앗 가게에 손님들이 화가 나서 몰려왔어요.'], [function () { return seedArt({ water: 'ok', temp: 'warm', light: 'sun' }, { st: 3 }); }, '씨앗은 멀쩡한데 <b>키우는 법</b>을 몰랐나 봐요. 비법을 찾아 주세요!']],
    ['씨앗이 싹 틀 때 <b>햇빛</b>이 꼭 필요할까요?', ['꼭 필요해요', '없어도 싹이 터요', '밤에만 필요해요'], 1, '강낭콩 같은 씨앗은 <b>물과 알맞은 온도</b>가 있으면 어두워도 싹이 터요.'],
    [['강낭콩 싹이 트는 데 꼭 필요한 두 가지는?', '알맞은 물과 따뜻한 온도', '햇빛과 음악', '흙과 바람', '깜깜한 상자에서도 싹이 텄어요.', '<b>물과 알맞은 온도</b>가 있어야 싹이 터요.'], ['물의 영향을 알아보는 실험에서 <b>다르게</b> 할 것은?', '물을 주는지', '온도', '씨앗의 종류', '알아보려는 것 하나만 바꿔요.', '<b>물만</b> 다르게 하고 나머지는 모두 같게 해요.']],
    '하나씩만 바꾸면 <b>무엇 때문에</b> 달라졌는지 알 수 있어요. 진짜 과학자의 방법이에요!', ['솜 위의 콩', '강낭콩이나 콩 6알 · 솜 · 접시 2개', ['접시 두 개에 솜을 깔고 콩을 세 알씩 놓아요.', '한쪽만 솜이 촉촉하게 물을 줘요.', '따뜻한 곳에 두고 날마다 달라진 점을 그려요.'], SAFE + '콩은 입이나 코에 넣지 않고, 곰팡이가 피면 버려요.'],
    { sd_ok: ['깨어난 씨앗', '싹 틔우기 성공', '🌱'], sd_star: ['초록 손가락', '초록 잎으로 키우기 성공', '🌿'] }, { sd_cold: ['냉장고 속 씨앗', '너무 추우면 싹이 안 터요', '❄️'], sd_dry: ['바싹 씨앗', '물이 없으면 싹이 안 터요', '🏜️'], sd_rot: ['퉁퉁 불은 씨앗', '물에 잠기면 숨을 못 쉬어요', '💧'] },
    bench({ hint: '물 · 온도 · 빛을 바꿔 <b>일주일</b>을 지내 봐요. 하나씩 바꾸면 까닭을 찾기 쉬워요.', make: ['sd_ok', 'sd_star'], btn: '일주일 지내기', init: { water: 'no', temp: 'cold', light: 'sun' }, art: seedArt, run: seedRun,
      rows: [{ k: 'water', name: '물', opts: [['no', '안 줌'], ['ok', '촉촉하게'], ['much', '푹 잠기게']] }, { k: 'temp', name: '온도', opts: [['cold', '냉장고'], ['warm', '따뜻한 방']] }, { k: 'light', name: '빛', opts: [['sun', '햇빛'], ['dark', '깜깜한 상자']] }] }));

  /* =================== 3학년 2학기 =================== */
  /* 5. 우산 공장 */
  var CL = { paper: ['종이', '#fffdf0'], towel: ['수건 천', '#f5b8c8'], vinyl: ['비닐', '#a8dcf0'], steel: ['철판', '#9aa7b0'] }, RB = { metal: ['가는 금속', '#6b7480'], rubber: ['고무', '#e0762a'], paper: ['종이 막대', '#e6dcc4'] }, HD = { ice: ['얼음', '#d8f0fc'], rubber: ['고무 · 플라스틱', '#3b4a5a'] };
  function umbRun(o) {
    if (o.c === 'steel') return { say: '으랏차차! <b>철판 우산</b>은 너무 무거워 들 수가 없어요!', fail: 'umb_heavy', tag: '너무 무거움', b: 'heavy' };
    if (o.c === 'paper') return { say: '주르륵… <b>종이</b>가 젖어 흐물흐물 찢어졌어요!', fail: 'umb_paper', tag: '찢어짐', b: 'wet' };
    if (o.c === 'towel') return { say: '수건이 물을 <b>쪽쪽 빨아들여</b> 머리 위로 뚝뚝 떨어져요!', fail: 'umb_towel', tag: '물이 샘', b: 'wet' };
    if (o.r !== 'metal') return { say: '비는 안 새는데 우산살이 <b>축 처졌어요</b>. 단단하게 받쳐 줄 물질은?', fail: 'umb_flop', tag: '축 처짐', b: 'flop' };
    return o.h === 'ice' ? { say: '비가 안 새고 튼튼해요! 그런데 손잡이가 <b>차갑고 미끌미끌</b>… 손잡이까지 바꿔 볼까요?', solve: 1, fail: 'umb_slip', tag: '비 막기 성공', b: 'ok' } : { say: '완벽한 우산! 부분마다 <b>알맞은 물질</b>을 썼어요.', dare: 1, tag: '완벽!', b: 'ok' };
  }
  function umbArt(o, r) { var b = r && r.b, d = b === 'flop' ? 34 : 0; return V([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return L('M' + (20 + i * 32) + ' ' + (12 + i * 17 % 50) + 'v14', '#8ac4e6', 3); }).join('') + P('M90 ' + (88 + d) + 'Q100 34 160 30Q220 34 230 ' + (88 + d) + 'Q212 ' + (76 + d) + ' 195 88Q178 76 160 88Q142 76 125 88Q108 ' + (76 + d) + ' 90 ' + (88 + d) + 'Z', CL[o.c][1], ' stroke="#5a7a8a" stroke-width="2.5"' + (b === 'wet' ? ' opacity=".7"' : '')) + L('M160 32L' + 125 + ' 88M160 32L195 88M160 30V138', RB[o.r][1], 4) + L('M160 132V156q0 12 12 12q10 0 10 -10', HD[o.h][1], 8) + (b === 'wet' ? [0, 1, 2, 3].map(function (i) { return E('💧', 126 + i * 23, 108 + i % 2 * 14, 16); }).join('') : '') + E(!r ? '🙂' : b === 'ok' ? '😄' : b === 'heavy' ? '😵' : '😭', 206, 146, 38), '#dbe8f0'); }
  function mats(o) { return Object.keys(o).map(function (k) { return [k, '<i style="background:' + o[k][1] + '"></i>' + o[k][0]]; }); }
  var c5 = add('umbrella', '엉터리 우산 공장', '발명', '#4a90c8', '비가 안 새고 튼튼한 우산 만들기', '손잡이까지 완벽한 우산 만들기',
    [[function () { return umbArt({ c: 'paper', r: 'rubber', h: 'ice' }, { b: 'wet' }); }, '우산 공장 기계가 고장 나서 <b>엉터리 우산</b>만 나와요!'], [function () { return umbArt({ c: 'vinyl', r: 'metal', h: 'rubber' }, null); }, '비가 곧 쏟아진대요. 부분마다 <b>알맞은 물질</b>을 골라 주세요!']],
    ['우산 천으로 <b>수건</b>을 쓰면 어떻게 될까요?', ['물을 빨아들여 새요', '비를 잘 막아요', '더 가벼워져요'], 0, '수건은 물을 <b>잘 흡수</b>해서 우산으로는 알맞지 않아요.'],
    [['우산 천으로 비닐이 좋은 까닭은?', '물이 스며들지 않아서', '가장 무거워서', '물을 잘 빨아들여서', '비가 천을 지나 떨어지면 안 돼요.', '비닐은 <b>물이 스며들지 않고</b> 가벼워요.'], ['우산살을 금속으로 만드는 까닭은?', '단단해서 잘 휘지 않으니까', '물에 녹으니까', '늘어나니까', '고무 살은 축 처졌어요.', '금속은 가늘어도 <b>단단해요</b>.']],
    '같은 물체도 부분마다 하는 일이 달라요. <b>쓰임에 알맞은 성질</b>의 물질을 골라요!', ['물방울 대회', '휴지 · 천 · 비닐 · 은박지 조각 · 물', ['네 물질 위에 물을 한 방울씩 떨어뜨려요.', '스며드는 것과 굴러가는 것을 나눠요.', '우산으로 좋은 차례를 정해요.'], SAFE + '비닐을 얼굴에 쓰지 않아요.'],
    { umb_ok: ['안 새는 우산', '비닐 천과 금속 살', '☔'], umb_star: ['완벽한 우산', '부분마다 알맞은 물질', '🌂'] }, { umb_heavy: ['철판 우산', '튼튼해도 무거우면 못 들어요', '🏋️'], umb_paper: ['흐물흐물 종이 우산', '종이는 물에 약해요', '📄'], umb_towel: ['물 먹는 우산', '수건은 물을 빨아들여요', '🛁'], umb_flop: ['축 처진 우산', '살은 단단해야 해요', '🥀'], umb_slip: ['얼음 손잡이', '차갑고 미끄러워요', '@ice'] },
    bench({ hint: '<b>천 · 살 · 손잡이</b>의 물질을 고르고 비를 맞혀 봐요!', make: ['umb_ok', 'umb_star'], btn: '비 맞혀 보기', init: { c: 'paper', r: 'rubber', h: 'ice' }, art: umbArt, run: umbRun, rows: [{ k: 'c', name: '천', opts: mats(CL) }, { k: 'r', name: '살', opts: mats(RB) }, { k: 'h', name: '손잡이', opts: mats(HD) }] }));

  /* 6. 갯벌 */
  function tideAt(h) { return (1 + Math.cos((h - 6) / 6 * Math.PI)) * 4; }        /* 오전 6시 가득, 낮 12시 가장 낮음 */
  function hr(h) { return h < 12 ? '오전 ' + h + '시' : h === 12 ? '낮 12시' : '오후 ' + (h - 12) + '시'; }
  function clamRun(o) {
    if (tideAt(o.s) > 2.01) return { say: '첨벙! ' + hr(o.s) + '에는 아직 <b>바닷물</b>이 깊어요. ' + (o.s < 12 ? '물이 더 빠진 뒤에 가야 해요.' : '벌써 물이 들어왔어요!'), fail: 'clm_wet', tag: hr(o.s) + ' 첨벙', h: tideAt(o.s) };
    if (tideAt(o.s + o.d) > 2.01) return { say: '앗, <b>밀물</b>이 들어와요! 너무 오래 있었어요. 구조대가 도와줬어요. 더 일찍 나와야 해요!', fail: 'clm_run', tag: '밀물에 쫓김', h: tideAt(o.s + o.d) };
    return o.d === 4 ? { say: '물이 빠진 <b>4시간을 꽉 채워</b> 조개를 가장 많이 캤어요! 작은 조개는 놓아줬어요.', dare: 1, tag: '조개 20개', h: 0 } : { say: '안전하게 조개 <b>' + o.d * 5 + '개</b>를 캤어요! 더 오래 안전하게 있을 수 있을까요?', solve: 1, tag: '조개 ' + o.d * 5 + '개', h: 0 };
  }
  function clamArt(o, r) { var h = r ? r.h : tideAt(o.s); return fit(K.tide(Math.round(h))).replace('</svg>', T(hr(o.s), 226, 52, 17) + (r && r.h > 2 ? E('😱', 120, 92, 30) : r ? E('😄', 120, 86, 28) + E('🐚', 148, 92, 20) + E('🐚', 168, 96, 20) : '') + '</svg>'); }
  var c6 = add('clam', '갯벌 조개 소풍', '시각 정하기', '#3a9ac0', '물이 빠진 때에 안전하게 조개 캐기', '안전한 시간을 꽉 채워 4시간 동안 캐기',
    [[function () { return fit(K.tide(8)); }, '갯벌로 조개 소풍을 왔는데… 갯벌이 <b>어디 갔지?</b> 온통 바다예요!'], [function () { return fit(K.tide(0)); }, '기다리면 물이 빠져요. <b>언제 들어가고 언제 나와야</b> 안전할까요?']],
    ['아침 6시에 물이 가득 찼어요. 물이 가장 많이 빠지는 때는?', ['아침 7시쯤', '낮 12시쯤', '다음 날 아침'], 1, '물이 가득 찬 뒤 <b>6시간쯤</b> 지나면 가장 많이 빠져요.'],
    [['바닷물이 바다 쪽으로 빠져나가는 것은?', '썰물', '밀물', '강물', '갯벌이 드러날 때예요.', '빠져나가면 <b>썰물</b>, 들어오면 <b>밀물</b>이에요.'], ['갯벌에 갈 때 꼭 확인해야 할 것은?', '물이 들어오는 시각', '조개의 이름', '모래의 색', '밀물은 생각보다 빨라요.', '<b>밀물 시각 전에</b> 나와야 안전해요.']],
    '바닷물은 하루에 <b>두 번쯤</b> 들어오고 나가요. 물때를 알면 안전하게 갯벌을 즐길 수 있어요.', ['소금 보물 만들기', '소금 · 물 · 검은 접시', ['따뜻한 물에 소금을 녹여 접시에 얇게 부어요.', '햇볕이 드는 곳에 며칠 둬요.', '물이 마르고 남은 것을 돋보기로 봐요.'], SAFE + '뜨거운 물은 어른이 따라요.'],
    { clm_ok: ['조개 바구니', '안전한 갯벌 소풍', '🐚'], clm_star: ['물때 박사', '4시간을 꽉 채웠어요', '⏰'] }, { clm_wet: ['첨벙 소풍', '물이 아직 안 빠졌어요', '🌊'], clm_run: ['밀물에 쫓긴 소풍', '나올 시각을 꼭 정해요', '🏃'] },
    bench({ hint: '<b>들어갈 시각</b>과 <b>머무는 시간</b>을 정해요. 아래 물때표를 보고 생각해요!', make: ['clm_ok', 'clm_star'], btn: '갯벌로 출발', init: { s: 7, d: 2 }, art: clamArt, run: clamRun, memo: function (o) { return '<b>오늘의 물때표</b><span>오전 6시: 물이 가장 높음</span><span>낮 12시: 물이 가장 낮음</span><span>오후 6시: 다시 가장 높음</span><span>내 계획: ' + hr(o.s) + ' ~ ' + hr(o.s + o.d) + '</span>'; },
      rows: [{ k: 's', name: '들어가기', min: 6, max: 16, fmt: hr }, { k: 'd', name: '머물기', min: 1, max: 4, unit: '시간' }] }));

  /* 7. 빨대 피리 */
  var LEN = { s: ['짧게', 880, 7], m: ['중간', 587, 4], l: ['길게', 294, 2] };
  function soundRun(o) { var hi = { s: '높은', m: '중간 높이의', l: '낮은' }[o.len], big = o.pow === 'big' ? '큰' : '작은'; return { say: '<b>' + hi + ' ' + big + ' 소리</b>가 나요! ' + (o.len === 's' ? '짧은 빨대는 빠르게 떨려요.' : o.len === 'l' ? '긴 빨대는 느리게 떨려요.' : ''), tag: hi + ' ' + big + ' 소리', fail: o.len === 'l' && o.pow === 'small' ? 'snd_fart' : o.len === 's' && o.pow === 'big' ? 'snd_eek' : null }; }
  function soundArt(o, r) { var w = { s: 60, m: 110, l: 170 }[o.len]; return V(E('😗', 44, 70, 52) + R(70, 62, w, 14, '#f5842a', 6) + P('M70 62l-10 4v6l10 4z', '#d86a1a') + G(50, 138, r ? K.wave(o.pow === 'big' ? 14 : 5, LEN[o.len][2]) : L('M0 0H220', '#9ab8c8', 3)) + (r ? E(o.pow === 'big' ? '🔊' : '🔈', 282, 68, 34) : ''), '#fbf3e6'); }
  function tone(o, r, api) { if (!api.fxOn || !api.fxOn()) return; try { var X = window.AudioContext || window.webkitAudioContext, a = tone.a || (tone.a = new X()), s = a.createOscillator(), g = a.createGain(), t = a.currentTime, v = o.pow === 'big' ? .28 : .06; if (a.state === 'suspended') a.resume(); s.type = 'triangle'; s.frequency.value = LEN[o.len][1]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + .6); g.gain.linearRampToValueAtTime(0, t + .85); s.connect(g); g.connect(a.destination); s.start(t); s.stop(t + .9); } catch (e) {} }
  var c7 = add('sound', '빨대 피리 악단', '소리 만들기', '#9a6ad0', '주문한 소리 두 가지 내기', '세 번째 어려운 주문까지 성공하기',
    [[function () { return V(E('🎪', 160, 78, 110) + E('❗', 250, 50, 40) + E('😰', 60, 120, 44), '#fbf3e6'); }, '공연이 코앞인데 악기가 모두 사라졌어요! 남은 건 <b>빨대</b>뿐이에요.'], [function () { return soundArt({ len: 'm', pow: 'small' }, null); }, '빨대로 <b>피리</b>를 만들어 손님이 주문한 소리를 내 볼까요?']],
    ['빨대 피리를 <b>짧게</b> 자르면 소리는 어떻게 될까요?', ['높아져요', '낮아져요', '그대로예요'], 0, '짧을수록 빠르게 떨려 <b>높은 소리</b>가 나요.'],
    [['같은 빨대로 더 <b>큰</b> 소리를 내려면?', '더 세게 불어요', '더 길게 만들어요', '색을 칠해요', '소리의 크기와 높이는 달라요.', '세게 불면 <b>크게 떨려</b> 소리가 커져요.'], ['<b>낮은</b> 소리가 나는 빨대는?', '가장 긴 빨대', '가장 짧은 빨대', '색이 진한 빨대', '실로폰의 긴 음판을 떠올려요.', '길수록 <b>느리게 떨려</b> 낮은 소리가 나요.']],
    '소리의 <b>세기</b>(크고 작음)와 <b>높낮이</b>(높고 낮음)는 서로 달라요. 떨림을 바꾸면 소리가 바뀌어요!', ['진짜 빨대 피리', '빨대 여러 개 · 안전 가위', ['빨대 끝을 납작하게 누르고 양쪽을 비스듬히 잘라 뾰족하게 해요.', '입술로 살짝 물고 불어 소리를 내요.', '조금씩 짧게 자르며 소리가 어떻게 달라지는지 들어요.'], SAFE + '가위를 조심하고 빨대를 문 채 뛰지 않아요.'],
    { snd_ok: ['빨대 피리', '두 가지 소리 성공', '🎵'], snd_star: ['한 사람 악단', '세 가지 소리 성공', '🎺'] }, { snd_eek: ['삐익! 귀가 따가워', '높고 큰 소리는 깜짝 놀라게 해요', '🙉'], snd_fart: ['뿌웅… 방귀 아니야', '낮고 작은 소리예요', '💨'] },
    bench({ hint: '빨대의 <b>길이</b>와 <b>부는 세기</b>를 바꿔 주문한 소리를 내요. (소리를 켜면 들려요)', make: ['snd_ok', 'snd_star'], need: 2, btn: '후~ 불기', init: { len: 'm', pow: 'small' }, art: soundArt, run: soundRun, after: tone, orders: [['🐣 아기 새 자장가: 높고 작게', function (o) { return o.len === 's' && o.pow === 'small'; }], ['🚢 먼 배 부르기: 낮고 크게', function (o) { return o.len === 'l' && o.pow === 'big'; }], ['🎤 도전! 중간 높이로 크게', function (o) { return o.len === 'm' && o.pow === 'big'; }]],
      rows: [{ k: 'len', name: '길이', opts: [['s', '짧게'], ['m', '중간'], ['l', '길게']] }, { k: 'pow', name: '불기', opts: [['small', '살살'], ['big', '세게']] }] }));

  /* 8. 눈병 추적 */
  var THG = [['🥤', '같이 쓴 컵'], ['🧸', '곰 인형'], ['🚪', '문손잡이'], ['🎮', '게임기'], ['📕', '그림책'], ['🧣', '같이 쓴 수건']];
  function fluMake(i) {
    var a = i == null ? rnd(6) : i, ot = [0, 1, 2, 3, 4, 5].filter(function (x) { return x !== a; }), sh = ot.slice(); for (var j = sh.length - 1; j > 0; j--) { var z = rnd(j + 1), t = sh[j]; sh[j] = sh[z]; sh[z] = t; }
    /* 아픈 셋은 모두 범인 물건을 씀, 건강한 아이는 안 씀. 다른 물건은 아픈 셋 모두에게 겹치지 않음 */
    var W = [[a, sh[0], sh[1]], [a, sh[1], sh[2]], [a, sh[0], sh[3]], [sh[0], sh[1], sh[4]]].map(function (w) { return w.slice().sort(); }), NM = ['파랑이', '노랑이', '초록이', '분홍이'], FC = ['🤒', '🤒', '🤒', '😀'], ids = ['k0', 'k1', 'k2', 'k3'], clues = {};
    W.forEach(function (w, n) { var s = w.map(function (x) { return THG[x][1]; }).join(', '); clues[ids[n]] = [(n < 3 ? '아픈 ' : '건강한 ') + NM[n] + ': ' + s, '"나는 <b>' + s + '</b>' + window.SciRoom.josa.eul(s).slice(-1) + ' 썼어." ' + (n < 3 ? '아픈 친구들이 <b>모두</b> 쓴 것은 무엇일까요?' : '안 아픈 친구가 쓴 것은 범인이 아닐 거예요!')]; });
    return { a: a, W: W, need: 3, clues: clues, suspects: THG.map(function (t) { return [t[0], t[1], '']; }),
      art: function (f) { return V(R(0, 130, 320, 50, '#e6d2b0') + ids.map(function (id, n) { var x = 44 + n * 78; return K.part(id, E(FC[n], x, 74, 50) + T(NM[n], x, 112, 14) + (f[id] ? R(x - 36, 8, 72, 32, '#fff', 8, ' stroke="#9fcfc4" stroke-width="2"') + W[n].map(function (w, m) { return E(THG[w][0], x - 22 + m * 22, 24, 18); }).join('') : E('💬', x + 20, 34, 22)), x - 36, 8, 72, 116); }).join(''), '#fff6ea'); },
      why: function (s) { var c = W.slice(0, 3).filter(function (w) { return w.indexOf(s) >= 0; }).length; return c < 3 ? '안 쓴 친구도 아팠어요.' : ''; }, win: '찾았다! 아픈 친구가 <b>모두</b> 쓰고 건강한 친구는 안 쓴 <b>' + THG[a][1] + '</b>에서 옮았어요. 깨끗이 닦고 비누로 <b>30초 손 씻기</b>!' };
  }
  var c8 = add('flu', '눈병이 옮은 길', '추적', '#e0707a', '병이 옮은 물건 찾기', '한 번에 찾아내기',
    [[function () { return fluMake(0).art({}); }, '한 반에서 <b>세 명이나</b> 눈병에 걸렸어요! 어디서 옮았을까요?'], [function () { return fluMake(2).art({ k0: 1 }); }, '감염병 조사관이 되어 친구들이 <b>무엇을 썼는지</b> 물어봐요.']],
    ['옮은 길을 찾으려면 무엇을 견주어야 할까요?', ['아픈 친구들이 똑같이 한 일', '친구들의 키', '좋아하는 색'], 0, '아픈 사람들의 <b>공통점</b>을 찾으면 옮은 길이 보여요.'],
    [['눈병이나 감기가 옮는 길로 알맞은 것은?', '병원체가 묻은 물건을 만진 손', '친구의 그림자', '친구의 이름', '조사한 물건을 떠올려 봐요.', '병원체는 <b>손과 물건</b>을 따라 옮아요. 그래서 손 씻기가 중요해요.'], ['건강한 친구에게도 물어본 까닭은?', '범인이 아닌 물건을 가려내려고', '심심해서', '아프게 하려고', '건강한 친구가 쓴 물건은 어떻게 생각했나요?', '아픈 사람과 <b>견주어 볼</b> 대상이 있어야 까닭을 찾기 쉬워요.']],
    '진짜 감염병 조사관도 이렇게 <b>공통점</b>을 찾아 더 퍼지는 것을 막아요. 아픈 친구를 탓하지 않는 것도 중요해요!', ['반짝이 손 씻기', '반짝이 가루나 밀가루 · 비누', ['손에 반짝이를 묻히고 물건을 만져 봐요.', '어디에 옮았는지 찾아요.', '물로만 씻은 손과 비누로 30초 씻은 손을 견줘요.'], SAFE + '반짝이가 묻은 손으로 눈을 만지지 않아요.'],
    { flu_ok: ['조사관 배지', '옮은 길을 찾았어요', '🔎'], flu_star: ['감염병 탐정', '한 번에 찾았어요', '🏅'] }, { flu_wrong: ['누명 쓴 물건', '아픈 친구 모두가 썼는지 확인해요', '🧸'], flu_hasty: ['건너뛴 조사', '여러 명에게 물어봐야 해요', '🙈'] },
    sleuth({ hint: '친구들을 눌러 <b>무엇을 썼는지</b> 물어봐요. 아픈 친구가 모두 쓴 것을 찾아요!', make: fluMake, prize: ['flu_ok', 'flu_star'], wrong: 'flu_wrong', hasty: 'flu_hasty' }));

  /* =================== 4학년 1학기 =================== */
  /* 9. 자석 기차: 기관차 꼬리는 S극(왼쪽 N · 오른쪽 S). 칸 방향 n = 왼쪽이 N극 */
  function trainRun(o) {
    if (o.c2 !== 'n') return { say: '슝! 첫째 칸이 <b>도망갔어요</b>. 마주 본 두 극이 <b>S극과 S극</b>, 같은 극이었어요!', fail: 'trn_run', tag: '첫째 칸 도망', j: 0 };
    if (o.c3 !== 'n') return { say: '첫째 칸은 붙었는데 <b>둘째 칸</b>이 밀려났어요. 마주 본 극을 살펴봐요.', fail: 'trn_run', tag: '둘째 칸 도망', j: 1 };
    if (o.rail === 's') return { say: '칸은 모두 이어졌어요! 그런데 철커덕, 기차가 <b>레일에 딱</b> 붙어 꼼짝 못 해요. 띄우려면 레일 극을 어떻게 할까요?', solve: 1, fail: 'trn_stuck', tag: '레일에 붙음', j: 2, y: 8 };
    if (o.rail === 'n') return { say: '둥실! 기차 바닥의 <b>N극</b>과 레일의 <b>N극</b>이 서로 밀어 기차가 <b>떠올랐어요</b>! 자기 부상 열차예요!', dare: 1, tag: '둥실 떴다', j: 2, y: -16 };
    return { say: '철컥, 철컥! <b>다른 극끼리</b> 마주 봐서 기차가 이어졌어요! 이제 <b>떠서 달리는</b> 기차를 만들어 볼까요?', solve: 1, tag: '연결 성공', j: 2, y: 0 };
  }
  function trainArt(o, r) {
    var j = r ? r.j : -1, y = r && r.y || 0; function car(x, n, e) { return G(x, 84 + y, R(0, -34, 78, 30, '#f5d76e', 6, ' stroke="#8a6a2a" stroke-width="2"') + E(e, 39, -20, 22) + K.bar(0, -4, !n, 78) + C(16, 24, 7, '#4a4a52') + C(62, 24, 7, '#4a4a52')); }
    var g1 = j > 0 ? 0 : j === 0 ? 34 : 14, g2 = j === 2 ? 0 : 20;
    return V(R(0, 150, 320, 30, '#c9a06a') + (o.rail === 'no' ? L('M0 126H320', '#8a97a0', 5) : R(0, 124, 320, 14, o.rail === 'n' ? '#d9453b' : '#3b73c4') + T(o.rail === 'n' ? 'N극 레일' : 'S극 레일', 270, 131, 12, '#fff')) + car(8, true, '🚂') + car(86 + g1, o.c2 === 'n', '🐰') + car(164 + g1 + g2, o.c3 === 'n', '🐻') + (j === 0 ? E('💢', 102, 40, 24) : '') + (j === 1 ? E('💢', 184, 40, 24) : '') + T('기차 바닥은 모두 N극', 84, 166, 12), '#e8f2fb');
  }
  var c9 = add('magtrain', '자석 기차 출발!', '잇기', '#d9453b', '기차 세 칸을 모두 잇기', '레일 위로 기차 띄우기',
    [[function () { return trainArt({ c2: 's', c3: 's', rail: 'no' }, { j: 0 }); }, '자석 기차역에 큰일! 칸을 이으려고 하면 <b>자꾸 도망가요</b>.'], [function () { return trainArt({ c2: 'n', c3: 's', rail: 'no' }, { j: 1 }); }, '칸 아래에는 <b>N극(빨강)과 S극(파랑)</b>이 있어요. 어떻게 돌려야 이어질까요?']],
    ['N극과 N극을 마주 대면 어떻게 될까요?', ['철컥 붙어요', '서로 밀어내요', '아무 일도 없어요'], 1, '같은 극은 <b>밀어내고</b>, 다른 극은 끌어당겨요.'],
    [['기차 칸을 이으려면 어떤 극끼리 마주 보게 해야 할까요?', 'N극과 S극', 'N극과 N극', 'S극과 S극', '철컥 붙었을 때 색을 떠올려요.', '<b>다른 극끼리</b> 끌어당겨요.'], ['기차를 레일 위에 띄운 힘은?', '같은 극끼리 밀어내는 힘', '바람의 힘', '다른 극끼리 끌어당기는 힘', '레일과 기차 바닥이 모두 N극이었어요.', '<b>밀어내는 힘</b>이 기차를 떠받쳤어요.']],
    '자석은 <b>같은 극끼리 밀고 다른 극끼리 당겨요</b>. 이 힘으로 달리는 진짜 기차도 있어요!', ['공중에 뜬 클립', '큰 자석 · 철 클립 · 실 · 테이프', ['클립에 실을 묶고 실 끝을 책상에 붙여요.', '자석을 위에서 천천히 가까이 해 클립을 띄워요.', '자석과 클립 사이에 종이를 넣으면 어떻게 될지 맞혀 봐요.'], SAFE + '작은 자석은 삼키면 아주 위험해요. 휴대 전화 · 카드에는 대지 않아요.'],
    { trn_ok: ['철컥 기차', '다른 극끼리 잇기 성공', '🚂'], trn_star: ['둥실 기차', '자석의 힘으로 떠올랐어요', '🚄'] }, { trn_run: ['도망가는 칸', '같은 극은 서로 밀어내요', '🏃'], trn_stuck: ['레일에 붙은 기차', '다른 극이면 딱 붙어요', '🧲'] },
    bench({ hint: '칸을 <b>돌려</b> 마주 보는 극을 맞춰요. 레일도 자석으로 바꿀 수 있어요!', make: ['trn_ok', 'trn_star'], btn: '칸 이어 보기', init: { c2: 's', c3: 's', rail: 'no' }, art: trainArt, run: trainRun, rows: [{ k: 'c2', name: '토끼 칸', opts: [['n', 'N극이 왼쪽'], ['s', 'S극이 왼쪽']] }, { k: 'c3', name: '곰 칸', opts: [['n', 'N극이 왼쪽'], ['s', 'S극이 왼쪽']] }, { k: 'rail', name: '레일', opts: [['no', '보통'], ['s', 'S극'], ['n', 'N극']] }] }));

  /* 10. 사막에서 물 */
  function waterRun(o) {
    if (o.cap === 'no') return { say: '그릇이 말랐는데 컵은 <b>텅 비었어요</b>! 수증기가 모두 공기 중으로 날아갔어요.', fail: 'wtr_gone', tag: '다 날아감', w: 0 };
    if (o.place === 'shade') return { say: '그늘이라 <b>증발</b>이 너무 느려요. 비닐에 물방울이 거의 없어요.', fail: 'wtr_slow', tag: '거의 없음', w: 0 };
    if (o.cap === 'flat' || o.cup === 'side') return { say: '비닐에 물방울은 맺혔는데 <b>컵이 아닌 곳</b>에 떨어졌어요! 물방울을 한곳으로 모으려면?', fail: 'wtr_miss', tag: '엉뚱한 곳에 똑', w: 0 };
    return o.time === 'long' ? { say: '하루를 기다리니 <b>맑은 물이 한 컵</b>! 흙과 소금은 바닥에 남았어요.', dare: 1, tag: '한 컵 가득', w: 2 } : { say: '똑, 똑! 맑은 물 <b>몇 방울</b>을 얻었어요! 더 많이 얻으려면 무엇을 바꿀까요?', solve: 1, tag: '물 몇 방울', w: 1 };
  }
  function waterArt(o, r) {
    var sun = o.place === 'sun', cx = o.cup === 'mid' ? 160 : 92, d = r && o.cap !== 'no' && sun;
    return V(P('M0 140Q160 120 320 140V180H0Z', '#e6c07a') + (sun ? C(276, 32, 20, '#ffb52e') : E('⛱️', 250, 60, 90)) + R(62, 128, 196, 22, '#a8803e', 3) + L('M56 78V150H264V78', '#8fb0bd', 5) + R(cx - 20, 108, 40, 38, '#fff', 3, ' stroke="#8fb0bd" stroke-width="3"') + (r && r.w ? R(cx - 18, r.w > 1 ? 114 : 138, 36, r.w > 1 ? 30 : 6, '#7cc4f0', 2) : '') +
      (o.cap === 'stone' ? L('M52 76L160 94L268 76', '#9ac4d8', 3) + C(160, 86, 8, '#7a8288') : o.cap === 'flat' ? L('M52 76H268', '#9ac4d8', 3) : '') + (d ? (o.cap === 'stone' ? [[110, 92], [136, 97], [160, 104], [186, 97], [212, 92]] : [[80, 84], [120, 84], [160, 84], [200, 84], [240, 84]]).map(function (p) { return E('💧', p[0], p[1], 13); }).join('') : '') + (r && o.cap === 'no' ? [0, 1, 2].map(function (i) { return E('💨', 100 + i * 60, 50, 26); }).join('') : ''), '#fdf0d0');
  }
  var c10 = add('desertwater', '사막에서 물 찾기', '장치 만들기', '#e0a040', '흙탕물에서 맑은 물 얻기', '맑은 물을 한 컵 가득 모으기',
    [[function () { return V(P('M0 130Q160 104 320 130V180H0Z', '#e6c07a') + C(270, 34, 22, '#ffb52e') + E('🐪', 90, 110, 64) + E('😫', 190, 116, 44) + E('🥛', 240, 134, 26), '#fdf0d0'); }, '사막을 건너던 탐험대의 <b>물이 떨어졌어요!</b> 남은 건 흙탕물뿐이에요.'], [function () { return waterArt({ place: 'sun', cap: 'no', cup: 'mid', time: 'short' }, null); }, '그릇과 컵, 비닐, 돌이 있어요. <b>맑은 물</b>을 만들 수 있을까요?']],
    ['흙탕물이 증발하면 <b>흙</b>은 어떻게 될까요?', ['그릇에 남아요', '함께 날아가요', '물이 돼요'], 0, '물만 <b>수증기</b>가 되어 날아가고 흙은 남아요.'],
    [['비닐 안쪽에 물방울이 맺힌 까닭은?', '수증기가 식어 물이 되어서', '비닐이 녹아서', '비가 와서', '수증기가 비닐을 만나면?', '수증기가 물로 변하는 <b>응결</b>이에요.'], ['이 장치에서 일어난 일의 차례는?', '증발 → 응결', '응결 → 얼음', '끓음 → 얼음', '먼저 물이 수증기가 되었어요.', '<b>증발</b>한 수증기가 비닐에서 <b>응결</b>했어요.']],
    '물 → 수증기(<b>증발</b>) → 물(<b>응결</b>)! 상태가 바뀌는 성질로 맑은 물을 얻었어요.', ['햇볕 정수기', '큰 그릇 · 작은 컵 · 비닐 랩 · 작은 돌 · 소금물', ['큰 그릇에 소금물을 얕게 붓고 가운데에 컵을 놓아요.', '랩을 씌우고 컵 위쪽에 돌을 올려요.', '햇볕에 몇 시간 둔 뒤 컵을 살펴봐요.'], SAFE + '모은 물은 마시지 않고 관찰만 해요.'],
    { wtr_ok: ['맑은 물 한 방울', '증발과 응결 성공', '💧'], wtr_star: ['사막의 오아시스', '물 한 컵 가득', '🏝️'] }, { wtr_gone: ['날아간 물', '덮개가 없으면 수증기가 달아나요', '💨'], wtr_miss: ['엉뚱한 물방울', '가장 낮은 곳으로 모여요', '🎯'], wtr_slow: ['느릿느릿 그늘', '따뜻해야 증발이 빨라요', '🐢'] },
    bench({ hint: '놓을 <b>곳 · 덮개 · 컵 자리 · 기다릴 시간</b>을 정해요.', make: ['wtr_ok', 'wtr_star'], btn: '기다리기', init: { place: 'shade', cap: 'no', cup: 'side', time: 'short' }, art: waterArt, run: waterRun, rows: [{ k: 'place', name: '곳', opts: [['sun', '햇볕'], ['shade', '그늘']] }, { k: 'cap', name: '덮개', opts: [['no', '없음'], ['flat', '비닐'], ['stone', '비닐 + 가운데 돌']] }, { k: 'cup', name: '컵', opts: [['mid', '가운데'], ['side', '가장자리']] }, { k: 'time', name: '시간', opts: [['short', '1시간'], ['long', '하루']] }] }));

  /* 11. 강가에 집 짓기 */
  function riverRun(o) {
    var t = { out: ['rv_cut', '우르르! 강이 굽은 <b>바깥쪽</b>은 물이 빨라 땅이 깎여요. 집이 강으로 떨어졌어요!'], in0: ['rv_wet', '강 <b>안쪽</b>은 흙이 쌓이는 곳이라 깎이지는 않아요. 그런데 큰비에 집이 <b>잠겼어요</b>!'], cliff: ['rv_slide', '와르르! 비에 젖은 <b>비탈 흙</b>이 무너져 집을 덮쳤어요.'] };
    if (o.at === 'hill') return { say: '튼튼! 강에서 떨어진 <b>높고 단단한 언덕</b>은 큰비에도 안전해요. 강 가까이 살면서도 안전할 방법은 없을까요?', solve: 1, tag: '언덕 안전' };
    if (o.at === 'in' && o.help === 'wall') return { say: '성공! 흙이 쌓이는 <b>안쪽</b>에 집을 짓고 <b>둑</b>으로 넘치는 물을 막았어요. 강도 보이고 안전해요!', dare: 1, tag: '강가도 안전' };
    if (o.at === 'cliff' && o.help === 'tree') return { say: '<b>나무뿌리</b>가 흙을 꼭 잡아 줘서 비탈이 무너지지 않았어요!', solve: 1, tag: '비탈 안전' };
    if (o.at === 'out' && o.help !== 'no') return { say: '이번 비는 ' + (o.help === 'wall' ? '둑' : '나무') + window.SciRoom.josa.iga(o.help === 'wall' ? '둑' : '나무').slice(-1) + ' 막았지만, 바깥쪽은 계속 깎여 결국 <b>무너졌어요</b>.', fail: 'rv_cut', tag: '바깥쪽 무너짐' };
    var x = t[o.at === 'in' ? 'in0' : o.at]; return { say: x[1], fail: x[0], tag: { out: '바깥쪽 무너짐', in: '안쪽 잠김', cliff: '산사태' }[o.at] };
  }
  function riverArt(o, r) {
    var at = { out: [206, 92], in: [112, 96], cliff: [48, 62], hill: [286, 44] }, p = at[o.at], bad = r && r.fail, rain = r ? [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return L('M' + (14 + i * 42) + ' ' + (8 + i * 13 % 26) + 'l-4 14', '#6aa8d0', 3); }).join('') : '';
    return V(P('M0 0H90L60 70L0 96Z', '#a88a5a') + P('M246 0H320V96Q270 84 246 40Z', '#8fc46a') + L('M130 -10Q100 40 160 62Q210 84 166 120Q120 150 140 190', '#4aa3d8', r ? 46 : 32) + T('안쪽', 124, 66, 11) + T('바깥쪽', 226, 66, 11) + T('비탈', 30, 20, 12, '#fff') + T('언덕', 290, 14, 12) + (o.help === 'tree' ? E('🌳', p[0] - 24, p[1] + 8, 26) + E('🌳', p[0] + 24, p[1] + 10, 26) : o.help === 'wall' ? R(p[0] + (o.at === 'out' ? -32 : 20), p[1] - 14, 10, 34, '#8a97a0', 2) : '') + '<g' + (bad ? ' transform="rotate(28 ' + p[0] + ' ' + p[1] + ')"' : '') + '>' + E('🏠', p[0], p[1], 34) + '</g>' + (bad ? E('😱', p[0] + 26, p[1] - 26, 22) : r ? E('😄', p[0] + 26, p[1] - 22, 22) : '') + rain, r ? '#b8ccb0' : '#cfe8b0');
  }
  var c11 = add('riverhouse', '강가에 집 짓기', '자리 고르기', '#7a9a4a', '큰비에도 안전한 집 짓기', '강 바로 옆에 안전한 집 짓기',
    [[function () { return riverArt({ at: 'out', help: 'no' }, { fail: 1 }); }, '비버 가족의 집이 큰비에 <b>또 무너졌어요!</b> 벌써 세 번째예요.'], [function () { return riverArt({ at: 'hill', help: 'no' }, null); }, '강이 구불구불 흘러요. 어디에 지어야 <b>큰비에도 안전</b>할까요?']],
    ['강이 굽어 흐를 때 땅이 더 많이 <b>깎이는</b> 쪽은?', ['바깥쪽', '안쪽', '똑같아요'], 0, '바깥쪽은 물이 <b>빨라서</b> 더 많이 깎여요.'],
    [['강이 굽은 <b>안쪽</b>에 모래가 쌓이는 까닭은?', '물이 느리게 흘러서', '물이 빠르게 흘러서', '바람이 세서', '물이 느려지면 옮기던 흙을 어떻게 할까요?', '물이 느리면 흙을 <b>내려놓아</b> 쌓여요(퇴적).'], ['비탈에 나무를 심으면 좋은 점은?', '뿌리가 흙을 잡아 덜 무너져요', '비가 안 와요', '강이 사라져요', '산사태를 막은 것은 무엇이었나요?', '나무<b>뿌리</b>가 흙을 꼭 붙잡아 줘요.']],
    '흐르는 물은 땅을 <b>깎고, 옮기고, 쌓아요</b>. 이것을 알면 안전한 곳을 고를 수 있어요.', ['모래 언덕 강', '쟁반 · 젖은 모래나 흙 · 물컵', ['쟁반 한쪽에 모래 언덕을 만들고 구불구불 길을 내요.', '위에서 물을 천천히 부어요.', '깎인 곳과 쌓인 곳에 깃발을 꽂아요.'], SAFE + '흙물은 하수구에 버리지 않고 화단에 부어요.'],
    { rv_ok: ['튼튼한 집', '큰비에도 안전해요', '🏠'], rv_star: ['강이 보이는 집', '안쪽 + 둑으로 안전하게', '🏡'] }, { rv_cut: ['강으로 떨어진 집', '굽은 강의 바깥쪽은 깎여요', '🌊'], rv_wet: ['물에 잠긴 집', '강가는 넘칠 수 있어요', '💦'], rv_slide: ['흙에 덮인 집', '비탈은 무너질 수 있어요', '⛰️'] },
    bench({ hint: '집 지을 <b>자리</b>와 <b>지킴이</b>를 고르고 큰비를 내려 봐요.', make: ['rv_ok', 'rv_star'], btn: '큰비 내리기', init: { at: 'out', help: 'no' }, art: riverArt, run: riverRun, rows: [{ k: 'at', name: '자리', opts: [['out', '강 바깥쪽'], ['in', '강 안쪽'], ['cliff', '비탈 아래'], ['hill', '높은 언덕']] }, { k: 'help', name: '지킴이', opts: [['no', '없음'], ['tree', '나무'], ['wall', '둑']] }] }));

  /* 12. 정체 모를 생물: [그림, 이름, 색, 모양, 움직임, 사는 곳] */
  var MIC = [['@mold', '빵곰팡이', '푸르스름하고 까만 점', '가는 실 끝에 동그란 것', '꼼짝하지 않음', '오래된 빵'], ['@spira', '해캄', '초록색', '긴 실 속에 나선 띠', '꼼짝하지 않음', '연못'], ['@para', '짚신벌레', '투명함', '길쭉하고 둘레에 가는 털', '빙글빙글 헤엄침', '연못'], ['@rod', '막대 세균', '투명함', '물들여 보니 아주 작은 막대', '조금씩 꿈틀', '요구르트'], ['🍄', '버섯', '갈색', '우산 모양 갓', '꼼짝하지 않음', '죽은 나무']];
  function micMake(i) {
    var a = i == null ? rnd(5) : i, c = MIC[a], big = c[0];
    return { a: a, need: 3, suspects: MIC.map(function (m) { return [m[0], m[1], m[5]]; }),
      clues: { eye: ['색: ' + c[2], '먼저 눈으로! 색은 <b>' + c[2] + '</b>' + (/색$/.test(c[2]) ? '이에요.' : '이 보여요.').replace('투명함</b>이 보여요', '투명함</b>이에요')], lens: ['모양: ' + c[3], '현미경으로 크게 보니 <b>' + c[3] + '</b>!'], move: ['움직임: ' + c[4], '가만히 지켜보니 <b>' + c[4] + '</b>.'], place: ['찾은 곳: ' + c[5], '쪽지에 <b>' + c[5] + '</b>에서 찾았다고 적혀 있어요.'] },
      art: function (f) { return V(R(0, 132, 320, 48, '#c99658') + C(110, 74, 62, '#eaf6f0', ' stroke="#2a3a44" stroke-width="7"') + (f.lens ? '<g' + (c[4] === '빙글빙글 헤엄침' ? ' class="hover"' : '') + '>' + E(big, 110, 74, 84) + '</g>' : C(110, 74, 24, f.eye ? { 해캄: '#5aae4a', 빵곰팡이: '#5a7a6a', 버섯: '#a87040' }[c[1]] || '#cfe0e6' : '#c8d4d8', ' opacity=".8"')) + [['eye', '👁️', '눈', 216], ['lens', '🔬', '현미경', 284]].map(function (x) { return K.part(x[0], E(x[1], x[3], 44, 38) + T(x[2], x[3], 74, 13), x[3] - 30, 20, 60, 64); }).join('') + [['move', '⏱️', '지켜보기', 216], ['place', '📝', '쪽지', 284]].map(function (x) { return K.part(x[0], E(x[1], x[3], 118, 36) + T(x[2], x[3], 148, 13), x[3] - 30, 94, 60, 64); }).join('') + T('?', 110, 158, 20, '#fff'), '#dfeaf0'); },
      why: function (s) { var m = MIC[s]; return m[3] !== c[3] ? '현미경으로 본 모양이 달라요.' : ''; }, win: '정체는 <b>' + c[1] + '</b>! ' + { 빵곰팡이: '버섯과 같은 <b>균류</b>예요.', 해캄: '초록색이지만 식물이 아닌 <b>원생생물</b>이에요.', 짚신벌레: '벌레가 아닌 <b>원생생물</b>이에요.', '막대 세균': '아주 작고 단순한 <b>세균</b>이에요.', 버섯: '식물이 아닌 <b>균류</b>예요.' }[c[1]] };
  }
  var c12 = add('mystery', '정체 모를 생물', '현미경 탐정', '#6a5ab0', '이상한 생물의 정체 밝히기', '한 번에 정체 밝히기',
    [[function () { return micMake(2).art({}); }, '연구소에 이름표가 떨어진 <b>병 하나</b>가 왔어요. 안에 뭔가 있어요!'], [function () { return micMake(0).art({ eye: 1 }); }, '도구를 써서 살펴보고 <b>정체</b>를 밝혀 주세요.']],
    ['눈에 안 보일 만큼 작은 생물은 무엇으로 살펴볼까요?', ['현미경', '체온계', '저울'], 0, '<b>현미경</b>은 아주 작은 것을 크게 보여 줘요.'],
    [['버섯과 곰팡이의 같은 점은?', '포자로 번식하는 균류예요', '씨로 번식하는 식물이에요', '헤엄쳐요', '둘 다 초록 잎이 없어요.', '<b>균류</b>는 포자로 번식하고 다른 것에서 양분을 얻어요.'], ['짚신벌레와 해캄은 어떤 무리일까요?', '원생생물', '곤충', '식물', '연못에 사는 아주 단순한 생물이에요.', '동물도 식물도 균류도 아닌 <b>원생생물</b>이에요.']],
    '생김새 · 움직임 · 사는 곳을 <b>꼼꼼히 관찰</b>하면 처음 보는 생물도 어느 무리인지 알 수 있어요.', ['곰팡이 관찰 일기', '식빵 한 조각 · 지퍼 백 2개', ['식빵을 반으로 나눠 한쪽에만 물을 조금 뿌려요.', '지퍼 백에 넣어 꼭 닫고 따뜻한 곳에 둬요.', '날마다 봉지 밖에서 보고 그려요.'], SAFE + '봉지는 절대 열지 말고, 다 보면 그대로 버려요.'],
    { mic_ok: ['현미경 탐정 배지', '정체를 밝혔어요', '🔬'], mic_star: ['작은 생물 박사', '한 번에 밝혔어요', '🎓'] }, { mic_wrong: ['잘못 붙인 이름표', '모양과 움직임을 다시 봐요', '🏷️'], mic_hasty: ['대충 본 관찰', '세 가지는 살펴봐야 해요', '🙈'] },
    sleuth({ hint: '<b>눈 · 현미경 · 지켜보기 · 쪽지</b>를 눌러 살펴보고 정체를 밝혀요.', make: micMake, prize: ['mic_ok', 'mic_star'], wrong: 'mic_wrong', hasty: 'mic_hasty' }));

  /* =================== 4학년 2학기 =================== */
  /* 13. 달 사진 */
  function moonName(d) { return d >= 2 && d <= 4 ? '초승달' : d >= 7 && d <= 8 ? '상현달' : d >= 14 && d <= 16 ? '보름달' : d >= 22 && d <= 23 ? '하현달' : d >= 26 && d <= 28 ? '그믐달' : ''; }
  function moonRun(o) { var n = moonName(o.d), none = o.d < 2 || o.d > 28; return { say: none ? '찰칵! 어? 달이 <b>거의 안 보여요</b>. 이때는 달이 안 보이는 때예요.' : n ? '찰칵! 음력 ' + o.d + '일의 달은 <b>' + n + '</b>!' : '찰칵! 음력 ' + o.d + '일의 달이에요. ' + (o.d < 15 ? '<b>차오르는</b> 중이에요.' : '<b>기울어 가는</b> 중이에요.'), tag: n || '음력 ' + o.d + '일', fail: none ? 'mn_dark' : n ? null : 'mn_between' }; }
  function moonArt(o, r) { return V(K.stars(320, 140, 44) + P('M0 150Q160 128 320 150V180H0Z', '#1f3a34') + (r ? G(160, 74, K.moonG(o.d, 46)) : T('?', 160, 74, 50, '#ffe9a0')) + E('📷', 60, 140, 38) + T('음력 ' + o.d + '일', 262, 158, 17, '#ffe9a0'), '#1d2748'); }
  function isMoon(n) { return function (o) { return moonName(o.d) === n; }; }
  var c13 = add('moonshot', '달 사진 주문', '날짜 맞히기', '#5a6ab8', '초승달과 보름달 사진 찍기', '하현달까지 찍기',
    [[function () { return V(K.stars(320, 170, 50) + G(160, 78, K.moonG(14.7, 50)) + E('📷', 70, 138, 46), '#1d2748'); }, '천문대 사진관에 주문이 밀렸어요. "<b>초승달</b> 사진 주세요!"'], [function () { return V(K.stars(320, 170, 50) + [3, 7.5, 14.75, 22, 26.5].map(function (d, i) { return G(40 + i * 60, 80, K.moonG(d, 22)); }).join(''), '#1d2748'); }, '달은 날마다 모양이 달라요. <b>음력 며칠</b>에 찍어야 할까요?']],
    ['보름달을 보려면 음력 며칠쯤일까요?', ['3일쯤', '15일쯤', '28일쯤'], 1, '음력 <b>15일</b>쯤이에요. 추석과 정월 대보름을 떠올려요.'],
    [['달 모양이 바뀌는 차례로 바른 것은?', '초승달 → 상현달 → 보름달', '보름달 → 상현달 → 초승달', '그믐달 → 보름달 → 초승달', '음력 3일, 8일, 15일이에요.', '차오른 뒤 다시 기울어요: 초승 → 상현 → <b>보름</b> → 하현 → 그믐.'], ['보름달을 찍고 다시 보름달을 찍으려면?', '약 30일 기다려요', '다음 날 찍어요', '7일 기다려요', '같은 모양은 얼마 만에 돌아올까요?', '달의 모양은 <b>약 30일</b>마다 되풀이돼요.']],
    '달의 모양은 <b>약 30일</b>마다 되풀이돼요. 달력의 음력 날짜를 보면 오늘 밤 달을 맞힐 수 있어요!', ['과자 달', '크림이 든 둥근 과자 5개 · 숟가락', ['과자를 떼어 크림이 있는 쪽을 달이라고 해요.', '숟가락으로 크림을 깎아 초승달부터 그믐달까지 만들어요.', '차례대로 늘어놓고 이름을 말해요.'], SAFE + '다 만든 뒤에는 맛있게 먹어요.'],
    { mn_ok: ['달 사진첩', '초승달과 보름달', '🌕'], mn_star: ['달 사진작가', '하현달까지 찍었어요', '📸'] }, { mn_dark: ['깜깜한 사진', '음력 1일쯤에는 달이 안 보여요', '🌑'], mn_between: ['이름 없는 달', '이름 사이의 달이에요', '🌔'] },
    bench({ hint: '<b>음력 날짜</b>를 정하고 사진을 찍어요. 주문한 달은 며칠쯤일까요?', make: ['mn_ok', 'mn_star'], need: 2, btn: '찰칵!', init: { d: 10 }, art: moonArt, run: moonRun, orders: [['🌙 초승달', isMoon('초승달')], ['🌕 보름달', isMoon('보름달')], ['도전! 하현달', isMoon('하현달')]], rows: [{ k: 'd', name: '음력', min: 1, max: 29, unit: '일' }] }));

  /* 14. 생태계 균형 */
  function ecoRun(o) {
    if (!o.w) return { say: '늑대가 없으니 토끼가 <b>끝없이</b> 늘어 풀을 모두 먹어 버렸어요. 10년 뒤, 아무도 안 남았어요…', fail: 'eco_boom', tag: '토끼 폭발', e: [0, 1, 0] };
    if (o.h < o.w * 2) return { say: '늑대가 너무 많아 토끼를 <b>모두</b> 잡아먹었어요. 먹이가 없어진 늑대도 떠났어요.', fail: 'eco_wolf', tag: '늑대가 너무 많음', e: [10, 0, 0] };
    if (o.h > o.w * 4) return { say: '토끼에 비해 늑대가 <b>모자라요</b>. 토끼가 마구 늘어 풀밭이 사라졌어요.', fail: 'eco_boom', tag: '토끼 폭발', e: [0, 2, 0] };
    if (o.g * 2 < o.h * 3) return { say: '토끼가 먹을 <b>풀이 모자라요</b>. 토끼가 줄자 늑대도 굶었어요.', fail: 'eco_hungry', tag: '풀이 모자람', e: [1, 1, 0] };
    return o.w > 1 ? { say: '10년 뒤에도 늑대 가족까지 <b>모두 건강</b>해요! 아주 튼튼한 생태계예요.', dare: 1, tag: '균형!', e: [o.g, o.h, o.w] } : { say: '10년 뒤에도 풀, 토끼, 늑대가 <b>모두 살아 있어요</b>! 그런데 늑대가 혼자라 외롭대요. 둘 이상도 살 수 있을까요?', solve: 1, tag: '균형!', e: [o.g, o.h, o.w] };
  }
  function ecoArt(o, r) { var e = r ? r.e : [o.g, o.h, o.w], h = P('M6 120Q160 60 314 120Q320 176 160 178Q0 176 6 120Z', e[0] < 3 ? '#e0c98a' : '#c0e09a'), i; for (i = 0; i < e[0]; i++) h += E('🌿', 34 + i * 47 % 256, 138 + i * 23 % 28, 20); for (i = 0; i < e[1]; i++) h += E('🐰', 54 + i * 61 % 220, 112 + i * 17 % 34, 23); for (i = 0; i < e[2]; i++) h += E('🐺', 92 + i * 52, 98, 32); return V(h + T(r ? '10년 뒤: 풀 ' + e[0] + ' · 토끼 ' + e[1] + ' · 늑대 ' + e[2] : '처음: 풀 ' + e[0] + ' · 토끼 ' + e[1] + ' · 늑대 ' + e[2], 160, 24, 17), '#dff1fb'); }
  var c14 = add('balance', '동물 섬의 균형', '수 맞추기', '#5a9a5a', '10년 뒤에도 모두 살아남게 하기', '늑대가 둘 이상이어도 균형 이루기',
    [[function () { return ecoArt({ g: 9, h: 5, w: 2 }, null); }, '동물 섬에 새로 이사할 식구를 정해요. "늑대는 무서우니 <b>빼자!</b>"'], [function () { return ecoArt({}, { e: [0, 1, 0] }); }, '그랬더니 섬이 <b>황무지</b>가 됐어요! 몇 마리씩 살아야 모두 행복할까요?']],
    ['늑대가 하나도 없으면 토끼는 오래오래 행복할까요?', ['네, 안전하니까요', '아니요, 먹이가 모자라져요', '아무 변화 없어요'], 1, '토끼가 너무 늘면 <b>풀이 사라져</b> 토끼도 굶어요.'],
    [['토끼가 갑자기 늘어나면 <b>풀</b>은 어떻게 될까요?', '줄어들어요', '늘어나요', '그대로예요', '토끼는 무엇을 먹나요?', '많이 먹히니 <b>줄어들어요</b>.'], ['생물의 종류와 수가 알맞게 유지되는 것은?', '생태계 평형', '먹이 사슬', '서식지', '모두가 오래 살아남은 섬의 모습이에요.', '<b>생태계 평형</b>이 깨지면 되돌리는 데 오래 걸려요.']],
    '무서워 보이는 늑대도 생태계에 <b>꼭 필요해요</b>. 모두가 이어져 있으니까요!', ['먹이 그물 만들기', '종이 · 가위 · 실', ['풀, 메뚜기, 개구리, 뱀, 매, 쥐 그림 카드를 만들어요.', '먹고 먹히는 것끼리 실로 이어요.', '하나를 빼면 누가 영향을 받는지 이야기해요.'], SAFE + '가위를 조심해요.'],
    { eco_ok: ['살아 있는 섬', '모두가 살아남았어요', '🏝️'], eco_star: ['균형의 수호자', '늑대 가족도 함께', '🐺'] }, { eco_boom: ['토끼 천만 마리', '늑대가 모자라면 토끼가 마구 늘어요', '🐰'], eco_wolf: ['배고픈 늑대들', '늑대가 너무 많으면 먹이가 없어져요', '🦴'], eco_hungry: ['텅 빈 풀밭', '풀이 가장 많아야 해요', '🍂'] },
    bench({ hint: '<b>풀 · 토끼 · 늑대</b>의 수를 정하고 10년을 지내 봐요. 어느 것이 가장 많아야 할까요?', make: ['eco_ok', 'eco_star'], btn: '10년 지내기', init: { g: 4, h: 4, w: 0 }, art: ecoArt, run: ecoRun, rows: [{ k: 'g', name: '풀', min: 2, max: 10, unit: '무더기' }, { k: 'h', name: '토끼', min: 1, max: 8, unit: '마리' }, { k: 'w', name: '늑대', min: 0, max: 4, unit: '마리' }] }));

  /* 15. 탁구공 병원 */
  var PAT = { ball: ['🏓', '찌그러진 탁구공'], hole: ['🕳️', '구멍 난 탁구공'], bottle: ['🧴', '마개 닫은 빈 병'], balloon: ['🎈', '쪼그라든 풍선'] };
  function pongRun(o) {
    var h = o.t === 'hot', c = o.t === 'ice';
    if (o.p === 'hole') return { say: h ? '뽀글뽀글! 커진 공기가 <b>구멍으로</b> 빠져나가 안 펴져요.' : '구멍 난 공은 그대로예요.', fail: 'pg_hole', tag: '구멍 난 공 실패' };
    if (o.t === 'warm') return { say: '미지근한 물에서는 <b>별로 달라지지 않아요</b>. 온도를 크게 바꿔 볼까요?', fail: 'pg_warm', tag: '그대로', z: 0 };
    if (o.p === 'ball') return h ? { say: '뿅! 속의 공기가 <b>커지면서</b> 찌그러진 곳을 밀어 폈어요!', tag: '공 펴짐', z: 1 } : { say: '더 <b>찌그러졌어요</b>! 차가워지면 공기가 작아져요.', fail: 'pg_more', tag: '더 찌그러짐', z: -1 };
    if (o.p === 'bottle') return c ? { say: '우지끈! 손도 안 댔는데 병이 <b>찌그러졌어요</b>. 속의 공기가 작아졌어요!', tag: '병 찌그러짐', z: -1 } : { say: '병이 더 <b>팽팽</b>해졌어요. 찌그러뜨리려면 반대로!', tag: '병 팽팽', z: 1 };
    return h ? { say: '풍선이 <b>빵빵</b>해졌어요! 속의 공기가 커졌어요.', tag: '풍선 빵빵', z: 1 } : { say: '풍선이 더 <b>쪼글쪼글</b>해졌어요.', fail: 'pg_more', tag: '더 쪼글', z: -1 };
  }
  function pongArt(o, r) { var z = r ? r.z || 0 : 0, col = { hot: '#f5b8a0', warm: '#a8dcf0', ice: '#cfe6f6' }[o.t], body = { ball: C(160, 84, 30, '#fff', ' stroke="#d0a060" stroke-width="3"') + (z === 1 ? '' : P('M138 64Q160 ' + (z ? 100 : 84) + ' 182 64', '#e8dcc4', ' stroke="#d0a060" stroke-width="2"')), hole: C(160, 84, 30, '#fff', ' stroke="#d0a060" stroke-width="3"') + P('M138 64Q160 84 182 64', '#e8dcc4') + C(174, 96, 5, '#444') + (r && o.t === 'hot' ? E('💨', 200, 76, 22) : ''), bottle: z === -1 ? P('M146 40H174V54L186 70L170 88L184 106L176 124H144L134 104L150 88L134 70L146 54Z', '#d8f0e0', ' stroke="#6a9a7a" stroke-width="3"') : P('M146 40H174V54Q190 62 190 78V124H130V78Q130 62 146 54Z', '#d8f0e0', ' stroke="#6a9a7a" stroke-width="3"') + R(143, 32, 34, 10, '#3b73c4', 3), balloon: '<ellipse cx="160" cy="84" rx="' + [16, 24, 38][z + 1] + '" ry="' + [20, 30, 46][z + 1] + '" fill="#f28da0" stroke="#d2607a" stroke-width="3"/>' + P('M154 ' + (84 + [20, 30, 46][z + 1]) + 'l6 -4l6 4l-6 8z', '#d2607a') }[o.p]; return V(R(50, 98, 220, 66, col, 8) + L('M50 72V156q0 10 10 10H260q10 0 10 -10V72', '#8fb0bd', 5) + (o.t === 'ice' ? E('@ice', 84, 104, 28) + E('@ice', 236, 106, 28) : o.t === 'hot' ? E('♨️', 84, 60, 30) + E('♨️', 236, 60, 30) : '') + body, '#fff4f0'); }
  var c15 = add('pingpong', '찌그러진 탁구공 병원', '고치기', '#e07a9a', '탁구공을 펴고, 손 안 대고 병 찌그러뜨리기', '쪼그라든 풍선까지 살려 내기',
    [[function () { return pongArt({ p: 'ball', t: 'warm' }, null); }, '내일이 탁구 대회인데 공이 <b>찌그러졌어요</b>! 새 공을 살 수도 없어요.'], [function () { return pongArt({ p: 'balloon', t: 'ice' }, { z: -1 }); }, '병원에는 <b>병과 풍선</b> 환자도 왔어요. 온도를 바꾸면 고칠 수 있을까요?']],
    ['찌그러진 탁구공은 어느 물에 넣어야 펴질까요?', ['얼음물', '뜨거운 물', '미지근한 물'], 1, '뜨거우면 속의 공기가 <b>커져서</b> 밀어 펴요.'],
    [['기체의 온도가 <b>높아지면</b> 부피는?', '커져요', '작아져요', '그대로예요', '풍선이 빵빵해졌을 때를 떠올려요.', '기체는 <b>따뜻하면 커지고 차가우면 작아져요</b>.'], ['구멍 난 탁구공이 펴지지 않은 까닭은?', '커진 공기가 구멍으로 빠져나가서', '물이 적어서', '공이 너무 커서', '뽀글뽀글 나온 것은 무엇일까요?', '공기가 갇혀 있어야 <b>밀어내는 힘</b>이 생겨요.']],
    '기체는 <b>온도</b>에 따라 부피가 달라져요. 여름과 겨울에 자전거 타이어가 달라지는 것도 같은 까닭이에요!', ['냉장고 속 병', '빈 페트병 · 냉장고', ['빈 페트병 마개를 꼭 닫아요.', '냉장고에 한 시간 넣기 전에 모양을 그려요.', '꺼내서 견주고, 따뜻한 곳에 두면 어떻게 될지 봐요.'], SAFE + '뜨거운 물 실험은 어른만 해요.'],
    { pg_ok: ['다시 둥근 탁구공', '공기의 힘으로 폈어요', '🏓'], pg_star: ['기체 의사 선생님', '환자 셋을 모두 고쳤어요', '👩‍⚕️'] }, { pg_hole: ['구멍 난 환자', '공기가 새면 못 밀어요', '🕳️'], pg_warm: ['미지근한 치료', '온도 차이가 커야 해요', '😐'], pg_more: ['더 쪼글쪼글', '차가우면 공기가 작아져요', '🥶'] },
    bench({ hint: '<b>환자</b>와 <b>물의 온도</b>를 골라 넣어 봐요. (뜨거운 물은 화면에서만!)', make: ['pg_ok', 'pg_star'], need: 2, btn: '물에 넣기', init: { p: 'ball', t: 'warm' }, art: pongArt, run: pongRun, orders: [['탁구공 펴기', function (o) { return o.p === 'ball' && o.t === 'hot'; }], ['손 안 대고 병 찌그러뜨리기', function (o) { return o.p === 'bottle' && o.t === 'ice'; }], ['도전! 풍선 빵빵하게', function (o) { return o.p === 'balloon' && o.t === 'hot'; }]], rows: [{ k: 'p', name: '환자', opts: Object.keys(PAT).map(function (k) { return [k, PAT[k][1]]; }) }, { k: 't', name: '물', opts: [['ice', '얼음물'], ['warm', '미지근'], ['hot', '뜨거움']] }] }));

  /* 16. 뜨거워진 마을: [값, 줄이기 점수, 맞추기, 이름, 그림] */
  var PLAN = { tree: [3, 2, 0, '나무 심기', '🌳'], bike: [2, 1, 0, '자전거 길', '🚲'], sun: [4, 3, 0, '햇빛 전기', '🌞'], shade: [2, 0, 1, '그늘막', '⛱️'], air: [2, -2, 0, '문 열고 에어컨', '❄️'] };
  function townRun(o) {
    var c = 0, d = 0, a = 0, n = 0, k; for (k in PLAN) if (o[k]) { c += PLAN[k][0]; d += PLAN[k][1]; a += PLAN[k][2]; n++; }
    if (c > 7) return { say: '돈주머니가 <b>텅!</b> 동전 ' + c + '개가 필요해요. 7개 안에서 골라야 해요.', fail: 'tw_coin', tag: '동전 모자람', d: 0 };
    if (!n) return { say: '아무것도 안 했더니 마을이 <b>더 뜨거워졌어요</b>!', fail: 'tw_none', tag: '더 더워짐', d: -1 };
    if (o.air) return { say: '가게 안은 시원한데 전기를 펑펑 써서 바깥은 <b>더 더워졌어요</b>!', fail: 'tw_air', tag: '악순환', d: d };
    if (d >= 3 && a) return { say: '온실가스를 <b>줄이고</b>, 더위를 피할 <b>그늘</b>까지! 모두 행복한 마을이 됐어요.', dare: 1, tag: '줄이기 + 맞추기', d: d };
    if (d >= 3) return { say: '온실가스가 줄어 마을이 <b>시원해지기 시작</b>했어요! 그래도 아직 더운 날, 어르신들이 쉴 <b>그늘</b>도 있으면 좋겠어요.', solve: 1, tag: '온실가스 줄임', d: d };
    return { say: a && !d ? '그늘은 생겼지만 <b>온실가스는 그대로</b>예요. 줄이는 일도 함께 해요!' : '조금 나아졌지만 <b>아직 모자라요</b>. 온실가스를 더 줄여 봐요.', fail: 'tw_little', tag: '조금 부족', d: d };
  }
  function townArt(o, r) { var d = r ? r.d : 0, hot = !r || d < 3, c = 0, k; for (k in PLAN) if (o[k]) c += PLAN[k][0]; return V(C(282, 30, 18, '#ffb52e') + R(0, 134, 320, 46, hot ? '#d8b070' : '#9fce7a') + E('🏠', 50, 116, 42) + E('🏢', 104, 104, 56) + (o.sun ? E('🌞', 104, 64, 26) : E('🏭', 160, 106, 48)) + (o.tree ? E('🌳', 206, 112, 40) + E('🌳', 236, 118, 34) : '') + (o.bike ? E('🚲', 56, 158, 34) : E('🚗', 56, 158, 30)) + (o.shade ? E('⛱️', 276, 128, 44) : '') + (o.air ? E('❄️', 128, 96, 22) + E('🔌', 150, 150, 26) : '') + E(!r ? '😓' : d >= 3 ? '😄' : '🥵', 190, 158, 34) + G(20, 16, K.thermo(6, 10, r ? 34 - d * 2 : 34, 20, 38)) + T('동전 ' + c + ' / 7', 250, 164, 15, c > 7 ? '#d2493f' : '#2f4a44'), hot ? '#ffe3c8' : '#dff1fb'); }
  var c16 = add('hottown', '뜨거워진 마을', '계획 세우기', '#e0603a', '동전 7개로 온실가스 줄이기', '줄이기와 더위 피하기를 함께 하기',
    [[function () { return townArt({}, null); }, '마을이 해마다 <b>더 뜨거워져요</b>. 아이스크림이 나오자마자 녹아요!'], [function () { return townArt({ tree: 1, bike: 1, shade: 1 }, { d: 3 }); }, '마을 회의에서 <b>동전 7개</b>를 줬어요. 어디에 써야 할까요?']],
    ['에어컨을 더 세게 틀면 마을 전체가 시원해질까요?', ['네, 모두 시원해요', '아니요, 바깥은 더 더워져요', '아무 상관 없어요'], 1, '전기를 만들며 <b>온실가스</b>가 나오고 뜨거운 바람도 밖으로 나가요.'],
    [['온실가스를 <b>줄이는</b> 일은?', '나무 심기와 햇빛 전기 쓰기', '그늘막 세우기', '문 열고 에어컨 켜기', '그늘막은 더위를 피하는 일이에요.', '나무는 이산화 탄소를 <b>흡수</b>하고, 햇빛 전기는 태우지 않아요.'], ['그늘막을 세우는 것은 어떤 일일까요?', '달라진 기후에 맞추는 일', '온실가스를 줄이는 일', '더 덥게 하는 일', '이미 더워진 날을 안전하게 지내려면?', '줄이기와 <b>맞추기(적응)</b>를 함께 해야 해요.']],
    '기후변화는 <b>줄이기</b>와 <b>맞추기</b>를 함께 해야 해요. 정해진 돈으로 무엇을 먼저 할지 정하는 것도 과학이에요!', ['우리 집 전기 탐정', '종이 · 연필', ['집 안에서 안 쓰는데 켜져 있는 것을 찾아요.', '끄거나 뽑아도 되는지 부모님께 물어봐요.', '일주일 동안 지킨 날에 표시해요.'], SAFE + '콘센트는 부모님이 만져요.'],
    { tw_ok: ['시원해지는 마을', '온실가스를 줄였어요', '🌳'], tw_star: ['기후 시장님', '줄이기와 맞추기를 함께', '🏅'] }, { tw_coin: ['텅 빈 돈주머니', '쓸 수 있는 만큼만!', '👛'], tw_none: ['가만히 있는 마을', '아무것도 안 하면 더 더워져요', '🦥'], tw_air: ['에어컨 악순환', '안은 시원, 밖은 더 더워요', '🥵'], tw_little: ['조금 모자란 계획', '더 줄일 방법을 찾아요', '🤏'] },
    bench({ hint: '동전 <b>7개</b>로 할 일을 골라요. 다시 누르면 [안 함]으로 바꿀 수 있어요.', make: ['tw_ok', 'tw_star'], btn: '1년 지내기', init: { tree: 0, bike: 0, sun: 0, shade: 0, air: 0 }, art: townArt, run: townRun, rows: Object.keys(PLAN).map(function (k) { return { k: k, name: PLAN[k][4] + ' ' + PLAN[k][3], opts: [[1, '하기 (동전 ' + PLAN[k][0] + ')'], [0, '안 함']] }; }) }));

  window.SciLab.add([c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14, c15, c16]);
  window.SciCase = { _t: { seesaw: sawRun, plantpost: plantRun, seedshop: seedRun, umbrella: umbRun, clam: clamRun, magtrain: trainRun, desertwater: waterRun, riverhouse: riverRun, balance: ecoRun, pingpong: pongRun, hottown: townRun, moonshot: moonRun, sound: soundRun, visitor: nightMake, flu: fluMake, mystery: micMake, NIGHT: NIGHT } };
})();
