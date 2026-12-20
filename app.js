"use strict";
/* ===== 데이터 정의 ===== */
const STATS=[
{k:'look',n:'외견',e:'✨',c:'#ff7b9a',h:'얼굴, 피부, 헤어, 체형, 옷차림. 자기만족과 첫인상 호감'},
{k:'mind',n:'지력',e:'📚',c:'#6bb8ff',h:'영어, 자격증, 경제 지식, 독서'},
{k:'career',n:'커리어',e:'💼',c:'#b58cff',h:'현재 직무 만족과 성장, 이직 준비'},
{k:'body',n:'건강',e:'💪',c:'#5ee0b0',h:'운동, 수면, 물, 영양제, 샤워, 치아 관리'},
{k:'money',n:'재력',e:'💰',c:'#ffc14d',h:'저축, 투자, 부채, 가계부'},
{k:'hobby',n:'취미',e:'🎤',c:'#ff9a5e',h:'노래, 악기 등 즐기며 키우는 취미와 특기'}];
const CYC={d:'일일',w:'주간',m:'월간'},BASE={d:5,w:20,m:60},DIFF=['','쉬움','보통','어려움'];
const TIERS=[[0,'견습 모험가'],[15,'모험가'],[25,'기사'],[35,'용사'],[45,'영웅'],[60,'전설']];
const WD='일월화수목금토';

/* ===== 도트 스프라이트 (assets/이름.png 가 있으면 그것을 우선 사용) ===== */
const BASE_NAMES=['hero_0','hero_1','hero_2','hero_3','hero_4','hero_5','mon_d','mon_w','mon_m','stamp','chest','egg',...STATS.map(s=>'i_'+s.k),...PET_NAMES];
const NAMES=[...BASE_NAMES,...BASE_NAMES.filter(n=>/^(hero|mon|pet|egg)/.test(n)).map(n=>n+'_2'),...PET_NAMES.flatMap(n=>[n+'_nap',n+'_sit'])];
const A={};
const MAPS={
mon_d:[['............','....dddd....','..dgggggggd.','.dgggggggggd','.dggkggkgggd','.dggkggkgggd','.dgggggggggd','.dddddddddd.','............'],{g:'#5aa83a',d:'#2f5a1c',k:'#111'}],
mon_w:[['............','...dddddd...','..dggggggd..','.dggggggggd.','.dgkrggkrgd.','.dggggggggd.','.dgwggggwgd.','.dggggggggd.','..dddddddd..','..bb....bb..','..bb....bb..'],{g:'#5aa83a',d:'#2f5a1c',k:'#111',r:'#e33',w:'#fff',b:'#6b4423'}],
mon_m:[['..y......y..','..yppppppy..','.pppppppppp.','.ppkoppkopp.','.pppppppppp.','.ppwpwpwpwp.','..pppppppp..','dppp....pppd','.d........d.'],{p:'#8a4fd6',d:'#4b2a85',y:'#f2c14e',k:'#111',o:'#ff8a1f',w:'#fff'}],
chest:[['..dddddd..','.dbbbbbbd.','dbbbbbbbbd','dddddddddd','dbbbyybbbd','dbbbyybbbd','dbbbbbbbbd','dddddddddd'],{d:'#5a3410',b:'#b9742a',y:'#ffd34d'}]};
function px(m,p,c){let s='';m.forEach((r,y)=>[...r].forEach((ch,x)=>{if(p[ch])s+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${p[ch]}"/>`}));return `<svg class="px ${c||''}" viewBox="0 0 ${m[0].length} ${m.length}">${s}</svg>`}
function heroSvg(t,c){
const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;let s='';
if(t>=5)s+='<circle cx="8" cy="9" r="9.5" fill="#ffc14d" opacity=".3"/>';
if(t>=3)s+=R(3,7,10,10,'#d6385e');
s+=R(5,1,6,5,'#f2c9a0')+R(5,1,6,2,'#4a3426')+R(6,3,1,1,'#222')+R(9,3,1,1,'#222');
s+=R(4,7,8,6,t>=2?'#8fa3c7':'#7a8cff');if(t>=2)s+=R(4,7,8,1,'#e3eaf9');
s+=R(2,8,2,4,'#f2c9a0')+R(12,8,2,4,'#f2c9a0')+R(5,13,2,5,'#3b3f6b')+R(9,13,2,5,'#3b3f6b');
if(t>=1)s+=R(14,2,1,10,'#d5dcec')+R(13,11,3,1,'#c77d00');
if(t>=4)s+=R(5,-1,6,1,'#ffc14d')+R(5,-2,1,1,'#ffc14d')+R(8,-2,1,1,'#ffc14d')+R(10,-2,1,1,'#ffc14d');
return `<svg class="px ${c||''}" viewBox="-1 -3 18 23" role="img" aria-label="${TIERS[t][1]}">${s}</svg>`}
function spr(n,c){
c=c||'';
if(A[n]){const f=s=>`<img class="px ${c}" src="assets/${s}.png" alt="">`;return A[n+'_2']?`<span class="f2">${f(n)}${f(n+'_2')}</span>`:f(n)}
if(n.startsWith('hero_'))return heroSvg(+n.slice(5),c);
if(n.startsWith('pet_'))return petFb(n,c);
if(n==='egg')return px(EGG[0],EGG[1],c);
return MAPS[n]?px(MAPS[n][0],MAPS[n][1],c):''}
const sm=k=>STATS.find(s=>s.k===k);
const ico=k=>A['i_'+k]?`<img class="px ic" src="assets/i_${k}.png" alt="">`:`<span class="em">${sm(k).e}</span>`;
function probe(){return Promise.all(NAMES.map(n=>new Promise(r=>{const i=new Image();i.onload=()=>{A[n]=1;r()};i.onerror=r;i.src='assets/'+n+'.png'})))}

/* ===== 유틸 ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dstr(new Date());
function keyOf(c){const d=new Date();if(c==='d')return dstr(d);if(c==='m')return dstr(d).slice(0,7);d.setDate(d.getDate()-((d.getDay()+6)%7));return dstr(d)}
/* 레벨 곡선: Lv L에 필요한 누적 EXP = LEVEL_BASE × (L-1)^LEVEL_EXP  (숫자가 클수록 레벨업이 느려져요) */
const LEVEL_BASE=30,LEVEL_EXP=1.8;
const xpFor=L=>L<=1?0:Math.round(LEVEL_BASE*Math.pow(L-1,LEVEL_EXP));
const lv=x=>{let L=1+Math.floor(Math.pow(Math.max(0,x)/LEVEL_BASE,1/LEVEL_EXP));while(xpFor(L+1)<=x)L++;while(L>1&&xpFor(L)>x)L--;return L};
function load(){try{return JSON.parse(localStorage.getItem('liferpg2'))}catch(e){return null}}
function save(){try{localStorage.setItem('liferpg2',JSON.stringify(S))}catch(e){}}
let S=load()||{init:false,name:'용사',xp:{},start:{},quests:[],rewards:[],claimed:{},journal:{},todos:{},log:[],perfect:{},streak:{last:'',n:0}};
if((S.ver||0)<3){if(S.init)STATS.forEach(s=>{const x=S.xp[s.k]||0,L=1+Math.floor(Math.sqrt(x/10)),lo=(L-1)*(L-1)*10,hi=L*L*10;S.xp[s.k]=Math.round(xpFor(L)+(x-lo)/(hi-lo)*(xpFor(L+1)-xpFor(L)))});S.ver=3}
let tab='home',armReset=false,uid=Date.now(),editMode=false,addOpen=false,sel=today(),cal={y:new Date().getFullYear(),m:new Date().getMonth()};
ensurePets();
S.gold = Number.isFinite(S.gold) ? S.gold : 0;
S.achievements = S.achievements || {};
const hist=[];
function snap(l){hist.push({l,s:JSON.stringify(S)});if(hist.length>15)hist.shift()}
function undo(){const h=hist.pop();if(!h)return;S=JSON.parse(h.s);save();render();toast('되돌렸어요 · '+h.l)}
function undoBtn(){const b=$('#undo'),h=hist[hist.length-1];b.hidden=!h||!S.init;if(h)b.textContent='↩ 되돌리기 · '+h.l}
const curStreak=()=>{const t=today(),y=new Date();y.setDate(y.getDate()-1);return(S.streak.last===t||S.streak.last===dstr(y))?S.streak.n:0};
const tot=()=>STATS.reduce((a,s)=>a+lv(S.xp[s.k]||0),0);
const gained=st=>st==='all'?tot()-STATS.reduce((a,s)=>a+S.start[s.k],0):lv(S.xp[st]||0)-S.start[st];
const tierIdx=()=>{const t=tot();let i=0;TIERS.forEach((x,j)=>{if(t>=x[0])i=j});return i};
const isDone=q=>q.doneKey&&(!q.repeat||q.doneKey===keyOf(q.cycle));
const doneOn=(d,id)=>S.log.some(l=>l.d===d&&l.qid===id);
const linked=d=>S.quests.filter(q=>q.cycle==='d'&&q.created<=d&&(q.repeat||q.created===d||doneOn(d,q.id)));
const stamped=d=>{const j=S.journal[d];return !!j&&[j.a,j.b,j.c].some(v=>v&&v.trim())};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2800)}

/* ===== 길드 업적과 보급품 ===== */
const ACHIEVEMENTS=[
{id:'first',name:'첫 출정',desc:'첫 번째 몬스터 처치',goal:1,reward:10,check:()=>S.log.length>=1},
{id:'ten',name:'숙련 모험가',desc:'몬스터 10마리 처치',goal:10,reward:25,check:()=>S.log.length>=10},
{id:'thirty',name:'숲의 수호자',desc:'몬스터 30마리 처치',goal:30,reward:50,check:()=>S.log.length>=30},
{id:'streak',name:'꾸준함의 증표',desc:'7일 연속으로 기록',goal:7,reward:30,check:()=>curStreak()>=7},
{id:'balanced',name:'균형 잡힌 성장',desc:'6개 능력치 모두 Lv 5 달성',goal:6,reward:60,check:()=>STATS.every(x=>lv(S.xp[x.k]||0)>=5)}
];
function checkAchievements(){
  ACHIEVEMENTS.forEach(a=>{if(!S.achievements[a.id]&&a.check()){S.achievements[a.id]=1;S.gold+=a.reward;toast('🏅 업적 달성: '+a.name+' · 🪙 +'+a.reward)}});
}
function guildHtml(){
 const earned=ACHIEVEMENTS.filter(a=>S.achievements[a.id]).length;
 return `<section class="card guild-card"><div class="guild-head"><div><h2>🏰 모험가 길드</h2><small class="mute">업적을 달성하고 보급품을 챙기세요.</small></div><strong class="guild-gold">🪙 ${S.gold}</strong></div><div class="guild-progress"><span>업적 ${earned}/${ACHIEVEMENTS.length}</span><div class="bar"><i style="width:${earned/ACHIEVEMENTS.length*100}%"></i></div></div><div class="achievement-grid">${ACHIEVEMENTS.map(a=>`<div class="achievement ${S.achievements[a.id]?'unlocked':''}"><span>${S.achievements[a.id]?'🏅':'🔒'}</span><div><b>${a.name}</b><small>${a.desc}</small></div><em>+${a.reward}🪙</em></div>`).join('')}</div><div class="guild-shop"><b>🧪 길드 보급품</b><small>15 코인으로 원하는 능력치 EXP +10</small><div class="shop-items">${STATS.map(x=>`<button class="b sm g" data-act="buy" data-stat="${x.k}" ${S.gold<15?'disabled':''}>${x.e} ${x.n} 훈련약</button>`).join('')}</div></div></section>`;
}

/* ===== 퀘스트 완료 ===== */
function complete(id){
const q=S.quests.find(x=>x.id===id);if(!q||isDone(q))return;
snap('처치 · '+q.title.slice(0,10));
const st=sm(q.stat),xp=BASE[q.cycle]*q.diff,b=lv(S.xp[q.stat]||0),td=today();
S.xp[q.stat]=(S.xp[q.stat]||0)+xp;q.doneKey=keyOf(q.cycle);
S.log.push({d:td,t:q.title,s:q.stat,x:xp,qid:id});
S.gold += 2 + q.diff * 2 + (q.cycle==='w'?3:q.cycle==='m'?8:0);
const y=new Date();y.setDate(y.getDate()-1);
let sUp=false;if(S.streak.last!==td){S.streak.n=S.streak.last===dstr(y)?S.streak.n+1:1;S.streak.last=td;sUp=true}
let m='처치! '+st.n+' +'+xp;
const dq=S.quests.filter(x=>x.cycle==='d'&&(x.repeat||!x.doneKey||x.doneKey===td));
if(dq.length>=3&&dq.every(isDone)&&!S.perfect[td]){S.perfect[td]=1;S.xp[q.stat]+=8;m+=' · 퍼펙트 데이 +8'}
const a=lv(S.xp[q.stat]);if(a>b)m+=' · '+st.n+' Lv '+a+'!';
const hn=!!S.pets.note;const eg=petOnComplete({m:q.cycle==='m',s:sUp&&S.streak.n%EGG_STREAK===0});if(eg.length)m+=' · 🥚 알 획득('+eg.join(', ')+')';if(!hn&&S.pets.note)m+=' · 🥚 부화!';
checkAchievements();save();toast(m+' · 🪙 코인 획득');render()}

/* ===== 화면 ===== */
function head(){return `<div class="top"><div><h1>${esc(S.name)}</h1><small>총 Lv ${tot()} · ${TIERS[tierIdx()][1]}</small></div><div class="streak">🔥 ${curStreak()}일</div></div>`}
function radar(){
const C=130,Rr=82,L=STATS.map(s=>lv(S.xp[s.k]||0)),mx=Math.max(10,...L)+2;
const pt=(i,r)=>{const a=(-90+60*i)*Math.PI/180;return[C+r*Math.cos(a),C+r*Math.sin(a)]};let g='';
[1/3,2/3,1].forEach(f=>g+=`<polygon points="${STATS.map((_,i)=>pt(i,Rr*f).join(',')).join(' ')}" fill="none" stroke="var(--line)" stroke-width="2"/>`);
const poly=L.map((v,i)=>pt(i,Rr*Math.min(1,v/mx)).join(',')).join(' ');
const lab=STATS.map((s,i)=>{const[x,y]=pt(i,Rr+24);return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="var(--ink)">${s.n}</text>`}).join('');
return `<svg viewBox="0 0 260 260" width="230" style="max-width:100%" role="img" aria-label="능력치 차트">${g}<polygon points="${poly}" fill="var(--acc)" fill-opacity=".35" stroke="var(--acc)" stroke-width="3"/>${lab}</svg>`}
const pct=k=>{const x=S.xp[k]||0,l=lv(x),lo=xpFor(l),hi=xpFor(l+1);return Math.round((x-lo)/(hi-lo)*100)};

function vDiag(){return `<div class="top"><div><h1>인생 RPG</h1><small>지금 상태를 1~10점으로 솔직하게 진단하면 시작 능력치가 정해져요.</small></div></div>
<div class="card diag"><label>이름<br><input id="nm" type="text" value="${esc(S.name)}" maxlength="12"></label>
${STATS.map(s=>`<label>${ico(s.k)} <b>${s.n}</b> <output id="o_${s.k}">5</output>점<br><span class="mute">${s.h}</span><input type="range" min="1" max="10" value="5" data-sc="${s.k}" aria-label="${s.n} 점수"></label>`).join('')}
<button class="b" data-act="start">모험 시작</button></div>`}

function vHome(){return head()+`<div class="card stage"><div class="fcol"><div class="tier">${TIERS[tierIdx()][1]}</div>${fieldHtml()}</div>${radar()}</div>
<div class="card">${STATS.map(s=>{const l=lv(S.xp[s.k]||0);return `<div class="srow"><span class="l">${ico(s.k)}${s.n}</span><div class="bar" aria-label="${s.n} 경험치"><i style="width:${pct(s.k)}%;background:${s.c}"></i></div><span class="lv">Lv${l}</span></div>`}).join('')}</div>
${guildHtml()}
<div class="card"><h2>설정</h2><div class="form"><input id="nm2" type="text" value="${esc(S.name)}" maxlength="12" aria-label="이름"><button class="b g" data-act="rename">이름 저장</button><button class="b g" data-act="rediag">${armReset?'한 번 더 누르면 재진단':'능력치 재진단'}</button></div><p class="mute">재진단하면 경험치만 초기화돼요. 데이터는 이 기기의 브라우저에 저장됩니다.</p><p class="tag">앱 버전 v7 · 홈 카드 안 펫 상호작용</p></div>`}

function mcard(q){
const d=isDone(q),xp=BASE[q.cycle]*q.diff;
return `<div class="cw"><div class="mc${d?' dead':''}" ${d?'':`data-act="fight" data-id="${q.id}" role="button" tabindex="0"`} aria-label="${esc(q.title)}"><div class="hp"><i style="width:${d?0:100}%"></i></div>${spr('mon_'+q.cycle,'mon')}<div class="mt">${esc(q.title)}</div><div class="mi">${ico(q.stat)}<span>+${xp}</span><span class="star">${'★'.repeat(q.diff)}</span>${q.repeat?'<span>🔁</span>':''}</div>${d?'<div class="ok">✔</div>':''}</div>${editMode?`<div class="ctl"><button class="x" data-act="rep" data-id="${q.id}" aria-label="반복 전환">${q.repeat?'🔁':'➡️'}</button><button class="x" data-act="del" data-id="${q.id}" aria-label="삭제">✕</button></div>`:''}</div>`}
function vQuests(){
const opt=STATS.map(s=>`<option value="${s.k}">${s.e} ${s.n}</option>`).join('');
const form=addOpen?`<div class="card quest-add"><div class="form" style="margin-top:0"><input id="qt" type="text" maxlength="30" placeholder="퀘스트 이름 직접 입력" aria-label="퀘스트 이름"><select id="qs" aria-label="능력치">${opt}</select><select id="qc" aria-label="주기"><option value="d">일일</option><option value="w">주간</option><option value="m">월간</option></select><select id="qd" aria-label="난이도"><option value="1">★ 쉬움</option><option value="2" selected>★★ 보통</option><option value="3">★★★ 어려움</option></select><label><input id="qr" type="checkbox" checked> 반복</label><label class="deadline-field">⏰ 데드라인 <input id="qdeadline" type="datetime-local" aria-label="퀘스트 데드라인"></label><button class="b" data-act="add">추가</button></div></div>`:'';
const pending=S.quests.filter(q=>!isDone(q)).sort((a,b)=>{if(a.deadline&&b.deadline)return new Date(a.deadline)-new Date(b.deadline);if(a.deadline)return -1;if(b.deadline)return 1;return 0});
const sorted=[...pending,...S.quests.filter(isDone)];
const now=Date.now();
const enemyHtml=pending.slice(0,5).map((q,i)=>{const due=q.deadline?new Date(q.deadline).getTime():0,from=q.createdAt?new Date(q.createdAt).getTime():now,progress=due>from?Math.max(0,Math.min(.78,(now-from)/(due-from)*.78)):0;return `<div class="arena-enemy ${due&&due<=now?'enemy-danger':''}" data-cycle="${q.cycle}" data-enemy-id="${q.id}" style="--approach:${progress};--enemy-index:${i}">${spr('mon_'+q.cycle,'arena-mon')}<span class="arena-hp"><i></i></span><small>${esc(q.title)}</small></div>`}).join('');
const compId=S.pets&&S.pets.comp,compOwned=!!(compId&&PETS[compId]&&S.pets.owned&&S.pets.owned[compId]),compStage=compOwned?Math.max(0,Math.min(2,Number(S.pets.owned[compId].stage)||0)):0;
return head()+`<div class="quest-toolbar"><div><b>모험 필드</b><small>미완료 퀘스트를 처치하고 경험치를 얻으세요.</small></div><div class="bar2"><button class="b" data-act="addtog">${addOpen?'닫기':'＋ 퀘스트'}</button><button class="b g" data-act="edtog">${editMode?'편집 끝':'⚙ 편집'}</button></div></div>${form}
<section class="rpg-arena" aria-label="RPG 전투 화면"><div class="arena-top"><span class="arena-location">FOREST · BATTLE ZONE</span><span class="arena-currency">🥚 ${S.pets?.eggs||0}</span></div><div class="arena-scene"><div class="arena-sun"></div><div class="arena-hero-wrap"><div class="arena-name">${esc(S.name)}</div><img class="arena-hero-sprite" src="assets/battle_hero_idle_0.png" alt="전투 캐릭터" draggable="false">${compOwned?`<div class="arena-pet-wrap">${spr('pet_'+compId+'_'+compStage,'arena-pet')}</div>`:''}<div class="arena-shadow"></div></div><div class="arena-enemies">${enemyHtml||'<div class="arena-clear">✨ 모든 몬스터 처치 완료!</div>'}</div><div class="arena-ground"></div><div class="arena-particles">✦　·　✧　·　✦</div></div><div class="arena-bottom"><span>⚔ 모험가 Lv.${tot()}</span><span>미처치 몬스터 ${pending.length}</span><span>EXP ${STATS.reduce((a,x)=>a+(S.xp[x.k]||0),0)}</span></div></section>
<div class="quest-list-head"><b>남은 퀘스트</b><small>미완료 몬스터가 먼저 표시됩니다 · 목록만 스크롤</small></div>
<div class="quest-scroll" aria-label="퀘스트 목록">${sorted.length?sorted.map(q=>{const d=isDone(q),xp=BASE[q.cycle]*q.diff,deadline=q.deadline?new Date(q.deadline):null,late=deadline&&deadline.getTime()<=now;return `<div class="quest-row${d?' cleared':''}${late&&!d?' deadline-late':''}" data-quest-row="${q.id}"><div class="quest-thumb">${spr('mon_'+q.cycle,'row-mon')}</div><div class="quest-info"><b>${esc(q.title)}</b><small>${CYC[q.cycle]} · ${sm(q.stat).n} · +${xp} EXP ${q.repeat?'· 반복':''}</small>${deadline&&!d?`<small class="deadline-text">⏰ ${late?'시간 초과':deadline.toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small>`:''}</div>${d?'<span class="tag">처치 완료</span>':`<button class="b sm" data-act="fight" data-id="${q.id}">⚔ 처치</button>`}${editMode?`<button class="x" data-act="rep" data-id="${q.id}">${q.repeat?'🔁':'➡️'}</button><button class="x" data-act="del" data-id="${q.id}">✕</button>`:''}</div>`}).join(''):'<p class="empty">＋ 를 눌러 첫 몬스터를 불러내세요</p>'}</div><p class="quest-penalty-note">데드라인이 지나면 몬스터가 공격해 해당 능력치 EXP가 감소합니다. (현재 패널티: 5 EXP)</p>`}

function vJournal(){
const{y,m}=cal,first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),td=today();
let c='';for(let i=0;i<first;i++)c+='<i></i>';
for(let d=1;d<=n;d++){const ds=y+'-'+pad(m+1)+'-'+pad(d);c+=`<button class="day${ds===td?' now':''}${ds===sel?' sel':''}${stamped(ds)?' stamped':''}${(S.events||[]).some(ev=>ev.start<=ds&&ev.end>=ds)?' has-event':''}" data-act="pick" data-date="${ds}" aria-label="${ds}"><b>${d}</b><span class="st">${A.stamp?`<img class="px" src="assets/stamp.png" alt="">`:'완'}</span></button>`}
const j=S.journal[sel]||{},lk=linked(sel),tl=S.todos[sel]||[],evs=(S.events||[]).filter(ev=>ev.start<=sel&&ev.end>=sel);
const F=[['a','수행한 업무','오늘 한 일을 적어요'],['b','특이사항 및 해결한 방식','문제가 있었다면 어떻게 풀었는지'],['c','배운 점 및 느낀 점','배운 것, 느낀 것']];
const mo=new Date();mo.setDate(1);
return head()+`<div class="card"><div class="cal-h"><button class="x" data-act="prev" aria-label="이전 달">◀</button><h2>${y}년 ${m+1}월</h2><button class="x" data-act="next" aria-label="다음 달">▶</button></div><div class="cal">${[...WD].map(w=>`<span class="wd">${w}</span>`).join('')}${c}</div></div>
<div class="card"><h2>${sel} (${WD[new Date(sel+'T00:00').getDay()]})</h2>
<h3>할 일</h3>
${lk.map(q=>{const d=doneOn(sel,q.id);return `<div class="td"><span>${d?'☑':'☐'}</span><span class="t${d?' dn':''}">${esc(q.title)}</span><span class="tag">미션</span>${sel===td&&!d&&!isDone(q)?`<button class="b sm" data-act="fight" data-id="${q.id}" aria-label="처치">⚔</button>`:''}</div>`}).join('')}
${tl.map((x,i)=>`<div class="td"><button class="x" data-act="ttog" data-i="${i}" aria-label="완료 전환">${x.done?'☑':'☐'}</button><span class="t${x.done?' dn':''}">${esc(x.t)}${x.from?` <small class=\"tag\">이월 · ${esc(x.from)}</small>`:''}</span><button class="b sm g" data-act="carry" data-i="${i}">다음 날 이월</button><button class="x" data-act="tdel" data-i="${i}">✕</button></div>`).join('')}
<div class="form"><input id="ti" type="text" maxlength="60" placeholder="할 일 입력 (선택한 날짜에 등록)" aria-label="할 일"><button class="b" data-act="tadd">추가</button></div>
<h3>일정</h3>${evs.map(ev=>`<div class="event-row">📅 <b>${esc(ev.t)}</b><span class="tag">${ev.start} ~ ${ev.end}</span><button class="x" data-act="edel" data-id="${ev.id}">✕</button></div>`).join('')}<div class="form"><input id="event-title" type="text" maxlength="60" placeholder="미팅, 출장 등 일정"><label>시작 <input id="event-start" type="date" value="${sel}"></label><label>종료 <input id="event-end" type="date" value="${sel}"></label><button class="b" data-act="eadd">일정 추가</button></div>
<h3>업무일지</h3>${F.map(f=>`<label class="f">${f[1]}<textarea data-f="${f[0]}" placeholder="${f[2]}">${esc(j[f[0]]||'')}</textarea></label>`).join('')}
<p class="mute">내용을 쓰면 자동 저장되고, 달력에 완수 도장이 찍혀요.</p></div>
<div class="card"><h2>txt 내보내기</h2><div class="form"><input id="ef" type="date" value="${dstr(mo)}" aria-label="시작일"> ~ <input id="et" type="date" value="${td}" aria-label="종료일"><button class="b" data-act="export">내보내기</button></div><textarea id="eo" hidden readonly style="margin-top:8px;min-height:120px" aria-label="내보내기 결과"></textarea></div>`}

function vRewards(){
const opt='<option value="all">전체</option>'+STATS.map(s=>`<option value="${s.k}">${s.e} ${s.n}</option>`).join('');
const nm=k=>k==='all'?'전체':sm(k).n;
return head()+`<div class="card"><h2>보상 상자</h2><p class="mute">진단 이후 레벨이 목표만큼 오르면 열 수 있어요.</p>${S.rewards.length?'':'<p class="empty">아래에서 보상을 직접 추가하세요</p>'}${S.rewards.map(r=>{const g=gained(r.stat),ok=g>=r.gain,c=S.claimed[r.id];
return `<div class="q${c?' done':''}">${spr('chest')}<div class="t">${esc(r.text)}<div class="tag">${nm(r.stat)} Lv +${r.gain} (현재 +${Math.max(0,g)})</div></div>${c?'<span class="tag">수령함</span>':`<button class="b sm${ok?'':' g'}" data-act="claim" data-id="${r.id}" ${ok?'':'disabled'}>${ok?'열기':'잠김'}</button>`}<button class="x" data-act="rdel" data-id="${r.id}" aria-label="삭제">✕</button></div>`}).join('')}</div>
<div class="card"><h2>보상 추가</h2><div class="form"><input id="rt" type="text" maxlength="40" placeholder="예: 갖고 싶던 운동화" aria-label="보상 이름"><select id="rs" aria-label="조건 능력치">${opt}</select><label>+<input id="rg" type="number" min="1" max="99" value="3" style="width:60px" aria-label="레벨 수">Lv</label><button class="b" data-act="radd">추가</button></div></div>`}

/* ===== 전투 캐릭터 애니메이션: 프레임 사전 로딩 + 안정적인 순차 재생 ===== */
let battleHeroTimer = null;
let battleHeroElement = null;
let battleHeroRunId = 0;
const battleHeroFrameCounts = { idle: 4, run: 4, attack: 4, magic: 4, hit: 4 };
const battleHeroFrameCache = new Map();

function loadBattleHeroFrame(mode, frame) {
  const src = `assets/battle_hero_${mode}_${frame}.png`;
  if (battleHeroFrameCache.has(src)) return battleHeroFrameCache.get(src);
  const promise = new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => {
      if (mode !== 'idle') {
        loadBattleHeroFrame('idle', 0).then(resolve);
      } else {
        resolve(null);
      }
    };
    image.src = src;
  });
  battleHeroFrameCache.set(src, promise);
  return promise;
}

function preloadBattleHeroFrames() {
  Object.entries(battleHeroFrameCounts).forEach(([mode, count]) => {
    for (let i = 0; i < count; i++) loadBattleHeroFrame(mode, i);
  });
}

async function setBattleHeroFrame(mode, frame, runId) {
  const image = await loadBattleHeroFrame(mode, frame);
  if (!image || runId !== battleHeroRunId) return false;
  const el = document.querySelector('.arena-hero-sprite');
  if (!el || !el.isConnected) return false;
  battleHeroElement = el;
  if (el.src !== image.src) el.src = image.src;
  el.dataset.mode = mode;
  el.dataset.frame = String(frame);
  return true;
}

function playBattleHero(mode = 'idle') {
  if (battleHeroTimer) clearTimeout(battleHeroTimer);
  battleHeroTimer = null;
  const runId = ++battleHeroRunId;
  const count = battleHeroFrameCounts[mode] || 4;
  let index = 0;
  // Idle is deliberately calm; action frames advance faster for a connected swing.
  const frameDelay = mode === 'idle' ? 360 : mode === 'run' ? 105 : 112;

  const advance = async () => {
    if (runId !== battleHeroRunId) return;
    const shown = await setBattleHeroFrame(mode, index, runId);
    if (!shown || runId !== battleHeroRunId) return;
    index += 1;
    if (index >= count) {
      if (mode === 'idle') {
        index = 0;
      } else {
        battleHeroTimer = null;
        playBattleHero('idle');
        return;
      }
    }
    battleHeroTimer = setTimeout(advance, frameDelay);
  };
  advance();
}

preloadBattleHeroFrames();

function render(){
stopField();
undoBtn();
const app=$('#app'),nav=$('#nav');
if(!app||!nav)throw new Error('필수 화면 요소(#app 또는 #nav)를 찾을 수 없습니다.');
app.dataset.ready='1';
if(!S.init){nav.hidden=true;app.innerHTML=vDiag();return}
nav.hidden=false;
nav.innerHTML=[['home','🧙 캐릭터'],['quests','⚔️ 퀘스트'],['journal','📖 일지'],['pets','🐾 펫'],['rewards','🎁 보상']].map(t=>`<button data-tab="${t[0]}" ${tab===t[0]?'aria-current="true"':''}>${t[1]}</button>`).join('');
app.innerHTML={home:vHome,quests:vQuests,journal:vJournal,pets:vPets,rewards:vRewards}[tab]();if(tab==='home')startField();if(tab==='quests')playBattleHero('idle');else if(battleHeroTimer){clearInterval(battleHeroTimer);battleHeroTimer=null}}

/* ===== 내보내기 ===== */
function buildTxt(a,b){
let o='# 업무일지 ('+a+' ~ '+b+')\n',d=new Date(a+'T00:00'),end=new Date(b+'T00:00'),k=0,any=false;
for(;d<=end&&k<800;d.setDate(d.getDate()+1),k++){
const ds=dstr(d),j=S.journal[ds]||{},tl=S.todos[ds]||[],lk=linked(ds);
if(!stamped(ds)&&!tl.length&&!lk.length)continue;any=true;
o+='\n['+ds+' ('+WD[d.getDay()]+')]\n';
if(lk.length||tl.length)o+='\n■ 할 일\n'+lk.map(q=>'- ['+(doneOn(ds,q.id)?'x':' ')+'] '+q.title+' (미션)').concat(tl.map(x=>'- ['+(x.done?'x':' ')+'] '+x.t)).join('\n')+'\n';
[['a','수행한 업무'],['b','특이사항 및 해결한 방식'],['c','배운 점 및 느낀 점']].forEach(f=>{if(j[f[0]]&&j[f[0]].trim())o+='\n■ '+f[1]+'\n'+j[f[0]].trim()+'\n'});
}
if(!any)o+='\n해당 기간의 기록이 없습니다.\n';return o}
function doExport(){
const a=$('#ef').value,b=$('#et').value;if(!a||!b||a>b){toast('기간을 확인해 주세요');return}
const o=buildTxt(a,b),eo=$('#eo');eo.value=o;eo.hidden=false;
try{const u=URL.createObjectURL(new Blob([o],{type:'text/plain;charset=utf-8'})),l=document.createElement('a');l.href=u;l.download='업무일지_'+a+'_'+b+'.txt';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);toast('txt 파일을 만들었어요')}catch(e){toast('아래 내용을 복사해 사용하세요')}}

/* ===== 이벤트 ===== */
document.addEventListener('click',e=>{
if(e.target.closest('#undo')){undo();return}
const tb=e.target.closest('[data-tab]');if(tb){tab=tb.dataset.tab;armReset=false;render();scrollTo(0,0);return}
const el=e.target.closest('[data-act]');if(!el)return;const id=el.dataset.id,act=el.dataset.act,i=+el.dataset.i;
const UN={del:'퀘스트 삭제',rep:'반복 변경',claim:'보상 수령',rdel:'보상 삭제',ttog:'할 일 체크',tdel:'할 일 삭제',incub:'알 품기',pcomp:'동행 변경',psnack:'간식 주기',pevo:'진화',rediag:'재진단'};
if(UN[act]&&!(act==='rediag'&&!armReset))snap(UN[act]);
if(petAct(act,id))return;
if(act==='start'){S.name=$('#nm').value.trim()||'용사';document.querySelectorAll('[data-sc]').forEach(r=>{const s=+r.value;S.xp[r.dataset.sc]=xpFor(s);S.start[r.dataset.sc]=s});S.init=true;if(!S.pets.gift){S.pets.gift=1;S.pets.eggs++}save();tab='home';render();toast('모험 시작! 🥚 알을 받았어요')}
else if(act==='fight'){const enemy=document.querySelector(`.arena-enemy[data-enemy-id="${CSS.escape(id)}"]`);const hero=document.querySelector('.arena-hero-sprite');const pet=document.querySelector('.arena-pet-wrap');const quest=S.quests.find(q=>q.id===id);if(hero){playBattleHero(quest&&quest.stat==='mind'?'magic':'attack')}if(pet){pet.classList.remove('pet-attacking');void pet.offsetWidth;pet.classList.add('pet-attacking');setTimeout(()=>pet&&pet.classList.remove('pet-attacking'),520)}if(enemy){enemy.classList.remove('enemy-danger');enemy.classList.add('enemy-hit');setTimeout(()=>{enemy.classList.remove('enemy-hit');enemy.classList.add('enemy-defeating')},390);setTimeout(()=>complete(id),1010)}else complete(id)}
else if(act==='rep'){const q=S.quests.find(x=>x.id===id);q.repeat=!q.repeat;if(q.repeat&&q.doneKey!==keyOf(q.cycle))q.doneKey='';save();render()}
else if(act==='del'){S.quests=S.quests.filter(x=>x.id!==id);save();render()}
else if(act==='addtog'){addOpen=!addOpen;render()}
else if(act==='edtog'){editMode=!editMode;render()}
else if(act==='add'){const t=$('#qt').value.trim();if(!t){toast('이름을 입력해 주세요');return}snap('퀘스트 추가');S.quests.push({id:'q'+(uid++),title:t,stat:$('#qs').value,cycle:$('#qc').value,diff:+$('#qd').value,repeat:$('#qr').checked,doneKey:'',created:today(),createdAt:new Date().toISOString(),deadline:$('#qdeadline').value||'',penaltyApplied:false});addOpen=false;save();render()}
else if(act==='buy'){const stat=el.dataset.stat;if(S.gold<15){toast('코인이 부족해요');return}snap('훈련약 구매');S.gold-=15;S.xp[stat]=(S.xp[stat]||0)+10;save();toast(sm(stat).n+' EXP +10!');render()}
else if(act==='claim'){S.claimed[id]=1;save();toast('🎁 보상을 열었어요! 현실에서 누리세요');render()}
else if(act==='rdel'){S.rewards=S.rewards.filter(x=>x.id!==id);save();render()}
else if(act==='radd'){const t=$('#rt').value.trim();if(!t){toast('보상 이름을 입력해 주세요');return}snap('보상 추가');S.rewards.push({id:'r'+(uid++),text:t,stat:$('#rs').value,gain:Math.max(1,+$('#rg').value||1)});save();render()}
else if(act==='pick'){sel=el.dataset.date;render()}
else if(act==='prev'||act==='next'){cal.m+=act==='next'?1:-1;if(cal.m<0){cal.m=11;cal.y--}if(cal.m>11){cal.m=0;cal.y++}render()}
else if(act==='tadd')addTodo();
else if(act==='carry'){const x=(S.todos[sel]||[])[i];if(x&&!x.done){const d=new Date(sel+'T00:00:00');d.setDate(d.getDate()+1);const ns=dstr(d);(S.todos[ns]=S.todos[ns]||[]).push({t:x.t,done:false,from:sel});save();toast('다음 날로 이월했어요');render()}}
else if(act==='eadd'){const t=$('#event-title').value.trim(),a=$('#event-start').value,b=$('#event-end').value;if(!t||!a||!b||a>b){toast('일정 이름과 기간을 확인해 주세요');return}S.events=S.events||[];S.events.push({id:'e'+(uid++),t,start:a,end:b});save();render()}
else if(act==='edel'){S.events=(S.events||[]).filter(x=>x.id!==id);save();render()}
else if(act==='ttog'){S.todos[sel][i].done=!S.todos[sel][i].done;save();render()}
else if(act==='tdel'){S.todos[sel].splice(i,1);save();render()}
else if(act==='export')doExport();
else if(act==='rename'){S.name=$('#nm2').value.trim()||'용사';save();toast('저장했어요');render()}
else if(act==='rediag'){if(!armReset){armReset=true;render();return}armReset=false;S.init=false;S.xp={};S.start={};save();render()}});
function addTodo(){const v=$('#ti').value.trim();if(!v)return;snap('할 일 추가');(S.todos[sel]=S.todos[sel]||[]).push({t:v,done:false});save();render()}
document.addEventListener('input',e=>{
const t=e.target;
if(t.dataset.sc)$('#o_'+t.dataset.sc).textContent=t.value;
else if(t.dataset.f){const j=S.journal[sel]=S.journal[sel]||{};j[t.dataset.f]=t.value;save();const c=document.querySelector('.day[data-date="'+sel+'"]');if(c)c.classList.toggle('stamped',stamped(sel))}});
document.addEventListener('keydown',e=>{
if(e.key==='Enter'&&e.target.id==='ti'){e.preventDefault();addTodo()}
else if(e.key==='Enter'&&e.target.id==='qt'){e.preventDefault();document.querySelector('[data-act="add"]').click()}
else if((e.key==='Enter'||e.key===' ')&&e.target.getAttribute&&e.target.getAttribute('role')==='button'){e.preventDefault();e.target.click()}});
function checkQuestDeadlines(){
 const now=Date.now();let changed=false;
 if(S.init&&tab==='quests'){
  S.quests.filter(q=>q.deadline&&!isDone(q)).forEach(q=>{
   const due=new Date(q.deadline).getTime();if(!Number.isFinite(due))return;
   const enemy=document.querySelector('.arena-enemy[data-enemy-id="'+q.id+'"]');if(!enemy)return;
   const start=due-180000;let progress=Math.max(0,Math.min(1,(now-start)/180000));
   progress=progress*progress*(3-2*progress);enemy.style.setProperty('--approach',progress);
   enemy.classList.toggle('enemy-danger',progress>.7);
  });
 }
 S.quests.forEach(q=>{
  if(!q.deadline||isDone(q)||q.penaltyApplied)return;
  const due=new Date(q.deadline).getTime();if(!Number.isFinite(due)||now<due)return;
  snap('데드라인 패널티');const before=S.xp[q.stat]||0,penalty=5;
  S.xp[q.stat]=Math.max(0,before-penalty);q.penaltyApplied=true;q.attackedAt=new Date().toISOString();changed=true;
  toast('몬스터의 공격! '+sm(q.stat).n+' EXP -'+Math.min(penalty,before));
 });
 if(changed){save();render()}
}
setInterval(checkQuestDeadlines,1000);
render();
probe().then(()=>{if(Object.keys(A).length)render()});
