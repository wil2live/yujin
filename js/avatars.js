/* 식구 캐릭터 6종. 얼굴 · 머리 · 옷 색만 다르게 그린 간단한 그림입니다. */
window.PG_AVATARS = (function () {
  var INK = '#2a241c';
  function face(skin) {
    return '<circle cx="14" cy="35" r="3.5" fill="' + skin + '"/><circle cx="50" cy="35" r="3.5" fill="' + skin + '"/>' +
      '<circle cx="32" cy="34" r="18" fill="' + skin + '"/>' +
      '<circle cx="25.5" cy="34" r="2.2" fill="' + INK + '"/><circle cx="38.5" cy="34" r="2.2" fill="' + INK + '"/>' +
      '<circle cx="21" cy="40" r="3" fill="#f2a0a0" opacity=".55"/><circle cx="43" cy="40" r="3" fill="#f2a0a0" opacity=".55"/>' +
      '<path d="M26.5 41.5q5.5 5 11 0" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>';
  }
  function body(shirt) { return '<path d="M9 64q0-13 23-13t23 13z" fill="' + shirt + '"/>'; }
  function glasses(c) {
    return '<g fill="none" stroke="' + c + '" stroke-width="1.6"><circle cx="25.5" cy="34" r="5"/><circle cx="38.5" cy="34" r="5"/><path d="M30.5 34h3"/></g>';
  }

  var LIST = [
    { id: 'dad', label: '아빠', bg: '#cfe3f2', svg: body('#2d4a7a') + face('#f1c9a5') +
        '<path d="M13.5 32q0-19 18.5-19t18.5 19q-3-9-18.5-9t-18.5 9z" fill="#3b2a20"/>' + glasses('#3b2a20') },
    { id: 'mom', label: '엄마', bg: '#f6d6dc', svg: '<path d="M11 38q0-24 21-24t21 24v20h-9v-16h-24v16h-9z" fill="#5a3a22"/>' + body('#a8322d') + face('#f4d0b0') +
        '<path d="M14 32q2-17 18-17t18 17q-9-11-18-7-7 3-18 7z" fill="#5a3a22"/>' },
    { id: 'boy', label: '남자아이', bg: '#d7ecd2', svg: body('#2f6b4f') + face('#f6d3b3') +
        '<path d="M14 31q1-17 18-17t18 17l-4.5-5-3.5 3.5-4.5-4.5-4 4.5-4.5-4.5-3.5 3.5z" fill="#2a1d14"/>' },
    { id: 'girl', label: '여자아이', bg: '#f8e3b5', svg: '<circle cx="11" cy="28" r="6.5" fill="#4a2c18"/><circle cx="53" cy="28" r="6.5" fill="#4a2c18"/>' +
        '<circle cx="15" cy="24" r="2.2" fill="#e05a7a"/><circle cx="49" cy="24" r="2.2" fill="#e05a7a"/>' + body('#d9a520') + face('#f8d8bc') +
        '<path d="M14 31q1-17 18-17t18 17q-7-8-18-8t-18 8z" fill="#4a2c18"/>' },
    { id: 'grandpa', label: '할아버지', bg: '#e6e0d3', svg: body('#6b5a40') + face('#efc8a4') +
        '<path d="M14 36q-1-9 4-13M50 36q1-9-4-13" fill="none" stroke="#cfc9bd" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M26 39.5q6-3 12 0" fill="none" stroke="#cfc9bd" stroke-width="2.6" stroke-linecap="round"/>' + glasses('#6b5a40') },
    { id: 'grandma', label: '할머니', bg: '#e7dcef', svg: '<circle cx="32" cy="14" r="7" fill="#d6d1c7"/>' + body('#6a4c8c') + face('#f2cdb0') +
        '<path d="M14 33q1-17 18-17t18 17q-6-9-18-9t-18 9z" fill="#d6d1c7"/>' }
  ];

  function find(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return LIST[2];
  }
  return {
    list: LIST,
    find: find,
    html: function (id, cls) {
      var a = find(id);
      return '<svg class="pg-av ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="' + a.bg + '"/>' +
        a.svg + '</svg>';
    }
  };
})();
