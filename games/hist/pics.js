/* '시간순으로 공부' 그림 이야기(①)의 그림 파일 — games/hist/img/<이름>.jpg 가 있으면(img/list.js 의 HistImg) 그 그림을, 없으면 코드 그림을 그대로 보여 줍니다.
   이름: 우리 역사 kr-<단계>-<몇 번째> · 세계 역사 world-<단계>-<몇 번째> (예: kr-9-1). 넣는 법은 docs\역사공부 그림 만들기.md.
   단계 내용(kr.js · world.js · kr3.js · world3.js)과 img/list.js 뒤에 불러옵니다. hist.js 는 sl.art 를 그대로 그리므로 고칠 것이 없습니다. */
(function () {
  var IMG = window.HistImg || {}, T = window.HistTracks || {};
  /* 이야기 그림을 함께 쓰는 장면(앞에서부터 있는 것) */
  var SAME = {
    'kr-14-1': ['dangun-1'], 'kr-14-2': ['dangun-2', 'dangun'], 'kr-14-3': ['dangun-5'],
    'kr-20-1': ['jumong-1'], 'kr-20-2': ['jumong-2'], 'kr-20-3': ['jumong-5'], 'world-14-2': ['pyramid']
  };
  /* 그림 아래 이름표: 보통은 원래 그림의 이름을 그대로 씀. '' = 안 붙임(그림에 없는 것이 이름에 있을 때) */
  var CAP = {
    'kr-1-2': '짚신 · 소달구지', 'kr-1-3': '부채 · 편지', 'kr-11-1': '청동 거울 · 비파형 동검 · 청동 방울', 'kr-18-1': '위만', 'kr-19-3': '영고',
    'world-2-3': '게르 · 양 떼', 'world-2-4': '수상 가옥', 'world-5-1': '발굴', 'world-10-2': '강 · 기름진 땅',
    'kr-3-1': '제기차기 · 팽이치기 · 연날리기', 'kr-12-2': '', 'kr-15-3': '', 'kr-17-2': '', 'kr-19-2': '마가(말) · 우가(소) · 저가(돼지) · 구가(개)',
    'world-9-3': '매머드 뼈로 지은 집', 'world-14-3': '스핑크스', 'world-21-3': '', 'world-29-2': ''
  };
  function first(name) {
    var l = [name].concat(SAME[name] || []), i;
    for (i = 0; i < l.length; i++) if (IMG[l[i]]) return l[i];
    return '';
  }
  function cap(name, art) {
    if (CAP[name] != null) return CAP[name];
    var out = '', m, re = /<figcaption>(.*?)<\/figcaption>|<span class="hx-arrow">(.*?)<\/span>/g;
    while ((m = re.exec(art))) out += m[2] ? ' ' + m[2] + ' ' : (out && !/ $/.test(out) ? ' · ' : '') + m[1];
    return out;
  }
  ['kr', 'world'].forEach(function (k) {
    var n = 0;
    ((T[k] || {}).eras || []).forEach(function (era) {
      era.forEach(function (st) {
        n++;
        if (!st.concept || !st.concept.forEach) return;
        st.concept.forEach(function (sl, i) {
          var name = k + '-' + n + '-' + (i + 1), f = first(name), c;
          if (!f) return;
          c = cap(name, sl.art || '');
          sl.art = '<figure class="hx-photo"><img src="games/hist/img/' + f + '.jpg?v=' + IMG[f] + '" alt="" draggable="false">' + (c ? '<figcaption>' + c + '</figcaption>' : '') + '</figure>';
        });
      });
    });
  });
})();
