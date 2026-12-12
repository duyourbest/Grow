"use strict";
/* ===== 펫 데이터 ===== */
const EGG_NEED=15;               // 알 부화에 필요한 퀘스트 처치 수
const EGG_PER_Q=40;              // 알 획득: 퀘스트 처치 N회마다 1개
const EGG_STREAK=7;              // 알 획득: N일 연속 달성마다 1개
const SNACK=30;                  // 중복 펫 간식 1개당 EXP
const LEGEND_RATE=0.12;          // 전설 펫 확률
const EVO=[{exp:60,days:5},{exp:200,days:14}]; // 1→2단계, 2→3단계 조건(EXP, 동행 일수)
const STG=['아기','성장','완전체'];
const PETS={
dog_brown:{n:'갈색 댕댕이',r:'c',k:'dog',p:['#b9742a','#f2d9b0','#7a4a1c']},
dog_shiba:{n:'시바',r:'c',k:'shiba',p:['#e39a45','#fff1dc','#a85f1a']},
cat_cheese:{n:'치즈냥',r:'c',k:'cat',p:['#f2a444','#ffe4b8','#c4731a']},
cat_black:{n:'까망냥',r:'c',k:'cat',p:['#34344a','#6a6a86','#17172a'],eye:'#ffd34d'},
cat_gray:{n:'회색냥',r:'c',k:'cat',p:['#9aa3b5','#e6eaf2','#6b7488']},
tiger:{n:'호랑이',r:'l',k:'tiger',p:['#f0912f','#fff0d6','#2a1a0a']},
whitetiger:{n:'백호',r:'l',k:'tiger',p:['#f2f5fa','#ffffff','#4a6fb5'],eye:'#4fc3ff'},
wolf:{n:'늑대',r:'l',k:'wolf',p:['#8b94a8','#dfe4ee','#4a5266'],eye:'#ffd34d'},
dragon:{n:'드래곤',r:'l',k:'dragon',p:['#6fbf4a','#d8f0a0','#c0392b'],eye:'#ffd34d'}};
const PET_NAMES=Object.keys(PETS).flatMap(id=>[0,1,2].map(s=>'pet_'+id+'_'+s));
const EGG=[['...dddd...','..deeeed..','.deeppeed.','.deeppeed.','deeeeeeeed','deeeppeeed','deeeppeeed','deeeeeeeed','.deeeeeed.','..dddddd..'],{d:'#8a6a3a',e:'#fff3d6',p:'#e88fa8'}];

/* ===== 임시 도트(PNG가 없을 때) : 단계가 오르면 귀여움 → 멋짐 ===== */
function petFb(n,c){
const m=/^pet_(.+)_(\d)$/.exec(n);if(!m||!PETS[m[1]])return '';
const id=m[1],st=+m[2],d=PETS[id],[b,a,mk]=d.p,k=d.k,ec=d.eye||'#111';
const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const[hx,hy,hw,hh]=[[3,4,10,7],[3,3,10,6],[3,2,10,6]][st],[bx,by,bw,bh]=[[5,11,6,4],[4,9,8,5],[3,8,10,6]][st];
let s='';
if(d.r==='l'&&st>=1)s+=`<circle cx="8" cy="8" r="${st===2?9:7}" fill="#ffc14d" opacity="${st===2?.3:.15}"/>`;
if(k==='dragon'&&st>=1){const w=st===2?4:3;s+=R(bx-w,by-1,w,w,mk)+R(bx+bw,by-1,w,w,mk)}
s+=R(bx+bw,by+1,2,1,b)+R(bx+bw+1,by,1,1,k==='dragon'?mk:b);
s+=R(bx,by,bw,bh,b)+R(bx+2,by+1,bw-4,bh-2,a);
if(k==='tiger'&&st>=1)s+=R(bx,by+1,1,2,mk)+R(bx+bw-1,by+1,1,2,mk)+R(bx+2,by,1,1,mk)+R(bx+bw-3,by,1,1,mk);
s+=R(bx,by+bh,2,1,b)+R(bx+bw-2,by+bh,2,1,b);
if(d.r==='c'&&st===2)s+=R(hx+1,hy+hh,hw-2,1,'#d6385e')+R(hx+hw-3,hy+hh+1,1,2,'#d6385e');
s+=R(hx,hy,hw,hh,b);
if(k==='wolf'&&st>=1)s+=R(hx-1,hy+2,1,hh-1,a)+R(hx+hw,hy+2,1,hh-1,a);
if(k==='dog')s+=R(hx-1,hy+1,2,3,mk)+R(hx+hw-1,hy+1,2,3,mk);
else if(k==='dragon'){const t=st===2?3:2;s+=R(hx+1,hy-t,1,t,'#f2c14e')+R(hx+hw-2,hy-t,1,t,'#f2c14e')}
else{const t=(k==='wolf'||st===2)?3:2;s+=R(hx,hy-t,2,t,b)+R(hx+hw-2,hy-t,2,t,b)+R(hx+1,hy-t+1,1,t-1,a)+R(hx+hw-2,hy-t+1,1,t-1,a)}
if(k==='shiba')s+=R(hx,hy+3,2,2,a)+R(hx+hw-2,hy+3,2,2,a);
if(k==='tiger')s+=R(7,hy,2,2,mk)+R(5,hy,1,1,mk)+R(10,hy,1,1,mk)+R(hx,hy+3,1,2,mk)+R(hx+hw-1,hy+3,1,2,mk);
if(id==='cat_cheese')s+=R(7,hy,2,1,mk)+R(6,hy+1,1,1,mk)+R(9,hy+1,1,1,mk);
s+=R(6,hy+4,4,2,a);
if(st===0)s+=R(5,hy+2,2,2,ec)+R(9,hy+2,2,2,ec)+R(5,hy+2,1,1,'#fff')+R(9,hy+2,1,1,'#fff');
else if(st===1)s+=R(5,hy+2,2,2,ec)+R(9,hy+2,2,2,ec)+R(6,hy+2,1,1,'#fff')+R(10,hy+2,1,1,'#fff');
else{const g=ec==='#111'?'#ffd34d':ec;s+=R(5,hy+2,2,1,g)+R(9,hy+2,2,1,g)+R(5,hy+1,2,1,'#111')+R(9,hy+1,2,1,'#111')}
s+=R(7,hy+4,2,1,'#222');
return `<svg class="px ${c||''}" viewBox="-2 -3 20 20">${s}</svg>`}

/* ===== 상태·로직 ===== */
function ensurePets(){if(!S.pets)S.pets={eggs:0,inc:null,owned:{},items:{},comp:null,note:null,gift:0}}
const canEvo=o=>o.stage<2&&o.exp>=EVO[o.stage].exp&&o.days>=EVO[o.stage].days;
function hatch(){
const P=S.pets,rl=(P.inc&&P.inc.r1!=null)?P.inc:{r1:Math.random(),r2:Math.random()};P.inc=null;
const leg=rl.r1<LEGEND_RATE,pool=Object.keys(PETS).filter(k=>(PETS[k].r==='l')===leg),id=pool[Math.floor(rl.r2*pool.length)];
if(P.owned[id]){P.items[id]=(P.items[id]||0)+1;P.note={id,dup:1}}
else{P.owned[id]={exp:0,days:0,stage:0,last:''};if(!P.comp)P.comp=id;P.note={id,dup:0}}}
function petOnComplete(o2){
const P=S.pets,td=today(),got=[];
P.cnt=(P.cnt||0)+1;
if(P.cnt>=EGG_PER_Q){P.cnt-=EGG_PER_Q;P.eggs++;got.push('처치 '+EGG_PER_Q+'회')}
if(o2.s){P.eggs++;got.push(EGG_STREAK+'일 연속')}
if(o2.m){P.eggs++;got.push('월간 몬스터')}
if(P.inc){P.inc.got++;if(P.inc.got>=EGG_NEED)hatch()}
const o=P.comp&&P.owned[P.comp];
if(o){o.exp=Math.min(999,o.exp+3);if(o.last!==td){o.last=td;o.days++}}
return got}
function petAct(act,id){
const P=S.pets;
if(act==='incub'){if(P.eggs>0&&!P.inc){P.eggs--;P.inc={got:0,r1:Math.random(),r2:Math.random()};save();toast('알을 품기 시작했어요');render()}return true}
if(act==='pcomp'){P.comp=id;save();render();return true}
if(act==='psnack'){if((P.items[id]||0)>0){P.items[id]--;P.owned[id].exp=Math.min(999,P.owned[id].exp+SNACK);save();toast('냠냠! EXP +'+SNACK);render()}return true}
if(act==='pevo'){const o=P.owned[id];if(o&&canEvo(o)){o.stage++;save();toast(PETS[id].n+' 진화! '+STG[o.stage])
;render()}return true}
if(act==='pnote'){P.note=null;save();render();return true}
return false}

/* ===== 화면 ===== */

/* ===== 홈 화면: 캐릭터 카드 안에서 펫이 돌아다니고, 누르거나 끌 수 있어요 ===== */
const PET_FACE=1; // 펫 이미지가 오른쪽을 보고 있으면 1, 왼쪽을 보고 있으면 -1
const MW={dog:{idle:2,walk:2,sit:1,nap:.5,run:3,cross:2,visit:2},cat:{idle:2,walk:2,sit:2,nap:3,run:1,cross:1,visit:1.5},big:{idle:2,walk:3,sit:1.5,nap:1,run:1.5,cross:1.5,visit:1},dragon:{idle:1,walk:2,sit:1,nap:.5,run:1,cross:2,visit:1.5}};
const mwOf=k=>k==='dog'||k==='shiba'?MW.dog:k==='cat'?MW.cat:k==='dragon'?MW.dragon:MW.big;
const SND={dog:'멍!',shiba:'왈!',cat:'냐옹~',tiger:'어흥!',wolf:'아우~',dragon:'크르릉~'};
const CHEER=['오늘도 한 걸음씩!','물 마셨어?','할 수 있어!','좋은 하루야','잠깐 스트레칭할까?'];
const F={x:null,gy:0,vy:0,bn:0,dir:1,mode:'idle',last:'',until:0,tx:0,sp:0,front:false,t0:0,taps:0,bub:0,hb:0,hh:0,dragged:false,pose:''};
let fieldRAF=0;
function stopField(){if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(fieldRAF)}
const petBase=()=>{const P=S.pets,o=P.comp&&P.owned[P.comp];return o?'pet_'+P.comp+'_'+o.stage:''};
function fieldHtml(){
const P=S.pets,o=P.comp&&P.owned[P.comp];
return `<div class="field" id="field"><div class="fh" id="fh" role="button" tabindex="0" aria-label="캐릭터 응원받기"><div class="bub" id="bubh"></div><div class="bob">${spr('hero_'+tierIdx(),'hero')}</div></div>${o?`<div class="fp" id="fp" role="button" tabindex="0" aria-label="펫 쓰다듬기, 끌어서 옮기기"><div class="bub" id="bub"></div><div class="fpi" id="fpi"><div class="bob${PETS[P.comp].r==='l'?' lg':''}" id="fpb">${spr(petBase(),'pet')}</div></div></div>`:''}</div><div class="tag" style="text-align:center">${o?'펫을 눌러보거나 끌어서 옮겨 보세요':'펫 탭에서 알을 품으면 함께 모험해요'}</div>`}
function startField(){
stopField();
const el=document.getElementById('field');if(!el)return;
const fh=document.getElementById('fh'),fp=document.getElementById('fp'),fpi=document.getElementById('fpi'),fpb=document.getElementById('fpb'),bub=document.getElementById('bub'),bubh=document.getElementById('bubh');
const RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const kind=(fp&&PETS[S.pets.comp])?PETS[S.pets.comp].k:'',mw=mwOf(kind),fly=kind==='dragon';
const rnd=(a,b)=>a+Math.random()*(b-a),now0=()=>performance.now()/1000;
const say=(t,sec)=>{if(!bub)return;bub.textContent=t;bub.classList.add('on');F.bub=now0()+sec};
F.pose=petBase();F.dragged=false;
fh.onclick=()=>{const n=now0();F.hh=n+.5;bubh.textContent=CHEER[Math.floor(Math.random()*CHEER.length)];bubh.classList.add('on');F.hb=n+2.4};
const tap=()=>{
const n=now0(),o=S.pets.owned[S.pets.comp],td=today();F.taps++;
let gain='';
if(o){if(o.pd!==td){o.pd=td;o.pc=0}if(o.pc<3){o.pc++;o.exp=Math.min(999,o.exp+1);save();gain=' +1'}}
if(F.taps%5===0){F.mode='spin';F.t0=n;F.until=n+.9;say('✨ 신나!'+gain,1.8)}
else{F.mode='hop';F.t0=n;F.until=n+.6;say((SND[kind]||'')+' '+['❤️','💕','✨','😊','🎵'][Math.floor(Math.random()*5)]+gain,1.8)}};
/* 누르기 / 끌어서 옮기기 */
let D=null;
if(fp){
fp.onpointerdown=e=>{F.dragged=false;D={id:e.pointerId,sx:e.clientX,sy:e.clientY,moved:false};try{fp.setPointerCapture(e.pointerId)}catch(_){}};
fp.onpointermove=e=>{
if(!D||e.pointerId!==D.id)return;
if(!D.moved){if(Math.hypot(e.clientX-D.sx,e.clientY-D.sy)<7)return;D.moved=true;F.mode='drag';F.until=1e12;F.front=true;say('앗!',1)}
const r=el.getBoundingClientRect(),pw=fp.offsetWidth,ph=fp.offsetHeight;
F.x=Math.min(Math.max(e.clientX-r.left-pw/2,0),Math.max(0,r.width-pw));
F.gy=Math.max(-(r.height+30),Math.min(0,e.clientY-r.bottom+ph/2))};
const up=e=>{
if(!D||e.pointerId!==D.id)return;
const moved=D.moved;D=null;try{fp.releasePointerCapture(e.pointerId)}catch(_){}
if(moved){F.dragged=true;if(F.gy<-2){F.mode='fall';F.vy=0;F.bn=0;F.until=1e12}else{F.gy=0;F.mode='idle';F.until=now0()+1}}};
fp.onpointerup=up;fp.onpointercancel=up;
fp.onclick=()=>{if(F.dragged){F.dragged=false;return}tap()};
}
function pick(now,fw,pw,hx,hw){
let ks=Object.keys(mw).filter(k=>k!==F.last);if(RM)ks=['idle','sit'];
let tot=0;ks.forEach(k=>tot+=mw[k]||1);let r=Math.random()*tot,m=ks[0];
for(const k of ks){r-=mw[k]||1;if(r<=0){m=k;break}}
const maxX=Math.max(0,fw-pw);F.mode=m;F.last=m;F.front=Math.random()<.5;
if(m==='idle')F.until=now+rnd(1.5,4);
else if(m==='sit')F.until=now+rnd(3,6);
else if(m==='nap'){F.until=now+rnd(5,9);say('💤',5)}
else{F.until=now+99;
if(m==='walk'){F.tx=rnd(0,maxX);F.sp=rnd(26,40)}
else if(m==='run'){F.tx=rnd(0,maxX);F.sp=rnd(95,130)}
else if(m==='cross'){const left=F.x+pw/2<hx+hw/2;F.tx=left?Math.min(maxX,hx+hw+rnd(10,50)):Math.max(0,hx-pw-rnd(10,50));F.sp=Math.random()<.5?rnd(30,40):rnd(90,120)}
else if(m==='visit'){F.tx=Math.min(maxX,Math.max(0,hx+hw/2-pw/2+(Math.random()<.5?-1:1)*rnd(10,30)));F.sp=rnd(45,60);F.front=true}}}
function step(t){
const now=t/1000,dt=Math.min(.05,Math.max(0,(t-(step.l||t))/1000));step.l=t;
const fw=el.clientWidth,hx=fh.offsetLeft,hw=fh.offsetWidth;
if(F.hb&&now>F.hb){bubh.classList.remove('on');F.hb=0}
const hp=F.hh-now;fh.style.transform=hp>0?`translateY(${-Math.sin((1-hp/.5)*Math.PI)*14}px)`:'';
if(fp){
const pw=fp.offsetWidth,maxX=Math.max(0,fw-pw);
if(F.x==null)F.x=Math.max(0,maxX-8);F.x=Math.min(Math.max(F.x,0),maxX);
if(F.bub&&now>F.bub){bub.classList.remove('on');F.bub=0}
if(now>=F.until)pick(now,fw,pw,hx,hw);
let y=0,rot=0;const m=F.mode;
if(m==='walk'||m==='run'||m==='cross'||m==='visit'){
const dx=F.tx-F.x;
if(Math.abs(dx)<=F.sp*dt+1){F.x=F.tx;
if(m==='visit'){F.mode='idle';F.until=now+2.5;say('❤️',2.5);F.hh=now+.5}else{F.mode='idle';F.until=now+rnd(.8,2)}}
else{F.dir=dx>0?1:-1;F.x+=F.dir*F.sp*dt}
y=F.sp>80?-Math.abs(Math.sin(now*15))*7:-Math.abs(Math.sin(now*8))*2}
else if(m==='hop'){const p=Math.min(1,(now-F.t0)/.6);y=-Math.sin(p*Math.PI)*36}
else if(m==='spin'){const p=Math.min(1,(now-F.t0)/.9);y=-Math.sin(p*Math.PI)*28;rot=p*360}
else if(m==='drag'){y=F.gy;rot=-6}
else if(m==='fall'){F.vy+=1600*dt;F.gy+=F.vy*dt;
if(F.gy>=0){F.gy=0;if(F.bn<1&&F.vy>260){F.vy=-F.vy*.35;F.bn++}else{F.mode='idle';F.until=now+1.2;say('😆',1.5)}}
y=F.gy}
if(fly&&m!=='drag'&&m!=='fall')y+=-18+Math.sin(now*2.4)*5;
/* 낮잠·앉기 전용 이미지가 있으면 교체 (없으면 그대로 서 있음) */
const b=petBase(),want=(m==='nap'&&A[b+'_nap'])?b+'_nap':(m==='sit'&&A[b+'_sit'])?b+'_sit':b;
if(want!==F.pose){fpb.innerHTML=spr(want,'pet');F.pose=want}
fp.style.transform=`translate3d(${F.x}px,${y}px,0)`;fp.style.zIndex=F.front?3:1;
fpi.style.transform=`scaleX(${F.dir*PET_FACE}) rotate(${rot}deg)`}
fieldRAF=requestAnimationFrame(step)}
fieldRAF=requestAnimationFrame(step)}
function vPets(){
const P=S.pets,nt=P.note,leg=id=>PETS[id].r==='l';
const banner=nt?`<div class="card stage"><div class="bob${leg(nt.id)?' lg':''}">${spr('pet_'+nt.id+'_0','pet big')}</div><div><h2>${nt.dup?'이미 있는 펫!':'새 펫 탄생!'}</h2><p>${PETS[nt.id].n}${leg(nt.id)?' ★전설':''}</p>${nt.dup?'<p class="tag">대신 간식 🍖 1개를 받았어요</p>':''}<button class="b sm" data-act="pnote">확인</button></div></div>`:'';
const inc=`<div class="card inc"><div class="${P.inc?'wob':''}">${spr('egg','egg')}</div><div style="flex:1">${P.inc?`<div class="tag">부화까지 퀘스트 ${P.inc.got}/${EGG_NEED}</div><div class="hp ex"><i style="width:${P.inc.got/EGG_NEED*100}%"></i></div>`:`<div>🥚 × ${P.eggs}</div>${P.eggs>0?'<button class="b sm" data-act="incub">알 품기</button>':'<div class="tag">능력치가 레벨업하면 알을 얻어요</div>'}`}</div></div>`;
const cards=Object.keys(PETS).map(id=>{
const d=PETS[id],o=P.owned[id];
if(!o)return `<div class="pc${leg(id)?' lg':''}"><div class="pcs">${spr('pet_'+id+'_0','pet sil')}</div><div class="mt">???</div></div>`;
const nx=o.stage<2?EVO[o.stage]:null,it=P.items[id]||0;
return `<div class="pc${leg(id)?' lg':''}${P.comp===id?' on':''}"><div class="pcs bob${leg(id)?' lg':''}">${spr('pet_'+id+'_'+o.stage,'pet')}</div><div class="mt">${d.n}</div><div class="tag">${STG[o.stage]}${leg(id)?' ★':''}</div>${nx?`<div class="hp ex"><i style="width:${Math.min(100,Math.round(o.exp/nx.exp*100))}%"></i></div><div class="tag">EXP ${o.exp}/${nx.exp} · ${o.days}/${nx.days}일</div>`:'<div class="tag">최종 진화</div>'}<div class="pbtn">${P.comp===id?'<span class="tag">동행 중</span>':`<button class="b sm g" data-act="pcomp" data-id="${id}">동행</button>`}${it?`<button class="b sm g" data-act="psnack" data-id="${id}" aria-label="간식 주기">🍖${it}</button>`:''}${canEvo(o)?`<button class="b sm" data-act="pevo" data-id="${id}">진화</button>`:''}</div></div>`}).join('');
const sd=curStreak(),cn=P.cnt||0;
const rules=`<div class="card"><h2>🥚 알 얻는 법</h2><div class="tag" style="margin-top:6px">① 퀘스트 처치 ${EGG_PER_Q}회마다 1개 (${cn}/${EGG_PER_Q})</div><div class="hp ex"><i style="width:${cn/EGG_PER_Q*100}%"></i></div><div class="tag" style="margin-top:6px">② ${EGG_STREAK}일 연속 달성마다 1개 (🔥${sd}일 · ${EGG_STREAK-(sd%EGG_STREAK)}일 남음)</div><div class="tag" style="margin-top:6px">③ 월간 몬스터(드래곤) 처치 시 1개</div></div>`;
return head()+banner+inc+rules+`<div class="pgrid">${cards}</div><p class="mute" style="margin-top:14px">동행 중인 펫은 퀘스트를 처치할 때마다 EXP를 얻고, 하루 이상 함께 모험하면 동행 일수가 늘어요. EXP와 동행 일수를 모두 채우면 진화해요.</p>`}
