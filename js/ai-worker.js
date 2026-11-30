/* 컴퓨터 생각 전용(Web Worker) — js/ai.js 가 부름. 놀이 규칙 파일과 엔진만 읽음(화면 코드는 함수 안에만 있어 그냥 실려도 안 돌아감). */
self.window = self;
importScripts('../games/chess.js', '../games/baduk.js', '../games/janggi.js',
  '../games/ai/chess-ai.js', '../games/ai/baduk-ai.js', '../games/ai/janggi-ai.js');
self.onmessage = function (e) {
  var d = e.data;
  try { self.postMessage({ id: d.id, res: self.PG_ENGINES[d.game][d.fn].apply(null, d.args) }); }
  catch (err) { self.postMessage({ id: d.id, err: String(err && err.message || err) }); }
};
