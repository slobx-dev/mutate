// Screens for the extras (rules live in xtra.ts): daily missions, card album, rival, stats, weekly event, return notifications.
import {t as tr,T as Tr} from './i18n';
import * as C from './core';
import * as X from './xtra';
import * as K from './cloud';
import * as N from './notify';
import * as ST from './stats';
import * as AU from './audio';
import * as M from './monet';
import {CUL,DNA} from './labui';
import * as UL from './unlock';
import * as CO from './coop';
const {fmt,ERA_COL,ERA_NAME}=C;
let H:any; // helpers from main.ts: ic, RI, msg, save, hud, renderShop, toast, burst, ad, modalOn
const $=(id:string):any=>document.getElementById(id);
const S=()=>C.S;
const RC=['#b9d6d0','#6fe39a','#5fb8ff','#c88bff','#ffd166']; // rarity colours, same as the mutation cards
const RN=[tr('Common'),tr('Uncommon'),tr('Rare'),tr('Epic'),tr('Mythic')];
const I=(p:string,col='')=>`<svg class="i" viewBox="-12 -12 24 24" ${col?`style="color:${col}"`:''} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const ECHO=I('<circle cy="-6" r="3"/><circle cx="-6" cy="5" r="3"/><circle cx="6" cy="5" r="3"/><path d="M0 -3 V1 M0 1 L-5 3 M0 1 L5 3"/>','#ffd166');
export const CARDI=(c='#c88bff')=>I('<rect x="-7" y="-9" width="14" height="18" rx="2.5"/><circle cy="-2" r="3"/><path d="M-4 6 H4"/>',c);
export const FIRE=I('<path d="M0 -10 C3 -5 7 -3 7 3 a7 7 0 0 1 -14 0 C-7 -1 -4 -2 -3 -6 C-1 -4 0 -7 0 -10Z" fill="currentColor" stroke="none"/>','#ff9b5a');
const RIVI=(c='#ff7a59')=>I('<circle cx="-4" cy="2" r="6"/><circle cx="6" cy="-4" r="3" stroke-dasharray="2 2"/>',c);
const CHECK=I('<path d="M-7 0 L-2 5 L7 -5"/>','#7cf2c4');
const KI:any={crit:'bolt',pred:'skull',drop:'star',tap:'target',mut:'dna',gold:'star',vir:'shield',merge:'lab',dna:'dna',play:'clock',ad:'play',pr:'up',era:'globe'};
const DCOL=['#7cf2c4','#ffd166','#ff7a59'];
const DN=[tr('Easy'),tr('Medium'),tr('Hard')];
const tm=s=>s>=86400?`${Math.floor(s/86400)}d ${Math.floor(s%86400/3600)}h`:s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:`${Math.max(1,Math.ceil(s/60))}m`;
const rewI=(t:string)=>t=='vials'?H.vi():t=='inc'?H.ic('coin','#ffd166'):t=='dna'?DNA:t=='cul'?CUL:t=='boost'?H.ic('bolt','#ffd166'):ECHO;
const rewT=(r:{t:string,n:number},m=1)=>{const n=r.n*m;return t(r.t,n)};
const t=(k:string,n:number)=>k=='inc'?`${n}m`:k=='boost'?`x2 ${n}m`:fmt(n);
const chip=(r:{t:string,n:number},m=1)=>`<span class="rw">${rewI(r.t)}<b>${rewT(r,m)}</b></span>`;
const back=`<button class="btn ghost sm" data-a="menu">${Tr`‹ Menu`}</button>`;
let view='';
const show=(v:string,html:string)=>{view=v;H.msg(html)};

/* ---------- menu tiles ---------- */
export function menuTiles(){X.ensureDay();X.rivalTick();const rd=X.readyN(),rv=S().x.rv.state==1;
 /* a new player sees each tile only once it has opened (unlock.ts); a tile that just opened carries a "new" mark until tapped */
 const tile=(k:string,ico:string,n:string,dot:boolean)=>UL.on(k)?`<button class="xtile${UL.isNew(k)?' xnew':''}" data-x="${k}" aria-label="${n}">${ico}${dot?'<i class="xdot"></i>':''}<span>${n}</span>${UL.isNew(k)?`<em class="xnewl">${tr('New')}</em>`:''}</button>`:'';
 const e=X.evNow();
 const html=`${tile('mis',H.ic('gift','#ffd166'),tr('Missions'),rd>0)}${tile('alb',CARDI(),tr('Album'),false)}${tile('riv',RIVI(),tr('Rival'),rv)}${UL.on('mis')?tile('sta',H.ic('trophy','#9ef0ff'),tr('Stats'),false):''}${tile('ev',H.ic(e.icon,e.col),tr('Event'),CO.ready()>=0)}`;
 return html?`<div class="xtiles">${html}</div>`:''}
export const dot=()=>{const s=S();if(!(s.lifeMuts>0||(s.ach.maxEra||1)>=2)||!UL.on('riv'))return false;X.rivalTick();return s.x.rv.state==1&&!!s.x.rv.n};

/* ---------- missions ---------- */
let mTab='d',helpK='';
const helpBox=(k:string)=>helpK==k?`<div class="mhelp">${X.HELP[k]||''}</div>`:'';
function misHTML(){X.ensureDay();const m=S().x.m,st=X.streakNow(),e=X.evNow();
 const rows=m.list.map((a:X.Mis,i:number)=>{const kd=X.kind(a.k),p=X.prog(a),rd=X.ready(a),pc=Math.round(p/a.goal*100);
  const label=a.k=='era'?tr('New era'):a.k=='pr'?`${Tr`Prestige${a.goal>1?' ×'+a.goal:''}`}`:`${kd.n} <b>${a.k=='play'?a.goal+'m':fmt(a.goal)}</b>`;
  return `<div class="mis ${a.got?'got':rd?'rdy':''}" style="--c:${DCOL[a.d]}"><span class="mic">${H.ic(KI[a.k]||'star',DCOL[a.d])}</span>
   <div class="mbody" data-x="mhelp" data-k="${a.k}"><div class="mtop"><span class="mname">${label} <span class="qm">?</span></span>${chip(a.r)}</div><div class="mbar"><i style="width:${pc}%"></i><em>${a.k=='play'?Math.floor(p)+'/'+a.goal:fmt(Math.floor(p))+'/'+fmt(a.goal)}</em></div>${helpBox(a.k)}</div>
   ${a.got?`<span class="mdone">${CHECK}</span>`:rd?`<div class="mact"><button class="btn sm" data-x="claim" data-i="${i}">${Tr`Claim`}</button>${M2()?`<button class="btn sm gold" data-x="claim2" data-i="${i}">${H.ic('play')} x2</button>`:''}</div>`:X.canSwap(a)?`<div class="mact"><button class="btn sm ghost vsw" data-x="mswap" data-i="${i}" aria-label="${Tr`Swap this mission for ${M.VSHOP.mission} Vials`}">${H.ic('restart')} ${H.vi()} ${M.VSHOP.mission}</button></div>`:`<span class="mdone dim">${DN[a.d][0]}</span>`}</div>`}).join('');
 const cr=X.chestReward(),cr3=m.list.filter((a:X.Mis)=>a.got).length,crN=m.list.length;
 const chestRow=`<div class="mis chest ${m.chest?'got':X.chestReady()?'rdy':''}" style="--c:#ffd166"><span class="mic">${H.ic('gift','#ffd166')}</span><div class="mbody"><div class="mtop"><span class="mname">${Tr`Bonus chest`} <b>${cr3}/${crN}</b></span><span class="rw">${H.ic('coin','#ffd166')}<b>${cr.inc}m</b></span>${cr.echo?`<span class="rw">${ECHO}<b>${cr.echo}</b></span>`:''}${cr.dna?`<span class="rw">${DNA}<b>${cr.dna}</b></span>`:''}</div><div class="mbar"><i style="width:${cr3/crN*100}%"></i></div></div>
  ${m.chest?`<span class="mdone">${CHECK}</span>`:X.chestReady()?`<div class="mact"><button class="btn sm" data-x="chest">${Tr`Open`}</button>${M2()?`<button class="btn sm gold" data-x="chest2">${H.ic('play')} x2</button>`:''}</div>`:`<span class="mdone dim">${H.ic('lock')}</span>`}</div>`;
 const wrows=X.weekly().map((wc,j)=>{const wkd=X.kind(wc.k),wl=wc.goals[Math.min(2,wc.got)],wrdy=X.wReady(wc);
  return `<div class="wk" style="--c:#ffd166"><div class="wh" data-x="mhelp" data-k="${wc.k}">${H.ic(KI[wc.k]||'star','#ffd166')}<span>${wkd.n} <b>${wc.k=='play'?wl+'m':fmt(wl)}</b> <span class="qm">?</span></span>${wrdy?`<button class="btn sm" data-x="wclaim" data-i="${j}">${Tr`Claim`}</button>${M2()?`<button class="btn sm gold" data-x="wclaim2" data-i="${j}">${H.ic('play')} x2</button>`:''}`:''}</div>
  ${helpBox(wc.k)}<div class="mbar wbar"><i style="width:${Math.min(100,wc.cur/wc.goals[2]*100)}%"></i><em>${fmt(Math.floor(Math.min(wc.cur,wc.goals[2])))+'/'+fmt(wc.goals[2])}</em></div>
  <div class="wt">${[0,1,2].map(i=>{const r=X.wReward(i);return `<div class="${i<wc.got?'got':i==wc.got&&wrdy?'rdy':''}">${i<wc.got?CHECK:chip(r)}<span>${fmt(wc.goals[i])}</span></div>`}).join('')}</div></div>`}).join('');
 const weekRow=`<div class="whead">${H.ic('trophy','#ffd166')}<b>${Tr`Weekly`}</b><em>${H.ic('clock')} ${tm(X.weekLeft()/1000)}</em>${K.enabled?`<button class="btn ghost sm" data-cl="rank">${Tr`${H.ic('trophy')} Rankings`}</button>`:''}</div>${wrows}`;
 const pips=[...Array(7)].map((_,k)=>`<i class="${k<Math.min(7,st)?'on':''}"></i>`).join('');
 return `<h2>${Tr`${H.ic('gift','#ffd166')} Missions`}</h2>
 <div class="mhead"><div class="streak">${FIRE}<b>${st}</b><div class="pips">${pips}</div></div><button class="evchip" data-x="ev" style="--c:${e.col}">${H.ic(e.icon,e.col)}<span>${e.n}</span></button></div>
 <div class="mtabs"><button class="${mTab=='d'?'on':''}" data-x="mtab" data-t="d">${H.ic('gift','#ffd166')}<b>${cr3+(m.chest?1:0)}/${crN+1}</b>${X.readyN()>0?'<i class="xdot"></i>':''}</button><button class="${mTab=='w'?'on':''}" data-x="mtab" data-t="w">${H.ic('trophy','#9ef0ff')}<b>${X.weekTiers()}/${X.WEEKLY_N*3}</b>${X.weeklyReady()?'<i class="xdot"></i>':''}</button></div>
 ${mTab=='w'?weekRow:`<div class="xmlist">${rows}${chestRow}</div>
 <p class="odds">${Tr`${H.ic('clock')} New missions in ${tm(X.dayLeft()/1000)}${S().x.m.skipWk==X.week()?'':' · 1 free skip day a week'}`}</p>${notifRow()}`}<div class="mfoot">${back}</div>`}
const M2=()=>true;
function notifRow(){if(!N.supported())return '';return `<div class="toggle"><span>${Tr`${H.ic('bell','#9ef0ff')} Reminders`}</span><button id="ntf" data-x="ntf" class="${N.on()?'on':''}">${N.on()?'On':tr('Off')}</button></div>`}

async function doClaim(i:number,mul:number){const r=X.claim(i,mul);if(!r)return;AU.sfx('mission');H.save();ST.ev('mission_claim',{difficulty:['easy','medium','hard'][r.a.d],kind:r.a.k,reward:r.a.r.t,doubled:mul>1?1:0,streak:S().x.m.streak});
 popReward(r.a.r,mul);redo()}
function popReward(r:{t:string,n:number},mul=1){H.burst(`+${rewT(r,mul)}`);H.hud();H.renderShop()}
async function watch(){return H.ad?await H.ad():false}
function redo(){if(view=='mis')H.msg(misHTML());H.hud()}

/* ---------- album ---------- */
function albHTML(sel=''){const own=X.ownedN(),bonus=(X.albumM()-1)*100;
 const rows=X.CARDS.map((names,e)=>{const done=X.setDone(e);
  return `<div class="aset ${done?'done':''}" style="--c:${ERA_COL[e]}"><span class="aic">${H.RI(e)}</span><div class="acards">${names.map((n,r)=>{const o=S().x.cards[e+'_'+r]||0;
   return `<button class="acard ${o?'own':''} ${sel==e+'_'+r?'sel':''}" data-x="card" data-k="${e}_${r}" style="--r:${RC[r]}">${o?CARDI(RC[r]):'<b>?</b>'}${o>1?`<small>${o}</small>`:''}</button>`}).join('')}</div><span class="astar">${done?H.ic('star','#ffd166'):''}</span></div>`}).join('');
 let cap=`${Tr`${CARDI()} Tap a card`}`;if(sel){const [e,r]=sel.split('_').map(Number),o=S().x.cards[sel]||0;cap=o?`${CARDI(RC[r])} <b>${X.CARDS[e][r]}</b> · ${ERA_NAME[e]} · <span style="color:${RC[r]}">${RN[r]}</span>${o>1?' ×'+o:''}`:`${H.ic('lock')} ${ERA_NAME[e]} · ${RN[r]}`}
 return `<h2>${Tr`${CARDI()} Album`} <span class="lv">${own}/${X.CARD_N}</span></h2>
 <div class="abonus"><span>${Tr`${H.ic('up','#7cf2c4')} All income`} <b>+${bonus.toFixed(1)}%</b></span><span>${Tr`${H.ic('star','#ffd166')} Set +${X.ALB.set*100}% · All +${X.ALB.full*100}%`}</span></div>
 <div class="alist">${rows}</div><p class="acap" id="acap">${cap}</p><p class="odds">${Tr`Mutations can drop a card of your era · each +${X.ALB.card*100}%`}</p><div class="mfoot">${back}</div>`}

/* ---------- rival ---------- */
let rvFetched=0;
function rivHTML(){X.rivalTick();const r=S().x.rv;
 if(r.state==3){return `<h2>${Tr`${RIVI()} Rival`}</h2><div class="rvbox lost">${H.ic('skull','#ff7a59')}<b>${Tr`${r.n} got away`}</b></div><button class="btn" data-x="rvnext">${Tr`Next rival`}</button><div class="mfoot">${back}</div>`}
 if(!r.n){return `<h2>${Tr`${RIVI()} Rival`}</h2><div class="rvbox">${H.ic('clock')}<b>${Tr`Next rival in ${tm((r.cool-C.clock.now())/1000)}`}</b></div><button class="btn" data-x="rvnow">${Tr`Call a rival now · ${H.vi()} ${M.VSHOP.rival}`}</button><p class="odds">${Tr`Wins: ${r.wins}`}</p><div class="mfoot">${back}</div>`}
 const span=Math.max(1,r.goal-r.base),me=Math.min(1,(X.weekScore()-r.base)/span),gh=Math.min(1,(X.ghostAt()-r.base)/span);
 return `<h2>${Tr`${RIVI()} Rival`}</h2>
 <div class="rvbox"><div class="rvn">${r.real?`${K.flag(r.cc)} `:''}<b>${r.n.replace(/[<>&]/g,'')}</b>${r.real?`<em>${Tr`${H.ic('globe')} real player`}</em>`:''}</div>
 <div class="race"><div class="lane"><i class="ghost" style="left:${(gh*100).toFixed(1)}%">${RIVI()}</i><i class="me" style="left:${(me*100).toFixed(1)}%">${H.ic('dna','#7cf2c4')}</i><span class="fin">${H.ic('target')}</span></div></div>
 <div class="rvrow"><span>${H.ic('clock')} ${tm((r.t1-C.clock.now())/1000)}</span><span class="rw">${H.ic('coin','#ffd166')}<b>10m</b></span><span class="rw">${DNA}<b>${S().ach.maxEra>0&&S().lab.on?Math.round(5*X.scale()):0}</b></span></div></div>
 ${r.state==1?`<button class="btn gold" data-x="rvclaim">${Tr`${H.ic('trophy')} Beat it! Claim`}</button>`:`<p class="odds">${Tr`Out-evolve it before it reaches the line · Wins ${r.wins}`}</p>`}<div class="mfoot">${back}</div>`}
async function rivReal(){if(!K.enabled||!K.cs.show||S().ach.dev||rvFetched>Date.now()-300000)return;const r=S().x.rv;if(!r.n||r.real||r.state)return;rvFetched=Date.now();
 try{await K.init();const b=await K.board(K.boardId('w','w'));if(b.row&&b.above){X.realRival(b.above.n,b.above.c,b.above.s);if(view=='riv')H.msg(rivHTML())}}catch(e){}}

/* ---------- stats ---------- */
function staHTML(){const L=X.statsList(),dur=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:`${Math.floor(s/60)}m`;
 return `<h2>${Tr`${H.ic('trophy','#9ef0ff')} Stats`}</h2><div class="stgrid">${L.map(s=>`<div>${H.ic(s.k=='card'?'star':s.k,'#9ef0ff').replace('<svg','<svg')}<b>${s.time?dur(s.v):fmt(s.v)}${s.max?`<small>/${s.max}</small>`:''}</b><span>${s.n}</span></div>`).join('')}</div>
 <div class="stgrid">${[['dna',S().lab.dnaTot||0,'DNA'],['coin',S().lab.culTot||0,tr('Culture')]].map(a=>`<div>${a[0]=='dna'?DNA:CUL}<b>${fmt(a[1])}</b><span>${Tr`${a[2]} earned`}</span></div>`).join('')}<div>${ECHO}<b>${fmt(S().echoes)}</b><span>${Tr`Echoes`}</span></div><div>${H.ic('bones')}<b>${fmt(S().fossils)}</b><span>${Tr`Fossils`}</span></div></div>
 <div class="mfoot">${back}</div>`}

/* ---------- weekly event ---------- */
/* weekly shared goal: the colony's bar, its three rewards and the top members (coop.ts) */
const esc=(s:string)=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as any)[c]);
function coopHTML(){if(!CO.on())return '';const l=CO.last,z=C.coop(),head=`<h3 class="sub">${Tr`${H.ic('globe','#9ef0ff')} Your colony this week`}</h3>`;
 if(!l||l.w!=z.w)return `<div class="coop">${head}<p class="odds">${CO.fails?tr('Offline right now. Your points are kept and sent later.'):tr('Connecting to your colony…')}</p></div>`;
 const pc=Math.min(100,l.total/l.target*100),r=CO.ready();
 const marks=CO.TIERS.slice(0,-1).map(f=>`<b style="left:${f*100}%"></b>`).join('');
 const top=l.rows.slice(0,5).map(m=>`<div class="${m.me?'me':''}"><span>${esc(m.n)}</span><b>${fmt(m.s)}</b></div>`).join('');
 return `<div class="coop">${head}<p class="odds">${Tr`${l.rows.length} in your colony. Everyone's play adds points: fill the bar together before Monday.`}</p>
 <div class="mbar cbar" style="--c:#9ef0ff"><i style="width:${pc.toFixed(1)}%"></i>${marks}<em>${fmt(l.total)}/${fmt(l.target)}</em></div>
 <div class="wt">${CO.REW.map((rw,i)=>`<div class="${i<z.got?'got':i==r?'rdy':''}">${i<z.got?CHECK:chip(rw)}<span>${Math.round(CO.TIERS[i]*100)}%</span></div>`).join('')}</div>
 ${r>=0?`<button class="btn" data-x="coopclaim">${Tr`Claim`}</button>`:''}<div class="ctop">${top}</div>
 <p class="odds">${S().ach.hive?Tr`${H.ic('star','#ffd166')} Colonies filled: ${S().ach.coop||0}`:Tr`Fill the bar to the top once for the Hive skin.`}</p></div>`}
function evHTML(){const e=X.evNow(),left=X.weekLeft()/1000;
 return `<h2>${Tr`${H.ic(e.icon,e.col)} Mutation of the week`}</h2><div class="evbox" style="--c:${e.col}"><span class="evic">${H.ic(e.icon,e.col)}</span><b>${e.n}</b><span>${e.d}</span><em>${Tr`${H.ic('clock')} ${tm(left)} left`}</em></div>
 <div class="evrank">${H.ic('trophy','#ffd166')}<span>${Tr`Top 10% of your country or the world gets a prize on Monday:`}</span><span class="rw">${ECHO}<b>2+</b></span><span class="rw">${H.ic('coin','#ffd166')}<b>1h+</b></span></div>
 <div class="wk">${coopHTML()}</div>
 <div class="mfoot">${back}${K.enabled?`<button class="btn ghost sm" data-cl="rank">${Tr`${H.ic('trophy')} Rankings`}</button>`:''}</div>`}

/* ---------- card drop toasts ---------- */
export function dropTick(){let d;while((d=X.drops.shift())){AU.sfx(d.r>=3?'epic':'card');ST.ev('card_drop',{era:d.e+1,rarity:d.r,fresh:d.fresh?1:0});
 if(d.full){ST.ev('album_set',{era:d.e+1});H.toast(`${H.ic('star','#ffd166')}<div><b>${Tr`${ERA_NAME[d.e]} set complete!`}</b><span>${Tr`All income +${X.ALB.set*100}%`}</span></div>`)}
 else if(d.fresh)H.toast(`${CARDI(RC[d.r])}<div><b>${d.name}</b><span style="color:${RC[d.r]}">${Tr`${RN[d.r]} card · +${X.ALB.card*100}% income`}</span></div>`)}
 if(X.albumFull()&&!S().x.fullToast){S().x.fullToast=1;H.toast(`${H.ic('trophy','#ffd166')}<div><b>${Tr`Album complete!`}</b><span>${Tr`All income +${X.ALB.full*100}% more`}</span></div>`)}}

/* ---------- tap combo chip ---------- */
export function comboTick(){const el=$('combo');if(!el)return;const n=C.combo.n,live=C.clock.now()-C.combo.at<=C.comboCfg().gap,show=live&&n>=6;
 if(!show){if(el.dataset.s!='0'){el.dataset.s='0';el.style.display='none'}return}
 el.dataset.s='1';el.style.display='flex';const m=C.comboX();const tx=`${FIRE} x${m.toFixed(2)}`;if(el.dataset.t!==tx){el.dataset.t=tx;el.innerHTML=tx;if(n==6||n==20||n==30)AU.sfx('combo')}
 el.style.setProperty('--f',(Math.min(1,(C.comboCfg().gap-(C.clock.now()-C.combo.at))/C.comboCfg().gap)*100)+'%');el.classList.toggle('max',m>=1+C.comboCfg().max-1e-9)}

/* one-time, friendly ask for the notification permission (Android 13+ also shows its own dialog) */
function permAsk(){if(!N.supported()||N.asked()||H.modalOn()||S().x.st.play<240)return;
 H.msg(`<h2>${Tr`${H.ic('bell','#9ef0ff')} Reminders?`}</h2><p>${Tr`Get a ping when your mutation is ready or the dish is full.`}</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn" data-x="rmyes">${Tr`${H.ic('bell')} Yes`}</button><button class="btn ghost" data-x="rmno">${Tr`Not now`}</button></div>`)}
export function init(h:any){H=h;
 const m=$('mMsg');
 m.addEventListener('click',async(e:any)=>{const b=e.target.closest('[data-x]');if(!b)return;const k=b.dataset.x,i=+b.dataset.i;if(UL.isNew(k)){UL.seen(k);ST.ev('unlock_seen',{k,min:UL.mins()})}
  if(k=='mis'){ST.ev('missions_open');show('mis',misHTML())}
  else if(k=='alb'){ST.ev('album_open');show('alb',albHTML())}
  else if(k=='riv'){ST.ev('rival_open');show('riv',rivHTML());rivReal()}
  else if(k=='sta'){ST.ev('stats_open');show('sta',staHTML())}
  else if(k=='ev'){ST.ev('event_open',{event:X.evNow().k});show('ev',evHTML());CO.sync().then(()=>{if(view=='ev'&&H.modalOn())show('ev',evHTML())})}
  else if(k=='coopclaim'){const r=CO.claim();if(r){AU.sfx('chest');if(r.t=='vials')H.vGain(r.n,tr('Colony goal'));else X.grant(r,1);if(S().ach.hive&&r==CO.REW[CO.REW.length-1]&&S().ach.coop==1)H.toast(`${H.ic('star','#ffd166')}<div><b>${tr('Hive skin unlocked')}</b><span>${tr('Pick it in the shop under Skins')}</span></div>`);H.save();H.hud();show('ev',evHTML())}}
  else if(k=='wclaim'||k=='wclaim2'){let mul=1;if(k=='wclaim2'){if(!(await watch()))return;mul=2}const r=X.claimWeekly(i,mul);if(r){AU.sfx('chest');ST.ev('weekly_claim',{tier:r.i+1,kind:r.k,doubled:mul>1?1:0});H.save();popReward(r.r,mul);redo()}}
  else if(k=='mhelp'){helpK=helpK==b.dataset.k?'':b.dataset.k;H.msg(misHTML())}
  else if(k=='mtab'){mTab=b.dataset.t;H.msg(misHTML())}
  else if(k=='mswap'){const before=M.vials();if(!M.spendVials(M.VSHOP.mission)){H.vNo(M.VSHOP.mission);return}if(!X.swapMission(i)){M.addVials(M.VSHOP.mission);AU.sfx('nope');return}
   ST.ev('vials_spent',{on:'mission',n:M.VSHOP.mission});AU.sfx('gold');H.save();H.msg(misHTML());H.vDone('',before,tr('Mission swapped'),tr('A new mission of the same difficulty, with the same reward'),'restart')}
  else if(k=='rvnow'){const before=M.vials();if(!M.spendVials(M.VSHOP.rival)){H.vNo(M.VSHOP.rival);return}if(!X.rivalNow()){M.addVials(M.VSHOP.rival);AU.sfx('nope');return}
   ST.ev('vials_spent',{on:'rival',n:M.VSHOP.rival});AU.sfx('gold');H.save();show('riv',rivHTML());rivReal();H.vDone('',before,tr('A new rival is here'),tr('Out-evolve it before the line'),'target')}
  else if(k=='claim')doClaim(i,1);
  else if(k=='claim2'){if(await watch()){ST.ev('mission_ad_double');doClaim(i,2)}}
  else if(k=='chest'||k=='chest2'){let mul=1;if(k=='chest2'){if(!(await watch()))return;mul=2}const r=X.claimChest(mul);if(r){AU.sfx('chest');ST.ev('mission_chest',{streak:S().x.m.streak,doubled:mul>1?1:0});M.addVials(M.VIAL.chest);H.save();H.burst(`${Tr`+${r.inc*mul}m income · +${M.VIAL.chest} Vial`}`);H.hud();H.renderShop();redo()}}
  else if(k=='card'){const el=$('acap');if(el){const key=b.dataset.k;m.querySelectorAll('.acard.sel').forEach((x:any)=>x.classList.remove('sel'));b.classList.add('sel');const [e2,r]=key.split('_').map(Number),o=S().x.cards[key]||0;
    el.innerHTML=o?`${CARDI(RC[r])} <b>${X.CARDS[e2][r]}</b> · ${ERA_NAME[e2]} · <span style="color:${RC[r]}">${RN[r]}</span>${o>1?' ×'+o:''}`:`${H.ic('lock')} ${ERA_NAME[e2]} · ${RN[r]}`}}
  else if(k=='rvclaim'){const r=X.claimRival();if(r){AU.sfx('chest');ST.ev('rival_win',{wins:S().x.rv.wins});H.save();H.burst(tr('Rival beaten!'));H.hud();H.renderShop();show('riv',rivHTML())}}
  else if(k=='rvnext'){X.loseRival();ST.ev('rival_lose');show('riv',rivHTML());rivReal()}
  else if(k=='ntf'){const ok=await N.setOn(!N.on());ST.ev('notif_toggle',{on:ok?1:0});H.msg(misHTML())}
  else if(k=='rmyes'){const ok=await N.setOn(true);ST.ev('notif_toggle',{on:ok?1:0,first:1});m.classList.remove('on')}
  else if(k=='rmno'){N.setAsked();m.classList.remove('on')}
  else if(k=='rmexact'){N.askExact()}
});
 setInterval(permAsk,20000);
 setTimeout(()=>CO.sync(),20000);setInterval(()=>CO.sync(),600000);
 setInterval(()=>{X.rivalTick();dropTick();const d=dot()||C.extinctWorth()||UL.anyNew()||(UL.on('ev')&&CO.ready()>=0),mb=$('menuBtn');if(mb)mb.classList.toggle('dot',d)},1500);
 setInterval(comboTick,100);
 /* quest pills on the main screen */
 const q=$('quest');if(q){q.addEventListener('pointerdown',(e:any)=>e.stopPropagation());q.addEventListener('click',(e:any)=>{if(!e.target.closest('button'))return;e.stopPropagation();if(UL.isNew('mis'))UL.seen('mis');ST.ev('missions_open',{from:'main'});show('mis',misHTML())})}
 const tmS=s=>s>=86400?`${Math.floor(s/86400)}d ${Math.floor(s%86400/3600)}h`:s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
 const questTick=()=>{const q=$('quest');if(!q)return;if(!(S().lifeMuts>0||(S().ach.maxEra||1)>=2)||!UL.on('mis')){q.style.display='none';return}q.style.display='flex';
  X.ensureDay();const m=S().x.m,n=m.list.filter((a:X.Mis)=>a.got).length+(m.chest?1:0),nn=m.list.length+1,dr=X.readyN()>0,wt=X.weekTiers(),wr=X.weeklyReady();
  const html=`<button data-q="d" class="${dr?'rdy':n>=nn?'done':''}">${H.ic('gift','#ffd166')}<b>${n}/${nn}</b><em>${tmS(X.dayLeft()/1000)}</em>${dr?'<i class="xdot"></i>':''}</button><button data-q="w" class="${wr?'rdy':wt>=X.WEEKLY_N*3?'done':''}">${H.ic('trophy','#9ef0ff')}<b>${wt}/${X.WEEKLY_N*3}</b><em>${tmS(X.weekLeft()/1000)}</em>${wr?'<i class="xdot"></i>':''}</button>`;
  if(q.dataset.h!==html){q.dataset.h=html;q.innerHTML=html}};
 setInterval(questTick,1000);setTimeout(questTick,300);
 /* weekly rival lost: tell the stats once */
}
