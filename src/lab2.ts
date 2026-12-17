// The Lab, rooms 3 to 6. Each one is its own small idle minigame that improves one specific thing.
// Genome: timing game (sequence genes with DNA). Amber Dig: dig grid with number hints (find fossil bones).
// Mutagen Chamber: keep a pressure gauge in the right zone. Panspermia: aim and launch seed pods to planets.
// No DOM here. Used by the app (labui.ts), core.ts (the boosts) and the pacing bot.
import {S,PACE} from './core';

const L=()=>S.lab;
const pct=v=>'+'+(+(v*100).toFixed(1))+'%';
export const LIVE={mut:false}; // the Mutagen gauge only needs you while its room is open
export const L2={off:0,no:''};
const maxEra=()=>Math.max(S.era,(S.ach&&S.ach.maxEra)||1);

/* ===== unlocks: by the furthest era you ever reached, so they stay open after any prestige ===== */
export function lab2Unlocks(){const l=L();let n=0;if(!l.on||L2.off)return 0;const m=maxEra();
 if(!L2.no.includes('gen')&&!l.gen.on&&m>=3){l.gen.on=1;n=3}
 if(!L2.no.includes('amb')&&!l.amb.on&&m>=4){l.amb.on=1;newLayer();l.amb.picks=pickMax();n=4}
 if(!L2.no.includes('mut')&&!l.mut.on&&m>=7){l.mut.on=1;n=5}
 if(!L2.no.includes('pan')&&!l.pan.on&&m>=8){l.pan.on=1;n=6}
 return n}

/* ================= Genome: spend DNA to sequence a gene, then speed it up by tapping in time ================= */
export const GENES=[
 {k:'grip',n:'Grip gene',d:l=>`Manual taps ${pct(.04*l)}`,c:8,g:1.7,max:25},
 {k:'luck',n:'Lucky gene',d:l=>`Golden cell rewards ${pct(.06*l)}`,c:12,g:1.7,max:25},
 {k:'sleep',n:'Sleep gene',d:l=>`Offline income +${3*l} points (up to 100%)`,c:20,g:1.8,max:10},
 {k:'spark',n:'Spark gene',d:l=>`Crit power +${(.1*l).toFixed(2)} in every era`,c:15,g:1.75,max:20},
 {k:'memo',n:'Memory gene',d:l=>`Era prestige points ${pct(.01*l)}`,c:30,g:1.9,max:20},
 {k:'cult',n:'Culture gene',d:l=>`Culture ${pct(.06*l)}`,c:10,g:1.65,max:30}];
export const GEN={t0:60,tg:1.6,tmax:4*3600,hit:.06,skipMax:.6,streakMax:5,zone:.18,perfect:.035,speed:.55,charges:5};
export const genLv=k=>(L().gen.lv[k])||0;
export const geneCost=g=>Math.ceil(g.c*g.g**genLv(g.k));
export const geneTime=g=>Math.min(GEN.tmax,GEN.t0*GEN.tg**genLv(g.k))*PACE.k/chromoSpeed()/panGene();
/* chromosomes: every time ALL genes reach the next multiple of 5 levels you get one.
   Each gives every gene +1 boost tap and makes sequencing 10% faster */
export const chromo=()=>Math.floor(Math.min(...GENES.map(g=>genLv(g.k)))/5);
export const chromoNext=()=>(chromo()+1)*5;
export const chromoSpeed=()=>1+.1*chromo();
/* boost taps: each gene gets a few. A hit uses one and skips time; a perfect hit (dead centre) gives it back */
export const chargeMax=()=>GEN.charges+chromo();
export function startGene(k){const G=L().gen,g=GENES.find(x=>x.k==k);if(!g||!G.on||G.job||genLv(k)>=g.max)return false;const c=geneCost(g);if(L().dna<c)return false;
 L().dna-=c;G.job=k;G.t=0;G.need=geneTime(g);G.streak=0;G.skip=0;G.ch=chargeMax();newTarget();return true}
/* the sequencer: a cursor sweeps 0..1 and back; a tap inside the lit window skips time */
export const cursor=()=>{const p=(L().gen.ph||0)%2;return p<1?p:2-p};
function newTarget(){const G=L().gen;G.tg=.12+Math.random()*.76}
export const charges=()=>{const G=L().gen;return G.job?(G.ch??chargeMax()):0};
export function seqTap(){const G=L().gen;if(!G.job)return null;if((G.cool||0)>0)return{ok:false,cool:true};if(charges()<=0)return{ok:false,empty:true};
 const d=Math.abs(cursor()-G.tg),hit=d<=GEN.zone/2,perfect=d<=GEN.perfect;
 if(hit){G.streak=Math.min(GEN.streakMax,(G.streak||0)+1);const s=Math.max(0,Math.min(G.need*GEN.hit*(1+.2*(G.streak-1)),G.need*GEN.skipMax-(G.skip||0)));
  G.ch=charges()-(perfect?0:1);if(G.need*GEN.skipMax-(G.skip||0)-s<=0)G.ch=0;
  G.t+=s;G.skip=(G.skip||0)+s;G.hits=(G.hits||0)+1;if(perfect)G.perf=(G.perf||0)+1;newTarget();genDone();return{ok:true,s,streak:G.streak,perfect}}
 G.streak=0;G.cool=1;return{ok:false}}
function genDone(){const G=L().gen;if(!G.job||G.t<G.need)return false;G.lv[G.job]=(G.lv[G.job]||0)+1;G.last=G.job;G.job='';G.t=0;G.done=(G.done||0)+1;return true}
function genTick(dt){const G=L().gen;if(!G.on)return;G.ph=((G.ph||0)+dt*GEN.speed)%2;if(G.cool>0)G.cool=Math.max(0,G.cool-dt);if(G.job){G.t+=dt;genDone()}}
/* boosts */
export const geneTap=()=>1+.04*genLv('grip');
export const geneGold=()=>1+.06*genLv('luck');
export const geneSleep=()=>.03*genLv('sleep');
export const geneCrit=()=>.1*genLv('spark');
export const genePts=()=>1+.01*genLv('memo');
export const geneCul=()=>1+.06*genLv('cult');

/* ================= Amber Dig: tap tiles with picks; numbers tell how many finds touch a tile ================= */
export const AW=5,AH=6;
/* fossil specimens: find all 3 bones in a layer to complete one. Each completion levels it up */
export const SPEC=[
 {k:'trilo',n:'Trilobite',d:l=>`Biomes cost ${Math.round(100-100*.93**l)}% less`,max:10,w:3},
 {k:'ammo',n:'Ammonite',d:l=>`Disasters pay ${pct(.5*l)} when you hide`,max:10,w:3},
 {k:'fly',n:'Dragonfly',d:l=>`Golden strains ${pct(.5*l)} more often`,max:10,w:2},
 {k:'saber',n:'Sabertooth',d:l=>`Crit chance +${+(l*.5).toFixed(1)}% in every era`,max:10,w:2},
 {k:'mammoth',n:'Mammoth',d:l=>`+${+(l*.25).toFixed(2)} auto-taps a second in every era`,max:10,w:1.5},
 {k:'dodo',n:'Dodo',d:l=>`Epic and Mythic cards ${pct(.05*l)} more likely`,max:10,w:1}];
export const TOOLS=[
 {k:'bag',n:'Pick bag',d:l=>`Hold ${pickMaxL(l)} picks`,c:15,g:1.9,max:10},
 {k:'pick',n:'Sharp pick',d:l=>`A new pick every ${Math.round(pickSecL(l))}s`,c:20,g:2,max:10},
 {k:'sonar',n:'Sonar',d:l=>l?`Each layer starts with ${l} bone${l==1?'':'s'} shown`:'Shows a bone when a layer starts',c:80,g:4,max:2},
 {k:'brush',n:'Soft brush',d:l=>`Amber shards give ${pct(.5*l)}`,c:30,g:2.1,max:10}];
const pickMaxL=l=>8+2*l;const pickSecL=l=>90*.88**l*PACE.k;
export const toolLv=k=>L().amb.tools[k]||0;
export const toolCost=t=>Math.ceil(t.c*t.g**toolLv(t.k));
export const pickMax=()=>pickMaxL(toolLv('bag'));
export const pickSec=()=>pickSecL(toolLv('pick'))/panPick();
export const specLv=k=>L().amb.spec[k]||0;
export function buyTool(k){const A=L().amb,t=TOOLS.find(x=>x.k==k);if(!t||!A.on||toolLv(k)>=t.max)return false;const c=toolCost(t);if(A.amber<c)return false;A.amber-=c;A.tools[k]=toolLv(k)+1;return true}
/* tile codes: 0 rock, 1 amber shard, 2 bone, 3 insect in amber (big amber), 4 fossil egg (gives picks back), 5 amber geode (huge). rev: 0 hidden, 1 dug */
export function newLayer(rng=Math.random){const A=L().amb,n=AW*AH;const g=Array(n).fill(0),rev=Array(n).fill(0);
 const open=SPEC.filter(s=>specLv(s.k)<s.max);const pool=open.length?open:SPEC;let w=pool.reduce((a,s)=>a+s.w,0)*rng(),sp=pool[0];for(const s of pool){w-=s.w;if(w<0){sp=s;break}}
 const free=()=>{let i;do{i=Math.floor(rng()*n)}while(g[i]);return i};
 for(let b=0;b<3;b++)g[free()]=2;const shards=4+Math.min(4,Math.floor((A.layer||0)/3));for(let a=0;a<shards;a++)g[free()]=1;if(rng()<.25)g[free()]=3;if(rng()<.3)g[free()]=4;if(rng()<.1)g[free()]=5;
 A.grid=g;A.rev=rev;A.sp=sp.k;A.bones=0;A.layer=(A.layer||0)+1;
 A.hint=g.map((x,j)=>x==2?j:-1).filter(j=>j>=0).slice(0,toolLv('sonar'))}
/* how many finds touch a dug rock tile */
export function near(i){const A=L().amb,x=i%AW,y=Math.floor(i/AW);let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=AW||Y>=AH)continue;if(A.grid[Y*AW+X])n++}return n}
export const shardVal=()=>(2+Math.floor((L().amb.layer||1)/4))*(1+.5*toolLv('brush'));
export function dig(i,free=false){const A=L().amb;if(!A.on||A.rev[i]||(!free&&A.picks<1))return null;if(!free)A.picks--;A.rev[i]=1;A.digs=(A.digs||0)+1;const v=A.grid[i];let am=0,done=false;
 let picks=0;if(v==1)am=shardVal();if(v==3)am=shardVal()*8;if(v==5)am=shardVal()*25;if(v==4){picks=EGG;A.picks=Math.min(pickMax()+EGG,A.picks+EGG);A.eggs=(A.eggs||0)+1}
 if(v==2){A.bones++;if(A.bones>=3){const s=SPEC.find(x=>x.k==A.sp)!;if(specLv(s.k)<s.max)A.spec[s.k]=specLv(s.k)+1;A.specs=(A.specs||0)+1;am+=shardVal()*3;done=true}}
 if(am){A.amber+=am;A.amberTot+=am}
 return{v,am,done,sp:A.sp,picks}}
export const EGG=4;
/* dynamite: bought with Amber, blows open a 3x3 patch without using picks */
export const tntCost=()=>Math.ceil(40*1.35**(L().amb.tntB||0));
export function buyTnt(){const A=L().amb;const c=tntCost();if(!A.on||A.amber<c)return false;A.amber-=c;A.tnt=(A.tnt||0)+1;A.tntB=(A.tntB||0)+1;return true}
export function blast(i){const A=L().amb;if(!A.on||!(A.tnt>0))return null;A.tnt--;const x=i%AW,y=Math.floor(i/AW),out:any[]=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=AW||Y>=AH)continue;const j=Y*AW+X;if(A.rev[j])continue;const r=dig(j,true);if(r)out.push({...r,i:j})}return out}
export const layerDone=()=>L().amb.bones>=3;
function ambTick(dt){const A=L().amb;if(!A.on)return;if(A.picks>=pickMax()){A.pt=0;return}A.pt=(A.pt||0)+dt;const s=pickSec();while(A.pt>=s&&A.picks<pickMax()){A.pt-=s;A.picks++}}
/* boosts */
export const ambBiome=()=>.93**specLv('trilo');
export const ambHide=()=>1+.5*specLv('ammo');
export const ambGold=()=>1+.5*specLv('fly');
export const ambCrit=()=>.005*specLv('saber');
export const ambAuto=()=>.25*specLv('mammoth');
export const ambLuck=()=>1+.05*specLv('dodo');

/* ================= Mutagen Chamber: pressure keeps rising; vent it to stay in the hot zone without spilling ================= */
export const MUT={rise:9,vent:16,rate:.06,tank:45,risk:.18,idle:.5,zones:[35,65,85]};
export const SERUM=[
 {k:'cat',n:'Catalyst',d:l=>`Mutations come ${pct(.03*l)} faster`,c:15,g:1.8,max:10},
 {k:'glow',n:'Glow serum',d:l=>`Epic and Mythic cards ${pct(.05*l)} more likely`,c:25,g:1.9,max:10},
 {k:'over',n:'Overclock',d:l=>`Auto-taps ${pct(.1*l)} stronger`,c:20,g:1.8,max:20},
 {k:'stab',n:'Stabilizer',d:l=>`Pressure rises ${Math.round(100-100*.92**l)}% slower`,c:30,g:2.2,max:8},
 {k:'yield',n:'Big flask',d:l=>`Mutagen ${pct(.25*l)}`,c:20,g:1.85,max:30},
 {k:'coil',n:'Cooling coil',d:l=>l?`Vents by itself at ${coilAt(l)} pressure`:'Vents by itself before a spill',c:150,g:3,max:4}];
export const coilAt=l=>100-4*(5-l);
/* clean streak: every bottle poured without a spill makes the next one 10% bigger, up to x2 */
export const streakX=()=>1+.1*Math.min(10,L().mut.cs||0);
export const serLv=k=>L().mut.ser[k]||0;
export const serCost=s=>Math.ceil(s.c*s.g**serLv(s.k));
export function buySerum(k){const M=L().mut,s=SERUM.find(x=>x.k==k);if(!s||!M.on||serLv(k)>=s.max)return false;const c=serCost(s);if(M.mg<c)return false;M.mg-=c;M.ser[k]=serLv(k)+1;return true}
/* zone: 0 cold x0.5, 1 steady x1, 2 hot x2, 3 critical x3 (may spill the tank) */
export const zone=p=>p<MUT.zones[0]?0:p<MUT.zones[1]?1:p<MUT.zones[2]?2:3;
export const ZX=[.5,1,2,3];
export const mgRate=()=>MUT.rate*(1+.25*serLv('yield'))*panMut()/PACE.k;
export function vent(){const M=L().mut;if(!M.on)return false;M.p=Math.max(0,M.p-MUT.vent);M.vents=(M.vents||0)+1;return true}
export let spilled=0;
function mutTick(dt,rng){const M=L().mut;if(!M.on)return;
 if(!LIVE.mut){/* nobody watching: it simmers safely at half speed, straight into the flask */const v=mgRate()*MUT.idle*dt;M.mg+=v;M.mgTot+=v;if(M.tank>0){M.mg+=M.tank;M.mgTot+=M.tank;M.tank=0}M.p=Math.min(M.p,30);return}
 M.p+=dt*MUT.rise*.92**serLv('stab')*(1+M.p/120)+(rng()-.5)*dt*6;M.p=Math.max(0,M.p);
 const z=zone(M.p);M.tank+=mgRate()*ZX[z]*dt;
 const cl=serLv('coil');if(cl&&M.p>=coilAt(cl)){M.p=Math.max(0,M.p-MUT.vent);M.autoV=(M.autoV||0)+1}
 if(M.p>=100||(z==3&&rng()<MUT.risk*dt)){M.lost=(M.lost||0)+M.tank;M.tank=0;M.p=15;M.spills=(M.spills||0)+1;M.cs=0;spilled=Date.now();return}
 M.bt=(M.bt||0)+dt;if(M.bt>=MUT.tank){M.bt=0;bottle()}}
/* the tank pours into the flask every 45 seconds, or when you tap Bottle */
export function bottle(){const M=L().mut;if(!M.tank)return 0;const v=M.tank*streakX();M.cs=(M.cs||0)+1;M.mg+=v;M.mgTot+=v;M.tank=0;M.bt=0;return v}
/* boosts */
export const serEvo=()=>1+.03*serLv('cat');
export const serLuck=()=>1+.05*serLv('glow');
export const serAuto=()=>1+.1*serLv('over');

/* ================= Panspermia: aim, launch seed pods with Culture, wait for them to land, grow planets ================= */
export const PLANETS=[
 {k:'rust',n:'Rust world',d:l=>`Offline time limit +${l}h`,t:300,max:12,col:'#ff8a5c'},
 {k:'ocean',n:'Ocean moon',d:l=>`Culture ${pct(.2*l)}`,t:600,max:20,col:'#4fc3ff'},
 {k:'jungle',n:'Jungle world',d:l=>`DNA from merges ${pct(.15*l)}`,t:1200,max:20,col:'#7ddf64'},
 {k:'twin',n:'Twin suns',d:l=>`Amber picks come ${pct(.15*l)} faster`,t:1800,max:15,col:'#ffd166'},
 {k:'cryst',n:'Crystal planet',d:l=>`Mutagen ${pct(.2*l)}`,t:2700,max:15,col:'#e0e6ff'},
 {k:'giant',n:'Gas giant',d:l=>`All income ${pct(.01*l)}`,t:3600,max:30,col:'#c88bff'},
 {k:'ring',n:'Ring world',d:l=>`Genes sequence ${pct(.05*l)} faster`,t:4500,max:20,col:'#7fd8ff'},
 {k:'nebula',n:'Far nebula',d:l=>`DNA Echoes from extinction ${pct(.05*l)}`,t:5400,max:20,col:'#ff7ad9'}];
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
/* the aim needle swings 0..1; the planet's window sits at a fixed spot per launch */
export const aim=()=>{const p=(L().pan.ph||0)%2;return p<1?p:2-p};
export function aimNew(rng=Math.random){L().pan.tg=.15+rng()*.7}
export const aimQ=(a=aim())=>{const d=Math.abs(a-(L().pan.tg??.5));return d<=PAN.perfect?2:d<=PAN.good?1:0};
export const AIMQ=[{n:'Wide',x:1.5,seeds:1},{n:'Good',x:1,seeds:1},{n:'Perfect',x:.5,seeds:2}];
export function launchPod(k){const P=L().pan,pl=PLANETS.find(x=>x.k==k);if(!pl||!P.on||podsOut()-P.pods.filter(p=>p.c).length>=bays()||plLv(k)>=pl.max)return null;const c=podCost();if(L().cul<c)return null;
 const q=aimQ();L().cul-=c;P.sent=(P.sent||0)+1;const t=pl.t*PACE.k*AIMQ[q].x;P.pods.push({k,t,T:t,s:AIMQ[q].seeds});aimNew();return{q,t}}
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

export function lab2Tick(dt,rng=Math.random){const l=L();if(!l.on)return;lab2Unlocks();genTick(dt);ambTick(dt);mutTick(dt,rng);panTick(dt,rng)}
/* something worth a look in rooms 3 to 6 */
export const alert2=k=>{const l=L();if(k=='genome')return !!l.gen.on&&!l.gen.job&&GENES.some(g=>genLv(g.k)<g.max&&l.dna>=geneCost(g));
 if(k=='amber')return !!l.amb.on&&l.amb.picks>=pickMax();if(k=='mutagen')return !!l.mut.on&&SERUM.some(s=>serLv(s.k)<s.max&&l.mut.mg>=serCost(s));
 if(k=='pansp')return !!l.pan.on&&(cometOn()||(podsOut()<bays()&&l.cul>=podCost()));return false};
