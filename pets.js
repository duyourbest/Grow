"use strict";
/* ===== 펫 데이터 ===== */
const EGG_NEED=10;               // 알 부화에 필요한 퀘스트 처치 수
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
function petOnComplete(lvUps){
const P=S.pets,td=today();
P.eggs+=lvUps;
if(P.inc){P.inc.got++;if(P.inc.got>=EGG_NEED)hatch()}
const o=P.comp&&P.owned[P.comp];
if(o){o.exp=Math.min(999,o.exp+3);if(o.last!==td){o.last=td;o.days++}}}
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
function compHtml(){
const P=S.pets,o=P.comp&&P.owned[P.comp];if(!o)return '';
return `<div class="walk"><div class="bob${PETS[P.comp].r==='l'?' lg':''}">${spr('pet_'+P.comp+'_'+o.stage,'pet')}</div></div>`}
function vPets(){
const P=S.pets,nt=P.note,leg=id=>PETS[id].r==='l';
const banner=nt?`<div class="card stage"><div class="bob${leg(nt.id)?' lg':''}">${spr('pet_'+nt.id+'_0','pet big')}</div><div><h2>${nt.dup?'이미 있는 펫!':'새 펫 탄생!'}</h2><p>${PETS[nt.id].n}${leg(nt.id)?' ★전설':''}</p>${nt.dup?'<p class="tag">대신 간식 🍖 1개를 받았어요</p>':''}<button class="b sm" data-act="pnote">확인</button></div></div>`:'';
const inc=`<div class="card inc"><div class="${P.inc?'wob':''}">${spr('egg','egg')}</div><div style="flex:1">${P.inc?`<div class="tag">부화까지 퀘스트 ${P.inc.got}/${EGG_NEED}</div><div class="hp ex"><i style="width:${P.inc.got/EGG_NEED*100}%"></i></div>`:`<div>🥚 × ${P.eggs}</div>${P.eggs>0?'<button class="b sm" data-act="incub">알 품기</button>':'<div class="tag">능력치가 레벨업하면 알을 얻어요</div>'}`}</div></div>`;
const cards=Object.keys(PETS).map(id=>{
const d=PETS[id],o=P.owned[id];
if(!o)return `<div class="pc${leg(id)?' lg':''}"><div class="pcs">${spr('pet_'+id+'_0','pet sil')}</div><div class="mt">???</div></div>`;
const nx=o.stage<2?EVO[o.stage]:null,it=P.items[id]||0;
return `<div class="pc${leg(id)?' lg':''}${P.comp===id?' on':''}"><div class="pcs bob${leg(id)?' lg':''}">${spr('pet_'+id+'_'+o.stage,'pet')}</div><div class="mt">${d.n}</div><div class="tag">${STG[o.stage]}${leg(id)?' ★':''}</div>${nx?`<div class="hp ex"><i style="width:${Math.min(100,Math.round(o.exp/nx.exp*100))}%"></i></div><div class="tag">EXP ${o.exp}/${nx.exp} · ${o.days}/${nx.days}일</div>`:'<div class="tag">최종 진화</div>'}<div class="pbtn">${P.comp===id?'<span class="tag">동행 중</span>':`<button class="b sm g" data-act="pcomp" data-id="${id}">동행</button>`}${it?`<button class="b sm g" data-act="psnack" data-id="${id}" aria-label="간식 주기">🍖${it}</button>`:''}${canEvo(o)?`<button class="b sm" data-act="pevo" data-id="${id}">진화</button>`:''}</div></div>`}).join('');
return head()+banner+inc+`<div class="pgrid">${cards}</div><p class="mute" style="margin-top:14px">동행 중인 펫은 퀘스트를 처치할 때마다 EXP를 얻고, 하루 이상 함께 모험하면 동행 일수가 늘어요. EXP와 동행 일수를 모두 채우면 진화해요.</p>`}
