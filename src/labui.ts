// Lab drawer and room screens. Rules live in lab.ts.
import {t as tr,T as Tr} from './i18n';
import * as C from './core';
import * as L from './lab';
import * as F from './fx';
import * as L2 from './labui2';
import * as X from './lab2';
import * as AU from './audio';
const {fmt}=C;
const S=()=>C.S;
const lab=()=>C.S.lab;
let H:any; // helpers from main.ts: ic, msg, save, hud, renderShop, burst
const $=(id:string):any=>document.getElementById(id);
const x2=v=>'x'+(v>=100?fmt(v):v.toFixed(2));
const tm=s=>s>=60?`${Math.floor(s/60)}m ${Math.floor(s%60)}s`:`${Math.ceil(s)}s`;
const fill=(b,c,have)=>b.style.setProperty('--f',Math.min(100,have/c*100).toFixed(1)+'%');

/* icons: Culture (a petri dish) and DNA */
export const CUL=`<svg class="i" viewBox="-12 -12 24 24" style="color:#9ef0ff" fill="none" stroke="currentColor" stroke-width="2"><ellipse rx="10" ry="6"/><circle cx="-3" cy="-1" r="2" fill="currentColor" stroke="none"/><circle cx="3" cy="1" r="1.6" fill="currentColor" stroke="none"/><circle cx="1" cy="-3" r="1.2" fill="currentColor" stroke="none"/></svg>`;
export const DNA=`<svg class="i" viewBox="-12 -12 24 24" style="color:#ff9bd2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M-5 -9 C5 -4 -5 4 5 9 M5 -9 C-5 -4 5 4 -5 9 M-3 -5 h6 M-3 5 h6"/></svg>`;

const MOLD=`<svg width="40" height="40" viewBox="-18 -18 36 36"><path d="M-12 4 Q-14 -8 -4 -9 Q0 -15 7 -9 Q15 -6 12 4 Q13 12 2 11 Q-8 14 -12 4Z" fill="#5a7a2a" stroke="#9be37c" stroke-width="1.5"/><circle cx="-4" cy="-2" r="2.5" fill="#9be37c"/><circle cx="4" cy="3" r="2" fill="#9be37c"/><circle cx="5" cy="-5" r="1.4" fill="#cfe99a"/></svg>`;
/* one look per strain level: the shape cycles, the colour shifts */
const hue=l=>(170+l*41)%360;
export function strainSVG(l,sz=44){if(!l)return '';const c=`hsl(${hue(l)} 80% 68%)`,d=`hsl(${hue(l)} 60% 38%)`,k=(l-1)%5,g=1+Math.min(.25,Math.floor((l-1)/5)*.08);
 const sh=[`<circle r="11" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="-3" cy="-3" r="3" fill="#fff8"/>`,
  `<rect x="-14" y="-7" width="28" height="14" rx="7" fill="${c}" stroke="${d}" stroke-width="2"/><circle cx="-6" cy="-2" r="2.5" fill="#fff8"/>`,
  `<path d="M-10 6 Q-12 -10 4 -10 Q12 -8 10 0 Q2 -4 -2 2 Q-4 8 -10 6Z" fill="${c}" stroke="${d}" stroke-width="2"/>`,
  `<path d="M-13 0 q3 -7 6.5 0 t6.5 0 t6.5 0 t6.5 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  `${[0,1,2,3,4].map(a=>`<circle cx="${(Math.cos(a*1.2566)*7).toFixed(1)}" cy="${(Math.sin(a*1.2566)*7).toFixed(1)}" r="5" fill="${c}" stroke="${d}" stroke-width="1.5"/>`).join('')}<circle r="4" fill="${d}"/>`][k];
 const rays=l>=6?`<circle r="15" fill="none" stroke="${c}" stroke-opacity=".5" stroke-dasharray="2 3"/>`:'';
 const crown2=(l>=21?`<circle r="19.5" fill="none" stroke="${c}" stroke-width="1" stroke-opacity=".8"/>`:'')+(l>=31?`<path d="M0 -21 l2 4 h-4z M0 21 l2 -4 h-4z M-21 0 l4 2 v-4z M21 0 l-4 2 v-4z" fill="#fff"/>`:'')+(l>=41?`<circle r="23" fill="none" stroke="#ffd166" stroke-width="1.2" stroke-dasharray="1 3"/>`:'');
 const crown=crown2+(l>=11?`<circle r="17" fill="none" stroke="#ffd166" stroke-width="1.5"/>`:'');
 return `<svg width="${sz}" height="${sz}" viewBox="-18 -18 36 36"><g transform="scale(${g})">${rays}${crown}${sh}</g></svg>`}

/* the rooms in the drawer. Later updates fill in the last four */
const ROOMS=[
 {k:'petri',n:tr('Petri Dish'),lock:tr('Sporulate once to unlock'),col:'#9ef0ff',on:()=>!!lab().on,
  ico:`<ellipse rx="13" ry="8" fill="#0d3b44" stroke="#9ef0ff" stroke-width="2"/><circle cx="-4" cy="-1" r="3" fill="#7cf2c4"/><circle cx="4" cy="1" r="2.4" fill="#ff9bd2"/><circle cx="1" cy="-4" r="1.8" fill="#ffd166"/>`},
 {k:'micro',n:tr('Microbiome'),lock:tr('Reach the Colony era to unlock'),col:'#ff9bd2',on:()=>!!lab().mic,
  ico:`<rect x="-12" y="-5" width="13" height="8" rx="4" fill="#ff9bd2"/><circle cx="7" cy="-4" r="5" fill="#7cf2c4"/><path d="M-6 9 q4 -5 8 0 t8 0" stroke="#ffd166" stroke-width="2.5" fill="none"/>`},
 ...L2.ROOMS2];
const rIco=(r,s=34)=>`<svg width="${s}" height="${s}" viewBox="-17 -17 34 34">${r.ico}</svg>`;

/* drawer */
let open='';let sel=-1;let rKey='';let pp:any=null;
function chips(){const l=lab();return `<span class="lchip">${CUL} <b data-v="cul">${fmt(l.cul)}</b></span>${l.mic?`<span class="lchip">${DNA} <b data-v="dna">${fmt(l.dna)}</b></span>`:''}${L2.chips2()}`}
function status(k){const l=lab();if(k=='petri'){const n=l.board.filter(x=>x).length;return `${Tr`${n}/${l.board.length} · ${fmt(L.cps())}/s · ${x2(L.labM())} income`}`}
 if(k=='micro'){const n=L.SYM.filter(s=>L.recruited(s.k)).length;return `${Tr`${n}/${L.SYM.length} symbionts`}`}return L2.status(k)}
function drawerHTML(){return `<div class="dpanel"><div class="dhead"><h2>${Tr`${H.ic('lab')} Lab`}</h2><button class="xbtn" data-l="close" aria-label="Close">${H.ic('x')}</button></div>
 <div class="dchips">${chips()}</div><p class="dsub">${Tr`Lab progress stays through every prestige.`}</p>
 <div class="rooms">${ROOMS.map((r,i)=>{const on=r.on();return `<button class="room ${on?'':'locked'}" data-room="${r.k}" ${on?'':'disabled'} style="--c:${r.col}"><span class="rn">${i+1}</span><span class="ric">${rIco(r)}</span><span class="rt"><b>${r.n}</b><small id="rs_${r.k}">${on?status(r.k):r.lock}</small></span><i class="rdot" id="rd_${r.k}"></i></button>`}).join('')}</div></div>`}
export function openDrawer(){const d=$('drawer');d.innerHTML=drawerHTML();d.classList.add('on');requestAnimationFrame(()=>d.classList.add('in'))}
export function closeDrawer(){const d=$('drawer');d.classList.remove('in');setTimeout(()=>d.classList.remove('on'),220)}

/* rooms */
let loopOn=false,startLoop=()=>{};
export function openRoom(k){open=k;startLoop();sel=-1;rKey='';closeDrawer();$('room').classList.add('on');$('room').scrollTop=0;renderRoom()}
function closeRoom(back=true){open='';$('room').classList.remove('on');if(back)openDrawer()}
const amLbl=()=>C.S.lab.amOff==1?tr('Auto merge off'):tr('Auto merge on');
function petriHTML(){const l=lab();return `<div class="pstat"><div>${CUL}<b id="p_cps"></b><span>/s</span></div><div><span class="pbest" id="p_best"></span><span id="p_bestt">${Tr`Best strain`}</span></div></div>
 <button class="codexbtn" data-l="codex">${Tr`${H.ic('star','#ffd166')} Strain codex`} <b id="p_codex"></b><span>${Tr`Culture +2% per strain found`}</span></button>
 <div class="pdrip"><div><div class="bar"><i id="p_bar"></i></div><span id="p_drip"></span></div><button class="stirbtn" id="p_stir" data-l="stir" aria-label="Speed up">${H.ic('bolt','#03302a')}<b>${Tr`Speed up`}</b><small id="p_stirs"></small></button></div>
 <div class="sortrow"><button class="sortbtn" data-l="mall" aria-label="Merge all pairs">${H.ic('auto','#9ef0ff')}<b>${Tr`Merge all`}</b></button><button class="sortbtn" data-l="sort" aria-label="Sort strains, highest first">${H.ic('up','#9ef0ff')}<b>${Tr`Sort`}</b></button>${L.auto.all?`<button class="sortbtn" data-l="amt" id="p_amt" aria-label="Switch auto merge on or off">${H.ic('auto','#9ef0ff')}<b>${amLbl()}</b></button>`:''}</div>
 <div class="pgrid" id="pgrid"></div>
 <div class="dups"><h3>${Tr`${H.ic('up','#9ef0ff')} Dish upgrades`} <small>${Tr`paid with ${CUL} Culture`}</small></h3>${L.DUP.map(u=>`<div class="item"><div><h3>${u.n} <span class="lv" id="ul_${u.k}"></span></h3><p id="ud_${u.k}"></p></div><button class="buy" id="ub_${u.k}" data-dup="${u.k}"></button></div>`).join('')}</div>
 <p class="phint">${Tr`Tap Speed up (or an empty spot) to stir: the next strain comes sooner. Drag a strain onto a matching one to merge, or tap both. Bigger strains make more Culture, and each merge gives ${DNA} DNA. Your best strain ever boosts all era income. Mold blocks a spot: tap it to scrub it for a reward.`}</p>`}
function gridHTML(){shown=lab().board.map(()=>-1);return lab().board.map((_,i)=>`<button class="slot" data-slot="${i}"><span class="st"></span></button>`).join('')}
let shown:number[]=[],mergedAt=-1;
/* update only the slots that changed, so strains keep wobbling smoothly */
function updGrid(){const B=lab().board,g=$('pgrid');if(!g)return;g.classList.toggle('big',B.length>12);if(g.children.length!==B.length){g.innerHTML=gridHTML()}
 for(let i=0;i<B.length;i++){const el=g.children[i] as HTMLElement,v=B[i];el.classList.toggle('sel',i==sel);
  const gd=L.isGold(i),mo=lab().mold?.[i]||0,key=v*2+(gd?1:0)+mo*1000;if(shown[i]===key)continue;const wasK=shown[i],was=wasK<0?-1:(wasK%1000)>>1;shown[i]=key;el.classList.toggle('empty',!v&&!mo);el.classList.toggle('mold',!!mo);el.classList.toggle('gold',gd&&!!v);
  el.querySelector('.st')!.innerHTML=v?strainSVG(v)+`<em>${v}</em>`:mo?MOLD+`<em class="mo">${'●'.repeat(mo)}</em>`:'';
  if(was<0||!v)continue;
  if(i==mergedAt||(was>0&&v>was)){F.play(el,'merged');const b=el.getBoundingClientRect();F.ring(b.left+b.width/2,b.top+b.height/2,`hsl(${hue(v)} 80% 68%)`,b.width*1.6);F.sparks(b.left+b.width/2,b.top+b.height/2,`hsl(${hue(v)} 80% 68%)`,10,50)}
  else if(!was){F.play(el,'drip');AU.sfx('drip');if(gd)F.sparksAt(el,'#ffd166',14,50)}}
 mergedAt=-1}
function microHTML(){return `<p class="phint" style="margin-top:0">${Tr`Symbionts live in your eras and boost the main game. Recruit with ${DNA} DNA, grow with ${CUL} Culture.`}</p><h3 class="sub">${Tr`${H.ic('star','#ffd166')} Pairs`} <small>${Tr`both Lv 10`}</small></h3><div class="pairs">${L.PAIRS.map(p=>`<div class="pair" id="pr_${p.k}"><span>${symIco(p.a)}${symIco(p.b)}</span><b>${p.n}</b><small>${p.d}</small><i id="pr_${p.k}p"></i></div>`).join('')}</div>`+L.SYM.map(s=>`<div class="item"><div class="ic">${symIco(s.k)}</div><div><h3>${s.n} <span class="lv" id="sl_${s.k}"></span></h3><span class="symt">${H.ic(s.ic,'#ff9bd2')} ${s.t}</span><p id="sd_${s.k}"></p></div><button class="buy" id="sb_${s.k}" data-sym="${s.k}"></button></div>`).join('')}
const SYMI:any={gut:'<path d="M-12 4 q4 -12 8 0 t8 0 t8 0" stroke="#ffb86b" stroke-width="4" fill="none" stroke-linecap="round"/>',
 film:'<rect x="-13" y="-8" width="26" height="16" rx="5" fill="#7cf2c4" opacity=".7"/><circle cx="-5" r="3" fill="#0d3b44"/><circle cx="5" cy="2" r="2.5" fill="#0d3b44"/>',
 tard:'<ellipse rx="12" ry="7" fill="#e8d6c0"/><path d="M-8 6 v4 M-3 7 v4 M3 7 v4 M8 6 v4" stroke="#e8d6c0" stroke-width="2.5"/><circle cx="9" cy="-2" r="1.5" fill="#333"/>',
 plas:'<circle r="11" fill="none" stroke="#c88bff" stroke-width="3"/><circle r="5" fill="none" stroke="#ff9bd2" stroke-width="2.5"/>',
 mito:'<ellipse rx="13" ry="8" fill="#ff7a59"/><path d="M-9 0 q3 -5 6 0 t6 0 t6 0" stroke="#ffd166" stroke-width="2" fill="none"/>',
 rot:'<path d="M-6 10 Q-10 0 -4 -6 Q0 -12 4 -6 Q10 0 6 10Z" fill="#9ef0ff" opacity=".8"/><path d="M-4 -7 l-3 -5 M4 -7 l3 -5" stroke="#9ef0ff" stroke-width="2"/><circle cy="0" r="2.5" fill="#0d3b44"/>',
 dia:'<path d="M0 -13 L11 0 L0 13 L-11 0Z" fill="none" stroke="#7fb6ff" stroke-width="2.5"/><path d="M0 -13 V13 M-11 0 H11" stroke="#7fb6ff" stroke-opacity=".6" stroke-width="1.5"/>',
 slime:'<path d="M-12 8 Q-14 -6 -4 -6 Q-2 -12 4 -8 Q14 -8 12 4 Q13 10 4 9 Q-4 12 -12 8Z" fill="#ffd166"/><circle cx="-4" cy="0" r="2" fill="#a07a10"/><circle cx="4" cy="2" r="2" fill="#a07a10"/>'};
const symIco=k=>`<svg width="34" height="34" viewBox="-17 -17 34 34">${SYMI[k]}</svg>`;
function renderRoom(){const r=ROOMS.find(x=>x.k==open);if(!r)return;let fixScroll:null|(()=>void)=null;
 const key=open+(open=='micro'?L.SYM.map(s=>L.recruited(s.k)).join():'');
 if(key!==rKey){rKey=key;const html=`<div class="rhead"><button class="back" data-l="back" aria-label="Back to the Lab">${H.ic('x')}</button><span class="ric">${rIco(r,30)}</span><h2>${r.n}</h2>${H.vLabBtn?.()||''}</div><div class="dchips">${chips()}</div><div class="rbody r_${open}">${open=='petri'?petriHTML():open=='micro'?microHTML():L2.html(open)}</div>`;fixScroll=F.scrollAnchor($('room'));$('room').innerHTML=html;gKey=''}
 updRoom();if(fixScroll)fixScroll()}
let gKey='';
function chipUpd(l){L2.chipUpd2();document.querySelectorAll('[data-v="cul"]').forEach(e=>e.textContent=fmt(l.cul));document.querySelectorAll('[data-v="dna"]').forEach(e=>e.textContent=fmt(l.dna))}
function updRoom(){const l=lab();chipUpd(l);
 if(open=='petri'){updGrid();
  $('p_cps').textContent='+'+fmt(L.cps())+'/s';
  $('p_best').innerHTML=l.best?`${strainSVG(l.best,30)} <b>${L.strainName(l.best)}</b> <i>Lv ${l.best}</i>`:'';
  /* the same Lab total as the drawer and the income breakdown (best strain x Mitochondria x Metabolism pair x Gas giant), then the strain's own part */
  {const h=`${Tr`Lab: all income`} <b>${x2(L.labM())}</b> ${Tr`· strain ${x2(L.bestM())}`}`;const e=$('p_bestt');if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
  $('p_codex').textContent=`${L.codexN()}/${L.STRAIN.length}`;
  const f=L.full();$('p_drip').innerHTML=f?`<b style="color:#ff7a59">${Tr`Dish full · ${L.pairs()?(L.upLv('pip')?'the pipette is merging':'merge'):'no pairs yet'}`}</b>`:`${Tr`${H.ic('clock')} New strain in ${tm(L.dripLeft())}`}`;
  $('p_bar').classList.toggle('full',f);$('p_stir').disabled=f;$('p_stirs').textContent=`-${(1+.5*L.upLv('stir'))*C.PACE.k}s`;
  for(const u of L.DUP){const b=$('ub_'+u.k);if(!b)continue;const lv=L.upLv(u.k),max=lv>=u.max;$('ul_'+u.k).textContent=lv?'Lv '+lv:'';$('ud_'+u.k).textContent=lv||u.k=='stir'?u.d(lv):tr('Level 1: ')+u.d(1);
   if(max){b.textContent=tr('Max');b.disabled=true;fill(b,1,1)}else{const c=L.upCost(u);b.innerHTML=`${fmt(c)}<small>${CUL}</small>`;b.disabled=l.cul<c;fill(b,c,l.cul)}}}
 if(open!='petri'&&open!='micro')L2.upd(open);
 if(open=='micro')for(const p of L.PAIRS){const on=L.pairOn(p.k);$('pr_'+p.k)?.classList.toggle('on',on);const e=$('pr_'+p.k+'p');if(e)e.textContent=on?tr('Active'):`${Math.min(p.need,L.symLv(p.a))}/${p.need} · ${Math.min(p.need,L.symLv(p.b))}/${p.need}`}
 if(open=='micro')for(const s of L.SYM){const b=$('sb_'+s.k);if(!b)continue;const rec=L.recruited(s.k),lv=L.symLv(s.k),max=lv>=s.max;
  $('sl_'+s.k).textContent=rec&&lv?'Lv '+lv:'';
  $('sd_'+s.k).textContent=!rec?s.d(1):s.d(lv)+(max?' · max':'');
  if(!rec){b.innerHTML=`${Tr`Recruit`}<small>${fmt(s.rec)} ${DNA}</small>`;b.disabled=l.dna<s.rec;fill(b,s.rec,l.dna)}
  else if(max){b.textContent=tr('Max');b.disabled=true;fill(b,1,1)}
  else{const c=L.symCost(s);b.innerHTML=`${fmt(c)}<small>${CUL}</small>`;b.disabled=l.cul<c;fill(b,c,l.cul)}}}
function updDrawer(){if(!$('drawer').classList.contains('on'))return;const l=lab();chipUpd(l);
 for(const r of ROOMS){if(!r.on())continue;const e=$('rs_'+r.k);if(e){const h=status(r.k);if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}const d=$('rd_'+r.k);if(d)d.classList.toggle('on',r.k=='petri'?L.dishNeedsYou():r.k=='micro'?L.SYM.some(s=>!L.recruited(s.k)&&l.dna>=s.rec):X.alert2(r.k))}}

function codexHTML(){const n=L.codexN();return `<h2>${Tr`Strain codex`}</h2><p>${Tr`${n}/${L.STRAIN.length} found · Culture ${x2(1+L.LAB.codexP*n)}`}</p><div class="codex">${L.STRAIN.map((nm,k)=>k<n?`<div>${strainSVG(k+1,40)}<b>${nm}</b><small>Lv ${k+1} · ${fmt(L.strainCps(k+1))}/s</small></div>`:`<div class="unk"><span>?</span><b>???</b><small>Lv ${k+1}</small></div>`).join('')}</div>
 <p class="odds">${Tr`Golden strains (1 in 100) make x3 Culture. Merge one with a plain strain to cash in 5 minutes of Culture at once.`}</p><button class="btn" data-a="close">${Tr`Back to the dish`}</button>`}
/* the tab on the right edge of the stage */
function tabTick(){const t=$('labTab');const on=!!lab().on;t.style.display=on?'flex':'none';t.classList.toggle('alert',on&&(L.labAlert()||L2.ROOMS2.some(r=>X.alert2(r.k))))}

/* first-time popups when a room unlocks */
function unlockTick(){const l=lab(),s=S();if(H.modalOn()||open||$('drawer').classList.contains('on'))return;
 if(l.on&&!(l.seen&1)){l.seen|=1;H.save();H.msg(`<h2>${Tr`New: the Lab`}</h2><p>${Tr`Your spores landed in a Petri dish. Microbe strains drip in over time. Merge two of a kind into a stronger one.`}</p>
  <div class="explain"><div><b>${CUL}</b><span><strong>${Tr`Culture.`}</strong> ${Tr`Every strain makes Culture, even while you are away.`}</span></div><div><b>${H.ic('bolt')}</b><span><strong>${Tr`Bonus.`}</strong> ${Tr`Your best strain ever boosts the income of every era.`}</span></div><div><b>${H.ic('shield')}</b><span><strong>${Tr`Permanent.`}</strong> ${Tr`The Lab stays through every prestige.`}</span></div></div>
  <button class="btn" data-a="lab_petri">${Tr`Open Petri Dish`}</button>`);return}
 for(const r of L2.ROOMS2)if(r.on()&&!(l.seen&L2.BIT[r.k])&&l.seen&1){l.seen|=L2.BIT[r.k];H.save();H.msg(L2.introHTML(r.k));return}
 if(l.mic&&!(l.seen&2)&&l.seen&1){l.seen|=2;H.save();H.msg(`<h2>${Tr`New: Microbiome`}</h2><p>${Tr`Your colony brought friends. Recruit symbionts with DNA from merges and grow them with Culture. Each one powers part of your evolution: cheaper parts, golden cells, offline time, mutations, income and auto-taps.`}</p><button class="btn" data-a="lab_micro">${Tr`Open Microbiome`}</button>`)}}

export function init(h){H=h;L2.init(h);
 const tab=document.createElement('button');tab.id='labTab';tab.setAttribute('aria-label','Open the Lab');
 tab.innerHTML=`<svg width="22" height="22" viewBox="-12 -12 24 24" fill="none" stroke="#9ef0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M-3 -9 H3 M-2 -9 V-2 L-7 8 H7 L2 -2 V-9"/><path d="M-5 4 H5" stroke="#7cf2c4"/></svg><i></i>`;
 $('stage').appendChild(tab);tab.addEventListener('pointerdown',e=>e.stopPropagation());tab.addEventListener('click',openDrawer);
 for(const id of ['drawer','room']){const d=document.createElement('div');d.id=id;document.body.appendChild(d)}
 $('drawer').addEventListener('click',e=>{const t:any=e.target;if(t.id=='drawer'||t.closest('[data-l="close"]')){closeDrawer();return}const r=t.closest('[data-room]');if(r&&!r.disabled)openRoom(r.dataset.room)});
 $('room').addEventListener('click',e=>{const t:any=e.target;if(t.closest('[data-l="back"]')){closeRoom();return}
  if(t.closest('[data-l="vlab"]')){H.vLab?.(()=>{rKey='';renderRoom()});return}
  if(open!='petri'&&open!='micro'&&L2.click(t,()=>{rKey='';renderRoom()}))return;
  if(t.closest('[data-l="codex"]')){H.msg(codexHTML());return}
  if(t.closest('[data-l="stir"]')){doStir(-1);return}
  if(t.closest('[data-l="mall"]')){const n=L.mergeAll();sel=-1;strainPop();if(n){AU.sfx('gold');H.toast?.(`<div><b>${Tr`${n} merge${n>1?'s':''}`}</b></div>`);H.save()}else AU.sfx('nope');updRoom();return}
  if(t.closest('[data-l="amt"]')){const l=C.S.lab;l.amOff=l.amOff==1?0:1;AU.sfx('card');H.save();const b=document.getElementById('p_amt');if(b)b.querySelector('b')!.textContent=amLbl();return}
  if(t.closest('[data-l="sort"]')){L.sortDish();sel=-1;strainPop();AU.sfx('merge');H.save();updRoom();return}
  const du=t.closest('[data-dup]');if(du&&!du.disabled){if(L.buyUp(du.dataset.dup)){AU.sfx('buy');H.save();H.renderShop();const card=du.closest('.item');F.play(card,'flash');F.sparksAt(du,'#9ef0ff',10);updRoom()}return}
  const sy=t.closest('[data-sym]');if(sy&&!sy.disabled){const k=sy.dataset.sym,rec=L.recruited(k);if(rec?L.levelSym(k):L.recruit(k)){AU.sfx(rec?'buy':'card');H.save();H.renderShop();renderRoom();const card=$('sb_'+k)?.closest('.item');F.play(card,'flash');F.sparksAt($('sb_'+k),rec?'#9ef0ff':'#ff9bd2',rec?8:16)}}});
 /* Petri Dish: tap one strain then another, or drag one onto another */
 let drag:any=null;
 function doStir(i){const s=L.stir();const el=(i<0?$('p_stir'):document.querySelector(`#pgrid [data-slot="${i}"]`)) as any;if(!el)return;const b=el.getBoundingClientRect();if(!s){F.play(el,'nope');AU.sfx('nope');return}AU.sfx('stir');F.ring(b.left+b.width/2,b.top+b.height/2,'#9ef0ff',b.width*1.2);const p=document.createElement('div');p.className='mpop stir';p.textContent=`-${s}s`;el.appendChild(p);setTimeout(()=>p.remove(),800)}
 function doScrub(i){const r=L.scrub(i);const el=document.querySelector(`#pgrid [data-slot="${i}"]`) as any;if(!r||!el)return;F.play(el,r.left?'nope':'merged');AU.sfx(r.left?'dig':'gold');if(!r.left){F.sparksAt(el,'#9be37c',18,60);const p=document.createElement('div');p.className='mpop jp';p.innerHTML=`+${fmt(r.c!)} ${CUL} +${r.d} ${DNA}`;el.appendChild(p);setTimeout(()=>p.remove(),1400);H.save()}sel=-1}
 const slotAt=(x,y)=>(document.elementFromPoint(x,y) as any)?.closest?.('#pgrid [data-slot]');
 function doMerge(a,b){const B=lab().board,was=B[b];const r=L.merge(a,b);if(r){AU.sfx(was?(L.lastJackpot>0?'gold':'merge'):'drip');if(was){mergedAt=b;pp=[b,r];if(L.lastJackpot>0)jp=[b,L.lastJackpot];if(L.lastMile>0)setTimeout(()=>H.toast?.(`${strainSVG(r,30)}<div><b>${Tr`New best: ${L.strainName(r)}!`}</b><span>+${L.lastMile} ${DNA}</span></div>`),300)}H.save()}return r}
 let jp:any=null;
 function tapSlot(i){const B=lab().board;if(L.moldAt(i)){doScrub(i);return}if(sel<0&&!B[i]){doStir(i);return}if(sel<0){if(B[i])sel=i}else if(sel==i)sel=-1;else if(!doMerge(sel,i))sel=B[i]?i:-1;else sel=-1;strainPop()}
 /* tap a strain: a small sheet to raise it a level with Culture or an ad (merge still works with a second tap or a drag) */
 function strainPop(){let p=$('spop');if(!p){p=document.createElement('div');p.id='spop';p.className='spop';document.body.appendChild(p);
   p.addEventListener('click',async(e:any)=>{const b=e.target.closest('[data-sp]');if(!b)return;const i=sel,k=b.dataset.sp;if(k=='x'){sel=-1;strainPop();updRoom();return}if(i<0)return;
    if(k=='cul'){if(L.upStrain(i)){AU.sfx('merge');F.sparksAt(b,'#9ef0ff',14,70);H.save()}else AU.sfx('nope')}
    if(k=='ad'&&H.ad&&L.canUp(i)){const ok=await H.ad();if(ok&&L.upStrain(i,true)){AU.sfx('gold');H.save()}}
    strainPop();updRoom()})}
  const i=sel,B=lab().board,on=open=='petri'&&i>=0&&B[i]>0;p.classList.toggle('on',on);if(!on)return;
  const v=B[i],can=L.canUp(i),c=L.strCost(i),ok=lab().cul>=c;
  const key=v+'|'+can+'|'+ok+'|'+Math.floor(c);if(p.dataset.k==key)return;p.dataset.k=key;
  p.innerHTML=`<button class="xbtn" data-sp="x" aria-label="Close">${H.ic('x')}</button><div class="sph">${strainSVG(v,46)}<div><b>${L.strainName(v)}</b><span>Lv ${v} · +${fmt(L.strainCps(v)*L.culM())}/s ${CUL}</span></div></div>
  ${can?`<div class="spb"><button class="btn sm" data-sp="cul" ${ok?'':'disabled'}>${H.ic('up')} Lv ${v+1} · ${fmt(c)} ${CUL}</button><button class="btn sm gold" data-sp="ad">${Tr`${H.ic('play')} Free`}</button></div>`:`<div class="sph"><span>${Tr`${H.ic('lock')} Max Lv ${L.upCap()} · merge to go higher`}</span></div>`}`}
 setInterval(()=>{if(open=='petri'||$('spop')?.classList.contains('on'))strainPop()},400)
 $('room').addEventListener('pointerdown',(e:PointerEvent)=>{const sl=(e.target as any).closest('#pgrid [data-slot]');if(!sl)return;const i=+sl.dataset.slot;
  drag={i,x:e.clientX,y:e.clientY,on:false,v:lab().board[i],el:sl,g:null,over:null}});
 addEventListener('pointermove',(e:PointerEvent)=>{if(!drag)return;
  if(!drag.on){if(!drag.v||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true;sel=-1;drag.el.classList.add('lift');
   const g=document.createElement('div');g.className='dragghost';g.innerHTML=strainSVG(drag.v,64);document.body.appendChild(g);drag.g=g}
  drag.g.style.transform=`translate(${e.clientX-32}px,${e.clientY-32}px)`;
  const t=slotAt(e.clientX,e.clientY);if(drag.over&&drag.over!==t)drag.over.classList.remove('over','bad');drag.over=t&&t!==drag.el?t:null;
  if(drag.over){const tv=lab().board[+drag.over.dataset.slot];drag.over.classList.add(!tv||tv==drag.v?'over':'bad')}});
 addEventListener('pointerup',(e:PointerEvent)=>{if(!drag)return;const d=drag;drag=null;
  if(!d.on){const t=slotAt(e.clientX,e.clientY);if(t&&+t.dataset.slot==d.i)tapSlot(d.i)}
  else{d.g.remove();d.el.classList.remove('lift');if(d.over)d.over.classList.remove('over','bad');const t=slotAt(e.clientX,e.clientY);
   if(t&&+t.dataset.slot!=d.i&&lab().board[d.i]==d.v)doMerge(d.i,+t.dataset.slot)}
  updRoom();if(pp){popSlot(pp[0],pp[1]);pp=null}if(jp){jackpot(jp[0],jp[1]);jp=null}});
 addEventListener('pointercancel',()=>{if(!drag)return;drag.g?.remove();drag.el.classList.remove('lift');drag.over?.classList.remove('over','bad');drag=null});
 /* smooth drip bar: the game ticks 10 times a second, so draw in between */
 /* the loop only runs while a Lab room is open; openRoom starts it again */
 let lastDt=-1,t0=0;const frame=()=>{if(!open){loopOn=false;return}requestAnimationFrame(frame);if(open!='petri'&&open!='micro'){L2.frame(open,performance.now());return}if(open!='petri')return;const bar=$('p_bar');if(!bar)return;const l=lab();const now=performance.now();
  if(l.dt!==lastDt){lastDt=l.dt;t0=now}const v=L.full()?L.LAB.drip:Math.min(L.LAB.drip,l.dt+(now-t0)/1000*L.dripRate());bar.style.width=(v/L.LAB.drip*100).toFixed(2)+'%'};startLoop=()=>{if(!loopOn){loopOn=true;requestAnimationFrame(frame)}};startLoop();
 /* swipe left from the right edge of the stage opens the drawer */
 let sx=-1,sy0=0;const st=$('stage');
 st.addEventListener('touchstart',(e:TouchEvent)=>{const b=st.getBoundingClientRect(),x=e.touches[0].clientX;sx=lab().on&&x>b.right-32?x:-1;sy0=e.touches[0].clientY},{passive:true});
 st.addEventListener('touchmove',(e:TouchEvent)=>{if(sx<0)return;const dx=e.touches[0].clientX-sx;if(dx<-40&&Math.abs(e.touches[0].clientY-sy0)<60){sx=-1;openDrawer()}},{passive:true});
 setInterval(()=>{L2.tick2(open);tabTick();if(open)updRoom();else updDrawer();unlockTick()},250)}
function jackpot(i,v){const el=document.querySelector(`[data-slot="${i}"]`) as any;if(!el)return;F.sparksAt(el,'#ffd166',26,110);const p=document.createElement('div');p.className='mpop jp';p.innerHTML=`${Tr`Golden! +${fmt(v)} ${CUL}`}`;el.appendChild(p);setTimeout(()=>p.remove(),1400)}
function popSlot(i,lv){const el=document.querySelector(`[data-slot="${i}"]`) as any;if(!el)return;const p=document.createElement('div');p.className='mpop';p.innerHTML=`+${lv-1} ${DNA}`;el.appendChild(p);setTimeout(()=>p.remove(),800)}
export const isOpen=()=>!!open||$('drawer')?.classList.contains('on');
export const lmul=()=>L.labM();
