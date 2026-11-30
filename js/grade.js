/* 급수 · 승급전(2026-11-29 사용자 결정 — 장기 · 바둑 · 체스).
   급수 번호 g: 0 = 18급 … 17 = 1급. 사람마다 놀이마다 'grade_<놀이>' = { g, rec:[최근 승급전 1/0, 5개까지], hist:[] } (계정에 함께 저장).
   혼자 컴퓨터와 둔 판만 셈: 컴퓨터가 내 급수보다 높을 때.
   - 한 급 위(승급전): 최근 5판 중 3판 이기면 한 급 오름 · 지면 기록만(내려가지 않음)
   - 두 급 이상 위(도전): 이기면 바로 그 컴퓨터 한 급 아래까지 오름
   - 내 급수 이하(연습) · 힌트나 무르기를 쓴 판은 급수에 안 들어감 */
window.PG_GRADE = (function () {
  var TOP = 17;
  function name(i) { return (18 - i) + '급'; }
  function key(game) { return 'grade_' + game; }
  function get(ctx, game) { var d = ctx.load(key(game), null); return d && typeof d.g === 'number' ? d : { g: 0, rec: [], hist: [] }; }
  function wins(rec) { var n = 0; for (var i = 0; i < rec.length; i++) n += rec[i] ? 1 : 0; return n; }
  function cpuIdx(lv) { var m = /^g(\d+)$/.exec(lv || ''); return m ? Math.max(0, Math.min(TOP, +m[1])) : -1; }
  function kind(my, c) { return c <= my ? 'practice' : c === my + 1 ? 'promo' : 'challenge'; }
  function kindName(k) { return { practice: '연습', promo: '승급전', challenge: '도전' }[k]; }
  function bot(lv) { var c = cpuIdx(lv); if (c < 0) return { easy: '🙂', normal: '🤖', hard: '🦉' }[lv] || '🤖'; return c < 6 ? '🙂' : c < 12 ? '🤖' : '🦉'; }
  function recText(d) { var w = wins(d.rec), l = d.rec.length - w; return d.rec.length ? '최근 승급전 ' + w + '승 ' + l + '패' : '승급전 기록 없음'; }
  function status(ctx, game) {
    var d = get(ctx, game);
    return '내 급수 <b>' + name(d.g) + '</b>' + (d.g >= TOP ? ' (가장 높은 급수)' : ' · ' + recText(d) + ' — 한 급 위 컴퓨터를 5판 중 3판 이기면 ' + name(d.g + 1));
  }
  /* res: 1 이김 · 0 짐 · .5 비김. 돌려줌 {counted, from, to, msg} */
  function record(ctx, game, c, res) {
    var d = get(ctx, game), from = d.g, out = { counted: false, from: from, to: from, msg: '' };
    if (c <= d.g) { out.msg = '연습 판이에요(내 급수 이하 컴퓨터) — 급수에는 안 들어가요.'; return out; }
    out.counted = true;
    if (res === 1 && c >= d.g + 2) { d.g = Math.min(TOP, c - 1); d.rec = []; }
    else {
      d.rec.push(res === 1 ? 1 : 0); if (d.rec.length > 5) d.rec.shift();
      if (wins(d.rec) >= 3) { d.g = Math.min(TOP, d.g + 1); d.rec = []; }
    }
    d.hist = (d.hist || []).concat([{ at: Date.now(), c: c, res: res }]).slice(-30);
    ctx.save(key(game), d);
    out.to = d.g;
    if (d.g > from) out.msg = '🎉 <b>' + name(d.g) + '</b>으로 올랐어요!';
    else if (res === 1) out.msg = kindName(kind(from, c)) + ' 이겼어요! ' + recText(d) + ' — 5판 중 3판 이기면 ' + name(from + 1) + '.';
    else out.msg = kindName(kind(from, c)) + ' 기록: ' + recText(d) + '. 급수는 내려가지 않아요. 다시 도전해요!';
    return out;
  }
  var LABEL = { good: '좋은 수예요! 👍', ok: '괜찮은 수예요.', bad: '조금 아쉬운 수예요.', blunder: '큰 실수였어요!' };
  return { TOP: TOP, name: name, get: get, cpuIdx: cpuIdx, kind: kind, kindName: kindName, bot: bot, status: status, record: record, LABEL: LABEL,
    cpuName: function (i) { return '컴퓨터(' + name(i) + ')'; } };
})();
