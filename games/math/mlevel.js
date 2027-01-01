/* 놀이 임무가 쓰는 공통 자료(2027-01-01): 도토리 그림 · 갈래 이름 · 임무를 넣은 학기. 수준 진단은 mdiag.js 로 옮김(예전 5단계 진단은 docs\지운 코드). */
window.MathData = (function () {
  var A = window.MathArt;
  function guide(mood) { return A.squirrel(mood).replace('class="dt', 'class="pr dt'); }
  var AREA = { num: '수', calc: '셈', meas: '도형과 재기', think: '생각하기' };
  /* 임무를 넣은 학기: 1 = 1학년 준비 */
  var TERM = { '1': ['m11', 'm12', 'm13', 'm14', 'm15'], '2-1': ['m21', 'm22', 'm23', 'm24', 'm25', 'm26'], '2-2': ['m31', 'm32', 'm33', 'm34', 'm35', 'm36'], '3-1': ['m41', 'm42', 'm43', 'm44', 'm45'], '3-2': ['m46'], '4-1': ['m51', 'm52', 'm53', 'm55'], '4-2': ['m54'] };
  return { guide: guide, AREA: AREA, TERM: TERM, MISSIONS: window.MathMissions };
})();
