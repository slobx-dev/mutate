// Lab rooms 3 to 6: Genome, Amber Dig, Mutagen Chamber, Panspermia. Rules live in lab2.ts.
import * as C from './core';
import * as X from './lab2';
import * as F from './fx';
import * as AU from './audio';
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
const GCOL:any={grip:'#ff9bd2',luck:'#ffd166',sleep:'#7fb6ff',spark:'#ff7a59',memo:'#c88bff',cult:'#9ef0ff'};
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
 {k:'genome',n:'Genome',lock:'Reach the Creature era to unlock',col:'#c88bff',on:()=>!!lab().gen.on,ico:helix('#c88bff')},
 {k:'amber',n:'Amber Dig',lock:'Reach the Species era to unlock',col:'#ffb84d',on:()=>!!lab().amb.on,
  ico:`<path d="M0 -12 L10 -3 L6 11 H-6 L-10 -3Z" fill="#ffb84d" opacity=".8"/><path d="M-3 0 q3 -4 6 0 q-3 4 -6 0" fill="#6b3a10"/>`},
 {k:'mutagen',n:'Mutagen Chamber',lock:'Reach the Industry era to unlock',col:'#9be37c',on:()=>!!lab().mut.on,
  ico:`<rect x="-8" y="-11" width="16" height="22" rx="4" fill="none" stroke="#9be37c" stroke-width="2.5"/><path d="M-8 2 H8 V7 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4Z" fill="#9be37c"/>`},
 {k:'pansp',n:'Panspermia',lock:'Reach the Space era to unlock',col:'#b9a6ff',on:()=>!!lab().pan.on,
  ico:`<circle cx="-4" cy="4" r="6" fill="#b9a6ff"/><path d="M1 -1 L11 -11" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 3"/><circle cx="11" cy="-11" r="2" fill="#ffd166"/>`}];

export function chips2(){const l=lab();return `${l.amb.on?`<span class="lchip">${AMB} <b data-v="amb">${fmt(l.amb.amber)}</b></span>`:''}${l.mut.on?`<span class="lchip">${MGN} <b data-v="mg">${fmt(l.mut.mg)}</b></span>`:''}`}
export function chipUpd2(){const l=lab();document.querySelectorAll('[data-v="amb"]').forEach(e=>e.textContent=fmt(l.amb.amber));document.querySelectorAll('[data-v="mg"]').forEach(e=>e.textContent=fmt(l.mut.mg))}
export function status(k){const l=lab();
 if(k=='genome'){const G=l.gen;if(G.job){const g=X.GENES.find(x=>x.k==G.job)!;return `${g.n}: ${tm(Math.max(0,G.need-G.t))} left`}return `${X.GENES.reduce((a,g)=>a+X.genLv(g.k),0)} gene levels · idle`}
 if(k=='amber')return `${Math.floor(l.amb.picks)}/${X.pickMax()} picks · layer ${l.amb.layer}`;
 if(k=='mutagen')return `${fmt(l.mut.mgTot)} brewed · ${X.SERUM.reduce((a,s)=>a+X.serLv(s.k),0)} serum levels`;
 if(k=='pansp')return `${X.cometOn()?'Comet! · ':''}${X.podsOut()}/${X.bays()} pods flying · ${X.PLANETS.filter(p=>X.plLv(p.k)).length}/${X.PLANETS.length} planets`;return ''}

/* ---------- room bodies ---------- */
const itemRow=(id,ico,n)=>`<div class="item"><div class="ic">${ico}</div><div><h3>${n} <span class="lv" id="${id}l"></span></h3><p id="${id}d"></p></div><button class="buy" id="${id}b"></button></div>`;
export function html(k){
 if(k=='genome')return `<div class="seq" id="g_seq"><div class="seqtop"><b id="g_job"></b><span id="g_left"></span></div><div class="bar"><i id="g_bar"></i></div>
  <button class="track" id="g_track" data-g2="tap" aria-label="Sequence"><i class="win" id="g_win"></i><i class="pf" id="g_pf"></i><i class="cur" id="g_cur"></i><span id="g_hint"></span></button><div class="charges" id="g_ch"></div><div class="seqfoot"><span id="g_streak"></span></div></div>
  <div class="chromo">${svg('<path d="M-5 -11 Q0 -6 -5 0 Q0 6 -5 11 M5 -11 Q0 -6 5 0 Q0 6 5 11" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round"/>',22)}<b id="g_chn"></b><i class="bk"><b id="g_chb"></b></i><span id="g_cht"></span></div>
  <h3 class="sub">${svg(helix('#c88bff'),20)} Genes <small>paid with DNA</small></h3>${X.GENES.map(g=>itemRow('g_'+g.k,svg(helix(GCOL[g.k])),g.n).replace('class="buy"',`class="buy" data-gene="${g.k}"`)).join('')}
  <p class="phint">A gene sequences by itself over time. Each gene gets a few boost taps (the bolts). Tap the strip when the line is inside the lit window to skip ahead; hits in a row skip more. Hit the gold centre and the bolt comes back. Get every gene to the next 5 levels for a chromosome: +1 bolt and 10% faster genes.</p>`;
 if(k=='amber')return `<div class="pstat"><div>${PICK}<b id="a_picks"></b><span id="a_next"></span></div><div><span class="pbest" id="a_look"></span><span id="a_lay"></span></div></div>
  <div class="agrid" id="agrid"></div><div class="atools"><button class="btn ghost sm" id="a_new" data-a2="layer">New layer</button><button class="btn sm" id="a_tnt" data-a2="tnt"></button><button class="btn ghost sm" id="a_tntb" data-a2="tntbuy"></button></div>
  <h3 class="sub">${svg(BONE,20,20)} Fossils <small>find 3 bones in one layer</small></h3><div class="specs">${X.SPEC.map(s=>`<div class="spec" id="s_${s.k}">${svg(SPI[s.k],38)}<b>${s.n} <i id="s_${s.k}l"></i></b><small id="s_${s.k}d"></small></div>`).join('')}</div>
  <h3 class="sub">${PICK} Tools <small>paid with Amber</small></h3>${X.TOOLS.map(t=>itemRow('t_'+t.k,svg(t.k=='bag'?'<rect x="-9" y="-6" width="18" height="15" rx="4" fill="#a0713a"/><path d="M-5 -6 q5 -8 10 0" stroke="#a0713a" stroke-width="2.5" fill="none"/>':t.k=='pick'?'<path d="M-10 -6 Q0 -13 10 -6" stroke="#e8d6c0" stroke-width="3" fill="none"/><path d="M0 -9 V11" stroke="#a0713a" stroke-width="3"/>':t.k=='sonar'?'<circle r="3" fill="#9ef0ff"/><circle r="7" fill="none" stroke="#9ef0ff" stroke-width="1.5" opacity=".7"/><circle r="11" fill="none" stroke="#9ef0ff" stroke-width="1.5" opacity=".4"/>':'<rect x="-3" y="-2" width="6" height="13" rx="2" fill="#a0713a"/><path d="M-6 -12 h12 l-3 10 h-6Z" fill="#e8d6c0"/>'),t.n).replace('class="buy"',`class="buy" data-tool="${t.k}"`)).join('')}
  <p class="phint">Each tap uses a pick. Picks come back over time. A number shows how many finds touch that spot. Eggs give picks back, geodes are full of amber. Dynamite opens a 3x3 patch for free. Amber buys tools; finished fossils boost your eras forever.</p>`;
 if(k=='mutagen')return `<div class="mchamber"><div class="tube" id="m_tube"><i class="z z0"></i><i class="z z1"></i><i class="z z2"></i><i class="z z3"></i><i class="liq" id="m_liq"></i><i class="needle" id="m_ndl"></i></div>
  <div class="mside2"><div class="mzone" id="m_zone"></div><div class="mtank">${MGN}<b id="m_tank"></b><small id="m_bt"></small></div><div class="mstreak" id="m_cs"></div><button class="btn" id="m_vent" data-m2="vent">Vent</button><button class="btn ghost sm" data-m2="bottle">Bottle now</button></div></div>
  <h3 class="sub">${MGN} Serums <small>paid with Mutagen</small></h3>${X.SERUM.map(s=>itemRow('m_'+s.k,svg(flask(SCOL[s.k])),s.n).replace('class="buy"',`class="buy" data-ser="${s.k}"`)).join('')}
  <p class="phint">Pressure keeps rising: tap Vent to let some out. The hotter it runs, the faster Mutagen brews, but red may spill the tank. Every bottle without a spill makes the next one bigger. While you are away it simmers safely at half speed.</p>`;
 if(k=='pansp')return `<div class="aim"><div class="aimtop"><b>Aim</b><span id="p2_q"></span></div><div class="aimbar"><i class="win" id="p2_win"></i><i class="cur" id="p2_cur"></i></div></div>
  <button class="btn comet" id="p2_comet" data-p3="comet" style="display:none">${svg('<circle cx="6" cy="-6" r="5" fill="#ffd166"/><path d="M2 -2 L-12 12 M4 0 L-8 12 M0 -4 L-12 8" stroke="#b9a6ff" stroke-width="2" stroke-linecap="round"/>',26)} <b>Catch the comet!</b> <span id="p2_ct"></span></button><div class="pods" id="p2_pods"></div><button class="btn ghost sm baybtn" id="p2_bay" data-p3="bay"></button>
  <h3 class="sub">${svg(planet('#b9a6ff',''),20)} Planets <small>a pod costs ${'<span data-v="podc"></span>'} Culture</small></h3>${X.PLANETS.map(p=>itemRow('pl_'+p.k,svg(planet(p.col,p.k)),p.n).replace('class="buy"',`class="buy" data-pl="${p.k}"`)).join('')}
  <p class="phint">Launch a seed pod with Culture. Where the needle sits when you launch sets the flight: inside the window is Perfect (half the time, 2 seeds). Every landed pod grows that planet's boost, even while you are away. Catch passing comets for free pods.</p>`;
 return ''}

/* ---------- updates ---------- */
let aShown='',armed=false;
function gridAmber(){const A=lab().amb,g=$('agrid');if(!g)return;const key=A.layer+':'+A.rev.join('')+':'+A.hint.join(',');if(key==aShown)return;aShown=key;
 g.innerHTML=A.grid.map((v,i)=>{const r=A.rev[i];if(!r)return `<button class="atile ${A.hint.includes(i)?'hint':''}" data-dig="${i}"></button>`;
  const n=v?0:X.near(i);return `<button class="atile dug v${v}" data-dig="${i}" disabled>${v==1?svg(GEM,30,20):v==2?svg(BONE,32,20):v==3?svg(BUG,32,22):v==4?svg(EGG,30,22):v==5?svg(GEODE,34,22):n?`<em class="n${n}">${n}</em>`:''}</button>`}).join('')}
export function upd(k){const l=lab();
 if(k=='genome'){const G=l.gen,job=G.job&&X.GENES.find(x=>x.k==G.job);
  $('g_job').innerHTML=job?`${svg(helix(GCOL[job.k]),18)} Sequencing ${job.n} · Lv ${X.genLv(job.k)+1}`:'Pick a gene to sequence';
  $('g_left').textContent=job?tm(Math.max(0,G.need-G.t)):'';$('g_bar').style.width=job?(G.t/G.need*100).toFixed(1)+'%':'0%';
  const ch=X.charges(),cm=X.chargeMax(),out=job&&ch<=0;$('g_seq').classList.toggle('idle',!job);$('g_seq').classList.toggle('maxed',!!out);$('g_hint').textContent=out?'No bolts left':'';
  const chk=job?ch+'/'+cm:'';const ce=$('g_ch');if(ce.dataset.k!==chk){ce.dataset.k=chk;ce.innerHTML=job?[...Array(cm)].map((_,j)=>`<i class="${j<ch?'on':''}">${BOLTI}</i>`).join(''):''}
  $('g_streak').innerHTML=!job?'':out?'Finishing by itself':`${G.streak>1?`Streak x${G.streak} · `:''}Skipped ${tm(G.skip||0)}`;
  const w=$('g_win');w.style.left=((G.tg-X.GEN.zone/2)*100).toFixed(1)+'%';w.style.width=(X.GEN.zone*100)+'%';const pf=$('g_pf');pf.style.left=((G.tg-X.GEN.perfect)*100).toFixed(1)+'%';pf.style.width=(X.GEN.perfect*200)+'%';
  {const n=X.chromo(),nx=X.chromoNext(),lo=Math.min(...X.GENES.map(g=>X.genLv(g.k)));$('g_chn').textContent=`Chromosomes ${n}`;$('g_chb').style.width=((lo-(nx-5))/5*100).toFixed(0)+'%';$('g_cht').textContent=`all genes Lv ${nx}`}
  for(const g of X.GENES){const b=$('g_'+g.k+'b');if(!b)continue;const lv=X.genLv(g.k),max=lv>=g.max;$('g_'+g.k+'l').textContent=lv?'Lv '+lv:'';$('g_'+g.k+'d').textContent=lv?g.d(lv)+(max?' · max':''):'Level 1: '+g.d(1);
   if(max){b.textContent='Max';b.disabled=true;fill(b,1,1)}else if(G.job){b.innerHTML=G.job==g.k?'Working<small>…</small>':`Busy<small>${fmt(X.geneCost(g))} DNA</small>`;b.disabled=true;fill(b,1,0)}
   else{const c=X.geneCost(g);b.innerHTML=`${fmt(c)} DNA<small>${tm(X.geneTime(g))}</small>`;b.disabled=l.dna<c;fill(b,c,l.dna)}}}
 if(k=='amber'){const A=l.amb;gridAmber();$('a_picks').textContent=`${Math.floor(A.picks)}/${X.pickMax()}`;$('a_next').textContent=A.picks>=X.pickMax()?'Picks full':`next in ${tm(X.pickSec()-A.pt)}`;
  const sp=X.SPEC.find(s=>s.k==A.sp)!;$('a_look').innerHTML=`${svg(SPI[sp.k],28)} <b>${sp.n}</b> <i>${A.bones}/3</i>`;$('a_lay').textContent=X.layerDone()?'Found! Dig a new layer':`Layer ${A.layer} · bones found`;
  {const tb=$('a_tnt'),n=A.tnt||0;tb.innerHTML=`${svg(TNT,18,22)} ${n}`;tb.disabled=!n;tb.classList.toggle('armed',armed&&n>0);$('agrid').classList.toggle('armed',armed&&n>0);const bb=$('a_tntb'),c=X.tntCost();bb.innerHTML=`+${svg(TNT,16,22)} ${fmt(c)} ${AMB}`;bb.disabled=A.amber<c}
  const nb=$('a_new');nb.textContent=X.layerDone()?'Dig deeper':'New layer';nb.classList.toggle('ghost',!X.layerDone());
  for(const s of X.SPEC){const lv=X.specLv(s.k);$('s_'+s.k).classList.toggle('none',!lv);$('s_'+s.k+'l').textContent=lv?'Lv '+lv:'';$('s_'+s.k+'d').textContent=lv?s.d(lv):s.d(1)}
  for(const t of X.TOOLS){const b=$('t_'+t.k+'b');if(!b)continue;const lv=X.toolLv(t.k),max=lv>=t.max;$('t_'+t.k+'l').textContent=lv?'Lv '+lv:'';$('t_'+t.k+'d').textContent=lv?t.d(lv):'Level 1: '+t.d(1);
   if(max){b.textContent='Max';b.disabled=true;fill(b,1,1)}else{const c=X.toolCost(t);b.innerHTML=`${fmt(c)}<small>Amber</small>`;b.disabled=A.amber<c;fill(b,c,A.amber)}}}
 if(k=='mutagen'){const M=l.mut,z=X.zone(M.p);$('m_liq').style.height=Math.min(100,M.p).toFixed(1)+'%';$('m_ndl').style.bottom=Math.min(100,M.p).toFixed(1)+'%';
  $('m_zone').innerHTML=`<b class="zc${z}">${['Cold','Steady','Hot','Critical'][z]}</b> x${X.ZX[z]}`;$('m_tank').textContent=fmt(M.tank);$('m_bt').textContent=`bottles in ${Math.ceil(X.MUT.tank-(M.bt||0))}s`;
  $('m_tube').classList.toggle('crit',z==3);$('m_cs').textContent=(M.cs||0)?`Clean streak ${M.cs} · bottles x${X.streakX().toFixed(1)}`:'';
  for(const s of X.SERUM){const b=$('m_'+s.k+'b');if(!b)continue;const lv=X.serLv(s.k),max=lv>=s.max;$('m_'+s.k+'l').textContent=lv?'Lv '+lv:'';$('m_'+s.k+'d').textContent=lv?s.d(lv):'Level 1: '+s.d(1);
   if(max){b.textContent='Max';b.disabled=true;fill(b,1,1)}else{const c=X.serCost(s);b.innerHTML=`${fmt(c)}<small>Mutagen</small>`;b.disabled=M.mg<c;fill(b,c,M.mg)}}}
 if(k=='pansp'){const P=l.pan,c=X.podCost(),full=P.pods.filter(p=>!p.c).length>=X.bays();
  {const cb=$('p2_comet');cb.style.display=X.cometOn()?'flex':'none';$('p2_ct').textContent=X.cometOn()?Math.ceil(P.comet)+'s':'';const bb=$('p2_bay'),nb=P.bays||0;if(nb>=X.BAYMAX)bb.style.display='none';else{const bc=X.bayCost();bb.innerHTML=`+1 pod bay · ${fmt(bc)} Culture`;bb.disabled=l.cul<bc}}document.querySelectorAll('[data-v="podc"]').forEach(e=>e.textContent=fmt(c));
  const w=$('p2_win');w.style.left=((P.tg-X.PAN.good)*100).toFixed(1)+'%';w.style.width=(X.PAN.good*200)+'%';w.style.setProperty('--pf',(X.PAN.perfect/X.PAN.good*50).toFixed(1)+'%');
  $('p2_pods').innerHTML=[...Array(Math.max(X.bays(),P.pods.length))].map((_,j)=>{const p=P.pods[j];if(!p)return `<div class="pod empty">${svg('<path d="M0 -10 Q7 0 0 10 Q-7 0 0 -10Z" fill="none" stroke="#b9a6ff" stroke-dasharray="2 2"/>',26)}<span>Pod bay free</span></div>`;const pl=X.PLANETS.find(x=>x.k==p.k)!;
   return `<div class="pod">${svg(planet(pl.col,pl.k),26)}<div><b>${pl.n} <i>+${p.s}</i></b><div class="bar"><i style="width:${(100-p.t/p.T*100).toFixed(1)}%"></i></div></div><span>${tm(p.t)}</span></div>`}).join('');
  for(const p of X.PLANETS){const b=$('pl_'+p.k+'b');if(!b)continue;const lv=X.plLv(p.k),max=lv>=p.max;$('pl_'+p.k+'l').textContent=lv?'Lv '+lv:'';$('pl_'+p.k+'d').textContent=(lv?p.d(lv):'Seed it: '+p.d(1))+` · ${tm(p.t*C.PACE.k)} flight`;
   if(max){b.textContent='Max';b.disabled=true;fill(b,1,1)}else if(full){b.innerHTML=`Bays full<small>${fmt(c)}</small>`;b.disabled=true;fill(b,1,0)}else{b.innerHTML=`Launch<small>${fmt(c)} Culture</small>`;b.disabled=l.cul<c;fill(b,c,l.cul)}}}}

/* ---------- smooth moving parts (cursor, needle) ---------- */
const sm:any={g:[-1,0],p:[-1,0]};
const phase=(key,v,speed,now)=>{const s=sm[key];if(s[0]!==v){s[0]=v;s[1]=now}return v+(now-s[1])/1000*speed};
const tri=p=>{p=((p%2)+2)%2;return p<1?p:2-p};
export function frame(k,now){const l=lab();
 if(k=='genome'){const c=$('g_cur');if(!c)return;const ph=l.gen.job?phase('g',l.gen.ph,X.GEN.speed,now):l.gen.ph;c.style.left=(tri(ph)*100).toFixed(2)+'%';c._ph=ph}
 if(k=='pansp'){const c=$('p2_cur');if(!c)return;const ph=phase('p',l.pan.ph,X.PAN.swing,now);c.style.left=(tri(ph)*100).toFixed(2)+'%';c._ph=ph;const q=X.aimQ(tri(ph));const e=$('p2_q');const t=X.AIMQ[q].n;if(e.dataset.q!=t){e.dataset.q=t;e.textContent=t;e.className='q'+q}}}

/* ---------- taps ---------- */
function pop(el,html,cls=''){if(!el)return;const p=document.createElement('div');p.className='mpop '+cls;p.innerHTML=html;el.appendChild(p);setTimeout(()=>p.remove(),900)}
export function click(t:any,re:()=>void):boolean{const l=lab();
 if(t.closest('[data-g2="tap"]')){const tr=$('g_track'),c=$('g_cur');if(c&&c._ph!=null)l.gen.ph=((c._ph%2)+2)%2;const r=X.seqTap();if(!r)return true;
  if((r as any).empty){F.play(tr,'nope');AU.sfx('nope');pop(tr,'No bolts left');upd('genome');return true}AU.sfx(r.ok?(l.gen.job?'hit':'fossil'):'miss');if(r.ok){F.play(tr,'flash');const b=c.getBoundingClientRect();F.sparks(b.left,b.top+b.height/2,'#c88bff',10,40);pop(tr,`${(r as any).perfect?'Perfect! ':''}-${tm(r.s!)}${r.streak!>1?` x${r.streak}`:''}`,(r as any).perfect?'jp':'');if((r as any).perfect)F.sparksAt(tr,'#ffd166',16,60);if(!l.gen.job){F.sparksAt(tr,'#ffd166',24,90);re()}}
  else F.play(tr,'nope');H.save();upd('genome');return true}
 const ge=t.closest('[data-gene]');if(ge){if(!ge.disabled&&X.startGene(ge.dataset.gene)){AU.sfx('card');H.save();F.sparksAt(ge,'#c88bff',12);upd('genome')}return true}
 if(t.closest('[data-a2="tnt"]')){armed=!armed;upd('amber');return true}
 if(t.closest('[data-a2="tntbuy"]')){if(X.buyTnt()){AU.sfx('buy');H.save();F.sparksAt($('a_tntb'),'#ff7a59',10)}upd('amber');return true}
 const dg0=t.closest('[data-dig]');if(dg0&&armed&&(lab().amb.tnt||0)>0){armed=false;const out=X.blast(+dg0.dataset.dig)||[];AU.sfx('spill');H.save();aShown='';upd('amber');F.sparksAt($('agrid'),'#ff7a59',30,120);
  const am=out.reduce((a,r)=>a+r.am,0),done=out.find(r=>r.done);if(am)pop(dg0,`+${fmt(am)} ${AMB}`);
  if(done){const sp=X.SPEC.find(s=>s.k==done.sp)!;setTimeout(()=>H.msg(`<h2>${sp.n} complete!</h2><div class="bigico">${svg(SPI[sp.k],72)}</div><p>Level ${X.specLv(sp.k)}: ${sp.d(X.specLv(sp.k))}</p><button class="btn" data-a="close">Keep digging</button>`),350)}return true}
 const dg=t.closest('[data-dig]');if(dg){const i=+dg.dataset.dig;if(lab().amb.picks<1){F.play(dg,'nope');AU.sfx('nope');pop(dg,'No picks');return true}const r=X.dig(i);if(!r)return true;AU.sfx(r.done?'fossil':r.v?'find':'dig');H.save();aShown='';upd('amber');
  const el=document.querySelector(`[data-dig="${i}"]`) as any;if(el){F.play(el,'merged');if(r.v)F.sparksAt(el,r.v==2?'#efe6d4':'#ffb84d',r.v==3?24:10,r.v==3?80:40);if(r.am)pop(el,`+${fmt(r.am)} ${AMB}`);if(r.picks)pop(el,`+${r.picks} ${PICK}`)}
  if(r.done){const sp=X.SPEC.find(s=>s.k==r.sp)!;setTimeout(()=>H.msg(`<h2>${sp.n} complete!</h2><div class="bigico">${svg(SPI[sp.k],72)}</div><p>Level ${X.specLv(sp.k)}: ${sp.d(X.specLv(sp.k))}</p><button class="btn" data-a="close">Keep digging</button>`),350)}return true}
 if(t.closest('[data-a2="layer"]')){X.newLayer();aShown='';H.save();F.play($('agrid'),'flash');upd('amber');return true}
 const tl=t.closest('[data-tool]');if(tl){if(!tl.disabled&&X.buyTool(tl.dataset.tool)){AU.sfx('buy');H.save();F.sparksAt(tl,'#ffb84d',10);if(tl.dataset.tool=='sonar')aShown='';upd('amber')}return true}
 if(t.closest('[data-m2="vent"]')){X.vent();AU.sfx('vent');const b=$('m_vent');F.play(b,'flash');F.sparksAt($('m_liq'),'#9be37c',6,30);upd('mutagen');return true}
 if(t.closest('[data-m2="bottle"]')){const v=X.bottle();if(v){AU.sfx('bottle');pop($('m_tube'),`+${fmt(v)}`);H.save()}upd('mutagen');return true}
 const se=t.closest('[data-ser]');if(se){if(!se.disabled&&X.buySerum(se.dataset.ser)){AU.sfx('buy');H.save();F.sparksAt(se,'#9be37c',10);upd('mutagen')}return true}
 if(t.closest('[data-p3="comet"]')){const r=X.catchComet();if(r){AU.sfx('gold');H.save();F.sparksAt($('p2_comet'),'#ffd166',30,120);pop($('p2_pods'),`Comet pod: ${X.PLANETS.find(p=>p.k==r.k)!.n}!`,'q2')}upd('pansp');return true}
 if(t.closest('[data-p3="bay"]')){if(X.buyBay()){AU.sfx('buy');H.save();F.sparksAt($('p2_bay'),'#b9a6ff',14)}upd('pansp');return true}
 const pl=t.closest('[data-pl]');if(pl){if(pl.disabled)return true;const c=$('p2_cur');if(c&&c._ph!=null)l.pan.ph=((c._ph%2)+2)%2;const r=X.launchPod(pl.dataset.pl);if(r){AU.sfx('launch');H.save();F.sparksAt(pl,'#b9a6ff',16,70);pop($('p2_q').parentElement,`${X.AIMQ[r.q].n}! ${tm(r.t)}`,'q'+r.q);H.renderShop?.();upd('pansp')}return true}
 return false}

/* watcher: spills and landings */
let lastSpill=0;
export function tick2(open){X.LIVE.mut=open=='mutagen'&&!document.hidden;
 if(X.spilled&&X.spilled!=lastSpill){lastSpill=X.spilled;AU.sfx('spill');if(open=='mutagen'){const t=$('m_tube');F.play(t,'nope');pop(t,'Spilled!','bad')}}
 const ld=X.takeLanded();if(ld.length)AU.sfx('land');if(ld.length&&H&&!H.modalOn()){const names=ld.map(p=>X.PLANETS.find(x=>x.k==p.k)!.n);H.toast?.(`Pod landed on ${names.join(', ')}`)}}

/* first-time popups */
const INTRO:any={
 genome:['Genome','Spend DNA from merges to sequence genes. Each gene boosts one thing forever. Tap in rhythm to finish faster.'],
 amber:['Amber Dig','Dig with picks to find amber and fossil bones. Complete fossils for permanent boosts. Numbers show how many finds are nearby.'],
 mutagen:['Mutagen Chamber','Keep the pressure hot but not critical to brew Mutagen. Brew serums that make mutations faster and luckier.'],
 pansp:['Panspermia','Launch seed pods full of Culture to far planets. Every planet you grow gives a different boost.']};
export const BIT:any={genome:4,amber:8,mutagen:16,pansp:32};
export function introHTML(k){const r=ROOMS2.find(x=>x.k==k)!,t=INTRO[k];return `<h2>New: ${t[0]}</h2><div class="bigico">${svg(r.ico,64)}</div><p>${t[1]}</p><button class="btn" data-a="lab_${k}">Open ${t[0]}</button>`}
export function init(h){H=h}
