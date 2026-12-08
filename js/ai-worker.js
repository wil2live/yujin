/* 컴퓨터 생각 전용(Web Worker) — js/ai.js 가 부름. 놀이 규칙 파일과 엔진만 읽음(화면 코드는 함수 안에만 있어 그냥 실려도 안 돌아감). */
self.window = self;
/* ?v= 를 규칙 파일에도 붙여 옛 캐시를 안 씀(2026-12-08) */
var V = self.location.search || '';
importScripts('../games/chess.js' + V, '../games/baduk.js' + V, '../games/janggi.js' + V,
  '../games/ai/chess-ai.js' + V, '../games/ai/baduk-ai.js' + V, '../games/ai/janggi-ai.js' + V);
self.onmessage = function (e) {
  var d = e.data;
  try { self.postMessage({ id: d.id, res: self.PG_ENGINES[d.game][d.fn].apply(null, d.args) }); }
  catch (err) { self.postMessage({ id: d.id, err: String(err && err.message || err) }); }
};
