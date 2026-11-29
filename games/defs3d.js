/* 입체 표현용 그라데이션 모음(2026-11-28) — 체스 말 · 바둑 · 오목 돌 · 장기 말 · 나무 판이 같이 씀.
   문서에 숨은 svg 하나로 한 번만 넣고, 각 그림은 fill="url(#…) 대신색" 으로 씀(못 찾으면 대신색). */
(function () {
  if (document.getElementById('pg3dDefs')) return;
  function lin(id, x2, y2, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>';
  }
  function rad(id, cx, cy, r, stops) {
    return '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fx="' + cx + '" fy="' + cy + '">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</radialGradient>';
  }
  var d = '' +
    /* 체스 말: 왼쪽 위에서 빛 */
    lin('csGW', 1, .25, [[0, '#ffffff'], [.38, '#fbf2df'], [.75, '#e0c99c'], [1, '#a98a5a']]) +
    lin('csGB', 1, .25, [[0, '#8a7b72'], [.3, '#4e433d'], [.7, '#2a221f'], [1, '#0e0a08']]) +
    lin('csFrame', 0, 1, [[0, '#8a5a35'], [.5, '#6b4528'], [1, '#4a2e18']]) +
    lin('csSqL', 1, 1, [[0, '#f7e7cb'], [1, '#ecd3ab']]) +
    lin('csSqD', 1, 1, [[0, '#c49163'], [1, '#a9744a']]) +
    /* 바둑 · 오목 돌 */
    rad('stB', .35, .3, .75, [[0, '#7a7a7a'], [.25, '#3a3a3a'], [.7, '#141414'], [1, '#000']]) +
    rad('stW', .35, .3, .8, [[0, '#ffffff'], [.45, '#f4f1e8'], [.85, '#d6d0c2'], [1, '#b3ab9a']]) +
    /* 나무 판(오목 · 바둑 · 장기) */
    lin('wdBoard', 1, 1, [[0, '#efcd8b'], [.5, '#e3b56c'], [1, '#d29d52']]) +
    lin('wdEdge', 0, 1, [[0, '#a8743a'], [1, '#6e4520']]) +
    /* 장기 말: 윗면 나무 · 옆면 */
    rad('jgTop', .4, .3, .85, [[0, '#ffffff'], [.6, '#f6f2e8'], [1, '#ddd6c6']]) +
    lin('jgSide', 0, 1, [[0, '#d9d2c2'], [1, '#9c9484']]);
  var el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('id', 'pg3dDefs'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('width', '0'); el.setAttribute('height', '0');
  el.style.position = 'absolute'; el.style.width = '0'; el.style.height = '0'; el.style.overflow = 'hidden';
  el.innerHTML = '<defs>' + d + '<filter id="pgSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>';
  (document.body || document.documentElement).appendChild(el);
})();
