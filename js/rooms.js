/* 방과 놀이 목록. 새 놀이가 완성되면 그 줄에 mount 만 넣으면 '만드는 중'이 저절로 풀립니다. */
(function () {
  function svg(body) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + body + '</svg>'; }
  function word(t, size) { return '<span class="pg-mark-w" style="font-size:' + (size || 1) + 'em">' + t + '</span>'; }
  function stone(x, y, r, dark) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (dark ? '#26231f' : '#fbf8ef') + '" stroke="#26231f" stroke-width="1.5"/>'; }
  function cells(list, c) {
    var h = '';
    for (var i = 0; i < list.length; i++) h += '<rect x="' + list[i][0] * 11 + '" y="' + list[i][1] * 11 + '" width="10" height="10" rx="1.5" fill="' + (list[i][2] || c) + '"/>';
    return h;
  }

  var MARK = {
    math: word('7×8', .92),
    english: word('ABC', .92),
    korean: word('가나', 1),
    science: svg('<path d="M19 6h10M21 6v13L10 38a4 4 0 0 0 3.5 6h21a4 4 0 0 0 3.5-6L27 19V6" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M15 33h18l4 8H11z" fill="currentColor"/>'),
    history: svg('<path d="M4 20q20-4 40 0l-5-9H9z" fill="currentColor"/><path d="M10 22v18M38 22v18M18 22v18M30 22v18M6 42h36" stroke="currentColor" stroke-width="3"/>'),
    logic: word('?!', 1.1),
    typing: svg('<rect x="3" y="12" width="42" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor"><rect x="8" y="17" width="5" height="5" rx="1"/><rect x="15" y="17" width="5" height="5" rx="1"/><rect x="22" y="17" width="5" height="5" rx="1"/><rect x="29" y="17" width="5" height="5" rx="1"/><rect x="36" y="17" width="5" height="5" rx="1"/><rect x="10" y="24" width="5" height="5" rx="1"/><rect x="17" y="24" width="5" height="5" rx="1"/><rect x="24" y="24" width="5" height="5" rx="1"/><rect x="31" y="24" width="5" height="5" rx="1"/><rect x="14" y="31" width="20" height="4" rx="1"/></g>'),
    chess: svg('<circle cx="24" cy="12" r="7" fill="currentColor"/><path d="M19 19q2 11-7 21h24q-9-10-7-21z" fill="currentColor"/><rect x="9" y="39" width="30" height="5" rx="2" fill="currentColor"/>'),
    janggi: svg('<path d="M15 5h18l10 10v18L33 43H15L5 33V15z" fill="#fbf8ef" stroke="#a8322d" stroke-width="2.5"/><text x="24" y="32" font-size="22" text-anchor="middle" fill="#a8322d" font-family="serif">漢</text>'),
    baduk: svg('<path d="M6 16h36M6 32h36M16 6v36M32 6v36" stroke="currentColor" stroke-width="2"/>' + stone(16, 16, 7, true) + stone(32, 32, 7, false) + stone(32, 16, 7, true)),
    omok: svg(stone(8, 40, 5, true) + stone(16, 32, 5, true) + stone(24, 24, 5, true) + stone(32, 16, 5, true) + stone(40, 8, 5, true)),
    hanyang: svg('<circle cx="24" cy="24" r="19" fill="#e2b442" stroke="#8a6514" stroke-width="2.5"/><rect x="18" y="18" width="12" height="12" fill="#fffaf0" stroke="#8a6514" stroke-width="2"/>'),
    marble: svg('<rect x="7" y="7" width="34" height="34" rx="7" fill="#fbf8ef" stroke="#26231f" stroke-width="2.5"/><circle cx="16" cy="16" r="3.5" fill="#a8322d"/><circle cx="32" cy="16" r="3.5" fill="#a8322d"/><circle cx="24" cy="24" r="3.5" fill="#a8322d"/><circle cx="16" cy="32" r="3.5" fill="#a8322d"/><circle cx="32" cy="32" r="3.5" fill="#a8322d"/>'),
    blokus: svg('<g transform="translate(3 3)">' + cells([[0, 0, '#2d4a7a'], [0, 1, '#2d4a7a'], [1, 1, '#2d4a7a'], [2, 0, '#a8322d'], [3, 0, '#a8322d'], [3, 1, '#a8322d'], [1, 2, '#d9a520'], [2, 2, '#d9a520'], [2, 3, '#d9a520'], [0, 3, '#2f6b4f']]) + '</g>'),
    dobble: svg('<circle cx="24" cy="24" r="20" fill="#fbf8ef" stroke="#26231f" stroke-width="2.5"/><circle cx="17" cy="16" r="5" fill="#a8322d"/><rect x="26" y="11" width="9" height="9" fill="#2d4a7a"/><path d="M12 36l6-10 6 10z" fill="#2f6b4f"/><circle cx="32" cy="31" r="6" fill="#d9a520"/>'),
    ubongo: svg('<rect x="3" y="3" width="42" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 3"/><g transform="translate(8 8)">' + cells([[0, 0, '#a8322d'], [1, 0, '#a8322d'], [0, 1, '#a8322d'], [2, 0, '#2d4a7a'], [2, 1, '#2d4a7a'], [1, 1, '#2d4a7a'], [0, 2, '#d9a520'], [1, 2, '#d9a520'], [2, 2, '#d9a520']]) + '</g>'),
    glow: svg((function () {
      var col = ['#f1c232', '#e5483d', '#f28a1f', '#3da45a', '#3a80d6', '#9356cc', '#e5483d'], c = [[24, 24, col[0]]], s = '';
      for (var n = 0; n < 6; n++) { var an = Math.PI / 3 * n; c.push([24 + 13.2 * Math.cos(an), 24 + 13.2 * Math.sin(an), col[n + 1]]); }
      for (var i = 0; i < c.length; i++) {
        var p = '';
        for (var k = 0; k < 6; k++) { var a = Math.PI / 180 * (60 * k - 30); p += (c[i][0] + 7.2 * Math.cos(a)).toFixed(1) + ',' + (c[i][1] + 7.2 * Math.sin(a)).toFixed(1) + ' '; }
        s += '<polygon points="' + p + '" fill="' + c[i][2] + '" stroke="#26231f" stroke-width="1"/>';
      }
      return s;
    })()),
    basket: svg('<path d="M6 22h36l-4 20H10z" fill="#b97c43" stroke="#6b4220" stroke-width="2"/><path d="M9 30h30M8 36h32" stroke="#6b4220" stroke-width="1.5"/>' +
      '<path d="M12 22q12-18 24 0" fill="none" stroke="#6b4220" stroke-width="2.5"/><circle cx="16" cy="19" r="5" fill="#e0413a"/><circle cx="25" cy="17" r="5" fill="#f28a1f"/><circle cx="33" cy="19" r="5" fill="#8a4fc4"/>'),
    maze: svg('<rect x="4" y="4" width="40" height="40" rx="4" fill="#3d7a3a"/><path d="M8 10h14v8h-6v8h18v-8h-6V10h12v28H32v-6h-6v6H8z" fill="#f1dfae"/>' +
      '<circle cx="15" cy="34" r="4" fill="#c8423a" stroke="#fff" stroke-width="1.5"/><path d="M33 13l1.6 3.4 3.6.4-2.7 2.4.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.4 3.6-.4z" fill="#f7c600"/>'),
    yut: svg([0, 1, 1, 0].map(function (v, i) { return '<rect x="' + (4 + i * 10.5) + '" y="5" width="8.5" height="38" rx="4.2" fill="' + (v ? '#f7e3b5' : '#8a5426') + '" stroke="#4e2f16" stroke-width="1.5"/>' + (v ? '' : '<path d="M' + (6 + i * 10.5) + ' 14l4.5 4m0-4l-4.5 4M' + (6 + i * 10.5) + ' 22l4.5 4m0-4l-4.5 4M' + (6 + i * 10.5) + ' 30l4.5 4m0-4l-4.5 4" stroke="#f7e3b5" stroke-width="1.5"/>'); }).join('')),
    penguin: svg('<path d="M24 4c9 0 12 7 12 14 4 8 3 24-12 24S8 26 12 18C12 11 15 4 24 4z" fill="#3372cf"/><path d="M24 22c8 0 9 18 0 18s-8-18 0-18zM24 12c3-4 9-2 9 3 0 5-5 7-9 7s-9-2-9-7c0-5 6-7 9-3z" fill="#fffdf8"/><circle cx="20" cy="15" r="1.7" fill="#23211f"/><circle cx="28" cy="15" r="1.7" fill="#23211f"/><path d="M21 18h6l-3 3.5zM17 41l-5 4h10zM31 41l5 4H26z" fill="#f39a1f"/>'),
    quoridor: svg('<g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="5" width="11" height="11"/><rect x="18" y="5" width="11" height="11"/><rect x="31" y="5" width="11" height="11"/><rect x="5" y="18" width="11" height="11"/><rect x="18" y="18" width="11" height="11"/><rect x="31" y="18" width="11" height="11"/><rect x="5" y="31" width="11" height="11"/><rect x="18" y="31" width="11" height="11"/><rect x="31" y="31" width="11" height="11"/></g><rect x="4" y="15.5" width="26" height="3.5" fill="#a8322d"/><circle cx="23.5" cy="36.5" r="4" fill="#2d4a7a"/>')
  };

  window.PG_ROOMS = [
    {
      id: 'study', name: '공부방', hint: '문제를 풀면 공부 별을 받아요',
      items: [
        { id: 'korean', name: '국어공부', sub: '수준 진단 · 하루 임무', mark: MARK.korean, mount: function (host, ctx) { return window.KorRoom.mount(host, ctx); } },
        { id: 'english', name: '영어공부', sub: '수준 진단 · 하루 임무', mark: MARK.english, mount: function (host, ctx) { return window.EngRoom.mount(host, ctx); } },
        { id: 'math', name: '수학공부', sub: '수준 진단 · 도토리 마을', mark: MARK.math, mount: function (host, ctx) { return window.MathHub.mount(host, ctx); } },
        { id: 'science', name: '과학공부', sub: '수준 진단 · 수상한 연구소', mark: MARK.science, mount: function (host, ctx) { return window.SciHub.mount(host, ctx); } },
        { id: 'history', name: '역사공부', sub: '시간 탐험대 · 유물 모으기', mark: MARK.history, mount: function (host, ctx) { return window.HistHub.mount(host, ctx); } },
        { id: 'logic', name: '논리공부', sub: '하루 한 생각 · 퍼즐', mark: MARK.logic, mount: function (host, ctx) { return window.LogicRoom.mount(host, ctx); } },
        { id: 'typing', name: '자판 연습', sub: '한글 · 영어 자판', mark: MARK.typing, mount: function (host, ctx) { return window.TypingRoom.mount(host, ctx); } }
      ]
    },
    {
      id: 'play', name: '놀이방', hint: '끝까지 하면 놀이 별을 받아요',
      items: [
        { id: 'chess', name: '체스', sub: '2명 · 컴퓨터와도', mark: MARK.chess, mount: function (host, ctx) { return window.ChessGame.mount(host, ctx); } },
        { id: 'janggi', name: '장기', sub: '2명 · 컴퓨터와도', mark: MARK.janggi, mount: function (host, ctx) { return window.JanggiGame.mount(host, ctx); } },
        { id: 'baduk', name: '바둑', sub: '9 · 13 · 19줄 · 따먹기', mark: MARK.baduk, mount: function (host, ctx) { return window.BadukGame.mount(host, ctx); } },
        { id: 'omok', name: '오목', sub: '2명 · 컴퓨터와도', mark: MARK.omok, mount: function (host, ctx) { return window.OmokGame.mount(host, ctx); } },
        { id: 'hanyang', name: '한양 거상', orig: '스플렌더', sub: '2~4명 · 컴퓨터와도', mark: MARK.hanyang, mount: function (host, ctx) { return window.HanyangGame.mount(host, ctx); } },
        { id: 'marble', name: '브루마블', mark: MARK.marble },
        { id: 'blokus', name: '조각 땅따먹기', orig: '블로커스', sub: '2~4명 · 컴퓨터와도', mark: MARK.blokus, mount: function (host, ctx) { return window.PiecesGame.mount(host, ctx); } },
        { id: 'dobble', name: '짝꿍 그림 찾기', orig: '도블', sub: '혼자 · 2~4명 · 컴퓨터와도', mark: MARK.dobble, mount: function (host, ctx) { return window.DobbleGame.mount(host, ctx); } },
        { id: 'ubongo', name: '조각 맞추기', orig: '우봉고', sub: '혼자 단계 · 가족 대결', mark: MARK.ubongo, mount: function (host, ctx) { return window.FitGame.mount(host, ctx); } },
        { id: 'quoridor', name: '울타리 길막기', orig: '쿼리도', sub: '2~4명 · 컴퓨터와도', mark: MARK.quoridor, mount: function (host, ctx) { return window.QuoridorGame.mount(host, ctx); } },
        { id: 'glow', name: '여섯 빛 모으기', orig: '인지니어스', sub: '2~4명 · 컴퓨터와도', mark: MARK.glow, mount: function (host, ctx) { return window.GlowGame.mount(host, ctx); } },
        { id: 'basket', name: '열매 바구니', orig: '컬러레토', sub: '2~5명 · 컴퓨터와도', mark: MARK.basket, mount: function (host, ctx) { return window.BasketGame.mount(host, ctx); } },
        { id: 'maze', name: '움직이는 미로', orig: '라비린스', sub: '2~4명 · 컴퓨터와도', mark: MARK.maze, mount: function (host, ctx) { return window.MazeGame.mount(host, ctx); } },
        { id: 'yut', name: '윷놀이', sub: '2~4명 · 편 놀이 · 컴퓨터와도', mark: MARK.yut, mount: function (host, ctx) { return window.YutGame.mount(host, ctx); } },
        { id: 'penguin', name: '펭귄 얼음탑', orig: '펭귄파티', sub: '2~6명 · 컴퓨터와도', mark: MARK.penguin, mount: function (host, ctx) { return window.PenguinGame.mount(host, ctx); } }
      ]
    }
  ];
})();
