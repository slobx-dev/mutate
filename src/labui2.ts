// Lab rooms 3 to 6: Genome, Amber Dig, Mutagen Chamber, Panspermia. Rules live in lab2.ts.
import {t as tr,T as Tr} from './i18n';
import * as C from './core';
import * as X from './lab2';
import * as ST from './stats';
import * as F from './fx';
import * as AU from './audio';
import {DNA as DNAI,CUL as CULI} from './labui';
const {fmt}=C;
const lab=()=>C.S.lab;
let H:any;
const $=(id:string):any=>document.getElementById(id);
const tm=s=>s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:s>=60?`${Math.floor(s/60)}m ${Math.floor(s%60)}s`:`${Math.ceil(s)}s`;
const fill=(b,c,have)=>b.style.setProperty('--f',Math.min(100,have/c*100).toFixed(1)+'%');
const svg=(inner,s=34,vb=34)=>`<svg width="${s}" height="${s}" viewBox="${-vb/2} ${-vb/2} ${vb} ${vb}">${inner}</svg>`;

/* currency icons */
export const AMB=`<svg class="i" viewBox="-12 -12 24 24"><path d="M0 -10 L8 -3 L5 9 H-5 L-8 -3Z" fill="#ffb84d" stroke="#a8641a" stroke-width="1.5"/><path d="M-3 -3 L0 -6 L3 -3" stroke="#fff8" stroke-width="1.5" fill="none"/></svg>`;
export const MGN=`<svg class="i" viewBox="-12 -12 24 24"><path d="M-4 -10 H4 M-3 -10 V-3 L-8 8 H8 L3 -3 V-10" fill="none" stroke="#9be37c" stroke-width="2" stroke-linejoin="round"/><path d="M-6 4 H6 L8 8 H-8Z" fill="#9be37c"/></svg>`;
export const PICK=`<svg class="i" viewBox="-12 -12 24 24" fill="none" stroke="#e8d6c0" stroke-width="2.4" stroke-linecap="round"><path d="M-8 -6 Q0 -12 8 -6"/><path d="M0 -9 L0 10"/></svg>`;

/* gene icons: a helix in the gene's colour */
const GCOL:any={grip:'#ff9bd2',luck:'#ffd166',sleep:'#7fb6ff',spark:'#ff7a59',memo:'#c88bff',cult:'#9ef0ff',drip:'#7cf2c4',echo:'#ffb86b',time:'#7fd8ff'};
const helix=c=>`<path d="M-6 -12 C6 -6 -6 6 6 12 M6 -12 C-6 -6 6 6 -6 12" stroke="${c}" stroke-width="2.5" fill="none"/><path d="M-3 -6 h6 M-3 6 h6 M-5 0 h10" stroke="${c}" stroke-opacity=".6" stroke-width="2"/>`;
/* fossil specimens */
const SPI:any={
 trilo:'<ellipse rx="9" ry="12" fill="#c9b28a"/><path d="M-9 -4 H9 M-9 1 H9 M-8 6 H8" stroke="#7a6440" stroke-width="1.6"/><path d="M0 -12 V12" stroke="#7a6440" stroke-width="1.6"/>',
 ammo:'<circle r="11" fill="#d8b98a"/><path d="M0 0 m0 -2 a2 2 0 1 1 -2 2 a4 4 0 1 1 4 4 a6 6 0 1 1 -6 -6 a8 8 0 1 1 8 8" stroke="#7a5a30" stroke-width="1.6" fill="none"/>',
 fly:'<path d="M0 -10 V10" stroke="#6b3a10" stroke-width="2.5"/><ellipse cx="-6" cy="-3" rx="6" ry="3" fill="#ffd166" opacity=".8"/><ellipse cx="6" cy="-3" rx="6" ry="3" fill="#ffd166" opacity=".8"/><ellipse cx="-5" cy="3" rx="5" ry="2.5" fill="#ffd166" opacity=".6"/><ellipse cx="5" cy="3" rx="5" ry="2.5" fill="#ffd166" opacity=".6"/>',
 saber:'<path d="M-9 -8 Q6 -10 9 -2 Q6 -4 0 -3 Q-2 8 -6 11 Q-6 2 -9 -8Z" fill="#efe6d4" stroke="#8a7a60" stroke-width="1.5"/>',
 mammoth:'<path d="M-10 4 Q-12 -10 2 -9 Q11 -8 10 2 Q6 0 4 4 Q2 12 -6 9" fill="none" stroke="#efe6d4" stroke-width="3.5" stroke-linecap="round"/>',
 dodo:'<ellipse cx="-1" cy="3" rx="8" ry="7" fill="#b9a9a0"/><circle cx="5" cy="-6" r="4" fill="#b9a9a0"/><path d="M8 -6 Q13 -5 11 -1 L8 -3Z" fill="#ffd166"/><circle cx="5" cy="-7" r="1" fill="#222"/>'};
const BOLTI=`<svg viewBox="-10 -10 20 20" width="16" height="16"><path d="M2 -9 L-5 1 H0 L-2 9 L5 -1 H0Z" fill="currentColor"/></svg>`;
const EGG='<ellipse rx="7" ry="9" fill="#efe6d4" stroke="#8a7a60" stroke-width="1.2"/><path d="M-4 -2 l2 2 l2 -2 l2 2" stroke="#8a7a60" fill="none"/>';
const GEODE='<circle r="9" fill="#5a3a1a"/><path d="M0 -7 L5 -2 L3 6 H-3 L-5 -2Z" fill="#ffd166"/><path d="M-6 -6 L-3 -2 M6 -6 L3 -2" stroke="#ffb84d"/>';
const TNT='<rect x="-7" y="-4" width="14" height="12" rx="2" fill="#ff5a3a"/><path d="M0 -4 Q2 -9 6 -10" stroke="#e8d6c0" stroke-width="1.5" fill="none"/><circle cx="6" cy="-10" r="2" fill="#ffd166"/>';
const BONE='<path d="M-7 -4 a3 3 0 1 1 3 -3 L4 3 a3 3 0 1 1 3 3 a3 3 0 1 1 -3 3 L-4 -1 a3 3 0 1 1 -3 -3Z" fill="#efe6d4" stroke="#8a7a60" stroke-width="1"/>';
const GEM='<path d="M0 -8 L7 -2 L4 8 H-4 L-7 -2Z" fill="#ffb84d" stroke="#a8641a" stroke-width="1.2"/><path d="M-3 -2 L0 -5 L3 -2" stroke="#fff9" stroke-width="1.2" fill="none"/>';
const BUG='<path d="M0 -10 L9 -2 L6 10 H-6 L-9 -2Z" fill="#ffb84d" opacity=".9" stroke="#a8641a" stroke-width="1.2"/><ellipse cy="1" rx="2" ry="4" fill="#4a2a08"/><path d="M-2 -1 L-6 -4 M2 -1 L6 -4 M-2 3 L-6 5 M2 3 L6 5" stroke="#4a2a08" stroke-width="1"/>';
/* serums and planets */
const SCOL:any={cat:'#ff9bd2',glow:'#ffd166',over:'#7fd8ff',stab:'#9ef0ff',yield:'#9be37c',coil:'#7fb6ff'};
const flask=c=>`<path d="M-4 -12 H4 M-3 -12 V-4 L-9 9 H9 L3 -4 V-12" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M-7 4 H7 L9 9 H-9Z" fill="${c}"/>`;
const planet=(c,k)=>`<circle r="10" fill="${c}"/><circle cx="-3" cy="-3" r="3" fill="#fff5"/>${k=='giant'||k=='ring'?`<ellipse rx="15" ry="4" fill="none" stroke="${c}" stroke-width="2" opacity=".8"/>`:''}${k=='twin'?`<circle cx="11" cy="-10" r="4" fill="#ff9b4d"/>`:''}${k=='nebula'?`<circle r="14" fill="none" stroke="${c}" stroke-dasharray="2 3" opacity=".7"/>`:''}`;

export const ROOMS2=[
 {k:'genome',n:tr('Genome'),lock:tr('Reach the Creature era to unlock'),col:'#c88bff',on:()=>!!lab().gen.on,ico:helix('#c88bff')},
 {k:'amber',n:tr('Amber Dig'),lock:tr('Reach the Species era to unlock'),col:'#ffb84d',on:()=>!!lab().amb.on,
  ico:`<path d="M0 -12 L10 -3 L6 11 H-6 L-10 -3Z" fill="#ffb84d" opacity=".8"/><path d="M-3 0 q3 -4 6 0 q-3 4 -6 0" fill="#6b3a10"/>`},
 {k:'mutagen',n:tr('Mutagen Chamber'),lock:tr('Reach the Industry era to unlock'),col:'#9be37c',on:()=>!!lab().mut.on,
  ico:`<rect x="-8" y="-11" width="16" height="22" rx="4" fill="none" stroke="#9be37c" stroke-width="2.5"/><path d="M-8 2 H8 V7 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4Z" fill="#9be37c"/>`},
 {k:'pansp',n:tr('Panspermia'),lock:tr('Reach the Space era to unlock'),col:'#b9a6ff',on:()=>!!lab().pan.on,
  ico:`<circle cx="-4" cy="4" r="6" fill="#b9a6ff"/><path d="M1 -1 L11 -11" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 3"/><circle cx="11" cy="-11" r="2" fill="#ffd166"/>`}];

export const COD=`<svg class="i" viewBox="-12 -12 24 24"><path d="M-6 -10 C6 -5 -6 5 6 10 M6 -10 C-6 -5 6 5 -6 10" stroke="#c88bff" stroke-width="2.4" fill="none"/><circle r="3" fill="#ffd166"/></svg>`;
export function chips2(){const l=lab();return `${l.gen.on?`<span class="lchip">${COD} <b data-v="cod">${fmt(l.gen.cod||0)}</b></span>`:''}${l.amb.on?`<span class="lchip">${AMB} <b data-v="amb">${fmt(l.amb.amber)}</b></span>`:''}${l.mut.on?`<span class="lchip">${MGN} <b data-v="mg">${fmt(l.mut.mg)}</b></span>`:''}`}
export function chipUpd2(){const l=lab();const set=(k,v)=>document.querySelectorAll(`[data-v="${k}"]`).forEach(e=>e.textContent=fmt(v));set('cod',l.gen.cod||0);set('amb',l.amb.amber);set('mg',l.mut.mg)}
export function status(k){const l=lab();
 if(k=='genome')return `${Tr`${l.gen.gt>0?tr('Glowing! · '):''}+${fmt(X.codPs())} ${COD}/s · ${X.SEQ.filter((_,i)=>X.sqLv(i)).length}/${X.SEQ.length} sequencers`}`;
 if(k=='amber')return `${Tr`Layer ${l.amb.layer||1} · ${fmt(X.dps())} dmg/s`}`;
 if(k=='mutagen')return `${Tr`+${fmt(X.vatPs())} ${MGN}/s · ${X.VATS.filter(v=>X.vatLv(v.k)).length}/${X.VATS.length} vats`}`;
 if(k=='pansp')return `${Tr`${X.cometOn()?tr('Comet! · '):''}${X.podsOut()}/${X.bays()} pods flying · ${X.PLANETS.filter(p=>X.plLv(p.k)).length}/${X.PLANETS.length} planets`}`;return ''}

/* buy amount for the producer rooms: x1, x10 or Max */
let bm:any=1;const BM=[1,10,'max'];
const bmBtn=()=>`<div class="bmrow"><span>${Tr`Buy`}</span>${BM.map(b=>`<button class="bmb ${bm===b?'on':''}" data-bm="${b}">${b=='max'?tr('Max'):'x'+b}</button>`).join('')}</div>`;
const qty=(max:number)=>bm=='max'?Math.max(1,max):bm;

/* ---------- room bodies ---------- */
const itemRow=(id,ico,n)=>`<div class="item"><div class="ic">${ico}</div><div><h3>${n} <span class="lv" id="${id}l"></span></h3><p id="${id}d"></p></div><button class="buy" id="${id}b"></button></div>`;
const SQC=['#9ef0ff','#7cf2c4','#9be37c','#ffd166','#ffb86b','#ff9bd2','#c88bff','#7fb6ff','#ffffff'];
const rockCol=l=>{const c=[['#8a6a4a','#6b4f35'],['#7a6a5a','#5a4a3a'],['#6a5a7a','#4a3a5a'],['#5a6a7a','#3a4a5a'],['#7a4a3a','#5a2a1a']];return c[Math.floor((l-1)/10)%c.length]};
const ROCK=(l)=>{const [a,b]=rockCol(l),g=X.geodeLayer(l);return `<svg viewBox="-60 -40 120 80" width="100%" height="100%"><path d="M-55 30 L-48 -18 L-25 -34 L8 -30 L40 -36 L56 -8 L52 32Z" fill="${a}" stroke="${b}" stroke-width="3"/><path d="M-48 -2 Q-10 -12 52 4 M-50 14 Q0 6 52 20" stroke="${b}" stroke-width="2.5" fill="none"/>${g?'<path d="M-10 -14 L0 -24 L10 -14 L6 0 H-6Z" fill="#ffd166" stroke="#ffb84d"/><path d="M14 4 L22 -4 L28 6 L22 12Z" fill="#ffb84d"/>':'<circle cx="-22" cy="-8" r="3" fill="#ffb84d"/><circle cx="20" cy="10" r="2.5" fill="#ffb84d"/>'}<g class="cracks"></g></svg>`};
export function html(k){
 if(k=='genome')return `<div class="pstat"><div>${COD}<b id="g_ps"></b><span>${COD}</span></div><div>${bmBtn()}</div></div>
  <div class="sqgrid" id="g_grid">${X.SEQ.map((q,i)=>`<button class="sq" data-sq="${i}" style="--c:${SQC[i]}"><span class="sqi">${svg(helix(SQC[i]),34)}</span><b>${q.n}</b><em id="sq${i}l"></em><small id="sq${i}p"></small><span class="sqc" id="sq${i}c"></span><i class="sqf" id="sq${i}f"></i></button>`).join('')}</div>
  <h3 class="sub">${Tr`${svg(helix('#c88bff'),20)} Gene boosts`} <small>${Tr`paid with ${COD}`}</small></h3><div class="gmast"><span id="g_mast"></span><div class="bar"><i id="g_mastb"></i></div></div>${X.GENES.map(g=>itemRow('g_'+g.k,svg(helix(GCOL[g.k])),g.n).replace('class="buy"',`class="buy" data-gene="${g.k}"`)).join('')}
  ${ascHTML('gen')}<p class="phint">${Tr`Sequencers make Codons by themselves, even while you are away. Tap one to level it up. Unlock new ones with ${'DNA'} from Petri merges. When one glows, tap it for a minute of Codons at once.`}</p>`;
 if(k=='amber')return `<div class="pstat"><div>${svg(DRI,22)}<b id="a_dps"></b><span>${Tr`drill damage`}</span></div><div>${bmBtn()}</div></div>
  <button class="rock" id="a_rock" data-rock="1"><span class="rlay" id="a_lay"></span><span class="rimg" id="a_img"></span><span class="rhp"><i id="a_hp"></i></span><span class="rhpt" id="a_hpt"></span><span class="rrw" id="a_rw"></span></button>
  <div class="fos" id="a_fos"></div>
  <h3 class="sub">${Tr`${svg(DRI,20)} Drills`} <small>${Tr`paid with ${AMB}`}</small></h3>${X.DRILLS.map((d,i)=>itemRow('d_'+d.k,svg(drillIco(i)),d.n).replace('class="buy"',`class="buy" data-drill="${d.k}"`)).join('')}
  <h3 class="sub">${Tr`${svg(BONE,20,20)} Fossils`} <small>${Tr`3 bones each`}</small></h3><div class="specs">${X.SPEC.map(s=>`<button class="spec" id="s_${s.k}" data-fos="${s.k}">${svg(SPI[s.k],38)}<b>${s.n} <i id="s_${s.k}l"></i></b><small id="s_${s.k}d"></small></button>`).join('')}</div>
  ${ascHTML('amb')}<p class="phint">Drills break rock layers by themselves, even while you are away. Tap the rock to hit it too. Every layer pays Amber and a bone; every 10th layer is a geode worth 5x. Three bones complete a fossil and boost your eras forever. Tap a fossil to dig for it next. Every 25 layers, all drills hit 25% harder.</p>`;
 if(k=='mutagen')return `<div class="pstat"><div>${MGN}<b id="m_ps"></b><span>${MGN}</span></div><div>${bmBtn()}</div></div>
  <div class="vats">${X.VATS.map((v,i)=>`<div class="item vat" id="v_${v.k}"><button class="vflask" data-stir="${v.k}" aria-label="Stir">${svg(`<path d="M-6 -14 H6 M-5 -14 V-5 L-13 12 H13 L5 -5 V-14" fill="none" stroke="${VCOL[i]}" stroke-width="2.4" stroke-linejoin="round"/>`,44)}<i class="vliq" id="v_${v.k}q" style="--c:${VCOL[i]}"></i></button><div><h3>${v.n} <span class="lv" id="v_${v.k}l"></span></h3><p id="v_${v.k}d"></p><div class="bar"><i id="v_${v.k}bar"></i></div></div><button class="buy" id="v_${v.k}b" data-vat="${v.k}"></button></div>`).join('')}</div>
  <h3 class="sub">${Tr`${MGN} Serums`} <small>${Tr`paid with ${MGN}`}</small></h3>${X.SERUM.map(s=>itemRow('m_'+s.k,svg(flask(SCOL[s.k])),s.n).replace('class="buy"',`class="buy" data-ser="${s.k}"`)).join('')}
  ${ascHTML('mut')}<p class="phint">Each vat brews a batch on its timer, even while you are away. Level up for bigger batches; at level 10, 25, 50... it brews twice as fast. Tap a flask to stir it. 1 batch in 10 comes out triple.</p>`;
 if(k=='pansp')return `<button class="btn comet" id="p2_comet" data-p3="comet" style="display:none">${svg('<circle cx="6" cy="-6" r="5" fill="#ffd166"/><path d="M2 -2 L-12 12 M4 0 L-8 12 M0 -4 L-12 8" stroke="#b9a6ff" stroke-width="2" stroke-linecap="round"/>',26)} <b>${Tr`Catch the comet!`}</b> <span id="p2_ct"></span></button><div class="pods" id="p2_pods"></div>
  <div class="atools"><button class="btn ghost sm" id="p2_bay" data-p3="bay"></button><button class="btn ghost sm" id="p2_auto" data-p3="auto"></button></div>
  <h3 class="sub">${Tr`${svg(planet('#b9a6ff',''),20)} Planets`} <small>${Tr`a pod costs ${'<span data-v="podc"></span>'} Culture`}</small></h3>${X.PLANETS.map(p=>itemRow('pl_'+p.k,svg(planet(p.col,p.k)),p.n).replace('class="buy"',`class="buy" data-pl="${p.k}"`)).join('')}
  <p class="phint">${Tr`Launch a seed pod with Culture. Every landed pod grows that planet's boost, even while you are away. Catch passing comets for free pods. The Auto-launcher keeps your bays busy.`}</p>`;
 return ''}
const VCOL=['#9be37c','#7fd8ff','#ffd166','#ff9bd2','#c88bff'];
const DRI='<path d="M-10 -6 Q0 -13 10 -6" stroke="#e8d6c0" stroke-width="3" fill="none"/><path d="M0 -9 V11" stroke="#a0713a" stroke-width="3"/>';
const drillIco=i=>[DRI,'<path d="M-8 8 L6 -6" stroke="#a0713a" stroke-width="3"/><path d="M4 -10 L10 -4 L6 0 L0 -6Z" fill="#e8d6c0"/>','<rect x="-5" y="-12" width="10" height="14" rx="2" fill="#ffb84d"/><path d="M0 2 V12" stroke="#e8d6c0" stroke-width="3"/>','<circle r="9" fill="none" stroke="#9ef0ff" stroke-width="3"/><path d="M0 -9 V9 M-9 0 H9" stroke="#9ef0ff" stroke-width="2"/>','<path d="M-12 0 H12" stroke="#ff5a3a" stroke-width="3"/><circle cx="-12" r="4" fill="#ff9b8a"/>','<circle r="10" fill="#5a4a6a"/><path d="M0 -10 L3 0 L0 10 L-3 0Z M-10 0 L0 3 L10 0 L0 -3Z" fill="#e0e6ff"/>'][i];

/* ---------- updates ---------- */
const buyBtn=(b,c,have,unit,max=false)=>{if(max){b.textContent=tr('Max');b.disabled=true;fill(b,1,1);return}b.innerHTML=`${fmt(c)}<small>${unit}</small>`;b.disabled=have<c;fill(b,c,have)};
/* Lab ascension (Big Bang 8): a Star block at the bottom of the three producer rooms */
const AR:any={genome:'gen',amber:'amb',mutagen:'mut'};
const ascHTML=(r:string)=>X.labAscOpen()?`<div class="lasc" id="asc_${r}"></div>`:'';
function ascUpd(k:string){const r=AR[k];const el=$('asc_'+r);if(!r||!el)return;const st=X.stars(r),need=X.ascNeed(r),lv=Math.min(X.roomLv(r),need),ok=X.canAscend(r),au=X.ascAutoOn(r);
 const key=[st,lv,need,ok,au].join();if(el.dataset.k==key)return;el.dataset.k=key;
 el.innerHTML=`<h3 class="sub">${svg(STAR,20)} ${tr('Room ascension')} <small>${st?Tr`${st} Stars, +${Math.round(st*X.LASC.per*100)}% to this room`:tr('No Stars yet')}</small></h3>
 <div class="bar"><i style="width:${Math.round(lv/need*100)}%"></i></div><p class="odds">${Tr`Levels ${lv}/${need}. Ascending sets this room's levels back to 1 and empties its currency. In return the room makes ${Math.round(X.LASC.per*100)}% more and all its boosts are ${Math.round(X.LASC.per*100)}% stronger, for good.`}</p>
 <div class="atools"><button class="btn sm ${ok?'gold':'ghost'}" data-lasc="${r}" ${ok?'':'disabled'}>${tr('Ascend for a Star')}</button>${st?`<button class="btn sm ${au?'':'ghost'}" data-lauto="${r}">${au?tr('Auto-buy on'):tr('Auto-buy off')}</button>`:''}</div>`}
const STAR='<path d="M0 -11 L3.2 -3.5 L11 -3.4 L4.8 1.6 L7 9.5 L0 5 L-7 9.5 L-4.8 1.6 L-11 -3.4 L-3.2 -3.5Z" fill="#ffd166"/>';
export function upd(k){const l=lab();ascUpd(k);
 document.querySelectorAll('[data-bm]').forEach((e:any)=>e.classList.toggle('on',String(bm)==e.dataset.bm));
 if(k=='genome'){const G=l.gen;$('g_ps').textContent='+'+fmt(X.codPs())+'/s';
  X.SEQ.forEach((q,i)=>{const lv=X.sqLv(i),el=$('sq'+i+'l').parentElement;const prevOn=i==0||X.sqLv(i-1)>0;el.classList.toggle('locked',!lv);el.classList.toggle('glow',G.glow===i&&G.gt>0);el.classList.toggle('hidden',!lv&&!prevOn);
   if(!lv){$('sq'+i+'l').textContent='';$('sq'+i+'p').textContent=prevOn?tr('Unlock'):'';$('sq'+i+'c').innerHTML=prevOn?`${fmt(q.dna)} ${DNAI}`:'';el.classList.toggle('can',prevOn&&l.dna>=q.dna);$('sq'+i+'f').style.width=prevOn?Math.min(100,l.dna/Math.max(1,q.dna)*100)+'%':'0';return}
   const n=qty(X.sqMax(i)),c=X.sqCost(i,n);$('sq'+i+'l').textContent='Lv '+lv;$('sq'+i+'p').textContent='+'+fmt(X.sqProd(i))+'/s';$('sq'+i+'c').innerHTML=`${n>1?'x'+n+' ':''}${fmt(c)}`;el.classList.toggle('can',(G.cod||0)>=c);$('sq'+i+'f').style.width=Math.min(100,(G.cod||0)/c*100)+'%'});
  {const n=X.geneSum(),m=X.geneMast(),r=n%X.MAST;$('g_mast').innerHTML=`${Tr`Gene mastery: Codons`} <b>x${+m.toFixed(2)}</b> ${Tr`· ${r}/${X.MAST} gene levels to the next +25%`}`;$('g_mastb').style.width=(r/X.MAST*100)+'%'}
  for(const g of X.GENES){const b=$('g_'+g.k+'b');if(!b)continue;const lv=X.genLv(g.k),max=lv>=g.max;$('g_'+g.k+'l').textContent=lv?'Lv '+lv:'';$('g_'+g.k+'d').textContent=lv?g.d(lv)+(max?' · max':''):tr('Level 1: ')+g.d(1);buyBtn(b,X.geneCost(g),G.cod||0,tr('Codons'),max)}}
 if(k=='amber'){const A=l.amb,lay=A.layer||1;$('a_dps').textContent=fmt(X.dps())+'/s'+(X.depthM()>1?` ${Tr`· depth x${X.depthM()}`}`:'');
  if($('a_img').dataset.l!=String(lay)){$('a_img').dataset.l=String(lay);$('a_img').innerHTML=ROCK(lay)}
  $('a_lay').innerHTML=`${Tr`${X.geodeLayer(lay)?tr('Geode · '):''}Layer ${lay}`}`;$('a_hp').style.width=(A.hp/A.hpMax*100).toFixed(1)+'%';$('a_hpt').textContent=`${fmt(A.hp)} / ${fmt(A.hpMax)}`;$('a_rw').innerHTML=`${Tr`+${fmt(X.layerReward(lay))} ${AMB} · tap ${fmt(X.tapDmg())}`}`;
  {const sp=X.SPEC.find(s=>s.k==A.sp)||X.SPEC[0];const key=sp.k+A.bones;const f=$('a_fos');if(f.dataset.k!==key){f.dataset.k=key;f.innerHTML=`${svg(SPI[sp.k],30)}<b>${sp.n}</b><span>${[0,1,2].map(j=>`<i class="${j<(A.bones||0)?'on':''}">${svg(BONE,18,20)}</i>`).join('')}</span>`}}
  X.DRILLS.forEach((d,i)=>{const b=$('d_'+d.k+'b');if(!b)return;const lv=X.drLv(d.k),op=X.drOpen(i);b.closest('.item').classList.toggle('locked',!op);$('d_'+d.k+'l').textContent=lv?'Lv '+lv:'';$('d_'+d.k+'d').textContent=op?`${Tr`${fmt(lv?X.drDps(d):d.dps/C.PACE.k)} dmg/s${lv?` ${Tr`· next x2 at ${X.nextStep(lv)}`}`:''}`}`:tr('Buy the drill above first');
   const n=qty(X.drMax(d));if(!op){b.innerHTML=tr('Locked');b.disabled=true;fill(b,1,0)}else{buyBtn(b,X.drCost(d,n),A.amber,n>1?`${Tr`x${n} Amber`}`:tr('Amber'))}});
  for(const s of X.SPEC){const lv=X.specLv(s.k);$('s_'+s.k).classList.toggle('none',!lv);$('s_'+s.k).classList.toggle('pick',A.pick==s.k&&lv<s.max);$('s_'+s.k).classList.toggle('maxed',lv>=s.max);$('s_'+s.k+'l').textContent=lv?'Lv '+lv:'';$('s_'+s.k+'d').textContent=lv?s.d(lv):s.d(1)}}
 if(k=='mutagen'){const M=l.mut;$('m_ps').textContent='+'+fmt(X.vatPs())+'/s';
  X.VATS.forEach((v,i)=>{const b=$('v_'+v.k+'b');if(!b)return;const lv=X.vatLv(v.k),op=X.vatOpen(i);$('v_'+v.k).classList.toggle('locked',!op);$('v_'+v.k+'l').textContent=lv?'Lv '+lv:'';
   $('v_'+v.k+'d').textContent=lv?`${Tr`+${fmt(X.vatYield(v))} every ${tm(X.vatTime(v))} · next x2 speed at ${X.nextStep(lv)}`}`:op?`${Tr`Brews +${fmt(X.vatYield(v,1))} every ${tm(X.vatTime(v,1))}`}`:tr('Open the vat above first');
   const p=lv?X.vatProg(v):0;$('v_'+v.k+'bar').style.width=(p*100).toFixed(1)+'%';$('v_'+v.k+'q').style.height=(p*70).toFixed(0)+'%';
   const n=qty(X.vatMax(v));if(!op){b.innerHTML=tr('Locked');b.disabled=true;fill(b,1,0)}else buyBtn(b,X.vatCost(v,n),M.mg,lv?(n>1?`x${n} ${MGN}`:`${MGN}`):tr('Open'))});
  for(const s of X.SERUM){const b=$('m_'+s.k+'b');if(!b)continue;const lv=X.serLv(s.k),max=lv>=s.max;$('m_'+s.k+'l').textContent=lv?'Lv '+lv:'';$('m_'+s.k+'d').textContent=lv?s.d(lv):tr('Level 1: ')+s.d(1);buyBtn(b,X.serCost(s),M.mg,tr('Mutagen'),max)}}
 if(k=='pansp'){const P=l.pan,c=X.podCost(),full=P.pods.filter(p=>!p.c).length>=X.bays();document.querySelectorAll('[data-v="podc"]').forEach(e=>e.textContent=fmt(c));
  {const cb=$('p2_comet');cb.style.display=X.cometOn()?'flex':'none';$('p2_ct').textContent=X.cometOn()?Math.ceil(P.comet)+'s':'';const bb=$('p2_bay'),nb=P.bays||0;if(nb>=X.BAYMAX)bb.style.display='none';else{const bc=X.bayCost();bb.innerHTML=`${Tr`+1 pod bay · ${fmt(bc)}`}`;bb.disabled=l.cul<bc}
   const ab=$('p2_auto');if(P.auto){ab.innerHTML=`${Tr`Auto-launch: ${P.autoOn?'on':'off'}`}`;ab.disabled=false;ab.classList.toggle('ghost',!P.autoOn)}else{ab.innerHTML=`${Tr`Auto-launcher · ${fmt(X.autoCost())}`}`;ab.disabled=l.cul<X.autoCost()}}
  $('p2_pods').innerHTML=[...Array(Math.max(X.bays(),P.pods.length))].map((_,j)=>{const p=P.pods[j];if(!p)return `<div class="pod empty">${svg('<path d="M0 -10 Q7 0 0 10 Q-7 0 0 -10Z" fill="none" stroke="#b9a6ff" stroke-dasharray="2 2"/>',26)}<span>${Tr`Pod bay free`}</span></div>`;const pl=X.PLANETS.find(x=>x.k==p.k)!;
   return `<div class="pod">${svg(planet(pl.col,pl.k),26)}<div><b>${pl.n} <i>+${p.s}</i></b><div class="bar"><i style="width:${(100-p.t/p.T*100).toFixed(1)}%"></i></div></div><span>${tm(p.t)}</span></div>`}).join('');
  for(const p of X.PLANETS){const b=$('pl_'+p.k+'b');if(!b)continue;const lv=X.plLv(p.k),max=lv>=p.max;$('pl_'+p.k+'l').textContent=lv?'Lv '+lv:'';$('pl_'+p.k+'d').textContent=(lv?p.d(lv):tr('Seed it: ')+p.d(1))+` ${Tr`· ${tm(p.t*C.PACE.k)} flight`}`;
   if(max){b.textContent=tr('Max');b.disabled=true;fill(b,1,1)}else if(full){b.innerHTML=`${Tr`Bays full`}<small>${fmt(c)}</small>`;b.disabled=true;fill(b,1,0)}else{b.innerHTML=`${Tr`Launch`}<small>${fmt(c)} ${CULI}</small>`;b.disabled=l.cul<c;fill(b,c,l.cul)}}}}

export function frame(k,now){}

/* ---------- taps ---------- */
function pop(el,html,cls=''){if(!el)return;const p=document.createElement('div');p.className='mpop '+cls;p.innerHTML=html;el.appendChild(p);setTimeout(()=>p.remove(),900)}
export function click(t:any,re:()=>void):boolean{const l=lab();
 const la=t.closest('[data-lasc]');if(la){if(la.disabled)return true;if(!la.dataset.sure){la.dataset.sure='1';la.classList.add('armed');la.textContent=tr('Tap again: levels back to 1');return true}
  if(X.ascendRoom(la.dataset.lasc)){AU.sfx('prestige');F.sparksAt(la,'#ffd166',24,80);H.save();ST.ev('lab_ascend',{room:la.dataset.lasc,stars:X.stars(la.dataset.lasc)});re()}return true}
 const lu=t.closest('[data-lauto]');if(lu){X.ascAutoToggle(lu.dataset.lauto);AU.sfx('buy');H.save();const e=$('asc_'+lu.dataset.lauto);if(e)e.dataset.k='';return true}
 const bb=t.closest('[data-bm]');if(bb){const v=bb.dataset.bm;bm=v=='max'?'max':+v;AU.sfx('buy');return true}
 const sq=t.closest('[data-sq]');if(sq){const i=+sq.dataset.sq;
  if(l.gen.glow===i&&l.gen.gt>0){const v=X.tapGlow(i);AU.sfx('gold');F.sparksAt(sq,'#ffd166',30,100);pop(sq,`+${fmt(v)} ${COD}`,'jp');H.save();upd('genome');return true}
  if(!X.sqLv(i)){if(X.unlockSeq(i)){AU.sfx('card');F.sparksAt(sq,SQC[i],24,80);F.play(sq,'merged');H.save()}else{F.play(sq,'nope');AU.sfx('nope')}upd('genome');return true}
  const n=qty(X.sqMax(i));if(X.levelSeq(i,n)){AU.sfx('buy');F.play(sq,'flash');F.sparksAt(sq,SQC[i],10,40);H.save()}else{F.play(sq,'nope');AU.sfx('nope')}upd('genome');return true}
 const ge=t.closest('[data-gene]');if(ge){if(!ge.disabled&&X.buyGene(ge.dataset.gene)){AU.sfx('buy');H.save();F.sparksAt(ge,'#c88bff',12);F.play(ge.closest('.item'),'flash')}upd('genome');return true}
 const fo=t.closest('[data-fos]');if(fo){if(X.pickFossil(fo.dataset.fos)){AU.sfx('card');H.save()}else{AU.sfx('nope')}$('a_fos').dataset.k='';upd('amber');return true}
 if(t.closest('[data-rock]')){const r=X.tapRock();const el=$('a_rock');if(r){AU.sfx(r.n?'fossil':'dig');F.play(el,'hit');pop(el,'-'+fmt(r.d));}H.save();upd('amber');return true}
 const dr=t.closest('[data-drill]');if(dr){const d=X.DRILLS.find(x=>x.k==dr.dataset.drill)!;if(!dr.disabled&&X.buyDrill(d.k,qty(X.drMax(d)))){AU.sfx('buy');H.save();F.sparksAt(dr,'#ffb84d',10);F.play(dr.closest('.item'),'flash')}upd('amber');return true}
 const st=t.closest('[data-stir]');if(st){if(X.stirVat(st.dataset.stir)){AU.sfx('vent');F.play(st,'flash');F.sparksAt(st,'#9be37c',6,30)}upd('mutagen');return true}
 const vb=t.closest('[data-vat]');if(vb){const v=X.VATS.find(x=>x.k==vb.dataset.vat)!;const lv=X.vatLv(v.k);if(!vb.disabled&&X.buyVat(v.k,lv?qty(X.vatMax(v)):1)){AU.sfx(lv?'buy':'card');H.save();F.sparksAt(vb,'#9be37c',10);F.play(vb.closest('.vat'),'flash')}upd('mutagen');return true}
 const se=t.closest('[data-ser]');if(se){if(!se.disabled&&X.buySerum(se.dataset.ser)){AU.sfx('buy');H.save();F.sparksAt(se,'#9be37c',10)}upd('mutagen');return true}
 if(t.closest('[data-p3="comet"]')){const r=X.catchComet();if(r){AU.sfx('gold');H.save();F.sparksAt($('p2_comet'),'#ffd166',30,120);pop($('p2_pods'),`${Tr`Comet pod: ${X.PLANETS.find(p=>p.k==r.k)!.n}!`}`,'q2')}upd('pansp');return true}
 if(t.closest('[data-p3="bay"]')){if(X.buyBay()){AU.sfx('buy');H.save();F.sparksAt($('p2_bay'),'#b9a6ff',14)}upd('pansp');return true}
 if(t.closest('[data-p3="auto"]')){const P=l.pan;if(P.auto){P.autoOn=P.autoOn?0:1;AU.sfx('buy')}else if(X.buyAuto()){AU.sfx('card');F.sparksAt($('p2_auto'),'#b9a6ff',16)}H.save();upd('pansp');return true}
 const pl=t.closest('[data-pl]');if(pl){if(pl.disabled)return true;const r=X.launchPod(pl.dataset.pl);if(r){AU.sfx('launch');H.save();F.sparksAt(pl,'#b9a6ff',16,70);H.renderShop?.();upd('pansp')}return true}
 return false}

/* watcher: landings, broken layers, triple batches */
export function tick2(open){
 const ld=X.takeLanded();if(ld.length)AU.sfx('land');if(ld.length&&H&&!H.modalOn()){const names=ld.map(p=>X.PLANETS.find(x=>x.k==p.k)!.n);H.toast?.(`${svg(planet('#b9a6ff',''),28)}<div><b>${Tr`Pod landed`}</b><span>${names.join(', ')}</span></div>`)}
 const br=X.takeBroke();if(br.length&&open=='amber'){const el=$('a_rock');if(el){F.play(el,'merged');F.sparksAt(el,'#ffb84d',br.length>1?30:16,80);pop(el,`+${fmt(br.reduce((a,b)=>a+b.rw,0))} ${AMB}`,'jp')}AU.sfx('find')}
 const done=br.find(b=>b.done);if(done&&H&&!H.modalOn()){const sp=X.SPEC.find(s=>s.k==done.done)!;H.toast?.(`${svg(SPI[sp.k],30)}<div><b>${Tr`${sp.n} complete!`}</b><span>Lv ${X.specLv(sp.k)}: ${sp.d(X.specLv(sp.k))}</span></div>`)}
 const bt=X.takeBatches();if(open=='mutagen')for(const b of bt){const el=$('v_'+b.k);if(!el)continue;F.play(el.querySelector('.vflask'),'merged');pop(el.querySelector('.vflask'),`+${fmt(b.y)}${b.lucky?' x3!':''}`,b.lucky?'jp':'');if(b.lucky)F.sparksAt(el,'#ffd166',14,50)}}

/* first-time popups */
const INTRO:any={
 genome:[tr('Gene lab'),tr('Sequencers make Codons by themselves. Level them up, unlock new ones with DNA, and spend Codons on gene boosts that last forever.')],
 amber:[tr('Amber Dig'),tr('Your drills break rock layers by themselves. Every layer pays Amber and a fossil bone. Complete fossils for permanent boosts.')],
 mutagen:[tr('Mutagen Chamber'),tr('Vats brew Mutagen on a timer. Bigger vats, faster batches, and serums that make mutations faster and luckier.')],
 pansp:[tr('Panspermia'),tr('Launch seed pods full of Culture to far planets. Every planet you grow gives a different boost.')]};
export const BIT:any={genome:4,amber:8,mutagen:16,pansp:32};
export function introHTML(k){const r=ROOMS2.find(x=>x.k==k)!,t=INTRO[k];return `<h2>${Tr`New: ${t[0]}`}</h2><div class="bigico">${svg(r.ico,64)}</div><p>${t[1]}</p><button class="btn" data-a="lab_${k}">${Tr`Open ${t[0]}`}</button>`}
export function init(h){H=h}
