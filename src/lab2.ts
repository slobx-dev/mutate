// The Lab, rooms 3 to 6. Each one is its own small idle minigame that improves one specific thing.
// Genome: timing game (sequence genes with DNA). Amber Dig: dig grid with number hints (find fossil bones).
// Since v0.24 rooms 3 to 5 are idle producer rooms: Gene lab (sequencers), Excavation (drills vs rock layers), Vats (timed batches).
// Panspermia: launch seed pods to planets.
// No DOM here. Used by the app (labui.ts), core.ts (the boosts) and the pacing bot.
import {t as tr,T as Tr} from './i18n';
import {S,PACE,bbOpen} from './core';

const L=()=>S.lab;
const pct=v=>'+'+(+(v*100).toFixed(1))+'%';
export const LIVE={mut:false}; // the Mutagen gauge only needs you while its room is open
export const L2={off:0,no:''};
const maxEra=()=>Math.max(S.era,(S.ach&&S.ach.maxEra)||1);

/* ===== unlocks: by the furthest era you ever reached, so they stay open after any prestige ===== */
export function lab2Unlocks(){const l=L();let n=0;if(!l.on||L2.off)return 0;const m=maxEra();
 if(!L2.no.includes('gen')&&!l.gen.on&&m>=3){l.gen.on=1;n=3}
 if(!L2.no.includes('amb')&&!l.amb.on&&m>=4){l.amb.on=1;ambInit();n=4}
 if(!L2.no.includes('mut')&&!l.mut.on&&m>=7){l.mut.on=1;n=5}
 if(!L2.no.includes('pan')&&!l.pan.on&&m>=8){l.pan.on=1;n=6}
 return n}

/* shared: idle producers that level up like the era parts. x2 at level 10, 25, 50, 75, 100, then every 50 */
const mileN=l=>{let n=0;for(const x of [10,25,50,75,100])if(l>=x)n++;if(l>=150)n+=Math.floor((l-100)/50);return n};
export const nextStep=l=>{for(const x of [10,25,50,75,100])if(l<x)return x;return Math.floor(l/50)*50+50};

/* ================= Genome (Gene lab): sequencers make Codons by themselves; Codons buy gene boosts ================= */
export const GENES=[
 {k:'grip',n:tr('Grip gene'),d:l=>`${Tr`Manual taps ${pct(.04*l)}`}`,c:8,g:1.7,max:50},
 {k:'luck',n:tr('Lucky gene'),d:l=>`${Tr`Golden cell rewards ${pct(.06*l)}`}`,c:12,g:1.7,max:50},
 {k:'sleep',n:tr('Sleep gene'),d:l=>`${Tr`Offline income +${3*l} points (up to 100%)`}`,c:20,g:1.8,max:10},
 {k:'spark',n:tr('Spark gene'),d:l=>`${Tr`Crit power +${(.1*l).toFixed(2)} in every era`}`,c:15,g:1.75,max:40},
 {k:'memo',n:tr('Memory gene'),d:l=>`${Tr`Era prestige points ${pct(.01*l)}`}`,c:30,g:1.9,max:40},
 {k:'cult',n:tr('Culture gene'),d:l=>`${Tr`Culture ${pct(.06*l)}`}`,c:10,g:1.65,max:60},
 {k:'drip',n:tr('Drip gene'),d:l=>`${Tr`Petri strains arrive ${pct(.04*l)} faster`}`,c:25,g:1.75,max:25},
 {k:'echo',n:tr('Echo gene'),d:l=>`${Tr`DNA Echoes from extinction ${pct(.02*l)}`}`,c:40,g:1.9,max:25},
 {k:'time',n:tr('Clock gene'),d:l=>`${Tr`Timed boosts last ${pct(.03*l)} longer`}`,c:35,g:1.85,max:25}];
/* gene mastery: every 25 gene levels in total, all sequencers make 25% more Codons */
export const geneSum=()=>GENES.reduce((a,g)=>a+genLv(g.k),0);
export const MAST=25;
export const geneMast=()=>1+.25*Math.floor(geneSum()/MAST);
export const SEQ=[
 {k:'heli',n:tr('Helicase'),dna:0},{k:'prim',n:tr('Primase'),dna:40},{k:'liga',n:tr('Ligase'),dna:150},
 {k:'poly',n:tr('Polymerase'),dna:500},{k:'ribo',n:tr('Ribosome'),dna:1500},{k:'spli',n:tr('Spliceosome'),dna:5000},
 {k:'telo',n:tr('Telomerase'),dna:15000},{k:'cris',n:'CRISPR',dna:5e4},{k:'prime',n:tr('Prime editor'),dna:1.5e5}];
export const GEN={p0:.25,pg:3.5,c0:5,cg:4.5,lg:1.13,boost:25,glowEvery:40,glowStay:15,glowSec:60};
export const genLv=k=>(L().gen.lv[k])||0;
export const sqLv=i=>(L().gen.sq&&L().gen.sq[i])||0;
export const sqProd=(i,l=sqLv(i))=>l?GEN.p0*GEN.pg**i*l*2**mileN(l)*panGene()*geneMast()*sM('gen')/PACE.k:0;
export const sqCost=(i,n=1)=>{const b=GEN.c0*GEN.cg**i*GEN.lg**sqLv(i);return b*(GEN.lg**n-1)/(GEN.lg-1)};
export const sqMax=i=>{const C0=L().gen.cod||0;let n=0;while(n<500&&sqCost(i,n+1)<=C0)n++;return n};
export const codPs=()=>SEQ.reduce((a,_,i)=>a+sqProd(i),0);
export function unlockSeq(i){const G=L().gen,s=SEQ[i];if(!G.on||!s||sqLv(i)||L().dna<s.dna||(i>0&&!sqLv(i-1)))return false;L().dna-=s.dna;if(!G.sq)G.sq={};G.sq[i]=1;return true}
export function levelSeq(i,n=1){const G=L().gen;if(!G.on||!sqLv(i)||n<1)return false;const c=sqCost(i,n);if((G.cod||0)<c)return false;G.cod-=c;G.sq[i]=sqLv(i)+n;G.hits=(G.hits||0)+n;return true}
export const geneCost=g=>Math.ceil(g.c*GEN.boost*(g.g+1.4)**genLv(g.k));
export function buyGene(k){const G=L().gen,g=GENES.find(x=>x.k==k);if(!g||!G.on||genLv(k)>=g.max)return false;const c=geneCost(g);if((G.cod||0)<c)return false;G.cod-=c;G.lv[k]=genLv(k)+1;G.done=(G.done||0)+1;return true}
/* now and then one sequencer glows: tap it for a burst of a minute of Codons */
export function tapGlow(i){const G=L().gen;if(G.glow!==i||!(G.gt>0))return 0;const v=Math.max(codPs()*GEN.glowSec,5);G.cod+=v;G.codTot=(G.codTot||0)+v;G.glow=-1;G.gt=0;G.bursts=(G.bursts||0)+1;return v}
function genTick(dt,rng){const G=L().gen;if(!G.on)return;if(!G.sq){G.sq={0:1};G.cod=G.cod||0}
 const v=codPs()*dt;G.cod=(G.cod||0)+v;G.codTot=(G.codTot||0)+v;
 if(G.gt>0){G.gt-=dt;if(G.gt<=0){G.glow=-1;G.gt=0}}else{G.gc=(G.gc||0)+dt;if(G.gc>=GEN.glowEvery){G.gc=0;const on=SEQ.map((_,i)=>i).filter(i=>sqLv(i));if(on.length){G.glow=on[Math.floor(rng()*on.length)];G.gt=GEN.glowStay}}}}
/* boosts */
export const geneTap=()=>1+.04*genLv('grip')*sM('gen');
export const geneGold=()=>1+.06*genLv('luck')*sM('gen');
export const geneSleep=()=>.03*genLv('sleep')*sM('gen');
export const geneCrit=()=>.1*genLv('spark')*sM('gen');
export const genePts=()=>1+.01*genLv('memo')*sM('gen');
export const geneCul=()=>1+.06*genLv('cult')*sM('gen');
export const geneDrip=()=>1+.04*genLv('drip')*sM('gen');
export const geneEcho=()=>1+.02*genLv('echo')*sM('gen');
export const geneTime=()=>1+.03*genLv('time')*sM('gen');

/* ================= Amber Dig (Excavation): drills chew through rock layers by themselves; tap the rock to help ================= */
/* fossil specimens: every broken layer gives a bone; 3 bones complete the specimen and level it up */
export const SPEC=[
 {k:'trilo',n:tr('Trilobite'),d:l=>`${Tr`Biomes cost ${Math.round(100-100*.93**l)}% less`}`,max:20,w:3},
 {k:'ammo',n:tr('Ammonite'),d:l=>`${Tr`Disasters pay ${pct(.5*l)} when you hide`}`,max:20,w:3},
 {k:'fly',n:tr('Dragonfly'),d:l=>`${Tr`Golden strains ${pct(.5*l)} more often`}`,max:20,w:2},
 {k:'saber',n:tr('Sabertooth'),d:l=>`${Tr`Crit chance +${+(l*.5).toFixed(1)}% in every era`}`,max:20,w:2},
 {k:'mammoth',n:tr('Mammoth'),d:l=>`${Tr`+${+(l*.25).toFixed(2)} auto-taps a second in every era`}`,max:20,w:1.5},
 {k:'dodo',n:tr('Dodo'),d:l=>`${Tr`Epic and Mythic cards ${pct(.05*l)} more likely`}`,max:20,w:1}];
export const DRILLS=[
 {k:'hand',n:tr('Hand pick'),dps:1,c:8},{k:'chis',n:tr('Chisel crew'),dps:7,c:90},{k:'jack',n:tr('Jackhammer'),dps:50,c:1100},
 {k:'core',n:tr('Core drill'),dps:360,c:14000},{k:'laser',n:tr('Laser cutter'),dps:2600,c:1.8e5},{k:'bore',n:tr('Tunnel borer'),dps:19000,c:2.4e6}];
export const AMB={hp0:25,hpG:1.2,rw0:4,rwG:1.16,lg:1.15,tapK:.3,bones:3};
export const specLv=k=>L().amb.spec[k]||0;
export const drLv=k=>(L().amb.dr&&L().amb.dr[k])||0;
export const drDps=(d,l=drLv(d.k))=>l?d.dps*l*2**mileN(l)*sM('amb')/PACE.k:0;
/* depth bonus: every 25 layers you have dug, all drills hit 25% harder */
export const depthM=(l=L().amb.layer||1)=>1+.25*Math.floor((l-1)/25);
export const dps=()=>DRILLS.reduce((a,d)=>a+drDps(d),0)*panPick()*depthM();
export function pickFossil(k){const A=L().amb,s=SPEC.find(x=>x.k==k);if(!A.on||!s)return false;if(A.pick==k){A.pick='';return true}if(specLv(k)>=s.max)return false;A.pick=k;A.sp=k;return true}
export const tapDmg=()=>1+dps()*AMB.tapK*PACE.k/2;
export const drCost=(d,n=1)=>{const b=d.c*AMB.lg**drLv(d.k);return b*(AMB.lg**n-1)/(AMB.lg-1)};
export const drOpen=i=>i==0||drLv(DRILLS[i-1].k)>0;
export function buyDrill(k,n=1){const A=L().amb,i=DRILLS.findIndex(x=>x.k==k),d=DRILLS[i];if(!d||!A.on||!drOpen(i)||n<1)return false;const c=drCost(d,n);if(A.amber<c)return false;A.amber-=c;if(!A.dr)A.dr={};A.dr[k]=drLv(k)+n;return true}
export const drMax=d=>{const a=L().amb.amber;let n=0;while(n<500&&drCost(d,n+1)<=a)n++;return n};
export const layerHp=(l=L().amb.layer||1)=>AMB.hp0*AMB.hpG**(l-1);
export const geodeLayer=(l=L().amb.layer||1)=>l%10==0;
export const layerReward=(l=L().amb.layer||1)=>AMB.rw0*AMB.rwG**(l-1)*(geodeLayer(l)?5:1);
/* you can pick the fossil to dig for: its bones come first until it is complete. With no pick, the dig picks one at random */
function pickSpec(rng){const A=L().amb;if(A.pick&&specLv(A.pick)<(SPEC.find(s=>s.k==A.pick)||{max:0}).max)return A.pick;const open=SPEC.filter(s=>specLv(s.k)<s.max);const pool=open.length?open:SPEC;let w=pool.reduce((a,s)=>a+s.w,0)*rng(),sp=pool[0];for(const s of pool){w-=s.w;if(w<0){sp=s;break}}return sp.k}
function ambInit(rng=Math.random){const A=L().amb;if(A.hpMax>0)return;A.layer=Math.max(1,A.layer||1);A.hpMax=layerHp();A.hp=A.hpMax;if(!A.sp)A.sp=pickSpec(rng);A.bones=Math.min(A.bones||0,AMB.bones-1)}
export let broke:any[]=[];
/* damage the rock; returns layers broken */
export function hitRock(dmg,rng=Math.random){const A=L().amb;if(!A.on)return 0;ambInit(rng);let n=0;
 while(dmg>0&&n<50){const d=Math.min(dmg,A.hp);A.hp-=d;dmg-=d;if(A.hp>1e-9)break;
  const rw=layerReward();A.amber+=rw;A.amberTot+=rw;A.bones=(A.bones||0)+1;let done='';
  if(A.bones>=AMB.bones){const s=SPEC.find(x=>x.k==A.sp)!;if(specLv(s.k)<s.max)A.spec[s.k]=specLv(s.k)+1;A.specs=(A.specs||0)+1;done=s.k;A.bones=0;A.sp=pickSpec(rng)}
  broke.push({layer:A.layer,rw,done});if(broke.length>20)broke.shift();
  A.layer++;A.hpMax=layerHp();A.hp=A.hpMax;n++}
 return n}
export function tapRock(rng=Math.random){const A=L().amb;if(!A.on)return null;A.digs=(A.digs||0)+1;const d=tapDmg();const n=hitRock(d,rng);return{d,n}}
export const takeBroke=()=>{const a=broke;broke=[];return a};
function ambTick(dt,rng){const A=L().amb;if(!A.on)return;ambInit(rng);const d=dps()*dt;if(d>0)hitRock(d,rng)}
/* boosts */
export const ambBiome=()=>.93**(specLv('trilo')*sM('amb'));
export const ambHide=()=>1+.5*specLv('ammo')*sM('amb');
export const ambGold=()=>1+.5*specLv('fly')*sM('amb');
export const ambCrit=()=>.005*specLv('saber')*sM('amb');
export const ambAuto=()=>.25*specLv('mammoth')*sM('amb');
export const ambLuck=()=>1+.05*specLv('dodo')*sM('amb');

/* ================= Mutagen Chamber (Vats): each vat brews a batch on a timer; level up for bigger batches, steps make it faster ================= */
export const VATS=[
 {k:'v1',n:tr('Test tube'),y:1,t:8,c:12},{k:'v2',n:tr('Bubbler'),y:9,t:25,c:180},{k:'v3',n:tr('Distiller'),y:80,t:75,c:3000},
 {k:'v4',n:tr('Centrifuge'),y:700,t:200,c:5e4},{k:'v5',n:tr('Fusion vat'),y:6500,t:500,c:9e5}];
export const MUT={lg:1.16,cat:.1,lucky:.1};
export const SERUM=[
 {k:'cat',n:tr('Catalyst'),d:l=>`${Tr`Mutations come ${pct(.03*l)} faster`}`,c:15,g:1.8,max:10},
 {k:'glow',n:tr('Glow serum'),d:l=>`${Tr`Epic and Mythic cards ${pct(.05*l)} more likely`}`,c:25,g:1.9,max:10},
 {k:'over',n:tr('Overclock'),d:l=>`${Tr`Auto-taps ${pct(.1*l)} stronger`}`,c:20,g:1.8,max:20},
 {k:'stab',n:tr('Heat lamp'),d:l=>`${Tr`Vats brew ${pct(.1*l)} faster`}`,c:30,g:2.2,max:10},
 {k:'yield',n:tr('Big flask'),d:l=>`${Tr`Mutagen ${pct(.25*l)}`}`,c:20,g:1.85,max:30}];
export const serLv=k=>L().mut.ser[k]||0;
export const serCost=s=>Math.ceil(s.c*4*(s.g+1.3)**serLv(s.k));
export function buySerum(k){const M=L().mut,s=SERUM.find(x=>x.k==k);if(!s||!M.on||serLv(k)>=s.max)return false;const c=serCost(s);if(M.mg<c)return false;M.mg-=c;M.ser[k]=serLv(k)+1;return true}
export const vatLv=k=>(L().mut.vat&&L().mut.vat[k])||0;
export const vatTime=(v,l=vatLv(v.k))=>v.t*PACE.k/2**mileN(l)/(1+.1*serLv('stab'));
export const vatYield=(v,l=vatLv(v.k))=>v.y*l*(1+.25*serLv('yield'))*panMut()*sM('mut');
export const vatPs=()=>VATS.reduce((a,v)=>a+(vatLv(v.k)?vatYield(v)/vatTime(v):0),0);
export const vatCost=(v,n=1)=>{const b=v.c*MUT.lg**vatLv(v.k);return b*(MUT.lg**n-1)/(MUT.lg-1)};
export const vatOpen=i=>i==0||vatLv(VATS[i-1].k)>0;
export function buyVat(k,n=1){const M=L().mut,i=VATS.findIndex(x=>x.k==k),v=VATS[i];if(!v||!M.on||!vatOpen(i)||n<1)return false;const c=vatCost(v,n);if(M.mg<c)return false;M.mg-=c;if(!M.vat)M.vat={};M.vat[k]=vatLv(k)+n;return true}
export const vatMax=v=>{const a=L().mut.mg;let n=0;while(n<500&&vatCost(v,n+1)<=a)n++;return n};
export let batches:any[]=[];
function pour(v,rng){const M=L().mut;const lucky=rng()<MUT.lucky;const y=vatYield(v)*(lucky?3:1);M.mg+=y;M.mgTot+=y;if(lucky)M.spills=(M.spills||0)+1;batches.push({k:v.k,y,lucky});if(batches.length>20)batches.shift()}
/* tap a vat to stir it: 10% of a batch done at once */
export function stirVat(k,rng=Math.random){const M=L().mut,v=VATS.find(x=>x.k==k);if(!v||!vatLv(k))return false;if(!M.vt)M.vt={};M.vt[k]=(M.vt[k]||0)+vatTime(v)*MUT.cat;M.vents=(M.vents||0)+1;while(M.vt[k]>=vatTime(v)){M.vt[k]-=vatTime(v);pour(v,rng)}return true}
export const vatProg=v=>Math.min(1,((L().mut.vt||{})[v.k]||0)/vatTime(v));
function mutTick(dt,rng){const M=L().mut;if(!M.on)return;if(!M.vat){M.vat={v1:1}}if(!M.vt)M.vt={};
 for(const v of VATS){if(!vatLv(v.k))continue;const T=vatTime(v);M.vt[v.k]=(M.vt[v.k]||0)+dt;let n=0;while(M.vt[v.k]>=T&&n++<1e4){M.vt[v.k]-=T;pour(v,rng)}}}
export const takeBatches=()=>{const a=batches;batches=[];return a};
/* boosts */
export const serEvo=()=>1+.03*serLv('cat')*sM('mut');
export const serLuck=()=>1+.05*serLv('glow')*sM('mut');
export const serAuto=()=>1+.1*serLv('over')*sM('mut');

/* ================= Panspermia: launch seed pods with Culture, wait for them to land, grow planets ================= */
export const PLANETS=[
 {k:'rust',n:tr('Rust world'),d:l=>`${Tr`Offline time limit +${l}h`}`,t:300,max:12,col:'#ff8a5c'},
 {k:'ocean',n:tr('Ocean moon'),d:l=>`${Tr`Culture ${pct(.2*l)}`}`,t:600,max:20,col:'#4fc3ff'},
 {k:'jungle',n:tr('Jungle world'),d:l=>`${Tr`DNA from merges ${pct(.15*l)}`}`,t:1200,max:20,col:'#7ddf64'},
 {k:'twin',n:tr('Twin suns'),d:l=>`${Tr`Amber picks come ${pct(.15*l)} faster`}`,t:1800,max:15,col:'#ffd166'},
 {k:'cryst',n:tr('Crystal planet'),d:l=>`${Tr`Mutagen ${pct(.2*l)}`}`,t:2700,max:15,col:'#e0e6ff'},
 {k:'giant',n:tr('Gas giant'),d:l=>`${Tr`All income ${pct(.01*l)}`}`,t:3600,max:30,col:'#c88bff'},
 {k:'ring',n:tr('Ring world'),d:l=>`${Tr`Genes sequence ${pct(.05*l)} faster`}`,t:4500,max:20,col:'#7fd8ff'},
 {k:'nebula',n:tr('Far nebula'),d:l=>`${Tr`DNA Echoes from extinction ${pct(.05*l)}`}`,t:5400,max:20,col:'#ff7ad9'}];
export const PAN={pods:2,cost:1e6,costG:1.5,swing:.7,perfect:.06,good:.18};
export const plLv=k=>L().pan.pl[k]||0;
export const podCost=()=>PAN.cost*PAN.costG**(L().pan.sent||0);
export const podsOut=()=>L().pan.pods.length;
/* pod bays: start with 2, buy up to 3 more with Culture */
export const bays=()=>PAN.pods+(L().pan.bays||0);
export const bayCost=()=>PAN.cost*40*6**(L().pan.bays||0);
export const BAYMAX=3;
export function buyBay(){const P=L().pan;if(!P.on||(P.bays||0)>=BAYMAX)return false;const c=bayCost();if(L().cul<c)return false;L().cul-=c;P.bays=(P.bays||0)+1;return true}
/* comets: one flies past now and then. Catch it in time for a free pod of 2 seeds to a random planet */
export const COMET={every:900,stay:25};
export const cometOn=()=>(L().pan.comet||0)>0;
export function catchComet(rng=Math.random){const P=L().pan;if(!P.on||!cometOn())return null;const open=PLANETS.filter(p=>plLv(p.k)<p.max);if(!open.length)return null;const pl=open[Math.floor(rng()*open.length)];P.comet=0;const t=pl.t*PACE.k*.5;P.pods.push({k:pl.k,t,T:t,s:2,c:1});P.comets=(P.comets||0)+1;return{k:pl.k,t}}
/* Auto-launcher: once bought, a free bay launches to your lowest planet by itself */
export const autoCost=()=>PAN.cost*200;
export function buyAuto(){const P=L().pan;if(!P.on||P.auto||L().cul<autoCost())return false;L().cul-=autoCost();P.auto=1;P.autoOn=1;return true}
export function launchPod(k){const P=L().pan,pl=PLANETS.find(x=>x.k==k);if(!pl||!P.on||podsOut()-P.pods.filter(p=>p.c).length>=bays()||plLv(k)>=pl.max)return null;const c=podCost();if(L().cul<c)return null;
 L().cul-=c;P.sent=(P.sent||0)+1;const t=pl.t*PACE.k;P.pods.push({k,t,T:t,s:1});return{t}}
export let landed:any[]=[];
function panTick(dt,rng=Math.random){const P=L().pan;if(!P.on)return;P.ph=((P.ph||0)+dt*PAN.swing)%2;
 if(P.comet>0)P.comet=Math.max(0,P.comet-dt);else{P.ct=(P.ct||0)+dt;if(P.ct>=COMET.every){P.ct=0;if(rng()<.7)P.comet=COMET.stay}}
 for(const p of P.pods)p.t-=dt;const done=P.pods.filter(p=>p.t<=0);if(!done.length)return;P.pods=P.pods.filter(p=>p.t>0);
 for(const p of done){const pl=PLANETS.find(x=>x.k==p.k)!;P.pl[p.k]=Math.min(pl.max,plLv(p.k)+p.s);P.lands=(P.lands||0)+1;landed.push(p)}}
export const takeLanded=()=>{const a=landed;landed=[];return a};
/* boosts */
export const panOffH=()=>plLv('rust');
export const panCul=()=>1+.2*plLv('ocean');
export const panDna=()=>1+.15*plLv('jungle');
export const panPick=()=>1+.15*plLv('twin');
export const panMut=()=>1+.2*plLv('cryst');
export const panAll=()=>1+.01*plLv('giant');
export const panEcho=()=>1+.05*plLv('nebula');
export const panGene=()=>1+.05*plLv('ring');

function autoLaunch(){const P=L().pan;if(!P.on||!P.auto||!P.autoOn)return;for(let n=0;n<5;n++){if(P.pods.filter(p=>!p.c).length>=bays())return;const pl=PLANETS.filter(p=>plLv(p.k)<p.max).sort((a,b)=>plLv(a.k)-plLv(b.k)||a.t-b.t)[0];if(!pl||!launchPod(pl.k))return}}
export function lab2Tick(dt,rng=Math.random){const l=L();if(!l.on)return;lab2Unlocks();genTick(dt,rng);ambTick(dt,rng);mutTick(dt,rng);panTick(dt,rng);autoLaunch();ascAuto(dt)}

/* ===== Lab ascension (Big Bang 8): reset a producer room's levels for a Star.
   Each Star adds +25% to that room's output and to every bonus it gives (added, endless).
   The next Star needs about 20% more total levels. Rooms with a Star can buy their own levels. ===== */
export const ASC_ROOMS=[{k:'gen',n:tr('Genome'),base:600},{k:'amb',n:tr('Amber Dig'),base:150},{k:'mut',n:tr('Mutagen'),base:200}];
export const LASC={g:1.2,per:.25,autoSec:1,autoN:25,keep:.5}; // keep: auto-buy spends at most half the balance per level, so genes and serums can still be bought
const la=()=>L().asc||(L().asc={});
export const stars=(k:string)=>(la()[k]&&la()[k].st)||0;
export function sM(k:string){return 1+LASC.per*stars(k)}
export const starsAll=()=>ASC_ROOMS.reduce((a,r)=>a+stars(r.k),0);
export const roomLv=(k:string)=>k=='gen'?SEQ.reduce((a,_,i)=>a+sqLv(i),0):k=='amb'?DRILLS.reduce((a,d)=>a+drLv(d.k),0):VATS.reduce((a,v)=>a+vatLv(v.k),0);
export const ascNeed=(k:string)=>{const r=ASC_ROOMS.find(x=>x.k==k)!;return Math.ceil(r.base*LASC.g**stars(k))};
export const labAscOpen=()=>bbOpen('labasc');
export const canAscend=(k:string)=>labAscOpen()&&!!(L()[k]&&L()[k].on)&&roomLv(k)>=ascNeed(k);
export function ascendRoom(k:string){if(!canAscend(k))return false;const a=la();a[k]=Object.assign({},a[k],{st:stars(k)+1,auto:a[k]?.auto??1});
 if(k=='gen'){const G=L().gen;for(const i in G.sq)if(G.sq[i])G.sq[i]=1;G.cod=0}
 if(k=='amb'){const A=L().amb;for(const d in A.dr)if(A.dr[d])A.dr[d]=1;A.amber=0}
 if(k=='mut'){const M=L().mut;for(const v in M.vat)if(M.vat[v])M.vat[v]=1;M.mg=0;M.vt={}}
 return true}
export const ascAutoOn=(k:string)=>stars(k)>0&&!!(la()[k]&&la()[k].auto);
export function ascAutoToggle(k:string){if(!stars(k))return false;const a=la();a[k]=Object.assign({},a[k],{auto:a[k].auto?0:1});return true}
let ascT=0;
/* buys the cheapest level that costs at most half the balance, a few at a time, in rooms that have a Star and auto on */
function ascAuto(dt:number){ascT+=dt;if(ascT<LASC.autoSec)return;ascT=0;
 for(let n=0;n<LASC.autoN;n++){let best:any=null;
  if(ascAutoOn('gen')&&L().gen.on)SEQ.forEach((_,i)=>{if(sqLv(i)){const c=sqCost(i);if(c<=(L().gen.cod||0)*LASC.keep&&(!best||c/(L().gen.cod||1)<best.r))best={r:c/(L().gen.cod||1),f:()=>levelSeq(i)}}});
  if(ascAutoOn('amb')&&L().amb.on)DRILLS.forEach((d,i)=>{if(drOpen(i)){const c=drCost(d);if(c<=L().amb.amber*LASC.keep&&(!best||c/(L().amb.amber||1)<best.r))best={r:c/(L().amb.amber||1),f:()=>buyDrill(d.k)}}});
  if(ascAutoOn('mut')&&L().mut.on)VATS.forEach((v,i)=>{if(vatOpen(i)){const c=vatCost(v);if(c<=L().mut.mg*LASC.keep&&(!best||c/(L().mut.mg||1)<best.r))best={r:c/(L().mut.mg||1),f:()=>buyVat(v.k)}}});
  if(!best||!best.f())break}}
/* something worth a look in rooms 3 to 6 */
export const alert2=k=>{const l=L();if(k=='genome')return !!l.gen.on&&((l.gen.gt>0)||GENES.some(g=>genLv(g.k)<g.max&&(l.gen.cod||0)>=geneCost(g))||SEQ.some((s,i)=>!sqLv(i)&&(i==0||sqLv(i-1))&&l.dna>=s.dna));
 if(k=='amber')return !!l.amb.on&&DRILLS.some((d,i)=>drOpen(i)&&l.amb.amber>=drCost(d));if(k=='mutagen')return !!l.mut.on&&SERUM.some(s=>serLv(s.k)<s.max&&l.mut.mg>=serCost(s));
 if(k=='pansp')return !!l.pan.on&&(cometOn()||(podsOut()<bays()&&l.cul>=podCost()));return false};
