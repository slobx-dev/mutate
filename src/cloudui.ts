// Screens for cloud save and rankings. Logic lives in cloud.ts.
import {t as tr,T as Tr} from './i18n';
import * as C from './core';
import * as K from './cloud';
import * as FD from './founder';
import * as ST from './stats';
import * as X from './xtra';
const {ERA_NAME,ERA_COL}=C;
let H:any; // helpers from main.ts: ic, msg, save, modalOn, toast, close
const $=(id:string):any=>document.getElementById(id);
const esc=(s:any)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));
const I=(p:string,col='')=>`<svg class="i" viewBox="-12 -12 24 24" ${col?`style="color:${col}"`:''} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const CLOUD=(c='#9ef0ff')=>I('<path d="M-6 7 H6 A5 5 0 0 0 6 -3 A7 7 0 0 0 -7 -2 A4.5 4.5 0 0 0 -6 7Z"/>',c);
const POD=(c='#ffd166')=>I('<path d="M-10 9 V1 H-4 V9 M-4 9 V-6 H4 V9 M4 9 V3 H10 V9 M-11 9 H11"/>',c);
const GLOBE=I('<circle r="9"/><path d="M-9 0 H9 M0 -9 C-5 -4 -5 4 0 9 M0 -9 C5 -4 5 4 0 9"/>');
const CLOCK=I('<circle r="8"/><path d="M0 -4 V0 L3 3"/>');
const INF=I('<path d="M0 0 C-3 -5 -9 -5 -9 0 C-9 5 -3 5 0 0 C3 -5 9 -5 9 0 C9 5 3 5 0 0Z"/>');
const EYE=I('<path d="M-10 0 Q0 -9 10 0 Q0 9 -10 0Z"/><circle r="3"/>');
const EYEOFF=I('<path d="M-10 0 Q0 -9 10 0 Q0 9 -10 0Z"/><path d="M-9 -9 L9 9"/>');
const PEN=I('<path d="M-7 7 L-6 3 L4 -7 L7 -4 L-3 6Z"/>');
const PHONE=I('<rect x="-5" y="-9" width="10" height="18" rx="2"/><path d="M-1 6 h2"/>');
const TRASH=I('<path d="M-7 -5 H7 M-4 -5 V-8 H4 V-5 M-5 -5 L-4 8 H4 L5 -5"/>');
const UPI=I('<path d="M0 7 V-6 M-5 -1 L0 -6 L5 -1"/>');
const CHECK=I('<path d="M-7 0 L-2 5 L7 -5"/>','#7cf2c4');
const G=`<svg class="i" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
const MEDAL=['','#d08a4e','#cfd8e6','#ffd166'];
const medal=(t:number)=>t?`<span class="medal" style="--c:${MEDAL[t]}"></span>`:'';
const num=(n:number)=>Math.round(n).toLocaleString('en-US');
const ago=(t:number)=>{if(!t)return 'never';const s=(Date.now()-t)/1000;return s<90?'just now':s<3600?Math.round(s/60)+' min ago':s<86400*2?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago'};
const dur=(ms:number)=>{const h=Math.floor(ms/3600000);return h>=24?`${Math.floor(h/24)}d ${h%24}h`:`${h}h ${Math.floor(ms/60000)%60}m`};

let where:'c'|'w'='c',per:'w'|'a'='w',editing=false;

/* menu rows (only when cloud is set up) */
export function menuRows(){if(!K.enabled)return '';
 return `<button class="mrow" data-cl="rank">${POD()}<span>${Tr`Rankings`}</span><b>${K.flag(K.cs.cc)}</b></button><button class="mrow" data-cl="cloud">${CLOUD()}<span>${Tr`Cloud save`}</span><b>${K.isGoogle()?CHECK:tr('Off')}</b></button>`}
/* this device already used Rankings or Cloud save (survives a full restart) */
/* the Founder badge: a small leaf before the name from the first step, and the Founder title after it at the last (closed-test players, founder.ts) */
const FTT=()=>`<small class="ftt">${tr('Founder')}</small>`;
export const LEAF=`<svg class="leaf" viewBox="-12 -12 24 24" aria-label="Founder"><path d="M-8 8 C-8 -4 0 -9 9 -9 C9 1 3 8 -8 8Z" fill="#4fe39a"/><path d="M-8 8 L3 -3" stroke="#0b4a3a" stroke-width="1.6" stroke-linecap="round"/></svg>`;
export const known=()=>K.enabled&&(!!K.cs.name||!!K.cs.cc||!!K.cs.lastUp||Object.keys(K.cs.posted||{}).length>0||K.isGoogle());
export const saveNote=()=>!K.enabled?'progress saves on this device':K.isGoogle()?'saved on this device and in the cloud':'progress saves on this device';

/* ---------- rankings ---------- */
function rankHTML(){const cs=K.cs,sc=K.scores();if(where=='c'&&!cs.cc)return countryHTML(true);
 const seg=(k,v,html)=>`<button class="${k==v?'on':''}" data-rk="${k}">${html}</button>`;
 return `<h2>${Tr`${POD()} Rankings`}</h2>
 <div class="rkseg">${seg('c',where,`<span class="fl">${K.flag(cs.cc)}</span>${esc(K.ccName(cs.cc))}`)}${seg('w',where,GLOBE+' World')}</div>
 <div class="rkseg sm">${`<button class="${per=='w'?'on':''}" data-rp="w">${Tr`${CLOCK} This week`}</button><button class="${per=='a'?'on':''}" data-rp="a">${Tr`${INF} All time`}</button>`}</div>
 <div id="rkbody" class="rkbody"><div class="rkwait">…</div></div>
 <div class="rkme">${editing?`<input id="rkname" maxlength="20" value="${esc(cs.name)}"><button class="btn sm" data-cl="nameok">OK</button>`:
  `<span class="fl">${K.flag(cs.cc)}</span><b>${FD.leaf()?LEAF:''}${esc(cs.name)}${FD.is()?FTT():''}</b><button class="ibtn" data-cl="name" aria-label="Change name">${PEN}</button><button class="ibtn" data-cl="ctry" aria-label="Change country">${GLOBE}</button><button class="ibtn ${cs.show?'':'off'}" data-cl="eye" aria-label="Show me in rankings">${cs.show?EYE:EYEOFF}</button>`}</div>
 <p class="odds">${per=='w'?`${Tr`${CLOCK} New week in ${dur(K.weekEndsIn())} · top 10% earn a badge · you:`} <b>${num(sc.week)}</b>`:`${Tr`Evolution score:`} <b>${num(sc.all)}</b> ${Tr`· eras, prestiges and best production`}`}${C.S.ach.dev?' · developer mode: not ranked':''}${cs.show?'':' · hidden from rankings'}</p>`}
async function fillBoard(){const id=K.boardId(per,where),el=$('rkbody');if(!el)return;
 try{await K.post();const b=await K.board(id);if(!$('rkbody')||K.boardId(per,where)!=id)return;
  const me=K.user()?.uid,R=(r:K.Row,k:number)=>`<div class="rkr ${r.id==me?'me':''}"><b>${k}</b><span class="fl">${K.flag(r.c)}</span><span class="nm">${medal(r.b|0)}${r.f||(r.id==me&&FD.leaf())?LEAF:''}${esc(r.id==me?K.cs.name:r.n)}${r.ft||(r.id==me&&FD.is())?FTT():''}${r.d?`<small class="dp" title="${C.depthName(r.d)}">${C.roman(r.d)}</small>`:''}</span><i style="background:${ERA_COL[(r.e||1)-1]}" title="${ERA_NAME[(r.e||1)-1]}"></i><em>${num(r.s)}</em></div>`;
  const rival=!b.row?`<div class="rival">${POD('#93c9c0')}<span>${K.cs.show?tr('Play a little to join this board'):tr('You are hidden')}</span></div>`:
   b.rank==1?`<div class="rival top">${POD()}<span><b>#1</b> ${Tr`of ${num(b.total)}! Hold the top spot`}</span></div>`:
   `<div class="rival">${POD()}<span><b>#${b.rank}</b> ${Tr`of ${num(b.total)} ·`} <b>${num((b.above?.s||0)-b.row.s+1)}</b> ${Tr`to pass ${esc(b.above?.n||'#'+(b.rank-1))}`}</span></div>`;
  el.innerHTML=rival+(b.rows.length?`<div class="rkl">${b.rows.map((r,k)=>R(r,k+1)).join('')}${b.row&&b.rank>100?`<div class="rkgap">⋯</div>${R(b.row,b.rank)}`:''}</div>`:`<div class="rkwait">${Tr`No one here yet. Be the first!`}</div>`);
  el.querySelector('.rkr.me')?.scrollIntoView({block:'center'})}
 catch(e){const x=$('rkbody');if(x)x.innerHTML=`<div class="rkwait">${Tr`${CLOUD('#93c9c0')} Offline? Try again later.`}</div>`}}
export function openRank(){if(!K.enabled)return;ST.ev('rank_open');editing=false;H.msg(rankHTML());fillBoard()}
function countryHTML(first=false){const cs=K.cs;
 return `<h2>${Tr`${GLOBE} Your country`}</h2><p>${first?tr('Pick where you play from. You can change it later.'):tr('Rankings by country')}</p>
 <select id="ccSel" class="ccsel"><option value="">…</option>${K.countries().map(([c,n])=>`<option value="${c}" ${c==cs.cc?'selected':''}>${K.flag(c)} ${esc(n)}</option>`).join('')}</select>
 <div style="margin-top:12px"><button class="btn" data-cl="ccok">OK</button></div>`}

/* ---------- cloud save ---------- */
function cloudHTML(){if(!K.isGoogle())return `<h2>${Tr`${CLOUD()} Cloud save`}</h2>
 <div class="cloudart">${PHONE}${CLOUD()}${PHONE}</div><p>${Tr`Keep your progress safe and play on any phone.`}</p>
 <button class="btn gbtn" data-cl="signin">${Tr`${G} Sign in with Google`}</button>
 <p class="odds">${Tr`Only your game is saved. Rankings show your game name, never your Google name.`}</p>`;
 return `<h2>${Tr`${CLOUD()} Cloud save`}</h2>
 <div class="stats"><div>${Tr`${CHECK} Saved`}<b>${ago(K.cs.lastUp)}</b></div><div>${Tr`${G} Google`}<b class="em">${esc(K.email())}</b></div></div>
 <p class="odds">${Tr`Saves by itself every few minutes and when you leave the game.`}</p>
 <div class="mgrid"><button class="btn sm" data-cl="upnow">${Tr`${UPI} Save now`}</button><button class="btn ghost sm" data-cl="del">${Tr`${TRASH} Delete cloud data`}</button></div>`}
function pickHTML(c:K.Cloud){const s=C.S;
 return `<h2>${Tr`${CLOUD()} Cloud save found`}</h2><p>${Tr`Which game do you want to keep?`}</p>
 <div class="svpick"><button data-cl="load">${CLOUD()}<b style="color:${ERA_COL[(c.era||1)-1]}">${ERA_NAME[(c.era||1)-1]}</b><span>${ago(c.at)}</span><em>${POD()} ${num(c.sc)}</em></button>
 <button data-cl="keep">${PHONE}<b style="color:${ERA_COL[s.era-1]}">${ERA_NAME[s.era-1]}</b><span>${Tr`This phone`}</span><em>${POD()} ${num(C.evoScore())}</em></button></div>
 <p class="odds">${Tr`The other one is replaced.`}</p>`}
let pending:K.Cloud|null=null;
function askPick(c:K.Cloud){pending=c;H.msg(pickHTML(c))}

let busy=false;
async function act(a:string,el:any){
 if(a=='rank'){openRank();return}
 if(a=='cloud'){H.msg(cloudHTML());return}
 if(a=='name'){editing=true;H.msg(rankHTML());fillBoard();setTimeout(()=>$('rkname')?.focus(),50);return}
 if(a=='nameok'){const ok=K.setName($('rkname')?.value||'');if(!ok){$('rkname')?.classList.add('bad');return}editing=false;H.msg(rankHTML());fillBoard();return}
 if(a=='eye'){await K.setShow(!K.cs.show);H.msg(rankHTML());fillBoard();return}
 if(a=='ctry'){H.msg(countryHTML());return}
 if(a=='ccok'){const v=$('ccSel')?.value;if(!v)return;K.setCountry(v);where='c';openRank();return}
 if(busy)return;
 if(a=='signin'){busy=true;el.disabled=true;(window as any).__extBusy?.(true);try{const c=await K.signIn();ST.ev('cloud_signin');if(c)askPick(c);else{H.msg(cloudHTML());H.toast(`${CLOUD()}<div><b>${Tr`Cloud save on`}</b><span>${Tr`Your game is safe`}</span></div>`)}}
  catch(e:any){const m=String(e?.message||e);if(!/cancel/i.test(m))H.msg(`<h2>${Tr`${CLOUD()} Cloud save`}</h2><p>${Tr`Sign-in did not work. Check your connection and try again.`}</p><p class="odds">${esc(m.slice(0,120))}</p><button class="btn" data-cl="cloud">${Tr`Back`}</button>`);else H.msg(cloudHTML())}
  finally{busy=false;(window as any).__extBusy?.(false)}return}
 if(a=='upnow'){busy=true;el.disabled=true;try{await K.upload(true);H.msg(cloudHTML())}catch(e){el.textContent=tr('Offline')}finally{busy=false}return}
 if(a=='del'){if(!el.dataset.sure){el.dataset.sure=1;el.textContent=tr('Tap again to delete');return}busy=true;el.disabled=true;
  try{await K.deleteAll();H.msg(`<h2>${Tr`${TRASH} Deleted`}</h2><p>${Tr`Your cloud save, rankings and account are gone. The game on this phone stays.`}</p><button class="btn" data-a="close">OK</button>`)}
  catch(e){H.msg(`<h2>${Tr`${TRASH} Not deleted`}</h2><p>${Tr`Check your connection and try again.`}</p><button class="btn" data-cl="cloud">${Tr`Back`}</button>`)}finally{busy=false}return}
 if(a=='load'&&pending){K.applyCloud(pending);pending=null;H.save();location.reload();return}
 if(a=='keep'){pending=null;busy=true;try{await K.keepLocal()}catch(e){}finally{busy=false}H.msg(cloudHTML());return}
}

export function init(h:any){H=h;if(!K.enabled)return;
 const m=$('mMsg');
 m.addEventListener('click',(e:any)=>{const t=e.target;
  const rk=t.closest('[data-rk]');if(rk){where=rk.dataset.rk;editing=false;H.msg(rankHTML());fillBoard();return}
  const rp=t.closest('[data-rp]');if(rp){per=rp.dataset.rp;editing=false;H.msg(rankHTML());fillBoard();return}
  const b=t.closest('[data-cl]');if(b&&b.dataset.cl)act(b.dataset.cl,b)});
 m.addEventListener('keydown',(e:any)=>{if(e.key=='Enter'&&e.target.id=='rkname')act('nameok',e.target)});

 /* start: sign in quietly, offer a newer cloud save, weekly badge, rival nudge */
 setTimeout(async()=>{try{await K.init();
   const c=await K.newerCloud();if(c){const tryAsk=()=>{if(H.modalOn())setTimeout(tryAsk,3000);else askPick(c)};tryAsk();return}
   const r=await K.checkReward().catch(()=>null);
   if(r){const n=X.rankPrize(r.tier);H.save();ST.ev('rank_prize',{tier:r.tier});H.toast(`${medal(r.tier)}<div><b>${r.tier==3?'#1 last week!':r.tier==2?tr('Top 10 last week!'):tr('Top 10% last week!')}</b><span>${Tr`Badge + ${n} Echoes + ${r.tier}h of income`}</span></div>`)}
   await K.post();
   if(K.cs.cc&&K.cs.show&&!C.S.ach.dev){const b=await K.board(K.boardId('w','c'));
    if(b.row)H.toast(`${POD()}<div><b>${Tr`#${b.rank} in ${esc(K.ccName(K.cs.cc))}`}</b><span>${b.rank==1?tr('Top of the week!'):`${Tr`${num((b.above?.s||0)-b.row.s+1)} to pass #${b.rank-1} · this week`}`}</span></div>`)}}
  catch(e){}},6000);
 setInterval(()=>{if(!document.hidden)K.post()},180000);
 setInterval(()=>{if(!document.hidden)K.upload().catch(()=>{})},300000);
 addEventListener('visibilitychange',()=>{if(document.hidden&&Date.now()-K.cs.lastUp>30000)K.upload().catch(()=>{})});
}
