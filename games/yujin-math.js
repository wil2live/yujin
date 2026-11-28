/* 한양 거상. tools/port_yujin.js 로 원본에서 옮긴 코드입니다.
   수학공부(개념수학 · 원리수학)는 2026-11-06 사용자 요청으로 지움 — 지우기 전 사본 docs\지운 코드\. 이름은 그대로 둠.
   entry: 'hanyang' */
window.YujinMath = {
  mount: function (host, ctx, entry) {
    const el = document.createElement('div');
    el.className = 'board';
    el.id = 'app';
    host.appendChild(el);
    const offs = [];
    const listen = (t, e, f) => { t.addEventListener(e, f); offs.push(() => t.removeEventListener(e, f)); };

const $app = el;
const S = { screen:'gsetup', sound:true };

let ac=null;
function beep(ok){ if(!S.sound) return; try{
  ac = ac || new (window.AudioContext||window.webkitAudioContext)();
  const notes = ok ? [660,880] : [300,220];
  notes.forEach((f,k)=>{ const o=ac.createOscillator(), g=ac.createGain(); o.type= ok?'triangle':'sine'; o.frequency.value=f;
    const t=ac.currentTime+k*.12; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.25,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.18);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t+.2); });
}catch(e){} }

function go(screen){ S.screen=screen; render(); }

function render(){
  if(S.screen==='menu') return ctx.exit();
  ctx.showBar(S.screen!=='game');
  $app.classList.toggle('hanji', S.screen==='gsetup'||S.screen==='game');
  ({gsetup, game:gRender})[S.screen]();
}

/* ================= 한양 거상 ================= */
const GC=['w','b','r','g','k'];
const GN={w:'백자',b:'청자',r:'비단',g:'인삼',k:'먹',y:'금'};
const ICON={
 w:'<path d="M15 6h10v4c7 2 10 7 10 13 0 8-7 12-15 12S5 31 5 23c0-6 3-11 10-13z" fill="#fbfaf6" stroke="#6d675c" stroke-width="1.8"/><path d="M15 10h10" stroke="#6d675c" stroke-width="1.4"/><path d="M11 20q3-3 6 0t6 0 6 0" fill="none" stroke="#7d9bc4" stroke-width="1.4"/>',
 b:'<path d="M16 4h8v3c6 2 9 6 9 11 0 7-4 12-7 17H14c-3-5-7-10-7-17 0-5 3-9 9-11z" fill="#8fbfb1" stroke="#2f5d52" stroke-width="1.8"/><path d="M13 20c3-3 6-1 7 1 2-3 5-3 7-1" fill="none" stroke="#f3faf7" stroke-width="1.6"/><circle cx="20" cy="27" r="2" fill="#f3faf7"/>',
 r:'<rect x="9" y="11" width="26" height="18" rx="2" fill="#c0443c" stroke="#6e1f1a" stroke-width="1.8"/><ellipse cx="9" cy="20" rx="4" ry="9" fill="#e07a6f" stroke="#6e1f1a" stroke-width="1.8"/><ellipse cx="9" cy="20" rx="1.6" ry="3.5" fill="#6e1f1a"/><path d="M17 12l-3 16M23 12l-3 16M29 12l-3 16" stroke="#f0c75e" stroke-width="1.5"/>',
 g:'<path d="M20 12V5M20 6l-6-2M20 6l6-2" stroke="#3f7a3a" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="13" cy="4.5" rx="3.2" ry="2" fill="#5a9a4a"/><ellipse cx="27" cy="4.5" rx="3.2" ry="2" fill="#5a9a4a"/><ellipse cx="20" cy="4" rx="2" ry="3" fill="#5a9a4a"/><path d="M16 13c3-2 5-2 8 0 1 6 0 10-2 14M22 27l4 9M21 27l-2 9M18 24l-6 7" fill="none" stroke="#c99a5b" stroke-width="3.4" stroke-linecap="round"/><path d="M16 13c3-2 5-2 8 0 1 6 0 10-2 14" fill="none" stroke="#e8c999" stroke-width="1.6" stroke-linecap="round"/>',
 k:'<ellipse cx="20" cy="33" rx="15" ry="4.5" fill="#5a544d" stroke="#1d1a18" stroke-width="1.4"/><ellipse cx="20" cy="32" rx="8" ry="2" fill="#1d1a18"/><rect x="15" y="4" width="10" height="25" rx="2" fill="#2b2826" stroke="#000" stroke-width="1.4" transform="rotate(12 20 16)"/><path d="M18 9h5M18 13h5" stroke="#c9a23a" stroke-width="1.4" transform="rotate(12 20 16)"/>',
 y:'<circle cx="20" cy="20" r="16" fill="#e2b442" stroke="#8a6514" stroke-width="2"/><circle cx="20" cy="20" r="12" fill="none" stroke="#a87d1e" stroke-width="1.2"/><rect x="15.5" y="15.5" width="9" height="9" fill="#fffaf0" stroke="#8a6514" stroke-width="1.6"/>'};
const HAT='<svg class="hat" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="27" rx="18" ry="4.5" fill="#2b2826"/><path d="M13 26c0-9 3-14 7-14s7 5 7 14z" fill="#2b2826"/><path d="M12 29c3 6 5 8 8 9M28 29c-3 6-5 8-8 9" stroke="#2b2826" stroke-width="1.2" fill="none"/></svg>';
const ic=c=>`<svg class="ic" viewBox="0 0 40 40" aria-hidden="true">${ICON[c]}</svg>`;
const SEATN={S:'주작',W:'백호',N:'현무',E:'청룡'};
const ROT={S:0,W:90,N:180,E:-90};
const PAT=[
 [[[1,1,1,1],0],[[2,1,1],0],[[2,2],0],[[3],0],[[1,2,2],0],[[2,1],0],[[3,1],0],[[4],1]],
 [[[3,2,2],1],[[2,3,3],1],[[4,2,1],2],[[5],2],[[5,3],2],[[6],3]],
 [[[3,3,4,4],3],[[7],4],[[5,4,3],4],[[7,3],5]]];
const TIERN=['장수','객주','거상'];
function makeCards(){
  const decks=[[],[],[]];
  PAT.forEach((pats,t)=>GC.forEach((c,ci)=>pats.forEach(([amts,p],j)=>{
    const others=GC.filter(x=>x!==c); const rot=(j+ci)%4; const o=[...others.slice(rot),...others.slice(0,rot)];
    const cost={}; amts.forEach((a,k)=>cost[o[k]]=a);
    decks[t].push({c,p,cost,t,name:`${GN[c]} ${TIERN[t]}`,id:`${t}${c}${j}`});
  })));
  return decks;
}
function makeNobles(){
  const names=['영의정','좌의정','우의정','대제학','암행어사','관찰사','판서','도승지','병마절도사','어의'];
  const out=[];
  for(let i=0;i<5;i++) out.push({req:{[GC[i]]:4,[GC[(i+1)%5]]:4}});
  for(let i=0;i<5;i++) out.push({req:{[GC[i]]:3,[GC[(i+2)%5]]:3,[GC[(i+3)%5]]:3}});
  return out.map((n,k)=>({...n,name:names[k]}));
}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const GS={n:2, mode:'table', names:{}};
try{ const g=JSON.parse(localStorage.getItem('hy_setup')||'null'); if(g) Object.assign(GS,g); }catch(e){}
let G=null;
function seatsFor(n,mode){ return mode==='table' ? ({2:['S','N'],3:['S','W','N'],4:['S','W','N','E']})[n] : ['L0','R0','L1','R1'].slice(0,n); }
const DEFN=['주작','청룡','백호','현무','백호','현무'];
function defaultName(i){ if(i===0) return ctx.name; return GS.mode==='table'?SEATN[seatsFor(GS.n,'table')[i]]:['주작','청룡','백호','현무'][i]; }

/* 자리마다 누가 하나(2026-11-14): 이름 입력 대신 식구 목록에서 고름. GS.who[i] = 식구 id, '' = 손님(자리 이름 그대로) */
function seatName(i){ return GS.mode==='table'?SEATN[seatsFor(GS.n,'table')[i]]:['주작','청룡','백호','현무'][i]; }
function hyOpts(){ return ctx.people().map(p=>({id:p.id,name:p.name,avatar:p.avatar})); }
function whoOf(i){
  const ppl=hyOpts(), w=GS.who||{};
  let id = (i in w) ? w[i] : (i===0 ? ctx.me : '');
  return ppl.find(p=>p.id===id) || null;
}
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function nameOf(i){ const p=whoOf(i); return p ? p.name : seatName(i); }
let hyOpen=null, hyFocus=null;
function gsetup(){
  const names=[0,1,2,3].slice(0,GS.n).map(i=>nameOf(i));
  const opts=hyOpts();
  const faceHy=p=>p?ctx.avatar(p.avatar,'mini'):'<span class="hy-guest">🙂</span>';
  const seatBox=i=>{
    const p=whoOf(i), open=hyOpen===i;
    let h=`<div class="hy-seat${open?' open':''}"><span class="hy-lbl">${i+1}번째${GS.mode==='table'?` · ${seatName(i)} 자리(${({S:'아래',W:'왼쪽',N:'위',E:'오른쪽'})[seatsFor(GS.n,'table')[i]]})`:''}</span>
      <button class="hy-seat-b" type="button" data-hs="${i}" aria-expanded="${open}">${faceHy(p)}<span>${escH(names[i])}</span><i>${open?'▲':'▼'}</i></button>`;
    if(open){
      h+='<div class="hy-pick" role="listbox">';
      const list=opts.map(o=>({id:o.id,p:o})).concat([{id:'',p:null}]);
      list.forEach(o=>{
        const cur=(p?p.id:'')===o.id;
        let other=-1; if(o.id) for(let m=0;m<GS.n;m++) if(m!==i && whoOf(m) && whoOf(m).id===o.id) other=m;
        h+=`<button class="hy-pick-o${cur?' on':''}" type="button" role="option" aria-selected="${cur}" data-hp="${i},${o.id}">${faceHy(o.p)}<span>${o.p?escH(o.p.name):'손님 · '+seatName(i)}</span>${cur?'<i>✓</i>':other>=0?`<i>${other+1}번째와 바꿈</i>`:''}</button>`;
      });
      h+='</div>';
    }
    return h+'</div>';
  };
  $app.innerHTML=`<div class="setup">
    <div class="top"><h1><em>한양</em> 거상</h1><button class="hlink" id="back">처음으로</button></div>
    <p class="label">몇 명이 할까요?</p>
    <div class="opt">${[2,3,4].map(n=>`<button class="ob n" data-n="${n}" aria-pressed="${GS.n===n}">${n}명</button>`).join('')}</div>
    <p class="label">TV를 어떻게 놓았나요?</p>
    <div class="opt">
      <button class="ob" data-mode="table" aria-pressed="${GS.mode==='table'}">바닥에 눕혀서<small>TV를 가운데 두고 동서남북에 둘러앉아요. 각자 쪽으로 화면이 돌아가 있어요.</small></button>
      <button class="ob" data-mode="wall" aria-pressed="${GS.mode==='wall'}">벽에 걸어서<small>TV 앞에 앉아요. 왼쪽·오른쪽에 각자의 자리판이 있어요.</small></button>
    </div>
    <p class="label">누가 할까요? (차례 순서)</p>
    <div class="hy-seats">${names.map((nm,i)=>seatBox(i)).join('')}</div>
    <button class="gostart" id="gstart">장사 시작!</button>
    <p class="label">규칙: 차례마다 ① 서로 다른 물건 3개 가져오기 ② 같은 물건 2개 가져오기(4개 이상 남았을 때) ③ 상점 찜하기(금 1개 받기, 최대 3장) ④ 상점 사기 중 하나를 해요. 산 상점은 할인이 되고, 조건을 채우면 귀인이 찾아와요(3점). 누가 15점이 되면 그 바퀴까지 하고 끝나요.</p>
  </div>`;
  const keep=()=>{ GS.who=GS.who||{}; for(let i=0;i<4;i++){ const p=whoOf(i); GS.who[i]=p?p.id:''; } };
  const closeList=()=>{ if(hyOpen!=null){ hyFocus=hyOpen; hyOpen=null; } };
  back.onclick=()=>go('menu');
  $app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ keep(); hyOpen=null; GS.n=+b.dataset.n; gsetup(); });
  $app.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ keep(); hyOpen=null; GS.mode=b.dataset.mode; gsetup(); });
  $app.querySelectorAll('[data-hs]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const i=+b.dataset.hs; if(hyOpen===i){ hyOpen=null; hyFocus=i; } else hyOpen=i; gsetup(); });
  $app.querySelectorAll('[data-hp]').forEach(b=>b.onclick=e=>{
    e.stopPropagation(); keep();
    const k=b.dataset.hp.indexOf(','), i=+b.dataset.hp.slice(0,k), id=b.dataset.hp.slice(k+1);
    /* 같은 식구가 다른 자리에 있으면 두 자리를 맞바꿈 */
    if(id) for(let m=0;m<GS.n;m++) if(m!==i && GS.who[m]===id) GS.who[m]=GS.who[i];
    GS.who[i]=id; hyOpen=null; hyFocus=i; gsetup();
  });
  const root=$app.querySelector('.setup');
  /* 목록 밖을 누르면 닫음 */
  root.onclick=e=>{ if(hyOpen!=null && !e.target.closest('.hy-seat.open') && !e.target.closest('button')){ closeList(); gsetup(); } };
  /* 목록: 위 · 아래로 옮기기, Esc 닫기 */
  const pick=$app.querySelector('.hy-pick');
  if(pick) pick.onkeydown=e=>{
    const os=[...pick.querySelectorAll('.hy-pick-o')], at=os.indexOf(document.activeElement);
    if(e.key==='Escape'){ e.preventDefault(); closeList(); gsetup(); }
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const nx=os[Math.max(0,Math.min(os.length-1,at+(e.key==='ArrowDown'?1:-1)))]; if(nx) nx.focus(); }
  };
  gstart.onclick=()=>{ keep(); hyOpen=null; try{localStorage.setItem('hy_setup',JSON.stringify(GS));}catch(e){} gNew(); };
  const f = hyOpen!=null ? ($app.querySelector('.hy-pick-o.on')||$app.querySelector('.hy-pick-o')) : hyFocus!=null ? $app.querySelector(`[data-hs="${hyFocus}"]`) : null;
  hyFocus=null; if(f) f.focus();
}

function gNew(){
  const n=GS.n, per={2:4,3:5,4:7}[n];
  const decks=makeCards().map(shuffle);
  const seats=seatsFor(n,GS.mode);
  G={n, mode:GS.mode, decks, market:decks.map(d=>d.splice(0,4)),
    nobles:shuffle(makeNobles()).slice(0,n+1),
    bank:{w:per,b:per,r:per,g:per,k:per,y:5},
    players:Array.from({length:n},(_,i)=>({name:nameOf(i), seat:seats[i], tok:{w:0,b:0,r:0,g:0,k:0,y:0}, bonus:{w:0,b:0,r:0,g:0,k:0}, cards:[], res:[], nobles:[]})),
    cur:0, sel:[], phase:'act', last:false, modal:null, toast:null, exitArm:false, over:false};
  go('game');
}
const pts=p=>p.cards.reduce((s,c)=>s+c.p,0)+3*p.nobles.length;
const tokTotal=p=>Object.values(p.tok).reduce((a,b)=>a+b,0);
function need(p,card){ let gold=0; GC.forEach(x=>{ const n=Math.max(0,(card.cost[x]||0)-p.bonus[x]); gold+=Math.max(0,n-p.tok[x]); }); return gold; }
const canBuy=(p,card)=>need(p,card)<=p.tok.y;
const curP=()=>G.players[G.cur];
const rotOf=p=>G.mode==='table'?ROT[p.seat]:0;

function cardHTML(c,attr='',extra=''){
  if(!c) return `<div class="card empty"></div>`;
  return `<button class="card c-${c.c} ${extra}" ${attr} aria-label="${c.name} ${c.p}점">
    <div class="ch"><span class="pt">${c.p||''}</span></div><div class="img">${ic(c.c)}</div>
    <div class="cost">${GC.filter(x=>c.cost[x]).map(x=>`<span class="tok cc tok-${x}">${c.cost[x]}</span>`).join('')}</div>
    <div class="cn">${c.name}</div></button>`;
}
function nobleHTML(nb){
  return `<div class="noble" aria-label="귀인 ${nb.name} 3점"><div class="nt"><span>${nb.name}</span><b>3</b></div>${HAT}
    <div class="rq">${GC.filter(x=>nb.req[x]).map(x=>`<span class="tok cc tok-${x}">${nb.req[x]}</span>`).join('')}</div></div>`;
}
function panelHTML(p,i){
  const on=i===G.cur&&!G.over, total=tokTotal(p);
  let act='';
  if(on){
    if(G.phase==='discard') act=`<span class="pmsg">물건이 ${total}개! ${total-10}개를 돌려주세요 (아래 물건을 눌러요)</span>`;
    else if(G.sel.length) act=`<span>가져올 물건</span>${G.sel.map(c=>`<span class="tok ring tok-${c}">${ic(c)}</span>`).join('')}<button class="pbtn go" data-act="take">가져오기</button><button class="pbtn" data-act="cancel">취소</button>`;
    else act=`<span class="pdim">가운데 물건이나 상점을 눌러요</span><button class="pbtn" data-act="pass">넘기기</button>`;
  }
  return `<div class="pnl ${on?'on':''}" data-pi="${i}">
    <div class="pa">
      <div class="ph"><span class="nm">${p.name}</span><span class="sc">${pts(p)}<small>점</small></span>${on?'<span class="now">내 차례</span>':''}${p.nobles.length?`<span class="nb">귀인 ${p.nobles.length}</span>`:''}</div>
      <div class="ptok">${[...GC,'y'].map(c=>`<button class="tok ring tok-${c} ${p.tok[c]?'':'zero'} ${on&&G.phase==='discard'&&p.tok[c]?'dis':''}" data-tok="${i},${c}" aria-label="${GN[c]} ${p.tok[c]}개">${ic(c)}<b>${p.tok[c]}</b></button>`).join('')}</div>
      <div class="pbon">할인 ${GC.map(c=>`<span class="tok bq tok-${c}">${p.bonus[c]}</span>`).join('')}<span>· 물건 ${total}/10</span></div>
    </div>
    <div class="pb">
      <div class="pres">${[0,1,2].map(k=>p.res[k]?cardHTML(p.res[k],`data-res="${i},${k}"`,on&&canBuy(p,p.res[k])?'can':''):`<div class="slot">찜<br>${k+1}</div>`).join('')}</div>
      <div class="pact">${act}</div>
    </div></div>`;
}
function gRender(){
  const p=curP();
  const seats=G.players.map((pl,i)=>`<div class="seat" style="grid-area:${pl.seat}"><div class="pin" style="--rot:${rotOf(pl)}deg">${panelHTML(pl,i)}</div></div>`).join('');
  const selC=c=>G.sel.filter(x=>x===c).length;
  const board=`<div class="cboard" id="cb">
    <div class="nobles"><div class="turnlbl">${G.last?'마지막 바퀴<br>':''}${G.over?'끝':p.name+'<br>차례'}</div>${G.nobles.map(nobleHTML).join('')}</div>
    <div class="tiers">${[2,1,0].map(t=>`<div class="trow"><button class="deck t${t}" data-deck="${t}" ${G.decks[t].length?'':'disabled'}><i>${t+1}단계</i>${TIERN[t]}<small>${G.decks[t].length}장</small></button>${G.market[t].map((c,k)=>cardHTML(c,`data-m="${t},${k}"`,c&&!G.over&&canBuy(p,c)?'can':'')).join('')}</div>`).join('')}</div>
    <div class="bank">${[...GC,'y'].map(c=>`<button class="tok ring tok-${c} ${selC(c)?'sel':''}" data-bank="${c}" aria-label="${GN[c]} ${G.bank[c]}개">${ic(c)}<b>${G.bank[c]-selC(c)}</b></button>`).join('')}</div>
  </div>`;
  let ov='';
  if(G.modal){
    const m=G.modal, rot=rotOf(p);
    let card=null, btns='';
    if(m.type==='m'){ card=G.market[m.t][m.i]; }
    if(m.type==='r'){ card=p.res[m.i]; }
    if(m.type==='d'){ btns=`<p class="why">${TIERN[m.t]} 더미 맨 위 상점을 몰래 찜해요. 금 1개를 받아요.</p>`; }
    const buyOk=card&&canBuy(p,card), resOk=m.type!=='r'&&p.res.length<3;
    btns+= card?`<button class="sbtn go" data-act="buy" ${buyOk?'':'disabled'}>사기</button>`:'';
    if(m.type!=='r') btns+=`<button class="sbtn" data-act="reserve" ${resOk?'':'disabled'}>찜하기${G.bank.y?' (+금)':''}</button>`;
    btns+=`<button class="sbtn" data-act="close">닫기</button>`;
    let why='';
    if(card&&!buyOk) why=`<p class="why">물건이 ${need(p,card)-p.tok.y}개 모자라요</p>`;
    if(m.type!=='r'&&!resOk) why+=`<p class="why">찜은 3장까지예요</p>`;
    ov=`<div class="ov"><div class="bg" data-act="close"></div><div class="sheet" style="--rot:${rot}deg">${card?`<div style="--cw:min(22vh,16vw)">${cardHTML(card)}</div>`:`<div style="--cw:min(22vh,16vw)"><div class="deck t${m.t}"><i>${m.t+1}단계</i>${TIERN[m.t]}</div></div>`}<div class="btns">${btns}${why}</div></div></div>`;
  }
  if(G.over){
    const rank=[...G.players].sort((a,b)=>pts(b)-pts(a)||a.cards.length-b.cards.length);
    ov=`<div class="ov"><div class="bg"></div><div class="over"><h2>${rank[0].name} 승리!</h2>
      <ol>${rank.map((r,k)=>`<li>${k+1}등 ${r.name} <b>${pts(r)}점</b> · 상점 ${r.cards.length}개</li>`).join('')}</ol>
      <button class="sbtn go" data-act="again">한 판 더</button><button class="sbtn" data-act="tomenu">처음으로</button></div></div>`;
  }
  const toast=G.toast?`<div class="toast" style="--rot:${G.toast.rot}deg">${G.toast.msg}</div>`:'';
  $app.innerHTML=`<div class="gw ${G.mode} n${G.n}" id="gw">
    <button class="hlink gexit" data-act="exit">${G.exitArm?'한 번 더 누르면 나가요':'나가기'}</button>
    ${seats}<div class="ctr" id="ctr">${board}</div>${ov}${toast}</div>`;
  gLayout();
}
function gLayout(){
  const ctr=document.getElementById('ctr'), cb=document.getElementById('cb'); if(!ctr) return;
  const W=ctr.clientWidth, H=ctr.clientHeight;
  cb.style.setProperty('--cw', Math.max(30,Math.floor(Math.min(W/6.35, H/5.75)))+'px');
  document.querySelectorAll('#gw .seat').forEach(s=>{
    const pin=s.firstElementChild, r=parseInt(pin.style.getPropertyValue('--rot'))||0;
    let w=s.clientWidth, h=s.clientHeight; if(Math.abs(r)===90) [w,h]=[h,w];
    pin.style.width=w+'px'; pin.style.height=h+'px';
    const pnl=pin.firstElementChild;
    const wide=Math.min(h/8.6, w/27), stack=Math.min(h/17.5, w/14.5);
    const u=Math.max(wide,stack);
    pnl.classList.toggle('stack', stack>wide);
    pnl.style.setProperty('--u', Math.max(8,u)+'px');
  });
}
listen(window,'resize',()=>{ if(S.screen==='game') gLayout(); });
function toast(msg,rot){ G.toast={msg,rot:rot??rotOf(curP())}; clearTimeout(toast.t); toast.t=setTimeout(()=>{ if(G){G.toast=null; if(S.screen==='game') gRender();} },1900); }
function refill(t,i){ G.market[t][i]=G.decks[t].length?G.decks[t].shift():null; }
function afterAction(){
  G.modal=null; G.sel=[];
  if(tokTotal(curP())>10){ G.phase='discard'; return gRender(); }
  endTurn();
}
function endTurn(){
  const p=curP();
  const ok=G.nobles.filter(nb=>GC.every(x=>p.bonus[x]>=(nb.req[x]||0)));
  if(ok.length){ const nb=ok[0]; p.nobles.push(nb); G.nobles=G.nobles.filter(x=>x!==nb); toast(`${nb.name} 대감이 ${p.name}에게 왔어요! +3점`); beep(true); }
  if(pts(p)>=15 && !G.last){ G.last=true; if(!ok.length) toast(`${p.name} 15점! 이번 바퀴까지 해요`); }
  G.phase='act'; G.cur=(G.cur+1)%G.n;
  if(G.last && G.cur===0){ G.over=true; beep(true); ctx.addStars('play',1); }
  gRender();
}
$app.addEventListener('click',e=>{
  if(S.screen!=='game'||!G) return;
  const b=e.target.closest('[data-act],[data-bank],[data-m],[data-deck],[data-res],[data-tok]'); if(!b) return;
  const p=curP(), d=b.dataset;
  if(d.act){
    const a=d.act;
    if(a==='exit'){ if(G.exitArm){ G=null; return go('menu'); } G.exitArm=true; gRender(); setTimeout(()=>{ if(G){G.exitArm=false; if(S.screen==='game') gRender();} },2500); return; }
    if(a==='again') return gNew();
    if(a==='tomenu'){ G=null; return go('menu'); }
    if(G.over) return;
    if(a==='close'){ G.modal=null; return gRender(); }
    if(a==='cancel'){ G.sel=[]; return gRender(); }
    if(a==='pass'){ G.sel=[]; return endTurn(); }
    if(a==='take'){ G.sel.forEach(c=>{G.bank[c]--; p.tok[c]++;}); beep(true); return afterAction(); }
    const m=G.modal; if(!m) return;
    if(a==='buy'){
      const card = m.type==='m'?G.market[m.t][m.i]:p.res[m.i];
      if(!canBuy(p,card)) return;
      GC.forEach(x=>{ const n=Math.max(0,(card.cost[x]||0)-p.bonus[x]); const pay=Math.min(n,p.tok[x]); p.tok[x]-=pay; G.bank[x]+=pay; const g=n-pay; p.tok.y-=g; G.bank.y+=g; });
      p.cards.push(card); p.bonus[card.c]++;
      if(m.type==='m') refill(m.t,m.i); else p.res.splice(m.i,1);
      beep(true); return afterAction();
    }
    if(a==='reserve'){
      if(p.res.length>=3) return;
      let card; if(m.type==='m'){ card=G.market[m.t][m.i]; refill(m.t,m.i); } else card=G.decks[m.t].shift();
      if(!card) return;
      p.res.push(card); if(G.bank.y>0){ G.bank.y--; p.tok.y++; }
      return afterAction();
    }
    return;
  }
  if(G.over) return;
  if(d.tok){
    const [i,c]=d.tok.split(','); if(+i!==G.cur||G.phase!=='discard'||!p.tok[c]) return;
    p.tok[c]--; G.bank[c]++;
    if(tokTotal(p)<=10) return endTurn();
    return gRender();
  }
  if(G.phase!=='act') return toast('먼저 물건을 돌려주세요');
  if(d.bank){
    const c=d.bank, sel=G.sel;
    if(c==='y') return toast('금은 찜할 때만 받아요');
    const left=G.bank[c]-sel.filter(x=>x===c).length;
    if(sel.includes(c)){
      if(sel.length===1 && G.bank[c]>=4) G.sel=[c,c];
      else if(sel.length===1) return toast('같은 물건 2개는 4개 이상 남았을 때만');
      else return toast('3개를 가져올 땐 모두 달라야 해요');
    } else {
      if(sel.length>=3 || (sel.length===2&&sel[0]===sel[1])) return toast('이미 다 골랐어요');
      if(left<=0) return toast(`${GN[c]}이(가) 없어요`);
      G.sel=[...sel,c];
    }
    return gRender();
  }
  if(G.sel.length) return toast('물건 가져오기를 먼저 끝내거나 취소해요');
  if(d.m){ const [t,i]=d.m.split(',').map(Number); if(!G.market[t][i]) return; G.modal={type:'m',t,i}; return gRender(); }
  if(d.deck){ G.modal={type:'d',t:+d.deck}; return gRender(); }
  if(d.res){ const [i,k]=d.res.split(',').map(Number); if(i!==G.cur) return toast(`지금은 ${p.name} 차례예요`); G.modal={type:'r',i:k}; return gRender(); }
});

listen(document,'keydown',e=>{
  if(S.screen==='game'||S.screen==='gsetup') return;
  if(e.key==='Escape') go('menu');
});
render();

    return function () { offs.forEach(f => f()); ctx.showBar(true); host.innerHTML = ''; };
  }
};
